# 面向机器学习的微积分(Makine Öğrenimi Hesaplaması)

> 导数指出下坡方向,神经网络便能根据此学习──

**Type:** Learn
**Language:**Python
**Prerequisites:** 阶段 1，第 01–03 课
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 计算常见机器学习函数的数值导数(Sımanlı türev)$x^2$Sigmoid 和交叉
- 0 realization gradient down (sıradan aşağı) olarak, bir boyut, iki boyut kaybı işlevi en az olarak azaltılır.
- 推导线性回归模型的梯度,手动更新权重训练模型
- 解释海森矩阵(Hessian matrisi)、泰勒级数近似(Taylor serisi yaklaşımı) ve onun optimization methodı ile bağlantısı

## 问题(Problem)

Bir sinir ağında milyonlarca ağırlık olabilir, her bir ağırlık bir düzenleyici dönüm gibi.

微积分, training neural network on can only attempt to modify and expect good results── has a guiding number, on can know how each weight affects the error, let each adjustment have direction based── has a guiding number, on the ability to know how each weight affects the error, on the ability to make each adjustment have direction based on the direction of each adjustment.

## 核心概念(Köncept)

### 什么是导数(Derivat nedir?)

导数(Derivative) Ölçüm değişim oranı──$y = f(x)$,导数 $f'(x)$Sana söyleyeyim:$x$Bir nokta değiştirelim.$y$Ne kadar değişecek?

Görüldüğü gibi, kılavuz sayısı, bir noktada bir çizgiyi kesen eğriden oluşur.

**$f(x) = x^2$：**

| $x$ | $f(x)$ | $f'(x)$，斜率 |
|---|------|---------------|
| 0 | 0 | 0，切线水平，位于底部 |
| 1 | 1 | 2 |
| 2 | 4 | 4，该点的切线斜率 |
| 3 | 9 | 6 |

$x=2$时, eğilimi oranı 4...$x$Sağya hareket et.$y$Bu yerlerin sayısı yaklaşık 4 kat arttı.$x=0$时斜率为 0, 时位于碗状曲线的底部──

形式化定義:

```math
f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}
```

Kod içinde, doğrudan hesaplama sınırları değil, çok küçük kullanmak.$h$Bu sayı değerinin bir kısmıdır.

### 偏导数:每次只改变一个变量 (Böyük miktarda değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken değişken

Gerçek işlevi genellikle çok sayıda giriş vardır, sinir ağının kaybı binlerce ağırlığa bağlıdır.

```math
\begin{aligned}
f(x, y) &= x^2 + 3xy + y^2 \\[4pt]
\frac{\partial f}{\partial x} &= 2x + 3y \quad \text{(treat } y \text{ as a constant)} \\
\frac{\partial f}{\partial y} &= 3x + 2y \quad \text{(treat } x \text{ as a constant)}
\end{aligned}
```

Her yönlendirme sayısı şöyle cevap verir: Sadece bu ağırlığı değiştirdiğinde, kayıp nasıl değişir?

### 梯度:所有偏导数组成的向量 (Gradyen: tüm kısmi türevlerin vektörü)

梯度(Gradient) tüm yön yönleri bir yön yönü oluşturur.$f(x, y, z)$,梯度为:

```math
\nabla f = \left[ \frac{\partial f}{\partial x}, \frac{\partial f}{\partial y}, \frac{\partial f}{\partial z} \right]
```

梯度指向函数上升最快的方向──要最小化函数,就朝相反方向走──

**$f(x,y) = x^2 + y^2$ 的等高线图（Contour plot）：**

Bu işlevi oluşturur, eğ高線 bir grup bir merkez yuvarlak, en az değeri (0, 0) ⋅

| 点 | $\nabla f$ | $-\nabla f$，下降方向 |
|-------|--------|----------------------------|
| (1, 1) | [2, 2]，指向上坡，远离最小值 | [-2, -2]，指向下坡，靠近最小值 |
| (0, 0) | [0, 0]，梯度为零，位于最小值 | [0, 0] |

