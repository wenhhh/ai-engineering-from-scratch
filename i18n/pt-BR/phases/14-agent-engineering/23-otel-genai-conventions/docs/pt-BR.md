# OpenTelemetry GenAI 语义约定(OpenTelemetry GenAI Convenções Semânticas)

> A Genaí de Telemetria 特别兴趣小组 (SIG, fundada em 4 de abril de 2024) desenvolveu padrões de dados para os smartphones.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 24（可观测性平台）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- 列出 GenAI 跨度类别: modelo/客户端、智能体、工具──
- 区分 `invoke_agent`de CLIENT e INTERNAL 跨度, bem como as respectivas situações de utilização.
- 列出顶层 GenAI 属性:提供商名称、请求模型、数据源 ID──
- 解释内容采集契约: evidentemente activado`OTEL_SEMCONV_STABILITY_OPT_IN`, bem como recomendações externas.

## 问题(O problema)

Cada fabricante desenvolveu seu próprio nome de transmissão, os operadores de telecomunicações tiveram que construir instrumentos separadamente em cada quadro.

## 概念(O conceito)

### 跨度类别(Categorias de abrangência)

1. **模型 / 客户端跨度（Model / client spans）。**覆盖原始 LLM 调用,由提供商 SDK (Antropic、OpenAI、Bedrock) 和框架模型适配器发发发出──
2. **智能体跨度（Agent spans）。** `create_agent`Em construção de inteligência,`invoke_agent`Em funcionamento, emissão.
3. **工具跨度（Tool spans）。**Cada vez que o instrumento é usado, através da relação entre os pais, ele é conectado ao corpo inteligente através do corpo.

### 智能体跨度命名(Agente span nomeação)

- 跨度名称: 如果智能体名称,使用 `invoke_agent {gen_ai.agent.name}`, se não voltar para`invoke_agent`- Não.
- 跨度类型:
  - **CLIENT**: para serviços de inteligência de longo alcance, como OpenAI Assistentes API、Bedrock Agents。
  - **INTERNAL**Para uso no processo, como o LangChain, o CrewAI, o ReAct.

### 关键属性(Atributos chave)

- `gen_ai.provider.name`- Não .`anthropic`- Não.`openai`- Não.`aws.bedrock`- Não.`google.vertex`- Não.
- `gen_ai.request.model`- O que é isso?
- `gen_ai.response.model`Modelo final resolvido, pode ser diferente do modelo solicitado por causa do caminho.
- `gen_ai.agent.name`O que é o "Smart Body" ?
- `gen_ai.operation.name`- Não .`chat`- Não.`completion`- Não.`invoke_agent`- Não.`tool_call`- Não.
- `gen_ai.data_source.id`A partir de hoje, a Comissão tem de apresentar um relatório sobre a utilização de dados de dados e de dados.

Antropic、Azure AI Inference、AWS Bedrock、OpenAI têm suas respectivas técnicas especializadas.

### 内容采集(Captura de conteúdo)

默认规则:插默认不应(NÃO DEVE) recolher entrada e saída── através das seguintes características:

- `gen_ai.system_instructions`
- `gen_ai.input.messages`
- `gen_ai.output.messages`

                                                                                                                                                                                                                                                              

### 稳定性 (estabilidade)

截至2026年 3月, a maioria dos acordos ainda está em fase de experimentação.

```
OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental
```

Datadog v1.37+ vai gerar GenAI 属性原生映射到其 LLM Observability 数据模式(Schema) ・・・其他后端(Grafana、Honeycomb、Jaeger) suportar as características primitivas。

### 模式的失效点 ((onde este padrão vai mal)

- **在跨度中采集完整提示词（Capturing full prompts in spans）。**PII 、 chave e dados do cliente entrar em rastreamento de pessoal de transporte.
- **缺少 `gen_ai.provider.name`（No provider name）。**缺少归属信息会破坏多供应商仪表盘──
- **跨度没有父链接（Spans without parent links）。**工具跨度成为孤立记录──始终传播上下文──
- **未设置稳定性显式启用项（Not setting stability opt-in）。**O nível de alta pode renomear a sua característica.

```figure
ae-genai-span-tree
```

## 动手实现(Construir)

`code/main.py`Utilize standard库 implement compatível com o transmissor de largura definido pela GenAI:

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `Span`- Não.
- - Não .`start_span`E o que se passa?`Tracer`- Não.
- 脚本化智能体运行,发出 `create_agent`- Não.`invoke_agent`(INTERNAL) 、 cada instrumento através, bem como LLM 调用 `chat`Transcendência.
- 内容采集模式将提示词存储到外部,并跨度中记录 ID──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:incluindo todas as características necessárias do genAI 跨度树, bem como mostrar o código de acesso de conteúdo citado 外部存储──

## 实际应用(Use It)

- **Datadog LLM Observability**(v1.37+): original
- **Langfuse / Phoenix / Opik**(第 24 课): à "biologia automática"
- **Jaeger / Honeycomb / Grafana Tempo**: original OTel  rastreamento; baseado em GenAI 属性构建仪表盘──
- **自托管（Self-hosted）**O coletor de ótel do processador de genai.

## 交付成果(Enviá-lo)

`outputs/skill-otel-genai.md`O OTel GenAI  transversal conectado a sistemas inteligentes existentes, configurar conteúdo captação de valores embutidos e armazenamento de referência externa.

## 练习(Exercícios)

1. Por 1o 课 ReAct 循环加入 `invoke_agent`(INTERNAL) e de cada instrumento através, será enviado para Jaeger 实例──
2. 添加仅引用模式的内容采集:提示词存到SQLite,跨度属性只携带行 ID──
3. 阅读 `gen_ai.data_source.id`规范,将它连接第09 课的 Mem0 搜索.
4.  configuração `OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental`, o coletor de testes não renomeará a propriedade.
5.  Apenas de acordo com a genAI                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)Regra:
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/):默认提供 GenAI 跨度
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/):内置 OTel 跨度
- [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview):W3C  追踪上下文传播
