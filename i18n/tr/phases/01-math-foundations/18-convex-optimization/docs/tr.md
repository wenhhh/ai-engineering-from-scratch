# 凸优化(Konküks Optimizasyon)

> 凸 sorunları sadece bir derenin altında, sinir ağları milyonlarca ⋅ farkı anlamak önemlidir ⋅

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 04 课（机器学习微积分，Calculus for ML）、第 08 课（优化，Optimization）
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- Use definition、二阶导数及海森矩阵判定根据检验函数为凸函数
- Newton'un yöntemini gerçekleştirmek, ikinci kez alım hızını ve derecenin düşüşünü karşılaştırır
- Uygulamayı açıklamak için kullanın
- 解释神经网络损失地形为何不凸,以及 SGD neden daha iyi bir çözüm bulmaya devam ediyor

## 问题背景 (Problem)

第8 课介绍了梯度下降 (梯度下降) 动量 (动量)  Momentum (momentum)  Adam (Adam) . Bu optimizerler herhangi bir eğri boyunca aşağıya doğru hareket edebilir, ancak garantisi yoktur.

Ancak, makine öğrenimi (ML) 'deki birçok sorun, örneğin, 線性回归、逻辑回归、支持向量机,Support Vector Machine,SVM) 、最小绝对收缩与选择算子,Last Absolute Shrinkage and Selection Operator,LASSO) 回归── bu sorunlara karşı daha güçlü araçlar vardır: matematiksel güvenceye sahip optimizasyon yöntemleri──凸 sorunları, sahte değerlerin düşüşü yoktur: her bir konumdaki en az tüm konumdaki en azıdır.

Kömünteti anlamak üç yönlü bir etkiye sahiptir. Birincisi, sorunları size anlatır. Birincisi, sorunları size anlatır. Birincisi, sorunları size anlatır.

## 核心概念(Köncept)

### 凸集(Konküp setler)

Eğer toplanıyorsan$S$İki nokta arasındaki herhangi bir çizgi de tamamen yerleşik.$S$İç, $S$- Evet.

| 凸集 | 非凸集 |
|---|---|
| **矩形**：内部任意两点的连线都留在内部 | **星形/月牙形**：内部两点之间的连线可能穿出集合 |
| **三角形**：所有内部点也满足同样性质 | **甜甜圈形/圆环**：孔洞使一些线段离开集合 |
| 任意两点间的线段都在集合内 | 某些点对之间的线段会离开集合 |

形式化检验: için$S$İçinde herhangi bir nokta$x, y$和 herhangi $t \in [0, 1]$,点 $tx + (1-t)y$Aynı zamanda $S$- Evet.

凸集 örnekleri:
- Düz, düz, bütün.$\mathbb{R}^n$
- 球(圆盘、球体、超球体)
- 半空间(Yarı alan):$\lbrace x : a^T x \le b \rbrace$
- 任意多凸集的交交交

Çekilmez örnekler:
- 甜甜圈形(圆圈)
- İki farklı yönlü bir birleşim
- Herhangi bir tuzak veya deliklerin birimi

### 凸函数(Konkvenks fonksiyonları)

Eğer bir fonksiyon$f$Definition domain is a concave, and for definition domain any two points within $x, y$和 herhangi $t \in [0, 1]$,满足:

```math
f(tx + (1-t)y) \le t f(x) + (1-t) f(y)
```

几何意义: işlevi görüntünün herhangi iki noktası arasındaki çizgi bölümleri görüntünün üzerinde veya görüntünün ağırlığı ile birlikte yer almaktadır.

| 性质 | 凸函数 | 非凸函数 |
|---|---|---|
| **线段检验** | 图像上任意两点间的连线都在曲线**上方或与之重合** | 图像上某些点之间的连线会落到曲线**下方** |
| **形状** | 单个向上弯曲的碗形/谷地 | 多个峰谷，曲率正负混合 |
| **局部最小值** | 每个局部最小值都是全局最小值 | 可能存在高度不同的多个局部最小值 |

