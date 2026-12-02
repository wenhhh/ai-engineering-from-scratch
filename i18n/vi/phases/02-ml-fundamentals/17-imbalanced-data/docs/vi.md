# 处理不平衡数据(Hành động xử lý dữ liệu không cân bằng)

> Khi 99% dữ liệu là "bình thường", tỷ lệ chính xác là dối trá.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课，尤其是评估指标（Evaluation Metrics）
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ zero thực hiện SMOTE, giải thích tạo qua采样 (Synthetic Over Sampling) với tự tạo
- Sử dụng F1、AUPRC 和马修斯 liên quan系数(Matthews Correlation Coefficient) thay thế tỷ lệ xác định đánh giá không cân bằng分类器
- 比较类别加权 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调优 (Bộ cân) 值调量) 值调优 (Bộ cân) 值调适适适)
-  cấu trúc kết hợp SMOTE、 loại trọng lượng và giá trị tối ưu hóa hoàn toàn không cân bằng dữ liệu dòng nước

## 问题(Vấn đề)

Bạn xây dựng một mô hình kiểm tra gian lận, tỷ lệ xác thực đạt 99,9%. Bạn đã ăn mừng một lần, sau đó phát hiện ra nó dự đoán không gian lận trên mỗi giao dịch.

Đây không phải là sai lầm về quy trình. Khi chỉ có 0,1% giao dịch là gian lận, thì làm như vậy là hợp lý.

Thực sự quan trọng phân loại trường hợp hiện tại: tỷ lệ chẩn đoán bệnh dương tính 1%, tỷ lệ tấn công xâm nhập mạng 0.01%, tỷ lệ thiếu sót sản xuất 0.5%, tỷ lệ rác thải chiếm 20%, tỷ lệ khách hàng mất 5%── thiểu số càng quan trọng, thường càng ít.

 tỷ lệ chính xác thất bại, vì nó xem xét bình đẳng tất cả các dự đoán chính xác.                                                                                                                                                                                                                                                    

## 核心概念 (Phái niệm)

### 准确率为何失效 (Tại sao độ chính xác không hiệu quả)

考虑 1000 个样本的数据集:990 个负类,10 个正类――一个始终预测负类模型:

|  | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 0 (TP) | 10 (FN) |
| 实际为负 | 0 (FP) | 990 (TN) |

```math
\text{Accuracy} = (0 + 990) / 1000 = 99.0\%
```

Mô hình không nắm bắt bất kỳ lừa đảo, bệnh tật hoặc thiếu sót nào, nhưng tỷ lệ chính xác nói là 99%. Đây là nguy cơ sử dụng tỷ lệ chính xác trong các vấn đề không cân bằng.

### 更好的指标(Better Metrics)

**精确率（Precision）**= $\text{TP} / (\text{TP} + \text{FP})$Trong tất cả các mẫu được đánh dấu là đúng, có bao nhiêu thực sự đúng?

**召回率（Recall）**= $\text{TP} / (\text{TP} + \text{FN})$ Trong tất cả các loại thực sự đúng, bắt được bao nhiêu?

**F1 得分（F1 Score）**= $2 \cdot \text{precision} \cdot \text{recall} / (\text{precision} + \text{recall})$ Đó là số trung bình và điều chỉnh, đối với tỷ lệ chính xác và tỷ lệ triệu hồi cực kỳ không cân bằng, so với toán học, tỷ lệ trung bình nặng hơn.

**F-beta 得分（F-beta Score）**= $(1 + \beta^2) \cdot \text{precision} \cdot \text{recall} / (\beta^2 \cdot \text{precision} + \text{recall})$$\beta > 1$时更重视召回率,$\beta < 1$时更重视精确率── lừa đảo kiểm tra thường xuyên F2, vì bỏ qua lừa đảo hơn báo cáo sai hơn──

**精确率–召回率曲线下面积（Area Under Precision-Recall Curve，AUPRC）** tương tự như AUC-ROC, nhưng đối với dữ liệu không cân bằng có nhiều thông tin hơn.

**马修斯相关系数（Matthews Correlation Coefficient）**= $(\text{TP} \cdot \text{TN} - \text{FP} \cdot \text{FN}) / \sqrt{(\text{TP}+\text{FP})(\text{TP}+\text{FN})(\text{TN}+\text{FP})(\text{TN}+\text{FN})}$ phạm vi từ -1 đến +1, chỉ có mô hình đối với hai loại đều hoạt động tốt khi đưa ra điểm cao.

