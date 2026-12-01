# 处理不平衡数据(处理不平衡数据)

> 当99%的数据是正常的时,准确率是谎言.

**Type:** Build
**Language:**字符串
**Prerequisites:** 第 2 阶段，第 01–09 课，尤其是评估指标（Evaluation Metrics）
**Time:** 约 90 分钟

## 学习目标 (学习目标)

- 从零实现SMOTE,解释合成过采样的区别
- 使用F1、AUPRC 和马修斯相关系数(马修斯相对系数)代替准确率评估不平衡分类器
- 比较类别加权 (类权) 值调优 (值调优) 值调优 (值调优) 和重采样 (重采样) 样式策略,为给定不平衡比例选择合适方法
- 构建结合 SMOTE、类权重和值优化完整不平衡数据流水线

## 问题问题问题

你建立了一个欺诈检测模型,准确率达到99.9%. 你庆祝一次,然后发现它对每笔交易都预测了非欺诈.

这不是程序错误. 当只有0.1%的交易是欺诈时,这样做是合理的.

实际重要分类场景到处:疾病诊断阳性率1% ,网络入侵攻击率0.01%,制造缺陷率0.5%,垃圾邮件占20%,客户流失率5%──少数类越重要,往往越稀少──

准确率失效,因为它平等地看待所有正确预测.正确标记正常交易与正确捕捉欺诈,对准确率的贡献相同;但捕捉欺诈是模型存在的全部原因.

## 核心概念 (概念)

### 准确率为何失效 (为什么准确性失败)

考虑1000个样本的数据集:990个负类,10个正类――一个始终预测负类模型:

|  | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 0 (TP) | 10 (FN) |
| 实际为负 | 0 (FP) | 990 (TN) |

```math
\text{Accuracy} = (0 + 990) / 1000 = 99.0\%
```

模型没有发现任何欺诈,疾病或缺陷,但准确率说99%.

### 更好的指标(更好的指标)

**精确率（Precision）**$\text{TP} / (\text{TP} + \text{FP})$,所有标记为正确的样本中,有多少确实正确?高精确率意味着少报错.

**召回率（Recall）**$\text{TP} / (\text{TP} + \text{FN})$,在所有真实正品中,捕获到多少?高召回率意味着漏掉的正品类少.

**F1 得分（F1 Score）**$2 \cdot \text{precision} \cdot \text{recall} / (\text{precision} + \text{recall})$是调和平均数,对精确率和召回率的极端不平衡,比算术平均惩罚更重.

**F-beta 得分（F-beta Score）**$(1 + \beta^2) \cdot \text{precision} \cdot \text{recall} / (\beta^2 \cdot \text{precision} + \text{recall})$,我知道.$\beta > 1$时更重视召回率,$\beta < 1$时更重视精确率――欺诈检查常用F2,因为漏掉欺诈比报错更糟糕――

**精确率–召回率曲线下面积（Area Under Precision-Recall Curve，AUPRC）**△类似于AUC-ROC,但对不平衡数据有更多信息量──随机分类器的AUPRC等于正类比例,而不是ROC基线为0.5,因此更容易看到改善──

**马修斯相关系数（Matthews Correlation Coefficient）**$(\text{TP} \cdot \text{TN} - \text{FP} \cdot \text{FN}) / \sqrt{(\text{TP}+\text{FP})(\text{TP}+\text{FN})(\text{TN}+\text{FP})(\text{TN}+\text{FN})}$△ 范围为 -1 到 +1,只有模型对两个类别表现得很好,才给高分分.

对于上述始终预测负类型模型:$\text{precision} = 0/0$,无定义,通常设为 0;$\text{recall} = 0/10 = 0$其他$\text{F1} = 0$其他$\text{MCC} = 0$这些指标正确指出模型无价值.

### 不平衡数据流水线 (不平衡数据管道)

