# 实体链接与消歧(संस्था जोड़ना और असंगति)

> NER 找到了पेरिस──实体链接判断它是法国巴黎,巴黎希尔顿,德克萨斯州巴黎,还是特洛伊王子巴黎?

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 06（命名实体识别 NER）、阶段 5 · 24（共指消解 Coreference Resolution）
**Time:** 约 60 分钟

## 问题(प्रश्न)

句子写道: जोर्डन ने प्रेस को हराया। (जोर्डन ने 突破紧逼防守──)

- माइकल जॉर्डन (बास्केटबॉल खिलाड़ी)?
- माइकल बी. जॉर्डन?
- माइकल आई. जॉर्डन (Berkeley के मशीन सीखने के प्रोफेसर; नहीं, यह मिश्रण मशीन सीखने के लेख में वास्तव में मौजूद है)?
- जॉर्डन?
- जॉर्डन?

实体链接(Entity Linking,EL) प्रत्येक提及解析为知识库中的唯一条目,知识库可能是维基数据、维基百科、DBpedia或你的领域知识库──它有两个子任务:

1. **候选生成（Candidate Generation）。**给定约旦, कौन से ज्ञान भंडार条条目合理?
2. **消歧（Disambiguation）。**结合上下文, कौन सा उम्मीदवार सही है?

 दो चरणों में भी सीखना है, जिनमें आधारभूत मूल्यांकन है                                                                                                                                                                                                                                                       

## 概念(कन्सेप्ट)

![实体链接流水线：提及 → 候选 → 消歧后的实体](../assets/entity-linking.svg)

**候选生成。**给定提及的表层形式Jordan,在别名索引中查找候选人──विकिपीडिया 别名字典覆盖大多数命名实体,例如JFK → जॉन एफ. केनेडी、 जैक्लीन केनेडी、जेFK 机场、电影 JFK──典型索引为每个提及返回 1030个候选人──

**消歧的三种方法。**

1. **先验 + 上下文（Prior + Context，Milne 与 Witten，2008）。**`P(entity | mention) × context-similarity(entity, text)`️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️
2. **基于嵌入（Embedding-Based，ESS / REL / Blink）。**编码提及及上下文, पुनः编码 प्रत्येक उम्मीदवार का विवरण, चुनें अधिकतम शेष समानता, 20202024 वर्ष का पूर्वनिर्धारित कार्यक्रम है।
3. **生成式（Generative，GENRE，2021；基于 LLM，2023 年起）。**逐词元解码实体的规范名称,约束到合法实体名称的前树(Trie),保证输出是有效知识库 ID──

**端到端与流水线（End-to-End / Pipeline）。**现代模型 (ELQ、BLINK、ExtEnd、GENRE) एक बार运行 NER、候选生成和消歧── उत्पादन में अभी भी धारावाहिक पर आधारित है, क्योंकि इसे बदल सकते हैं组件──

### 两项测量(दोनों माप)

- **提及召回率（Mention Recall，候选生成）。**标准提及中, सही ज्ञान库条目 उम्मीदवारों की सूची में दिखाई देने वाला अनुपात, संपूर्ण प्रवाह लाइन की आधारभूत सीमा है।
- **消歧准确率 / F1（Disambiguation Accuracy）。**⇒ सही उम्मीदवार होने पर प्रथम श्रेणी के परिणामों का एक बड़ा अनुपात सही होता है।

始终报告两者──候选人召回率80%、消歧准确率99% प्रणाली, संपूर्ण भी केवल लगभग 80% की流水线──

```figure
gx-entity-linking
```

## 动手实现(यह निर्माण)

### 步骤 1: विकिपीडिया से पुनर्निर्माण अन्य नाम सूचकांक

```python
alias_to_entities = {
    "jordan": ["Q41421 (Michael Jordan)", "Q810 (Jordan, country)", "Q254110 (Michael B. Jordan)"],
    "paris":  ["Q90 (Paris, France)", "Q663094 (Paris, Texas)", "Q55411 (Paris Hilton)"],
    "apple":  ["Q312 (Apple Inc.)", "Q89 (apple, fruit)"],
}
```

विकिपीडिया 别名数据约有18M 组别名实体对──从维基数据 转储下载,并存为倒排索引──

