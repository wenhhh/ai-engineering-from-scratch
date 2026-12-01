# वार्ता स्थिति अनुगमन (Dialogue State Tracking)

> 我想要北边一家便宜餐厅......还是改成中等价位......再加上意大利菜──三轮对话,三次状态更新──DST 保持槽位值字典同步,让预订正确执行──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 17（聊天机器人 Chatbots）、阶段 5 · 20（结构化输出 Structured Outputs）
**Time:** 约 75 分钟

## 问题(प्रश्न)

In task type dialog system, user लक्ष्य कोड एक समूह स्थान मूल्य के लिए हैः`{cuisine: italian, area: north, price: moderate}`◊ उपयोगकर्ता प्रत्येक दौर में जोड़ सकता है ◊ परिवर्तन या स्थान निकालना ◊ सिस्टम को पूर्ण वार्तालाप पढ़ना चाहिए और सही रूप से वर्तमान स्थिति का आउटपुट करना चाहिए ◊

एक स्लॉट आउट गल्ती, सिस्टम पर एक गलत उड़ान का आदेश देना, या गलत कार्ड से भुगतान करना।

यहां तक कि एलएलएम भी, यह 2026 में महत्वपूर्ण है:

- 银行、医疗和机票预订等规范敏感领域, आवश्यक रूप से निर्धारित स्थान मूल्य, न कि स्वतंत्र उत्पादन
- उपयोग उपकरण के स्मार्ट शरीर अभी भी एपीआई को अनुकूलित करना होगा
- कई बार सुधार करना मुश्किल लगता है, उदाहरण के लिए, 其实不,改成周四──

现代流水线: क्लासिक डीएसटी 概念 + एलएलएम 抽取器 + 结构化输出防护──

## 概念(कन्सेप्ट)

![DST：对话历史 → 槽位值状态](../assets/dst.svg)

**任务结构（Task Structure）。**模式定义餐厅、酒店、出租车等领域,及菜系、地区、价格、人数等槽位── प्रत्येक槽位 में मूल्य के लिए रिक्त 、 भरा जा सकता है, जैसे कि मूल्यः {सस्ते, मध्यम, महंगे}, या自由文本值, जैसे नामः "द कॉपर केतल"──

**两种 DST 问题形式。**

- **分类（Classification）。**प्रत्येक स्थान के लिए उम्मीदवार मूल्य के साथ जोड़े का पूर्वानुमान है या नहीं, उपयुक्त है, समापन शब्द सूची स्थान, 2020 से पहले के मानकों में से एक है।
- **生成（Generation）。**给定对话,以自由文本生成槽位值,适合开放词表槽位,是现代默认方式──

**指标（Metric）。**联合目标准确率(Joint Goal Accuracy,JGA):*所有*槽位均正确的轮次比例,要么全对,要么不得分──2026年 MultiWOZ 2.4 排行榜最高约为83%──

**架构（Architectures）。**

1. **规则方法（Rule-Based，槽位正则 + 关键词）。**狭窄 क्षेत्र के 强基线,便于调试──
2. **TripPy / BERT-DST。**BERT 编码配合基于复制的生成,是LLM 之前的标准──
3. **LDST（LLaMA + LoRA）。**प्रयोग क्षेत्र槽位提示の指示微调 LLM, में MultiWOZ 2.4 ऊपर ChatGPT 水平──
4. **无本体方法（Ontology-Free，2024–2026）。**跳过模式, सीधे उत्पन्न槽位名和值,可处理开放领域──
5. **提示 + 结构化输出（2024–2026）。**LLM  संयोजन Pydantic 模式与约束解码,5 行代码即可用于生产──

### 经典失败模式(शास्त्रीय विफलता मोड)

- **跨轮共指。**还是第一选项吧.需要解析指的是哪项.
- **覆盖还是追加。**उपयोगकर्ता कहते हैं 加上意大利菜, क्या यह व्यंजनों या अतिरिक्त के लिए है?
- **隐式确认（Implicit Confirmations）。** ठीक है,  ठीक है.  क्या आपने प्रस्तावित बुकिंग को स्वीकार कर लिया है?
- **修正（Correction）。** अभी भी बदल गए हैं रात 7 बजे                                                                                                                                                                                                                                                          
- **指向之前系统话语的共指。**对,就那个. 那个? कौन है?

```figure
n5-slot-tracker
```

## 动手实现(यह निर्माण)

### 步骤 1: नियम आधारित स्लॉटबिट ड्रॉइज़र

参见 `code/main.py`正则与同义词典能覆盖狭窄领域 70% के विशिष्ट话语:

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

超出规范词表就很脆弱, लेकिन निश्चितता के लिए उपयुक्त है

### 步骤 2: स्टेट अपडेट लूप)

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

तीन                                                                                                                                                                                                                                                               

- 绝不重置用户没有触及的槽位──
- 显然否定, उदा菜系无所谓的,必须清空槽位──
- उपयोगकर्ता संशोधन, उदाहरण के लिए, 其实......, को कवर करना चाहिए, न कि जोड़ देना चाहिए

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

प्रशिक्षक + पिडैंटिक 保证有效状态对象──无需正则,没有模式不匹配,也没有幻觉槽位──

