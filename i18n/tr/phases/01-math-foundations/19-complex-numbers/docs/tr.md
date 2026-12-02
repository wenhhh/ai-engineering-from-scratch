# AI 中的复数(AI için karmaşık sayılar)

> -1'in kare kökü bir hayalet değil. Bu, dönüm, frekans ve yarım sinyal işleme alanının anahtarıdır.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–04 课（线性代数、微积分）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- Doğrudan bir koordinat biçiminde ve极 koordinat biçiminde tekrar sayısal işlemler yapılır:
- 应用欧拉公式,在复指数与三角函数之间转换
- İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifadesi: İstifa edin
- 解释复数旋转如何支 Transformer 中的 RoPE 与正弦位置编码

## 问题背景 (Problem)

Bir makale açın, her yerde fark edeceksiniz.`i`❖ Transformer'ın konum kodunu izle, farklı frekansları göreceksin `sin`和 `cos`Bu, bir dizi metinlerin gerçek ve gerçek bölümleri.

复数 çok soyut görünüyor. -1's çerez kökü üzerinde kurulan sayısal sistem, sadece bir matematik tekniği gibi görünüyor.

Çabuk Fourier Değişimi, FFT) ;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;

Bu ders, sıfırdan yapılandırma ve sayısal işlemlerle bağlantılıdır ve sayısalın makine öğrenimindeki uygulama yerini doğru bir şekilde gösterir.

## 核心概念(Köncept)

### 什么是复数(Kaçık bir sayı nedir?)

复数(Sıkıntılı Sayı) 有两部分:实部(Real Part) 和虚部(Imaginary Part) 』

```
z = a + bi

其中：
  a 为实部
  b 为虚部
  i 为虚数单位，定义为 i^2 = -1
```

仅此而已──你把数轴扩展到一个平面:实数位于一条轴上,虚数位于另一条轴上,每个复数都是平面中的一个点──

### 复数运算 (kompleksi aritmetik)

**加法。**Gerçek bir şey, gerçek bir şey.

```math
\begin{aligned}
(a + bi) + (c + di) &= (a + c) + (b + d)i \\[4pt]
\text{Example: } (3 + 2i) + (1 + 4i) &= 4 + 6i
\end{aligned}
```

**乘法。**Uygulama kuralları,并记住 $i^2 = -1$- Evet.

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

**共轭（Conjugate）。**Bu da bir değişim.

```math
\text{conjugate of } (a + bi) = a - bi
```

复数与其共的乘积始终为实数:

```math
(a + bi)(a - bi) = a^2 + b^2
```

**除法。**分子 ve分母 aynı zamanda 分母'nin toplamını çarpıyor.

```math
\frac{a + bi}{c + di} = \frac{(a + bi)(c - di)}{c^2 + d^2}
```

Böylece, bölünmenin boş kısmı ortadan kalkar ve bütünüyle çoklu bir biçim elde edilir.

### 复平面(Kaçık düzlem)

复平面(Complex Plane)                                                                                                                                                                                                                                                          

```
z = 3 + 2i  对应点 (3, 2)
z = -1 + 0i 对应点 (-1, 0) 位于实轴上
z = 0 + 4i  对应点 (0, 4) 位于虚轴上
```

复数 hem bir nokta hem de başlangıç noktasından çıkan bir vektördür. Bu ikili açıklama, kompleksin geometrik sorunları ele alınabilmesi için uygun hale getirir.

### 极坐标形式 (Polare biçimi)

Eklentide herhangi bir nokta, başlangıç noktasının mesafesini ve gerçek aksanın doğru yönüne karşı açısını tanımlamak için kullanılabilir.

```math
\begin{aligned}
z &= r (\cos\theta + i \sin\theta) \\[4pt]
\text{where: } r &= |z| = \sqrt{a^2 + b^2} \quad \text{(magnitude, or modulus)} \\
\theta &= \mathop{\mathrm{atan2}}(b, a) \quad \text{(phase, or argument)}
\end{aligned}
```

Doğrudan bir şekilde$(a + bi)$适合加法,极坐标形式 $(r, \theta)$适合乘法。

**极坐标形式下的乘法。**幅值相乘, açı açı加──

```math
\begin{aligned}
z_1 &= r_1 e^{i\theta_1} \\
z_2 &= r_2 e^{i\theta_2} \\[4pt]
z_1 z_2 &= (r_1 r_2) \, e^{i(\theta_1 + \theta_2)}
\end{aligned}
```

