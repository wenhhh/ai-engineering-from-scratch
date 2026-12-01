# 文本摘要(Resumen del texto)

> 抽取式系统告诉你文档说什么,生成式系统告诉你作者想表达什么――任务不同,陷也不同――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 11（机器翻译，Machine Translation）
**Time:** ~75 分钟

## 问题(El problema)

信息流里来了一个2000 词新闻, necesitas usar 120 palabras para generalizarlo. Puedes escoger las tres frases más importantes del artículo, también puedes volver a escribir el contenido con tu propio discurso.

抽取式摘要 (extractivo resumen) 是排序问题:为每个句子打分,返回前 `k`个──输出直接逐字摘取, por lo tanto el lenguaje es siempre correcto;风险是遗漏分散在全文各处的内容──

 生成式摘要 (Abstractive abstraction) es un problema de generación: el transformador es un proceso de generación de nuevos textos, de producción, de producción, de compresión, pero puede parecer que no hay ningún hecho.

Este curso construye dos métodos, presentando sus propios métodos de falla.

## 概念(El concepto)

![抽取式 TextRank 与生成式 Transformer 对比](../assets/summarization.svg)

**抽取式（Extractive）。**En la gráfica se ejecuta PageRank o algoritmo similar, según el grado de conexión de la frase con el resto del contenido.**TextRank**(Mihalcea 与 Tarau, 2004):

**生成式（Abstractive）。**En el documento resumen sobre la clasificación de los transformadores 编码器解码器, como BART、T5、Pegasus。推理时模型读取文档,通过交叉注意力逐词元生成摘要。Pegasus 特别使用缺句预训目标(Gap-sentence pretraining objective),使其无需多多微调就擅长摘要。

Uso **ROUGE（Recall-Oriented Understudy for Gisting Evaluation，面向召回的摘要评估方法）**评估──ROUGE-1 和 ROUGE-2 衡量一元、二元词组重叠,ROUGE-L 衡量最长公共子序列(más larga secuencia común)──越高越好,40 ROUGE-L 算好,50 算出色──每篇论文都会报告三者,使用 `rouge-score`¿Qué es eso?

```figure
summarize-collapse
```

## 动手实现(Construirlo)

### 步骤 1:抽取式 TextRank (Rank de texto, extractivo)

```python
import math
import re
from collections import Counter


def sentence_split(text):
    return re.split(r"(?<=[.!?])\s+", text.strip())


def similarity(s1, s2):
    w1 = Counter(s1.lower().split())
    w2 = Counter(s2.lower().split())
    intersection = sum((w1 & w2).values())
    denom = math.log(len(w1) + 1) + math.log(len(w2) + 1)
    if denom == 0:
        return 0.0
    return intersection / denom


def textrank(text, top_k=3, damping=0.85, iterations=50, epsilon=1e-4):
    sentences = sentence_split(text)
    n = len(sentences)
    if n <= top_k:
        return sentences

    sim = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            if i != j:
                sim[i][j] = similarity(sentences[i], sentences[j])

    scores = [1.0] * n
    for _ in range(iterations):
        new_scores = [1 - damping] * n
        for i in range(n):
            total_out = sum(sim[i]) or 1e-9
            for j in range(n):
                if sim[i][j] > 0:
                    new_scores[j] += damping * sim[i][j] / total_out * scores[i]
        if max(abs(s - ns) for s, ns in zip(scores, new_scores)) < epsilon:
            scores = new_scores
            break
        scores = new_scores

    ranked = sorted(range(n), key=lambda k: scores[k], reverse=True)[:top_k]
    ranked.sort()
    return [sentences[i] for i in ranked]
```

Hay dos puntos que hay que mencionar. La función de similitud utiliza el término sobrepeso de la integración de números, esto es el original TextRank 变体; TF-IDF 向量余弦相似度也可行.

### 步骤 2: con BART 生成摘要(abstractiva con BART)

```python
from transformers import pipeline

summarizer = pipeline("summarization", model="facebook/bart-large-cnn")

article = """(long news article text)"""

summary = summarizer(article, max_length=120, min_length=60, do_sample=False)
print(summary[0]["summary_text"])
```

