# 模型评估(Mô hình đánh giá)

> 模型是否优秀, phụ thuộc vào cách bạn đo lường nó.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 1（概率与分布、机器学习统计学），阶段 2 第 1–8 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ zero thực hiện K 折及分层 K 折交叉验证, giải thích tầm quan trọng của phân层 đối với dữ liệu không cân bằng
- Từ zero tính toán xác định tỷ lệ, tỷ lệ triệu hồi, F1 AUC-ROC, cũng như chỉ số trở lại MSE, RMSE, MAE, R-quad
- 解读学习曲线, mô hình chẩn đoán là cao偏差 hoặc cao方差
- 识别常见评估错误, bao gồm data leakage, chỉ số chọn sai và kiểm tra tập hợp ô nhiễm

## 问题(Vấn đề)

Bạn đã đào tạo một mô hình, có được 95% độ chính xác trên dữ liệu.

Có lẽ tốt, có lẽ không tốt. Nếu 95% dữ liệu thuộc cùng một loại, luôn dự đoán mô hình loại này có thể đạt được tỷ lệ chính xác 95%, nhưng hoàn toàn vô dụng. Nếu đánh giá trên cùng một tập dữ liệu được sử dụng trong đào tạo, 95% sẽ không có ý nghĩa, bởi vì mô hình có thể chỉ nhớ câu trả lời. Nếu dữ liệu có thông tin thời gian, bạn đang phân chia trước và bất ổn, mô hình có thể sử dụng dữ liệu dự đoán quá khứ trong tương lai.

Ưu điểm của mô hình là nơi mà hầu hết các dự án học máy đều sai. Ưu điểm sai khiến mô hình xấu trông rất tốt, phân biệt sai khiến mô hình lừa dối, so sánh sai so với mô hình tồi tệ hơn để bạn chọn. Ưu điểm chính xác không phải là lựa chọn: nó quyết định mô hình có thể làm việc trong sản xuất, cũng là một sự thất bại về dữ liệu thực tế.

## 概念(The Concept)

### 训练、验证、测试(Train, Validation, Test)

```mermaid
flowchart LR
    A[完整数据集] --> B[训练集 60-70%]
    A --> C[验证集 15-20%]
    A --> D[测试集 15-20%]
    B --> E[拟合模型]
    E --> C
    C --> F[调整超参数]
    F --> E
    F --> G[最终模型]
    G --> D
    D --> H[报告性能]
```

三种划分,三种用途:

- **训练集（Training Set）**Mô hình từ những dữ liệu này học, trong quá trình đào tạo sẽ thấy những mẫu này.
- **验证集（Validation Set）**: dùng để điều chỉnh siêu số và chọn mô hình. mô hình không được đào tạo trên nó, nhưng quyết định của bạn sẽ bị ảnh hưởng bởi nó.
- **测试集（Test Set）**Chỉ trong lần tiếp xúc cuối cùng, để báo cáo hiệu suất cuối cùng. Nếu nhìn vào hiệu suất thử nghiệm và quay lại sửa đổi mô hình, nó sẽ không còn là tập hợp thử nghiệm, mà trở thành tập hợp thử nghiệm thứ hai.

测试集是留出保证 (Hold-out Guarantee), đảm bảo hiệu suất của báo cáo phản ánh mô hình trên dữ liệu chưa được nhìn thấy thực sự.

### K 折交叉验证(K-Fold Cross-Validation)

Trong tập dữ liệu nhỏ, đơn lần đào tạo/bảo nghiệm phân chia dữ liệu lãng phí, tạo ra ước tính lớn hơn.

