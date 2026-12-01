# Pour le suivi de l'état du dialogue

> 我想要北边一家便宜餐厅......还是改成中等价位......再加上意大利菜──三轮对话,三次状态更新──DST 保持槽位值字典同步,让预订正确执行──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 17（聊天机器人 Chatbots）、阶段 5 · 20（结构化输出 Structured Outputs）
**Time:** 约 75 分钟

## 问题(Le problème)

Dans le système de dialogue de type tâche, l'objectif utilisateur est de coder un ensemble de valeurs de place pour:`{cuisine: italian, area: north, price: moderate}` L'utilisateur peut ajouter, modifier ou supprimer chaque rangement.

Un slot de sortie d'erreur, système de commande d'erreur de restaurant, d'arrangement d'erreur de vol ou de retrait de carte d'erreur.

Même si nous avons déjà un LLM, il est toujours important en 2026:

- Les banques, les soins de santé et les réservations de billets dans les domaines sensibles à la réglementation, nécessitent une valeur de dépôt définie, et non une libre production.
- Les utilisateurs doivent encore utiliser l'API.
- Il est difficile de modifier le tour par exemple, en revanche, il est difficile de modifier le tour par exemple.

现代流水线: Classique concept de DST + LLM 抽取器 + 结构化输出防护。

## 概念(Le concept)

![DST：对话历史 → 槽位值状态](../assets/dst.svg)

**任务结构（Task Structure）。**模式 defini厅、酒店、出租车等领域,及菜系、地区、价格、人数等槽位── chaque槽位 peut être rempli en valeur dans le groupe, par exemple le prix: {chef, modéré, coûteux}, ou libéré文本值, par exemple le nom: "The Copper Kettle"──

**两种 DST 问题形式。**

- **分类（Classification）。**Pour chaque emplacement et valeur de candidature, la prédiction est ou non adaptée à la liste des emplacements, est la norme de l'année 2020.
- **生成（Generation）。**给定对话,以自由文本生成槽位值,适合开放词表槽位,是现代默认方式──

**指标（Metric）。**联合目标准确率(Joint Goal Accuracy,JGA):*所有*槽位均正确的轮次比例,要么全对,要么不得分──2026年 MultiWOZ 2.4 排行榜最高约为83%──

**架构（Architectures）。**

1. **规则方法（Rule-Based，槽位正则 + 关键词）。**La ligne de base de la zone étroite est facile à modifier.
2. **TripPy / BERT-DST。**La coopération de code BERT est basée sur la production de copie, est le standard précédent de la LLM.
3. **LDST（LLaMA + LoRA）。**Utilisation dans le domaine de l'enseignement supérieur, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, et en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, et en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, en ligne, et en ligne, en ligne, en ligne
4. **无本体方法（Ontology-Free，2024–2026）。**跳过模式, directement générer des positions et des valeurs,
5. **提示 + 结构化输出（2024–2026）。**LLM 配合Pydantic 模式与约束解码,5 行代码即可用于生产──

### 经典失败模式 (Les modes classiques de défaillance)

- **跨轮共指。**C'est la première option.
- **覆盖还是追加。**Les utilisateurs disent que c'est un plat italien ou un plat supplémentaire ?
- **隐式确认（Implicit Confirmations）。**Vous avez accepté la demande ?
- **修正（Correction）。**Il faut mettre à jour le temps, tout en restant à l'écart.
- **指向之前系统话语的共指。**C'est quoi, cette ?

```figure
n5-slot-tracker
```

## 动手实现(Cachez-le)

### 步骤 1: machine à extraire des cranes basée sur des règles

参见 `code/main.py`◊正则与同义词典能覆盖狭窄领域 70% des types de langages:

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

超出规范词表就很脆弱, mais est adapté à la confirmation des positions de détermination.

### 步骤 2: cycle de mise à jour de l'état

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

Il y a trois changements:

- 绝不重置用户没有触及的槽位──
- 显式否定, par exemple 菜系无所谓的, doit être propre à la place de la salle de bain.
- Les modifications utilisateur, par exemple, doivent être couvertes, et non ajoutées.

### Étape 3: Avec des résultats structurés LLM  DST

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

Instructeur + Pydantic 保证有效状态对象──无需正则,没有模式不匹配,也没有幻觉槽位──

### 步骤 4: JGA  évaluer

```python
def joint_goal_accuracy(predicted_states, gold_states):
    correct = sum(1 for p, g in zip(predicted_states, gold_states) if p == g)
    return correct / len(predicted_states)
```

