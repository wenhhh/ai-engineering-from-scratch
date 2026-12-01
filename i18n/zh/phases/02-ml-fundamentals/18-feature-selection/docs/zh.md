# 特征选择(特征选择)

> 优势不是越多越好,而是选择对才华.

**Type:** Build
**Language:**字符串
**Prerequisites:** 第 2 阶段，第 01–09 课、08 课：特征工程（Feature Engineering）
**Time:** 约 75 分钟

## 学习目标 (学习目标)

- 从零实现过法 (选方法,方差值,互信息) 包装法 (包装法) 和嵌入法 (嵌入法) 嵌入式方法,L1、树重要性)
- 解释互信息为什么能捕捉相关性遗漏的非线性特征 目标关系
- 与RFE (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (RFE) (R) (RFE) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R)) (R)) (R)) (R) (R) (R))) (R)) (R)) (R)) (R)) (R) (R)) (R) (R)) (R) (R))) (R) (R)) (R)) (R) (R))
- 构建组合多种方法的特征选择流线,显示在留出数据的泛化改善

## 问题问题问题

你有500个特征. 模型训练慢慢,不断过度,没有人能解释它学到什么.

这就是维度灾难 (Dimensionality Curse) .随着特征数量增长,特征空间体积爆炸,数据点变稀疏,点间距离趋同.模型需要指数增长的数据量才能找到真实模式.

选择特征就是解药:剥离噪音,移除冗余,保留真正携带目标信息的特征.

目标不是使用所有可用的信息,而是使用正确的信息.

## 核心概念 (概念)

### 特征选择的三类方法 (三类特征选择)

每种特征选择方法都属于以下三类之一:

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

**过滤法（Filter Methods）**用统计独立评价每个特征,不使用模型.

**包装法（Wrapper Methods）**通过训练模型评估子集的特征,以模型性能作为得分.

**嵌入法（Embedded Methods）**在模型训练过程中选择特征――L1 正则化将权重压到零,决策树根据最有用的特征分开――选择发生在拟合期间,而不是单独的步骤――

### 方差值 (变量门)

如果一个特征在不同样本中几乎不变,它就几乎没有信息.

考虑一个特征,在1000个样本中,999个以上是0.0,其方差接近零.

```math
\text{variance}(x) = \text{mean}\bigl((x - \text{mean}(x))^2\bigr)
```

设置值,例如0.01,删除方差于该值的所有特征.

适用时机:在其他方法之前,作为预处理,几乎几乎没有成本找到明显无用的特征.

极限:高方差特征仍然可能是纯噪音.

### 互信息(互通信息)

互信息衡量知道特征$X$值后,目标$Y$们的不确定性已经降低了多少.

```math
I(X; Y) = \sum_x \sum_y p(x, y) \cdot \log \frac{p(x, y)}{p(x) \cdot p(y)}
```

如果$X$与$Y$独立,$p(x, y) = p(x) \cdot p(y)$对于数项为零,$I(X; Y) = 0$,我知道.$X$提供$Y$信息越多,互信息越高.

相比于相关性,关键优势是能够捕捉非线性关系.

连续特征 首先分离盒子,即基于直方图估计.$\sqrt{n}$个箱,或斯特吉斯规则$1 + \log_2 n$

```mermaid
flowchart LR
    A[特征 X] --> B[离散化分箱]
    B --> C["计算联合分布 p(x,y)"]
    C --> D["计算 MI = sum p(x,y) * log(p(x,y) / p(x)p(y))"]
    D --> E["按互信息得分排序特征"]
    E --> F[选择前 K 个]
```

### 递归特征消除 (RFE)

包装法是利用模型本身的特征的重要性

1. 用所有的特征训练模型
2. 按重要性排序,线性模型使用系数,树使用不纯度下降
3. 移除一个或多个最不重要的特征
4. 重复,直到剩下目标数量的特征

```mermaid
flowchart TD
    A["开始：全部 N 个特征"] --> B["训练模型"]
    B --> C["按特征重要性排序"]
    C --> D["移除最不重要的特征"]
    D --> E{"特征数 == 目标数量？"}
    E -->|否| B
    E -->|是| F["返回选中特征"]
```

模型同时看到所有剩余特征,因此RFE可以考虑特征交互.

代价是训练模型$N - \text{target}$如果有500个特征,目标保持10个,就需要训练490次.对于昂贵的模型来说,这很慢.

### 拉索正则化 (L1 /拉索规律化)

值和加入损失函数:

```math
\text{loss} = \text{prediction\_error} + \alpha \cdot \sum \lvert w_i \rvert
```

控制特征剪除强度──alpha 越高,越多权重会精确变为零──

为何恰好为零?L1 惩罚在权重空间形成形约束区域,最优解倾向落在形顶点,在这里一个或多个权重为零.L2 正则化,即归归 (Ridge),形成圆形约束,权重缩小却很少恰好为零.

这就是嵌入式特征选择:模型在训练中学习忽略哪些特征,零权重特征实际上被移除了.

优点:只训练一次,能处理相关特征,选择一个并将其他权重置零,大多数线性模型实现已内置支持.

局限性:仅适用于线性模型,无法捕捉非线性特征的重要性.

