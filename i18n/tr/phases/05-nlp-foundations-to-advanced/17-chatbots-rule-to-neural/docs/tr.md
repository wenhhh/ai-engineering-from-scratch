# 聊天机器人:规则到神经网络,再到 LLM 智能体(Chatbots  kural tabanlı Nöral ile LLM ajanları)

> ELIZA Ül model uyumlu cevaplar, DialogFlow 映射意图, GPT 权重中回答, Claude 运行工具并验证, her zaman son neslin en ciddi başarısızlıklarını çözdü.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 13（问答 Question Answering）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 75 分钟

## 问题(Problem)

Kullanıcı: 我想 изменить визи рей班── sistem kullanıcı ne yapmak istediğini anlamalıdır 缺少哪些信息、如何获取信息,以及如何完成操作── kullanıcı: 等等, eğer değiştirirsem, 系统必须记住上下文、切换任务,并保留状态──

Bir makinel öğrenme sistemi için, iletişim zor. Giriş açık, çıkış çok değişik bir süreçte devam etmesi gerekir. Sistem gerçek dünyaya karşı bir eylem de gerekebilir. Örneğin, uçuşu değiştirmek veya ödeme yapmak gibi.

聊天机器人架构经历了四种范式,每种新范式的出现都是由于上一种的失败太明显――本课顺序介绍它们――2026年生产环境主要混合使用最后两种――

## 概念(Konsep)

![聊天机器人演进：规则 → 检索 → 神经网络 → 智能体](../assets/chatbot.svg)

### 脚本主导的半个世纪,19502001 (The Scripted Half-Century)

İlk model ise beş yıl değil, beş yıl süren bir sistemdir. Bunun gelişimi üzerinde düşünmek önemlidir. Çünkü her bir sistem aynı bir makineye sahiptir: giriş, çıkış, öntanımlı yanıt, yeni bir miktar durum.

**1950 年。**Turing, bir alternatif sorun ortaya koydu: Eğer sorucu bir elektronik mesaj ile bir insan ile bir cihazı ayırt edemiyorsa, felsefe sorusu anlamını yitirir.

**1956 年。**Dartmouth'un yazlık konferansı, 'Yapay Zekilik'i önerdi. Bu fikirde, 'Zekilik'in her bir özelliği ilke olarak net olarak tanımlanabilir ve böylece makinelerin onu benzetmesini sağlayabilir.

**1966 年。**ELIZA, 1. adımda inşa edeceğiniz refleksiyon tekniklerini gerçekleştirdi: kuralları girişden çekimden parçalara ayırmak, yeniden yapılandırma kurallarını bir soru yanıt olarak parçalara ayırmak.

**1972 年。**Stanford, PARRY'yi geliştirerek, ELIZA'nın eksik olan bölümünü tamamladı: İç durum. Korku, öfke ve güvensizlik sayısal değişkeninin her seferinde yenilemesi ve kontrolü, bir sonraki hangi metni tetiklediğini kontrol ederek, böylece aynı giriş önceki konuşmaya göre farklı tepkiler doğurur.

**1995 年。**AIML ile birlikte ELIZA'nın biçimlerini genişletti. AIML, model ve şablon eşleşmesi için kullanılan XML kelimecisidir. Yaklaşık 40.000 kişilik bir yazı sınıfı üç kez Loebner Ödülü kazandı. Bu, kural sisteminin genişleme kurallarını kanıtladı: Daha fazla kural kapsamını genişletebilir, ancak genellik getiremez.

**2001 年。**SmarterChild bu süsü 30 milyon anlık iletişim kullanıcıya getirecek ve son sorguya katılacak.

Bu model, kimsenin onu saptaması için değil, el yazma makinesi bakım masraflarının kapsamlı olarak büyümesiyle birlikte kullanıcı beklentilerinin de daha fazla yeni ürünlerle büyümesi için sona ermiştir.

```figure
chatbot-lineage
```

**基于规则（Rule-Based：ELIZA、AIML、DialogFlow）。**Handwerk yazma biçimi kullanıcı girişine uyum sağlar ve cevap üretir. Bu biçim, ön tanımlama sürecine yönlendirilir, yer doldurma makinesi gerekli bilgileri toplar.

**基于检索（Retrieval-Based）。**类似FAQ 系统,每个组话语和响应的编码――运行时编码用户消息,检索最接近的已存的响应――, Zendesk 经典 类似文章功能――, Zendesk 经典 类似文章功能――, 运行时编码用户消息,检索最接近的已存的响应――, Zendesk 经典 类似文章功能――, 运行时编码用户消息,检索最接近的已存的响应――, Zendesk 经典 类似文章功能――, 运行时编码用户消息, 运行时编码用户信息, 检索已存的已存的响应――, 运行时编码用户消息, 检索最接近的已存的已存的响应――, 运行时编码用户消息, 检索已存的已存的已存的已存的已存的已存的已存的已存的已存的已存的已存的已存的已存的已存的已存的已存的已存的已存的已存的已存的已存的已已的已的已的已已的已已的已的已的已的已的已的已的已的已的已的已的已的已的已的已的已的已的已的已的已的已的已的已已的已的已的已已的已的已的已的已的已的已的已的已已已的已的已的已的已的已的已的已的已的已的已已的已已已已的已的已的已已的已的已的已的已的已的已已已的已的已的已的已的已的已的已的已的已的已的已已已的已的已的已的已的已的已已的已的已的已已的已的已的已的已的已的已的已的已的已的已的已的已已的已的已的已的已的已的已的已的已的已的已的已的已已已已的已的已的已的已的已的已的已的已的已的已的已的已的

