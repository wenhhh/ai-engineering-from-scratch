# 特征选择(Sử chọn tính năng)

> Đặc điểm không phải là càng nhiều càng tốt, mà là chọn đối với tài năng tốt hơn.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课、08 课：特征工程（Feature Engineering）
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ零实现过法 (Phương pháp lọc,方差值,互信息) 包装法 (Phương pháp gói, RFE) và嵌入法 (Phương pháp nhúng,L1、树重要性), và trong bài tập bổ sung
- 解释 lẫn nhau thông tin tại sao có thể nắm bắt các đặc điểm không liên quan của các lỗi  mối quan hệ mục tiêu
- So sánh L1 正则化 (嵌入式选择) với RFE (包装式选择), đánh giá tính toán chi phí cân bằng
- Construction composite multi-method of characteristics Select flowlines, hiển thị sự cải thiện toàn diện hóa trên dữ liệu để lại

## 问题(Vấn đề)

Bạn có 500 đặc điểm. Mô hình luyện tập chậm, liên tục, không ai có thể giải thích nó đã học được gì. Bạn muốn tăng các đặc điểm để cải thiện hiệu suất, kết quả tồi tệ hơn.

Đây là một sự cố về độ lớn của tính cách. Với sự tăng trưởng của số lượng, sự bùng nổ của số lượng không gian, sự biến đổi của số lượng dữ liệu, sự biến đổi của khoảng cách.

Trẻ chọn là giải pháp: loại bỏ tiếng ồn, loại bỏ dư thừa, giữ lại các đặc điểm mang thông tin mục tiêu thực sự. Kết quả là đào tạo nhanh hơn, phổ biến tốt hơn, mô hình cũng có thể giải thích rõ ràng.

Ưu điểm không phải là sử dụng tất cả thông tin có sẵn, mà sử dụng thông tin chính xác.

## 核心概念 (Phái niệm)

### Đặc điểm chọn lựa của ba loại phương pháp (Thứ loại chọn tính năng)

Mỗi phương pháp lựa chọn đặc điểm thuộc một trong ba loại sau:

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

**过滤法（Filter Methods）**Sử dụng thống kê đánh giá độc lập mỗi đặc điểm, không sử dụng mô hình.

**包装法（Wrapper Methods）**Thông qua mô hình đào tạo đánh giá các đặc điểm của tập hợp, để kết quả tốt hơn, nhưng cần nhiều lần đào tạo lại, chi phí cao.

**嵌入法（Embedded Methods）**Trong quá trình đào tạo mô hình, chọn các đặc điểm. L1 chính thức sẽ áp lực trọng lượng lên 0, phân chia các quyết định theo các đặc điểm hữu ích nhất.

### 方差值 (đối đa số)

Cách đơn giản nhất. Nếu một đặc điểm trong các mẫu khác nhau hầu như không thay đổi, nó sẽ có hầu như không có thông tin.

考虑一个特征, trong 1000 mẫu, 999 trên là 0,0, khác biệt gần như không. Không có mô hình có thể sử dụng nó phân biệt loại, nên sẽ di chuyển nó.

```math
\text{variance}(x) = \text{mean}\bigl((x - \text{mean}(x))^2\bigr)
```

设定值, ví dụ 0.01, xóa方差于该值的所有特征──这将移除常量或近常量特征, hoàn toàn không cần xem mục tiêu biến量──

适用时机: Trước khi sử dụng các phương pháp khác, như xử lý trước, gần như không tốn kém để tìm thấy các đặc điểm vô dụng rõ ràng.

Ưu điểm: Ưu điểm cao vẫn có thể là âm thanh thanh. Ưu điểm cao vẫn cần thiết, nhưng không đầy đủ.

### 互信息(Tác giả lẫn nhau)

互信息衡知道特征 $X$       $Y$Sự không chắc chắn đã giảm nhiều.

```math
I(X; Y) = \sum_x \sum_y p(x, y) \cdot \log \frac{p(x, y)}{p(x) \cdot p(y)}
```

Nếu $X$Với$Y$独立,$p(x, y) = p(x) \cdot p(y)$, đối với số đối với 0,$I(X; Y) = 0$$X$ cung cấp $Y$信息越多,互信息越高──

So với sự liên quan, lợi thế quan trọng là có thể nắm bắt mối quan hệ không tuyến tính.

