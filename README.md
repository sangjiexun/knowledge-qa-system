# Knowledge QA System

A NotebookLM-style knowledge base question-answering system that syncs documents from RustFS (S3-compatible storage), builds vector indices, and provides traceable citation-based intelligent Q&A services.

## Architecture

- **Frontend**: React + TypeScript with three-panel layout (Sources, Chat, Studio)
- **Backend**: FastAPI with WebSocket support
- **Worker**: Celery for background document processing
- **Databases**: PostgreSQL for metadata, Qdrant for vector storage, Redis for queuing
- **Storage**: RustFS (S3-compatible) for document storage

## Quick Start

1. **Copy environment variables**:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration values.

2. **Start the development environment**:
   ```bash
   docker-compose up -d
   ```

3. **Check service health**:
   ```bash
   docker-compose ps
   ```

## Services

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Qdrant Dashboard**: http://localhost:6333/dashboard
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## Development

### Backend Development
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend Development
```bash
cd frontend
npm install
npm start
```

### Worker Development
```bash
cd worker
pip install -r requirements.txt
celery -A tasks worker --loglevel=info
```

## Configuration

Key environment variables:

- `OPENAI_API_KEY`: OpenAI API key for embeddings and LLM
- `RUSTFS_ENDPOINT`: S3-compatible storage endpoint
- `RUSTFS_ACCESS_KEY`: Storage access key
- `RUSTFS_SECRET_KEY`: Storage secret key
- `RUSTFS_BUCKET`: Bucket name (default: jikang)

## Features

- **Real-time Document Sync**: Automatic detection and indexing of document changes
- **Intelligent Q&A**: RAG-based question answering with citation tracking
- **Evidence Tracing**: Click-through citations to source documents
- **Multi-format Support**: PDF, DOCX, TXT, MD document processing
- **Streaming Responses**: Real-time response generation
- **Studio Tools**: Summary and report generation capabilities

## Testing

Run tests with:
```bash
# Backend tests
cd backend && pytest

# Frontend tests
cd frontend && npm test

# Worker tests
cd worker && pytest
```