# 支持向量机(Dayanım vektör makineleri)

> İki sınıf arasında en geniş sokak bul.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1（第 08 课优化、第 14 课范数与距离、第 18 课凸优化）
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- Çekilme, başlangıçta bir derecede düşüş, sıfırdan sıfırdan gerçekleşen bir çizgi destekleme makinesi
- 解释最大间隔原则,并从训练好的模型中识别支持向量
- Linyal nükleer 、 çok yönlü nükleer ile RBF nükleer, nükleer tekniklerin açıkça yüksek boyutlu bir haritalamayı nasıl önlediğini açıklayın
- 评估 C 参数 tarafından kontrol edilen aralık genişliği ile sınıf hataları arasındaki tartışma

## 问题(Problem)

İki tür veri noktası var, bir düz çizim yapmanız gerekir. Onları ayırırız.

选择间隔 (marjin) 最大的那条──间隔是决策边界与两侧近数据点之间的距离──间隔越宽,分类器越有把握,对未见数据的泛化也越好──

Bu algı, makine öğreniminin en güzel algoritmalarından biri olan vektör makinelerini destekleyen bir sistem oluşturdu.

SVM ile aşama 1 直接相连:其优化是凸的 (?? ),间隔通过范数 (?? ),间隔 (?? ), 量 (?? ),  量 (?? ),  量 (?? 量),  量 (?? 量),  量 (?? 量),  量 (?? 量),  量 (?? 量),  量 (?? 量)  量 (?? 量)  量 (?? 量)  量 (?? 量)  量 (?? 量)  量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量) 量 (?? 量)

## 概念(Konsep)

### Maksimum间隔分类器 (maksimum marjin sınıflandırıcısı)

给定线性可分数据,标签 $y_i \in \lbrace -1, +1 \rbrace$,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x_i$                                                                                                                                                                                                                                                              $w^T x + b = 0$- Evet.

Öldürme$x_i$Yüzeysel'e kadar olan mesafe:

```math
\text{distance} = \frac{\lvert w^T x_i + b \rvert}{\lVert w \rVert}
```

Doğru bir nokta için, var.$y_i (w^T x_i + b) > 0$❖ 间隔宽度, herhangi bir yanın yakın noktasının iki katına eşit.

```mermaid
graph LR
    subgraph Margin["间隔（Margin）"]
        direction TB
        A["w^T x + b = +1"] ~~~ B["w^T x + b = 0"] ~~~ C["w^T x + b = -1"]
    end
    D["+ 类数据点"] --> A
    E["- 类数据点"] --> C
    B --- F["决策边界"]
```

优化问题为:

```math
\begin{aligned}
\text{maximize} \quad & \frac{2}{\lVert w \rVert} \quad \text{(the margin width)} \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 \quad \text{for all } i
\end{aligned}
```

等价地,最小化 $\lVert w \rVert^2$Daha kolay:

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 \quad \text{for all } i
\end{aligned}
```

Bu konvex kare programı, tek bir bütünsel çözüme sahip.$y_i (w^T x_i + b) = 1$Bu noktaların, destekleme yönleri ve destek vektörleri tarafından belirlenmesi gerekir.

### 支持向量:关键的少数(Dayanım vektörleri: kritik birkaç)

```mermaid
graph TD
    subgraph Classification["分类（Classification）"]
        SV1["支持向量（+ 类）<br>y(w'x+b) = 1"] --- DB["决策边界<br>w'x+b = 0"]
        DB --- SV2["支持向量（- 类）<br>y(w'x+b) = 1"]
    end
    O1["其他 + 类点<br>（不影响边界）"] -.-> SV1
    O2["其他 - 类点<br>（不影响边界）"] -.-> SV2
