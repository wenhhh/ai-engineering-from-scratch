# Evidence: cheatsheets/tool-calling.md

缩写: A = phases/11-llm-engineering/03-structured-outputs/docs/en.md, F = phases/11-llm-engineering/09-function-calling/docs/en.md, T1 = phases/13-tools-and-protocols/01-the-tool-interface, T2 = phases/13-tools-and-protocols/02-function-calling-deep-dive/docs/en.md, T3 = phases/13-tools-and-protocols/03-parallel-and-streaming-tool-calls, T4 = phases/13-tools-and-protocols/04-structured-output, T5 = phases/13-tools-and-protocols/05-tool-schema-design/docs/en.md, C21 = phases/19-capstone-projects/21-tool-registry-schema-validation, C23 = phases/19-capstone-projects/23-function-call-dispatcher.

## 函数调用任务 (task-table, 8)
- OpenAI 工具声明 {"type": "function", "function": {...}}: F:63-67, F:582-584
- Anthropic 工具声明 {"name", "input_schema"}: F:632-635, F:662
- tool_choice="auto": F:602, F:107
- tool_choice="required": F:96, F:109
- 强制指定工具 tool_choice={"type":"function", ...}: F:111
- message.tool_calls: F:605, F:620
- b.type == "tool_use": F:647
- 带 tool_use_id 的 tool_result: F:657

## 结构化输出任务 (task-table, 5)
- { type: "json_object" } JSON 模式，无 Schema 保证: A:55
- {type: "json_schema", strict: true}: T4/docs/en.md:29
- response_format=Product 配 beta.chat.completions.parse: A:441-447
- message.parsed: A:450
- instructor.from_openai 校验错误自动重试: A:493, A:507

## 工具调用循环架构 (architecture, 6 nodes, 6 edges)
- 用户，宿主持有注册表与轮次上限: T1/docs/en.md:21, 57, 148; F:40-46
- 模型输出文本、调用或拒答: T1/docs/en.md:41-45
- JSON Schema 2020-12 校验器: T1/docs/en.md:35, 51
- 执行器运行宿主代码: T1/docs/en.md:53; F:57
- 同 id 工具消息作为工具结果: T1/docs/en.md:57, 142
- 边连接：消息、工具集、工具调用、参数合法、结果、观察: F:45-51; T1/docs/en.md:21, 51, 57

## 单次工具调用流程 (flow, 7)
1. 声明名称、描述与输入 Schema: T1/docs/en.md:31-35
2. 回答、调用或拒答: T1/docs/en.md:41-45
3. id、name、arguments 字段: T1/docs/en.md:47
4. 校验参数: T1/docs/en.md:51
5. 执行器返回可序列化结果: T1/docs/en.md:53
6. 携带匹配 id 的 tool 消息: T1/docs/en.md:57
7. 循环直到无调用或 MAX_TURNS: T1/docs/en.md:57; T1/code/main.py:28, 184

## OpenAI 往返调用示例 (annotated-code, 13 lines)
- create 传入 model、messages、tools、tool_choice="auto": F:598-603
- tool_calls[0] 提取: F:605
- json.loads(tool_call.function.arguments)，参数为字符串: F:606; T2:50
- get_weather(**args) 调用: F:607
- assistant 消息与含 tool_call_id 及 json.dumps(result) 的 tool 消息: F:611-615
- 最终 create 调用（将 messages 列表简写为变量）: F:609-616

## 先校验再修复或拒答 (annotated-code, 11 lines)
- process_model_output 主体（略去第 126 行 docstring）: T4/code/main.py:125-136
- 拒答不重试: T4/docs/en.md:115
- 注入错误并重试: T4/docs/en.md:95

## 不同提供方的接口形态 (concepts, 6)
- schema 字段名差异: T2:48
- 调用容器差异: T2:49
- 字符串与对象参数差异: T2:50
- 结果关联键差异: T2:52
- 禁用工具开关: T2:54
- 严格 Schema 模式: T2:55

## 并行调用与流式参数解析 (concepts, 7)
- 默认 parallel_tool_calls: true: T3/docs/en.md:51
- 存在依赖时串行执行: T3/docs/en.md:55
- 按 id 关联，顺序自由: T3/docs/en.md:59, 101
- OpenAI 按 index 拼接至 finish_reason = "tool_calls": T3/docs/en.md:77
- Anthropic input_json_delta 至 content_block_stop: T3/docs/en.md:78
- 半截 JSON 报错，结束信号再解析: T3/docs/en.md:83
- 400/600/800 ms 串行 1800 ms、并行 800 ms: T3/docs/en.md:105; T3/code/main.py:25

## 工具 Schema 设计规范 (concepts, 5)
- snake_case 动宾命名，不含参数名: T5:33-38
- Use when ... Do not use for ... 描述句式: T5:45
- 封闭集合用 enum: T5:86
- action 超过三值时拆分工具: T5:82
- 严格模式：required、additionalProperties: false、无 $ref: T4/docs/en.md:51

## 上限与默认值 (defaults, 8)
- OpenAI 单次 128 个工具: T2:59
- OpenAI Schema 深度 5: T2:59
- OpenAI 参数字符串 8192 bytes: T2:59
- Anthropic 64 个工具: T2:60
- 描述截断阈值 1024 characters: T5:57
- MAX_TURNS 默认 5: T1/code/main.py:28
- 重试最多 3x，更多说明 Schema 有误: T4/docs/en.md:95, 98
- timeout_ms 30_000: C21/code/main.py:58

## 故障排查 (troubleshooting, 8)
- 半截 JSON 上调 json.loads: T3/docs/en.md:83
- 严格模式请求报 400: T4/docs/en.md:51
- 描述重叠致选错工具，补充 Do not use for: T5:21, 55
- 枚举值越界改用受限解码: A:128
- refusal 作为类型化结果处理: T4/docs/en.md:72, 88
- Anthropic 仅作提示，服务端须校验多余字段: T2:97
- Schema 错误属确定性错误不重试: C23/docs/en.md:59
- 按名称匹配易出错，需回传调用 id: T3/docs/en.md:63

## 常见问答 (qa, 4)
- 结构化输出与工具调用区别: F:130-134
- 纯提示词 JSON 失败率 5%–15%: T1/docs/en.md:81
- 并行返回乱序需靠调用 id 关联: T1/docs/en.md:47
- Schema 无法拦截编造值: A:126

## 实践提示 (tips, 5)
- 结构化错误结果含 CITY_NOT_FOUND: F:156-162
- 面向模型的报错 'city' is required: T5:98
- JSON Pointer 路径 /user/email: C21/docs/en.md:68
- 关键字段设为 required 加显式 null: A:134
- 仅暴露所需函数: F:142
