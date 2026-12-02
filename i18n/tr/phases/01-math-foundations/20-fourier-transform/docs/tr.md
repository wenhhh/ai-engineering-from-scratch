# 里叶变换(Fourier Transform)

> Her sinyal, hangi sinir dalgalarından oluştuğunu söyler.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–04 课、第 19 课（复数，Complex Numbers）
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- DFT'yi gerçekleştirmek için,$O(N \log N)$Bu yüzden de bu konuda bir şey yapmamalıyız.
- 解读频率系数, sinyal içinden 提取幅值、相位与功率谱
- 应用卷积定理, FFT ile 相乘计算卷积
- 里叶频率分解与变压器 位置编码、CNN 卷积层联系

## 问题背景 (Problem)

Kayıt, zamanla toplanan bir dilim basınç ölçüm değeri, hisseler fiyatı, bir dilim kayıt, resim, uzaydaki bir resim gücünün bir dilim değeri. Bunlar zaman alanı, zaman alanı veya uzay alanı, görüyorsun ki, bir dilim ile değişen bir değer vardır.

Ancak zaman alanında pek çok model görülmez. Ses frekansı saf ses veya simdi mi?

里叶变换 (Fourier Transform) 里叶变换) 里叶变换将数据从时域转换到频域 (Frequency Domain), 里叶变换将信号分解为不同频率的正弦波──每个正弦波都有幅值 (幅值) 强度) 和相位 (起始位置), 里叶变换会告诉你这两者──

Bu, makine öğrenimi için önemlidir, çünkü frekans alanı düşünce varlığıdır.

## 核心概念(Köncept)

### DFT 的定义(DFT tanımı)

- Evet .$N$个样本 $x[0], x[1], \ldots, x[N-1]$,离散里叶变换(Diskret Fourier Transform,DFT) oluşur $N$个频率系数 $X[0], X[1], \ldots, X[N-1]$- ...

```math
X[k] = \sum_{n=0}^{N-1} x[n] \, e^{-2\pi i k n/N} \qquad \text{for } k = 0, 1, \ldots, N-1
```

Her biri .$X[k]$- Evet.$\lvert X[k] \rvert$             $k$振幅为 振幅为 振幅为$A$、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、                                                                                                                                                                                                                                                                                                                                $k$Sık sık gerçek sinir dalgaları ortaya çıkar .$\lvert X[k] \rvert = AN/2$Bu yüzden de$N/2$Çekim oranı...$\angle X[k]$ Size bu frekansın hareketliliğini söyleyin.

关键洞见:$e^{-2\pi i k n/N}$                $k$处的旋转相量──DFT 计算信号与 $N$个等间隔频率 个等间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别间隔频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个别频率 个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个$k$处含能量,相关值就大;否则接近零──

### 各系数的含义 (Her bir katılık ne anlama gelir)

**$X[0]$：直流分量（Direct Current Component，DC）。**Bu, tüm örneklerin ve ortalama değerlerin oranında, sinyallerin sabit hareketini, yani sıfır hareketini ifade eder.

```math
X[0] = \sum_{n=0}^{N-1} x[n] \, e^0 = \text{sum of all samples}
```

**$1 \le k \le N/2$ 时的 $X[k]$：正频率。** $X[k]$Gösterme$N$个样本中出现 $k$个周期的频率──$k$越大,频率越高,振荡越快──

**$X[N/2]$：奈奎斯特频率（Nyquist Frequency）。**Bu .$N$个样本所能表示的最高频率──超过它就会出现混叠(Aliasing),即高频伪装成低频──

**$N/2 < k < N$ 时的 $X[k]$：负频率。**Gerçek değer sinyallerine göre,$X[N-k] = \overline{X[k]}$◊ olumsuz frekans doğru frekansın aynasıdır, bu nedenle faydalı bilgi önde yer alır.$N/2 + 1$- Evet.

### 逆 DFT(Inverse DFT)

逆 DFT 频率系数 逆 DFT 频率系数 逆 DFT 频率系数 逆 DFT 逆 DFT 频率系数 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT 逆 DFT

