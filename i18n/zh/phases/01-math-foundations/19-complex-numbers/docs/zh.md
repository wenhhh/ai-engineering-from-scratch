# 复数中的AI (复数)

> 平方根不是虚构的. 它是旋转,频率以及半信号处理领域的关键.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–04 课（线性代数、微积分）
**Time:** ~60 分钟

## 学习目标 (学习目标)

- 在直角坐标形式和极坐标形式进行复数运算:加乘除和求共
- 应用欧拉公式,在复指数与三角函数之间转换
- 使用复单位根实现离散 里叶变换
- 解释复数旋转如何支变压器 中的ROPE与正弦位置编码

## 问题背景问题

打开一篇文章 里面变化论文,你会发现到处都是`i`查看变压器位置编码,会看到不同频率的`sin`和 `cos`它们正是复向指数的实部分和虚部分.

复数看起来很抽象――建立在 -1 平方根上的数系,似乎只是一个数学技巧――但它不是技巧,而是旋转与振荡的自然语言――只要某事物在旋转,振动或振荡,复数是合适的工具――

不理解复数,就无法理解离散里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解Fast Fourier Transform,FFT (你将无法理解现代语言模型中的旋转位置嵌入,也无法理解原始的变压器论文的正弦位置编码为何使用那些频率――

本课程从零构建复数运算,将其与几何联系起来,并确实展示复数在机器学习中的应用位置.

## 核心概念 (概念)

### 什么是复数?什么是复数?

复数(复杂数) 有两部分:实部(真实部分) 和虚部(想象中的部分) 。

```
z = a + bi

其中：
  a 为实部
  b 为虚部
  i 为虚数单位，定义为 i^2 = -1
```

仅此而已──你把数轴扩展到一个平面:实数位于一条轴上,虚数位于另一条轴上,每个复数都是平面中的一个点──

### 复数运算 (复杂算法)

**加法。**实部相加,虚部相加.

```math
\begin{aligned}
(a + bi) + (c + di) &= (a + c) + (b + d)i \\[4pt]
\text{Example: } (3 + 2i) + (1 + 4i) &= 4 + 6i
\end{aligned}
```

**乘法。**使用分配律,并记住$i^2 = -1$,我知道.

```math
\begin{aligned}
(a + bi)(c + di) &= ac + adi + bci + bdi^2 \\
&= ac + adi + bci - bd \\
&= (ac - bd) + (ad + bc)i \\[8pt]
\text{Example: } (3 + 2i)(1 + 4i) &= 3 + 12i + 2i + 8i^2 \\
&= 3 + 14i - 8 \\
&= -5 + 14i
\end{aligned}
```

**共轭（Conjugate）。**将虚部符号反转:

```math
\text{conjugate of } (a + bi) = a - bi
```

复数与其共的乘积始终为实数:

```math
(a + bi)(a - bi) = a^2 + b^2
```

**除法。**分子和分母同时乘以分母的共──

```math
\frac{a + bi}{c + di} = \frac{(a + bi)(c - di)}{c^2 + d^2}
```

这样就会消灭分母的虚部,得到整洁的复数形式.

### 复平面 (复杂的平面)

复平面 (复杂平面) 将每个复数映射为二维点――横轴是实轴,纵轴是虚轴――

```
z = 3 + 2i  对应点 (3, 2)
z = -1 + 0i 对应点 (-1, 0) 位于实轴上
z = 0 + 4i  对应点 (0, 4) 位于虚轴上
```

复数既是一个点,也是从原点发出的向量.

### 极坐标形式 (极坐标形式)

平面中任意点可以用来描述到原点的距离以及对实轴正方向的角度.

```math
\begin{aligned}
z &= r (\cos\theta + i \sin\theta) \\[4pt]
\text{where: } r &= |z| = \sqrt{a^2 + b^2} \quad \text{(magnitude, or modulus)} \\
\theta &= \mathop{\mathrm{atan2}}(b, a) \quad \text{(phase, or argument)}
\end{aligned}
```

直角坐标形式$(a + bi)$适合加法,极坐标形式 $(r, \theta)$适合乘法.

**极坐标形式下的乘法。**幅值相乘,角度相加.

```math
\begin{aligned}
z_1 &= r_1 e^{i\theta_1} \\
z_2 &= r_2 e^{i\theta_2} \\[4pt]
z_1 z_2 &= (r_1 r_2) \, e^{i(\theta_1 + \theta_2)}
\end{aligned}
```

这就是复数非常适合描述旋转的原因.

### 欧拉公式 (勒的公式)

欧拉公式 (Euler的公式) 连接复指数与三角函数:

```math
e^{i\theta} = \cos\theta + i \sin\theta
```

这是本课最重要的公式.$\theta = \pi$时:

```math
\begin{aligned}
e^{i\pi} &= \cos\pi + i \sin\pi = -1 + 0i = -1 \\[4pt]
\text{Therefore: } e^{i\pi} + 1 &= 0
\end{aligned}
```

五个基本常数$e$,我知道.$i$,我知道.$\pi$、1、0) 被一个等式联系起来.