```mermaid
flowchart TD
    A[不平衡数据集] --> B{不平衡比例？}
    B -->|轻度：80/20| C[类别权重]
    B -->|中度：95/5| D[SMOTE + 阈值调优]
    B -->|重度：99/1| E[SMOTE + 类别权重 + 阈值]
    C --> F[训练模型]
    D --> F
    E --> F
    F --> G[使用 F1 / AUPRC / MCC 评估]
    G --> H{足够好吗？}
    H -->|否| I[尝试其他策略]
    H -->|是| J[部署并监控]
    I --> B
```

### 合成少数类过采样技术 (SMOTE:合成少数民族过量采样技术)

随时过采样复制现有少数类型的样本. 它有效,但模型反复看到完全相同的点,存在过适应风险.

创建合理但并非副本的新合成少数类样本――算法如下:

1. 对于每一个少数样本$x$在其他少数类型中寻找$k$个近邻
2. 随时选择一个邻居
3. 在$x$建立新样本与邻居之间的线段

公式为:`new_sample = x + random(0, 1) * (neighbor - x)`

它在真正的少数类点中插入值,在相同特征空间区域生成样本,而不是单纯复制数据.

```mermaid
flowchart LR
    subgraph Original["原始少数类点"]
        P1["x1 (1.0, 2.0)"]
        P2["x2 (1.5, 2.5)"]
        P3["x3 (2.0, 1.5)"]
    end
    subgraph SMOTE["SMOTE 生成"]
        direction TB
        S1["选择 x1，邻居 x2"]
        S2["随机取 t = 0.4"]
        S3["new = x1 + 0.4*(x2-x1)"]
        S4["new = (1.2, 2.2)"]
        S1 --> S2 --> S3 --> S4
    end
    Original --> SMOTE
    subgraph Result["增广后的集合"]
        R1["x1 (1.0, 2.0)"]
        R2["x2 (1.5, 2.5)"]
        R3["x3 (2.0, 1.5)"]
        R4["合成点 (1.2, 2.2)"]
    end
    SMOTE --> Result
```

### 采样策略比较(采样策略比较)

**随机过采样（Random Oversampling）**复制少数类样本,使数量与多数类相同.
- 优点:简单,没有信息损失
- 缺点:完全重复的点导致过适合,训练时间增加

**随机欠采样（Random Undersampling）**删除多数类样本,使数量与少数类相同.
- 优点:训练快,简单
- 缺点:丢弃可能有用的大部分数据,方差更高

**SMOTE**通过插值生成合成少数类样本.
- 优点:生成新数据点,相比随机采采量减少
- 缺点:可能在决策边界附近产生噪音样本,不考虑多数类分布

| 策略 | 数据变化 | 风险 | 适用情况 |
|----------|-------------|------|-------------|
| 过采样（Oversample） | 复制少数类 | 过拟合 | 小数据集、中度不平衡 |
| 欠采样（Undersample） | 删除多数类 | 信息损失 | 大数据集、希望训练快 |
| SMOTE | 添加合成少数类 | 边界噪声 | 中度不平衡，少数类样本足够用于 k 近邻 |

### 类别权重(类重量)

不改变数据,而是改变模型对待错误的方式.

包含950个负类,50个正类二分类问题:
- 负类权重 = $n_{\text{samples}} / (2 \cdot n_{\text{negative}}) = 1000 / (2 \cdot 950) = 0.526$
- 正类权重 = $n_{\text{samples}} / (2 \cdot n_{\text{positive}}) = 1000 / (2 \cdot 50) = 10.0$

正类权重是正类19倍. 错分为正类样本的价格,相当于错分为19个负类样本,因此模型被迫关注少数类.

在逻辑回归中,这会修改损失函数:

```math
\text{weighted\_loss} = -\sum \bigl( w_i \cdot [y_i \log(p_i) + (1-y_i) \log(1-p_i)] \bigr)
```

其中$w_i$取决于样本$i$的类别.