**神经网络（Neural，seq2seq）。**Çözümlü bir konuşma günlüğü, sıfırdan üretilen cevaplar, dil akımı, ama kolayca I don't know 一类泛化回应,并偏离事实,无法稳定围绕主题── işte bu, Google, Facebook ve Microsoft'un 2016 2019 chat makinelerinin hayal kırıklığına uğramış olmasının nedeni──

**LLM 智能体（LLM Agents）。**Bu, planlama, araç kullanımı ve sonuç doğrulama döngüsünde yer almaktadır. Bu, uzun bir ipucu olan bir konuşma makinesi değil, akıllı bir döngüdür. Planlama, araç kullanımı ve araç kullanımı.

4 adet standartlar birbiriyle değişmez. 2026 yılındaki üretim sohbetleri, 4 kişi arasında bir yolla gerçekleşecek: kimlik doğrulama ve yıkıcı operasyon kullanımı kuralları, FAQ'lar, arama kullanımı, doğal kelime kullanımı, sinir üretimi kullanımı, anlamlı açıklama talepleri, LLM'nin kullanımı  akıllı bedenleri,

## 动手实现(Build It)

### 步骤 1: 基于规则的模式匹配 (Pottern Matching)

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

20 行代码实现 ELIZA──反射技巧,例如我感到难过 → 你为什么感到难过,就是Weizenbaum'ın 1966'daki klasik psikolojik terapist gösterisi, bugüne kadar hâlâ öğretim değerleri vardır──

### 步骤 2: Based检索(FAQ)

Bu gösteri için bir video lazım.`pip install sentence-transformers`...bunu yapabilmek için bir meşale başlatır.`code/main.py`改用标准库实现的Jaccard相似度, bu nedenle dersler dış kütüphane işletimine bağımlı olamaz.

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

 değerlere dayalı reddedilen cevaplar, önemli tasarım seçeneğidir.`None`,交由系统升级处理──

### 步骤 3: 神经生成(Nöral Genreasyon)

Küçük talimatlı küçük kodlayıcılar  çözücüler  FLAN-T5), veya çok küçük düzenli dialog modelleri  2026 yılında, tek başına kullanılarak üretim gereksinimlerini karşılayamaz, çatışma, koşuşturma ve gerçek hatalar ortaya çıkar, ancak hala karıştırılmış sistemdeki doğal kelime bileşimi olarak  DialoGPT  стиli sadece çözücüler modeli açık bir sırada ayırıcılar ve EOS  işlemleri gerektirir  连连连回复; FLAN-T5 metni 流水线  合适合作的开箱即便使用的教学范例

```python
from transformers import pipeline

chatbot = pipeline("text2text-generation", model="google/flan-t5-small")

response = chatbot("Respond politely to: Hi there!", max_new_tokens=40)
print(response[0]["generated_text"])
```

### 步骤 4:LLM 智能体循环(Agent Loop)

2026 yıl üretim ortamındaki biçim:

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

需要明确三点:工具是 LLM调用的函数; LLM 返回最终答案而非工具调用时,循环终止;步骤预算可以防止含糊任务导致无限循环──

实际生产也将加入:检索优先依关联,在每次LLM 调用前注入相关文档;防护规则,无确认则拒绝破坏性操作;可观测性,记录每一步;以及评估,自动检查智能体行为是否符合规范──

### 步骤 5:混合路由(Yabancı yönlendirme)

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

## 实际应用(Use It)

2026 yılının teknolojisi:

| 用例 | 架构 |
|---------|---------------|
| 预订、支付、身份验证 | 规则状态机 + 槽位填充 |
| 客服 FAQ | 检索经过整理的答案 |
| 开放式帮助对话 | 采用 RAG + 工具调用的 LLM 智能体 |
| 内部工具 / IDE 助手 | 具备搜索、读取、写入工具调用的 LLM 智能体 |
| 陪伴 / 角色聊天机器人 | 使用角色系统提示词调优的 LLM，加上知识检索 |

Üretim ortamı her zaman karışık yollar kullanmaktadır. Tüm istekleri işleyebilecek tek bir yapı yoktur.

## 生产中仍然存在的失败模式 (Hâlâ gemiye giden başarısızlık modları)

