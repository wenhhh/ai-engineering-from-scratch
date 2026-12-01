# 决策树与随机森林 (决策树和随机森林)

> 决策树就是一张流程图,但由它们组成的森林,是机器学习中最强大的工具之一.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 09 课信息论，第 06 课概率）
**Time:** ~90 分钟

## 学习目标 (学习目标)

- 实现基尼不纯度 (基尼不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度)  (基因不纯度) )  (基因不纯度) )  (基因不纯度) )  (基因不纯度) )  (基因不纯度) )  (基因因因因因不纯度)  (基因) )  () ) )  () )
- 从零构建带有预剪枝 (Pre-cutting) 控制 (最大深度,最小样本数) 的决策树分类器.
- 使用自助采样 (Bootstrap Sampling) 和特征随机化 (Feature Randomization) 构建随机森林,并解释为何能降低方差――
- 比较平均不纯度下降 (平均不纯度下降,MDI) 特征重要性与排列重要性

## 问题问题问题

你有一个表格数据:行是样本,列是特征,其中一个是你想预测的目标.你可以直接使用神经网络.但是对于表格数据,树模型 (决策树,随机森林,梯度升级树) 的表现一直优于深度学习.

为什么?树无需预处理就能处理混合特征类型,无需特征工程,无需特征工程) 特性工程) 能处理非线性关系.它们具有可解释性:查看树就能明确知道为什么会做出某种预测.

本课程使用递归划分从零构建决策树,再以此构建随机森林――你将实现划分准则背后的数学计算 (基尼不纯度、、信息增益),并理解为什么弱学习器 (弱学习器) 的集成 (组合) 可以成为强学习器――

## 概念:概念

### 决策树做什么?

决策树通过提出一连串非问题,把特征空间 (特征空间) 分为矩形区域.

```mermaid
graph TD
    A["年龄 < 30？"] -->|是| B["收入 > 50k？"]
    A -->|否| C["信用评分 > 700？"]
    B -->|是| D["批准"]
    B -->|否| E["拒绝"]
    C -->|是| F["批准"]
    C -->|否| G["拒绝"]
```

每个内部节点都将与值比较一个特征,每个叶节点都会给出一个预测.

树自顶向下构建,在每个节点选择最能区分数据的特征和值.

### 划分准则:衡量不纯度(分离标准:测量杂质)

每个节点都有一个样本组. 我们希望把它们分为,得到的子节点尽可能纯净,即每个子节点主要包含一个类.

**基尼不纯度（Gini Impurity）**测量:如果按该节点的类别分布为随机选择的样本标签,该样本将被误分类的概率.

```math
\text{Gini}(S) = 1 - \sum_k p_k^2 \quad \text{where } p_k \text{ is the proportion of class } k \text{ in set } S.
```

对于纯节点 (全部属于一个类别),Gini = 0──对于各类占50/50的二分类分分,Gini = 0.5──越低越好────

```
示例：6 只猫，4 只狗

Gini = 1 - (0.6^2 + 0.4^2) = 1 - (0.36 + 0.16) = 0.48
```

**熵（Entropy）**衡量节点中的信息量 (乱程度) 阶段 1 第09课介绍过这个概念.

```math
\text{Entropy}(S) = -\sum_k p_k \log_2(p_k)
```

对于纯节点,气 = 0──对于类别占50/50的二分类分分,气 = 1.0──越低越好──

```
示例：6 只猫，4 只狗

Entropy = -(0.6 * log2(0.6) + 0.4 * log2(0.4))
        = -(0.6 * -0.737 + 0.4 * -1.322)
        = 0.442 + 0.529
        = 0.971 bits
```

**信息增益（Information Gain）**分后不纯度 (或基尼不纯度) 的下降量

```math
\begin{aligned}
& IG(S, \text{feature}, \text{threshold}) = \text{Impurity}(S) - \text{weighted\_avg}(\text{Impurity}(S_{\text{left}}), \text{Impurity}(S_{\text{right}})) \\[4pt]
& \text{where the weights are the proportions of samples in each child.}
\end{aligned}
```