从预期看,类权重与采样在数学上等价,但无需创建新的数据点,因此更快,也避免重复样本带来的过于适合风险.

### 值调优(值调调)

大多数分类器输出概率,默认值为0.5:若$P(\text{positive}) \ge 0.5$根据预测正确类型.但0.5是任意选择.

过程如下:
1. 训练模型
2. 获取验证集预测概率
3. 遍历0.0到1.0的值
4. 在每个值计算 F1 或选定的指标
5. 选择使指标最大的值

```mermaid
flowchart LR
    A[模型] --> B[预测概率]
    B --> C[遍历 0.0 到 1.0 的阈值]
    C --> D[计算各阈值的 F1]
    D --> E[选择最佳阈值]
    E --> F[用于生产]
```

模型可能为一个欺诈交易输出$P(\text{fraud}) = 0.15$△ 值为0.5 时被判为非欺诈,值为0.10 时可以正确捕捉.

### 成本敏感学习(成本敏感学习)

这就是类权重推广. 不使用统一成本,而是指定具体的误分类成本:

| | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 0（正确） | $C_{\text{FN}} = 100$ |
| 实际为负 | $C_{\text{FP}} = 1$ | 0（正确） |

漏掉欺诈交易的成本是FP的100倍,而不是总错误数量.

能估计实际成本,这是最有原则的方法.

### 决策流程图 (决策流程图)

```mermaid
flowchart TD
    A[开始：不平衡数据集] --> B{不平衡程度？}
    B -->|"< 70/30"| C["轻度：先尝试类别权重"]
    B -->|"70/30 to 95/5"| D["中度：SMOTE + 类别权重"]
    B -->|"> 95/5"| E["重度：组合多种策略"]
    C --> F{数据足够吗？}
    D --> F
    E --> F
    F -->|"< 1000 个样本"| G["过采样或 SMOTE，避免欠采样"]
    F -->|"1000-10000"| H["SMOTE + 阈值调优"]
    F -->|"> 10000"| I["可欠采样，或使用类别权重"]
    G --> J[训练，并用 F1/AUPRC 评估]
    H --> J
    I --> J
    J --> K{召回率足够高吗？}
    K -->|否| L[降低阈值]
    K -->|是| M{精确率可接受吗？}
    M -->|否| N[提高阈值或增加特征]
    M -->|是| O[交付]
```

```figure
class-imbalance
```

## 动手实现(建立它)

### 第1步:生成不平衡数据集

```python
import numpy as np


def make_imbalanced_data(n_majority=950, n_minority=50, seed=42):
    rng = np.random.RandomState(seed)

    X_maj = rng.randn(n_majority, 2) * 1.0 + np.array([0.0, 0.0])
    X_min = rng.randn(n_minority, 2) * 0.8 + np.array([2.5, 2.5])

    X = np.vstack([X_maj, X_min])
    y = np.concatenate([np.zeros(n_majority), np.ones(n_minority)])

    shuffle_idx = rng.permutation(len(y))
    return X[shuffle_idx], y[shuffle_idx]
```

### 第2步:从零实现SMOTE(SMOTE从零开始)

```python
def euclidean_distance(a, b):
    return np.sqrt(np.sum((a - b) ** 2))


def find_k_neighbors(X, idx, k):
    distances = []
    for i in range(len(X)):
        if i == idx:
            continue
        d = euclidean_distance(X[idx], X[i])
        distances.append((i, d))
    distances.sort(key=lambda x: x[1])
    return [d[0] for d in distances[:k]]


def smote(X_minority, k=5, n_synthetic=100, seed=42):
    rng = np.random.RandomState(seed)
    n_samples = len(X_minority)
    k = min(k, n_samples - 1)
    synthetic = []

    for _ in range(n_synthetic):
        idx = rng.randint(0, n_samples)
        neighbors = find_k_neighbors(X_minority, idx, k)
        neighbor_idx = neighbors[rng.randint(0, len(neighbors))]
        t = rng.random()
        new_point = X_minority[idx] + t * (X_minority[neighbor_idx] - X_minority[idx])
        synthetic.append(new_point)

    return np.array(synthetic)
```