连续特征先分箱离散化, tức là dựa trên hình ảnh trực tiếp ước tính.$\sqrt{n}$个箱,或斯特吉斯规则(Sturges' Rule,$1 + \log_2 n$(■)

```mermaid
flowchart LR
    A[特征 X] --> B[离散化分箱]
    B --> C["计算联合分布 p(x,y)"]
    C --> D["计算 MI = sum p(x,y) * log(p(x,y) / p(x)p(y))"]
    D --> E["按互信息得分排序特征"]
    E --> F[选择前 K 个]
```

### 递归特征消除(Từ bỏ tính năng tái phát,RFE)

RFE là phương pháp đóng gói, sử dụng các đặc điểm của mô hình

1. Sử dụng tất cả các đặc điểm của mô hình huấn luyện
2. 按重要性排序,线性模型使用系数,树使用不纯度下降
3.  Phục hồi một hoặc nhiều đặc điểm không quan trọng nhất
4. 重复, cho đến khi còn lại các đặc điểm số mục tiêu

```mermaid
flowchart TD
    A["开始：全部 N 个特征"] --> B["训练模型"]
    B --> C["按特征重要性排序"]
    C --> D["移除最不重要的特征"]
    D --> E{"特征数 == 目标数量？"}
    E -->|否| B
    E -->|是| F["返回选中特征"]
```

Mô hình cũng thấy tất cả các đặc điểm còn lại, do đó RFE có thể xem xét các đặc điểm giao tiếp.

代价是训练模型 $N - \text{target}$Nếu có 500 tính năng, mục tiêu giữ 10 tính năng, bạn phải tập 490 lần. Đối với mô hình đắt tiền, nó rất chậm.

### L1 / Lasso 正则化(L1 / Lasso Regularization)

L1 chính thức hóa sẽ trọng lượng tuyệt đối của và gia nhập hàm mất:

```math
\text{loss} = \text{prediction\_error} + \alpha \cdot \sum \lvert w_i \rvert
```

alpha  kiểm soát đặc điểm cắt mạnh度──alpha 越高,越多权重会精确变为零──

Tại đây, một hoặc nhiều trọng lượng là 0, L2 chính thức hóa, tức là quay trở lại, hình thành một khối hình tròn, trọng lượng sẽ giảm nhưng rất ít là đúng là 0, L2 chính thức hóa, tức là quay trở lại, hình thành một khối hình tròn, trọng lượng sẽ giảm.

Đây là lựa chọn đặc điểm được nhúng: mô hình trong tập luyện học bỏ qua những đặc điểm nào, đặc điểm 0 trọng lượng thực sự được loại bỏ.

优点: chỉ tập một lần, có thể xử lý các đặc điểm liên quan, chọn một并将其他权重置零, hầu hết các mô hình线性实现已内置支持──

Ưu điểm: chỉ áp dụng cho mô hình xơ, không thể nắm bắt được tầm quan trọng của các đặc điểm không xơ.

### 基于树的特征重要性 (Tầm quan trọng của tính năng dựa trên cây)

决策树及其集成,如随机森林、梯度升升,天然能对特征排序──每次分化降低不纯度,分类使用基尼不纯度或,归用方差──带来更大不纯度降低的特征更重要──

Đối với bao gồm$T$樹的随机森林:

```math
\text{importance}(\text{feature}_j) = \frac{1}{T} \sum_{\text{all trees}} \; \sum_{\text{all nodes splitting on } \text{feature}_j} (\text{n\_samples} \cdot \text{impurity\_decrease})
```

Điều này cung cấp điểm số về tầm quan trọng của mỗi đặc điểm, tự động xử lý mối quan hệ không tuyến tính với giao tiếp đặc điểm.

Lưu ý: Tree quan trọng thiên hướng có nhiều đặc điểm khác nhau, tức là số lượng cao基数 (High Cardinality) đặc điểm.

### 置换重要性(Tầm quan trọng của biến đổi)

Một cách không liên quan đến mô hình:

1. 训练模型, ghi nhận tính năng trên dữ liệu kiểm tra
2. Với mỗi đặc điểm, giá trị đo lường giảm
3. Nhanh xuống càng lớn, đặc điểm càng quan trọng

打乱特征不影响性能,说明模型不依赖它;性能崩,则说明它至关重要.

 Đổi trọng lượng tránh sự phân biệt số lượng cơ bản của cây quan trọng, nhưng tốc độ chậm: mỗi đặc điểm cần được đánh giá đầy đủ một lần, cũng cần nhiều lần lặp lại để đạt được kết quả ổn định.

### 方法对照表(Thông bảng so sánh)

| 方法 | 类型 | 速度 | 非线性 | 特征交互 |
|--------|------|-------|-----------|---------------------|
| 方差阈值（Variance Threshold） | 过滤法 | 很快 | 否 | 否 |
| 互信息（Mutual Information） | 过滤法 | 快 | 是 | 否 |
| 相关性过滤（Correlation Filter） | 过滤法 | 快 | 否 | 否 |
| 递归特征消除（RFE） | 包装法 | 慢 | 取决于模型 | 是 |
| L1 / Lasso | 嵌入法 | 快 | 否，仅线性 | 否 |
| 树重要性（Tree Importance） | 嵌入法 | 中等 | 是 | 是 |
| 置换重要性（Permutation Importance） | 与模型无关 | 慢 | 是 | 是 |

### 决策流程图(Tình trình xử lý quyết định)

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

## 动手实现(Construit It)

### 第 1 步:生成特征结构已知的合成数据(Tạo ra dữ liệu tổng hợp với cấu trúc tính năng được biết)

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

Chúng ta biết cấu trúc thực sự: đặc điểm 04  chứa thông tin, trong đó 3 和 4 cũng là các bản sao liên quan của 0 和 1; đặc điểm 59 liên quan đến đặc điểm hiệu quả; đặc điểm 1019 là âm thanh thuần túy.

### 第 2 步:方差值 (đối đa số)

```python
def variance_threshold(X, threshold=0.01):
    variances = np.var(X, axis=0)
    mask = variances > threshold
    return mask, variances
```

### 第 3 步:离散互信息(Tình thức thông tin lẫn nhau, Chân biệt)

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

### 第 4 步:递归特征消除 (Từ bỏ tính năng tái phát)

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

### 第 5 步:L1 特征选择(L1 Chọn tính năng)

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

### 第6 步: dựa trên tầm quan trọng của đơn giản quyết định cây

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

### 第7 步:运行并比较所有方法(Run All Methods and Compare)

码文件运行全部五种方法在同一合成数据集上,打印对照表,展示各方法选择的特征──

## 实际应用( Sử dụng nó)

Sử dụng các mô hình học tập, bạn có thể chọn các đặc điểm được đặt trong dòng chảy:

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

Từ không thực hiện cho thấy quá trình thực sự trong mỗi phương pháp:`var(X, axis=0)`Và áp dụng ẩn; thông tin tương tác trong bảng xếp hạng liên kết (Quảng cáo tình huống) trong thống kê liên kết với tần suất biên; RFE là vòng tròn đào tạo, sắp xếp, cắt; L1 là bước giảm thang theo giá trị mềm (Soft-Thresholding); tầm quan trọng của cây tích lũy của từng phân chia giảm không chính xác. Không có phép thuật, chỉ có thống kê và vòng tròn.

Kế hoạch  phiên bản đã tăng cường tính chất, ví dụ như mutual_info_classif sử dụng k gần gần mật độ ước tính thay vì phân hộp, cũng thông qua C 实现加速,并支持流水线集成──

## 交付成果(Ship It)

本课产 出:
- `outputs/skill-feature-selector.md`: chọn đúng đặc điểm chọn phương pháp

## 练习(Các bài tập)

1. **前向选择（Forward Selection）：**Thực hiện quá trình ngược chiều của RFE. Từ 0 đặc điểm bắt đầu, mỗi bước gia nhập các đặc điểm có thể cải thiện tính chất mô hình nhất, cho đến khi tăng đặc điểm không còn hữu ích nữa.

2. **稳定性选择（Stability Selection）：**运行 L1 đặc điểm chọn 50 lần, mỗi lần sử dụng theo thời gian 80% các mẫu dữ liệu và có một chút khác nhau alpha.

3. **多重共线性检测（Multicollinearity Detection）：**计算所有特征的相关矩阵――实现函数,给定相关值,例如 0.9, loại bỏ một trong mỗi đối với độ cao liên quan đến tính năng, giữ lại với mục tiêu tương tác thông tin cao hơn.

4. **特征选择流水线：**Để phân biệt giá trị, phân biệt thông tin và RFE kết hợp thành một dòng chảy. Trước tiên loại bỏ các đặc điểm phân biệt gần như không, tiếp tục giữ lại thông tin trước 50%, cuối cùng thực hiện RFE.

5. **从零实现置换重要性：**Đối với mỗi đặc điểm, đo F1 đạt trung bình giảm xuống.

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [变量与特征选择导论（An Introduction to Variable and Feature Selection，Guyon 与 Elisseeff，2003）](https://jmlr.org/papers/v3/guyon03a.html): Chất tính chọn phương pháp của nền tảng tổng quát, đến nay được trích dẫn rộng rãi
- [scikit-learn 特征选择指南（Feature Selection Guide）](https://scikit-learn.org/stable/modules/feature_selection.html):带代码示例的过法、包装法与嵌入法实践参考
- [稳定性选择（Stability Selection，Meinshausen 与 Buhlmann，2010）](https://arxiv.org/abs/0809.2932)Kết quả có thể lặp lại
- [警惕默认随机森林重要性（Beware Default Random Forest Importances，Strobl 等，2007）](https://bmcbioinformatics.biomedcentral.com/articles/10.1186/1471-2105-8-25): cho thấy sự khác biệt về giá trị của cây, và đưa ra điều kiện quan trọng như một sự thay thế