每节点采用贪心算法:尝试每个特征和每个可能的值,选择使信息增益最大的值组合.

### 划分如何进行(分离如何工作)

对于当前节点中具有$n$个特征$m$个样本的数据集:

1. 对于每一个特征$j$($j = 1$到了$n$):
   - 按特征$j$对于样本排序
   - 将相邻的不同取值之间的每个中点作为候选值
   - 计算每一个价值的信息增益
2. 选择信息增长最高的特征和价值
3. 将数据分为左侧 (特征 <=门) 和右侧 (特征 >门)
4. 对每个节点递归执行

这种贪心方法不保证得到全局最好的树.寻找最好的树是 NP 难的问题,但贪心分分在实践中效果很好.

### 停止条件(停止条件)

没有停止条件,树会不断生长,直到每个叶节都是纯净的,或没有分分能够分开其中的样本,往往会细化到每个叶节一个样本.

**预剪枝（Pre-pruning）**在树完全长成之前停止生长:
- 最强深度:树达到设定深度时停止划分
- 每个叶节点的最小样本数:节点样本数量少于 $k$个时停止
- 最小信息增益:最佳分分带来的不纯度改善小于值时停止
- 最大叶节点数:限制叶节点总数

**后剪枝（Post-pruning）**先让树完全长成,再进行修剪:
- 代价复杂度剪枝;;成本复杂性剪裁,小学学习使用方法):加与叶节点数量成正比的惩罚──增加的惩罚可得到更小的树
- 错误率降低剪枝:如果移除某个小树不会增加验证错误,就将其移除

预剪枝更简单,更快.后剪枝通常可以得到更好的树,因为它不会过早停止那些可能引发后有效的划分.

### 用于归归的决策树 (决定树归归)

对于回归 (回归),叶节点的预测是该叶节内目标值的平均值.

用**方差减少量（Variance Reduction）**替代信息增益:

```math
VR(S, \text{feature}, \text{threshold}) = \text{Var}(S) - \text{weighted\_avg}(\text{Var}(S_{\text{left}}), \text{Var}(S_{\text{right}}))
```

选择使方差降低最多的划分――树将输入空间划分成多个区域,并预测每个区域一个常数 (平均值) .

### 随机森林:集成的力量(随机森林:集团的力量)

单棵决策树具有高方差. 数据的微小变化就可能产生完全不同的树.随着森林通过多棵树平均来解决这个问题.

```mermaid
graph TD
    D["训练数据"] --> B1["自助样本 1"]
    D --> B2["自助样本 2"]
    D --> B3["自助样本 3"]
    D --> BN["自助样本 N"]
    B1 --> T1["树 1<br>（随机特征子集）"]
    B2 --> T2["树 2<br>（随机特征子集）"]
    B3 --> T3["树 3<br>（随机特征子集）"]
    BN --> TN["树 N<br>（随机特征子集）"]
    T1 --> V["汇总预测<br>（多数投票或平均）"]
    T2 --> V
    T3 --> V
    TN --> V
```

两种随机来源使树木多样性:

**自助聚合（Bootstrap Aggregating，Bagging）：**每棵树都在一个自助样本上训练,即从训练数据中放回随机抽取的样本.

**特征随机化（Feature Randomization）：**每个分类只考虑随机选择的特征集. 分类时默认数量是$\sqrt{n_{\text{features}}}$返回时是$n_{\text{features}}/3$                                                                                                                                                                                                                                                              

关键认识是:对多棵相关树的平均取量,可以减少方差而不会增加偏差.

### 特征重要性 (特征重要性)

随机森林天然可以提供特征的重要性分数.

**平均不纯度下降（Mean Decrease in Impurity，MDI）：**对于每个特征,将在所有树中使用该特征的所有节点,加上带来的不纯度下降量. 在早期的分类中,产生更大的不纯度下降特征更重要.