常见凸函数:
- $f(x) = x^2$(抛物线)
- $f(x) = \lvert x \rvert$(Absolu değer)
- $f(x) = e^x$(index fonksiyonu)
- $f(x) = \max(0, x)$(修正线性单元,Tüzeltilmiş Sınır Birimi,ReLU,kendiyse分段线性)
- $f(x) = -\log(x)$- Evet .$x > 0$(负对数)
- 任意线性函数 $f(x) = a^T x + b$(既凸又)

### 凸性检验 (Konkleksiyet testi)

Aşağıda en basitten en sıkı üç pratik deneme veriliyor.

**检验 1：二阶导数检验（一维）。**Eğer tüm$x$Şehir var .$f''(x) \ge 0$,则 $f$Çıkam fonksiyonu:

- $f(x) = x^2$- ...$f''(x) = 2 \ge 0$- Evet.
- $f(x) = x^3$- ...$f''(x) = 6x$, $x < 0$时为负,非凸──
- $f(x) = e^x$- ...$f''(x) = e^x > 0$- Evet.

**检验 2：海森矩阵检验（多变量）。**Eğer tüm$x$,海森矩阵(Hessian Matrix)$H(x)$- Evet, tam olarak doğru.$f$H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H.

**检验 3：定义检验。**直接检查不等式 $f(tx + (1-t)y) \le t f(x) + (1-t) f(y)$△ hesaplamak zor olan bir işlevi için uygundur.

### 凸性为何重要 (Konkleksiyet neden önemlidir)

凸优化的核心定理:

**对于凸函数，每个局部最小值都是全局最小值。**

Bu, derecede düşüşün kötü yerel en düşük değerler arasında sıkışmayacağı anlamına gelir.

```mermaid
graph LR
    subgraph "凸：一个答案"
        direction TB
        C1["损失曲面没有虚假谷底"] --> C2["采用合适步长的梯度下降收敛到全局最小值"]
    end
    subgraph "非凸：许多陷阱"
        direction TB
        N1["损失曲面有多个峰谷"] --> N2["梯度下降可能困在局部最小值"]
        N2 --> N3["可能错过全局最小值"]
    end
```

Bu yüzden:
- Tekrar başlatmak zorunda değilsiniz.
- karmaşık öğrenme oranı düzenlemesi gerekmez
- Bu, bir işlevi göstermek için geçerli.
- 解是唯一,平坦区域除外

### 机器学习中的凸与非凸(ML'de konveks vs. konveks olmayan)

| 问题 | 是否凸？ | 原因 |
|---------|---------|-----|
| 线性回归（均方误差，Mean Squared Error，MSE） | 是 | 损失是权重的二次函数 |
| 逻辑回归 | 是 | 对数损失关于权重是凸的 |
| SVM（合页损失，Hinge Loss） | 是 | 线性函数的最大值 |
| LASSO（L1 回归） | 是 | 凸函数之和仍然凸 |
| 岭回归（L2） | 是 | 二次函数 + 二次函数 = 凸 |
| 神经网络（任意损失） | 否 | 非线性激活产生非凸地形 |
| k 均值聚类（k-means Clustering） | 否 | 存在离散分配步骤 |
| 矩阵分解（Matrix Factorization） | 否 | 存在未知量的乘积 |

Kömperans kaybı ile bağlantılı bir model kullanılır.

### 海森矩阵 (Hessian Matrix)

函数 $f: \mathbb{R}^n \to \mathbb{R}$Çekilmek için.$H$2. aşama yönlendirme sayısı tarafından oluşturulmuştur.$n \times n$- Evet.

```math
H_{ij} = \frac{\partial^2 f}{\partial x_i \, \partial x_j}
```

- Evet .$f(x, y) = x^2 + 3xy + y^2$- ...

```math
\begin{gathered}
\begin{aligned}
\frac{\partial f}{\partial x} &= 2x + 3y & \frac{\partial^2 f}{\partial x^2} &= 2 & \frac{\partial^2 f}{\partial x \, \partial y} &= 3 \\
\frac{\partial f}{\partial y} &= 3x + 2y & \frac{\partial^2 f}{\partial y \, \partial x} &= 3 & \frac{\partial^2 f}{\partial y^2} &= 2
\end{aligned} \\[8pt]
H = \begin{bmatrix} 2 & 3 \\ 3 & 2 \end{bmatrix}
\end{gathered}
```