### 步骤 2: आधारित上下文消歧(संदर्भ आधारित विसंगति)

```python
def disambiguate(mention, context, alias_index, entity_desc):
    candidates = alias_index.get(mention.lower(), [])
    if not candidates:
        return None, 0.0
    context_words = set(tokenize(context))
    best, best_score = None, -1
    for entity_id in candidates:
        desc_words = set(tokenize(entity_desc[entity_id]))
        union = len(context_words | desc_words)
        score = len(context_words & desc_words) / union if union else 0.0
        if score > best_score:
            best, best_score = entity_id, score
    return best, best_score
```

जैकर्ड वज़न सिर्फ खिलौना योजनाओं के लिए बदल दिया गया है`code/main.py`का चरण 2

### 步骤 3: आधारित嵌入(BLINK 风格)

```python
from sentence_transformers import SentenceTransformer
encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

def embed_mention(text, mention_span):
    start, end = mention_span
    marked = f"{text[:start]} [MENTION] {text[start:end]} [/MENTION] {text[end:]}"
    return encoder.encode([marked], normalize_embeddings=True)[0]

def embed_entity(entity_id, description):
    return encoder.encode([f"{entity_id}: {description}"], normalize_embeddings=True)[0]
```

索引建立时, प्रत्येक ज्ञान库实体只嵌入一次――查询时,将提及与上下文嵌入一次,与候选池做点积,选择最大值――

### 步骤 4: उत्पन्न式实体链接(概念)

GENRE 逐字符解码实体的维基百科 标题──约束解码(见第 20 课) सुनिश्चित करें कि केवल वैध शीर्षक ही आउटपुट हों,并与知识库支持的前树紧密集成──现代衍生方案是REL-GEN,以及使用结构化输出的LLM 提示式实体链接──

```python
prompt = f"""Text: {text}
Mention: {mention}
List the best Wikipedia title for this mention.
Respond with JSON: {{"title": "..."}}"""
```

结合允许列表 `choice`), यह 2026 के सबसे सरल उपलब्ध भौतिक कनेक्शन है।

### चरण 5: एआईडीए-सीओएनएलएल पर मूल्यांकन

AIDA-CoNLL एक मानक भौतिक लिंक आधार है, जिसमें 1,393 篇 Reuters 文章、34k 个提及和 विकिपीडिया 实体──报告知识库内准确率(`P@1`) ज्ञान भंडार के बाहर एनआईएल 检出率──

## 陷(फंदा)

- **NIL 处理。**कुछ टिचर्स ज्ञान के भंडार में नहीं हैं, जैसे कि नए उभरते वस्तुएँ  अज्ञात व्यक्तिएँ प्रणाली को NIL का अनुमान लगाना चाहिए, न कि वस्तुओं का अनुमान लगाना चाहिए, और इसे अलग से मापना चाहिए
- **提及边界错误（Mention Boundary Errors）。**उपरोक्त NER 漏掉部分段, उदाहरण के लिए Bank of America केवल Bank के लिए चिह्नित है, भौतिक लिंक कॉलिंग दर को कम करेगा
- **流行度偏差（Popularity Bias）。**训练后的系统过度预测高频实体──机器学习论文中Michael I. Jordan经常被链接到篮球运动员约旦──
- **跨语言实体链接（Cross-Lingual EL）。**इसे अंग्रेजी विकिपीडिया में प्रदर्शित करने के लिए एक बहुभाषी एडिटर या अनुवाद चरण की आवश्यकता है।
- **知识库陈旧（KB Staleness）。**नई कंपनी, घटना और व्यक्ति पिछले साल के विकिपीडिया 转储中.

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

| 场景 | 选择 |
|-----------|------|
| 通用英语 + Wikipedia | BLINK 或 REL |
| 跨语言，知识库为 Wikipedia | mGENRE |
| 适合 LLM，每天提及量少 | 给 Claude/GPT-4 提供候选列表 + 约束 JSON |
| 医疗、法律等领域知识库 | 自定义 BERT，结合知识库感知检索，并在领域 AIDA 风格数据集上微调 |
| 极低延迟 | 仅精确匹配先验（Milne-Witten 基线） |
| 研究最佳水平 | GENRE / ExtEnD / 生成式 LLM-EL |

