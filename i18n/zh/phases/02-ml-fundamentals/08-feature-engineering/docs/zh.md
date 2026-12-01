# 特征工程与选择 (特征工程与选择)

> 很好的特征是达到1000个数据点.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（机器学习统计学、线性代数），阶段 2 第 1–7 课
**Time:** ~90 分钟

## 学习目标 (学习目标)

- 实现数值变换(标准化、最小最大缩放、对数量变换、分箱),解释各自的适用场景
- 为类别特征构建独热编码"",标签编码和目标编码,识别目标编码中的数据泄漏风险
- 从零构建 TF-IDF到量化器,解释为什么它在文本分类中优于原始词频计数
- 使用过式特征选择 (方差值,相关性,互信息) 降低维度

## 问题问题问题

你有一个数据集,选择算法并训练,结果平平. 换一个更复杂的算法,仍然平.

随后有人将原始数据转换为更好的特征,简单的逻辑回归就击败了你精心调整的梯度提升集成模型.

这种情况经常发生. 在经典机器学习中,数据表示比算法选择更重要.无论学习器多么复杂,使用面积和卧室数的房价模型,都会优于仅使用原始地址字符串的模型.

特性工程 (Feature Engineering) 将原始数据转化为模型发现模式的表示.

## 概念:概念

### 标签: 标签: 标签: 标签: 标签: 标签: 标签:

```mermaid
flowchart LR
    A[原始数据] --> B[处理缺失值]
    B --> C[数值变换]
    B --> D[类别编码]
    B --> E[文本特征]
    C --> F[特征交互]
    D --> F
    E --> F
    F --> G[特征选择]
    G --> H[可供模型使用的数据]
```

### 数值特征(数值特征)

原始数值很少能直接供模型使用.

**缩放（Scaling）：**将特征放到相同范围,使基于距离的算法 (K-Means、KNN、SVM) 等待所有特征.

**对数变换（Log Transform）：**压缩右偏分布,如收入、人口、词数,并将乘法关系变为加法关系.

**分箱（Binning）：**连续值将转换为类型. 特性与目标关系是非线性的,但在阶梯形态上很有用,如年龄分组.

**多项式特征（Polynomial Features）：**创建$x^2$,我知道.$x^3$,我知道.$x_1 x_2$让线性模型捕捉非线性关系,代价是增长特征.

### 类别特征(类别特征)

模型需要数值,类别需要编码.

**独热编码（One-hot Encoding）：**为每类创建二元列──色 =红/蓝/绿变成是_红、是_蓝、是_绿 三列──它适合低基数特征,但类多时会导致维度膨胀──

**标签编码（Label Encoding）：**将每个类型映射为整数:红=0,蓝=1,绿=2――这将引入虚假顺序,模型可能认为绿 >蓝 >红――只适合单个取值分的树模型――

**目标编码（Target Encoding）：**必须仅基于训练数据计算,再应用于测试数据.

### 文本特征(文字特征)

**计数向量化器（Count Vectorizer）：**统计每个词在文档中出现的次数──猫坐在床变为 {the: 2, cat: 1, sat: 1, on: 1, mat: 1}──

**词频–逆文档频率（Term Frequency-Inverse Document Frequency，TF-IDF）：**根据词在文档集合中独特程度赋权──等常见词权重低,稀有和有区别的词权重高──

```math
\begin{aligned}
\text{TF}(\text{word}, \text{doc}) &= \frac{\text{count(word in doc)}}{\text{total words in doc}} \\
\text{IDF}(\text{word}) &= \log \frac{\text{total docs}}{\text{docs containing word}} \\
\text{TF-IDF} &= \text{TF} \cdot \text{IDF}
\end{aligned}
```

### 缺失值 (缺失值)

实际数据会有缺陷.

- **删除行**仅缺少随时采用
- **均值/中位数插补（Mean/Median Imputation）**简单,能保持特征的中心位置,但会缩小方差并把所有填充值堆放在一个顶峰上,从而改变分布形状
- **众数插补（Mode Imputation）**类型特征:
- **指示列（Indicator Column）**由于数据缺失本身可能带来信息
- **前向/后向填充（Forward/Backward Fill）**用于时间序列数据

### 特征交互 (特征互动)