海森矩阵 açığa vurma eğilimi:
- Özellik değerleri tamamı doğru: işlevi her yönde yukarı 曲, bu noktada üzerinde çarpma
- Özellik değerleri tüm negatif:
- 符号混合:点(Saddle Point), bazı yönlerde yukarı 曲, diğer yönlerde aşağı 曲
- Özellik değerı: karşı karşı yön düz, yani geri dönüş

Bu özellikleri karşılamak için, deniz düzeni tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak tam olarak$\ge 0$), sadece bir noktada oluşur değil.

### Newton'un yöntemi

梯度下降使用一阶信息,即梯度; Newton法 (Newton's Method) ikinci aşamalı bilgi kullanır,即海森矩阵──; bu, mevcut noktada ikinci yaklaşımla birlikte, doğrudan bu ikinci işlevinin en düşük değer noktasına atlar.

```math
\begin{aligned}
\text{Update rule:} \quad & x_{\text{new}} = x - H^{-1} \cdot \text{gradient} \\
\text{Compare to gradient descent:} \quad & x_{\text{new}} = x - \text{lr} \cdot \text{gradient}
\end{aligned}
```

Newton'un, bölge eğrilik oranının kendiliğinden düzenlenmesi ve yönlendirmesiyle, deniz matçının ters değişkenlik oranı öğrenme oranını kullanmaktadır.

```mermaid
graph TD
    subgraph "梯度下降"
        GD1["起点"] --> GD2["第 1 步"]
        GD2 --> GD3["第 2 步"]
        GD3 --> GD4["..."]
        GD4 --> GD5["约第 500 步：收敛"]
        GD_note["盲目沿梯度前进，需要许多小步"]
    end
    subgraph "牛顿法"
        NM1["起点"] --> NM2["第 1 步"]
        NM2 --> NM3["..."]
        NM3 --> NM4["约第 5 步：收敛"]
        NM_note["利用曲率选择最优步长"]
    end
```

优点:
- En az değer yakınında ikinci bir kazanç, her adım hata değişir kare ölçüsü
- 调学习率
- Ölçüm değişmez, hangi parametre sorunları olursa olsun uygundur

缺点:
- 计算海森矩阵需要 $O(n^2)$İçeri, talep karşı maliyet$O(n^3)$
- Bir milyon ağırlıklı nöron ağına sahip olmak, demek oluyor ki$10^{12}$个元素与 $10^{18}$İkinci işlem
- Derin öğrenme için pratik değil

### 约束优化(Kısıtlı optimizasyon)

无约束优化: 在所有 $x$Üstü en azlaştırma$f(x)$- Evet.
束优化: 束满足的前提下最小化 $f(x)$- Evet.

实际问题有约束――你想最小化成本,但预算有限;你想最小化错误,但模型复杂性有上限――

```mermaid
graph LR
    subgraph "无约束"
        U1["损失函数"] --> U2["无约束最小值：损失曲面的最低点"]
    end
    subgraph "有约束"
        C1["损失函数"] --> C2["约束最小值：可行域中的最低点"]
        C3["约束边界限制搜索空间"]
    end
```

### 拉格朗日乘子 (Lagrange çarpıcıları)

拉格朗日乘子法 (Lagrange Multipliers) 拉格朗日乘子法) 拉格朗日乘子法 (Lagrange Multipliers) 拉格朗日乘子法) 拉格朗日乘子法 (Lagrange Multipliers) 拉格朗日乘子法) 拉格朗日乘子法 (Lagrange Multipliers) 拉格朗日乘子法) 拉格朗日乘子法 (Lagrange Multipliers) 拉格朗日乘子法) 拉格朗日乘子問題 (Lagrange Multipliers) 拉格朗日乘子法) 拉格朗日乘子問題 (Lagrange Multipliers) 拉格朗日乘子問題) 拉格朗日乘子問題 (Lagrange Multipliers) 拉格朗日乘子問題) 拉格朗日問題 (Lagrange Multipliers) 拉格朗日乘子問題) 拉格朗日問題 (Lagrange Multipliers) 拉格朗日問題) 拉格朗の問題に変換します.

问题: $g(x) = 0$Bu kısıtlama en az olarak$f(x)$- Evet.

解法: 引入新变量,即拉格朗日乘子 $\lambda$,Söz sorunu çözülmek için:

```math
L(x, \lambda) = f(x) + \lambda g(x)
```

Çözümde,$L$                                                                                                                                                                                                                                                              

```math
\begin{aligned}
\frac{\partial L}{\partial x} &= \frac{\partial f}{\partial x} + \lambda \frac{\partial g}{\partial x} = 0 \\
\frac{\partial L}{\partial \lambda} &= g(x) = 0
\end{aligned}
```

几何直觉: 约束最小值处,$f$                                                                                                                                                                                                                                                              $g$Eğer bu düzlem yoksa, daha da küçülüp, daha da küçülüp hareket edebiliriz.$f$- Evet.

```mermaid
graph LR
    A["f(x,y) 的等高线：同心椭圆"] --- S["解所在的点"]
    B["约束曲线 g(x,y) = 0"] --- S
    S --- C["在解处，f 的梯度与 g 的梯度平行"]
```

Örnek:$x + y = 1$Bu, en az bir şey.$f(x,y) = x^2 + y^2$- Evet.

```math
\begin{aligned}
L &= x^2 + y^2 + \lambda(x + y - 1) \\[4pt]
\frac{\partial L}{\partial x} &= 2x + \lambda = 0 \implies x = -\lambda/2 \\
\frac{\partial L}{\partial y} &= 2y + \lambda = 0 \implies y = -\lambda/2 \\
\frac{\partial L}{\partial \lambda} &= x + y - 1 = 0 \\[4pt]
&\text{From first two: } x = y \\
&\text{Substituting: } 2x = 1, \text{ so } x = y = 0.5, \ \lambda = -1
\end{aligned}
```

Doğrudan $x + y = 1$İlk noktadan en yakın nokta$(0.5, 0.5)$- Evet.

### KKT 条件(KKT koşulları)

Karush-Kuhn-Tucker Şartları,KKT) 拉格朗日乘子推广到不等式约束──

问题: $g_i(x) \le 0$- Evet.$i = 1, \ldots, m$Bu kısıtlama en az olarak$f(x)$- Evet.

KKT 条件(最优性的必要条件):

```math
\begin{aligned}
&\text{1. Stationarity:} && \frac{\partial f}{\partial x} + \sum_i \lambda_i \frac{\partial g_i}{\partial x} = 0 \\
&\text{2. Primal feasibility:} && g_i(x) \le 0 \quad \text{for all } i \\
&\text{3. Dual feasibility:} && \lambda_i \ge 0 \quad \text{for all } i \\
&\text{4. Complementary slackness:} && \lambda_i \, g_i(x) = 0 \quad \text{for all } i
\end{aligned}
```

关键是互补松(Komplementar Uyku): 要么约束处于激活状态($g_i = 0$,解位于边界), 么乘子为零(约束不起作用)$\lambda = 0$- Evet.

KKT 条件是SVM'nin çekirdeği.$\lambda > 0$) ın verileri.$\lambda = 0$, kararların sınırlarını etkilemez.

### 将正则化视为约束优化 (Kısıtlı optimizasyon olarak düzenlenme)

L1 ve L2 düzeltmeleri herhangi bir küçük teknik değil, bir çeşit kısıtlama optimizasyonu sorunu olarak değişmektedir.

**L2 正则化（岭回归，Ridge）：**

```math
\begin{aligned}
&\text{minimize } \text{Loss}(w) \text{ subject to } \lVert w \rVert^2 \le t \\[4pt]
&\text{Equivalent unconstrained form:} \\
&\text{minimize } \text{Loss}(w) + \lambda \lVert w \rVert^2
\end{aligned}
```

约束 $\lVert w \rVert^2 \le t$定義一球,二维为圆,三维为球体──解在位置失败等高线第一次接触该球的位置──

**L1 正则化（LASSO）：**

```math
\begin{aligned}
&\text{minimize } \text{Loss}(w) \text{ subject to } \lVert w \rVert_1 \le t \\[4pt]
&\text{Equivalent unconstrained form:} \\
&\text{minimize } \text{Loss}(w) + \lambda \lVert w \rVert_1
\end{aligned}
```

约束 $\lVert w \rVert_1 \le t$定義一个形,即二维中旋转后的正方形──

