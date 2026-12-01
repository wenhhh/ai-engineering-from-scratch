# 问答系统 (Sistemas de respuesta a preguntas)

> Tres tipos de sistemas han formado la respuesta moderna: extracción de búsqueda de la transversalidad, búsqueda de refuerzo de la base de documentos, generación de resultados de respuesta.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 11（机器翻译，Machine Translation），阶段 5 · 10（注意力机制，Attention Mechanism）
**Time:** ~75 分钟

## 问题(El problema)

Username: User输入Cuándo se lanzó el primer iPhone?(Primera versión del iPhone 何时上市?), esperado obtener29 de junio de 2007(((29 de junio de 2007) 

En la última década hay tres tipos de arquitectura

- **抽取式问答（Extractive QA）。**Dado que el problema y el fragmento de respuesta ya conocidos, encontrar el inicio de la respuesta en el fragmento de la línea de referencia.
- **开放域问答（Open-domain QA）。**No proporcionan fragmentos, primero buscan fragmentos relacionados, re-extractan o generan respuestas.
- **生成式或闭卷问答（Generative / Closed-book QA）。**La memoria paramétrica (en inglés: paramétrica memory) es la más rápida y la más fiable de las cosas.

2026 趋势是混合:检索最好的几个段落,再提示生成模型以它们为基础作答――这是检索增强生成(RAG) ――第14 课深入介绍检索部分,本课构建问答部分──

## 概念(El concepto)

![问答架构：抽取式、检索增强式、生成式](../assets/qa.svg)

**抽取式（Extractive）。**Usando el BERT Familia Transformer  conjunta codificación de problemas y fragmentos, entrenar dos temas de pronóstico de respuesta del comienzo y el final de los indicios de palabras, pérdida es el cruce en posición válida ── salida es la franja en el fragmento── su construcción decidió que no se producirá una ilusión, ni puede tratar el fragmento de respuesta ── problema.

**检索增强式（Retrieval-augmented，RAG）。**分两阶段:检索器(Retriever) primero de la base de palabras`k`个段落,阅读器, Reader), puede ser extract式或生成式, volver a utilizar estos段落产出答案──分分让两者能独立训练和评估,现代RAG 常在中间加重排器, Ranger)──

**生成式（Generative）。**仅解码器 LLM(GPT、Claude、Llama) de aprendizaje, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de respuesta, de la frecuencia, de la frecuencia, de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la información, de la información, de la información, de la información, de la información, de la información, de la información, de hecho, de la información, de la información, de hecho, de forma que se refiere a la información negativa negativa, en relación negativa, en relación negativa, con la frecuencia de la información, en la información, en el hecho, en el hecho, en el hecho, en la información, en el hecho, en el hecho, en el hecho, en la información, en el cual es un hecho, en el cual es un hecho, en el caso de hecho, es un hecho, en el caso de hecho, es negativo, en el caso de hecho, es negativo.

```figure
qa-span
```

## 动手实现(Construirlo)

### 步骤 1: con un modelo de pre-entrenamiento hacer抽取式问答(QA extractivo con un modelo pre-entrenado)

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

`deepset/roberta-base-squad2`En el caso de los modelos de respuesta en el espacio libre, el número de victorias es de`question-answering`流水线仍返回最高分跨度,* no* volverá automáticamente al vuelo.`handle_impossible_answer=True`, después sólo el número de respuestas en blanco supera a todos los números de transversalidad y sólo regresa a la respuesta en blanco.`score`¿Qué es eso?

### 步骤 2:检索增强流水线示意(Un oleoducto aumentado de recuperación)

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

Esta es la segunda etapa del proceso de búsqueda de datos. Se trata de un proceso de búsqueda de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de

### 步骤 3:结合 RAG 的生成(Generacional con RAG)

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

### 步骤 4:贴近现实的评估 (Evaluación que refleja el mundo real)

SQUAD Uso**精确匹配（Exact Match，EM）**Y**词元级 F1（Token-level F1）** EM en regeneración después de la regeneración:  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,  EM en regeneración,                                                                                                                                                                          

El producto se encuentra en el mercado de la información.