### 第3步:随机过采样与缺采样 (随机过采样和下采样)

```python
def random_oversample(X, y, seed=42):
    rng = np.random.RandomState(seed)
    classes, counts = np.unique(y, return_counts=True)
    max_count = counts.max()

    X_resampled = list(X)
    y_resampled = list(y)

    for cls, count in zip(classes, counts):
        if count < max_count:
            cls_indices = np.where(y == cls)[0]
            n_needed = max_count - count
            chosen = rng.choice(cls_indices, size=n_needed, replace=True)
            X_resampled.extend(X[chosen])
            y_resampled.extend(y[chosen])

    X_out = np.array(X_resampled)
    y_out = np.array(y_resampled)
    shuffle = rng.permutation(len(y_out))
    return X_out[shuffle], y_out[shuffle]


def random_undersample(X, y, seed=42):
    rng = np.random.RandomState(seed)
    classes, counts = np.unique(y, return_counts=True)
    min_count = counts.min()

    X_resampled = []
    y_resampled = []

    for cls in classes:
        cls_indices = np.where(y == cls)[0]
        chosen = rng.choice(cls_indices, size=min_count, replace=False)
        X_resampled.extend(X[chosen])
        y_resampled.extend(y[chosen])

    X_out = np.array(X_resampled)
    y_out = np.array(y_resampled)
    shuffle = rng.permutation(len(y_out))
    return X_out[shuffle], y_out[shuffle]
```

### 第4步:带类权重的逻辑归归 (代)

```python
def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))


def logistic_regression_weighted(X, y, weights, lr=0.01, epochs=200):
    n_samples, n_features = X.shape
    w = np.zeros(n_features)
    b = 0.0

    for _ in range(epochs):
        z = X @ w + b
        pred = sigmoid(z)
        error = pred - y
        weighted_error = error * weights

        gradient_w = (X.T @ weighted_error) / n_samples
        gradient_b = np.mean(weighted_error)

        w -= lr * gradient_w
        b -= lr * gradient_b

    return w, b


def compute_class_weights(y):
    classes, counts = np.unique(y, return_counts=True)
    n_samples = len(y)
    n_classes = len(classes)
    weight_map = {}
    for cls, count in zip(classes, counts):
        weight_map[cls] = n_samples / (n_classes * count)
    return np.array([weight_map[yi] for yi in y])
```

### 第5步:值调优 (值调优)

```python
def find_optimal_threshold(y_true, y_probs, metric="f1"):
    best_threshold = 0.5
    best_score = -1.0

    for threshold in np.arange(0.05, 0.96, 0.01):
        y_pred = (y_probs >= threshold).astype(int)
        tp = np.sum((y_pred == 1) & (y_true == 1))
        fp = np.sum((y_pred == 1) & (y_true == 0))
        fn = np.sum((y_pred == 0) & (y_true == 1))

        if metric == "f1":
            precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
            recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
            score = 2 * precision * recall / (precision + recall) if (precision + recall) > 0 else 0.0
        elif metric == "recall":
            score = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        elif metric == "precision":
            score = tp / (tp + fp) if (tp + fp) > 0 else 0.0

        if score > best_score:
            best_score = score
            best_threshold = threshold

    return best_threshold, best_score
```

### 第6步:评估函数 (评估函数)

