---
id: structured-outputs
title: 结构化输出与受限解码
code: SO
subtitle: 每次稳定输出合法 JSON：Schema、严格模式、Logit 掩码、校验器、重试与输出守卫项目。
hue: 215
sources: phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding, phases/11-llm-engineering/03-structured-outputs, phases/13-tools-and-protocols/04-structured-output, projects/json-schema-output-guard
source_hash: 85ee821939cf37d5
---

## 输出守卫流水线
type: architecture
from: projects/json-schema-output-guard/solution/main.ts, projects/json-schema-output-guard/README.md

```arch
node | gen | 1,1 | generate | 反馈与尝试次数 | model
node | parse | 2,1 | parseJSON | 100_000 字节上限 | process
node | check | 2,2 | checkSchema | 预检, 深度 32 | process
node | val | 3,1 | validate | 含路径 Issue[] | process
node | ok | 4,1 | accepted | 值与追踪记录 | client
node | rep | 3,2 | repair | maxAttempts 预算 | queue
node | out | 4,2 | exhausted | 轨迹含每次尝试 | client
edge | gen | parse | 原始串
edge | check | val | schema
edge | parse | val | 解析值
edge | val | ok | 无问题
edge | val | rep | 问题集
edge | rep | gen | Issue[]
edge | rep | out | 预算耗尽
```

## 单步受限解码
type: flow
from: phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/docs/en.md, phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/code/main.py

1. **Model**: 在整个词表（约 10 万词元）上输出 logit 向量。
2. **FSM**: `fsm.valid_tokens(state, tokenizer)` 列出能延续可接受路径的词元。
3. **Mask**: `mask_logits` 将其余全部词元的 logit 设为 `float("-inf")`。
4. **Sample**: Softmax 将全部概率集中到合法词元上并从中采样一个。
5. **Advance**: 调用 `fsm.transition(state, tok)` 推进状态，遇到 `fsm.is_accept(state)` 停止。

## 运行输出守卫项目
type: command-table
span: 2
from: projects/json-schema-output-guard/README.md, projects/json-schema-output-guard/stages/04-bounded-repair/docs/en.md

| 命令 | 作用 |
|---|---|
| `python3 scripts/project_test.py json-schema-output-guard --init <ws>` | 初始化个人工作区一次；初始模板默认失败 |
| `python3 scripts/project_test.py json-schema-output-guard --stage 1 --path <ws> --strict` | 评分第 1 至第 4 阶段中的任一阶段 |
| `python3 scripts/project_test.py json-schema-output-guard --all --solution --strict` | 评分参考实现 |
| `node cli.ts --schema samples/schema.json --attempts samples/attempts.json --output guard.json --html guard.html` | 回放已记录修复过程：第 1 次尝试在 `$/confidence` 失败 |

## 代码中的任务函数
type: task-table
span: 2
from: phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/docs/en.md, phases/11-llm-engineering/03-structured-outputs/docs/en.md, phases/13-tools-and-protocols/04-structured-output/code/main.py, projects/json-schema-output-guard/solution/main.ts

| 任务 | 代码 |
|---|---|
| 本地基于 FSM 生成 JSON | `generator = outlines.generate.json(model, Review)` |
| 跨厂商 Pydantic 加自动重试 | `client = instructor.from_anthropic(Anthropic())` |
| 厂商原生 Schema 模式 | `client.beta.chat.completions.parse(..., response_format=Product)` |
| 校验字典是否符合 Schema | `validate_schema(data, schema)` 返回错误列表 |
| 解析、校验并带重试提取 | `extract_with_retry(text, schema, max_retries=3)` |
| 三分支模型输出处理器 | `process_model_output(raw, INVOICE_SCHEMA)` |
| 守卫单条原始字符串 | `guard(raw, schema)` 返回 `ok`、`value`、`issues` |
| 有界修复循环 | `await repair(generate, schema, maxAttempts)` |

## 常见问答
type: qa
from: phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/docs/en.md, phases/13-tools-and-protocols/04-structured-output/docs/en.md, projects/json-schema-output-guard/README.md, projects/json-schema-output-guard/stages/04-bounded-repair/docs/en.md

- **模型拒绝回答时应触发重试吗？** 不应该，记录日志并返回带类型的拒绝结果即可。
- **受限解码一定会更慢吗？** 往往反而更快，因为被强制确定的词元可直接跳过生成。
- **必须用大模型才能稳定输出吗？** 不需要，带语法约束的 3B 模型胜过仅靠提示词的 70B 模型。
- **通过校验就能证明答案准确吗？** 不能，结构合规不代表事实内容正确。
- **为什么要先调用 checkSchema？** 避免损坏的 Schema 在后续白白消耗接口预算。

## 实践提示
type: tips
from: phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/docs/en.md, phases/11-llm-engineering/03-structured-outputs/docs/en.md, projects/json-schema-output-guard/README.md, projects/json-schema-output-guard/stages/04-bounded-repair/docs/en.md

- 本地模型扁平 Schema 用 Outlines；递归 Schema 用 XGrammar 或 llguidance。
- 自建推理服务可用 vLLM 的 `guided_json`、`guided_regex`、`guided_choice`。
- 当模型需在多个 Schema 间二选一或多选一时，改用工具调用（Tool Use）。
- 将结构化的 `Issue[]` 而非自由文本反馈回传给模型修复。
- 追踪记录须保留每一次尝试，后一次成功不能掩盖前一次失败。
- 输出守卫默认拒绝 `$ref`、format 以及组合关键字。
- 项目命令中的 `<ws>` 即 `learning-artifacts/json-schema-output-guard`。

