# 词性标注与句法解析(POS Tagging y Parsing sintáctico)

> La lengua fue una vez ignorada, después cada LLM flujo de agua todos necesitaban un certificado estructurado extraído, y volvió a aparecer.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理，Text Processing），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## 问题(El problema)

Se trata de un grupo de personas que se encuentran en una situación de crisis.`running`Sí, es un término, es un término que no puede ser usado.`run`No sé .`better`Es un término que no puede ser recuperado.`good`¿Qué es eso?

Esta frase detrás de la frase se encuentra en un conjunto de áreas. La palabra se etiqueta en la parte del discurso. Luego, el aprendizaje profundo se clasifica en el entrenamiento previo.

应用界却没有──每条结构化提取流水线底层仍使用词性与依赖树 (dependence tree)──LLM 生成的 JSON 要按语法约束验证;问答系统通过依赖解析分解查询;机器翻译质量评估器检查解析树的对齐──

Estos valores deben ser comprendidos.

## 概念(El concepto)

**词性标注（POS tagging）**Por cada palabra se marca el idioma.**Penn Treebank（PTB）**标签集是英语默认选择,共 36标签,区分之细可能让普通读者觉得繁:`NN`Por un solo nombre,`NNS`Por el nombre de la palabra,`NNP`Por un solo nombre,`VBD`Por el pasado,`VBZ`Por otra parte, el nombre de la persona que se encuentra en el mundo es "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" y "Solo" en el "Solo" y "Solo" y "Solo" en el "Solo" en el "Solo" en el "Solo"**通用依存（Universal Dependencies，UD）**标签集粒度更粗,共 17 标签,且与语言无关, ya se ha convertido en la opción de trabajo en diferentes idiomas.

```
The/DET cats/NOUN were/AUX running/VERB at/ADP 3pm/NOUN ./PUNCT
```

**句法解析（Syntactic parsing）**El árbol de la planta tiene dos formas principales:

- **成分句法解析（Constituency parsing）。**Nombre de la palabra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p" en el texto de la letra "p"
- **依存句法解析（Dependency parsing）。**Cada palabra tiene un centro de su dependencia (en inglés: center word, dependence word, dependence word, relation)

依存解析 en 2010 年代胜出, ya que puede naturalmente se generaliza a diferentes idiomas, especialmente libertad词序语言。

```
running 是 ROOT
cats 是 running 的 nsubj
were 是 running 的 aux
at 是 running 的 prep
3pm 是 at 的 pobj
```

```figure
pos-tagger
```

```figure
dependency-arcs
```

## 动手实现(Construirlo)

### 步骤 1: máxima frecuencia 标签基线(baseline de etiquetas más frecuentes)

El marcador de palabras más simple disponible: para cada palabra, se prevé que es el marcador más común en el entrenamiento.

```python
from collections import Counter, defaultdict


def train_mft(train_examples):
    word_tag_counts = defaultdict(Counter)
    all_tags = Counter()
    for tokens, tags in train_examples:
        for token, tag in zip(tokens, tags):
            word_tag_counts[token.lower()][tag] += 1
            all_tags[tag] += 1
    word_best = {w: c.most_common(1)[0][0] for w, c in word_tag_counts.items()}
    default_tag = all_tags.most_common(1)[0][0]
    return word_best, default_tag


def predict_mft(tokens, word_best, default_tag):
    return [word_best.get(t.lower(), default_tag) for t in tokens]
```

En la biblioteca de lenguaje de Brown, esta base de datos tiene una precisión de aproximadamente el 85%.

### 步骤 2:二元 HMM 标注器(Bigram HMM tagger)

建模序列的联合概率:

```math
P(\text{tags}, \text{words}) = \prod_i P(\text{tag}_i \mid \text{tag}_{i-1}) \cdot P(\text{word}_i \mid \text{tag}_i)
```

Utilizando dos tablas: la probabilidad de transferencia, es decir, la probabilidad de un etiqueto en el momento de su publicación; la probabilidad de emisión, es decir, la probabilidad de un etiqueto en el momento de su publicación.