2026 साल उत्पादन मोड:एनईआर → 共指消解 → प्रत्येक提及做实体链接 → प्रत्येक 归并为一个规范实体──输出是文档中每个实体一个知识库 ID,而不是每提及一个──

## 交付成果(जहाज यह)

保存为 `outputs/skill-entity-linker.md`:

```markdown
---
name: entity-linker
description: 设计实体链接流水线，包括知识库、候选生成器、消歧器与评估。
version: 1.0.0
phase: 5
lesson: 25
tags: [nlp, entity-linking, knowledge-graph]
---

给定用例（领域知识库、语言、处理量、延迟预算），输出：

1. 知识库（Knowledge Base）。Wikidata、Wikipedia 或自定义知识库，注明版本日期和刷新周期。
2. 候选生成器（Candidate Generator）。别名索引、嵌入或混合，给出目标提及 recall @ K。
3. 消歧器（Disambiguator）。先验 + 上下文、基于嵌入、生成式或 LLM 提示式。
4. NIL 策略。最高分阈值、分类器或显式 NIL 候选。
5. 评估（Evaluation）。留出集提及 recall @ 30、top-1 准确率和 NIL 检测 F1。

拒绝没有提及召回率基线的实体链接流水线；不知道候选生成是否找出正确实体，就无法评估消歧器。拒绝未将输出约束为有效知识库 ID 的 LLM 提示式实体链接流水线。对于流行度偏差影响少数实体（例如同名冲突），却没有进行领域微调的系统，提出警示。
```

## 练习(अनुশীলन)

1. **简单。**‡ पेरिस ‡ जॉर्डन ‡ एप्पल ‡ आदि ‡ 10 ‡ मतभेद`code/main.py`                                                                                                                                                                                                                                                              
2. **中等。**प्रयोग वाक्य ट्रांसफार्मर 编码 50 个歧义提及,并嵌入每个候选人描述──比较嵌入消歧与 जैकार्ड 上下文重叠──
3. **困难。** 1k  भौतिक क्षेत्र के ज्ञान भंडार का निर्माण, जैसे कंपनी के कर्मचारी और उत्पाद―, अंत से अंत तक NER +  भौतिक लिंक को प्राप्त करना, 100                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 实体链接（Entity Linking，EL） | 链接到 Wikipedia | 将提及映射到唯一知识库条目。 |
| 候选生成（Candidate Generation） | 可能是谁？ | 为提及返回合理知识库条目的短名单。 |
| 消歧（Disambiguation） | 选对的那个 | 使用上下文为候选评分，选取胜者。 |
| 别名索引（Alias Index） | 查询表 | 从表层形式映射到候选实体。 |
| NIL | 不在知识库 | 显式预测没有匹配的知识库条目。 |
| KB | 知识库（Knowledge Base） | Wikidata、Wikipedia、DBpedia 或领域知识库。 |
| AIDA-CoNLL | 那个基准 | 带标准实体链接的 1,393 篇 Reuters 文章。 |

## 延伸阅读( आगे पढ़ना)

- [Milne、Witten（2008）：学习与 Wikipedia 链接（Learning to Link with Wikipedia）](https://researchcommons.waikato.ac.nz/entities/publication/b9a0b520-abc5-47c5-a86a-da6c579893ab): बुनियादी पूर्व प्रयोग + 上下文方法──
- [Wu 等（2020）：通过稠密实体检索进行零样本实体链接（Zero-shot Entity Linking with Dense Entity Retrieval，BLINK）](https://arxiv.org/abs/1911.03814): आधारित एम्बेड मुख्य शक्ति विधि
- [De Cao 等（2021）：自回归实体检索（Autoregressive Entity Retrieval，GENRE）](https://arxiv.org/abs/2010.00904): प्रयोग के द्वारा संश्लेषण का निर्माण
- [Hoffart 等（2011）：文本命名实体的稳健消歧（Robust Disambiguation of Named Entities in Text，AIDA）](https://www.aclweb.org/anthology/D11-1072.pdf):基准论文──
- [REL：站在巨人肩膀上的实体链接器（An Entity Linker Standing on the Shoulders of Giants，2020）](https://arxiv.org/abs/2006.01969): खुला उत्पादन तकनीक──
