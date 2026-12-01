# Evidence: cheatsheets/feature-engineering.md

缩写: P2 = phases/02-ml-fundamentals. L08 = P2/08-feature-engineering, L11 = P2/11-ensemble-methods, L13 = P2/13-ml-pipelines, L18 = P2/18-feature-selection. d = docs/en.md. FE = L08/code/features.py, EN = L11/code/ensembles.py, PL = L13/code/pipeline.py, FS = L18/code/feature_selection.py.

## 混合列的单一流水线 (architecture, 6 nodes, 6 edges)
- 训练数据仅在训练集上拟合: L13/d:41, 66-70
- numeric_pipe 使用中位数填补与缩放: L13/d:112-115
- categorical_pipe 使用众数填补与独热编码: L13/d:117-120
- ColumnTransformer 预处理步骤: L13/d:122-128
- 模型 GradientBoostingClassifier: L13/d:129
- 预测时先 transform 再 predict: L13/d:97-99

## 用 sklearn 构建流水线 (annotated-code, 14 lines)
- numeric_pipe 含 SimpleImputer(strategy="median") 与 StandardScaler(): L13/d:112-115
- categorical_pipe 含 SimpleImputer(strategy="most_frequent") 与 OneHotEncoder(handle_unknown="ignore"): L13/d:117-120
- 未知城市输出全零向量: L13/d:133
- preprocessor ColumnTransformer 处理 num 与 cat 列: L13/d:122-125
- full_pipeline 组合 preprocess 与 GradientBoostingClassifier(): L13/d:127-130

## fit 与 predict 的执行过程 (flow, 6 steps)
1. 拟合前切分 X_train, X_test = X[:800], X[800:]: L13/d:64-71
2. 缩放器在 X_train 上调用 fit_transform: L13/d:93-94
3. 模型在缩放后的 X_train 上调用 fit: L13/d:95
4. 缩放器只调用 transform 而非 fit_transform: L13/d:97-98
5. 模型在缩放后的 X_test 上调用 predict: L13/d:99
6. 交叉验证每折仅在各自训练切分拟合预处理器: PL:446, L13/d:44, 315

## 特征变换与编码任务 (task-table, 8)
- min_max_scale(values) 缩放到 [0, 1]: FE:5, L08/d:48
- standardize(values) 均值 0 标准差 1: FE:13, L08/d:48
- log_transform(values) 即 log(v + 1): FE:21-22
- bin_values(values, n_bins=5): FE:25
- polynomial_features(row, degree=2): FE:39
- target_encode(feature_values, target_values, smoothing=10): FE:71
- add_missing_indicator(values): FE:177
- tfidf(documents) 返回向量与词表: FE:109, 143

## 特征选择任务 (task-table, 8)
- variance_threshold(X, threshold=0.01): FS:37
- mutual_information(X, y, n_bins=10): FS:52
- rfe(X, y, n_features_to_select=5, ...): FS:91
- l1_feature_selection(X, y, alpha=0.1, ...): FS:119
- tree_importance(X, y, n_trees=50, ...): FS:200
- RFE(LogisticRegression(), n_features_to_select=10): L18/d:484
- SelectFromModel(Lasso(alpha=0.01)): L18/d:488
- rf.feature_importances_: L18/d:494

## 集成方法选型 (command-table, 6)
- Bagging / 随机森林降方差、抗噪高维: L11/d:301
- AdaBoost 降偏差、需干净数据、怕离群点: L11/d:302
- 梯度提升降偏差、擅长表格、易过拟合: L11/d:303
- XGBoost / LightGBM 兼顾偏差方差、生产表格首选: L11/d:304, 312
- Stacking 榨取最后 1-2%、用交叉验证元特征: L11/d:305, 175
- 软投票对概率取平均: L11/d:182, 306

## Boosting 迭代循环 (annotated-code, 8 lines)
- weights = np.full(n, 1 / n): EN:67
- err = np.clip(err, 1e-10, 1 - 1e-10): EN:75
- alpha = 0.5 * np.log((1 - err) / err) 误差越小权重越大: EN:77, L11/d:114
- weights *= np.exp(-alpha * y * pred) 错分样本权重增大: EN:78, L11/d:114
- weights /= weights.sum(): EN:79
- self.initial_pred = np.mean(y): EN:175
- residuals = y - current_pred 平方误差残差: EN:179, L11/d:135
- current_pred += self.lr * update 收缩步长: EN:183, L11/d:137

## 默认值与数值 (defaults, 8)
- smoothing 10 拉向全局均值: FE:71, FE:82-84, L08/d:202-204
- remove_correlated 阈值 0.9: FE:241
- AdaBoostScratch n_estimators 50: EN:60
- GradientBoostingScratch 100，learning_rate=0.1，max_depth=3: EN:167
- BaggingClassifier 20，n_estimators=20，max_depth=5: EN:197
- 学习率 0.01 到 0.3，越小需树越多: L11/d:137
- 自助采样 63.2%，36.8% 袋外样本: L11/d:66
- sqrt(n_features) 与 n_features / 3: L11/d:70

## 流水线常见故障 (troubleshooting, 7)
- 全量拟合缩放器，改用 Pipeline 加 cross_val_score: L13/d:254
- 流水线外做变换，统一单个 Pipeline 对象: L13/d:255, 259
- 未知类别崩溃，用 OneHotEncoder(handle_unknown="ignore"): L13/d:256
- 硬编码列名，改由配置读取: L13/d:257
- 随机 ID 列排前，用置换重要度复核: L18/d:151
- 目标编码泄露，仅训练集拟合加平滑: L08/d:64, 575
- 通过交叉验证生成 Stacking 元特征: L11/d:175

## 核心公式 (concepts, 6)
- TF-IDF 公式: L08/d:72-78
- 互信息公式，独立时为零: L18/d:79-83
- L1 损失与 alpha: L18/d:125-129
- 多数投票 21 个 60% 得 ~74%，101 个得 84%: L11/d:33
- RFE 开销 N - target，500 降 10 为 490 轮: L18/d:119
- sqrt(n) 分箱或 Sturges 法则: L18/d:87

## 常见问题 (qa, 6)
- K-Means、KNN、SVM 需缩放: L08/d:48
- 缺失指示列具有信息量: L08/d:87
- MI 能捕捉二次或周期关系: L18/d:85
- 软投票利用置信度信息: L11/d:182
- 可复现四要素: L13/d:200-205
- 表格数据先试默认参数 LightGBM 或 XGBoost: L11/d:312
