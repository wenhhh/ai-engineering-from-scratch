# Evidence: cheatsheets/genai-observability.md

缩写: A = phases/13-tools-and-protocols/20-opentelemetry-genai, B = phases/14-agent-engineering/23-otel-genai-conventions, C = phases/14-agent-engineering/24-agent-observability-platforms, D = phases/17-infrastructure-and-production/13-llm-observability, E = phases/19-capstone-projects/11-llm-observability-dashboard, F = phases/19-capstone-projects/28-observability-otel-traces, P = projects/agent-trace-debugger. d = docs/en.md, c = code/main.py.

## 智能体 Span 层级树 (architecture, 6 nodes, 5 edges)
- agent.invoke_agent 为 INTERNAL 根 Span: A/d:30, A/c:117
- llm.chat 为 CLIENT: A/d:31, A/d:63, A/c:123
- tool.execute 为 INTERNAL: A/d:32, A/d:64, A/c:132
- mcp.call 为带 traceparent 的 CLIENT: A/d:33, A/c:102, 109-110
- subagent.invoke 为 INTERNAL: A/d:35
- Exporter 以 OTLP 格式对接任意后端: A/d:82-90
- parentSpanId 关联父子 Span: A/d:38, A/d:123, A/c:56
- MCP 请求携带 _meta.traceparent: A/d:94-96

## 必设标准属性 (concepts, 8)
- gen_ai.operation.name 取值 chat、embeddings、execute_tool、invoke_agent: A/d:44
- gen_ai.provider.name 取值 openai、anthropic、aws.bedrock、google.vertex: B/d:38
- gen_ai.request.model: A/d:46, B/d:39
- gen_ai.response.model 可因路由不同而变化: A/d:47, B/d:40
- gen_ai.usage.input_tokens / output_tokens: A/d:48
- gen_ai.response.id 用于关联: A/d:49
- gen_ai.tool.name 与 gen_ai.tool.call.id: A/d:53-54
- gen_ai.data_source.id 标识 RAG 语料或存储: B/d:43

## 代码插桩任务 (task-table, 8)
- start_span(name, kind, parent=...): A/c:67, 123
- traceparent f-string 构造: A/c:109
- tracer.add_content(chat, key, prompt): B/c:66, 124
- with builder.span(name, attributes, parent): F/c:336-342, 422-424
- JSONLExporter(path=trace_path): F/c:395
- metrics.counter("tools_called_total"): F/c:377-378
- prometheus_exposition(registry): F/c:274
- makeSamplingExporter(consoleExporter, 0.05, ...): D/code/main.ts:320

## 带指标统计的 Span 构建器 (annotated-code, 10 lines)
- metrics = MetricsRegistry(): F/c:396
- builder = SpanBuilder(exporters=[jsonl, in_mem], metrics=metrics): F/c:398
- gen_ai.chat Span 设 GEN_AI_SYSTEM anthropic、GEN_AI_OPERATION_NAME chat、kind CLIENT: F/c:405-414
- GEN_AI_USAGE_INPUT_TOKENS = 412: F/c:417
- gen_ai.tool.execution 子 Span，parent=chat_span，read_file: F/c:422-427
- GEN_AI_TOOL_RESULT_BYTES = 1024: F/c:431
- print(prometheus_exposition(metrics)): F/c:492
- tools_called_total 与 tool_latency_ms 指标: F/c:377-381, F/d:48

## 运行课程示例 (command-table, 6)
- python code/main.py: A/c:11
- OTEL_CAPTURE_CONTENT=1 python code/main.py 追加内容事件: A/c:8-9, 86-88, 173
- python3 code/main.py 打印 Span 树与外部存储: B/d:89-93
- python3 -m pytest code/tests/ -v 检查往返与分桶计数: F/d:99, 102
- npm start 生成 1200 条合成 Span: E/code/ts/README.md:26
- npm run serve 监听 PORT: E/code/ts/README.md:27

## 调试追踪链路：agent-trace-debugger (flow, 7 steps)
1. parseTrace 每行一个对象，非法行附带行号报错: P/solution/main.ts:20-42, P/project.json:49
2. validateTree 拒绝重复 ID、环路、缺失父节点与越界子节点: P/solution/main.ts:44-63
3. unionDuration 合并重叠区间，取并集而非求和: P/solution/main.ts:65-85, P/project.json:87
4. exclusive = 总耗时减去子区间并集: P/solution/main.ts:92-95
5. slowest 取独占耗时最大者: P/solution/main.ts:104-107, P/project.json:87
6. render 生成独立 HTML，转义名称并着色错误: P/solution/main.ts:110-131, P/project.json:106
7. --baseline 追加 wall_time_delta_ms、token_delta、error_delta: P/solution/cli.ts:28-35

## 追踪调试器常用命令 (annotated-code, 5 lines)
- --init 初始化工作区: P/README.md:12
- --stage 1 --strict: P/README.md:13
- --all --solution --strict: P/README.md:31
- node cli.ts --input ... --baseline ... --output trace.html --json trace.json: P/README.md:21, 33
- node cli.ts --format otlp ...: P/README.md:66

## 默认值与数值 (defaults, 7)
- OTEL_CAPTURE_CONTENT 默认 "0": A/c:25
- TailSampler sample_rate 0.10，保留错误与 PII 评测: E/c:48-61
- ObservabilityStore 容量 10_000: E/code/ts/src/spans.ts:106
- PORT 8011，SERVE=1: E/code/ts/src/index.ts:109-117
- totalTokens > 8000 高成本链路始终保留: D/code/main.ts:134-138
- --format 默认 jsonl，另支持 otlp，基线固定 JSONL: P/solution/cli.ts:8, 18-19, P/README.md:66, P/API.md:5
- --output 默认 trace.html，--json 输出报告: P/solution/cli.ts:10-11, 37-38

## 故障排查 (troubleshooting, 7)
- Span 内含完整提示词，改存外部: B/d:55, 69
- 缺少 gen_ai.provider.name: B/d:70
- 孤立工具 Span，需透传上下文: B/d:71
- 未设稳定兼容开关导致属性改名: B/d:72, 59-63
- stdio 无 HTTP 头，traceparent 放进 _meta: A/d:94-96
- 提示词版本未关联追踪导致无法二分定位: C/d:64
- child outside parent 报错，需先对齐时钟: P/solution/main.ts:59-60, P/README.md:46

## 观测平台选型对比 (comparison, 5 rows)
- 协议 MIT、Elastic License 2.0、Apache 2.0: C/d:23, 30, 38
- 强项对比: C/d:28, 36, 44
- 提示词版本控制（支持/不支持/A/B 实验）: C/d:26, 35, 40
- Langfuse 每月 5 万免费事件 D/d:36, 97. Phoenix 自托管 D/d:42. Opik 自托管或云端 C/d:91
- 选型建议取自对比表: C/d:52-56

## 常见问题 (qa, 6)
- CLIENT 与 INTERNAL 区别: A/d:63-64
- invoke_agent 远程用 CLIENT，进程内用 INTERNAL: B/d:32-34
- 100% 错误、100% 高成本、5% 成功: D/d:93
- PSI > 0.2 提示显著漂移: E/d:132
- 没有评测的追踪只是昂贵日志: C/d:62
- 直方图指标列表: A/d:102-104