```mermaid
flowchart TB
    subgraph Fold1["第 1 折"]
        direction LR
        V1["验证"] --- T1a["训练"] --- T1b["训练"] --- T1c["训练"] --- T1d["训练"]
    end
    subgraph Fold2["第 2 折"]
        direction LR
        T2a["训练"] --- V2["验证"] --- T2b["训练"] --- T2c["训练"] --- T2d["训练"]
    end
    subgraph Fold3["第 3 折"]
        direction LR
        T3a["训练"] --- T3b["训练"] --- V3["验证"] --- T3c["训练"] --- T3d["训练"]
    end
    subgraph Fold4["第 4 折"]
        direction LR
        T4a["训练"] --- T4b["训练"] --- T4c["训练"] --- V4["验证"] --- T4d["训练"]
    end
    subgraph Fold5["第 5 折"]
        direction LR
        T5a["训练"] --- T5b["训练"] --- T5c["训练"] --- T5d["训练"] --- V5["验证"]
    end
    Fold1 --> R["分数取平均"]
    Fold2 --> R
    Fold3 --> R
    Fold4 --> R
    Fold5 --> R
```

1. Sẽ chia dữ liệu$K$个等 折 lớn
2. Đối với mỗi lần, dùng khác.$K-1$折训练,在这一折上验证
3. Đối với$K$个验证分数取 trung bình

$K=5$Hoặc$K=10$Đó là một lựa chọn tiêu chuẩn. Mỗi điểm dữ liệu được sử dụng để kiểm tra một lần.

**分层 K 折（Stratified K-fold）**Nếu tập trung dữ liệu A chiếm 70% B chiếm 30%, tỷ lệ lần lượt cũng gần giống nhau.

### 分类指标(Classification Metrics)

**混淆矩阵（Confusion Matrix）**Là cơ sở của mọi thứ.

|  | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 真阳性（True Positive，TP） | 假阴性（False Negative，FN） |
| 实际为负 | 假阳性（False Positive，FP） | 真阴性（True Negative，TN） |

Các chỉ số khác có thể được giới thiệu bởi:

- **准确率（Accuracy）**= $(TP + TN) / (TP + TN + FP + FN)$                                                                                                                                                                                                                                                              
- **精确率（Precision）**= $TP / (TP + FP)$                                                                                                                                                                                                                                                              
- **召回率（Recall，灵敏度 Sensitivity）**= $TP / (TP + FN)$ Trong thực tế, có bao nhiêu đã tìm thấy?
- **F1 分数（F1 Score）**= $2 \cdot \text{precision} \cdot \text{recall} / (\text{precision} + \text{recall})$❖ Số lượng trung bình của tỷ lệ xác thực và tỷ lệ triệu hồi, hai không có ưu tiên rõ ràng khi sử dụng để cân bằng.
- **受试者工作特征曲线下面积（Area Under the Receiver Operating Characteristic Curve，AUC-ROC）**: vẽ các phân loại  giá trị dưới tỷ lệ thực tính so với đường cong của tỷ lệ giả  giá trị. AUC = 0,5 biểu hiện theo thời gian đoán, AUC = 1.0 biểu hiện hoàn hảo phân chia. Nó không liên quan đến  giá trị, đo mô hình sẽ có khả năng bình thường排在负例之前, không bị ảnh hưởng bởi giá trị cắt chọn.

### 回归指标(Tỷ lệ trượt)

- **均方误差（Mean Squared Error，MSE）**= $\text{mean}((y_{\text{true}} - y_{\text{pred}})^2)$                                                                                                                                                                                                                                                              
- **均方根误差（Root Mean Squared Error，RMSE）**= $\sqrt{\text{MSE}}$: cùng với các đơn vị biến đổi mục tiêu, dễ giải thích hơn so với MSE
- **平均绝对误差（Mean Absolute Error，MAE）**= $\text{mean}(\lvert y_{\text{true}} - y_{\text{pred}} \rvert)$◊ Hình lý đối xử với tất cả các sai lầm, hơn MSE hơn có thể chống lại các giá trị bất thường.
- **决定系数（R-squared）**= $1 - SS_{\text{res}} / SS_{\text{tot}}$, trong số đó $SS_{\text{res}} = \sum (y_{\text{true}} - y_{\text{pred}})^2$- Tôi không biết.$SS_{\text{tot}} = \sum (y_{\text{true}} - y_{\text{mean}})^2$◊表示模型解释的方差比例──$R^2 = 1.0$Để hoàn hảo,$R^2 = 0.0$表示不优于始终预测平均值;若比平均值还差,$R^2$Có thể là một điều xấu.

