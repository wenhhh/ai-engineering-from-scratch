# LLM 可观测性技术选型(LLM Seleção de pilha de observabilidade)

> 2026 ano可观测性(Observabilidade) mercado dividido em duas categorias. Plataforma de desenvolvimento LangSmith、Langfuse、Comet Opik irá monitorar e avaliar、提示词管理、会话回放打包;网关/埋点工具 Helicone、SigNoz、OpenLLMetry、Phoenix 专注遥测。Langfuse 核心采用 MIT 许可,开源平衡好,云端每月免费 50K 事件──Phoenix 原生支持OpenTelemetry,He uses Elastic License 2.0,可适用漂移/RAG视视,不是持久化后端生产──Arize AX 通过零拷贝 Iceberg/Parks 集成, 分称比宜一体化测量生产追踪 100 倍──LkeySmith/Czech Czech Czech 网关月的用户,基于软件,可适用漂移/RAG视,可适用漂移,可适用自动化后端生产,可不适用自动化后端生产──Arize AX 通过零拷贝 Iceberg/Parks 集成, 分称可便化化测量生产追踪100 倍. LkeySmith/Czech Czech Czech 网关网关价格,基于软件,可供应用网关网格,可供应运费率,可供应量,可供应量,可供应量,可供应量,可供应量,可供应量,可供应量,可供应量,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可供应,可

**Type:** Learn
**Languages:** Python (标准库，简化追踪采样模拟器)
**Prerequisites:** 阶段 17 · 08（推理指标，Inference Metrics）、阶段 14（智能体工程，Agent Engineering）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 区分捆绑评估、提示词、会话的开发平台,与仅提供追踪和标标的网关/遥测工具──
- O que é que é o "Langfuse"",LangSmith"",Phoenix"",Arize AX"",Helicone"",Opik" ?
-  Explicar como usar OpenTelemetry                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     
- 指出 2026年成本差异:Arize AX 零拷贝与一体化数据摄取,差距约100倍──

## 问题背景 (O problema)

Você entregou um programa de Mestrado em Ciências Humanas, mas não olhou para o ciclo de ferramentas, o atraso de redução, o aumento de custos ou o aumento de informações, o custo de vida e a taxa de vida.

它们解决并非相同问题──LangSmith 回答 This time LangGraph 运行为什么失败,Phoenix 回答RAG 流水线是否漂移,Helicone 回答哪个应用在大量消耗词元,Langfuse 回答能否全部自托管──工具和受众各不相同──

