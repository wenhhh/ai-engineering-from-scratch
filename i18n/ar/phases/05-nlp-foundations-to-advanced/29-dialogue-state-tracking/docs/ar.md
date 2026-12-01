# على 话状态跟踪 (تتتبع الحالة الحوارية)

> 我想要北边一家便宜餐厅......还是改成中等价位......再加上意大利菜──三轮对话,三次状态更新──DST 保持槽位值字典同步,让预订正确执行──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 17（聊天机器人 Chatbots）、阶段 5 · 20（结构化输出 Structured Outputs）
**Time:** 约 75 分钟

## مشكلة (المشكلة)

في نظام المحادثة الممثل للمهمة، يتم ترميز الهدف المستخدم لـ مجموعة من قيم المواقع على:`{cuisine: italian, area: north, price: moderate}` يمكن للمستخدم في كل جولة إضافة أو تعديل أو إزالة محلولها.

واحد من المواقع الخاطئة، النظام على ترتيب الخطأ طيران أو ترتيب الخطأ بطاقة الخصم.

حتى لو كان هناك ماجستير في العلوم، فإنه لا يزال مهمًا في عام 2026:

- المجال الحساس للقانون، تحتاج إلى تحديد قيمة المجال، وليس تحرير الإنتاج.
- استخدام الأدوات الذكية لا تزال بحاجة إلى تعديل API
- العديد من التغييرات تبدو صعبة، على سبيل المثال 其实不,改成周四──

现代流水线:经典 DST 概念 + LLM 抽取器 + 结构化输出防护。

## مفهوم (المفهوم)

![DST：对话历史 → 槽位值状态](../assets/dst.svg)

**任务结构（Task Structure）。**模式定义餐厅、酒店、出租车等领域,及菜系、地区、价格、人数等槽位── كل槽位 يمكن أن تكون فارغة、 تملأ في قيمة المجموعة المغلقة، على سبيل المثال السعر: {رخيص، متوسط، مكلف}، أو自由文本值، على سبيل المثال اسم: "The Copper Kettle"──

**两种 DST 问题形式。**

- **分类（Classification）。**للتوقعات المقابلة لكل مكان مع قيمة المرشحين هو أو لا، مناسبة لغاية الموقف، هي المعايير السابقة لعام 2020.
- **生成（Generation）。**给定对话,以自由文本生成槽位值,适合开放词表槽位,是现代默认方式──

**指标（Metric）。**联合目标准确率(Joint Goal Accuracy,JGA):*所有*槽位均正确轮次比例,要么全对,要么不得分──2026年 MultiWOZ 2.4 排行榜最高约为 83%──

**架构（Architectures）。**

1. **规则方法（Rule-Based，槽位正则 + 关键词）。**狭窄领域强基线,便于调试──
2. **TripPy / BERT-DST。**برت 编码配合基于复制的生成,是LLM 之前的标准──
3. **LDST（LLaMA + LoRA）。**استخدام مجال槽位提示的指令微调 LLM,在MultiWOZ 2.4 上达到ChatGPT 水平──
4. **无本体方法（Ontology-Free，2024–2026）。**跳过模式,直接生成槽位名和值,可处理开放领域──
5. **提示 + 结构化输出（2024–2026）。**الـ LLM 配合 Pydantic 模式与约束解码,5 行代码即可用于生产──

### 经典失败模式 (طرق الفشل الكلاسيكية)

- **跨轮共指。**还是第一选项吧.需要解析指的是哪项.
- **覆盖还是追加。**المستخدم يقول 加上意大利菜، هل استبدال الطعام أو إضافة؟
- **隐式确认（Implicit Confirmations）。**حسناً، هل قبلت الطلب المقدم؟
- **修正（Correction）。**还是改成晚上 7点──必须更新时间,同时不清空其他槽位──
- **指向之前系统话语的共指。**-أجل، هذا هو؟

```figure
n5-slot-tracker
```

## 动手实现(بنيها)

### الخطوة 1: محركات التقاط المواقع القائمة على القواعد

参见 `code/main.py`△正则与同义词典能覆盖狭窄领域 70% 典型话语:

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

超出规范词表就很脆弱, ولكن ينطبق على تحديد الموقع

### 步骤 2: الحالة更新循环(حالة تحديث حلقة)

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

ثلاثة غير متغيرات:

- لا يُرجع المستخدم لم يُلمس محلّة المُساحة.
- 显式否定,例如菜系无所谓的,必须清空槽位──
- المستخدم تصحيح، على سبيل المثال 其实......، يجب تغطية، وليس إضافة.

### الخطوة الثالثة: مع الناتج المهيكلي LLM  محرك DST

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

المعلم + Pydantic 保证有效状态对象──无需正则,没有模式不匹配,也没有幻觉槽位──

### 步骤 4: JGA  تقييم