```python
def confusion_matrix_values(y_true, y_pred):
    tp = np.sum((y_pred == 1) & (y_true == 1))
    tn = np.sum((y_pred == 0) & (y_true == 0))
    fp = np.sum((y_pred == 1) & (y_true == 0))
    fn = np.sum((y_pred == 0) & (y_true == 1))
    return tp, tn, fp, fn


def compute_metrics(y_true, y_pred):
    tp, tn, fp, fn = confusion_matrix_values(y_true, y_pred)
    accuracy = (tp + tn) / (tp + tn + fp + fn)
    precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
    recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    f1 = 2 * precision * recall / (precision + recall) if (precision + recall) > 0 else 0.0

    denom = np.sqrt(float((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn)))
    mcc = (tp * tn - fp * fn) / denom if denom > 0 else 0.0

    return {
        "accuracy": accuracy,
        "precision": precision,
        "recall": recall,
        "f1": f1,
        "mcc": mcc,
    }
```

### 第7步:比较所有方法 (比较所有方法)

```python
X, y = make_imbalanced_data(950, 50, seed=42)
split = int(0.8 * len(y))
X_train, X_test = X[:split], X[split:]
y_train, y_test = y[:split], y[split:]

# Baseline: no treatment
w_base, b_base = logistic_regression_weighted(
    X_train, y_train, np.ones(len(y_train)), lr=0.1, epochs=300
)
probs_base = sigmoid(X_test @ w_base + b_base)
preds_base = (probs_base >= 0.5).astype(int)

# Oversampled
X_over, y_over = random_oversample(X_train, y_train)
w_over, b_over = logistic_regression_weighted(
    X_over, y_over, np.ones(len(y_over)), lr=0.1, epochs=300
)
preds_over = (sigmoid(X_test @ w_over + b_over) >= 0.5).astype(int)

# SMOTE
minority_mask = y_train == 1
X_minority = X_train[minority_mask]
synthetic = smote(X_minority, k=5, n_synthetic=len(y_train) - 2 * int(minority_mask.sum()))
X_smote = np.vstack([X_train, synthetic])
y_smote = np.concatenate([y_train, np.ones(len(synthetic))])
w_sm, b_sm = logistic_regression_weighted(
    X_smote, y_smote, np.ones(len(y_smote)), lr=0.1, epochs=300
)
preds_smote = (sigmoid(X_test @ w_sm + b_sm) >= 0.5).astype(int)

# Class weights
sample_weights = compute_class_weights(y_train)
w_cw, b_cw = logistic_regression_weighted(
    X_train, y_train, sample_weights, lr=0.1, epochs=300
)
probs_cw = sigmoid(X_test @ w_cw + b_cw)
preds_cw = (probs_cw >= 0.5).astype(int)

# Threshold tuning (tune on a validation slice of the training set, not the test set)
val_split = int(0.75 * len(y_train))
X_tr, X_val = X_train[:val_split], X_train[val_split:]
y_tr, y_val = y_train[:val_split], y_train[val_split:]
w_val, b_val = logistic_regression_weighted(
    X_tr, y_tr, compute_class_weights(y_tr), lr=0.1, epochs=300
)
probs_val = sigmoid(X_val @ w_val + b_val)
best_thresh, best_f1 = find_optimal_threshold(y_val, probs_val, metric="f1")
preds_thresh = (probs_cw >= best_thresh).astype(int)
```

代码文件在单个脚本中运行以上全部内容并打印结果.

## 实际应用 (使用它)

使用小学习和失衡学习,这些技术都能调用:

```python
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, f1_score
from sklearn.model_selection import train_test_split
from imblearn.over_sampling import SMOTE
from imblearn.under_sampling import RandomUnderSampler
from imblearn.pipeline import Pipeline

X_train, X_test, y_train, y_test = train_test_split(X, y, stratify=y)

model_weighted = LogisticRegression(class_weight="balanced")
model_weighted.fit(X_train, y_train)
print(classification_report(y_test, model_weighted.predict(X_test)))

smote = SMOTE(random_state=42)
X_resampled, y_resampled = smote.fit_resample(X_train, y_train)
model_smote = LogisticRegression()
model_smote.fit(X_resampled, y_resampled)
print(classification_report(y_test, model_smote.predict(X_test)))

pipeline = Pipeline([
    ("smote", SMOTE()),
    ("model", LogisticRegression(class_weight="balanced")),
])
pipeline.fit(X_train, y_train)
print(classification_report(y_test, pipeline.predict(X_test)))
```

