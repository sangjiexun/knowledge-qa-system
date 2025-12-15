from sqlalchemy.orm import Session
from typing import List, Tuple, Optional
import json

from models import Conversation, Message
from schemas import Citation
from services.llm_service import generate_completion

PROMPT_TEMPLATE = """You are an expert assistant that answers questions based solely on the provided context.
Your answers must be accurate, concise, and include citations to the source material.

Context:
{context}

Question: {question}

Instructions:
1. Answer the question using only the information provided in the context.
2. For each statement in your answer, include a citation to the relevant source using [1], [2], etc.
3. Make sure each citation corresponds to the correct context chunk.
4. If the context doesn't contain enough information to answer the question, say "I don't have enough information to answer this question.".
5. Keep your answer clear, well-structured, and easy to read.
6. Number your citations sequentially starting from 1.

Answer:"""

def generate_answer_with_citations(
    question: str,
    chunks: List[Tuple[str, str, str, str]],  # (chunk_id, source_id, text, file_name)
    model: str = "gpt-3.5-turbo"
) -> Tuple[str, List[Citation]]:
    """Generate an answer with citations based on the given chunks"""
    # Format context for prompt
    context = ""
    for i, (chunk_id, source_id, text, file_name) in enumerate(chunks):
        context += f"[{i+1}] {file_name}: {text}\n\n"
    
    # Generate prompt
    prompt = PROMPT_TEMPLATE.format(
        context=context,
        question=question
    )
    
    # Generate completion using LLM
    response = generate_completion(prompt, model=model)
    answer = response["choices"][0]["message"]["content"]
    
    # Extract citations from answer
    citations = []
    for i, (chunk_id, source_id, text, file_name) in enumerate(chunks):
        citations.append(Citation(
            id=str(i+1),
            chunk_id=chunk_id,
            source_id=source_id,
            file_name=file_name,
            object_key="",  # Will be populated from DB
            page_number=None,  # Will be populated from DB
            paragraph_index=None,  # Will be populated from DB
            start_char=0,  # Will be populated from DB
            end_char=len(text),  # Will be populated from DB
            snippet=text[:200] + "..." if len(text) > 200 else text,
            etag="",  # Will be populated from DB
            last_modified=None  # Will be populated from DB
        ))
    
    # Populate missing citation fields from DB
    from services.evidence_service import get_evidence_by_chunk_ids
    from main import get_db
    
    db = next(get_db())
    chunk_ids = [chunk[0] for chunk in chunks]
    evidence_list = get_evidence_by_chunk_ids(db=db, chunk_ids=chunk_ids)
    
    # Map evidence to citations
    evidence_map = {evidence.chunk_id: evidence for evidence in evidence_list}
    for citation in citations:
        if citation.chunk_id in evidence_map:
            evidence = evidence_map[citation.chunk_id]
            citation.object_key = evidence.object_key
            citation.page_number = evidence.page_number
            citation.paragraph_index = evidence.paragraph_index
            citation.start_char = evidence.start_char
            citation.end_char = evidence.end_char
            citation.etag = evidence.etag
            citation.last_modified = evidence.last_modified
    
    return answer, citations

def create_conversation(db: Session, title: str) -> Conversation:
    """Create a new conversation"""
    db_conversation = Conversation(title=title)
    db.add(db_conversation)
    db.commit()
    db.refresh(db_conversation)
    return db_conversation

def get_conversation(db: Session, conversation_id: str) -> Optional[Conversation]:
    """Get a single conversation by ID"""
    return db.query(Conversation).filter(Conversation.id == conversation_id).first()

def add_message_to_conversation(
    db: Session,
    conversation_id: str,
    role: str,
    content: str,
    citations: Optional[str] = None
) -> Message:
    """Add a message to an existing conversation"""
    db_message = Message(
        conversation_id=conversation_id,
        role=role,
        content=content,
        citations=citations
    )
    db.add(db_message)
    db.commit()
    db.refresh(db_message)
    return db_message

def get_conversation_messages(db: Session, conversation_id: str, limit: int = 100) -> List[Message]:
    """Get all messages for a conversation"""
    return db.query(Message).filter(
        Message.conversation_id == conversation_id
    ).order_by(Message.created_at.asc()).limit(limit).all()
