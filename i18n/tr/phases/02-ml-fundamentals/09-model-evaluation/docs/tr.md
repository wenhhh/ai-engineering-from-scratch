# 模型评估(Model Değerlendirme)

> Model iyi mi, nasıl ölçtüğüne bağlıdır.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 1（概率与分布、机器学习统计学），阶段 2 第 1–8 课
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- K 折及分层 K 折交叉验证, açıklama 零 gerçekleştirmek
- 0 hesaplama kesinlik oranı, çağrı oranı, F1 ̊AUC-ROC, ve geri dönüş göstergesi MSE ̊RMSE ̊MAE ̊R kare
- 解讀学习曲线, teşhis modeli yüksek özenli veya yüksek özenli
- 识别常见评估错误,包括数据泄漏、标志选择错误和测试集污染

## 问题(Problem)

Bir model eğitmişsin, veriler üzerinde %95 doğruluk oranı elde etmişsin.

Belki iyi, belki kötü. Eğer 95% veri aynı sınıfa aitse, daima tahmin edilir. Bu sınıfın modeli 95% doğruluk oranına sahip olabilir, ancak tamamen kullanılmaz. Eğer eğitimde kullanılan aynı veri gruplarına değerlendirirse, 95% hiçbir anlam ifade etmez, çünkü model sadece cevapları hatırlayabilir. Eğer veri zamanlı bilgiyle dolu ise, bölünmeden önce bir karmaşa içinde olursun, model gelecekte veri önceden tahmin eder.

Model değerlendirme çoğu makinel öğrenme projesinin yanlış olduğu yerlerdir. Hata göstergesi kötü modellerin iyi görünmesini sağlar, yanlış ayırt etmeyi sağlar, modellerin aldatılmasını sağlar, yanlış karşılaştırmayı yaparken daha kötü bir model seçersin. Doğru değerlendirme seçilebilir bir şey değildir: modellerin üretim sırasında çalışabileceğini belirler, gerçek verileri de görmezden gelir.

## 概念(Konsep)

### 訓練、验证、测试(Tren, Valide, Test)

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

Üç çeşit kullanım:

- **训练集（Training Set）**Bu verilerden öğrenmek, eğitim sırasında bu örnekleri görmek için.
- **验证集（Validation Set）**Modeller üzerinde eğitim görmez, ancak kararlarınız üzerinde etkilenecektir.
- **测试集（Test Set）**Test performansını tekrar gözden geçirirsek, artık test kümesi değil, ikinci test kümesi haline gelir.

测试集是留出保证 (Hold-out Garanti), raporun performansının gerçek görünmeyen veriler üzerinde gösterilmesini sağlamak için.

### K 折交叉验证(K-Fold Çarşı Geçerlilik)

Küçük veri kitlesinde, tek bir eğitim/tesdiyatı ayırarak veri kaybı, daha fazla gürültü oluşturur.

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

1. Verileri ayırırız.$K$个等大折
2. Her bir dönüş için, diğerleri için.$K-1$Bu sefer de bir sınavdan geçiyorum.
3. - Evet .$K$个验证分数取平均

$K=5$Ya da$K=10$Bu standart seçim. Her veri noktası bir kez doğrulanmak için kullanılır.

**分层 K 折（Stratified K-fold）**Eğer veri merkezi A sınıfı %70'i oluşturursa, B sınıfı %30'u oluşturursa, her bir kırılma oranı da neredeyse aynıdır.

### 分类指标(Tarifleme Metrikleri)

**混淆矩阵（Confusion Matrix）**Bu her şeyin temelidir.

|  | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 真阳性（True Positive，TP） | 假阴性（False Negative，FN） |
| 实际为负 | 假阳性（False Positive，FP） | 真阴性（True Negative，TN） |

Diğer göstergeleri bu yöntemi kullanarak yönlendirilir:

- **准确率（Accuracy）**= $(TP + TN) / (TP + TN + FP + FN)$                                                                                                                                                                                                                                                              
- **精确率（Precision）**= $TP / (TP + FP)$◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊     ◊                                                                                                                                                                                                                  
- **召回率（Recall，灵敏度 Sensitivity）**= $TP / (TP + FN)$◊ Gerçek durumlarda ne kadar bulmuşsunuz?
- **F1 分数（F1 Score）**= $2 \cdot \text{precision} \cdot \text{recall} / (\text{precision} + \text{recall})$❖ Düzeltme oranı ve geri dönüş oranı arasındaki düzenleme ve ortalama sayısı, ikincisi dengeye yönelik olarak belirgin bir öncelik derecesi yoktur.
- **受试者工作特征曲线下面积（Area Under the Receiver Operating Characteristic Curve，AUC-ROC）**Bu, değerlerin değerinin değerini ölçmek için kullanılan bir modelin değerinin değerini ölçmek için kullanılır.

### 回归指标(Regresyon Metrikleri)