```python
import math


def train_hmm(train_examples, alpha=0.01):
    transitions = defaultdict(Counter)
    emissions = defaultdict(Counter)
    tags = set()
    vocab = set()

    for tokens, ts in train_examples:
        prev = "<BOS>"
        for token, tag in zip(tokens, ts):
            transitions[prev][tag] += 1
            emissions[tag][token.lower()] += 1
            tags.add(tag)
            vocab.add(token.lower())
            prev = tag
        transitions[prev]["<EOS>"] += 1

    return transitions, emissions, tags, vocab


def log_prob(table, given, key, smooth_denom, alpha):
    return math.log((table[given].get(key, 0) + alpha) / smooth_denom)


def viterbi(tokens, transitions, emissions, tags, vocab, alpha=0.01):
    tags_list = list(tags)
    n = len(tokens)
    V = [[0.0] * len(tags_list) for _ in range(n)]
    back = [[0] * len(tags_list) for _ in range(n)]

    for j, tag in enumerate(tags_list):
        em_denom = sum(emissions[tag].values()) + alpha * (len(vocab) + 1)
        tr_denom = sum(transitions["<BOS>"].values()) + alpha * (len(tags_list) + 1)
        tr = log_prob(transitions, "<BOS>", tag, tr_denom, alpha)
        em = log_prob(emissions, tag, tokens[0].lower(), em_denom, alpha)
        V[0][j] = tr + em
        back[0][j] = 0

    for i in range(1, n):
        for j, tag in enumerate(tags_list):
            em_denom = sum(emissions[tag].values()) + alpha * (len(vocab) + 1)
            em = log_prob(emissions, tag, tokens[i].lower(), em_denom, alpha)
            best_prev = 0
            best_score = -1e30
            for k, prev_tag in enumerate(tags_list):
                tr_denom = sum(transitions[prev_tag].values()) + alpha * (len(tags_list) + 1)
                tr = log_prob(transitions, prev_tag, tag, tr_denom, alpha)
                score = V[i - 1][k] + tr + em
                if score > best_score:
                    best_score = score
                    best_prev = k
            V[i][j] = best_score
            back[i][j] = best_prev

    last_best = max(range(len(tags_list)), key=lambda j: V[n - 1][j])
    path = [last_best]
    for i in range(n - 1, 0, -1):
        path.append(back[i][path[-1]])
    return [tags_list[j] for j in reversed(path)]
```

El HMM en el brown alcanza aproximadamente el 93% de precisión.`DET NOUN`常见, y `NOUN DET`¿Qué hay de nuevo?

### 步骤 3: moderno marcador ¿qué mejor?

La probabilidad de transferencia y emisión son locales, no captadas.`saw`En la película, el CRF puede alcanzar aproximadamente el 97%, BiLSTM-CRF o Transformer puede alcanzar aproximadamente el 98%+.

El límite superior de esta tarea es decidido por los marcadores. La tasa de coincidencia de los marcadores artificiales en Penn Treebank es de aproximadamente 97%; más del 98% de los modelos pueden estar en un ensayo de prueba sobreadaptado.

### 步骤 4: dependencias de análisis (dependence parsing sketch)

Desde la completa implementación dependiente de la resolución más allá de este ámbito de clases, el profesorado tiene que conocer dos tipos de métodos tradicionales:

- **基于转移（Transition-based）**El método de resolución de los archos es el método de resolución de los archos. El método de resolución de los archos es el método de resolución de los archos.
- **基于图（Graph-based）**El modelo de análisis de los algoritmos de Eisner, Dozat-Manning, Biffine, para todos los posibles términos de base, puede ser más rápido, pero el índice de precisión es más alto.

La mayoría de las aplicaciones de trabajo se realizan directamente en espacios:

```python
import spacy

nlp = spacy.load("en_core_web_sm")
doc = nlp("The cats were running at 3pm.")
for token in doc:
    print(f"{token.text:10s} tag={token.tag_:5s} pos={token.pos_:6s} dep={token.dep_:10s} head={token.head.text}")
```

```
The        tag=DT    pos=DET    dep=det        head=cats
cats       tag=NNS   pos=NOUN   dep=nsubj      head=running
were       tag=VBD   pos=AUX    dep=aux        head=running
running    tag=VBG   pos=VERB   dep=ROOT       head=running
at         tag=IN    pos=ADP    dep=prep       head=running
3pm        tag=NN    pos=NOUN   dep=pobj       head=at
.          tag=.     pos=PUNCT  dep=punct      head=running
```

Desde abajo hasta arriba`dep`La estructura del lenguaje de la frase está clara.

## 实际应用(Use It)

Cada producción de PNL 库都将词性与依赖解析器作为标准流水线的一部分提供──

