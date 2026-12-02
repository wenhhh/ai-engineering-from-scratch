# AI 中的复数(Tài số phức tạp cho AI)

> - 1 của đường vuông không phải là giả thuyết. Nó là chìa khóa trong lĩnh vực xử lý tín hiệu quay, tần suất và nửa.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–04 课（线性代数、微积分）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Trong hình thức trực giác坐标 và hình thức极坐标 thực hiện các hoạt động lặp lại:加、乘、除和求共
- 应用欧拉公式, chuyển đổi giữa chỉ số lặp và hàm góc
- Sử dụng 1 đơn vị để thực hiện sự thay đổi
- 解释复数旋转如何支 Transformer 中的 RoPE 与正弦位置编码

## 问题背景 (vấn đề)

打开一篇 里叶变换论文, bạn sẽ thấy mọi nơi đều `i`Xem mã vị trí của Transformer, sẽ thấy các tần số khác nhau.`sin`和 `cos`, chúng chính là phần thực và phần giả của chỉ số lặp. Khi đọc tài liệu tính toán lượng tử, bạn sẽ thấy tất cả mọi thứ đều được sử dụng để biểu hiện không gian lặp.

复数 trông rất trừu tượng. Được xây dựng trên -1 平方根, nó dường như chỉ là một kỹ thuật toán học. Nhưng nó không phải là một kỹ thuật, mà là ngôn ngữ tự nhiên của xoay và xoay.

Không hiểu số,就无法理解离散里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解快速里叶变换,也无法理解的转位置嵌入,也无法理解正弦位置编码为何使用这些频率.

Bài học này bắt đầu từ việc xây dựng số lượng toán từ không, liên kết nó với các hình học, và chính xác cho thấy vị trí ứng dụng số trong học máy.

## 核心概念 (Phái niệm)

### 什么是复数(Một số phức tạp là gì?)

复数(Trong số phức tạp) có hai phần:实部(Real Part) và虚部(Phần tưởng tượng)。

```
z = a + bi

其中：
  a 为实部
  b 为虚部
  i 为虚数单位，定义为 i^2 = -1
```

Chỉ là vậy. Bạn đặt số axis mở rộng thành một phẳng: số thực nằm trên một axis, số không nằm trên một axis khác, mỗi số cộng là một điểm trong phẳng.

### 复数运算 (đáng toán phức tạp)

**加法。**实部相加,虚部相加.

```math
\begin{aligned}
(a + bi) + (c + di) &= (a + c) + (b + d)i \\[4pt]
\text{Example: } (3 + 2i) + (1 + 4i) &= 4 + 6i
\end{aligned}
```

**乘法。**Sử dụng quy tắc phân phối,并记住 $i^2 = -1$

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

**共轭（Conjugate）。**将虚部符号反转――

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

Như vậy sẽ xóa bỏ phần ảo của phân tử, nhận được hình thức đa số hoàn chỉnh.

### 复平面(Bộ trình phức tạp)

复平面(Complex Plane) sẽ mỗi复数映射为二维点──横轴是实轴,纵轴是虚轴──

```
z = 3 + 2i  对应点 (3, 2)
z = -1 + 0i 对应点 (-1, 0) 位于实轴上
z = 0 + 4i  对应点 (0, 4) 位于虚轴上
```

复数 là một điểm, cũng là một khối lượng xuất phát từ điểm gốc.

### 极坐标形式 (tình hình cực)

Bất kỳ điểm nào trong trần có thể được sử dụng để mô tả khoảng cách từ điểm gốc, cũng như góc đối với trục chính trực.

```math
\begin{aligned}
z &= r (\cos\theta + i \sin\theta) \\[4pt]
\text{where: } r &= |z| = \sqrt{a^2 + b^2} \quad \text{(magnitude, or modulus)} \\
\theta &= \mathop{\mathrm{atan2}}(b, a) \quad \text{(phase, or argument)}
\end{aligned}
```

直角坐标形式 $(a + bi)$适合加法,极坐标形式 $(r, \theta)$适合乘法.

**极坐标形式下的乘法。**幅值相乘, góc相加.

```math
\begin{aligned}
z_1 &= r_1 e^{i\theta_1} \\
z_2 &= r_2 e^{i\theta_2} \\[4pt]
z_1 z_2 &= (r_1 r_2) \, e^{i(\theta_1 + \theta_2)}
\end{aligned}
```

Đó là lý do số lặp rất thích hợp để mô tả quay.

### 欧拉公式(Formule của Euler)

