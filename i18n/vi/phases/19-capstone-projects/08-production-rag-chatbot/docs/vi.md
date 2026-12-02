# 综合实践 08:受监管垂直领域的生产级检索增强生成聊天机器人(Production RAG Chatbot cho một định hình điều chỉnh)

> Năm 2026, Harvey、Glean、Mendable 和 LlamaCloud đều sử dụng cùng một hình thức sản xuất. Với docling hoặc Unstructured 摄取内容, sử dụng ColPali 处理视觉信息; thực hiện hỗn hợp tìm kiếm; thực hiện Hybrid Search), sử dụng bge-reranker-v2-gemma 重排序;Re-Ranking; bởi Claude Sonnet 4.7 综合生成(Synthesis),提示词缓存(Prompt Caching) tỷ lệ dự án đạt 6080%; sử dụng Llama Guard 4 和 Ne Guardrails 防护, Set Langfuse 和 Phoenix 观看板, RAGAS trong 200 黄金集金) 评分.

**Type:** Capstone
**Languages:** Python (pipeline + API), TypeScript (chat UI, pipeline scaffold)
**Prerequisites:** 阶段 5（自然语言处理，NLP）、阶段 7（Transformer）、阶段 11（大语言模型工程）、阶段 12（多模态）、阶段 17（基础设施）、阶段 18（安全）
**涉及阶段（Phases exercised）:**P5 · P7 · P11 · P12 · P17 · P18
**Time:** 30 小时

## 问题(vấn đề)

Trong lĩnh vực quản lý, tìm kiếm tăng cường sản xuất (Retrieval-Augmented Generation, RAG), như hợp đồng pháp, chương trình thử nghiệm lâm sàng và quy định bảo hiểm, là hình thức sản xuất nhiều nhất được giao vào năm 2026 vì Return on Investment, ROI) xác định,风险后果具体――Harvey(Allen & Overy) đã xây dựng hệ thống này cho lĩnh vực pháp lý.

难点不在模型,而在考虑司法管辖区的合规要求(HIPAA、GDPR、SOC2) 引用级可审计性、成本控制(命中率高时提示词缓存可节省 6090% 费用) 通过RAGAS 忠诚度(忠诚度) 检测幻觉(幻觉),以及源文档更新而索引未跟进时的漂移检测──本综合实践要求交付全部能力,使用200 黄金套装,并配备题队红件──

## 概念(Concept)

流水线分为两侧──**摄取（Ingestion）**:docling hoặc Unstructured 解析结构化文档;ColPali 处理视觉内容丰富的文档;分块(Chunk) phụ lục摘要、标签和基于角色的访问标签──向量存入pgvector + pgvector scale(少于5000万向量) 或Qdrant Cloud;旁路运行稀疏BM25。**对话（Conversation）**LongGraph  quản lý ký ức và nhiều vòng giao lưu; mỗi truy vấn thực hiện kiểm tra hỗn hợp, sử dụng bge-reranker-v2-gemma-2b 重排序, tái do Claude Sonnet 4.7 综合生成(启用提示词缓存),输出经过Llama Guard 4 和 NeMo Guardrails,最终返回定引用的回答──

评估 có bốn tầng.**黄金集（Golden Set）**组带引用已标记问答, dùng để kiểm tra sự chính xác**红队测试（Red Team）**:越狱(Jailbreak)、个人身份信息(个人识别信息,PII)提取尝试和领域外问题,用于检验安全。**RAGAS**: mỗi vòng tự động đánh giá độ trung thành, câu trả lời liên quan, câu trả lời có liên quan,**漂移仪表盘（Drift Dashboard）**:Arize Phoenix hàng tuần giám sát kiểm tra chất lượng và nhận thức

提示词缓存 là chìa khóa giảm chi phí. Claude 4.5+ 和 GPT-5+ 支持缓存系统提示词与检索上下文. 在 6080%命中率下, mỗi chi phí truy vấn giảm xuống đến gốc三分之一至五分之一.

## 架构(Kiến trúc)

