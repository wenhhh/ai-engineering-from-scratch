# 问答系统(Sistemas de resposta a perguntas)

> Três tipos de sistemas moldaram as respostas modernas: extração de busca de transmissão, busca de reforço baseada em documentos, geração de resultados de respostas.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 11（机器翻译，Machine Translation），阶段 5 · 10（注意力机制，Attention Mechanism）
**Time:** ~75 分钟

## 问题(O problema)

Username: User inputQuando foi lançado o primeiro iPhone?(Primeira versão do iPhone 何時上市?), expectativa de obtido29 de junho de 2007(((((29 de junho de 2007) ♂️ Não é que a história da Apple seja longa e variada, nem que seja simplesmente um erro2007, mas sim que seja direto、 tem base e resposta correta🏻

O passado decénio houve três tipos de arquitetura

- **抽取式问答（Extractive QA）。** dados dados problemas e já conhecidos que contêm respostas, encontrar o ponto de partida do seu intervalo de resposta.
- **开放域问答（Open-domain QA）。**Não fornecem fragmentos, primeiro buscam fragmentos relacionados, retomar ou gerar respostas.
- **生成式或闭卷问答（Generative / Closed-book QA）。**Grande linguagem modelo de memória paramétrica (em inglês: parametric memory) respondeu, não faz o teste.

2026 趋势是混合:检索最好几段,再提示生成模型以它们为依据作答.

## 概念(O conceito)

![问答架构：抽取式、检索增强式、生成式](../assets/qa.svg)

**抽取式（Extractive）。**Utilizando o BERT Family Transformer  conjugado codificação e fragmentos, treinamento de dois principais respostas de previsão de início e fim de palavras índice, perda é o cruzamento em posição válida ── saída é a transmissão no fragmento── sua construção decidiu que não surgirá ilusão, nem poderão tratar o fragmento ── problema.

**检索增强式（Retrieval-augmented，RAG）。**分两阶段:检索器(Retriever) primeiro de语料库找出前 `k`个段落,阅读器, Reader), pode ser extraído ou gerado, reutilizar estes fragmentos, produzir e responder.

**生成式（Generative）。**仅解码器 LLM(GPT、Claude、Llama) do aprendizado, no teste de resposta, não há passos.

```figure
qa-span
```

## 动手实现(Construir)

### 步骤 1: usar um modelo de pré-treinamento fazer抽取式问答 (QA extractivo com um modelo pré-treinado)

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

`deepset/roberta-base-squad2`Em termos de forma geral, mesmo que o modelo seja em aberto,`question-answering`流水线仍返回最高分跨度,*不会* automaticamente retornar空答案──要显然支持无答案,调用时传入 `handle_impossible_answer=True`Depois, apenas o número de respostas em branco supera todos os números de transmissão e só volta ao número de respostas em branco.`score`- Não.

### 步骤 2:检索增强流水线示意(Um gasoduto aumentado de recuperação)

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

É o melhor passo para obter respostas através do texto. Se há um milhão de documentos, deve ser usado em uma base de dados.

### 步骤 3:结合 RAG 的生成(Generativo com RAG)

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

提示模式很重要──明确要求模型以给定上下文为依据,信息不足时答I don't know(我不知道),相比简单提示可降低 40-60% 的幻觉率──更复杂的模式加入引用、置信分数和结构化提取──

### 步骤 4:贴近现实的评估 (Evaluation que reflete o mundo real)

SQUAD Usar**精确匹配（Exact Match，EM）**和**词元级 F1（Token-level F1）** EM em regeneração após rigoroso correspondência, passo é trans-o-scrito, desmarcado, decorrido, ou totalmente correspondência, ou recebido, ou não. F1  Baseado em previsão e referência, os termos de sobreposição são calculados, dando parte de porções.

O produto é avaliado:

- **答案准确率（Answer accuracy）。**Por LLM ou julgamento artificial, porque o indicador não pode captar o significado do mesmo.
- **引用准确率（Citation accuracy）。**引用段落是否实际支持答案? 引用段落与检索段落之间的字符串匹配自动检查,做法简单――
- **拒答校准（Refusal calibration）。**答案不在检索段落中时,系统能否正确说我不知道?
- **检索召回率（Retrieval recall）。**评估阅读器前,先测检索器 será correct段落纳入前 `k`个结果,阅读器无法弥补缺失段落──

### RAGAS:2026 年生产评估框架 (RAGAS)

`RAGAS`专为RAG 系统设计,是2026年交付默认框架,无需标准参考即可对四维度评分:

- **忠实性（Faithfulness）。**A resposta para cada declaração é: "Será que vem de pesquisas em inglês?"
- **答案相关性（Answer relevance）。**答案是否回应问题? 答案生成假想问题,再与实际问题相比较──
- **上下文精确率（Context precision）。**检索块中实际相关比例──低精确率 significa mais ruído em sugestões──
- **上下文召回率（Context recall）。**检索结果是否包含所有必需信息?

无参考评分让你无需整理标准答案,就能评估真实生产流量──对精确匹配无用的开放式问题,再叠加 LLM 评审(LLM-as-judge)──

`pip install ragas` Conectar o pesquisador e o leitor, cada consulta recebe quatro indicadores, para a polícia de despejo

## 实际应用(Use It)

2026  

| 用例 | 推荐 |
|---------|-------------|
| 给定段落，寻找答案跨度 | `deepset/roberta-base-squad2` |
| 固定语料库，不接受闭卷作答 | RAG：稠密检索器 + LLM 阅读器 |
| 文档存储上的实时问答 | RAG 加混合检索器（BM25 + 稠密）与重排器，见第 14 课 |
| 对话式问答，包含追问 | LLM 带对话历史，每轮结合 RAG |
| 高事实性、受监管领域 | 从权威语料抽取，绝不单独使用生成式 |

Em 2026 a estratégia de perguntas e respostas deixou de ser popular, pois o RAG de LLM pode cobrir mais situações.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-qa-architect.md`- Não .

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

## 练习(Exercícios)

1. **简单。**Em 10 Wikipedia 段落 建立上述SQuAD 抽取流水线,手写 10 问题,测量正确答案比例──若段落与问题质量良好,应有7-9 问题正确──
2. **中等。**添加拒答分类器──最高检索分数低于值,例如余弦相似度 0.3 时,返回我不知道,不调用阅读器──在留出集上调节值──
3. **困难。**Em um banco de dados de 10.000 artigos, construído RAG, implementado BM25 + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + +

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式问答（Extractive QA） | 找答案跨度 | 预测给定段落内答案的起止索引。 |
| 开放域问答（Open-domain QA） | 语料库上的问答 | 不给定段落，必须先检索再作答。 |
| 检索增强生成（RAG） | 先检索再生成 | 检索增强生成，由检索器与阅读器组成流水线。 |
| SQuAD | 经典基准 | Stanford 问答数据集（Stanford Question Answering Dataset），使用 EM + F1 指标。 |
| 幻觉（Hallucination） | 编造答案 | 阅读器输出没有检索上下文支持。 |
| 拒答校准（Refusal calibration） | 知道何时不作答 | 无法回答时，系统正确地说“我不知道”。 |

## 延伸阅读(Ler mais)

- [Rajpurkar 等（2016）：SQuAD，用于文本机器理解的 100,000+ 个问题（100,000+ Questions for Machine Comprehension of Text）](https://arxiv.org/abs/1606.05250)O que é o "prefeito"?
- [Karpukhin 等（2020）：开放域问答的稠密段落检索（Dense Passage Retrieval for Open-Domain QA）](https://arxiv.org/abs/2004.04906)O que é que é o "Departamento de Informação?"
- [Lewis 等（2020）：知识密集型 NLP 任务的检索增强生成（Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks）](https://arxiv.org/abs/2005.11401):命名 RAG 的论文──
- [Gao 等（2023）：大语言模型的检索增强生成综述（Retrieval-Augmented Generation for Large Language Models: A Survey）](https://arxiv.org/abs/2312.10997):全面的RAG 综述──
