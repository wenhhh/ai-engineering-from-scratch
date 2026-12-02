# 结构化输出与约束解码(Strukturlandırılmış çıkışlar & kısıtlı çözme)

> LLM'ye JSON'u istemek için çoğu zaman JSON elde edilebilir.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 17（聊天机器人 Chatbots）、阶段 5 · 19（子词分词 Subword Tokenization）
**Time:** 约 60 分钟

## 问题(Problem)

                                                                                                                                                                                                                                                              

Özgürlük bir anlaşma değil, sadece bir önerim.

2026 yılında üç aşama vardır:

1. **提示（Prompting）。**İyi iyi istek: JSON'u sadece nesneye geri göndermek. Ön modellerin %80'i geçerlidir.
2. **原生结构化输出 API（Native Structured Output APIs）。**Açıklama`response_format`、Anthropic 工具使用、Gemini JSON 模式──对支持的模式可靠,但绑定供应商──
3. **约束解码（Constrained Decoding）。**Her aşamada oluşturulan logitleri değiştirirken, model* mümkün* çıkartılmaması efektisiz sözcükler oluşturur.

Bu ders, üç kişinin içten anlayışını oluşturur ve hangi seçimi seçtiğini açıklar.

## 概念(Konsep)

![约束解码在每一步屏蔽无效词元](../assets/constrained-decoding.svg)

**约束解码如何工作。**Her aşamada, LLM tüm kelime biçimi için (~100.000 个词元) bir logit yönlendirerek üretilir. Logi işlemci) * Logit işlemci) * model ve örnekleme cihazı arasında yer alır.

2026 yılındaki gerçekleşme:

- **Outlines。**JSON Şema veya 正则表达式编译为有限状态机(Finite-State Machine,FSM) ⋅ her kelimenin yasal下一词元查询为$O(1)$❖ FSM'ye dayanan olarak, dönüşüm modeli de düzenlenmelidir.
- **XGrammar / llguidance。**上下文无关文法(Context-Free Grammar,CFG) motor, destek dönüşüm JSON Schema,解码额外开销接近零──OpenAI 2025 yılında yapısal olarak çıkış gerçekleştirmek için yönlendirmeye teşekkür etti──
- **vLLM 引导解码（Guided Decoding）。**経由概要、XGrammar veya lm biçim uygulayıcı 后端内置 `guided_json`- Evet.`guided_regex`- Evet.`guided_choice`- Evet.`guided_grammar`- Evet.
- **Instructor。**Pydantic 面向任意 LLM 包装器──验证失败时重试,支持跨供应商,但不修改logits,而依赖重试与适应结构化输出提示词──

### 反直觉的结果(Antikütüel Sonuç)

束解码 genellikle 束解码 束解码 束解码通常生成*更快*, 原因有二──首先, 缩小了下一词元搜索空间──第二,巧妙的实现会对强制词元直接跳过生成,例如 `{"name": "`Bu çerçeve, her bölüm belirlenmiştir.

### Bu seni çok para veren bir tuzak.

字段顺序 çok önemli.`answer`- Evet .`reasoning`之前, model önce düşünerek cevap belirleyecektir. JSON etkili, ama cevap yanlış, herhangi bir testin yakalayamadığı için.

```json
// BAD
{"answer": "yes", "reasoning": "because ..."}

// GOOD
{"reasoning": "... therefore ...", "answer": "yes"}
```

模式字段顺序, biçim değil, mantık içindir.

```figure
constrained-decoder
```

## 动手实现(Build It)

### 步骤 1: 零实现正则约束生成(Regex-Constrained Generation)

 bağımsız BMK 实现见 `code/main.py`❖ Kök düşünce:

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

FSM Following Current satisfied with which language law section:`valid_tokens(state, tokenizer)`計算哪些词表词元可以推进FSM,同时不离开通向接受状态的路径──

### 步骤 2: Use Outlines 约束 JSON Schema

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

### 步骤 3: Kullanıcı 实现跨供应商 Pydantic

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

機不同──Instructor 不碰 logits,而将模式格式化到提示词中、解析输出,并验证失败时重试,默认重试 3次──

### 步骤 4:供应商原生 API(Native Vendor API)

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

## Tuzaklar

- **递归模式（Recursive Schemas）。**Özetler, sabit derinliğe kadar geri dönüşü gösterecektir.
- **巨大枚举（Huge Enums）。**包含 10,000 个选项的枚举编译缓慢,甚至超时――改用检索器:先预测前 k 个候选人,再约束为这些候选人──
- **语法过严（Grammar Too Strict）。**强制使用 `date: "YYYY-MM-DD"`Normalde, güncelleme de çıkışsız.`"unknown"`, model geçecek                                                                                                                                                                                                                                                             `null`Ya da Sentinel.
- **过早定案（Premature Commitment）。**参见上文的字段顺序陷──始终将推理放在前面──
- **没有模式的供应商 JSON 模式。**純 JSON 模式只保证 JSON 语法有效,不保证*符合您的使用例*──始终提供完整模式──

## 实际应用(Use It)

2026 yılının teknolojisi:

| 场景 | 选择 |
|-----------|------|
| OpenAI/Anthropic/Google 模型，简单模式 | 供应商原生结构化输出 |
| 任意供应商，Pydantic 工作流，可容忍重试 | Instructor |
| 本地模型，需要 100% 有效性，扁平模式 | Outlines（FSM） |
| 本地模型，递归模式 | XGrammar 或 llguidance |
| 自托管推理服务器 | vLLM 引导解码 |
| 可接受重试的批处理 | Instructor + 最便宜的模型 |

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-structured-output-picker.md`- ...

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

## 练习(Eğitimler)

1. **简单。**提示小型开放权重模型, örneğin Llama-3.2-3B,生成 `Review(sentiment, confidence, evidence_span)`❖ 100 条评论上测量可解析为有效 JSON 的比例──
2. **中等。**Aynı dilde kullanılarak Özetler JSON  modeli, karşılaştırma uyum oranı、 gecikme ve dil doğruluğu oranı―
3. **困难。**Zorunlu telefon numarasını gerçekleştirmek`\d{3}-\d{3}-\d{4}`Bu, bir bin numune üzerinde test edilen değersiz çıkış sayısının 0 olduğunu gösterir.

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

## 延伸阅读(Daha Fazla Okumak)

- [Willard、Louf（2023）：LLM 的高效引导生成（Efficient Guided Generation for LLMs）](https://arxiv.org/abs/2307.09702):Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:Dünya:D
- [XGrammar 论文（2024）](https://arxiv.org/abs/2411.15100)CFG'ye dayalı:
- [vLLM：结构化输出（Structured Outputs）](https://docs.vllm.ai/en/latest/features/structured_outputs.html):推理服务器集成──
- [OpenAI：结构化输出指南](https://platform.openai.com/docs/guides/structured-outputs):API 参考与注意项──
- [Instructor 库](https://python.useinstructor.com/):跨供应商的Pydantic 与重试──
- [JSONSchemaBench（2025）](https://arxiv.org/abs/2501.10868)Bu nedenle, bu konuda bir temel değerlendirme yapılması gerekir.
