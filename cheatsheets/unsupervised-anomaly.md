---
id: unsupervised-anomaly
title: 聚类、降维与异常检测
code: CD
subtitle: 在无标签数据中完成聚类、降维与离群检测：K-Means、DBSCAN、GMM、PCA、孤立森林与 LOF。
hue: 280
sources: phases/02-ml-fundamentals/07-unsupervised-learning, phases/02-ml-fundamentals/16-anomaly-detection, phases/01-math-foundations/10-dimensionality-reduction
source_hash: 3ccb116dd003a31f
---

## 无标签数据的三大任务
type: architecture
from: phases/02-ml-fundamentals/07-unsupervised-learning/docs/en.md, phases/02-ml-fundamentals/16-anomaly-detection/docs/en.md, phases/01-math-foundations/10-dimensionality-reduction/docs/en.md

```arch
node | raw | 1,2 | 原始数据 | 无标签
node | pca | 2,1 | PCA | 保留 90-95% 方差
node | clu | 3,1 | 聚类 | K-Means/DBSCAN/GMM
node | det | 2,3 | 检测器 | 孤立森林, LOF
node | rec | 3,2 | 重建误差 | 高误差即离群点
node | score | 3,3 | 异常得分 | 先排序后设阈值
node | flag | 4,2 | 标记样本 | 交人工复核
edge | raw | pca |
edge | pca | clu | 降维后
edge | pca | rec |
edge | raw | det |
edge | det | score |
edge | rec | flag |
edge | score | flag |
```

## 从零实现函数调用
type: task-table
from: phases/02-ml-fundamentals/07-unsupervised-learning/code/clustering.py, phases/01-math-foundations/10-dimensionality-reduction/code/dim_reduction.py, phases/02-ml-fundamentals/16-anomaly-detection/code/anomaly_detection.py

| 任务 | 代码 |
|---|---|
| K 簇硬划分聚类 | `kmeans(data, k=3)` |
| 统计不同 K 的惯性与轮廓系数 | `find_best_k(data, max_k=6)` |
| 密度聚类（噪声标为 -1） | `dbscan(data, eps=1.5, min_samples=5)` |
| EM 软分配高斯混合聚类 | `gmm(data, k=3)` |
| 投影至二维主成分轴 | `PCA(n_components=2).fit_transform(X)` |
| 核 PCA 分离同心圆环 | `kernel_pca(X, n_components, kernel="rbf", gamma=1.0)` |
| 按标准差倍数标记异常 | `zscore_detect(X, threshold=3.0)` |
| 按四分位距围栏标记异常 | `iqr_detect(X, factor=1.5)` |

## scikit-learn 对应实现
type: annotated-code
lang: python
from: phases/02-ml-fundamentals/07-unsupervised-learning/docs/en.md, phases/02-ml-fundamentals/16-anomaly-detection/docs/en.md, phases/01-math-foundations/10-dimensionality-reduction/docs/en.md

```python
km = KMeans(n_clusters=3, random_state=42).fit(data)
db = DBSCAN(eps=1.5, min_samples=5).fit(data)
gmm_model = GaussianMixture(n_components=3, random_state=42).fit(data)
sklearn_pca = SklearnPCA(n_components=2)          # 可读取 explained_variance_ratio_
tsne = TSNE(n_components=2, perplexity=30, random_state=42)
reducer = UMAP(n_components=2, n_neighbors=15, min_dist=0.1, random_state=42)
iso = IsolationForest(n_estimators=100, contamination=0.05, random_state=42)
iso.fit(X_train)                                  # 仅在正常基线数据上拟合
lof = LocalOutlierFactor(n_neighbors=20, contamination=0.05, novelty=True)
oc_svm = OneClassSVM(kernel="rbf", gamma="auto", nu=0.05)
```

## 核心公式
type: concepts
from: phases/02-ml-fundamentals/07-unsupervised-learning/docs/en.md, phases/02-ml-fundamentals/16-anomaly-detection/docs/en.md, phases/01-math-foundations/10-dimensionality-reduction/docs/en.md

- **惯性（Inertia）**: 各样本到所属簇质心距离的平方和，越小表示簇越紧凑。
- **轮廓系数（Silhouette）**: $(b - a) / \max(a, b)$，范围从 -1（分错簇）到 +1。
- **Z-score**: $(x - \text{mean}) / \text{std}$，绝对值超过阈值即标记异常。
- **IQR 围栏**: $Q1 - \text{factor} \cdot IQR$ 与 $Q3 + \text{factor} \cdot IQR$，其中 $IQR = Q3 - Q1$。
- **孤立得分**: $2^{-\text{average\_path\_length}(x) / c(n)}$，接近 1 为异常，接近 0.5 为正常。
- **归一化常数 c(n)**: `2 * H(n-1) - 2*(n-1)/n`，表示失败二分查找的平均路径长度。
- **方差解释率**: $\text{eigenvalue}_k / \sum \text{all eigenvalues}$。
- **PCA 信息损失率**: 被丢弃特征值之和除以全部特征值之和。

## 聚类算法选型
type: command-table
from: phases/02-ml-fundamentals/07-unsupervised-learning/docs/en.md

| 算法 | 适用场景与特性 |
|---|---|
| K-Means | 大规模数据、球状簇、已知 K；易受离群点拖累 |
| DBSCAN | 未知 K、任意形状、自动识别噪声；密度变化大时失效 |
| 层次聚类 | 小规模数据且需要树状图；内存复杂度 $O(n^2)$ |
| GMM | 存在重叠、呈椭球分布的簇，提供软概率分配 |
| Ward 链接 | 每次合并使簇内方差增量最小 |

