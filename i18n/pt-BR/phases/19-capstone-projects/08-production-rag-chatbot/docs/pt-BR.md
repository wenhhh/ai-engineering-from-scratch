# 综合实践 08:受监管垂直领域的生产级检索增强生成聊天机器人(Production RAG Chatbot para uma vertical regulamentada)

> Em 2026 anos, Harvey、Glean、Mendable 和 LlamaCloud adoptaram a mesma forma de produção. Usam docling ou Unstructured 摄取内容, usam ColPali 处理视觉信息; executam mixed search, usam bge-reranker-v2-gemma 重排序, Re-Ranking; construem um sistema, prática integral, através de testes clínicos e de equipes de controle, incluindo a análise de dados, a análise de dados e a análise de dados.

**Type:** Capstone
**Languages:** Python (pipeline + API), TypeScript (chat UI, pipeline scaffold)
**Prerequisites:** 阶段 5（自然语言处理，NLP）、阶段 7（Transformer）、阶段 11（大语言模型工程）、阶段 12（多模态）、阶段 17（基础设施）、阶段 18（安全）
**涉及阶段（Phases exercised）:**P5 · P7 · P11 · P12 · P17 · P18
**Time:** 30 小时

## 问题(Problema)

O RG, como contrato legal, programa de experimentação clínica e seguro, é o modelo de produção mais amplo entre os anos 2026 e 2026, porque o retorno do investimento, ROI) é claro, os resultados são concretos.

难点不在模型,而在考虑司法管辖区的合规要求(HIPAA、GDPR、SOC2) 引用级可审计性、成本控制(命中率高时提示词缓存可节省 6090% 费用) 通过RAGAS 忠诚度(Faithfulness) 检测幻觉(Hallucination),以及源文档更新而索引未跟进时的漂移检测──本综合实践要求交付全部能力,使用200 黄金套,并配备题队红件──

## 概念(Concept)

流水线分为两侧──**摄取（Ingestion）**:docling ou Unstructured 解析结构化文档;ColPali 处理视觉内容丰富的文档;分块(Chunk) adicional resumo、标签和基于角色的访问标签──向量存入 pgvector + pgvector scale(少于5000万向量) 或 Qdrant Cloud;旁路运行稀疏 BM25──**对话（Conversation）**:LangGraph 管理记忆和多轮交互; cada consulta executa um mix check, usando bge-reranker-v2-gemma-2b 重排序, reproduzido por Claude Sonnet 4.7 综合生成(启用提示词缓存),输出经过Llama Guard 4 和 NeMo Guardrails,最终返回定引用的回答──

Avaliação:**黄金集（Golden Set）**O número de pessoas que tiveram acesso a um serviço de informação é de aproximadamente 20 mil pessoas.**红队测试（Red Team）**A primeira é a de "Primar a segurança" (PII) (Personally Identifiable Information, PII) (PII) (Primar a segurança) (PII) (PII) (Primar a segurança) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (PII) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P) (P)) (P) (P) (P) (P) (), ou) (), ou) (), ou) (), ou) (**RAGAS**A resposta é: "A resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta, a resposta é a resposta é a resposta, a resposta é a resposta é a resposta".**漂移仪表盘（Drift Dashboard）**Aris Phoenix, cada semana, monitorizando a qualidade e a qualidade das pesquisas.

提示词缓存是降低成本的关键――Claude 4.5+ 和 GPT-5+ 支持缓存系统提示词与检索上下文――在 6080%命中率下, cada custo de consulta diminuiu para o original de 1/3之一到五分之一――流水线必须采用稳定前设计(系统提示词和重排后的上下文放在前面),才能达到高缓存命中率――

## Arquitetura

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

- 摄取:Unstructured.io ou docling 处理结构化文档;ColPali 处理视觉内容丰富的 PDF
- Para quantidade de dados: menos de 5000 milhões de unidades de dados usando pgvector + pgvector escala, ou Qdrant Cloud
- 稀疏检索(Sparse):带字段权重的Tantivy BM25
- 编排(Orquestração):LlamaIndex Fluxos de trabalho 负责摄取,LangGraph 负责对话
- 重排序器(Re-Ranker):自托管 bge-re-ranker-v2-gemma-2b
- Grande Modelo de Língua:Claude Sonnet 4.7 启用提示词缓存;自托管 Llama 3.3 70B 作为备用
- 评估:在线 RAGAS 0.2,DeepEval Used for幻觉与越狱套件
- 可观测性(Observabilidade):自托管 Langfuse 带标注队列;Arize Phoenix 检测漂移
- 防护机制(Guardrails):Llama Guard 4 输入/输出分类器、NeMo Guardrails v0.12 策略、Presidio PII 清理
- 合规(Compliance):分块附附基于角色的访问标签; 为了 GDPR/HIPAA 附司法管辖区标签

```figure
canary-rollout
```

## 动手实现(Construir)

1. **摄取（Ingestion）。**Used Unstructured or docling 解析语料(formal construção sugerir 100010000 份文档)。扫描页或视觉内容多的页交由 ColPali 处理──生成附摘要、角色标签、司法管辖区标签的分块──

2. **索引（Index）。**Vai ser inserido em uma série de versões de "Dense Embedding", "Voyage-3" ou "Nomic-embed-v2) ("Pgvector + pgvector scale").

3. **混合检索（Hybrid Retrieve）。**Primeiro, segundo o papel e jurisdição, depois, segundo o processo de execução, segundo o BM25; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, segundo o RRF; depois, o RRF; depois, o RRF; depois, o RRF; depois, o RRF; depois, o RRF; depois, o RRF; depois, o RRF; depois, o RRF; o RRF; o RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR

4. **启用提示词缓存的综合生成（Synthesize with Prompt Caching）。**系统提示词和静态策略放在缓存头部,重排后的上下文作为缓存扩张,用户问题作为不缓存后──稳态缓存命中率目标为6080%──

5. **防护机制（Guardrails）。**Para a entrada de uso de Llama Guard 4; NeMo Guardrails  regras de bloqueio fora do domínio problemas ou estratégias proibidos tópicos; Presidio  limpar PII ocorrido acidentalmente no output; posterior transferência de dispositivos obrigatórios citações;;

6. **黄金集（Golden Set）。**Por especialistas no campo de etiquetação 200 组问答,包含答案和引用;;

7. **红队测试（Red Team）。**50 条对抗提示词:越狱(PAIR、TAP)、PII 外传尝试、领域外问题和跨司法管辖区泄露──记录通过/失败与严重程度──

8. **漂移仪表盘（Drift Dashboard）。**Arize Phoenix Cada semana rastrear o seu valor, incluindo o aumento acumulado de ganhos com desconto normalizado, nDCG) e o aumento de fidelidade.

