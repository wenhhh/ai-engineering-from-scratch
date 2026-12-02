# 问答系统(سازه های پاسخ دادن به سوالات)

> سه نوع سیستم به شکل سوال و جواب مدرن شکل داده اند: استخراج به دنبال مسافت، بازرسی به دنبال افزایش به دلیل مستند، تولید به جواب.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 11（机器翻译，Machine Translation），阶段 5 · 10（注意力机制，Attention Mechanism）
**Time:** ~75 分钟

## 问题(مشکل)

user输入 اولین آیفون چه زمانی عرضه شد؟(پیدام آیفون 何时上市?), انتظار می رود که به بازار برسد29 ژوئن 2007(((29 ژوئن 2007) 😇

در دهه گذشته سه نوع معماری وجود داشته است.

- **抽取式问答（Extractive QA）。**                                                                                                                                                                                                                                                              
- **开放域问答（Open-domain QA）。**                                                                                                                                                                                                                                                              
- **生成式或闭卷问答（Generative / Closed-book QA）。**مدل زبان: از parameter یادگاری (پاسخ: نمی کند بررسی کند، کمترین دقت دارد، کمترین اطمینان دارد)

در سال 2026، روند این است که چند بخش از بهترین بخش های بررسی، تکرار و تکرار تولید مدل به عنوان آنها را به عنوان یک پاسخ.

## مفهوم

![问答架构：抽取式、检索增强式、生成式](../assets/qa.svg)

**抽取式（Extractive）。**استفاده از BERT خانواده Transformer  مشترک کدگذاری سوال و بخش، آموزش دو عنوان پیش بینی پاسخ شروع و پایان کلمه شاخص، از دست دادن در محل موثر است صفره──输出 در بخش است عرض.

**检索增强式（Retrieval-augmented，RAG）。**分两阶段:检索器(Retriever) ابتدا از زبان مواد库找出前 `k`个段落,阅读器,读者), 可以是抽取式或生成式,再使用这些段落产出答案;; 分裂让两者能独立训练与评估,现代RAG 常在中间加重排器,Renanker);;

**生成式（Generative）。**仅解码器 LLM(GPT、Claude、Llama) از یادگیری وزن پاسخ, بدون بررسی مراحل.

```figure
qa-span
```

## 动手实现(بنیادش کنید)

### 步骤 1: با استفاده از مدل پیش تربیتی做抽取式问答(QA استخراج با مدل پیش تربیتی)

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

`deepset/roberta-base-squad2`در در شامل سوالات پاسخ ناپذیر SQuAD 2.0 上练――默认情况下, حتی مدل空答案分数胜出,`question-answering`流水线 هنوز به بالاترین分跨度 برمی گردد,* نمی*درداره به طور خودکار به空答案―― باید آشکارا حمایت无答案,调用时传入 `handle_impossible_answer=True`بعد فقط تعداد پاسخ های خالی از همه پاسخ های فراگیر بیشتر است تا زمانی که به پاسخ های خالی برگردد.`score`字段。

### 步骤 2:检索增强流水线示意(یک لوله افزایش یافته با بازیافت)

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

این دو مرحله جریان آب است. 密检索器 (Dense retriever,Sentence-BERT) بر اساس معنای مشابهی برای پیدا کردن بخش مرتبط، استخراج به صورت خواننده (RoBERTa-SquAD) از بهترین بخش از拼接 برای پیدا کردن پاسخ در میان بخش های مختلف.

### 步骤 3:结合 RAG 的生成(Generative با RAG)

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

提示模式 مهم است. 提示模式 مهم است. 提示模式 مهم است. 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示模式: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 提示: 引用: 引用: 引用: 引用: 引用: 引用: 引用: 引用: 引用:      引用:                                                                                              

### 步骤 4:贴近现实的评估 (معرفتی که دنیای واقعی را منعکس می کند)

SQUAD استفاده**精确匹配（Exact Match，EM）**和**词元级 F1（Token-level F1）** EM در پس از احداث، مرحله ای است که به طور کامل مطابقت داشته باشد، یا به طور کامل مطابقت داشته باشد، یا به طور کامل مطابقت داشته باشد. F1 بر اساس پیش بینی و ارجاع کلمات به طور کامل محاسبه می شود.

生产问答应评估:

- **答案准确率（Answer accuracy）。**توسط LLM یا قضاوت مصنوعی، چون شاخص نمی تواند مفهوم را درک کند.
- **引用准确率（Citation accuracy）。**引用段落是否实际支持答案? 引用段落与检索段落之间的字符串匹配自动检查,做法简单――
- **拒答校准（Refusal calibration）。**پاسخ در زمان بررسی نیست، سیستم می تواند درست بگوید 我不知道?
- **检索召回率（Retrieval recall）。** ارزیابی阅读器前,先测检索器 آیا می شود درست段落纳入前 `k`个结果,阅读器无法弥补缺失段落――

