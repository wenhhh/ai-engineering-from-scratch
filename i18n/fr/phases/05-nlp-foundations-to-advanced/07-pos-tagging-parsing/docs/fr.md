# 词性标注与句法解析(POS Tagging et parsing syntaxique)

> Le langage n'a pas été pris en compte, mais chaque ligne de LLM a besoin d'un test structurel.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理，Text Processing），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## 问题(Le problème)

Le terme "lématisation" est utilisé pour désigner les personnes qui ont besoin de l'étiquette.`running`C'est un mot, un mot, un mot, un mot.`run`Je ne sais pas .`better`Il est un mot qui ne peut être récupéré.`good`Il y a une autre.

Cette phrase est derrière un tout petit domaine. Le terme "label" est utilisé dans le langage de la langue de l'autre langue.

应用界却没有──每条结构化提取流水线底层仍使用词性与依赖树)──LLM 生成的 JSON 要按语法约束验证;问答系统通过依赖解析分解查询;机器翻译质量评估器检查解析树的对齐──

Ces valeurs doivent être maîtrisées.

## 概念(Le concept)

**词性标注（POS tagging）**Pour chaque mot, il y a une classe de mots.**Penn Treebank（PTB）**标签集是英语默认选择,共 36标签,区分之细可能让普通读者觉得繁:`NN`Pour le nombre de mots,`NNS`Pour le nombre de mots,`NNP`Pour un seul mot,`VBD`Pour le passé,`VBZ`Pour le troisième, il y a un nombre de mots.**通用依存（Universal Dependencies，UD）**标签集粒度更粗,共 17 标签,且与语言无关, est devenu le choix par défaut du travail translinguiste.

```
The/DET cats/NOUN were/AUX running/VERB at/ADP 3pm/NOUN ./PUNCT
```

**句法解析（Syntactic parsing）**Il existe deux formes principales:

- **成分句法解析（Constituency parsing）。**Nom: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: N°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n°: n
- **依存句法解析（Dependency parsing）。**Chaque mot a un mot central dont il dépend, et il est aussi appelé " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " mot central " ou " central " ou " mot central " ou " central " ou " central " ou " central " ou " central " ou " central " ou " central " ou " central " ou " central " ou " central " ou " central " ou " central " ou " central " ou " central " ou " central " ou " " central " ou " " " central " ou " " " " central " ou " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " "

依存解析 a été développé en 2010 parce qu'il peut naturellement se transformer en différentes langues, en particulier dans les langues de départ.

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

## 动手实现(Cachez-le)

### 步骤 1: la ligne de référence la plus fréquente des balises)

Le marqueur de mots le plus simple à utiliser: pour chaque mot prédiction il est le marqueur le plus fréquent de l'entraînement.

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

Dans la bibliothèque de langage brown, le taux de précision de cette base est d'environ 85%.

### 步骤 2: 2元 HMM 标注器(Bigram HMM étiquetteur)

建模序列的联合概率:

```math
P(\text{tags}, \text{words}) = \prod_i P(\text{tag}_i \mid \text{tag}_{i-1}) \cdot P(\text{word}_i \mid \text{tag}_i)
```

Utilisation de deux tables: la probabilité de transfert, qui est la probabilité de l'étiquette actuelle; la probabilité d'émission, qui est la probabilité du mot de l'étiquette actuel.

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

L'augmentation de la HMM en deux devises dans le Brun atteint environ 93% de précision.`DET NOUN`- Je suis toujours là.`NOUN DET`Je suis là.

### 步骤 3: Pourquoi les taggers modernes battent-ils ça ?

La probabilité de transfert et d'émission est localisée, impossible à saisir.`saw`Dans le film, il est écrit que le taux de CRF peut atteindre environ 97% (BiLSTM-CRF ou Transformer) et que le taux de CRF peut atteindre environ 98%+.

La limite maximale de cette tâche est déterminée par les étiquetteurs. Le taux de conformité des étiquetteurs artificiels à Penn Treebank est d'environ 97%.

### 步骤 4: dépendance analyse概述

De la conception de la réalisation complète à la réalisation dépassant la portée du cours, les enseignants doivent comprendre deux types de méthodes traditionnelles:

- **基于转移（Transition-based）**Le résolveur de l'arc, comme arc-eager、arc-standard, similaire à la transition 归约(Shift-reducer) résolveur:读取词元,移进,再通过创建弧的归约动作处理──贪心解码速度快──经典实现是马尔特帕尔塞,现代神经版本是陈与曼宁的转移式解析器──
- **基于图（Graph-based）**Le modèle de l'arbre de résolution est le modèle de résolution de l'arbre de résolution de l'arbre de résolution de l'arbre de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution.

La plupart des applications sont directement utilisées dans les espaces:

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

De bas à haut`dep`La structure du langage de la phrase est claire.

## 实际应用(Utilisez-le)

Chaque production de PNL est fournie par des résolutifs de langage et de dépendance dans le cadre de la ligne de référence.

- **spaCy**(le secteur de l'énergie)`en_core_web_sm`- Je suis là .`md`- Je suis là .`lg`- Je suis là .`trf`): rapidité, précision, avec分词、NER、词形还原集成──`token.tag_`Il est Penn 标签,`token.pos_`est UD 标签,`token.dep_`C'est une dépendance.
- **Stanford NLP（stanza）**Le programme de base de Stanford, qui a atteint un niveau de perfectionnement dans plus de 60 langues.
- **trankit**Le taux de conversion est élevé.
- **NLTK**- Le numéro de la liste:`pos_tag`可用但较慢、较旧,适合教学

### 2026 年仍然重要的用途 ((Lorsque cela importe encore en 2026)

- **词形还原（Lemmatization）。**Le premier est que les mots doivent être correctement retournés en forme.
- **从 LLM 输出中结构化提取（Structured extraction）。**验证生成句子 obéir à la loi du langage, comme le principal
- **基于方面的情感分析（Aspect-based sentiment）。** dépendant de la résolution vous dire quel est le nom de la phrase 
- **查询理解（Query understanding）。**films réalisés par Wes Anderson et mettant en vedette Bill Murray(Wes Anderson 执导、Bill Murray 主演的电影)可通过解析分解为结构化约束──
- **跨语言迁移（Cross-lingual transfer）。**L'UD 标签和依赖与语言无关, il est donc possible de réaliser une analyse structurée de zéro échantillon de nouvelles langues.
- **低计算量流水线（Low-compute pipelines）。**无法交付 Transformer 时,词性加依解析再加专名词典, encore être capable de réaliser au-delà de l'attente.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-grammar-pipeline.md`- Le numéro de la liste:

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

## 练习(Les exercices)

1. **简单。**Dans les petits étiquettes de référence, le taux de précision des phrases retenues est d'environ 85%.
2. **中等。** training                                                                                                                                                                                                                                                              
3. **困难。**Utilisation de l'espace  dépendant de la résolution à partir de 1000 phrases                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词性标签（POS tag） | 词的类型 | 语法类别，PTB 有 36 个，UD 有 17 个。 |
| Penn Treebank | 标准标签集 | 英语专用，细分动词时态与名词的数。 |
| 通用依存（Universal Dependencies） | 多语言标签集 | 比 PTB 更粗，与语言无关，是跨语言工作的默认选择。 |
| 依存解析（Dependency parse） | 句子树 | 每个词有一个中心词，每条边有一种语法关系。 |
| Viterbi | 动态规划（Dynamic programming） | 给定发射与转移概率，寻找概率最高的标签序列。 |

## 延伸阅读(Profondir la lecture)

- [Jurafsky 与 Martin：《语音与语言处理》（Speech and Language Processing）第 8、18 章](https://web.stanford.edu/~jurafsky/slp3/)Le pouvoir de l'enseignement et de la réflexion
- [通用依存（Universal Dependencies）项目](https://universaldependencies.org/): collection de différents groupes de données et de divers groupes de données.
- [spaCy 语言特征指南](https://spacy.io/usage/linguistic-features)- Le numéro de la liste:`Token`Les références pratiques de l'exposition à l'information
- [Chen 与 Manning（2014）：使用神经网络的快速准确依存解析器（A Fast and Accurate Dependency Parser using Neural Networks）](https://nlp.stanford.edu/pubs/emnlp2014-depparser.pdf): faire entrer le désolateur neurologique dans les thèmes principaux.
