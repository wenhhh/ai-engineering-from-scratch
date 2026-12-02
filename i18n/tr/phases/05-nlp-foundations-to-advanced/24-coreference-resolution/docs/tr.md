# 共指消解(Koreferans Kararı)

> Doktor öğle yemeği yiyor. Kimseye isim verilmedi. Kim olduğunu anlamaya karar verildi.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 06（命名实体识别 NER）、阶段 5 · 07（词性与句法分析 POS & Parsing）
**Time:** 约 60 分钟

## 问题(Problem)

Bir 300 kelime makalesinden Apple Inc. hakkında tüm önerileri çıkarmak kolay, bu şirketin Cupertino'nun teknoloji devleri  veya İşleri  şirketlerini  yazmak zor.

共指消解将指向同一现实实实体的所有表达链接为一个──它连接表层 NLP (NER,句法分析) 和下游语义任务 (信息抽取 IE,问答, QA,摘要,知识图谱 KG) ⋅

2026 yılında önemini:

- 摘要:CEO 宣布......与Tim Cook 宣布......相比,摘要应点明 CEO 姓名──
- 问答: 她给谁打电话? 需要解析她──
- 信息抽取:知识图谱将PER1 创立 Apple和就业 创立 Apple列为独立条目是不正确的──
- Çok sayıda dosya bilgi çekim: 合并不同文章中关于同一事件的提及,就是跨文档共指──

## 概念(Konsep)

![共指聚类：提及 → 实体](../assets/coref.svg)

**任务（Task）。**输入一篇文档,输出提及片段的聚类,每个对应一个实体――

**提及类型（Mention Types）。**

- **命名实体（Named Entity）。**Tim Cook.
- **名词性提及（Nominal）。**Şirketin CEO'su:
- **代词性提及（Pronominal）。**- Onu görüyor musun?
- **同位语（Appositive）。**Apple'ın CEO'su Tim Cook.

**架构（Architectures）。**

1. **规则方法（Rule-Based，Hobbs，1978）。**Bu nedenle, bu konularda, sözcüklerin birbiriyle bağlantılı olarak, bir diğer sözcüklerin de birbiriyle bağlantılı olarak, bir diğer sözcüklerin de birbiriyle bağlantılı olarak, bir diğer sözcüklerin de birbiriyle bağlantılı olarak, bir diğer sözcüklerin de birbiriyle bağlantılı olarak, bir diğer sözcüklerin de birbiriyle bağlantılı olarak, bir diğer sözcüklerin de birbiriyle bağlantılı olarak, bir diğer sözcüklerin de birbiriyle bağlantılı olarak, bir diğer sözcüklerin de birbiriyle bağlantılı olarak, bir diğer sözcüklerin de birbiriyle bağlantılı olarak, bir diğer sözcüklerin de bir diğerine bağlantılı olarak, bir diğer sözcüklerin de bir diğerine bağlantısı yoktur.
2. **提及对分类器（Mention-Pair Classifier）。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $(m_i, m_j)$预测是否共指,再通过传递闭包聚类,是2016年前的标准──
3. **提及排序（Mention-Ranking）。**Her bir 提及 için, 排序候选先行词,包括无先行词,选择最高项──
4. **基于片段的端到端方法（Span-Based End-to-End，Lee 等，2017）。**Transformer 编码器,枚举长度上限内的所有候选片段,预测提及分数及各片段的先行词概率,再贪心聚类,是现代默认方案──
5. **生成式方法（Generative，2024 年起）。**提示 LLM:列出文本中每个代词及其先行词──简单情况表现良好,长文档和罕见指称对象仍困难──

**评估指标（Evaluation Metrics）。**5 standart göstergesi vardır:MUC、B3、CEAF、BLANC、LEA, çünkü bir tek gösterge bile bir toplama kalitesini tam olarak yansıtabilecek değildir.

**已知难例（Known Hard Cases）。**

- 定指描述指向数页前引入的实体──
- 桥接照应(Bridging Anaphora), örneğin 车轮指向之前提到的汽车──
- Çinçe ve Japonca dillerinde sıfır anforası
- 后指(Cataphora),代词出现在指称对象之前:当**她**İçeri gel, Mary gülümsemiş.

```figure
coref-links
```

## 动手实现(Build It)

### 步骤 1:预训练神经共指模型 (SPACE-eksperimental)

```python
import spacy
nlp = spacy.load("en_coreference_web_trf")   # experimental model
doc = nlp("Apple announced new products. The company said it would ship them soon.")
for cluster in doc._.coref_clusters:
    print(cluster, "->", [m.text for m in cluster])
```

Daha uzun bir kayıtta, elde edebilirsiniz:
-  1: [Apple, The company, it],即 Apple、该公司、它──
-  2: [yeni ürünler, onlar],即新产品、它们──

### 步骤 2: kurallara dayalı代词消解器(教学)

Sadece standartların gerçekleşmesine bağlıdır.`code/main.py`- ...

1. 提取提及:命名实体 (name: 首字母大写片段) 代词 (name: 首字母大写片段) 代词 (name: 首字母大写片段) 代词 (name: 首字母大写片段) 代词 (name: 首字母大写片段) 代词 (name: 首字母大写片段) 代词 (name: 代词) 字典查询) 定指描述 (name: 首字母大写片段) 代词 (name: 首字母大写片段) 代词 (name: 字典查询) 定指描述)                      
2. Her bir sözcük için, önce K 个提及, aşağıdaki faktörlere göre değerlendirilir:
   - Seks别与数                                                                                                                                                                                                                                                             
   - Yeni yakınlık (越近越優先)
   - 句法角色(偏好主语)