```math
x[n] = \frac{1}{N} \sum_{k=0}^{N-1} X[k] \, e^{2\pi i k n/N} \qquad \text{for } n = 0, 1, \ldots, N-1
```

DFT'ye göre, tek fark, indeks simgesi doğru ve negatif değil ve bir tane daha vardır.$1/N$归一化因子──

逆 DFT 能完美重建信号,不丢失信息──你可以从时域转转到频域,再无差地转回来──DFT 是换基,也就是在另一个坐标系中重新表达相同信息──

### FFT: acceler计算(FFT: hızlı hale getirmek)

Yukarıda belirtilen DFT  karmaşıklık $O(N^2)$:对 $N$个输出系数中的每个,都要对对 $N$个输入样本求和──$N$= 100 milyon zaman, lazım $10^{12}$Bir sonraki işlem.

快速里叶变换(Fast Fourier Transform,FFT) $O(N \log N)$計算相同的结果──$N$= 100 milyon zaman, sadece yaklaşık 2 milyon kez hesaplanır, bir milyar değil.

Cooley-Tukey 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算法 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 算 

1. Sinyal'ı çift sayı göstergesi örneği ve çirkin sayı göstergesi örneği olarak ayırmak.
2. 递归计算每一半的DFT──
3. 使用旋转因子(Twiddle Factors)$e^{-2\pi i k/N}$,合并两个半长 DFT──

```math
\begin{aligned}
X[k] &= E[k] + e^{-2\pi i k/N} \, O[k] && \text{for } k = 0, \ldots, N/2 - 1 \\
X[k + N/2] &= E[k] - e^{-2\pi i k/N} \, O[k] && \text{for } k = 0, \ldots, N/2 - 1 \\[6pt]
\text{where } E &= \text{DFT of even-indexed samples} \\
O &= \text{DFT of odd-indexed samples}
\end{aligned}
```

Bu yüzden her aşama geri dönüşü yapmalıyız.$O(N)$工作量,递归共有 $\log_2(N)$层,总计 $O(N \log N)$- Evet.

```mermaid
graph TD
    subgraph "8 点 FFT（Cooley-Tukey）"
        X["x[0..7]<br/>8 个样本"] -->|"按偶数/奇数索引拆分"| E["偶数： x[0,2,4,6]"]
        X -->|"按偶数/奇数索引拆分"| O["奇数： x[1,3,5,7]"]
        E -->|"4 点 FFT"| EK["E[0..3]"]
        O -->|"4 点 FFT"| OK["O[0..3]"]
        EK -->|"使用旋转因子合并"| XK["X[0..7]"]
        OK -->|"使用旋转因子合并"| XK
    end
    subgraph "复杂度"
        C1["DFT: O(N^2) = 64 次乘法"]
        C2["FFT: O(N log N) = 24 次乘法"]
    end
```

Bu şekilde gerçekleştirilen K2 (radik-2) FFT, sinyal uzunluğunun 2'nin en hızlı süresiyle gerçekleşir.`dft`Bu nedenle, pratikte genellikle sinyal tamamlanmasını (Zero-padding) bir sonraki 2'nin                                                                                                                                                                                                                                                    `numpy.fft`Bu tür kütüphane sınıfı FFT, karma temel algoritma kullanılarak herhangi bir uzunluğu işlemeyi yapar, ancak sadece küçük kalite faktörleri olan uzunluklarda en hızlı şekilde çalışır.

### 频谱分析(Spektral analiz)

**功率谱（Power Spectrum）**Çı$\lvert X[k] \rvert^2$, yani her frekansın biriminin kare, her frekansın enerjisini gösterir.

**相位谱（Phase Spectrum）**Çı$\angle X[k]$, yani her frekansın fazın kaydırılması. Çoğu analiz görevi, güç spektrini önemsedi ve fazı göz ardı etti.

```math
\begin{aligned}
\text{Power at frequency } k: \quad P[k] &= |X[k]|^2 = \mathop{\mathrm{Re}}(X[k])^2 + \mathop{\mathrm{Im}}(X[k])^2 \\
\text{Phase at frequency } k: \quad \phi[k] &= \mathop{\mathrm{atan2}}(\mathop{\mathrm{Im}}(X[k]), \mathop{\mathrm{Re}}(X[k]))
\end{aligned}
```