Bu yüzden de bu sayı dönüşümün nedenini anlatmak için çok uygun.

### 欧拉公式(Euler'ın formülü)

欧拉公式(Euler'in Formulası)连接复指数与三角函数:

```math
e^{i\theta} = \cos\theta + i \sin\theta
```

Bu, dersinin en önemli formülü.$\theta = \pi$时:

```math
\begin{aligned}
e^{i\pi} &= \cos\pi + i \sin\pi = -1 + 0i = -1 \\[4pt]
\text{Therefore: } e^{i\pi} + 1 &= 0
\end{aligned}
```

五个基本常数 (Basey sıkı sayı)$e$- Evet.$i$- Evet.$\pi$、1、0) bir eşitlikle bağlanıldı.

### 欧拉公式为何对机器学习重要 (M.L. için neden Euler'in formülü önemlidir)

欧拉公式表示,随随$\theta$ Değişiklik,$e^{i\theta}$沿单位圆运动──$\theta = 0$时位于 $(1, 0)$- ...$\theta = \pi/2$时位于 $(0, 1)$- ...$\theta = \pi$时位于 $(-1, 0)$- ...$\theta = 3\pi/2$时位于 $(0, -1)$完整旋转一周对应 $\theta = 2\pi$- Evet.

Bu, tekrar göstergesi dönerken dönerken sinyal işleme ve makine öğreniminde döner her yerde bulunur.

### İki boyutlu dönüşümlerle bağlantı

- Ne ?$(x + yi)$- Yukarı .$e^{i\theta}$, bir nokta gibi .$(x, y)$绕原点旋转 $\theta$- Evet.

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

### 相量与旋转信号 (Fazorlar ve dönük sinyaller)

复指数 $e^{i\omega t}$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\omega$Birlik dönüm noktası.$t$增大,该点沿周运动──

Bu dönüş noktasının gerçek bir parçası.$\cos(\omega t)$,虚部为 $\sin(\omega t)$△正弦信号就是旋转复数'in投影──

```math
\begin{aligned}
e^{i\omega t} &= \cos(\omega t) + i \sin(\omega t) \\[4pt]
\text{Real part: } & \cos(\omega t) \quad \text{-- a cosine wave} \\
\text{Imaginary part: } & \sin(\omega t) \quad \text{-- a sine wave}
\end{aligned}
```

İşte fazometre f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f.s. f. f.s. f. f. f.s. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f. f.

### 单位根(Birliğin kökleri)

$N$Birlik kökleri (Yünitlik kökleri) birim çapları ve eşitlik dağılımlarıdır.$N$个点:

```math
w_k = e^{2\pi i k/N} \quad \text{for } k = 0, 1, 2, \ldots, N-1
```

$N = 4$时,单位根为 $1, i, -1, -i$,对应四个正方向──
$N = 8$Dört doğru yönden başka dört farklı yön de eklenir.

Birim kökleri değişimlerin temelini oluşturur.$N$个等间隔频率 üzerindeki 分量──

### DFT ile bağlantı)

 sinyal$x[0], x[1], \ldots, x[N-1]$Çıkarma:

```math
X[k] = \sum_{n=0}^{N-1} x[n] \, e^{-2\pi i k n/N}
```

Her biri .$X[k]$衡量信号与第 $k$个单位根,即频率 $k$处复正弦波的相关程度──DFT将信号拆成 $N$个旋转相量,并给出每个相量的幅值和相位──

### Neden hayalperest değilim?

虚数一词是历史偶然──Descartes ilk olarak bunu hafif bir şekilde ifade etti.$i$Halkın ilk kabul etmesini reddettiği negatif sayı daha hayali değildir.

Daha yararlı bir anlayış:$i$90 derecelik bir dönüm simgesi.$i$90 dereceye doğru dönüp, tekrar tekrar tekrar.$i$(即 $i^2$), 90 derece döndürülür, bu zaman gerçek aksel negatif yönüne doğru.$i^2 = -1$Sebebi: Sırrı değil, sadece iki dörtte birinin dönüşü yarı dönüşüdür.

Bu, karmaşıklığın mühendislik alanında neden yayıldığını açıklıyor. Elektromanyetik dalga, kuantum hali, sinyal dalgalanması ve konum kodlaması gibi herhangi bir dönümsel nesne, tekrarlı bir şekilde doğal olarak tanımlanabilir.

### 复指数与三角函数(Kaçık eksponensialler vs. trigonometrik fonksiyonlar)

Evropanın resmi ortaya çıkmadan önce mühendis sinyal yazmış.$A \cos(\omega t + \phi)$, içinden $A$- Evet.$\omega$Sıklık için,$\phi$Bu ifade geçerlidir, ancak işletim sorunları vardır.

Uzu复指数表示,同一信号写作 $A e^{i(\omega t + \phi)}$◊ iki sinyal ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊                                                                                                                                                                                                                                                                    

Tüm sinyal işleme alanı, matematik ifade daha basit olduğu için, sayısal işlemin daha basit olduğu için, sayısal işlemin doğal olarak oluşmasını sağlayan yardımcı bilgi olarak kalmış, sayısal işlemin gerçek anlamda sadece sayısal ifade edilmesi için kullanılan bir bölümdür.

### Transformer ile bağlantı)

**正弦位置编码（Sinusoidal Positional Encodings）**, orijinal Transformer'dan 论文:

```math
\begin{aligned}
PE(pos, 2i) &= \sin\left(pos / 10000^{2i/d}\right) \\
PE(pos, 2i+1) &= \cos\left(pos / 10000^{2i/d}\right)
\end{aligned}
```

Sin ve cos karşı karşı farklı frekanslı bir dizileme indeksinin gerçek ve gerçek bölümleri vardır. Her frekanslı bir konum kodlaması farklı  çözünürlük sağlar. Düşük frekanslı değişim yavaş, kaba parçacıklık konumunu gösterir. Yüksek frekanslı hızlı değişim, küçük parçacık konumunu gösterir.

**旋转位置嵌入（RoPE）**Daha da ileri: it manifestly will query向量(Query) and key向量(Key) multiplied by multiple number rotation矩阵──two words(Token) 'ın görevi konumuna dönüştürülmüş bir dönüm köşesi──turnaşmadan sonra olan kütle hesaplama dikkatini kullanmak, modelin sayısal olarak çarpma yönünü fark etmesini sağlar──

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

## 动手实现(Build It)

### 第 1 步:Kompleks 类(Adım 1: Kompleks sınıfı)

构建 Complex 复数类,支持算术运算、模、相位,以及直角坐标形式与极坐标形式之间的转换――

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

### 第 2 步:极坐标转换与欧拉公式(Adım 2: Kutup dönüşümü ve Euler'in formülü)

```python
def to_polar(z):
    return z.magnitude(), z.phase()

def from_polar(r, theta):
    return Complex(r * math.cos(theta), r * math.sin(theta))

def euler(theta):
    return Complex(math.cos(theta), math.sin(theta))
```

验证:`euler(theta).magnitude()`1.0 olarak kullanılmalıdır.`euler(0)`应得到 (1, 0);`euler(pi)`应得到 (-1, 0)

### 第 3 步:旋转(Hatım 3: Dönüşüm)

- Ben de .$(x, y)$Dönüşüm$\theta$角, sadece bir kere tekrar tekrar tekrar yapmalısın:

```python
point = Complex(3, 4)
rotated = point * euler(math.pi / 4)
```

模保持不变, sadece açı değişir.

### 第 4 步: DFT'yi gerçekleştirmek için sayısal işlem kullanmak (DFT karmaşık aritmetikten 4 . adım)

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

Bu .$O(N^2)$DFT'nin her çıkışı$X[k]$Tüm sinyal örnekleri birim kökünün arkasındaki toplamı çarpıyor.

### 第 5 步:逆 DFT(Adım 5: Inverse DFT)

逆 DFT 频谱根据重建原始信号──正向 DFT 相比, sadece indeksin simgelerini değiştirmek,并除以$N$- Evet.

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

Bu, mükemmel bir şekilde yeniden inşa edilmesini sağladı. İlk olarak DFT, yeniden uygulanarak ters ayrıştırılmış 里叶变换, IDFT, makine hassaslığı aralığında orijinal sinyalleri geri kazanmayı başarır, hiçbir bilgiyi kaybetmez.

### 第 6 步:单位根(Adım 6: Birliğin Kökleri)

```python
def roots_of_unity(N):
    return [euler(2 * math.pi * k / N) for k in range(N)]
```

验证 iki nitelik:
- Her kökün tam olarak bir tane olması lazım.
- Tüm$N$个根的和为零, çünkü onlar karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı

Bu özellikler DFT'yi tersine çevirir.

## 实际应用(Use It)

Python 内置复数支持,字面量 `j`Göstermek için birim.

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

## 交付成果(Gemiş Yap)

运行  İşlem`code/complex_numbers.py`Ya da`npx tsx code/complex_numbers.ts`, generate `outputs/skill-complex-arithmetic.md`- Evet.

## 练习(Eğitimler)

1. **手算复数。**计算 $(2 + 3i)(4 - i)$,并用代码验证──然后计算 $(5 + 2i) / (1 - 3i)$                                                                                                                                                                                                                                                              

2. **旋转序列。**Çekil .$(1, 0)$Başlayın, devam edin$e^{i\pi/6}$12 kez... 12 kez... 12 kez...$(1, 0)$❖ Her adımın bir çizgisini basıp, doğru 12 boyutlu şekil oluşturduğunu belirleyin.

3. **已知信号的 DFT。**创建 $\sin(2\pi \cdot 3t)$ile$0.5 \sin(2\pi \cdot 7t)$之和的信号,在32点采样中――运行你的DFT,验证幅度谱在频率 3 和 7 处有峰,且频率 7 处的峰为频率 3 处的半──

4. **单位根可视化。**計算 8 次单位根,验证它们的和为零.$e^{2\pi i/8}$Bir köşe daha var.

5. **与旋转矩阵等价。**10 随机角 ve 10 随机点 için, test sayı çarpı çarpı 2x2 旋矩阵ın矩阵 yönü çarpı çarpı çarpı sonuçları aynıdır.

### 提示(İşaretler)

**练习 1。**Kullanım$i^2 = -1$展开乘积, sonra molekül bölümü ile乘共 $1 + 3i$計算除法──用 `Complex(2, 3) * Complex(4, -1)`检查乘积:其 `magnitude()`İki modun çarpı eşit olmalıdır.`phase()`İki fazın birine eşit olmalı.

**练习 2。**Kullanım`euler(math.pi / 6)`构建步进旋转并连乘 12次──每步都检查模模保持为1 且角增加30 度──最终点必须落在距离 (1, 0) 约1e-12 范围内──

**练习 3。**Kullan .$t = n/32$构建时间点并调用 `dft`❖ Sadece 0 ila 15 oranı frekans kutusuna bak, çünkü üst yarısı ayna şeklinde ifade edilir.$A$Çekilen sesler.$k$号频率箱的幅值为 $AN/2$Bu yüzden 3. sayı yaklaşık 16'dır. 7. sayı yaklaşık 8'dir.

**练习 4。**调用 `roots_of_unity(8)`Ve tüm köklerin araması için: ve modellerin 0'ya yakın olması gerekir.`euler(2 * math.pi / 8)`- Evet.

**练习 5。**旋转矩阵为 [[cos t, -sin t], [sin t, cos t]]──对每个角度和点计算 `euler(t) * Complex(x, y)`Ve sonra en büyük mutlak fark değerini kaydetmek için.$10^{-15}$- Evet.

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

## 延伸阅读(Daha Fazla Okumak)

- [欧拉公式的直观介绍（Visual Introduction to Euler's Formula）](https://betterexplained.com/articles/intuitive-understanding-of-eulers-formula/)Geometriyi oluşturmak için zorluk yoktur.
- [Su 等：RoFormer（2021）](https://arxiv.org/abs/2104.09864): ikili sayı dönüşümleri kullanılarak yerleşik makale önerdi
- [Vaswani 等：注意力就是你所需要的一切（Attention Is All You Need，2017）](https://arxiv.org/abs/1706.03762):包含正弦位置编码的原始变压器论文
- [3Blue1Brown：用入门群论理解欧拉公式（Euler's formula with introductory group theory）](https://www.youtube.com/watch?v=mvmuCPvRoWQ):直观解释 $e^{i\pi} = -1$Nedenler
- [Needham：复分析的可视化方法（Visual Complex Analysis）](https://global.oup.com/academic/product/visual-complex-analysis-9780198534464)En çok görülebilen sayı:
- [Strang：线性代数导论第 10 章（Introduction to Linear Algebra, Ch. 10）](https://math.mit.edu/~gs/linearalgebra/): Online element ve özellik değerleri
