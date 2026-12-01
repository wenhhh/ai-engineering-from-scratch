---
id: feature-engineering
title: 特征工程与机器学习流水线
code: FE
subtitle: 在无数据泄露的单一流水线中完成缺失值填补、缩放、编码、特征选择与集成。课程 Python 实现。
hue: 30
sources: phases/02-ml-fundamentals/08-feature-engineering, phases/02-ml-fundamentals/11-ensemble-methods, phases/02-ml-fundamentals/13-ml-pipelines, phases/02-ml-fundamentals/18-feature-selection
source_hash: 25a47477c7c00c8d
---

## 混合列的单一流水线
type: architecture
from: phases/02-ml-fundamentals/13-ml-pipelines/docs/en.md

```arch
node | raw | 1,1 | 训练数据 | 仅限 X_train
node | num | 2,1 | numeric_pipe | 中位数填补与缩放
node | cat | 2,2 | categorical_pipe | 众数填补与独热编码
node | pre | 3,1 | ColumnTransformer | 预处理步骤
node | model | 4,1 | 模型 | GradientBoostingClassifier
node | pred | 4,2 | 预测 | 先 transform 再 predict
edge | raw | num | 数值列
edge | raw | cat | 类别列
edge | num | pre |
edge | cat | pre |
edge | pre | model | fit
edge | model | pred |
```

## 用 sklearn 构建流水线
type: annotated-code
lang: python
from: phases/02-ml-fundamentals/13-ml-pipelines/docs/en.md

```python
numeric_pipe = Pipeline([
    ("impute", SimpleImputer(strategy="median")),
    ("scale", StandardScaler()),
])
categorical_pipe = Pipeline([
    ("impute", SimpleImputer(strategy="most_frequent")),
    ("encode", OneHotEncoder(handle_unknown="ignore")),  # 未知城市返回全零向量
])
preprocessor = ColumnTransformer([
    ("num", numeric_pipe, ["age", "income", "score"]),
    ("cat", categorical_pipe, ["city", "gender", "plan"]),
])
full_pipeline = Pipeline([("preprocess", preprocessor),
                          ("model", GradientBoostingClassifier())])
```

## fit 与 predict 的执行过程
type: flow
from: phases/02-ml-fundamentals/13-ml-pipelines/docs/en.md, phases/02-ml-fundamentals/13-ml-pipelines/code/pipeline.py

1. **先划分**: 在任何拟合之前先切分 `X_train, X_test = X[:800], X[800:]`。
2. **pipe.fit**: 每个转换器在 X_train 上调用 `fit_transform`。
3. **pipe.fit**: 最后一步模型在转换后的 X_train 上调用 `fit`。
4. **pipe.predict**: 每个转换器只调用 `transform`，绝不调用 `fit_transform`。
5. **pipe.predict**: 模型在转换后的 X_test 上调用 `predict`。
6. **交叉验证**: 每一折都在各自的训练切分上独立拟合预处理器。

## 特征变换与编码任务
type: task-table
from: phases/02-ml-fundamentals/08-feature-engineering/code/features.py

| 任务 | 代码 |
|---|---|
| 缩放到 [0, 1] 区间 | `min_max_scale(values)` |
| 标准化（均值 0、标准差 1） | `standardize(values)` |
| 压缩右偏分布 | `log_transform(values)` 计算 log(v + 1) |
| 等宽分箱 | `bin_values(values, n_bins=5)` |
| 平方项与交互项 | `polynomial_features(row, degree=2)` |
| 平滑目标均值编码 | `target_encode(feature_values, target_values, smoothing=10)` |
| 标记缺失位置指示列 | `add_missing_indicator(values)` |
| 计算文本权重 | `tfidf(documents)` 返回向量与词表 |

## 特征选择任务
type: task-table
from: phases/02-ml-fundamentals/18-feature-selection/code/feature_selection.py, phases/02-ml-fundamentals/18-feature-selection/docs/en.md

| 任务 | 代码 |
|---|---|
| 剔除近乎常量的列 | `variance_threshold(X, threshold=0.01)` |
| 按互信息排序 | `mutual_information(X, y, n_bins=10)` |
| 按权重递归消除 | `rfe(X, y, n_features_to_select=5)` |
| 用 L1 正则化置零权重 | `l1_feature_selection(X, y, alpha=0.1)` |
| 树分裂增益重要度 | `tree_importance(X, y, n_trees=50)` |
| sklearn 递归消除 | `RFE(LogisticRegression(), n_features_to_select=10)` |
| sklearn L1 选择 | `SelectFromModel(Lasso(alpha=0.01))` |
| sklearn 树重要度 | `rf.feature_importances_` |

## 集成方法选型
type: command-table
from: phases/02-ml-fundamentals/11-ensemble-methods/docs/en.md

| 方法 | 适用场景与特点 |
|---|---|
| Bagging / 随机森林 | 降方差，适合含噪数据与高维特征 |
| AdaBoost | 降偏差，需干净数据，易受离群点影响 |
| 梯度提升（GBDT） | 降偏差，擅长表格数据，但容易过拟合 |
| XGBoost / LightGBM | 兼降偏差与方差，生产级表格 ML 首选 |
| Stacking 堆叠 | 兼降二者，榨取最后 1-2% 精度，需交叉验证元特征 |
| 软投票（Soft voting） | 对多样化模型的预测概率取平均 |