Đối với mô hình  Always                                                                                                                                                                                                                                                            $\text{precision} = 0/0$, không xác định, thường设为 0;$\text{recall} = 0/10 = 0$-$\text{F1} = 0$-$\text{MCC} = 0$ Những chỉ số này đã chỉ ra rằng mô hình không có giá trị

### 不平衡数据流水线 (Dòng đường ống dữ liệu không cân bằng)

```mermaid
flowchart TD
    A[不平衡数据集] --> B{不平衡比例？}
    B -->|轻度：80/20| C[类别权重]
    B -->|中度：95/5| D[SMOTE + 阈值调优]
    B -->|重度：99/1| E[SMOTE + 类别权重 + 阈值]
    C --> F[训练模型]
    D --> F
    E --> F
    F --> G[使用 F1 / AUPRC / MCC 评估]
    G --> H{足够好吗？}
    H -->|否| I[尝试其他策略]
    H -->|是| J[部署并监控]
    I --> B
```

### 合成少数类过采样技术(SMOTE: Kỹ thuật lấy mẫu quá mức của thiểu số tổng hợp)

随机过采样复制现有少数类样本―― nó hiệu quả, nhưng mô hình lặp lại nhìn thấy hoàn toàn cùng điểm, có quá phù hợp风险――

SMOTE  tạo hợp lý nhưng không phải là một bản sao của một nhóm nhỏ các mẫu mới được tạo ra.

1. Đối với mỗi nhóm nhỏ$x$, trong số các mẫu khác tìm kiếm$k$个 gần đây
2. 随机选择一个邻居
3. Trong $x$Tạo mẫu mới trên đường dây giữa người hàng xóm

公式为:`new_sample = x + random(0, 1) * (neighbor - x)`

Nó tạo ra mẫu trong một số ít thực tế, trong cùng một khu vực không gian đặc trưng, chứ không phải là dữ liệu đơn giản sao chép.

```mermaid
flowchart LR
    subgraph Original["原始少数类点"]
        P1["x1 (1.0, 2.0)"]
        P2["x2 (1.5, 2.5)"]
        P3["x3 (2.0, 1.5)"]
    end
    subgraph SMOTE["SMOTE 生成"]
        direction TB
        S1["选择 x1，邻居 x2"]
        S2["随机取 t = 0.4"]
        S3["new = x1 + 0.4*(x2-x1)"]
        S4["new = (1.2, 2.2)"]
        S1 --> S2 --> S3 --> S4
    end
    Original --> SMOTE
    subgraph Result["增广后的集合"]
        R1["x1 (1.0, 2.0)"]
        R2["x2 (1.5, 2.5)"]
        R3["x3 (2.0, 1.5)"]
        R4["合成点 (1.2, 2.2)"]
    end
    SMOTE --> Result
```

### 采样策略比较(Tương pháp lấy mẫu So sánh)

**随机过采样（Random Oversampling）**: Tái lại một số lượng nhỏ, làm cho số lượng giống như đa số các loại.
- 优点: đơn giản, không mất thông tin
- 缺点: hoàn toàn重复的点 dẫn đến quá phù hợp, thời gian tập luyện tăng

**随机欠采样（Random Undersampling）**: xóa đa số các loại mẫu, làm cho số lượng giống với số ít các loại.
- 优点: training快,简单
- 缺点: bỏ đi hầu hết các loại dữ liệu có thể hữu ích, tỷ lệ khác nhau cao hơn

**SMOTE**: Thông qua nhập giá trị tạo ra tạo ra một số ít các mẫu.
- 优点: tạo điểm dữ liệu mới, so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với so với
- 缺点: có thể tạo ra tiếng ồn gần biên giới quyết định, không tính đến đa số phân bố

| 策略 | 数据变化 | 风险 | 适用情况 |
|----------|-------------|------|-------------|
| 过采样（Oversample） | 复制少数类 | 过拟合 | 小数据集、中度不平衡 |
| 欠采样（Undersample） | 删除多数类 | 信息损失 | 大数据集、希望训练快 |
| SMOTE | 添加合成少数类 | 边界噪声 | 中度不平衡，少数类样本足够用于 k 近邻 |

### 类别权重(Tánh nặng lớp)

Không thay đổi dữ liệu, mà thay đổi cách mô hình đối xử với sai lầm.

