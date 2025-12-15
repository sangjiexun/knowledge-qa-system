from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List

from schemas import Evidence, EvidenceResponse
from database import get_db
from services.evidence_service import get_evidence_by_chunk_ids

router = APIRouter()

@router.get("/", response_model=EvidenceResponse)
def get_evidence(
    chunk_ids: List[str] = Query(..., description="List of chunk IDs to retrieve evidence for"),
    db: Session = Depends(get_db)
):
    """Retrieve evidence fragments by chunk IDs"""
    if not chunk_ids:
        raise HTTPException(status_code=400, detail="At least one chunk ID is required")
    
    evidences = get_evidence_by_chunk_ids(db=db, chunk_ids=chunk_ids)
    
    if not evidences:
        raise HTTPException(status_code=404, detail="No evidence found for the provided chunk IDs")
    
    return EvidenceResponse(evidences=evidences)

@router.get("/{chunk_id}", response_model=Evidence)
def get_evidence_by_id(chunk_id: str, db: Session = Depends(get_db)):
    """Retrieve a single evidence fragment by its chunk ID"""
    evidences = get_evidence_by_chunk_ids(db=db, chunk_ids=[chunk_id])
    
    if not evidences:
        raise HTTPException(status_code=404, detail="Evidence not found for the provided chunk ID")
    
    return evidences[0]
