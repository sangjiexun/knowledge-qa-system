from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import boto3
import os
from datetime import datetime

from models import Source, IndexJob
from schemas import Source as SourceSchema, SourceListResponse, SourceUpdate, IndexJobCreate
from database import get_db
from utils.s3_client import get_s3_client
from services.source_service import (
    get_sources,
    get_source,
    create_source,
    update_source,
    delete_source
)
from services.index_service import create_index_job

router = APIRouter()

# Get S3 client
BUCKET_NAME = os.getenv("RUSTFS_BUCKET", "jikang")

@router.get("/", response_model=SourceListResponse)
def list_sources(
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    status: Optional[str] = Query(None, regex="^(pending|indexing|indexed|failed)$"),
    search: Optional[str] = Query(None, min_length=1)
):
    """List all sources with optional filtering and pagination"""
    sources, total = get_sources(db, skip=skip, limit=limit, status=status, search=search)
    return SourceListResponse(total=total, sources=sources)

@router.get("/{source_id}", response_model=SourceSchema)
def get_source_details(source_id: str, db: Session = Depends(get_db)):
    """Get detailed information about a specific source"""
    db_source = get_source(db, source_id=source_id)
    if db_source is None:
        raise HTTPException(status_code=404, detail="Source not found")
    return db_source

@router.post("/sync", status_code=202)
def sync_sources(db: Session = Depends(get_db)):
    """Trigger synchronization with RustFS bucket"""
    s3 = get_s3_client()
    
    # List all objects in the bucket
    try:
        response = s3.list_objects_v2(Bucket=BUCKET_NAME)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list objects: {str(e)}")
    
    if "Contents" not in response:
        return {"message": "No objects found in bucket", "synced": 0, "updated": 0}
    
    synced_count = 0
    updated_count = 0
    
    for obj in response["Contents"]:
        object_key = obj["Key"]
        file_name = os.path.basename(object_key)
        
        # Skip folders (objects with trailing slash)
        if file_name == "":
            continue
        
        # Get current source from DB
        db_source = db.query(Source).filter(
            Source.bucket_name == BUCKET_NAME,
            Source.object_key == object_key
        ).first()
        
        # Create or update source
        source_data = {
            "bucket_name": BUCKET_NAME,
            "object_key": object_key,
            "file_name": file_name,
            "file_size": obj["Size"],
            "etag": obj["ETag"].strip('"'),
            "last_modified": obj["LastModified"]
        }
        
        if not db_source:
            # Create new source
            create_source(db=db, source_data=source_data)
            synced_count += 1
        elif db_source.etag != source_data["etag"] or db_source.last_modified != source_data["last_modified"]:
            # Update existing source
            update_source(db=db, source_id=db_source.id, source_data=source_data)
            updated_count += 1
        
        # Create index job for this source
        index_job_data = IndexJobCreate(
            source_id=db_source.id if db_source else db.query(Source).filter(
                Source.bucket_name == BUCKET_NAME,
                Source.object_key == object_key
            ).first().id,
            job_type="update" if db_source else "create"
        )
        create_index_job(db=db, index_job_data=index_job_data)
    
    return {
        "message": "Synchronization triggered",
        "synced": synced_count,
        "updated": updated_count,
        "total": len(response["Contents"])
    }

@router.post("/{source_id}/sync", status_code=202)
def sync_source(source_id: str, db: Session = Depends(get_db)):
    """Trigger synchronization for a specific source"""
    db_source = get_source(db, source_id=source_id)
    if db_source is None:
        raise HTTPException(status_code=404, detail="Source not found")
    
    # Create index job for this source
    index_job_data = IndexJobCreate(
        source_id=source_id,
        job_type="update"
    )
    create_index_job(db=db, index_job_data=index_job_data)
    
    return {"message": "Source synchronization triggered", "source_id": source_id}
