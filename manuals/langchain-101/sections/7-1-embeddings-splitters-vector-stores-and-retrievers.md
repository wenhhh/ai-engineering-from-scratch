# 嵌入、文本分割器、向量存储与检索器

> 检索核心接口位于 `langchain-core`，文本分割器位于 `langchain-text-splitters`，各类存储位于各自的合作方包，而智能体通过工具访问检索器。

你从 2024 年的文章里复制了一段检索示例，它从 `langchain.chains` 导入 `RetrievalQA`、从 `langchain_community.vectorstores` 导入向量存储。第一条导入在当前固定版本下直接报错，第二条则来自一个已经进入日落维护阶段的包。

读完本节后，你将能够说出在当前固定版本下检索流水线每一环所在的包、离线构建这套流水线，并将其封装成工具交给智能体使用。

## 各个组件分别在哪里 {#s-embeddings-splitters-vector-stores-and-retrievers-where-each-piece-lives}

**检索器（Retriever）：** 拥有 `invoke(query)` 方法并返回一组 `Document` 对象的组件，基类是 `langchain-core` 中的 `BaseRetriever`。

在 0.x 时代，加载器、分割器、存储和链全部挤在同一个包里；而在当前固定版本中，它们被拆到了五个地方：

| 组件 | 当前固定版本所在包 | 包含内容 |
|---|---|---|
| `Embeddings`、`VectorStore`、`BaseRetriever`、`Document` | `langchain-core` 1.8.0 | 基类、`InMemoryVectorStore`、`DeterministicFakeEmbedding`、`create_retriever_tool` 以及索引 API |
| `init_embeddings` | `langchain` 1.5.0 | 将 `openai:text-embedding-3-small` 这类模型字符串解析为嵌入对象 |
| 文本分割器 | `langchain-text-splitters` 1.1.3 | `RecursiveCharacterTextSplitter`、`CharacterTextSplitter` 以及针对 Markdown、HTML、代码和 JSON 的分割器 |
| 真正的存储或嵌入模型 | 合作方（partner）包 | 例如 `langchain-chroma`、`langchain-qdrant`、`langchain-openai` 和 `langchain-ollama` |
| `MultiQueryRetriever`、`RetrievalQA`、`CacheBackedEmbeddings` | `langchain-classic` 1.0.8 {{code libs/langchain/pyproject.toml}} | 为迁移保留的旧版链与检索器 |

基类定义在 core 中 {{code libs/core/langchain_core/retrievers.py}}。`InMemoryVectorStore` 将向量保存在字典中，并使用 NumPy 计算余弦相似度 {{code libs/core/langchain_core/vectorstores/in_memory.py}}。`langchain.embeddings` 只导出 `Embeddings` 和 `init_embeddings`，其文档字符串注明其余嵌入模块已经移入 `langchain-classic` {{code libs/langchain_v1/langchain/embeddings/__init__.py}}；v1 发布说明也列出了旧检索器的迁移清单 {{docs oss/python/releases/langchain-v1}}。

PyPI 显示 `langchain-community` 0.4.2 是其最后一个版本，代码仓库已经归档 {{site pypi.org/project/langchain-community}}。0.x 年代的绝大多数加载器与存储原本都在那里。Chroma 和 Qdrant 包位于主仓库的 `libs/partners` 下，各自拥有独立版本号。选用任何其他存储前，请先查找对应的合作方包，最后再考虑安装 community 包。

官方文档的 LangChain 标签页下目前没有专门的 Retrieval 页面，导航栏里的 Retrieval 入口打开的是 Deep Agents 的文档页面 {{docs oss/python/deepagents/retrieval}}，其中区分了两种风格：固定的“先检索再回答”步骤，以及由智能体自行决定何时搜索的模式。semantic search 教程则一步步搭建了本节演示的流水线 {{docs oss/python/langchain/knowledge-base}}。

## 捕获套件中的流水线 {#s-embeddings-splitters-vector-stores-and-retrievers-the-pipeline-in-the-capture-kit}

