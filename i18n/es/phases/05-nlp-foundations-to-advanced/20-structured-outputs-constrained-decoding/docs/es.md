# 结构化输出与约束解码(Fuentes estructuradas y decodificación restringida)

> En el caso de los sistemas de producción, la mayoría de los sistemas de producción pueden obtener JSON.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 17（聊天机器人 Chatbots）、阶段 5 · 19（子词分词 Subword Tokenization）
**Time:** 约 60 分钟

## 问题(El problema)

Una de las opciones de la serie fue: "La emoción es positiva, este comentario es muy positivo, porque el cliente claramente dijo que ellos......

La libertad de producción no es un acuerdo, sólo una recomendación.

En 2026 existen tres niveles:

1. **提示（Prompting）。**Buena buena solicitud:  sólo devuelve JSON a los objetos  modelo de primera línea aproximadamente 80% de la situación válida, pequeño modelo más bajo
2. **原生结构化输出 API（Native Structured Output APIs）。**OpenAI `response_format`、Antropic 工具使用、Gemini JSON 模式──对支持的模式可靠,但绑定供应商──
3. **约束解码（Constrained Decoding）。**En cada paso de generación, modifique los logitos, haciendo que el modelo* no pueda* salir de un inefficiente. El mecanismo en sí mismo garantiza un 100% efectivo, aplicable a cualquier modelo local.

Este curso se basa en la comprensión directa de los tres, y explica cómo elegir cual.

## 概念(El concepto)

![约束解码在每一步屏蔽无效词元](../assets/constrained-decoding.svg)

**约束解码如何工作。**Cada paso de generación, LLM para toda la palabra de la forma en que se genera una lógica a la medida de la cantidad. El procesador de lógica se encuentra entre el modelo y el procesador de lógica. De acuerdo con la posición actual de la lógica de cálculo de palabras válidas, la lógica de la meta puede ser JSON Schema, o la expresión normal o la siguiente.

Realización del año 2026:

- **Outlines。**Para cada palabra, el texto se utiliza para la información de la máquina de estado finito.$O(1)$◊ Debido a la base de la FSM, el modelo de regreso necesita ser equilibrado.
- **XGrammar / llguidance。**上下文无关文法(Contexto-Free Grammar,CFG) motor, apoyo a la entrega JSON Schema,解码额外开销接近零──OpenAI en su 2025 estructurada producción de ejecutar en el medio致谢了指导──
- **vLLM 引导解码（Guided Decoding）。**通过概要、XGrammar o lm-format-enforcer 后端内置 `guided_json`¿Qué es esto?`guided_regex`¿Qué es esto?`guided_choice`¿Qué es esto?`guided_grammar`¿Qué es eso?
- **Instructor。**基于Pydantic、面向任意LLM的包装器──验证失败时重试,支持跨供应商,但不修改逻辑,而是依赖重试与适应结构化输出提示词──

### El resultado contrario a la intuición)

束解码通常比无束生成*更快*,有原因二──首先,它缩小了下一词元搜索空间──第二,巧妙的实现会直接跳过生成对强制词元,例如:`{"name": "`Así que cada capítulo está definido.

### La trampa que te cuesta)

字段顺序 es muy importante.`answer` en su lugar `reasoning`Antes, el modelo se encuentra en la reflexión para determinar la respuesta. JSON tiene efectos, pero la respuesta es errónea, cualquier prueba no se capta.

```json
// BAD
{"answer": "yes", "reasoning": "because ..."}

// GOOD
{"reasoning": "... therefore ...", "answer": "yes"}
```

模式字段顺序 pertenece a la lógica, no al formato.

```figure
constrained-decoder
```

## 动手实现(Construirlo)

### Paso 1: desde el zero realizar el sistema de generación

 independent FSM 实现见 `code/main.py`❖ la idea central con 30 行代码表示:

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

FSM Seguimiento en el momento ha satisfecho qué parte de la lengua en el momento.`valid_tokens(state, tokenizer)`计算哪些词表词元可以推进FSM,同时不离开通向接受状态的路径──

### 步骤 2: usar Esbozos 约束 JSON esquema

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

### Paso 3: con Instructor 实现跨供应商 Pydantic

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