| 性质 | L2 约束（圆） | L1 约束（菱形） |
|---|---|---|
| **约束形状** | 圆，高维为球 | 菱形，二维中旋转后的正方形 |
| **损失等高线接触位置** | 光滑边界，圆上的任意一点 | 与坐标轴对齐的顶角 |
| **解的行为** | 权重较小但不为零 | 部分权重恰好为零，即稀疏 |
| **结果** | 权重收缩 | 特征选择 |

Bu neden L1'in nadir bir model oluşturduğunu, yani özellik seçimi yapıldığını ve L2'nin sadece ağırlığı kısıldığını açıklıyor.

### (Dünyal)

Her bir kısım optimizasyon sorusu (Primal) bir karşılaşma sorunu (Primal) vardır.

拉格朗日对偶函数:

```math
\begin{aligned}
&\text{Primal:} && \text{minimize } f(x) \text{ subject to } g(x) \le 0 \\
&\text{Lagrangian:} && L(x, \lambda) = f(x) + \lambda g(x) \\
&\text{Dual function:} && d(\lambda) = \min_x L(x, \lambda) \\
&\text{Dual problem:} && \text{maximize } d(\lambda) \text{ subject to } \lambda \ge 0
\end{aligned}
```

Cinsel ilişki için önemli olan:
- Bir çift sorunun çözümü bazen orijinal sorunun çözümü için daha kolaydır.
- SVM                                                                                                                                                                                                                                                              
- Çift sorununun, çözülme kalitesini kontrol etmesine yardımcı olan orijinal en iyi değerin alt sınırını verir.

具体到 SVM:

```
原始问题： 寻找 w, b，使其 最大化 间隔 2/||w|| 满足约束
        y_i(w^T x_i + b) >= 1 对所有 i

对偶问题：   最大化 sum(alpha_i) - 0.5 * sum_ij(alpha_i * alpha_j * y_i * y_j * x_i^T x_j)
        满足约束 alpha_i >= 0 且 sum(alpha_i * y_i) = 0

对偶问题只涉及点积 x_i^T x_j。
将 x_i^T x_j 替换为 K(x_i, x_j)，便得到核技巧。
```

### derin öğrenme neden konveksiyetsiz olmasına rağmen etkili hala geçerlidir)

Neural ağların kayıp işlevi yüksekliktir. Çeşitli klasik ölçüm standartlarına göre, onları optimize etmek başarısız olmayı gerektirir.

**大多数局部最小值已经足够好。**Yüksek seviye alanında, as机临界点 (梯度为零的点) büyük çoğunluğu 点, yerelisin en az değeri değil.

**真正的障碍是鞍点，而不是局部最小值。**- Evet .$n$个参数 işlevi içinde, 点 aynı zamanda doğru eğilimi ve negatif eğilimi yönü vardır.$n$个特征值全部为正 (局部最小值) 的概率大约是$2^{-n}$SGD'nin gürültüsü, neredeyse tüm kritik noktaları  noktalardır.

**过参数化使地形更平滑。**参数 daha fazla eğitim örneği ağ, kayıp eğilimi daha düz, bağlantılı daha iyi.  Daha geniş ağ daha az kötü yerel minimum değerlere sahiptir.  Bu, doğrusal karşıtlıkta, ancak pratik sonuçlarla uyumludur.

**损失地形结构：**

| 性质 | 低维空间 | 高维空间 |
|---|---|---|
| **地形** | 许多孤立的峰谷 | 平滑相连的谷地 |
| **最小值** | 许多孤立的局部最小值 | 很少有不良局部最小值，大多接近最优 |
| **搜索** | 难以找到全局最小值 | 许多路径通向较好的解 |
| **临界点** | 局部最小值与鞍点混合 | 绝大多数是鞍点，而非局部最小值 |

**随机噪声起到隐式正则化作用。**Küçük miktarda SGD ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı 

### 实践中的二阶方法 (praktikte ikinci sıradaki yöntemler)

Tam Newton'un yöntemleri büyük modeller için uygulanmaz, ancak birkaç yaklaşımlı yöntem ikinci aşamalı bilgiyi kullanılabilir hale getirebilir.

