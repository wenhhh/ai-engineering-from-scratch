---
id: classical-ml
title: 经典机器学习
code: CM
subtitle: 使用 scikit-learn 拟合、验证、调优并排查回归、分类与聚类模型。
hue: 120
sources: phases/02-ml-fundamentals/02-linear-regression, phases/02-ml-fundamentals/03-logistic-regression, phases/02-ml-fundamentals/04-decision-trees, phases/02-ml-fundamentals/05-support-vector-machines, phases/02-ml-fundamentals/06-knn-and-distances, phases/02-ml-fundamentals/07-unsupervised-learning, phases/02-ml-fundamentals/08-feature-engineering, phases/02-ml-fundamentals/09-model-evaluation, phases/02-ml-fundamentals/10-bias-variance, phases/02-ml-fundamentals/11-ensemble-methods, phases/02-ml-fundamentals/12-hyperparameter-tuning, phases/02-ml-fundamentals/13-ml-pipelines, phases/02-ml-fundamentals/14-naive-bayes, phases/02-ml-fundamentals/17-imbalanced-data, phases/02-ml-fundamentals/18-feature-selection
source_hash: e9148bde41cb124d
---

## 拟合常用模型
type: task-table
col: 1
from: phases/02-ml-fundamentals/02-linear-regression/docs/en.md, phases/02-ml-fundamentals/17-imbalanced-data/docs/en.md, phases/02-ml-fundamentals/04-decision-trees/docs/en.md, phases/02-ml-fundamentals/05-support-vector-machines/docs/en.md, phases/02-ml-fundamentals/06-knn-and-distances/docs/en.md, phases/02-ml-fundamentals/07-unsupervised-learning/docs/en.md

| 任务 | 代码 |
|---|---|
| L2 正则化线性回归 | `Ridge(alpha=1.0)` |
| 稀有正样本分类器 | `LogisticRegression(class_weight="balanced")` |
| 随机森林分类器 | `RandomForestClassifier(n_estimators=100, random_state=42)` |
| 核函数支持向量机 | `SVC(kernel="rbf", C=1.0, gamma="scale")` |
| 大数据集线性 SVM | `LinearSVC(C=1.0, max_iter=10000)` |
| K 近邻分类器 | `KNeighborsClassifier(n_neighbors=5, metric="euclidean")` |
| K-Means 均值聚类 | `KMeans(n_clusters=3, random_state=42).fit(data)` |
| 密度聚类与噪声点识别 | `DBSCAN(eps=1.5, min_samples=5).fit(data)` |

## 评估指标
type: command-table
col: 2
from: phases/02-ml-fundamentals/09-model-evaluation/docs/en.md, phases/02-ml-fundamentals/17-imbalanced-data/docs/en.md

| 指标 | 公式与用途 |
|---|---|
| 准确率（Accuracy） | $(TP + TN) / (TP + TN + FP + FN)$，类别不均衡时极具误导性 |
| 精确率（Precision） | $TP / (TP + FP)$，假阳性代价高时重点关注 |
| 召回率（Recall） | $TP / (TP + FN)$，假阴性（漏报）代价高时重点关注 |
| F1 分数 | $2 \cdot P \cdot R / (P + R)$，精确率与召回率的调和平均 |
| AUC-ROC | 0.5 为随机猜测，1.0 为完美分类，与分类阈值无关 |
| 决定系数 R² | $1 - SS_{\text{res}} / SS_{\text{tot}}$，低于 0 表示比直接预测均值更差 |

## 核心公式
type: concepts
col: 3
from: phases/02-ml-fundamentals/02-linear-regression/docs/en.md, phases/02-ml-fundamentals/03-logistic-regression/docs/en.md, phases/02-ml-fundamentals/04-decision-trees/docs/en.md, phases/02-ml-fundamentals/05-support-vector-machines/docs/en.md, phases/02-ml-fundamentals/10-bias-variance/docs/en.md

- **均方误差（MSE）**: $\text{MSE} = \frac{1}{n} \sum (y_{\text{predicted}} - y_{\text{actual}})^2$
- **正规方程**: $w = (X^T X)^{-1} X^T y$，随特征维度的计算复杂度为 $O(n^3)$。
- **岭回归（Ridge）**: $\text{Cost} = \text{MSE} + \lambda \sum w_i^2$
- **对数损失**: $-\frac{1}{n} \sum \left( y \log(p) + (1-y) \log(1-p) \right)$，其中 $p = \sigma(wx + b)$
- **基尼不纯度**: $\text{Gini}(S) = 1 - \sum_k p_k^2$，0 表示完全纯净的节点。
- **软间隔 SVM**: $\min \frac{1}{2} \lVert w \rVert^2 + C \sum_i \max(0, 1 - y_i (w^T x_i + b))$
- **RBF 核函数**: $K(x, z) = \exp(-\gamma \lVert x - z \rVert^2)$
- **误差分解**: $\text{Bias}^2 + \text{Variance} + \text{Irreducible Noise}$