```

Çoğu eğitim noktası önemli değildir, sadece destekleme noktası önemlidir.

支持向量数也给出了泛化差的界面──对数据集大小,支持向量越少,泛化越好──

### 软间隔:用 C 参数处理噪声(Yumuşak kenar: C parametresi ile gürültü ele geçirmek)

Gerçek veriler çok azdır tamamen ayırılabilir. Bazı noktalar sınır hatasının bir tarafında veya içindeki bir arazide yerleşebilir.

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i \xi_i \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 - \xi_i \\
& \xi_i \ge 0 \quad \text{for all } i
\end{aligned}
```

松变量                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         $\xi_i$衡量点  Ölçme Noktası$i$违反间隔约束的程度──$C$ kontrol et:

| $C$ 值 | 行为 |
|---------|----------|
| 大 $C$ | 重罚违约。间隔窄，误分类少。过拟合 |
| 小 $C$ | 允许更多违约。间隔宽，误分类多。欠拟合 |

$C$Doğruluk gücüne karşı karşılaştırma.$C$= 弱正则化──小 $C$= 强正则化──

### 合页损失:SVM 的损失函数(Hinge kaybı: SVM kaybı işlevi)

软间隔 SVM kısıtlama 无束优化 olarak yazılabilir:

```math
\text{minimize} \quad \frac{1}{2} \lVert w \rVert^2 + C \sum_i \max(0, 1 - y_i (w^T x_i + b))
```

İçlerinden $\max(0, 1 - y_i f(x_i))$Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss = Hinge Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss Loss L L L L Loss Loss L L L L L L L L Loss L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L L

```
单个点的合页损失：

loss
  |
  | \
  |  \
  |   \
  |    \
  |     \_______________
  |
  +-----|-----|-------->  y * f(x)
       0     1

y*f(x) >= 1 时损失为零（分类正确，位于间隔之外）。
y*f(x) < 1 时施加线性惩罚。
```

Logijik Kayıp, Logijik Geri dönüşüm kullanımı)

```math
\begin{aligned}
\text{Hinge:} \quad & \max(0, 1 - y f(x)) && \text{Hard cutoff at margin} \\
\text{Logistic:} \quad & \log(1 + \exp(-y f(x))) && \text{Smooth, never exactly zero}
\end{aligned}
```

合页损失产生稀疏解 (Sparse Solution), yalnızca destekleme miktarı katkısı非零──逻辑损失使用所有数据点,因此 SVM 在预测时更省内存──

### Use gradience downdown training 线性 SVM (Gradyen düşüşü ile doğrusal SVM'yi eğitmek)

L2 düzeltme için derece aşağı (Gradient Descent) yapılabilir, tren linear SVM,

```math
\begin{aligned}
& L(w, b) = \frac{\lambda}{2} \lVert w \rVert^2 + \frac{1}{n} \sum_i \max(0, 1 - y_i (w^T x_i + b)) \\[6pt]
& \text{Gradient with respect to } w\text{:} \\
& \quad \text{If } y_i (w^T x_i + b) \ge 1\text{:} \quad \frac{\partial L}{\partial w} = \lambda w \\
& \quad \text{If } y_i (w^T x_i + b) < 1\text{:} \quad \frac{\partial L}{\partial w} = \lambda w - y_i x_i \\[6pt]
& \text{Gradient with respect to } b\text{:} \\
& \quad \text{If } y_i (w^T x_i + b) \ge 1\text{:} \quad \frac{\partial L}{\partial b} = 0 \\
& \quad \text{If } y_i (w^T x_i + b) < 1\text{:} \quad \frac{\partial L}{\partial b} = -y_i
\end{aligned}
```

Bu adı da orijinal biçimdir.$O(n \cdot d)$, içinden $n$- Evet, evet.$d$Bu yöntem çok hızlıdır.

### Çevre şekli ile çekirdek teknikleri (Dual formulation and the kernel trick)

SVM 问题拉格朗日对偶 (Lagrangian Dual,见阶段 1 第 18 课 KKT 条件) için:

```math
\begin{aligned}
\text{maximize} \quad & \sum_i \alpha_i - \frac{1}{2} \sum_{i,j} \alpha_i \alpha_j y_i y_j (x_i \cdot x_j) \\
\text{subject to} \quad & 0 \le \alpha_i \le C \\
& \sum_i \alpha_i y_i = 0
\end{aligned}
```

Bu soru sadece veri noktaları arasındaki noktaların toplamına ilişkin.$x_i \cdot x_j$△这是关键:把每个点积替换为核函数 (Kernel Fungsi)$K(x_i, x_j)$,SVM, açıkça hesaplama değişiminin gereksizliği olmadan doğayı olmayan sınırları öğrenir.

```math
\begin{aligned}
\text{Linear kernel:} \quad & K(x, z) = x \cdot z \\
\text{Polynomial kernel:} \quad & K(x, z) = (x \cdot z + c)^d \\
\text{RBF (Gaussian):} \quad & K(x, z) = \exp(-\gamma \lVert x - z \rVert^2)
\end{aligned}
```

径向基函数核 (RBF) 径向基函数核 (RBF) 径向基函数核 (RBF) 径向基函数核 (RBF) 径向基函数核 (RBF) 径向基函数核) 径向基函数核 (RBF) 径向基函数核 (RBF) 径向基函数核 (RBF) 径向基函数核 (RBF) 径向基函数核) 径向基函数核 (RBF) 径向基函数核 (RBF) 径向基函数核) 径向基函数核 (RBF) 径向基函数核 (RBF) 径向基函数核) 径向基函数核 (RBF) 径向1 径向1 径向1 径1 径1 径1 径2 径2 径2 径2 径2 径2 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 径3 = 4 径3 = 4 径3 = 4 径

```mermaid
graph LR
    subgraph "Input Space (not separable)" ["输入空间（不可分）"]
        A["二维数据点<br>圆形边界"]
    end
    subgraph "Feature Space (separable)" ["特征空间（可分）"]
        B["更高维的数据点<br>线性边界"]
    end
    A -->|"核技巧<br>K(x,z) = phi(x).phi(z)"| B
```

Nükleer teknikler yüksek boyutlu bir uzay içine girmek zorunda değildir.$D$维输入上 $d$Bir çok nükleer, açık bir özellikli alan var.$O(D^d)$维,而计算 $K(x, z)$Sadece gerek.$O(D)$Zamanı...

### Geri dönüş için SVM,SVR)

支持向量回归(Support Vector Regression,SVR) etrafında veriye uygun bir genişlik için $\epsilon$Bu nedenle, bu işlemler, bir diğer yönüyle sonuçlanır.

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i (\xi_i + \xi_i^*) \\
\text{subject to} \quad & y_i - (w^T x_i + b) \le \epsilon + \xi_i \\
& (w^T x_i + b) - y_i \le \epsilon + \xi_i^* \\
& \xi_i, \xi_i^* \ge 0
\end{aligned}
```

$\epsilon$参数控制管道宽度──管道越宽,支持向量越少,拟合越平滑;管道越窄,支持向量越多,拟合越紧──

### SVM neden derin öğrenmeye karşı kaybedildi ve ne zaman hala kazanıyor)

1990'ların sonundan 2010'ların başlarına kadar, SVM 主导机学习──深度学习因以下原因超越了它:

| 因素 | SVM | 深度学习（Deep Learning） |
|--------|------|---------------|
| 特征工程 | 需要 | 学习特征 |
| 可扩展性 | 核方法为 $O(n^2)$ 到 $O(n^3)$ | SGD 每轮为 $O(n)$ |
| 图像/文本/音频 | 需要手工特征 | 从原始数据学习 |
| 大数据集（>100k） | 慢 | 扩展性好 |
| GPU 加速 | 收益有限 | 大幅提速 |

SVM'nin hala avantajlı olduğu durum:
- Küçük veri kümesi, birkaç yüzden binlerce örnek
- Yüksek Rarık Veriler, TF-IDF Özellikleri Metni Kullanmak
- 需要数学保证,如间隔界(Kütle sınırları)
- 必須尽可能短縮訓練時間,線性 SVM 快速
- 间隔结构清楚的二分类
- 异常检测(Anomaly Detection), single类 SVM

```figure
svm-margin
```

## 动手实现(Build It)

### 第 1 步:合页损失与梯度 (Hinge kaybı ve gradient)

İlk gerçekleşme: Bir grup sayfa kaybını ve derecesini hesaplayın.

```python
def hinge_loss(X, y, w, b):
    n = len(X)
    total_loss = 0.0
    for i in range(n):
        margin = y[i] * (dot(w, X[i]) + b)
        total_loss += max(0.0, 1.0 - margin)
    return total_loss / n
