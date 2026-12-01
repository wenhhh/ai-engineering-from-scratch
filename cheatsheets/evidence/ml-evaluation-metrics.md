# Evidence: cheatsheets/ml-evaluation-metrics.md

缩写: P2 = phases/02-ml-fundamentals. EV = P2/09-model-evaluation, BV = P2/10-bias-variance, HT = P2/12-hyperparameter-tuning, IM = P2/17-imbalanced-data. d = docs/en.md. EVc = EV/code/evaluation.py, BVc = BV/code/bias_variance.py, IMc = IM/code/imbalanced.py.

## 诊断训练与测试误差 (troubleshooting)
- 训练误差高且测试误差高：偏差问题，加特征、复杂模型、减正则: BV/d:158
- 训练误差低且测试误差高：方差问题，加数据、正则化、简单模型: BV/d:159
- 训练下降而测试上升：早停: BV/d:161
- 两条曲线平缓且高：加数据无效，更换模型: BV/d:233, 235
- 差距大但仍在缩小：继续收集数据: BV/d:232, 235
- 99% 准确率无意义，改用精确率、召回率、F1、AUPRC、MCC: EV/d:137, IM/d:13, 42
- 划分前拟合缩放器，应把预处理放进 Pipeline: EV/d:135, HT/d:523
- 最优值落在搜索边界，扩大范围: HT/d:527

## 划分、调优与报告流程 (architecture)
- 完整数据集: EV/d:29
- 训练集 60-70%: EV/d:30
- 验证集 15-20%: EV/d:31
- 测试集 15-20%，仅用一次: EV/d:32, EV/d:47
- 拟合模型: EV/d:33
- 调优超参数并选择模型: EV/d:35, EV/d:46
- 最终模型: EV/d:37
- 报告性能: EV/d:38

## 评估指标公式 (concepts)
- 准确率在不平衡时产生误导: EV/d:103
- 精确率适用于误报代价高: EV/d:104
- 召回率适用于漏报代价高: EV/d:105
- F1 调和平均: EV/d:106
- F-beta 当 beta > 1 侧重召回，F2 常用于欺诈检测: IM/d:52
- MCC 取值 -1 到 +1: IM/d:56
- AUC-ROC 0.5 为随机、1.0 为完美: EV/d:107
- AUPRC 随机基准等于正类比例: IM/d:54
- RMSE 量纲同目标，MAE 抗异常值: EV/d:112-113
- Bias^2 + Variance + 噪声分解: BV/d:61-65

## 逐步诊断与修复模型 (flow)
1. 训练并计算训练与测试误差: BV/d:425
2. 两者均高属偏差问题，跳至第 4 步: BV/d:426
3. 训练低测试高属方差问题，看学习曲线并正则化: BV/d:427
4. 绘制验证曲线寻找甜点区: BV/d:428
5. 在甜点区绘学习曲线看差距: BV/d:429
6. 用 cross_val_score 扫描 Ridge/Lasso alpha 取最低 CV 误差: BV/d:430

## 交叉验证与超参数调优 (annotated-code)
- cross_val_score 配合 StratifiedKFold(5) 与 scoring="f1": EV/d:645
- param_dist 设置 loguniform(1e-4, 0.5)、randint(2, 10)、randint(50, 500): HT/d:499-503
- 学习率采用对数尺度: HT/d:519
- RandomizedSearchCV 配置 n_iter=100、cv=5、neg_mean_squared_error、n_jobs=-1: HT/d:505-513
- 调用 search.fit 与 search.best_params_: HT/d:514-515
- 嵌套验证 outer_scores = cross_val_score(inner_cv, X, y, cv=5, ...): HT/d:216-217

## 搜索策略 (command-table)
- 网格搜索呈指数开销: HT/d:40
- 随机搜索单位预算覆盖更多独立值: HT/d:59
- 贝叶斯优化通过代理模型与采集函数减少 2-5 倍评估: HT/d:98-108
- Hyperband 提速 10-50 倍: HT/d:117-119
- MedianPruner 按同一步中位数剪枝: HT/d:489
- GridSearchCV 用法: HT/d:493
- RandomizedSearchCV 用 n_jobs=-1 占用全核: HT/d:493, 519
- trial.suggest_float 传 log=True: HT/d:429, 451

## 选择不平衡修复方案 (defaults)
- < 70/30 轻度优先类别权重: IM/d:197
- 70/30 至 95/5 中度采用 SMOTE + class weights: IM/d:198, 或 SMOTE + threshold tuning: IM/d:66
- > 95/5 严重采用多种策略组合: IM/d:199, 67
- < 1000 样本过采样或 SMOTE，避免欠采样: IM/d:203
- 1000-10000 样本采用 SMOTE + threshold tuning: IM/d:204
- > 10000 样本可欠采样或用类别权重: IM/d:205

## 必知关键数值 (defaults)
- K = 5 或 10: EV/d:88
- 阈值 0.5，不平衡时最优值更低: IM/d:159
- 60 次随机试验有 95% 概率进入前 5%: HT/d:81
- Hyperband 81 个配置跑 1 个 epoch 留前三分之一: HT/d:119
- 675 次拟合即 5 x 5 x 27: HT/d:223
- n_bootstrap=200: BVc:36, BV/d:297
- SMOTE k=5, n_synthetic=100: IMc:29
- 1000 样本含 50 正例时正类权重 10.0: IM/d:141-143

## 常见问题 (qa)
- 分层折保持类别分布: EV/d:90
- 测试集仅使用一次: EV/d:47, 143
- 6 个参数中通常仅 1-2 个关键: HT/d:78
- Bagging 降方差，Boosting 降偏差: BV/d:195
- 类别权重在期望上等价过采样: IM/d:155
- 插值阈值 p ~ n 处性能最差: BV/d:136, 139
- 用嵌套 CV 或未触碰的测试集报告最终分数: HT/d:525

## 实用提示 (tips)
- 先划分再预处理: EV/d:135
- 优先对数尺度调优学习率: HT/d:227-229
- 用早停代替调 n_estimators: HT/d:231
- 60% 预算用于前 2 个参数: HT/d:233
- 默认起步后粗搜 20-50、精搜 50-100: HT/d:167-170
- 0.0 到 1.0 扫描阈值选最佳 F1: IM/d:163-166

## 从零实现函数 (task-table)
- stratified_kfold_split(y, k=5, seed=42): EVc:46
- auc_roc(y_true, y_scores): EVc:151
- smote(X_minority, k=5, n_synthetic=100, seed=42): IMc:29
- compute_class_weights(y): IMc:114
- find_optimal_threshold(y_true, y_probs, metric="f1"): IMc:158