有时存在组合中. 单独的身高和体重不如.$\text{BMI} = \text{weight} / \text{height}^2$有预测力――特征互动会增加特征空间,因此应利用领域知识选择合适的组合――

### 特征选择(特征选择)

没有关键的特征增加噪音和训练时间,也可能引发过适应.

**过滤式方法（Filter Methods，建模前）：**
- 相关性:移除高度相关的冗余特征
- 互信息(互信息):衡量获知某种特征后,目标不确定性减少多少
- 方差值(变量门):移除几乎不变的特征

**包裹式方法（Wrapper Methods，基于模型）：**
- :将无关特征的权重压到恰好为零
- 递归特征消除(复发特征消除):训练、移除最不重要特征,再重复

**为什么选择很重要：**只有10个好特征的模型,通常比10个好特征和90个噪音特征的模型更好.

```figure
feature-scaling
```

## 动手实现(建立它)

### 第1步:从零实现数值变换 (从零实现数值变换)

```python
import math


def min_max_scale(values):
    min_val = min(values)
    max_val = max(values)
    if max_val == min_val:
        return [0.0] * len(values)
    return [(v - min_val) / (max_val - min_val) for v in values]


def standardize(values):
    n = len(values)
    mean = sum(values) / n
    variance = sum((v - mean) ** 2 for v in values) / n
    std = math.sqrt(variance) if variance > 0 else 1.0
    return [(v - mean) / std for v in values]


def log_transform(values):
    return [math.log(v + 1) for v in values]


def bin_values(values, n_bins=5):
    min_val = min(values)
    max_val = max(values)
    bin_width = (max_val - min_val) / n_bins
    if bin_width == 0:
        return [0] * len(values)
    result = []
    for v in values:
        bin_idx = int((v - min_val) / bin_width)
        bin_idx = min(bin_idx, n_bins - 1)
        result.append(bin_idx)
    return result


def polynomial_features(row, degree=2):
    n = len(row)
    result = list(row)
    if degree >= 2:
        for i in range(n):
            result.append(row[i] ** 2)
        for i in range(n):
            for j in range(i + 1, n):
                result.append(row[i] * row[j])
    return result
```

### 第2步:从零实现类别编码 (从零实现类别编码)

```python
def one_hot_encode(values):
    categories = sorted(set(values))
    cat_to_idx = {cat: i for i, cat in enumerate(categories)}
    n_cats = len(categories)

    encoded = []
    for v in values:
        row = [0] * n_cats
        row[cat_to_idx[v]] = 1
        encoded.append(row)

    return encoded, categories


def label_encode(values):
    categories = sorted(set(values))
    cat_to_int = {cat: i for i, cat in enumerate(categories)}
    return [cat_to_int[v] for v in values], cat_to_int


def target_encode(feature_values, target_values, smoothing=10):
    global_mean = sum(target_values) / len(target_values)

    category_stats = {}
    for feat, target in zip(feature_values, target_values):
        if feat not in category_stats:
            category_stats[feat] = {"sum": 0.0, "count": 0}
        category_stats[feat]["sum"] += target
        category_stats[feat]["count"] += 1

    encoding = {}
    for cat, stats in category_stats.items():
        cat_mean = stats["sum"] / stats["count"]
        weight = stats["count"] / (stats["count"] + smoothing)
        encoding[cat] = weight * cat_mean + (1 - weight) * global_mean

    return [encoding[v] for v in feature_values], encoding
```

### 第3步:从零实现文本特征 (从零实现文本特征)

```python
def count_vectorize(documents):
    vocab = {}
    idx = 0
    for doc in documents:
        for word in doc.lower().split():
            if word not in vocab:
                vocab[word] = idx
                idx += 1

    vectors = []
    for doc in documents:
        vec = [0] * len(vocab)
        for word in doc.lower().split():
            vec[vocab[word]] += 1
        vectors.append(vec)

    return vectors, vocab


def tfidf(documents):
    n_docs = len(documents)

    vocab = {}
    idx = 0
    for doc in documents:
        for word in doc.lower().split():
            if word not in vocab:
                vocab[word] = idx
                idx += 1

    doc_freq = {}
    for doc in documents:
        seen = set()
        for word in doc.lower().split():
            if word not in seen:
                doc_freq[word] = doc_freq.get(word, 0) + 1
                seen.add(word)

    vectors = []
    for doc in documents:
        words = doc.lower().split()
        word_count = len(words)
        tf_map = {}
        for word in words:
            tf_map[word] = tf_map.get(word, 0) + 1

        vec = [0.0] * len(vocab)
        for word, count in tf_map.items():
            tf = count / word_count
            idf = math.log(n_docs / doc_freq[word])
            vec[vocab[word]] = tf * idf
        vectors.append(vec)

    return vectors, vocab
```

