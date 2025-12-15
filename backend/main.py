from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Create FastAPI app
app = FastAPI(
    title="Knowledge QA System",
    description="NotebookLM style RAG-based question answering system with citations",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, set specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Import database dependency
from database import get_db

# Import and include routers
from api import sources, chat, evidence

app.include_router(sources.router, prefix="/sources", tags=["sources"])
app.include_router(chat.router, prefix="/chat", tags=["chat"])
app.include_router(evidence.router, prefix="/evidence", tags=["evidence"])

# Root endpoint
@app.get("/")
def read_root():
    return {
        "message": "Knowledge QA System API",
        "version": "1.0.0",
        "endpoints": {
            "/chat": "Question answering with citations",
            "/sources": "Knowledge base management",
            "/evidence": "Retrieve evidence fragments"
        }
    }
