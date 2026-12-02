# 结构化输出与约束解码(Structured Outputs & Constrained Decoding)

> Đối với LLM Ứng dụng JSON, hầu hết thời gian có thể nhận được JSON. Nhưng trong môi trường sản xuất,  Hầu hết  là vấn đề.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 17（聊天机器人 Chatbots）、阶段 5 · 19（子词分词 Subword Tokenization）
**Time:** 约 60 分钟

## 问题(Vấn đề)

                                                                                                                                                                                                                                                              

Tự do tạo ra không phải là một hiệp ước, chỉ là một ý kiến.

Năm 2026 có ba cấp:

1. **提示（Prompting）。**                                                                                                                                                                                                                                                              
2. **原生结构化输出 API（Native Structured Output APIs）。**OpenAI `response_format`、Anthropic 工具使用、Gemini JSON 模式──对支持的模式可靠,但绑定供应商──
3. **约束解码（Constrained Decoding）。**Trong mỗi bước tạo, sửa đổi logits, làm cho mô hình không thể * xuất không hiệu quả từ. Cơ chế tự đảm bảo 100% hiệu quả, phù hợp với bất kỳ mô hình địa phương nào.

Bài học này xây dựng sự hiểu biết trực tiếp về người thứ ba, và giải thích khi nào chọn một người nào.

## 概念(The Concept)

![约束解码在每一步屏蔽无效词元](../assets/constrained-decoding.svg)

**约束解码如何工作。**Mỗi bước tạo, LLM cho toàn bộ biểu ngữ (~100k 个词元) tạo ra một logic 向量──*logit 处理器(Logit Processor) * nằm giữa mô hình và mẫu thiết bị, dựa trên vị trí hiện tại của ngôn ngữ mục tiêu tính toán từ hiệu quả, ngôn ngữ mục tiêu có thể là JSON Schema、正则表达式或上下文无关文法── nó sẽ đặt tất cả các logic không hiệu quả thành负无穷, phần mềm của các logit còn lại vì vậy chỉ phân phối chất lượng xác suất cho tiếp nối hợp pháp lý.

Thành tựu năm 2026:

- **Outlines。**将 JSON Schema 或正则表达式编译为有限状态机(Finite-State Machine,FSM) ⋅ mỗi từ元的合法下一词元查询为$O(1)$❖ Vì dựa trên FSM, mô hình chuyển tiếp cần phải được triển khai.
- **XGrammar / llguidance。**上下文无关文法(Context-Free Grammar,CFG) Engine, hỗ trợ chuyển tiếp JSON Schema,解码额外开销接近零──OpenAI trong năm 2025 cấu trúc xuất hiện thực hiện中致谢了指导──
- **vLLM 引导解码（Guided Decoding）。**通过概要、XGrammar hoặc lm-format-enforcer 后端内置 `guided_json``guided_regex``guided_choice``guided_grammar`
- **Instructor。**基于Pydantic、面向任意 LLM的包装器──验证失败时重试,支持跨供应商,但不修改逻辑,而是依赖重试与适应结构化输出提示词──

### 反直觉的结果(The Counterintuitive Result)

束解码 thường tạo ra nhanh hơn 束解码, có lý do hai. Thứ nhất, nó làm giảm không gian tìm kiếm của các từ. Thứ hai, việc thực hiện thông minh sẽ được thực hiện trực tiếp với các từ bắt buộc.`{"name": "`Như vậy, mỗi phần đều được xác định.

### 代价高昂的陷(The Pitfall That Costs You)

字段顺序 rất quan trọng.`answer` đặt `reasoning`Trước đây, mô hình sẽ nghĩ trước xác định câu trả lời. JSON có hiệu quả, nhưng câu trả lời sai, bất kỳ xác minh nào đều không được nắm bắt.

```json
// BAD
{"answer": "yes", "reasoning": "because ..."}

// GOOD
{"reasoning": "... therefore ...", "answer": "yes"}
```

模式字段顺序 thuộc về logic, chứ không phải hình thức.

```figure
constrained-decoder
```

## 动手实现(Construit It)

### 步骤 1: Từ zero实现正则约束生成(Regex-Constrained Generation)

独立 FSM 实现见 `code/main.py`❖ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △    △ △ △ △ △    △         △ △                  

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

### 步骤 2: sử dụng Kế hoạch JSON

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

