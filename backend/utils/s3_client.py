import boto3
import os
from typing import Iterator, Optional

def get_s3_client() -> boto3.client:
    """Get a configured S3 client for RustFS"""
    endpoint_url = os.getenv("RUSTFS_ENDPOINT", "http://localhost:9000")
    access_key = os.getenv("RUSTFS_ACCESS_KEY", "minioadmin")
    secret_key = os.getenv("RUSTFS_SECRET_KEY", "minioadmin")
    
    # Create S3 client
    s3 = boto3.client(
        "s3",
        endpoint_url=endpoint_url,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name="us-east-1",
        config=boto3.session.Config(signature_version="s3v4"),
    )
    
    return s3

def stream_object(key: str, bucket_name: str, chunk_size: int = 1024 * 1024) -> Iterator[bytes]:
    """Stream an object from S3 in chunks"""
    s3 = get_s3_client()
    
    try:
        response = s3.get_object(Bucket=bucket_name, Key=key)
        body = response["Body"]
        
        while True:
            data = body.read(chunk_size)
            if not data:
                break
            yield data
    except Exception as e:
        raise Exception(f"Failed to stream object {key}: {str(e)}")

def get_object_metadata(key: str, bucket_name: str) -> Optional[dict]:
    """Get metadata for an object"""
    s3 = get_s3_client()
    
    try:
        response = s3.head_object(Bucket=bucket_name, Key=key)
        return {
            "content_type": response.get("ContentType"),
            "content_length": response.get("ContentLength"),
            "etag": response.get("ETag").strip('"') if response.get("ETag") else None,
            "last_modified": response.get("LastModified"),
            "content_encoding": response.get("ContentEncoding")
        }
    except s3.exceptions.NoSuchKey:
        return None
    except Exception as e:
        raise Exception(f"Failed to get metadata for {key}: {str(e)}")
