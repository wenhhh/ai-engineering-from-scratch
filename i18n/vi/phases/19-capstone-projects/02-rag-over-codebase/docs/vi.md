# 综合实践 02:代码库 RAG,跨仓库语义搜索(Capstone 02  RAG trên Codebase)

> 2026 năm, mỗi tổ chức xây dựng trưởng thành có hiểu biết về ngữ nghĩa chứ không chỉ phù hợp với các chuỗi tìm kiếm mã nội bộ.

**Type:** Capstone
**Languages:** Python (ingestion), TypeScript (API + UI, retrieval scaffold)
**Prerequisites:** 阶段 5（自然语言处理基础）、阶段 7（Transformer）、阶段 11（大语言模型工程）、阶段 13（工具）、阶段 17（基础设施）
**涉及阶段（Phases exercised）：**P5 · P7 · P11 · P13 · P17
**Time:** 30 小时

## 问题(vấn đề)

Đến năm 2026, mỗi bộ phận có mã hóa có một tầng kiểm tra thư viện, bởi vì chỉ dựa vào cửa sổ dưới đây không thể giải quyết được các vấn đề trên kho chứa. Từ khóa 1M của Claude có thể giúp đỡ, nhưng không thể loại bỏ sự cần thiết của việc tìm kiếm thứ tự.

Bạn cần phải theo dõi các nhóm kho thực tế, chứ không phải là một kho giáo dục đơn lẻ, đo MRR@10 引用忠诚度和增量新鲜度来学习── thất bại mô hình từ cơ sở hạ tầng: có 100k 文件单体仓库、一次改半文件推送,以及必须跨四仓库才能正确回答查询──

## 概念(Concept)

AST 感知摄取流水线使用树座器 解析每个文件,提取函数和类节点,在节点边界切块,而不是固定词元窗口──每个块有三种表示:密嵌入(Voyage-code-3或名字-embed-code)、稀疏 BM25 词项、简短自然语言摘要──摘要增加第三种可检查模态:用户问X 如何授权,摘要会提及authz,即使代码只有`check_permission`

检索采用混合方式――查询同时发发发密和 BM25 搜索,合并前 k 项,将并集交交交叉编码器重排器(Cross-encoder Reranker), ví dụ như Cohere rerank-3 hoặc bge-reranker-v2-gemma-2b。重排表送入长上下文答生成器, ví dụ带提示词缓存的Claude Sonnet 4.7, hoặc tự托管 Llama 3.3 70B, yêu cầu mỗi luận tài liệu và phạm vi truy cập.

增量新鲜度是基础设施问题――Git push 触发差异计算,识别变化的文件和符号―― chỉ có các khối mã bị ảnh hưởng tái nhúng, các bên mã qua các mã bị ảnh hưởng, chẳng hạn như nhập và phương pháp调用, tái tính―― mỗi lần gửi không cần phải xử lý lại 2M 行, cũng có thể giữ được chỉ dẫn phù hợp――

## 架构(Kiến trúc)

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

- 解析:tree-sitter, cung cấp 17 种语言语法, bao gồm Python、TS、Rust、Go、Java、C++ và như vậy
- 密嵌入(Dense Embeddings):托管 Voyage-code-3 或自托管 nomic-embed-code-v1.5,bge-code-v1 作为后备
- 稀疏索引(Sparse Index):Rust 编写的Tantivy, sử dụng BM25F, đối với các符号名和主体设置不同字段权重
- Kỹ thuật toán: Quảng cáo 1.12 混合搜索; Kỹ thuật toán nhỏ hơn 50M của nhóm cũng có thể sử dụng pgvector + pgvector scale
- 代码块摘要模型:Claude Haiku 4.5 或 Gemini 2.5 Flash,使用提示词缓存
- 重排序器:Cohere renank-3 hoặc tự托管 bge-renanker-v2-gemma-2b
- 编排:LlamaIndex Workflows 负责摄取,LangGraph 负责查询智能体
- 回答生成器:Claude Sonnet 4.7,1M 上下文与提示词缓存
- 符号图(Symbol Graph):托管 Neo4j hoặc嵌入式 kuzu, lưu trữ导入边和调用边
- 可观测性: Mỗi lần kiểm tra và tạo bước có Langfuse 跨度

```figure
ce-hybrid-retrieval
```

## 动手实现(Construit It)

1. **摄取遍历器。**Mỗi lần gửi 子触发时遍历 git 历史, thu thập các tập tin biến đổi.`{repo, path, start_line, end_line, symbol, body}`

2. **代码块摘要器。**Để phân tích khối mã hóa được gửi đến Haiku 4.5, hãy lưu trữ các phần mềm có sẵn.

3. **嵌入池。**两个并行队列:密码队列,Voyage-code-3 每批128;摘要队列, sử dụng mô hình giống nhau nhưng输入摘要字符串──向量写入 Qdrant,载荷为`{repo, path, start_line, end_line, symbol, kind}`

4. **BM25 索引。**Sử dụng字段加权 Tantivy 索引:符号名权重 4、符号主体权重 1、摘要权重 2──同时支持查找名为 X的函数和查找执行 X的函数──

