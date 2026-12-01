# 问答系统(प्रश्न उत्तर प्रणाली)

> तीन प्रकार के प्रणालियों ने आधुनिक प्रश्नों का उत्तर दियाः खींचने के रूप में खोजें, खोज को बढ़ाएं, दस्तावेज के आधार पर, उत्पन्न करने के रूप में उत्तरों को उत्पन्न करें।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 11（机器翻译，Machine Translation），阶段 5 · 10（注意力机制，Attention Mechanism）
**Time:** ~75 分钟

## 问题(प्रश्न)

user输入पहला iPhone कब लॉन्च हुआ?(पहला iPhone 何時上市?), अपेक्षित प्राप्ति29 जून 2007((2007年6月29日) 

 पिछले दस वर्षों में तीन प्रकार के वास्तुकला से जुड़े प्रश्नों का उत्तर दिया गया है

- **抽取式问答（Extractive QA）。** निर्धारित प्रश्न एवं ज्ञात उत्तर युक्त खंड,  उत्तर के पार के प्रारंभ सूचकांक को खोजने के लिए 
- **开放域问答（Open-domain QA）。**                                                                                                                                                                                                                                                              
- **生成式或闭卷问答（Generative / Closed-book QA）。**大语言模型从参数记忆 (参数记忆) से पैरामेट्रिक स्मृति) उत्तर,不做检索――推理最快,事实可靠性最低――

2026 साल की प्रवृत्ति है मिश्रित: जांच के कुछ सर्वश्रेष्ठ खंड, पुनः सुझाव उत्पादन मॉडल उन्हें आधार पर जवाब देने के लिए।

## 概念(कन्सेप्ट)

![问答架构：抽取式、检索增强式、生成式](../assets/qa.svg)

**抽取式（Extractive）。**प्रयोग करें BERT परिवार ट्रांसफार्मर  संयुक्त कोड प्रश्न और खंड, प्रशिक्षण दो प्रमुख पूर्वानुमान उत्तर के प्रारंभ और अंत शब्द सूचकांक, हानि प्रभावी स्थिति पर चौराहे है ── आउटपुट खंड में चौड़ाई है ── इसका निर्माण निर्णय लेता है कि यह धारणा उत्पन्न नहीं करेगा, न ही खंड उत्तर का सामना कर सकता है ──

**检索增强式（Retrieval-augmented，RAG）。**分两阶段:检索器(Retriever) पहले से से语料库找出前 `k`个段落,阅读器, Reader), हो सकता है 抽取式或生成式, पुनः उपयोग इन段落产出答案──分分让两者能独立训练与评估,现代RAG 常在中间加重排器,Reranker)──

**生成式（Generative）。**仅解码器 LLM(GPT、Claude、Llama) से सीखने के अधिकार से उत्तर, बिना जांच के कदमों, 常识表现出色, दुर्लभ या नवीनतम तथ्यों पर हो सकता है गंभीर त्रुटि, 幻觉率 से  वास्तविकता में प्रेत प्रशिक्षण डेटा में होने की आवृत्ति नकारात्मक संबंधित है

```figure
qa-span
```

## 动手实现(यह निर्माण)

### 步骤 1: Using预训练模型做抽取式问答(पूर्व प्रशिक्षित मॉडल के साथ निष्कर्षण QA)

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

`deepset/roberta-base-squad2`SQuAD 2.0 पर अभ्यास में शामिल है, जिसमें कोई उत्तर नहीं है।`question-answering`流水线仍返回最高分跨度,*不会*自动返回空答案──要显然支持无答案,调用时传入 `handle_impossible_answer=True`, इसके बाद केवल रिक्त उत्तरों की संख्या सभी पारदर्शिता से अधिक होती है जब तक रिक्त उत्तरों को वापस नहीं लौटते हैं।`score`字段──

### 步骤 2:检索增强流水线示意(एक पुनर्प्राप्ति-वृद्धि पाइपलाइन)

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

यह दो चरणों में प्रवाह है। यह एक छोटे से भाषा के लिए उपयुक्त है। यदि एक मिलियन दस्तावेज हैं, तो इसे FAISS या एक स्टोरेज डेटाबेस का उपयोग करना चाहिए।

### 步骤 3:结合 RAG 的生成(RAG के साथ जनरेटिव)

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

提示模式 महत्वपूर्ण है── स्पष्ट रूप से मॉडल के लिए आवश्यक है, जानकारी की कमी के समय उत्तरI don't know((मुझे नहीं पता), सरल सुझाव के मुकाबले 40-60% की कल्पना दर को कम कर सकता है── अधिक जटिल मॉडल में शामिल होने के लिए संदर्भ                                                                                                                                                                                                                                  

### 步骤 4:贴近现实评估 (असली दुनिया को दर्शाता मूल्यांकन)

SQUAD उपयोग**精确匹配（Exact Match，EM）**和**词元级 F1（Token-level F1）**◦EM में पुनर्मिलन के बाद कठोर संगतता, चरण है转小写、去标点、去冠词, या पूर्ण संगतता, या प्राप्त零分。 F1 根据预测与参考的词元重叠计算,给予部分分数──都会低估释义改写:29 जून 2007与29 जून 2007 आम तौर पर EM 0 है, क्योंकि क्रम संख्या के रूप में पुनर्मिलन नहीं किया जा सकता है, लेकिन重叠词元 अभी भी उच्च F1 

