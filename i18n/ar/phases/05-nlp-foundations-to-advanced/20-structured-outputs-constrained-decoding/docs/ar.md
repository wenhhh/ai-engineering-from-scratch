# 结构化输出与约束解码(المخرجات المهيكلة والتشفير المقيود)

> إلى LLM طلب JSON، معظم الوقت يمكن الحصول على JSON. ولكن في بيئة الإنتاج، البالغالبية هي المشكلة.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 17（聊天机器人 Chatbots）、阶段 5 · 19（子词分词 Subword Tokenization）
**Time:** 约 60 分钟

## مشكلة (المشكلة)

                                                                                                                                                                                                                                                              

الحرية في التوليد ليست اتفاقية، مجرد اقتراح.

في عام 2026، هناك ثلاثة مستويات:

1. **提示（Prompting）。**الطلب جيد:  فقط العودة إلى JSON على العناصر‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬
2. **原生结构化输出 API（Native Structured Output APIs）。**افتتاح`response_format`、Anthropic 工具使用、Gemini JSON 模式──对支持的模式可靠,但绑定供应商──
3. **约束解码（Constrained Decoding）。**في كل خطوة من التوليد تعديل اللوجات، مما يجعل النموذج* لا يمكن* أن تنتج غير فعال الكلمات.

هذا الدروس يبن على فهم مباشر للثلاثة ، ويشرح كيفية اختيار أي نوع.

## مفهوم (المفهوم)

![约束解码在每一步屏蔽无效词元](../assets/constrained-decoding.svg)

**约束解码如何工作。**في كل خطوة من المكونات، يتم إنشاء اللغز للفصائل الكلية (تقريبًا 100 ألف كلمة) لإنتاج منطقة إلى الكمية. *المعامل اللغز. *المعامل اللغز. *المنشط اللغز) * يقع بين النموذج والمعدل.

إنجاز عام 2026:

- **Outlines。**将 JSON Schema 或正则表达式编译为有限状态机(Finite-State Machine,FSM) ⋅ كل كلمة元的合法下一词元查询为$O(1)$◊ بسبب القيادة على أساس FSM، يجب أن يكون نمط التسليم مُستقر.
- **XGrammar / llguidance。**上下文无关文法(Context-Free Grammar,CFG) محرك, دعم تقديم JSON Schema,解码额外开销接近零──OpenAI في عام 2025 لها
- **vLLM 引导解码（Guided Decoding）。**通過 الخطوط المخططات XGrammar أو lm-format-enforcer 后端内置 `guided_json`.`guided_regex`.`guided_choice`.`guided_grammar`.
- **Instructor。**基于Pydantic、面向任意 LLM的包装器──验证失败时重试,支持跨供应商,但不修改逻辑,而是依赖重试与适应结构化输出提示词──

### 反直觉的结果(النتيجة المعاكسة للدراسه)

عادة ما يكون التفريغ أسرع من التفريغ بشكل غير محدود، وذلك لسببين. أولاً، فإنه يقلل من الفضاء البحثي.`{"name": "`هذا الإطار، كل خطة محددة

### الفخ الذي يكلفك)

字段顺序 جداً`answer` وضعه `reasoning`قبل ذلك، النموذج سوف يبحث قبل تحديد الإجابة.

```json
// BAD
{"answer": "yes", "reasoning": "because ..."}

// GOOD
{"reasoning": "... therefore ...", "answer": "yes"}
```

模式字段顺序 ينتمي إلى المنطق ، وليس إلى النموذج.

```figure
constrained-decoder
```

## 动手实现(بنيها)

### الخطوة 1: من صفر تحقيق النظام القانوني

 مستقلة من منظمة التعاون الدولية 实现见 `code/main.py`❖ الأساسية فكرة مع 30 行代码表示:

```python
def mask_logits(logits, valid_token_ids):
    mask = [float("-inf")] * len(logits)
    for tid in valid_token_ids:
        mask[tid] = logits[tid]
    return mask


def generate_constrained(model, tokenizer, prompt, fsm):
    ids = tokenizer.encode(prompt)
    state = fsm.initial_state
    while not fsm.is_accept(state):
        logits = model.next_token_logits(ids)
        valid = fsm.valid_tokens(state, tokenizer)
        logits = mask_logits(logits, valid)
        tok = sample(logits)
        ids.append(tok)
        state = fsm.transition(state, tok)
    return tokenizer.decode(ids)
```

FSM 跟踪 当前已满足哪些语法部分──`valid_tokens(state, tokenizer)`计算哪些词表词元可以推进FSM,同时不离开通向接受状态的路径──

### 步骤 2: استخدام الخطوط المخططة 约束 JSON Schema

```python
from pydantic import BaseModel
from typing import Literal
import outlines


class Review(BaseModel):
    sentiment: Literal["positive", "negative", "neutral"]
    confidence: float
    evidence_span: str


model = outlines.models.transformers("meta-llama/Llama-3.2-3B-Instruct")
generator = outlines.generate.json(model, Review)

result = generator("Classify: 'The wait staff was attentive and the food arrived hot.'")
print(result)
# Review(sentiment='positive', confidence=0.93, evidence_span='attentive ... hot')
```

验证错误始终为零──FSM 让无效输出不可达──

### الخطوة الثالثة: استخدام المدرب لتحقيق عبر الموردين Pydantic

```python
import instructor
from anthropic import Anthropic
from pydantic import BaseModel, Field


class Invoice(BaseModel):
    vendor: str
    total_usd: float = Field(ge=0)
    line_items: list[str]


client = instructor.from_anthropic(Anthropic())
invoice = client.messages.create(
    model="claude-opus-4-7",
    max_tokens=1024,
    response_model=Invoice,
    messages=[{"role": "user", "content": "Extract from: 'Acme Corp $420. Widget, Gizmo.'"}],
)
```

الجهاز مختلف. المعلم لا يواجه الموافقات، بل سوف يقوم بتشكيل النموذج إلى النصوص.

### 步骤 4: APIs المورد الأصلي

```python
from openai import OpenAI

client = OpenAI()
response = client.responses.create(
    model="gpt-5",
    input=[{"role": "user", "content": "Classify: 'The food was cold.'"}],
    text={"format": {"type": "json_schema", "name": "sentiment",
          "schema": {"type": "object", "required": ["sentiment"],
                     "properties": {"sentiment": {"type": "string",
                                                  "enum": ["positive", "negative", "neutral"]}}}}},
)
print(response.output_parsed)
```

服务端约束解码──对支持的模式,可靠性与概要 相当──不必管理本地模型,但会绑定供应商──

## (مخدع)

- **递归模式（Recursive Schemas）。**ستعود الخطوط المخططية إلى عرض平 إلى عمق ثابت.
- **巨大枚举（Huge Enums）。**包含 10,000 个选项的枚举编译缓慢,甚至超时――改用检索器:先预测前 k 个选项,再约束为这些候选项――
- **语法过严（Grammar Too Strict）。**强制使用 `date: "YYYY-MM-DD"`في الواقع، لا يمكن أن يتم إصدار`"unknown"`، نموذج سيتم من خلال إعداد أيام المكافأة.`null`أو بمثابة القائمة
- **过早定案（Premature Commitment）。**参见上文的字段序列陷──始终将推理放在前面──
- **没有模式的供应商 JSON 模式。**純 JSON 模式只保证 JSON 语法有效,不保证* مطابقة باستخدامك*──始终提供完整模式──

## 实际应用(استعمل ذلك)

2026 سنة التقنية:

| 场景 | 选择 |
|-----------|------|
| OpenAI/Anthropic/Google 模型，简单模式 | 供应商原生结构化输出 |
| 任意供应商，Pydantic 工作流，可容忍重试 | Instructor |
| 本地模型，需要 100% 有效性，扁平模式 | Outlines（FSM） |
| 本地模型，递归模式 | XGrammar 或 llguidance |
| 自托管推理服务器 | vLLM 引导解码 |
| 可接受重试的批处理 | Instructor + 最便宜的模型 |

## 交付成果(شحن ذلك)

保存为 `outputs/skill-structured-output-picker.md`:

```markdown
---
name: structured-output-picker
description: 选择结构化输出方案、模式设计与验证计划。
version: 1.0.0
phase: 5
lesson: 20
tags: [nlp, llm, structured-output]
---

给定用例（供应商、延迟预算、模式复杂度、失败容忍度），输出：

1. 机制（Mechanism）。供应商原生结构化输出、Instructor 重试、Outlines FSM 或 XGrammar CFG。用一句话说明理由。
2. 模式设计（Schema Design）。字段顺序（推理在前、答案在后）、表示“未知”的可空字段、枚举与正则的选择、必填字段。
3. 失败策略（Failure Strategy）。最大重试次数、回退模型、妥善处理 `null`、对分布外输入拒答。
4. 验证计划（Validation Plan）。模式符合率（目标 100%）、语义有效性（LLM 裁判）、字段覆盖率、延迟 p50/p99。

拒绝将 `answer` 或 `decision` 放在推理字段之前的任何设计。拒绝使用没有模式的裸 JSON 模式。对使用仅支持 FSM 的库处理递归模式的方案提出警示。
```

## 练习(تمارين)

1. **简单。**غير استخدام الحزمة، تلقّي نموذجات صغيرة مفتوحة، مثل Llama-3.2-3B،`Review(sentiment, confidence, evidence_span)` في 100 条评论 على القياس يمكن تحديده لتناسب JSON الفعال.
2. **中等。**في نفس اللغة استخدام الخطوط الجارية JSON 模式, مقارنة معدل التوافق 延迟和语义准确率
3. **困难。**من صفر لتحقيق الهاتف رقم صحيح `\d{3}-\d{3}-\d{4}`في 1000 عينة على الاختبار عدد الخروج غير فعال هو 0

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 约束解码（Constrained Decoding） | 强制有效输出 | 在每步生成时屏蔽无效词元的 logits。 |
| logit 处理器（Logit Processor） | 执行约束的组件 | 函数：`(logits, state) -> masked_logits`。 |
| FSM | 有限状态机（Finite-State Machine） | 编译后的语法表示，合法下一词元查询为 $O(1)$。 |
| CFG | 上下文无关文法（Context-Free Grammar） | 能处理递归的文法，比 FSM 慢，但表达能力更强。 |
| 模式字段顺序（Schema Field Order） | 重要吗？ | 是的，首个字段会先定案；始终将推理放在答案前。 |
| 引导解码（Guided Decoding） | vLLM 的叫法 | 同一概念，集成在推理服务器中。 |
| JSON 模式（JSON Mode） | OpenAI 的早期版本 | 保证 JSON 语法，不保证匹配模式。 |

## 延伸阅读(تعالي القراءة)

- [Willard、Louf（2023）：LLM 的高效引导生成（Efficient Guided Generation for LLMs）](https://arxiv.org/abs/2307.09702): المخططات 论文。
- [XGrammar 论文（2024）](https://arxiv.org/abs/2411.15100)على أساس CFG:
- [vLLM：结构化输出（Structured Outputs）](https://docs.vllm.ai/en/latest/features/structured_outputs.html): ت推理服务器集成。
- [OpenAI：结构化输出指南](https://platform.openai.com/docs/guides/structured-outputs):API 参考与注意项──
- [Instructor 库](https://python.useinstructor.com/): عبر الموردين
- [JSONSchemaBench（2025）](https://arxiv.org/abs/2501.10868): إجراء تقييم أساسي لـ 6 إطار تحرير القواعد