欧拉公式(Euler's Formula)连接复指数与三角函数:

```math
e^{i\theta} = \cos\theta + i \sin\theta
```

Đây là công thức quan trọng nhất trong bài học.$\theta = \pi$时:

```math
\begin{aligned}
e^{i\pi} &= \cos\pi + i \sin\pi = -1 + 0i = -1 \\[4pt]
\text{Therefore: } e^{i\pi} + 1 &= 0
\end{aligned}
```

五个基本常数 (từ 5 đến 7),$e$$i$$\pi$、1、0) được liên hệ bằng một cách bình đẳng.

### 欧拉公式为何对机器学习重要 ((Tại sao công thức của Euler quan trọng cho ML)

欧拉公式表示, theo $\theta$ biến đổi,$e^{i\theta}$沿单位圆运动──$\theta = 0$时位于 $(1, 0)$-$\theta = \pi/2$时位于 $(0, 1)$-$\theta = \pi$时位于 $(-1, 0)$-$\theta = 3\pi/2$时位于 $(0, -1)$完整旋转一周对应 $\theta = 2\pi$

Điều này có nghĩa là chỉ số quay là quay, và quay là không có nơi nào trong xử lý tín hiệu và học máy.

### Với 2维旋转的联系(Cohesion to 2D rotations)

 将复数$(x + yi)$- Đúng rồi.$e^{i\theta}$, tương đương với sẽ điểm $(x, y)$Chuyển đầu$\theta$角──

```math
\begin{aligned}
&\text{Rotation via complex multiplication:} \\
&\quad (x + yi)(\cos\theta + i \sin\theta) = (x \cos\theta - y \sin\theta) + (x \sin\theta + y \cos\theta)i \\[8pt]
&\text{Rotation via matrix multiplication:} \\
&\quad \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} x \cos\theta - y \sin\theta \\ x \sin\theta + y \cos\theta \end{bmatrix}
\end{aligned}
```

Kết quả của hai phương pháp hoàn toàn giống nhau.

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

### 相量与旋转信号(Phase và tín hiệu xoay)

复指数 $e^{i\omega t}$biểu hiện $\omega$绕单位圆旋转的点──随着$t$增大,该点沿圆运动.

Chuyển đổi này là một phần thực tế.$\cos(\omega t)$,虚部为 $\sin(\omega t)$正弦信号就是旋转复数的投影

```math
\begin{aligned}
e^{i\omega t} &= \cos(\omega t) + i \sin(\omega t) \\[4pt]
\text{Real part: } & \cos(\omega t) \quad \text{-- a cosine wave} \\
\text{Imaginary part: } & \sin(\omega t) \quad \text{-- a sine wave}
\end{aligned}
```

Đây là số lượng pha (phasor) cho thấy, bạn không cần phải theo dõi sóng chân dây của sự bốc dốc, mà theo dõi mũi tên của vòng quay trơn.

### 单位根(Căn cứ của sự hiệp nhất)

$N$次单位根(Rễ của Sự hiệp nhất) là đơn vị của vòng trên cùng khoảng cách phân bố $N$个点:

```math
w_k = e^{2\pi i k/N} \quad \text{for } k = 0, 1, 2, \ldots, N-1
```

$N = 4$时,单位根为 $1, i, -1, -i$, đối phó với 4 hướng đúng.
$N = 8$Trong khi đó, ngoài bốn hướng thẳng, còn thêm bốn hướng đối góc.

单位根 là cơ sở của sự thay đổi trong các biến đổi. DFT sẽ phân tích tín hiệu cho điều này.$N$个等间隔频率上的分量──

### 与 DFT 的联系(Sự kết nối với DFT)

信号 $x[0], x[1], \ldots, x[N-1]$                                                                                                                                                                                                                                                              

```math
X[k] = \sum_{n=0}^{N-1} x[n] \, e^{-2\pi i k n/N}
```

Mỗi người$X[k]$衡信号与第 $k$个单位根,即频率 $k$处复正弦波的相关程度──DFT sẽ phá hủy tín hiệu $N$个旋转相量,并 đưa ra kích thước và vị trí của mỗi相量.

### Tại sao tôi không không giả tạo (Why I am not imaginary)

虚数一词是历史偶然――Descartes ban đầu sử dụng nó để biểu lộ sự nhẹ nhàng―― nhưng $i$Không giống như người ta ban đầu từ chối chấp nhận số âm hơn giả tạo. Số âm trả lời 3  trừ 5  nhận được gì, đơn vị giả trả lời what số của số bình phương là -1。