```math
\text{importance}(\text{feature}_j) = \sum_{\text{nodes where feature}_j \text{ is used}} \frac{n_{\text{samples at node}}}{n_{\text{total samples}}} \cdot \text{impurity\_decrease}
```

这种方法很快 (在训练中计算),但偏向高基数 (高cardinality) 特性和具有大量候选分点的特征.

替代方法是**排列重要性（Permutation Importance）**测量模型准确率下降多少.

### 树何时胜过神经网络 (当树木击败神经网络时)

在表格数据上,树和森林优于神经网络,原因有几个:

| 因素 | 树 | 神经网络 |
|--------|-------|----------------|
| 混合类型（数值型 + 类别型） | 原生支持 | 需要编码 |
| 小数据集（< 10k 行） | 效果好 | 过拟合 |
| 特征交互 | 通过划分发现 | 需要架构设计 |
| 可解释性 | 完全透明 | 黑箱 |
| 训练时间 | 分钟级 | 小时级 |
| 超参数（Hyperparameter）敏感性 | 低 | 高 |

当数据具有空间或序列结构时,神经网络占优点.

```figure
decision-tree-depth
```

## 动手实现(建立它)

### 第1步:基尼不纯度与(第1步:基尼杂质和化)

从零实现这两种分类原则,并验证它们对哪些分类更好地判断一致.

```python
import math

def gini_impurity(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    counts = {}
    for label in labels:
        counts[label] = counts.get(label, 0) + 1
    return 1.0 - sum((c / n) ** 2 for c in counts.values())

def entropy(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    counts = {}
    for label in labels:
        counts[label] = counts.get(label, 0) + 1
    return -sum(
        (c / n) * math.log2(c / n) for c in counts.values() if c > 0
    )
```

### 第2步:寻找最佳划分(步骤2:找到最好的分数)

尝试每一个特征和每一个值,回报信息增长最高的组合.

```python
def information_gain(parent_labels, left_labels, right_labels, criterion="gini"):
    measure = gini_impurity if criterion == "gini" else entropy
    n = len(parent_labels)
    n_left = len(left_labels)
    n_right = len(right_labels)
    if n_left == 0 or n_right == 0:
        return 0.0
    parent_impurity = measure(parent_labels)
    child_impurity = (
        (n_left / n) * measure(left_labels) +
        (n_right / n) * measure(right_labels)
    )
    return parent_impurity - child_impurity
```

### 第3步:构建决策 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类 类

实现递归划分,预测和特征的重要性跟踪.`_build`是树的核心:当节点纯净或达到预剪枝限制时停止;否则选择最佳分分,并返回处理两个子节点.

