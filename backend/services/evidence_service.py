from sqlalchemy.orm import Session
from typing import List, Optional

from models import Chunk, Source
from schemas import Evidence

def get_evidence_by_chunk_ids(db: Session, chunk_ids: List[str]) -> List[Evidence]:
    """Get evidence fragments by chunk IDs"""
    # Join chunks with sources to get all necessary information
    evidences = db.query(
        Chunk.id.label('chunk_id'),
        Chunk.text,
        Chunk.source_id,
        Source.file_name,
        Source.object_key,
        Chunk.page_number,
        Chunk.start_char,
        Chunk.end_char,
        Chunk.paragraph_index,
        Source.etag,
        Source.last_modified
    ).join(
        Source, Chunk.source_id == Source.id
    ).filter(
        Chunk.id.in_(chunk_ids)
    ).all()
    
    # Convert to Evidence schema
    evidence_list = []
    for evidence in evidences:
        evidence_list.append(Evidence(
            chunk_id=evidence.chunk_id,
            text=evidence.text,
            source_id=evidence.source_id,
            file_name=evidence.file_name,
            object_key=evidence.object_key,
            page_number=evidence.page_number,
            paragraph_index=evidence.paragraph_index,
            start_char=evidence.start_char,
            end_char=evidence.end_char,
            etag=evidence.etag,
            last_modified=evidence.last_modified
        ))
    
    return evidence_list

def get_evidence_by_source(db: Session, source_id: str, limit: int = 100) -> List[Evidence]:
    """Get all evidence fragments for a specific source"""
    # Join chunks with sources to get all necessary information
    evidences = db.query(
        Chunk.id.label('chunk_id'),
        Chunk.text,
        Chunk.source_id,
        Source.file_name,
        Source.object_key,
        Chunk.page_number,
        Chunk.start_char,
        Chunk.end_char,
        Chunk.paragraph_index,
        Source.etag,
        Source.last_modified
    ).join(
        Source, Chunk.source_id == Source.id
    ).filter(
        Chunk.source_id == source_id
    ).order_by(Chunk.chunk_index.asc()).limit(limit).all()
    
    # Convert to Evidence schema
    evidence_list = []
    for evidence in evidences:
        evidence_list.append(Evidence(
            chunk_id=evidence.chunk_id,
            text=evidence.text,
            source_id=evidence.source_id,
            file_name=evidence.file_name,
            object_key=evidence.object_key,
            page_number=evidence.page_number,
            paragraph_index=evidence.paragraph_index,
            start_char=evidence.start_char,
            end_char=evidence.end_char,
            etag=evidence.etag,
            last_modified=evidence.last_modified
        ))
    
    return evidence_list