Điều hữu ích hơn là:$i$Đó là một 90 độ quay số.$i$, , quay 90 độ đến chân trục; lặp lại một lần nữa $i$(即 $i^2$), quay lại 90 độ, giờ hướng về hướng thực轴负.$i^2 = -1$Lý do: Không phải là bí ẩn, chỉ là hai phần tư của vòng quay tạo thành một nửa vòng quay.

Điều này giải thích lý do tại sao số lặp lại lan rộng trong lĩnh vực kỹ thuật. Bất kỳ vật thể quay nào, chẳng hạn như sóng điện từ, trạng thái lượng tử, sóng tín hiệu và mã vị trí, đều có thể sử dụng số lặp để mô tả tự nhiên.

### 复指数与三角函数(Các hàm hàm phức tạp so với hàm ba tính)

Trước khi hình thức xuất hiện, kỹ sư đã viết tín hiệu.$A \cos(\omega t + \phi)$, trong số đó $A$Để tăng cường,$\omega$Vì tần suất,$\phi$为相位―― đây là biểu hiện hiệu quả, nhưng运算麻烦―― hai pha khác nhau của các pha số dư, cần sử dụng 三角恒等式――

用复指数表示,同信号写作 $A e^{i(\omega t + \phi)}$◊ hai tín hiệu相加 = hai số cộng相加;相乘(调制) = 模相乘、角度相加;相移变为角相加;频移变为乘以相量。

Cả lĩnh vực xử lý tín hiệu chuyển sang chỉ số tái, vì biểu hiện toán học đơn giản hơn.

### Với Transformer 联系(Công nối với các bộ biến đổi)

**正弦位置编码（Sinusoidal Positional Encodings）**, từ nguyên thủy Transformer 论文:

```math
\begin{aligned}
PE(pos, 2i) &= \sin\left(pos / 10000^{2i/d}\right) \\
PE(pos, 2i+1) &= \cos\left(pos / 10000^{2i/d}\right)
\end{aligned}
```

Sin và cos đối với là các phân đoạn thực và giả của chỉ số lặp lại tần suất khác nhau. Mỗi tần suất được mã hóa để vị trí cung cấp độ phân giải khác nhau.

**旋转位置嵌入（RoPE）**Hơn nữa: nó rõ ràng sẽ truy vấn khối lượng (Query) và khối lượng (Key) được nhân bằng số lượng lặp đi lặp lại của khối lượng (Token) được chuyển thành góc quay.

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

## 动手实现(Construit It)

### 第 1 步:Thật phức 类(Bước 1: Thể loại phức tạp)

构建 Complex 复数类, hỗ trợ toán thuật运算、模、相位, cũng như chuyển đổi giữa hình thức 坐标直角 và hình thức 坐标极――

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

### 第 2 步:极坐标转换与欧拉公式(Bước 2: Chuyển đổi cực và công thức của Euler)

```python
def to_polar(z):
    return z.magnitude(), z.phase()

def from_polar(r, theta):
    return Complex(r * math.cos(theta), r * math.sin(theta))

def euler(theta):
    return Complex(math.cos(theta), math.sin(theta))
```

验证:`euler(theta).magnitude()`应始终为 1.0;`euler(0)`应得到 (1, 0);`euler(pi)`应得到 (-1, 0)

### 第 3 步:旋转(Bước 3: Chuyển đổi)

sẽ $(x, y)$Chuyển$\theta$角, chỉ cần một lần lặp lại số乘法:

```python
point = Complex(3, 4)
rotated = point * euler(math.pi / 4)
```

模保持不变, chỉ có góc độ thay đổi.

### 第 4 步: dùng复数运算 để thực hiện DFT(Bước 4: DFT từ toán học phức tạp)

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

Đó là $O(N^2)$của DFT.$X[k]$都是信号样本乘以单位根后总和.

### 第 5 步:逆 DFT(Step 5: ngược DFT)

 ngược DFT 根据频谱重建原始信号──与正向 DFT 相比, chỉ cần thay đổi các biểu tượng của chỉ số,并除以$N$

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

Điều này đã thực hiện hoàn hảo tái xây dựng. Trước tiên áp dụng DFT, tái áp dụng ngược phân tán 里叶变换, IDFT), có thể phục hồi tín hiệu ban đầu trong phạm vi độ chính xác của máy, không mất bất kỳ thông tin nào.

### 第 6 步:单位根(Bước 6: Nguồn của sự hiệp nhất)

```python
def roots_of_unity(N):
    return [euler(2 * math.pi * k / N) for k in range(N)]
```

验证 hai tính chất:
- Mỗi rễ có một cái tên.
- Tất cả$N$个根的和为零, vì chúng đối kháng lẫn nhau vì tính đối xứng.

