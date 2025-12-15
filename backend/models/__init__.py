from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, CheckConstraint, UniqueConstraint
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

Base = declarative_base()

class Source(Base):
    __tablename__ = "sources"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    bucket_name = Column(String(255), nullable=False)
    object_key = Column(String(1024), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_size = Column(Integer, nullable=False)
    content_type = Column(String(100))
    etag = Column(String(255), nullable=False)
    last_modified = Column(DateTime(timezone=True), nullable=False)
    index_status = Column(String(20), default="pending")
    chunk_count = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    chunks = relationship("Chunk", back_populates="source", cascade="all, delete-orphan")
    index_jobs = relationship("IndexJob", back_populates="source")
    
    __table_args__ = (
        UniqueConstraint('bucket_name', 'object_key', name='uq_sources_bucket_object'),
        CheckConstraint("index_status IN ('pending', 'indexing', 'indexed', 'failed')", name='ck_sources_index_status'),
    )

class Chunk(Base):
    __tablename__ = "chunks"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    source_id = Column(String, ForeignKey("sources.id", ondelete="CASCADE"), nullable=False)
    chunk_index = Column(Integer, nullable=False)
    text = Column(Text, nullable=False)
    page_number = Column(Integer)
    start_char = Column(Integer, nullable=False)
    end_char = Column(Integer, nullable=False)
    paragraph_index = Column(Integer)
    section_title = Column(String(500))
    vector_id = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    source = relationship("Source", back_populates="chunks")
    
    __table_args__ = (
        UniqueConstraint('source_id', 'chunk_index', name='uq_chunks_source_index'),
    )

class IndexJob(Base):
    __tablename__ = "index_jobs"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    source_id = Column(String, ForeignKey("sources.id", ondelete="CASCADE"), nullable=False)
    job_type = Column(String(20), nullable=False)
    status = Column(String(20), default="pending")
    started_at = Column(DateTime(timezone=True))
    completed_at = Column(DateTime(timezone=True))
    error_message = Column(Text)
    retry_count = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    source = relationship("Source", back_populates="index_jobs")
    
    __table_args__ = (
        CheckConstraint("job_type IN ('create', 'update', 'delete')", name='ck_index_jobs_job_type'),
        CheckConstraint("status IN ('pending', 'running', 'completed', 'failed')", name='ck_index_jobs_status'),
    )

class Conversation(Base):
    __tablename__ = "conversations"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(500))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")

class Message(Base):
    __tablename__ = "messages"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    conversation_id = Column(String, ForeignKey("conversations.id", ondelete="CASCADE"), nullable=False)
    role = Column(String(20), nullable=False)
    content = Column(Text, nullable=False)
    citations = Column(Text)  # JSON string for citations
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    conversation = relationship("Conversation", back_populates="messages")
    
    __table_args__ = (
        CheckConstraint("role IN ('user', 'assistant')", name='ck_messages_role'),
    )