```python
import random

class DecisionTree:
    def __init__(self, max_depth=None, min_samples_split=2,
                 min_samples_leaf=1, criterion="gini",
                 max_features=None):
        self.max_depth = max_depth
        self.min_samples_split = min_samples_split
        self.min_samples_leaf = min_samples_leaf
        self.criterion = criterion
        self.max_features = max_features
        self.tree = None
        self.feature_importances_ = None

    def fit(self, X, y):
        self.n_features = len(X[0])
        self.feature_importances_ = [0.0] * self.n_features
        self.n_samples = len(X)
        self.tree = self._build(X, y, depth=0)
        total = sum(self.feature_importances_)
        if total > 0:
            self.feature_importances_ = [
                fi / total for fi in self.feature_importances_
            ]

    def predict(self, X):
        return [self._predict_one(x, self.tree) for x in X]

    def _build(self, X, y, depth):
        if len(set(y)) == 1:
            return {"leaf": True, "value": y[0]}

        if self.max_depth is not None and depth >= self.max_depth:
            return self._make_leaf(y)

        if len(y) < self.min_samples_split:
            return self._make_leaf(y)

        best_feature, best_threshold, best_gain = self._best_split(X, y)

        if best_feature is None or best_gain <= 0:
            return self._make_leaf(y)

        left_X, left_y, right_X, right_y = self._split_data(
            X, y, best_feature, best_threshold
        )

        if len(left_y) < self.min_samples_leaf or len(right_y) < self.min_samples_leaf:
            return self._make_leaf(y)

        weight = len(y) / self.n_samples
        self.feature_importances_[best_feature] += weight * best_gain

        return {
            "leaf": False,
            "feature": best_feature,
            "threshold": best_threshold,
            "left": self._build(left_X, left_y, depth + 1),
            "right": self._build(right_X, right_y, depth + 1),
        }

    def _make_leaf(self, y):
        counts = {}
        for label in y:
            counts[label] = counts.get(label, 0) + 1
        return {"leaf": True, "value": max(counts, key=counts.get)}

    def _best_split(self, X, y):
        best_feature = None
        best_threshold = None
        best_gain = -1.0

        if self.max_features == "sqrt":
            k = max(1, int(math.sqrt(self.n_features)))
            feature_indices = random.sample(range(self.n_features), k)
        elif isinstance(self.max_features, int):
            if self.max_features < 1:
                raise ValueError("max_features must be at least 1 when given as an integer")
            k = min(self.max_features, self.n_features)
            feature_indices = random.sample(range(self.n_features), k)
        else:
            feature_indices = list(range(self.n_features))

        for feature_idx in feature_indices:
            values = sorted(set(X[i][feature_idx] for i in range(len(X))))
            if len(values) <= 1:
                continue

            for i in range(len(values) - 1):
                threshold = (values[i] + values[i + 1]) / 2.0
                left_y = [y[j] for j in range(len(X)) if X[j][feature_idx] <= threshold]
                right_y = [y[j] for j in range(len(X)) if X[j][feature_idx] > threshold]

                if len(left_y) < self.min_samples_leaf or len(right_y) < self.min_samples_leaf:
                    continue

                gain = information_gain(y, left_y, right_y, self.criterion)
                if gain > best_gain:
                    best_gain = gain
                    best_feature = feature_idx
                    best_threshold = threshold

        return best_feature, best_threshold, best_gain

    def _split_data(self, X, y, feature, threshold):
        left_X, left_y, right_X, right_y = [], [], [], []
        for i in range(len(X)):
            if X[i][feature] <= threshold:
                left_X.append(X[i])
                left_y.append(y[i])
            else:
                right_X.append(X[i])
                right_y.append(y[i])
        return left_X, left_y, right_X, right_y

    def _predict_one(self, x, node):
        if node["leaf"]:
            return node["value"]
        if x[node["feature"]] <= node["threshold"]:
            return self._predict_one(x, node["left"])
        return self._predict_one(x, node["right"])
```

### 第4步:构建随机森林类 (步骤4:构建随机森林类)

实现自助采样,特征随机化和多数投票.

```python
class RandomForest:
    def __init__(self, n_trees=100, max_depth=None,
                 min_samples_split=2, max_features="sqrt",
                 criterion="gini"):
        self.n_trees = n_trees
        self.max_depth = max_depth
        self.min_samples_split = min_samples_split
        self.max_features = max_features
        self.criterion = criterion
        self.trees = []

    def fit(self, X, y):
        n = len(X)
        for _ in range(self.n_trees):
            indices = [random.randint(0, n - 1) for _ in range(n)]
            X_boot = [X[i] for i in indices]
            y_boot = [y[i] for i in indices]
            tree = DecisionTree(
                max_depth=self.max_depth,
                min_samples_split=self.min_samples_split,
                max_features=self.max_features,
                criterion=self.criterion,
            )
            tree.fit(X_boot, y_boot)
            self.trees.append(tree)

    def predict(self, X):
        all_preds = [tree.predict(X) for tree in self.trees]
        predictions = []
        for i in range(len(X)):
            votes = {}
            for preds in all_preds:
                v = preds[i]
                votes[v] = votes.get(v, 0) + 1
            predictions.append(max(votes, key=votes.get))
        return predictions
```

包含所有辅助方法的完整实现`code/trees.py`,我知道.`code/trees.ts`是包含同一个函数和演示的TypeScript移植版,可使用`npx tsx code/trees.ts`运行.