İşte bu, 梯度下降的直观图景: 梯度,取反,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,再迈步,

### 与优化的联系 (optimize bağlantısı)

训练神经网络就是一个优化(优化) sorun。损失函数(kayıp işlevi)$L(w_1, w_2, \ldots, w_n)$ Ölçüm model hatası ne kadar ciddiyse, hedefi onu en aza indirmek.

```text
梯度下降更新规则：

  w_new = w_old - learning_rate * dL/dw

对每个权重：
  1. 计算损失对该权重的偏导数
  2. 从权重中减去偏导数乘以一个较小系数的值
  3. 重复
```

Öğrenme oranı (Könderiş oranı) kontrol adımları uzunluğu, çok büyük kolayca hedeflerin üzerinden geçmek, çok küçük ilerleme yavaş.

**损失地形（Loss landscape）的一维切片：**

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $w$ değişim, kaybı fonksiyonu $L(w)$                                                                                                                                                                                                                                                              

| 特征 | 说明 |
|---------|-------------|
| 全局最小值（Global minimum） | 整条曲线的最低点，即最佳解 |
| 局部最小值（Local minimum） | 比周围低，但不是全局最低的谷底 |
| 斜率（Slope） | 梯度下降从初始点沿斜率指示的下坡方向前进 |

梯度下降沿斜率下坡,可能停在局部最小值中. Ancak, milyonlarca ağırlık oluşturan yüksek boyutlu alanlarda, bu genellikle gerçek işlerin ana sorunu değildir.

### 数值导数与解析导数(sayısal vs analitik türevler)

Bilgisayarın iki yolu vardır.

解析求导:手动应用微积分规则──例如 $f(x) = x^2$                 $f'(x) = 2x$Sonuçta, hesaplama hızına ulaştı.

Numer değer arayışı: Utilisation définition approximate number$h$,计算 $f(x+h)$和 $f(x-h)$, yeniden talep farkı değerı

```text
数值方法（中心差分）：

f'(x) ~= f(x + h) - f(x - h)
          -----------------------
                  2h

实践中 h = 0.0001 通常效果不错
```

sayı değer yönlendirme daha yavaş, ancak herhangi bir işlevi için uygundur; çözülür yönlendirme hesaplama hızlı, ancak yönlendirme formülü gerekir.

### 手算简单函数的导数(Sadece fonksiyonlar için elden üretilen türevler)

Aşağıdaki yönlendirmeler makinelerle öğrenmede tekrar tekrar ortaya çıkmaktadır:

```text
函数            导数             应用位置
--------        ----------       -------
f(x) = x^2     f'(x) = 2x      损失函数（MSE）
f(x) = wx + b  f'(w) = x        线性层，对权重的梯度
                f'(b) = 1        线性层，对偏置的梯度
                f'(x) = w        线性层，对输入的梯度
f(x) = e^x     f'(x) = e^x     Softmax、注意力
f(x) = ln(x)   f'(x) = 1/x     交叉熵损失（Cross-entropy loss）
f(x) = 1/(1+e^-x)  f'(x) = f(x)(1-f(x))   Sigmoid 激活函数
```

- Evet .$f(x) = x^2$- ...

```text
f(x) = x^2    f'(x) = 2x

  x    f(x)   f'(x)   含义
  -2    4      -4      斜率为负，函数递减
  -1    1      -2      斜率为负，函数递减
   0    0       0      斜率为零，处于最小值
   1    1       2      斜率为正，函数递增
   2    4       4      斜率为正，函数递增
```

- Evet .$f(w) = wx + b$,令 $x=3$- Evet.$b=1$- ...

```text
f(w) = 3w + 1    f'(w) = 3

对 w 的导数就是 x。
x 较大时，w 的小幅变化会引起输出的较大变化。
```

### 链式法则 (Zincir kuralı)

函数复合时,链式法则 (Chain rule) bize nasıl yönlendirilir söyle.