### 频率分辨率(Frequency çözünürlüğü)

DFT'nin frekans çözünürlüğü örnek sayısına bağlıdır.$N$$f_s$- Evet.

```math
\begin{aligned}
\text{Frequency of bin } k: \quad & f_k = k \cdot f_s / N \\
\text{Frequency resolution:} \quad & \Delta f = f_s / N \\
\text{Maximum frequency:} \quad & f_{\max} = f_s / 2 \quad \text{(Nyquist)}
\end{aligned}
```

İki çok yakın sıklığı ayırmak için daha fazla örnek gerekmektedir; yüksek sıklığı yakalamak için daha yüksek örnekleme oranı gerekmektedir.

### 卷积定理 ((Kovulsiyon teoremi)

Bu sinyal işleme sırasında en önemli sonuçlardan biri, CNN ile doğrudan bağlantılıdır.

**时域中的卷积等价于频域中的逐点乘法。**

```math
\begin{aligned}
& x * h = \text{IFFT}(\text{FFT}(x) \cdot \text{FFT}(h)) \\[4pt]
& \text{where } * \text{ is convolution and } \cdot \text{ is element-wise multiplication}
\end{aligned}
```

Önemli olan şu:

- 长度为 $N$和 $M$İki sinyalden birinde, birinde.$O(NM)$Bir sonraki işlem.
- FFT'ye dayalı $O(N \log N)$:分别变换、相乘、再逆变换──
- Büyük bir çekirdek için, FFT 卷积快得多──
- Bu tür bir işlem.

Not:DFT  hesaplamak için döngü devresi (Circular Convolution), sinyal toplantısının başından itibaren çevriliyor.$N + M - 1$Uzunluk.

```mermaid
graph LR
    subgraph "时域"
        TA["信号 x[n]"] -->|"卷积（慢：O(NM)）"| TC["输出 y[n]"]
        TB["滤波器 h[n]"] -->|"卷积"| TC
    end
    subgraph "频域"
        FA["FFT(x)"] -->|"相乘（快：O(N)）"| FC["FFT(x) * FFT(h)"]
        FB["FFT(h)"] -->|"相乘"| FC
        FC -->|"IFFT"| FD["y[n]"]
    end
    TA -.->|"FFT"| FA
    TB -.->|"FFT"| FB
    FD -.->|"相同结果"| TC
```

### Pencereler

DFT 假设信号具有周期性,把 $N$个样本视为无限重复信号的一个周期――信号首尾值不同,边界出现不连续,表现为虚假的高频成分――.

Ekle: DFT'yi hesaplamak için sinyallerin iki ucunu da yavaş yavaş sıfıra düşürerek sızdırmaları azaltmak.

常见窗函数:

| 窗函数 | 形状 | 主瓣宽度 | 旁瓣电平 | 使用场景 |
|--------|-------|----------------|-----------------|----------|
| 矩形窗（Rectangular） | 平坦，不加窗 | 最窄 | 最高（-13 dB） | 信号在 N 个样本内恰好为整周期 |
| Hann 窗 | 升余弦 | 中等 | 低（-31 dB） | 通用频谱分析 |
| Hamming 窗 | 修正余弦 | 中等 | 更低（-42 dB） | 音频处理、语音分析 |
| Blackman 窗 | 三项余弦 | 宽 | 很低（-58 dB） | 旁瓣抑制至关重要时 |

```math
\begin{aligned}
\text{Hann window:} \quad & w[n] = 0.5 \left(1 - \cos\frac{2\pi n}{N-1}\right) \\
\text{Hamming window:} \quad & w[n] = 0.54 - 0.46 \cos\frac{2\pi n}{N-1}
\end{aligned}
```

DFT'de, pencerenin işlevi ile sinyaller arasında bir çarpma vardır.`X = DFT(x * w)`- Evet.

### DFT 的性质(DFT özellikleri)