Đối với các vấn đề có chứa 950 loại tiêu cực, 50 loại chính xác:
- 负类权重 = $n_{\text{samples}} / (2 \cdot n_{\text{negative}}) = 1000 / (2 \cdot 950) = 0.526$
- 正类权重 = $n_{\text{samples}} / (2 \cdot n_{\text{positive}}) = 1000 / (2 \cdot 50) = 10.0$

Cần trọng lượng chính là 19 lần của loại tiêu cực. Giá của một mẫu loại chính tương đương với số lượng của 19 mẫu loại tiêu cực.

Trong logic regression, điều này sẽ sửa đổi hàm mất tích:

```math
\text{weighted\_loss} = -\sum \bigl( w_i \cdot [y_i \log(p_i) + (1-y_i) \log(1-p_i)] \bigr)
```

Trong số đó $w_i$取决于样本 $i$                                                                                                                                                                                                                                                              

Từ mức độ mong đợi, quyền phân loại và trọng lượng quá tải trên các giá trị toán học, nhưng không cần phải tạo ra các điểm dữ liệu mới, do đó nhanh hơn, cũng tránh rủi ro quá tải của các mẫu tái tạo.

### 值调优(Tích chỉnh ngưỡng)

                                                                                                                                                                                                                                                              $P(\text{positive}) \ge 0.5$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

过程如下:
1. 训练模型
2. 获取验证集预测概率
3. 遍历 0.0 đến 1.0  giá trị
4. Trong mỗi giá trị tính F1 hoặc chỉ số được chọn
5. 选择使指标最大的值

```mermaid
flowchart LR
    A[模型] --> B[预测概率]
    B --> C[遍历 0.0 到 1.0 的阈值]
    C --> D[计算各阈值的 F1]
    D --> E[选择最佳阈值]
    E --> F[用于生产]
```

Mô hình có thể được chuyển sang một giao dịch lừa đảo$P(\text{fraud}) = 0.15$ giá trị 0,5  được đánh giá là không gian lận,  giá trị 0,10  thì có thể nắm bắt đúng .

### 成本敏感学习(Sự học chi phí nhạy cảm)

Đây là sự quảng bá của loại quyền trọng. Không sử dụng chi phí thống nhất, mà chỉ định chi phí phân loại sai:

| | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 0（正确） | $C_{\text{FN}} = 100$ |
| 实际为负 | $C_{\text{FP}} = 1$ | 0（正确） |

漏掉欺诈交易 (FN) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错误数而不是总错误数) 费用是错报 (FP) 费用是错报 (FP) 费用是错报 (FP) 费用是错报) 费用是错报 (FP) 费用是错报错报的费用是错报错报的费用是错报错报的费用是错报的费用

 Đánh giá chi phí thực tế, đây là phương pháp có nguyên tắc nhất.

### 决策流程图(Tình trình xử lý quyết định)

```mermaid
flowchart TD
    A[开始：不平衡数据集] --> B{不平衡程度？}
    B -->|"< 70/30"| C["轻度：先尝试类别权重"]
    B -->|"70/30 to 95/5"| D["中度：SMOTE + 类别权重"]
    B -->|"> 95/5"| E["重度：组合多种策略"]
    C --> F{数据足够吗？}
    D --> F
    E --> F
    F -->|"< 1000 个样本"| G["过采样或 SMOTE，避免欠采样"]
    F -->|"1000-10000"| H["SMOTE + 阈值调优"]
    F -->|"> 10000"| I["可欠采样，或使用类别权重"]
    G --> J[训练，并用 F1/AUPRC 评估]
    H --> J
    I --> J
    J --> K{召回率足够高吗？}
    K -->|否| L[降低阈值]
    K -->|是| M{精确率可接受吗？}
    M -->|否| N[提高阈值或增加特征]
    M -->|是| O[交付]
```

```figure
class-imbalance
```

## 动手实现(Construit It)

### 第 1 步:生成不平衡数据集 (Tạo ra một bộ dữ liệu không cân bằng)

```python
import numpy as np


def make_imbalanced_data(n_majority=950, n_minority=50, seed=42):
    rng = np.random.RandomState(seed)

    X_maj = rng.randn(n_majority, 2) * 1.0 + np.array([0.0, 0.0])
    X_min = rng.randn(n_minority, 2) * 0.8 + np.array([2.5, 2.5])

    X = np.vstack([X_maj, X_min])
    y = np.concatenate([np.zeros(n_majority), np.ones(n_minority)])

    shuffle_idx = rng.permutation(len(y))
    return X[shuffle_idx], y[shuffle_idx]
```

