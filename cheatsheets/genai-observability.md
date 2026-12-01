---
id: genai-observability
title: OpenTelemetry GenAI 与智能体可观测性
code: OG
subtitle: 发送 gen_ai.* Span、采样追踪链路、导出指标、选型平台并调试追踪文件。课程标准库实现。
hue: 25
sources: phases/13-tools-and-protocols/20-opentelemetry-genai, phases/14-agent-engineering/23-otel-genai-conventions, phases/14-agent-engineering/24-agent-observability-platforms, phases/17-infrastructure-and-production/13-llm-observability, phases/19-capstone-projects/11-llm-observability-dashboard, phases/19-capstone-projects/28-observability-otel-traces, projects/agent-trace-debugger
source_hash: 413430fbc0d5ea57
---

## 智能体 Span 层级树
type: architecture
from: phases/13-tools-and-protocols/20-opentelemetry-genai/docs/en.md, phases/13-tools-and-protocols/20-opentelemetry-genai/code/main.py

```arch
node | agent | 1,1 | agent.invoke_agent | INTERNAL，根 Span | process
node | llm | 2,1 | llm.chat | CLIENT，LLM 服务商 | model
node | tool | 2,2 | tool.execute | INTERNAL | process
node | mcp | 3,2 | mcp.call | CLIENT，traceparent | process
node | sub | 2,3 | subagent.invoke | INTERNAL | process
node | exp | 3,1 | 导出器 | OTLP 对接任意后端 | store
edge | agent | llm | parentSpanId
edge | agent | tool | parentSpanId
edge | tool | mcp | _meta.traceparent
edge | agent | sub | parentSpanId
edge | llm | exp | spans
```

## 必设标准属性
type: concepts
from: phases/13-tools-and-protocols/20-opentelemetry-genai/docs/en.md, phases/14-agent-engineering/23-otel-genai-conventions/docs/en.md

- **`gen_ai.operation.name`**: `chat`、`embeddings`、`execute_tool`、`invoke_agent`。
- **`gen_ai.provider.name`**: `openai`、`anthropic`、`aws.bedrock`、`google.vertex`。
- **`gen_ai.request.model`**: 请求时指定的目标模型名称。
- **`gen_ai.response.model`**: 实际响应的模型名称（网关路由可能改写）。
- **`gen_ai.usage.input_tokens`**: 输入 Token 数；`gen_ai.usage.output_tokens` 记录输出 Token 数。
- **`gen_ai.response.id`**: 服务商返回的响应 ID，用于链路关联排查。
- **`gen_ai.tool.name`**: 工具名称；`gen_ai.tool.call.id` 标识单次工具调用。
- **`gen_ai.data_source.id`**: RAG 步骤所读取的语料库或向量库 ID。

## 代码插桩任务
type: task-table
from: phases/13-tools-and-protocols/20-opentelemetry-genai/code/main.py, phases/14-agent-engineering/23-otel-genai-conventions/code/main.py, phases/19-capstone-projects/28-observability-otel-traces/code/main.py, phases/17-infrastructure-and-production/13-llm-observability/code/main.ts

| 任务 | 代码 |
|---|---|
| 启动子 Span | `start_span(name, kind, parent=root)` |
| 构造 traceparent 头 | `f"00-{mcp_span.trace_id}-{mcp_span.span_id}-01"` |
| 将正文以外部引用保存 | `tracer.add_content(chat, key, prompt)` |
| 用上下文管理器包裹 Span | `with builder.span(name, attributes=..., parent=...)` |
| 每行写入一个 Span | `JSONLExporter(path=trace_path)` |
| 统计工具调用次数 | `metrics.counter("tools_called_total")` |
| 导出 Prometheus 文本格式 | `prometheus_exposition(registry)` |
| 在导出器侧做采样 | `makeSamplingExporter(consoleExporter, 0.05)` |

## 带指标统计的 Span 构建器
type: annotated-code
lang: python
from: phases/19-capstone-projects/28-observability-otel-traces/code/main.py, phases/19-capstone-projects/28-observability-otel-traces/docs/en.md