| 性质 | 时域 | 频域 |
|----------|-------------|-----------------|
| 线性性 | $ax + by$ | $aX + bY$ |
| 时移 | $x[n - k]$ | $X[f] e^{-2\pi i f k/N}$ |
| 频移 | $x[n] e^{2\pi i f_0 n/N}$ | $X[f - f_0]$ |
| 卷积 | $x * h$ | $X \cdot H$（逐点） |
| 乘法 | $x \cdot h$（逐点） | $X * H$（循环卷积，缩放 $1/N$） |
| 帕塞瓦尔定理（Parseval's Theorem） | $\sum \lvert x[n] \rvert^2$ | $\frac{1}{N} \sum \lvert X[k] \rvert^2$ |
| 共轭对称性（实输入） | $x[n]$ 为实数 | $X[k] = \overline{X[N-k]}$ |

Passeval teorisi, iki alanın toplam enerjisinin aynı olduğunu belirtir.

### Gösterim kodlama bağlantısı

原始 Transformer 使用正弦位置编码(Sinusoidal Pozisyonel Kodlamalar):

```math
\begin{aligned}
PE(pos, 2i) &= \sin\left(pos / 10000^{2i/d_{\text{model}}}\right) \\
PE(pos, 2i+1) &= \cos\left(pos / 10000^{2i/d_{\text{model}}}\right)
\end{aligned}
```

Her bir boyut için$(2i, 2i+1)$Bu, her konumdaki tüm frekanslar üzerinde benzersiz bir modüye sahip olmasına neden olur.

Bu nedenle elde edilen anahtar özellikler:

- **唯一性：**Aynı kodla iki pozisyonda olmayacak.
- **数值有界：**Ve günah ve kötülük$[-1, 1]$- Evet.
- **相对位置：** konum $p+k$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $p$编码的线性函数──模型可以学会关注相对位置──

### CNN ile bağlantı

卷积层通过在信号或图像上滑动,将学习到的波器 (波器,卷积核,Kernel) 卷积层通过在信号或图像上滑,将学习到的波器,卷积核,Kernel) 卷积层通过在信号或图像上滑,将学习到的波器,将学习到的波器,卷积核,Kernel) 卷积层应用于输入.

Bu değer, bir değer olarak değerlendirilir.
1. FFT için giriş yap
2. FFT için
3. Sık sık bölgeye
4. Sonuçlara karşı yapım hızı 里叶变换 (Inverse Fast Fourier Transform, IFFT)

标准 CNN 实现采用直接卷积,因为对3x3 小核它更快――但对大核或全局卷积,基于FFT的方法快得多――FFT gibi bazı yapılarda FFT 完全替代注意,以$O(N \log N)$Hayır.$O(N^2)$Zengini, rekabetçi bir doğruluk oranına ulaşmak için.

### 谱图与短时里叶变换(Spektrogramlar ve Kısa Zamanlı Fourier Transform)

Bir FFT tüm sinyalin frekans bileşenini verir, fakat bu frekansların ne zaman ortaya çıktığını söylemez.

短时里叶变换(Short-Time Fourier Transform,STFT) üzerinde bir üst üste sinyal penceresinde hesaplanan FFT  çözümleyerek bu sorunu çözer. Sonuç olarak, bir aksanın zaman için, diğer aksanın frekans için iki boyutlu ifade, her noktanın gücü, bu anın frekansındaki enerjinin gösterir.

```
STFT 步骤：
1. 选择窗口大小，例如 1024 个样本
2. 选择帧移，例如 256 个样本，即 75% 重叠
3. 对每个窗口位置：
   a. 提取该窗口的信号片段
   b. 应用 Hann/Hamming 窗
   c. 计算 FFT
   d. 将幅度谱存为谱图的一列
```

谱图是音频机器学习模型的标准输入表示──语音识别模型处理梅尔谱图(Mel-spektrogram): 频率映射到更符合人类音高感知的梅尔尺度(Mel Scale) 的谱图──

### 混叠(Aliasing)

Eğer sinyal içerirse$f_s/2$(奈奎斯特频率) 成分,以$f_s$采样会产生混叠副本──以100 Hz 采样90 Hz 信号看起来与10 Hz 信号相同,仅凭样本无法区分二者──

