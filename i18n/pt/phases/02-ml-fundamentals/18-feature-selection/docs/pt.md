# 特征选择(Seleção de recursos)

> As características não são mais, mas sim melhor.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课、08 课：特征工程（Feature Engineering）
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- Desde zero realizando o método de filtragem, o método de embalagem, o método de encapsulagem, o método de embuchagem, o método de inserção e o método de inserção, e a sua importância, e a sua importância, a sua capacidade de fazer exercícios de seleção e seleção.
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- Comparar L1 正则化 (嵌入式选择) com RFE (包装式选择), avaliar o peso do custo
- Construção de um conjunto de várias formas de seleção de fluxos de água, demonstrando melhorias generalizadas nos dados deixados

## 问题(O problema)

Você tem 500 características. O modelo está a treinar lentamente, está a adaptar-se, ninguém consegue explicar o que aprendeu.

É o que acontece com o aumento da dimensão. O modelo precisa de um aumento da quantidade de dados para encontrar um modelo real.

Tráfico de seleção é a solução: despejar ruído, remover redundância, manter as características realmente carregadas de informação meta.

O objetivo não é usar toda a informação disponível, mas usar a informação correta.

## 核心概念 (O conceito)

### 特征选择的三类方法 (Três categorias de Seleção de Feature)

Cada método de seleção de características pertence a uma das três categorias seguintes:

```mermaid
flowchart TD
    A[特征选择方法] --> B[过滤法]
    A --> C[包装法]
    A --> D[嵌入法]

    B --> B1["方差阈值"]
    B --> B2["互信息"]
    B --> B3["卡方检验"]
    B --> B4["相关性过滤"]

    C --> C1["递归特征消除"]
    C --> C2["前向选择"]
    C --> C3["后向消除"]

    D --> D1["L1 / Lasso 正则化"]
    D --> D2["基于树的重要性"]
    D --> D3["弹性网络"]
```

**过滤法（Filter Methods）**Usar estatística avaliações independentes para cada característica, não usar modelos.

**包装法（Wrapper Methods）**通过训练模型评估特征子集,以模型性能作为得分──结果更好,但需要多次重训,成本高──

**嵌入法（Embedded Methods）**Durante o processo de treinamento do modelo, a seleção de características é feita em forma de forma a que o peso seja pressionado para zero, dividindo a árvore de decisão em função das características mais úteis.

### 方差值 (Peso de variação)

O método mais simples é: se uma característica em diferentes modelos não muda, ela não tem quase nenhuma informação.

Considerando uma característica, em 1000 amostras, 999 são 0,0, a diferença é próxima a zero.

```math
\text{variance}(x) = \text{mean}\bigl((x - \text{mean}(x))^2\bigr)
```

configurar valor, por exemplo 0.01, eliminar diferentemente de todos os atributos desse valor.

适用时机: antes de outros métodos como pré-processamento, quase em zero custos encontram características claramente inúteis.

Limitações: o alto nível de diferença ainda pode ser puro ruído.

### 互信息(Informação mútua)

互信息衡知道特征                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       $X$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $Y$A incerteza diminuiu muito.

```math
I(X; Y) = \sum_x \sum_y p(x, y) \cdot \log \frac{p(x, y)}{p(x) \cdot p(y)}
```

Se $X$Com$Y$ independência,$p(x, y) = p(x) \cdot p(y)$, para números por zero,$I(X; Y) = 0$- Não.$X$ fornecidos $Y$Informações mais, informações mais.

Em relação à correlação, a vantagem fundamental é a capacidade de captar relações não-lineares. A correlação entre características e objetivos pode ser zero, mas se a relação for secundária ou periódica, a informação entre si continua muito alta.

连续特征先分箱离散化,即基于直方图估计――箱数影响估计: muito pouca informação perdida, muito aumento do ruído──常见选择为$\sqrt{n}$O que é que é o "Regulamento de Sturges"?$1 + \log_2 n$)。

```mermaid
flowchart LR
    A[特征 X] --> B[离散化分箱]
    B --> C["计算联合分布 p(x,y)"]
    C --> D["计算 MI = sum p(x,y) * log(p(x,y) / p(x)p(y))"]
    D --> E["按互信息得分排序特征"]
    E --> F[选择前 K 个]
```

### 递归特征消除 (RFE)

RFE é um método de embalagem, utilizando características do modelo próprio.

1. Usar todas as características do modelo de treinamento
2. 按重要性排序,线性模型使用系数,树使用不纯度下降
3. Movimento de um ou mais traços menos importantes
4. 重复, até que restem características do número de objetivos