BART-large-CNN en CNN/DailyMail 语料上微调,开箱即可生成新闻风格摘要── otras áreas, como el artículo científico、 diálogo、法律, deben utilizarse en el Pegasus 检查点, o en los datos de los objetivos 微调──

### 步骤 3:ROUGE 评估(Evaluación de la Rúa)

```python
from rouge_score import rouge_scorer

scorer = rouge_scorer.RougeScorer(["rouge1", "rouge2", "rougeL"], use_stemmer=True)
scores = scorer.score(reference_summary, generated_summary)
print({k: round(v.fmeasure, 3) for k, v in scores.items()})
```

始终启用词干提取(Voting) 否则running与run被算作不同词,ROUGE 会少算匹配──

### 超越 ROUGE:2026 年摘要评估(Más allá del ROUGE)

ROUGE 主导摘要评估已经二十年, pero hasta 2026 años, el uso individual ya no es suficiente.

- **BERTScore**Utilizando la similitud de los textos anteriores, hasta el año 2023 se mantiene en el mercado, la mayoría de los artículos de resumen de la actualidad se relacionarán con ROUGE en un informe.
- **BARTScore**Evaluación de la perspectiva de la producción: según el entrenamiento previo BART en la probabilidad de dar resúmenes en un determinado texto.
- **MoverScore**Utiliza la siguiente traducción en el libro La distancia del movedor de la tierra, en el año 2025 resumen de la base de datos, porque es más capaz de capturar el significado de la superposición en el texto que en ROUGE.
- **FactCC**Y**基于问答的忠实性（QA-based faithfulness）**En 2021-2023 años de vida, hoy en día**G-Eval**取代──后者是GPT-4 提示链,用思维链(Chain-of-thought)推理评估连贯性、一致性、流性和相关性──
- **G-Eval**及 similar LLM 评审方法, en el evaluación de estándares bien diseñados, aproximadamente el 80% de las situaciones coinciden con el juicio artificial.

Producción de recomendaciones: informe ROUGE-L 以便历史比较,BERTScore 衡量语义重叠,G-Eval 衡量连贯性与事实性,并使用50-100 个人工标注摘要校准──

### 步骤 4: el problema de la realidad)

El resumen de producción es fácil de producir. El resumen extraído es extraído de un texto de origen, por lo que el riesgo de extracción es mucho menor, pero si el texto se separa del siguiente, el tiempo o la secuencia de referencia cambia, todavía puede ser equivocado.

需要区分的幻觉类型:

- **实体替换（Entity swap）。**源文写John Smith, resumen写John Brown──
- **数字漂移（Number drift）。**源文写25,000, resumen写25 millones──
- **极性翻转（Polarity flip）。**源文写 rechazó la oferta(拒绝提议),摘要写 aceptó la oferta(接受提议)。
- **事实编造（Fact invention）。**源文没提 CEO, resumen pero dice que CEO 批准了.

Método de evaluación eficaz:

- **FactCC。**En el contexto de la formación, la predicción es conforme o no a la realidad.
- **基于问答的事实性（QA-based factuality）。**Para que el modelo de QA proponga respuestas en el texto de origen, si el resumen apoya diferentes respuestas, se marca:
- **实体级 F1（Entity-level F1）。**Comparar el nombre de la fuente con el de un resumen, sólo el de los objetos que aparecen en el resumen es dudoso.

 Para los contenidos visibles de los usuarios importantes para la realidad, como los medios de comunicación, la medicina, la ley, la finanzas, la extracción es una opción predeterminada de riesgo menor.

## 实际应用(Use It)

Tecnología de 2026:

| 用例 | 推荐 |
|---------|-------------|
| 英语新闻，3-5 句摘要 | `facebook/bart-large-cnn` |
| 科学论文 | `google/pegasus-pubmed` 或微调后的 T5 |
| 多文档、长篇 | 任意支持 32k+ 上下文的 LLM，加提示词 |
| 对话摘要 | `philschmid/bart-large-cnn-samsum` |
| 抽取式，从机制上降低幻觉风险 | TextRank 或 `sumy` 的 LSA / LexRank |

