# 特征选择(انتخاب ویژگی)

> ویژگی ها نه بیشتر بهتر، بلکه انتخاب به استعداد بهتر است.

**Type:** Build
**Language:**پیتون
**Prerequisites:** 第 2 阶段，第 01–09 课、08 课：特征工程（Feature Engineering）
**Time:** 约 75 分钟

## 学习目标 (هدف های یادگیری)

- از صفر تحقق 法 (فلتری روش ها، تفاوت  ارزش ها، اطلاعات با یکدیگر)  بسته بندی روش ها، RFE) و درمی اندازید روش ها، L1  اهمیت درخت) ، و در تمرین تکمیل
- توضیح اطلاعات متقابل چرا می توان ویژگی های غیرمطری از خروجی مرتبط را شناسایی کرد
- مقایسه L1 正则化 (嵌入式选择) با RFE (包装式选择) ، ارزیابی محاسبه هزینه وزن
-  ساخت مجموعه ی چند روش ویژگی های انتخاب جریان آب، نشان دادن بهبود عمومی سازی در داده های باقی مانده

## 问题(مشکل)

شما 500 ویژگی دارید. مدل به سرعت آموزش می دهد. هیچ کس نمی تواند توضیح دهد که چه چیزی آموخته است. شما می خواهید با افزایش ویژگی ها عملکرد را بهبود بخشید.

این است که در طول طول و عرض، حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم، و حجم و حجم و حجم، و حجم و حجم و حجم، و حجم و حجم و حجم، و حجم و حجم و حجم، و حجم و حجم و حجم و حجم، و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار و مقدار را می یابد.

ویژگی انتخاب این است که: از بین بردن صداها، حذف تخلفات، حفظ ویژگی های واقعی که اطلاعات هدف را به همراه دارد. نتیجه آموزش سریع تر، گسترش بهتر است.

هدف استفاده از تمام اطلاعات موجود نیست، بلکه استفاده از اطلاعات درست است.

## 核心概念 (تصوری)

### 特征选择的三类方法 (۳ دسته از انتخاب ویژگی)

هر نوع روش انتخاب ویژگی ها به سه دسته زیر تعلق دارد:

```mermaid
flowchart TD
    A[特征选择方法] --> B[过滤法]
    A --> C[包装法]
    A --> D[嵌入法]

    B --> B1["方差阈值"]
    B --> B2["互信息"]
    B --> B3["卡方检验"]
    B --> B4["相关性过滤"]

    C --> C1["递归特征消除"]
    C --> C2["前向选择"]
    C --> C3["后向消除"]

    D --> D1["L1 / Lasso 正则化"]
    D --> D2["基于树的重要性"]
    D --> D3["弹性网络"]
```

**过滤法（Filter Methods）**با استفاده از آمار، هر ویژگی را ارزیابی کنید، از مدل استفاده نکنید.

**包装法（Wrapper Methods）**通过 آموزش مدل ارزیابی ویژگی های مجموعه، با عملکرد مدل به عنوان امتیاز. نتایج بهتر است، اما نیاز به چندین بار آموزش مجدد، هزینه بالا است.

**嵌入法（Embedded Methods）**در فرآیند آموزش مدل، انتخاب ویژگی ها L1 به طور رسمی وزن را به صفر فشار می دهد، درخت تصمیم گیری بر اساس مفیدترین ویژگی تقسیم می شود انتخاب در طول زمان طراحی اتفاق می افتد نه در مراحل جداگانه.

### 方差值 (درخدمت تغییرات)

ساده ترین روش: اگر یک ویژگی در نمونه های مختلف تقریباً تغییر نکند، تقریباً اطلاعات زیادی ندارد.

◊ به یک ویژگی توجه کنید که 999 نمونه از 1000 نمونه در 0.0 قرار دارند، تفاوت نزدیک به صفر است.

```math
\text{variance}(x) = \text{mean}\bigl((x - \text{mean}(x))^2\bigr)
```

 تنظیم  ارزش، به عنوان مثال 0.01، حذف کردن از ویژگی های کمتر از این ارزش است.

适用时机: در پیش از سایر روش ها به عنوان پیش پردازش، تقریباً به طور کم هزینه، ویژگی های بی فایده ای آشکار را پیدا می کنید.

حدود: ویژگی های بلند و بلند هنوز ممکن است صدای خالص باشد.