```
文档（合同、方案、条款）
      |
      v
docling / Unstructured 解析 + ColPali 处理视觉内容
      |
      v
分块 + 摘要 + 角色标签 + 司法管辖区标签
      |
      v
pgvector + pgvectorscale  +  BM25 (Tantivy)
      |
查询 + 角色 + 司法管辖区
      |
      v
LangGraph 对话智能体（Conversational Agent）
   +--- 检索（混合）
   +--- 按角色 + 司法管辖区过滤
   +--- 重排序（bge-reranker-v2-gemma-2b 或 Voyage rerank-2）
   +--- 综合生成（Claude Sonnet 4.7，提示词已缓存）
   +--- 防护（Llama Guard 4 + NeMo Guardrails + Presidio 输出 PII 清理）
   +--- 引用 + 返回
      |
      v
评估：
  RAGAS faithfulness / answer_relevance / context_precision（在线）
  Langfuse 标注队列（抽样）
  Arize Phoenix 漂移监控（每周）
  红队套件（发布前）
```

## 技术(Stack)

- 摄取:Unstructured.io hoặc docling 处理结构化文档;ColPali 处理视觉内容丰富的 PDF
- 向量数据库(Vector DB): ít hơn 50000000向量时使用pgvector + pgvectorskale,否则使用Qdrant Cloud
- 稀疏检索(Sparse):带字段权重的 Tantivy BM25
- 编排(Orchestration):LlamaIndex Workflows 负责摄取,LangGraph 负责对话
- 重排序器(Re-Ranker):自托管 bge-re-ranker-v2-gemma-2b hoặc托管 Voyage renank-2
- 大语言模型(Large Language Model,LLM):Claude Sonnet 4.7 启用提示词缓存;自托管 Llama 3.3 70B 作为备用
- 评估: 在线 RAGAS 0.2,DeepEval dùng cho ảo giác và hơn tù套件
- 可观测性(Observability):自托管 Langfuse 带标注队列;Arize Phoenix 检测漂移
- 防护机制(Guardrails):Llama Guard 4 输入/输出分类器、NeMo Guardrails v0.12 策略、Presidio PII 清理
- 合规(Compliance):分块附基于角色的访问标签; vì GDPR/HIPAA 附司法管辖区标签

```figure
canary-rollout
```

## 动手实现(Construit It)

1. **摄取（Ingestion）。**Sử dụng không cấu trúc hoặc docling 解析语料(formal construction recommendation 100010000 份文档)。扫描页或视觉内容多的页交由 ColPali 处理──生成附摘要、角色标签、司法管辖区标签的分块──

2. **索引（Index）。**将密嵌入(Dense Embedding,Voyage-3 或 Nomic-embed-v2)写入 pgvector + pgvector scale──通过 Tantivy 创建 BM25 辅助索引──将角色和司法管辖区过信息作为载荷(Payload)──

3. **混合检索（Hybrid Retrieve）。**Trước theo vai trò với các khu vực quản lý pháp lý, tiếp tục thực hiện kiểm tra mật với BM25; sử dụng倒数排名融合 (đối hợp xếp hạng tương đối, RRF) hợp并; trước 20 项交给重排序器, trước 5 项交给生成器。

4. **启用提示词缓存的综合生成（Synthesize with Prompt Caching）。**系统提示词和静态策略 được đặt vào đầu缓存,重排后的上下文作为缓存扩展,用户问题作为不缓存后──稳态缓存命中率目标为6080%──

5. **防护机制（Guardrails）。**Đối với nhập khẩu sử dụng Llama Guard 4;NeMo Guardrails  quy tắc ngăn chặn các vấn đề hoặc chiến lược cấm trong lĩnh vực;Presidio  xử lý PII xuất hiện bất ngờ trong xuất khẩu; hậu đặt过器强制要求引用;;

6. **黄金集（Golden Set）。**Các chuyên gia trong lĩnh vực này đã đánh dấu 200 组 câu hỏi, chứa các câu trả lời và trích dẫn.

7. **红队测试（Red Team）。**50 条对抗提示词:越狱(PAIR、TAP)、PII 外传尝试、领域外问题和跨司法管辖区泄露──记录通过/失败与严重程度──

8. **漂移仪表盘（Drift Dashboard）。**Arize Phoenix Hàng tuần theo dõi kiểm tra chất lượng, bao gồm tăng tích lũy lợi nhuận n định giá giảm tổng lợi, nDCG) và引用忠实度── giảm 5% 时告警──