**有限内存 BFGS（Limited-memory BFGS，L-BFGS）：**Kullanım son$m$İkinci derecede fark yaklaşık olarak deniz düzleminin karşısında.$O(n^2)$降为 $O(mn)$◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊                                                                                                                                                                                                                                              

**自然梯度（Natural Gradient）：**Fischer Information Matrix, (Fisher Information Matrix, H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H. H

**无海森矩阵优化（Hessian-free Optimization）：**Kullanımlı bir çözüm$Hx = g$,始终不显式构造$H$                                                                                                                                                                                                                                                              $O(n)$Zaman içinde hesaplanıyorum.

**对角近似（Diagonal Approximations）：**Adam'ın ikinci aşaması, deniz hattı ile köşenin karşısındaki köşenin yakınlığıdır. AdaHessian  Hutchinson tarafından daha da fazla  Hutchinson  tahminci kullanarak gerçek deniz hattı ile köşenin karşısındaki elementleri kullanmaktadır.

| 方法 | 内存 | 每步成本 | 适用场景 |
|--------|--------|--------------|-------------|
| 梯度下降 | $O(n)$ | $O(n)$ | 基线方法、大型模型 |
| 牛顿法 | $O(n^2)$ | $O(n^3)$ | 小型凸问题 |
| L-BFGS | $O(mn)$ | $O(mn)$ | 中型凸问题 |
| Adam | $O(n)$ | $O(n)$ | 深度学习默认选择 |
| K-FAC | $O(n)$ | 每层 $O(n)$ | 研究、大批量训练 |

```figure
convex-vs-nonconvex
```

## 动手实现(Build It)

### 第 1 步:凸性检查器(Adım 1: Konveksiyet kontrolcü)

编写函数,通过采样点并检查凸性定义,对凸性进行经验检查──

```python
import random
import math

def check_convexity(f, dim, bounds=(-5, 5), samples=1000):
    violations = 0
    for _ in range(samples):
        x = [random.uniform(*bounds) for _ in range(dim)]
        y = [random.uniform(*bounds) for _ in range(dim)]
        t = random.uniform(0, 1)
        mid = [t * xi + (1 - t) * yi for xi, yi in zip(x, y)]
        lhs = f(mid)
        rhs = t * f(x) + (1 - t) * f(y)
        if lhs > rhs + 1e-10:
            violations += 1
    return violations == 0, violations
```

### 第 2 步:二维牛顿法(Adım 2: 2D için Newton'un yöntemi)

Newton'un yöntemini gerçekleştirmek için açık deniz merdivenini kullanmak, ısınma hızına göre ısınma hızına göre ısınma hızına göre ısınma hızına göre ısınma hızına göre ısınma hızına göre ısınma hızına göre ısınma hızına göre ısınma hızına göre ısınma hızına göre ısınma hızına göre ısınma hızına göre ısınma hızına göre ısınma hızına göre ısınma hızına göre ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma ısınma  ısınma  ısınma ısınma   ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım ım 

```python
def newtons_method(f, grad_f, hessian_f, x0, steps=50, tol=1e-12):
    x = list(x0)
    history = [x[:]]
    for _ in range(steps):
        g = grad_f(x)
        H = hessian_f(x)
        det = H[0][0] * H[1][1] - H[0][1] * H[1][0]
        if abs(det) < 1e-15:
            break
        H_inv = [
            [H[1][1] / det, -H[0][1] / det],
            [-H[1][0] / det, H[0][0] / det],
        ]
        dx = [
            H_inv[0][0] * g[0] + H_inv[0][1] * g[1],
            H_inv[1][0] * g[0] + H_inv[1][1] * g[1],
        ]
        x = [x[0] - dx[0], x[1] - dx[1]]
        history.append(x[:])
        if sum(gi ** 2 for gi in g) < tol:
            break
    return history
```

### 第 3 步:拉格朗日乘子求解器(Adım 3: Lagrange çarpıcı çözücü)

Laggang gün işlevi kullanım derecesinin düşmesi, çözülme ve optimizasyon sorunu için.

```python
def lagrange_solve(f_grad, g_val, g_grad, x0, lr=0.01,
                   lr_lambda=0.01, steps=5000):
    x = list(x0)
    lam = 0.0
    history = []
    for _ in range(steps):
        fg = f_grad(x)
        gv = g_val(x)
        gg = g_grad(x)
        x = [
            xi - lr * (fgi + lam * ggi)
            for xi, fgi, ggi in zip(x, fg, gg)
        ]
        lam = lam + lr_lambda * gv
        history.append((x[:], lam, gv))
    return history
```

### 第 4 步: Birinci aşama ile ikinci aşama karşılaştırma yöntemleri(Düşünme 4: Birinci sırada ikincisi sırada karşılaştırma)

Aynı ikinci işlevi üzerinde çalışmak gradient aşağı ve Newton'un, statistiksel alım adım sayısı

```python
def quadratic(x):
    return 5 * x[0] ** 2 + x[1] ** 2

def quadratic_grad(x):
    return [10 * x[0], 2 * x[1]]

def quadratic_hessian(x):
    return [[10, 0], [0, 2]]
```

Newton'un yasası, ikinci işlevi için kesin olduğu için 1 adım içinde kabul edilir.

## 实际应用(Use It)

选择机器学习模型和求解器时, doğrudan kullanılabilir凸性分析.

对于凸问题(逻辑回归、SVM、LASSO):
- Özel arama makineleri kullanın, liblinear, CVXPY, 'L-BFGS-B' scipy.optimize.minimize kullanın
- 预期 get unique全局解
- İkinci aşama yöntem uygundur ve hızlı

对于非凸问题 (→ Çıkışlar)
- Bir aşama yöntem kullanın, örneğin SGD、Adam
- ), ilk ve rastlantı gerçeğini kabul et
- Sıcaklık, gürültü ve öğrenme oranı düzenlemesini bir normalleştirme olarak kullanmak
- Zamanı boşa harcamayın. En az değerini bulmaya çalışın.

