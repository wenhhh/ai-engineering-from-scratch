# 集成方法(组装方法)

> 一组弱学习器 (?? 弱学习器) 经过正确组合,可以成为强学习器 (?? 强学习器) .

**Type:** Build
**Language:**字符串
**Prerequisites:** 第 2 阶段，第 10 课：偏差–方差权衡（Bias-Variance Tradeoff）
**Time:** 约 120 分钟

## 学习目标 (学习目标)

- 从零实现AdaBoost和梯度提升 (Gradient Boosting) 解释提升方法如何逐步降低偏差
- 构建装袋集成 (包集成),展示对相关模型的平均要求如何在不增加偏差的情况下降低偏差
- 比较装袋 () 提升 (提升) 增强 (增强) 和堆积 (堆积) 堆积 (堆积) 针对性差异分量
- 评估集成多样性 (集成多样性),解释增加独立弱学习器为何能提高多数投票的准确率

## 问题问题问题

单个决策树 (单个决策树) 训练快,易解释,但会过于合适. 单个线性模型在复杂的边界上会过于不合适. 你可以花几天设计完美的模型架构,也可以组装一组不完美的模型,得到比任何一个模型都更好的结果.

集成方法正是这样做的.它们是赢得了Kaggle表格数据竞赛最可靠的技术,支持大多数生产环境中的机器学习系统,也展示了偏差差权衡的实际作用.

## 核心概念 (概念)

### 集成为何有效 (为什么团队工作)

假设有$N$个独立分类器 (个独立分类器) 个个的准确率为$p > 0.5$△多数投票的准确率为:

```math
P(\text{majority correct}) = \sum_{k > N/2} \binom{N}{k} p^k (1-p)^{N-k}
```

如果有21个准确率平均为60%的分类器,多数投票的准确率约为74%,增加到101个时,准确率升至84%.

关键要求是**多样性（Diversity）**,如果所有模型都犯了相同的错误,组合它们就没有帮助.

- 使用不同的训练子集
- 使用不同特征子集 (随机森林)
- 根据"修复错误"的规定,
- 使用不同的模型家族 (堆叠)

### 装袋:自助聚合 (包装/带集)

装袋通过让每个模型在训练数据的不同自助采样 (Bootstrap Sample) 上训练创造多样性.

```mermaid
flowchart TD
    D[训练数据] --> B1[自助样本 1]
    D --> B2[自助样本 2]
    D --> B3[自助样本 3]
    D --> BN[自助样本 N]

    B1 --> M1[模型 1]
    B2 --> M2[模型 2]
    B3 --> M3[模型 3]
    BN --> MN[模型 N]

    M1 --> V[平均或多数投票]
    M2 --> V
    M3 --> V
    MN --> V

    V --> P[最终预测]
```

通过自助样本进行原始数据的放回抽样,规模与原始数据相同. 每次自助样本约包含63.2%的不同原始样本,剩余的36.8%称为袋外样本.

装袋在明显增加偏差的情况下降低方差. 每棵树都适合自己的自助样本,但各棵树都不适合,因此需要平均抵消噪音.

**随机森林（Random Forests）**根据包装的基础增加一个步骤:每次分类只考虑随机选择的特征集.`sqrt(n_features)`归归中取`n_features / 3`,我知道.

### 提升:顺序纠错(提升 / 序列错误纠正)

提升按顺序训练模型,每个新模型都重点处理之前模型预测错误的样本――

```mermaid
flowchart LR
    D[带权重的数据] --> M1[模型 1]
    M1 --> E1[找出错误]
    E1 --> W1[增加错误样本的权重]
    W1 --> M2[模型 2]
    M2 --> E2[找出错误]
    E2 --> W2[增加错误样本的权重]
    W2 --> M3[模型 3]
    M3 --> F[所有模型的加权和]
```

提升降偏差――每一个新模型正确的前集成的系统性错误――最终预测是所有模型的加权和,表现更好的模型获得更高的权力――

