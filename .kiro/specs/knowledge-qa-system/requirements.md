# 需求文档

## 介绍

本系统是一个类似 NotebookLM 风格的大模型知识库问答系统，支持从 RustFS（S3 兼容）存储实时读取文档，建立向量索引，并提供可追溯引用的智能问答服务。系统采用三栏布局设计，提供知识库管理、对话问答和工作台功能。

## 术语表

- **Knowledge_QA_System**: 知识库问答系统，本文档描述的主要系统
- **RustFS**: S3 兼容的对象存储服务，用于存储源文档
- **jikang**: RustFS 中的存储桶名称，包含待索引的文档
- **Vector_Index**: 向量索引，用于文档检索的嵌入向量数据库
- **Citation**: 引用，指向源文档具体位置的可追溯链接
- **Chunk**: 文档分块，将长文档切分成的可索引片段
- **Evidence_Drawer**: 证据抽屉，显示引用来源详细信息的UI组件
- **Sources_Panel**: 来源面板，管理知识库文件的左侧界面
- **Chat_Panel**: 对话面板，进行问答交互的中间界面
- **Studio_Panel**: 工作台面板，生成摘要报告的右侧界面
- **Incremental_Sync**: 增量同步，基于文件变更的实时索引更新机制

## 需求

### 需求 1

**用户故事:** 作为用户，我希望能够查看和管理知识库中的文档来源，以便了解系统可以检索的信息范围。

#### 验收标准

1. WHEN 用户访问系统 THEN Knowledge_QA_System SHALL 在 Sources_Panel 中显示 jikang 存储桶的文件列表
2. WHEN 文件正在索引时 THEN Knowledge_QA_System SHALL 显示文件的索引状态（已索引/索引中/失败）
3. WHEN 用户在 Sources_Panel 中搜索文件 THEN Knowledge_QA_System SHALL 根据文件名过滤显示结果
4. WHEN 用户触发同步操作 THEN Knowledge_QA_System SHALL 启动 Incremental_Sync 流程检查文件变更
5. WHEN 文件在 RustFS 中被更新或删除 THEN Knowledge_QA_System SHALL 自动更新对应的 Vector_Index

### 需求 2

**用户故事:** 作为用户，我希望能够向系统提问并获得基于知识库的准确回答，以便快速获取所需信息。

#### 验收标准

1. WHEN 用户在 Chat_Panel 中输入问题 THEN Knowledge_QA_System SHALL 基于 Vector_Index 检索相关文档片段
2. WHEN 系统生成回答时 THEN Knowledge_QA_System SHALL 提供流式输出以改善用户体验
3. WHEN 系统回答问题时 THEN Knowledge_QA_System SHALL 仅基于检索到的证据内容进行回答
4. WHEN 检索到的证据不足以回答问题时 THEN Knowledge_QA_System SHALL 明确告知用户信息不足
5. WHEN 系统生成回答时 THEN Knowledge_QA_System SHALL 为每个关键陈述提供 Citation 脚注

### 需求 3

**用户故事:** 作为用户，我希望能够查看回答中引用的具体来源，以便验证信息的准确性和可信度。

#### 验收标准

1. WHEN 系统提供带引用的回答时 THEN Knowledge_QA_System SHALL 在回答文本中显示编号的引用标记（如 [1] [2]）
2. WHEN 用户点击引用标记时 THEN Knowledge_QA_System SHALL 打开 Evidence_Drawer 显示对应的证据片段
3. WHEN Evidence_Drawer 显示证据时 THEN Knowledge_QA_System SHALL 包含文件名、页码、段落范围和原文高亮
4. WHEN 显示证据片段时 THEN Knowledge_QA_System SHALL 提供文件的更新时间和对象路径信息
5. WHEN 用户查看引用时 THEN Knowledge_QA_System SHALL 允许用户跳转到源文档的具体位置

### 需求 4

**用户故事:** 作为用户，我希望能够生成基于知识库的摘要和报告，以便快速了解特定主题的核心内容。

