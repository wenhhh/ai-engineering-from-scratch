# 综合实践 02:代码库 RAG,跨仓库语义搜索(Capstone 02  RAG sobre Codebase)

> 2026 ano, cada organização de projeto maduro tem um entendimento de significado e não apenas de combinação de filamentos de busca de código interno. Amp Amp, Cursor, código de código.

**Type:** Capstone
**Languages:** Python (ingestion), TypeScript (API + UI, retrieval scaffold)
**Prerequisites:** 阶段 5（自然语言处理基础）、阶段 7（Transformer）、阶段 11（大语言模型工程）、阶段 13（工具）、阶段 17（基础设施）
**涉及阶段（Phases exercised）：**P5 · P7 · P11 · P13 · P17
**Time:** 30 小时

## 问题(Problema)

Até 2026, cada corpo inteligente de código de vanguarda tem uma camada de pesquisa de código, pois sozinho não pode resolver o problema de armazenamento através da janela abaixo. A seguinte definição de código de Claude em 1M pode ajudar, mas não pode eliminar a necessidade de pesquisa de ordem.

Você deve medir a fidelidade e a novidade de cada armazenamento através de um índice, não de um único armazenamento de instruções, mas de um grupo de armazenamento real.

## 概念(Concept)

AST 感知摄取流水线用树座仪 解析每个文件,提取函数和类节点,在节点边界切块,而不是固定词元窗口──每块有三种表示:密嵌入:旅行代码-3或名字嵌入代码)、稀疏 BM25 词项、简短自然语言摘要──摘要增加第三种可检查模态:用户问X 如何授权,摘要会提及authz,即使代码只有`check_permission`- Não.

检索采用混合方式──查询同时发发发密和 BM25 搜索,合并前 k 项,将并集交交交叉编码器重排序器(Cross-encoder Reranker), tais como Cohere rerank-3 ou bge-reranker-v2-gemma-2b──重排列送入长上下文答生成器,例如带提示词缓存的Claude Sonnet 4.7,或自托管 Llama 3.3 70B, requer cada conclusão citação dos documentos e da gama──后置过器拒绝无答──

增量新鲜度是基础设施问题――Git push 触发差异计算,识别变化的文件和符号―― só são reinsertados blocos de códigos afetados, são reinsertados os símbolos de códigos transfronteiras afetados, tais como introdução e método de调用, recalculação――

## Arquitetura

```
git push --> webhook --> 摄取工作器（LlamaIndex Workflow）
                           |
                           v
             tree-sitter 解析 + AST 分块
                           |
            +--------------+----------------+
            v              v                v
          稠密嵌入      BM25 索引       摘要（LLM）
        (Voyage / bge)  (Tantivy)        (Haiku 4.5)
            |              |                |
            +------> Qdrant / pgvector <----+
                            |
                            v
                      符号图（Neo4j / kuzu）
                            |
  查询 --> LangGraph 智能体（检索 -> 重排序 -> 生成）
                            |
                            v
                 Claude Sonnet 4.7，1M 上下文
                            |
                            v
                 回答 + file:line 引用
```

## 技术(Stack)

- 解析:tree-sitter, fornece 17 种语言语法, incluindo Python、TS、Rust、Go、Java、C++ etc
- 密嵌入(Dense Embeddings):托管 Voyage-code-3 或自托管 nomic-embed-code-v1.5,bge-code-v1 作为后备
- 稀疏索引(Sparse Index):Rust 编写的Tantify, em uso do BM25F, para definir diferentes tipos de peso
- Formas de pesquisa combinadas: Qdrant 1.12 混合搜索; Formas de pesquisa combinadas:
- 代码块摘要模型:Claude Haiku 4.5 或 Gemini 2.5 Flash,使用提示词缓存
- 重排序器:Cohere rerank-3 ou自托管 bge-reranker-v2-gemma-2b
- 编排:LlamaIndex Workflows 负责摄取,LangGraph 负责查询智能体
- 回答生成器:Claude Sonnet 4.7,1M 上下文与提示词缓存
- 符号图(Symbol Graph):托管 Neo4j ou embutida em kuzu, armazenamento导入边和调用边
- 可观测性: cada processo de pesquisa e geração tem Langfuse 跨度

```figure
ce-hybrid-retrieval
```

## 动手实现(Construir)

1. **摄取遍历器。**Cada vez que você faz o seu trabalho, você pode fazer o seu trabalho com o seu próprio nome.`{repo, path, start_line, end_line, symbol, body}`- Não.

2. **代码块摘要器。**Para o sistema, o código deve ser enviado para Haiku 4.5, para o sistema, o código deve ser enviado para Haiku 4.5, para o sistema, o código deve ser enviado para Haiku 4.5, para o sistema, o código deve ser enviado para Haiku 4.5, para o sistema, o código deve ser enviado para Haiku 4.5, para o sistema, o código deve ser enviado para Haiku 4.5, para Haiku 4.5, para o sistema deve ser enviado para Haiku 4.5, para Haiku 4.5, para o sistema deve ser enviado para Haiku 4.5, para Haiku 4.5, para Haiku 4.5, para a função deve ser enviado para Haiku 4.5, para Haiku 4.5, para Haiku 4.5.

3. **嵌入池。**两个并行队列:密代码队列,Voyage-code-3 每批128;摘要队列, usando o mesmo modelo, mas输入摘要字符串──向量写入 Qdrant,载荷为 `{repo, path, start_line, end_line, symbol, kind}`- Não.

4. **BM25 索引。**Utilize字段加权 Tantivy 索引:符号名权重 4、符号主体权重 1、摘要权重 2──同时支持查找名字 X 的函数和查找执行 X 的函数──

