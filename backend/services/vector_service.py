from qdrant_client import QdrantClient
from qdrant_client.http.models import (
    CollectionDescription,
    VectorParams,
    PointStruct,
    SearchRequest,
    Distance
)
import os
from typing import List, Tuple, Optional
from sqlalchemy.orm import Session

from services.llm_service import generate_embedding

# Initialize Qdrant client
QDRANT_URL = os.getenv("QDRANT_URL", "http://localhost:6333")
COLLECTION_NAME = "knowledge_qa_chunks"

client = QdrantClient(url=QDRANT_URL)
qdrant_available = False

# Try to connect to Qdrant and create collection if it doesn't exist
def ensure_collection_exists():
    """Create the collection if it doesn't exist"""
    global qdrant_available
    try:
        collections = client.get_collections()
        collection_names = [col.name for col in collections.collections]
        
        if COLLECTION_NAME not in collection_names:
            client.create_collection(
                collection_name=COLLECTION_NAME,
                vectors_config=VectorParams(
                    size=1536,  # text-embedding-3-small produces 1536-dimensional vectors
                    distance=Distance.COSINE
                )
            )
        qdrant_available = True
    except Exception as e:
        print(f"Warning: Failed to connect to Qdrant: {e}")
        qdrant_available = False

# Call this function at module import to ensure collection exists
ensure_collection_exists()

def index_chunk(chunk_id: str, text: str, source_id: str, file_name: str) -> str:
    """Index a chunk of text into the vector database"""
    # Generate embedding
    embedding = generate_embedding(text)
    
    # Create point with metadata
    point = PointStruct(
        id=chunk_id,
        vector=embedding,
        payload={
            "source_id": source_id,
            "file_name": file_name,
            "text": text
        }
    )
    
    # Upsert point to collection
    client.upsert(
        collection_name=COLLECTION_NAME,
        points=[point]
    )
    
    return chunk_id

def search_similar_chunks(
    query: str,
    top_k: int = 8,
    db: Optional[Session] = None
) -> List[Tuple[str, str, str, str]]:  # (chunk_id, source_id, text, file_name)
    """Search for similar chunks based on the given query"""
    if not qdrant_available:
        print("Warning: Qdrant is not available, returning empty results")
        return []
    
    try:
        # Generate query embedding
        query_embedding = generate_embedding(query)
        
        # Search in Qdrant
        results = client.search(
            collection_name=COLLECTION_NAME,
            query_vector=query_embedding,
            limit=top_k,
            with_payload=True
        )
        
        # Format results
        chunks = []
        for result in results:
            chunk_id = str(result.id)
            source_id = result.payload["source_id"]
            text = result.payload["text"]
            file_name = result.payload["file_name"]
            
            chunks.append((chunk_id, source_id, text, file_name))
        
        return chunks
    except Exception as e:
        print(f"Warning: Failed to search in Qdrant: {e}")
        return []

def delete_chunk(chunk_id: str) -> bool:
    """Delete a chunk from the vector database"""
    client.delete(
        collection_name=COLLECTION_NAME,
        points_selector=[chunk_id]
    )
    return True

def delete_chunks_by_source(source_id: str) -> bool:
    """Delete all chunks from a specific source"""
    client.delete(
        collection_name=COLLECTION_NAME,
        points_selector={
            "filter": {
                "must": [
                    {
                        "key": "source_id",
                        "match": {
                            "value": source_id
                        }
                    }
                ]
            }
        }
    )
    return True

def get_chunk_count() -> int:
    """Get the total number of chunks in the vector database"""
    return client.get_collection(collection_name=COLLECTION_NAME).vectors_count
