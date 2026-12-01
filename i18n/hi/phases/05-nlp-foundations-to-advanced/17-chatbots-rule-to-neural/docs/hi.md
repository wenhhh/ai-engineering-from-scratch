# 聊天机器人: 规则到神经网络,再到 LLM 智能体(चॅटबोट  नियम आधारित से न्यूरल तक LLM एजेंट्स तक)

> ELIZA उपयोग मोड मिलान प्रतिक्रियाएँ──DialogFlow 映射意图──GPT से权重中回答──Claude 运行工具并验证── प्रत्येक काल में पिछली पीढ़ी की सबसे गंभीर विफलताओं का समाधान किया गया है──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 13（问答 Question Answering）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 75 分钟

## 问题(प्रश्न)

उपयोगकर्ता कहता हैः我想改变签航班──系统必须弄清楚用户想做什么、缺少哪些信息──如何获取信息,以及如何完成操作──接着用户说:等等,如果我改成取消呢?系统必须记住上下文、切换任务,并保留状态──

मशीन लर्निंग सिस्टम के लिए, संवाद कठिन है। इनपुट खुला है, आउटपुट को कई रिंगों में लगातार रहना चाहिए, सिस्टम को वास्तविक दुनिया पर कार्रवाई करने की आवश्यकता हो सकती है, जैसे कि उड़ान या कटौती को बदलने। प्रत्येक त्रुटि चरण सीधे उपयोगकर्ता को उजागर किया जाता है।

聊天机器人架构经历了四种范式, प्रत्येक नए范式 के उद्भव के कारण पिछले एक की विफलता बहुत स्पष्ट है।

## 概念(कन्सेप्ट)

![聊天机器人演进：规则 → 检索 → 神经网络 → 智能体](../assets/chatbot.svg)

### 脚本主导的半个世纪,19502001

प्रथम प्रकार का विकासक्रम पांच वर्ष से नहीं, बल्कि पांच दशक तक चल रहा है। इसका विकास पथ को समझना महत्वपूर्ण है, क्योंकि उनमें से प्रत्येक प्रणाली एक ही मशीन हैः मेल खाता है, प्रवेश करता है, पूर्व निर्धारित प्रतिक्रिया देता है, अपग्रेड करता है।

**1950 年。**ट्यूरिंग ने एक व्यवहार्य विकल्प प्रश्न प्रस्तुत कियाः यदि प्रश्नकर्ता विद्युत संचार के माध्यम से मशीन और मनुष्य को अलग नहीं कर सकता है, तो दर्शन प्रश्न का अर्थ खो जाता है।

**1956 年。**नाम सामने आयाःडार्टमाउथ की ग्रीष्मकालीन कार्यशाला ने  आर्टिफिशियल इंटेलिजेंस (Artificial Intelligence) का प्रस्ताव रखा, जिसका अनुमान है कि बुद्धि की प्रत्येक विशेषता सिद्धांत रूप में सटीक रूप से वर्णित की जा सकती है, जिससे मशीन इसे अनुकरण कर सके── प्रस्ताव योजना दो महीने में वास्तविक प्रगति हासिल कर सके──

**1966 年。**ELIZA ने आपके द्वारा चरण 1 में निर्मित प्रतिबिंब तकनीक को लागू किया हैः इनपुट से निकासी के टुकड़े से नियम को विभाजित करना, पुनःसंरचना नियम को प्रश्न के रूप में भाग लेना। कुल मिलाकर, लगभग 200 मॉडल, बिना स्थिति, बिना समझ, लेकिन उपयोगकर्ता अभी भी इसके लिए झुकाव करते हैं।

**1972 年。**स्टैनफोर्ड ने PARRY को विकसित किया ताकि पूर्वाग्रह का अनुकरण किया जा सके, यह ELIZA के 缺少部分 को पूरक करता हैः आंतरिक स्थिति। भय, क्रोध और अविश्वास के संख्यात्मक चर को हर दौर में अपडेट किया जाता है, और नियंत्रण करता है कि अगला कौन सा स्क्रिप्ट ट्रिगर करता है, इसलिए एक ही प्रविष्टि पिछले वार्तालाप के आधार पर अलग प्रतिक्रिया उत्पन्न करेगी। संवाद रिकॉर्ड अंधेरे परीक्षण में, मनोचिकित्सक ने PARRY और वास्तविक रोगी के प्रदर्शन को आकस्मिक अनुमान के बराबर किया। यह भूमिका शर्तों को नियंत्रित करने के लिए एक सीधा पूर्वज है।

