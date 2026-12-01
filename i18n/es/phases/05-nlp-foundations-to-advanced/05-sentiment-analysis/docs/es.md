# 情感分析 (Análisis de sentimientos)

> 经典的NLP 任务──传统文文分类需要掌握的大部分知识,都能在这里看到──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~75 分钟

## 问题(El problema)

La comida no fue buena. ¿Es justo o negativo?

情感判断听起来简单: el comentador dice que le gusta o no gusta algo, para que las palabras se etiqueten es decir. Por eso se convirtió en una clásica tarea de PNL, porque detrás de cada situación que parece simple hay un problema.`tight`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `tight`Es diferente.

El análisis de emociones es un campo de experimentación de la práctica tradicional de la PNL. Comprender cada línea simple (baseline) por qué falla de una manera específica, es posible entender por qué se debe desarrollar modelos más fuertes.

## 概念(El concepto)

傳統情感分析分兩步──

1. **表示（Represent）。**把文本转换为特征向量,使用词袋(BoW)、TF-IDF 或 n 元词组(n-gram)。
2. **分类（Classify）。**En el modelo de etiquetado se adapta al modelo lineal, por ejemplo, el simple B.

朴贝叶斯 es el modelo más simple y práctico. Supone que cada característica es independiente de la otra, después de un etiquetado determinado.`P(word | positive)`Con`P(word | negative)`La hipótesis de independencia de esta simple teoría no está claramente en consonancia con la realidad, pero resulta sorprendentemente buena. La razón es que, frente a las características de la literatura rara y a los datos de tamaño medio, los clasificadores se preocupan más por cada palabra que se inclina hacia la clase, en lugar de su inclinación hacia la gran cantidad de datos.

逻辑归归修改了独立性假设──它为每个特征学习权重,包括负权重──`not good`Como un componente de la palabra binaria, el valor de la palabra binaria se considera un peso negativo.

```figure
sentiment-logits
```

## 动手实现(Construirlo)

### 步骤 1: un verdadero mini conjunto de datos)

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

Aquí está diseñado con pequeños datos. En el trabajo real se utilizan miles de muestras, como IMDb, SST-2 y la polaridad de la ayuda, el principio matemático es completamente el mismo.

### Paso 2: desde el punto de vista de la realización de múltiples proyectos (Multinomial Naive Bayes desde cero)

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

Además, el uso de la palabra "plataforma" en el alfabeto se reduce a la palabra "plataforma" en el alfabeto.`alpha=0.01`,教学默认使用 `alpha=1.0`¿Qué es eso?

### 步骤 3: desde zero realizar lóggica regreso (regreso logístico desde cero)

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

L2 (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2))) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2) (L2))) (L2) (L2) (L2) (L2) (L2) (L2) (L2))))) (L2) (L2) (L2) (L2) (L2) (L)))) (L)))) (L)) (L)) (L)) (L)))) (L)) (L)))) (L)) (L)))) (L)) (L)))) (L)) (L)))) (L)) (L)) ()))) ()))) (L)))) ()))) ()))) ()))) ()))) ()))))) ()))) ()) ()) ()))))))))))) ()))))))))))))))))) ()) ()))))) ()) ()) ()))))) ()))))))))) ()) ()))))))))) ()))))))))))) ()))))) ()))))))))))))))))))))))))))))) ()) ()))))))))) ()) ()))))))))))))))))))))) ())))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))))`0.01`開始调参──

### 步骤 4:处理否定这一失效情况(Hando a la negación)

考虑not good和not bad──词袋分类器 ver lo que es `{not, good}`Con`{not, bad}`, se basará en el entrenamiento en el que aparezca más para aprender.`not_good`Y `not_bad`, los considera como características de aprendizaje, normalmente así es suficiente.

Si no hay un vocabulario de dos divisas, hay una manera más gruesa pero eficaz:**否定作用域标记（Negation scoping）**在否定词后的词元前加 `NOT_`, hasta el siguiente punto de referencia para.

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

Ahora .`good`Con`NOT_good`Es diferente, los clasificadores pueden darles el peso en dirección opuesta.

### 步骤 5: importantes indicadores de evaluación (valoración que sea importante)

类别不平衡时, sólo se observa la tasa de precisión generará errores.  El contenido de la verdadera emoción generalmente tiene un 70-80% de muestras positivas o un 70-80% de muestras negativas.