### RAGAS:2026 سال تولید ارزیابی چارچوب

`RAGAS`专为RAG 系统设计,是2026年交付默认框架,无需标准参考即可对四维度评分:

- **忠实性（Faithfulness）。**پاسخ هر اظهارات آیا از بررسی ها آمده است؟ با استفاده از مقادیر موجودی از نظر زبان طبیعی (NLI) ، شاخص اصلی تصویر است.
- **答案相关性（Answer relevance）。**پاسخ سوال است؟ از پاسخ سوال تولید شده فکرکردن سوال، دوباره با سوال واقعی مقایسه کنید.
- **上下文精确率（Context precision）。**检索块中实际相关比例──低精确率意味着提示中噪声多──
- **上下文召回率（Context recall）。**检索结果是否包含所有必需信息?

无参考评分让你无需整理标准答案,就能评估真实生产流量――对精确匹配无用开放式问题,再叠加 LLM 评审(LLM-as-judge) ――

`pip install ragas` وارد دستگاه جستجوگر و خواننده شوید، هر جستجو چهار دسته از اطلاعات را دریافت کنید،

## 实际应用(استفاده کنید)

سال ۲۰۲۶:

| 用例 | 推荐 |
|---------|-------------|
| 给定段落，寻找答案跨度 | `deepset/roberta-base-squad2` |
| 固定语料库，不接受闭卷作答 | RAG：稠密检索器 + LLM 阅读器 |
| 文档存储上的实时问答 | RAG 加混合检索器（BM25 + 稠密）与重排器，见第 14 课 |
| 对话式问答，包含追问 | LLM 带对话历史，每轮结合 RAG |
| 高事实性、受监管领域 | 从权威语料抽取，绝不单独使用生成式 |

در سال 2026، سوالات و پاسخ های انتخابی دیگر محبوب نیستند، زیرا RAG LLM می تواند موارد بیشتری را پوشش دهد. اما در تحقیقات قانونی، مقررات و مقررات مورد استفاده در ابزار بازرسی، هنوز هم برای تحویل استفاده می شود.

## 交付成果(باده اش)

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

## تمرینات

1. **简单。**در 10 بخش ویکی پدیا 段落 بنا شده در بالا SQuAD 抽取流水线, دست نوشته 10 سوال, اندازه گیری صحیح پاسخ تناسب.
2. **中等。**添加拒答分类器──最高检索分数低于值,例如余弦相似度 0.3 时,返回我不知道,不调用阅读器──在留出集上调节值──
3. **困难。**در خود انتخاب شده 10،000 مقاله مستند در پایگاه های زبان سازی RAG ساخت، انجام BM25 افزایش یافته بررسی ترکیبی، و استفاده از倒数排名融合 (RRF) ترکیب، ببینید 14 课―― اندازه گیری دارای بدون مراحل مخلوط پاسخ دقت نرخ، ثبت بیشترین سود از نوع سوالات――

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式问答（Extractive QA） | 找答案跨度 | 预测给定段落内答案的起止索引。 |
| 开放域问答（Open-domain QA） | 语料库上的问答 | 不给定段落，必须先检索再作答。 |
| 检索增强生成（RAG） | 先检索再生成 | 检索增强生成，由检索器与阅读器组成流水线。 |
| SQuAD | 经典基准 | Stanford 问答数据集（Stanford Question Answering Dataset），使用 EM + F1 指标。 |
| 幻觉（Hallucination） | 编造答案 | 阅读器输出没有检索上下文支持。 |
| 拒答校准（Refusal calibration） | 知道何时不作答 | 无法回答时，系统正确地说“我不知道”。 |

## 延伸阅读( ادامه مطلب)

- [Rajpurkar 等（2016）：SQuAD，用于文本机器理解的 100,000+ 个问题（100,000+ Questions for Machine Comprehension of Text）](https://arxiv.org/abs/1606.05250):基准论文
- [Karpukhin 等（2020）：开放域问答的稠密段落检索（Dense Passage Retrieval for Open-Domain QA）](https://arxiv.org/abs/2004.04906):DPR، کلاسک QA 密检索器──
- [Lewis 等（2020）：知识密集型 NLP 任务的检索增强生成（Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks）](https://arxiv.org/abs/2005.11401): نامگذاری RAG 的论文──
- [Gao 等（2023）：大语言模型的检索增强生成综述（Retrieval-Augmented Generation for Large Language Models: A Survey）](https://arxiv.org/abs/2312.10997): جامع RAG 综述──
