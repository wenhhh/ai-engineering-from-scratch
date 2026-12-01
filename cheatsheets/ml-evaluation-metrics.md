---
id: ml-evaluation-metrics
title: 模型评估、偏差方差与超参数调优
code: ME
subtitle: 数据划分与交叉验证、评估指标公式、偏差方差诊断、搜索策略及类别不平衡处理。
hue: 210
sources: phases/02-ml-fundamentals/09-model-evaluation, phases/02-ml-fundamentals/10-bias-variance, phases/02-ml-fundamentals/12-hyperparameter-tuning, phases/02-ml-fundamentals/17-imbalanced-data
source_hash: cea3e6a1e5fa41e7
---

## 诊断训练与测试误差
type: troubleshooting
from: phases/02-ml-fundamentals/10-bias-variance/docs/en.md, phases/02-ml-fundamentals/09-model-evaluation/docs/en.md, phases/02-ml-fundamentals/12-hyperparameter-tuning/docs/en.md, phases/02-ml-fundamentals/17-imbalanced-data/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 训练误差高且测试误差高 | 高偏差（欠拟合） | 增加特征、使用更复杂模型、减弱正则化 |
| 训练误差低而测试误差高 | 高方差（过拟合） | 收集更多数据、增强正则化、换用更简单模型 |
| 训练误差下降而测试误差上升 | 正在发生过拟合 | 启用早停（Early stopping） |
| 两条曲线均平缓且误差高 | 偏差问题，增加数据无效 | 更换模型架构 |
| 差距很大但验证误差仍在下降 | 可通过数据缓解的方差 | 收集更多训练数据 |
| 准确率 99% 却漏掉全部正例 | 类别严重不平衡 | 改用 F1、AUPRC 或 MCC |
| 验证集分数过于乐观 | 划分前就拟合了缩放器 | 将预处理放入 `Pipeline` 中 |
| 最优参数落在搜索边界 | 搜索范围过窄 | 扩大超参数搜索区间 |

## 划分、调优与报告流程
type: architecture
from: phases/02-ml-fundamentals/09-model-evaluation/docs/en.md

```arch
node | data | 1,2 | 完整数据集 |
node | train | 2,1 | 训练集 | 60-70%
node | val | 2,2 | 验证集 | 15-20%
node | test | 2,3 | 测试集 | 15-20%, 仅用一次
node | fit | 3,1 | 拟合模型 |
node | tune | 3,2 | 超参数调优 | 选择模型
node | final | 4,2 | 最终模型 |
node | report | 4,3 | 报告性能 |
edge | data | train |
edge | data | val |
edge | data | test |
edge | train | fit |
edge | fit | tune | 验证
edge | tune | final |
edge | final | report |
edge | test | report |
```

## 评估指标公式
type: concepts
from: phases/02-ml-fundamentals/09-model-evaluation/docs/en.md, phases/02-ml-fundamentals/17-imbalanced-data/docs/en.md, phases/02-ml-fundamentals/10-bias-variance/docs/en.md

- **准确率（Accuracy）**: $(TP + TN) / (TP + TN + FP + FN)$。类别不平衡时具有误导性。
- **精确率（Precision）**: $TP / (TP + FP)$。误报代价高时重点关注。
- **召回率（Recall）**: $TP / (TP + FN)$。漏报代价高时重点关注。
- **F1 分数**: $2PR / (P + R)$，精确率与召回率的调和平均数。
- **F-beta 分数**: $(1+\beta^2) P R / (\beta^2 P + R)$。$\beta > 1$ 更看重召回，欺诈检测常用 F2。
- **MCC**: $(TP \cdot TN - FP \cdot FN) / \sqrt{\ldots}$。取值范围为 -1 到 +1。
- **AUC-ROC**: 0.5 表示随机猜测，1.0 表示完美区分。
- **AUPRC**: 随机模型的基准得分等于正类比例。
- **RMSE 与 MAE**: RMSE 为 $\sqrt{\text{MSE}}$，量纲与目标一致；MAE 对异常值更稳健。
- **误差分解**: 期望误差 $= \text{Bias}^2 + \text{Variance} + \sigma^2$。

## 逐步诊断与修复模型
type: flow
from: phases/02-ml-fundamentals/10-bias-variance/docs/en.md

1. **训练**: 分别计算训练误差与测试误差。
2. **两者均高**: 属于偏差问题，直接跳至第 4 步。
3. **训练低测试高**: 属于方差问题，绘制学习曲线；若增加数据无效则加强正则化。
4. **验证曲线**: 扫描核心复杂度旋钮，找到偏差与方差的甜点区。
5. **学习曲线**: 在甜点区绘制学习曲线，若差距较大则补充数据或加正则化。
6. **Alpha 扫描**: 用 `cross_val_score` 扫描 Ridge 或 Lasso 的 alpha，保留最低 CV 误差。

## 交叉验证与超参数调优
type: annotated-code
lang: python
from: phases/02-ml-fundamentals/09-model-evaluation/docs/en.md, phases/02-ml-fundamentals/12-hyperparameter-tuning/docs/en.md

```python
scores = cross_val_score(model, X, y, cv=StratifiedKFold(5), scoring="f1")
param_dist = {
    "learning_rate": loguniform(1e-4, 0.5),      # 对数尺度采样
    "max_depth": randint(2, 10),
    "n_estimators": randint(50, 500),
}
search = RandomizedSearchCV(GradientBoostingRegressor(), param_dist,
    n_iter=100, cv=5, scoring="neg_mean_squared_error", n_jobs=-1)
search.fit(X_train, y_train)
search.best_params_                               # 返回最优参数组合
outer_scores = cross_val_score(inner_cv, X, y, cv=5, scoring="neg_mean_squared_error")
```