```
示例：
  真实信号：90 Hz 正弦波
  采样率：100 Hz
  表观频率： 100 - 90 = 10 Hz

  以 100 Hz 采样率对 90 Hz 信号采样得到的样本
  与 10 Hz 信号的样本相同。
  无论用什么数学方法，都无法恢复原始的 90 Hz。
```

Bu nedenle modülü dönüştürücü (ADC) bir karışıklık oluşturur. Bu nedenle, bir karışıklık oluşur.

### 补零不会提高分辨率(Zero-padding çözünürlüğü artırmaz)

Bir yaygın yanlış anlaşma: FFT ön takdimeler frekans çözünürlüğünü artırır. Gerçek bu değil.

Gerçek frekans çözünürlüğü sadece gözlem süresine bağlıdır .$T = N / f_s$❖ Farklılık$\Delta f$İki sıklıkta, en az gereklidir.$T = 1 / \Delta f$秒的数据── ne kadar fazla şey varsa, bu temel sınırlamayı hiçbir şey değiştiremez.

```figure
fourier-synthesis
```

## 动手实现(Build It)

### 第 1 步: DFT'yi gerçekleştirmek için sıfırdan başlayın

$O(N^2)$DFT'nin doğrudan tanımlanmış olarak gerçekleşmesi

```python
import math

class Complex:
    ...

def dft(x):
    N = len(x)
    result = []
    for k in range(N):
        total = Complex(0, 0)
        for n in range(N):
            angle = -2 * math.pi * k * n / N
            w = Complex(math.cos(angle), math.sin(angle))
            xn = x[n] if isinstance(x[n], Complex) else Complex(x[n])
            total = total + xn * w
        result.append(total)
    return result
```

### 第 2 步:逆 DFT(Adım 2: Inverse DFT)

结构相同, index取正,并除以 $N$- Evet.

```python
def idft(X):
    N = len(X)
    result = []
    for n in range(N):
        total = Complex(0, 0)
        for k in range(N):
            angle = 2 * math.pi * k * n / N
            w = Complex(math.cos(angle), math.sin(angle))
            total = total + X[k] * w
        result.append(Complex(total.real / N, total.imag / N))
    return result
```

### 第 3 步:FFT(Adım 3: FFT (Cooley-Tukey))

递归 FFT 要求长度为 2 的──按偶数与奇数索引 分分、递归,再用旋转因子合并──

```python
def fft(x):
    N = len(x)
    if N <= 1:
        return [x[0] if isinstance(x[0], Complex) else Complex(x[0])]
    if N % 2 != 0:
        return dft(x)

    even = fft([x[i] for i in range(0, N, 2)])
    odd = fft([x[i] for i in range(1, N, 2)])

    result = [Complex(0)] * N
    for k in range(N // 2):
        angle = -2 * math.pi * k / N
        twiddle = Complex(math.cos(angle), math.sin(angle))
        t = twiddle * odd[k]
        result[k] = even[k] + t
        result[k + N // 2] = even[k] - t
    return result
```

### 第 4 步:频谱分析辅助函数(Adım 4: Spektral analiz yardımcıları)

```python
def power_spectrum(X):
    return [xk.real ** 2 + xk.imag ** 2 for xk in X]

def convolve_fft(x, h):
    N = len(x) + len(h) - 1
    padded_N = 1
    while padded_N < N:
        padded_N *= 2

    x_padded = x + [0.0] * (padded_N - len(x))
    h_padded = h + [0.0] * (padded_N - len(h))

    X = fft(x_padded)
    H = fft(h_padded)

    Y = [xk * hk for xk, hk in zip(X, H)]

    y = idft(Y)
    return [y[n].real for n in range(N)]
```

## 实际应用(Use It)

实际工作中, 极度优化 C 库支 的 numpy FFT 

```python
import numpy as np

signal = np.sin(2 * np.pi * 5 * np.arange(256) / 256)
spectrum = np.fft.fft(signal)
freqs = np.fft.fftfreq(256, d=1/256)

power = np.abs(spectrum) ** 2

positive_freqs = freqs[:len(freqs)//2]
positive_power = power[:len(power)//2]
```

