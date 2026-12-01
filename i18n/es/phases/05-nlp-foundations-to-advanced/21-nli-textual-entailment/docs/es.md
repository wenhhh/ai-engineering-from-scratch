# Naturaleza de lenguaje:文本含(Inferencia de lenguaje natural  Entraenimiento textual)

> t 含 h significa que la humanidad lee completos t 会认为 h 为真──NLI la tarea es la predicción 含、矛盾或中立──表面平淡,却是生产系统的重要支──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析 Sentiment Analysis）、阶段 5 · 13（问答 Question Answering）
**Time:** 约 60 分钟

## 问题(El problema)

Construiste un resumen, que genera resúmenes... ¿cómo sabes que no hay ilusiones en ellos?

¿Cómo sabes si el registro de los segmentos apoya esta respuesta?

¿Necesitas un tema de 10.000 artículos de noticias, pero no tienes entrenamiento para etiquetar?

Tres problemas que pueden ser atribuidos a la definición de lenguaje natural (NLI)`t`Y las hipótesis`h`¿ Qué ?`h`¿ Qué es eso ?`t`¿Contenido, contradictorio o neutral?

- **幻觉检查（Hallucination Check）：**`t`= 源文档,`h`= 摘要主张──不含 = 幻觉──
- **有依据的问答（Grounded QA）：**`t`= 检索段落,`h`= 生成答案──不含 = 编造──
- **零样本分类（Zero-Shot Classification）：**`t`= 文档,`h`= Usar el lenguaje natural para expresar las etiquetas, por ejemplo, 

Una tarea, tres usos de producción. Por lo tanto, cada RAG  evaluación marco interno todos con modelos de NLI ⋅

## 概念(El concepto)

![NLI：对前提与假设关系进行三分类](../assets/nli.svg)

**三个标签（Labels）。**

- **蕴含（Entailment）。**`t`¿ Qué es esto ?`h`猫在子上 含有一个猫
- **矛盾（Contradiction）。**`t`¿ Qué es esto ?`h`猫在子上与没有猫矛盾──
- **中立（Neutral）。**No se puede determinar en dos direcciones.

**并非逻辑蕴含（Logical Entailment）。**NLI es * natural* lenguaje de deducción, juzgar lo que el lector ordinario va a deducir, y no una lógica estricta. En NLI, John  comprendió su perro John  tiene un solo perro.

**数据集（Datasets）。**

- **SNLI**(2015)──570k 个人工标注句对,以图像描述为前提,领域狭窄──
- **MultiNLI**(2017)── cubrir 10 clases de 433 mil 个句对, es el estándar de entrenamiento de 2026 años ⋅
- **ANLI**(2019)──对抗式 NLI(Adversarial NLI)──人类专门编写用于击败现有模型的样本,难度更高──
- **DocNLI、ConTRoL**(20202021)──precedentes de la longitud del archivo, test testado de más de un salto y de más de un tiempo.

**架构（Architecture）。**Transformer 编码器(BERT、RoBERTa、DeBERTa) 读取`[CLS] premise [SEP] hypothesis [SEP]`,将 `[CLS]`Indicar la transferencia a tres clases de softmax. En el entrenamiento superior de la MNLI, en la evaluación de base de la base de la formación, se puede obtener una precisión superior al 90% en la distribución de la frase.

**通过 NLI 实现零样本。**给定文档和候选标签,将每标签转为假设,例如这个文本关于体育,计算各自含概率并选取最大值.`zero-shot-classification`Mecanismo detrás de la línea de agua:

```figure
nli-router
```

## 动手实现(Construirlo)

### 步骤 1:运行预训练 NLI 模型

```python
from transformers import pipeline

nli = pipeline("text-classification",
               model="facebook/bart-large-mnli",
               top_k=None)  # return all labels; replaces deprecated return_all_scores=True

premise = "The cat is sleeping on the couch."
hypothesis = "There is a cat in the room."

result = nli({"text": premise, "text_pair": hypothesis})[0]
print(result)
# [{'label': 'entailment', 'score': 0.97},
#  {'label': 'neutral', 'score': 0.02},
#  {'label': 'contradiction', 'score': 0.01}]
```

El desarrollo de la tecnología de la información es un proceso de desarrollo de la información.`facebook/bart-large-mnli`Y `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli`❖ Deberta-v3 位居排行榜前列──

### 步骤 2: 零样本分类(Clasificación de tiro cero)

```python
zs = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")

text = "The stock market rallied after the central bank cut interest rates."
labels = ["finance", "sports", "politics", "technology"]

result = zs(text, candidate_labels=labels)
print(result)
# {'labels': ['finance', 'politics', 'technology', 'sports'],
#  'scores': [0.92, 0.05, 0.02, 0.01]}
```

默认模板是Este ejemplo es sobre {label}.,即这个样本关于 {label}──通过 `hypothesis_template`Definición: no necesita entrenamiento, datos o micro-modución.

### 步骤 3:RAG 忠实性检查(Cheque de fidelidad)

```python
def is_faithful(answer, context, threshold=0.5):
    result = nli({"text": context, "text_pair": answer})[0]
    entail = next(s for s in result if s["label"] == "entailment")
    return entail["score"] > threshold
```

Esta es la base de RAGAS: generar respuesta desglosada en la base de los datos atómicos, para la investigación de cada objeto, el informe se ha realizado en la proporción de los datos.

