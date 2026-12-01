# 面向本地语料库的检索智能体

> 检索智能体由两个可能各自出错的部分组成：检索器是否找到了正确段落，以及模型是否调用了检索器——因此两者必须分开测试。

你的团队希望直接基于自有文档回答问题，并且每条结论都要附上来源文件名。你搭好了向量存储、给智能体配了搜索工具，最初几次回答看起来都不错。直到有人问了一个文档里一字不差写着答案的问题，智能体却回答“文档中没有涉及该内容”。

读完本节后，你将能够基于本地嵌入模型构建检索智能体并记录每条回答的出处，并准确区分错误究竟出在检索器还是模型本身。

## 本演示构建的内容 {#s-a-retrieval-agent-over-a-local-corpus-what-the-demo-builds}

语料库由本课程仓库中的六份课程文档组成，主题涵盖嵌入、RAG、LangGraph、智能体框架与持久执行，总计约 89,600 个字符。由于仓库采用 MIT 许可，演示脚本直接从原路径读取这些文件，并记录它们的 SHA-256 哈希值。

本演示综合应用了以下几节的知识：

- [嵌入、文本分割器、向量存储与检索器](#s-embeddings-splitters-vector-stores-and-retrievers)：文本分割器、向量存储与 `create_retriever_tool`。
- [工具、ToolRuntime 与工具错误](#s-tools-toolruntime-and-tool-errors)：模型只能看到 `ToolMessage` 的文本内容，因此来源路径必须放进文本里。
- [系统提示词](#s-the-system-prompt)：要求引用每条结论的来源，并在课程未覆盖时如实说明。

## 流水线设计 {#s-a-retrieval-agent-over-a-local-corpus-the-pipeline}

`nomic-embed-text` 要求给输入文本加上任务前缀：文档段落加 `search_document:`，查询问题加 `search_query:`。由于 `OllamaEmbeddings` 会把传入的文本原封不动地发给模型 {{code langchain_ollama/embeddings.py}}，演示脚本对它做了一层包装：

```listing
title: 嵌入模型包装类
source: capture/demos/retrieval-agent/retrieval_agent.py
lang: python
---
class NomicEmbeddings(Embeddings):
    def __init__(self, model="nomic-embed-text"):
        self.inner = OllamaEmbeddings(model=model)

    def embed_documents(self, texts):
        return self.inner.embed_documents([f"search_document: {t}" for t in texts])

    def embed_query(self, text):
        return self.inner.embed_query(f"search_query: {text}")
```

分割器把文件切分成最大 1,000 字符、重叠 150 字符的分块，并开启 `add_start_index=True` 记录每个分块在原文件中的字符偏移量，从而使命中结果能够精确定位到文件位置。存储采用每次运行时现场重建的 `InMemoryVectorStore`。

搜索工具通过 `create_retriever_tool` 创建：它的文档提示词（document prompt）把文件路径放进方括号并写在每段内容之前；同时配合 `content_and_artifact`，原始文档列表会作为消息 artifact 留存下来，使脚本能够逐一核对模型引用的出处是否真的出现在检索结果里：

```listing
title: 将检索器包装为工具
source: capture/demos/retrieval-agent/retrieval_agent.py
lang: python
---
    retriever = store.as_retriever(search_kwargs={"k": 4})
    search = create_retriever_tool(
        retriever,
        "search_lessons",
        "Search the engineering lessons. Returns the four best passages, each with its source path.",
        document_prompt=PromptTemplate.from_template("[{source}]\n{page_content}"),
        response_format="content_and_artifact",
    )
    agent = create_agent(model(), tools=[search], system_prompt=SYSTEM_PROMPT)
```

在每次启动智能体之前，脚本都会先直接检索存储并打印前四条命中结果——无论模型随后怎么表现，这几行输出都能单独检验检索器本身的效果。

## 录制运行过程 {#s-a-retrieval-agent-over-a-local-corpus-the-recorded-run}

演示共提出五个问题：其中四个在某份课程文件里有明确答案，另一个（关于该买哪款 GPU）语料库中并不包含。脚本分别使用 Qwen3 4B 与 Qwen3 8B 各运行了一次。

切分后共得到 122 个分块，全部向量化耗时 2.2 秒。对于关于 Matryoshka 嵌入的问题，检索器排在第一的命中正是目标文件；Qwen3 8B 发起了搜索、正确作答并准确引用了该文件：

```listing
title: 一道问题在 Qwen3 8B 上的运行过程
source: capture/lab/retrieval-agent/run-8b.log
lang: text
---
== matryoshka: How much storage does Matryoshka truncation from 1536 to 256 dimensions save, and what does it cost in accuracy?
  top-4      0.791  phases/11-llm-engineering/04-embeddings/docs/en.md @ 12305
  top-4      0.664  phases/11-llm-engineering/06-rag/docs/en.md @ 4675
  top-4      0.658  phases/11-llm-engineering/04-embeddings/docs/en.md @ 21476
  top-4      0.654  phases/11-llm-engineering/04-embeddings/docs/en.md @ 12982
  search     Matryoshka truncation from 1536 to 256 dimensions
  returned   11-llm-engineering/04-embeddings, 11-llm-engineering/06-rag, 11-llm-engineering/04-embeddings, 11-llm-engineering/04-embeddings
  answer     Requesting 256 dimensions instead of 1536 cuts storage by 6x with roughly 3-5% accuracy loss on MTEB benchmarks [phases/11-llm-engineering/04-embeddings/docs/en.md].
  cited      phases/11-llm-engineering/04-embeddings/docs/en.md
  check      cited an expected source: True; every citation was returned by a search: True
  model calls 2, prompt tokens 1802, 10.3 s
```

Qwen3 4B 拿到的前四条命中其实完全一样（因为检索器不依赖对话模型），但它压根没有调用搜索工具：

```listing
title: 同一道问题在 Qwen3 4B 上的运行过程
source: capture/lab/retrieval-agent/run-4b.log
lang: text
note: 前四条命中已节略，内容与 Qwen3 8B 运行中的完全相同。
---
== matryoshka: How much storage does Matryoshka truncation from 1536 to 256 dimensions save, and what does it cost in accuracy?
…
  answer     The lessons do not cover the topic of Matryoshka truncation, storage savings, or accuracy costs. Therefore, the lessons do not cover it [none].
  cited      nothing
  check      cited an expected source: False; every citation was returned by a search: True
  model calls 1, prompt tokens 291, 0.9 s
```

## 这次运行说明了什么 {#s-a-retrieval-agent-over-a-local-corpus-what-the-run-shows}

**我们实测了**两个模型各自的一轮完整运行：环境为 Mac（配备 10 核与 64 GiB 内存的 Apple M1 Max）、Ollama 0.31.1，每个模型回答五个问题。

| 问题 | 首条命中是否为正确文件 | Qwen3 4B | Qwen3 8B |
|---|---|---|---|
| 无归约器的字段会发生什么 | 是 | 未搜索，回答未覆盖 | 未搜索，回答未覆盖 |
| Matryoshka 截断 | 是 | 未搜索，回答未覆盖 | 已搜索，引用了正确文件 |
| 可靠性衰减 | 是 | 未搜索，回答未覆盖 | 已搜索，引用了正确文件 |
| 检查点的键 | 是 | 未搜索，回答未覆盖 | 已搜索，引用了正确文件 |
| 该购买哪款 GPU | 语料库中无此内容 | 回答未覆盖 | 回答未覆盖 |

对于语料库能回答的全部四个问题，检索器每一次都把正确文件排在了第一位。所有失误都源自模型侧：Qwen3 4B 每次都只读了一遍提示词就直接答“未覆盖”，一次也没有调用 `search_lessons`；Qwen3 8B 也在归约器那题上跳过了搜索。而在两个模型实际写出的所有引用中，每一处出处都确实来自该轮运行检索返回过的文件。

因此，当智能体回答“文档没有涵盖该问题”时，在急着调整检索器之前，先去追踪日志里检查它到底有没有发起工具调用：根本没搜索是模型的问题，搜了却返回了错误段落才是检索器的问题。

```takeaways
- 把来源路径写进每段返回文本中，因为模型只能看到这段文本。
- 将原始文档保留在 artifact 里，并用它们核对模型给出的每一处引用。
- 在每次回答旁单独打印检索器的前几名命中结果，以便独立测试检索器本身。
- 动手调整分块或嵌入参数前，先确认模型是否真的发起了工具调用。
- 务必加上你的嵌入模型所要求的任务前缀。
```

Sources: capture/demos/retrieval-agent/retrieval_agent.py, capture/demos/retrieval-agent/run.sh, capture/demos/retrieval-agent/README.md; capture/lab/retrieval-agent/run-4b.log, capture/lab/retrieval-agent/run-8b.log, capture/lab/retrieval-agent/run-4b.jsonl, capture/lab/retrieval-agent/run-8b.jsonl, capture/lab/retrieval-agent/corpus.txt, capture/lab/summary/demos-mac.json; libs/core/langchain_core/tools/retriever.py（版本 langchain-core 1.8.0）; langchain_ollama/embeddings.py（版本 langchain-ollama 1.1.0）。