## Boosting 迭代循环
type: annotated-code
lang: python
from: phases/02-ml-fundamentals/11-ensemble-methods/docs/en.md, phases/02-ml-fundamentals/11-ensemble-methods/code/ensembles.py

```python
weights = np.full(n, 1 / n)                  # AdaBoost 初始权重均匀分布
err = np.clip(err, 1e-10, 1 - 1e-10)         # 加权决策树桩误差率
alpha = 0.5 * np.log((1 - err) / err)        # 误差越低，投票权重越大
weights *= np.exp(-alpha * y * pred)         # 错分样本权重增大
weights /= weights.sum()
self.initial_pred = np.mean(y)               # 梯度提升的初始预测值
residuals = y - current_pred                 # 平方误差损失的负梯度
current_pred += self.lr * update             # 收缩步长累加每棵树
```

## 默认值与数值
type: defaults
from: phases/02-ml-fundamentals/08-feature-engineering/code/features.py, phases/02-ml-fundamentals/11-ensemble-methods/docs/en.md, phases/02-ml-fundamentals/11-ensemble-methods/code/ensembles.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| 目标编码 `smoothing` | 10 | 将稀有类别向全局均值收缩 |
| `remove_correlated` 阈值 | 0.9 | 剔除高度相关对中的第二列 |
| `AdaBoostScratch` `n_estimators` | 50 | 弱学习器为决策树桩 |
| `GradientBoostingScratch` | 100 | learning_rate=0.1, max_depth=3 |
| `BaggingClassifier` | 20 | n_estimators=20, max_depth=5 |
| 学习率区间 | 0.01 to 0.3 | 学习率越小通常需要更多棵树 |
| 自助采样唯一样本比 | 63.2% | 其余 36.8% 作为袋外验证集 |
| 随机森林分裂特征数 | `sqrt(n_features)` | 回归任务默认取 `n_features / 3` |

## 流水线常见故障
type: troubleshooting
from: phases/02-ml-fundamentals/13-ml-pipelines/docs/en.md, phases/02-ml-fundamentals/08-feature-engineering/docs/en.md, phases/02-ml-fundamentals/18-feature-selection/docs/en.md, phases/02-ml-fundamentals/11-ensemble-methods/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 测试集分数异常偏高 | 切分前对全量拟合了缩放器 | 使用 Pipeline 配合 `cross_val_score` |
| 训练与线上推理输出不一致 | 变换逻辑散落在流水线之外 | 训练与服务共用同一个 Pipeline 对象 |
| 遇到新城市名直接崩溃 | 编码器未见过该类别 | 设置 `OneHotEncoder(handle_unknown="ignore")` |
| 表结构变更导致报错 | 硬编码了特征列名 | 从配置文件读取列名列表 |
| 随机 ID 列重要度排很高 | 树重要度偏向高基数特征 | 改用置换重要度（permutation importance）校验 |
| 目标编码严重过拟合 | 在测试行上参与了编码 | 仅在训练集上拟合，并开启平滑 |
| Stacking 发生数据泄露 | 用拟合后的数据生成元特征 | 严格通过交叉验证生成折外元特征 |

## 核心公式
type: concepts
from: phases/02-ml-fundamentals/08-feature-engineering/docs/en.md, phases/02-ml-fundamentals/18-feature-selection/docs/en.md, phases/02-ml-fundamentals/11-ensemble-methods/docs/en.md

- **TF-IDF**: $\frac{\text{词在文档中出现次数}}{\text{文档总词数}} \cdot \log \frac{\text{总文档数}}{\text{含该词文档数}}$
- **互信息**: $I(X; Y) = \sum_x \sum_y p(x, y) \log \frac{p(x, y)}{p(x) p(y)}$，独立时为 0。
- **L1 损失**: 预测误差加上 $\alpha \sum \lvert w_i \rvert$，alpha 越大归零权重越多。
- **多数投票**: 21 个准确率 60% 的分类器集成可达约 74%；101 个可达 84%。
- **RFE 开销**: 需训练 $N - \text{目标特征数}$ 次；500 降到 10 需跑 490 轮。
- **MI 分箱数**: 取 $\sqrt{n}$ 个分箱，或按 Sturges 法则取 $1 + \log_2 n$。

## 常见问题
type: qa
from: phases/02-ml-fundamentals/08-feature-engineering/docs/en.md, phases/02-ml-fundamentals/13-ml-pipelines/docs/en.md, phases/02-ml-fundamentals/18-feature-selection/docs/en.md, phases/02-ml-fundamentals/11-ensemble-methods/docs/en.md

- **为什么要缩放特征？** K-Means、KNN 与 SVM 依赖距离度量，缩放使各特征权重均等。
- **为什么要加缺失指示列？** 数据本身是否缺失往往携带强预测信号。
- **为什么用互信息而不是相关系数？** 互信息能捕捉二次或周期性关系，而相关系数可能为 0。
- **为什么首选软投票？** 软投票利用了模型置信度信息，通常优于硬投票。
- **如何保证实验可复现？** 固定随机种子、锁定依赖版本、版本化数据与配置文件。
- **表格数据首选哪个模型？** 先用默认参数的 LightGBM 或 XGBoost 建立基线。