#### 验收标准

1. WHEN 用户在 Studio_Panel 中选择生成摘要时 THEN Knowledge_QA_System SHALL 基于相关文档生成主题摘要
2. WHEN 用户请求生成引用列表时 THEN Knowledge_QA_System SHALL 创建包含所有相关来源的结构化列表
3. WHEN 生成摘要或报告时 THEN Knowledge_QA_System SHALL 保持与问答相同的引用追溯能力
4. WHEN 用户生成内容时 THEN Knowledge_QA_System SHALL 允许用户选择不同的输出格式和详细程度
5. WHEN Studio_Panel 生成内容时 THEN Knowledge_QA_System SHALL 提供进度指示和取消操作选项

### 需求 5

**用户故事:** 作为用户，我希望系统能够实时同步 RustFS 中的文档变更，以便始终基于最新信息进行问答。

#### 验收标准

1. WHEN RustFS 中的文档被创建或修改时 THEN Knowledge_QA_System SHALL 通过 ETag 或 LastModified 检测变更
2. WHEN 检测到文件变更时 THEN Knowledge_QA_System SHALL 自动重新解析和分块该文档
3. WHEN 文档被删除时 THEN Knowledge_QA_System SHALL 从 Vector_Index 中移除对应的 Chunk 数据
4. WHEN 进行增量同步时 THEN Knowledge_QA_System SHALL 保持系统服务的可用性
5. WHEN 同步过程中出现错误时 THEN Knowledge_QA_System SHALL 记录错误信息并提供重试机制

### 需求 6

**用户故事:** 作为用户，我希望系统支持多种大模型服务，以便根据需要选择不同的AI能力。

#### 验收标准

1. WHEN 系统初始化时 THEN Knowledge_QA_System SHALL 支持配置 OpenAI API 作为语言模型服务
2. WHEN 用户配置本地模型时 THEN Knowledge_QA_System SHALL 支持 vLLM 或 Ollama 等本地推理服务
3. WHEN 进行模型调用时 THEN Knowledge_QA_System SHALL 支持流式响应以提升用户体验
4. WHEN 切换不同模型时 THEN Knowledge_QA_System SHALL 保持相同的问答和引用功能
5. WHEN 模型服务不可用时 THEN Knowledge_QA_System SHALL 提供清晰的错误提示和降级方案

### 需求 7

**用户故事:** 作为用户，我希望系统具有清晰的界面设计，以便高效地进行知识库问答操作。

#### 验收标准

1. WHEN 用户访问系统时 THEN Knowledge_QA_System SHALL 显示三栏布局（Sources_Panel、Chat_Panel、Studio_Panel）
2. WHEN 系统显示界面时 THEN Knowledge_QA_System SHALL 采用白底配色方案和卡片式设计风格
3. WHEN 用户与界面交互时 THEN Knowledge_QA_System SHALL 提供清晰的视觉反馈和状态指示
4. WHEN 显示文本内容时 THEN Knowledge_QA_System SHALL 使用高对比度的字体确保可读性
5. WHEN 系统状态发生变化时 THEN Knowledge_QA_System SHALL 在顶部横幅中显示相关提示信息

### 需求 8

**用户故事:** 作为系统管理员，我希望能够监控文档索引的状态和性能，以便确保系统正常运行。

#### 验收标准

1. WHEN 文档索引过程开始时 THEN Knowledge_QA_System SHALL 记录索引任务的开始时间和文件信息
2. WHEN 索引过程中出现错误时 THEN Knowledge_QA_System SHALL 记录详细的错误信息和堆栈跟踪
3. WHEN 查询索引状态时 THEN Knowledge_QA_System SHALL 提供每个文档的索引进度和结果统计
4. WHEN 系统负载较高时 THEN Knowledge_QA_System SHALL 提供索引任务的优先级管理和限流机制
5. WHEN 需要维护时 THEN Knowledge_QA_System SHALL 支持暂停和恢复索引任务的操作