# LLM 可观测性技术选型(LLM Selección de la pila de observabilidad)

> 2026 años可观测性(Observabilidad) mercado se divide en dos clases. Plataforma de desarrollo LangSmith、Langfuse、Comet Opik va a monitorear y evaluar、提示词管理、会话回放打包;网关/埋点工具 Helicone、SigNoz、OpenLLMetry、Phoenix 专注遥测。Langfuse 核心采用 MIT 许可,开源平衡好,云端每月免费50K 事件──Phoenix 原生支持OpenTelemetry,He uses Elastic License 2.0,可适用漂移/RAG视视,不持久化后端化. Aris AX 通过零拷贝 Iceberg/Parks 集成, 分别便宜化测量生产追踪 100 倍. LKey DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA 

**Type:** Learn
**Languages:** Python (标准库，简化追踪采样模拟器)
**Prerequisites:** 阶段 17 · 08（推理指标，Inference Metrics）、阶段 14（智能体工程，Agent Engineering）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分捆绑评估、提示词、会话的开发平台, con sólo proporcionar rastreo y índice de las herramientas de
- Los datos de la información de la empresa se han convertido en datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos
-  Explicar cómo utilizar OpenTelemetry  conectar la red                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                
- nota la diferencia de costes de 2026:Arize AX 零拷贝与一体化数据摄取, la diferencia es de aproximadamente 100 veces:

## 问题背景 (El problema)

Usted ha entregado la función de LLM de trabajo, pero no ve hasta la sugerencia de fracasos, ciclo de herramientas, retraso de la deformación, aumento de costos o sugerencia de la tasa de vida.

它们解决的并非相同问题──LangSmith 回答 This time LangGraph 运行为什么失败,Phoenix 回答RAG 流水线是否漂移,Helicone 回答哪个应用在大量消耗词元,Langfuse 回答否全部自托管──工具和受众各不相同──

选型看四个维度:技术(LangChain、原始 SDK、多服务商) 许可接受范围(Sólo MIT、接受Elastic、商业也可以) 预算(免费、$100/月、$1000/月), así como los requisitos de auto-responsabilidad (obligados, elegibles, no necesarios)

## 核心概念 (El concepto)

### 两类工具 (dos categorías)

**开发平台（Development platforms）**Puede hacer un experimento, ver qué tipo de palabras de sugerencia son válidas, comparar el conjunto de datos con el rendimiento de los anteriores ganadores, incluyendo LangSmith, Langfuse, Comet Opik.

**网关/遥测工具（Gateway/telemetry tools）**Para la evaluación de los puntos de enterro, se puede utilizar el método de cálculo de los datos de los puntos de enterro, incluyendo el Helicone, el Signoz, el OpenLLMetry, el Phoenix, el OpenTelemetry, el conjunto de instrumentos de evaluación independiente.

### Langfuse: open source balance (la balance de la OSS)

- 核心采用Apache / MIT 许可,可通过Docker自托管──
- 云端免费档每月50K 事件,团队付费档 $29/月──
- 提供评估、提示词管理、追踪、数据集, sobre las cuatro capacidades de desarrollo de la plataforma.
-                                                                                                                                                                                                                                                               

### Phoenix(Arize):遥测优先、OpenTelemetry 原生(Fenix (Arize)  telemetría-primero, OpenTelemetry-nativo)

- Licencia Elastica 2.0,自托管简单――
- 擅长 RAG 和漂移可视化,嵌入空间散点图 es una función igualitaria
- No está diseñado para una producción post-permanente, principalmente para el desarrollo de la observabilidad de la producción.
- 优势场景:RAG 流水线开发、漂移调试, producción时搭配独立网关──

### Arize AX: escalación de la escala

- 商业产品, via Iceberg/Parquet 零拷贝集成数据湖──
- 声称大规模下比 Datadog 级一体化可观测性便宜约100倍──原理是追踪存入自己S3 上的Parquet,Arize 直接读取──
-  优势场景: por día > 10M 追踪, ya hay datos, necesita LLM 专业仪表盘但不想支付 Datadog 价格──

### LangSmith:LangChain/LangGraph  prioridad(LangSmith  LangChain/LangGraph primero)

- 商业产品, $39/用户/月, sólo la empresa 能自托管──
- En LangChain y LangGraph  entre los tipos de igual clase; no se necesita de ambos cuando la atracción es menor.
- 优势场景: el equipo decidió utilizar LangChain, y está dispuesto a pagar.

### Helicone: basado en el mínimo viable de agente