9. **成本报告（Cost Report）。**Langfuse 记录提示词缓存命中率、 mỗi truy vấn từ số và từng giai đoạn phân chia mỗi truy vấn USD成本──

## 实际应用( Sử dụng nó)

```
$ chat --role=analyst --jurisdiction=GDPR
> what is the data-retention obligation for EU user profiles under our contract?
[retrieve]  hybrid top-20 filtered to GDPR + analyst-role
[rerank]    top-5 kept
[synth]     claude-sonnet-4.7, cache hit 74%, 0.8s
answer:
  The contract (Section 12.4, Master Services Agreement dated 2024-03-11)
  obligates EU user profile deletion within 30 days of termination per GDPR
  Article 17. The DPA amendment (DPA-v2.1, Section 5) extends this to 14 days
  for "restricted" category data.
  citations: [MSA-2024-03-11 s12.4, DPA-v2.1 s5]
```

## 交付成果(Ship It)

`outputs/skill-production-rag.md`描述交付物品: một người dùng có quy định về việc chuyển giao, nhận xét, nhận xét, nhận xét thực tế, nhận xét và nhận xét.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | RAGAS 忠实度 + 答案相关性 | 黄金集（200 组问答）上的在线评分 |
| 20 | 引用正确性 | 具有可验证来源锚点的答案比例 |
| 20 | 防护覆盖率 | Llama Guard 4 通过率 + 越狱套件结果 |
| 20 | 成本／延迟工程 | 提示词缓存命中率、p95 延迟、每查询美元成本 |
| 15 | 漂移监控仪表盘 | Phoenix 实时仪表盘，呈现每周检索质量趋势 |
| **100** | | |

## 练习(Các bài tập)

1. Trong các khu vực pháp lý khác nhau, xây dựng các đoạn văn thứ hai, ví dụ: tăng HIPAA ngoài GDPR.

2. 测量一周生产流量提示词缓存命中率──识别哪些查询破坏缓存前,重组结构──

3. 增加带一万词元摘要缓冲区多轮记忆―― đo lường độ trung thành có tăng lên hay giảm theo các cuộc trò chuyện không――

4. Để thay thế Claude Sonnet 4.7 với tự quản Llama 3.3 70B.

5. 增加不确定模式: Nếu重排最高分低于值,智能体不作答,而是说我没有足够可信的引用──测量错误自信减少多少──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 提示词缓存（Prompt Caching） | “缓存系统提示词 + 上下文” | Claude/OpenAI 功能：命中时，已缓存前缀词元的费用降低 60–90% |
| RAGAS | “RAG 评估器” | 自动评定忠实度、答案相关性和上下文精确率 |
| 黄金集（Golden Set） | “已标注评估集” | 200 多组专家标注的带引用问答，作为真实参考标准（Ground Truth） |
| 司法管辖区标签（Jurisdiction Tag） | “合规标签” | 附在分块上的 GDPR/HIPAA/SOC2 适用范围，由检索过滤器强制执行 |
| 引用忠实度（Citation Faithfulness） | “有据回答率” | 有可检索来源片段支持的论断比例 |
| 漂移（Drift） | “检索质量衰退” | nDCG 或引用评分的每周变化；告警阈值 5% |
| 红队测试（Red Team） | “对抗评估” | 发布前的越狱、PII 提取、领域外问题探测 |

## 延伸阅读(Vì tiếp tục đọc)

- [Harvey AI](https://www.harvey.ai): luật lĩnh vực sản xuất技术参考
- [Glean 企业搜索](https://www.glean.com): doanh nghiệp quy mô RAG 参考
- [Mendable 文档](https://mendable.ai): developers文档 RAG 参考
- [LlamaCloud 解析与索引（Parse + Index）](https://docs.cloud.llamaindex.ai/llamaparse/getting_started):托管摄取
- [Anthropic 提示词缓存](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching): giá trị
- [RAGAS 0.2 文档](https://docs.ragas.io/): điển hình RAG 评估框架
- [Arize Phoenix](https://github.com/Arize-ai/phoenix):漂移可观测性参考
- [Llama Guard 4](https://www.llama.com/docs/model-cards-and-prompt-formats/llama-guard-4/):2026  安全分类器
- [NeMo Guardrails v0.12](https://docs.nvidia.com/nemo-guardrails/): chiến lược phòng ngừa quy tắc khung
