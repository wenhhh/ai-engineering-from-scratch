# OpenTelemetry GenAI 语义约定(OpenTelemetry GenAI Convenciones semánticas)

> La genAI de OpenTelemetry 特别兴趣小组(SIG, fundada en el 4 de abril de 2024) para el control de los cuerpos inteligentes establece un patrón de datos estándar (Schema) ◦.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 24（可观测性平台）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 列出 GenAI 跨度类别: modelo/客户端、智能体、工具──
- 区分   Cómo es`invoke_agent`de CLIENT y INTERNAL 跨度, así como sus respectivas situaciones de uso
- 列出顶层 GenAI 属性: provider名称、请求模型、数据源 ID──
- 解释内容采集契约: claramente activado`OTEL_SEMCONV_STABILITY_OPT_IN`, así como las recomendaciones de la información externa.

## 问题(El problema)

Cada fabricante ha desarrollado su propio nombre de transcendencia, y el equipo de transporte tiene que construir instrumentos de distribución en cada marco.

## 概念(El concepto)

### 跨度类别(Categorías de extensión)

1. **模型 / 客户端跨度（Model / client spans）。**覆盖原始 LLM 调用, by provider SDK Antropic、OpenAI、Bedrock) y marco modelo adaptador 发发发
2. **智能体跨度（Agent spans）。** `create_agent`En la construcción de un cuerpo inteligente,`invoke_agent`En el tiempo de la operación.
3. **工具跨度（Tool spans）。**Cada vez que un instrumento se conecta a través de la relación entre padres y hijos, se conecta a través de un cuerpo inteligente.

### 智能体跨度命名(Nombramiento de la duración del agente)

- 跨度名称: 如果智能体名称,使用 `invoke_agent {gen_ai.agent.name}`, si no regresa a`invoke_agent`¿Qué es eso?
- 跨度类型:
  - **CLIENT**: para servicios de inteligencia a distancia, como OpenAI Asistentes API、Bedrock Agents。
  - **INTERNAL**: para el uso en el proceso de un marco inteligente, como LangChain、CrewAI、本地 ReAct。

### 关键属性(Creo de los atributos)

- `gen_ai.provider.name`¿Qué es esto ?`anthropic`¿Qué es esto?`openai`¿Qué es esto?`aws.bedrock`¿Qué es esto?`google.vertex`¿Qué es eso?
- `gen_ai.request.model`: modelo de identificación.
- `gen_ai.response.model`El modelo que se resuelve finalmente puede ser diferente al modelo solicitado por el camino.
- `gen_ai.agent.name`: Inteligencia física:
- `gen_ai.operation.name`¿Qué es esto ?`chat`¿Qué es esto?`completion`¿Qué es esto?`invoke_agent`¿Qué es esto?`tool_call`¿Qué es eso?
- `gen_ai.data_source.id`En el caso de los RAG, se ha realizado una consulta de identificación sobre qué base de material o almacenamiento se ha utilizado.

Antropic、Azure AI Inference、AWS Bedrock、OpenAI tienen sus propias técnicas de uso específico.

### 内容采集(Captura de contenido)

默认规则:插默认不应(NO DEVE) recoger entrada y salida.

- `gen_ai.system_instructions`
- `gen_ai.input.messages`
- `gen_ai.output.messages`

                                                                                                                                                                                                                                                              

### 稳定性 (estabilidad)

截至 2026 年 3 月, la mayoría de los acuerdos todavía están en fase de experimentación.

```
OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental
```

Datadog v1.37+ genera generación de la genAI 属性原生映射到其LLM Observability 数据模式(Schema) ・・・其他后端(Grafana、Honeycomb、Jaeger) 支持原始属性──

### 模式的失效点 ((donde este patrón va mal)

- **在跨度中采集完整提示词（Capturing full prompts in spans）。**PII 、clave y datos de clientes entrar en el seguimiento de los usuarios.
- **缺少 `gen_ai.provider.name`（No provider name）。**缺少归属信息会破坏多供应商仪表盘──
- **跨度没有父链接（Spans without parent links）。**工具跨度成为孤立记录──始终传播上下文──
- **未设置稳定性显式启用项（Not setting stability opt-in）。**Posterior mejoramiento podría renombrar su propiedad.

```figure
ae-genai-span-tree
```

## 动手实现(Construirlo)

`code/main.py`Utilizaciones de la norma de implementación de transmisiones de transbordo de acuerdo con GenAI:

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `Span`¿Qué es eso?
- 带 `start_span`Y los que están en el cuadro`Tracer`¿Qué es eso?
- 脚本化智能体运行,发出                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  `create_agent`¿Qué es esto?`invoke_agent`(INTERNAL) 、 por instrumento transcurrido, así como LLM 调用 `chat`跨度── en el que se encuentra el
- 内容采集模式将提示词存储到外部, y luego registrar ID在跨度中──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: contiene todo el necesario genAI 属性跨度树, así como mostrar claramente activado contenido 引用的外部存储──

## 实际应用(Use It)

- **Datadog LLM Observability**(v1.37+): la naturaleza de la muestra de la muestra.
- **Langfuse / Phoenix / Opik**(第 24 课): para el desarrollo de la economía
- **Jaeger / Honeycomb / Grafana Tempo**: original OTel  rastreo; según GenAI 属性构建仪表盘──
- **自托管（Self-hosted）**El colector de OTel de los procesadores de GenAI.

## 交付成果(Envío)

`outputs/skill-otel-genai.md`• La generación de OTel  transversales de conexión a los cuerpos inteligentes existentes, la configuración de contenido recopilación de valores predeterminados y el almacenamiento de referencia externa.

## 练习(Ejercicios)

1. Por la primera clase Reacts 循环加入 `invoke_agent`(INTERNAL) y por medio de la transcursión de los instrumentos, será enviado a Jaeger 实例──
2. 添加仅引用模式的内容采集:提示词存到SQLite,跨度属性只携带行 ID──
3. 阅读   Cómo es`gen_ai.data_source.id`规范,将它连接第09 课的 Mem0 搜索.
4.  configuración `OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental`, el coleccionador de pruebas no volverá a nombrar la propiedad.
5.  Sólo según la genAI                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| GenAI SIG | “OpenTelemetry GenAI 小组” | 制定数据模式（Schema）的 OTel 工作组 |
| invoke_agent | “智能体跨度” | 表示智能体运行的跨度名称 |
| CLIENT 跨度 | “远程调用” | 调用远程智能体服务的跨度 |
| INTERNAL 跨度 | “进程内” | 进程内智能体运行的跨度 |
| gen_ai.provider.name | “提供商” | anthropic / openai / aws.bedrock / google.vertex |
| gen_ai.data_source.id | “RAG 来源” | 检索命中了哪个语料库或存储 |
| 内容采集（Content capture） | “提示词日志” | 显式启用消息采集；生产环境存到外部 |
| 稳定性显式启用（Stability opt-in） | “预览模式” | 用于固定实验约定的环境变量 |

## 延伸阅读(Lea más)

- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)El artículo 1
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/):默认提供 GenAI 跨度
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/):内置 OTel 跨度
- [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview):W3C  追踪上下文传播
