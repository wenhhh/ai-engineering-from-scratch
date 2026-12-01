# 问答系统(Systèmes de réponse aux questions)

> Trois types de systèmes ont façonné la réponse moderne: extraction à travers le temps, recherche à augmenter à partir du document, génération à produire à partir de l'aide.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 11（机器翻译，Machine Translation），阶段 5 · 10（注意力机制，Attention Mechanism）
**Time:** ~75 分钟

## 问题(Le problème)

User 输入Quand a été lancé le premier iPhone?(première version iPhone 何时上市?), 期望得到June 29, 2007(((June 29, 2007年) 🏻

Au cours de la dernière décennie, il y a eu trois types d'architecture.

- **抽取式问答（Extractive QA）。**d'un point de vue spécifique et d'une réponse à la question, trouver un indice de référence de la réponse à la question.
- **开放域问答（Open-domain QA）。**Il est essentiel de faire des recherches et de trouver des solutions.
- **生成式或闭卷问答（Generative / Closed-book QA）。**Le modèle de la mémoire paramétrique (paramétrique) répond, non fait le plus rapide, le plus faible.

2026 ⇒ Tendance est mixte: recherche de meilleurs phases, réponses à des questions et réponses à des questions.

## 概念(Le concept)

![问答架构：抽取式、检索增强式、生成式](../assets/qa.svg)

**抽取式（Extractive）。**Utilisation de BERT Family Transformer  conjugé code problème et passage, entraînement de deux titres prédiction réponse du début et de la fin des mots indice, perte est le croisement sur la position valide── sortie est la longueur dans le passage.

**检索增强式（Retrieval-augmented，RAG）。**Répartition de l'article:`k`个段落,阅读器, Reader), peut être extrait ou généré, reutiliser ces段落产出答案, 个段落,阅读器, 个段落,阅读器, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者, 读者

**生成式（Generative）。**仅解码器 LLM(GPT、Claude、Llama) du pouvoir d'apprentissage à répondre, sans étapes de recherche, 常识表现出色, rare ou le plus récent de faits, 可能严重错误──幻觉率与事实在预训数据中的出现频率负相关──

```figure
qa-span
```

## 动手实现(Cachez-le)

### 步骤 1: utiliser un modèle de pré-entraînement faire抽取式问答(QA extractif avec un modèle prétrainé)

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

`deepset/roberta-base-squad2`Dans le cadre de la formation SQuAD 2.0 en matière de questions à laquelle il n'y a pas de réponse, même si le modèle est en train de gagner,`question-answering`Le flux d'eau est toujours de retour à la plus haute tranche de temps, ne reviendra pas automatiquement à l'air libre.`handle_impossible_answer=True`, puis seulement le nombre de réponses vides dépasse tous les nombres de traverses, et ne revient pas au nombre de réponses vides.`score`Je suis en train de vous dire:

### 步骤 2:检索增强流水线示意(Un pipeline augmenté par la récupération)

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

C'est le deuxième étape du processus de recherche. Si vous avez un million de documents, vous devez utiliser FAISS ou une base de données à volume.

### 步骤 3:结合 RAG 的生成(Génératif avec RAG)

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

提示模式很重要──明确要求模型以给定上下文为依据,信息不足时答I don't know((我不知道),相比简单提示可降低 40-60%的幻觉率──更复杂的模式加入引用、置信分数和结构化提取──

### 步骤 4:贴近现实的评估 (Evaluation qui reflète le monde réel)

SQUAD Utilisation**精确匹配（Exact Match，EM）**和**词元级 F1（Token-level F1）** EM en regroupement après strictement correspondance, étape est de trans-小写、去标点、去冠词, soit complètement correspondance, soit de get零分。 F1 根据预测与参考词元重叠计算,给予部分分数。

Produit et produits

- **答案准确率（Answer accuracy）。**Il est possible de faire des recherches sur les résultats de la recherche.
- **引用准确率（Citation accuracy）。**引用段落是否实际支持答案? 引用与检索段落之间的字符串匹配自动检查,做法简单――
- **拒答校准（Refusal calibration）。**La réponse n'est pas dans le processus de recherche, le système peut-il dire correctement que je ne sais pas ?
- **检索召回率（Retrieval recall）。**评估阅读器前,先测检索器 est-ce que ce sera correctement段落纳入前 `k`个结果, le lecteur ne peut pas compenser la défaillance du passage.

### RAGAS:2026 année de production évaluation cadre

`RAGAS`专为RAG 系统设计,是2026年交付默认框架,无需标准参考即可对四维度评分:

- **忠实性（Faithfulness）。**La réponse à chaque déclaration est-elle provenant de la recherche sur la base de la conclusion en langage naturel ?
- **答案相关性（Answer relevance）。**答案是否回应问题? 答案生成假想问题,再与实际问题比较──
- **上下文精确率（Context precision）。**Le taux de précise des données dans les blocs de recherche est faible.
- **上下文召回率（Context recall）。**Le résultat de la recherche contient-il toutes les informations nécessaires ?

无参考评分让你无需整理标准答案,就能评估真实生产流量──对精确匹配无用的开放式问题,再叠加LLM 评审(LLM-as-judge)──

`pip install ragas` Connectez-vous à l'internaute et au lecteur, chaque requête obtient quatre étiquettes, à la police de dépôt de la police 

## 实际应用(Utilisez-le)

2026: année technique

| 用例 | 推荐 |
|---------|-------------|
| 给定段落，寻找答案跨度 | `deepset/roberta-base-squad2` |
| 固定语料库，不接受闭卷作答 | RAG：稠密检索器 + LLM 阅读器 |
| 文档存储上的实时问答 | RAG 加混合检索器（BM25 + 稠密）与重排器，见第 14 课 |
| 对话式问答，包含追问 | LLM 带对话历史，每轮结合 RAG |
| 高事实性、受监管领域 | 从权威语料抽取，绝不单独使用生成式 |

En 2026, la méthode de réception des questions et réponses n'est plus courante, car les RAG du LLM peuvent couvrir davantage de situations.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-qa-architect.md`- Le numéro de la liste:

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

## 练习(Les exercices)

1. **简单。**Dans 10 sections de Wikipédia, il est possible de créer des SquAD 抽取流水线, de rédiger 10 questions, de mesurer le rapport de réponse correctement.
2. **中等。**添加拒答分类器──最高检索分数低于值,例如余弦相似度 0.3 时,返回我不知道,不调用阅读器──在留出集上调节值──
3. **困难。**Dans le cadre de la mise en œuvre de la recherche de la base de données de 10 000 articles, la mise en œuvre de la recherche mixte de BM25 et de la recherche mixte, et l'utilisation de la combinaison de références de références de références, voir le chapitre 14.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式问答（Extractive QA） | 找答案跨度 | 预测给定段落内答案的起止索引。 |
| 开放域问答（Open-domain QA） | 语料库上的问答 | 不给定段落，必须先检索再作答。 |
| 检索增强生成（RAG） | 先检索再生成 | 检索增强生成，由检索器与阅读器组成流水线。 |
| SQuAD | 经典基准 | Stanford 问答数据集（Stanford Question Answering Dataset），使用 EM + F1 指标。 |
| 幻觉（Hallucination） | 编造答案 | 阅读器输出没有检索上下文支持。 |
| 拒答校准（Refusal calibration） | 知道何时不作答 | 无法回答时，系统正确地说“我不知道”。 |

## 延伸阅读(Profondir la lecture)

- [Rajpurkar 等（2016）：SQuAD，用于文本机器理解的 100,000+ 个问题（100,000+ Questions for Machine Comprehension of Text）](https://arxiv.org/abs/1606.05250)Le thème de la réforme
- [Karpukhin 等（2020）：开放域问答的稠密段落检索（Dense Passage Retrieval for Open-Domain QA）](https://arxiv.org/abs/2004.04906):DPR, classique QA 密检索器──
- [Lewis 等（2020）：知识密集型 NLP 任务的检索增强生成（Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks）](https://arxiv.org/abs/2005.11401): nommé RAG 的论文──
- [Gao 等（2023）：大语言模型的检索增强生成综述（Retrieval-Augmented Generation for Large Language Models: A Survey）](https://arxiv.org/abs/2312.10997): Réglementation générale de la RAG