### 第4步:从零实现缺失值插补(从零开始错失值归因)

```python
def impute_mean(values):
    present = [v for v in values if v is not None]
    if not present:
        return [0.0] * len(values), 0.0
    mean = sum(present) / len(present)
    return [v if v is not None else mean for v in values], mean


def impute_median(values):
    present = sorted(v for v in values if v is not None)
    if not present:
        return [0.0] * len(values), 0.0
    n = len(present)
    if n % 2 == 0:
        median = (present[n // 2 - 1] + present[n // 2]) / 2
    else:
        median = present[n // 2]
    return [v if v is not None else median for v in values], median


def impute_mode(values):
    present = [v for v in values if v is not None]
    if not present:
        return values, None
    counts = {}
    for v in present:
        counts[v] = counts.get(v, 0) + 1
    mode = max(counts, key=counts.get)
    return [v if v is not None else mode for v in values], mode


def add_missing_indicator(values):
    return [0 if v is not None else 1 for v in values]
```

### 第五步:从零实现特征选择 (从零实现特征选择)

```python
def correlation(x, y):
    n = len(x)
    mean_x = sum(x) / n
    mean_y = sum(y) / n
    cov = sum((xi - mean_x) * (yi - mean_y) for xi, yi in zip(x, y)) / n
    std_x = math.sqrt(sum((xi - mean_x) ** 2 for xi in x) / n)
    std_y = math.sqrt(sum((yi - mean_y) ** 2 for yi in y) / n)
    if std_x == 0 or std_y == 0:
        return 0.0
    return cov / (std_x * std_y)


def mutual_information(feature, target, n_bins=10):
    feat_min = min(feature)
    feat_max = max(feature)
    bin_width = (feat_max - feat_min) / n_bins if feat_max != feat_min else 1.0
    feat_binned = [
        min(int((f - feat_min) / bin_width), n_bins - 1) for f in feature
    ]

    n = len(feature)
    target_classes = sorted(set(target))

    feat_bins = sorted(set(feat_binned))
    p_feat = {}
    for b in feat_bins:
        p_feat[b] = feat_binned.count(b) / n

    p_target = {}
    for t in target_classes:
        p_target[t] = target.count(t) / n

    mi = 0.0
    for b in feat_bins:
        for t in target_classes:
            joint_count = sum(
                1 for fb, tv in zip(feat_binned, target) if fb == b and tv == t
            )
            p_joint = joint_count / n
            if p_joint > 0:
                mi += p_joint * math.log(p_joint / (p_feat[b] * p_target[t]))

    return mi


def variance_threshold(features, threshold=0.01):
    n_features = len(features[0])
    n_samples = len(features)
    selected = []

    for j in range(n_features):
        col = [features[i][j] for i in range(n_samples)]
        mean = sum(col) / n_samples
        var = sum((v - mean) ** 2 for v in col) / n_samples
        if var >= threshold:
            selected.append(j)

    return selected


def remove_correlated(features, threshold=0.9):
    n_features = len(features[0])
    n_samples = len(features)

    to_remove = set()
    for i in range(n_features):
        if i in to_remove:
            continue
        col_i = [features[r][i] for r in range(n_samples)]
        for j in range(i + 1, n_features):
            if j in to_remove:
                continue
            col_j = [features[r][j] for r in range(n_samples)]
            corr = abs(correlation(col_i, col_j))
            if corr >= threshold:
                to_remove.add(j)

    return [i for i in range(n_features) if i not in to_remove]
```

### 第6步:完整流水线与演示