```text
若 y = f(g(x))，则 dy/dx = f'(g(x)) * g'(x)

示例： y = (3x + 1)^2
  外层： f(u) = u^2       f'(u) = 2u
  内层： g(x) = 3x + 1    g'(x) = 3
  dy/dx = 2(3x + 1) * 3 = 6(3x + 1)
```

神经网络 bir dizi işlevi:输入 -> 线性层 -> 激活函数 -> 线性层 -> 激活函数 -> 损失──反向传播(Backpropagation) ise, tüm algoritmanın merkezinde bulunur.

### 海森矩阵 (Hessian Matrix)

梯度 size eğrilik, 海森矩阵则告诉您曲率 (Kürüklük)

Dönüşümsel bir fonksiyon için.$f(x_1, x_2, \ldots, x_n)$- Hayır .$(i, j)$个元素为:

```math
H_{ij} = \frac{\partial^2 f}{\partial x_i \, \partial x_j}
```

对于二元函数 $f(x, y)$- ...

```math
H = \begin{bmatrix} \dfrac{\partial^2 f}{\partial x^2} & \dfrac{\partial^2 f}{\partial x \, \partial y} \\[8pt] \dfrac{\partial^2 f}{\partial y \, \partial x} & \dfrac{\partial^2 f}{\partial y^2} \end{bmatrix}
```

**在驻点（Critical point），即梯度为 0 的位置，海森矩阵可以告诉你：**

| 海森矩阵性质 | 含义 | 曲面示例 |
|-----------------|---------|-----------------|
| 正定（Positive definite），所有特征值 > 0 | 局部最小值 | 开口向上的碗 |
| 负定（Negative definite），所有特征值 < 0 | 局部最大值 | 开口向下的碗 |
| 不定（Indefinite），特征值有正有负 | 鞍点（Saddle point） | 马鞍形曲面 |

**示例：** $f(x, y) = x^2 - y^2$, bir 形函数──

```text
df/dx = 2x       df/dy = -2y
d^2f/dx^2 = 2    d^2f/dy^2 = -2    d^2f/dxdy = 0

H = | 2   0 |
    | 0  -2 |

特征值：2 和 -2，一正一负
--> (0, 0) 是鞍点
```

Benzı şekil fonksiyonlarına karşı$f(x, y) = x^2 + y^2$- ...

```text
H = | 2  0 |
    | 0  2 |

特征值：2 和 2，均为正
--> (0, 0) 是局部最小值点
```

**海森矩阵为何对机器学习重要：**

Newton'un yöntemini kullanarak, bu yöntem sadece eğrilik oranını değil, eğrilik oranını da göz önünde bulundurur:

```math
\begin{aligned}
\text{Newton's update:} \quad & w_{\text{new}} = w_{\text{old}} - H^{-1} \cdot \text{gradient} \\
\text{Gradient descent:} \quad & w_{\text{new}} = w_{\text{old}} - \text{lr} \cdot \text{gradient}
\end{aligned}
```

牛顿法收快,因为海森矩阵会对梯度重新缩放:方向的步子较小,平缓方向的步子较大──

代价在于: İçeriği için$N$个参数 神经网络, 海森矩阵大小为 $N \times N$❖ 100 milyon parametre modeli, 1 milyar element içeren bir matron gerektirir, bu nedenle yakınlaştırma yöntemini kullanmak gerekir.

| 方法 | 使用的信息 | 成本 | 收敛速度 |
|--------|-------------|------|-------------|
| 梯度下降（Gradient descent） | 仅一阶导数 | 每步 $O(N)$ | 慢，线性收敛 |
| 牛顿法（Newton's method） | 完整海森矩阵 | 每步 $O(N^3)$ | 快，二次收敛 |
| L-BFGS | 利用梯度历史近似海森矩阵 | 每步 $O(N)$ | 中等，超线性收敛 |
| Adam | 逐参数自适应学习率，近似对角海森矩阵 | 每步 $O(N)$ | 中等 |
| 自然梯度（Natural gradient） | 费舍尔信息矩阵（Fisher information matrix），统计意义上的海森矩阵 | 每步 $O(N^2)$ | 快 |

 Praktiki olarak, Adam derin öğrenme için öntanımlı optimizer.