### 欧拉公式为何对机器学习重要 ((为什么尤勒公式对ML重要)

欧拉公式表示,随着$\theta$变化$e^{i\theta}$沿着单位圆运动.$\theta = 0$时位于$(1, 0)$其他$\theta = \pi/2$时位于$(0, 1)$其他$\theta = \pi$时位于$(-1, 0)$其他$\theta = 3\pi/2$时位于$(0, -1)$◎完整旋转一周对应$\theta = 2\pi$,我知道.

这意味着复指数是旋转,而旋转在信号处理和机器学习中无处不在.

### 与二维旋转的联系(连接到2D旋转)

将复数$(x + yi)$乘以$e^{i\theta}$相当于将点$(x, y)$绕原点旋转$\theta$角──

```math
\begin{aligned}
&\text{Rotation via complex multiplication:} \\
&\quad (x + yi)(\cos\theta + i \sin\theta) = (x \cos\theta - y \sin\theta) + (x \sin\theta + y \cos\theta)i \\[8pt]
&\text{Rotation via matrix multiplication:} \\
&\quad \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} x \cos\theta - y \sin\theta \\ x \sin\theta + y \cos\theta \end{bmatrix}
\end{aligned}
```

两者结果完全相同. 复数乘法就是二维旋转,旋矩阵只是用矩阵记法表达复数乘法.

```mermaid
graph TD
    subgraph "复数乘法 = 二维旋转"
        A["z = x + yi<br/>点 (x, y)"] -->|"乘以 e^(i*theta)"| B["z' = z * e^(i*theta)<br/>点旋转 theta 后"]
    end
    subgraph "等价矩阵形式"
        C["向量 [x, y]"] -->|"乘以旋转矩阵"| D["[x cos theta - y sin theta,<br/> x sin theta + y cos theta]"]
    end
    B -.->|"结果相同"| D
```

### 相量与旋转信号 (光和旋转信号)

复指数$e^{i\omega t}$表示以角频率$\omega$绕单位圆旋点.$t$增大,该点沿着圆运动.

这一转点的实在是$\cos(\omega t)$虚部为$\sin(\omega t)$△正弦信号就是旋转复数的投影.

```math
\begin{aligned}
e^{i\omega t} &= \cos(\omega t) + i \sin(\omega t) \\[4pt]
\text{Real part: } & \cos(\omega t) \quad \text{-- a cosine wave} \\
\text{Imaginary part: } & \sin(\omega t) \quad \text{-- a sine wave}
\end{aligned}
```

这就是相量 (Phasor) 表示──你不需要跟踪起伏的正弦波,而是跟踪平滑旋转的箭头──相移变为角度偏移,振幅变为模的变化,信号变为向量变加──

### 单位根(团结的根源)

$N$单位根 (根) 是单位圆上等距离分布的$N$个点:

```math
w_k = e^{2\pi i k/N} \quad \text{for } k = 0, 1, 2, \ldots, N-1
```

$N = 4$时,单位根为$1, i, -1, -i$应对四个正确方向.
$N = 8$时,除了四个正方向,还增加了四个对角方向.

单位根是离散的基础.$N$个等间隔频率上的分量.

### 与 DFT 的联系(与 DFT 的连接)

信号$x[0], x[1], \ldots, x[N-1]$离散的变化为:

```math
X[k] = \sum_{n=0}^{N-1} x[n] \, e^{-2\pi i k n/N}
```

每个$X[k]$衡量信号与第$k$个单位根,即频率$k$处复正弦波的相关程度――DFT将信号拆除$N$旋转相量,并给出每个相量的幅值和相位.

### 为什么我并不是虚构的(为什么我不是想象的)