```python
from scipy.optimize import minimize

result = minimize(
    fun=lambda w: sum((y - X @ w) ** 2) + 0.1 * sum(w ** 2),
    x0=np.zeros(d),
    method='L-BFGS-B',
    jac=lambda w: -2 * X.T @ (y - X @ w) + 0.2 * w,
)
```

SVM için, nükleer teknikleri kullanmanıza yardımcı olmak için:

```python
from sklearn.svm import SVC

svm = SVC(kernel='rbf', C=1.0)
svm.fit(X_train, y_train)
print(f"Support vectors: {svm.n_support_}")
```

## 练习(Eğitimler)

1. **凸性示例集。**kullanın:$f(x) = x^4$- Evet.$f(x) = \sin(x)$- Evet.$f(x,y) = x^2 + y^2$- Evet.$f(x,y) = xy$- Evet.$f(x) = \max(x, 0)$❖ Her sonucu neden mantıklı olduğunu açıklayın.

2. **牛顿法与梯度下降竞速。**Baştan başta$(10, 10)$Çıkış, içi$f(x,y) = 50x^2 + y^2$Ünlü işlem iki yöntemdir. Her biri kaybı elde etmek için kaç adım gerekir?

3. **拉格朗日乘子的几何意义。**- Evet .$x + 2y = 4$Bu kısıtlama en az olarak$f(x,y) = (x-3)^2 + (y-3)^2$❖ Kontrol halinde$f$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $g$                                                                                                                                                                                                                                                              

4. **正则化约束。**实现 L1 约束优化: 在 $\lvert x \rvert + \lvert y \rvert \le 1$Aşağı en azlaştırılsın$(x-3)^2 + (y-2)^2$                                                                                                                                                                                                                                                              

5. **海森矩阵特征值分析。**計算 Rosenbrock 函数在 (1,1) 和 (-1,1) 处的海森矩阵,并计算两处的特征值――特征值,最小值附近的与最小值远离的时曲率的什么区别?

### 提示(İşaretler)

**练习 1。**Çekim için`check_convexity`Önceden tahmin her sonuç:$f''(x)$Bu, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir de, bir deyişle, bir de, bir de, bir de, bir deyişle, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de,$f(x,y) = xy$, Haisen矩阵'nın özellik değeri 1 ve -1'dir, bu nedenle denetçi onu bir konaklama fonksiyonu değil olarak rapor etmelidir.