### 泰勒级数近似(Taylor Serisi Yaklaşım)

任意光滑函数 yerleşik olarak çoklu bir şekilde yaklaşılabilir:

```math
f(x + h) = f(x) + f'(x)\,h + \frac{1}{2} f''(x)\,h^2 + \frac{1}{6} f'''(x)\,h^3 + \cdots
```

Ne kadar çok bulursam, neredeyse her zaman daha iyi olur.$x$Yakınlıkta.

**泰勒级数为何对机器学习重要：**

- **一阶泰勒近似对应梯度下降。**Kullanım$f(x + h) \approx f(x) + f'(x) h$时,                                                                                                                                                                                                                                                              $h = -\text{lr} \cdot f'(x)$- Evet.

- **二阶泰勒近似对应牛顿法。**Kullanım$f(x + h) \approx f(x) + f'(x) h + \frac{1}{2} f''(x) h^2$, ikinci bir model elde edebilirsiniz.$h = -f'(x)/f''(x)$,即牛顿步 (Newton'un adımını atmak)

- **损失函数设计。**均方差 (MSE) 和交叉 (Cross-entropy) 滑滑的,因此泰勒展开的性质良好──

```text
近似阶数               描述的信息          优化方法
-------------------    -----------------   -------------------
零阶（常数）           只有函数值          随机搜索
一阶（线性）           斜率                梯度下降
二阶（二次）           曲率                牛顿法
更高阶                 更细致的结构        机器学习中很少使用
```

Önemli bir fark: Tüm dereceli optimizasyonlar, aslında yerel yakın kaybı işleviyle, bu yakın en az değerine doğru ilerler.

### 机器学习中的积分(ML'deki bütünleşmeler)

导数给出变化率,积分(Integral) 则计算累积量,也就是曲线下面积──

Makine öğrenimi sırasında çok az sayıda kişi var, ancak ilgili kavramlar her yerde görülmektedir:

**概率（Probability）。**                                                                                                                                                                                                                                                              $p(x)$Bu değişim:

```math
P(a < X < b) = \int_a^b p(x) \, dx
```

概率 yoğunluk eğri $a$ile$b$间面积,就是变量落入该区间的概率──

**期望值（Expected value）。**概率加权的平均结果:

```math
\mathbb{E}[f(X)] = \int f(x) \, p(x) \, dx
```

Veriler dağıtımında beklenti kaybı bir积分── eğitim, deneyiminin yaklaşımıyla en aza indirgenmektedir──

**KL 散度（KL divergence）。**衡量两个分布的差异:

```math
\mathrm{KL}(p \,\|\, q) = \int p(x) \log \frac{p(x)}{q(x)} \, dx
```

Üzülmek için değiş分自编码器 (VAE) 知識蒸 (Bilgi destillation)

**归一化常数（Normalization constants）。**Bayes'in sonucu:

```math
p(w \mid \text{data}) = \frac{p(\text{data} \mid w) \, p(w)}{\int p(\text{data} \mid w) \, p(w) \, dw}
```
分母, tüm olası parametreler değerinin积分idir. Bu nedenle, Markoff'un Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Çanak Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç

| 积分概念 | 机器学习中的应用 |
|-----------------|----------------------|
| 曲线下面积 | 根据密度函数计算概率 |
| 期望值 | 损失函数、风险最小化（Risk minimization） |
| KL 散度 | VAE、策略优化（Policy optimization）、蒸馏 |
| 归一化 | 贝叶斯后验（Posterior）、Softmax 分母 |
| 边际似然（Marginal likelihood） | 模型比较、证据下界（ELBO） |

### 计算图中的多元链式法则 (Bütçecilik Grafında Çok Değişken Zincir Kuralı)

链式法则不仅适用于串联的标量函数――神经网络中的变量会分叉,也会汇合―― aşağıda bir basit ön yönlü yayılma中导数对应的计算路径:

```mermaid
graph LR
    x["x（输入）"] -->|"*w"| z1["z1 = w*x"]
    z1 -->|"+b"| z2["z2 = w*x + b"]
    z2 -->|"sigmoid"| a["a = sigmoid(z2)"]
    a -->|"损失函数"| L["L = -(y*log(a) + (1-y)*log(1-a))"]
```

Kontroversyalı yayılma sağdan sola hesaplama derecesi:

```mermaid
graph RL
    dL["dL/dL = 1"] -->|"dL/da"| da["dL/da = -y/a + (1-y)/(1-a)"]
    da -->|"da/dz2 = a(1-a)"| dz2["dL/dz2 = dL/da * a(1-a)"]
    dz2 -->|"dz2/dw = x"| dw["dL/dw = dL/dz2 * x"]
    dz2 -->|"dz2/db = 1"| db["dL/db = dL/dz2 * 1"]
```

Her bir ok, bir yerel yönlendirme ile çarpılmalıdır. Bu, bir parametrinin kayıptan bu parametrinin yoluna kadar tüm yerel yönlendirmelerin çarpılmasıdır.

İntexte yayının tüm merkezi: along计算图 (Bünyada hesaplama grafiği)

### Yakobya Matrisi'nin

函数, 量映射到量时,例如神经网络的一层,其导数是一个矩阵――雅可比矩阵――Jacobian) içerir her输出对每输入的偏导数――

