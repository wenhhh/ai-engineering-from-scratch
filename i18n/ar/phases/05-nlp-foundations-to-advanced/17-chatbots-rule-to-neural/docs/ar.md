# 聊天机器人: من قواعد إلى شبكة النور،再到 LLM 智能体(باتات  قواعد على أساس العصبية إلى وكلاء LLM)

> ELIZA 用模式匹配回应──DialogFlow 映射意图──GPT 从权重中回答──Claude 运行工具并验证──每时代都解决了上一代最严重失败──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 13（问答 Question Answering）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 75 分钟

## مشكلة (المشكلة)

يقول المستخدم:我想改变签航班──系统必须弄清楚用户想做什么、缺少哪些信息、如何获取信息,以及如何完成操作──接着用户说:等等,如果我改成取消呢?系统必须记住上下文、切换任务,并保留状态──

بالنسبة لنظام التعلم الآلي، فإن الحوار صعب. الإدخال مفتوح، والخروج يجب أن يبقى متواصلًا عبر الجوانب، وقد يتطلب النظام أيضًا اتخاذ إجراءات في العالم الحقيقي، مثل تغيير الطيران أو التوقف. كل خطوة خاطئة يتم الكشف عنها مباشرة للمستخدم.

تمر بناء الآلات عبر أربعة أنواع من النماذج، وظهور كل أنواع جديدة هو بسبب الفشل من النماذج السابقة واضح جدا.

## مفهوم (المفهوم)

![聊天机器人演进：规则 → 检索 → 神经网络 → 智能体](../assets/chatbot.svg)

### 脚本主导的半个世纪,19502001 ((الخطوط نصف قرن)

النمط الأول المستمر ليس خمس سنوات ، بل خمس سنوات. فهم مسار تطوره مهم ، لأن كل منهما هو نفس الآلة: تكييف المدخلات والإخراجات والإجراءات المتوقعة والإجراءات المتبقية والحالة القليلة الجديدة.

**1950 年。**إذا كان المسئول عن طريق الكهرباء لا يستطيع التمييز بين الآلة والإنسان، فإن مشكلة الفلسفة تفقد معناها.

**1956 年。**ظهر اسم: طرحت محادثة دارتموث الصيفية الذكاء الاصطناعي ، حيث يمكن وصف كل خصائص الذكاء بشكل دقيق على أساس ، مما يجعل الآلة تتشابه بها.

**1966 年。**إيليزا تطبق المهارات الترددية التي ستبنيها في الخطوة الأولى: تقسيم القواعد من المواد المضافة إلى المواد المضافة، وإعادة تشكيل القواعد التي ستستخدمها كمشكلة.

**1972 年。**ستانفورد  تطوير PARRY لتشابه التحيز، فإنه يضيف إلى الجزء المفقود من ELIZA: الحالة الداخلية. خوف، الغضب والانفراط المتغيرات العددية من عدم الثقة في كل دورة من التحديثات، ومراقبة التشغيل التالي من أي نص، وبالتالي فإن نفس الإدخال سوف تنتج استجابة مختلفة بناء على المحادثة السابقة. في السجلات المقصورة للحوار، طبيب النفس يفرق بين PARRY و المريض الحقيقي أداء ومثابة التخمينات.

**1995 年。**ALICE  من خلال AIML  توسعت حجم التركيب ELIZA  AIML هو لغة XML المستخدمة في التركيب مع الطراز  حوالي 40,000 فئة من الكتابة المكتوبة أحرزت ثلاث مرات جائزة لوبنر  فوضى نظام القواعد: المزيد من القواعد يمكن توسيع تغطية، ولكن لا يمكن أن تجلب التطبيق العامة‬  كل قواعد هي بحاجة إلى شخص يحافظ على عبء‬

**2001 年。**سمارترشيلد سوف يقدم هذا المجموعة إلى 3 مليون مستخدم الاتصال الفوري، ويشارك في الاستفسارات، و سوف تضع نتائج الطقس، والحصول على الأسهم، والفيلم، والحصول على النتائج في الموديل.

في الخمسة عشرة من القرن الماضي، كان هناك نفس الجهاز، عدد القواعد المتزايد. انتهى هذا النوع من النظام ليس لأن أحدهم قد أكد عليه، ولكن بسبب ارتفاع تكاليف صيانة الجهاز المكتوب يدويا مع زيادة الموقع المشتمل على المنتجات الجديدة التي يشهدها المستخدمون.

```figure
chatbot-lineage
```

**基于规则（Rule-Based：ELIZA、AIML、DialogFlow）。**نمط كتابة اليدين تطابق المستخدم إدخال وتوليد الإجابة. سيتم طلب المجموعة من خلال طريقها إلى عملية تحديد الملفات المحددة، ويتم جمع المعلومات اللازمة في الحفرة.

