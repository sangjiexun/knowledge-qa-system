from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import json
import asyncio

from models import Conversation, Message
from schemas import ChatRequest, ChatResponse, Citation
from database import get_db
from services.chat_service import (
    generate_answer_with_citations,
    create_conversation,
    add_message_to_conversation
)
from services.vector_service import search_similar_chunks
from services.llm_service import generate_completion

router = APIRouter()

@router.post("/", response_model=ChatResponse)
def chat_completion(
    chat_request: ChatRequest,
    db: Session = Depends(get_db)
):
    """Generate answer with citations for the given question"""
    # Step 1: Search for similar chunks
    chunks = search_similar_chunks(
        query=chat_request.question,
        top_k=chat_request.top_k,
        db=db
    )
    
    if not chunks:
        raise HTTPException(status_code=404, detail="No relevant information found in the knowledge base")
    
    # Step 2: Generate answer with citations
    answer, citations = generate_answer_with_citations(
        question=chat_request.question,
        chunks=chunks,
        model=chat_request.model
    )
    
    # Step 3: Save conversation (optional)
    conversation = None
    if chat_request.notebook_id:
        # Use existing conversation
        conversation = db.query(Conversation).filter(
            Conversation.id == chat_request.notebook_id
        ).first()
    
    if not conversation:
        # Create new conversation
        conversation = create_conversation(db=db, title=f"Q: {chat_request.question[:50]}...")
    
    # Add user message
    add_message_to_conversation(
        db=db,
        conversation_id=conversation.id,
        role="user",
        content=chat_request.question
    )
    
    # Add assistant message with citations
    add_message_to_conversation(
        db=db,
        conversation_id=conversation.id,
        role="assistant",
        content=answer,
        citations=json.dumps([c.dict() for c in citations])
    )
    
    return ChatResponse(
        answer=answer,
        citations=citations,
        conversation_id=conversation.id
    )

@router.post("/stream")
def chat_streaming(
    chat_request: ChatRequest,
    db: Session = Depends(get_db)
):
    """Generate answer with citations using Server-Sent Events (SSE) streaming"""
    # Step 1: Search for similar chunks
    chunks = search_similar_chunks(
        query=chat_request.question,
        top_k=chat_request.top_k,
        db=db
    )
    
    if not chunks:
        raise HTTPException(status_code=404, detail="No relevant information found in the knowledge base")
    
    async def event_generator():
        """Generate streaming events"""
        # Step 2: Generate answer with citations (streaming)
        conversation = create_conversation(db=db, title=f"Q: {chat_request.question[:50]}...")
        
        # Add user message
        add_message_to_conversation(
            db=db,
            conversation_id=conversation.id,
            role="user",
            content=chat_request.question
        )
        
        # Generate streaming response
        answer_accumulator = ""
        citations = []
        
        async for chunk in generate_completion(
            question=chat_request.question,
            chunks=chunks,
            model=chat_request.model,
            stream=True
        ):
            if "content" in chunk:
                # Send answer chunk
                answer_accumulator += chunk["content"]
                yield f"data: {json.dumps({
                    'type': 'answer',
                    'content': chunk['content'],
                    'conversation_id': conversation.id
                })}\n\n"
            elif "citations" in chunk:
                # Send citations
                for citation in chunk["citations"]:
                    citations.append(citation)
                    yield f"data: {json.dumps({
                        'type': 'citation',
                        'citation': citation,
                        'conversation_id': conversation.id
                    })}\n\n"
            await asyncio.sleep(0.01)  # Small delay to prevent overwhelming the client
        
        # Add assistant message to DB
        add_message_to_conversation(
            db=db,
            conversation_id=conversation.id,
            role="assistant",
            content=answer_accumulator,
            citations=json.dumps(citations)
        )
        
        # Send done event
        yield f"data: {json.dumps({
            'type': 'done',
            'conversation_id': conversation.id,
            'final_answer': answer_accumulator,
            'citations': citations
        })}\n\n"
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream"
    )
