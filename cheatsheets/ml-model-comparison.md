---
id: ml-model-comparison
title: 经典机器学习模型对比
code: CC
subtitle: 线性与逻辑回归、决策树与随机森林、SVM、KNN 与朴素贝叶斯横向对比及适用场景。
hue: 30
sources: phases/02-ml-fundamentals/02-linear-regression, phases/02-ml-fundamentals/03-logistic-regression, phases/02-ml-fundamentals/04-decision-trees, phases/02-ml-fundamentals/05-support-vector-machines, phases/02-ml-fundamentals/06-knn-and-distances, phases/02-ml-fundamentals/14-naive-bayes
source_hash: 6a5c15a35a33aba7
---

## 模型横向对比
type: comparison
span: 2
from: phases/02-ml-fundamentals/02-linear-regression/docs/en.md, phases/02-ml-fundamentals/03-logistic-regression/docs/en.md, phases/02-ml-fundamentals/04-decision-trees/docs/en.md, phases/02-ml-fundamentals/05-support-vector-machines/docs/en.md, phases/02-ml-fundamentals/06-knn-and-distances/docs/en.md, phases/02-ml-fundamentals/14-naive-bayes/docs/en.md

| 模型 | 训练方法 | 决策边界、预测开销与内存占用 |
|---|---|---|
| 线性回归 | 梯度下降 | 超平面，正规方程在特征维度上为 $O(n^3)$ |
| 逻辑回归 | 二元交叉熵 | 始终为线性边界，在 p = 0.5 处划分 |
| 决策树 | 基尼不纯度 | 贪心划分形成的矩形区域，高方差 |
| 随机森林 | Bagging 集成 | 多棵决策树的多数投票或均值 |
| SVM | 合页损失（Hinge） | 最大间隔超平面，仅存储支持向量 |
| KNN | 惰性学习 | 无训练阶段，单次查询 $O(n \cdot d)$，存储全部数据 |
| 朴素贝叶斯 | 统计频次 | 线性边界，预测仅为一次矩阵乘法 |

## 特征缩放与最佳适用数据
type: comparison
from: phases/02-ml-fundamentals/02-linear-regression/docs/en.md, phases/02-ml-fundamentals/04-decision-trees/docs/en.md, phases/02-ml-fundamentals/05-support-vector-machines/docs/en.md, phases/02-ml-fundamentals/06-knn-and-distances/docs/en.md, phases/02-ml-fundamentals/14-naive-bayes/docs/en.md

| 模型 | 需要缩放 | 最擅长的数据类型 |
|---|---|---|
| 线性回归 | 是 | 各类回归任务的基线模型 |
| 树与随机森林 | 否 | 表格数据、混合类型特征、1 万行以下 |
| SVM | 是 | 小数据集或高维稀疏数据 |
| KNN | 是 | 小数据集，特征数约 20-50 维以内 |
| 多项式朴素贝叶斯 | 否 | 训练样本较少的文本分类 |
| 高斯朴素贝叶斯 | 否 | 近似钟形分布的连续特征 |

## 各模型选用时机
type: tips
from: phases/02-ml-fundamentals/02-linear-regression/docs/en.md, phases/02-ml-fundamentals/03-logistic-regression/docs/en.md, phases/02-ml-fundamentals/04-decision-trees/docs/en.md, phases/02-ml-fundamentals/05-support-vector-machines/docs/en.md, phases/02-ml-fundamentals/06-knn-and-distances/docs/en.md, phases/02-ml-fundamentals/14-naive-bayes/docs/en.md

- 将线性回归作为所有回归任务的基准模型。
- 需要带概率输出且边界为线性的二分类任务时选用逻辑回归。
- 扁平表格数据优先用随机森林，几乎无需超参数调优。
- 小数据集或基于 TF-IDF 的稀疏文本特征选用 SVM。
- 数据频繁变化且希望零训练时间时选用 KNN。
- 文本样本少于 10,000 条时使用 TF-IDF 配合 MultinomialNB。
- 短文本分类使用 BernoulliNB，并在 CountVectorizer 中设置 `binary=True`。

## 损失函数与核心公式
type: concepts
from: phases/02-ml-fundamentals/02-linear-regression/docs/en.md, phases/02-ml-fundamentals/03-logistic-regression/docs/en.md, phases/02-ml-fundamentals/04-decision-trees/docs/en.md, phases/02-ml-fundamentals/05-support-vector-machines/docs/en.md, phases/02-ml-fundamentals/06-knn-and-distances/docs/en.md, phases/02-ml-fundamentals/14-naive-bayes/docs/en.md

