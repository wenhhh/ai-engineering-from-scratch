# 词性标注与句法解析(POS Tagging e Parsing sintáctico)

> O linguagem foi ignorado, depois cada linha de LLM 流水线都需要验证结构化提取, it came back again.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理，Text Processing），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## 问题(O problema)

第01 课提到,词形还原 (Lemitação) 需要词性标签──不知道 `running`É um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um termo, um, um, um, um, um, um, ou um, um, um, um, um, um, um, ou um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um, um.`run`Não sei .`better`É um termo que não pode ser recuperado.`good`- Não.

Esta frase atrás de um conjunto de áreas. O NLP tradicional passou dois anos perfeccionando-as. Depois disso, o profundo aprendizado as classificou como um pré-treino.

应用界却没有──每条结构化提取流水线底层仍使用词性与依赖树 () ─LLM 生成的 JSON 要按语法约束验证;问答系统通过依赖解析分解查询;机器翻译质量评估器检查解析树的对齐──

Estes valores devem ser adquiridos.

## 概念(O conceito)

**词性标注（POS tagging）**Para cada palavra, é um símbolo de um idioma.**Penn Treebank（PTB）**标签集是英语默认选择,共 36标签,区分之细可能让普通读者觉得繁:`NN`Por um número de palavras,`NNS`Por vezes,`NNP`Por um número de palavras,`VBD`Por causa do passado,`VBZ`Por outro lado, o número de pessoas que estão em situação de desemprego é muito mais elevado.**通用依存（Universal Dependencies，UD）**标签集粒度更粗,共 17 标签,且无关语言, já se tornou uma escolha padrão do trabalho translanguagem.

```
The/DET cats/NOUN were/AUX running/VERB at/ADP 3pm/NOUN ./PUNCT
```

**句法解析（Syntactic parsing）**É uma árvore, com duas formas principais:

- **成分句法解析（Constituency parsing）。**Nome: N.P.P.P. (em inglês)
- **依存句法解析（Dependency parsing）。**Cada palavra tem um centro de dependência (do qual depende)

依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存解析 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存 依存  依存 依存 依存                                      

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

## 动手实现(Construir)

### 步骤 1: máxima frequência 标签基线(mais frequente-tag base)

O marcador de palavras mais simples disponível: para cada palavra, prevê-la como o marcador de respostas mais comum no treino.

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

Na base de dados, a taxa de precisão é de 85%.

### 步骤 2:二元 HMM 标注器(Bigram HMM tagger)

建模序列的联合概率:

```math
P(\text{tags}, \text{words}) = \prod_i P(\text{tag}_i \mid \text{tag}_{i-1}) \cdot P(\text{word}_i \mid \text{tag}_i)
```

Utilize dois gráficos: transfer probabilidade, ou seja, probabilidade de um tag em tempo real; probabilidade de envio, ou seja, probabilidade de um tag em tempo real.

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

O HMM em braço alcança cerca de 93% de precisão.`DET NOUN`常见, e `NOUN DET`- Não.

### 步骤 3: moderno marcador 为何更好(Por que os marcadores modernos vencem isso)

A probabilidade de transferência e de emissão são localizadas, não são captadas.`saw`Em uma série de filmes, eu vi um filme com um nome e um nome, e em um filme com um nome e um nome, eu vi um filme com um nome e um nome.

A limite superior desta tarefa é determinada pelos marcadores. A taxa de concordância dos marcadores artificiais no Penn Treebank é de cerca de 97% e mais de 98% dos modelos podem estar em testes de superalimento.

### 步骤 4: dependência解析概述 (desenho de análise de dependência)

A partir do zero completo implementar dependência de resolução além do alcance da aula, o autor do ensino tem que aprender dois tipos de métodos tradicionais:

- **基于转移（Transition-based）**De acordo com o estudo, o sistema de resolução de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de
- **基于图（Graph-based）**De acordo com o estudo, o estudo de dados de dados sobre a evolução do arbusto em massa é um estudo de dados sobre a evolução do arbusto em massa.

