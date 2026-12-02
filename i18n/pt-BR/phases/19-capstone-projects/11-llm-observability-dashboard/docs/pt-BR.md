# 综合实践 11:大语言模型可观测性与评估仪表盘(LLM Observabilidade & Eval Dashboard)

> Langfuse 转向开放核心(Open-Core) Modelo,Arize Phoenix 发布2026 生成式 AI 语义约定(GenAI Semantic Conventions,semconv)映射。Helicone 和 Braintrust 都加强了用户成本归因 (Cost Attribution)。Traceloop's OpenLLMetry 成为事实上的SDK 埋点工具──生产形态是实现House 存迹、Postgres 存元数据、Next.js 界面,并运行一组评估运行在抽样轨迹(DeepEval、RAGAS、LLM 裁判)─construir um sistema de auto-administration, pelo menos conectado a quatro categorias de SDK, demonstrando em 5注分钟内 捕获归归问题回归((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((

**Type:** Capstone
**Languages:** TypeScript（界面）, Python / TypeScript（摄取 + 评估）, SQL（ClickHouse）
**Prerequisites:** 阶段 11（大语言模型工程）、阶段 13（工具）、阶段 17（基础设施）、阶段 18（安全）
**涉及阶段（Phases exercised）:**P11 · P13 · P17 · P18
**Time:** 25 小时

## 问题(Problema)

Em 2026 cada equipe de IA carregará o fluxo de produção                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

Você vai construir um painel de instrumentos de auto-gestionamento, ao menos, captar quatro tipos de dados do SDK, executar um grupo de trabalhos de avaliação em um caminho de triagem, inspecionar e fazer a informação.

## 概念(Concept)

摄取采用OTLP HTTP──SDK 生成符合GenAI semconv 的跟踪区段:`gen_ai.system`- Não.`gen_ai.request.model`- Não.`gen_ai.usage.input_tokens`- Não.`gen_ai.response.id`- Não.`llm.prompts`- Não.`llm.completions` seguir o segmento de dados em ClickHouse, fornecer análises em colunas;