- **MSE**: $\frac{1}{n} \sum (\hat{y} - y)^2$。权重 w 的梯度为 $\frac{2}{n} \sum (\hat{y} - y) x$。
- **R 方**: $1 - SS_{\text{res}} / SS_{\text{tot}}$。1.0 表示完美拟合，0.0 相当于均值预测。
- **Sigmoid**: $\sigma(z) = 1 / (1 + e^{-z})$。当 $z = 0$ 时输出为 0.5。
- **二元交叉熵**: $-\frac{1}{n} \sum (y \log p + (1-y) \log(1-p))$。梯度为 $\frac{1}{n} \sum (p - y) x$。
- **基尼系数**: $1 - \sum_k p_k^2$。6 只猫和 4 只狗的基尼系数为 0.48。
- **合页损失**: $\max(0, 1 - y f(x))$。在间隔边界之外损失为零。
- **RBF 核**: $\exp(-\gamma \lVert x - z \rVert^2)$。相近样本点的核值接近 1。
- **多项式朴素贝叶斯**: $(\text{count} + \alpha) / (\text{total} + \alpha \cdot V)$，在对数空间相加。

## 先缩放再拟合
type: annotated-code
lang: python
from: phases/02-ml-fundamentals/05-support-vector-machines/docs/en.md, phases/02-ml-fundamentals/06-knn-and-distances/docs/en.md, phases/02-ml-fundamentals/14-naive-bayes/docs/en.md

```python
clf = Pipeline([
    ("scaler", StandardScaler()),                       # SVM 与 KNN 必须做特征缩放
    ("svm", SVC(kernel="rbf", C=1.0, gamma="scale")),   # 对偶形式，支持核函数
])
clf.fit(X_train, y_train)
clf.score(X_test, y_test)                               # 计算分类准确率
clf['svm'].n_support_                                   # 各类的支持向量数量
("svm", LinearSVC(C=1.0, max_iter=10000))               # 大数据集采用原始形式
("knn", KNeighborsClassifier(n_neighbors=5, metric="euclidean"))
mnb = MultinomialNB(alpha=1.0)                          # 基于词频计数，无需缩放
mnb.fit(X_train_counts, y_train)
```

## 构建随机森林
type: flow
from: phases/02-ml-fundamentals/04-decision-trees/docs/en.md, phases/02-ml-fundamentals/04-decision-trees/code/trees.py

1. **自助采样**: 有放回地随机抽取样本行，约 63% 的行会被抽中。
2. **袋外验证**: 未被抽中的其余样本可用于验证单棵树。
3. **特征子集**: 分类任务每次分裂仅考察 $\sqrt{n_{\text{features}}}$ 个随机特征。
4. **贪心分裂**: 选择信息增益最大的特征及切分阈值。
5. **停止条件**: 到达纯叶节点或触及预剪枝限制时停止生长。
6. **重复建树**: 共构建 `n_trees` 棵决策树，默认值为 100。
7. **聚合结果**: 分类任务取多数投票，回归任务取平均值。

## 权衡偏差与方差的旋钮
type: command-table
from: phases/02-ml-fundamentals/05-support-vector-machines/docs/en.md, phases/02-ml-fundamentals/06-knn-and-distances/docs/en.md, phases/02-ml-fundamentals/04-decision-trees/docs/en.md, phases/02-ml-fundamentals/14-naive-bayes/docs/en.md, phases/02-ml-fundamentals/02-linear-regression/docs/en.md

| 参数旋钮 | 效果 |
|---|---|
| 较大的 `C` | 间隔变窄、错分更少，容易过拟合 |
| 较小的 `C` | 间隔变宽、容忍更多违规，容易欠拟合 |
| `K = 1` | 训练误差为零，但方差极高 |
| `K = N` | 始终预测多数类，偏差达到最大 |
| 最大深度 | 提前停止树生长，属于预剪枝控制 |
| 朴素贝叶斯 `alpha` | alpha 越大，平滑力度越强 |
| 岭回归 $\lambda$ | 取值越大，模型权重越小 |
| SVR $\epsilon$ | 容差管道越宽，支持向量越少 |

