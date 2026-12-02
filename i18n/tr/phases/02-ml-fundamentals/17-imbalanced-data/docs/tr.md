# 处理不平衡数据(Düzselsiz Verilerle İşlem)

> %99'ın verileri normal olduğunda, doğruluk oranı yalan.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课，尤其是评估指标（Evaluation Metrics）
**Time:** 约 90 分钟

## 学习目标(Eğitim hedefleri)

- SMOTE'yi gerçekleştirmek, Sintez Over Sampling ile Asan Kopyalanma arasındaki farkı açıklamak
- F1 、AUPRC 和马修斯 相关系数 (Matthews Korrelation Coefficient) yerine doğru oranı değerlendirmek
- Klas ağırlığı) 值调优 (值调优)  Eğlence ayarlaması) 重采样 (重采样) 策略,为给定不平衡比例选择合适方法
-  yapılandırma  SMOTE 类权重和值优化 完整不平衡数据流水线

## 问题(Problem)

Sen bir sahtekarlık test modeli oluşturduğun, doğruluk oranı %99.9'u elde ettiğini fark ettin. Sonra da her işlem için sahtekarlıktan uzak bir tahmin olduğunu fark ettin.

Bu bir program hatası değil. Sadece %0,1'lik bir işlem dolandırıcılık olduğunda, bu çok mantıklıdır.

Gerçek önemli bölge olayları: hastalık teşhisi pozitiflik oranı 1%, internet saldırısı oranı 0.01%, üretim eksikliği oranı 0.5%, çöp posta oranı 20%, müşteri kayıp oranı 5%── az sayı daha önemli, daha nadirdir.

 doğruluk oranı başarısızlığa uğrar, çünkü tüm doğru tahminlere eşit bakılır.  doğruluk normal işlemleri normal işlemlerle doğru sahtekarlık yakalama ile aynı şekilde katkı sağlar; ancak sahtekarlık yakalama, modelin var olmasının tüm nedenidir.

## 核心概念(Köncept)

### 准确率为何失效 (Neden doğruluk başarısız)

考虑 1000 个样本的数据集:990 个负类,10 个正类――一个始终预测负类模型:

|  | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 0 (TP) | 10 (FN) |
| 实际为负 | 0 (FP) | 990 (TN) |

```math
\text{Accuracy} = (0 + 990) / 1000 = 99.0\%
```

Modelle herhangi bir aldatmaca, hastalık veya eksikliği tespit etmedi, ancak doğruluk oranı %99 diyor.

### Daha iyi bir gösterge ((Better Metrics)

**精确率（Precision）**= $\text{TP} / (\text{TP} + \text{FP})$ Bütün doğru tipte örnekler arasında, doğru olarak ne kadar gerçek var?

**召回率（Recall）**= $\text{TP} / (\text{TP} + \text{FN})$Bütün gerçek gerçekler arasında, ne kadar yakalanmış?

**F1 得分（F1 Score）**= $2 \cdot \text{precision} \cdot \text{recall} / (\text{precision} + \text{recall})$                                                                                                                                                                                                                                                              

**F-beta 得分（F-beta Score）**= $(1 + \beta^2) \cdot \text{precision} \cdot \text{recall} / (\beta^2 \cdot \text{precision} + \text{recall})$- Evet.$\beta > 1$时更重视召回率,$\beta < 1$时更重视精确率──欺诈检测常用F2,因为漏掉欺诈比误报更糟──

**精确率–召回率曲线下面积（Area Under Precision-Recall Curve，AUPRC）**◊ AUC-ROC'ye benzer, ancak dengesiz verilere karşı daha fazla bilgi var. ◊ Asasono classificador's AUPRC's ease of right class ratio, ROC'nin temel hattı gibi değil 0.5'dir, bu nedenle iyileşmeyi daha kolay görmektedir.

**马修斯相关系数（Matthews Correlation Coefficient）**= $(\text{TP} \cdot \text{TN} - \text{FP} \cdot \text{FN}) / \sqrt{(\text{TP}+\text{FP})(\text{TP}+\text{FN})(\text{TN}+\text{FP})(\text{TN}+\text{FN})}$❖ Sınıf boyutları arasındaki fark çok büyük olsa da, sadece iki sınıfın modelinin iyi performans göstermesi ve yüksek puanlar vermesi gerekir.

Yukarıdaki  Always                                                                                                                                                                                                                                                            $\text{precision} = 0/0$, tanımlanmamış, genellikle 0 olarak belirlenir;$\text{recall} = 0/10 = 0$- ...$\text{F1} = 0$- ...$\text{MCC} = 0$Bu göstergeler, modelin değersiz olduğunu doğru göstermektedir.

