from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# Source schemas
class SourceBase(BaseModel):
    bucket_name: str
    object_key: str
    file_name: str
    file_size: int
    content_type: Optional[str] = None
    etag: str
    last_modified: datetime

class SourceCreate(SourceBase):
    pass

class SourceUpdate(BaseModel):
    etag: Optional[str] = None
    last_modified: Optional[datetime] = None
    index_status: Optional[str] = None
    chunk_count: Optional[int] = None

class Source(SourceBase):
    id: str
    index_status: str
    chunk_count: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class SourceListResponse(BaseModel):
    total: int
    sources: List[Source]

# Chunk schemas
class ChunkBase(BaseModel):
    chunk_index: int
    text: str
    page_number: Optional[int] = None
    start_char: int
    end_char: int
    paragraph_index: Optional[int] = None
    section_title: Optional[str] = None
    vector_id: Optional[str] = None

class ChunkCreate(ChunkBase):
    source_id: str

class Chunk(ChunkBase):
    id: str
    source_id: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# Index Job schemas
class IndexJobBase(BaseModel):
    job_type: str
    status: Optional[str] = "pending"
    error_message: Optional[str] = None

class IndexJobCreate(IndexJobBase):
    source_id: str

class IndexJob(IndexJobBase):
    id: str
    source_id: str
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    retry_count: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Chat schemas
class ChatRequest(BaseModel):
    question: str
    notebook_id: Optional[str] = None
    top_k: int = Field(default=8, ge=1, le=20)
    model: Optional[str] = "gpt-3.5-turbo"

class Citation(BaseModel):
    id: str
    chunk_id: str
    source_id: str
    file_name: str
    object_key: str
    page_number: Optional[int] = None
    paragraph_index: Optional[int] = None
    start_char: int
    end_char: int
    snippet: str
    etag: str
    last_modified: datetime

class ChatResponse(BaseModel):
    answer: str
    citations: List[Citation]
    conversation_id: Optional[str] = None

# Evidence schemas
class EvidenceRequest(BaseModel):
    chunk_ids: List[str]

class Evidence(BaseModel):
    chunk_id: str
    text: str
    source_id: str
    file_name: str
    object_key: str
    page_number: Optional[int] = None
    paragraph_index: Optional[int] = None
    start_char: int
    end_char: int
    etag: str
    last_modified: datetime

class EvidenceResponse(BaseModel):
    evidences: List[Evidence]

# Streaming schemas
class StreamingChunk(BaseModel):
    type: str  # "answer", "citation", "done"
    content: Optional[str] = None
    citation: Optional[Citation] = None
    conversation_id: Optional[str] = None