### 基于树的特征的重要性

决策树及其集成,如随机森林,梯度升级,天然能对特征排序.

包含$T$树的随机森林:

```math
\text{importance}(\text{feature}_j) = \frac{1}{T} \sum_{\text{all trees}} \; \sum_{\text{all nodes splitting on } \text{feature}_j} (\text{n\_samples} \cdot \text{impurity\_decrease})
```

这为每个特征提供了归化重要性,自动处理非线性关系与特征交互.

注意:树的重要性偏向具有许多不同的特征,即高基数 (高基数) 特征.随着ID 列的看起来也会很重要,因为它可以完美分离每个样本.

### 置换重要性

一种与模型无关的方法:

1. 训练模型,记录验证数据上的基线性能
2. 测量性能下降,每一个特征随着变化的变化而变得更低
3. 下降越大,特征越重要

打乱特征不影响性能,说明模型不依赖它;性能崩,则说明它至关重要.

换重点避免树重点的基数偏差,但速度慢:每个特征必须一次完整评估,还需要多次重复以获得稳定结果.

### 方法对照表(比较表)

| 方法 | 类型 | 速度 | 非线性 | 特征交互 |
|--------|------|-------|-----------|---------------------|
| 方差阈值（Variance Threshold） | 过滤法 | 很快 | 否 | 否 |
| 互信息（Mutual Information） | 过滤法 | 快 | 是 | 否 |
| 相关性过滤（Correlation Filter） | 过滤法 | 快 | 否 | 否 |
| 递归特征消除（RFE） | 包装法 | 慢 | 取决于模型 | 是 |
| L1 / Lasso | 嵌入法 | 快 | 否，仅线性 | 否 |
| 树重要性（Tree Importance） | 嵌入法 | 中等 | 是 | 是 |
| 置换重要性（Permutation Importance） | 与模型无关 | 慢 | 是 | 是 |

### 决策流程图 (决策流程图)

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

## 动手实现(建立它)

### 第1步:生成特征结构已知的合成数据 (已知的特征结构)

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

我们知道真实结构:特征 04 含有信息,其中3 和 4 也是 0 和 1 的相关副本;特征 59 与有效特征相关;特征 1019 是纯噪音.

### 第2步:方差值 (变量门)

```python
def variance_threshold(X, threshold=0.01):
    variances = np.var(X, axis=0)
    mask = variances > threshold
    return mask, variances
```

### 第3步:离散互信息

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

### 第4步:递归特征消除 (回复特征消除)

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

### 第5步:L1特征选择(L1特征选择)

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

### 第6步:基于简单决策树的重要性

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

### 第7步:运行并比较所有方法(运行所有方法和比较)

代码文件在同一组合数据集上运行全部五种方法,打印对照表,展示各方法选择的特征.

## 实际应用 (使用它)

通过使用小学习,可以将特征选择内置于流水线:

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

从零实现中,每种方法内部的确切过程:差值只是计算`var(X, axis=0)`应用掩码;互信息在列联表 (局表) 中统计联合与边际频率;RFE是训练,排序,剪切循环;L1是带软值 (软值) 步骤的梯度下降;树的重要性累计各个分区的不纯度下降――没有魔法,只有统计和循环――

通过C实现加速,并支持流水线集成.

## 交付成果(发送它)

本课产出:
- `outputs/skill-feature-selector.md`选择正确的特征选择方法的快速查询决策树

## 练习(练习)

1. **前向选择（Forward Selection）：**实现RFE的反向过程. 从零个特征开始,每步加入最能改善模型性能的特征,直到增加特征不再有帮助. 与RFE比选中的特征.

2. **稳定性选择（Stability Selection）：**运行 L1 特征选择 50 次,每次随机使用80% 数据子样本和略有不同的阿尔法.

3. **多重共线性检测（Multicollinearity Detection）：**计算所有特征的相关矩阵――实现函数,给定相关值,例如 0.9,从每个对高度相关特征中删除一个,保留与目标互信息更高的一个――在合成数据集上测试,验证它可以删除冗余相关特征――

4. **特征选择流水线：**首先消除近零方差特征,再按互信息保留前50%,最后执行RFE.与直接运行RFE的所有特征相比,流水线是否更快?准确率相同?

5. **从零实现置换重要性：**对于每个特征打乱取值10次,测量F1分分的平均下降.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [变量与特征选择导论（An Introduction to Variable and Feature Selection，Guyon 与 Elisseeff，2003）](https://jmlr.org/papers/v3/guyon03a.html)基本的概述:
- [scikit-learn 特征选择指南（Feature Selection Guide）](https://scikit-learn.org/stable/modules/feature_selection.html)带代码示例的过法,包装法和嵌入法实践参考
- [稳定性选择（Stability Selection，Meinshausen 与 Buhlmann，2010）](https://arxiv.org/abs/0809.2932)结合子采样和特征选择,获得可复制的结果
- [警惕默认随机森林重要性（Beware Default Random Forest Importances，Strobl 等，2007）](https://bmcbioinformatics.biomedcentral.com/articles/10.1186/1471-2105-8-25)展示树的重要性基数偏差,并提出条件的重要性作为替代