**练习 2。**Kullanım$f$                                                                                                                                                                                                                                                              `optimize_gd`和 `newtons_method`❖ Newton'un ikinci işlevi için bir adım daha gerektirir.$50x^2$                                                                                                                                                                                                                                                              $2/100$Bu yüzden $y$方向移动缓慢──改用 $100x^2$Tekrar tekrar tekrar tekrar...

**练习 3。**Çekil$g(x,y) = x + 2y - 4$调用 `lagrange_solve`                                                                                                                                                                                                                                                              $x + 2y = 4$,并检查 $\nabla f = (2(x-3), 2(y-3))$Evet ya da değil$\nabla g = (1, 2)$- Çoklu sayı.

**练习 4。**无约束最小值 (3, 2) 位于形外,因此答案在它的边界上.$\lvert x \rvert + \lvert y \rvert \le 1$◊ kontrol sonuçları, ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ `demo_regularization_geometry`- Karşılaştırmak için.

**练习 5。**Her noktada ayarlama`rosenbrock_hessian`Sonuçları size iletir.`hessian_eigenvalues_2d` 1, 1) 'de iki özellik değerinin de doğru ve oranı çok büyük olduğu, bir yönde dağ vadisinin kısaldığı ve diğer yönde düz olduğu gösterir.

## 关键术语(Key Terms)

| 术语 | 含义 |
|------|---------------|
| 凸集（Convex Set） | 集合内任意两点间的线段都留在集合内 |
| 凸函数（Convex Function） | 图像上任意两点的连线位于图像上方或与之重合；等价地，海森矩阵处处半正定 |
| 局部最小值（Local Minimum） | 比所有邻近点更低的点。对于凸函数，每个局部最小值都是全局最小值 |
| 全局最小值（Global Minimum） | 函数在整个定义域上的最低点 |
| 海森矩阵（Hessian Matrix） | 所有二阶偏导数组成的矩阵，编码曲率信息 |
| 半正定（Positive Semidefinite） | 矩阵的所有特征值均非负，是“二阶导数 >= 0”的多维对应概念 |
| 条件数（Condition Number） | 海森矩阵最大与最小特征值之比。条件数大意味着谷地狭长、梯度下降缓慢 |
| 牛顿法（Newton's Method） | 使用海森矩阵的逆确定步长和方向的二阶优化器，在最小值附近二次收敛 |
| 拉格朗日乘子（Lagrange Multiplier） | 为将约束优化转化为无约束优化而引入的变量 |
| KKT 条件（KKT Conditions） | 不等式约束下最优性的必要条件，是拉格朗日乘子的推广 |
| 互补松弛（Complementary Slackness） | 在解处，要么约束激活，要么其乘子为零；两者绝不同时非零 |
| 对偶性（Duality） | 每个约束问题都有对应的对偶问题。对于凸问题，两者最优值相同 |
| 强对偶性（Strong Duality） | 原始与对偶最优值相等，对满足 Slater 条件的凸问题成立 |
| L-BFGS | 近似二阶方法，存储最近 $m$ 次梯度差，而非完整海森矩阵 |
| 鞍点（Saddle Point） | 梯度为零，但在某些方向为最小值、其他方向为最大值的点 |
| 过参数化（Overparameterization） | 参数数量多于训练样本，使损失地形平滑并减少不良局部最小值 |

## 延伸阅读(Daha Fazla Okumak)

- [Boyd 与 Vandenberghe：凸优化（Convex Optimization）](https://web.stanford.edu/~boyd/cvxbook/)Standart Öğretim Malzemeleri:
- [Bottou、Curtis、Nocedal：大规模机器学习的优化方法（Optimization Methods for Large-Scale Machine Learning，2018）](https://arxiv.org/abs/1606.04838)Dolayısıyla, bu konuda daha fazla bilgi edinmek için daha fazla bilgi edinmek gerekir.
- [Choromanska 等：多层网络的损失曲面（The Loss Surfaces of Multilayer Networks，2015）](https://arxiv.org/abs/1412.0233)Açıklama: Neden bu kadar kötü görünmüyor ?
- [Nocedal 与 Wright：数值优化（Numerical Optimization）](https://link.springer.com/book/10.1007/978-0-387-40065-5)Bu nedenle, bu konuda bir çok şey yapmamalıyız.