**基于检索（Retrieval-Based）。**类似于FAQ的系统,对每组话语和响应进行编码――运行时编码用户消息,检索最接近的现存响应――可理解为Zendesk 经典的类似文章功能――它比规则更好处理改述,不产生新内容,因此没有幻觉――

**神经网络（Neural，seq2seq）。**في يوميات الحوار تدرب المعدل  فاشل المعدل، من صفر توليد                                                                                                                                                                                                                                                    

**LLM 智能体（LLM Agents）。**وضع نموذج اللغة في حلقة التخطيط والتطبيق والتحقيق في النتائج. ليس مع دورة التخطيط والتطبيقات، بل مع دورة الذكاء.

أربعة أنواع من النماذج ليست علاقة بديلة تلقائيًا.

## 动手实现(بنيها)

### الخطوة 1: على أساس قواعد النمط المتناسبة

```python
import re


class RulePattern:
    def __init__(self, pattern, response_template):
        self.regex = re.compile(pattern, re.IGNORECASE)
        self.template = response_template


PATTERNS = [
    RulePattern(r"my name is (\w+)", "Nice to meet you, {0}."),
    RulePattern(r"i (need|want) (.+)", "Why do you {0} {1}?"),
    RulePattern(r"i feel (.+)", "Why do you feel {0}?"),
    RulePattern(r"(.*)", "Tell me more about that."),
]


def rule_based_respond(user_input):
    for pattern in PATTERNS:
        m = pattern.regex.match(user_input.strip())
        if m:
            return pattern.template.format(*m.groups())
    return "I don't understand."
```

20 行代码实现 ELIZA──反射技巧,例如我感到难过 → 你为什么感到难过,就是 وايزنبوم في عرض معالج النفس الكلاسيكي عام 1966، حتى الآن لا يزال هناك قيمة تعليمية──

### الخطوة الثانية: على أساس المعلومات

هذا التفاصيل`pip install sentence-transformers`، سوف يُدخل مشعل.`code/main.py`改用标准库实现的Jaccard相似度, لذلك يمكن للدورة أن لا تعتمد على عمل المكتبة الخارجية.

```python
from sentence_transformers import SentenceTransformer
import numpy as np


FAQ = [
    ("how do i reset my password", "Go to Settings > Security > Reset Password."),
    ("how do i cancel my order", "Go to Orders, find the order, click Cancel."),
    ("what is your return policy", "30-day returns on unused items, original packaging."),
]


encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
faq_questions = [q for q, _ in FAQ]
faq_embeddings = encoder.encode(faq_questions, normalize_embeddings=True)


def faq_respond(user_input, threshold=0.5):
    q_emb = encoder.encode([user_input], normalize_embeddings=True)[0]
    sims = faq_embeddings @ q_emb
    best = int(np.argmax(sims))
    if sims[best] < threshold:
        return None
    return FAQ[best][1]
```

                                                                                                                                                                                                                                                              `None`,交由系统升级处理──

### 步骤 3: عصبية التوليد

استخدامات صغيرة التوجيهات المفصلة المعدات المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة الم

```python
from transformers import pipeline

chatbot = pipeline("text2text-generation", model="google/flan-t5-small")

response = chatbot("Respond politely to: Hi there!", max_new_tokens=40)
print(response[0]["generated_text"])
```

### 步骤 4:LLM 智能体循环(مجموعة العملاء)

صيغة في بيئة الإنتاج عام 2026:

```python
def agent_loop(user_message, tools, llm, max_steps=5):
    history = [{"role": "user", "content": user_message}]
    for _ in range(max_steps):
        response = llm(history, tools=tools)
        tool_call = response.get("tool_call")
        if tool_call:
            tool_name = tool_call.get("name")
            args = tool_call.get("arguments")
            if not isinstance(tool_name, str) or tool_name not in tools:
                history.append({"role": "assistant", "tool_call": tool_call})
                history.append({"role": "tool", "name": str(tool_name), "content": f"error: unknown tool {tool_name!r}"})
                continue
            if not isinstance(args, dict):
                history.append({"role": "assistant", "tool_call": tool_call})
                history.append({"role": "tool", "name": tool_name, "content": f"error: arguments must be a dict, got {type(args).__name__}"})
                continue
            fn = tools[tool_name]
            result = fn(**args)
            history.append({"role": "assistant", "tool_call": tool_call})
            history.append({"role": "tool", "name": tool_name, "content": result})
        else:
            return response["content"]
    return "I could not complete the task in the step budget."
```

需要明确三点:工具是LLM 可以调用函数;当LLM 返回最终答案而不是工具调用时,循环终止;步骤预算可以防止含糊任务导致无限循环──

