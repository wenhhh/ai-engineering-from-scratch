# ویژگی های مهندسی و انتخاب)

> يه ویژگی خوب براي بيشترين اطلاعات

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（机器学习统计学、线性代数），阶段 2 第 1–7 课
**Time:** ~90 分钟

## 学习目标 (هدف های یادگیری)

- 实现数值变换(标准化、最小最大缩放、对数变换、分箱), توضیح موقعیت های مناسب خود
- برای طبقه بندی ویژگی های ساخت کد تکفیری, کد برچسب و کد هدف, شناسایی خطر انتشار داده در کد هدف
- از صفر ساخت TF-IDF به اندازه گیریگر، توضیح دهید که چرا در متن طبقه بندی بهتر از اصل کلمه است
- استفاده از ویژگی های انتخاب (فوارق، ارتباط، اطلاعات) کاهش ابعاد

## 问题(مشکل)

شما یک مجموعه داده دارید، الگوریتم را انتخاب کرده اید و آموزش داده اید، نتیجه ساده است.

سپس کسی داده های اولیه را به ویژگی های بهتری تبدیل می کند، بازگشت منطقی ساده به شکست شما در درجه بندی و افزایش مدل های یکپارچه شده است.

این حالت اغلب اتفاق می افتد. در یادگیری ماشین کلاسیک، داده ها مهم تر از الگوریتم انتخاب هستند. هر چه که دستگاه یادگیری پیچیده باشد، با استفاده از مدل های خانه ی ساخت و ساز و تعداد اتاق خواب، بهتر از استفاده از مدل های ساده است.

ویژگی های مهندسی (Feature Engineering) را به نمایش آسان ترین مدل ها تبدیل می کند. ویژگی های انتخاب (Feature Selection) را از دست می دهند.

## مفهوم

### 特征流水线 (خط لوله ویژگی)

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

### 数值特征(خصائص عددی)

ارزش اولیه بسیار کمی می تواند به طور مستقیم برای استفاده از مدل باشد.

**缩放（Scaling）：**将特征放到相同范围,使基于距离的算法(K-Means、KNN、SVM) برابری بر روی تمام ویژگی ها باشد.

**对数变换（Log Transform）：**压缩右偏分布,如收入、人口、词数,并将乘法关系变为加法关系

**分箱（Binning）：**در حال حاضر، این ویژگی ها و روابط هدف غیر خطی هستند اما در حال حاضر در حال حاضر در حال درجه بندی مفید است، مانند گروه سن.

**多项式特征（Polynomial Features）：**创建 $x^2$$x^3$$x_1 x_2$                                                                                                                                                                                                                                                              

### 类别特征(خصائص دسته بندی)

مدل نیاز به مقدار، کلاس نیاز به کد بندی

**独热编码（One-hot Encoding）：**برای هر دسته ایجاد کنید دو دسته بندی. رنگ = قرمز/ آبی/ سبز تبدیل به قرمز. آبی است. سبز است. سه دسته بندی مناسب برای ویژگی های پایین است. اما دسته بندی های مختلف باعث افزایش طول می شوند.

**标签编码（Label Encoding）：**به هر دسته از نقشه ها برای عدد کامل: قرمز=0، آبی=1, سبز=2... این امر به ترتیب فرضی وارد می شود، مدل ممکن است به نظر برسد سبز > آبی > قرمز... فقط متناسب با الگوی درخت جداگانه است.

**目标编码（Target Encoding）：**با استفاده از متغیرهای هدف متوسط برای انواع جایگزین این دسته بندی. این کار موثر اما خطرناک است. خطر انتشار داده ها بالا است.

### 文本特征(صفات متن)

**计数向量化器（Count Vectorizer）：**统计每个词在文档中出现的次数──猫坐在床上变为 {the: 2, cat: 1, sat: 1, on: 1, mat: 1}──

**词频–逆文档频率（Term Frequency-Inverse Document Frequency，TF-IDF）：**根据词在文档集合中的独特程度赋权──等常见词权重低,稀有和有区分力的词权重高──

```math
\begin{aligned}
\text{TF}(\text{word}, \text{doc}) &= \frac{\text{count(word in doc)}}{\text{total words in doc}} \\
\text{IDF}(\text{word}) &= \log \frac{\text{total docs}}{\text{docs containing word}} \\
\text{TF-IDF} &= \text{TF} \cdot \text{IDF}
\end{aligned}
```

### 缺失值 ((قيمت های گمشده)

در واقع داده ها شکاف دارند.