价格是:轮数过多时,升级可能过适合,因为它持续适合更难的样本,其中一些可能只是噪音.

### 适应提升 (AdaBoost)

自适应提升 (AdaBoost/Adaptive Boosting) 是第一个实用提升算法. 它适用于任意基学习器.

算法如下:

```
1. 初始化样本权重：对所有 i，w_i = 1/N

2. 对 t = 1 到 T：
   a. 在加权数据上训练弱学习器 h_t
   b. 计算加权误差：
      err_t = sum(w_i * I(h_t(x_i) != y_i)) / sum(w_i)
   c. 计算模型权重：
      alpha_t = 0.5 * ln((1 - err_t) / err_t)
   d. 更新样本权重：
      w_i = w_i * exp(-alpha_t * y_i * h_t(x_i))
   e. 归一化权重，使其总和为 1

3. 最终预测：H(x) = sign(sum(alpha_t * h_t(x)))
```

误差较低的模型获得更大的阿尔法.

### 梯度提升 (升程度)

梯度提升将提升方法推广到任意损失函数――它不对样本重新加权,而是让每个新模型适应当前集成的残差 (余),即损失负梯度――

```
1. 初始化：F_0(x) = argmin_c sum(L(y_i, c))

2. 对 t = 1 到 T：
   a. 计算伪残差（Pseudo-Residuals）：
      r_i = -dL(y_i, F_{t-1}(x_i)) / dF_{t-1}(x_i)
   b. 用树 h_t 拟合残差 r_i
   c. 寻找最优步长：
      gamma_t = argmin_gamma sum(L(y_i, F_{t-1}(x_i) + gamma * h_t(x_i)))
   d. 更新：
      F_t(x) = F_{t-1}(x) + learning_rate * gamma_t * h_t(x)

3. 最终预测：F_T(x)
```

对于平方差损失,伪残差就是实际残差:$r_i = y_i - F_{t-1}(x_i)$,每棵树的确实适合,

学习率 (学习率),也称为收缩率 (收缩率),控制每棵树的贡献大小.较小的学习率需要更多的树,但泛化效果更好.

### XGBoost:为何主导表格数据任务(为什么它占据了表格数据的主导地位)

通过工程优化,使梯度提升运行更快,预测更准,并能抵抗过拟合:

- **正则化目标（Regularized Objective）：**对于叶节权重施加L1和L2 惩罚,防止单棵树过度自信
- **二阶近似（Second-Order Approximation）：**同时使用一阶段和二阶段的损失,做出更好的分离决策
- **稀疏感知分裂（Sparsity-Aware Splits）：**每次分开都学习缺失数据的最佳向,原生处理缺失值
- **列子采样（Column Subsampling）：**像随机森林一样,在每次分裂时采用特征来增加多样性
- **加权分位数摘要（Weighted Quantile Sketch）：**高效地为分布式数据中连续特征寻找分区点
- **缓存感知块结构（Cache-Aware Block Structure）：**针对CPU 缓存行优化内存布局

对于表格数据,XGBoost和其后代 LightGBM) 持续优于神经网络,这种情况不会在短期内改变.

### 堆叠:元学习(堆积 / 转学习)

堆叠将多基模型的预测作为元学习器的特征.

```mermaid
flowchart TD
    D[训练数据] --> M1[模型 1：随机森林]
    D --> M2[模型 2：支持向量机]
    D --> M3[模型 3：逻辑回归]

    M1 --> P1[预测 1]
    M2 --> P2[预测 2]
    M3 --> P3[预测 3]

    P1 --> META[元学习器]
    P2 --> META
    P3 --> META

    META --> F[最终预测]
```

如果随机森林在某些地区更好,而支持向量机SVM在其他地区更好,元学习器就应地分配信任.

为了避免数据泄露,必须通过训练集中的交叉验证生成基模型预测.绝不能使用相同的数据训练基模型,再使用这些数据生成元特征.

### 投票(投票)

这是最简单的集成,直接组合预测即可.