### 第 2 步: Từ零实现 SMOTE(SMOTE từ đầu)

```python
def euclidean_distance(a, b):
    return np.sqrt(np.sum((a - b) ** 2))


def find_k_neighbors(X, idx, k):
    distances = []
    for i in range(len(X)):
        if i == idx:
            continue
        d = euclidean_distance(X[idx], X[i])
        distances.append((i, d))
    distances.sort(key=lambda x: x[1])
    return [d[0] for d in distances[:k]]


def smote(X_minority, k=5, n_synthetic=100, seed=42):
    rng = np.random.RandomState(seed)
    n_samples = len(X_minority)
    k = min(k, n_samples - 1)
    synthetic = []

    for _ in range(n_synthetic):
        idx = rng.randint(0, n_samples)
        neighbors = find_k_neighbors(X_minority, idx, k)
        neighbor_idx = neighbors[rng.randint(0, len(neighbors))]
        t = rng.random()
        new_point = X_minority[idx] + t * (X_minority[neighbor_idx] - X_minority[idx])
        synthetic.append(new_point)

    return np.array(synthetic)
```

### 第 3 步:随机过采样与缺采样 (Tạm dịch:随机过采样与缺采样)

```python
def random_oversample(X, y, seed=42):
    rng = np.random.RandomState(seed)
    classes, counts = np.unique(y, return_counts=True)
    max_count = counts.max()

    X_resampled = list(X)
    y_resampled = list(y)

    for cls, count in zip(classes, counts):
        if count < max_count:
            cls_indices = np.where(y == cls)[0]
            n_needed = max_count - count
            chosen = rng.choice(cls_indices, size=n_needed, replace=True)
            X_resampled.extend(X[chosen])
            y_resampled.extend(y[chosen])

    X_out = np.array(X_resampled)
    y_out = np.array(y_resampled)
    shuffle = rng.permutation(len(y_out))
    return X_out[shuffle], y_out[shuffle]


def random_undersample(X, y, seed=42):
    rng = np.random.RandomState(seed)
    classes, counts = np.unique(y, return_counts=True)
    min_count = counts.min()

    X_resampled = []
    y_resampled = []

    for cls in classes:
        cls_indices = np.where(y == cls)[0]
        chosen = rng.choice(cls_indices, size=min_count, replace=False)
        X_resampled.extend(X[chosen])
        y_resampled.extend(y[chosen])

    X_out = np.array(X_resampled)
    y_out = np.array(y_resampled)
    shuffle = rng.permutation(len(y_out))
    return X_out[shuffle], y_out[shuffle]
```

### 第 4 步:带类别权重的逻辑归归(Logistic Regression with Class Weights)

```python
def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))


def logistic_regression_weighted(X, y, weights, lr=0.01, epochs=200):
    n_samples, n_features = X.shape
    w = np.zeros(n_features)
    b = 0.0

    for _ in range(epochs):
        z = X @ w + b
        pred = sigmoid(z)
        error = pred - y
        weighted_error = error * weights

        gradient_w = (X.T @ weighted_error) / n_samples
        gradient_b = np.mean(weighted_error)

        w -= lr * gradient_w
        b -= lr * gradient_b

    return w, b


def compute_class_weights(y):
    classes, counts = np.unique(y, return_counts=True)
    n_samples = len(y)
    n_classes = len(classes)
    weight_map = {}
    for cls, count in zip(classes, counts):
        weight_map[cls] = n_samples / (n_classes * count)
    return np.array([weight_map[yi] for yi in y])
```

### 第 5 步:值调优 (Tình chỉnh ngưỡng)

```python
def find_optimal_threshold(y_true, y_probs, metric="f1"):
    best_threshold = 0.5
    best_score = -1.0

    for threshold in np.arange(0.05, 0.96, 0.01):
        y_pred = (y_probs >= threshold).astype(int)
        tp = np.sum((y_pred == 1) & (y_true == 1))
        fp = np.sum((y_pred == 1) & (y_true == 0))
        fn = np.sum((y_pred == 0) & (y_true == 1))

        if metric == "f1":
            precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
            recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
            score = 2 * precision * recall / (precision + recall) if (precision + recall) > 0 else 0.0
        elif metric == "recall":
            score = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        elif metric == "precision":
            score = tp / (tp + fp) if (tp + fp) > 0 else 0.0

        if score > best_score:
            best_score = score
            best_threshold = threshold

    return best_threshold, best_score
```