```python
import random


def make_housing_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        sqft = random.uniform(500, 5000)
        bedrooms = random.choice([1, 2, 3, 4, 5])
        age = random.uniform(0, 50)
        neighborhood = random.choice(["downtown", "suburbs", "rural"])
        has_pool = random.choice([True, False])

        sqft_with_missing = sqft if random.random() > 0.05 else None
        age_with_missing = age if random.random() > 0.08 else None

        price = (
            50 * sqft
            + 20000 * bedrooms
            - 1000 * age
            + (50000 if neighborhood == "downtown" else 10000 if neighborhood == "suburbs" else 0)
            + (15000 if has_pool else 0)
            + random.gauss(0, 20000)
        )

        data.append({
            "sqft": sqft_with_missing,
            "bedrooms": bedrooms,
            "age": age_with_missing,
            "neighborhood": neighborhood,
            "has_pool": has_pool,
            "price": price,
        })
    return data


if __name__ == "__main__":
    data = make_housing_data(200)

    print("=== Raw Data Sample ===")
    for row in data[:3]:
        print(f"  {row}")

    sqft_raw = [d["sqft"] for d in data]
    age_raw = [d["age"] for d in data]
    prices = [d["price"] for d in data]

    print("\n=== Missing Value Handling ===")
    sqft_missing = sum(1 for v in sqft_raw if v is None)
    age_missing = sum(1 for v in age_raw if v is None)
    print(f"  sqft missing: {sqft_missing}/{len(sqft_raw)}")
    print(f"  age missing: {age_missing}/{len(age_raw)}")

    sqft_indicator = add_missing_indicator(sqft_raw)
    age_indicator = add_missing_indicator(age_raw)
    sqft_imputed, sqft_fill = impute_median(sqft_raw)
    age_imputed, age_fill = impute_mean(age_raw)
    print(f"  sqft filled with median: {sqft_fill:.0f}")
    print(f"  age filled with mean: {age_fill:.1f}")

    print("\n=== Numerical Transforms ===")
    sqft_scaled = standardize(sqft_imputed)
    age_scaled = min_max_scale(age_imputed)
    sqft_log = log_transform(sqft_imputed)
    age_binned = bin_values(age_imputed, n_bins=5)
    print(f"  sqft standardized: mean={sum(sqft_scaled)/len(sqft_scaled):.4f}, std={math.sqrt(sum(v**2 for v in sqft_scaled)/len(sqft_scaled)):.4f}")
    print(f"  age min-max: [{min(age_scaled):.2f}, {max(age_scaled):.2f}]")
    print(f"  age bins: {sorted(set(age_binned))}")

    print("\n=== Categorical Encoding ===")
    neighborhoods = [d["neighborhood"] for d in data]

    ohe, ohe_cats = one_hot_encode(neighborhoods)
    print(f"  One-hot categories: {ohe_cats}")
    print(f"  Sample encoding: {neighborhoods[0]} -> {ohe[0]}")

    le, le_map = label_encode(neighborhoods)
    print(f"  Label encoding map: {le_map}")

    te, te_map = target_encode(neighborhoods, prices, smoothing=10)
    print(f"  Target encoding: {({k: round(v) for k, v in te_map.items()})}")

    print("\n=== Text Features ===")
    descriptions = [
        "large modern house with pool",
        "small cozy cottage near downtown",
        "spacious family home with large yard",
        "modern apartment downtown with view",
        "rustic cabin in rural area",
    ]
    cv, cv_vocab = count_vectorize(descriptions)
    print(f"  Vocabulary size: {len(cv_vocab)}")
    print(f"  Doc 0 non-zero features: {sum(1 for v in cv[0] if v > 0)}")

    tf, tf_vocab = tfidf(descriptions)
    print(f"  TF-IDF vocabulary size: {len(tf_vocab)}")
    top_words = sorted(tf_vocab.keys(), key=lambda w: tf[0][tf_vocab[w]], reverse=True)[:3]
    print(f"  Doc 0 top TF-IDF words: {top_words}")

    print("\n=== Polynomial Features ===")
    sample_row = [sqft_scaled[0], age_scaled[0]]
    poly = polynomial_features(sample_row, degree=2)
    print(f"  Input: {[round(v, 4) for v in sample_row]}")
    print(f"  Polynomial: {[round(v, 4) for v in poly]}")
    print(f"  Features: [x1, x2, x1^2, x2^2, x1*x2]")

    print("\n=== Feature Selection ===")
    feature_matrix = [
        [sqft_scaled[i], age_scaled[i], float(sqft_indicator[i]), float(age_indicator[i])]
        + ohe[i]
        for i in range(len(data))
    ]

    print(f"  Total features: {len(feature_matrix[0])}")

    surviving_var = variance_threshold(feature_matrix, threshold=0.01)
    print(f"  After variance threshold (0.01): {len(surviving_var)} features kept")

    surviving_corr = remove_correlated(feature_matrix, threshold=0.9)
    print(f"  After correlation filter (0.9): {len(surviving_corr)} features kept")

    binary_prices = [1 if p > sum(prices) / len(prices) else 0 for p in prices]
    print("\n  Mutual information with target:")
    feature_names = ["sqft", "age", "sqft_missing", "age_missing"] + [f"neigh_{c}" for c in ohe_cats]
    for j in range(len(feature_matrix[0])):
        col = [feature_matrix[i][j] for i in range(len(feature_matrix))]
        mi = mutual_information(col, binary_prices, n_bins=10)
        print(f"    {feature_names[j]}: MI={mi:.4f}")

    print("\n  Correlation with price:")
    for j in range(len(feature_matrix[0])):
        col = [feature_matrix[i][j] for i in range(len(feature_matrix))]
        corr = correlation(col, prices)
        print(f"    {feature_names[j]}: r={corr:.4f}")
```