- **硬投票（Hard Voting）：**对于标签类别进行多数投票.
- **软投票（Soft Voting）：**对于预测概率求平均,选择平均概率最高的类别.

```figure
f3-ensemble-average
```

## 动手实现(建立它)

### 第1步:决策树,基学习器 (决策/基础学习者)

`code/ensembles.py`我们首先从决策树开始:一个只进行一次的分开树.

```python
class DecisionStump:
    def __init__(self):
        self.feature_idx = None
        self.threshold = None
        self.polarity = 1
        self.alpha = None

    def fit(self, X, y, weights):
        n_samples, n_features = X.shape
        best_error = float("inf")

        for f in range(n_features):
            thresholds = np.unique(X[:, f])
            for thresh in thresholds:
                for polarity in [1, -1]:
                    pred = np.ones(n_samples)
                    pred[polarity * X[:, f] < polarity * thresh] = -1
                    error = np.sum(weights[pred != y])
                    if error < best_error:
                        best_error = error
                        self.feature_idx = f
                        self.threshold = thresh
                        self.polarity = polarity

    def predict(self, X):
        n = X.shape[0]
        pred = np.ones(n)
        idx = self.polarity * X[:, self.feature_idx] < self.polarity * self.threshold
        pred[idx] = -1
        return pred
```

### 第2步:从零实现AdaBoost(AdaBoost从零开始)

```python
class AdaBoostScratch:
    def __init__(self, n_estimators=50):
        self.n_estimators = n_estimators
        self.stumps = []
        self.alphas = []

    def fit(self, X, y):
        n = X.shape[0]
        weights = np.full(n, 1 / n)

        for _ in range(self.n_estimators):
            stump = DecisionStump()
            stump.fit(X, y, weights)
            pred = stump.predict(X)

            err = np.sum(weights[pred != y])
            err = np.clip(err, 1e-10, 1 - 1e-10)

            alpha = 0.5 * np.log((1 - err) / err)
            weights *= np.exp(-alpha * y * pred)
            weights /= weights.sum()

            stump.alpha = alpha
            self.stumps.append(stump)
            self.alphas.append(alpha)

    def predict(self, X):
        total = sum(a * s.predict(X) for a, s in zip(self.alphas, self.stumps))
        return np.sign(total)
```

### 第3步:从零实现梯度提升 (从零实现梯度提升)

```python
class GradientBoostingScratch:
    def __init__(self, n_estimators=100, learning_rate=0.1, max_depth=3):
        self.n_estimators = n_estimators
        self.lr = learning_rate
        self.max_depth = max_depth
        self.trees = []
        self.initial_pred = None

    def fit(self, X, y):
        self.initial_pred = np.mean(y)
        current_pred = np.full(len(y), self.initial_pred)

        for _ in range(self.n_estimators):
            residuals = y - current_pred
            tree = SimpleRegressionTree(max_depth=self.max_depth)
            tree.fit(X, residuals)
            update = tree.predict(X)
            current_pred += self.lr * update
            self.trees.append(tree)

    def predict(self, X):
        pred = np.full(X.shape[0], self.initial_pred)
        for tree in self.trees:
            pred += self.lr * tree.predict(X)
        return pred
```

### 第4步:与Skularn比较

代码验证我们的零实现与商业的`AdaBoostClassifier`和 `GradientBoostingClassifier`具有相对准确率,并对所有方法进行并列比较.

## 实际应用 (使用它)

### 各方法的适用时机 (每种方法的使用时间)

| 方法 | 降低的误差 | 最适合 | 注意事项 |
|--------|---------|----------|---------------|
| 装袋 / 随机森林（Bagging / Random Forest） | 方差 | 噪声数据、特征较多 | 无法改善偏差 |
| AdaBoost | 偏差 | 干净数据、简单基学习器 | 对离群点和噪声敏感 |
| 梯度提升（Gradient Boosting） | 偏差 | 表格数据、竞赛 | 训练慢，不调参容易过拟合 |
| XGBoost / LightGBM | 两者 | 生产环境中的表格机器学习 | 超参数较多 |
| 堆叠（Stacking） | 两者 | 争取最后 1–2% 的准确率提升 | 复杂，元学习器可能过拟合 |
| 投票（Voting） | 方差 | 快速组合多样化模型 | 只有模型具有多样性时才有效 |