Daha üst düzey frekans analizleri:

```python
from scipy.signal import windows, stft

window = windows.hann(256)
windowed = signal * window
spectrum = np.fft.fft(windowed)
```

卷积:

```python
from scipy.signal import fftconvolve

result = fftconvolve(signal, kernel, mode='full')
```

谱图:

```python
from scipy.signal import stft

frequencies, times, Zxx = stft(signal, fs=sample_rate, nperseg=256)
spectrogram = np.abs(Zxx) ** 2
```

谱图矩阵的形状为 (n_frequencies, n_time_frames) ⋅ her dizin bir zaman penceresinin güç spektrisi, bu tam da bir ses makinesi öğrenme modelinin tüketiminin girişidir。

## 交付成果(Gemiş Yap)

运行  İşlem`code/fourier.py`, generate `outputs/prompt-spectral-analyzer.md`✿TypeScript 版本 `code/fourier.ts`Aynı belgeyi yazacağım.

## 练习(Eğitimler)

1. **识别纯音。**1 ~ 50 Hz'lik bir tek asansör dalga sinyalini oluşturun, 128 Hz'de 1 saniye kullanın. DFT'de tanımlama frekansı ve test cevapları kullanın.

2. **FFT 与 DFT 对照验证。**64'lik bir gelişme sinyal, ayırt etmeden hesaplama DFT'yi$O(N^2){}$) ile FFT¬ı test etmek için tüm fonksiyonların farkı 1e-10 içindir.

3. **通过示例验证卷积定理。**创建信号 x = [1, 2, 3, 4, 0, 0, 0, 0] 和波器 h = [1, 1, 1, 0, 0, 0, 0, 0]──嵌套循环直接计算循环卷积,再通过 FFT 计算,即变换、相乘、逆变换──验证结果相同,再适当补零以计算线性卷积──

4. **加窗效果。**创建频率相近10 Hz与12 Hz 两弦波之和,以128 Hz 采样1秒──分别在不加窗、加 Hann 窗、加 Hamming 窗时计算功率谱── hangi tür pencereler iki zirveyi en kolay ayırır? neden?

5. **位置编码分析。**生成 d_model = 128、max_pos = 512 的正弦位置编码──对对位置 $(p_1, p_2)$, hesaplama kodlama noktası.$\lvert p_1 - p_2 \rvert$, mutlak konumlara bağlı olmadan, mesafe artışıyla birlikte, nokta sayısı nasıl değişir?

### 提示(İşaretler)

**练习 1。**1 saniye içinde 128 numune toplayarak,$k$号频点即代表 $k$Hz, bu nedenle, 1 ila 63 numaralı frekans noktalarında en büyük değerin bulunduğu indeksi frekansdır. Lütfen, tüm sayı Hz'lerin frekansını seçin.`generate_signal`和 `magnitude_spectrum`                                                                                                                                                                                                                                                              

**练习 2。**2'den uzunluk olarak kullanın.`fft`Bu yüzden, tüm sistemleri kontrol edelim.`max(abs(a - b))`◊ Zamanı büyük ölçüde tüketmek gerekir$N / \log_2 N$增长──

**练习 3。**Çeviri için, hesaplama.$n$= 0 、1 和 2 时的$y[n] = \sum_k h[k] x[(n-k) \bmod 8]$,并将前三值与 `convolve_direct`和 `convolve_fft`karşılaştırma: 線性卷积長度为4 + 3 - 1 = 6, bu nedenle önce 8 線性卷积長度yi kontrol edin.

**练习 4。**Kullanım`hann_window`- Evet.`hamming_window`- Evet.`apply_window`和 `power_spectrum`, ve 9 ila 13 Hz arasında ayırt edilebilir bağımsız zirve sayısı.10 Hz ve 12 Hz 1 saniye içinde tam bir dizi döngü tamamlamak için doğru şekilde, bu nedenle ekleme penceresi en iyi görünümlü olabilir.

**练习 5。**Kullanım`positional_encoding(pos, 128)`計算每个编码──比较位置 (0, 10) 与位置 (100, 110) 的点积: 两个值必须在约1e-10 范围内一致──然后固定一个 $p_1$, çizim noktası$\lvert p_1 - p_2 \rvert$变化的曲线──