### 学习曲线(Thành vi học tập)

绘制训练和验证分数随训练集大小变化的曲线:

- **高偏差（High Bias，欠拟合）**: 两条曲线都收到低分―― tăng dữ liệu không ích gì, cần mô hình phức tạp hơn――
- **高方差（High Variance，过拟合）**Số lượng đào tạo cao, số lượng chứng nhận thấp hơn nhiều, khoảng cách rất lớn.

### 验证曲线(Tình cong xác thực)

 vẽ tập luyện và chứng minh số phân tử với một đường cong biến đổi siêu số:

- 复杂度低时: 2分数都低, tức là không phù hợp
- 复杂度合适时: 2分数 đều cao và gần
- 复杂度高时: số lượng tập luyện vẫn cao, số lượng chứng minh giảm, tức là quá phù hợp

Khi số điểm xác minh đạt được mức cao nhất, giá trị siêu đối tượng là giá trị tối ưu nhất.

### 常见评估错误(Thầm lẫn đánh giá phổ biến)

**数据泄漏（Data Leakage）**:测试集信息泄漏到训练中. Ví dụ: phân chia trước trên toàn bộ tập dữ liệu, trong chuỗi thời gian dự đoán bao gồm dữ liệu trong tương lai, sử dụng các đặc điểm của mục tiêu xuất phát.

**类别不平衡（Class Imbalance）**99% của giao dịch hợp pháp, 1% là gian lận.

**指标错误**: 本该优化召回率 (医诊断) nhưng优化准确率; hoặc dữ liệu có bất thường nghiêm trọng khi tối ưu hóa RMSE, bây giờ nên sử dụng MAE。

**不使用分层划分**: không cân bằng dữ liệu theo thời gian phân chia, chứng nhận có thể chỉ có một số ít các mẫu, dẫn đến ước tính không ổn định.

**测试过于频繁**Mỗi lần xem hiệu suất thử nghiệm được điều chỉnh, tất cả đều được chuẩn bị cho tập hợp thử nghiệm.

```figure
precision-recall-threshold
```

## 动手实现(Construit It)

### 第 1 步: training/验证/测试划分(Train/validation/test split)

```python
import random
import math


def train_val_test_split(X, y, train_ratio=0.6, val_ratio=0.2, seed=42):
    random.seed(seed)
    n = len(X)
    indices = list(range(n))
    random.shuffle(indices)

    train_end = int(n * train_ratio)
    val_end = int(n * (train_ratio + val_ratio))

    train_idx = indices[:train_end]
    val_idx = indices[train_end:val_end]
    test_idx = indices[val_end:]

    X_train = [X[i] for i in train_idx]
    y_train = [y[i] for i in train_idx]
    X_val = [X[i] for i in val_idx]
    y_val = [y[i] for i in val_idx]
    X_test = [X[i] for i in test_idx]
    y_test = [y[i] for i in test_idx]

    return X_train, y_train, X_val, y_val, X_test, y_test
```

### 第 2 步:K 折与分层 K 折交叉验证(K-fold và K-fold stratified cross-validation)

