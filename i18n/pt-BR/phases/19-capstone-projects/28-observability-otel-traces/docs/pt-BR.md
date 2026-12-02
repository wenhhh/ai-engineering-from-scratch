# 综合项目第 28 课: usar OTel GenAI 跨度与 Prometheus 指标实现可观测性(Capstone Lesson 28: Observabilidade com OTel GenAI Spans e Prometheus Metrics)

> Não há observabilidade) de um quadro de funcionamento de um corpo inteligente, é uma caixa negra de contínuo gasto.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 第 19 阶段第 25 课（验证关卡）、第 26 课（沙箱）、第 27 课（评估框架），第 13 阶段第 20 课（OpenTelemetry GenAI），第 14 阶段第 23 课（OTel GenAI 约定）
**Time:** 约 90 分钟

## Objectivos de aprendizagem)

- Construção conforme à OpenTelemetry GenAI 语义约定的跨度数据类──
- 实现 JSON Lines(JSONL)导出器, cada linha de escrita em um próprio espaço.
- Construção de contadores com etiquetas e quadrados, e exposição em formato de texto de Prometheus
- Utilize transcendente em baixo gerenciador de texto (Context Manager) embalagem de qualquer objeto, registro de tempo, estado e anomalia.
- 验证输出跨度可经 `json.loads`往返解析,并符合规范结构──

## 问题(O problema)

Em seu trabalho, o sistema de telemetria estruturada não pode ser usado de forma eficaz.

O primeiro modelo de fracasso é a falta de rastreamento. O único registro é o de 500 páginas de diário de conversa. Não há registro de quais ferramentas foram executadas.

O segundo é o rastreamento de indissolúvel. O quadro escreve o transcurso, mas usa o nome do seu próprio segmento, Grafana, Honeycomb, Jaeger e os seus próprios instrumentos de comando.

O terceiro é que não há indicadores de aglomeração.

OpenTelemetry GenAI 语义约定正是为此而存在――它定义一小组标准属性,由各大语言模型 (大语言模型,LLM) 框架的跨度输出器共同使用――框架只要写入这些属性,所有兼容 OpenTelemetry (OTel) 的后端就能读取――

## 概念(O conceito)

```mermaid
flowchart TD
  Call[工具调用 / 模型调用 / 关卡决策] --> Span["SpanBuilder.span()<br/>上下文管理器"]
  Span --> GenAI[GenAISpan<br/>trace_id / span_id / name<br/>attributes:<br/>gen_ai.system<br/>gen_ai.request.*<br/>gen_ai.usage.*<br/>start, end, status]
  GenAI --> Writer[JSONLWriter]
  GenAI --> Metrics[MetricsRegistry]
  Writer --> Traces[traces.jsonl]
  Metrics --> Prom[/metrics 文本/]
```

框架中的每项操作都会产生跨度(Span) ・・・跨度包含追踪标识(整个智能体调用) 、跨度标识(当前操作) 、名称(例如`gen_ai.chat`- Não.`gen_ai.tool.execution`) 、 correspondem às características definidas pela GNAI 、 começo e fim de tempo, bem como estado 

A GenAI estándarizou estas características:`gen_ai.system`(provedor, por exemplo `anthropic`- Não.`openai`)`gen_ai.request.model`(模型标识)`gen_ai.request.max_tokens`- Não.`gen_ai.usage.input_tokens`- Não.`gen_ai.usage.output_tokens`- Não.`gen_ai.response.model`- Não.`gen_ai.response.id`- Não.`gen_ai.operation.name`, bem como ferramentas especiais`gen_ai.tool.name`- Não.`gen_ai.tool.call.id`- Não.

导出器写入 JSONL,每行一个 JSON对象──这是下游工具可以流式处理、grep 搜索和导入的最简单格式──真正的OTel 导出器使用OpenTelemetry 协议(OpenTelemetry Protocol,OTLP) gRPC;本课 JSONL 导出器是离线应实现的,可在各工作站上退出码零结──

Indicadores e rastreadores e existem.`tools_called_total{tool="read_file"}`直方图记录观察到的延迟:`tool_latency_ms{tool="read_file"}`── ambos são classificados como Prometheus 文本暴露形式, é um padrão de facto ︎

```figure
trace-spans
```

## Arquitetura

```mermaid
flowchart LR
  Harness[AgentHarness<br/>第 25–27 课] --> Span[SpanBuilder<br/>上下文管理器 / 属性 / 状态]
  Span --> Exporter[JSONLExporter<br/>traces.jsonl]
  Span --> Metrics[MetricsRegistry<br/>计数器 / 直方图]
  Metrics --> Prom[Prometheus 文本<br/>暴露格式]
```

跨度构建器 é uma pequena classe,`span(name, attrs)`方法返回上下文管理器──上下文管理器进入时记录开始时间,退出时记录结束时间;若发生异常则附异常信息,再将完成的跨度送给导出器──

O índice de inscrição é composto por dois alfabetos:`{(name, frozen_labels): int}`; Directamente, o desenho original será mantido na lista, em sequência em indicadores de exposição para Prometheus Directamente, em bucket)

## 构建内容(O que você vai construir)

`main.py`提供:

1. `GenAISpan`dados tipos: trace_id、span_id、parent_span_id、name、attributos、start_unix_nano、end_unix_nano、status、status_message、events。
2. `SpanBuilder`类, fornecida `span(name, attrs, parent=None)`上下文管理器.
3. `JSONLExporter`类,其 `export(span)`- Como adicionar uma linha?
4. `Counter`- Não.`Histogram`类及 `MetricsRegistry`- Não.
5. O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?`prometheus_exposition(registry)`- Não.
6. `wrap_tool_call(name)`装饰器(Decorador),输出跨度并更新标标──
7. 演示:合成完整的智能体调用 (gen_ai.chat 跨度包围工具跨度),写入 traces.jsonl,印发 Prometheus 暴露文本,以退出码零结束──

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `uuid4`十六进制串, conforme OTel Uso de W3C Trace Context 长度规范──导出器从不抛出异常;输入输出错误会被报告,但框架继续运行──

Direct方图 utilizando fixas milissegundas de diferença de barril de borda (5,10,25,50、100、250、500、1000、2500、5000、10000、+Inf), é a versão mais simples do OTel SDK 默认边界 (incluindo 0、75、750 e 7500)

## Por que não usar o opentelemetry-sdk?

OTel Python software development toolkit (SDK) é uma dependência real, que significa milhares de linhas de código ▌OTLP 导出器 后台导出线程, bem como operação e venda fora do orçamento deste curso.

GenAI 语义约定在规范中仍标记为发展 (developação) ),且过去也曾重命名过属性,例如 `gen_ai.usage.prompt_tokens`已更名为 `gen_ai.usage.input_tokens`◊ Por favor, fique a versão de texto que você saiu, e upgrade SDK ⋅ sim- 步核对.

## Compartilha com o resto da pista A)

Seção 25                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

## 运行(Forrendo-o)

```bash
cd phases/19-capstone-projects/28-observability-otel-traces
python3 code/main.py
npx tsx code/main.ts
python3 -m pytest code/tests/ -v
```

演示在本课工作目录生成 `traces.jsonl`(结束时清理), em seguida, imprimir três amostras de dimensões, reimprimir contador e gráfico de quadrado de Prometheus 暴露文本, test test证跨度序列化往返,标准 GenAI 属性存在、计器正确增增,以及直方图暴露结果包含预期桶计,