- **每类精确率与召回率（Per-class precision and recall）。**Cada grupo de clases, de la media macro, puede obtenerse un valor único de la media de clases.
- **宏平均 F1（Macro-F1，不平衡数据的主要指标）。**En el caso de las categorías F1 de la media de igual valor, se utiliza para reemplazar la tasa de precisión.
- **加权 F1（Weighted-F1，备选指标）。**Cuando no se equilibra en sí mismo tiene sentido comercial, se informa de un informe con la media de F1.
- **混淆矩阵（Confusion matrix）。**報告原始計数──在信任任何标量指标前都应检查它,它能揭示模型混混了哪两个类型──
- **每类错误样本（Per-class error samples）。**Cada clase extrae 5 errores de pronóstico y lectura.

), el informe **ROC 曲线下面积（AUROC）**Y**精确率–召回率曲线下面积（AUPRC）**La UPRC es más sensible a las minorías, mientras que las minorías suelen ser lo que te preocupa, como por ejemplo, la basura, el fraude, las raras emociones.

**应避免的常见错误。**En los datos desequilibrados, el informe de la media pequeña F1 (Micro-F1) en lugar de la media grande F1 se ve dominada por la mayoría de las clases y se obtiene un gran número de porcentajes.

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

Aprende poco con el código de 6 líneas.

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

Atención a tres puntos:`stop_words=None`Mantener el rechazo`ngram_range=(1, 2)`加入二元词组, hacer `not good`成为特征(sikit-learn 用空格连接两个词);`sublinear_tf=True`抑制重复词── estas tres key 关, es la diferencia entre la línea de base del 75% y la línea de base del 85% de la tasa de precisión de SST-2.

### 何时使用 Transformer(Cuándo alcanzar un transformador)

- Contraste con la detección de sarcasmo.
- 文档中途情感发生变变的长评论──
- 基于方面情感分析 (基于方面情感分析) 相机很好,但电池很差──) 你需要将情感归归属到具体方面,只能使用变压器或结构化输出模型──
- La lengua de bajo recurso (Low-resource language) ⋅多语言 BERT 可直接提供零样本 (Zero-shot) 基线──

Si necesitas la capacidad de resumir, salta directamente a la etapa 7 (Transformer Deep In Resolution)

### La trampa de la reproductibilidad)

El nuevo modelo de emoción es una operación habitual, pero no es reevaluado. La tasa de precisión del trabajo se utiliza en la división de datos específicos, en el procesamiento previo específico y en la palabración específica. Si la comparación del nuevo modelo con el trabajo de base no utiliza la misma línea de flujo, el valor de diferencia se equivocará.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/prompt-sentiment-baseline.md`¿Qué es esto ?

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

## 练习(Ejercicios)

1. **简单。**En poco aprender 流水线中将 `apply_negation`Además de los pasos de procesamiento previo, en el pequeño conjunto de datos de emoción se mide la variación F1.
2. **中等。**实现类别加权逻辑回归(regressión logística ponderada por clase):给小学学习 传入 `class_weight="balanced"`, o de forma automática, la escala de la medida se ha visto afectada por los datos de 90-10 categorías de desequilibrio de la composición.
3. **困难。**En el modelo emocional de residuos entrenar en el segundo clasificador, construir un controlador de pruebas, establecer un registro de experimentación, cuando la tasa de precisión es inferior al nivel de azar, advierte al lector: el nivel de azar de las tareas de la segunda clase de lucha es de aproximadamente el 50%, la mayoría de los primeros intentos se encuentran en este nivel.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 极性（Polarity） | 正面或负面 | 二元标签，有时扩展为中性或更细粒度标签，如五星评分。 |
| 基于方面的情感分析（Aspect-based sentiment） | 每个方面的极性 | 将情感归属到文本提及的具体实体或属性。 |
| 否定作用域标记（Negation scoping） | 翻转附近词元 | 给“not”之后的词元加 `NOT_` 前缀，直到标点。 |
| 拉普拉斯平滑（Laplace smoothing） | 计数加 1 | 防止朴素贝叶斯出现零概率特征。 |
| L2 正则化（L2 regularization） | 缩小权重 | 在损失中加入 `lambda * sum(w^2)`，对稀疏文本特征至关重要。 |

## 延伸阅读(Lea más)

- [Pang 与 Lee（2008）：观点挖掘与情感分析（Opinion Mining and Sentiment Analysis）](https://www.cs.cornell.edu/home/llee/opinion-mining-sentiment-analysis-survey.html)La historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la del del del del del del del del del del del del del del del del del del del del
- [Wang 与 Manning（2012）：基线与二元词组，简单而有效的情感和主题分类（Baselines and Bigrams: Simple, Good Sentiment and Topic Classification）](https://aclanthology.org/P12-2018/)El texto de la obra es un poco más simple que el de la obra.
- [scikit-learn 文本特征提取文档](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction)¿Qué es esto ?`CountVectorizer`¿Qué es esto?`TfidfVectorizer`及各调节参数的参考──