- **自信地编造（Confident Fabrication）。**LLM 智能体声称完成实际未完成的操作──缓解方法:验证结果、记录工具调用,没有成功的工具返回就不允许 LLM 声称完成的操作──
- **提示注入（Prompt Injection）。**User插入覆盖系统提示词的文本──在 OWASP 2025 yılında LLM 应用十大风险中排名 LLM01──分为直接注入(粘贴到聊中) 和间接注入(藏在智能体读取的文档、邮件或工具输出中)──

   saldırı başarısı oranı, durum değişimiyle birlikte. Genel araç kullanımında ve programlama temelinde, ön kenar modelinin aşamalı başarısı oranı yaklaşık olarak 0.58.5%'dir.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

  缓解方法: tüm döngü boyunca kullanıcı girişini güvenilmez olarak görür; tool调用前进行清理;将工具输出与主提示词隔离;采用规划验证执行 (Plan-Verify-Execute,PVE) modu,智能体先规划,再将每个操作与计划核对后执行,阻止工具结果注入计划外的新操作;破坏性操作要求确认;工具权限范围遵循最小权限原则;;

  Tekrar önerim, bu riskleri tamamen ortadan kaldıramaz.
- **范围蔓延（Scope Creep）。**工具返回旁支相关信息,导致智能体偏离任务──缓解方法: 收窄工具契约,保持系统提示词聚焦,并添加跑题率评估──
- **无限循环（Infinite Loops）。**智能体反复调用同一个工具──缓解方法:步骤预算、工具调用去重,以及通过 LLM 裁判判断是否取得进展──
- **上下文窗口耗尽（Context Window Exhaustion）。**长对话将最早的轮次挤出上下文――缓解方法:摘要旧轮次、相似性检查相关历史轮次,或使用长上下文模型──

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-chatbot-architect.md`- ...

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

## 练习(Eğitimler)

1. **简单。**实现上述规则响应,咖啡店点单机器人编写10个模式――测试重复下单、修改、取消、意图不清等边界情况――
2. **中等。**构建FAQ + LLM 回退的混合系统──为SaaS 产品准备 50 条预设FAQ,LLM 回退时检索文档站点── 100 个真实客服问题上测试拒答率和准确率──
3. **困难。** Yukarıdaki akıllı beden döngüsünü gerçekleştirmek, arama, okuyucu verileri, e-posta göndermek için üç araç sağlar.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 意图（Intent） | 用户想做什么 | 类别标签（book_flight、reset_password），被路由到处理器。 |
| 槽位（Slot） | 一项信息 | 机器人需要的参数，例如日期、目的地。槽位填充是依次询问的过程。 |
| RAG | 检索加生成 | 检索相关文档，再为 LLM 的响应提供依据。 |
| 工具调用（Tool Call） | 函数调用 | LLM 输出包含名称和参数的结构化调用，运行时执行并返回结果。 |
| 智能体循环（Agent Loop） | 规划、行动、验证 | 控制器交替运行 LLM 调用与工具调用，直到任务完成。 |
| 提示注入（Prompt Injection） | 用户攻击提示词 | 试图覆盖系统提示词的恶意输入。 |

## 延伸阅读(Daha Fazla Okumak)

- [Turing（1950）：计算机器与智能（Computing Machinery and Intelligence）](https://academic.oup.com/mind/article/LIX/236/433/986238)Bu konuyu ele almak için, bu konuyu ele almak için, bir araya gelmek gerekmektedir.
- [Weizenbaum（1966）：ELIZA：研究自然语言交流的计算机程序（ELIZA — A Computer Program For the Study of Natural Language Communication）](https://web.stanford.edu/class/cs124/p36-weizenabaum.pdf):原始规则聊天机器人论文──
- [Colby、Weber、Hilf（1971）：人工偏执（Artificial Paranoia）](https://doi.org/10.1016/0004-3702(71)90002-6):PARRY'nin duygu değişimi yapı, ilk durumlu sohbet makinesi
- [Thoppilan 等（2022）：LaMDA：面向对话应用的语言模型（LaMDA: Language Models for Dialog Applications）](https://arxiv.org/abs/2201.08239)Google: LLM 智能体接管之前发表的后期神经聊天机器人论文──
- [Yao 等（2022）：ReAct：协同语言模型的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）](https://arxiv.org/abs/2210.03629): for智能体循环模式命名的论文──
- [Anthropic 的有效智能体构建指南](https://www.anthropic.com/research/building-effective-agents):2024 yılının üretim yönetimi,2026 yıl hâlâ uygundur.
- [Greshake 等（2023）：非你所愿：利用间接提示注入攻破真实 LLM 集成应用（Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection）](https://arxiv.org/abs/2302.12173):提示注入论文──
- [OWASP 2025 年 LLM 应用十大风险：LLM01 提示注入](https://genai.owasp.org/llmrisk/llm01-prompt-injection/):将提示注入列为首要安全问题排名──
- [AWS：保护 Amazon Bedrock Agents 免受间接提示注入](https://aws.amazon.com/blogs/machine-learning/securing-amazon-bedrock-agents-a-guide-to-safeguarding-against-indirect-prompt-injections/)Bu, bir kullanıcı doğrulama sürecini oluşturan ve kullanıcının onayını sağlayan bir sistemdir.
- [EchoLeak（CVE-2025-32711）](https://www.vectra.ai/topics/prompt-injection)Bu nedenle, bu bilgiyi kullanmak için, bir bilgisayarın kullanımı için kullanılabilir bir araç olarak kullanmak gerekir.