## 关键术语(Key Terms)

| 术语 | 含义 |
|------|---------------|
| 离散傅里叶变换（Discrete Fourier Transform，DFT） | 将 $N$ 个时域样本转换为 $N$ 个频域系数，每个系数表示与该频率复正弦波的相关程度 |
| 快速傅里叶变换（Fast Fourier Transform，FFT） | 以 $O(N \log N)$ 计算 DFT 的算法。Cooley-Tukey 算法递归拆分偶数/奇数索引 |
| 逆 DFT（Inverse DFT） | 根据频率系数重建时域信号，公式与 DFT 相同，但指数符号反转，并缩放 $1/N$ |
| 频点（Frequency Bin） | DFT 输出中的每个索引 $k$ 表示 $k f_s/N$ Hz，频点就是离散频率槽位 |
| 直流分量（DC Component） | $X[0]$，零频系数，与信号均值成正比 |
| 奈奎斯特频率（Nyquist Frequency） | $f_s/2$，即采样率 $f_s$ 下可表示的最高频率，超过它会混叠 |
| 功率谱（Power Spectrum） | $\lvert X[k] \rvert^2$，每个频率系数模的平方，显示频率间的能量分布 |
| 相位谱（Phase Spectrum） | $\angle X[k]$，每个频率分量的相位偏移，分析中经常忽略 |
| 频谱泄漏（Spectral Leakage） | 把非周期信号视为周期信号所产生的虚假频率成分，可通过加窗减轻 |
| 窗函数（Window Function） | DFT 前应用的渐变衰减函数，如 Hann、Hamming、Blackman，用于减少频谱泄漏 |
| 旋转因子（Twiddle Factor） | 复指数 $e^{-2\pi i k/N}$，用于 FFT 蝶形运算中合并子 DFT |
| 卷积定理（Convolution Theorem） | 时域卷积等于频域逐点乘法，是信号处理与 CNN 的基础 |
| 循环卷积（Circular Convolution） | 信号首尾环绕的卷积，是 DFT 自然计算的卷积 |
| 线性卷积（Linear Convolution） | 不环绕的标准卷积，通过 DFT 前补零实现 |
| 帕塞瓦尔定理（Parseval's Theorem） | 傅里叶变换保持总能量：$\sum \lvert x[n] \rvert^2 = \frac{1}{N} \sum \lvert X[k] \rvert^2$ |
| 混叠（Aliasing） | 因采样率不足，超过奈奎斯特频率的成分表现为较低频率 |

## 延伸阅读(Daha Fazla Okumak)

- [Cooley 与 Tukey：复傅里叶级数的机器计算算法（An Algorithm for the Machine Calculation of Complex Fourier Series，1965）](https://www.ams.org/journals/mcom/1965-19-090/S0025-5718-1965-0178586-1/): değiştirme hesaplama alanında orijinal FFT 论文
- [3Blue1Brown：傅里叶变换究竟是什么（But what is the Fourier Transform?）](https://www.youtube.com/watch?v=spUNpyF58BY)Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çıkış: Çık: Çıkış: Çık: Çıkış: Çıkış: Çık: Çık: Çık: Çıkış: Çık: Çık: Çık: Çık: Çık: Çık: Ç
- [Lee-Thorp 等：FNet，用傅里叶变换混合词元（Mixing Tokens with Fourier Transforms，2021）](https://arxiv.org/abs/2105.03824): Transformer 中FFT 替代自注意力
- [Smith：科学家和工程师的数字信号处理指南（The Scientist and Engineer's Guide to Digital Signal Processing）](http://www.dspguide.com/): FFT'yi derinlemesine tanıtan, ekleme ve frekans analizi
- [Vaswani 等：注意力就是你所需要的一切（Attention Is All You Need，2017）](https://arxiv.org/abs/1706.03762)Çeviri: 里叶频率分解推导的正弦位置编码
- [Radford 等：Whisper（2022）](https://arxiv.org/abs/2212.04356): kullanır Mel谱图 sebagai输入表示的语音识别
