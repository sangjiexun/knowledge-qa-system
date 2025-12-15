from openai import OpenAI
import os
from typing import List, Dict, Any, AsyncGenerator

# Initialize OpenAI client
client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY"),
    # Optional: Use custom base URL for local models
    # base_url="http://localhost:8080/v1"
)

def generate_completion(
    prompt: str,
    model: str = "gpt-3.5-turbo",
    temperature: float = 0.1,
    max_tokens: int = 1024,
    stream: bool = False
) -> Dict[str, Any]:
    """Generate completion from OpenAI API"""
    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": "You are an expert assistant."},
            {"role": "user", "content": prompt}
        ],
        temperature=temperature,
        max_tokens=max_tokens,
        stream=stream
    )
    
    if not stream:
        return response.model_dump()
    else:
        return response

async def generate_async_completion(
    prompt: str,
    model: str = "gpt-3.5-turbo",
    temperature: float = 0.1,
    max_tokens: int = 1024,
    stream: bool = False
) -> AsyncGenerator[Dict[str, Any], None]:
    """Generate completion asynchronously"""
    from openai import AsyncOpenAI
    
    async_client = AsyncOpenAI(
        api_key=os.getenv("OPENAI_API_KEY")
    )
    
    response = await async_client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": "You are an expert assistant."},
            {"role": "user", "content": prompt}
        ],
        temperature=temperature,
        max_tokens=max_tokens,
        stream=stream
    )
    
    if stream:
        async for chunk in response:
            yield chunk.model_dump()
    else:
        yield response.model_dump()

def generate_embedding(text: str, model: str = "text-embedding-3-small") -> List[float]:
    """Generate embedding for a given text"""
    response = client.embeddings.create(
        model=model,
        input=text
    )
    
    return response.data[0].embedding