### Çekilmez Veri Kaynakları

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

### 合成少数类过采样技术(SMOTE: Sintez Azınlık Üzerinde Örnekleme Tekniği)

随机过采样复制现有少数类型样本――有效,但是模型反复看到完全相同的点,存在过拟合风险――

SMOTE  oluşturmak mantıklı ama değil bir kopyası yeni yapılmış az sayıdaki örnekler。 algoritması aşağıdaki gibi:

1. Her küçük bir örneğe göre.$x$, diğer küçük örnekler arasında aramak$k$个最近邻居
2. # Bir komşunu seçmek için #
3. - Evet .$x$Komşularla arasındaki bağlantılarda yeni örnekler oluşturmak

公式为:`new_sample = x + random(0, 1) * (neighbor - x)`

Bu, gerçek bir az sınıf noktası değerinde, aynı özellikli uzay bölgesinde örnek oluşturur, sadece kopyalama verisi değil.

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

### 采样策略比较(Önceleme Strategileri karşılaştırıldı)

**随机过采样（Random Oversampling）**: Sayıyı çoğunluk sınıfıyla aynı hale getirerek, küçük bir örneği kopyalayın.
- 优点:简单, hiçbir bilgi kaybı yok
- 缺点: tamamen重复的点导致过适合,训练时间增加

**随机欠采样（Random Undersampling）**: %2'den %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'e %2'
- 优点: training快,简单
- 缺点: kullanışlı bir veri türünün çoğu, daha fazla

**SMOTE**:Sözleme değerinin oluşturulması ile küçük bir örneğe sahiptir.
- 优点: yeni veri noktası oluşturmak, oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla oranla
- 缺点:可能在决策边界附近产生噪音样本,不考虑多数类分布

| 策略 | 数据变化 | 风险 | 适用情况 |
|----------|-------------|------|-------------|
| 过采样（Oversample） | 复制少数类 | 过拟合 | 小数据集、中度不平衡 |
| 欠采样（Undersample） | 删除多数类 | 信息损失 | 大数据集、希望训练快 |
| SMOTE | 添加合成少数类 | 边界噪声 | 中度不平衡，少数类样本足够用于 k 近邻 |

### 类别权重(Sınıf ağırlıkları)

Verileri değiştirmek değil, modelin hatalarla ilgili davranışı değiştirmek.

950 負类,50 正类二分类 sorular içeren:
- 负类权重 = $n_{\text{samples}} / (2 \cdot n_{\text{negative}}) = 1000 / (2 \cdot 950) = 0.526$
- Çekilme$n_{\text{samples}} / (2 \cdot n_{\text{positive}}) = 1000 / (2 \cdot 50) = 10.0$

Normal ağırlık, negatif sınıfın 19 katıdır. Normal sınıfın fiyatı, yanlış sınıfın 19 negatif sınıfın fiyatına eşittir.

Logiği geri dönüşte, bu kayıp işlevi değiştirir:

```math
\text{weighted\_loss} = -\sum \bigl( w_i \cdot [y_i \log(p_i) + (1-y_i) \log(1-p_i)] \bigr)
```

İçlerinden $w_i$取決於样本 $i$Çeviri:

Bu nedenle, daha hızlı, de tekrarlı örnek getirilen aşırı uygun risklerden kaçınmak için yeni veri noktası oluşturmak gerekmez.

### 值调优(Dönüşüm Düzenleme)

% % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % %$P(\text{positive}) \ge 0.5$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

過程如下:
1. 訓練模型
2. 获取验证集预测概率
3. 遍历 0.0 to 1.0 值
4. F1 veya seçilen gösterge için her değer hesaplanır
5. 选择使指标最大的值 选择使指标最大的值 选择使指标最大的值 选择使指标最大的值 选择使指标最大的值

```mermaid
flowchart LR
    A[模型] --> B[预测概率]
    B --> C[遍历 0.0 到 1.0 的阈值]
    C --> D[计算各阈值的 F1]
    D --> E[选择最佳阈值]
    E --> F[用于生产]
```

Bu bir dolandırıcılık işlemidir .$P(\text{fraud}) = 0.15$0,5  değerinin aldatıcı olmayan olarak değerlendirilmesi, 10  değerinin doğru şekilde ele alınması 0,10  değerinin doğru şekilde ele alınması                                                                                                                                                                                                                                          

### 成本敏感学习(Kost-Sensitive Öğrenme)

Bu, kategorinin ağırlıklı olarak kullanılması için birleştirilmiş maliyet kullanmak yerine, belirli bir yanlış sınıflandırma maliyetini belirlemek için kullanılır:

| | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 0（正确） | $C_{\text{FN}} = 100$ |
| 实际为负 | $C_{\text{FP}} = 1$ | 0（正确） |

漏掉欺诈交易 (FN) maliyeti, yanlış raporlanmıştır (FP) maliyetinin 100 katı.

Gerçek maliyetleri tahmin etmek için en ilkel yöntemdir. Kançer teşhisinin başarısızlığı ile yanlış raporlamalar arasında aşırı yaşam testi maliyetleri çok farklıdır.

### 决策流程图(Kesinlik Akış Çizelgesi)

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

## 动手实现(Build It)

### 第 1 步:生成不平衡数据集 (Düzsel olmayan bir veri kümesi oluşturun)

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

### 第 2 步: SMOTE'yi hiçten gerçekleştirmek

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

### 第3 步:随机过采样与缺采样 (Random Over-sampling and Under-sampling)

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

### 第 4 步:带类别权重的逻辑回归(Sınıf ağırlıklarıyla lojistik geri dönüş)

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

### 第 5 步:值调优 (Sözleme)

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

### 第 6 步: evalue function (Bildiyilenme fonksiyonları)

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

### 第 7 步:Bütün yaklaşımları karşılaştırın)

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

Kod dosyası tek bir yazı içinde çalışmaktadır.

## 实际应用(Use It)

Sıfır öğrenmek ve dengesiz öğrenmek, bu teknikler her zaman bir araya gelmek için kullanılır:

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

SMOTE'nin her tür teknolojinin rolünü açıkça gösterdi. SMOTE'nin sadece az sayıda sınıf için yapıldığı bir yakın katkı değeri, sınıfın kaybı üzerinde yüklenme hakkı,  değer düzeltme                                                                                                                                                                                                                                     

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/skill-imbalanced-data.md`Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm

## 练习(Eğitimler)

1. **边界 SMOTE（Borderline-SMOTE）：** Modified SMOTE, sadece karar sınırına yakın bir grup noktasının oluşturduğu bir sentetik örnek, yani k yakın komşuların çoğunluğunu içeren örnek noktası için.

2. **成本矩阵优化：** Cost rectangle parametre için maliyet duyarlı öğrenim;  Cost rectangle oluşturma fonksiyonu, input cost rectangle, return minimize expectation cost  Cost rectangle  Test 1:10:100、1:1000  Cost ratio, draw precision rate  callback rate weighting  nasıl değişir 

3. **阈值校准：**实现 Platt 缩放(Platt Scaling), modelin orijinal çıkışında uygun mantıklı geri dönüşü, kurumsal olasılığı oluşturur.

4. **平衡装袋集成（Balanced Bagging）：**訓練多模型,各使用平衡的自助样本,即全部少数类加随机多数类子集──预测求平均,单个使用 SMOTE 模型的模型与比较──性能与多次运行间的差距的衡量量和差距──

5. **不平衡比例实验：**取一个平衡数据集,逐步增加不平衡比例:50/50、70/30、90/10、95/5、99/1──每个比例都分别在使用和不使用 SMOTE 时训练,绘制两种方法的 F1 比例变化的曲线──SMOTE Hangi oranın belirgin bir etkisi oluşmaya başlıyor?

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

## 延伸阅读(Daha Fazla Okumak)

- [SMOTE：合成少数类过采样技术（Synthetic Minority Over-sampling Technique，Chawla 等，2002）](https://arxiv.org/abs/1106.1813)SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOTE:SMOte:SMOTE:SMOte:SMOte:SMOte:SMOte:Smote:Smote:Smote:Smote:Smote:Smote:Smote:Smote:Smote:Smote:Smote:Smote:Smote:Smote:Smote:Smote:Smote:Smote:Smote:S:Smote:S:S:Smote:S:S:S:Smote:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:S:
- [从不平衡数据中学习（Learning from Imbalanced Data，He 与 Garcia，2009）](https://ieeexplore.ieee.org/document/5128907)Bu, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir de, bir deyişle, bir de, bir deyişle, bir de, bir de, bir de, bir deyişle, bir de, bir de, bir de, bir de, bir de, bir de, bir de, de, de, bir de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de
- [imbalanced-learn 文档](https://imbalanced-learn.org/stable/)SMOTE 变体、欠采样策略和流水线集成的Python库
- [精确率–召回率图比 ROC 图更有信息量（The Precision-Recall Plot Is More Informative than the ROC Plot，Saito 与 Rehmsmeier，2015）](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118432): neraz problem中何时及为何应优先使用 PR 曲线