- **均方误差（Mean Squared Error，MSE）**= $\text{mean}((y_{\text{true}} - y_{\text{pred}})^2)$◊ Çekirde ceza büyük hata, anormal değerlere duyarlı
- **均方根误差（Root Mean Squared Error，RMSE）**= $\sqrt{\text{MSE}}$◊ hedef değişim birimleri ile aynı, MSE'den daha kolay açıklanmaktadır.
- **平均绝对误差（Mean Absolute Error，MAE）**= $\text{mean}(\lvert y_{\text{true}} - y_{\text{pred}} \rvert)$◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊  ◊ ◊                                                                                                                                                                                                                                   
- **决定系数（R-squared）**= $1 - SS_{\text{res}} / SS_{\text{tot}}$, içinden $SS_{\text{res}} = \sum (y_{\text{true}} - y_{\text{pred}})^2$- Evet .$SS_{\text{tot}} = \sum (y_{\text{true}} - y_{\text{mean}})^2$◊ Model açıklama oranı ◊$R^2 = 1.0$- Tamam.$R^2 = 0.0$%2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2$R^2$- Hayır.

### 学习曲线(Öğrenme eğri)

绘画训练和验证分数 练习集大小变化的曲线:

- **高偏差（High Bias，欠拟合）**İki eğrilik de düşük derecede oluşmaktadır.
- **高方差（High Variance，过拟合）**Eğitim puanları yüksek, test puanları çok daha düşük, fark çok büyük.

### 验证曲线(Validasyon eğri)

 çizim eğitim ve test sayı bir süper parametre değişim eğilimi ile:

- 复杂度低时:两个分数都低,即不合适
- 复杂度合适时: iki分数都高且接近
- 复杂度高时: eğitim oranı hala yüksektir,验证分数 düşer, yani aşırı derecede uygun

验证分数 zirve değerine ulaştığında, 应对的超参数值就是最佳值──

### 常见评估错误 (Sık değerlendirme hataları)

**数据泄漏（Data Leakage）**Test set bilgi sızdırılması eğitim sırasında. Örneğin, tüm veri kümesi üzerinde bir kısaltıcı olarak hazırlanmıştır, zaman dizisi önceden tahminlerde gelecek verileri içerir, hedefden gelen özellikleri kullanır.

**类别不平衡（Class Imbalance）**%99'da yasal işlem, %1'de dolandırıcılık. %99'da doğruluk oranı vardır.

**指标错误**Bu nedenle, bu durumun daha da iyi bir sonucu olarak ortaya çıkması gerekir.

**不使用分层划分**Bilgi eksikliği, zamanla bölünmüşken, test eksikliği sadece çok az sayıda örnekle gerçekleşebilir, bu da tahminlerin dengesiz olmasına neden olur.

**测试过于频繁**Test performansı düzenlenmiştir, tüm testleme kitleri için uygun.

```figure
precision-recall-threshold
```

## 动手实现(Build It)

### 第 1 步: training/验证/测试划分(Tren/validasyon/test bölümü)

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

### 第 2 步:K 折与分层 K 折交叉验证(K katlı ve katlı K katlı çapraz onaylama)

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

### 第3 步:混矩阵与分类指标(Konuşma matrisi ve sınıflandırma metrikleri)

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

### 第4 步: 归归指标 (Regresyon ölçümleri)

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

### 第 5 步:学习曲线 (Öğrenme eğri)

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

### 第 6 步:用于测试的简单分类器及完整演示(Teste için basit bir sınıflandırıcı, ek olarak tam demo)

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

## 实际应用(Use It)

Küçük öğrenme kullanarak iş akışına yerleşmeyi değerlendirebilirsiniz:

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

Bu, bir dizi farklı sınıf oranını korumak için neden önemli olduğunu göstermek için bir dizi farklı sınıf oranını oluşturmak için bir dizi farklı sınıf oranını oluşturmak için bir dizi farklı sınıflandırma yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapımı yapışılmış yapışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışışış

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/skill-evaluation.md`Kategori ve dönüş modeli değerlendirme stratejisi becerilerini kapsar:

## 练习(Eğitimler)

1. 实现精确率召回率曲线(Precision-Retall Curve,PR): farklı 值下精确率与召回率的关系,计算平均精确率(平均精确率,即 PR 曲线下面积) ⋅在不平衡数据集上比较 PR 和 ROC 曲线,解释各自何时有更多信息量──
2. 构建嵌套交叉验证(Nested Cross-validation) döngüsü: dış kattaki değerlendirme modeli performansı, iç kattaki düzenleme süperparamantalı。
3. 实现用于模型比较的置换检验(Permutation Test):打乱标签、重新训练并测量性能──重复 100 次构建零假设分布(ZERO Distribution), bu hesaplama gerçek model özelliklerinin p △ değerine göre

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

## 延伸阅读(Daha Fazla Okumak)

- [scikit-learn 模型选择指南（Model Selection Guide）](https://scikit-learn.org/stable/model_selection.html)Bu nedenle, bu durumun bir diğer nedeni de, bu durumun daha da ciddiye alınmasıdır.
- [准确率之外：精确率与召回率（Beyond Accuracy: Precision and Recall，Google ML Crash Course）](https://developers.google.com/machine-learning/crash-course/classification/precision-and-recall)Çözüm: Çözüm örneği net açıklama
- [交叉验证过程综述（A Survey of Cross-Validation Procedures，Arlot 与 Celisse，2010）](https://projecteuclid.org/journals/statistics-surveys/volume-4/issue-none/A-survey-of-cross-validation-procedures-for-model-selection/10.1214/09-SS054.full)Şöyle diyor: "Düşünçli olmak için farklı yöntemleri kullanın.