```python
def kfold_split(n, k=5, seed=42):
    random.seed(seed)
    indices = list(range(n))
    random.shuffle(indices)

    fold_size = n // k
    folds = []

    for i in range(k):
        start = i * fold_size
        end = start + fold_size if i < k - 1 else n
        val_idx = indices[start:end]
        train_idx = indices[:start] + indices[end:]
        folds.append((train_idx, val_idx))

    return folds


def stratified_kfold_split(y, k=5, seed=42):
    random.seed(seed)

    class_indices = {}
    for i, label in enumerate(y):
        class_indices.setdefault(label, []).append(i)

    for label in class_indices:
        random.shuffle(class_indices[label])

    folds = [{"train": [], "val": []} for _ in range(k)]

    for label, indices in class_indices.items():
        fold_size = len(indices) // k
        for i in range(k):
            start = i * fold_size
            end = start + fold_size if i < k - 1 else len(indices)
            val_part = indices[start:end]
            train_part = indices[:start] + indices[end:]
            folds[i]["val"].extend(val_part)
            folds[i]["train"].extend(train_part)

    return [(f["train"], f["val"]) for f in folds]


def cross_validate(X, y, model_fn, k=5, metric_fn=None, stratified=False):
    n = len(X)

    if stratified:
        folds = stratified_kfold_split(y, k)
    else:
        folds = kfold_split(n, k)

    scores = []
    for train_idx, val_idx in folds:
        X_train = [X[i] for i in train_idx]
        y_train = [y[i] for i in train_idx]
        X_val = [X[i] for i in val_idx]
        y_val = [y[i] for i in val_idx]

        model = model_fn()
        model.fit(X_train, y_train)
        predictions = [model.predict(x) for x in X_val]

        if metric_fn:
            score = metric_fn(y_val, predictions)
        else:
            score = sum(1 for yt, yp in zip(y_val, predictions) if yt == yp) / len(y_val)
        scores.append(score)

    return scores
```

### 第3 步:混矩阵与分类指标(Mátrix lẫn lộn và các métrics phân loại)

```python
def confusion_matrix(y_true, y_pred):
    tp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 1)
    tn = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 0 and yp == 0)
    fp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 0 and yp == 1)
    fn = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 0)
    return tp, tn, fp, fn


def accuracy(y_true, y_pred):
    tp, tn, fp, fn = confusion_matrix(y_true, y_pred)
    total = tp + tn + fp + fn
    return (tp + tn) / total if total > 0 else 0.0


def precision(y_true, y_pred):
    tp, tn, fp, fn = confusion_matrix(y_true, y_pred)
    return tp / (tp + fp) if (tp + fp) > 0 else 0.0


def recall(y_true, y_pred):
    tp, tn, fp, fn = confusion_matrix(y_true, y_pred)
    return tp / (tp + fn) if (tp + fn) > 0 else 0.0


def f1_score(y_true, y_pred):
    p = precision(y_true, y_pred)
    r = recall(y_true, y_pred)
    return 2 * p * r / (p + r) if (p + r) > 0 else 0.0


def roc_curve(y_true, y_scores):
    thresholds = sorted(set(y_scores), reverse=True)
    tpr_list = []
    fpr_list = []

    total_positives = sum(y_true)
    total_negatives = len(y_true) - total_positives

    for threshold in thresholds:
        y_pred = [1 if s >= threshold else 0 for s in y_scores]
        tp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 1)
        fp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 0 and yp == 1)

        tpr = tp / total_positives if total_positives > 0 else 0.0
        fpr = fp / total_negatives if total_negatives > 0 else 0.0

        tpr_list.append(tpr)
        fpr_list.append(fpr)

    return fpr_list, tpr_list, thresholds


def auc_roc(y_true, y_scores):
    fpr_list, tpr_list, _ = roc_curve(y_true, y_scores)

    pairs = sorted(zip(fpr_list, tpr_list))
    fpr_sorted = [p[0] for p in pairs]
    tpr_sorted = [p[1] for p in pairs]

    area = 0.0
    for i in range(1, len(fpr_sorted)):
        width = fpr_sorted[i] - fpr_sorted[i - 1]
        height = (tpr_sorted[i] + tpr_sorted[i - 1]) / 2
        area += width * height

    return area
```

### 第 4 步: 归归指标 (đường đo sự lùi)

```python
def mse(y_true, y_pred):
    n = len(y_true)
    return sum((yt - yp) ** 2 for yt, yp in zip(y_true, y_pred)) / n


def rmse(y_true, y_pred):
    return math.sqrt(mse(y_true, y_pred))


def mae(y_true, y_pred):
    n = len(y_true)
    return sum(abs(yt - yp) for yt, yp in zip(y_true, y_pred)) / n


def r_squared(y_true, y_pred):
    mean_y = sum(y_true) / len(y_true)
    ss_res = sum((yt - yp) ** 2 for yt, yp in zip(y_true, y_pred))
    ss_tot = sum((yt - mean_y) ** 2 for yt in y_true)
    if ss_tot == 0:
        return 0.0
    return 1.0 - ss_res / ss_tot
```

