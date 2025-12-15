from sqlalchemy.orm import Session
from typing import List, Optional

from models import IndexJob, Source
from schemas import IndexJobCreate

def create_index_job(db: Session, index_job_data: IndexJobCreate) -> IndexJob:
    """Create a new index job"""
    db_job = IndexJob(**index_job_data.model_dump())
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    return db_job

def get_index_job(db: Session, job_id: str) -> Optional[IndexJob]:
    """Get a single index job by ID"""
    return db.query(IndexJob).filter(IndexJob.id == job_id).first()

def get_index_jobs_by_source(db: Session, source_id: str, limit: int = 10) -> List[IndexJob]:
    """Get index jobs for a specific source"""
    return db.query(IndexJob).filter(
        IndexJob.source_id == source_id
    ).order_by(IndexJob.created_at.desc()).limit(limit).all()

def update_index_job_status(db: Session, job_id: str, status: str, error_message: Optional[str] = None) -> Optional[IndexJob]:
    """Update the status of an index job"""
    from sqlalchemy import func
    
    db_job = db.query(IndexJob).filter(IndexJob.id == job_id).first()
    if not db_job:
        return None
    
    db_job.status = status
    
    if status == "running":
        db_job.started_at = func.now()
    elif status in ["completed", "failed"]:
        db_job.completed_at = func.now()
        if status == "failed":
            db_job.error_message = error_message
            db_job.retry_count += 1
    
    db.commit()
    db.refresh(db_job)
    return db_job

def get_pending_jobs(db: Session, limit: int = 100) -> List[IndexJob]:
    """Get all pending index jobs"""
    return db.query(IndexJob).filter(
        IndexJob.status == "pending"
    ).order_by(IndexJob.created_at.asc()).limit(limit).all()
