# 问答系统(أنظمة الإجابة على الأسئلة)

> ثلاثة أنظمة شكلت الردود الحديثة: الاستخراجية البحث عن التنقل، والبحثية زيادة على أساس المستندات، والإنتاجية الناتجة الإجابة.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 11（机器翻译，Machine Translation），阶段 5 · 10（注意力机制，Attention Mechanism）
**Time:** ~75 分钟

## مشكلة (المشكلة)

المستخدم输入متى أطلق أول جهاز آي فون؟(أول إصدار آي فون 何时上市؟) ، توقع الحصول عليه 29 يونيو 2007(((29 يونيو 2007)  ليس تاريخ Apple طويل جداً ومتنوعاً، ولا تقع عكس هذا

في العقد الماضي كان هناك ثلاث فئات من المباني

- **抽取式问答（Extractive QA）。**المشكلة المحددة ومعرفة المكونة من الجوابات، والبحث عن المقطع في الجوابات عبر القاعدة.
- **开放域问答（Open-domain QA）。**لا توفر المقطع، أولاً التحقق من المقطع، أو إعادة التقاط أو إنتاج الإجابة.
- **生成式或闭卷问答（Generative / Closed-book QA）。**                                                                                                                                                                                                                                                              

2026 سنة الاتجاه هو مزيج: فصول قليلة من أفضل الاختبارات، وإعادة التنبؤات إنتاج النموذج بناء على ذلك.

## مفهوم (المفهوم)

![问答架构：抽取式、检索增强式、生成式](../assets/qa.svg)

**抽取式（Extractive）。**استخدام BERT عائلة Transformer  المشترك في التعديل والتحول، تدريب اثنين من الرئيسية التنبؤات الإجابة عن البداية والانتهاء من الكلمات المؤشر، الخسارة هي الصفحة الفعالة على موقعها.

**检索增强式（Retrieval-augmented，RAG）。**分两阶段:检索器(Retriever) أولاً من قاعدة المعلومات`k`个段落,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器, 阅读器, 阅读器, 阅读器, 阅读器, 阅读器, 阅读器, 阅读者

**生成式（Generative）。**仅解码器 LLM(GPT、Claude、Llama) من الاختبار الرد، بدون دراسة الخطوات.

```figure
qa-span
```

## 动手实现(بنيها)

### 步骤 1: باستخدام نموذج التدريب المسبق做抽取式问答(الامتحانات الاستثمارية مع نموذج متدرب مسبق)

```python
from transformers import pipeline

qa = pipeline("question-answering", model="deepset/roberta-base-squad2")

passage = (
    "Apple Inc. released the first iPhone on June 29, 2007. "
    "The device was announced by Steve Jobs at Macworld in January 2007."
)
question = "When was the first iPhone released?"

answer = qa(question=question, context=passage)
print(answer)
```

```python
{'score': 0.98, 'start': 57, 'end': 70, 'answer': 'June 29, 2007'}
```

`deepset/roberta-base-squad2`في المحتويات لا يمكن الإجابة على الأسئلة SQuAD 2.0 上訓練.`question-answering`流水线仍返回最高分跨度,* لن* يعود إلى空答案──要显然支持无答案,调用时传入 `handle_impossible_answer=True`بعد ذلك فقط عدد الجوابات الفارغة يفوق كل عدد الجوابات عبر الدرجة عندما يعودون إلى الجوابات الفارغة.`score`字段。

### الخطوة الثانية: عملية تحديد النفط

```python
from sentence_transformers import SentenceTransformer
import numpy as np

encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

corpus = [
    "Apple Inc. released the first iPhone on June 29, 2007.",
    "Macworld 2007 featured the iPhone announcement by Steve Jobs.",
    "Android launched in 2008 as Google's mobile operating system.",
    "The first iPod was released in 2001.",
]
corpus_embeddings = encoder.encode(corpus, normalize_embeddings=True)


def retrieve(question, top_k=2):
    q_emb = encoder.encode([question], normalize_embeddings=True)
    sims = (corpus_embeddings @ q_emb.T).squeeze()
    order = np.argsort(-sims)[:top_k]
    return [corpus[i] for i in order]


def answer(question):
    passages = retrieve(question, top_k=2)
    combined = " ".join(passages)
    return qa(question=question, context=combined)


print(answer("When was the first iPhone released?"))
```

هذا هو المرحلة الثانية من المرحلة المائية.

### 步骤 3:结合 RAG 的生成(الإنتاج مع RAG)

```python
def rag_generate(question, llm):
    passages = retrieve(question, top_k=3)
    prompt = f"""Context:
{chr(10).join('- ' + p for p in passages)}

Question: {question}

Answer using only the context above. If the context does not contain the answer, say "I don't know."
"""
    return llm(prompt)
```

提示模式很重要──明确要求模型以给定上下文为依据,信息不足时回答I don't know(我不知道),相比简单提示可降低 40-60%的幻觉率──更复杂模式加入引用、置信分数和结构化提取──

### 步骤 4:贴近现实评估 (تقييم يعكس العالم الحقيقي)

SQUAD استخدام**精确匹配（Exact Match，EM）**和**词元级 F1（Token-level F1）** EM في التوطين بعد مطابقة صارمة، الخطوة هي تحول小写、去标点、去冠词, أو مطابقة كاملة, أو الحصول على零分。 F1 根据预测与参考的词元重叠计算,给予部分分数──都会低估释义改写:29 يونيو 2007和29 يونيو 2007 EM عادة 0، لأن أشكال الأرقام الأولية لا يمكن توحيدها، ولكن الكلمات المتكاملة لا تزال يمكن أن تجلب أعلى F1──

生产问答应评估:

- **答案准确率（Answer accuracy）。**من قبل LLM أو الحكم الإصطناعي، لأن العلامات لا يمكن أن تلتقط
- **引用准确率（Citation accuracy）。**引用段落是否实际支持答案?可通过生成引用与检索段落之间的字符串匹配自动检查,做法简单――
- **拒答校准（Refusal calibration）。**答案不在检索段落中时,系统能否正确说我不知道?测量错误自信率──
- **检索召回率（Retrieval recall）。**评估阅读器前,先测检索器 هل سيكون صحيح段落纳入前 `k`个结果, قارئ لا يستطيع تعويض غياب المقطع

### RAGAS:2026 年生产评估框架(RAGAS)

`RAGAS`专为RAG 系统设计,是2026年交付默认框架,无需标准参考即可对四维度评分:

- **忠实性（Faithfulness）。**هل كل بيان من المعلومات المقدمة من المعلومات؟
- **答案相关性（Answer relevance）。**هل الرد على المشكلة؟ من الرد على المشكلة التي تخلق فكرة وهمية، ومقارنة مع المشكلة الفعلية.
- **上下文精确率（Context precision）。**检索块中实际相关比例──低精确率 يعني المزيد من الضوضاء في النقاط──
- **上下文召回率（Context recall）。**هل النتائج المطلوبة تحتوي على جميع المعلومات الضرورية؟

无参考评分让你无需整理标准答案,就能评估真实生产流量──对精确匹配无用的开放式问题,再叠加LLM 评审(LLM-as-judge)──

`pip install ragas` إدخال المفتش والقراء، كل استفسار يحصل على أربع مقياس، مقابل إعادة الإعلانات

## 实际应用(استعمل ذلك)

2026 年技术:

| 用例 | 推荐 |
|---------|-------------|
| 给定段落，寻找答案跨度 | `deepset/roberta-base-squad2` |
| 固定语料库，不接受闭卷作答 | RAG：稠密检索器 + LLM 阅读器 |
| 文档存储上的实时问答 | RAG 加混合检索器（BM25 + 稠密）与重排器，见第 14 课 |
| 对话式问答，包含追问 | LLM 带对话历史，每轮结合 RAG |
| 高事实性、受监管领域 | 从权威语料抽取，绝不单独使用生成式 |

لم تعد الاختيارات المنتشرة في عام 2026 منتشرة، لأن RAG يمكن أن تغطي المزيد من الحالات في مجال الجامعة العليا. ولكن في أدوات القانون والتنظيم والمراجعة التي يجب أن تكون محذوفة بالكلمة، لا تزال تستخدم في التسليم.

## 交付成果(شحن ذلك)

保存为 `outputs/skill-qa-architect.md`:

```markdown
---
name: qa-architect
description: 选择问答（QA）架构、检索策略与评估计划。
version: 1.0.0
phase: 5
lesson: 13
tags: [nlp, qa, rag]
---

根据需求（语料库规模、问题类型、事实性约束、延迟预算），输出：

1. 架构：抽取式、带抽取式阅读器的 RAG、带生成式阅读器的 RAG，或闭卷 LLM，用一句话说明原因。
2. 检索器：无、BM25、稠密检索（给出编码器名称）或混合。
3. 阅读器：SQuAD 微调模型、明确名称的 LLM，或“领域微调的 DistilBERT”。
4. 评估：抽取式基准用 EM + F1；生产用答案准确率、引用准确率、拒答校准。说明测什么、如何测。

对监管或合规敏感问题，拒绝闭卷 LLM 回答。拒绝没有检索召回基线的 QA 系统，因为不知道检索器是否找到了正确段落，就无法评估阅读器。指出需要多跳推理（Multi-hop reasoning）的问题，应使用 HotpotQA 训练系统等专用多跳检索器。
```

## 练习(تمارين)

1. **简单。**في 10 段落 على ويكيبيديا بنيت على المذكورة أعلاه SQuAD 抽取流水线,手写 10 问题,测量正确答案比例──若段落与问题质量良好,应有 7-9 问题正确──
2. **中等。**添加拒答分类器──最高检索分数低于值,例如余弦相似度 0.3 时,返回我不知道,不调用阅读器──在留出集上调节值──
3. **困难。**في مجموعة من المواد المختلفة من 10,000 篇 وثائق، تم بناء RAG، لتحقيق BM25 + 密检索 من الاختبار المختلط، ومستخدمة الاختبار الاختبار المختلط، انظر المادة 14 课── قياس معدل تحديد الإجابة لخطوات غير مختلطة، سجّل النوع الأكبر من المشكلة.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式问答（Extractive QA） | 找答案跨度 | 预测给定段落内答案的起止索引。 |
| 开放域问答（Open-domain QA） | 语料库上的问答 | 不给定段落，必须先检索再作答。 |
| 检索增强生成（RAG） | 先检索再生成 | 检索增强生成，由检索器与阅读器组成流水线。 |
| SQuAD | 经典基准 | Stanford 问答数据集（Stanford Question Answering Dataset），使用 EM + F1 指标。 |
| 幻觉（Hallucination） | 编造答案 | 阅读器输出没有检索上下文支持。 |
| 拒答校准（Refusal calibration） | 知道何时不作答 | 无法回答时，系统正确地说“我不知道”。 |

## 延伸阅读(تعالي القراءة)

- [Rajpurkar 等（2016）：SQuAD，用于文本机器理解的 100,000+ 个问题（100,000+ Questions for Machine Comprehension of Text）](https://arxiv.org/abs/1606.05250):基准论文。
- [Karpukhin 等（2020）：开放域问答的稠密段落检索（Dense Passage Retrieval for Open-Domain QA）](https://arxiv.org/abs/2004.04906):DPR، كلاسيكي QA 密检索器──
- [Lewis 等（2020）：知识密集型 NLP 任务的检索增强生成（Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks）](https://arxiv.org/abs/2005.11401):命名 RAG 的论文──
- [Gao 等（2023）：大语言模型的检索增强生成综述（Retrieval-Augmented Generation for Large Language Models: A Survey）](https://arxiv.org/abs/2312.10997):全面的RAG 综述──