Chính những tính chất này làm cho DFT có thể đảo ngược.

## 实际应用( Sử dụng nó)

Python 内置复数支持,字面量 `j`Tự chỉ số đơn vị:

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

Đối với số,numpy 原生支持复数:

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

## 交付成果(Ship It)

运行 `code/complex_numbers.py`Hoặc`npx tsx code/complex_numbers.ts`, tạo ra`outputs/skill-complex-arithmetic.md`

## 练习(Các bài tập)

1. **手算复数。**计算 $(2 + 3i)(4 - i)$,并用代码验证――然后计算 $(5 + 2i) / (1 - 3i)$ Trong hình ảnh lặp lại, vẽ ra hai kết quả, kiểm tra xem liệu phương pháp nhân số đầu tiên đã được xoay và thu nhỏ không.

2. **旋转序列。**Từ điểm $(1, 0)$开始,连续乘以 $e^{i\pi/6}$12 lần. Thử nghiệm qua 12 lần.$(1, 0)$❖ Bác ấn các biểu tượng của từng bước, xác nhận chúng tạo thành hình chữ cái chính xác.

3. **已知信号的 DFT。**创建 $\sin(2\pi \cdot 3t)$Với$0.5 \sin(2\pi \cdot 7t)$之和的信号,在32点采样中――运行你的DFT,验证幅度谱在频率3和7处有峰,且频率7处的峰高为频率3处的一半――

4. **单位根可视化。**计算 8 lần đơn vị gốc, xác nhận chúng và cho 0.$e^{2\pi i/8}$Tất cả đều có một cái rễ tiếp theo.

5. **与旋转矩阵等价。**Đối với 10 góc tự động và 10 điểm tự động, xác định số nhân nhân số với 2x2 mô hình xoay có kết quả giống nhau.

### 提示(Công cớ)

**练习 1。**Sử dụng $i^2 = -1$展开乘积, rồi qua phân tử chia sẻ乘共$1 + 3i$计算除法。用 `Complex(2, 3) * Complex(4, -1)`检查乘积:其 `magnitude()` phải bằng với số nhân của hai mô, và `phase()`必须等于两个相位之和──

**练习 2。**Sử dụng `euler(math.pi / 6)`构造步进旋转并连乘 12次──每步都检查模模保持为 1 且角增加 30 度──最终点必须落在距离 (1, 0) 约1e-12的范围内──

**练习 3。**用 $t = n/32$构建时间点并调用 `dft`❖ Chỉ quan sát số 0 đến 15 số hộp tần số, vì phần trên là hình ảnh đối称──振幅为$A$ng ng ng ng ng$k$号频率箱的幅值为 $AN/2$, vì vậy số 3 频率 hộp là khoảng 16, số 7 频率 là khoảng 8.

**练习 4。**调用 `roots_of_unity(8)`Không phải đối với tất cả các rễ và: và của mô hình phải gần 0. sẽ mỗi rễ trừ trước một rễ, kiểm tra mỗi kết quả đều bằng với `euler(2 * math.pi / 8)`

**练习 5。**旋转矩阵为 [[cos t, -sin t], [sin t, cos t]]──对每个角度和点计算 `euler(t) * Complex(x, y)`Và các mô hình nhân, sau đó ghi lại giá trị tuyệt đối lớn nhất.$10^{-15}$

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [欧拉公式的直观介绍（Visual Introduction to Euler's Formula）](https://betterexplained.com/articles/intuitive-understanding-of-eulers-formula/)Không cần có một ký tự nặng để xây dựng một hình thức trực quan
- [Su 等：RoFormer（2021）](https://arxiv.org/abs/2104.09864): đề xuất sử dụng nhiều quay vị trí nhúng bài luận
- [Vaswani 等：注意力就是你所需要的一切（Attention Is All You Need，2017）](https://arxiv.org/abs/1706.03762):包含正弦位置编码的原始变压器论文
- [3Blue1Brown：用入门群论理解欧拉公式（Euler's formula with introductory group theory）](https://www.youtube.com/watch?v=mvmuCPvRoWQ): trực quan giải thích$e^{i\pi} = -1$Vì sao
- [Needham：复分析的可视化方法（Visual Complex Analysis）](https://global.oup.com/academic/product/visual-complex-analysis-9780198534464): Số lượng xuất sắc nhất có thể nhìn thấy
- [Strang：线性代数导论第 10 章（Introduction to Linear Algebra, Ch. 10）](https://math.mit.edu/~gs/linearalgebra/): Trong số và tính chất giá trị trong bối cảnh
