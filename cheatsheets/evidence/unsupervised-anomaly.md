# Evidence: cheatsheets/unsupervised-anomaly.md

缩写: L07 = phases/02-ml-fundamentals/07-unsupervised-learning, L16 = phases/02-ml-fundamentals/16-anomaly-detection, L10 = phases/01-math-foundations/10-dimensionality-reduction. d = docs/en.md. CL = L07/code/clustering.py, AD = L16/code/anomaly_detection.py, DR = L10/code/dim_reduction.py.

## 无标签数据的三大任务 (architecture, 7 nodes, 7 edges)
- 无标签原始数据: L07/d:19-21
- PCA 保留 90–95% 方差: L10/d:89
- 聚类（K-Means、DBSCAN、GMM）: L07/d:31-42
- 检测器（孤立森林、LOF）: L16/d:123, 166
- 重建误差，高误差即离群点: L10/d:193
- 异常得分先排序后设阈值: L16/d:207-209, 223-224
- 标记样本交人工复核: L16/d:225

## 从零实现函数调用 (task-table, 8)
- kmeans(data, k=3): CL:343
- find_best_k(data, max_k=6) 计算惯性与轮廓系数: CL:349, CL:93
- dbscan(data, eps=1.5, min_samples=5)，噪声标为 -1: CL:352, L07/d:252, 272
- gmm(data, k=3): CL:358
- PCA(n_components=2) 与 fit_transform: DR:4, 35, L10/d:255-256
- kernel_pca(X, n_components, kernel="rbf", gamma=1.0): DR:197
- zscore_detect(X, threshold=3.0): AD:4
- iqr_detect(X, factor=1.5): AD:14

## scikit-learn 对应实现 (annotated-code, 10 lines)
- KMeans、DBSCAN、GaussianMixture 调用: L07/d:466-469
- SklearnPCA(n_components=2) 与 explained_variance_ratio_: L10/d:288, 292
- TSNE(n_components=2, perplexity=30, random_state=42): L10/d:297
- UMAP(n_components=2, n_neighbors=15, min_dist=0.1, random_state=42): L10/d:308
- IsolationForest(n_estimators=100, contamination=0.05, random_state=42) 与 iso.fit(X_train): L16/d:340-341
- 仅在正常数据上拟合: L16/d:59
- LocalOutlierFactor(n_neighbors=20, contamination=0.05, novelty=True): L16/d:344
- OneClassSVM(kernel="rbf", gamma="auto", nu=0.05): L16/d:371

## 核心公式 (concepts, 8)
- 惯性定义: L07/d:490
- 轮廓系数，-1 到 +1: L07/d:63
- Z-score 与阈值: L16/d:87-90, 451
- IQR 围栏公式: L16/d:106-113
- 孤立得分：近 1 异常、近 0.5 正常: L16/d:151-155
- c(n) = 2 * H(n-1) - 2*(n-1)/n: L16/d:320
- 方差解释率公式: L10/d:184-186
- PCA 信息损失率公式: L10/d:174-180

## 聚类算法选型 (command-table, 5)
- K-Means: L07/d:113
- DBSCAN 与噪声检测: L07/d:114, L07/d:39, 80
- 层次聚类 O(n^2) 内存: L07/d:115
- GMM 椭圆簇与软分配: L07/d:116, 107
- Ward 链接: L07/d:96

## 降维与异常检测选型 (command-table, 8)
- PCA 预处理与压缩: L10/d:122, 129
- t-SNE 局部邻域、< 10k 样本: L10/d:124
- UMAP 大规模与部分全局结构: L10/d:125
- Kernel PCA 非线性流形与 n × n 核矩阵: L10/d:155, 158
- Z-score / IQR 逐特征极速检测: L16/d:191-192
- Isolation Forest 无假设且适高维: L16/d:157, 193
- LOF 局部密度异常但较慢: L16/d:183-185, 194
- One-Class SVM 中小数据平方核矩阵: L16/d:376

## 异常检测工程流水线 (flow, 7 steps)
1. 收集基线期数据: L16/d:220
2. 构造滚动统计、时间与比率特征: L16/d:221
3. 在基线上训练: L16/d:222
4. 为新样本打分: L16/d:223
5. 结合业务代价选阈值: L16/d:224
6. 告警并交人工复核: L16/d:225
7. 收集反馈并微调阈值: L16/d:226

## 默认值与关键数字 (defaults, 8)
- Z-score 阈值 3.0 覆盖 99.7%: L16/d:92, AD:4
- IQR factor 1.5（3.0 更保守）: L16/d:115, 121
- n_estimators 100: L16/d:162, AD:91
- max_samples 256: L16/d:163, AD:91
- predict 阈值 0.5: AD:130
- contamination 0.05 仅定截断线: L16/d:164, 340, 355
- t-SNE 困惑度 30（5–50）: L10/d:297, 102
- 方差保留 0.95 或 0.90: L10/d:83, 190

## 典型失效与修复 (troubleshooting, 8)
- K-Means 在半月形失败，用 DBSCAN eps=0.3: L07/d:430, 435-439
- K-Means 局部最优，使用 K-Means++ 初始化: L07/d:55, 472
- Z-score 在多峰与含异常训练集下失效: L16/d:96, 100
- 联合空间异常被 IQR 漏检，用孤立森林: L16/d:119, L16/d:434
- 0.1% 异常下 99.9% 准确率无用，看 Precision@k 与 AUPRC: L16/d:200-202
- 告警疲劳从高阈值起步: L16/d:400
- 中位得分上漂因分布变化或模型陈旧: L16/d:427, 425
- t-SNE 簇间距离无物理意义: L10/d:103

## 术语缩写 (glossary, 8)
- DBSCAN 核心点/边界点/噪声点: L07/d:65, 73-76
- GMM 软分配: L07/d:98-100
- EM E步与M步: L07/d:102-105
- PCA 最大方差轴: L10/d:47
- t-SNE 保留近邻: L10/d:95
- UMAP 更快且兼顾全局: L10/d:108-110
- LOF > 1.0 局部密度更低: L16/d:176-178
- AUPRC 优于 AUROC: L16/d:455

## 常见问答 (qa, 6)
- 肘部法与轮廓系数选 K: L07/d:61-63
- 建模正常数据以覆盖未知新异常: L16/d:25, 62, 76
- 半监督方式最强: L16/d:59
- 少量已标异常用于评估: L16/d:60
- 孤立森林采用小规模子采样: L16/d:157, 163
- 高维下距离趋同导致近邻失效: L10/d:31