[图](#fig-7-1)展示了捕获套件的流水线：索引阶段只需执行一次，查询阶段则在智能体每次调用工具时运行。

```figure
id: fig-7-1
kind: flow
title: 检索捕获的索引阶段与查询阶段
claim: 三个文件在索引阶段一次切分成七个分块与七个向量，随后每次 search_docs 调用都通过检索器检索同一个内存存储。
caption: 顶行从左向右为索引阶段，底行代表单次工具调用的查询阶段，每个方框下方标出了所属包名。数据源自 capture/out/39-retrieval.txt 与 capture/s_integrations.py。
```

### 文本分割器 {#s-embeddings-splitters-vector-stores-and-retrievers-the-splitter}

**文本分割器（Text splitter）：** 将文档切分为最多包含 `chunk_size` 个字符的分块，并在相邻分块间保留 `chunk_overlap` 个重叠字符的对象。

`RecursiveCharacterTextSplitter` 会依次尝试按段落换行、单行换行、空格进行切分。捕获套件以大小 80、重叠 20 的参数切分了三个短文件：

```listing
title: checkpoints.md 的前两个分块
source: capture/out/39-retrieval.txt
lang: json
note: 七个分块中的前两个，重叠部分为 keeps it in a。
---
  {
    "source": "checkpoints.md",
    "chars": 77,
    "text": "A checkpointer saves graph state after each step. InMemorySaver keeps it in a"
  },
  {
    "source": "checkpoints.md",
    "chars": 75,
    "text": "keeps it in a dict. SqliteSaver writes it to a file, so a thread survives a"
  },
```

分割器在空格处截断，因此分块落在了句子中间。第一个分块停在 `in a`，下一个分块重复了最后几个词。由于捕获套件将这些信息传给了 `create_documents`，每个分块都保留了所属文件的 `source` 元数据。

### 嵌入模型 {#s-embeddings-splitters-vector-stores-and-retrievers-the-embedding-model}

**嵌入模型（Embedding model）：** 提供 `embed_query` 与 `embed_documents` 方法，将文本转化为数值向量的对象。

捕获套件在 x86 服务器虚拟机的 Ollama 服务上使用 `langchain-ollama` 的 `OllamaEmbeddings(model="nomic-embed-text")`。由于嵌入模型是真实运行的模型，使用它的输出文件属于录制文件，标题下方标注了所用模型名称。

```listing
title: nomic-embed-text 生成的一个向量
source: capture/out/39-retrieval.txt
lang: json
---
{
  "dims": 768,
  "first 4": [
    0.051004,
    -0.024986,
    -0.178736,
    0.040572
  ],
  "repeat equal": true,
  "other text equal": false
}
```

每个向量有 768 个浮点数。同一段文本连续编码两次得到了完全相同的向量，不同文本则得到不同向量。`run.py --check` 不会逐数字比对这些向量（因为它们由模型生成），只校验文件中包含模型标识行以及 `expect.py` 列出的关键字符串。

### 向量存储 {#s-embeddings-splitters-vector-stores-and-retrievers-the-vector-store}

带上显式 ID 调用 `add_documents`，七个分块分别以 `doc-0` 至 `doc-6` 存入存储。`similarity_search_with_score` 会返回文档与相似度分数的配对。用第一块原文完全一致的文本去查询时，得分为 1.0：

```listing
title: 使用第一块原文进行的精确搜索
source: capture/out/39-retrieval.txt
lang: json
note: 第一行为查询语句，随后是首条命中结果；第二条命中已节略。
---
query 'A checkpointer saves graph state after each step. InMemorySaver keeps it in a':
[
  {
    "id": "doc-0",
    "source": "checkpoints.md",
    "score": 1.0,
…
```

紧随其后的命中是同一份文件的最后一块 `doc-2`，得分 0.556317。换成不同措辞的查询 `Where does long-term memory live?` 时，排第一的是 `stores.md` 的第一块 `doc-3`（0.683653），排第二的是 `checkpoints.md` 的 `doc-1`（0.455558）；查询 `What does a checkpointer do?` 则返回了 `doc-0`（0.68785）和 `doc-2`（0.507239）。

`InMemoryVectorStore` 接受一个 Python 函数作为 `filter`。捕获套件过滤只保留 `stores.md` 的分块，得到了 `doc-3` 和 `doc-4`。注意合作方向量存储各自采用自己的过滤语法，因此过滤条件无法在不同存储之间直接通用。调用 `delete(["doc-0"])` 移除第一块后，`get_by_ids` 就只返回了 `doc-1`；而对 `memory` 调用 `max_marginal_relevance_search` 返回了 `doc-3` 和 `doc-2`。

## 把检索器封装为工具 {#s-embeddings-splitters-vector-stores-and-retrievers-a-retriever-as-a-tool}

**向量存储检索器（Vector store retriever）：** 调用 `as_retriever()` 返回的检索器对象，按传入的 `search_kwargs` 在存储上执行单次搜索。

`create_agent` 本身没有检索参数：你需要给智能体提供一个工具，再由工具去调用检索器。捕获套件用一个普通 `@tool` 包装了检索器：

```listing
title: 检索器与对应工具包装
source: capture/s_integrations.py
lang: python
---
    retriever = store.as_retriever(search_kwargs={"k": 1})

    @tool
    def search_docs(query: str) -> str:
        """Search the local corpus."""
        return "\n".join(f"[{d.metadata['source']}] {d.page_content}" for d in retriever.invoke(query))
```

捕获套件向 Qwen3 4B 提问 `What does a checkpointer do?`。模型用这个问题调用了一次 `search_docs`，工具返回了带方括号来源名的一个分块：

```listing
title: 工具调用及其返回结果
source: capture/out/47-retrieval-agent.txt
lang: json
note: 仅保留 ToolMessage；之前的模型调用与之后的回答已节略。
---
    "type": "ToolMessage",
    "content": "[checkpoints.md] A checkpointer saves graph state after each step. InMemorySaver keeps it in a",
    "name": "search_docs",
    "id": "<uuid-3>",
    "tool_call_id": "<uuid-2>",
    "status": "success"
```

检索器准确返回了 7 个分块中的第 0 块（`checkpoints.md` 的首块），正好回答了问题；模型也据此答道：`A checkpointer saves the graph state after each step. For example, the InMemorySaver keeps the state in memory.`。不过由于 `k=1`，模型只看到了这一块——它在 `keeps it in a` 处截断，后面的 `dict` 和 `SqliteSaver` 落在模型没拿到的 `doc-1` 里。因此模型回答本身是对的，但完整度完全受限于它拿到的这一块。

务必把来源信息写进工具返回的文本内容里。模型只能看到 `ToolMessage` 的内容（content），所以只有工具把文件名放进这段文本，模型才有可能引用出处。core 还内置了 `create_retriever_tool`，只需传入检索器、名称和描述即可构建同类工具 {{code libs/core/langchain_core/tools/retriever.py}}；如果配合 `response_format="content_and_artifact"`，它还会把原始文档列表作为消息的 artifact 保留下来。

索引阶段与查询阶段做的是完全不同的事：捕获套件在智能体启动前把每个分块统一向量化一次，而每次工具调用只对查询语句做向量化。具备持久化能力的存储（如独立部署的合作方向量数据库）会在重启后保留索引结果，而 `InMemoryVectorStore` 在进程结束时就会全部清空。

```takeaways
- 从 langchain_core 导入检索基类，从 langchain_text_splitters 导入文本分割器。
- 选用向量存储时先找对应的合作方包，而不要直接安装 langchain-community。
- 通过工具向智能体暴露检索器，并把来源信息直接写进返回文本中。
- 评判模型回答前，先检查检索器实际返回了哪个分块。
- 在智能体运行之外的索引阶段提前对语料库完成一次性向量嵌入。
```

Sources: capture/s_integrations.py, capture/out/39-retrieval.txt, capture/out/47-retrieval-agent.txt; libs/core/langchain_core/retrievers.py、libs/core/langchain_core/vectorstores/in_memory.py、libs/core/langchain_core/vectorstores/base.py、libs/core/langchain_core/tools/retriever.py、libs/langchain_v1/langchain/embeddings/__init__.py 与 libs/partners（langchain==1.5.0）; libs/partners/ollama/langchain_ollama/embeddings.py（langchain-ollama 1.1.0）; docs.langchain.com（docs 提交 04d4d4a：oss/python/releases/langchain-v1、oss/python/deepagents/retrieval、oss/python/langchain/knowledge-base）; 已归档的 langchain-community 仓库（读取于 2026-11-14）。