### 步骤 4:JGA 评估

```python
def joint_goal_accuracy(predicted_states, gold_states):
    correct = sum(1 for p, g in zip(predicted_states, gold_states) if p == g)
    return correct / len(predicted_states)
```

校准: प्रणाली में कितने प्रतिशत दौरों में सभी槽位都答对?2026 साल MultiWOZ 2.4 顶尖系统为8083%──आपके क्षेत्र प्रणाली अपने संकीर्ण शब्दावली पर इस स्तर से अधिक होनी चाहिए, अन्यथा LLM 基线就胜你──

### 步骤 5:处理修正(सटीक)

```python
CORRECTION_CUES = {"actually", "no wait", "on second thought", "change that to"}


def is_correction(utterance):
    return any(cue in utterance.lower() for cue in CORRECTION_CUES)
```

检测到修正时,覆盖最近更新的槽位,而不是追加──没有LLM辅助时很难做好──现代模式是始终让LLM从历史中重新产生完整状态,而不是增量更新,这样自然处理修正──

## 陷(फंदा)

- **完整历史重生成成本。**प्रत्येक दौर LLM को पुनः उत्पन्न करने की स्थिति, कुल शब्द व लागत के लिए$O(n^2)$ इतिहास की लम्बाई या सारांश को सीमित करना
- **模式漂移（Schema Drift）。**घटनाओं के बाद बढ़ते स्थानों को पुराने प्रशिक्षण डेटा को नष्ट कर देगा, संस्करण नियंत्रण के लिए मोड करना होगा।
- **大小写敏感。** इतालवी  इतालवी  इतालवी  अलग, 应处处归归一化──
- **隐式继承（Implicit Inheritance）。**उपयोगकर्ता पहले ही बता चुका है 4 个人,新请求改变时间不应清空的人数──始终传进完整历史──
- **自由文本与封闭集合。**姓名、时间、地址需要自由文本槽位,菜系与地区使用封闭集合──模式中混合两者──

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

| 场景 | 方法 |
|-----------|----------|
| 狭窄领域（一两个意图） | 规则 + 正则 |
| 广泛领域，有标注数据 | LDST（在 MultiWOZ 风格数据上使用 LLaMA + LoRA） |
| 广泛领域，无标签，需生产可用 | LLM + Instructor + Pydantic 模式 |
| 口语 / 语音 | ASR + 归一化器 + LLM-DST |
| 多领域预订流程 | 模式引导 LLM，各领域使用独立 Pydantic 模型 |
| 合规敏感 | 规则为主，带确认流程的 LLM 回退 |

## 交付成果(जहाज यह)

保存为 `outputs/skill-dst-designer.md`:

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

## 练习(अनुশীলन)

1. **简单。**रसोई, क्षेत्र, मूल्य के लिए तीन ट्रंक निर्माण`code/main.py`मध्य नियम राज्य ट्रैकर, 10 段人工构建对话上测试, माप JGA──
2. **中等。**In the same data collection use इंस्ट्रक्टर + पायदान्टिक + छोटा प्रकार LLM, तुलना करें JGA,并检查最难的轮次──
3. **困难。**                                                                                                                                                                                                                                                              

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| DST | 对话状态跟踪（Dialogue State Tracking） | 跨对话轮次维护槽位值字典。 |
| 槽位（Slot） | 用户意图单位 | 后端所需的具名参数，例如菜系、日期。 |
| 领域（Domain） | 任务范围 | 餐厅、酒店、出租车等槽位集合。 |
| JGA | 联合目标准确率（Joint Goal Accuracy） | 每个槽位都正确的轮次比例，全对才计分。 |
| MultiWOZ | 那个基准 | 多领域 WOZ 数据集，标准 DST 评估。 |
| 无本体 DST（Ontology-Free DST） | 没有模式 | 直接生成槽位名和值，不使用固定列表。 |
| 修正（Correction） | “其实……” | 覆盖之前已填槽位的轮次。 |

## 延伸阅读( आगे पढ़ना)

- [Budzianowski 等（2018）：MultiWOZ：大规模多领域 Wizard-of-Oz（A Large-Scale Multi-Domain Wizard-of-Oz）](https://arxiv.org/abs/1810.00278): क्लासिक基准──
- [Feng 等（2023）：迈向 LLM 驱动的对话状态跟踪（Towards LLM-driven Dialogue State Tracking，LDST）](https://arxiv.org/abs/2310.14970):面向 DST 的 LLaMA + LoRA 指令调优──
- [Heck 等（2020）：TripPy：用于值无关神经对话状态跟踪的三重复制策略（A Triple Copy Strategy for Value Independent Neural Dialog State Tracking）](https://arxiv.org/abs/2005.02877): दोहराव पर आधारित डीएसटी 主力──
- [King、Flanigan（2024）：使用 LLM 的无监督端到端任务型对话（Unsupervised End-to-End Task-Oriented Dialogue with LLMs）](https://arxiv.org/abs/2404.10753): EM पर आधारित है
- [MultiWOZ 排行榜](https://github.com/budzianowski/multiwoz): क्लासिक डीएसटी 结果──