```python
metrics = MetricsRegistry()
builder = SpanBuilder(exporters=[jsonl, in_mem], metrics=metrics)
with builder.span("gen_ai.chat", attributes={GEN_AI_SYSTEM: "anthropic",
        GEN_AI_OPERATION_NAME: "chat"}, kind="CLIENT") as chat_span:
    chat_span.attributes[GEN_AI_USAGE_INPUT_TOKENS] = 412
    with builder.span("gen_ai.tool.execution", parent=chat_span,
            attributes={GEN_AI_TOOL_NAME: "read_file"}) as tool1:
        tool1.attributes[GEN_AI_TOOL_RESULT_BYTES] = 1024
print(prometheus_exposition(metrics))  # 输出 tools_called_total 与 tool_latency_ms
```

## 运行课程示例
type: command-table
from: phases/13-tools-and-protocols/20-opentelemetry-genai/code/main.py, phases/14-agent-engineering/23-otel-genai-conventions/docs/en.md, phases/19-capstone-projects/28-observability-otel-traces/docs/en.md, phases/19-capstone-projects/11-llm-observability-dashboard/code/ts/README.md, phases/19-capstone-projects/11-llm-observability-dashboard/docs/en.md

| 命令 | 作用 |
|---|---|
| `python code/main.py` | 第 13.20 课：打印一条追踪链路的所有 Span |
| `OTEL_CAPTURE_CONTENT=1 python code/main.py` | 追加提示词与补全内容事件 |
| `python3 code/main.py` | 第 14.23 课：打印 Span 树与外部内容存储 |
| `python3 -m pytest code/tests/ -v` | 第 19.28 课：测试往返序列化与直方图分桶 |
| `npm start` | 生成 1200 条合成 Span 并打印汇总统计 |
| `npm run serve` | 在 `PORT` 上启动采集接口与观测看板 |

## 调试追踪链路：agent-trace-debugger
type: flow
from: projects/agent-trace-debugger/solution/main.ts, projects/agent-trace-debugger/solution/cli.ts, projects/agent-trace-debugger/project.json

1. **`parseTrace`**: 每行解析一个 JSON 对象，遇非法行报错并附行号。
2. **`validateTree`**: 拒绝重复 ID、环路、缺失父节点或子区间超出父区间。
3. **`unionDuration`**: 合并重叠的子区间，而非简单相加。
4. **`analyze`**: 独占耗时等于总耗时减去子区间并集耗时。
5. **`analyze`**: `slowest` 标出独占耗时最大的 Span。
6. **`render`**: 生成独立 HTML 报告，转义名称并高亮错误节点。
7. **cli.ts**: 传入 `--baseline` 时输出 `wall_time_delta_ms`、`token_delta` 与 `error_delta`。

## 追踪调试器常用命令
type: annotated-code
lang: bash
from: projects/agent-trace-debugger/README.md, projects/agent-trace-debugger/solution/cli.ts

```bash
python3 scripts/project_test.py agent-trace-debugger --init learning-artifacts/agent-trace-debugger
python3 scripts/project_test.py agent-trace-debugger --stage 1 --path learning-artifacts/agent-trace-debugger --strict
python3 scripts/project_test.py agent-trace-debugger --all --solution --strict
node cli.ts --input samples/trace.jsonl --baseline samples/before.jsonl --output trace.html --json trace.json
node cli.ts --format otlp --input samples/otlp.json --output otlp-trace.html --json otlp-trace.json
```

## 默认值与数值
type: defaults
from: phases/13-tools-and-protocols/20-opentelemetry-genai/code/main.py, phases/19-capstone-projects/11-llm-observability-dashboard/code/main.py, phases/19-capstone-projects/11-llm-observability-dashboard/code/ts/src/spans.ts, phases/19-capstone-projects/11-llm-observability-dashboard/code/ts/src/index.ts, phases/19-capstone-projects/28-observability-otel-traces/docs/en.md, phases/17-infrastructure-and-production/13-llm-observability/code/main.ts, projects/agent-trace-debugger/solution/cli.ts, projects/agent-trace-debugger/README.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `OTEL_CAPTURE_CONTENT` | `"0"` | 设为 1 才采集提示词与补全正文 |
| `TailSampler` `sample_rate` | `0.10` | 异常与 PII 评测链路始终全量保留 |
| `ObservabilityStore` 容量 | `10_000` | Span 环形缓冲区大小 |
| `PORT` | `8011` | 设 `SERVE=1` 启动 HTTP 看板服务 |
| 高成本 Span 阈值 | `totalTokens > 8000` | 采样导出器始终保留高成本链路 |
| `--format` | `jsonl` | 也支持 `otlp`；基线文件仍为 JSONL |
| `--output` | `trace.html` | `--json` 同时输出结构化报告文件 |