## Pydantic Schema 与 Instructor
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/docs/en.md

```python
class Invoice(BaseModel):
    vendor: str
    total_usd: float = Field(ge=0)       # 数值非负下界约束
    line_items: list[str]

client = instructor.from_anthropic(Anthropic())
invoice = client.messages.create(
    model="claude-opus-4-7",
    max_tokens=1024,
    response_model=Invoice,              # 校验失败时自动重试
    messages=[{"role": "user", "content": "<text>"}],
)
```

## TypeScript 有界修复
type: annotated-code
lang: typescript
from: projects/json-schema-output-guard/solution/main.ts

```typescript
const schema: Schema = {
  type: "object",
  properties: {
    answer: { type: "string", minLength: 1 },
    confidence: { type: "number", minimum: 0, maximum: 1 },
  },
  required: ["answer", "confidence"],
  additionalProperties: false,         // 出现未定义属性即记为 Issue
};
await repair(async (_, i) => outputs[i - 1], schema)  // 返回最终状态与修复轨迹
```

## 控制层级对比
type: concepts
from: phases/11-llm-engineering/03-structured-outputs/docs/en.md, phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/docs/en.md, phases/13-tools-and-protocols/04-structured-output/docs/en.md

- **提示词约束**: 提示“请返回合法 JSON”，约 90% 有效，无硬性保证。
- **JSON 模式**: 保证输出为合法 JSON 语法，但不保证符合指定 Schema。
- **Schema 模式**: 输出严格匹配 JSON Schema，各大主流提供方均已原生支持。
- **受限解码**: 直接屏蔽非法词元，从构造上保证 100% 合法。
- **Instructor**: 不干预 logit，通过解析、校验并重试来保证结果。
- **Outlines**: 将 Schema 或正则编译为有限状态机（FSM），递归结构需先展平。
- **XGrammar / llguidance**: 基于上下文无关文法（CFG）的引擎，原生支持递归 Schema。
- **严格模式**: 所有属性均放入 `required`、`additionalProperties: false`，且禁用 `$ref`。

## 默认值与关键数字
type: defaults
from: phases/11-llm-engineering/03-structured-outputs/docs/en.md, phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/docs/en.md, phases/13-tools-and-protocols/04-structured-output/docs/en.md, projects/json-schema-output-guard/solution/main.ts, projects/json-schema-output-guard/solution/cli.ts

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `max_retries` | 3 | `extract_with_retry` 默认重试次数 |
| Instructor 重试次数 | 3 | 校验失败时的重试上限 |
| 重试经验上限 | 3x | 超过 3 次仍失败通常说明 Schema 设计有误 |
| `maxAttempts` | 3 | 预算必须处于 1..10 之间 |
| 嵌套深度上限 | 32 | `checkSchema` 与 `validate` 共用 |
| 输出体积上限 | 100_000 | 字节上限，在 `JSON.parse` 前检查 |
| CLI 退出码 | 2 | 拒绝或预算耗尽时的退出码 |
| 纯提示词 JSON 成功率 | 85 to 95 percent | 前沿模型仅靠提示词的成功率 |

## 故障排查
type: troubleshooting
from: phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/docs/en.md, phases/11-llm-engineering/03-structured-outputs/docs/en.md, phases/13-tools-and-protocols/04-structured-output/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| JSON 合法但答案错误 | `answer` 字段排在 `reasoning` 之前 | 把推理字段放到 Schema 最前面 |
| 模型生造出一个日期 | 语法约束过严无处留空 | 允许 `null` 或约定哨兵值 |
| 万级选项枚举超时 | 枚举词表编译体积过大 | 先检索 Top-k 候选再约束枚举 |
| 树状输出在 Outlines 中失败 | FSM 会把递归结构展平 | 改用 XGrammar 或 llguidance |
| JSON 合法但字段结构不对 | 只开了 JSON 模式却未传 Schema | 始终传入完整的 JSON Schema |
| 接口返回 400 错误 | 违反了严格模式规则 | 补齐 `required`、禁多余键、去 `$ref` |
| 类型正确但数值系编造 | 模型产生数值幻觉 | Schema 无法拦截幻觉，需额外校验数值 |
| 可选字段经常被漏掉 | 该字段未列入 `required` | 放入 `required` 并允许取 `null` |

## 术语缩写
type: glossary
from: phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/docs/en.md, phases/13-tools-and-protocols/04-structured-output/docs/en.md, projects/json-schema-output-guard/solution/main.ts

- **FSM**: 有限状态机（Finite-State Machine），支持 $O(1)$ 查表获取合法下一词元。
- **CFG**: 上下文无关文法（Context-Free Grammar），支持递归嵌套结构。
- **Logit processor**: `(logits, state) -> masked_logits` 掩码处理器。
- **Guided decoding**: 推理服务端内部实现的受限解码机制。
- **Refusal**: 当输入无法满足 Schema 时返回的类型化拒绝结果。
- **Parse error**: 输出无法解析为 JSON；严格模式下理论上不会出现。
- **Schema violation**: 输出可解析为 JSON 但违反 Schema 约束。
- **Issue**: 守卫项目中形如 `{ path: string; message: string }` 的校验问题对象。