机械不同──Instructor no se encuentra con logits, sino que se formaliza el modelo en palabras de sugerencia 解析输出, y se verifica el fracaso en el proceso de prueba, en el proceso de prueba de prueba de prueba de prueba de prueba 3 veces──Es aplicable a cualquier proveedor──重试增加延迟和成本,跨供应商可移植性是其卖点──

### 步骤 4: API de proveedores nativos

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

## 陷(Trampas)

- **递归模式（Recursive Schemas）。**Los esquemas se volverán a presentar a la profundidad fija.
- **巨大枚举（Huge Enums）。**包含 10,000 个选项的枚举编译缓慢,甚至超时――改用检索器:先预测前 k 个候选人,再约束为这些候选人――
- **语法过严（Grammar Too Strict）。**强制使用 `date: "YYYY-MM-DD"`Normalmente, el día de ausencia también no puede ser exportado.`"unknown"`, el modelo pasará por la elaboración de días de compensación.`null`O el servicio militar.
- **过早定案（Premature Commitment）。**参见上文的字段序列陷──始终将推理放在前面──
- **没有模式的供应商 JSON 模式。**纯 JSON 模式只保证 JSON 语法有效,不保证* se ajusta a su uso*──始终提供完整模式──

## 实际应用(Use It)

Tecnología de 2026:

| 场景 | 选择 |
|-----------|------|
| OpenAI/Anthropic/Google 模型，简单模式 | 供应商原生结构化输出 |
| 任意供应商，Pydantic 工作流，可容忍重试 | Instructor |
| 本地模型，需要 100% 有效性，扁平模式 | Outlines（FSM） |
| 本地模型，递归模式 | XGrammar 或 llguidance |
| 自托管推理服务器 | vLLM 引导解码 |
| 可接受重试的批处理 | Instructor + 最便宜的模型 |

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-structured-output-picker.md`¿Qué es esto ?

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

## 练习(Ejercicios)

1. **简单。**No utiliza el código de código, por ejemplo, modelo de peso libre pequeño, por ejemplo, Llama-3.2-3B, generar `Review(sentiment, confidence, evidence_span)`◊ en 100 comentarios, la medida puede ser resuelta como la proporción de JSON válida.
2. **中等。**En el mismo lenguaje, utiliza esquemas de JSON 模式, comparar la conformidad 、延迟和语义准确率──
3. **困难。**Desde el 0 realizando el número de teléfono`\d{3}-\d{3}-\d{4}`En 1000 muestras, el número de pruebas de inefficiencia de salida es de 0

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 约束解码（Constrained Decoding） | 强制有效输出 | 在每步生成时屏蔽无效词元的 logits。 |
| logit 处理器（Logit Processor） | 执行约束的组件 | 函数：`(logits, state) -> masked_logits`。 |
| FSM | 有限状态机（Finite-State Machine） | 编译后的语法表示，合法下一词元查询为 $O(1)$。 |
| CFG | 上下文无关文法（Context-Free Grammar） | 能处理递归的文法，比 FSM 慢，但表达能力更强。 |
| 模式字段顺序（Schema Field Order） | 重要吗？ | 是的，首个字段会先定案；始终将推理放在答案前。 |
| 引导解码（Guided Decoding） | vLLM 的叫法 | 同一概念，集成在推理服务器中。 |
| JSON 模式（JSON Mode） | OpenAI 的早期版本 | 保证 JSON 语法，不保证匹配模式。 |

## 延伸阅读(Lea más)

- [Willard、Louf（2023）：LLM 的高效引导生成（Efficient Guided Generation for LLMs）](https://arxiv.org/abs/2307.09702): Descripciones 论文。
- [XGrammar 论文（2024）](https://arxiv.org/abs/2411.15100)Se basa en la información de la CFG.
- [vLLM：结构化输出（Structured Outputs）](https://docs.vllm.ai/en/latest/features/structured_outputs.html): Recomendaciones de servicios
- [OpenAI：结构化输出指南](https://platform.openai.com/docs/guides/structured-outputs):API 参考与注意项──
- [Instructor 库](https://python.useinstructor.com/)El proyecto de investigación de la Comisión sobre la seguridad de los trabajadores
- [JSONSchemaBench（2025）](https://arxiv.org/abs/2501.10868)• evaluar las bases de los 6 marcos de restricción de código.
