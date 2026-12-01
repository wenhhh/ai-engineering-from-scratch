# Evidence: cheatsheets/agent-tool-use-skills.md

缩写: A = phases/14-agent-engineering/06-tool-use-and-function-calling, V = phases/14-agent-engineering/10-skill-libraries-voyager, F = phases/11-llm-engineering/09-function-calling. d = docs/en.md, c = code/main.py, fc = code/function_calling.py.

## 函数调用循环 (architecture, 5 nodes, 6 edges)
- 用户发送消息: F/d:45, 55
- 应用程序执行工具: F/d:48, 57
- 模型决定调用: F/d:47, 57
- 工具 get_weather("Tokyo"): F/d:48
- JSON Schema 工具定义: F/d:46, 55, 61
- 边：消息、消息与工具定义、tool_call、执行、结果: F/d:45-50

## 工具模式定义 (annotated-code, 8 lines)
- "type": "function"、"function"、"name": "get_weather": F/d:65-67
- description "Get current weather for a city.": F/d:68. 描述即工具选择提示: F/d:88
- "parameters"、"type": "object": F/d:69-70. Anthropic 使用 input_schema: F/d:662, A/d:57
- properties city string、units enum celsius/fahrenheit: F/d:71-80
- "required": ["city"]: F/d:82. 缺少必填字段返回错误观察: A/d:65

## 三大服务商横向对比 (comparison, 5 rows)
- tools / tools / function_declarations: F/d:96-98
- tool_calls[].function / content[].type="tool_use" / functionCall: F/d:96-98
- function.parameters / input_schema: A/d:57, F/d:662. Google JSON Schema: F/d:101
- tool_choice="required" / tool_choice={"type":"any"} / function_calling_config: F/d:96-98
- {"role": "tool", "tool_call_id": ...}: F/d:614. 用户消息中的 "tool_result": F/d:657, 662

## 代码常用操作 (task-table, 8)
- reg.register(ToolDef(...)): A/c:113, 160
- reg.catalog(): A/c:116, 193
- reg.dispatch_many(calls): A/c:138, 204
- validate(args, schema): A/c:75
- run_function_calling_loop(user_message, max_iterations=5): F/fc:322
- lib.search("I need a pickaxe"): V/c:202
- lib.execute("craft_iron_pickaxe"): V/c:206
- python3 code/main.py: A/d:101, V/d:106

## 带结构化错误的注册表 (annotated-code, 10 lines)
- ToolRegistry() 注册 classify，含枚举 open/closed/pending 与必填 status: A/c:159, 180-190
- timeout_s 默认 5.0: A/c:19
- ToolCall("u02", "multiply", {"a": "4", "b": 5}) 自动强转: A/c:41-43, 198
- ToolCall("u03", "classify", {"status": "in_progress"}) 不在枚举内: A/c:94-95, 199
- dispatch_many 循环与 result.ok、result.content: A/c:204-206
- 错误均为字符串，从不抛出异常: A/c:209-210

## 技能库检索与执行循环 (annotated-code, 10 lines)
- SkillLibrary() 注册 craft_iron_pickaxe v1 含 code、fn、tags、depends_on: V/c:166, 192-199
- 词元重叠检索与 top_k=3: V/c:43, 53-56
- execute 按 topo_order 先执行依赖: V/c:64, 89
- ctx["failed"] True，需 2 根木棍当前 0 根: V/c:105, 132-133, 205
- 同名重新注册 _craft_iron_pick_v2 得 v2: V/c:30-39, 212-219

## Voyager 技能精炼循环 (flow, 6 steps)
1. 课程生成器提出略超当前能力的任务: V/d:33, 81
2. 技能库按查询与描述相似度返回 top-k 技能: V/d:34, 61
3. 智能体编写或组合可执行技能代码: V/d:41, 63, 71
4. 环境返回 success、error、self-verification failure: V/d:72-73
5. 智能体以信号为上下文重写技能: V/d:74
6. 存储新版本，成功或达上限终止: V/d:75, V/c:38

## 校验失败与修复 (troubleshooting, 6)
- error: unknown tool 'subtract': A/c:127, 201. 空操作拒绝工具: A/d:116
- missing required: A/c:83. 错误回传模型重试: A/d:65, 68
- 'in_progress' not in [...]: A/c:95. 返回描述性错误拒绝: A/d:64
- 描述不佳选错工具: A/d:57. 说明做什么和何时用: A/d:53
- tool_use_id 错乱导致结果路由出错: A/d:76-78
- 超过数百个技能后检索退化，需标签过滤与硬约束: V/d:89

## 课程代码默认值 (defaults, 6)
- timeout_s 5.0: A/c:19
- version 1: V/c:19
- dedup True: V/c:29-39
- top_k 3: V/c:43
- tag_filter None: V/c:44, 48
- max_iterations 5: F/fc:322

## 关键数值参考 (concepts, 6)
- BFCL V4 40/30/10/10/10: A/d:3, 37-41
- 往返次数从 2 降到 1: F/d:124
- 单次查询 5-10 个工具调用降低延迟 60-80%: F/d:124
- 每次对话 10-20 次调用: F/d:148
- Voyager 3.3x、8.5x、6.4x: V/d:37
- Toolformer 仅保留降低次词预测损失的调用: A/d:12, 27, 127

## 安全准则 (tips, 6)
- 绝不将模型生成的 SQL 直接传入数据库，必须参数化: F/d:140
- 白名单函数，仅暴露所需工具: F/d:142
- 校验类型、范围与格式: F/d:144
- 脱敏工具结果（API 密钥、PII、内部错误）: F/d:146
- run_code 使用 ast.parse 拦截导入和双下划线访问: F/fc:105-118, F/d:315
- 在独立进程或容器中运行不可信代码: F/d:315

## 常见问题 (qa, 5)
- 模型从不执行工具，你的代码负责执行: F/d:57
- 数据抽取用结构化输出，操作外部系统用函数调用: F/d:134
- 模型从结构化错误中自纠偏，空或笼统错误会失败: F/d:164
- 技能是带名称和描述的代码块，按相似度检索: V/d:134
- 锁定 v1 的父技能不会拉取 v3 子技能: V/d:88