**1995 年。**एलिस ने एआईएमएल के माध्यम से एलिजा के ढांचे का आकार बढ़ाया है। एआईएमएल XML भाषाओं में मॉडल और मॉडल के साथ सहयोग करने के लिए उपयोग किया जाता है। लगभग 40,000 व्यक्तिगत लेखन श्रेणियों ने तीन बार लोबनर पुरस्कार विजेता को जन्म दिया है। यह नियम प्रणाली के विस्तार के नियमों को साबित करता हैः अधिक नियम व्यापक रूप से कवर कर सकते हैं, लेकिन सार्वभौमिकता नहीं ला सकते हैं। प्रत्येक नियम को किसी के द्वारा बनाए रखने की आवश्यकता होती है।

**2001 年。**स्मार्ट चाइल्ड इस सेट को 30 मिलियन इन्स्टंट टाइम संचार उपयोगकर्ताओं को लाएगा, और बाद में पूछताछ में शामिल होगा, मौसम, शेयर, फिल्मों के लिए परिणामों को ढाँचा में इकट्ठा करेगा।

五十年, एक ही तंत्र, लगातार बढ़ते नियम संख्या  यह प्रथा समाप्त हो गई, यह इसलिए नहीं कि किसी ने इसे सत्यापित किया है, बल्कि इसलिए कि हाथ से लिखे गए राज्य मशीन के रखरखाव की लागत में वृद्धि हुई है, उपयोगकर्ता की अपेक्षाएं बढ़ी हैं जैसे-जैसे नए उत्पाद पहले से ही दिखाई दिए हैं

```figure
chatbot-lineage
```

**基于规则（Rule-Based：ELIZA、AIML、DialogFlow）。**हाथ-कौशल लेखन के मॉडल उपयोगकर्ता के इनपुट और प्रतिक्रिया उत्पन्न करने के लिए उपयुक्त हैं। यह अभी भी सुरक्षा के महत्वपूर्ण क्षेत्रों में उपयोग किया जाता है जहां यह असहज है, जैसे कि बैंक पहचान पत्र और टिकट की व्यवस्था।

**基于检索（Retrieval-Based）。**类似 FAQ 的系统, प्रत्येक समूह के लिए वार्ता और प्रतिक्रिया को कोडित करना──运行时编码用户消息,检索最接近的已存的响应── इसे ज़ेन्डस्क 经典的类似文章功能── समझना चाहिए।

**神经网络（Neural，seq2seq）。**वार्तालाप की तारीखों में, शून्य से उत्पन्न प्रतिक्रिया से, भाषा प्रवाह से, लेकिन आसानी से यह बताता है कि मुझे पता नहीं है कि क्या एक प्रकार का सर्वव्यापी प्रतिक्रिया है, और तथ्य से विचलित है, विषय के आसपास स्थिर नहीं है।

**LLM 智能体（LLM Agents）。**इसे योजना, उपकरण, और परिणाम सत्यापन के चक्र में रखा गया है। यह लंबे समय से चल रहे चॅट मशीनों के साथ नहीं है, बल्कि बुद्धिमान शरीर के चक्र में हैः योजना → 调用工具 → 观察结果 → निर्णय लेना।

चार प्रकार के प्रकार के संबंध क्रमशः नहीं बदलते हैं। 2026 के उत्पादन चैट मशीनों को चार लोगों के बीच मार्ग मिलेगाः पहचान प्रमाण पत्र और विनाशकारी संचालन के लिए नियम, FAQ  जांच का उपयोग, प्राकृतिक शब्दावली का उपयोग, तंत्रिका उत्पादन का उपयोग, उलझन के लिए खुला अनुरोध का उपयोग LLM 智能体──

## 动手实现(यह निर्माण)

### 步骤 1: नियमन के आधार पर मॉडल匹配(पैटर्न मिलान)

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

20 行代码实现 ELIZA──反射技巧, उदा我感到难过 → 你为什么感到难过,就是Weizenbaum में 1966 के क्लासिक मनोचिकित्सक का प्रदर्शन, आज भी शिक्षण मूल्य है──

### 步骤 2: आशय के आधार पर

इस शो की जरूरत है`pip install sentence-transformers`, यह मशाल शुरू होगा.`code/main.py`改用标准库实现的Jaccard相似度, इसलिए पाठ्यक्रम बाहरी पुस्तकालय संचालन पर निर्भर नहीं हो सकता है।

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

मूल्य के आधार पर अस्वीकार करना एक महत्वपूर्ण डिजाइन विकल्प है यदि सर्वोत्तम अनुकूलन पर्याप्त नहीं है, तो वापस `None`,交由系统升级处理──