```

### 第 2 步: 梯度下降 yoluyla 线性 SVM (Gradyen düşüş yoluyla doğrusal SVM)

En küçük konularda, eğitim yapılması gerekmez.

```python
class LinearSVM:
    def __init__(self, lr=0.001, lambda_param=0.01, n_epochs=1000):
        self.lr = lr
        self.lambda_param = lambda_param
        self.n_epochs = n_epochs
        self.w = None
        self.b = 0.0

    def fit(self, X, y):
        n_features = len(X[0])
        self.w = [0.0] * n_features
        self.b = 0.0

        for epoch in range(self.n_epochs):
            for i in range(len(X)):
                margin = y[i] * (dot(self.w, X[i]) + self.b)
                if margin >= 1:
                    self.w = [wj - self.lr * self.lambda_param * wj
                              for wj in self.w]
                else:
                    self.w = [wj - self.lr * (self.lambda_param * wj - y[i] * X[i][j])
                              for j, wj in enumerate(self.w)]
                    self.b -= self.lr * (-y[i])

    def predict(self, X):
        return [1 if dot(self.w, x) + self.b >= 0 else -1 for x in X]
```

### 第 3 步:核函数 (Kernel fonksiyonları)

实现线性核、多项式核和 RBF 核──

```python
def linear_kernel(x, z):
    return dot(x, z)

def polynomial_kernel(x, z, degree=3, c=1.0):
    return (dot(x, z) + c) ** degree

def rbf_kernel(x, z, gamma=0.5):
    diff = [xi - zi for xi, zi in zip(x, z)]
    return math.exp(-gamma * dot(diff, diff))
```

### 第4 步:间隔与支持向量识别 (marjin ve destek vektörünü tanımlamak)

訓練 sonrası hangi noktaları destekleme ve genişlik aralığını hesaplama noktasını belirle.

```python
def find_support_vectors(X, y, w, b, tol=1e-3):
    support_vectors = []
    for i in range(len(X)):
        margin = y[i] * (dot(w, X[i]) + b)
        if abs(margin - 1.0) < tol:
            support_vectors.append(i)
    return support_vectors