## 降维与异常检测选型
type: command-table
from: phases/01-math-foundations/10-dimensionality-reduction/docs/en.md, phases/02-ml-fundamentals/16-anomaly-detection/docs/en.md

| 算法 | 适用场景与特性 |
|---|---|
| PCA | 特征预处理与压缩，速度快、保留全局方差 |
| t-SNE | 局部邻域二维可视化，建议少于 1 万样本 |
| UMAP | 大规模数据二维投影，兼具部分全局结构 |
| Kernel PCA | 非线性流形降维，核矩阵大小为 `n × n` |
| Z-score / IQR | 逐个单特征快速筛查，速度极快 |
| Isolation Forest | 无分布假设，高维空间同样适用 |
| LOF | 检测局部异常，适应不同密度簇，但计算较慢 |
| One-Class SVM | 中小规模数据，核矩阵呈平方级增长 |

## 异常检测工程流水线
type: flow
from: phases/02-ml-fundamentals/16-anomaly-detection/docs/en.md

1. **Baseline**: 收集一段无异常或极少异常的纯净历史期数据。
2. **Features**: 构造滚动统计量、时间特征以及各项比率特征。
3. **Train**: 在基线数据上训练检测器，使其学会“正常”分布。
4. **Score**: 为每条新观测计算连续的异常得分。
5. **Threshold**: 权衡误报与漏报的业务代价，设定告警阈值。
6. **Alert**: 将触发标记的样本推送给人工审阅排查。
7. **Feedback**: 记录真实异常与误报案例，持续校准阈值。

## 默认值与关键数字
type: defaults
from: phases/02-ml-fundamentals/16-anomaly-detection/docs/en.md, phases/02-ml-fundamentals/16-anomaly-detection/code/anomaly_detection.py, phases/01-math-foundations/10-dimensionality-reduction/docs/en.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| Z-score `threshold` | 3.0 | 高斯分布下 99.7% 数据落在该范围内 |
| IQR `factor` | 1.5 | 调至 3.0 可大幅减少极端点误报 |
| `n_estimators` | 100 | 孤立树数量，通常已足够稳定 |
| `max_samples` | 256 | 原论文推荐每棵树采样的行数 |
| `predict` 阈值 | 0.5 | 得分高于此阈值即判定为异常 |
| `contamination` | 0.05 | 仅影响判定截断线，不改变原始得分 |
| t-SNE 困惑度 | 30 | 常用调试范围 5–50 |
| 方差保留比例 | 0.95 | PCA 截断阈值也常取 0.90 |

## 典型失效与修复
type: troubleshooting
from: phases/02-ml-fundamentals/07-unsupervised-learning/docs/en.md, phases/02-ml-fundamentals/16-anomaly-detection/docs/en.md, phases/01-math-foundations/10-dimensionality-reduction/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| K-Means 错切半月形数据集 | 簇并非球状分布 | 改用 `eps=0.3` 的 DBSCAN |
| K-Means 每次运行结果不一致 | 陷入局部极小值 | 固定随机种子或使用 K-Means++ |
| Z-score 漏掉明显异常点 | 数据多峰或训练集混入离群点 | 改用 IQR 或孤立森林 |
| 单特征检测漏掉组合异常 | 仅在联合高维空间中表现为异常 | 改用孤立森林联合检测 |
| 准确率 99.9% 却零检出 | 异常仅占 0.1%，准确率毫无意义 | 改看 `Precision@k` 与 AUPRC |
| 运维人员无视大量告警 | 误报过多引起告警疲劳 | 上线初期先设较高阈值 |
| 中位异常得分持续走高 | 数据分布漂移或模型过时 | 用近期正常数据重新训练 |
| t-SNE 图中簇间距相差很大 | 簇间距离在 t-SNE 中毫无意义 | 只解读局部簇归属，不读簇间距 |

## 术语缩写
type: glossary
from: phases/02-ml-fundamentals/07-unsupervised-learning/docs/en.md, phases/02-ml-fundamentals/16-anomaly-detection/docs/en.md, phases/01-math-foundations/10-dimensionality-reduction/docs/en.md

- **DBSCAN**: 基于密度的空间聚类，划分核心点、边界点与噪声点。
- **GMM**: 高斯混合模型，以 K 个高斯分布给出软聚类概率。
- **EM**: 期望最大化算法，E 步计算后验归属，M 步更新分布参数。
- **PCA**: 主成分分析，寻找数据方差最大的正交主轴。
- **t-SNE**: t 分布随机邻域嵌入，侧重保留局部近邻关系。
- **UMAP**: 统一流形逼近与投影，速度更快且更好保留全局结构。
- **LOF**: 局部离群因子，高于 1.0 表示密度低于周围近邻。
- **AUPRC**: 精确率-召回率曲线下面积，极不平衡场景下优于 AUROC。

## 常见问答
type: qa
from: phases/02-ml-fundamentals/07-unsupervised-learning/docs/en.md, phases/02-ml-fundamentals/16-anomaly-detection/docs/en.md, phases/01-math-foundations/10-dimensionality-reduction/docs/en.md

- **如何选择 K 值？** 在惯性曲线中找拐点（肘部法），并结合轮廓系数验证。
- **为什么要对正常数据建模而非直接分类异常？** 异常既罕见又多变，偏离正常即可捕获未知新型异常。
- **最佳训练配置是什么？** 半监督方式：仅在干净的正常样本集上拟合。
- **只有少量已标注异常样本怎么办？** 将它们全部留作评估集，不要放进训练集。
- **为什么孤立森林运行极快？** 每棵树只在很小的随机子样本上构建划分。
- **为什么要先做降维？** 高维空间中点与点距离趋同（维度灾难），近邻搜索会失效。