### 步骤 3: 神经生成(निरोग पीढ़ी)

प्रयोग लघु निर्देश लघु विनियमन लघु विनियमन编码器解码器(FLAN-T5), या经过微调的对话模型──2026 में, वे अकेले उपयोग में उत्पादन आवश्यकताओं को पूरा नहीं कर सकते हैं, विरोधाभास, दौड़ विषय और तथ्य त्रुटि उत्पन्न होगी, लेकिन अभी भी मिश्रित प्रणाली में प्राकृतिक शब्दावली संरचना के रूप में हैं।

```python
from transformers import pipeline

chatbot = pipeline("text2text-generation", model="google/flan-t5-small")

response = chatbot("Respond politely to: Hi there!", max_new_tokens=40)
print(response[0]["generated_text"])
```

### 步骤 4:LLM 智能体循环(एजेंट लूप)

2026 साल उत्पादन वातावरण में आकृतिः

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

需要明确三点:工具是LLM调用的函数;当LLM 返回最终答案而非工具调用时,循环终止;步骤预算可以防止含糊任务导致无限循环──

实际生产还会加入:检索优先依关联,在每次LLM 调用前注入相关文档;防护规则,无确认则拒绝破坏性操作;可观测性,记录每一步;以及评估,自动检查智能体行为是否符合规范──

### 步骤 5:混合路由(हाइब्रिड रूटिंग)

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

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

| 用例 | 架构 |
|---------|---------------|
| 预订、支付、身份验证 | 规则状态机 + 槽位填充 |
| 客服 FAQ | 检索经过整理的答案 |
| 开放式帮助对话 | 采用 RAG + 工具调用的 LLM 智能体 |
| 内部工具 / IDE 助手 | 具备搜索、读取、写入工具调用的 LLM 智能体 |
| 陪伴 / 角色聊天机器人 | 使用角色系统提示词调优的 LLM，加上知识检索 |

उत्पादन वातावरण हमेशा मिश्रित मार्गों का उपयोग करता है। कोई एकल संरचना नहीं है जो सभी अनुरोधों को संभाल सके।

## 生产中仍存在的失败模式(अभी भी जहाज विफलता मोड)

- **自信地编造（Confident Fabrication）。**LLM 智能体声称完成实际未完成操作──缓解方法:验证结果、记录工具调用,没有成功的工具返回就不允许 LLM 声称完成操作──
- **提示注入（Prompt Injection）。**User插入覆盖系统提示词的文本──在 OWASP 2025 में LLM 应用十大风险中排名 LLM01──分为直接注入(粘贴到聊天中) 和间接注入(藏在智能体读取的文档、邮件或工具输出中)──

   हमला सफलता दर परिदृश्य के साथ बदलती है  आम उपकरण उपयोग और प्रोग्रामिंग की आधारशिला में, अग्रणी मॉडल की प्रयोग सफलता दर लगभग 0.58.5% है  विशिष्ट उच्च जोखिम विन्यास, उदाहरण के लिए एआई  प्रोग्रामिंग बुद्धिमान निकाय के आत्म अनुकूलन हमले या त्रुटि के लिए संगठित करने के तरीके के खिलाफ, सफलता दर लगभग 84% तक पहुंच गई है  उत्पादन पर्यावरण CVE सहित EchoLeak CVE-2025-32711, CVSS 9.3): Microsoft 365 कॉपिलोट में हमलावर द्वारा नियंत्रित मेल द्वारा ट्रिगर किए गए शून्य क्लिक डेटा के बाहर लीक लीक 

  缓解方法: पूरे चक्र में उपयोगकर्ता को इनपुट अविश्वसनीय माना जाएगा; उपकरण调用前进行清理;将工具输出与主提示词隔离; नियोजन验证执行 (नियोजन-पुष्टि-कार्य, पीवीई) मोड,智能体先规划,再将每个操作与计划核对后执行,阻止工具结果注入计划外新操作;破坏性操作要求确认;工具权限范围遵循最小权限原则;;

  पुनः सुझाव इंजीनियरिंग भी इस जोखिम को पूरी तरह से समाप्त नहीं कर सकता है।
- **范围蔓延（Scope Creep）。**工具返回旁支相关信息,导致智能体偏离任务──缓解方法: संकुचित工具契约,保持系统提示词聚焦,并添加跑题率评估──
- **无限循环（Infinite Loops）。**智能体反复调用同一个工具──缓解方法:步骤预算、工具调用去重,以及通过LLM 裁判判断 क्या प्रगति हुई──
- **上下文窗口耗尽（Context Window Exhaustion）。**长对话将最早的轮次挤出上下文──缓解方法:摘要旧轮次、相似性检查相关历史轮次,或使用长上下文模型──

