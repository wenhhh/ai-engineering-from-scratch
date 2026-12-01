# Evidence: cheatsheets/ml-model-comparison.md

缩写: P2 = phases/02-ml-fundamentals. LR = P2/02-linear-regression, LG = P2/03-logistic-regression, DT = P2/04-decision-trees, SV = P2/05-support-vector-machines, KN = P2/06-knn-and-distances, NB = P2/14-naive-bayes. d = docs/en.md. Code files: LRc = LR/code/linear_regression.py, DTc = DT/code/trees.py, SVc = SV/code/svm.py, KNc = KN/code/knn.py, NBc = NB/code/naive_bayes.py.

## 模型横向对比 (defaults)
- 线性回归采用梯度下降与超平面，正规方程为 O(n^3): LR/d:62, 105, 115
- 逻辑回归采用二元交叉熵，p = 0.5 处线性边界: LG/d:73, 77, 123
- 决策树用基尼不纯度贪心划分出矩形区域且高方差: DT/d:29, 49, 89, 135
- 随机森林采用 Bagging 多数投票或平均: DT/d:147, 155
- SVM 用合页损失与最大间隔，仅存储支持向量: SV/d:84, 117, 382
- KNN 惰性学习无训练，单次查询 O(n · d) 且存全量数据: KN/d:198-204
- 朴素贝叶斯统计频次，线性边界一次矩阵乘: NB/d:191, 197, 200

## 特征缩放与最佳适用数据 (defaults)
- 线性回归需标准化特征，适用于所有回归任务基线: LR/d:23, 117
- 树模型无需预处理即可处理混合类型与 < 10k 行小数据: DT/d:21, 182
- SVM 始终需要缩放，适合小数据与高维稀疏数据: SV/d:231-232, 341
- KNN 需要缩放，适合约 20-50 维以内小数据: KN/d:163, 305
- 多项式朴素贝叶斯无需缩放，适合小样本文本: NB/d:23, 412
- 高斯朴素贝叶斯无需缩放，适合钟形连续特征: NB/d:123, 129, 412

## 各模型选用时机 (tips)
- 线性回归作为回归任务基线: LR/d:23
- 逻辑回归提供带概率的线性二分类决策: LG/d:3, 21, 123
- 随机森林几乎无需调参，表格数据首选: DT/d:188, 435
- SVM 适合小数据与 TF-IDF 稀疏文本: SV/d:231-232
- 数据频繁变化且要求零训练时间时用 KNN: KN/d:209-211
- 样本少于 10,000 用 TF-IDF + MultinomialNB: NB/d:372
- 短文本用 BernoulliNB 与 CountVectorizer binary=True: NB/d:376, 388

## 损失函数与核心公式 (concepts)
- MSE 及其 2/n 梯度公式: LR/d:52-53, 79-82
- R 方取值 1.0 为完美、0.0 等于均值: LR/d:135-143
- Sigmoid 在 z = 0 处等于 0.5: LG/d:47-54
- 二元交叉熵及其梯度 (p - y) x: LG/d:79-80, 95-98
- 基尼系数 6 猫 4 狗示例 0.48: DT/d:51-60
- 合页损失在间隔外为零: SV/d:117
- RBF 核对相近点接近 1: SV/d:184, 188
- 多项式朴素贝叶斯平滑与对数空间: NB/d:115-116, 178-181

## 先缩放再拟合 (annotated-code)
- Pipeline、StandardScaler 与 SVC(kernel="rbf", C=1.0, gamma="scale"): SV/d:331-334
- clf.fit、clf.score 与 n_support_: SV/d:335-337
- 大数据集用 LinearSVC(C=1.0, max_iter=10000) 原始形式: SV/d:343, 350
- KNeighborsClassifier(n_neighbors=5, metric="euclidean"): KN/d:330
- MultinomialNB(alpha=1.0) 与 mnb.fit(X_train_counts, y_train): NB/d:334-335
- MultinomialNB 无需缩放: NB/d:412

## 构建随机森林 (flow)
1. 有放回自助采样约 63% 样本: DT/d:155
2. 袋外样本用于验证: DT/d:155
3. 分类分裂随机选 sqrt(n_features) 特征: DT/d:157
4. 按最大信息增益分裂: DT/d:89, 99
5. 纯叶节点或预剪枝限值停止: DT/d:246
6. n_trees 默认值 100: DTc:226
7. 多数投票或求平均: DT/d:147

## 权衡偏差与方差的旋钮 (command-table)
- 大 C 窄间隔易过拟合: SV/d:104
- 小 C 宽间隔易欠拟合: SV/d:105
- K = 1 训练零误差高方差: KN/d:59
- K = N 预测多数类最大偏差: KN/d:62
- 最大深度预剪枝: DT/d:109-110
- 朴素贝叶斯 alpha 越大平滑越强: NB/d:163
- 岭回归 lambda 越大权重越小: LR/d:154
- SVR epsilon 越宽支持向量越少: SV/d:216

## 课程代码默认值 (defaults)
- max_depth=None, min_samples_split=2, criterion="gini": DTc:76-77
- 无停止条件时生长至纯叶节点: DT/d:107
- 基尼与熵分裂效果几乎相同: DTc:574, 636
- n_trees=100, max_features="sqrt" 与 n_estimators=100: DTc:226-227, DT/d:429
- 回归任务使用 n_features/3: DT/d:157
- k=5 与按 sqrt(N) 取奇数 K: KNc:50, KN/d:64
- rbf_kernel gamma=0.5, polynomial_kernel degree=3: SVc:29, 33
- var_smoothing=1e-9 防止零方差除零: NBc:49, NB/d:408

## 常见失效与修复 (troubleshooting)
- 逻辑回归环形边界失败需多项式特征: LG/d:123, 509
- SVM 未缩放特征失真: SV/d:341
- SVC O(n^2) 至 O(n^3) 改用 LinearSVC: SV/d:343
- KNN 维度灾难先做 PCA/UMAP: KN/d:163
- 单棵树高方差改用随机森林: DT/d:135
- MDI 偏向高基数特征改用置换重要性: DT/d:171-173
- 零概率问题用 alpha 1 拉普拉斯平滑: NB/d:153-161
- 负值特征改用 GaussianNB 或平移: NB/d:406

## 常见问题 (qa)
- MSE 配合 Sigmoid 非凸而 BCE 为凸: LG/d:77, 89
- 分类依赖排序而非绝对校准概率: NB/d:56, 62
- 平均去相关树降低方差: DT/d:159
- 间隔外样本合页损失为零故仅留支持向量: SV/d:117, 146
- 先用 NB 起步再切换 LR: NB/d:207
- 小数据用正规方程、大数据用梯度下降: LR/d:105
- 使用 CalibratedClassifierCV cv=5 校准概率: NB/d:392-397

## 从零实现类与函数 (task-table)
- LinearRegressionNormal(): LRc:68
- gini_impurity(labels): DTc:5
- rbf_kernel(x, z, gamma=0.5): SVc:33
- hinge_loss(X, y, w, b): SVc:38
- MultinomialNB(alpha=1.0): NBc:4-5