5. **符号图。**逐代码块记录导入边(当前文件使用仓库 Z 的符号 Y) 调用边(当前函数调用类 C 的方法 M) 和继承边,存入 kuzu──查询时用于跨仓库边界扩展检索──

6. **查询智能体。**LangGraph 包含三个节点──`retrieve`Và hành trình phát triển 密与 BM25 搜索,按 (repo, path, symbol) 去重──`rerank`Sử dụng giao dịch đánh giá 50 bài, giữ 10 bài.`synth`调用 Claude Sonnet 4.7,将重排代码块放入上下文,缓存系统提示词,并要求 file:line 引用。

7. **强制引用。**解析模型输出, bất cứ gì `(repo/path:start-end)`点的论断都标记为重新问问或删除── chỉ được trả lời bởi người dùng.

8. **增量重建索引。**Mỗi lần webhook  tính toán các phân loại mã khác nhau. Chỉ cần để tái nhúng các khối mã thay đổi văn bản, chỉ để nhập các khối mã thay đổi trọng số mã bên cạnh.

9. **评估。**Đối với 100 vấn đề trên kho hàng 标注金标准文件:line 答案,衡量MRR@10、nDCG@10、引用忠实度(具有可验证点的论断比例) và p50/p99 延迟──

## 实际应用( Sử dụng nó)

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

## 交付成果(Ship It)

交付技能为 `outputs/skill-codebase-rag.md`❖ Được cung cấp các ngôn ngữ kho, nó xây dựng các dòng nước hấp thụ, các chỉ số và các câu hỏi thông minh, trả lời với câu trả lời cho các câu hỏi trên các kho.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 检索质量 | 100 问题留出集上的 MRR@10 与 nDCG@10 |
| 20 | 引用忠实度 | 回答中具有可验证 file:line 锚点的论断比例 |
| 20 | 延迟与规模 | 在该索引语料规模上，10k QPS 时的 p95 查询延迟 |
| 20 | 增量索引正确性 | 50 文件提交从 git push 到可搜索的耗时 |
| 15 | 用户体验与回答格式 | 引用可点击性、片段预览、追问入口 |
| **100** | | |

## 练习(Các bài tập)

1. Để thay đổi Voyage-code-3 thành tự quản lý danh tính-embed-code── đo MRR@10 差值, báo cáo có giảm khoảng cách sau xếp hạng lại không──

2. Đối với các ngôn ngữ, các ngôn ngữ có thể được sử dụng để tạo ra các mô hình, và các ngôn ngữ có thể được sử dụng để tạo ra các mô hình.

3. Trong quy mô nội dung của bạn so với tìm kiếm hỗn hợp Qdrant với pgvector + pgvector scale, báo cáo khối lượng lớn 1 giờ của p99。

4. 添加基于采样漂移检查:每周重跑 100 问题评估,MRR@10 下降 > 5% 时告警──

5. 扩展到跨语言符号解析, ví dụ Python 函数通过gRPC 调用 Go 服务──用符号图连接两者──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| AST 感知分块（AST-aware Chunking） | “函数级切分” | 在 tree-sitter 节点边界切分代码，而不是固定词元窗口 |
| 混合搜索（Hybrid Search） | “稠密 + 稀疏” | 并行运行 BM25 与向量搜索，合并前 k 项，再重排序 |
| 交叉编码器重排序（Cross-encoder Rerank） | “二阶段排序” | 联合评价每个查询—候选对，比余弦相似度更准确 |
| 提示词缓存（Prompt Caching） | “缓存系统提示词” | 2026 年 Claude / OpenAI 功能，重复前缀词元最高可获得 90% 折扣 |
| 符号图（Symbol Graph） | “代码图” | 跨文件和仓库的导入、调用、继承边 |
| 引用忠实度（Citation Faithfulness） | “有依据回答率” | 用户可点击锚点并阅读引用片段来验证的论断比例 |
| 增量重建索引（Incremental Re-index） | “推送到搜索时间” | 从 git push 到变化符号可查询的实际耗时 |

## 延伸阅读(Vì tiếp tục đọc)

- [Sourcegraph Amp](https://ampcode.com): sản xuất cấp跨仓库代码智能
- [Sourcegraph Cody 的 RAG 架构](https://sourcegraph.com/blog/how-cody-understands-your-codebase): 本综合实践的深入参考
- [Aider 仓库映射](https://aider.chat/docs/repomap.html): dựa trên người ngồi trên cây 排序的仓库视图
- [Augment Code 企业图谱](https://www.augmentcode.com): thương mại
- [Qdrant 混合搜索文档](https://qdrant.tech/documentation/concepts/hybrid-queries/): để thực hiện
- [Voyage AI 代码嵌入](https://docs.voyageai.com/docs/embeddings): Mã du lịch-3 细节
- [Cohere rerank-3](https://docs.cohere.com/reference/rerank):交叉编码器 tham khảo
- [Pinterest MCP 内部搜索](https://medium.com/pinterest-engineering): nội bộ nền tảng