### 互信息(معلومات متقابل)

互信息衡知道特征 $X$                   $Y$عدم قطعیت خیلی کم شده

```math
I(X; Y) = \sum_x \sum_y p(x, y) \cdot \log \frac{p(x, y)}{p(x) \cdot p(y)}
```

اگه$X$با$Y$استقلال$p(x, y) = p(x) \cdot p(y)$, برای عدد موارد برای صفر$I(X; Y) = 0$$X$ ارائه شده $Y$اطلاعات بیشتر، اطلاعات بیشتر...

در مقایسه با ارتباط، مزایای کلیدی این است که می توان روابط غیر خطی را درک کرد. ارتباط ویژگی ها و اهداف ممکن است صفر باشد، اما اگر رابطه دوگانه یا دورانه باشد، اطلاعات متقابل هنوز هم بسیار بالا است.

连续特征先分箱离散化,即基于直方图估计――箱数影响估计: اطلاعات بسیار کمی از دست می دهند,噪声 بسیار زیاد٬$\sqrt{n}$قانون استرجز$1 + \log_2 n$)

```mermaid
flowchart LR
    A[特征 X] --> B[离散化分箱]
    B --> C["计算联合分布 p(x,y)"]
    C --> D["计算 MI = sum p(x,y) * log(p(x,y) / p(x)p(y))"]
    D --> E["按互信息得分排序特征"]
    E --> F[选择前 K 个]
```

### 递归特征消除 ((تطهیر ویژگی تکراری،RFE)

RFE یک روش بسته بندی است، استفاده از ویژگی های خود مدل اهمیت:

1. با تمام ویژگی های مدل آموزش
2. 按重要性排序,线性模型使用系数,树使用不纯度下降
3. حذف یکی یا چند ویژگی مهم
4. 重复، تا اینکه ویژگی های تعداد هدف باقی مانده

```mermaid
flowchart TD
    A["开始：全部 N 个特征"] --> B["训练模型"]
    B --> C["按特征重要性排序"]
    C --> D["移除最不重要的特征"]
    D --> E{"特征数 == 目标数量？"}
    E -->|否| B
    E -->|是| F["返回选中特征"]
```

模型 در عین حال تمام ویژگی های باقیمانده را می بیند، بنابراین RFE 能考虑特征交互―― حذف یک ویژگی اهمیت تغییر دیگر ویژگی ها را تغییر می دهد، که آن را از طریق over法 کاملا بیشتر می کند.

代价是训练模型 $N - \text{target}$بعدی٬٬ اگر 500 ویژگی وجود داشته باشد، هدف حفظ 10 ویژگی است، باید 490 بار تمرین کنید٬٬ برای مدل گران قیمت، این بسیار کند٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬

### L1 / لاسو 正则化(L1 / لاسو تنظیم)

L1 رسم گرایی خواهد شد وزن مطلق ارزش و اضافه کردن از دست دادن تابع:

```math
\text{loss} = \text{prediction\_error} + \alpha \cdot \sum \lvert w_i \rvert
```

الفا  کنترل ویژگی های برش شدت٬ الفا 越高,越多权重会精确变为零٬

چرا به طور تصادفی به طور صفر؟L1 惩罚 در فضای وزن شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری  شکل گیری   شکل گیری   شکل گیری   شکل گیری    شکل گیری                                                                                                               

این یک انتخاب ویژگی های داخلی است: مدل در تمرین یاد می گیرد که چه ویژگی هایی را نادیده بگیرد، ویژگی های صفر وزن در واقع حذف می شوند.

优点: فقط یک بار تمرین کنید، قادر به پردازش ویژگی های مرتبط، انتخاب کنید و سایر موارد را به صفر اختصاص دهید، اکثر مدل های线性 از پشتیبانی های داخلی خود را به دست می آورند.

محدودیت: فقط برای مدل های خطی قابل استفاده است، اهمیت ویژگی های غیر خطی را نمی توان درک کرد.

### 基于树的特征重要性 (بایدار ویژگی مبتنی بر درخت)

 تصمیم گیری درخت و انبوه، مانند随机森林、梯度升升,天然能对特征排序──每次分裂降低不纯度(不纯度),分类使用基尼不纯度或,归归使用方差──带来更大不纯度降低特征更重要──

برای شامل$T$درختان جنگل:

```math
\text{importance}(\text{feature}_j) = \frac{1}{T} \sum_{\text{all trees}} \; \sum_{\text{all nodes splitting on } \text{feature}_j} (\text{n\_samples} \cdot \text{impurity\_decrease})
```

این برای هر ویژگی ارائه می دهد اهمیت یکپارچه سازی امتیاز، به طور خودکار پردازش غیر خطی روابط با تعامل ویژگی.

توجه: توجه به درخت دارای ویژگی های بسیار متفاوت است، یعنی: تعداد بالا، ویژگی های بالا.

### 置换重要性(مهمت تغییر)

روش های بی ربط با مدل:

1. 训练模型,记录验证数据上的基线性能
2. برای هر ویژگی به طور تصادفی ارزش، عملکرد اندازه گیری کاهش می یابد
3. 下降越大, ویژگی های مهم

打乱特征不影响性能,说明模型不依赖于它;性能崩,则说明它至关重要.

اهمیت تغییر جهت از انحرافات اساسی در اهمیت درخت جلوگیری می کند، اما سرعت آهسته: هر ویژگی باید یک بار کامل ارزیابی شود و برای دستیابی به نتایج ثابت چندین بار تکرار شود.

### 方法对照表( جدول مقایسه)

| 方法 | 类型 | 速度 | 非线性 | 特征交互 |
|--------|------|-------|-----------|---------------------|
| 方差阈值（Variance Threshold） | 过滤法 | 很快 | 否 | 否 |
| 互信息（Mutual Information） | 过滤法 | 快 | 是 | 否 |
| 相关性过滤（Correlation Filter） | 过滤法 | 快 | 否 | 否 |
| 递归特征消除（RFE） | 包装法 | 慢 | 取决于模型 | 是 |
| L1 / Lasso | 嵌入法 | 快 | 否，仅线性 | 否 |
| 树重要性（Tree Importance） | 嵌入法 | 中等 | 是 | 是 |
| 置换重要性（Permutation Importance） | 与模型无关 | 慢 | 是 | 是 |

### 决策流程图(خطای جریان تصمیم گیری)

```mermaid
flowchart TD
    A[开始：特征选择] --> B{有多少特征？}
    B -->|"< 50"| C["从方差阈值 + 互信息开始"]
    B -->|"50-500"| D["先方差阈值，再 L1 或树重要性"]
    B -->|"> 500"| E["先方差阈值，再互信息过滤，对剩余特征运行 RFE"]

    C --> F{使用线性模型？}
    D --> F
    E --> F

    F -->|是| G["用 L1 正则化完成最终选择"]
    F -->|否：树模型| H["树重要性 + 置换重要性"]
    F -->|否：其他模型| I["用你的模型执行 RFE"]

    G --> J[验证：比较选中特征与全部特征]
    H --> J
    I --> J

    J --> K{性能改善了吗？}
    K -->|是| L["使用选中特征交付"]
    K -->|否| M["尝试其他方法或保留全部特征"]
```

```figure
f3-feature-prune
```

## 动手实现(بنیادش کنید)

### 第 1 步:生成特征结构已知的合成数据(تولید داده های مصنوعی با ساختار ویژگی های شناخته شده)

```python
import numpy as np


def make_feature_selection_data(n_samples=500, seed=42):
    rng = np.random.RandomState(seed)

    x1 = rng.randn(n_samples)
    x2 = rng.randn(n_samples)
    x3 = rng.randn(n_samples)
    x4 = x1 + 0.1 * rng.randn(n_samples)
    x5 = x2 + 0.1 * rng.randn(n_samples)

    informative = np.column_stack([x1, x2, x3, x4, x5])

    correlated = np.column_stack([
        x1 * 0.9 + 0.1 * rng.randn(n_samples),
        x2 * 0.8 + 0.2 * rng.randn(n_samples),
        x3 * 0.7 + 0.3 * rng.randn(n_samples),
        x1 * 0.5 + x2 * 0.5 + 0.1 * rng.randn(n_samples),
        x2 * 0.6 + x3 * 0.4 + 0.1 * rng.randn(n_samples),
    ])

    noise = rng.randn(n_samples, 10) * 0.5

    X = np.hstack([informative, correlated, noise])
    y = (2 * x1 - 1.5 * x2 + x3 + 0.5 * rng.randn(n_samples) > 0).astype(int)

    feature_names = (
        [f"info_{i}" for i in range(5)]
        + [f"corr_{i}" for i in range(5)]
        + [f"noise_{i}" for i in range(10)]
    )

    return X, y, feature_names
```