- Evet .$f: \mathbb{R}^n \to \mathbb{R}^m$- Evet.$J$Şekil:$m \times n$- ...

| 分量 | $x_1$ | $x_2$ | ... | $x_n$ |
|---|---|---|---|---|
| $f_1$ | $\partial f_1/\partial x_1$ | $\partial f_1/\partial x_2$ | ... | $\partial f_1/\partial x_n$ |
| $f_2$ | $\partial f_2/\partial x_1$ | $\partial f_2/\partial x_2$ | ... | $\partial f_2/\partial x_n$ |
| ... | ... | ... | ... | ... |
| $f_m$ | $\partial f_m/\partial x_1$ | $\partial f_m/\partial x_2$ | ... | $\partial f_m/\partial x_n$ |

Siz neörolojik ağın uygun matçını hesaplamak zorunda değilsiniz, PyTorch bunu işleyecektir. Ama varlığını bilmek, netleşme yönünde olan biçimleri anlamaya yardımcı olur.$\mathbb{R}^n$映射到 $\mathbb{R}^m$...sadece bir sırada.$m \times n$, gradient bu matronun dönüşümünü sonrasına yaymak için.

### Neden bu sinir ağları için önemlidir?

Nöral ağın her bir ağırlığı kayıpları azaltmak için ağırlığı nasıl düzenleneceğini belirten bir derece elde eder.

```mermaid
graph LR
    subgraph Forward["前向传播（Forward Pass）"]
        I["输入"] --> W1["W1"] --> R["relu"] --> W2["W2"] --> S["softmax"] --> L["损失"]
    end
```

```mermaid
graph RL
    subgraph Backward["反向传播（Backward Pass）"]
        dL["dL/dloss"] --> dW2["dL/dW2"] --> d2["..."] --> dW1["dL/dW1"]
    end
```

Her bir yükleme güncelleme:
- `W1 = W1 - lr * dL/dW1`
- `W2 = W2 - lr * dL/dW2`

Önceki yönde yayılma hesaplama tahmin ve kaybı, karşı yönde yayılma hesaplama kaybı her bir ağırlığın derecesine, sonra tüm güçlerin aşağı doğru geri çekilmesine izin vererek bir adım adım adım adım adım adım adım adım tekrar milyonlarca adım adım adım adım, bu derin öğrenme demektir.

```figure
derivative-tangent
```

## 动手实现(Build It)

### 步骤 1: from zero实现数值导数(Sıradan sayısız türev)