```mermaid
flowchart TD
    A["开始：全部 N 个特征"] --> B["训练模型"]
    B --> C["按特征重要性排序"]
    C --> D["移除最不重要的特征"]
    D --> E{"特征数 == 目标数量？"}
    E -->|否| B
    E -->|是| F["返回选中特征"]
```

O modelo simultaneamente vê todos os traços restantes, por isso a RFE pode considerar os traços interactivos.

O preço é o modelo de treinamento.$N - \text{target}$Se houver 500 características, o objetivo é manter 10 características, então é preciso treinar 490 vezes.

### L1 / Lasso 正则化(L1 / Lasso Regularization)

L1 Normalizar vai pesar o valor absoluto de sua e adicionar a função perda:

```math
\text{loss} = \text{prediction\_error} + \alpha \cdot \sum \lvert w_i \rvert
```

alfa  controle características cortar intensidade―alfa 越高,越多权重会精确变为零──

Por que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que

É assim que a seleção de características embutida: o modelo em treino aprende a ignorar quais características, e as características de peso zero são realmente removidas.

优点: apenas treinar uma vez, poder lidar com características relacionadas, escolher um e colocar outros recursos em zero, a maioria dos modelos lineares realiza já o suporte em jogo.

Limitações: apenas para modelos lineares, não consegue captar a importância das características não lineares.

### 基于树的特征重要性 (Importância da característica baseada na árvore)

 árvore de decisão e sua integração, tais como 随机森林、梯度升升,天然能对特征排序──每次分分降不纯度 (impuridade),分类使用基尼不纯度或,归归使用方差──带来更大不纯度下降的特征更重要──

Para o conteúdo$T$樹の随机森林:

```math
\text{importance}(\text{feature}_j) = \frac{1}{T} \sum_{\text{all trees}} \; \sum_{\text{all nodes splitting on } \text{feature}_j} (\text{n\_samples} \cdot \text{impurity\_decrease})
```

Esta característica proporciona uma importância de integração para cada característica, processando automaticamente relações não lineares com a interação de características.

Nota: a importância da árvore é muito diferente, pois a sua importância é muito diferente, pois pode ser dividida em cada um dos exemplos.

### 置换重要性 (Importância da permutação)

Uma forma de não estar relacionada com o modelo:

1. 訓練模型, registar os dados de verificação
2. Para cada característica, a taxa de desvalorização diminuiu.
3. A baixa é maior, a característica é mais importante.

打乱特征不影响性能,说明模型不依赖它;性能崩,则说明它至关重要.

A importância de substituir é evitar a diferença de base de importância, mas a velocidade é lenta: cada característica deve ser avaliada completamente uma vez, e deve ser repetida várias vezes para obter resultados estáveis.

### 方法对照表(Tabela de comparação)

| 方法 | 类型 | 速度 | 非线性 | 特征交互 |
|--------|------|-------|-----------|---------------------|
| 方差阈值（Variance Threshold） | 过滤法 | 很快 | 否 | 否 |
| 互信息（Mutual Information） | 过滤法 | 快 | 是 | 否 |
| 相关性过滤（Correlation Filter） | 过滤法 | 快 | 否 | 否 |
| 递归特征消除（RFE） | 包装法 | 慢 | 取决于模型 | 是 |
| L1 / Lasso | 嵌入法 | 快 | 否，仅线性 | 否 |
| 树重要性（Tree Importance） | 嵌入法 | 中等 | 是 | 是 |
| 置换重要性（Permutation Importance） | 与模型无关 | 慢 | 是 | 是 |

### 决策流程图(Carta de fluxo de decisão)

```mermaid
flowchart TD
    A[开始：特征选择] --> B{有多少特征？}
    B -->|"< 50"| C["从方差阈值 + 互信息开始"]
    B -->|"50-500"| D["先方差阈值，再 L1 或树重要性"]
    B -->|"> 500"| E["先方差阈值，再互信息过滤，对剩余特征运行 RFE"]

    C --> F{使用线性模型？}
    D --> F
    E --> F

    F -->|是| G["用 L1 正则化完成最终选择"]
    F -->|否：树模型| H["树重要性 + 置换重要性"]
    F -->|否：其他模型| I["用你的模型执行 RFE"]

    G --> J[验证：比较选中特征与全部特征]
    H --> J
    I --> J

    J --> K{性能改善了吗？}
    K -->|是| L["使用选中特征交付"]
    K -->|否| M["尝试其他方法或保留全部特征"]
```