### 表格数据的生产技术组合 (表数据的生产堆)

对于大多数表格预测问题,按以下顺序尝试:

1. 使用默认参数的**LightGBM 或 XGBoost**
2. 调整 n_estimators、学习率、最大_深度、小孩_体重
3. 如果需要再争取最后的0.5%的提升,使用35个多样化模型构建堆积集成
4. 全程使用交叉验证

尽管相关研究持续尝试,神经网络在表格数据上几乎总是有所升级.

## 交付成果(发送它)

本课产出发 `outputs/prompt-ensemble-selector.md`提示词语帮助你选择合适的集成方法. 描述你的数据 (规模,特征类型,噪音水平,类型平衡情况) 以及解决的问题.提示词语将逐项执行决策清单,推方法,建议初始超参数,并提醒该方法的常见错误. 本课程还产生包含完整的选择指南.`outputs/skill-ensemble-builder.md`,我知道.

## 练习(练习)

1. 修改AdaBoost 实现,记录每轮后的训练准确率――绘制准确率随着估计器数量变化的曲线――它何时收?

2. 为归树加入随机特征采样,从零实现随机森林设置`max_features=sqrt(n_features)`训练100棵树,并对预测要求平均――与单棵树相比差距降低程度――

3. 在梯度提升实现中加入早停:记录每轮后验证损失,连续10轮没有改善就停止.

4. 使用三个基模型 (逻辑归归,决策树,近邻) 和一个逻辑归归元学习器构建堆叠集成.

5. 在同一数据集中使用默认参数运行 XGBoost,将准确率与你从零实现的梯度升级比较.记录两者耗时,速度差距有多大?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 装袋（Bagging） | “在随机子集上训练” | 自助聚合：在自助样本上训练模型，通过预测平均降低方差 |
| 提升（Boosting） | “关注难样本” | 顺序训练模型，让每个模型纠正当前集成的错误，以降低偏差 |
| 自适应提升（AdaBoost） | “重新加权数据” | 通过更新样本权重进行提升；给误分类点更高权重，供下一个学习器使用 |
| 梯度提升（Gradient Boosting） | “拟合残差” | 让每个新模型拟合损失函数的负梯度，实现提升 |
| XGBoost | “Kaggle 利器” | 结合正则化、二阶优化和系统级加速技巧的梯度提升 |
| 堆叠（Stacking） | “模型之上再放模型” | 将基模型的预测作为元学习器的输入特征 |
| 随机森林（Random Forest） | “许多随机化的树” | 对决策树进行装袋，并在每次分裂时随机采样特征，以增加多样性 |
| 集成多样性（Ensemble Diversity） | “犯不同的错误” | 模型错误之间必须不相关，集成才有可能优于单个模型 |
| 袋外误差（Out-of-Bag Error） | “免费的验证” | 将未被自助采样抽中的样本（约 36.8%）作为验证集，无须另留数据 |

## 延伸阅读(进一步阅读)

- [Schapire 与 Freund：提升方法：基础与算法（Boosting: Foundations and Algorithms）](https://mitpress.mit.edu/9780262526036/)编写书的创始人
- [Friedman：贪心函数逼近：梯度提升机（Greedy Function Approximation: A Gradient Boosting Machine，2001）](https://doi.org/10.1214/aos/1013203451)升的原始论文
- [Chen 与 Guestrin：XGBoost（2016）](https://arxiv.org/abs/1603.02754)论文:
- [Wolpert：堆叠泛化（Stacked Generalization，1992）](https://www.sciencedirect.com/science/article/abs/pii/S0893608005800231)编译的原始论文
- [scikit-learn 集成方法（Ensemble Methods）](https://scikit-learn.org/stable/modules/ensemble.html)实践参考
