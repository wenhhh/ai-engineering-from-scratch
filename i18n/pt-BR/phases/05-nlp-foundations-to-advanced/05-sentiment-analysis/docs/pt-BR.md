# 情感分析 (Análise de sentimentos)

> 经典的NLP 任务──传统文文分类需要掌握大部分知识,都能在这里看到──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~75 分钟

## 问题(O problema)

A comida não foi ótima.

情感判断听起来简单:评论员说喜欢或不喜欢某种东西,给句子标签个标签即可──它之所以成为经典 NLP 任务,是因为每种看起来简单的情况背后都藏藏着难例──否定会翻转含义,反也会使它反转──不坏虽然有两个带负含义的词,整体却是正面的──表情符号带带来的信号可能比周围文字还多──领域词汇也很重要:音乐评论中的词汇也很重要:`tight`Com a moda comentários `tight`É diferente.

情感分析是传统NLP的实践实验场――理解每个朴素基线 (Baseline) 为什么会以特定方式失效,就能理解为什么要发明更强的模型――本课从零实现朴素贝叶斯基线,加入逻辑归归 (Logistic regression),并指出哪些陷使生产情感分析成为需要按照规范标准处理的问题――

## 概念(O conceito)

傳統情感分析分兩步──

1. **表示（Represent）。**把文本转换为特征向量,使用词袋(BoW)、TF-IDF 或 n 元词组(n-gram)。
2. **分类（Classify）。**Em um modelo de marcas, o modelo linear é adequado, por exemplo, simplesmente, o modelo de base, o modelo de regresso lógico ou o modelo de apoio.

O simples Bayeux é o modelo mais simples disponível. Supõe-se que cada característica seja independente de um outro, depois de uma marcação determinada.`P(word | positive)`Com`P(word | negative)`O teorema de independência da simplicidade não se encontra claramente em consonância com a realidade, mas é bem estranho.

O regresso lógico modificou a hipótese de independência.`not good`Como um termo de duas divisões caracterizado por um termo de duas divisões, o seu peso é negativo.

```figure
sentiment-logits
```

## 动手实现(Construir)

### 步骤 1: verdadeiro迷你数据集(Um mini-dataset real)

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

Aqui está tentado usar pequenos dados. Em prática, utilizamos milhares de amostras, como IMDb, SST-2, Yelp polaridade, princípios matemáticos completamente iguais.

### 步骤 2: desde zero realizar多项式朴素贝叶斯(Multinomial Naive Bayes do zero)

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

加性平滑(Additive smoothing) 在alpha=1.0 时就是拉普拉斯平滑 (Laplace smoothing) 没有它,某类别中未见的词概率为零,取对数就会出问题在实践中常用`alpha=0.01`,教学默认使用 `alpha=1.0`- Não.

### 步骤 3: de zero realizar lóggica regresso (Regressão logística a partir do zero)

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

L2 正则化(L2 regularisation) aqui é muito importante.`0.01`Começa a fazer.

### 步骤 4:处理否定这一失效情况(Trabajar com a negação)

考虑不好和不坏──词袋分类器 ver o que é `{not, good}`Com`{not, bad}`, vai depender de que grupo de treinamento aparecer mais para aprender.`not_good`和 `not_bad`, considerá-los como diferentes características de aprendizagem, normalmente é suficiente.

Se não houver um termo de dois dólares, há uma maneira mais grosseira, mas eficaz:**否定作用域标记（Negation scoping）**在否定词后的词元前加 `NOT_`Até o próximo ponto de referência.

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

Agora , agora .`good`Com`NOT_good`É diferente, o classificador pode dar-lhes o peso da direção oposta.

### 步骤 5: importantes índices de avaliação (importantes métricas de avaliação)

Quando as classes são desequilibradas, apenas a taxa de precisão pode ser errônea. O material de verdade é geralmente de 70-80% de uma amostra positiva ou de 70-80% de uma amostra negativa.

- **每类精确率与召回率（Per-class precision and recall）。**Cada classe, a média macro-mácromédia, pode ser obtida em conjunto com o valor de uma classe de equilíbrio.
- **宏平均 F1（Macro-F1，不平衡数据的主要指标）。**Classe F1 de divisão de valores de média de igual-verdade.
- **加权 F1（Weighted-F1，备选指标）。**Com uma média de grande porte, mas com frequência de classe aumentada, quando não se equilibra em si tem sentido comercial, com uma média de grande porte, F1 é um relatório.
- **混淆矩阵（Confusion matrix）。**報告原始計数──在信任任何标标标前都应检查它,它能揭示模型混混了哪两个类型──
- **每类错误样本（Per-class error samples）。**Cada classe tira 5 erros de previsão e leitura. Nada pode substituir a leitura de erros verdadeiros.

), relatórios **ROC 曲线下面积（AUROC）**和**精确率–召回率曲线下面积（AUPRC）**O AUPRC é mais sensível à minoria, enquanto a minoria é geralmente o que você se preocupa, como por exemplo, lixo, fraude, raras emoções.