## 课程代码默认值
type: defaults
from: phases/02-ml-fundamentals/04-decision-trees/code/trees.py, phases/02-ml-fundamentals/04-decision-trees/docs/en.md, phases/02-ml-fundamentals/06-knn-and-distances/code/knn.py, phases/02-ml-fundamentals/06-knn-and-distances/docs/en.md, phases/02-ml-fundamentals/05-support-vector-machines/code/svm.py, phases/02-ml-fundamentals/14-naive-bayes/code/naive_bayes.py, phases/02-ml-fundamentals/14-naive-bayes/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| 决策树 `max_depth` | None | 持续生长直到所有叶节点纯化 |
| 决策树 `min_samples_split` | 2 | 预剪枝控制参数 |
| 决策树 `criterion` | "gini" | 基尼与熵的分裂结果几乎一致 |
| 森林 `n_trees` | 100 | scikit-learn 使用 `n_estimators=100` |
| 森林 `max_features` | "sqrt" | 回归任务使用 n_features/3 |
| KNN `k` | 5 | 建议从 sqrt(N) 起步，二分类取奇数 K |
| SVM `rbf_kernel` gamma | 0.5 | `polynomial_kernel` 默认 degree 为 3 |
| GaussianNB `var_smoothing` | 1e-9 | 防止方差为零导致除零错误 |

## 常见失效与修复
type: troubleshooting
from: phases/02-ml-fundamentals/03-logistic-regression/docs/en.md, phases/02-ml-fundamentals/04-decision-trees/docs/en.md, phases/02-ml-fundamentals/05-support-vector-machines/docs/en.md, phases/02-ml-fundamentals/06-knn-and-distances/docs/en.md, phases/02-ml-fundamentals/14-naive-bayes/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 逻辑回归无法区分环形数据 | 决策边界始终是线性的 | 添加多项式特征 |
| SVM 准确率很差 | 未缩放的特征扭曲了间隔 | 在 `Pipeline` 中加入 `StandardScaler` |
| `SVC` 训练过慢 | 对偶形式复杂度为 $O(n^2)$ 到 $O(n^3)$ | 改用原始形式的 `LinearSVC` |
| 高维特征下 KNN 性能下降 | 维度灾难导致距离失真 | 先做 PCA 或 UMAP 降维 |
| 单棵树随数据剧烈波动 | 单棵决策树方差过高 | 改用随机森林 |
| MDI 将噪声特征排在前列 | 偏向高基数特征 | 改用置换重要性（Permutation） |
| 朴素贝叶斯输出概率为 0 | 测试集出现未见过的词 | 使用拉普拉斯平滑，alpha 设为 1 |
| MultinomialNB 报错拒收特征 | 存在负特征值 | 改用 GaussianNB 或将特征平移非负 |

## 常见问题
type: qa
from: phases/02-ml-fundamentals/02-linear-regression/docs/en.md, phases/02-ml-fundamentals/03-logistic-regression/docs/en.md, phases/02-ml-fundamentals/04-decision-trees/docs/en.md, phases/02-ml-fundamentals/05-support-vector-machines/docs/en.md, phases/02-ml-fundamentals/14-naive-bayes/docs/en.md

- **为什么逻辑回归不用 MSE？** 配合 Sigmoid 时 MSE 非凸，而二元交叉熵是凸函数。
- **为什么朴素贝叶斯假设错误还能奏效？** 分类只需排序正确，不要求概率校准绝对准确。
- **为什么随机森林优于单棵树？** 对去相关的多棵树取平均能降低方差而不增加偏差。
- **为什么只有支持向量起作用？** 间隔边界之外的样本点合页损失均为零。
- **选朴素贝叶斯还是逻辑回归？** 先用朴素贝叶斯起步，数据量大且它遇到瓶颈时切换逻辑回归。
- **选正规方程还是梯度下降？** 小数据集用正规方程，大数据集用梯度下降。
- **能直接信任朴素贝叶斯的概率吗？** 不能。请配合 `cv=5` 使用 `CalibratedClassifierCV`。

## 从零实现类与函数
type: task-table
from: phases/02-ml-fundamentals/02-linear-regression/code/linear_regression.py, phases/02-ml-fundamentals/03-logistic-regression/code/logistic_regression.py, phases/02-ml-fundamentals/04-decision-trees/code/trees.py, phases/02-ml-fundamentals/05-support-vector-machines/code/svm.py, phases/02-ml-fundamentals/14-naive-bayes/code/naive_bayes.py

| 任务 | 代码 |
|---|---|
| 闭式解线性回归 | `LinearRegressionNormal()` |
| 计算节点基尼不纯度 | `gini_impurity(labels)` |
| 计算 RBF 核函数值 | `rbf_kernel(x, z, gamma=0.5)` |
| 计算批量合页损失 | `hinge_loss(X, y, w, b)` |
| 文本分类器 | `MultinomialNB(alpha=1.0)` |