```figure
f3-feature-prune
```

## 动手实现(Construir)

### 第 1 步:生成特征结构已知的合成数据 (Generar dados sintéticos com estrutura de características conhecida)

```python
import numpy as np


def make_feature_selection_data(n_samples=500, seed=42):
    rng = np.random.RandomState(seed)

    x1 = rng.randn(n_samples)
    x2 = rng.randn(n_samples)
    x3 = rng.randn(n_samples)
    x4 = x1 + 0.1 * rng.randn(n_samples)
    x5 = x2 + 0.1 * rng.randn(n_samples)

    informative = np.column_stack([x1, x2, x3, x4, x5])

    correlated = np.column_stack([
        x1 * 0.9 + 0.1 * rng.randn(n_samples),
        x2 * 0.8 + 0.2 * rng.randn(n_samples),
        x3 * 0.7 + 0.3 * rng.randn(n_samples),
        x1 * 0.5 + x2 * 0.5 + 0.1 * rng.randn(n_samples),
        x2 * 0.6 + x3 * 0.4 + 0.1 * rng.randn(n_samples),
    ])

    noise = rng.randn(n_samples, 10) * 0.5

    X = np.hstack([informative, correlated, noise])
    y = (2 * x1 - 1.5 * x2 + x3 + 0.5 * rng.randn(n_samples) > 0).astype(int)

    feature_names = (
        [f"info_{i}" for i in range(5)]
        + [f"corr_{i}" for i in range(5)]
        + [f"noise_{i}" for i in range(10)]
    )

    return X, y, feature_names
```

Nós sabemos que a estrutura real é: características 04 contém informações, das quais 3 和 4 são também cópias relacionadas de 0 和 1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

### 第 2 步:方差值 (Predesimo de variação)

```python
def variance_threshold(X, threshold=0.01):
    variances = np.var(X, axis=0)
    mask = variances > threshold
    return mask, variances
```

### 第 3 步:离散互信息(Informação mútua, Discreto)

```python
def discretize(x, n_bins=10):
    min_val, max_val = x.min(), x.max()
    if max_val == min_val:
        return np.zeros_like(x, dtype=int)
    bin_edges = np.linspace(min_val, max_val, n_bins + 1)
    binned = np.digitize(x, bin_edges[1:-1])
    return binned


def mutual_information(X, y, n_bins=10):
    n_samples, n_features = X.shape
    mi_scores = np.zeros(n_features)

    y_vals, y_counts = np.unique(y, return_counts=True)
    p_y = y_counts / n_samples

    for f in range(n_features):
        x_binned = discretize(X[:, f], n_bins)
        x_vals, x_counts = np.unique(x_binned, return_counts=True)
        p_x = dict(zip(x_vals, x_counts / n_samples))

        mi = 0.0
        for xv in x_vals:
            for yi, yv in enumerate(y_vals):
                joint_mask = (x_binned == xv) & (y == yv)
                p_xy = np.sum(joint_mask) / n_samples
                if p_xy > 0:
                    mi += p_xy * np.log(p_xy / (p_x[xv] * p_y[yi]))
        mi_scores[f] = mi

    return mi_scores
```

### 第 4 步:递归特征消除 (eliminação da característica recorrente)

```python
def simple_logistic_importance(X, y, lr=0.1, epochs=100):
    n_samples, n_features = X.shape
    w = np.zeros(n_features)
    b = 0.0

    for _ in range(epochs):
        z = X @ w + b
        pred = 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))
        error = pred - y
        w -= lr * (X.T @ error) / n_samples
        b -= lr * np.mean(error)

    return w, b


def rfe(X, y, n_features_to_select=5, lr=0.1, epochs=100):
    n_total = X.shape[1]
    remaining = list(range(n_total))
    rankings = np.ones(n_total, dtype=int)
    rank = n_total

    while len(remaining) > n_features_to_select:
        X_subset = X[:, remaining]
        w, _ = simple_logistic_importance(X_subset, y, lr, epochs)
        importances = np.abs(w)

        least_idx = np.argmin(importances)
        original_idx = remaining[least_idx]
        rankings[original_idx] = rank
        rank -= 1
        remaining.pop(least_idx)

    for idx in remaining:
        rankings[idx] = 1

    selected_mask = rankings == 1
    return selected_mask, rankings
```

### 第 5 步:L1 特征选择(L1 Seleção de características)

