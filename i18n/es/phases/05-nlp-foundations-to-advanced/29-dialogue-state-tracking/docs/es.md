# 对话状态跟踪 (Rastreamiento del estado del diálogo)

> 我想要北边一家便宜餐厅......还是改成中等价位......再加上意大利菜──三轮对话,三次状态更新──DST 保持槽位值字典同步,让预订正确执行──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 17（聊天机器人 Chatbots）、阶段 5 · 20（结构化输出 Structured Outputs）
**Time:** 约 75 分钟

## 问题(El problema)

En el sistema de conversación de tipo tarea, el usuario tiene un objetivo de codificación de un conjunto de valores de espacio para:`{cuisine: italian, area: north, price: moderate}` Cada turno del usuario puede añadir, modificar o eliminar el espacio de diálogo.

Una ranura de salida de error, sistema de ordenar errores de comida, organizar errores de vuelo o de pago de tarjetas de error.

Incluso si ya hay LLM, sigue siendo importante en 2026:

- En el ámbito de la banca, la salud y la reserva de billetes, etc., los requisitos de la normativa son sensibles, y no de libre generación.
- El uso de herramientas de inteligencia todavía necesita en el uso de API
- Muchas veces las modificaciones son difíciles de hacer, por ejemplo,

现代流水线: clásico concepto de DST + LLM 抽取器 + 结构化输出防护──

## 概念(El concepto)

![DST：对话历史 → 槽位值状态](../assets/dst.svg)

**任务结构（Task Structure）。**模式 defini厅、酒店、出租车等领域,及菜系、地区、价格、人数等槽位── cada槽位 puede ser utilizado para llenar el valor de la colección, por ejemplo, precio: {barato, moderado, caro}, o libertad文本值, por ejemplo, nombre: "The Copper Kettle"──

**两种 DST 问题形式。**

- **分类（Classification）。**Para cada puesto y el valor de la candidatura, la predicción de pareja es o no, adecuada a los puestos de trabajo, es el estándar de 2020 previo.
- **生成（Generation）。**给定对话,以自由文本生成槽位值,适合开放词表槽位,是现代默认方式──

**指标（Metric）。**联合目标准确率(Joint Goal Accuracy, JGA):*所有*槽位均正确的轮次比例,要么全对,要么不得分──2026年 MultiWOZ 2.4 排行榜最高约为83%──

**架构（Architectures）。**

1. **规则方法（Rule-Based，槽位正则 + 关键词）。**狭窄領域强基线,便于调试──
2. **TripPy / BERT-DST。**BERT 编码配合基于复制的生成, es el estándar anterior del LLM 
3. **LDST（LLaMA + LoRA）。**En el ámbito de la aplicación de la aplicación de la ley de la aplicación de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley, en el uso de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley, en el derecho de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de
4. **无本体方法（Ontology-Free，2024–2026）。**跳过模式, directamente generar en el espacio y valor, puede ser procesado en el campo abierto.
5. **提示 + 结构化输出（2024–2026）。**LLM  配合Pydantic 模式与约束解码,5 行代码即可用于生产──

### 经典失败模式 (Los modos clásicos de fracaso)

- **跨轮共指。**¿Es el primer tema que se necesita resolver?
- **覆盖还是追加。**¿El usuario dice que se añade a la comida italiana, se sustituye o se añade?
- **隐式确认（Implicit Confirmations）。**¿Acceptaste el pedido propuesto?
- **修正（Correction）。** todavía se ha cambiado a las 7 horas de la noche.                                                                                                                                                                                                                                                        
- **指向之前系统话语的共指。**¿Qué es ese?

```figure
n5-slot-tracker
```

## 动手实现(Construirlo)

### Paso 1: máquina de extraer los lugares basados en reglas

参见 `code/main.py`△正则与同义词典能覆盖狭窄领域 70% de los idiomas típicos:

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

超出规范词表就很脆弱, pero es adecuado para la confirmación de la posición de determinación.

### 步骤 2: estado actualización ciclo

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

Tres cambios:

- 绝不重置用户没有触及的槽位──
- 显式否定, por ejemplo 菜系无所谓的, tiene que limpiar los huecos.
- Usador modifica, por ejemplo, 其实......, debe cubrir, en lugar de añadir

### Paso 3: con una salida estructurada de LLM  DST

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

### 步骤 4: JGA  evaluación

```python
def joint_goal_accuracy(predicted_states, gold_states):
    correct = sum(1 for p, g in zip(predicted_states, gold_states) if p == g)
    return correct / len(predicted_states)
```

