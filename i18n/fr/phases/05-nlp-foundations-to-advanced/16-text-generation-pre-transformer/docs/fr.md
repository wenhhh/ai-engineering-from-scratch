# Transformateur 之前的文本生成:N 元语法语言模型(Génération de texte avant les transformateurs  N-gramme Modèles de langage)

> Un mot fait un modèle imprévu, explique que le modèle n'est pas assez bon.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理 Text Processing）、阶段 2 · 14（朴素贝叶斯 Naive Bayes）
**Time:** 约 45 分钟

## 问题(Le problème)

Avant l'apparition de Transformer、RNN 和词嵌入, un modèle de langage passe par la statistique d'un mot connecté `n-1`个词后面的频率来预测 下一个词――统计发现,the cat → sat 出现 47 次,the cat → jumped 出现 12 次,the cat → frigerator 出现 0 次――归结后便得到概率分布──

C'est le modèle de langage N 元语法模型 (N-gram Language Model) ⋅ de 1980 à 2015, il a soutenu tous les reconnaisseurs de langage ⋅ le vérificateur d'orthographe et le système de traduction automatique basé sur le langage courte ⋅ dans le cadre de la construction de langage à faible coût, il est encore en usage aujourd'hui ⋅

Le problème intéressant réside dans la façon de traiter les séquences N 元语法. Le modèle de calcul original donne une probabilité de zéro à toute séquence inédite, ce qui entraîne des conséquences désastreuses: les phrases sont longues, presque toutes les phrases contiennent au moins une séquence inédite.

## 概念(Le concept)

![N 元语法模型：计数、平滑、生成](../assets/ngram.svg)

### 预测游戏(Le jeu de prédiction)

Avant l'émergence de ces mécanismes, une expérience avait déjà défini ce qu'est un modèle linguistique.

Les nombres de conjectures ne sont pas des détails sans importance. Ils sont un code sans perte du texte: remettre la séquence de conjectures à un autre conjectureur entièrement identique, l'autre peut reconstruire chaque lettre, car à chaque position tout le monde sait certainement le code de conjecture.

Shannon a mené cette expérience en 1951 et a obtenu une valeur numérique qui influence encore aujourd'hui le domaine. Elle contient 27 caractères en lettres.`log2(27) ≈ 4.75`Les résultats sont calculés par des estimateurs humains, avec des résultats entre 0,6 et 1,3 pour chaque lettre.

Chaque modèle de langue est un joueur mécanique du jeu, chaque valeur de l'évaluation dans cette classe est son score de jeu:

- **交叉熵损失（Cross-Entropy Loss）**Le modèle est le code de chaque symbole. Le modèle de langue est en fait le score minimum nécessaire dans le jeu de devinettes.
- **困惑度（Perplexity）**Oui `2^bits`(ou `e^nats`), indique que le modèle complète la conjecture et est encore confronté à des facteurs de différence.
- **上下文长度就是玩家的记忆。**Le modèle de mémoire de trois mots est composé de deux mots, le Transformer utilise 100 000 mots pour jouer à la même partie.

Attention aux variations de l'unité: ce jeu en caractères et en caractères`log2`) compte, et le N 元语法公式按词级词元以奈特(Nats, naturel对数) compte分──由于以奈特计算的困惑度 `e^H`C' est comme si on le comptait.`2^H`, deux points de vue sont la même mesure, juste unité différente.

```figure
prediction-game
```

**N 元语法概率（N-gram Probability）：**`P(w_i | w_{i-n+1}, ..., w_{i-1})`❖ Fixée `n`, habituellement trois langues, trois langues, quatre langues, quatre langues, selon le calcul:

```math
P(w \mid \text{context}) = \frac{\mathop{\mathrm{count}}(\text{context}, w)}{\mathop{\mathrm{count}}(\text{context})}
```

**零计数问题（Zero-Count Problem）。**Une étude de 2007 sur la bibliothèque de langages Brown a révélé que même en utilisant un modèle de langage à quatre états, 30% des langages à quatre états n'étaient pas apparus dans l'entraînement.

**按复杂程度递增的平滑方法（Smoothing）：**

1. **拉普拉斯平滑（Laplace，加一）。**Pour chaque chiffre, il y a un simple, mais pour les rares événements, il y a peu d'effet.
2. **Good-Turing。**Selon la fréquence de la fréquence, redistribuer la qualité de la probabilité des événements à forte fréquence aux événements invisibles.
3. **插值（Interpolation）。**Utilisation de la valeur de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement de l'établissement
4. **回退（Backoff）。**Si le nombre de mots n'est nul, on revient à (N-1) les mots n'est pas encore n'est pas n'est pas n n n n est pas n n n n est pas n n n n est pas n n n n est pas n n n n est pas n n n n est pas n n n n est pas n n n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n est n
5. **绝对折扣（Absolute Discounting）。**Déduction de tous les rabais fixes`D`, répartir la qualité de la probabilité de libération sur les événements invisibles.
6. **Kneser-Ney。**绝对折扣,加上对低阶模型的巧妙选择:使用*续接概率(Continuation Probability)*,即一个词出现多少种上下文中,而不是原始频率──