**应避免的常见错误。**Em dados desequilibrados, o relatório sobre a média pequena F1 (Micro-F1) e não a média grande F1 (F1) são dominados pela maioria das classes e são comparados com uma percentagem muito alta.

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

## 实际应用(Use It)

Aprenda-se a usar o código de 6 páginas.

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

Atenção:`stop_words=None`Não é um "negativo".`ngram_range=(1, 2)`加入二元词组, fazer `not good`成为特征(skikit-learn 用空格连接两个词);`sublinear_tf=True`抑制重复词── Estes três principais, são as diferenças entre a linha de base de 75% e a linha de base de 85% da taxa de precisão de SST-2.

### 何时使用 Transformer(Quando chegar para um transformador)

- Contr检测(Detecção de sarcasmo) ― Tradicional modelo aqui vai falhar, não há exceção―
- O que é que se passa com o "desemprego"?
- 基于方面情感分析 (基于方面情感分析) Camera foi ótima, mas bateria foi terrível. (相机 muito bom, mas a bateria é muito ruim.
- Não-inglês, baixo recurso linguagem, baixo recurso linguagem, baixo recurso linguagem, baixo recurso linguagem, baixo recurso linguagem, baixo recurso linguagem, baixo recurso linguagem, baixo recurso linguagem, baixo recurso linguagem, baixo recurso linguagem, baixo recurso linguagem, baixo recurso linguagem, baixo recurso linguagem, baixo recurso linguagem, baixo recurso linguagem, baixo recurso linguagem, baixo custo linguagem, baixo custo linguagem, baixo custo linguagem, baixo custo linguagem, baixo custo linguagem, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, baixo custo, etc.

Se precisar de resumir a sua capacidade, salta diretamente para a fase 7 (Transformer Deep Entry Analysis)

### "A armadilha da reprodução"

O novo modelo de treinamento emocional é uma operação habitual, mas não é reavaliação. A taxa de precisão do trabalho é feita com uma divisão de dados específica, um tratamento específico e um grupo de palavras específicos. Se comparar um novo modelo com um modelo base não usa o mesmo fluxo de água, o diferencial irá enganar você.

## 交付成果(Enviá-lo)

保存为 `outputs/prompt-sentiment-baseline.md`- Não .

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

## 练习(Exercícios)

1. **简单。**Em um pequeno aprendizado , vai-se a um grande caminho .`apply_negation`Adição para os passos de pré-processamento, em pequenos dados emotivos, a medida F1  mudança.
2. **中等。**实现类别加权逻辑回归(Regressão logística ponderada por classe): give little-learn 传入 `class_weight="balanced"`, ou de forma autodirecionada.
3. **困难。**Em emoção modelo residual treinar segunda classificação, construir controlador de testes, fazer registros de experiências, quando a taxa de precisão é inferior ao nível de randomizamento, adverte o leitor: o nível de randomizamento de tarefas de segunda classe é de cerca de 50%, a maioria das primeiras tentativas são feitas neste nível.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 极性（Polarity） | 正面或负面 | 二元标签，有时扩展为中性或更细粒度标签，如五星评分。 |
| 基于方面的情感分析（Aspect-based sentiment） | 每个方面的极性 | 将情感归属到文本提及的具体实体或属性。 |
| 否定作用域标记（Negation scoping） | 翻转附近词元 | 给“not”之后的词元加 `NOT_` 前缀，直到标点。 |
| 拉普拉斯平滑（Laplace smoothing） | 计数加 1 | 防止朴素贝叶斯出现零概率特征。 |
| L2 正则化（L2 regularization） | 缩小权重 | 在损失中加入 `lambda * sum(w^2)`，对稀疏文本特征至关重要。 |

## 延伸阅读(Ler mais)

- [Pang 与 Lee（2008）：观点挖掘与情感分析（Opinion Mining and Sentiment Analysis）](https://www.cs.cornell.edu/home/llee/opinion-mining-sentiment-analysis-survey.html)A primeira parte já cobre todo o conteúdo dos métodos tradicionais.
- [Wang 与 Manning（2012）：基线与二元词组，简单而有效的情感和主题分类（Baselines and Bigrams: Simple, Good Sentiment and Topic Classification）](https://aclanthology.org/P12-2018/)O que é um dos principais aspectos da vida humana?
- [scikit-learn 文本特征提取文档](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction)- Não .`CountVectorizer`- Não.`TfidfVectorizer`及各调节参数的参考──