### 第 5 步:学习曲线 (phong đường học tập)

```python
def learning_curve(X, y, model_fn, metric_fn, train_sizes=None, val_ratio=0.2, seed=42):
    random.seed(seed)
    n = len(X)
    indices = list(range(n))
    random.shuffle(indices)

    val_size = int(n * val_ratio)
    val_idx = indices[:val_size]
    pool_idx = indices[val_size:]

    X_val = [X[i] for i in val_idx]
    y_val = [y[i] for i in val_idx]

    if train_sizes is None:
        train_sizes = [int(len(pool_idx) * r) for r in [0.1, 0.2, 0.4, 0.6, 0.8, 1.0]]

    train_scores = []
    val_scores = []

    for size in train_sizes:
        subset = pool_idx[:size]
        X_train = [X[i] for i in subset]
        y_train = [y[i] for i in subset]

        model = model_fn()
        model.fit(X_train, y_train)

        train_pred = [model.predict(x) for x in X_train]
        val_pred = [model.predict(x) for x in X_val]

        train_scores.append(metric_fn(y_train, train_pred))
        val_scores.append(metric_fn(y_val, val_pred))

    return train_sizes, train_scores, val_scores
```

### 第 6 步:用于测试的简单分类器及完整演示(Một trình phân loại đơn giản để thử nghiệm, cộng với bản demo đầy đủ)