```python
def joint_goal_accuracy(predicted_states, gold_states):
    correct = sum(1 for p, g in zip(predicted_states, gold_states) if p == g)
    return correct / len(predicted_states)
```

校准: النظام في أي نسبة من المرات التي سوف تكون فيها جميع المراكز في جميع أنحاء العالم؟ 2026 ع MultiWOZ 2.4 顶尖系统为8083%──你的领域系统在自己的狭窄词表上应超过这个水平,否则LLM 基线就胜过你──

### 步骤 5:处理修正(تصحيح)

```python
CORRECTION_CUES = {"actually", "no wait", "on second thought", "change that to"}


def is_correction(utterance):
    return any(cue in utterance.lower() for cue in CORRECTION_CUES)
```

检测到修改时,覆盖最近更新的槽位,而不是追加. 没有LLM 辅助时很难做好.

## (مخدع)

- **完整历史重生成成本。**كل دورة لجعلها في حالة توليد،$O(n^2)$حد طول التاريخ أو اقتباس الجولة القديمة
- **模式漂移（Schema Drift）。**بعد زيادة الحفرة ستفسد البيانات القديمة، يجب أن تكون في وضعية التحكم في النسخة.
- **大小写敏感。**إيطالية إيطالية 不同,应处处归归一化──
- **隐式继承（Implicit Inheritance）。**المستخدم قد أوضح قبل 4 个人,新请求改变时间不应清空的人数──始终传进完整历史──
- **自由文本与封闭集合。**姓名、时间、地址需要自由文本槽位,菜系与地区使用封闭集合──模式中混合两者──

## 实际应用(استعمل ذلك)

2026 سنة التقنية:

| 场景 | 方法 |
|-----------|----------|
| 狭窄领域（一两个意图） | 规则 + 正则 |
| 广泛领域，有标注数据 | LDST（在 MultiWOZ 风格数据上使用 LLaMA + LoRA） |
| 广泛领域，无标签，需生产可用 | LLM + Instructor + Pydantic 模式 |
| 口语 / 语音 | ASR + 归一化器 + LLM-DST |
| 多领域预订流程 | 模式引导 LLM，各领域使用独立 Pydantic 模型 |
| 合规敏感 | 规则为主，带确认流程的 LLM 回退 |

## 交付成果(شحن ذلك)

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

## 练习(تمارين)

1. **简单。**للمطبخ، المنطقة، السعر`code/main.py`وسط قواعد حالة متابعة، في 10 段人工构建对话 على اختبار، قياس JGA。
2. **中等。**في نفس المجموعة البيانية استخدام مدرب + Pydantic + نوع صغير LLM, مقارنة JGA,并检查最难的轮次──
3. **困难。**实现两者并进行路由: قواعد الأولوية، عندما لا يمكن للقواعد أن تكون قادرة على إصدار 2 محلات على الأقل، العودة إلى LLM.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| DST | 对话状态跟踪（Dialogue State Tracking） | 跨对话轮次维护槽位值字典。 |
| 槽位（Slot） | 用户意图单位 | 后端所需的具名参数，例如菜系、日期。 |
| 领域（Domain） | 任务范围 | 餐厅、酒店、出租车等槽位集合。 |
| JGA | 联合目标准确率（Joint Goal Accuracy） | 每个槽位都正确的轮次比例，全对才计分。 |
| MultiWOZ | 那个基准 | 多领域 WOZ 数据集，标准 DST 评估。 |
| 无本体 DST（Ontology-Free DST） | 没有模式 | 直接生成槽位名和值，不使用固定列表。 |
| 修正（Correction） | “其实……” | 覆盖之前已填槽位的轮次。 |

## 延伸阅读(تعالي القراءة)

- [Budzianowski 等（2018）：MultiWOZ：大规模多领域 Wizard-of-Oz（A Large-Scale Multi-Domain Wizard-of-Oz）](https://arxiv.org/abs/1810.00278): كلاسيك كيسين
- [Feng 等（2023）：迈向 LLM 驱动的对话状态跟踪（Towards LLM-driven Dialogue State Tracking，LDST）](https://arxiv.org/abs/2310.14970):面向 DST 的 LLaMA + LoRA 指令调优──
- [Heck 等（2020）：TripPy：用于值无关神经对话状态跟踪的三重复制策略（A Triple Copy Strategy for Value Independent Neural Dialog State Tracking）](https://arxiv.org/abs/2005.02877): على أساس النسخة من DST 主力──
- [King、Flanigan（2024）：使用 LLM 的无监督端到端任务型对话（Unsupervised End-to-End Task-Oriented Dialogue with LLMs）](https://arxiv.org/abs/2404.10753): على أساس EM بدون مراقبة المهام النوعية الحوار.
- [MultiWOZ 排行榜](https://github.com/budzianowski/multiwoz): كلاسيكي DST  نتائج