ما می دانیم ساختار واقعی: ویژگی 04  حاوی اطلاعات است، از جمله 3 و 4 نیز نسخه مرتبط با 0 و 1؛ ویژگی 59 با ویژگی های موثر مرتبط است؛ ویژگی 1019 فقط صدای است.

### 第2 步:方差值 (درخدمت تغییرات)

```python
def variance_threshold(X, threshold=0.01):
    variances = np.var(X, axis=0)
    mask = variances > threshold
    return mask, variances
```

### 第3 步:离散互信息(معلومات متقابل، متناظر)

```python
def discretize(x, n_bins=10):
    min_val, max_val = x.min(), x.max()
    if max_val == min_val:
        return np.zeros_like(x, dtype=int)
    bin_edges = np.linspace(min_val, max_val, n_bins + 1)
    binned = np.digitize(x, bin_edges[1:-1])
    return binned


def mutual_information(X, y, n_bins=10):
    n_samples, n_features = X.shape
    mi_scores = np.zeros(n_features)

    y_vals, y_counts = np.unique(y, return_counts=True)
    p_y = y_counts / n_samples

    for f in range(n_features):
        x_binned = discretize(X[:, f], n_bins)
        x_vals, x_counts = np.unique(x_binned, return_counts=True)
        p_x = dict(zip(x_vals, x_counts / n_samples))

        mi = 0.0
        for xv in x_vals:
            for yi, yv in enumerate(y_vals):
                joint_mask = (x_binned == xv) & (y == yv)
                p_xy = np.sum(joint_mask) / n_samples
                if p_xy > 0:
                    mi += p_xy * np.log(p_xy / (p_x[xv] * p_y[yi]))
        mi_scores[f] = mi

    return mi_scores
```

### 第4 步:递归特征消除 (در حال حاضر، این ویژگی ها در حال حذف هستند)

```python
def simple_logistic_importance(X, y, lr=0.1, epochs=100):
    n_samples, n_features = X.shape
    w = np.zeros(n_features)
    b = 0.0

    for _ in range(epochs):
        z = X @ w + b
        pred = 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))
        error = pred - y
        w -= lr * (X.T @ error) / n_samples
        b -= lr * np.mean(error)

    return w, b


def rfe(X, y, n_features_to_select=5, lr=0.1, epochs=100):
    n_total = X.shape[1]
    remaining = list(range(n_total))
    rankings = np.ones(n_total, dtype=int)
    rank = n_total

    while len(remaining) > n_features_to_select:
        X_subset = X[:, remaining]
        w, _ = simple_logistic_importance(X_subset, y, lr, epochs)
        importances = np.abs(w)

        least_idx = np.argmin(importances)
        original_idx = remaining[least_idx]
        rankings[original_idx] = rank
        rank -= 1
        remaining.pop(least_idx)

    for idx in remaining:
        rankings[idx] = 1

    selected_mask = rankings == 1
    return selected_mask, rankings
```

### 第 5 步:L1 特征选择(L1 انتخاب ویژگی)

```python
def soft_threshold(w, alpha):
    return np.sign(w) * np.maximum(np.abs(w) - alpha, 0)


def l1_feature_selection(X, y, alpha=0.1, lr=0.01, epochs=500):
    n_samples, n_features = X.shape
    w = np.zeros(n_features)
    b = 0.0

    for _ in range(epochs):
        z = X @ w + b
        pred = 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))
        error = pred - y

        gradient_w = (X.T @ error) / n_samples
        gradient_b = np.mean(error)

        w -= lr * gradient_w
        w = soft_threshold(w, lr * alpha)
        b -= lr * gradient_b

    selected_mask = np.abs(w) > 1e-6
    return selected_mask, w
```

### 第6 步:基于简单决策树的重要性 (بنیاد مبتنی بر درخت، درخت تصمیم گیری ساده)