从零实现清楚地展示了每种技术的作用:SMOTE 只是对少数类做近邻插值,类别重乘在损失上,值调优是整个截止点的循环.

## 交付成果(发送它)

本课产出:
- `outputs/skill-imbalanced-data.md`处理不平衡分类问题决策清单

## 练习(练习)

1. **边界 SMOTE（Borderline-SMOTE）：**修改SMOTE,仅为接近决策边界的少数类点生成合成样本,即 k近邻中包含大多数类型的样本点.

2. **成本矩阵优化：**实现成本矩阵为参数的成本敏感学习,创建函数,输入成本矩阵,返回最小化期望成本的最佳预测,测试 1:10:100、1:1000等成本比率,绘制精确率召回率权衡如何变化.

3. **阈值校准：**实现平板缩放 (Platt Scaling),在模型原始输出上拟合逻辑归归,生成校准概率――比较校准前后的精确率召回率曲线――展示校准不改变排序,AUC 保持相同,但让概率更有意义――

4. **平衡装袋集成（Balanced Bagging）：**训练多个模型,每个使用平衡的自助样本,即全部少数类加随多数类子集.

5. **不平衡比例实验：**取一个平衡数据集,逐步增加不平衡比例:50/50、70/30、90/10、95/5、99/1──每比例都分别在使用和不使用SMOTE 时训练,绘制两种方法的F1 随比例变化的曲线──SMOTE 从哪个比例开始产生明显的影响?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 类别不平衡（Class Imbalance） | “一个类别样本多得多” | 数据集类别分布显著偏斜，使模型偏向多数类 |
| SMOTE | “合成过采样” | 在现有少数类样本与其 k 个最近少数类邻居间插值，创建新少数类样本 |
| 类别权重（Class Weights） | “稀有类犯错代价更高” | 用类别特定权重乘损失函数，让模型更重地惩罚少数类误分类 |
| 阈值调优（Threshold Tuning） | “移动决策边界” | 将分类概率截断点从默认 0.5 改为优化目标指标的值 |
| 精确率–召回率权衡（Precision-Recall Tradeoff） | “不能两全” | 降低阈值捕捉更多正类、提高召回率，但也标记更多假阳性、降低精确率；反之亦然 |
| 精确率–召回率曲线下面积（AUPRC） | “PR 曲线下的面积” | 将 PR 曲线汇总为一个数字，类别严重不平衡时比 AUC-ROC 更有信息量 |
| 马修斯相关系数（Matthews Correlation Coefficient） | “平衡的指标” | 预测与实际标签之间的相关性，只有模型对两类均表现良好时才得到高分 |
| 成本敏感学习（Cost-Sensitive Learning） | “不同错误代价不同” | 将真实误分类成本纳入训练目标，使模型优化总成本而非错误数量 |
| 随机过采样（Random Oversampling） | “复制少数类” | 重复少数类样本以平衡数量，简单但可能对重复点过拟合 |

## 延伸阅读(进一步阅读)

- [SMOTE：合成少数类过采样技术（Synthetic Minority Over-sampling Technique，Chawla 等，2002）](https://arxiv.org/abs/1106.1813)首先,在不平衡学习领域,最多引用的工作
- [从不平衡数据中学习（Learning from Imbalanced Data，He 与 Garcia，2009）](https://ieeexplore.ieee.org/document/5128907)涵盖采样,成本敏感和算法方法的全面概述
- [imbalanced-learn 文档](https://imbalanced-learn.org/stable/)提供SMOTE 变体、欠采样策略和流水线集成的Python库
- [精确率–召回率图比 ROC 图更有信息量（The Precision-Recall Plot Is More Informative than the ROC Plot，Saito 与 Rehmsmeier，2015）](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118432)问题中何时及为什么应优先使用 PR 曲线