3. En yüksek öncü kelime.

Sinir modelleriyle rekabet edemez, ancak arama alanını ve son modelin yapılması gereken kararları gösterir.

### 3 adım: LLM kullanmak  ortak bir çözüm

```python
prompt = f"""Text: {text}

List every pronoun and noun phrase that refers to a person or company.
Cluster them by what they refer to. Output JSON:
[{{"entity": "Apple", "mentions": ["Apple", "the company", "it"]}}, ...]
"""
```

Dikkat iki türlü başarısızlık modeli. Öncelikle, LLM  aşırı birleşim, örneğin iki farklı kişinin him ve her 合并 için yönlendirecektir.

### 步骤 4: değerlendirme

标准 conll-2012 脚本计算 MUC、B3、CEAF-φ4 并报告平均值──内部评估可先在标签测试集上测量片段级精确率和召回率,再添提及链接 F1──

## Tuzaklar

- **单例膨胀（Singleton Explosion）。**Bazı sistemler her bir referansı bağımsız olarak rapor eder.
- **长上下文中的代词。**文档超过2000 词元时,效果下降约15 F1,需谨慎分块──
- **性别假设（Gender Assumptions）。**硬编码性别规则在非二元性别指称对象、组织,动物上失效──使用学习模型或中性评分──
- **LLM 在长文档上漂移。**单次 API 调用不可靠聚类跨50多段落的提及──使用滑动窗口加合并──

## 实际应用(Use It)

2026 yılının teknolojisi:

| 场景 | 选择 |
|-----------|------|
| 英语，单文档 | `en_coreference_web_trf`（spaCy-experimental）或 AllenNLP 神经共指 |
| 多语言 | 在 OntoNotes 或 Multilingual CoNLL 上训练的 SpanBERT / XLM-R |
| 跨文档事件共指 | 专用端到端模型（2025–2026 最佳水平） |
| 快速 LLM 基线 | GPT-4o / Claude + 结构化输出共指提示词 |
| 生产对话系统 | 规则回退 + 神经主模型 + 关键槽位人工复核 |

2026 yılının üst çizginin bütünleşme modeli: önce NER yürütülür, yeniden yürütülür, yeniden birleştirilür, birleştirilür ve birleştirilür.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-coref-picker.md`- ...

```markdown
---
name: coref-picker
description: 选择共指消解方法、评估计划与集成策略。
version: 1.0.0
phase: 5
lesson: 24
tags: [nlp, coref, information-extraction]
---

给定用例（单文档 / 多文档、领域、语言），输出：

1. 方法（Approach）。规则、神经片段模型、LLM 提示或混合，用一句话说明理由。
2. 模型（Model）。如果采用神经方法，指出具体检查点。
3. 集成（Integration）。操作顺序：分词 → NER → 共指消解 → 下游任务。
4. 评估（Evaluation）。留出集 CoNLL F1（MUC、B³、CEAF-φ4 平均值），以及 20 篇文档的人工簇复核。

文档超过 2,000 词元且没有滑动窗口合并时，拒绝仅用 LLM 共指消解。拒绝没有提及级精确率与召回率报告的共指流水线。对将性别启发式系统部署在人口特征多样文本中的方案提出警示。
```

## 练习(Eğitimler)

1. **简单。**5 kişilik inşaat aşamasında çalışmak`code/main.py`İçeride kuralları gidermek için,
2. **中等。**Gazete makalesinde ön eğitim sinir ortaklık modeli kullanılarak kendi işçi işaretleriyle karşılaştırılmalı.
3. **困难。**构建共指增强 NER 流水线:先 NER,再通过共指合并──在 100 篇文章上测量对纯 NER 的实体覆盖率提升──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 提及（Mention） | 一次指称 | 指向实体的文本片段，如名称、代词、名词短语。 |
| 先行词（Antecedent） | “它”指什么 | 与后面提及共指的更早提及。 |
| 簇（Cluster） | 实体的各次提及 | 全部指向同一个现实实体的提及集合。 |
| 回指（Anaphora） | 向后回溯指称 | 后面的提及指向前面的提及，例如“他” → “John”。 |
| 后指（Cataphora） | 向前指称 | 前面的提及指向后面的提及，例如“当他到达时，John……”。 |
| 桥接（Bridging） | 隐含指称 | “我买了一辆车。车轮很差。”指的是那辆车的车轮。 |
| CoNLL F1 | 排行榜上的数字 | MUC、B³、CEAF-φ4 的 F1 分数平均值。 |

## 延伸阅读(Daha Fazla Okumak)

- [Jurafsky 与 Martin，SLP3 第 26 章：共指消解与实体链接（Coreference Resolution and Entity Linking）](https://web.stanford.edu/~jurafsky/slp3/26.pdf)Klasik Öğretim Bölümü:
- [Lee 等（2017）：端到端神经共指消解（End-to-end Neural Coreference Resolution）](https://arxiv.org/abs/1707.07045)Bu bölümün sonuna kadar bir yöntemle.
- [Joshi 等（2020）：SpanBERT](https://arxiv.org/abs/1907.10529): Kömünötleşme ön eğitimini geliştirmek
- [Pradhan 等（2012）：CoNLL-2012 共享任务（Shared Task）](https://aclanthology.org/W12-4501/)Bu da bir şey.
- [Hobbs（1978）：代词指称消解（Resolving Pronoun References）](https://www.sciencedirect.com/science/article/pii/0024384178900064): kural yöntem klasik论文──