```python
class SimpleLogistic:
    def __init__(self, lr=0.1, epochs=100):
        self.lr = lr
        self.epochs = epochs
        self.weights = None
        self.bias = 0.0

    def sigmoid(self, z):
        z = max(-500, min(500, z))
        return 1.0 / (1.0 + math.exp(-z))

    def fit(self, X, y):
        n_features = len(X[0])
        self.weights = [0.0] * n_features
        self.bias = 0.0

        for _ in range(self.epochs):
            for xi, yi in zip(X, y):
                z = sum(w * x for w, x in zip(self.weights, xi)) + self.bias
                pred = self.sigmoid(z)
                error = yi - pred
                for j in range(n_features):
                    self.weights[j] += self.lr * error * xi[j]
                self.bias += self.lr * error

    def predict_proba(self, x):
        z = sum(w * xi for w, xi in zip(self.weights, x)) + self.bias
        return self.sigmoid(z)

    def predict(self, x):
        return 1 if self.predict_proba(x) >= 0.5 else 0


class SimpleLinearRegression:
    def __init__(self, lr=0.001, epochs=200):
        self.lr = lr
        self.epochs = epochs
        self.weights = None
        self.bias = 0.0

    def fit(self, X, y):
        n_features = len(X[0])
        self.weights = [0.0] * n_features
        self.bias = 0.0
        n = len(X)

        for _ in range(self.epochs):
            for xi, yi in zip(X, y):
                pred = sum(w * x for w, x in zip(self.weights, xi)) + self.bias
                error = yi - pred
                for j in range(n_features):
                    self.weights[j] += self.lr * error * xi[j] / n
                self.bias += self.lr * error / n

    def predict(self, x):
        return sum(w * xi for w, xi in zip(self.weights, x)) + self.bias


def standardize(values):
    n = len(values)
    mean = sum(values) / n
    var = sum((v - mean) ** 2 for v in values) / n
    std = math.sqrt(var) if var > 0 else 1.0
    return [(v - mean) / std for v in values], mean, std


def make_classification_data(n=300, seed=42):
    random.seed(seed)
    X = []
    y = []
    for _ in range(n):
        x1 = random.gauss(0, 1)
        x2 = random.gauss(0, 1)
        label = 1 if (x1 + x2 + random.gauss(0, 0.5)) > 0 else 0
        X.append([x1, x2])
        y.append(label)
    return X, y


def make_regression_data(n=200, seed=42):
    random.seed(seed)
    X = []
    y = []
    for _ in range(n):
        x1 = random.uniform(0, 10)
        x2 = random.uniform(0, 5)
        target = 3 * x1 + 2 * x2 + random.gauss(0, 2)
        X.append([x1, x2])
        y.append(target)
    return X, y


def make_imbalanced_data(n=300, minority_ratio=0.05, seed=42):
    random.seed(seed)
    X = []
    y = []
    for _ in range(n):
        if random.random() < minority_ratio:
            x1 = random.gauss(3, 0.5)
            x2 = random.gauss(3, 0.5)
            label = 1
        else:
            x1 = random.gauss(0, 1)
            x2 = random.gauss(0, 1)
            label = 0
        X.append([x1, x2])
        y.append(label)
    return X, y


if __name__ == "__main__":
    X_clf, y_clf = make_classification_data(300)

    print("=== Train/Validation/Test Split ===")
    X_train, y_train, X_val, y_val, X_test, y_test = train_val_test_split(X_clf, y_clf)
    print(f"  Train: {len(X_train)}, Val: {len(X_val)}, Test: {len(X_test)}")
    print(f"  Train class distribution: {sum(y_train)}/{len(y_train)} positive")
    print(f"  Val class distribution: {sum(y_val)}/{len(y_val)} positive")

    model = SimpleLogistic(lr=0.1, epochs=200)
    model.fit(X_train, y_train)

    print("\n=== Classification Metrics ===")
    y_pred = [model.predict(x) for x in X_test]
    tp, tn, fp, fn = confusion_matrix(y_test, y_pred)
    print(f"  Confusion matrix: TP={tp}, TN={tn}, FP={fp}, FN={fn}")
    print(f"  Accuracy:  {accuracy(y_test, y_pred):.4f}")
    print(f"  Precision: {precision(y_test, y_pred):.4f}")
    print(f"  Recall:    {recall(y_test, y_pred):.4f}")
    print(f"  F1 Score:  {f1_score(y_test, y_pred):.4f}")

    y_scores = [model.predict_proba(x) for x in X_test]
    auc = auc_roc(y_test, y_scores)
    print(f"  AUC-ROC:   {auc:.4f}")

    print("\n=== K-Fold Cross-Validation (K=5) ===")
    cv_scores = cross_validate(
        X_clf, y_clf,
        model_fn=lambda: SimpleLogistic(lr=0.1, epochs=200),
        k=5,
        metric_fn=accuracy,
    )
    mean_cv = sum(cv_scores) / len(cv_scores)
    std_cv = math.sqrt(sum((s - mean_cv) ** 2 for s in cv_scores) / len(cv_scores))
    print(f"  Fold scores: {[round(s, 4) for s in cv_scores]}")
    print(f"  Mean: {mean_cv:.4f} (+/- {std_cv:.4f})")

    print("\n=== Stratified K-Fold Cross-Validation (K=5) ===")
    strat_scores = cross_validate(
        X_clf, y_clf,
        model_fn=lambda: SimpleLogistic(lr=0.1, epochs=200),
        k=5,
        metric_fn=accuracy,
        stratified=True,
    )
    strat_mean = sum(strat_scores) / len(strat_scores)
    strat_std = math.sqrt(sum((s - strat_mean) ** 2 for s in strat_scores) / len(strat_scores))
    print(f"  Fold scores: {[round(s, 4) for s in strat_scores]}")
    print(f"  Mean: {strat_mean:.4f} (+/- {strat_std:.4f})")

    print("\n=== Imbalanced Data: Why Accuracy Lies ===")
    X_imb, y_imb = make_imbalanced_data(300, minority_ratio=0.05)
    positives = sum(y_imb)
    print(f"  Class distribution: {positives} positive, {len(y_imb) - positives} negative ({positives/len(y_imb)*100:.1f}% positive)")

    always_negative = [0] * len(y_imb)
    print(f"  Always-negative baseline:")
    print(f"    Accuracy:  {accuracy(y_imb, always_negative):.4f}")
    print(f"    Precision: {precision(y_imb, always_negative):.4f}")
    print(f"    Recall:    {recall(y_imb, always_negative):.4f}")
    print(f"    F1 Score:  {f1_score(y_imb, always_negative):.4f}")

    X_tr_i, y_tr_i, X_v_i, y_v_i, X_te_i, y_te_i = train_val_test_split(X_imb, y_imb)
    model_imb = SimpleLogistic(lr=0.5, epochs=500)
    model_imb.fit(X_tr_i, y_tr_i)
    y_pred_imb = [model_imb.predict(x) for x in X_te_i]
    print(f"\n  Trained model on imbalanced data:")
    print(f"    Accuracy:  {accuracy(y_te_i, y_pred_imb):.4f}")
    print(f"    Precision: {precision(y_te_i, y_pred_imb):.4f}")
    print(f"    Recall:    {recall(y_te_i, y_pred_imb):.4f}")
    print(f"    F1 Score:  {f1_score(y_te_i, y_pred_imb):.4f}")

    print("\n=== Regression Metrics ===")
    X_reg, y_reg = make_regression_data(200)

    col0 = [x[0] for x in X_reg]
    col1 = [x[1] for x in X_reg]
    col0_s, m0, s0 = standardize(col0)
    col1_s, m1, s1 = standardize(col1)
    X_reg_scaled = [[col0_s[i], col1_s[i]] for i in range(len(X_reg))]

    X_tr_r, y_tr_r, X_v_r, y_v_r, X_te_r, y_te_r = train_val_test_split(X_reg_scaled, y_reg)
    reg_model = SimpleLinearRegression(lr=0.01, epochs=500)
    reg_model.fit(X_tr_r, y_tr_r)
    y_pred_r = [reg_model.predict(x) for x in X_te_r]

    print(f"  MSE:       {mse(y_te_r, y_pred_r):.4f}")
    print(f"  RMSE:      {rmse(y_te_r, y_pred_r):.4f}")
    print(f"  MAE:       {mae(y_te_r, y_pred_r):.4f}")
    print(f"  R-squared: {r_squared(y_te_r, y_pred_r):.4f}")

    mean_baseline = [sum(y_tr_r) / len(y_tr_r)] * len(y_te_r)
    print(f"\n  Mean baseline:")
    print(f"    MSE:       {mse(y_te_r, mean_baseline):.4f}")
    print(f"    R-squared: {r_squared(y_te_r, mean_baseline):.4f}")

    print("\n=== Learning Curve ===")
    sizes, train_sc, val_sc = learning_curve(
        X_clf, y_clf,
        model_fn=lambda: SimpleLogistic(lr=0.1, epochs=200),
        metric_fn=accuracy,
    )
    print(f"  {'Size':>6} {'Train':>8} {'Val':>8}")
    for s, tr, va in zip(sizes, train_sc, val_sc):
        print(f"  {s:>6} {tr:>8.4f} {va:>8.4f}")

    print("\n=== Statistical Model Comparison ===")
    model_a_scores = cross_validate(
        X_clf, y_clf,
        model_fn=lambda: SimpleLogistic(lr=0.1, epochs=100),
        k=5, metric_fn=accuracy,
    )
    model_b_scores = cross_validate(
        X_clf, y_clf,
        model_fn=lambda: SimpleLogistic(lr=0.1, epochs=500),
        k=5, metric_fn=accuracy,
    )
    diffs = [a - b for a, b in zip(model_a_scores, model_b_scores)]
    mean_diff = sum(diffs) / len(diffs)
    std_diff = math.sqrt(sum((d - mean_diff) ** 2 for d in diffs) / len(diffs))
    t_stat = mean_diff / (std_diff / math.sqrt(len(diffs))) if std_diff > 0 else 0.0
    print(f"  Model A (100 epochs) mean: {sum(model_a_scores)/len(model_a_scores):.4f}")
    print(f"  Model B (500 epochs) mean: {sum(model_b_scores)/len(model_b_scores):.4f}")
    print(f"  Mean difference: {mean_diff:.4f}")
    print(f"  Paired t-statistic: {t_stat:.4f}")
    print(f"  (|t| > 2.78 for significance at p<0.05 with df=4)")
```