虚数一词是历史偶然――德斯卡特最初用它来表达轻视――但$i$不比人们最初拒绝接受的负数更虚构.负数回答3 减去5 得到什么?虚数单位回答什么数的平方为 -1 ──

更有用的理解是:$i$是一个90度旋转算子.$i$转到虚轴 90 度,再一次$i$(即 $i^2$转向实际轴负方向.$i^2 = -1$原因――它不是神秘的,只是四分之一的旋转构成半旋转――

这解释了复数为什么遍布工程领域.任何旋转物体,如电磁波,量子态,信号振荡和位置编码,都能使用复数自然描述.

### 复指数与三角函数 (复杂指数与三角函数)

在欧拉正式出现之前,工程师把信号写作.$A \cos(\omega t + \phi)$在其中$A$为了振幅,$\omega$频率$\phi$为相位――这种表示有效,但运算麻烦――两个不同相位的余弦相加,需要使用三角恒等式――

用复指数表示,同一个信号写作 $A e^{i(\omega t + \phi)}$△两个信号相加就是两个复数相加;相乘(调制)就是模相乘、角度相加;相移变为角相加;频移变为乘以相量――

整个信号处理领域转向复指数记法,是因为数学表达更简洁.

### 与变压器的联系(连接到变压器)

**正弦位置编码（Sinusoidal Positional Encodings）**转变器论文:

```math
\begin{aligned}
PE(pos, 2i) &= \sin\left(pos / 10000^{2i/d}\right) \\
PE(pos, 2i+1) &= \cos\left(pos / 10000^{2i/d}\right)
\end{aligned}
```

对于不同频率复数指数的实部和虚部,每个频率为位置编码提供不同的分辨率.

**旋转位置嵌入（RoPE）**更进一步:它显然地将查询向量 (Query) 和键向量 (Key) 乘以复数旋矩阵――两个词元 (Token) 的相对位置变成旋角――使用旋转后的向量计算注意力 (Atention),使模型通过复数乘法感知相对位置――

| 运算 | 代数形式 | 几何意义 |
|-----------|---------------|-------------------|
| 加法 | $(a+c) + (b+d)i$ | 平面内的向量相加 |
| 乘法 | $(ac-bd) + (ad+bc)i$ | 旋转与缩放 |
| 共轭 | $a - bi$ | 关于实轴反射 |
| 模 | $\sqrt{a^2 + b^2}$ | 到原点的距离 |
| 相位 | $\mathop{\mathrm{atan2}}(b, a)$ | 相对实轴正方向的角度 |
| 除法 | 乘以共轭 | 反向旋转并重新缩放 |
| 幂 | $r^n e^{in\theta}$ | 旋转 $n$ 次，缩放 $r^n$ 倍 |

```mermaid
graph LR
    subgraph "单位圆"
        direction TB
        U1["e^(i*0) = 1"] -.-> U2["e^(i*pi/2) = i"]
        U2 -.-> U3["e^(i*pi) = -1"]
        U3 -.-> U4["e^(i*3pi/2) = -i"]
        U4 -.-> U1
    end
    subgraph "应用"
        A1["欧拉公式：<br/>e^(i*theta) = cos + i*sin"]
        A2["DFT 使用单位根：<br/>e^(2*pi*i*k/N)"]
        A3["RoPE 使用旋转：<br/>q * e^(i*m*theta)"]
    end
    U1 --> A1
    U1 --> A2
    U1 --> A3
```

```figure
roots-of-unity
```

## 动手实现(建立它)

### 第1步:复杂类 (步骤1:复杂类)

构建复杂的数类,支持算术运算、模、相位以及直角坐标形式与极坐标形式之间的转换.

```python
import math

class Complex:
    def __init__(self, real, imag=0.0):
        self.real = real
        self.imag = imag

    def __add__(self, other):
        return Complex(self.real + other.real, self.imag + other.imag)

    def __mul__(self, other):
        r = self.real * other.real - self.imag * other.imag
        i = self.real * other.imag + self.imag * other.real
        return Complex(r, i)

    def __truediv__(self, other):
        denom = other.real ** 2 + other.imag ** 2
        r = (self.real * other.real + self.imag * other.imag) / denom
        i = (self.imag * other.real - self.real * other.imag) / denom
        return Complex(r, i)

    def magnitude(self):
        return math.sqrt(self.real ** 2 + self.imag ** 2)

    def phase(self):
        return math.atan2(self.imag, self.real)

    def conjugate(self):
        return Complex(self.real, -self.imag)
```

### 第2步:极坐标转换与欧拉公式(第2步:极坐标转换和尤勒公式)

```python
def to_polar(z):
    return z.magnitude(), z.phase()

def from_polar(r, theta):
    return Complex(r * math.cos(theta), r * math.sin(theta))

def euler(theta):
    return Complex(math.cos(theta), math.sin(theta))
```

验证:`euler(theta).magnitude()`应始终为1.0;`euler(0)`应得到 (1, 0);`euler(pi)`应得到 (-1, 0) 

### 第3步:旋转(步骤3:旋转)

将点$(x, y)$旋转$\theta$角,只需要一次复数乘法:

```python
point = Complex(3, 4)
rotated = point * euler(math.pi / 4)
```

模保持不变,只有角度改变.

### 第4步:用复数运算实现DFT(步骤4:DFT从复杂算术)

```python
def dft(signal):
    N = len(signal)
    result = []
    for k in range(N):
        total = Complex(0, 0)
        for n in range(N):
            angle = -2 * math.pi * k * n / N
            total = total + Complex(signal[n], 0) * euler(angle)
        result.append(total)
    return result
```

这是$O(N^2)$对于每一个输出$X[k]$都是信号样本乘以单位根后总和.

### 第5步:逆DFT(步骤5:逆DFT)

逆 DFT 根据频谱重建原始信号──与正向 DFT 相比,只需改变指数的符号,并除以$N$,我知道.

```python
def idft(spectrum):
    N = len(spectrum)
    result = []
    for n in range(N):
        total = Complex(0, 0)
        for k in range(N):
            angle = 2 * math.pi * k * n / N
            total = total + spectrum[k] * euler(angle)
        result.append(Complex(total.real / N, total.imag / N))
    return result
```

这实现了完美重建. 首先应用DFT,再应用逆离散里叶变换,就能在机器精度范围内恢复原始信号,不丢失任何信息.

### 第6步:单位根(第6步:团结的根)

```python
def roots_of_unity(N):
    return [euler(2 * math.pi * k / N) for k in range(N)]
```

验证两个性质:
- 每根的模恰好为一个.
- 所有$N$根和零,因为它们因对称性相互抵消.

正是这些性质使得DFT可逆.

## 实际应用 (使用它)

字面量 字面量 字面量 字面量 字面量 字面量 字面量 字面量 字面量 字面量 字面量 字面量 字面量 字面量 字面量 字面量 字面`j`表示虚数单位――

```python
z = 3 + 2j
w = 1 + 4j

print(z + w)
print(z * w)
print(abs(z))

import cmath
print(cmath.phase(z))
print(cmath.exp(1j * cmath.pi))
```

对于数组,不太原生支持复数:

```python
import numpy as np

z = np.array([1+2j, 3+4j, 5+6j])
print(np.abs(z))
print(np.angle(z))
print(np.conj(z))
print(np.real(z))
print(np.imag(z))

signal = np.sin(2 * np.pi * 5 * np.linspace(0, 1, 128))
spectrum = np.fft.fft(signal)
freqs = np.fft.fftfreq(128, d=1/128)
```

## 交付成果(发送它)

运行`code/complex_numbers.py`或`npx tsx code/complex_numbers.ts`产生`outputs/skill-complex-arithmetic.md`,我知道.

## 练习(练习)

1. **手算复数。**计算$(2 + 3i)(4 - i)$并用代码验证.$(5 + 2i) / (1 - 3i)$在复平面上绘制两个结果,检查是否对第一个数字进行了旋转和缩放.

2. **旋转序列。**从点$(1, 0)$开始,连续乘以$e^{i\pi/6}$十二次. 验证经过 12次乘法后返回.$(1, 0)$印出每一步的标志,确认它们构成正十二边形.

3. **已知信号的 DFT。**创建$\sin(2\pi \cdot 3t)$与$0.5 \sin(2\pi \cdot 7t)$之和的信号,在32个点采样中.运行你的DFT,验证幅度谱在频率3和7处有峰值,且频率7处的峰值为频率3处的半个.

4. **单位根可视化。**计算 8 次单位根,验证它们的和为零.验证任意根乘以本原单位根.$e^{2\pi i/8}$接下来就得到了一个根.

5. **与旋转矩阵等价。**对10个随机角度和10个随机点,验证复数乘法与2x2旋矩阵的矩阵向量乘法结果相同.

### 提示(提示)

**练习 1。**使用 $i^2 = -1$展开乘积,然后通过分子分母和乘共$1 + 3i$计算除法──用`Complex(2, 3) * Complex(4, -1)`检查乘积:其`magnitude()`必须等于两个模的乘积,且`phase()`必须等于两个相位之和.

**练习 2。**使用 `euler(math.pi / 6)`构建步进旋转并连乘12次. 每一步都检查模模保持为1个角增加30度.

**练习 3。**用$t = n/32$构建时间点并调用`dft`只有观察第0到第15频率箱,因为上半部分是镜像对称.$A$的正弦波在第$k$号频率箱的幅值为 $AN/2$由于这种情况,第3号频率箱约为16个,第7号约为8个.

**练习 4。**调用`roots_of_unity(8)`并且对所有根求和:和的模必须接近0......将每个根除之前一个根,检查每次结果都等于`euler(2 * math.pi / 8)`,我知道.

**练习 5。**旋转矩阵为 [[cos t, -sin t], [sin t, cos t]]──对每个角度和点计算 `euler(t) * Complex(x, y)`并且矩阵乘积,然后记录最大的绝对差值.$10^{-15}$,我知道.

## 关键术语(关键条款)

| 术语 | 含义 |
|------|---------------|
| 复数（Complex Number） | 形如 $a + bi$ 的数，$a$ 为实部，$b$ 为虚部，$i^2 = -1$ |
| 虚数单位（Imaginary Unit） | 由 $i^2 = -1$ 定义的数 $i$。并非哲学意义上的虚构，它是旋转算子 |
| 复平面（Complex Plane） | x 轴为实轴、y 轴为虚轴的二维平面，也称 Argand 平面 |
| 幅值/模（Magnitude/Modulus） | 到原点的距离：$\sqrt{a^2 + b^2}$，记为 $\lvert z \rvert$ |
| 相位/辐角（Phase/Argument） | 相对实轴正方向的角度：$\mathop{\mathrm{atan2}}(b, a)$，记为 $\arg(z)$ |
| 共轭（Conjugate） | 关于实轴的镜像：$a + bi$ 的共轭为 $a - bi$ |
| 极坐标形式（Polar Form） | 将 $z$ 表示为 $r e^{i\theta}$，而非 $a + bi$，使乘法更容易 |
| 欧拉公式（Euler's Formula） | $e^{i\theta} = \cos\theta + i \sin\theta$，连接指数函数与三角函数 |
| 相量（Phasor） | 表示正弦信号的旋转复数 $e^{i\omega t}$ |
| 单位根（Roots of Unity） | 从 $k = 0$ 到 $N-1$ 时的 $N$ 个复数 $e^{2\pi i k/N}$，即单位圆上等距分布的 $N$ 个点 |
| 离散傅里叶变换（DFT） | 使用单位根，将信号分解为复正弦分量 |
| 旋转位置嵌入（RoPE） | 使用复数乘法在 Transformer 注意力中编码相对位置 |

## 延伸阅读(进一步阅读)

- [欧拉公式的直观介绍（Visual Introduction to Euler's Formula）](https://betterexplained.com/articles/intuitive-understanding-of-eulers-formula/)没有重符号即可建立几何直觉
- [Su 等：RoFormer（2021）](https://arxiv.org/abs/2104.09864)提出使用复数旋转的位置嵌入论文
- [Vaswani 等：注意力就是你所需要的一切（Attention Is All You Need，2017）](https://arxiv.org/abs/1706.03762)包含正弦位置编码的原始变压器论文
- [3Blue1Brown：用入门群论理解欧拉公式（Euler's formula with introductory group theory）](https://www.youtube.com/watch?v=mvmuCPvRoWQ)直接观看解释$e^{i\pi} = -1$的原因
- [Needham：复分析的可视化方法（Visual Complex Analysis）](https://global.oup.com/academic/product/visual-complex-analysis-9780198534464)复数最出色的可视化讲解,包含丰富的几何洞见
- [Strang：线性代数导论第 10 章（Introduction to Linear Algebra, Ch. 10）](https://math.mit.edu/~gs/linearalgebra/)线性代数和特征值背景介绍复数