### 第 6 步: đánh giá hàm

```python
def confusion_matrix_values(y_true, y_pred):
    tp = np.sum((y_pred == 1) & (y_true == 1))
    tn = np.sum((y_pred == 0) & (y_true == 0))
    fp = np.sum((y_pred == 1) & (y_true == 0))
    fn = np.sum((y_pred == 0) & (y_true == 1))
    return tp, tn, fp, fn


def compute_metrics(y_true, y_pred):
    tp, tn, fp, fn = confusion_matrix_values(y_true, y_pred)
    accuracy = (tp + tn) / (tp + tn + fp + fn)
    precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
    recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    f1 = 2 * precision * recall / (precision + recall) if (precision + recall) > 0 else 0.0

    denom = np.sqrt(float((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn)))
    mcc = (tp * tn - fp * fn) / denom if denom > 0 else 0.0

    return {
        "accuracy": accuracy,
        "precision": precision,
        "recall": recall,
        "f1": f1,
        "mcc": mcc,
    }
```

### 第 7 步:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:Bước:B)

```python
X, y = make_imbalanced_data(950, 50, seed=42)
split = int(0.8 * len(y))
X_train, X_test = X[:split], X[split:]
y_train, y_test = y[:split], y[split:]

# Baseline: no treatment
w_base, b_base = logistic_regression_weighted(
    X_train, y_train, np.ones(len(y_train)), lr=0.1, epochs=300
)
probs_base = sigmoid(X_test @ w_base + b_base)
preds_base = (probs_base >= 0.5).astype(int)

# Oversampled
X_over, y_over = random_oversample(X_train, y_train)
w_over, b_over = logistic_regression_weighted(
    X_over, y_over, np.ones(len(y_over)), lr=0.1, epochs=300
)
preds_over = (sigmoid(X_test @ w_over + b_over) >= 0.5).astype(int)

# SMOTE
minority_mask = y_train == 1
X_minority = X_train[minority_mask]
synthetic = smote(X_minority, k=5, n_synthetic=len(y_train) - 2 * int(minority_mask.sum()))
X_smote = np.vstack([X_train, synthetic])
y_smote = np.concatenate([y_train, np.ones(len(synthetic))])
w_sm, b_sm = logistic_regression_weighted(
    X_smote, y_smote, np.ones(len(y_smote)), lr=0.1, epochs=300
)
preds_smote = (sigmoid(X_test @ w_sm + b_sm) >= 0.5).astype(int)

# Class weights
sample_weights = compute_class_weights(y_train)
w_cw, b_cw = logistic_regression_weighted(
    X_train, y_train, sample_weights, lr=0.1, epochs=300
)
probs_cw = sigmoid(X_test @ w_cw + b_cw)
preds_cw = (probs_cw >= 0.5).astype(int)

# Threshold tuning (tune on a validation slice of the training set, not the test set)
val_split = int(0.75 * len(y_train))
X_tr, X_val = X_train[:val_split], X_train[val_split:]
y_tr, y_val = y_train[:val_split], y_train[val_split:]
w_val, b_val = logistic_regression_weighted(
    X_tr, y_tr, compute_class_weights(y_tr), lr=0.1, epochs=300
)
probs_val = sigmoid(X_val @ w_val + b_val)
best_thresh, best_f1 = find_optimal_threshold(y_val, probs_val, metric="f1")
preds_thresh = (probs_cw >= best_thresh).astype(int)
```

代码文件在单脚本中运行以上全部内容并印结果──

## 实际应用( Sử dụng nó)

Sử dụng học tập nhỏ và học tập không cân bằng, những kỹ thuật này đều có thể được sử dụng:

```python
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, f1_score
from sklearn.model_selection import train_test_split
from imblearn.over_sampling import SMOTE
from imblearn.under_sampling import RandomUnderSampler
from imblearn.pipeline import Pipeline

X_train, X_test, y_train, y_test = train_test_split(X, y, stratify=y)

model_weighted = LogisticRegression(class_weight="balanced")
model_weighted.fit(X_train, y_train)
print(classification_report(y_test, model_weighted.predict(X_test)))

smote = SMOTE(random_state=42)
X_resampled, y_resampled = smote.fit_resample(X_train, y_train)
model_smote = LogisticRegression()
model_smote.fit(X_resampled, y_resampled)
print(classification_report(y_test, model_smote.predict(X_test)))

pipeline = Pipeline([
    ("smote", SMOTE()),
    ("model", LogisticRegression(class_weight="balanced")),
])
pipeline.fit(X_train, y_train)
print(classification_report(y_test, pipeline.predict(X_test)))
```

