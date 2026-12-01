# 结构化输出与约束解码(Output estruturado e decodificação restrita)

> Para LLM Solicita JSON, a maioria das vezes pode obter JSON. Mas em ambiente de produção, a maioria é um problema.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 17（聊天机器人 Chatbots）、阶段 5 · 19（子词分词 Subword Tokenization）
**Time:** 约 60 分钟

## 问题(O problema)

O modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de

A liberdade de geração não é um acordo, é apenas uma recomendação.

Em 2026 existem três níveis:

1. **提示（Prompting）。**Boa solicitação:  apenas retornar JSON a objetos modelo da frente tem 80% de situação válida, pequeno modelo é menor
2. **原生结构化输出 API（Native Structured Output APIs）。**OpenAI `response_format`、Antropic 工具使用、Gemini JSON 模式──对支持的模式可靠,但绑定供应商──
3. **约束解码（Constrained Decoding）。**Em cada etapa de geração, modificação de logits, fazendo o modelo* incapaz* de sair sem termos de eficiência. O mecanismo em si garante 100% de eficiência, aplicável a qualquer modelo local.

Esta aula estabelece a intuitiva compreensão dos três, e explica como escolher qual.

## 概念(O conceito)

![约束解码在每一步屏蔽无效词元](../assets/constrained-decoding.svg)

**约束解码如何工作。**Cada passo gerado, LLM para todo o vocabulário (cerca de 100k 个词元) produz um logit 向量──*logit 处理器(Logit Processor) * localiza-se entre o modelo e o amostragem, de acordo com a posição atual do vocabulário objetivo, o vocabulário objetivo pode ser JSON Schema、正则表达式或上下文无关文法── ele irá todos os logits de palavras inefficientes 设为负无穷, sobrando logits de softmax 由于只给概率质量分配合法续接──

Realização de 2026:

- **Outlines。**Para cada palavra, um sistema de dados de dados é o sistema de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de$O(1)$◊ Como baseada no FSM, o modelo de regresso precisa ser planejado.
- **XGrammar / llguidance。**上下文无关文法(Context-Free Grammar,CFG) engine, support regresso JSON Schema,解码额外开销接近零──OpenAI em seu 2025 estruturação de saída realização 中致谢了指导──
- **vLLM 引导解码（Guided Decoding）。**通過概要、XGrammar 或 lm-format-enforcer 后端内置 `guided_json`- Não.`guided_regex`- Não.`guided_choice`- Não.`guided_grammar`- Não.
- **Instructor。**Baseado em Pydantic, face a qualquer LLM, o envasamento de experiências de experiência é de forma rápida e rápida, e o desenvolvimento de experiências de experiência de experiência de experiência de experiência em experiência de experiência em experiência de experiência em experiência de experiência em experiência de experiência em experiência de experiência em experiência de experiência em experiência de experiência em experiência de experiência em experiência de experiência em experiência de experiência em experiência de experiência em experiência de experiência em experiência em experiência de experiência em experiência em experiência de experiência em experiência em experiência de experiência em experiência em experiência de experiência em experiência em experiência de experiência em experiência em experiência de experiência em experiência em experiência de experiência em experiência em experiência de experiência em experiência em experiência em experiência de experiência em experiência em experiência em experiência de experiência em experiência em experiência em experiência em experiência de experiência em experiência em experiência em experiência em experiência em experiência de experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência de experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência em experiência

### O resultado é contra-intuitivo.

O código de resolução de restrições geralmente é mais rápido do que o de geração de restrições. Há duas razões. Primeiro, ele reduz o espaço de pesquisa de palavras.`{"name": "`Assim, cada capítulo está definido.

### A armadilha que te custa)

字段顺序 muito importante.`answer`- Não .`reasoning`Antes, o modelo já pensa antes de determinar a resposta.

```json
// BAD
{"answer": "yes", "reasoning": "because ..."}

// GOOD
{"reasoning": "... therefore ...", "answer": "yes"}
```

模式字段顺序 pertence à lógica, e não ao formato.

```figure
constrained-decoder
```

## 动手实现(Construir)

### 步骤 1: de zero implementar a normação gerada (Regex-Constrained Generation)

 independente FSM 实现见 `code/main.py`❖ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                             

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