## 搜索策略
type: command-table
from: phases/02-ml-fundamentals/12-hyperparameter-tuning/docs/en.md

| 策略/接口 | 说明 |
|---|---|
| 网格搜索 | 遍历所有组合，开销随维度指数增长 |
| 随机搜索 | 从分布中采样，同等预算下探索更多独立取值 |
| 贝叶斯优化 | 代理模型加采集函数，评估次数减少 2-5 倍 |
| Hyperband | 低预算并行筛选大量配置，提速 10-50 倍 |
| `MedianPruner` | 剪枝在同一步骤劣于中位数的试验 |
| `GridSearchCV` | 带交叉验证的穷举网格搜索 |
| `RandomizedSearchCV` | 带交叉验证的随机搜索，`n_jobs=-1` 使用全部核心 |
| `trial.suggest_float` | Optuna 采样接口，学习率需加 `log=True` |

## 选择不平衡修复方案
type: defaults
from: phases/02-ml-fundamentals/17-imbalanced-data/docs/en.md

| 场景 | 默认方案 | 说明 |
|---|---|---|
| 轻度，低于 70/30 | class weights | 优先尝试类别权重 |
| 中度，70/30 至 95/5 | SMOTE + class weights | 或结合 SMOTE 与阈值调优 |
| 严重，高于 95/5 | combine multiple strategies | 组合 SMOTE、类别权重与阈值调优 |
| 样本数少于 1000 | Oversample or SMOTE, avoid undersampling | 小数据集避免欠采样 |
| 1000-10000 样本 | SMOTE + threshold tuning | 中等规模数据集 |
| 样本数超过 10000 | Undersampling OK, or class weights | 大数据集适用 |

## 必知关键数值
type: defaults
from: phases/02-ml-fundamentals/09-model-evaluation/docs/en.md, phases/02-ml-fundamentals/12-hyperparameter-tuning/docs/en.md, phases/02-ml-fundamentals/17-imbalanced-data/docs/en.md, phases/02-ml-fundamentals/10-bias-variance/code/bias_variance.py, phases/02-ml-fundamentals/17-imbalanced-data/code/imbalanced.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| K 折交叉验证折数 | 5 | 或使用 10 |
| 决策阈值 | 0.5 | 面对罕见正例时调低 |
| 随机搜索试验次数 | 60 | 有 95% 概率落入最优解前 5% 区间 |
| Hyperband 初始配置数 | 81 | 首轮跑 1 个 epoch，保留前三分之一 |
| 嵌套交叉验证拟合次数 | 675 | 5 折外层 x 5 折内层 x 27 个网格点 |
| 自助法重采样次数 | 200 | 偏差-方差分解中的 `n_bootstrap=200` |
| SMOTE `k` | 5 | `n_synthetic=100` |
| 正类权重 | 10.0 | 1000 个样本中含 50 个正例 |

## 常见问题
type: qa
from: phases/02-ml-fundamentals/09-model-evaluation/docs/en.md, phases/02-ml-fundamentals/10-bias-variance/docs/en.md, phases/02-ml-fundamentals/12-hyperparameter-tuning/docs/en.md, phases/02-ml-fundamentals/17-imbalanced-data/docs/en.md

- **为什么要使用分层折（Stratified folds）？** 每一折都会保留完整数据集的类别比例。
- **为什么测试集只能使用一次？** 每次查看并据此调参都会让它变成第二个验证集。
- **为什么随机搜索优于网格搜索？** 在 6 个超参数中通常只有 1-2 个真正起决定性作用。
- **选 Bagging 还是 Boosting？** 高方差选 Bagging，高偏差选 Boosting。
- **用类别权重还是过采样？** 类别权重在期望上等价于过采样，且不产生重复样本。
- **模型容量最差的点在哪里？** 在插值阈值处，即参数量接近样本量时。
- **如何报告最终得分？** 使用嵌套交叉验证，或使用调参过程中从未触碰过的测试集。

## 实用提示
type: tips
from: phases/02-ml-fundamentals/09-model-evaluation/docs/en.md, phases/02-ml-fundamentals/12-hyperparameter-tuning/docs/en.md, phases/02-ml-fundamentals/17-imbalanced-data/docs/en.md

- 先划分数据集，再执行预处理。
- 优先调优学习率，并在对数尺度上搜索。
- 用早停代替手动调优 `n_estimators`。
- 将 60% 的调优预算分配给最重要的前 2 个超参数。
- 从库默认值起步，先做 20-50 次粗搜，再做 50-100 次精搜。
- 在验证集上从 0.0 到 1.0 扫描阈值，保留 F1 最高的阈值。

## 从零实现函数
type: task-table
from: phases/02-ml-fundamentals/09-model-evaluation/code/evaluation.py, phases/02-ml-fundamentals/17-imbalanced-data/code/imbalanced.py

| 任务 | 代码 |
|---|---|
| 分层 K 折划分 | `stratified_kfold_split(y, k=5, seed=42)` |
| 计算 ROC 曲线下面积 | `auc_roc(y_true, y_scores)` |
| 合成少数类样本 | `smote(X_minority, k=5, n_synthetic=100)` |
| 计算平衡类别权重 | `compute_class_weights(y)` |
| 按 F1 搜索最优阈值 | `find_optimal_threshold(y_true, y_probs)` |
