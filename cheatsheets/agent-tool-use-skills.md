---
id: agent-tool-use-skills
title: 智能体工具调用与技能库
code: AT
subtitle: 定义、校验、分发与保护工具调用；将技能存为代码并实现检索、组合与精炼。
hue: 160
sources: phases/14-agent-engineering/06-tool-use-and-function-calling, phases/14-agent-engineering/10-skill-libraries-voyager, phases/11-llm-engineering/09-function-calling
source_hash: 38005f151c51ea9a
---

## 函数调用循环
type: architecture
from: phases/11-llm-engineering/09-function-calling/docs/en.md

```arch
node | user | 1,1 | 用户 | 发送消息 | client
node | app | 2,1 | 应用程序 | 执行工具 | process
node | model | 3,1 | 模型 | 决定调用 | model
node | tool | 2,2 | 工具 | get_weather("Tokyo") | process
node | reg | 3,2 | 工具定义 | JSON Schema | store
edge | user | app | 消息
edge | app | model | 消息与工具定义
edge | model | app | tool_call
edge | app | tool | 执行
edge | tool | app | 结果
edge | reg | model | 模式
```

## 工具模式定义
type: annotated-code
lang: json
from: phases/11-llm-engineering/09-function-calling/docs/en.md

```json
{"type": "function", "function": {
  "name": "get_weather",
  "description": "Get current weather for a city.",  # 供模型选择工具的提示文本
  "parameters": {"type": "object",  # Anthropic 对应字段为 input_schema
    "properties": {"city": {"type": "string"},
      "units": {"enum": ["celsius", "fahrenheit"]}},
    "required": ["city"]}}}  # 缺少必填字段时返回错误观察
```

## 三大服务商横向对比
type: comparison
span: 2
from: phases/11-llm-engineering/09-function-calling/docs/en.md, phases/14-agent-engineering/06-tool-use-and-function-calling/docs/en.md

| 对比维度 | OpenAI | Anthropic | Google |
|---|---|---|---|
| 工具列表参数 | `tools` | `tools` | `function_declarations` |
| 调用返回格式 | `tool_calls[].function` | `content[].type="tool_use"` | `functionCall` |
| 参数模式字段 | `function.parameters` | `input_schema` | JSON Schema |
| 强制调用参数 | `tool_choice="required"` | `tool_choice={"type":"any"}` | `function_calling_config` |
| 结果回传形式 | `{"role": "tool", "tool_call_id": ...}` | 用户消息中的 `type: "tool_result"` | 课程对比表中未列出 |

## 代码常用操作
type: task-table
from: phases/14-agent-engineering/06-tool-use-and-function-calling/code/main.py, phases/14-agent-engineering/10-skill-libraries-voyager/code/main.py, phases/11-llm-engineering/09-function-calling/code/function_calling.py, phases/14-agent-engineering/06-tool-use-and-function-calling/docs/en.md, phases/14-agent-engineering/10-skill-libraries-voyager/docs/en.md

| 任务 | 代码 |
|---|---|
| 注册工具 | `reg.register(ToolDef(...))` |
| 向模型展示工具目录 | `reg.catalog()` |
| 执行单轮中的多个调用 | `reg.dispatch_many(calls)` |
| 按模式校验参数 | `validate(args, schema)` |
| 带上限运行调用循环 | `run_function_calling_loop(user_message, max_iterations=5)` |
| 按任务检索技能 | `lib.search("I need a pickaxe")` |
| 连同依赖执行技能 | `lib.execute("craft_iron_pickaxe")` |
| 运行课程示例 | `python3 code/main.py` |

## 带结构化错误的注册表
type: annotated-code
lang: python
from: phases/14-agent-engineering/06-tool-use-and-function-calling/code/main.py

```python
reg = ToolRegistry()
reg.register(ToolDef(name="classify", description="<when to use>",
    input_schema={"type": "object", "required": ["status"],
        "properties": {"status": {"type": "string",
            "enum": ["open", "closed", "pending"]}}},
    executor=classify))   # timeout_s 默认值为 5.0
calls = [ToolCall("u02", "multiply", {"a": "4", "b": 5}),  # "4" 会自动强转
         ToolCall("u03", "classify", {"status": "in_progress"})]  # 不在枚举内
for result in reg.dispatch_many(calls):
    result.ok, result.content  # 错误作为字符串返回，绝不抛出异常
```

## 技能库检索与执行循环
type: annotated-code
lang: python
from: phases/14-agent-engineering/10-skill-libraries-voyager/code/main.py

```python
lib = SkillLibrary()
lib.register(Skill(name="craft_iron_pickaxe", description="<what it does>",
    code="mine_ore(); place_table(); craft('iron_pickaxe')",
    fn=_craft_iron_pick_v1, tags=("craft", "tool"),
    depends_on=("mine_ore", "place_crafting_table")))  # v1 版本
lib.search("I need a pickaxe")           # 基于词元重叠，top_k=3
ctx = lib.execute("craft_iron_pickaxe")  # 按 topo_order 先执行依赖项
ctx["failed"]                            # True：需要 2 根木棍，当前为 0
lib.register(Skill(..., fn=_craft_iron_pick_v2))  # 同名注册升级为 v2
```