Para 2026, cuando los recursos de cálculo no estén limitados, el LLM siempre superará los modelos especializados, en vez de estar en relación con el coste y la capacidad de reproducción, el rendimiento de los modelos especializados será más consistente.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-summary-picker.md`¿Qué es esto ?

```markdown
---
name: summary-picker
description: 选择抽取式或生成式摘要，给出库名，并加入事实性检查。
version: 1.0.0
phase: 5
lesson: 12
tags: [nlp, summarization]
---

根据任务（文档类型、合规要求、长度、计算预算），输出：

1. 方法：抽取式或生成式，用一句话解释原因。
2. 起始模型或库：给出名称，如 `sumy.TextRankSummarizer`、`facebook/bart-large-cnn`、`google/pegasus-pubmed`，或 LLM 提示词。
3. 评估计划：ROUGE-1、ROUGE-2、ROUGE-L，使用带词干提取的 rouge-score。若为生成式，额外加入事实性检查。
4. 一个待查失效情况。实体替换是生成式新闻摘要最常见的问题，标记源文实体未出现在摘要中的样本。

医学、法律、金融或受监管内容若没有事实性门禁，拒绝采用生成式摘要。指出超出模型上下文窗口的输入需要分块映射–归约（Map-reduce）摘要，而不只是截断。
```

## 练习(Ejercicios)

1. **简单。**Para 5 篇新闻运行 TextRank,将前3句子与参考摘要比较并测量 ROUGE-L──在 CNN/DailyMail 风格文章上,应见 30-45 ROUGE-L──
2. **中等。** Realizar un control de hecho a nivel de cuerpo: utilizar espaCy para extraer nombres de entidades de origen y resumen, la tasa de recuerdo de entidades de origen calculada en el resumen, así como la tasa de precisión de las entidades de resumen en relación con las fuentes de origen.
3. **困难。**En 50 篇 CNN/DailyMail 文章上比较 BART-big-CNN vs LLM(Claude OR GPT-4), informe ROUGE-L、 basado en la realidad de la F1 física, así como en cada artículo resumen costos, recoge sus respectivas victorias.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式（Extractive） | 挑选句子 | 逐字返回源文句子，绝不产生幻觉。 |
| 生成式（Abstractive） | 重写 | 以源文为条件生成新文本，可能产生幻觉。 |
| ROUGE | 摘要指标 | 系统输出与参考之间的 n 元词组或最长公共子序列（LCS）重叠。 |
| TextRank | 基于图的抽取式方法 | 在句子相似度图上执行 PageRank。 |
| 事实性（Factuality） | 是否正确 | 摘要中的陈述是否得到源文支持。 |
| 幻觉（Hallucination） | 编造内容 | 摘要中源文不支持的内容。 |

## 延伸阅读(Lea más)

- [Mihalcea 与 Tarau（2004）：TextRank，为文本带来秩序（Bringing Order into Texts）](https://aclanthology.org/W04-3252/):抽取式经典论文── también se puede leer en el libro.
- [Lewis 等（2019）：BART，去噪序列到序列预训练（Denoising Sequence-to-Sequence Pre-training）](https://arxiv.org/abs/1910.13461)El trabajo de la empresa es de gran importancia.
- [Zhang 等（2019）：PEGASUS，通过提取缺句进行预训练（Pre-training with Extracted Gap-sentences）](https://arxiv.org/abs/1912.08777)Pegasus y la falta de objetivos.
- [Lin（2004）：ROUGE，摘要自动评估工具包（A Package for Automatic Evaluation of Summaries）](https://aclanthology.org/W04-1013/):RUGE 论文──
- [Maynez 等（2020）：论生成式摘要的忠实性与事实性（On Faithfulness and Factuality in Abstractive Summarization）](https://arxiv.org/abs/2005.00661)La información sobre la situación de la población en el país se encuentra en el centro de la información.