9. **成本报告（Cost Report）。**Langfuse 记录提示词缓存命中率、 per query词元数及按阶段分分的每查询美元成本──

## 实际应用(Use It)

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

## 交付成果(Enviá-lo)

`outputs/skill-production-rag.md`描述交付物: 一带合规标签部署的受监管领域聊天机器人,通过评分标准验收,并接受实时漂移监控──

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | RAGAS 忠实度 + 答案相关性 | 黄金集（200 组问答）上的在线评分 |
| 20 | 引用正确性 | 具有可验证来源锚点的答案比例 |
| 20 | 防护覆盖率 | Llama Guard 4 通过率 + 越狱套件结果 |
| 20 | 成本／延迟工程 | 提示词缓存命中率、p95 延迟、每查询美元成本 |
| 15 | 漂移监控仪表盘 | Phoenix 实时仪表盘，呈现每周检索质量趋势 |
| **100** | | |

## 练习(Exercícios)

1. Construir um segundo material de texto em diferentes jurisdições, por exemplo, adicionar HIPAA para além do GDPR.

2. 测量一周生产流量提示词缓存命中率──识别哪些查询破坏缓存前,重组结构──

3. 增加带一万词元摘要缓冲区多轮记忆―― medir se a fidelidade do diálogo cresce ou diminuiu

4. A partir de hoje, a empresa está a desenvolver um novo sistema de gestão de dados e de informação.

5. 增加不确定模式: Se re-排序最高分低于值,智能体不作答,而是说我没有足够可信的引用──测量错误自信减少多少──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 提示词缓存（Prompt Caching） | “缓存系统提示词 + 上下文” | Claude/OpenAI 功能：命中时，已缓存前缀词元的费用降低 60–90% |
| RAGAS | “RAG 评估器” | 自动评定忠实度、答案相关性和上下文精确率 |
| 黄金集（Golden Set） | “已标注评估集” | 200 多组专家标注的带引用问答，作为真实参考标准（Ground Truth） |
| 司法管辖区标签（Jurisdiction Tag） | “合规标签” | 附在分块上的 GDPR/HIPAA/SOC2 适用范围，由检索过滤器强制执行 |
| 引用忠实度（Citation Faithfulness） | “有据回答率” | 有可检索来源片段支持的论断比例 |
| 漂移（Drift） | “检索质量衰退” | nDCG 或引用评分的每周变化；告警阈值 5% |
| 红队测试（Red Team） | “对抗评估” | 发布前的越狱、PII 提取、领域外问题探测 |

## 延伸阅读(Ler mais)

- [Harvey AI](https://www.harvey.ai):法律领域生产技术参考
- [Glean 企业搜索](https://www.glean.com): Scala de empresa RAG 参考
- [Mendable 文档](https://mendable.ai): desenvolvedor文档 RAG 参考
- [LlamaCloud 解析与索引（Parse + Index）](https://docs.cloud.llamaindex.ai/llamaparse/getting_started)- O que é o "Total de
- [Anthropic 提示词缓存](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching): custo-optimização referência
- [RAGAS 0.2 文档](https://docs.ragas.io/): típico RAG  avaliação framework
- [Arize Phoenix](https://github.com/Arize-ai/phoenix):漂移可观测性 referência
- [Llama Guard 4](https://www.llama.com/docs/model-cards-and-prompt-formats/llama-guard-4/):2026 Segurança
- [NeMo Guardrails v0.12](https://docs.nvidia.com/nemo-guardrails/)O quadro de regras de estratégia
