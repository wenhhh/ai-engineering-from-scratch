# 对话状态跟踪 (Restauramento do estado do diálogo)

> 我想要北边一家便宜餐厅......还是改成中等价位......再加上意大利菜──三轮对话,三次状态更新──DST 保持槽位值字典同步,让预订正确执行──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 17（聊天机器人 Chatbots）、阶段 5 · 20（结构化输出 Structured Outputs）
**Time:** 约 75 分钟

## 问题(O problema)

No sistema de diálogo de tipo tarefa, o código de usuário é um conjunto de valores de espaço para:`{cuisine: italian, area: north, price: moderate}` O usuário pode adicionar, alterar ou remover cada rodada de espaço.

Um slot de saída de erro, sistema de arranjo de erro de voo ou de erro de cartão de pagamento.

Mesmo que já tenha LLM, ainda é importante em 2026:

- O Banco, a saúde e o mercado de trabalho, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e saúde, os serviços de saúde e saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, os serviços de saúde e de saúde, e os serviços de saúde, e os serviços de saúde e de saúde, e os serviços de saúde, e os serviços de saúde, e os serviços de saúde e de saúde, e os serviços de saúde, e os serviços de saúde e de saúde, e de saúde, e de saúde e de saúde, e de saúde, e de saúde, são necessários para o mais.
- Utilizando ferramentas, os inteligentes ainda precisam de um API para resolver os seus espaços.
- Muitas rotas de modificação são difíceis de fazer, por exemplo, não são realmente realizadas.

现代流水线: clásico DST 概念 + LLM 抽取器 + 结构化输出防护──

## 概念(O conceito)

![DST：对话历史 → 槽位值状态](../assets/dst.svg)

**任务结构（Task Structure）。**模式 defini厅、酒店、出租车等领域,及菜系、地区、价格、人数等槽位── cada槽位 pode ser utilizado para um valor em conjunto, por exemplo, preço: {barato, moderado, caro}, ou livre textbook value, por exemplo, nome: "The Copper Kettle"──

**两种 DST 问题形式。**

- **分类（Classification）。**Para cada espaço e valor de candidatura, o parâmetro de previsão é ou não, adequado ao espaço de expressão fechada, é o padrão de 2020 anterior.
- **生成（Generation）。**给定对话,以自由文本生成槽位值,适合开放词表槽位,是现代默认方式──

**指标（Metric）。**联合目标准确率(Joint Goal Accuracy,JGA):*所有*槽位均正确的轮次比例,要么全对,要么不得分──2026年 MultiWOZ 2.4 排行榜最高约为83%──

**架构（Architectures）。**

1. **规则方法（Rule-Based，槽位正则 + 关键词）。**狭窄領域の強基線,便于调试──
2. **TripPy / BERT-DST。**BERT 编码配合基于复制的生成,是LLM 之前的标准──
3. **LDST（LLaMA + LoRA）。**Utilizando o campo de aplicação de um programa de ensino superior, o Mestrado em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação de Pós-Graduação em Gestão de Pós-Graduação de Pós-Graduação em Gestão de Pós-Graduação em Gestão de Pós-Graduação de Pós-Graduação de Pós-Graduação em Gestão de Pós-Graduação de Pós-Graduação em Gestão de Pós-Graduação de Pós-Graduação de Pós-Graduação de Pós-Graduação de Pós-Graduação de Média em Gestão de Pós-Graduação de Pós-Graduação de
4. **无本体方法（Ontology-Free，2024–2026）。**跳过模式, directamente gerar espaço e valor,
5. **提示 + 结构化输出（2024–2026）。**LLM  配合Pydantic 模式与约束解码,5 行代码即可用于生产──

### 经典失败模式 (Os modos clássicos de fracasso)

- **跨轮共指。**É a primeira opção que precisamos de resolver.
- **覆盖还是追加。**O usuário diz que é o que é o "caso italiano"?
- **隐式确认（Implicit Confirmations）。**- Está bem, está bem. - Aceitou o pedido?
- **修正（Correction）。**Ainda está em mudança no 7 de noite.
- **指向之前系统话语的共指。**- É isso mesmo. - Qual é?

