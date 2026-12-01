# 智能体可观测性:Langfuse、Phoenix、Opik(Agencia Observabilidad: Langfuse, Phoenix, Opik)

> Tres plataformas de inteligencia de autocontrol de autocontrol: 2026 años. LANGFUSE: MIT: por mes más de 600 millones de instalaciones, proporcionando rastreo, sugerencias y gestión de palabras, evaluación y reunión de la re-lación.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 23（OTel GenAI）
**Time:** 约 45 分钟

## 学习目标 (Objetivos de aprendizaje)

- 列出三主要可自治智能体可观测性平台及其许可证,并说明哪种许可证不属于OSI 开源许可证
- 区分各自最强的领域:Langfuse (Langfuse) 提示词管理与会话) Phoenix (RAG) RAG与自动插 (RAG与自动插) Opik (Opik) 优化与护 (Opik) 
-  Explicar por qué para el año 2026 el 89% de los informes de organizaciones ya han desplegado inteligencia observable.
- Utilizaciones de la base de datos para realizar el seguimiento de la línea de flujo del instrumento, incluida la evaluación del LLM.

## 问题(El problema)

OTel GenAI (n.o 23) 课) provide data模式 (en inglés)  Schema (en inglés)  Usted todavía necesita una plataforma para recibir la transcendencia, la evaluación de la operación, la versión de la información de almacenamiento y la búsqueda de la calidad de regreso  Estas tres plataformas candidatas se diferencian en diferentes partes del ciclo de vida 

## 概念(El concepto)

### La gente está en el camino.

- SDK, el volumen de instalaciones mensuales supera los 600.000, GitHub 星标 supera los 19.000...
- 功能: 追踪、带版本控制与试验场(Playground) 提示词管理、评估(LLM 作为裁判、用户反、自定义评估) 、会话回放──
- El proyecto de ley de la ley de los Estados Unidos de América (LLM) se desarrolla en el año 2025.
- Lo que se puede ver en el video es que el video se ha convertido en un video de la película.

### Arize Phoenix (Licencia Elastico 2.0)

- Más en profundidad evaluación especial de inteligentes: seguimiento de la colección, la extraordinación de la investigación, la RAG, la investigación de la correlación.
- Origin生 OpenInference Autó automáticamente
- En el ambiente de producción y gestión Arize AX 配合──
- No ofrece un ejemplo de la forma en que se puede utilizar el software de control de la versión de la aplicación.
- La situación actual es muy difícil.

### Cometa Opik (Apache 2.0) (Comet Opik)

- 通过 A/B 实验自动优化提示词──
- 护:PII 脱敏、 sujeto约束──
- LLM 裁判幻觉检测──
- Cometa auto-测基准:Opik 日志与评估耗时 23.44秒,Langfuse为 327.15秒,差距约14倍──厂商基准只能作为方向参考──
- El mejor escenario: optimización de los ciclos, experimentación automática,

### 行业数据(Datos de la industria)

Según el análisis real de Maxim para 2026, el 89% de las organizaciones ya ha implementado inteligentes; el problema de calidad es el principal obstáculo de producción, el 32% de los encuestados lo mencionó.

### 如何选择(Picking uno)

| 需求 | 选择 |
|------|------|
| 包含提示词管理的一体化平台 | Langfuse |
| 深入 RAG 评估与漂移检测 | Phoenix |
| 自动优化与护栏 | Opik |
| 开放许可，不使用 ELv2 | Langfuse（MIT）或 Opik（Apache 2.0） |
| Datadog / New Relic 集成 | 任意一个，三者都导出 OTel |

### 模式的失效点 ((donde este patrón va mal)

- **没有评估策略（No eval strategy）。**No hay un rastro de evaluación, sólo un costoso diario.
- **自制 LLM 裁判缺乏事实依据（Self-rolled LLM-judge without grounding）。**Critico 模式 (第 05 课) similarly applicable: juez necesita herramientas externas
- **提示词版本未关联追踪（Prompt versions not tied to traces）。**Cuando el nacimiento ocurre, no se puede dividir el lugar que conduce al regreso.

```figure
wb-trace-ingest
```

## 动手实现(Construirlo)

`code/main.py`Utilizaciones de la biblioteca de normas para lograr el seguimiento de los datos y el LLM  juez evaluador:

- 接收 GenAI 形式的跨度──
- 按会话分组, señales de fracaso de la operación, por ejemplo, el cuidado de la intercepción y la evaluación de la baja confianza.
- 脚本化 LLM 裁判, según la evaluación                                                                                                                                                                                                                                                         
- 仪表盘式摘要: tasa de fracaso 首次失败原因 评分数分布

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: por reunión evaluación分数和失败分类,对应 Langfuse/Phoenix/Opik 会展示的内容──

## 实际应用(Use It)

- **Langfuse**• Autotestado o cloud, a través de OTel o su SDK
- **Arize Phoenix**:自托管, utilizar OpenInference 自动插──
- **Comet Opik**• Autotestoría o nube, suministrando un ciclo de optimización automática.
- **Datadog LLM Observability**: Adaptado a los datos de los equipos de trabajo de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los usuarios de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los usuarios de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los que se publicados de la Unión Europea.

## 交付成果(Envío)

`outputs/skill-obs-platform-wiring.md`选择平台,将追踪、评估和提示词版本 选择平台,将追踪、评估和提示词版本 选择平台,将评估和提示词版本 选择平台,将追踪、评估和提示词版本 选择平台,将追踪、评估和提示词版本 选择平台,将追踪、评估和提示词版本 选择平台,将追踪,将追踪和评估,将追踪和评估,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪和追踪,将追踪,将追踪和追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪, y将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将将追踪, y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y n n n n'óóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóóó

## 练习(Ejercicios)

1. ¿Qué conversaciones han fracasado? ¿Por qué?
2. Para tu área de redacción de LLM  jueces de evaluación, abarcan la verdad 语气 范围遵循, en 50 条追踪上测试──
3. En comparación con Langfuse 提示词版本控制 con Phoenix 追踪聚类... ¿cuál es más rápido para decirte dónde salió el problema?
4. 阅读 Opik 护文档。为一次智能体运行 连接 PII 脱敏护。
5. En su propio lenguaje, hacer pruebas de base a tres plataformas.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 追踪（Tracing） | “跨度收集器” | 接收 OTel / SDK 跨度，按会话索引 |
| 提示词管理（Prompt management） | “提示词 CMS” | 与追踪关联的版本化提示词 |
| LLM 作为裁判（LLM-as-judge） | “自动评估” | 独立 LLM 按评分量规对智能体输出评分 |
| 会话回放（Session replay） | “追踪播放” | 逐步查看过去运行以调试 |
| RAG 相关性（RAG relevancy） | “检索质量” | 检索到的上下文是否匹配查询 |
| 追踪聚类（Trace clustering） | “行为分组” | 聚类相似运行，以检测漂移 |
| 护栏执行（Guardrail enforcement） | “记录日志时应用策略” | 对记录内容检查 PII、有害性和范围 |

## 延伸阅读(Lea más)

- [Langfuse 文档](https://langfuse.com/): seguimiento, evaluación, sugerencias y gestión
- [Arize Phoenix 文档](https://docs.arize.com/phoenix): automático
- [Comet Opik](https://www.comet.com/site/products/opik/): optimización y cuidado
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/): 三者共同使用的数据模式 (esquema)