- **spaCy**(El artículo`en_core_web_sm`- ¿ Qué ?`md`- ¿ Qué ?`lg`- ¿ Qué ?`trf`): rápidamente, con la palabra "n"`token.tag_`Es el nombre de la ciudad.`token.pos_`Es un símbolo de la Unión Europea.`token.dep_`Es una dependencia.
- **Stanford NLP（stanza）**El proyecto de base de Stanford, en más de 60 idiomas, alcanzó el nivel más avanzado.
- **trankit**Basado en el Transformer, la tasa de detección de la enfermedad es alta.
- **NLTK**¿Qué es esto ?`pos_tag`△ utilizable pero más lento △ más viejo, adecuado para la enseñanza △

### 2026 年仍然重要的用途 ((Donde esto todavía importa en 2026)

- **词形还原（Lemmatization）。**Se trata de un proyecto de ley que se ha desarrollado en el ámbito de la educación y la educación.
- **从 LLM 输出中结构化提取（Structured extraction）。**验证生成句子 observar la ley de palabras, como el principal llamado coincidente, es necesario modificar la lengua.
- **基于方面的情感分析（Aspect-based sentiment）。**Depende de que te diga qué palabra tiene que decir.
- **查询理解（Query understanding）。**filmes dirigidos por Wes Anderson protagonizados por Bill Murray(Wes Anderson 执导、Bill Murray 主演的电影)可通过解析分解为结构化约束──
- **跨语言迁移（Cross-lingual transfer）。**UD 标签和依赖与语言无关, por lo tanto se puede realizar un análisis estructurado de zōmuen sobre nuevos idiomas.
- **低计算量流水线（Low-compute pipelines）。**无法交付 Transformer 时,词性加依解析再加专名词典, todavía puede completar más que lo esperado.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-grammar-pipeline.md`¿Qué es esto ?

```markdown
---
name: grammar-pipeline
description: 为下游 NLP 任务设计传统词性（POS）与依存（Dependency）流水线。
version: 1.0.0
phase: 5
lesson: 07
tags: [nlp, pos, parsing]
---

根据下游任务（信息提取、改写验证、查询分解、词形还原），输出：

1. 标签集：纯英语旧流水线用 Penn Treebank，多语言或跨语言用 Universal Dependencies。
2. 库：多数生产场景用 spaCy，学术级多语言用 stanza，追求最高 UD 准确率用 trankit。给出具体模型 ID。
3. 集成模式：展示 3-5 行调用库并使用所需属性（`.pos_`、`.dep_`、`.head`）的代码。
4. 待测失效情况：名词与动词歧义（`saw`、`book`、`can`）及介词短语附着歧义（PP-attachment ambiguity）是经典陷阱。抽取 20 个输出人工检查。

拒绝推荐自行编写解析器。从零构建解析器是研究项目，不是应用任务。对使用词性标签却不处理大小写变体的流水线，指出其脆弱性。
```

## 练习(Ejercicios)

1. **简单。**En pequeños ejemplos de etiquetas (como el NLTK) se utiliza la mayor frecuencia de etiquetas en el texto, la tasa de precisión de las oraciones retenidas, se verifica alrededor del 85% de los resultados.
2. **中等。**                                                                                                                                                                                                                                                              
3. **困难。**Usó el espacio Cy dependiente análisis de 1000 ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemplos de ejemp

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词性标签（POS tag） | 词的类型 | 语法类别，PTB 有 36 个，UD 有 17 个。 |
| Penn Treebank | 标准标签集 | 英语专用，细分动词时态与名词的数。 |
| 通用依存（Universal Dependencies） | 多语言标签集 | 比 PTB 更粗，与语言无关，是跨语言工作的默认选择。 |
| 依存解析（Dependency parse） | 句子树 | 每个词有一个中心词，每条边有一种语法关系。 |
| Viterbi | 动态规划（Dynamic programming） | 给定发射与转移概率，寻找概率最高的标签序列。 |

## 延伸阅读(Lea más)

- [Jurafsky 与 Martin：《语音与语言处理》（Speech and Language Processing）第 8、18 章](https://web.stanford.edu/~jurafsky/slp3/)El tema es el tema de la investigación.
- [通用依存（Universal Dependencies）项目](https://universaldependencies.org/): varios multilinguistas de análisis de diferentes idiomas.
- [spaCy 语言特征指南](https://spacy.io/usage/linguistic-features)¿Qué es esto ?`Token`Referencias prácticas de las diferentes características de la exposición
- [Chen 与 Manning（2014）：使用神经网络的快速准确依存解析器（A Fast and Accurate Dependency Parser using Neural Networks）](https://nlp.stanford.edu/pubs/emnlp2014-depparser.pdf)El estudio de la teoría de la evolución de los nervios se ha desarrollado en el campo de la investigación.