5. **符号图。**逐代码块记录导入边(当前文件使用仓库 Z 的符号 Y) 调用边(当前函数调用类 C 的方法 M) 和继承边,存入 kuzu──查询时用于跨仓库边界扩展检索──

6. **查询智能体。**O LangGraph contém três pontos:`retrieve`Exibição: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Redação: Reda: Redação: Redação: Redação: Reda: Reda: Reda: Redação: Redação: Reda: Redação: Reda: Reda: Reda: Reda: Reda: Redação: Reda: Reda: Reda: Reda: Reda: Reda: Reda: Reda: Reda: Reda: Reda: Reda: Reda: Reda: Reda: Reda`rerank`Us交叉编码器评估前 50 项,保留前 10 项.`synth`调用 Claude Sonnet 4.7,将重排代码块放入上下文,缓存系统提示词,并要求 file:line 引用──

7. **强制引用。**解析模型输出, qualquer coisa sem `(repo/path:start-end)`点的论断都标记为重新问问或删除──只给用户回复带引用的答案──

8. **增量重建索引。**Cada webhook  calcular o código de diferença. Apenas para o bloco de código que muda de texto reinserir, apenas para o bloco de código que muda de importação re-calculação de código de bordo.

9. **评估。**Para 100 个跨仓库问题标注金标准文件:line 答案,衡量MRR@10、nDCG@10、引用忠实度(具有可验证点的论断比例) 和 p50/p99 延迟──

## 实际应用(Use It)

```
$ code-rag ask "how is S3 multipart abort wired into our retry budget?"
[retrieve]  12 chunks dense + 7 chunks bm25, 16 unique after dedup
[rerank]    top-5 kept (cohere rerank-3)
[synth]     claude-sonnet-4.7, cache hit rate 68%, 2.1s
answer:
  Multipart aborts are triggered by `AbortMultipartOnFail` in
  services/uploader/retry.go:122-148, which decrements the per-bucket
  retry budget defined in config/budgets.yaml:34-51 ...
  citations: [services/uploader/retry.go:122-148, config/budgets.yaml:34-51,
              libs/s3client/multipart.ts:44-61]
```

## 交付成果(Enviá-lo)

交付技能为 `outputs/skill-codebase-rag.md` Foram fornecidos os materiais de armazenamento, construído em linha de absorção de água, índice e consulta inteligentes, para responder às questões de armazenamento através de citações.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 检索质量 | 100 问题留出集上的 MRR@10 与 nDCG@10 |
| 20 | 引用忠实度 | 回答中具有可验证 file:line 锚点的论断比例 |
| 20 | 延迟与规模 | 在该索引语料规模上，10k QPS 时的 p95 查询延迟 |
| 20 | 增量索引正确性 | 50 文件提交从 git push 到可搜索的耗时 |
| 15 | 用户体验与回答格式 | 引用可点击性、片段预览、追问入口 |
| **100** | | |

## 练习(Exercícios)

1. O código de viagem-3 será substituído por código de auto-confiança nominal.

2. Para o material injectado 20% 生成代码, é a forma de código de produção, reavaliação e observação de pesquisa de contaminação, para o carregamento de dados, redução do peso de dados.

3. Em comparação com a escala de seu conteúdo, pesquisa misturada com pgvector + pgvector, relatar volume de volume 1 ‰ p99¬.

4. 添加基于采样漂移检查:每周重跑 100 问题评估,MRR@10 下降 > 5% 时告警──

5. 扩展到跨语言符号解析, por exemplo Python 函数通过gRPC 调用 Go 服务──用符号图连接两者──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| AST 感知分块（AST-aware Chunking） | “函数级切分” | 在 tree-sitter 节点边界切分代码，而不是固定词元窗口 |
| 混合搜索（Hybrid Search） | “稠密 + 稀疏” | 并行运行 BM25 与向量搜索，合并前 k 项，再重排序 |
| 交叉编码器重排序（Cross-encoder Rerank） | “二阶段排序” | 联合评价每个查询—候选对，比余弦相似度更准确 |
| 提示词缓存（Prompt Caching） | “缓存系统提示词” | 2026 年 Claude / OpenAI 功能，重复前缀词元最高可获得 90% 折扣 |
| 符号图（Symbol Graph） | “代码图” | 跨文件和仓库的导入、调用、继承边 |
| 引用忠实度（Citation Faithfulness） | “有依据回答率” | 用户可点击锚点并阅读引用片段来验证的论断比例 |
| 增量重建索引（Incremental Re-index） | “推送到搜索时间” | 从 git push 到变化符号可查询的实际耗时 |

## 延伸阅读(Ler mais)

- [Sourcegraph Amp](https://ampcode.com): produção nível transnacionalismo
- [Sourcegraph Cody 的 RAG 架构](https://sourcegraph.com/blog/how-cody-understands-your-codebase)Referência: 本综合实践的深入参考
- [Aider 仓库映射](https://aider.chat/docs/repomap.html)Baseado em árvore-servidor 排序的仓库视图
- [Augment Code 企业图谱](https://www.augmentcode.com): Comércio
- [Qdrant 混合搜索文档](https://qdrant.tech/documentation/concepts/hybrid-queries/): referência realização
- [Voyage AI 代码嵌入](https://docs.voyageai.com/docs/embeddings):Code de viagem-3 细节
- [Cohere rerank-3](https://docs.cohere.com/reference/rerank)Interface:
- [Pinterest MCP 内部搜索](https://medium.com/pinterest-engineering): plataforma interna referência