## 故障排查
type: troubleshooting
from: phases/14-agent-engineering/23-otel-genai-conventions/docs/en.md, phases/14-agent-engineering/24-agent-observability-platforms/docs/en.md, phases/17-infrastructure-and-production/13-llm-observability/docs/en.md, phases/13-tools-and-protocols/20-opentelemetry-genai/docs/en.md, projects/agent-trace-debugger/solution/main.ts, projects/agent-trace-debugger/README.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| PII 与密钥泄露进追踪日志 | Span 中直接采集了完整提示词 | 将正文存外部，Span 只留引用 ID |
| 多服务商汇总看板统计出错 | 缺少 `gen_ai.provider.name` | 为每次 LLM Span 强制设置该属性 |
| 工具调用变成孤立 Span | 子 Span 未关联父级上下文 | 在调用链中始终透传 Trace 上下文 |
| 升级后属性名突然变更 | 未开启语义约定稳定兼容 | 设置 `OTEL_SEMCONV_STABILITY_OPT_IN` |
| MCP 服务端未出现在追踪树 | stdio 传输无 HTTP 请求头 | 将 traceparent 放入请求 `_meta` 字段 |
| 无法二分定位性能退化原因 | 提示词版本未关联到追踪链路 | 在 Trace 属性中记录提示词版本号 |
| 报错 `child outside parent` | 子 Span 时间区间越出父 Span | 导入分析前先对各端时钟做对齐 |

## 观测平台选型对比
type: comparison
from: phases/14-agent-engineering/24-agent-observability-platforms/docs/en.md, phases/17-infrastructure-and-production/13-llm-observability/docs/en.md

| 维度 | Langfuse | Phoenix | Opik |
|---|---|---|---|
| 开源协议 | MIT | Elastic License 2.0 | Apache 2.0 |
| 最强场景 | 提示词管理与会话追踪 | RAG 相关性与数据漂移 | 自动优化与护栏评测 |
| 提示词版本控制 | 支持 | 不支持 | 支持 A/B 实验 |
| 免费额度 | 每月 5 万事件 | 开源自托管 | 自托管或云端托管 |
| 适用场景 | 一体化提示词与追踪管理 | 深度 RAG 评测与漂移监控 | 自动化提示词与链路优化 |

## 常见问题
type: qa
from: phases/13-tools-and-protocols/20-opentelemetry-genai/docs/en.md, phases/14-agent-engineering/23-otel-genai-conventions/docs/en.md, phases/17-infrastructure-and-production/13-llm-observability/docs/en.md, phases/19-capstone-projects/11-llm-observability-dashboard/docs/en.md, phases/14-agent-engineering/24-agent-observability-platforms/docs/en.md

- **Span 用 CLIENT 还是 INTERNAL？** 跨进程边界调用用 CLIENT，进程内智能体循环与工具执行用 INTERNAL。
- **`invoke_agent` 选哪种 Span Kind？** 远程智能体服务选 CLIENT，进程内框架调度选 INTERNAL。
- **大规模生产环境按什么比例留存？** 100% 错误链路、100% 高成本链路、5% 成功链路。
- **什么时候算出现真实数据漂移？** PSI 指标高于 0.2 通常意味着存在显著分布漂移。
- **只做链路追踪够了吗？** 不够，没有评测闭环的追踪只是昂贵的日志系统。
- **哪些标准指标属于直方图？** `gen_ai.client.token.usage`、`gen_ai.client.operation.duration` 与 `gen_ai.tool.execution.duration`。