Kneser-Ney a une profonde idée de l'évolution de la population. Il est courant que la population de San Francisco soit très faible. Il est donc probable que la population de San Francisco soit plus faible.

**评估：困惑度（Perplexity）。**Dans les ensembles de tests laissés, le calcul de la moyenne négative de chaque mot à un nombre similaire, le recouvrement de l'indice, le plus bas, le plus bon, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas, le plus bas.

```math
\text{perplexity} = \exp\left(-\frac{1}{N} \sum_i \log P(w_i \mid \text{context}_i)\right)
```

```figure
ngram-backoff
```

## 动手实现(Cachez-le)

### 步骤 1: trois unités de calcul de la langue

```python
from collections import Counter, defaultdict


def train_ngram(corpus_tokens, n=3):
    ngrams = Counter()
    contexts = Counter()
    for sentence in corpus_tokens:
        padded = ["<s>"] * (n - 1) + sentence + ["</s>"]
        for i in range(len(padded) - n + 1):
            ctx = tuple(padded[i:i + n - 1])
            word = padded[i + n - 1]
            ngrams[ctx + (word,)] += 1
            contexts[ctx] += 1
    return ngrams, contexts


def raw_probability(ngrams, contexts, context, word):
    ctx = tuple(context)
    if contexts.get(ctx, 0) == 0:
        return 0.0
    return ngrams.get(ctx + (word,), 0) / contexts[ctx]
```

输入是分词后的句子列表,输出是 N 元语法计数和上下文计数──`<s>`et `</s>`C'est le bord de la ligne.

### 步骤 2: Rapprochement de la place

```python
def laplace_probability(ngrams, contexts, vocab_size, context, word):
    ctx = tuple(context)
    numerator = ngrams.get(ctx + (word,), 0) + 1
    denominator = contexts.get(ctx, 0) + vocab_size
    return numerator / denominator
```

 Pour chaque compte à 1 , bien que l'équivaillement soit réalisé, la distribution à la probabilité d'événements invisibles est trop élevée, et elle nuit également aux événements connus mais rares 

### 步骤 3:Kneser-Ney (en anglais)

```python
def kneser_ney_bigram_model(corpus_tokens, discount=0.75):
    unigrams = Counter()
    bigrams = Counter()
    unigram_contexts = defaultdict(set)

    for sentence in corpus_tokens:
        padded = ["<s>"] + sentence + ["</s>"]
        for i, w in enumerate(padded):
            unigrams[w] += 1
            if i > 0:
                prev = padded[i - 1]
                bigrams[(prev, w)] += 1
                unigram_contexts[w].add(prev)

    total_unique_bigrams = sum(len(ctx_set) for ctx_set in unigram_contexts.values())
    continuation_prob = {
        w: len(ctx_set) / total_unique_bigrams for w, ctx_set in unigram_contexts.items()
    }

    context_totals = Counter()
    for (prev, w), count in bigrams.items():
        context_totals[prev] += count

    unique_follow = defaultdict(set)
    for (prev, w) in bigrams:
        unique_follow[prev].add(w)

    def prob(prev, w):
        count = bigrams.get((prev, w), 0)
        denom = context_totals.get(prev, 0)
        if denom == 0:
            return continuation_prob.get(w, 1e-9)
        first_term = max(count - discount, 0) / denom
        lambda_prev = discount * len(unique_follow[prev]) / denom
        return first_term + lambda_prev * continuation_prob.get(w, 1e-9)

    return prob
```

Il y a trois parties.`continuation_prob`Le mot apparaît en plusieurs versions différentes de la langue française.`lambda_prev`La probabilité de la libération de réduction est la qualité de la probabilité de la libération de réduction, utilisée pour augmenter le droit de retour.

### 步骤 4: par le biais de la prise de vue

```python
import random


def generate(prob_fn, vocab, prefix, max_len=30, seed=0):
    rng = random.Random(seed)
    tokens = list(prefix)
    for _ in range(max_len):
        candidates = [(w, prob_fn(tokens[-1], w)) for w in vocab]
        total = sum(p for _, p in candidates)
        r = rng.random() * total
        acc = 0.0
        for w, p in candidates:
            acc += p
            if r <= acc:
                tokens.append(w)
                break
        if tokens[-1] == "</s>":
            break
    return tokens
```

Pour obtenir une sortie similaire à la recherche de faisceaux, vous pouvez choisir chaque étape argmax, puis ajouter un petit paramètre de régulation de la température.

### 步骤 5: La perplexité