- **删除行**فقط در زمان عدم وجود و در زمان استفاده
- **均值/中位数插补（Mean/Median Imputation）**: ساده، می تواند موقعیت مرکزی ویژگی را حفظ کند، اما می تواند تفاوت های کوچک را کاهش دهد و تمام مقدار پر شده را در یک نقطه قرار دهد تا شکل توزیع را تغییر دهد
- **众数插补（Mode Imputation）**: برای دسته بندی ویژگی ها
- **指示列（Indicator Column）**:插补前添加二元列was_this_missing── این واقعیت که داده ها از دست رفته است می تواند اطلاعات را به خود ببرد
- **前向/后向填充（Forward/Backward Fill）**: برای زمان و زمان

### ویژگی های تعامل

بعضی اوقات رابطه در ترکیب وجود دارد.$\text{BMI} = \text{weight} / \text{height}^2$وجود دارد قدرت پیش بینی. ویژگی های تعامل به طور فزاینده ای فضای ویژگی را گسترش می دهد. بنابراین باید از دانش زمینه انتخاب مناسب را استفاده کنیم.

### 特征选择(انتخاب ویژگی)

ویژگی های زیاد و بهتر نیست.

**过滤式方法（Filter Methods，建模前）：**
- ارتباط: از بین بردن ویژگی های اضافی که به شدت با یکدیگر مرتبط هستند
- 互信息(معلومات متقابل): اندازه گیری به دست آوردن یک ویژگی پس از، هدف عدم اطمینان کاهش می یابد
- 方差值(حاشیه تغییرات): حذف ویژگی های تقریباً تغییر نمی کند

**包裹式方法（Wrapper Methods，基于模型）：**
- L1 正则化(لاسو): خواهد بود بدون توجه به ویژگی های وزن فشار به واقع برای صفر
- 递归特征消除(بازدیدی ویژگی حذف): آموزش、移除最不重要特征,再重复

**为什么选择很重要：**مدل هایی که تنها ۱۰ ویژگی خوب دارند، معمولاً بهتر از مدل هایی که ۱۰ ویژگی خوب و ۹۰ ویژگی شور دارند.

```figure
feature-scaling
```

## 动手实现(بنیادش کنید)

### 第 1 步: از صفر实现数值变换(تحول عددی از صفر)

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

### 第2 步: از صفر实现类别编码(کد دسته بندی از ابتدا)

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

### 第3 步: از零实现文本特征(صفحه های متن از ابتدا)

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

### 第4 步: از零实现缺失值插补(بایدار بودن ارزش از ابتدا)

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

### 第5 步: از零实现特征选择(انتخاب ویژگی ها از ابتدا)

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

### 第6 步:完整流水线与演示(مجموعه کامل و نمایش)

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

## 实际应用(استفاده کنید)

با استفاده از سکیت-لرن، می توان این تغییرات را به طور مستقیم به طور مستقیم تغییر داد:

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

از نسخه ی صفر به طور دقیق نشان می دهد که هر تغییر در داخل چه اتفاقی افتاده است. نسخه ی جدید به صورت محدودیتی افزایش می دهد.

## 交付成果(باده اش)

本课产 出:
- `outputs/prompt-feature-engineer.md`: از سیستم داده اولیه برای انجام ویژگی های ساخت

## تمرینات

1. در تغییر ارقام شامل استقرار و تراکم است (Rust Scaling) ، با استفاده از میانگین و چهار نقطه فاصله جایگزین متوسط و استاندارد تفاوت. در شامل اعداد از نوع بسیار غیر معمول با استاندارد تراکم مقایسه.
2. 实现留一法目标编码(Leave-one-out Target Encoding): برای هر خط محاسبه هدف متوسط، حذف در این خط خود از هدف ارزش.
3.  ساخت ترکیب تفاوت  ارزش  ارتباط  و ترتیب اطلاعات متقابل ویژگی های خودکار انتخاب جریان آب  برای مجموعه داده های خانه، با مقایسه ساده یوری بازگشت تمام ویژگی ها با عملکرد مدل ویژگی های پس از انتخاب 

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [特征工程与选择（Feature Engineering and Selection，Max Kuhn 与 Kjell Johnson）](http://www.feat.engineering/): جامع معرفی ویژگی های پروژه
- [scikit-learn 预处理指南（Preprocessing Guide）](https://scikit-learn.org/stable/modules/preprocessing.html): انواع معیارهای تغییر
- [正确进行目标编码（Target Encoding Done Right，Micci-Barreca，2001）](https://dl.acm.org/doi/10.1145/507533.507538):带平滑的目标编码 اصلی مقاله