## 无数据泄露预处理
type: annotated-code
col: 2
lang: python
from: phases/02-ml-fundamentals/13-ml-pipelines/docs/en.md, phases/02-ml-fundamentals/13-ml-pipelines/code/pipeline.py

```python
# 存在泄露：缩放器提前偷看了测试集数据行
X_scaled = scaler.fit_transform(X)
# 正确做法：仅在训练集拟合，再复用到测试集
X_train_scaled = scaler.fit_transform(X_train)   # 学习均值与标准差
X_test_scaled = scaler.transform(X_test)         # 仅使用训练集统计量
# 最佳实践：训练与服务共用同一个 Pipeline 对象
pipe = Pipeline([
    ("scaler", StandardScaler()),
    ("model", LogisticRegression()),
])
pipe.fit(X_train, y_train)                       # 先 fit_transform，再 fit
predictions = pipe.predict(X_test)               # 先 transform，再 predict
scores = cross_val_score(full_pipe, df, y, cv=5, scoring="accuracy")  # 每折独立重拟合
```

## 无泄露交叉验证流程
type: flow
col: 4
from: phases/02-ml-fundamentals/09-model-evaluation/docs/en.md, phases/02-ml-fundamentals/13-ml-pipelines/docs/en.md

1. **划分数据**: 先留出独立测试集，仅在最终评估时触碰一次。
2. **划分折数**: 将其余数据划分为 $K$ 折；分类任务按类别比例分层抽样。
3. **拟合预处理**: 在 $K-1$ 个训练折上调用缩放器的 `fit_transform`。
4. **训练模型**: 在缩放后的训练折上调用模型的 `fit`。
5. **验证打分**: 对验证折调用 `transform` 后再由模型预测打分。
6. **汇总平均**: 对每一折重复上述步骤，将 $K$ 个得分取平均。
7. **最终报告**: 在留出的测试集上评估并报告最终模型得分。

## 常见问题
type: qa
col: 4
from: phases/02-ml-fundamentals/03-logistic-regression/docs/en.md, phases/02-ml-fundamentals/05-support-vector-machines/docs/en.md, phases/02-ml-fundamentals/10-bias-variance/docs/en.md, phases/02-ml-fundamentals/17-imbalanced-data/docs/en.md, phases/02-ml-fundamentals/09-model-evaluation/docs/en.md

- **为什么逻辑回归不用 MSE 损失？** 配合 Sigmoid 时 MSE 是非凸函数，而对数损失是凸函数。
- **为什么训练 SVM 前必须做特征缩放？** 分类间隔的大小直接取决于权重向量范数 $\lVert w \rVert$。
- **为什么 L1 正则能自动做特征选择？** 它会把不重要特征的权重精确压成零。
- **增加更多数据能解决高偏差（欠拟合）吗？** 不能，需要更换或升级模型结构。
- **为什么优先用类别权重而非过采样？** 期望效果相同，但无需构造和存储重复样本行。

## 实用提示
type: tips
col: 1
from: phases/02-ml-fundamentals/12-hyperparameter-tuning/docs/en.md, phases/02-ml-fundamentals/09-model-evaluation/docs/en.md, phases/02-ml-fundamentals/08-feature-engineering/docs/en.md, phases/02-ml-fundamentals/17-imbalanced-data/docs/en.md

- 调参时先扫描学习率，其余超参数先固定为默认值。
- 学习率与正则化系数应当在对数尺度上进行搜索。
- 将树数量 `n_estimators` 设大，让早停机制自行决定何时停止。
- 需要严格无偏的最终泛化估计时，使用嵌套交叉验证。
- 对缺失值填充之前，先增加一列 `was_this_missing` 缺失指示特征。
- 分类决策阈值应在验证集上选取，切勿在测试集上挑选。

## ColumnTransformer 特征流水线
type: architecture
col: 1
from: phases/02-ml-fundamentals/13-ml-pipelines/docs/en.md, phases/02-ml-fundamentals/13-ml-pipelines/code/pipeline.py