评估以批作业形式运行在抽样轨迹上.DeepEval 评定忠诚度 (fiedfulness) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性) 毒性 (toxicidade) 毒性 (toxicidade) 毒性 (toxicidade) 毒性) 毒性 (toxicidade) 毒性 (toxicidade) 毒性) 毒性 (toxicity) 毒性) 毒性 (toxicity) 毒性) 毒性 (toxicity) 毒性) 毒性 (toxicity) 毒性) 毒性 (toxicity) 毒性) 毒性 (toxicity) 毒性) 毒性) 毒性 (toxicity) 毒性) 毒性 (toxicity) 毒性) 毒性 (toxicity) 毒ness) 毒ness) 毒性 (toxicity) 毒ness) 毒ness (toxicity) 毒ness) 毒ness (toxicity) 毒ness) 毒ness (toxicity) 毒ness) 毒ness (toxicity) 毒ness) 毒ness) 毒ness (toxicity) 毒ness) 毒ness (toxicity) 毒ness) 毒ness (toxicity) 毒ness) 毒ness (toxicity) 毒ness) 毒ness (toxicity) 毒ness) 毒ness (toxicity) 毒ness) 毒ness (toxicity) 毒ness) 毒ness (toxicity) 毒ness) 毒ness (toxicity

漂移检测监控嵌入空间 (Embuilding Space) distribuição com o tempo de mudanças, por exemplo,提示词嵌入总体稳定性指数 (PSI) ou KL 散度 (Kullback-Leibler Divergence), bem como avaliação de porcentagem de tendências,

## Arquitetura

```
生产应用：
  OpenAI SDK  +  Anthropic SDK  +  Google GenAI SDK
  LangChain + LlamaIndex + vLLM
       |
       v
  OpenTelemetry SDK，采用 GenAI 语义约定
       |
       v  OTLP HTTP
  收集器（Collector；摄取、采样、扇出）
       |
       +-------------+-----------+
       v             v           v
   ClickHouse    Postgres    S3 归档
   （跟踪区段）  （元数据）  （原始事件）
       |
       +---> 评估作业（DeepEval、RAGAS、LLM-Judge）
       |     抽样或全量轨迹
       |     回写评估跟踪区段
       |
       +---> 漂移检测器（提示词嵌入上的 PSI / KL）
       |
       +---> Prometheus 指标 -> Alertmanager -> Slack / PagerDuty
       |
       v
   Next.js 15 仪表盘（Recharts）
```

## 技术(Stack)

- 摄取:OpenTelemetry SDK + GenAI 语义约定;OTLP HTTP 传输
- 收集器:OpenTelemetry Collector,配尾部采样(Tail Sampling) processador para controlar os custos
- 存储:ClickHouse 存跟踪区段,Postgres 存元数据,S3 归档原始事件
- 评估:DeepEval、RAGAS 0.2、Arize Phoenix 评估器包、自定义 LLM 裁判
- 漂移:每周对池化提示词嵌入(Pooled Prompt Embedding,sentence-transformers) calcular PSI / KL
- 告警: Prometeus AlertManager -> Slack / PagerDuty
- 界面:Next.js 15 App Router + Recharts + 服务器操作(Ações do servidor)
- 开箱即用支持的 SDK:OpenAI、Anthropic、Google GenAI、LangChain、LlamaIndex、vLLM

```figure
ce-otel-drift
```

## 动手实现(Construir)

1. **收集器配置（Collector Config）。**OpenTelemetry Collector  configurar OTLP HTTP 接收器、 conservar 100% 错轨迹与 10% 成功轨迹的尾部采样器, bem como exportar para ClickHouse 和 S3 导出器(Exportador)

2. **ClickHouse 模式（ClickHouse Schema）。** `spans`O que é o "genoi"`gen_ai_system`- Não.`gen_ai_request_model`- Não.`input_tokens`- Não.`output_tokens`- Não.`latency_ms`- Não.`prompt_hash`- Não.`trace_id`- Não.`parent_span_id`, outro JSON 容器保存较长载荷──按用户_id 和 app_id 增加二级索引(Secondary Index) 』

3. **SDK 覆盖测试（SDK Coverage Test）。**针对每个 SDK (OpenAI、Anthropic、Google、LangChain、LlamaIndex、vLLM)编写小型客户端,使用OpenLLMetry自动埋点(Auto-Instrumentation) ]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]

4. **评估作业（Eval Jobs）。**定时作业读取近15分钟的抽取轨迹,运行DeepEval 忠诚度、毒性和答案相关性评估──输出关联的轨迹的评估跟踪区段──

5. **自定义大语言模型裁判（Custom LLM-Judge）。**构建 PII 泄露裁判:给定回答,调用防护 LLM 为 PII 泄露可能性评分──高分回答进入分诊队列(Triage Queue) 』

6. **漂移检测（Drift Detection）。**Cada semana, o trabalho calcula o seu valor de entrada e o seu valor de entrada.

7. **仪表盘（Dashboard）。**Utilize Next.js 15, página incluem:概览(跟踪区段/秒、每用户成本、p95 延迟)、轨迹(搜索 + 布图(Waterfall))、评估(忠实度趋势、毒性)、漂移(PSI 时间序列)、告警──

8. **告警链路（Alerting Chain）。**Prometheus 导出器读取评估分数聚值与延迟百分位;Alertmanager irá alertar o caminho para Slack, será grave violação do caminho para PagerDuty。

9. **回归探测（Regression Probe）。**Introdução a falhas: são avaliadas com 1% de probabilidade de divulgação de números falsos de segurança social (PSN)  Messação de tempo de inspeção (MTTD): desde a falha de depósito até o tempo de notificação do Slack 警警 ⋅ Inspeção é a parte responsável do equipamento no MTTR, a reparação e a redeplocação são realizadas após a inspeção.