FSM acompanha-se já satisfeito quais são as partes do linguagem`valid_tokens(state, tokenizer)`計算哪些词表词元可以推进FSM,同时不离开通向接受状态的路径──

### 步骤 2: usar Outlines 约束 JSON Schema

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

### 步骤 3: Use Instructor 实现跨供应商 Pydantic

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

O instrutor não se encontra com logos, mas irá formatizar o modelo para a dica, resolver o resultado, e verificar o fracasso, testar novamente, testar novamente 3 vezes.

### 步骤 4: fornecedores nativos API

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

## - Não.

- **递归模式（Recursive Schemas）。**Os contornos vão retornar ao plano até a profundidade fixa.
- **巨大枚举（Huge Enums）。**包含 10,000 个选项的枚举编译缓慢,甚至超时――改用检索器:先预测前 k 个候选人,再约束为这些候选人──
- **语法过严（Grammar Too Strict）。**强制使用 `date: "YYYY-MM-DD"`Normalmente, dias de ausência também não podem ser exportados.`"unknown"`, o modelo passará por um período de compensação.`null`Ou um sentinela.
- **过早定案（Premature Commitment）。**参见上文的字段顺序陷──始终将推理放在前面──
- **没有模式的供应商 JSON 模式。**純 JSON 模式只保证 JSON 语法有效,不保证*符合您的使用例*──始终提供完整模式──

## 实际应用(Use It)

Tecnologia de 2026:

| 场景 | 选择 |
|-----------|------|
| OpenAI/Anthropic/Google 模型，简单模式 | 供应商原生结构化输出 |
| 任意供应商，Pydantic 工作流，可容忍重试 | Instructor |
| 本地模型，需要 100% 有效性，扁平模式 | Outlines（FSM） |
| 本地模型，递归模式 | XGrammar 或 llguidance |
| 自托管推理服务器 | vLLM 引导解码 |
| 可接受重试的批处理 | Instructor + 最便宜的模型 |

## 交付成果(Enviá-lo)

保存为 `outputs/skill-structured-output-picker.md`- Não .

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

## 练习(Exercícios)

1. **简单。**Não utiliza o código de código aberto, por exemplo, Llama-3.2-3B, gerado `Review(sentiment, confidence, evidence_span)`                                                                                                                                                                                                                                                              
2. **中等。**Em um mesmo linguagem, use Outlines JSON 模式, comparar conformidade rate 延迟和语义准确率──
3. **困难。**Desde zero realizando telefones`\d{3}-\d{3}-\d{4}`O número de saída é de 0 em 1000 amostras.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 约束解码（Constrained Decoding） | 强制有效输出 | 在每步生成时屏蔽无效词元的 logits。 |
| logit 处理器（Logit Processor） | 执行约束的组件 | 函数：`(logits, state) -> masked_logits`。 |
| FSM | 有限状态机（Finite-State Machine） | 编译后的语法表示，合法下一词元查询为 $O(1)$。 |
| CFG | 上下文无关文法（Context-Free Grammar） | 能处理递归的文法，比 FSM 慢，但表达能力更强。 |
| 模式字段顺序（Schema Field Order） | 重要吗？ | 是的，首个字段会先定案；始终将推理放在答案前。 |
| 引导解码（Guided Decoding） | vLLM 的叫法 | 同一概念，集成在推理服务器中。 |
| JSON 模式（JSON Mode） | OpenAI 的早期版本 | 保证 JSON 语法，不保证匹配模式。 |

## 延伸阅读(Ler mais)

- [Willard、Louf（2023）：LLM 的高效引导生成（Efficient Guided Generation for LLMs）](https://arxiv.org/abs/2307.09702)O que é o "conto" do artigo 1.o?
- [XGrammar 论文（2024）](https://arxiv.org/abs/2411.15100)Baseado em CFG:
- [vLLM：结构化输出（Structured Outputs）](https://docs.vllm.ai/en/latest/features/structured_outputs.html)O serviço de informação é um serviço de informação.
- [OpenAI：结构化输出指南](https://platform.openai.com/docs/guides/structured-outputs):API 参考与注意项──
- [Instructor 库](https://python.useinstructor.com/)O processo de produção de produtos de base é de um tipo de processo de produção de produtos de base.
- [JSONSchemaBench（2025）](https://arxiv.org/abs/2501.10868)A avaliação de base é feita em 6 estruturas de resolução de restrições.