```arch
node | raw | 1,1 | DataFrame | 数值列与类别列
node | num | 1,2 | 数值列 | age, income, score
node | cat | 2,2 | 类别列 | city, plan
node | nimp | 1,3 | SimpleImputer | median + StandardScaler
node | cimp | 2,3 | SimpleImputer | most_frequent + OneHotEncoder
node | ct | 1,4 | ColumnTransformer | 拼接两路输出
node | model | 2,4 | 模型 | GradientBoostingClassifier, predict
edge | raw | num | 选择
edge | raw | cat | 选择
edge | num | nimp |
edge | cat | cimp |
edge | nimp | ct |
edge | cimp | ct |
edge | ct | model |
```

## 超参数随机搜索调优
type: annotated-code
col: 1
lang: python
from: phases/02-ml-fundamentals/12-hyperparameter-tuning/docs/en.md

```python
param_dist = {
    "learning_rate": loguniform(1e-4, 0.5),      # 速率类参数用对数均匀分布
    "max_depth": randint(2, 10),                 # 整数离散区间
    "n_estimators": randint(50, 500),
}
search = RandomizedSearchCV(
    GradientBoostingRegressor(), param_dist,
    n_iter=100, cv=5,                            # 抽样 100 组，每组 5 折交叉验证
    scoring="neg_mean_squared_error",            # 取负值以保证越大越好
    random_state=42, n_jobs=-1,                  # 占满全部 CPU 核心并行
)
search.fit(X_train, y_train)
print(search.best_params_, -search.best_score_)  # 取反还原为正的 MSE
```

## 故障排查
type: troubleshooting
col: 3
from: phases/02-ml-fundamentals/10-bias-variance/docs/en.md, phases/02-ml-fundamentals/13-ml-pipelines/docs/en.md, phases/02-ml-fundamentals/17-imbalanced-data/docs/en.md, phases/02-ml-fundamentals/05-support-vector-machines/docs/en.md, phases/02-ml-fundamentals/12-hyperparameter-tuning/docs/en.md, phases/02-ml-fundamentals/06-knn-and-distances/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 训练集与测试集误差都很高 | 高偏差（欠拟合） | 增加特征、换用更复杂模型或减弱正则化 |
| 训练误差低但测试误差高 | 高方差（过拟合） | 扩充数据、增强正则化或简化模型 |
| 测试误差上升而训练误差下降 | 正在发生过拟合 | 启用早停机制及时终止训练 |
| 交叉验证分数虚高于线上表现 | 缩放器在全量数据上提前拟合了 | 将缩放器装入 Pipeline 再传入 cross_val_score |
| 遇到新类别值时程序崩溃 | 编码器从未见过该取值 | 设置 `OneHotEncoder(handle_unknown="ignore")` |
| 准确率高达 99% 却零正例检出 | 严重类别不平衡 | 配置类别权重并调优分类阈值 |
| SVM 或 KNN 得分异常偏低 | 特征未做尺度归一化 | 前置接入 `StandardScaler()` |
| 最优超参数贴着搜索边界 | 搜索范围设置过窄 | 向该方向拓宽超参数搜索区间 |

## 默认起始参数
type: defaults
col: 3
from: phases/02-ml-fundamentals/17-imbalanced-data/docs/en.md, phases/02-ml-fundamentals/09-model-evaluation/docs/en.md, phases/02-ml-fundamentals/11-ensemble-methods/docs/en.md, phases/02-ml-fundamentals/04-decision-trees/docs/en.md, phases/02-ml-fundamentals/14-naive-bayes/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| 分类决策阈值 | 0.5 | 面对稀有正样本时应调低 |
| 交叉验证折数 K | 5 | 10 折同样是常用标准 |
| 随机森林每次分裂特征数 | sqrt(n_features) | 回归任务取 n_features / 3 |
| 森林中的树数量 | 100 | 课程代码中的 n_estimators |
| 梯度提升 learning_rate | 0.1 | 典型取值范围 0.01 至 0.3 |
| 梯度提升 max_depth | 3 | 课程 GradientBoosting 类默认值 |
| 朴素贝叶斯 alpha | 1.0 | 拉普拉斯平滑系数 |
| 袋外（OOB）样本占比 | 36.8% | 可直接充当免费的验证集 |

## 缩写词表
type: glossary
col: 3
span: 2
from: phases/02-ml-fundamentals/09-model-evaluation/docs/en.md, phases/02-ml-fundamentals/17-imbalanced-data/docs/en.md, phases/02-ml-fundamentals/07-unsupervised-learning/docs/en.md, phases/02-ml-fundamentals/18-feature-selection/docs/en.md

- **AUC-ROC**: 受试者工作特征曲线下面积。
- **SMOTE**: 通过 k-NN 插值合成少数类过采样样本的算法。
- **GMM**: 高斯混合模型，通过期望最大化（EM）算法实现软聚类。
- **RFE**: 递归特征消除，循环执行“训练、排序、剪枝”。