### 步骤 3: dùng hướng dẫn viên 实现跨供应商 Pydantic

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

机械不同──Instructor không gặp logits, mà sẽ định dạng hóa thành lời khuyên trong 解析输出, và xác nhận thất bại khi thử lại,默认重试 3 lần──It is applicable to any supplier──重试增加延迟和成本,跨供应商可移植性是其卖点──

### 步骤 4:供应商原生 API (Native Vendor API)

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

## 陷(Thân thủng)

- **递归模式（Recursive Schemas）。**Các đường viền sẽ chuyển thể từ mức độ sâu đến độ sâu cố định.
- **巨大枚举（Huge Enums）。**包含 10,000 个选项的枚举编译缓慢,甚至超时――改用检索器:先预测前 k个选项,再约束为这些候选人――
- **语法过严（Grammar Too Strict）。**强制使用 `date: "YYYY-MM-DD"`正则时,日期缺失也无法输出`"unknown"`, mô hình sẽ thông qua việc tạo ngày hạn bù đắp.`null`Hoặc là một chiến binh.
- **过早定案（Premature Commitment）。**参见上文的字段顺序陷──始终将推理放在前面──
- **没有模式的供应商 JSON 模式。**纯 JSON 模式只保证 JSON 语法有效,不保证* phù hợp với trường hợp sử dụng của bạn*──始终提供完整模式──

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

| 场景 | 选择 |
|-----------|------|
| OpenAI/Anthropic/Google 模型，简单模式 | 供应商原生结构化输出 |
| 任意供应商，Pydantic 工作流，可容忍重试 | Instructor |
| 本地模型，需要 100% 有效性，扁平模式 | Outlines（FSM） |
| 本地模型，递归模式 | XGrammar 或 llguidance |
| 自托管推理服务器 | vLLM 引导解码 |
| 可接受重试的批处理 | Instructor + 最便宜的模型 |

## 交付成果(Ship It)

保存为 `outputs/skill-structured-output-picker.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**Không sử dụng mã hóa, gợi ý mô hình quyền mở nhỏ, ví dụ Llama-3.2-3B, tạo `Review(sentiment, confidence, evidence_span)`                                                                                                                                                                                                                                                              
2. **中等。**Trong cùng một ngữ cảnh sử dụng Outlines JSON 模式, so sánh tỷ lệ phù hợp, chậm và tỷ lệ chính xác ngữ nghĩa.
3. **困难。**Từ零实现电话号码正则 `\d{3}-\d{3}-\d{4}`Trong 1000 mẫu, số lượng sản xuất không hiệu quả được xác minh là 0

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 约束解码（Constrained Decoding） | 强制有效输出 | 在每步生成时屏蔽无效词元的 logits。 |
| logit 处理器（Logit Processor） | 执行约束的组件 | 函数：`(logits, state) -> masked_logits`。 |
| FSM | 有限状态机（Finite-State Machine） | 编译后的语法表示，合法下一词元查询为 $O(1)$。 |
| CFG | 上下文无关文法（Context-Free Grammar） | 能处理递归的文法，比 FSM 慢，但表达能力更强。 |
| 模式字段顺序（Schema Field Order） | 重要吗？ | 是的，首个字段会先定案；始终将推理放在答案前。 |
| 引导解码（Guided Decoding） | vLLM 的叫法 | 同一概念，集成在推理服务器中。 |
| JSON 模式（JSON Mode） | OpenAI 的早期版本 | 保证 JSON 语法，不保证匹配模式。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Willard、Louf（2023）：LLM 的高效引导生成（Efficient Guided Generation for LLMs）](https://arxiv.org/abs/2307.09702):Dịch bản 论文。
- [XGrammar 论文（2024）](https://arxiv.org/abs/2411.15100): dựa trên CFG của nhanh chóng kết nối giải mã
- [vLLM：结构化输出（Structured Outputs）](https://docs.vllm.ai/en/latest/features/structured_outputs.html): 推理服务器集成──
- [OpenAI：结构化输出指南](https://platform.openai.com/docs/guides/structured-outputs):API 参考与注意项──
- [Instructor 库](https://python.useinstructor.com/):跨供应商的Pydantic 与重试──
- [JSONSchemaBench（2025）](https://arxiv.org/abs/2501.10868): Đánh giá cơ bản cho 6 khung giải mã