```python
def soft_threshold(w, alpha):
    return np.sign(w) * np.maximum(np.abs(w) - alpha, 0)


def l1_feature_selection(X, y, alpha=0.1, lr=0.01, epochs=500):
    n_samples, n_features = X.shape
    w = np.zeros(n_features)
    b = 0.0

    for _ in range(epochs):
        z = X @ w + b
        pred = 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))
        error = pred - y

        gradient_w = (X.T @ error) / n_samples
        gradient_b = np.mean(error)

        w -= lr * gradient_w
        w = soft_threshold(w, lr * alpha)
        b -= lr * gradient_b

    selected_mask = np.abs(w) > 1e-6
    return selected_mask, w
```

### 第 6 步: baseada na importância do árvore de decisão simples

```python
def gini_impurity(y):
    if len(y) == 0:
        return 0.0
    classes, counts = np.unique(y, return_counts=True)
    probs = counts / len(y)
    return 1.0 - np.sum(probs ** 2)


def best_split(X, y, feature_idx):
    values = np.unique(X[:, feature_idx])
    if len(values) <= 1:
        return None, -1.0

    best_threshold = None
    best_gain = -1.0
    parent_gini = gini_impurity(y)
    n = len(y)

    for i in range(len(values) - 1):
        threshold = (values[i] + values[i + 1]) / 2.0
        left_mask = X[:, feature_idx] <= threshold
        right_mask = ~left_mask

        n_left = np.sum(left_mask)
        n_right = np.sum(right_mask)

        if n_left == 0 or n_right == 0:
            continue

        gain = parent_gini - (n_left / n) * gini_impurity(y[left_mask]) - (n_right / n) * gini_impurity(y[right_mask])

        if gain > best_gain:
            best_gain = gain
            best_threshold = threshold

    return best_threshold, best_gain


def tree_importance(X, y, n_trees=50, max_depth=5, seed=42):
    rng = np.random.RandomState(seed)
    n_samples, n_features = X.shape
    importances = np.zeros(n_features)

    for _ in range(n_trees):
        sample_idx = rng.choice(n_samples, size=n_samples, replace=True)
        feature_subset = rng.choice(n_features, size=max(1, int(np.sqrt(n_features))), replace=False)

        X_boot = X[sample_idx]
        y_boot = y[sample_idx]

        tree_imp = _build_tree_importance(X_boot, y_boot, feature_subset, max_depth)
        importances += tree_imp

    total = importances.sum()
    if total > 0:
        importances /= total

    return importances


def _build_tree_importance(X, y, feature_subset, max_depth, depth=0):
    n_features = X.shape[1]
    importances = np.zeros(n_features)

    if depth >= max_depth or len(np.unique(y)) <= 1 or len(y) < 4:
        return importances

    best_feature = None
    best_threshold = None
    best_gain = -1.0

    for f in feature_subset:
        threshold, gain = best_split(X, y, f)
        if gain > best_gain:
            best_gain = gain
            best_feature = f
            best_threshold = threshold

    if best_feature is None or best_gain <= 0:
        return importances

    importances[best_feature] += best_gain * len(y)

    left_mask = X[:, best_feature] <= best_threshold
    right_mask = ~left_mask

    importances += _build_tree_importance(X[left_mask], y[left_mask], feature_subset, max_depth, depth + 1)
    importances += _build_tree_importance(X[right_mask], y[right_mask], feature_subset, max_depth, depth + 1)

    return importances
```

### 第 7 步:运行并比较所有方法(Corre todos os métodos e compare)

O código de arquivo funciona em um mesmo conjunto de dados composto por cinco métodos, imprimindo uma tabela de imagem, mostrando as características de cada método escolhido.

## 实际应用(Use It)

Usando o scikit-learn, pode-se fazer um seleção de características

```python
from sklearn.feature_selection import (
    VarianceThreshold,
    mutual_info_classif,
    RFE,
    SelectFromModel,
)
from sklearn.linear_model import Lasso, LogisticRegression
from sklearn.ensemble import RandomForestClassifier

vt = VarianceThreshold(threshold=0.01)
X_filtered = vt.fit_transform(X)

mi_scores = mutual_info_classif(X, y)
top_k = np.argsort(mi_scores)[-10:]

rfe_selector = RFE(LogisticRegression(), n_features_to_select=10)
rfe_selector.fit(X, y)
X_rfe = rfe_selector.transform(X)

lasso_selector = SelectFromModel(Lasso(alpha=0.01))
lasso_selector.fit(X, y)
X_lasso = lasso_selector.transform(X)

rf = RandomForestClassifier(n_estimators=100)
rf.fit(X, y)
importances = rf.feature_importances_
```

