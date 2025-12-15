from sqlalchemy.orm import Session
from typing import List, Tuple, Optional

from models import Source
from schemas import SourceCreate, SourceUpdate

def get_sources(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    search: Optional[str] = None
) -> Tuple[List[Source], int]:
    """Get sources with optional filtering and pagination"""
    query = db.query(Source)
    
    # Apply status filter
    if status:
        query = query.filter(Source.index_status == status)
    
    # Apply search filter
    if search:
        query = query.filter(Source.file_name.ilike(f"%{search}%") | Source.object_key.ilike(f"%{search}%"))
    
    # Get total count
    total = query.count()
    
    # Apply pagination
    sources = query.offset(skip).limit(limit).all()
    
    return sources, total

def get_source(db: Session, source_id: str) -> Optional[Source]:
    """Get a single source by ID"""
    return db.query(Source).filter(Source.id == source_id).first()

def create_source(db: Session, source_data: dict) -> Source:
    """Create a new source"""
    db_source = Source(**source_data)
    db.add(db_source)
    db.commit()
    db.refresh(db_source)
    return db_source

def update_source(db: Session, source_id: str, source_data: dict) -> Optional[Source]:
    """Update an existing source"""
    db_source = db.query(Source).filter(Source.id == source_id).first()
    if not db_source:
        return None
    
    # Update only the fields provided in source_data
    for field, value in source_data.items():
        setattr(db_source, field, value)
    
    # If etag or last_modified changed, reset index status to pending
    if "etag" in source_data or "last_modified" in source_data:
        db_source.index_status = "pending"
        db_source.chunk_count = 0
    
    db.commit()
    db.refresh(db_source)
    return db_source

def delete_source(db: Session, source_id: str) -> bool:
    """Delete a source"""
    db_source = db.query(Source).filter(Source.id == source_id).first()
    if not db_source:
        return False
    
    db.delete(db_source)
    db.commit()
    return True
