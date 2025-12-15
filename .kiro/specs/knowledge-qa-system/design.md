# 知识库问答系统设计文档

## 概述

知识库问答系统是一个基于 RAG（检索增强生成）架构的智能问答平台，采用 NotebookLM 风格的三栏布局设计。系统从 RustFS（S3 兼容）存储实时同步文档，建立向量索引，并提供可追溯引用的问答服务。

核心特性包括：
- 实时文档同步和增量索引
- 基于向量检索的智能问答
- 精确到段落级别的引用追溯
- 流式响应和多模型支持
- 摘要报告生成工具

## 架构

### 整体架构

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Web Frontend  │    │   API Gateway   │    │  LLM Services   │
│  (React + UI)   │◄──►│   (FastAPI)     │◄──►│ (OpenAI/vLLM)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Vector DB     │◄──►│  Index Worker   │◄──►│    RustFS       │
│   (Qdrant)      │    │   (Celery)      │    │  (S3 Storage)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   Metadata DB   │
                       │  (PostgreSQL)   │
                       └─────────────────┘
```

### 服务分层

1. **表示层 (Presentation Layer)**
   - React 前端应用
   - 三栏布局：Sources、Chat、Studio
   - 实时 WebSocket 连接

2. **API 服务层 (API Service Layer)**
   - FastAPI 应用服务器
   - RESTful API + WebSocket
   - 请求路由和验证

3. **业务逻辑层 (Business Logic Layer)**
   - 问答处理引擎
   - 文档索引管理
   - 引用生成和追溯

4. **数据访问层 (Data Access Layer)**
   - 向量数据库接口
   - 元数据数据库操作
   - 对象存储访问

5. **基础设施层 (Infrastructure Layer)**
   - 消息队列 (Redis)
   - 后台任务处理 (Celery)
   - 监控和日志

## 组件和接口

### 前端组件

#### Sources Panel 组件
```typescript
interface SourcesPanel {
  fileList: FileItem[]
  searchQuery: string
  syncStatus: SyncStatus
  
  onSearch(query: string): void
  onSync(): void
  onFileSelect(fileId: string): void
}

interface FileItem {
  id: string
  name: string
  path: string
  size: number
  lastModified: Date
  indexStatus: 'indexed' | 'indexing' | 'failed' | 'pending'
  chunkCount: number
}
```

#### Chat Panel 组件
```typescript
interface ChatPanel {
  messages: Message[]
  isStreaming: boolean
  
  onSendMessage(content: string): void
  onStopGeneration(): void
}

interface Message {
  id: string
  type: 'user' | 'assistant'
  content: string
  citations?: Citation[]
  timestamp: Date
}

interface Citation {
  id: number
  chunkId: string
  fileName: string
  pageNumber?: number
  snippet: string
  confidence: number
}
```

#### Evidence Drawer 组件
```typescript
interface EvidenceDrawer {
  isOpen: boolean
  citation: Citation | null
  evidence: Evidence | null
  
  onClose(): void
  onNavigateToSource(): void
}

interface Evidence {
  chunkId: string
  fileName: string
  filePath: string
  pageNumber?: number
  startChar: number
  endChar: number
  fullText: string
  highlightedText: string
  lastModified: Date
}
```

### 后端 API 接口

#### 文档管理 API
```python
# GET /api/sources
class SourcesResponse(BaseModel):
    files: List[FileItem]
    total: int
    syncStatus: SyncStatus

# POST /api/sources/sync
class SyncRequest(BaseModel):
    force: bool = False
    
# GET /api/sources/{source_id}
class SourceDetail(BaseModel):
    file: FileItem
    chunks: List[ChunkInfo]
    indexHistory: List[IndexEvent]
```

#### 问答 API
```python
# POST /api/chat (支持流式)
class ChatRequest(BaseModel):
    message: str
    conversationId: Optional[str] = None
    topK: int = 10
    model: str = "gpt-4"
    
class ChatResponse(BaseModel):
    answer: str
    citations: List[Citation]
    conversationId: str
    
# GET /api/evidence/{chunk_id}
class EvidenceResponse(BaseModel):
    evidence: Evidence
    relatedChunks: List[ChunkInfo]
```

#### 工作台 API
```python
# POST /api/studio/summary
class SummaryRequest(BaseModel):
    topic: str
    sources: Optional[List[str]] = None
    format: str = "markdown"
    
# POST /api/studio/citations
class CitationsRequest(BaseModel):
    query: str
    groupBy: str = "source"
