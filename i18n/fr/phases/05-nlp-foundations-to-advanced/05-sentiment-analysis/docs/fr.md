# L'analyse des sentiments

> La plupart des connaissances requises par les classes de texte traditionnels peuvent être trouvées ici.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~75 分钟

## 问题(Le problème)

La nourriture n'était pas bonne.

Le jugement émotionnel semble simple: le commentateur dit aimer ou non quelque chose, donne à la phrase un label personnel. Il est devenu un classique de la PNL, car chaque situation qui semble simple est une tâche difficile.`tight`Avec le temps dans les commentaires`tight`C'est différent.

L'analyse émotionnelle est un terrain d'expérience pratique de la PNL traditionnelle. Comprendre chaque ligne de base simple (baseline) Pourquoi va-t-il manquer de manière spécifique, on peut comprendre pourquoi il faut développer un modèle plus fort.

## 概念(Le concept)

L'analyse des émotions traditionnelles est divisée en deux étapes.

1. **表示（Represent）。**Pour le texte, le texte est en forme de texte.
2. **分类（Classify）。**Dans le modèle de marquage, il est adapté à un modèle de ligne, par exemple le simple Béries, le retour logique ou le support du modèle de taille (SVM)

Le modèle de base est le plus simple possible. Il suppose que chaque caractéristique est indépendante de l'autre, après un étiquette déterminé.`P(word | positive)`Avec `P(word | negative)`Les résultats sont plutôt remarquables. La raison en est que, face aux caractéristiques de la littérature rare et aux données de taille moyenne, les classificateurs se préoccupent davantage de la tendance de chaque mot à la catégorie, plutôt que de la tendance à la taille de la base.

Le retour à la logique modifie l'hypothèse d'indépendance. Elle est utilisée pour chaque caractéristique du pouvoir d'apprentissage, y compris le pouvoir négatif.`not good`Pour les deux mots qui n'ont jamais été marqués, le simple Béyaïs ne fait pas cela.

```figure
sentiment-logits
```

## 动手实现(Cachez-le)

### 步骤 1: un véritable mini-ensemble de données)

```python
POSITIVE = [
    "absolutely loved this movie",
    "beautiful cinematography and a great story",
    "one of the best films of the year",
    "brilliant acting from the lead",
    "heartwarming and funny",
]

NEGATIVE = [
    "boring and far too long",
    "not worth your time",
    "the plot made no sense",
    "terrible acting, awful script",
    "i want my two hours back",
]
```

Il est utilisé pour des milliers de modèles, comme IMDb, SST-2, Yelp polarité, les principes mathématiques sont complètement les mêmes.

### 步骤 2: de la零 réalisation de plusieurs projets à la simple Bayes (Multinomial Naive Bayes à partir de zéro)

```python
import math
from collections import Counter


def train_nb(docs_by_class, vocab, alpha=1.0):
    class_priors = {}
    class_word_probs = {}
    total_docs = sum(len(d) for d in docs_by_class.values())

    for cls, docs in docs_by_class.items():
        class_priors[cls] = len(docs) / total_docs
        counts = Counter()
        for doc in docs:
            for token in doc:
                counts[token] += 1
        total = sum(counts.values()) + alpha * len(vocab)
        class_word_probs[cls] = {
            w: (counts[w] + alpha) / total for w in vocab
        }
    return class_priors, class_word_probs


def predict_nb(doc, class_priors, class_word_probs):
    scores = {}
    for cls in class_priors:
        s = math.log(class_priors[cls])
        for token in doc:
            if token in class_word_probs[cls]:
                s += math.log(class_word_probs[cls][token])
        scores[cls] = s
    return max(scores, key=scores.get)
```

Il n'y a pas de préférence pour les mots non vus dans un certain type de langue.`alpha=0.01`,教学默认使用 `alpha=1.0`Il y a une autre.

### 步骤 3: de zéro réaliser la logique de retour (Régression logistique à partir de zéro)

```python
import numpy as np


def sigmoid(x):
    return 1.0 / (1.0 + np.exp(-np.clip(x, -20, 20)))


def train_lr(X, y, epochs=500, lr=0.05, l2=0.01):
    n_features = X.shape[1]
    w = np.zeros(n_features)
    b = 0.0
    for _ in range(epochs):
        logits = X @ w + b
        preds = sigmoid(logits)
        err = preds - y
        grad_w = X.T @ err / len(y) + l2 * w
        grad_b = err.mean()
        w -= lr * grad_w
        b -= lr * grad_b
    return w, b


def predict_lr(X, w, b):
    return (sigmoid(X @ w + b) >= 0.5).astype(int)
```