## 交付成果(जहाज यह)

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

## 练习(अनुশীলन)

1. **简单。**                                                                                                                                                                                                                                                              
2. **中等。**构建 FAQ + LLM 回退的混合系统──为SaaS 产品准备 50 条预设 FAQ,LLM 回退时检索文档站点── 100 个真实客服问题上测量拒绝率和准确率──
3. **困难。** उपरोक्त बुद्धिमान शरीर चक्र को पूरा करने के लिए, खोज प्रदान करें, उपयोगकर्ता-पढ़ें-डेटा, ईमेल भेजें तीन उपकरण, प्रयोग में प्रवेश करने के 50 परीक्षण परिदृश्यों पर मूल्यांकन, रन-प्रश्न दर, मिशन विफलता दर और किसी भी सफलता की स्थिति की रिपोर्ट करें।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 意图（Intent） | 用户想做什么 | 类别标签（book_flight、reset_password），被路由到处理器。 |
| 槽位（Slot） | 一项信息 | 机器人需要的参数，例如日期、目的地。槽位填充是依次询问的过程。 |
| RAG | 检索加生成 | 检索相关文档，再为 LLM 的响应提供依据。 |
| 工具调用（Tool Call） | 函数调用 | LLM 输出包含名称和参数的结构化调用，运行时执行并返回结果。 |
| 智能体循环（Agent Loop） | 规划、行动、验证 | 控制器交替运行 LLM 调用与工具调用，直到任务完成。 |
| 提示注入（Prompt Injection） | 用户攻击提示词 | 试图覆盖系统提示词的恶意输入。 |

## 延伸阅读( आगे पढ़ना)

- [Turing（1950）：计算机器与智能（Computing Machinery and Intelligence）](https://academic.oup.com/mind/article/LIX/236/433/986238): संवाद स्थापित किया जाएगा क्षेत्र के आधार पर शोधपत्रों के लिए
- [Weizenbaum（1966）：ELIZA：研究自然语言交流的计算机程序（ELIZA — A Computer Program For the Study of Natural Language Communication）](https://web.stanford.edu/class/cs124/p36-weizenabaum.pdf):原始规则聊天机器人论文──
- [Colby、Weber、Hilf（1971）：人工偏执（Artificial Paranoia）](https://doi.org/10.1016/0004-3702(71)90002-6):पारी का भावुकता परिवर्तन संरचना, प्रथम
- [Thoppilan 等（2022）：LaMDA：面向对话应用的语言模型（LaMDA: Language Models for Dialog Applications）](https://arxiv.org/abs/2201.08239):Google ने LLM 智能体接管 से पहले प्रकाशित किया गया पोस्ट-डेस्क
- [Yao 等（2022）：ReAct：协同语言模型的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）](https://arxiv.org/abs/2210.03629): फॉर智能体循环模式命名的论文──
- [Anthropic 的有效智能体构建指南](https://www.anthropic.com/research/building-effective-agents):2024 के उत्पादन निर्देश,2026 के लिए अभी भी लागू है
- [Greshake 等（2023）：非你所愿：利用间接提示注入攻破真实 LLM 集成应用（Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection）](https://arxiv.org/abs/2302.12173): सुझाव
- [OWASP 2025 年 LLM 应用十大风险：LLM01 提示注入](https://genai.owasp.org/llmrisk/llm01-prompt-injection/):将提示注入列为首要安全问题排名――
- [AWS：保护 Amazon Bedrock Agents 免受间接提示注入](https://aws.amazon.com/blogs/machine-learning/securing-amazon-bedrock-agents-a-guide-to-safeguarding-against-indirect-prompt-injections/): व्यावहारिक तैयारी स्तर रक्षा, जिसमें नियोजन, प्रमाणीकरण, निष्पादन और उपयोगकर्ता पुष्टि प्रक्रिया शामिल है
- [EchoLeak（CVE-2025-32711）](https://www.vectra.ai/topics/prompt-injection): अप्रत्यक्ष सुझाव इंजेक्शन जो शून्य-निरपेक्ष डेटा के बाहर पारे जाने के लिए क्लासिक सीवीई का कारण बनता है, यह स्पष्ट करता है कि लेखन अधिकारों वाले बुद्धिमान शरीर को क्यों चलाने की आवश्यकता होती है जब रक्षा।