Từ thực hiện rõ ràng cho thấy tác dụng của mỗi loại kỹ thuật: SMOTE chỉ đối với một số ít các loại làm việc gần lề giá trị, các loại quyền tăng lên trong mất mát,  giá trị điều chỉnh là trải qua các điểm cắt đứt của vòng.

## 交付成果(Ship It)

本课产 出:
- `outputs/skill-imbalanced-data.md`: xử lý các vấn đề không cân bằng

## 练习(Các bài tập)

1. **边界 SMOTE（Borderline-SMOTE）：** sửa đổi SMOTE, chỉ tạo ra các điểm tổng hợp gần biên giới quyết định, tức là các điểm có đa số các điểm trong các nhóm gần đó.

2. **成本矩阵优化：**Thực hiện các mô hình học chi phí nhạy cảm với các đối số. Tạo hàm, nhập mô hình chi phí, trả lại tối thiểu hóa dự đoán chi phí.

3. **阈值校准：**实现 Platt 缩放(Platt Scaling), trong mô hình đầu tiên xuất phát trên phù hợp logic trở lại, tạo xác suất xác định 概率──

4. **平衡装袋集成（Balanced Bagging）：**训练多模型, mỗi sử dụng mô hình tự trợ cân bằng, tức là toàn bộ các nhóm nhỏ cộng với đa số các nhóm nhỏ.

5. **不平衡比例实验：**取一个平衡数据集,逐步增加不平衡比例:50/50、70/30、90/10、95/5、99/1── mỗi tỷ lệ đều phân biệt trong việc sử dụng và không sử dụng SMOTE 时训练, vẽ hai phương pháp F1 随比例变化的曲线──SMOTE Từ tỷ lệ nào bắt đầu có tác động rõ ràng?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 类别不平衡（Class Imbalance） | “一个类别样本多得多” | 数据集类别分布显著偏斜，使模型偏向多数类 |
| SMOTE | “合成过采样” | 在现有少数类样本与其 k 个最近少数类邻居间插值，创建新少数类样本 |
| 类别权重（Class Weights） | “稀有类犯错代价更高” | 用类别特定权重乘损失函数，让模型更重地惩罚少数类误分类 |
| 阈值调优（Threshold Tuning） | “移动决策边界” | 将分类概率截断点从默认 0.5 改为优化目标指标的值 |
| 精确率–召回率权衡（Precision-Recall Tradeoff） | “不能两全” | 降低阈值捕捉更多正类、提高召回率，但也标记更多假阳性、降低精确率；反之亦然 |
| 精确率–召回率曲线下面积（AUPRC） | “PR 曲线下的面积” | 将 PR 曲线汇总为一个数字，类别严重不平衡时比 AUC-ROC 更有信息量 |
| 马修斯相关系数（Matthews Correlation Coefficient） | “平衡的指标” | 预测与实际标签之间的相关性，只有模型对两类均表现良好时才得到高分 |
| 成本敏感学习（Cost-Sensitive Learning） | “不同错误代价不同” | 将真实误分类成本纳入训练目标，使模型优化总成本而非错误数量 |
| 随机过采样（Random Oversampling） | “复制少数类” | 重复少数类样本以平衡数量，简单但可能对重复点过拟合 |

## 延伸阅读(Vì tiếp tục đọc)

- [SMOTE：合成少数类过采样技术（Synthetic Minority Over-sampling Technique，Chawla 等，2002）](https://arxiv.org/abs/1106.1813):SMOTE Original Essays, vẫn là những công việc được trích dẫn nhiều nhất trong lĩnh vực học tập không cân bằng
- [从不平衡数据中学习（Learning from Imbalanced Data，He 与 Garcia，2009）](https://ieeexplore.ieee.org/document/5128907): bao gồm các quy trình, chi phí nhạy cảm và tổng quan về phương pháp thuật toán
- [imbalanced-learn 文档](https://imbalanced-learn.org/stable/): cung cấp SMOTE 变体、欠采样策略和流水线集成的Python库
- [精确率–召回率图比 ROC 图更有信息量（The Precision-Recall Plot Is More Informative than the ROC Plot，Saito 与 Rehmsmeier，2015）](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118432): không cân bằng trong quan hệ PR 曲线