## 实际应用(Use It)

```
$ curl -X POST https://my-otel-collector/v1/traces -d @trace.json
[collector]  accepted 1 trace, 3 spans
[clickhouse] inserted 3 spans (app=chat, user=u_42)
[eval]       DeepEval faithfulness 0.82, toxicity 0.03
[drift]      weekly PSI 0.08 (below 0.2 threshold)
[ui]         live at https://obs.example.com
```

## 交付成果(Enviá-lo)

`outputs/skill-llm-observability.md`É um dos principais meios de comunicação para a aplicação de um programa de ensino superior.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 轨迹模式覆盖率 | 产生规范 GenAI 跟踪区段的 SDK 类别数（目标：6 类以上） |
| 20 | 评估正确性 | DeepEval / RAGAS 分数与人工标注集比较 |
| 20 | 仪表盘用户体验（UX） | 注入回归问题的 MTTD（目标少于 5 分钟） |
| 20 | 成本／规模 | 持续摄取 1000 个跟踪区段/秒，无积压 |
| 15 | 告警与漂移检测 | Prometheus/Alertmanager 链路端到端演练 |
| **100** | | |

## 练习(Exercícios)

1. Para o Haystack  framework aumentar o seu próprio definido ponto de encontro.`gen_ai.*`属性忠实保留──

2. Na mesma trajetória, DeepEval será substituído por Phoenix  avaliação de máquinas                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

3. 细化漂移检测器: segundo a aplicação identificador calculado PSI, em vez de todo o cálculo.

4. 增加用户影响页面: custo/fracasso por utilizador,配迷你趋势图(Sparkline)

5. 构建尾部采样策略,保留毒性 > 0.5 的全部轨迹,并对其余轨迹分层抽样(Stratified Sampling) 10%──测量引入的采样偏差──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| GenAI 语义约定（GenAI Semconv） | “OTel LLM 属性” | OpenTelemetry 2025 年规范，定义系统、模型、词元等 LLM 跟踪区段属性 |
| 尾部采样（Tail Sampling） | “轨迹完成后采样” | 收集器在轨迹完成后决定保留或丢弃，因此能看到错误 |
| 总体稳定性指数（Population Stability Index，PSI） | “总体稳定性指数” | 比较两个分布的漂移指标；> 0.2 通常表示显著漂移 |
| 大语言模型裁判（LLM-Judge） | “用模型评估” | LLM 按忠实度、毒性、PII 等标准为另一 LLM 的输出评分 |
| 尾部采样策略（Tail-Sampling Policy） | “保留规则” | 决定哪些轨迹持久保存、哪些丢弃的规则；错误轨迹 + 采样率 |
| 评估跟踪区段（Eval Span） | “关联评估轨迹” | 携带评估分数、关联原始 LLM 调用跟踪区段的子区段 |
| 每用户成本（Cost per User） | “单位经济性（Unit Economics）” | 在时间窗口内归因到 user_id 的美元成本；关键产品指标 |

## 延伸阅读(Ler mais)

- [Langfuse](https://github.com/langfuse/langfuse): OpenCore可观测性平台 referência
- [Arize Phoenix](https://github.com/Arize-ai/phoenix)O que é mais importante é que o desenvolvimento de um sistema de gestão de recursos humanos seja um processo de desenvolvimento de recursos humanos.
- [OpenLLMetry（Traceloop）](https://github.com/traceloop/openllmetry)O que é que é isso ?
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/):摄取模式
- [Helicone](https://www.helicone.ai): outro plataforma de observação
- [Braintrust](https://www.braintrust.dev): outra plataforma de avaliação prioritária
- [ClickHouse 文档](https://clickhouse.com/docs): 列式跟踪区段存储
- [DeepEval](https://github.com/confident-ai/deepeval)O que é o seu nome ?