```python
def gini_impurity(y):
    if len(y) == 0:
        return 0.0
    classes, counts = np.unique(y, return_counts=True)
    probs = counts / len(y)
    return 1.0 - np.sum(probs ** 2)


def best_split(X, y, feature_idx):
    values = np.unique(X[:, feature_idx])
    if len(values) <= 1:
        return None, -1.0

    best_threshold = None
    best_gain = -1.0
    parent_gini = gini_impurity(y)
    n = len(y)

    for i in range(len(values) - 1):
        threshold = (values[i] + values[i + 1]) / 2.0
        left_mask = X[:, feature_idx] <= threshold
        right_mask = ~left_mask

        n_left = np.sum(left_mask)
        n_right = np.sum(right_mask)

        if n_left == 0 or n_right == 0:
            continue

        gain = parent_gini - (n_left / n) * gini_impurity(y[left_mask]) - (n_right / n) * gini_impurity(y[right_mask])

        if gain > best_gain:
            best_gain = gain
            best_threshold = threshold

    return best_threshold, best_gain


def tree_importance(X, y, n_trees=50, max_depth=5, seed=42):
    rng = np.random.RandomState(seed)
    n_samples, n_features = X.shape
    importances = np.zeros(n_features)

    for _ in range(n_trees):
        sample_idx = rng.choice(n_samples, size=n_samples, replace=True)
        feature_subset = rng.choice(n_features, size=max(1, int(np.sqrt(n_features))), replace=False)

        X_boot = X[sample_idx]
        y_boot = y[sample_idx]

        tree_imp = _build_tree_importance(X_boot, y_boot, feature_subset, max_depth)
        importances += tree_imp

    total = importances.sum()
    if total > 0:
        importances /= total

    return importances


def _build_tree_importance(X, y, feature_subset, max_depth, depth=0):
    n_features = X.shape[1]
    importances = np.zeros(n_features)

    if depth >= max_depth or len(np.unique(y)) <= 1 or len(y) < 4:
        return importances

    best_feature = None
    best_threshold = None
    best_gain = -1.0

    for f in feature_subset:
        threshold, gain = best_split(X, y, f)
        if gain > best_gain:
            best_gain = gain
            best_feature = f
            best_threshold = threshold

    if best_feature is None or best_gain <= 0:
        return importances

    importances[best_feature] += best_gain * len(y)

    left_mask = X[:, best_feature] <= best_threshold
    right_mask = ~left_mask

    importances += _build_tree_importance(X[left_mask], y[left_mask], feature_subset, max_depth, depth + 1)
    importances += _build_tree_importance(X[right_mask], y[right_mask], feature_subset, max_depth, depth + 1)

    return importances
```

### 第7 步:运行并比较所有方法(تمام روش ها را اجرا کنید و مقایسه کنید)

کد فایل در یک مجموعه داده های ترکیب، تمام پنج روش را اجرا می کند، برای چاپ و نمایش ویژگی های انتخاب روش های مختلف.

## 实际应用(استفاده کنید)

با استفاده از سکیت-لرن، می توان ویژگی های انتخاب شده را در جریان آب قرار داد:

```python
from sklearn.feature_selection import (
    VarianceThreshold,
    mutual_info_classif,
    RFE,
    SelectFromModel,
)
from sklearn.linear_model import Lasso, LogisticRegression
from sklearn.ensemble import RandomForestClassifier

vt = VarianceThreshold(threshold=0.01)
X_filtered = vt.fit_transform(X)

mi_scores = mutual_info_classif(X, y)
top_k = np.argsort(mi_scores)[-10:]

rfe_selector = RFE(LogisticRegression(), n_features_to_select=10)
rfe_selector.fit(X, y)
X_rfe = rfe_selector.transform(X)

lasso_selector = SelectFromModel(Lasso(alpha=0.01))
lasso_selector.fit(X, y)
X_lasso = lasso_selector.transform(X)

rf = RandomForestClassifier(n_estimators=100)
rf.fit(X, y)
importances = rf.feature_importances_
```

از صفر به صفر به هر روش مشخص شده است: تفاوت ارزش فقط محاسبه می شود.`var(X, axis=0)`و استفاده از پنهان کردن؛ اطلاعات متقابل در جدول های مرتبط (آرژانتزی جدول) در ارتباط با فرکانس های مرزی؛ RFE یک چرخه آموزش، ترتیب، برش است؛ L1 یک مرحله با کاهش درجه بندی است؛ اهمیت درخت در جمع کردن نطفه های تقسیم کاهش می یابد.