L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2`0.01`- Je suis en train de faire des modifications.

### 步骤 4: traitement négation de cette situation de défaillance

考虑not good和not bad──词袋分类器 voir ce qu'il y a de plus important à voir`{not, good}`Avec `{not, bad}`, sera basé sur l'entraînement qui apparaît plus pour apprendre.`not_good`et `not_bad`Les étudiants peuvent apprendre à se faire des amis.

Si vous n'avez pas de deux-values, il y a une méthode plus grossière mais efficace:**否定作用域标记（Negation scoping）**在否定词后的词元前加`NOT_`, jusqu'à ce que le point suivant soit terminé.

```python
NEGATION_WORDS = {"not", "no", "never", "nor", "none", "nothing", "neither"}
NEGATION_TERMINATORS = {".", "!", "?", ",", ";"}


def apply_negation(tokens):
    out = []
    negate = False
    for token in tokens:
        if token in NEGATION_TERMINATORS:
            negate = False
            out.append(token)
            continue
        if token in NEGATION_WORDS:
            negate = True
            out.append(token)
            continue
        out.append(f"NOT_{token}" if negate else token)
    return out
```

```python
>>> apply_negation(["not", "good", "at", "all", ".", "but", "funny"])
['not', 'NOT_good', 'NOT_at', 'NOT_all', '.', 'but', 'funny']
```

Je suis là.`good`Avec `NOT_good`Les codes de traitement préalable peuvent être utilisés pour améliorer la précision des données sur les tests de base émotionnelle.

### 步骤 5: Indicateurs d'évaluation importants

Les réalités émotionnelles sont généralement de 70 à 80% de l'échantillon positif ou de 70 à 80% de l'échantillon négatif; la plupart des classifications peuvent obtenir un taux d'exactitude de 80%, mais sans valeur.

- **每类精确率与召回率（Per-class precision and recall）。**Chaque classe, en moyenne macro-médiane, peut être obtenue en équilibre de classe avec une valeur unique.
- **宏平均 F1（Macro-F1，不平衡数据的主要指标）。**Les classes F1 partagent le taux d'équilibre de la classe F1 par rapport au taux d'équilibre de la classe F1 par rapport au taux d'équilibre de la classe F1 par rapport au taux d'équilibre de la classe F1 par rapport au taux d'équilibre de la classe F1 par rapport au taux d'équilibre de la classe F1 par rapport au taux d'équilibre de la classe F1 par rapport au taux d'équilibre de la classe F1 par rapport au taux d'équilibre de la classe F1 par rapport au taux d'équilibre de la classe F1 par rapport au taux d'équilibre de la classe F1 par rapport au taux d'équilibre de la classe F1 par rapport au taux d'équilibre de la classe F1 par rapport au taux d'équilibre de la classe F1 par rapport au taux d'équilibre de la classe F1.
- **加权 F1（Weighted-F1，备选指标）。**En effet, la moyenne de l'échelle de l'entreprise est comparable à la moyenne de l'échelle de l'entreprise, mais elle est augmentée en fonction de la fréquence de classe.
- **混淆矩阵（Confusion matrix）。**報告原始計. ⇒ Dans la confiance de tout indicateur de la quantité, il est nécessaire de le vérifier, il peut révéler quel modèle a mélangé deux catégories.
- **每类错误样本（Per-class error samples）。**Chaque classe tire 5 erreurs de prédiction et de lecture.

), rapport **ROC 曲线下面积（AUROC）**和**精确率–召回率曲线下面积（AUPRC）**Les minorités sont généralement les plus sensibles à la population, comme les envois de spam, la fraude, les émotions rares.

**应避免的常见错误。**Dans les données non équilibrées, le rapport de la moyenne F1 (micro-F1) plutôt que la moyenne F1 (majorité de classes) semble avoir un score très élevé.

```python
def evaluate(y_true, y_pred):
    tp = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 1)
    fp = sum(1 for t, p in zip(y_true, y_pred) if t == 0 and p == 1)
    fn = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 0)
    tn = sum(1 for t, p in zip(y_true, y_pred) if t == 0 and p == 0)
    precision = tp / (tp + fp) if tp + fp else 0
    recall = tp / (tp + fn) if tp + fn else 0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0
    return {"tp": tp, "fp": fp, "tn": tn, "fn": fn, "precision": precision, "recall": recall, "f1": f1}
```

## 实际应用(Utilisez-le)

Je peux vraiment le faire.

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

