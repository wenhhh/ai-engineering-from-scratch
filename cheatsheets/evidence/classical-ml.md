# Evidence: cheatsheets/classical-ml.md

缩写: 02 = phases/02-ml-fundamentals/02-linear-regression, 03 = phases/02-ml-fundamentals/03-logistic-regression, 04 = phases/02-ml-fundamentals/04-decision-trees, 05 = phases/02-ml-fundamentals/05-support-vector-machines, 06 = phases/02-ml-fundamentals/06-knn-and-distances, 07 = phases/02-ml-fundamentals/07-unsupervised-learning, 08 = phases/02-ml-fundamentals/08-feature-engineering, 09 = phases/02-ml-fundamentals/09-model-evaluation, 10 = phases/02-ml-fundamentals/10-bias-variance, 11 = phases/02-ml-fundamentals/11-ensemble-methods, 12 = phases/02-ml-fundamentals/12-hyperparameter-tuning, 13 = phases/02-ml-fundamentals/13-ml-pipelines, 14 = phases/02-ml-fundamentals/14-naive-bayes, 17 = phases/02-ml-fundamentals/17-imbalanced-data, 18 = phases/02-ml-fundamentals/18-feature-selection, D = docs/en.md.


## 拟合常用模型 (task-table, 8)
- Ridge(alpha=1.0): 02/D:513
- LogisticRegression(class_weight="balanced"): 17/D:480, 492
- RandomForestClassifier(n_estimators=100, random_state=42): 04/D:429
- SVC(kernel="rbf", C=1.0, gamma="scale"): 05/D:334
- 大数据集用 LinearSVC(C=1.0, max_iter=10000): 05/D:344-350
- KNeighborsClassifier(n_neighbors=5, metric="euclidean"): 06/D:330
- KMeans(n_clusters=3, random_state=42).fit(data): 07/D:466
- DBSCAN(eps=1.5, min_samples=5).fit(data) 与噪声点: 07/D:467, 76

## 评估指标 (command-table, 6)
- 准确率公式及其在不平衡时的误导性: 09/D:103
- 精确率适用于假阳性代价高: 09/D:104
- 召回率适用于假阴性代价高: 09/D:105
- F1 调和平均: 09/D:106
- AUC-ROC 0.5 随机、1.0 完美且与阈值无关: 09/D:107
- R² 低于 0 表示比均值还差: 09/D:114

## 核心公式 (concepts, 8)
- MSE: 02/D:52-54
- 正规方程，特征维度的 O(n^3): 02/D:101-105
- Ridge 代价函数: 02/D:150-152
- 对数损失 p = sigma(wx + b): 03/D:79-81, 102
- 基尼不纯度 0 = 纯净: 04/D:51-53, 458
- 软间隔合页损失形式: 05/D:113-115
- RBF 核函数: 05/D:180-185
- 偏差、方差、不可约噪声分解: 10/D:59-61

## 无数据泄露预处理 (annotated-code, 13 lines)
- 泄露写法 X_scaled = scaler.fit_transform(X): 13/D:56, 注释 13/D:63
- X_train_scaled 与 X_test_scaled: 13/D:69-70
- Pipeline 串联缩放器与 LogisticRegression: 13/D:84-87
- pipe.fit、pipe.predict 及其内部步骤调用: 13/D:89-100
- cross_val_score(full_pipe, df, y, cv=5, scoring="accuracy"): 13/code/pipeline.py:550. 每折独立拟合: 13/D:44, 315

## ColumnTransformer 特征流水线 (architecture, 7 nodes)
- 含数值与类别列的原始 DataFrame: 13/code/pipeline.py:520-527
- 数值列 age、income、score: 13/code/pipeline.py:541
- 类别列 city、plan: 13/code/pipeline.py:542
- SimpleImputer median 后接 StandardScaler: 13/D:113-116
- SimpleImputer most_frequent 后接 OneHotEncoder: 13/D:118-121
- ColumnTransformer 拼接两路输出: 13/D:105-106, 123-126, 345
- 模型 GradientBoostingClassifier 与 predict: 13/D:128-131, 13/code/pipeline.py:545-548

## 无泄露交叉验证流程 (flow, 7)
1. 测试集仅在最后触碰一次: 09/D:47
2. 分层划分 K 折: 09/D:84-90
3. 在训练数据上对缩放器调用 fit_transform: 13/D:94
4. 在缩放后数据上拟合模型: 13/D:95
5. 在留出验证折上先 transform 再预测: 13/D:98-99
6. 对 K 个得分取平均: 09/D:86
7. 在测试集上报告结果: 09/D:47, 49

## 超参数随机搜索调优 (annotated-code, 12 lines)
- 含 loguniform 与 randint 的 param_dist: 12/D:496-503
- RandomizedSearchCV 参数 n_iter=100、cv=5、scoring、random_state=42、n_jobs=-1: 12/D:505-513
- n_jobs=-1 用满核心，loguniform 搜速率，randint 搜整数: 12/D:518
- search.fit、best_params_、-best_score_: 12/D:514-516

## 默认起始参数 (defaults, 8)
- 阈值 0.5，不平衡时调低: 17/D:159
- K = 5 或 10: 09/D:88
- sqrt(n_features) 与 n_features / 3: 11/D:70
- 100 棵树（n_estimators=100）: 04/D:429
- learning_rate 0.1，典型 0.01 至 0.3: 11/D:265, 137
- max_depth 3: 11/D:265
- 朴素贝叶斯 alpha 1.0 拉普拉斯平滑: 14/D:171
- 袋外样本占比 36.8%，免费验证集: 11/D:66

## 故障排查 (8)
- 训练与测试误差均高为偏差问题: 10/D:158
- 训练低测试高为方差问题: 10/D:159
- 测试误差上升需早停: 10/D:161
- 在全量数据拟合需改用 Pipeline + cross_val_score: 13/D:254
- 新类别崩溃设置 handle_unknown="ignore": 13/D:133, 256
- 99% 准确率零正例检出 17/D:33-38. 修复权重与阈值 17/D:139-160
- SVM 需缩放 05/D:341. KNN 需缩放 06/D:371
- 最优值贴近搜索边界: 12/D:527

## 常见问题 (qa, 5)
- 配合 sigmoid 时 MSE 非凸而对数损失为凸: 03/D:77, 89
- SVM 间隔依赖 w 的范数: 05/D:341
- L1 将部分权重压至零: 10/D:101
- 更多数据无法修复高偏差: 09/D:120, 10/D:233
- 类别权重在期望上等价于过采样: 17/D:155

## 实用提示 (6)
- 先扫描学习率: 12/D:227
- 对数尺度搜索学习率与正则化: 12/D:229
- n_estimators 设大配早停: 12/D:231
- 用嵌套交叉验证做最终估计: 12/D:525
- 填充前增加 was_this_missing 指示列: 08/D:87
- 在验证集上选阈值: 17/D:163

## 缩写词表 (glossary, 4)
- AUC-ROC: 09/D:107
- SMOTE 少数类样本 k-NN 插值: 17/D:522
- GMM 软聚类与 EM 算法: 07/D:98-102, 493
- RFE 训练、排序、剪枝循环: 18/D:526
