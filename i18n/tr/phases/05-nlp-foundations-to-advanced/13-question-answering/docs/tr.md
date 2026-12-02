# 问答系统(Soru yanıtlama sistemleri)

> Üç sınıf sistem modern sorular sorusunu şekillendirdi: çekim biçimi, arşiv biçimi, dosya tabanlı, üretim biçimi, çıkış biçimi, cevap biçimi.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 11（机器翻译，Machine Translation），阶段 5 · 10（注意力机制，Attention Mechanism）
**Time:** ~75 分钟

## 问题(Problem)

user输入İlk iPhone ne zaman piyasaya çıktı?(İlk iPhone 何時上市?), 期望得到29 Haziran 2007(((2007年6月29日) 

Son on yılda üç tür yapı oluşturuldu.

- **抽取式问答（Extractive QA）。**                                                                                                                                                                                                                                                              
- **开放域问答（Open-domain QA）。**Bu, bugün her RAG 流水线inin temelidir.
- **生成式或闭卷问答（Generative / Closed-book QA）。**Büyük dil modeli parametrik hafıza) cevap, yapmamak, araştırma, en hızlı düşünme, en düşük gerçek güvenilirlik,

2026 yıl tendensi is mixt:检索最好的几个段落,再提示生成模型以它们为基础作答――这是检索增强生成(RAG) ・第 14 课深入介绍检索部分,本课构建问答部分――

## 概念(Konsep)

![问答架构：抽取式、检索增强式、生成式](../assets/qa.svg)

**抽取式（Extractive）。**BERT Family Transformer  联合编码问题与段落,训练两头预测答案的开始与结束词元索引,损失是有效位置上的交叉──输出是段落中的跨度──其构成决定它不会产生幻觉,也无法处理段落答不了的问题──

**检索增强式（Retrieval-augmented，RAG）。**分两阶段:检索器(Retriever) önce语料库找出前`k`个段落,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读器,阅读者,阅读者,阅读者,阅读者,阅读者, 阅读者,

**生成式（Generative）。**仅解码器 LLM(GPT、Claude、Llama) öğrenme ağırlığından cevap, hiç kontrol adımları, 常识表现出色,稀有或最新事实上则可能严重错误,幻觉率与事实在预训数据中的出现频率负相关,

```figure
qa-span
```

## 动手实现(Build It)

### 步骤 1: using预训练模型做抽取式问答(Önce eğitilmiş bir modelle ekstraaktif QA)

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

`deepset/roberta-base-squad2`SQUAD 2.0'ın üstü, cevapsız sorulara cevap vermez.`question-answering`流水线仍返回最高分跨度,*不会*自动返回空答案──要显然支持无答案,调用时传入 `handle_impossible_answer=True`Bu durumda, sadece boş cevapların sayıları tüm farklılıkların sayılarını aşırıp boş cevapları geri gönderir.`score`- Evet.

### 步骤 2:检索增强流水线示意(Bir geri çekme ile artırılmış boru hattı)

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

Bu iki aşamada 流水线──密检索器 (Dense retriever,Sentence-BERT) 语义相似度度根据搜索相关段落,抽取式阅读器,RoBERTa-SquAD) 拼接的最佳段落中提取答案跨度──适合小型语料;若有一百万文档,应使用FAISS或向量数据库──

### 步骤 3:结合 RAG 的生成(RAG ile generative)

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

提示模式 çok önemlidir. 提示模式 çok önemlidir. 提示模式 çok önemlidir. 提示模式 çok önemlidir. 提示模式 çok önemlidir. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很复杂. 模型很复杂. 模型很复杂. 模型很复杂.

### 步骤 4:贴近现实的评估 (Gerçek dünyayı yansıtan değerlendirme)

SQUAD kullanımı**精确匹配（Exact Match，EM）**和**词元级 F1（Token-level F1）** EM'de yeniden birleştirilmesinden sonra ciddi bir uyum, adım adım, küçük bir dönüştürme, işaretleme noktası, yeni bir sözcük, ya da tamamen birleştirme, ya da bir parçaya ayrılma. F1 ⇒ %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %sı, %s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s

生产问答应评估:

- **答案准确率（Answer accuracy）。**Bu, bir insan tarafından yapılmış bir yargılama.
- **引用准确率（Citation accuracy）。**引用段落是否实际支持答案? 引用与检索段落 arasındaki字符串匹配自动检查,做法简单――
- **拒答校准（Refusal calibration）。**答案不在检索段落中时,系统能否正确说我不知道?测量错误自信率──
- **检索召回率（Retrieval recall）。**评估阅读器前,先测检索器 doğru olacak mı                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               `k`个结果,阅读器无法弥补缺失段落──

### RAGAS:2026 yıl üretim değerlendirme çerçevesı(RAGAS)

`RAGAS`专为RAG 系统设计,是2026年交付默认框架,无需标准参考即可对四维度评分:

- **忠实性（Faithfulness）。**Cevap: Her bir ifade, kontrolden geliyor mu?
- **答案相关性（Answer relevance）。**答案是否回应问题? 答案生成假想问题,再与实际问题比较──
- **上下文精确率（Context precision）。**检索块中实际相关比例──低精确率意味着提示中噪音多──
- **上下文召回率（Context recall）。**检索结果是否包含所有必需信息?

无参考评分让你无需整理标准答案,就能评估真实生产流量──对精确匹配无用开放式问题,再叠加LLM 评审(LLM-as-judge)──

`pip install ragas` Kontrol cihazı ve okuyucuyu bağlayın, her sorgu dört tane puan alır,

## 实际应用(Use It)

2026 yıl teknik:

| 用例 | 推荐 |
|---------|-------------|
| 给定段落，寻找答案跨度 | `deepset/roberta-base-squad2` |
| 固定语料库，不接受闭卷作答 | RAG：稠密检索器 + LLM 阅读器 |
| 文档存储上的实时问答 | RAG 加混合检索器（BM25 + 稠密）与重排器，见第 14 课 |
| 对话式问答，包含追问 | LLM 带对话历史，每轮结合 RAG |
| 高事实性、受监管领域 | 从权威语料抽取，绝不单独使用生成式 |

2026 yılında, LLM'nin RAG'ları daha fazla durum kapsayacak, çünkü çekimsel soru cevapları artık popüler olmayacaktır.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-qa-architect.md`- ...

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

## 练习(Eğitimler)

1. **简单。**Bu konuda 10 Wikipedia bölümünde, yukarıdaki SQuAD 抽取流水线,手写 10 soru, ölçmek doğru cevap oranı──若段落与问题质量良好,应有7-9 个正确──
2. **中等。**添加拒答分类器──最高检索分数低于值,例如余弦相似度 0.3 时,返回我不知道,不调用阅读器──在留出集上调节值──
3. **困难。**Kendi kendine seçilen 10.000 篇 dosyaların dil kütlesinde RAG oluşturmak, BM25 +密检索'un karıştırılmış kontrolünü gerçekleştirmek, ve倒数排名融合 (RRF) kombinasyonu kullanmak, bak 14. ders.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式问答（Extractive QA） | 找答案跨度 | 预测给定段落内答案的起止索引。 |
| 开放域问答（Open-domain QA） | 语料库上的问答 | 不给定段落，必须先检索再作答。 |
| 检索增强生成（RAG） | 先检索再生成 | 检索增强生成，由检索器与阅读器组成流水线。 |
| SQuAD | 经典基准 | Stanford 问答数据集（Stanford Question Answering Dataset），使用 EM + F1 指标。 |
| 幻觉（Hallucination） | 编造答案 | 阅读器输出没有检索上下文支持。 |
| 拒答校准（Refusal calibration） | 知道何时不作答 | 无法回答时，系统正确地说“我不知道”。 |

## 延伸阅读(Daha Fazla Okumak)

- [Rajpurkar 等（2016）：SQuAD，用于文本机器理解的 100,000+ 个问题（100,000+ Questions for Machine Comprehension of Text）](https://arxiv.org/abs/1606.05250):基准论文。
- [Karpukhin 等（2020）：开放域问答的稠密段落检索（Dense Passage Retrieval for Open-Domain QA）](https://arxiv.org/abs/2004.04906):DPR, klasik QA 密检索器──
- [Lewis 等（2020）：知识密集型 NLP 任务的检索增强生成（Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks）](https://arxiv.org/abs/2005.11401):命名 RAG 的论文──
- [Gao 等（2023）：大语言模型的检索增强生成综述（Retrieval-Augmented Generation for Large Language Models: A Survey）](https://arxiv.org/abs/2312.10997):全面的RAG 综述──