```

### 索引服务接口

#### 文档处理器
```python
class DocumentProcessor:
    def extract_text(self, file_path: str, file_type: str) -> str
    def chunk_document(self, text: str, metadata: dict) -> List[Chunk]
    def generate_embeddings(self, chunks: List[Chunk]) -> List[np.ndarray]
    
class Chunk:
    id: str
    text: str
    metadata: ChunkMetadata
    embedding: Optional[np.ndarray]
    
class ChunkMetadata:
    source_file: str
    page_number: Optional[int]
    start_char: int
    end_char: int
    paragraph_index: int
    section_title: Optional[str]
```

#### 向量检索器
```python
class VectorRetriever:
    def search(self, query_embedding: np.ndarray, top_k: int, filters: dict) -> List[SearchResult]
    def add_chunks(self, chunks: List[Chunk]) -> None
    def update_chunk(self, chunk_id: str, chunk: Chunk) -> None
    def delete_chunks(self, chunk_ids: List[str]) -> None
    
class SearchResult:
    chunk_id: str
    score: float
    chunk: Chunk
```

## 数据模型

### 数据库表结构

#### sources 表
```sql
CREATE TABLE sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bucket_name VARCHAR(255) NOT NULL,
    object_key VARCHAR(1024) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    content_type VARCHAR(100),
    etag VARCHAR(255) NOT NULL,
    last_modified TIMESTAMP WITH TIME ZONE NOT NULL,
    index_status VARCHAR(20) DEFAULT 'pending',
    chunk_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(bucket_name, object_key)
);
```

#### chunks 表
```sql
CREATE TABLE chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
    chunk_index INTEGER NOT NULL,
    text TEXT NOT NULL,
    page_number INTEGER,
    start_char INTEGER NOT NULL,
    end_char INTEGER NOT NULL,
    paragraph_index INTEGER,
    section_title VARCHAR(500),
    vector_id VARCHAR(255), -- Qdrant 中的向量 ID
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    INDEX idx_chunks_source_id (source_id),
    INDEX idx_chunks_vector_id (vector_id)
);
```

#### index_jobs 表
```sql
CREATE TABLE index_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
    job_type VARCHAR(20) NOT NULL, -- 'create', 'update', 'delete'
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'running', 'completed', 'failed'
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    INDEX idx_index_jobs_status (status),
    INDEX idx_index_jobs_created_at (created_at)
);
```

#### conversations 表
```sql
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL, -- 'user', 'assistant'
    content TEXT NOT NULL,
    citations JSONB, -- 存储引用信息
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    INDEX idx_messages_conversation_id (conversation_id)
);
```

### 向量数据库模型 (Qdrant)

```python
# Collection 配置
collection_config = {
    "vectors": {
        "size": 1536,  # OpenAI text-embedding-ada-002 维度
        "distance": "Cosine"
    }
}

# Payload 结构
chunk_payload = {
    "chunk_id": "uuid",
    "source_id": "uuid", 
    "file_name": "string",
    "file_path": "string",
    "page_number": "integer",
    "start_char": "integer",
    "end_char": "integer",
    "text": "string",
    "section_title": "string",
    "last_modified": "timestamp"
}
```

## 错误处理

### 错误分类和处理策略

#### 1. 文档同步错误
- **网络连接错误**: 重试机制，指数退避
- **文件格式不支持**: 跳过并记录，通知用户
- **存储空间不足**: 暂停索引，发送告警
- **权限错误**: 记录错误，检查配置

#### 2. 索引处理错误
- **文本提取失败**: 尝试备用解析器，记录部分成功
- **向量生成错误**: 重试，降级到关键词检索
- **数据库写入失败**: 事务回滚，重新排队
- **内存不足**: 减小批处理大小，分批处理

#### 3. 问答服务错误
- **LLM 服务不可用**: 切换备用模型，降级响应
- **检索超时**: 返回缓存结果或部分结果
- **引用生成失败**: 提供无引用回答，记录错误
- **流式传输中断**: 保存已生成内容，允许重新开始

#### 4. 用户界面错误
- **WebSocket 连接断开**: 自动重连，恢复状态
- **大文件上传超时**: 分片上传，断点续传
- **搜索结果为空**: 提供搜索建议，扩展查询范围
- **引用链接失效**: 显示错误状态，提供替代信息

### 错误恢复机制

```python
class ErrorHandler:
    def handle_sync_error(self, error: Exception, source: Source) -> RecoveryAction:
        if isinstance(error, NetworkError):
            return RetryAction(delay=exponential_backoff())
        elif isinstance(error, UnsupportedFormatError):
            return SkipAction(notify_user=True)
        elif isinstance(error, PermissionError):
            return FailAction(alert_admin=True)
        
    def handle_index_error(self, error: Exception, job: IndexJob) -> RecoveryAction:
        if job.retry_count < MAX_RETRIES:
            return RetryAction(delay=calculate_delay(job.retry_count))
        else:
            return FailAction(preserve_partial_results=True)