选型看四个维度:技术(LangChain、原始 SDK、多服务商) 许可接受范围(apenas MIT、接受Elastic、商业也可以) 预算(免费、$100/月、$1000/月), bem como os requisitos de auto-reserva (················································································································································································································································································································································································································································································································

## 核心概念 (O conceito)

### 两类工具 (dois categorias)

**开发平台（Development platforms）**Você pode fazer uma experiência, ver quais são as palavras de sugestão válidas, comparar o conjunto de dados com o comportamento de seus vencedores anteriores, incluindo LangSmith, Langfuse, Comet Opik.

**网关/遥测工具（Gateway/telemetry tools）**Para a sugestão de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o registro de um ponto de enterro, o ponto de enterro, o ponto de um ponto de enterro, o ponto de enterro, o ponto de acesso, o ponto de acesso, o ponto de acesso, o ponto de acesso, o ponto de acesso, o acesso, o acesso ou o acesso, ou o acesso, o acesso a um conjunto de um conjunto de um conjunto de um conjunto de um conjunto de um conjunto de avaliação independente, o mesmo, o mesmo, o mesmo, o que pode ser utilizado.

### Langfuse: open source balance (Langfuse  saldo da OSS)

- 核心采用Apache / MIT 许可,可通过Docker自托管──
- 云端免费档每月50K 事件,团队付费档 $29/月──
- 提供评估、提示词管理、追踪、数据集, 提供评估、提示词管理、追踪、数据集, 提供评估、提示词管理、追踪、数据集, provide assessment, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, and provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, provide feedback, and provide feedback, etc.
- 优势场景: requer função de nível LangSmith, mas deve ser auto-administrado ou manter a licença de código aberto.

### Phoenix(Arize):遥测优先、OpenTelemetry 原生(Fenix (Arize)  telemetria-primeira, OpenTelemetry-nativa)

- Licença Elastica 2.0,自托管简单――
- 擅长 RAG 和漂移可视化,嵌入空间散点图 é igual função
- Não é concebido para a produção de post-producção duradoura, principalmente para desenvolvimento de período de observação.
- 优势场景:RAG 流水线开发、漂移调试, produção时搭配独立网关──

### Arize AX: escalação de programas

- 商业产品, através do Iceberg/Parquet 零拷贝集成数据湖──
- 声称大规模下比 Datadog 级一体化可观测性便宜约100倍──原理是追踪存入自己S3 上的Parquet,Arize 直接读取──
- 优势场景:每日 >10M 追踪,已有数据湖,需要LLM 专用仪表盘但不想支付Datadog 价格──

### LangSmith:LangChain/LangGraph  prioritário

- 商业产品,$39/用户/月, apenas Empresa 能自托管──
- Em LangChain e LangGraph  entre os tipos são melhores; não é necessário que os dois sejam menos atraentes.
- 优势场景: a equipa decidiu usar a LangChain, e está disposta a pagar.

### Helicone: baseado em um agente de mínimo operacional (Minimum viable)

- - Não .`OPENAI_API_BASE`- Não, não. - Não, não.
- MIT Licença, 100K por mês gratuito Por favor, pague $20/mês
- 包含故障转移、缓存、速率限制, também充当网关──
- 智能体和多步骤追踪深度较弱──
- 优势场景:快速起步、单一技术应用, necessidade de conectividade com integração observacional

### Opik(Comet): open source desenvolvimento plataforma(Opik (Comet)  plataforma de desenvolvimento OSS)

- Apache 2.0, totalmente aberta.
- Função similar Langfuse,延续 Cometa 体系。
- 优势场景: já usou o ML 团队 do Comet, esperando obter LLM 可观测性在同一界面中──

### SigNoz:OpenTelemetry 优先的完整 APM(SigNoz  OpenTelemetry-first full APM)

- Apache 2.0, através de OpenTelemetry, é utilizado para processar o controle de desempenho das aplicações (APM) e LLM.
- 优势场景:统一服务与 LLM 调用可观测性──

### 连接层:OpenTelemetry 与 GenAI 语义约定(A cola: OpenTelemetry + Convenções semânticas da GenAI)

OpenTelemetry 于2025年底发布 GenAI 语义约定, incluindo `gen_ai.system`- Não.`gen_ai.request.model`- Não.`gen_ai.usage.input_tokens` Consumir Otel de ferramentas interoperáveis, o modo de produção em formação é:

1. Cada Mestrado em Direito Executivo é emitido em conformidade com os requisitos da GNAI.
2. 路由到 Helicone / Portkey 网关,支持日常工作──
3. E o que é que é que é?
4. 归档到冰山 数据湖, Used Arize AX 或 DuckDB 长期分析。

### 陷:在错误层埋点(A armadilha: instrumentando na camada errada)

Em um quadro inteligente, um ponto de enterro interno, por exemplo, adicionar LangSmith  rastreamento, encontra-se junto a esse quadro.

### 采样: não pode guardar todo o conteúdo

Cada dia > 1M Solicitações, total volume de rastreamento de retenção custo superior LLM 调用本身──

### 应记住的数值 (números que você deve lembrar)

- Langfuse 免费云档:50K 事件/月。
- LangSmith: $39/usuário/月。
- Helicone 免费档:100K 请求/月。
- Arize AX 宣称: Scala化时比一体化方案便宜约100倍──
- OpenTelemetry GenAI 约定于 2025年发布,2026年广泛采用──

```figure
i4-otel-glue
```

## 实际应用(Use It)

`code/main.py`模拟每日 1M 追踪在全量摄取、采样、采样加错误保留策略下表现, reporting storage costs and their lost information──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-observability-stack.md` Seleção de ferramentas de acordo com a tecnologia 、 dimensão 、 orçamento e estratégias de licença ︎

## 练习(Exercícios)

1. O uso de LangChain equipe precisa de um controle aberto, em Langfuse e Opik.
2. 5 milhões por dia, DataDog, preço de 150 mil dólares por mês, calculação de Arizé AX,
3. design organização 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调 调用 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调 调
4. O Phoenix é usado para produzir apenas.
5. Helicone  Agente de venda 20 ms, P99 TTFT 300 ms                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| OpenLLMetry | “LLM 的 OTel” | LLM 的开源 OpenTelemetry 埋点 |
| GenAI 语义约定（GenAI conventions） | “OTel 属性” | LLM 调用的标准 OTel 属性名 |
| LangSmith | “LangChain 可观测性” | 与 LangChain 生态整合的商业平台 |
| Langfuse | “开源 LangSmith” | MIT 开源，功能相似 |
| Phoenix | “Arize 开发工具” | OpenTelemetry 原生开发/评估平台 |
| Arize AX | “规模化可观测性” | 商业零拷贝 Iceberg/Parquet 可观测性 |
| Helicone | “代理可观测性” | 收集 LLM 遥测的 HTTP 代理，附带网关能力 |
| Opik | “Comet 的 LLM 工具” | Comet 的 Apache 2.0 开源开发平台 |
| 会话回放（Session replay） | “重新运行追踪” | 回放包含工具调用的完整智能体会话 |
| 评估（Eval） | “离线测试” | 在标注数据集运行候选模型或提示词 |

## 延伸阅读(Ler mais)

- [SigNoz：2026 年主要 LLM 可观测性工具](https://signoz.io/comparisons/llm-observability-tools/)
- [Langfuse：Arize AX 替代方案分析](https://langfuse.com/faq/all/best-phoenix-arize-alternatives)
- [PremAI：配置 Langfuse、LangSmith、Helicone、Phoenix](https://blog.premai.io/llm-observability-setting-up-langfuse-langsmith-helicone-phoenix/)
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- [Arize Phoenix 文档](https://docs.arize.com/phoenix)
- [Helicone 文档](https://docs.helicone.ai/)