```python
import math


def perplexity(prob_fn, sentences):
    total_log_prob = 0.0
    total_tokens = 0
    for sentence in sentences:
        padded = ["<s>"] + sentence + ["</s>"]
        for i in range(1, len(padded)):
            p = prob_fn(padded[i - 1], padded[i])
            total_log_prob += math.log(max(p, 1e-12))
            total_tokens += 1
    return math.exp(-total_log_prob / total_tokens)
```

越低越好── sur la base de la base de langage Brown, la confusion du modèle KN est d'environ 140 − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − − −

## 实际应用(Utilisez-le)

- **经典 NLP 教学。**C'est la meilleure façon de comprendre la situation et de la comprendre.
- **KenLM。**Le niveau de production N 元语法库, dans le système de traduction de la langue et du langage est chargé de réévaluer les résultats.
- **端侧自动补全（On-Device Autocomplete）。**Le modèle de trois langues dans le tableau de bord, jusqu'à présent.
- **基线（Baselines）。**Avant de déclarer que le modèle de langage neural se déplace bien, il faut d'abord calculer la confusion du modèle de langage neural.

## 交付成果(Envoyez-le)

保存为 `outputs/prompt-lm-baseline.md`- Le numéro de la liste:

```markdown
---
name: lm-baseline
description: 在训练神经语言模型之前，构建可复现的 N 元语法语言模型基线。
phase: 5
lesson: 16
---

给定语料库和目标用途（预测下一个词、重评分、困惑度基线），输出：

1. N 元语法阶数（N-gram Order）。普通英语使用三元语法，语料库很大时使用四元语法，语音重评分使用五元语法。
2. 平滑（Smoothing）。默认使用改进 Kneser-Ney；拉普拉斯平滑仅用于教学。
3. 库（Library）。生产环境使用 `kenlm`，教学使用 `nltk.lm`，只有为了学习才自己实现。
4. 评估（Evaluation）。报告留出集困惑度，训练集与测试集保持一致的分词方式。

拒绝报告所比较系统使用不同分词方式计算出的困惑度：只有在分词完全相同时，困惑度数值才可比较。标注测试集的词表外词（OOV）比例；除非训练时预留特殊的 <UNK> 词元，否则 KN 对 OOV 的处理效果很差。
```

## 练习(Les exercices)

1. **简单。**En train de préparer le modèle de langage de Shakespeare contenant 1000 phrases, il est possible de générer 20 phrases.
2. **中等。**En ce qui concerne la classification des données de Shakespeare, le modèle de KN pour réaliser le calcul du confusion, et comparé à celui de Lapras, il faut voir que le KN réduira le confusion de 30 à 50%.
3. **困难。**构建三元语法拼写纠错器:给定拼错的词及其上下文,生成修正候选人,按语言模型中的上下文概率排序──在公开的Birkbeck 拼写语料库上评估──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| N 元语法（N-gram） | 词序列 | 连续 `n` 个词元组成的序列。 |
| 平滑（Smoothing） | 避免零概率 | 重新分配概率质量，使未见事件获得非零概率。 |
| 困惑度（Perplexity） | 语言模型质量指标 | 在留出数据上计算 `exp(-average log-prob)`，越低越好。 |
| 回退（Backoff） | 退回较短上下文 | 三元语法计数为零时，使用二元语法。Katz 回退将其形式化。 |
| Kneser-Ney | 最好的 N 元语法平滑方法 | 绝对折扣加上用于低阶模型的续接概率。 |
| 续接概率（Continuation Probability） | KN 特有 | `P(w)` 按 `w` 出现的上下文数量加权，而不是按原始计数加权。 |
| 文本熵（Entropy of Text） | 每个符号的信息量 | 给定上下文，编码下一个符号所需的平均比特数。Shannon 在 1951 年对印刷英语的估计，使用最多 100 个字母的上下文，得到每字母 0.6–1.3 比特；这一测量早于任何模型。 |

## 延伸阅读(Profondir la lecture)

- [Shannon（1951）：印刷英语的预测与熵（Prediction and Entropy of Printed English）](https://www.princeton.edu/~wbialek/rome/refs/shannon_51.pdf): Guess game experiment, définit tous les modèles de langage qui sont encore en cours d'optimisation.
- [Jurafsky 与 Martin：《语音与语言处理》（Speech and Language Processing）第 3 章，2026 年草稿](https://web.stanford.edu/~jurafsky/slp3/3.pdf):N 元语法语言模型与平滑方法的经典讲解──
- [Chen 与 Goodman（1998）：语言建模平滑技术的实证研究（An Empirical Study of Smoothing Techniques for Language Modeling）](https://dash.harvard.edu/handle/1/25104739): Confirmer Kneser-Ney pour le meilleur N 元语法平滑方法的论文──
- [Kneser 与 Ney（1995）：M 元语法语言建模的改进回退方法（Improved Backing-off for M-gram Language Modeling）](https://ieeexplore.ieee.org/document/479394):original KN 论文。
- [KenLM](https://kheafield.com/code/kenlm/): Rapidité de production N 元语法语言模型,2026 année encore utilisée dans les applications sensibles à la retardation。