## 实际应用 (使用它)

通过使用小程序学习,可以将这些变化组合为流水线:

```python
from sklearn.preprocessing import StandardScaler, OneHotEncoder, PolynomialFeatures
from sklearn.impute import SimpleImputer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.feature_selection import mutual_info_classif, VarianceThreshold
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline

numeric_pipe = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler()),
])

categorical_pipe = Pipeline([
    ("encoder", OneHotEncoder(sparse_output=False)),
])

preprocessor = ColumnTransformer([
    ("num", numeric_pipe, ["sqft", "age"]),
    ("cat", categorical_pipe, ["neighborhood"]),
])
```

从零实现的版本确实显示每个变化发生了什么.库版本增加了边界情况处理,稀疏矩阵支持和流水线组合,但数学原理相同.

## 交付成果(发送它)

本课产出:
- `outputs/prompt-feature-engineer.md`提示:从原始数据系统开展特征工程的提示词

## 练习(练习)

1. 在数值变化中加入稳健缩放 (Rust Scaling),使用中位数和四分位距离取代平均值与标准差距.
2. 实现留一法目标编码:为每行计算目标平均值,排除该行自身的目标值.
3. 构建结合方差值,相关性过和互信息排序的自动特征选择流水线――应用于房屋数据集,使用简单的线性归归结比较全部特征与选择后特征的模型性能――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 特征工程（Feature Engineering） | “创建新列” | 将原始数据转换成向模型揭示模式的表示 |
| 标准化（Standardization） | “让它正常” | 减去均值并除以标准差，使特征 mean=0 且 std=1 |
| 独热编码（One-hot Encoding） | “创建哑变量” | 每个类别创建一个二元列，每行恰好有一列为 1 |
| 目标编码（Target Encoding） | “用答案编码” | 将各类别替换为该类别的目标均值，并用平滑防止过拟合 |
| TF-IDF | “高级词频计数” | 词频乘以逆文档频率，根据词在语料库中的区分力赋权 |
| 插补（Imputation） | “填空” | 用估计值替换缺失值，如均值、中位数、众数或模型预测值 |
| 特征选择（Feature Selection） | “丢掉坏列” | 移除增加噪声或冗余的特征，只保留携带目标信号的特征 |
| 互信息（Mutual Information） | “一件事能告诉你多少关于另一件事的信息” | 衡量观察变量 X 后，变量 Y 的不确定性减少多少 |
| 数据泄漏（Data Leakage） | “无意中作弊” | 训练时使用预测时不可获得的信息，产生虚假乐观的结果 |

## 延伸阅读(进一步阅读)

- [特征工程与选择（Feature Engineering and Selection，Max Kuhn 与 Kjell Johnson）](http://www.feat.engineering/)简介: 工程的特征
- [scikit-learn 预处理指南（Preprocessing Guide）](https://scikit-learn.org/stable/modules/preprocessing.html)实用参考:各种标准变化
- [正确进行目标编码（Target Encoding Done Right，Micci-Barreca，2001）](https://dl.acm.org/doi/10.1145/507533.507538)带平滑的目标编码原始论文