Dois tipos de aplicações de trabalho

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

De baixo para cima`dep`列,句子的语法结构已清楚了──

## 实际应用(Use It)

Cada produção de PNL 库都将词性与依赖解析器作为标准流水线的一部分提供──

- **spaCy**(`en_core_web_sm`- Não .`md`- Não .`lg`- Não .`trf`): 快速、准确,与分词、NER、词形还原集成──`token.tag_`É Penn 标签,`token.pos_`É um símbolo de um país.`token.dep_`É dependência.
- **Stanford NLP（stanza）**O projeto de base de Stanford, o CoreNLP, alcançou o nível de avanço mais elevado em mais de 60 idiomas.
- **trankit**Baseado em Transformador, U.D.
- **NLTK**- Não .`pos_tag`可用但较慢,较旧,适合教学

### 2026 年仍然重要的用途 ((onde isso ainda importa em 2026)

- **词形还原（Lemmatization）。**Não é preciso que o que se passa é um problema.
- **从 LLM 输出中结构化提取（Structured extraction）。**验证生成句子 observar a linguagem, como principal chamado concordância, necessária modificação
- **基于方面的情感分析（Aspect-based sentiment）。**Depende解析 diz-te qual é a formação
- **查询理解（Query understanding）。**filmes dirigidos por Wes Anderson com Bill Murray(Wes Anderson 执导、Bill Murray 主演的电影)可通过解析分解为结构化约束──
- **跨语言迁移（Cross-lingual transfer）。**UD 标签和依赖关系与语言无关, portanto, pode ser feita uma análise estrutural de zero amostras sobre as novas línguas.
- **低计算量流水线（Low-compute pipelines）。**无法交付 Transformer 时,词性加依解析再加专名词典, ainda pode completar mais do que o esperado trabalho。

## 交付成果(Enviá-lo)

保存为 `outputs/skill-grammar-pipeline.md`- Não .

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

## 练习(Exercícios)

1. **简单。**Em pequenos marcadores de texto (como o NLTK) em Brown 子集) com o uso de mais frequência, a quantidade de sentenças que foram mantidas fora (como o NLTK) é de 85%.
2. **中等。** training                                                                                                                                                                                                                                                              
3. **困难。**Usar espaC Cy dependência de análise de 1000 句样本提取主语动词宾语三元组, avaliada em 50 个人工标注三元组.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词性标签（POS tag） | 词的类型 | 语法类别，PTB 有 36 个，UD 有 17 个。 |
| Penn Treebank | 标准标签集 | 英语专用，细分动词时态与名词的数。 |
| 通用依存（Universal Dependencies） | 多语言标签集 | 比 PTB 更粗，与语言无关，是跨语言工作的默认选择。 |
| 依存解析（Dependency parse） | 句子树 | 每个词有一个中心词，每条边有一种语法关系。 |
| Viterbi | 动态规划（Dynamic programming） | 给定发射与转移概率，寻找概率最高的标签序列。 |

## 延伸阅读(Ler mais)

- [Jurafsky 与 Martin：《语音与语言处理》（Speech and Language Processing）第 8、18 章](https://web.stanford.edu/~jurafsky/slp3/)O que é um "exame de qualidade"
- [通用依存（Universal Dependencies）项目](https://universaldependencies.org/): vários linguagem de análise de uso de cross-lingual tags collection
- [spaCy 语言特征指南](https://spacy.io/usage/linguistic-features)- Não .`Token`Referências práticas de todas as características da exposição.
- [Chen 与 Manning（2014）：使用神经网络的快速准确依存解析器（A Fast and Accurate Dependency Parser using Neural Networks）](https://nlp.stanford.edu/pubs/emnlp2014-depparser.pdf)O estudo foi publicado em 18 de janeiro de 2005.