A partir do zero, a realização mostra o processo real de cada método: a diferença de valor é apenas calculada.`var(X, axis=0)`Não se aplica mascarado; a informação é comparada com a frequência de corte em uma tabela de contingenças; a RFE é um ciclo de treinamento, de classificação e de corte; a L1 é um ciclo de redução do grau de graduação dos passos; a importância acumulada das diferenças de divisão diminui.

A versão de sklearn  aumentou a robustez, por exemplo, mutual_info_classif utiliza k proximidade densidade estimativa e não divisão de caixa, também através de C                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  

## 交付成果(Enviá-lo)

本课产出:
- `outputs/skill-feature-selector.md`: escolher características de escolha método de rápida busca árvore de decisão

## 练习(Exercícios)

1. **前向选择（Forward Selection）：** Realizar o processo de contra-direção da RFE. Começar com os caracteres 0, cada passo adicionando os caracteres que melhoram a qualidade do modelo, até que o aumento dos caracteres não é mais útil.

2. **稳定性选择（Stability Selection）：**运行 L1 特征选择 50 次, cada vez de uso随机 80% 数据子样本和略有不同的 Alpha. 统计每个特征被选的频率,超过80%次数被选中的特征称为稳定.

3. **多重共线性检测（Multicollinearity Detection）：**計算所有特征的相关矩阵──实现函数, given relevant值, e.g. 0.9, de cada característica relacionada à altitude, eliminar uma, retendo com o objetivo de informação mutuamente superior.

4. **特征选择流水线：**Para a primeira fase, a RFE é mais rápida e mais precisa, comparando com a RFE.

5. **从零实现置换重要性：**Para cada característica, a medição F1 tem uma média de queda de 10 vezes. Comparar a classificação com a importância da árvore, encontrar a situação de discordância e explicar as causas.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 过滤法（Filter Method） | “独立评价特征” | 不训练模型，使用统计量分别评估和排序每个特征的选择方法 |
| 包装法（Wrapper Method） | “让模型挑特征” | 训练模型评估特征子集，以性能为选择标准的方法 |
| 嵌入法（Embedded Method） | “模型训练时选择特征” | 在拟合过程中进行特征选择，例如 L1 正则化将权重压到零 |
| 互信息（Mutual Information） | “一个变量告诉你多少另一个变量的信息” | 衡量已知 $X$ 后 $Y$ 的不确定性降低多少，同时捕捉线性和非线性依赖 |
| 递归特征消除（Recursive Feature Elimination） | “训练、排序、剪除、重复” | 训练模型、移除最不重要特征、重复直到目标数量的迭代包装法 |
| L1 / Lasso 正则化（L1 / Lasso Regularization） | “杀掉特征的惩罚” | 将权重绝对值之和加入损失，把不重要特征的权重精确压到零 |
| 方差阈值（Variance Threshold） | “移除常量特征” | 删除跨样本方差低于指定阈值的特征，过滤无信息特征 |
| 特征重要性（Feature Importance） | “哪些特征最重要” | 表示各特征对预测贡献的得分，来自树分裂增益或线性模型系数大小 |
| 置换重要性（Permutation Importance） | “打乱并测量损害” | 随机打乱各特征值，测量模型性能下降，以评估重要性 |
| 维度灾难（Curse of Dimensionality） | “特征太多，数据不够” | 增加特征使特征空间体积指数增长，数据变稀疏、距离失去意义的现象 |

## 延伸阅读(Ler mais)

- [变量与特征选择导论（An Introduction to Variable and Feature Selection，Guyon 与 Elisseeff，2003）](https://jmlr.org/papers/v3/guyon03a.html): características do método de seleção, até hoje amplamente citado
- [scikit-learn 特征选择指南（Feature Selection Guide）](https://scikit-learn.org/stable/modules/feature_selection.html)O método de inserção de código é um exemplo de
- [稳定性选择（Stability Selection，Meinshausen 与 Buhlmann，2010）](https://arxiv.org/abs/0809.2932)O resultado é:
- [警惕默认随机森林重要性（Beware Default Random Forest Importances，Strobl 等，2007）](https://bmcbioinformatics.biomedcentral.com/articles/10.1186/1471-2105-8-25)O que é o problema é que o número de pessoas que estão em situação de risco é muito maior do que o número de pessoas que estão em situação de risco.