- ¿ Qué ?`OPENAI_API_BASE`改为 Helicone 代理,15-30 分钟完成配置──
- MIT  permiso, 100K gratis al mes Por favor, pague $20/monto
- 包含故障转移、缓存、速率限制, también充当网关──
- 智能体和多步骤追踪深度较弱──
- 优势场景:快速起步、单一技术应用,需要网关与可观测性一体化──

### Opik(Comet): Open Source desarrollo plataforma(Opik (Comet)  plataforma de desarrollo OSS)

- Apache 2.0, completamente abierto.
- Función similar a Langfuse,延续 Comet 体系。
- 优势场景: ya ha utilizado ML 团队 de Comet, que desea obtener LLM 可观测性在同一界面中.

### SigNoz:OpenTelemetry 优先的完整 APM(SigNoz  OpenTelemetry-first full APM)

- Apache 2.0, a través de OpenTelemetry y el tratamiento general de aplicaciones de control de rendimiento (APM) y LLM.
- 优势场景:统一服务与 LLM 调用可观测性──

### 连接层:OpenTelemetry 与 GenAI 语义约定(El pegamento: OpenTelemetry + Convenciones semánticas de GenAI)

OpenTelemetry 于2025年底发布 GenAI 语义约定, incluyendo `gen_ai.system`¿Qué es esto?`gen_ai.request.model`¿Qué es esto?`gen_ai.usage.input_tokens` Los instrumentos de consumo de OTel pueden interactuar entre sí, el modelo de producción en formación es:

1. Cada LLM se ha de utilizar para emitir en conformidad con los requisitos de la GNAI.
2. 路由到 Helicone / Portkey 网关,支持日常工作──
3. También enviado a Phoenix / Langfuse  evaluación plataforma, inspección regreso ⋅
4. 归档到冰山 数据湖, con Arize AX o DuckDB 长期分析。

### 陷:在错误层埋点(La trampa: instrumentando en la capa equivocada)

En el marco de inteligencia interno de los puntos de enterro, por ejemplo, añadir LangSmith  rastreo, se reunirán con este marco. En la capa de SDK HTTP/OpenAI a través de OpenLLMetry o de los puntos de enterro de la red, tiene capacidad de transporte.

### 采样:不能保留全部内容(Muestras  no puedes guardar todo)

Cada día > 1M Solicitudes, el total de seguimiento de retención del coste excede el LLM 调用本身── según la regla de la adopción: error 100%、高成本 100%、成功 5%──始终保留聚合值,为长尾问题保留原始数据──

### 应记住的数值 (Números que debes recordar)

- Langfuse 免费云档:50K 事件/月。
- LangSmith: $39 / usuario /月。
- Helicone 免费档:100K 请求/月。
- Arize AX 宣称: la escalación del tiempo de integración es conveniente alrededor de 100 veces.
- OpenTelemetry GenAI 约定于 2025年发布,2026年广泛采用──

```figure
i4-otel-glue
```

## 实际应用(Use It)

`code/main.py`模拟每天1M 追踪在全量摄取、采样、采样加错误保留策略下的表现, reportar el coste de almacenamiento y su información perdida¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

## 交付成果(Envío)

本课产 出  `outputs/skill-observability-stack.md` Selección de herramientas en función de la tecnología 、 tamaño , presupuesto y estrategias de autorización 

## 练习(Ejercicios)

1. El equipo de LangChain necesita una gestión abierta y observable, en Langfuse y Opik.
2. Cada día 5M  rastreo, Datadog 报价$150K/月, calcular Arize AX 亏平衡点──
3. 设计组织规范中每次 LLM 调用必须包含的OpenTelemetry GenAI 属性集──
4. ¿Fónix sólo se utiliza para producir ¿Es suficiente, ¿Cuándo insuficiente?
5. Helicone  Agente de venta 20 ms, P99 TTFT 300 ms ¿Acceptable en el tiempo?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [SigNoz：2026 年主要 LLM 可观测性工具](https://signoz.io/comparisons/llm-observability-tools/)
- [Langfuse：Arize AX 替代方案分析](https://langfuse.com/faq/all/best-phoenix-arize-alternatives)
- [PremAI：配置 Langfuse、LangSmith、Helicone、Phoenix](https://blog.premai.io/llm-observability-setting-up-langfuse-langsmith-helicone-phoenix/)
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- [Arize Phoenix 文档](https://docs.arize.com/phoenix)
- [Helicone 文档](https://docs.helicone.ai/)