## Voyager 技能精炼循环
type: flow
from: phases/14-agent-engineering/10-skill-libraries-voyager/docs/en.md

1. **课程生成器**: 提出略高于当前能力边界的任务。
2. **技能库**: 根据查询与描述的相似度返回 top-k 技能。
3. **智能体**: 编写或组合出可执行代码形式的技能。
4. **环境**: 运行该技能并返回 `success`、`error` 或 `self-verification failure`。
5. **智能体**: 将反馈信号作为上下文重写技能。
6. **技能库**: 存储新版本；成功或达到最大轮次时终止循环。

## 校验失败与修复
type: troubleshooting
from: phases/14-agent-engineering/06-tool-use-and-function-calling/code/main.py, phases/14-agent-engineering/06-tool-use-and-function-calling/docs/en.md, phases/14-agent-engineering/10-skill-libraries-voyager/docs/en.md, phases/11-llm-engineering/09-function-calling/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| `error: unknown tool 'subtract'` | 模型调用了不存在的工具 | 返回该错误信息；可添加空操作工具显式拒绝 |
| `missing required: <name>` | 缺少必填字段 | 将错误回传，由模型自行重试补全 |
| `'in_progress' not in [...]` | 参数值超出枚举范围 | 返回描述性错误信息予以拒绝 |
| 模型选错了工具 | 工具描述不够清晰 | 写清工具功能以及何时应当使用 |
| 结果被路由给了错误的调用 | `tool_use_id` 对应错乱 | 严格按每个调用的 ID 关联回传结果 |
| 技能数量过多后检索变差 | 技能库超过数百条技能 | 引入标签过滤与硬性约束条件 |

## 课程代码默认值
type: defaults
from: phases/14-agent-engineering/06-tool-use-and-function-calling/code/main.py, phases/14-agent-engineering/10-skill-libraries-voyager/code/main.py, phases/11-llm-engineering/09-function-calling/code/function_calling.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `timeout_s` | `5.0` | `ToolDef` 中单个工具超时秒数 |
| `version` | `1` | 新建 `Skill` 的初始版本号 |
| `dedup` | `True` | 同名注册会迭代精炼既有技能 |
| `top_k` | `3` | 技能检索返回的结果数量 |
| `tag_filter` | `None` | 设置后将检索限定在单个标签内 |
| `max_iterations` | `5` | `run_function_calling_loop` 最大轮次 |

## 关键数值参考
type: concepts
from: phases/14-agent-engineering/06-tool-use-and-function-calling/docs/en.md, phases/14-agent-engineering/10-skill-libraries-voyager/docs/en.md, phases/11-llm-engineering/09-function-calling/docs/en.md

- **BFCL V4**: 40% 智能体场景、30% 多轮对话、10% 在线、10% 离线、10% 幻觉检测。
- **并行调用**: 将来回往返次数从 2 次减少到 1 次。
- **并行延迟收益**: 单次查询含 5-10 个工具调用时，延迟降低 60-80%。
- **调用预算**: 单轮对话 10-20 次工具调用属于合理范围。
- **Voyager 实测**: 独特物品多 3.3 倍，解锁石质工具快 8.5 倍，铁质工具快 6.4 倍。
- **Toolformer**: 仅保留能降低下一个 Token 预测损失的工具调用。

## 安全准则
type: tips
from: phases/11-llm-engineering/09-function-calling/docs/en.md, phases/11-llm-engineering/09-function-calling/code/function_calling.py, phases/14-agent-engineering/06-tool-use-and-function-calling/docs/en.md

- 绝不将模型生成的 SQL 直接拼入数据库执行，务必使用参数化查询。
- 对函数实行白名单控制，仅暴露用户当前所需的工具。
- 对每个参数严格校验类型、取值范围与格式。
- 对工具返回结果做脱敏清洗，剔除 API 密钥、个人隐私信息与内部错误堆栈。
- `run_code` 使用 `ast.parse` 解析代码，拦截模块导入与双下划线属性访问。
- 在独立进程或容器中运行不可信代码。

## 常见问题
type: qa
from: phases/11-llm-engineering/09-function-calling/docs/en.md, phases/14-agent-engineering/06-tool-use-and-function-calling/docs/en.md, phases/14-agent-engineering/10-skill-libraries-voyager/docs/en.md

- **由谁真正执行工具？** 你的应用代码；模型只负责决定调用什么及传入何种参数。
- **该用结构化输出还是函数调用？** 数据抽取用结构化输出；需要操作外部系统时用函数调用。
- **为什么要把错误当作工具结果返回？** 模型能依据结构化错误自我纠偏，遇到空错误或笼统报错则会失败。
- **什么是技能（Skill）？** 一段带名称和描述的可复用代码块，可通过语义相似度检索。
- **为什么要对技能做版本管理？** 锁定在 v1 的父技能不会意外引入子技能的 v3 破坏性变更。