```

## 测试策略

### 单元测试

**文档处理测试**:
- 测试各种文件格式的文本提取
- 验证分块算法的边界处理
- 检查元数据提取的准确性

**向量检索测试**:
- 测试相似度计算的正确性
- 验证过滤条件的应用
- 检查结果排序和分页

**API 接口测试**:
- 测试请求参数验证
- 验证响应格式的一致性
- 检查错误处理的完整性

### 集成测试

**端到端流程测试**:
- 从文件上传到问答的完整流程
- 文件更新后的增量同步
- 多用户并发访问场景

**外部服务集成测试**:
- RustFS 连接和文件操作
- LLM 服务调用和响应处理
- 向量数据库的读写操作

### 性能测试

**负载测试**:
- 大量文档的索引性能
- 高并发问答请求处理
- 长时间运行的稳定性

**压力测试**:
- 系统资源限制下的表现
- 异常情况下的恢复能力
- 数据一致性保证

## 正确性属性

*属性是指在系统的所有有效执行中都应该成立的特征或行为——本质上是关于系统应该做什么的正式陈述。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。*

### 属性反思

在分析所有可测试的验收标准后，我识别出以下可以合并或优化的属性：

- 属性1和属性2都涉及UI状态显示，可以合并为一个综合的UI状态一致性属性
- 属性5和属性9都涉及引用生成，可以合并为引用完整性属性
- 属性11和属性12都涉及文件同步，可以合并为同步一致性属性
- 属性15和属性16都涉及模型服务，可以合并为模型服务一致性属性

经过反思，以下是优化后的核心属性：

**属性 1: 文件列表显示一致性**
*对于任意* 文件集合和搜索查询，Sources_Panel 显示的文件列表应该与实际存储状态和搜索条件保持一致
**验证: 需求 1.1, 1.2, 1.3**

**属性 2: 同步状态一致性**
*对于任意* RustFS 文件变更（创建、修改、删除），系统的 Vector_Index 和元数据应该在同步完成后与存储状态保持一致
**验证: 需求 1.4, 1.5, 5.1, 5.2, 5.3**

**属性 3: 检索相关性保证**
*对于任意* 用户问题，系统检索的文档片段应该与问题语义相关，且检索结果按相关性排序
**验证: 需求 2.1**

**属性 4: 证据驱动回答**
*对于任意* 问答请求，生成的回答应该仅基于检索到的证据内容，不包含证据之外的信息
**验证: 需求 2.3**

**属性 5: 引用完整性**
*对于任意* 系统回答，每个关键陈述都应该有对应的引用标记，且每个引用都能追溯到具体的源文档位置
**验证: 需求 2.5, 3.1, 3.2, 3.3, 3.4, 3.5**

**属性 6: 流式响应一致性**
*对于任意* 问答或内容生成请求，系统应该提供流式输出，且流式内容与最终完整内容保持一致
**验证: 需求 2.2, 6.3**

**属性 7: 工作台功能一致性**
*对于任意* 摘要或报告生成请求，生成的内容应该基于相关文档，并保持与问答相同的引用追溯能力
**验证: 需求 4.1, 4.2, 4.3**

**属性 8: 模型服务可替换性**
*对于任意* 支持的语言模型（OpenAI、vLLM、Ollama），切换模型后系统的问答和引用功能应该保持一致的行为
**验证: 需求 6.2, 6.4**

**属性 9: 错误处理完整性**
*对于任意* 系统错误（同步失败、模型不可用、索引错误），系统应该记录详细错误信息并提供适当的恢复机制
**验证: 需求 5.5, 6.5, 8.2**

**属性 10: 索引任务可控性**
*对于任意* 索引任务，系统应该支持暂停、恢复和优先级管理，且任务状态变更应该被正确记录和反映
**验证: 需求 8.1, 8.3, 8.4, 8.5**

**属性 11: UI交互反馈一致性**
*对于任意* 用户界面交互，系统应该提供相应的视觉反馈和状态更新，确保用户操作的可见性
**验证: 需求 7.3, 7.5**

**属性 12: 文档处理幂等性**
*对于任意* 文档，多次处理同一文档（相同内容和元数据）应该产生相同的分块结果和向量表示
**验证: 需求 5.4**