校准: système dans quelle proportion de cycles de cycle sera-t-il disponible pour tous les différents cycles ? 2026 MultiWOZ 2.4 顶尖系统为8083%──

### 步骤 5: traitement correction

```python
CORRECTION_CUES = {"actually", "no wait", "on second thought", "change that to"}


def is_correction(utterance):
    return any(cue in utterance.lower() for cue in CORRECTION_CUES)
```

检测到修正时,覆盖最近更新的槽位,而不是追加. 没有LLM辅助时很难做好.

## Les pièges

- **完整历史重生成成本。**Chaque tour de faire de l'LLM un état de reconduction,$O(n^2)$ limitation de la longueur ou du résumé de l'histoire
- **模式漂移（Schema Drift）。**Les choses augmentent les espaces qui détruisent les données de l'ancienne formation, il faut faire le contrôle de la version.
- **大小写敏感。**Italien Italien Italien 不同,应处处归归一化──
- **隐式继承（Implicit Inheritance）。**Utilisateur a déjà expliqué 4 个人,新请求改变时间不应清空的人数──始终传进完整历史──
- **自由文本与封闭集合。**姓名、时间、地址需要自由文本槽位,菜系与地区使用封闭集合──模式中混合两者──

## 实际应用(Utilisez-le)

2026:

| 场景 | 方法 |
|-----------|----------|
| 狭窄领域（一两个意图） | 规则 + 正则 |
| 广泛领域，有标注数据 | LDST（在 MultiWOZ 风格数据上使用 LLaMA + LoRA） |
| 广泛领域，无标签，需生产可用 | LLM + Instructor + Pydantic 模式 |
| 口语 / 语音 | ASR + 归一化器 + LLM-DST |
| 多领域预订流程 | 模式引导 LLM，各领域使用独立 Pydantic 模型 |
| 合规敏感 | 规则为主，带确认流程的 LLM 回退 |

## 交付成果(Envoyez-le)

保存为 `outputs/skill-dst-designer.md`- Le numéro de la liste:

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

## 练习(Les exercices)

1. **简单。**Pour la cuisine, la zone, le prix, trois troncs de construction.`code/main.py`Le système de suivi de l'état des règles est utilisé pour tester et mesurer le JGA.
2. **中等。**Dans le même ensemble de données, on peut comparer le plus difficile des séries.
3. **困难。** réaliser les deux processus: les règles sont prioritaires, les règles ne peuvent pas être prises en compte pour produire au moins 2 positions, retourner à la LLM.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| DST | 对话状态跟踪（Dialogue State Tracking） | 跨对话轮次维护槽位值字典。 |
| 槽位（Slot） | 用户意图单位 | 后端所需的具名参数，例如菜系、日期。 |
| 领域（Domain） | 任务范围 | 餐厅、酒店、出租车等槽位集合。 |
| JGA | 联合目标准确率（Joint Goal Accuracy） | 每个槽位都正确的轮次比例，全对才计分。 |
| MultiWOZ | 那个基准 | 多领域 WOZ 数据集，标准 DST 评估。 |
| 无本体 DST（Ontology-Free DST） | 没有模式 | 直接生成槽位名和值，不使用固定列表。 |
| 修正（Correction） | “其实……” | 覆盖之前已填槽位的轮次。 |

## 延伸阅读(Profondir la lecture)

- [Budzianowski 等（2018）：MultiWOZ：大规模多领域 Wizard-of-Oz（A Large-Scale Multi-Domain Wizard-of-Oz）](https://arxiv.org/abs/1810.00278)Il est le plus grand.
- [Feng 等（2023）：迈向 LLM 驱动的对话状态跟踪（Towards LLM-driven Dialogue State Tracking，LDST）](https://arxiv.org/abs/2310.14970): face à DST de LLaMA + LoRA
- [Heck 等（2020）：TripPy：用于值无关神经对话状态跟踪的三重复制策略（A Triple Copy Strategy for Value Independent Neural Dialog State Tracking）](https://arxiv.org/abs/2005.02877): basé sur la réplique de la DST
- [King、Flanigan（2024）：使用 LLM 的无监督端到端任务型对话（Unsupervised End-to-End Task-Oriented Dialogue with LLMs）](https://arxiv.org/abs/2404.10753): basé sur EM de sans surveillance de tâche type dialogue.
- [MultiWOZ 排行榜](https://github.com/budzianowski/multiwoz): Classique DST 结果──