校准: sistema en cuál proporción de turnos de tiempo se va a tener todos los puestos de trabajo en el mundo? 2026 años MultiWOZ 2.4 顶尖系统为8083%──tu sistema de campo en su propio cuadro de palabras estrecho debe superar este nivel, de lo contrario LLM 基线就胜你──

### 步骤 5: procesamiento corrección

```python
CORRECTION_CUES = {"actually", "no wait", "on second thought", "change that to"}


def is_correction(utterance):
    return any(cue in utterance.lower() for cue in CORRECTION_CUES)
```

检测到修正时,覆盖最近更新的槽位,而不是追加. 没有LLM 辅助时很难做好.

## 陷(Trampas)

- **完整历史重生成成本。**Cada turno de LLM se vuelve a generar, el coste de$O(n^2)$ limitar la longitud histórica o resumen de la vieja ronda
- **模式漂移（Schema Drift）。**El aumento de los espacios destruirá los datos de la formación anterior, debe ser controlado por el modo de hacer la versión.
- **大小写敏感。**ItalianItalianItilianDifferent,应处处归归一化──
- **隐式继承（Implicit Inheritance）。**Usuario ya ha explicado 4 个人, nueva solicitud de cambio de tiempo no debería tener un número de personas en el espacio libre.
- **自由文本与封闭集合。**姓名、时间、地址需要自由文本槽位,菜系与地区使用封闭集合──模式中混合两者──

## 实际应用(Use It)

Tecnología de 2026:

| 场景 | 方法 |
|-----------|----------|
| 狭窄领域（一两个意图） | 规则 + 正则 |
| 广泛领域，有标注数据 | LDST（在 MultiWOZ 风格数据上使用 LLaMA + LoRA） |
| 广泛领域，无标签，需生产可用 | LLM + Instructor + Pydantic 模式 |
| 口语 / 语音 | ASR + 归一化器 + LLM-DST |
| 多领域预订流程 | 模式引导 LLM，各领域使用独立 Pydantic 模型 |
| 合规敏感 | 规则为主，带确认流程的 LLM 回退 |

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-dst-designer.md`¿Qué es esto ?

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

## 练习(Ejercicios)

1. **简单。**Para la cocina, el área, el precio, tres buques de construcción.`code/main.py`En el medio de las reglas estado de seguimiento, en 10 段人工构建对话上测试,测量 JGA──
2. **中等。**En el mismo conjunto de datos utiliza Instructor + Pydantic + 小型 LLM, comparar JGA,并检查最难的轮次──
3. **困难。** Realizar las dos cosas y realizar el camino: reglas prioritarias, cuando las reglas no pueden tener una salida de al menos 2 puestos de trabajo, regresar a LLM.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| DST | 对话状态跟踪（Dialogue State Tracking） | 跨对话轮次维护槽位值字典。 |
| 槽位（Slot） | 用户意图单位 | 后端所需的具名参数，例如菜系、日期。 |
| 领域（Domain） | 任务范围 | 餐厅、酒店、出租车等槽位集合。 |
| JGA | 联合目标准确率（Joint Goal Accuracy） | 每个槽位都正确的轮次比例，全对才计分。 |
| MultiWOZ | 那个基准 | 多领域 WOZ 数据集，标准 DST 评估。 |
| 无本体 DST（Ontology-Free DST） | 没有模式 | 直接生成槽位名和值，不使用固定列表。 |
| 修正（Correction） | “其实……” | 覆盖之前已填槽位的轮次。 |

## 延伸阅读(Lea más)

- [Budzianowski 等（2018）：MultiWOZ：大规模多领域 Wizard-of-Oz（A Large-Scale Multi-Domain Wizard-of-Oz）](https://arxiv.org/abs/1810.00278)El libro de la historia de la historia.
- [Feng 等（2023）：迈向 LLM 驱动的对话状态跟踪（Towards LLM-driven Dialogue State Tracking，LDST）](https://arxiv.org/abs/2310.14970)El programa de trabajo de la DST es el siguiente:
- [Heck 等（2020）：TripPy：用于值无关神经对话状态跟踪的三重复制策略（A Triple Copy Strategy for Value Independent Neural Dialog State Tracking）](https://arxiv.org/abs/2005.02877): basado en la replicación de DST 主力──
- [King、Flanigan（2024）：使用 LLM 的无监督端到端任务型对话（Unsupervised End-to-End Task-Oriented Dialogue with LLMs）](https://arxiv.org/abs/2404.10753)El programa de trabajo de la empresa de investigación de la industria de la información (EM) se basa en el programa de trabajo de la empresa de investigación de la información de la empresa de investigación de la información de la empresa de investigación de la información de la empresa.
- [MultiWOZ 排行榜](https://github.com/budzianowski/multiwoz): clásico DST 结果──