```figure
n5-slot-tracker
```

## 动手实现(Construir)

### 步骤 1: máquina de extração de slots baseada em regras

参见 `code/main.py`△正则与同义词典能覆盖狭窄领域 70% dos típicos idiomas:

```python
CUISINE_SYNONYMS = {
    "italian": ["italian", "pasta", "pizza", "italy"],
    "chinese": ["chinese", "chow mein", "noodles"],
}


def extract_cuisine(utterance):
    for canonical, synonyms in CUISINE_SYNONYMS.items():
        if any(syn in utterance.lower() for syn in synonyms):
            return canonical
    return None
```

超出规范词表就很脆弱, mas é adequado para a confirmação de uma posição de determinação.

### 步骤 2: estado update loop (loop de atualização do estado)

```python
def update_state(state, utterance):
    new_state = dict(state)
    for slot, extractor in SLOT_EXTRACTORS.items():
        value = extractor(utterance)
        if value is not None:
            new_state[slot] = value
    for slot in NEGATION_CLEARS:
        if is_negated(utterance, slot):
            new_state[slot] = None
    return new_state
```

Três não mudam:

- 绝不重置用户没有触及的槽位──
- 显式否定, por exemplo 菜系无所谓的, deve ser limpo em espaço.
- Usador modifica, por exemplo, 其实......, deve cobrir, em vez de adicionar.

### 步骤 3:带结构化输出 LLM 驱动 DST

```python
from pydantic import BaseModel
from typing import Literal, Optional
import instructor

class RestaurantState(BaseModel):
    cuisine: Optional[Literal["italian", "chinese", "indian", "thai", "any"]] = None
    area: Optional[Literal["north", "south", "east", "west", "center"]] = None
    price: Optional[Literal["cheap", "moderate", "expensive"]] = None
    people: Optional[int] = None
    day: Optional[str] = None


def llm_dst(history, llm):
    prompt = f"""You track the slot values of a restaurant booking across turns.
Dialogue so far:
{render(history)}

Update the state based on the latest user turn. Output only the JSON state."""
    return llm(prompt, response_model=RestaurantState)
```

Instructor + Pydantic 保证有效状态对象──无需正则,没有模式不匹配,也没有幻觉槽位──

### 步骤 4: JGA  avaliação

```python
def joint_goal_accuracy(predicted_states, gold_states):
    correct = sum(1 for p, g in zip(predicted_states, gold_states) if p == g)
    return correct / len(predicted_states)
```

校准: sistema em que proporção de turnos de turnos vai ter todos os lugares de resposta? 2026 ano MultiWOZ 2.4 顶尖系统为8083%──你的领域系统在自己的狭窄词表上应超过这个水平,否则LLM 基线就胜你──

### 步骤 5: tratamento correcção

```python
CORRECTION_CUES = {"actually", "no wait", "on second thought", "change that to"}


def is_correction(utterance):
    return any(cue in utterance.lower() for cue in CORRECTION_CUES)
```

检测到修正时,覆盖最近更新的槽位,而不是追加. 没有LLM辅助时很难做好.

## - Não.

- **完整历史重生成成本。**Cada turno faz o Mestrado em Gestão de Recursos Humanos$O(n^2)$ limitar a duração histórica ou resumo da história
- **模式漂移（Schema Drift）。**O aumento de espaços destruirá os dados do treinamento antigo, deve ser controlado por modo de versão.
- **大小写敏感。**ItalyItalyItalyDifferent,应处处归归一化──
- **隐式继承（Implicit Inheritance）。**Usuário anterior já explicou4 个人,新请求改变时间不应清空的人数──始终传进完整历史──
- **自由文本与封闭集合。**姓名、時間、地址需要自由文本槽位,菜系与地区使用封闭集合──模式中混合两者──

## 实际应用(Use It)

Tecnologia de 2026:

| 场景 | 方法 |
|-----------|----------|
| 狭窄领域（一两个意图） | 规则 + 正则 |
| 广泛领域，有标注数据 | LDST（在 MultiWOZ 风格数据上使用 LLaMA + LoRA） |
| 广泛领域，无标签，需生产可用 | LLM + Instructor + Pydantic 模式 |
| 口语 / 语音 | ASR + 归一化器 + LLM-DST |
| 多领域预订流程 | 模式引导 LLM，各领域使用独立 Pydantic 模型 |
| 合规敏感 | 规则为主，带确认流程的 LLM 回退 |

## 交付成果(Enviá-lo)

保存为 `outputs/skill-dst-designer.md`- Não .

```markdown
---
name: dst-designer
description: 设计对话状态跟踪器，包括模式、抽取器、更新策略和评估。
version: 1.0.0
phase: 5
lesson: 29
tags: [nlp, dialogue, task-oriented]
---

给定用例（领域、语言、词表开放程度、合规需求），输出：

1. 模式（Schema）。领域列表、每个领域的槽位、每个槽位使用开放还是封闭词表。
2. 抽取器（Extractor）。规则、seq2seq 或 LLM 配合 Pydantic，说明理由。
3. 更新策略（Update Policy）。重生成完整状态或增量更新，修正处理、否定处理。
4. 评估（Evaluation）。留出对话集上的联合目标准确率、槽位级精确率与召回率，以及最难槽位的混淆情况。
5. 确认流程（Confirmation Flow）。何时明确要求用户确认，例如破坏性操作、低置信度抽取。

对于合规敏感槽位，没有规则二次检查就拒绝仅用 LLM 的 DST。拒绝任何无法在用户修正时回退槽位的 DST。对没有版本标签的模式提出警示。
```

## 练习(Exercícios)

1. **简单。**Para a cozinha, a área, o preço, três lojas de construção.`code/main.py`Média de regras estado de seguimento, em 10 段人工构建对话上测试,测量 JGA──
2. **中等。**Em um mesmo conjunto de dados, o Instructor + Pydantic + 小型 LLM, comparar JGA,并检查最难的轮次──
3. **困难。** Realizar as duas coisas e executar os seguintes rotos: regras prioritárias, quando as regras não conseguem ter certeza de que a saída de pelo menos 2 slots é possível, voltar para o LLM.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| DST | 对话状态跟踪（Dialogue State Tracking） | 跨对话轮次维护槽位值字典。 |
| 槽位（Slot） | 用户意图单位 | 后端所需的具名参数，例如菜系、日期。 |
| 领域（Domain） | 任务范围 | 餐厅、酒店、出租车等槽位集合。 |
| JGA | 联合目标准确率（Joint Goal Accuracy） | 每个槽位都正确的轮次比例，全对才计分。 |
| MultiWOZ | 那个基准 | 多领域 WOZ 数据集，标准 DST 评估。 |
| 无本体 DST（Ontology-Free DST） | 没有模式 | 直接生成槽位名和值，不使用固定列表。 |
| 修正（Correction） | “其实……” | 覆盖之前已填槽位的轮次。 |

## 延伸阅读(Ler mais)

- [Budzianowski 等（2018）：MultiWOZ：大规模多领域 Wizard-of-Oz（A Large-Scale Multi-Domain Wizard-of-Oz）](https://arxiv.org/abs/1810.00278)O que é isso?
- [Feng 等（2023）：迈向 LLM 驱动的对话状态跟踪（Towards LLM-driven Dialogue State Tracking，LDST）](https://arxiv.org/abs/2310.14970): Fação DST's LLaMA + LoRA
- [Heck 等（2020）：TripPy：用于值无关神经对话状态跟踪的三重复制策略（A Triple Copy Strategy for Value Independent Neural Dialog State Tracking）](https://arxiv.org/abs/2005.02877)A base de duplicação de DST
- [King、Flanigan（2024）：使用 LLM 的无监督端到端任务型对话（Unsupervised End-to-End Task-Oriented Dialogue with LLMs）](https://arxiv.org/abs/2404.10753)O programa de trabalho é baseado em um programa de trabalho de trabalho.
- [MultiWOZ 排行榜](https://github.com/budzianowski/multiwoz)O resultado é:
