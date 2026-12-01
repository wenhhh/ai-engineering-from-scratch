# الاصطناعية المركزية (عدد معقد للصناعة الذكية)

> الجذر التربيعي للـ -1 ليس خيالي. إنه مفتاح في مجال التدوير والتكثيف والنصف من مجال معالجة الإشارات.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–04 课（线性代数、微积分）
**Time:** ~60 分钟

## 學习目標 (تعليم أهداف)

- في شكل مقعد مستقيم و شكل مقعد أوسط إجراء عمليات متعددة: + 乘 除 و طلب
- تطبيقات الصيغة، تحويل بين العدد الثاني والثلاثة
- استخدام تعديل الوحدة لتحقيق التغييرات
- 解释复数旋转如何支 محول وسط روبي مع الصنور موقع

## 问题背景 (المشكلة)

افتتاح مقال حول التغييرات، ستجدين كل شيء`i`انظر إلى رقم المتحول، سوف نرى أنّه متفرّغ`sin`和 `cos`، فهي جزء حقيقي و افتراضي من المعدلات الكمومية. عندما تقرأ المعلومات الكمومية، ستجد كل شيء مع تعبير الفضاء الكمومية الكمومية.

يبدو عدد الجدول مجرد. مبني على الجذر التربيعي، يبدو أنه مجرد مهارة رياضية. لكنه ليس مهارة، بل يتدفق مع التزاوج.

غير مفهوم عدد، لا يمكن فهمها جداً 里叶变换,DFT), لا يمكن فهمها بسرعة 里叶变换,FFT)。 سوف لا يمكن فهمها في نموذج لغة الحديث

هذا الدروس من الصفر تشكيل عدد عمليات، وتربطها مع الجيوهوم، ومكثفة عرض مكان التطبيق في عدد في التعلم الآلي.

## 核心概念 (المفهوم)

### 什么是复数 ((ما هو الرقم المعقد ؟))

复数(عدد معقد) 有两部分:实部(الجزء الحقيقي) و虚部(الجزء الخيالي)。

```
z = a + bi

其中：
  a 为实部
  b 为虚部
  i 为虚数单位，定义为 i^2 = -1
```

                                                                                                                                                                                                                                                              

### 复数运算(العدد المعقد)

**加法。**实部相加,虚部相加.

```math
\begin{aligned}
(a + bi) + (c + di) &= (a + c) + (b + d)i \\[4pt]
\text{Example: } (3 + 2i) + (1 + 4i) &= 4 + 6i
\end{aligned}
```

**乘法。**استخدام قانون التوزيع،并记住 $i^2 = -1$.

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

**共轭（Conjugate）。**سأقوم بتحويل

```math
\text{conjugate of } (a + bi) = a - bi
```

عدد العدد والعدد المتعدد دائماً هو عدد حقيقي:

```math
(a + bi)(a - bi) = a^2 + b^2
```

**除法。**分子和分母同时乘以分母的共──

```math
\frac{a + bi}{c + di} = \frac{(a + bi)(c - di)}{c^2 + d^2}
```

وهكذا سوف تتم إزالة الجزء الفعلي من المجموعة، والحصول على صورة كاملة من عدد العدد.

### 复平面 ((الطائرة المعقدة)

复平面(复lex plane) سوف يتم رسم كل عدد من المخطوطات إلى نقطة اثنين.

```
z = 3 + 2i  对应点 (3, 2)
z = -1 + 0i 对应点 (-1, 0) 位于实轴上
z = 0 + 4i  对应点 (0, 4) 位于虚轴上
```

复数 هو نقطة واحدة، و هو أيضا حجم من النقطة الأصلية. هذا التفسير الثنائي يجعل العدد مناسبة لمعالجة المشكلة الجيمية.

### 极坐标形式 (شكل قطبي)

يمكن استخدام أي نقطة في المسطح لوصف المسافة إلى النقطة الأصلية ، وكذلك زاوية الاتجاه الصحيح للأسهم الحقيقية نسبيا.

```math
\begin{aligned}
z &= r (\cos\theta + i \sin\theta) \\[4pt]
\text{where: } r &= |z| = \sqrt{a^2 + b^2} \quad \text{(magnitude, or modulus)} \\
\theta &= \mathop{\mathrm{atan2}}(b, a) \quad \text{(phase, or argument)}
\end{aligned}
```

 直角坐标形式 $(a + bi)$适合加法,极坐标形式 $(r, \theta)$适合乘法。

**极坐标形式下的乘法。**幅值相乘, 角度相加.

```math
\begin{aligned}
z_1 &= r_1 e^{i\theta_1} \\
z_2 &= r_2 e^{i\theta_2} \\[4pt]
z_1 z_2 &= (r_1 r_2) \, e^{i(\theta_1 + \theta_2)}
\end{aligned}
```

هذا هو السبب في أن عدد العدد يناسب جداً لوصف الدوران.

### 欧拉公式(صيغة أولر)

欧拉公式(صيغة أولر)连接复指数与三角函数:

```math
e^{i\theta} = \cos\theta + i \sin\theta
```

هذه هي أهم الصيغة في هذا الصف$\theta = \pi$时:

```math
\begin{aligned}
e^{i\pi} &= \cos\pi + i \sin\pi = -1 + 0i = -1 \\[4pt]
\text{Therefore: } e^{i\pi} + 1 &= 0
\end{aligned}
```

五个基本常数 (أساسي عدد)$e$.$i$.$\pi$、1、0) تم الاتصال بها على نحو مساوي

### 欧拉公式为何对机器学习重要 ((لماذا صيغة أولر مهمة لـ ML)

欧拉公式表示,随随 $\theta$التغيرات$e^{i\theta}$على طول الحركة$\theta = 0$时位于 $(1, 0)$(إنه)$\theta = \pi/2$时位于 $(0, 1)$(إنه)$\theta = \pi$时位于 $(-1, 0)$(إنه)$\theta = 3\pi/2$时位于 $(0, -1)$完整旋转一周对应 $\theta = 2\pi$.

هذا يعني أن المعدل الثاني هو الدوران، والدوار لا يوجد في معالجة الإشارات والتعلم الآلي.

### مع اتصال في 2D)

ستعدّد$(x + yi)$乘以 $e^{i\theta}$، يساوي أن يكون$(x, y)$حول الموقع$\theta$角──

```math
\begin{aligned}
&\text{Rotation via complex multiplication:} \\
&\quad (x + yi)(\cos\theta + i \sin\theta) = (x \cos\theta - y \sin\theta) + (x \sin\theta + y \cos\theta)i \\[8pt]
&\text{Rotation via matrix multiplication:} \\
&\quad \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} x \cos\theta - y \sin\theta \\ x \sin\theta + y \cos\theta \end{bmatrix}
\end{aligned}
```

两者结果完全相同──复数乘法就是二维旋转,旋矩阵只是用矩阵记法表达复数乘法──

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

### 相量与旋转信号 ((فازورات وإشارات دوران)

复指数 $e^{i\omega t}$ 表示以角频率 $\omega$حول نقطة حلقة$t$增大,该点沿周运动──

هذا هو جزء حقيقي من نقطة التحول$\cos(\omega t)$,虚部为 $\sin(\omega t)$正弦信号就是 إلقاء عدد المتحركات

```math
\begin{aligned}
e^{i\omega t} &= \cos(\omega t) + i \sin(\omega t) \\[4pt]
\text{Real part: } & \cos(\omega t) \quad \text{-- a cosine wave} \\
\text{Imaginary part: } & \sin(\omega t) \quad \text{-- a sine wave}
\end{aligned}
```

هذا هو حجم الصور (فازور) يعبر عن: أنت لا تحتاج إلى متابعة موجة الصور الصلبة في الارتفاع، ولكن تتبع أسهم المدوّرة المُسطحة.

### 单位根(أصول الوحدة)

$N$الجذور من الوحدة) هي الجذر من الجذر من الجذر من الجذر$N$个点:

```math
w_k = e^{2\pi i k/N} \quad \text{for } k = 0, 1, 2, \ldots, N-1
```

$N = 4$时,单位根为 $1, i, -1, -i$, على التوافق في أربع اتجاهات
$N = 8$عندما، في أربعة اتجاهات مستقيمة، أضاف أربعة اتجاهات متضاربة.

وحدة الجذر هي أساس التغييرات في التفرق.$N$个等间隔频率上的分量──

### مع DFT 联系(الارتباط مع DFT)

 إشارة $x[0], x[1], \ldots, x[N-1]$التحولات:

```math
X[k] = \sum_{n=0}^{N-1} x[n] \, e^{-2\pi i k n/N}
```

كل واحد$X[k]$衡量信号与第 $k$个单位根,即频率 $k$处复正弦波的相关程度──DFT 将信号拆成 $N$个旋转相量,并给出每个相量的幅值和相位.

### لماذا أنا لست وهمية ((لماذا أنا لست خيالي))

虚数一词是历史偶然──德卡特 في البداية استخدمها للكشف عن الوضع السهل── ولكن$i$ليس من غير الناس في البداية رفض قبول عدد السلبيات أكثر وهمية.

أكثر فائدة هو فهم:$i$هو محور 90 درجة$i$، على تحويل 90 درجة إلى محور حقيقي ، مرة أخرى$i$(即 $i^2$، ثم يدور 90 درجة ، في هذا الوقت يتوجه نحو المحور السلبي.$i^2 = -1$السبب: لا يُمكنك أن تعرفه، إنه فقط ثنائي أرباع حلقة يُشكّل نصف حلقة.

هذا يفسر لماذا عدد الثنائي يرتفع في مجال الهندسة. يمكن استخدام عدد الثنائي لوصف أي كائن من المتحركات، مثل الطائرات الكهربائية والكمنية والحالة الكمية والتشنجات الإشارية وتعديل الموقع.

### 复指数与三角函数 ((مؤشرات تعريفة معقدة مقابل وظائف تثريجومترية)

قبل ظهور رسم الوضع، قام المهندس بكتابة الإشارة$A \cos(\omega t + \phi)$، من بينهم$A$لتحقيق النمو$\omega$على المعدل$\phi$为相位―― هذا العبارة فعالة، ولكن مشكلة في الحساب―― إضافة إلى الصفين المتبقية في مرحلتين مختلفتين، تحتاج إلى استخدام ثلاثي الحجم等式――

استخدام العدد المحدد، نفس الإشارة$A e^{i(\omega t + \phi)}$◊ دو إشارات相加 = دو عدد ضربة相加; 乘 调制) = 模相乘、角度相加; 相移变为角度相加; 频移变为乘相量。

الجهة بأكملها للتعامل مع الإشارات تحول إلى إعادة التعبيرات، لأن التعبيرات الرياضية أكثر بساطة.الإشارات الحقيقية始终只是实部表示复数,虚部作为辅助信息一起保留,使代数运算自然成立──

### مع صناعة التحويلات

**正弦位置编码（Sinusoidal Positional Encodings）**, من المتحول الأصلي 论文:

```math
\begin{aligned}
PE(pos, 2i) &= \sin\left(pos / 10000^{2i/d}\right) \\
PE(pos, 2i+1) &= \cos\left(pos / 10000^{2i/d}\right)
\end{aligned}
```

إنّ كلّ فريدة من الترددات تُعدّدُ في المواقع بـ

**旋转位置嵌入（RoPE）**علاوة على ذلك: فإنه سوف يظهر على نحو واضح استفسار محور (((سؤال) و محور)) المفتاح ضرب عدد مقعدة الموجة.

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

## 动手实现(بنيها)

### 第 1 步:مجموعة 类(خطوة 1:مجموعة معقدة)

构建复数类,支持算术运算、模、相位,以及直角坐标形式与极坐标形式之间的转换――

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

### 第2 步:极坐标转换与欧拉公式(خطوة 2: التحويل القطبي وصيغة أولر)

```python
def to_polar(z):
    return z.magnitude(), z.phase()

def from_polar(r, theta):
    return Complex(r * math.cos(theta), r * math.sin(theta))

def euler(theta):
    return Complex(math.cos(theta), math.sin(theta))
```

验证:`euler(theta).magnitude()`应始终为 1.0`euler(0)`应得到 (1, 0)`euler(pi)`应得到 (-1, 0)

### 第3 步:旋转(خطوة 3: الدوران)

سأقوم$(x, y)$旋转 $\theta$角, فقط تحتاج إلى مرة واحدة

```python
point = Complex(3, 4)
rotated = point * euler(math.pi / 4)
```

模保持不变, فقط الزاوية تغير.

### 第 4 步:用复数运算实现 DFT(الخطوة 4: DFT من الحسابات المعقدة)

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

هذا هو$O(N^2)$كل إصدار$X[k]$كل هذه هي نموذج الإشارة ضرب مجموع الجذور بعد الوحدة

### 第 5 步:逆 DFT(خطوة 5: عكس DFT)

عكس DFT 根据频谱重建原始信号──与正向 DFT 相比,只需改变指数的符号,并除以$N$.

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

تم تحقيق إعادة بناء كامل. أولا تطبيق DFT، ثم تطبيق عكس التفرق.

### 第 6 步:单位根(خطوة 6: جذور الوحدة)

```python
def roots_of_unity(N):
    return [euler(2 * math.pi * k / N) for k in range(N)]
```

الاختبار ذو نوعين:
- كل جذور لها نموذج مناسب
- جميع$N$个根的和为零، لأنها تعارض بعضها البعض بسبب الموازنة.

وهذه هي الصفات التي تجعل DFT قابلة للعكس.

## 实际应用(استعمل ذلك)

Python 内置复数支持,字面量 `j`أظهرت عدد الوحدات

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

对于数组,numpy 原生支持复数:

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

## 交付成果(شحن ذلك)

运行 `code/complex_numbers.py`أو`npx tsx code/complex_numbers.ts`, تولى`outputs/skill-complex-arithmetic.md`.

## 练习(تمارين)

1. **手算复数。**计算 $(2 + 3i)(4 - i)$,并用代码验证──然后计算 $(5 + 2i) / (1 - 3i)$ في الصفحة الاحتمالية رسم نتيجين، فحص ما إذا كان عدد الارتفاع قد تم تحويل وتكثيف على الرقم الأول‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

2. **旋转序列。**من نقطة$(1, 0)$开始,连续乘以 $e^{i\pi/6}$12 مرات. تجربة 12 مرات.$(1, 0)$طبع كل خطوة من المعالم، وتأكد منها تشكل 12 حافة

3. **已知信号的 DFT。** إقامة $\sin(2\pi \cdot 3t)$مع$0.5 \sin(2\pi \cdot 7t)$之和的信号,在32个点采样中――运行你的DFT,验证幅度谱在频率3和7处有峰,且频率7处的峰为高频率3处的半――

4. **单位根可视化。**计算 8 مرات وحدات الجذر,验证它们的和为零.$e^{2\pi i/8}$كل شيء يصل إلى الجذر

5. **与旋转矩阵等价。**على 10 زاوية عشرة و 10 نقاط عشرة، فإن نتائج الاختبار المتكرر في عدد المربطات المتحركة هي نفسها مع 2x2 المربطات المتحركة.

### 提示(معلومات)

**练习 1。**استخدام $i^2 = -1$و بعد ذلك تمر من خلال الجزيئات$1 + 3i$计算除法。用 `Complex(2, 3) * Complex(4, -1)`检查乘积:其 `magnitude()`يجب أن يكون مساوياً لعدد الطرازين، و`phase()`يجب أن يكون مساوياً لمراحلين

**练习 2。**استخدام `euler(math.pi / 6)`构建步进旋转并连乘 12次──每一步都检查模模保持为 1 且角增加 30 度──最终点必须落在距离 (1, 0) 约1e-12的范围内──

**练习 3。**استخدام$t = n/32$构建时间点并调用 `dft`◊ فقط لاحظ المعدل المتردد من 0 إلى 15 ̊، لأن الجزء العلوي هو صورة للصورة$A$من الصدد المتحرك$k$号频率箱的幅值为 $AN/2$، لذلك 3 ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊                                                                                                                                                                                                                               

**练习 4。**调用 `roots_of_unity(8)`ليس على كل جذور و: و من الطراز يجب أن يقترب من 0. سوف كل جذور خارج قبل جذور، فان كل نتائج التحقق هي تساوي`euler(2 * math.pi / 8)`.

**练习 5。**旋转矩阵为 [cos t, -sin t], [sin t, cos t]]──对每个角度和点计算 `euler(t) * Complex(x, y)`ووضع المعدل، ثم سجل أكبر اختلاف مطلق.$10^{-15}$.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [欧拉公式的直观介绍（Visual Introduction to Euler's Formula）](https://betterexplained.com/articles/intuitive-understanding-of-eulers-formula/)لا حاجة إلى علامات ثقيلة
- [Su 等：RoFormer（2021）](https://arxiv.org/abs/2104.09864): طرح استخدام عدد ثنائي من المحركات وضع في مقال
- [Vaswani 等：注意力就是你所需要的一切（Attention Is All You Need，2017）](https://arxiv.org/abs/1706.03762):包含正弦位置编码的原始变压器论文
- [3Blue1Brown：用入门群论理解欧拉公式（Euler's formula with introductory group theory）](https://www.youtube.com/watch?v=mvmuCPvRoWQ):直观解释 $e^{i\pi} = -1$السبب
- [Needham：复分析的可视化方法（Visual Complex Analysis）](https://global.oup.com/academic/product/visual-complex-analysis-9780198534464): عدد أفضل من الوضوحات المشاهدة، يحتوي على العديد من الوضوحات
- [Strang：线性代数导论第 10 章（Introduction to Linear Algebra, Ch. 10）](https://math.mit.edu/~gs/linearalgebra/): في الهند العدد والخصائص القيمة