در حال حاضر نسخه  به طور فزاینده ای به طور گسترده ای به طور گسترده ای به عنوان مثال استفاده از k نزدیک و نزدیک و بدون تقسیم بندی، همچنین از طریق C 实现加速,并支持流水线集成.

## 交付成果(باده اش)

本课产 出:
- `outputs/skill-feature-selector.md`: انتخاب درست ویژگی انتخاب روش سریع جستجو تصمیم گیری درخت

## تمرینات

1. **前向选择（Forward Selection）：**实现 روند برعکس RFE. از صفر ویژگی شروع، هر مرحله شامل بهترین ویژگی های بهبود عملکرد مدل شود تا اینکه افزایش ویژگی دیگر مفید نباشد.

2. **稳定性选择（Stability Selection）：**运行 L1 ویژگی انتخاب 50 بار، هر بار استفاده هر وقت 80% اعداد نمونه و کمی متفاوت الفا.

3. **多重共线性检测（Multicollinearity Detection）：**计算 تمام ویژگی های مربوطه ⋅ اجرا کردن تابع، به عنوان مثال 0.9، از هر ویژگی مربوط به ارتفاع حذف یک، حفظ با هدف اطلاعات با یکدیگر بالاتر است ⋅ در مجموعه داده های ترکیب، آزمایش، تایید آن می تواند حذف اضافی مربوطه ⋅ ویژگی.

4. **特征选择流水线：**برای انجام RFE، آیا جریان جریان سریع تر است؟ آیا نرخ دقیق تر و دقیق تر از تمام ویژگی های مستقیم RFE است؟

5. **从零实现置换重要性：**برای هر ویژگی، میزان F1 را به طور متوسط کاهش دهید.

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 过滤法（Filter Method） | “独立评价特征” | 不训练模型，使用统计量分别评估和排序每个特征的选择方法 |
| 包装法（Wrapper Method） | “让模型挑特征” | 训练模型评估特征子集，以性能为选择标准的方法 |
| 嵌入法（Embedded Method） | “模型训练时选择特征” | 在拟合过程中进行特征选择，例如 L1 正则化将权重压到零 |
| 互信息（Mutual Information） | “一个变量告诉你多少另一个变量的信息” | 衡量已知 $X$ 后 $Y$ 的不确定性降低多少，同时捕捉线性和非线性依赖 |
| 递归特征消除（Recursive Feature Elimination） | “训练、排序、剪除、重复” | 训练模型、移除最不重要特征、重复直到目标数量的迭代包装法 |
| L1 / Lasso 正则化（L1 / Lasso Regularization） | “杀掉特征的惩罚” | 将权重绝对值之和加入损失，把不重要特征的权重精确压到零 |
| 方差阈值（Variance Threshold） | “移除常量特征” | 删除跨样本方差低于指定阈值的特征，过滤无信息特征 |
| 特征重要性（Feature Importance） | “哪些特征最重要” | 表示各特征对预测贡献的得分，来自树分裂增益或线性模型系数大小 |
| 置换重要性（Permutation Importance） | “打乱并测量损害” | 随机打乱各特征值，测量模型性能下降，以评估重要性 |
| 维度灾难（Curse of Dimensionality） | “特征太多，数据不够” | 增加特征使特征空间体积指数增长，数据变稀疏、距离失去意义的现象 |

## 延伸阅读( ادامه مطلب)

- [变量与特征选择导论（An Introduction to Variable and Feature Selection，Guyon 与 Elisseeff，2003）](https://jmlr.org/papers/v3/guyon03a.html): ویژگی انتخاب روش های پایه و کلی، تا امروز به طور گسترده ای مورد استفاده قرار می گیرد
- [scikit-learn 特征选择指南（Feature Selection Guide）](https://scikit-learn.org/stable/modules/feature_selection.html):带代码示例的过法、包装法与嵌入法实践参考
- [稳定性选择（Stability Selection，Meinshausen 与 Buhlmann，2010）](https://arxiv.org/abs/0809.2932):结合子采样和特征选择,获得鲁棒、可复现结果
- [警惕默认随机森林重要性（Beware Default Random Forest Importances，Strobl 等，2007）](https://bmcbioinformatics.biomedcentral.com/articles/10.1186/1471-2105-8-25): نشان دادن تفاوت های اساسی در اهمیت درخت، و مطرح کردن اهمیت شرایط به عنوان جایگزین