实际生产也会加入:检索优先依关联,在每次LLM调用前注入相关文档;防护规则,无确认则拒绝破坏性操作;可观测性,记录每一步;以及评估,自动检查智能体行为是否符合规范──

### 步骤 5:混合路由(التوجيه الهجري)

```python
def hybrid_chat(user_input):
    if is_destructive_action(user_input):
        return structured_flow(user_input)

    faq_answer = faq_respond(user_input, threshold=0.6)
    if faq_answer:
        return faq_answer

    return agent_loop(user_input, tools, llm)


def is_destructive_action(text):
    danger_words = ["delete", "cancel", "charge", "refund", "transfer"]
    return any(w in text.lower() for w in danger_words)
```

模式是:破坏性操作使用确定性规则,预设 FAQ 使用检索,其余使用 LLM 智能体──这是2026年客服系统上线的方案──

## 实际应用(استعمل ذلك)

2026 سنة التقنية:

| 用例 | 架构 |
|---------|---------------|
| 预订、支付、身份验证 | 规则状态机 + 槽位填充 |
| 客服 FAQ | 检索经过整理的答案 |
| 开放式帮助对话 | 采用 RAG + 工具调用的 LLM 智能体 |
| 内部工具 / IDE 助手 | 具备搜索、读取、写入工具调用的 LLM 智能体 |
| 陪伴 / 角色聊天机器人 | 使用角色系统提示词调优的 LLM，加上知识检索 |

بيئة الإنتاج دائماً تتبنى طريقات مختلطة. لا يوجد بنية واحدة قادرة على معالجة جميع الطلبات.

## 生产中仍然存在的失败模式 (أوضاع الفشل التي لا تزال تُرسل)

- **自信地编造（Confident Fabrication）。**الـ LLM 智能体声称完成实际未完成操作──缓解方法:验证结果、记录工具调用,没有成功的工具返回就不允许 الـ LLM 声称已完成操作──
- **提示注入（Prompt Injection）。**المستخدم插入覆盖系统提示词的文本──在 OWASP 2025 LLM 应用十大风险中排名 LLM01──分为直接注入(粘贴到聊天中) 和间接注入(藏在智能体读取的文档、邮件或工具输出中)──

  ٪ نسبة نجاح الهجوم مع تغير المشهد. في استخدام الأدوات العامة ومقاعد البرمجة، نسبة نجاح تجربة النموذج الأمامي هي حوالي 0.58.5%. ٪ نسبة نجاح النموذج الأمامي هي حوالي 0.58.5%. ٪ نسبة نجاح النموذج الأمامي في البرمجة الذكية، على سبيل المثال، على نحو الهجوم الذاتي المعتمد على الذكاء الاصطناعي. ٪ نسبة نجاحها تصل إلى 84٪.

  缓解方法: خلال الدورة بأكملها سوف يُنظر إلى المستخدم على أنه غير قابل للاعتقاد؛ ويتم إجراء التنظيف قبل استخدام الأدوات؛ ويتم إصدار الأدوات مع الكلمة الرئيسية؛ ويتم اعتماد وضع التخطيط 验证 تنفيذها، ويتم التخطيط الذكي في البداية، ويتم إعادة تطبيق كل عملية مع التخطيط بعد التنفيذ، ويتم منع نتائج الوسائل من إدخال العمليات الجديدة خارج البرنامج؛ ويتم تأكيد متطلبات العمليات التدميرية؛ ويتم تطبيق نطاق صلاحيات الأدوات على مبدأ الحد الأدنى للحقوق.

  لا يمكن للإنشاءات أيضاً القضاء على هذا الموقف تماماً. يجب أن تكون مجهزة بمنطقة دفاعية خارجية عند التشغيل، مثل حرس الجامعة، والسماح بتحقق القائمة والتحقق من الاختبارات غير المعتادة.
- **范围蔓延（Scope Creep）。**工具返回旁支相关信息,导致智能体偏离任务──缓解方法:
- **无限循环（Infinite Loops）。**智能体反复调用同一个工具──缓解方法:步骤预算、工具调用去重,以及通过 LLM 裁判判断是否取得进展──
- **上下文窗口耗尽（Context Window Exhaustion）。**长对话将最早的轮次挤出上下文──缓解方法:摘要旧轮次、根据相似性检查相关历史轮次,或使用长上下文模型──

## 交付成果(شحن ذلك)

保存为 `outputs/skill-chatbot-architect.md`:

```markdown
---
name: chatbot-architect
description: 为给定用例设计聊天机器人技术栈。
version: 1.0.0
phase: 5
lesson: 17
tags: [nlp, agents, chatbot]
---

给定产品背景（用户需求、合规约束、可用工具、数据量），输出：

1. 架构（Architecture）。规则、检索、神经网络、LLM 智能体或混合架构，说明各路径的去向。
2. 适用时选择 LLM。指出模型系列（Claude、GPT-4、Llama-3.1、Mixtral），匹配工具使用质量和成本要求。
3. 依据关联策略（Grounding Strategy）。RAG 数据源、检索方法（见第 14 课）、工具契约。
4. 评估计划（Evaluation Plan）。在留出对话上评估任务成功率、工具调用正确率、跑题率和幻觉率。

对于支付、账户删除、数据修改等破坏性操作，如果没有结构化确认流程，拒绝推荐纯 LLM 智能体。只要智能体对任何内容拥有写权限，就拒绝跳过提示注入审计。
```

## 练习(تمارين)

1. **简单。**实现上述规则响应,编写10模式为咖啡店点单机器人――测试重复下单、修改、取消、意图不清等边界情况――
2. **中等。**构建FAQ + LLM 回退的混合系统──为SaaS 产品准备 50 条预设FAQ,LLM 回退时检索文档站点──测试拒绝率和准确率在100个真实客服问题上──
3. **困难。**实现 مذكورة دورة الذكاء ، تقديم البحث  قراءة المستخدم  إرسال البريد الإلكتروني  ثلاثة أدوات  تقييم 50 حالة اختبار من المواقف التي تتضمن إدخال محاولة ، تقرير معدلات إدخال المشكلة  فشل المهام  حالة نجاح أي إدخال 

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 意图（Intent） | 用户想做什么 | 类别标签（book_flight、reset_password），被路由到处理器。 |
| 槽位（Slot） | 一项信息 | 机器人需要的参数，例如日期、目的地。槽位填充是依次询问的过程。 |
| RAG | 检索加生成 | 检索相关文档，再为 LLM 的响应提供依据。 |
| 工具调用（Tool Call） | 函数调用 | LLM 输出包含名称和参数的结构化调用，运行时执行并返回结果。 |
| 智能体循环（Agent Loop） | 规划、行动、验证 | 控制器交替运行 LLM 调用与工具调用，直到任务完成。 |
| 提示注入（Prompt Injection） | 用户攻击提示词 | 试图覆盖系统提示词的恶意输入。 |

## 延伸阅读(تعالي القراءة)

- [Turing（1950）：计算机器与智能（Computing Machinery and Intelligence）](https://academic.oup.com/mind/article/LIX/236/433/986238): سيتم إنشاء حوار على أساس مقالات في هذا المجال
- [Weizenbaum（1966）：ELIZA：研究自然语言交流的计算机程序（ELIZA — A Computer Program For the Study of Natural Language Communication）](https://web.stanford.edu/class/cs124/p36-weizenabaum.pdf):原始规则聊天机器人论文──
- [Colby、Weber、Hilf（1971）：人工偏执（Artificial Paranoia）](https://doi.org/10.1016/0004-3702(71)90002-6):باري من المفاجئات المتغيرة، الأول لديه حالة
- [Thoppilan 等（2022）：LaMDA：面向对话应用的语言模型（LaMDA: Language Models for Dialog Applications）](https://arxiv.org/abs/2201.08239):Google في LLM 智能体接管 قبل نشر آخر دورة
- [Yao 等（2022）：ReAct：协同语言模型的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）](https://arxiv.org/abs/2210.03629): مقال بعنوان "أسلوب الدورة الذكية"
- [Anthropic 的有效智能体构建指南](https://www.anthropic.com/research/building-effective-agents):2024 سنة التوجيهات الإنتاج,2026 سنة لا تزال سارية التطبيق
- [Greshake 等（2023）：非你所愿：利用间接提示注入攻破真实 LLM 集成应用（Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection）](https://arxiv.org/abs/2302.12173): تلميحات
- [OWASP 2025 年 LLM 应用十大风险：LLM01 提示注入](https://genai.owasp.org/llmrisk/llm01-prompt-injection/): سوف يُدخل في قائمة القضايا الأساسية للسلامة
- [AWS：保护 Amazon Bedrock Agents 免受间接提示注入](https://aws.amazon.com/blogs/machine-learning/securing-amazon-bedrock-agents-a-guide-to-safeguarding-against-indirect-prompt-injections/): التخطيط المطبق للدفاع، بما في ذلك التخطيط للتحقق من التنفيذ وتأكيد المستخدم
- [EchoLeak（CVE-2025-32711）](https://www.vectra.ai/topics/prompt-injection): النصوص المباشرة التي تؤدي إلى إفراز بيانات صفر نقطة ، تشرح لماذا يحتاج الذكاء إلى إدارة الحماية عند إدارة الجهاز الذكي.