## 实际应用( Sử dụng nó)

Sử dụng các phương pháp học tập nhỏ, bạn có thể đánh giá sự tham gia vào dòng công việc:

```python
from sklearn.model_selection import cross_val_score, StratifiedKFold, learning_curve
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix, mean_squared_error, r2_score,
)
from sklearn.linear_model import LogisticRegression

model = LogisticRegression()
scores = cross_val_score(model, X, y, cv=StratifiedKFold(5), scoring="f1")
```

Từ 0 thực hiện phiên bản chính xác hiển thị giao thông chứng nhận trong làm gì (không có phép thuật, chỉ cho vòng lặp và chỉ dẫn theo dõi)

## 交付成果(Ship It)

本课产 出:
- `outputs/skill-evaluation.md`: bao gồm kỹ năng phân loại và đánh giá chiến lược mô hình trở lại

## 练习(Các bài tập)

1. 实现精确率召回率曲线(Precision-Retall Curve,PR): vẽ các mối quan hệ giữa tỷ lệ chính xác và tỷ lệ召回, tính toán tỷ lệ chính xác trung bình, tức là PR 曲线下面积) ⋅ 在不平衡数据集上比较 PR 和 ROC 曲线,解释各自何时有更多信息量──
2. 构建嵌套交叉验证(Nested Cross-validation) vòng: extern layer evaluate model performance, interna layer adjustment superparaments── dùng nó một cách công bằng so sánh hai mô hình, không để chứng minh dữ liệu bị rò rỉ đến trong đánh giá──
3. 实现用于模型比较的置换检验(Permutation Test):打乱标签、重新训练并测量性能──重复 100次构建零假设分布(Null Distribution), theo tính toán này p 值 của thực tế模型性能的──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 过拟合（Overfitting） | “记住训练数据” | 模型捕捉训练数据中的噪声，在训练数据上好，在未见数据上差 |
| 交叉验证（Cross-validation） | “在不同子集上测试” | 系统轮换用于验证的数据部分，对所有轮换结果取平均 |
| 精确率（Precision） | “预测正例中有多少正确” | $TP / (TP + FP)$：预测正例中实际为正的比例 |
| 召回率（Recall） | “找到了多少实际正例” | $TP / (TP + FN)$：实际正例中被正确识别的比例 |
| AUC-ROC | “模型区分类别的能力” | 所有阈值下真阳性率对假阳性率曲线的面积，从 0.5（随机）到 1.0（完美） |
| 决定系数（R-squared） | “解释了多少方差” | $1 - (\text{sum of squared residuals} / \text{total sum of squares})$：模型捕捉的目标方差比例 |
| 数据泄漏（Data Leakage） | “模型作弊了” | 训练时使用预测时不可获得的信息，导致评估乐观 |
| 学习曲线（Learning Curve） | “数据增多时性能如何变化” | 训练、验证分数相对于训练集大小的图，揭示欠拟合或过拟合 |
| 分层划分（Stratified Split） | “保持类别比例平衡” | 划分数据，使每个子集的各类别比例与完整数据集相同 |

## 延伸阅读(Vì tiếp tục đọc)

- [scikit-learn 模型选择指南（Model Selection Guide）](https://scikit-learn.org/stable/model_selection.html):交叉验证、指标及超参数调优的完整参考
- [准确率之外：精确率与召回率（Beyond Accuracy: Precision and Recall，Google ML Crash Course）](https://developers.google.com/machine-learning/crash-course/classification/precision-and-recall)Kết hợp với các ví dụ của giải thích rõ ràng
- [交叉验证过程综述（A Survey of Cross-Validation Procedures，Arlot 与 Celisse，2010）](https://projecteuclid.org/journals/statistics-surveys/volume-4/issue-none/A-survey-of-cross-validation-procedures-for-model-selection/10.1214/09-SS054.full): Cần thận trọng thảo luận về các chiến lược kiểm tra giao thông khác nhau