## 实际应用 (使用它)

用小小的学习,训练随机森林只需三行:

```python
from sklearn.ensemble import RandomForestClassifier
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=42)

rf = RandomForestClassifier(n_estimators=100, random_state=42)
rf.fit(X_train, y_train)
print(f"Accuracy: {rf.score(X_test, y_test):.4f}")
print(f"Feature importances: {rf.feature_importances_}")
```

实践中,梯度提升树 (如XGBoost、LightGBM、CatBoost) 通常比随机森林更强,因为它们按顺序构建树,每个树都纠正之前各树的错误.

## 交付成果(发送它)

本课产出发 `outputs/prompt-tree-interpreter.md`为了提供训练有素的树结构,它将模型转化为通俗规则,排列特征的重要性,标记过适合或泄漏,并建议下一步行动.

## 练习(练习)

1. 在包含3类的二维数据集上训练一个决策树.

2. 为归树实现基于方差减少数量的分分.$y = \sin(x) + \text{noise}$图画树的分段常数预测,与真实的曲线相比.

3. 分别构建包含1、5、10、50、200棵树的随机森林──绘画训练准确率和测试准确率随着树数量的变化曲线──观察测试准确率趋于平稳而不会下降的现象──森林能抵抗过适应)──

4. 在五个不同的数据集中,与基尼不纯度相比较与作为分类准则的效果.

5. 实现排列的重要性. 在一个特征为高基数随机噪音的数据集中,将其与MDI的重要性进行比较.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 决策树（Decision Tree） | “用于预测的流程图” | 通过学习一系列 if/else 划分，将特征空间分成矩形区域的模型 |
| 基尼不纯度（Gini Impurity） | “节点有多混杂” | 在节点处将随机样本误分类的概率。0 = 纯净，0.5 = 二分类的最大不纯度 |
| 熵（Entropy） | “节点中的混乱程度” | 节点的信息量。0 = 纯净，1.0 = 二分类的最大不确定性。源自信息论 |
| 信息增益（Information Gain） | “划分有多好” | 划分后不纯度的下降量，是选择划分的贪心准则 |
| 预剪枝（Pre-pruning） | “提前停止树生长” | 设置最大深度、最小样本数或最小增益阈值，让树提前停止生长 |
| 后剪枝（Post-pruning） | “长完再修剪” | 先让树完全长成，再移除不能改善验证表现的子树 |
| 自助聚合（Bootstrap Aggregating，Bagging） | “在随机子集上训练” | 每个模型在不同的有放回随机样本上训练 |
| 随机森林（Random Forest） | “一堆树” | 决策树的集成，每棵树在自助样本上训练，每次划分使用随机特征子集 |
| 特征重要性（Mean Decrease in Impurity，MDI） | “哪些特征重要” | 每个特征贡献的不纯度下降总量，在所有树和节点上求和 |
| 排列重要性（Permutation Importance） | “打乱后检查” | 随机打乱特征值后准确率的下降量。对于噪声特征，比 MDI 更可靠 |
| 方差减少量（Variance Reduction） | “回归版信息增益” | 回归树中与信息增益对应的量。选择使目标方差下降最多的划分 |
| 自助样本（Bootstrap Sample） | “有重复的随机样本” | 从原始数据集中有放回抽取的随机样本。大小相同，但包含重复项 |

## 延伸阅读(进一步阅读)

- [Breiman：随机森林（Random Forests，2001）](https://link.springer.com/article/10.1023/A:1010933404324)- 随机森林的原始论文
- [Grinsztajn 等：为什么树模型在表格数据上仍然优于深度学习？（2022）](https://arxiv.org/abs/2207.08815)- 严格对树与神经网络进行比较
- [scikit-learn 决策树文档](https://scikit-learn.org/stable/modules/tree.html)- 包含可视化工具的实用指南
- [XGBoost：可扩展的树提升系统（Chen 与 Guestrin，2016）](https://arxiv.org/abs/1603.02754)- 主导 曲的梯度提升论文