pipe = Pipeline([
    ("tfidf", TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True, stop_words=None)),
    ("clf", LogisticRegression(C=1.0, max_iter=1000)),
])
pipe.fit(X_train, y_train)
print(pipe.score(X_test, y_test))
```

Attention trois points:`stop_words=None`保留否定词;`ngram_range=(1, 2)`加入二元词组, faire `not good`成为特征(skikit-learn 用空格连接两个词);`sublinear_tf=True`抑制重复词──These trois keywords, c'est la différence entre les lignes de base de 75% et les lignes de base de 85% de la SST-2

### 何时使用 Transformer(Quand pour atteindre un transformateur)

- Révélation du sarcasme: le modèle traditionnel ici sera inefficace, pas d'exception.
- 文档中途情感发生变变的长评论──
- 基于方面情感分析 (基于方面情感分析) Camera était super mais la batterie était terrible. (相机很好,但电池很差──) You need to将情感归属到具体方面,只能使用变压器或结构化输出模型──
- Non-anglais, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources, langue à faible ressources.

Si vous avez besoin de ces compétences, sautez directement à la phase 7 (Transformer profondément dans la résolution)

### La trappe de la reproductibilité)

Le nouveau modèle émotionnel est une opération ordinaire, mais il n'est pas réévalué. Le taux de précision du thèse utilise des données spécifiques à la division, à la pré-traitement et à la fractionnement spécifique. Si vous comparez le nouveau modèle au thèse, en ne utilisant pas la même ligne de flux, le déficit vous induira en erreur.

## 交付成果(Envoyez-le)

保存为 `outputs/prompt-sentiment-baseline.md`- Le numéro de la liste:

```markdown
---
name: sentiment-baseline
description: 为新数据集设计情感分析（Sentiment analysis）基线。
phase: 5
lesson: 05
---

根据数据集描述（领域、语言、规模、标签粒度、延迟预算），输出：

1. 特征提取方案：指定分词器、n 元词组范围、停用词策略（通常保留）、否定处理（作用域前缀或二元词组）。
2. 分类器：基线用朴素贝叶斯，生产用逻辑回归；只有领域需要反讽、方面分析或跨语言能力时才用 Transformer。
3. 评估计划：报告精确率、召回率、F1、混淆矩阵和每类错误样本，而不只是标量。
4. 部署后应监控的一种失效情况。领域漂移（Domain drift）和反讽是最主要的两种。

拒绝为情感任务推荐移除停用词。类别不平衡（如 90% 正面）时，拒绝只报告准确率。指出子词丰富的语言需要 FastText 或 Transformer 嵌入，而不是词级 TF-IDF。
```

## 练习(Les exercices)

1. **简单。**Dans un petit apprentissage,`apply_negation`Pour les étapes de traitement préalable, la mesure F1  modification dans les petits données émotionnelles
2. **中等。**实现类别加权逻辑回归(régrésion logistique pondérée par classe): donner à un petit apprentissage 传入 `class_weight="balanced"`, ou de la mesure de la température de l'auto-orientation.
3. **困难。**Dans le modèle émotionnel, il est possible de former un deuxième classifiant, de construire un testeur de réaction.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 极性（Polarity） | 正面或负面 | 二元标签，有时扩展为中性或更细粒度标签，如五星评分。 |
| 基于方面的情感分析（Aspect-based sentiment） | 每个方面的极性 | 将情感归属到文本提及的具体实体或属性。 |
| 否定作用域标记（Negation scoping） | 翻转附近词元 | 给“not”之后的词元加 `NOT_` 前缀，直到标点。 |
| 拉普拉斯平滑（Laplace smoothing） | 计数加 1 | 防止朴素贝叶斯出现零概率特征。 |
| L2 正则化（L2 regularization） | 缩小权重 | 在损失中加入 `lambda * sum(w^2)`，对稀疏文本特征至关重要。 |

## 延伸阅读(Profondir la lecture)

- [Pang 与 Lee（2008）：观点挖掘与情感分析（Opinion Mining and Sentiment Analysis）](https://www.cs.cornell.edu/home/llee/opinion-mining-sentiment-analysis-survey.html)Le texte est en partie composé de deux parties:
- [Wang 与 Manning（2012）：基线与二元词组，简单而有效的情感和主题分类（Baselines and Bigrams: Simple, Good Sentiment and Topic Classification）](https://aclanthology.org/P12-2018/)Le thème de la rédaction de l'article est:
- [scikit-learn 文本特征提取文档](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction)- Le numéro de la liste:`CountVectorizer`- Je suis là.`TfidfVectorizer`及各调节参数的参考──