```python
def numerical_derivative(f, x, h=1e-7):
    return (f(x + h) - f(x - h)) / (2 * h)

def f(x):
    return x ** 2

for x in [-2, -1, 0, 1, 2]:
    numerical = numerical_derivative(f, x)
    analytical = 2 * x
    print(f"x={x:2d}  f'(x) numerical={numerical:.6f}  analytical={analytical:.1f}")
```

sayı değerli yönlendirmesi ve çözülme yönlendirmesi küçük bir sayı sonra birçok yerle uyum sağlar.

### 步骤 2:偏导数与梯度 (Bölümlü türevler ve gradientler)

```python
def numerical_gradient(f, point, h=1e-7):
    gradient = []
    for i in range(len(point)):
        point_plus = list(point)
        point_minus = list(point)
        point_plus[i] += h
        point_minus[i] -= h
        partial = (f(point_plus) - f(point_minus)) / (2 * h)
        gradient.append(partial)
    return gradient

def f_multi(point):
    x, y = point
    return x**2 + 3*x*y + y**2

grad = numerical_gradient(f_multi, [1.0, 2.0])
print(f"Numerical gradient at (1,2): {[f'{g:.4f}' for g in grad]}")
print(f"Analytical gradient at (1,2): [2*1+3*2, 3*1+2*2] = [{2*1+3*2}, {3*1+2*2}]")
```

### 步骤 3: using梯度下降寻找 f(x) = x^2'in en az değeri(Gradient descent)

```python
x = 5.0
lr = 0.1
for step in range(20):
    grad = 2 * x
    x = x - lr * grad
    print(f"step {step:2d}  x={x:8.4f}  f(x)={x**2:10.6f}")
```

- Evet .$x=5$Başlayın, her adım en az değere daha yakındır.$x=0$- Evet.

### 步骤 4:二维函数的梯度下降(2D işlevi üzerinde dereceli düşüş)

```python
def f_2d(point):
    x, y = point
    return x**2 + y**2

point = [4.0, 3.0]
lr = 0.1
for step in range(30):
    grad = numerical_gradient(f_2d, point)
    point = [p - lr * g for p, g in zip(point, grad)]
    loss = f_2d(point)
    if step % 5 == 0 or step == 29:
        print(f"step {step:2d}  point=({point[0]:7.4f}, {point[1]:7.4f})  f={loss:.6f}")
```

### 步骤 5:对比数值导数与解析导数 (sayı ve analitik türevleri karşılaştırmak)

```python
import math

test_functions = [
    ("x^2",      lambda x: x**2,          lambda x: 2*x),
    ("x^3",      lambda x: x**3,          lambda x: 3*x**2),
    ("sin(x)",   lambda x: math.sin(x),   lambda x: math.cos(x)),
    ("e^x",      lambda x: math.exp(x),   lambda x: math.exp(x)),
    ("1/x",      lambda x: 1/x,           lambda x: -1/x**2),
]

x = 2.0
print(f"{'Function':<12} {'Numerical':>12} {'Analytical':>12} {'Error':>12}")
print("-" * 50)
for name, f, df in test_functions:
    num = numerical_derivative(f, x)
    ana = df(x)
    err = abs(num - ana)
    print(f"{name:<12} {num:12.6f} {ana:12.6f} {err:12.2e}")
```

### 步骤 6: Using数值 method计算海森矩阵 (Hessian'ı sayısal olarak hesaplamak)

```python
def hessian_2d(f, x, y, h=1e-5):
    fxx = (f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / (h ** 2)
    fyy = (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / (h ** 2)
    fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h ** 2)
    return [[fxx, fxy], [fxy, fyy]]

def saddle(x, y):
    return x ** 2 - y ** 2

def bowl(x, y):
    return x ** 2 + y ** 2

H_saddle = hessian_2d(saddle, 0.0, 0.0)
H_bowl = hessian_2d(bowl, 0.0, 0.0)
print(f"Saddle Hessian: {H_saddle}")  # [[2, 0], [0, -2]] -- mixed signs
print(f"Bowl Hessian:   {H_bowl}")    # [[2, 0], [0, 2]]  -- both positive
```