- **答案准确率（Answer accuracy）。**Por LLM o por juicios artificiales, porque los indicadores no pueden captar el significado de la misma.
- **引用准确率（Citation accuracy）。**引用段落是否实际支持答案? 引用段落与检索段落之间的字符串匹配自动检查,做法简单――
- **拒答校准（Refusal calibration）。**答案不检索段落中时,系统能否正确说我不知道?
- **检索召回率（Retrieval recall）。** evaluación阅读器前,先测检索器 ¿será correctamente el段落纳入前 `k`个结果, lector no puede compensar la falta de fragmentos.

### RAGAS: marco de evaluación de producción de la producción de la empresa RAGAS

`RAGAS`专为RAG 系统设计,是2026年交付默认框架,无需标准参考即可对四维度评分:

- **忠实性（Faithfulness）。**¿Es la respuesta de cada uno de los comentarios de la investigación?
- **答案相关性（Answer relevance）。**¿Es la respuesta una respuesta a la pregunta?
- **上下文精确率（Context precision）。**检索块中实际相关比例──低精确率 significa más ruido en los puntos de vista──
- **上下文召回率（Context recall）。**检索结果是否包含所有必需信息?

无参考评分让你无需整理标准答案,就能评估真实生产流量──对精确匹配无用的开放式问题,再叠加LLM 评审(LLM-as-judge)──

`pip install ragas` Conectar el buscador y el lector, cada consulta obtiene cuatro calificaciones, para la policía de la información.

## 实际应用(Use It)

2026 años de tecnología:

| 用例 | 推荐 |
|---------|-------------|
| 给定段落，寻找答案跨度 | `deepset/roberta-base-squad2` |
| 固定语料库，不接受闭卷作答 | RAG：稠密检索器 + LLM 阅读器 |
| 文档存储上的实时问答 | RAG 加混合检索器（BM25 + 稠密）与重排器，见第 14 课 |
| 对话式问答，包含追问 | LLM 带对话历史，每轮结合 RAG |
| 高事实性、受监管领域 | 从权威语料抽取，绝不单独使用生成式 |

En 2026 la extracción de preguntas y respuestas dejó de ser popular, ya que el RAG de LLM puede cubrir más situaciones.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-qa-architect.md`¿Qué es esto ?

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

## 练习(Ejercicios)

1. **简单。**En 10 Wikipedia 段落, construido en el SQuAD 抽取流水线, escrito a mano 10 preguntas, medida la proporción de respuestas correctas.
2. **中等。**Añadir rechazo a la respuesta. El máximo número de preguntas es inferior al valor de la respuesta. Por ejemplo, la similaridad de un yuro es de 0.3 时, regresar 我不知道, no utilizar el lector.
3. **困难。**En la propia selección de 10.000 artículos de archivo de base de texto, construir RAG, implementar BM25 + 密检索的混合检索,并使用倒数排名融合(RRF) 组合,见第 14 课――测量有无混合步骤的答案准确率,记录最大受益题型──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式问答（Extractive QA） | 找答案跨度 | 预测给定段落内答案的起止索引。 |
| 开放域问答（Open-domain QA） | 语料库上的问答 | 不给定段落，必须先检索再作答。 |
| 检索增强生成（RAG） | 先检索再生成 | 检索增强生成，由检索器与阅读器组成流水线。 |
| SQuAD | 经典基准 | Stanford 问答数据集（Stanford Question Answering Dataset），使用 EM + F1 指标。 |
| 幻觉（Hallucination） | 编造答案 | 阅读器输出没有检索上下文支持。 |
| 拒答校准（Refusal calibration） | 知道何时不作答 | 无法回答时，系统正确地说“我不知道”。 |

## 延伸阅读(Lea más)

- [Rajpurkar 等（2016）：SQuAD，用于文本机器理解的 100,000+ 个问题（100,000+ Questions for Machine Comprehension of Text）](https://arxiv.org/abs/1606.05250)El proyecto de ley de la Unión Europea (UE) se ha desarrollado en el marco de la Unión Europea.
- [Karpukhin 等（2020）：开放域问答的稠密段落检索（Dense Passage Retrieval for Open-Domain QA）](https://arxiv.org/abs/2004.04906):DPR, clásico QA 密检索器──
- [Lewis 等（2020）：知识密集型 NLP 任务的检索增强生成（Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks）](https://arxiv.org/abs/2005.11401):命名 RAG 的论文──
- [Gao 等（2023）：大语言模型的检索增强生成综述（Retrieval-Augmented Generation for Large Language Models: A Survey）](https://arxiv.org/abs/2312.10997): 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述: 综述