生产问答应评估:

- **答案准确率（Answer accuracy）。**LLM या आर्टिफिशियल जजमेंट द्वारा, क्योंकि इंग्ज़ेंट नहीं पकड़ सकते हैं
- **引用准确率（Citation accuracy）。**引用段落是否实际支持答案? 引用和检索段落 के बीच字符串匹配自动检查,做法简单――
- **拒答校准（Refusal calibration）。**答案不检索段落中时,系统能否正确说我不知道?测量错误自信率──
- **检索召回率（Retrieval recall）。**评估阅读器前,先测检索器 क्या सही होगा段落纳入前 `k`个结果,阅读器无法弥补缺失段落──

### RAGAS:2026 साल उत्पादन मूल्यांकन ढांचा (Ragas)

`RAGAS`专为RAG 系统设计,是2026年交付默认框架,无需标准参考即可对四维度评分:

- **忠实性（Faithfulness）。**答案 प्रत्येक कथन क्या यह जांच से आया है?
- **答案相关性（Answer relevance）。**答案是否回应问题? उत्तर से उत्पन्न假想问题, पुनः वास्तविक प्रश्न से तुलना करें
- **上下文精确率（Context precision）。**检索块中实际相关比例──低精确率 मतलब सुझाव में शोर अधिक──
- **上下文召回率（Context recall）。**检索结果是否包含所有必需信息? निम्न पुनः प्राप्ति दर का अर्थ है कि पाठक असफल हो गया है。

无参考评分让你无需整理标准答案,就能评估真实生产流量──对精确匹配无用的开放式问题,再叠加LLM 评审(LLM-as-judge)──

`pip install ragas`️ जांचकर्ता और पाठक से जुड़े, प्रत्येक जांच को चार अंक प्राप्त होते हैं,

## 实际应用(इसे उपयोग करें)

2026 साल तकनीकी:

| 用例 | 推荐 |
|---------|-------------|
| 给定段落，寻找答案跨度 | `deepset/roberta-base-squad2` |
| 固定语料库，不接受闭卷作答 | RAG：稠密检索器 + LLM 阅读器 |
| 文档存储上的实时问答 | RAG 加混合检索器（BM25 + 稠密）与重排器，见第 14 课 |
| 对话式问答，包含追问 | LLM 带对话历史，每轮结合 RAG |
| 高事实性、受监管领域 | 从权威语料抽取，绝不单独使用生成式 |

2026 में, प्रश्नों का एक साथ समापन करना बंद हो गया, क्योंकि LLM के RAG में अधिक स्थितियां शामिल हो सकती हैं।

## 交付成果(जहाज यह)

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

## 练习(अनुশীলन)

1. **简单。**10 विकिपीडिया खंडों पर निर्मित उपरोक्त SQuAD 抽取流水线, हाथ से लिखें 10 प्रश्न, सही उत्तर अनुपात को मापें 若段落与问题质量良好,应有7-9 个正确
2. **中等。**添加拒答分类器──最高检索分数低于值,例如余弦相似度 0.3 时,返回我不知道,不调用阅读器──在留出集上调节值──
3. **困难。**स्वयं-निर्मित 10,000 篇 दस्तावेज़ों के भाषा भंडार पर RAG का निर्माण, BM25 के मिश्रित परीक्षण को लागू करना, और रैंक रैंक को मिश्रित करना, RRF (Refuge) संयोजन का उपयोग करना, देखें 14 课── मापने के लिए कोई मिश्रित चरण नहीं है उत्तर सटीकता दर, रिकॉर्ड सबसे अधिक लाभप्रद विषय प्रकारों को।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式问答（Extractive QA） | 找答案跨度 | 预测给定段落内答案的起止索引。 |
| 开放域问答（Open-domain QA） | 语料库上的问答 | 不给定段落，必须先检索再作答。 |
| 检索增强生成（RAG） | 先检索再生成 | 检索增强生成，由检索器与阅读器组成流水线。 |
| SQuAD | 经典基准 | Stanford 问答数据集（Stanford Question Answering Dataset），使用 EM + F1 指标。 |
| 幻觉（Hallucination） | 编造答案 | 阅读器输出没有检索上下文支持。 |
| 拒答校准（Refusal calibration） | 知道何时不作答 | 无法回答时，系统正确地说“我不知道”。 |

## 延伸阅读( आगे पढ़ना)

- [Rajpurkar 等（2016）：SQuAD，用于文本机器理解的 100,000+ 个问题（100,000+ Questions for Machine Comprehension of Text）](https://arxiv.org/abs/1606.05250):基准论文──
- [Karpukhin 等（2020）：开放域问答的稠密段落检索（Dense Passage Retrieval for Open-Domain QA）](https://arxiv.org/abs/2004.04906): डीपीआर, क्लासिक क्यूए 密检索器──
- [Lewis 等（2020）：知识密集型 NLP 任务的检索增强生成（Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks）](https://arxiv.org/abs/2005.11401):命名 RAG 的论文──
- [Gao 等（2023）：大语言模型的检索增强生成综述（Retrieval-Augmented Generation for Large Language Models: A Survey）](https://arxiv.org/abs/2312.10997):全面的RAG 综述──