形函数 森矩阵 形函数 形矩阵 形函数 形矩阵 形矩阵 形函数 形矩阵 形矩阵 形函数 形矩阵 形矩阵 形函数 形矩阵 形矩阵 形函数 形矩阵 形矩阵 形函数 形矩阵 形矩阵 形函数 形矩阵 形矩阵 形函数 形函数 形函数 形函数 形函数 形函数 形函数 形函数 形函数 形函数 形函数 形函数 形函数 形函数 形函数 形函数 形值 2 和 2 和 2 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正 正

### 步骤 7:实际应用泰勒近似(Taylor yaklaşımı hareket halinde)

```python
import math

def taylor_approx(f, f_prime, f_double_prime, x0, h, order=2):
    result = f(x0)
    if order >= 1:
        result += f_prime(x0) * h
    if order >= 2:
        result += 0.5 * f_double_prime(x0) * h ** 2
    return result

x0 = 0.0
for h in [0.1, 0.5, 1.0, 2.0]:
    true_val = math.sin(h)
    t1 = taylor_approx(math.sin, math.cos, lambda x: -math.sin(x), x0, h, order=1)
    t2 = taylor_approx(math.sin, math.cos, lambda x: -math.sin(x), x0, h, order=2)
    print(f"h={h:.1f}  sin(h)={true_val:.4f}  order1={t1:.4f}  order2={t2:.4f}")
```

$x_0=0$Yakınlık,$\sin(x) \approx x$Bu bir aşama.$h$较小时近似 çok iyi,$h$Daha büyük zaman hataları açık. Bu neden daha küçük öğrenme oranına uygun derecede düşüş olduğunu açıklar: her adımın doğru olması için yeterli bir şekilde yaklaşılır.

### 步骤 8:将这些知识用于神经网络 (Bu bilgi neden bir sinir ağı için önemlidir)

```python
import random

random.seed(42)

w = random.gauss(0, 1)
b = random.gauss(0, 1)
lr = 0.01

xs = [1.0, 2.0, 3.0, 4.0, 5.0]
ys = [3.0, 5.0, 7.0, 9.0, 11.0]

for epoch in range(200):
    total_loss = 0
    dw = 0
    db = 0
    for x, y in zip(xs, ys):
        pred = w * x + b
        error = pred - y
        total_loss += error ** 2
        dw += 2 * error * x
        db += 2 * error
    dw /= len(xs)
    db /= len(xs)
    total_loss /= len(xs)
    w -= lr * dw
    b -= lr * db
    if epoch % 40 == 0 or epoch == 199:
        print(f"epoch {epoch:3d}  w={w:.4f}  b={b:.4f}  loss={total_loss:.6f}")

print(f"\nLearned: y = {w:.2f}x + {b:.2f}")
print(f"Actual:  y = 2x + 1")
```

Her dereceli eğitim döngüsü bu süreci takip eder: tahmin, hesap kaybı, hesap derecesi, yenileme ağırlığı.

## 实际应用(Use It)

NumPy                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

```python
import numpy as np

x = np.array([1, 2, 3, 4, 5], dtype=float)
y = np.array([3, 5, 7, 9, 11], dtype=float)

w, b = np.random.randn(), np.random.randn()
lr = 0.01

for epoch in range(200):
    pred = w * x + b
    error = pred - y
    loss = np.mean(error ** 2)
    dw = np.mean(2 * error * x)
    db = np.mean(2 * error)
    w -= lr * dw
    b -= lr * db

print(f"Learned: y = {w:.2f}x + {b:.2f}")
```

Siz sıfırdan aşağı dereceli bir süreç başlattınız. PyTorch otomatik olarak dereceli bir süreç hesaplayacak.

## 练习(Eğitimler)

1. İki kez kullanıyorum.`numerical_derivative` gerçekleştirmek `numerical_second_derivative(f, x)`,验证 $x^3$- Evet .$x=2$处的二阶导数为 12──
2. Aşağı yukarı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı aşağı$f(x, y) = (x - 3)^2 + (y + 1)^2$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $(0, 0)$Başlayın, sonuçlar alınmalıdır.$(3, -1)$- Evet.
3. Çevre indirimi döngüsü ekleme miktarı: Bir tarihteki bir derecenin hızını artırmak için bir süreci sürdürmek.$f(x) = x^4 - 3x^2$, hareketsiz zamanın hızına kıyasla.

### 提示(İşaretler)

**练习 1。**定义一个返回 `numerical_derivative(f, x)`Bu yardımcı fonksiyonu tekrar aktarır.`numerical_derivative` Eğer sonuç gürültü olursa, iki kez daha büyük bir adım kullanılır.`h=1e-4`);$x=2$处的值必须接近12──

**练习 2。**写出梯度 $(2(x - 3), 2(y + 1))$veya kullan `numerical_gradient`,并从 $(0, 0)$開始调用 `gradient_descent_nd`❖ Her 10 adımda bir nokta yerinden basılmalı;$(3, -1)$移动,且损失必须下降到接近0──

**练习 3。**维护一个速度变量 `v`,按 `v = momentum * v - lr * grad`Yenilecek, sonra gelecektir.`v`- Evet .`x`上──Statistik her türlü yöntem, dereceliğin 0'ya yakın hale getirilmesini sağlar; en az değer $x = \pm\sqrt{1.5} \approx \pm 1.225$- Evet.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 准确含义 |
|------|----------------|----------------------|
| 导数（Derivative） | “斜率” | 函数在某点的变化率，表示输入每变化一个单位，输出会变化多少。 |
| 偏导数（Partial derivative） | “对一个变量求导” | 固定其他变量，对其中一个变量求得的导数。 |
| 梯度（Gradient） | “上升最快的方向” | 所有偏导数组成的向量，指向函数增长最快的方向。 |
| 梯度下降（Gradient descent） | “下坡” | 从参数中减去梯度乘以学习率，以降低损失，是神经网络训练的核心。 |
| 学习率（Learning rate） | “步长” | 控制每次梯度下降步幅的标量，太大易发散，太小则收敛慢。 |
| 链式法则（Chain rule） | “导数相乘” | 复合函数的求导规则：$\frac{df}{dx} = \frac{df}{dg} \cdot \frac{dg}{dx}$，是反向传播的数学基础。 |
| 雅可比矩阵（Jacobian） | “导数矩阵” | 向量到向量函数中，所有输出对所有输入的偏导数组成的矩阵。 |
| 数值导数（Numerical derivative） | “有限差分（Finite differences）” | 计算两个相邻点的函数值，再通过两点间斜率近似导数。 |
| 反向传播（Backpropagation） | “反向模式自动微分（Reverse-mode autodiff）” | 利用链式法则，从输出到输入逐层计算梯度，是神经网络学习的机制。 |
| 海森矩阵（Hessian） | “二阶导数矩阵” | 所有二阶偏导数组成的矩阵，描述函数曲率；驻点处海森矩阵正定，表示局部最小值。 |
| 泰勒级数（Taylor series） | “多项式近似” | 利用导数近似某点附近的函数：$f(x+h) \approx f(x) + f'(x)h + \frac{1}{2}f''(x)h^2 + \cdots$ 有助于理解梯度下降和牛顿法。 |
| 积分（Integral） | “曲线下面积” | 某个量在区间上的累积；机器学习中用积分定义概率、期望值和 KL 散度。 |

## 延伸阅读(Daha Fazla Okumak)

- [3Blue1Brown：微积分的本质（Essence of Calculus）](https://www.3blue1brown.com/topics/calculus)Bu nedenle, bu konularda, bir dizi farklı yönler vardır.
- [斯坦福 CS231n：反向传播（Backpropagation）](https://cs231n.github.io/optimization-2/)Nervous Network'in her katından nasıl geçiyor?