### 步骤 4: Manual de realización de NLI 分类器 (concepto de demostración)

 Exemplos de juguetes que sólo se implementan con el estándar `code/main.py`Por ejemplo, el modelo de la prueba de la prueba de la prueba de la prueba de la prueba de la prueba de la prueba de la prueba de la prueba de la prueba de la prueba de la prueba de la prueba de la prueba de la prueba de prueba de la prueba de prueba de la prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba`{entail, contradict, neutral}`La primera es la de la carretera.

## 陷(Trampas)

- **仅假设捷径（Hypothesis-Only Shortcuts）。**En SNLI, el modelo sólo ve la hipótesis de que puede predecir etiquetas con una precisión del 60% aproximadamente, ya que no hay nadie que nunca se relacione con los contrastes de etiquetas.
- **词汇重叠启发式（Lexical Overlap Heuristic）。** Cada secuencia de los subcontenidos  se inicia de forma que pueda pasar por SNLI, pero fracasa en HANS/ANLI.
- **文档长度退化（Document-Length Degradation）。**句级 NLI 模型在文档长度前提上 F1 下降超过 20 点──长上下文应使用经过 DocNLI 训练的模型──
- **零样本模板敏感性（Template Sensitivity）。**Este ejemplo es sobre {label}{label}El tema es {label}等不同措辞可能使准确率变化超过 10 点──需要调优模板──
- **领域不匹配（Domain Mismatch）。**MNLI en el inglés general en formación. La ley, la medicina y el texto científico requieren un modelo de NLI en el campo de la ciencia.

## 实际应用(Use It)

Tecnología de 2026:

| 用例 | 模型 |
|---------|-------|
| 通用 NLI | `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli` |
| 快速 / 边缘场景 | `cross-encoder/nli-deberta-v3-base` |
| 轻量零样本分类 | `facebook/bart-large-mnli` |
| 文档级 NLI | `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli` |
| 多语言 | `MoritzLaurer/multilingual-MiniLMv2-L6-mnli-xnli` |
| RAG 幻觉检测 | RAGAS / DeepEval 内的 NLI 层 |

El modelo general de 2026: NLI es un instrumento de conexión general para el entendimiento del texto.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-nli-picker.md`¿Qué es esto ?

```markdown
---
name: nli-picker
description: 为分类、忠实性或零样本任务选择 NLI 模型、标签模板和评估配置。
version: 1.0.0
phase: 5
lesson: 21
tags: [nlp, nli, zero-shot]
---

给定用例（忠实性检查、零样本分类、文档级推断），输出：

1. 模型（Model）。指出具体 NLI 检查点，并结合领域、长度、语言说明理由。
2. 模板（Template，零样本时）。标签自然语言表述模式及示例。
3. 阈值（Threshold）。决策规则中的蕴含概率截断值，依据校准说明理由。
4. 评估（Evaluation）。留出标注集准确率、仅假设基线、对抗子集。

没有 100 个标注样本的合理性检查，就拒绝上线零样本分类。拒绝将句级 NLI 模型用于文档长度前提。对任何“NLI 解决了幻觉”的主张提出警示：它能减少幻觉，不能消除幻觉。
```

## 练习(Ejercicios)

1. **简单。**En la cobertura de todas las tres clases de 20                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    `facebook/bart-large-mnli`, medida de precisión tasa. Añade que no comí pastel con que comí pastel.
2. **中等。**En 100 个 AG News 标题, comparar 零样本模板 `"This text is about {label}"`¿Qué es esto?`"The topic is {label}"`Y `"{label}"`, el índice de cambio de la información.
3. **困难。**Construir un inspector de fidelidad RAG: atomic deformación de la base, re-evaluar la base de la base de la base de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de datos de la base de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de datos de la base de datos de datos de datos de datos de datos de la base de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| NLI | 自然语言推断（Natural Language Inference） | 对前提—假设关系进行三分类。 |
| RTE | 文本蕴含识别（Recognizing Textual Entailment） | NLI 的旧称，任务相同。 |
| 蕴含（Entailment） | “t 推出 h” | 给定 t，普通读者会认为 h 为真。 |
| 矛盾（Contradiction） | “t 排除 h” | 给定 t，普通读者会认为 h 为假。 |
| 中立（Neutral） | “未定” | 从 t 到 h 在任一方向上都无法推断。 |
| 零样本分类（Zero-Shot Classification） | 用 NLI 分类 | 将标签表述为假设，选择最大蕴含概率。 |
| 忠实性（Faithfulness） | 答案有支持吗？ | 对检索上下文与生成答案执行 NLI。 |

## 延伸阅读(Lea más)

- [Bowman 等（2015）：用于学习自然语言推断的大型标注语料（A large annotated corpus for learning natural language inference）](https://arxiv.org/abs/1508.05326)¿Qué es eso?
- [Williams、Nangia、Bowman（2017）：通过推断理解句子的广覆盖挑战语料（A Broad-Coverage Challenge Corpus for Sentence Understanding through Inference）](https://arxiv.org/abs/1704.05426):MultiNLI。
- [Nie 等（2019）：对抗式 NLI（Adversarial NLI）](https://arxiv.org/abs/1910.14599)En el caso de los Estados Unidos, el número de personas que se encuentran en el mercado de servicios es de 1.
- [Yin、Hay、Roth（2019）：零样本文本分类基准评估（Benchmarking Zero-shot Text Classification）](https://arxiv.org/abs/1909.00161):将 NLI 用作分类器。
- [He 等（2021）：DeBERTa：采用解耦注意力的解码增强 BERT（DeBERTa: Decoding-enhanced BERT with Disentangled Attention）](https://arxiv.org/abs/2006.03654):2026 año NLI 主力模型──