```

Tüm gösterileri içeren`code/svm.py`- Evet.

## 实际应用(Use It)

Sikit-learn kullanın:

```python
from sklearn.svm import SVC, LinearSVC, SVR
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", SVC(kernel="rbf", C=1.0, gamma="scale")),
])
clf.fit(X_train, y_train)
print(f"Accuracy: {clf.score(X_test, y_test):.4f}")
print(f"Support vectors: {clf['svm'].n_support_}")
```

重要: training SVM 前始终先缩放特征──SVM 间隔依赖于 间隔, 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔依赖于 间隔$\lVert w \rVert$, eksiksiz özellikler çarpık bir geometrik yapı olacaktır.

对于大数据集,使用 `LinearSVC`(原始形式, her seferinde)$O(n \cdot d)$, hakkında $n$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `SVC`(devamlı olarak,$O(n^2)$- Ne ?$O(n^3){}$):

```python
from sklearn.svm import LinearSVC

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", LinearSVC(C=1.0, max_iter=10000)),
])
```

## 练习(Eğitimler)

1. Doğrulanmış iki boyutlu ayırt edilebilir veri kümesi.

2. Bu sesli veri kümesi üzerinde olacak.$C$0.001'den 1000'e kadar.$C$值绘制决策边界,观察宽间隔 (değerli) 转变)

3.  oluşturmak sınıf sınırları, yuvarlak ve çizgi olmayan bir veri kümesi, gösterir  SVM başarısızlığı, hesaplamak RBF 核矩阵, gösterir sınıflar nükleer indüksiyon özellikleri uzay içinde değişen 

4. Aynı veri kümesi üzerinde, eğitim hattı SVM ve mantıksal geri dönüşü ile karşılaştırıldığında, istatistik modellerinden birçoğu, karar sınırlarına katkıda bulunur, yani destekleyici vektör ile sahip olduğu nokta karşılaştırmalarıdır.

5.  SVR'yi gerçekleştirmek, epsilon'ı kullanmak  不敏感损失$y = \sin(x) + \text{noise}$, epsilon borusunun etrafında önceden çizilmiş,                                                                                                                                                                                                                                                        

## 关键术语(Key Terms)

| 术语 | 实际含义 |
|------|----------------------|
| 支持向量（Support Vectors） | 距决策边界最近的训练点，只有它们决定超平面 |
| 间隔（Margin） | 决策边界与最近支持向量之间的距离，SVM 将其最大化 |
| 合页损失（Hinge Loss） | $\max(0, 1 - y f(x))$。分类正确且在间隔外时为零，否则线性惩罚 |
| C 参数（C Parameter） | 权衡间隔宽度与分类错误。大 $C$ = 窄间隔，小 $C$ = 宽间隔 |
| 软间隔（Soft Margin） | 通过松弛变量允许违反间隔约束的 SVM 形式，用于不可分数据 |
| 核技巧（Kernel Trick） | 无须显式映射到高维特征空间，即可计算该空间中的点积 |
| 线性核（Linear Kernel） | $K(x, z) = x \cdot z$。等价于标准点积，用于线性可分数据 |
| RBF 核（RBF Kernel） | $K(x, z) = \exp(-\gamma \Vert x-z \Vert^2)$。映射到无限维，学习任意平滑边界 |
| 多项式核（Polynomial Kernel） | $K(x, z) = (x \cdot z + c)^d$。映射到由多项式组合构成的特征空间 |
| 对偶形式（Dual Formulation） | 将 SVM 问题改写为仅依赖数据点间点积的形式，使核方法成为可能 |
| 支持向量回归（Support Vector Regression，SVR） | 围绕数据拟合 epsilon 管道，内部点的损失为零 |
| 松弛变量（Slack Variables） | $\xi_i$：衡量某点违反间隔约束的程度。分类正确且位于间隔外时为零 |
| 最大间隔（Maximum Margin） | 选择使到每个类别最近点的距离最大的超平面的原则 |

## 延伸阅读(Daha Fazla Okumak)

- [Vapnik：统计学习理论的本质（The Nature of Statistical Learning Theory，1995）](https://link.springer.com/book/10.1007/978-1-4757-3264-1)SVM ve Statistik Öğrenme Temel Kitapları
- [Cortes 与 Vapnik：支持向量网络（Support-vector networks，1995）](https://link.springer.com/article/10.1007/BF00994018)SVM'in orijinal makalesi
- [Platt：序列最小优化（Sequential Minimal Optimization，1998）](https://www.microsoft.com/en-us/research/publication/sequential-minimal-optimization-a-fast-algorithm-for-training-support-vector-machines/): SVM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
- [scikit-learn SVM 文档（documentation）](https://scikit-learn.org/stable/modules/svm.html): içerir gerçekleştirmek için detaylı pratik yönlendirme
- [LIBSVM：支持向量机库（A Library for Support Vector Machines）](https://www.csie.ntu.edu.tw/~cjlin/libsvm/): çoğu SVM 背后的C++ 库
