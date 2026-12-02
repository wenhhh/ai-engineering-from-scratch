# 里叶变换(The Fourier Transform)

> Mỗi tín hiệu đều là âm thanh và biến đổi để cho bạn biết nó được tạo thành từ những âm thanh nào.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–04 课、第 19 课（复数，Complex Numbers）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ zero thực hiện DFT,并与 $O(N \log N)$của Cooley-Tukey FFT đối với kiểm tra chứng chỉ
- 解读频率系数, từ tín hiệu trong 提取幅值、相位与功率谱
- 应用卷积定理, thông qua FFT 相乘计算卷积
- 将里叶频率分解与变压器 位置编码、CNN 卷积层联系起来

## 问题背景 (vấn đề)

录音 là một chuỗi giá trị đo áp suất theo thời gian thu thập, giá cổ phiếu là một chuỗi giá trị theo kỷ lục, hình ảnh là một chuỗi giá trị của độ mạnh của hình ảnh trong không gian.

Nhưng có nhiều mô hình không thể thấy trong thời gian.

里叶变换 (Fourier Transform) sẽ chuyển dữ liệu từ vùng thời gian chuyển sang vùng频), đưa tín hiệu phân chia thành các dòng âm khác nhau.

Đây là một phần quan trọng của việc học máy. Nó rất quan trọng, bởi vì các phương pháp học tập của máy tính là rất phổ biến.

## 核心概念 (Phái niệm)

### DFT 的定义(The DFT definition)

给定 $N$个样本 $x[0], x[1], \ldots, x[N-1]$,离散里叶变换(Discret Fourier Transform,DFT) tạo ra $N$个频率系数 $X[0], X[1], \ldots, X[N-1]$- Có thể là:

```math
X[k] = \sum_{n=0}^{N-1} x[n] \, e^{-2\pi i k n/N} \qquad \text{for } k = 0, 1, \ldots, N-1
```

Mỗi người$X[k]$Đài là số đông.$\lvert X[k] \rvert$Tần suất$k$n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n$A$、恰好落在第 $k$号频点上的真正弦波会给出 $\lvert X[k] \rvert = AN/2$, vì vậy trừ $N/2$即可读出振幅──其相位 $\angle X[k]$Nói cho anh biết tần số chuyển động của các pha vịt.

关键洞见:$e^{-2\pi i k n/N}$            $k$处的旋转相量──DFT 计算信号与 $N$个等间隔频率各自的相关程度──如果信号在频率$k$处含能量,相关值就大;否则接近零──

### 各个系数的含义(Điều mà mỗi hệ số có nghĩa là gì)

**$X[0]$：直流分量（Direct Current Component，DC）。**Nó là tất cả các mẫu và, với giá trị trung bình tương đương, biểu thị chuyển biến cố định của tín hiệu, tức là chuyển biến零频.

```math
X[0] = \sum_{n=0}^{N-1} x[n] \, e^0 = \text{sum of all samples}
```

**$1 \le k \le N/2$ 时的 $X[k]$：正频率。** $X[k]$表示每 $N$个样本中出现 $k$个周期的频率――$k$越大,频率越高,振荡越快──

**$X[N/2]$：奈奎斯特频率（Nyquist Frequency）。**Đó là $N$个样本所能表示的最高频率──超过它就会出现混叠 () ,即高频伪装成低频──

**$N/2 < k < N$ 时的 $X[k]$：负频率。**Đối với tín hiệu giá trị thực,$X[N-k] = \overline{X[k]}$◊ Tần suất tiêu cực là hình ảnh của tần suất chính, do đó thông tin hữu ích nằm trước $N/2 + 1$个系数中.

### 逆 DFT(DFT ngược)

 ngược DFT 根据频率系数重建原始信号:

```math
x[n] = \frac{1}{N} \sum_{k=0}^{N-1} X[k] \, e^{2\pi i k n/N} \qquad \text{for } n = 0, 1, \ldots, N-1
```

So với DFT đối với chính, sự khác biệt duy nhất là các biểu tượng chỉ số là chính và không âm, và nhiều hơn một .$1/N$归一化因子──

Trái ngược với DFT 能完美重建信号,不丢失信息──你可以从时域转到频域,再无差地转回来──DFT là换基,也就是在另套坐标系中重新表达相同信息──

### FFT:加速计算(The FFT: làm cho nó nhanh hơn)

DFT  độ phức tạp được định nghĩa trên$O(N^2)$: đối với $N$Mỗi một trong số số lượng xuất khẩu, phải đối với$N$个输入样本求和──$N$= 100 triệu, cần $10^{12}$Lần thứ hai.

快速里叶变换(Fast Fourier Transform,FFT) $O(N \log N)$计算相同结果――$N$= 100 triệu lần, chỉ cần khoảng 2 triệu lần vận hành, chứ không phải là một tỷ lần.

Cooley-Tukey 算法 là phổ biến nhất của FFT, thông qua分治 (Divide and Conquer)

1. Để phân chia tín hiệu thành mẫu chỉ số số lẻ và mẫu chỉ số số kỳ lạ.
2. 递归计算每一半的 DFT──
3. 使用旋转因子(Twiddle Factors)$e^{-2\pi i k/N}$,合并两个半长 DFT──

```math
\begin{aligned}
X[k] &= E[k] + e^{-2\pi i k/N} \, O[k] && \text{for } k = 0, \ldots, N/2 - 1 \\
X[k + N/2] &= E[k] - e^{-2\pi i k/N} \, O[k] && \text{for } k = 0, \ldots, N/2 - 1 \\[6pt]
\text{where } E &= \text{DFT of even-indexed samples} \\
O &= \text{DFT of odd-indexed samples}
\end{aligned}
```

Đối với tính năng để tạo ra mỗi lớp chuyển tiếp chỉ cần$O(N)$工作量,递归共有 $\log_2(N)$层, tổng计 $O(N \log N)$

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

Trong đó thực hiện được KII-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXX-XXXXX-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`dft`, do đó trong thực tế thường sẽ tín hiệu bổ sung零 (Zero-padding) đến 2 của tiếp theo để tăng tốc độ.`numpy.fft`FFT loại thư viện này sử dụng thuật toán hỗn hợp xử lý bất kỳ chiều dài nào, nhưng nhanh nhất trên chiều dài chỉ có yếu tố chất nhỏ.

### Phân tích phổ phổ (Spectra analysis)

**功率谱（Power Spectrum）**Vì vậy$\lvert X[k] \rvert^2$, tức là mỗi tần số số hình thức của phương diện, cho thấy năng lượng của các tần số.

**相位谱（Phase Spectrum）**Vì vậy$\angle X[k]$, tức là chuyển hướng vị trí của mỗi tần suất. Hầu hết các nhiệm vụ phân tích tập trung vào các tính năng và bỏ qua vị trí.

```math
\begin{aligned}
\text{Power at frequency } k: \quad P[k] &= |X[k]|^2 = \mathop{\mathrm{Re}}(X[k])^2 + \mathop{\mathrm{Im}}(X[k])^2 \\
\text{Phase at frequency } k: \quad \phi[k] &= \mathop{\mathrm{atan2}}(\mathop{\mathrm{Im}}(X[k]), \mathop{\mathrm{Re}}(X[k]))
\end{aligned}
```

### 频率分辨率(định nghĩa tần số)

Tần số phân giải của DFT phụ thuộc vào số lượng mẫu$N$và tỷ lệ$f_s$

```math
\begin{aligned}
\text{Frequency of bin } k: \quad & f_k = k \cdot f_s / N \\
\text{Frequency resolution:} \quad & \Delta f = f_s / N \\
\text{Maximum frequency:} \quad & f_{\max} = f_s / 2 \quad \text{(Nyquist)}
\end{aligned}
```

Để phân biệt hai tần suất rất gần, cần nhiều mẫu hơn; để nắm bắt tần suất cao, cần có tỷ lệ lấy mẫu cao hơn.

### 卷积定理(Định lý thuyết xoắn)

Đây là một trong những kết luận quan trọng nhất trong xử lý tín hiệu, liên quan trực tiếp đến CNN.

**时域中的卷积等价于频域中的逐点乘法。**

```math
\begin{aligned}
& x * h = \text{IFFT}(\text{FFT}(x) \cdot \text{FFT}(h)) \\[4pt]
& \text{where } * \text{ is convolution and } \cdot \text{ is element-wise multiplication}
\end{aligned}
```

Tầm quan trọng của nó là:

- 长度为 $N$和 $M$2 tín hiệu trực tiếp, cần $O(NM)$Lần thứ hai.
- 基于FFT 的卷积需要 $O(N \log N)$:分别变换、相乘、再逆变换──
- Đối với khối lượng hạt nhân lớn, FFT 卷积快得多.
- Đây là cách thức thực hiện trong các lớp quan sát.

chú ý:DFT  tính là vòng xoắn ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng $N + M - 1$长度──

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

### 加窗(trung cửa sổ)

DFT 假设信号具有周期性,把 $N$个样本视为无限重复信号的一个周期――如果信号首尾值不同,边界会出现不连续,表现为虚假的高频成分――这称为频谱泄漏(Spectral Leakage)―

加窗(windowing) trong tính toán DFT 前, làm cho các tín hiệu hai đầu dần giảm xuống đến 0, do đó giảm rò rỉ.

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

Trong DFT trước, sẽ mở cửa sổ hàm và tín hiệu từng yếu tố`X = DFT(x * w)`

### DFT 的性质(DFT thuộc tính)

| 性质 | 时域 | 频域 |
|----------|-------------|-----------------|
| 线性性 | $ax + by$ | $aX + bY$ |
| 时移 | $x[n - k]$ | $X[f] e^{-2\pi i f k/N}$ |
| 频移 | $x[n] e^{2\pi i f_0 n/N}$ | $X[f - f_0]$ |
| 卷积 | $x * h$ | $X \cdot H$（逐点） |
| 乘法 | $x \cdot h$（逐点） | $X * H$（循环卷积，缩放 $1/N$） |
| 帕塞瓦尔定理（Parseval's Theorem） | $\sum \lvert x[n] \rvert^2$ | $\frac{1}{N} \sum \lvert X[k] \rvert^2$ |
| 共轭对称性（实输入） | $x[n]$ 为实数 | $X[k] = \overline{X[N-k]}$ |

Nguyên lý Passeval cho thấy, tổng năng lượng trong hai lĩnh vực là giống nhau.

### Với vị trí编码的联系(Công nối với mã hóa vị trí)

原始 Transformer 使用正弦位置编码(Sinusoidal Positional Encoding):

```math
\begin{aligned}
PE(pos, 2i) &= \sin\left(pos / 10000^{2i/d_{\text{model}}}\right) \\
PE(pos, 2i+1) &= \cos\left(pos / 10000^{2i/d_{\text{model}}}\right)
\end{aligned}
```

Mỗi một đối với kích thước$(2i, 2i+1)$Các định vị này có một mô hình đặc biệt, giống như số lượng 里叶系唯一标识一个信号.

Các tính chất quan trọng được thu được từ:

- **唯一性：**Không có hai vị trí có cùng mã.
- **数值有界：**Sin 和 cos 始终位于 $[-1, 1]$
- **相对位置：**位置 $p+k$                                                                                                                                                                                                                                                              $p$编码的线性函数──模型可以学会关注相对位置──

### Liên hệ với CNN (Connection to CNNs)

卷积层通过在信号或图像上滑动,将学习到的波器 (卷积核,Kernel) được sử dụng để nhập vào.

Theo quy định, nó có giá:
1. Đối với nhập khẩu làm FFT
2. Đối với khối lượng hạt nhân làm FFT
3. Trong phạm vi
4. Để kết quả làm ngược nhanh 里叶变换 ((Tái ngược nhanh Fourier chuyển đổi,IFFT)

标准 CNN 实现采用直接卷积, vì đối với 3x3 小核它更快――但 đối với大核或全局卷积, dựa trên FFT 方法快得多――$O(N \log N)$Không$O(N^2)$Sự phức tạp đạt được tỷ lệ độ chính xác của sự cạnh tranh.

### 谱图与短时里叶变换(Spectogram và biến đổi Fourier thời gian ngắn)

Một lần FFT cho ra thành phần tần số của toàn bộ tín hiệu, nhưng không cho bạn biết các tần số này xuất hiện khi nào.

短时里叶变换(Short-Time Fourier Transform,STFT) bằng cách tính toán FFT trên cửa sổ tín hiệu chồng lên  giải quyết vấn đề này. Kết quả là biểu đồ: một trục dài thời gian, trục dài tần số, biểu hiện hai chiều của mỗi điểm, cho thấy cường độ của thời gian, tần số của năng lượng.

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

谱图是音频机器学习模型的标准输入表示──语音识别模型处理梅尔谱图(Mel-spectrogram): sẽ tần suất được映射到更符合人类音高感知的梅尔尺度(Mel Scale) 的谱图──

### 混叠(Aliasing)

Nếu tín hiệu chứa hơn $f_s/2$(奈奎斯特频率) thành phần,$f_s$采样会产生混叠副本──以100 Hz 采样90 Hz 信号看起来与10 Hz 信号相同,仅凭样本无法区分二者──

```
示例：
  真实信号：90 Hz 正弦波
  采样率：100 Hz
  表观频率： 100 - 90 = 10 Hz

  以 100 Hz 采样率对 90 Hz 信号采样得到的样本
  与 10 Hz 信号的样本相同。
  无论用什么数学方法，都无法恢复原始的 90 Hz。
```

Vì vậy, mô hình chuyển đổi máy (ADC) sẽ chứa các bộ chuyển đổi tương tự sang kỹ thuật số, trong khi các bộ chuyển đổi trước khi chuyển hơn tần suất của các bộ chuyển đổi. Trong quá trình học máy, không thể sử dụng các mô hình chuyển đổi tương tự để chuyển đổi các mô hình chuyển đổi.

### 补零 sẽ tăng độ phân giải (không làm tăng độ phân giải)

Một hiểu lầm thường thấy là: FFT trước bổ sung có thể nâng cao tần số phân giải. Thực tế không phải vậy.

Tần số phân giải thực sự chỉ phụ thuộc vào thời gian quan sát$T = N / f_s$ phải phân biệt nhau$\Delta f$ 2 tần suất, ít nhất cần $T = 1 / \Delta f$秒的数据── dù bổ sung được bao nhiêu thì không thể thay đổi được giới hạn cơ bản này──

```figure
fourier-synthesis
```

## 动手实现(Construit It)

### 第 1 步: Từ零 thực hiện DFT(Bước 1: DFT từ đầu)

$O(N^2)$của DFT 直接按定义实现──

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

### 第 2 步:逆 DFT(Step 2: ngược DFT)

结构 giống nhau, chỉ số取正,并除以 $N$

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

### 第 3 步:FFT(Bước 3: FFT (Cooley-Tukey))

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

### 第 4 步:频谱分析辅助函数(Step 4: Phân tích quang phổ trợ giúp)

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

## 实际应用( Sử dụng nó)

Trong thực tế, sử dụng các FFT numpy của C 库支 được tối ưu hóa bởi cao.

```python
import numpy as np

signal = np.sin(2 * np.pi * 5 * np.arange(256) / 256)
spectrum = np.fft.fft(signal)
freqs = np.fft.fftfreq(256, d=1/256)

power = np.abs(spectrum) ** 2

positive_freqs = freqs[:len(freqs)//2]
positive_power = power[:len(power)//2]
```

加窗及更高级频谱分析:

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

谱图矩阵的形状为 (n_frequencies, n_time_frames) ⋅ mỗi hàng là một cửa sổ thời gian của 谱图矩阵的形状为 (n_frequencies, n_time_frames) ⋅

## 交付成果(Ship It)

运行 `code/fourier.py`, tạo ra`outputs/prompt-spectral-analyzer.md`✿TypeScript 版本 `code/fourier.ts`Tôi sẽ viết ra cùng một tài liệu.

## 练习(Các bài tập)

1. **识别纯音。**创建一个未知频率(1到50 Hz) 的单正弦波信号,以 128 Hz 采样1秒──使用你的DFT 识别频率并验证答案──再加入标准差为0.5 的高噪音,重复实验──噪音如何影响频谱?

2. **FFT 与 DFT 对照验证。**生长度为 64 的随机信号,分别计算 DFT($O(N^2){}$(v) và FFT.  Bước đo hai hàm trên thời gian vận hành của tín hiệu dài 256,512,1024,2048, vẽ DFT 耗时与 FFT 耗时比较.

3. **通过示例验证卷积定理。**创建信号 x = [1, 2, 3, 4, 0, 0, 0, 0] 和波器 h = [1, 1, 1, 0, 0, 0, 0, 0]──用嵌套循环直接计算循环卷积,再通过 FFT 计算,即变换、相乘、逆变换──验证结果相同,再适当补零以计算线性卷积──

4. **加窗效果。**Tạo tần số tương đương 10 Hz với 12 Hz  hai dây rào và, với 128 Hz 采样 1 giây.

5. **位置编码分析。**生成 d_model = 128、max_pos = 512 的正弦位置编码──对每对位置 $(p_1, p_2)$, tính toán số điểm ∞ chỉ phụ thuộc vào$\lvert p_1 - p_2 \rvert$, không phụ thuộc vào vị trí tuyệt đối. Khi khoảng cách tăng lên, điểm tích sẽ thay đổi như thế nào?

### 提示(Công cớ)

**练习 1。**Trong 1 giây thu 128 mẫu, thứ hai$k$号频点即代表 $k$Vì vậy, đối với tần số số, chỉ số có giá trị lớn nhất trong tần số số 1 đến 63 là tần số.`generate_signal`和 `magnitude_spectrum` Sau khi gia nhập tiếng ồn, kiểm tra giá trị đỉnh có vẫn ở cùng điểm, còn số lượng giá trị của điểm số còn lại có tăng lên 

**练习 2。**Sử dụng 2  như长度, vì `fft`会将信号对半拆分――检查所有系数上的`max(abs(a - b))`◊ mất thời gian hơn nên lớn gọn gàng$N / \log_2 N$增长──

**练习 3。**Đối với vòng tròn, bàn tay tính toán$n$= 0 ≠ 1 và 2 时的$y[n] = \sum_k h[k] x[(n-k) \bmod 8]$,并将前三值与 `convolve_direct`和 `convolve_fft`Đối với tỷ lệ: chiều dài đường dây là 4 + 3 - 1 = 6, vì vậy kiểm tra trước chiều dài 8 là không đủ.

**练习 4。**Sử dụng `hann_window``hamming_window``apply_window`和 `power_spectrum`,并统计 số lượng đỉnh độc lập có thể phân biệt giữa 9 đến 13 Hz.10 Hz và 12 Hz trong 1 giây đều hoàn thành một loạt các chu kỳ, vì vậy không thêm cửa sổ có thể trông tốt nhất.

**练习 5。**Sử dụng `positional_encoding(pos, 128)`计算每个编码──比较位置 (0, 10) 与位置 (100, 110) 的点积: hai giá trị phải phù hợp trong khoảng 1e-10 范围内──然后固定一个 $p_1$, vẽ điểm tích hợp$\lvert p_1 - p_2 \rvert$变化的曲线──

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

## 延伸阅读(Vì tiếp tục đọc)

- [Cooley 与 Tukey：复傅里叶级数的机器计算算法（An Algorithm for the Machine Calculation of Complex Fourier Series，1965）](https://www.ams.org/journals/mcom/1965-19-090/S0025-5718-1965-0178586-1/): thay đổi lĩnh vực tính toán nguyên thủy FFT 论文
- [3Blue1Brown：傅里叶变换究竟是什么（But what is the Fourier Transform?）](https://www.youtube.com/watch?v=spUNpyF58BY): xuất sắc 里叶变变可视化进门
- [Lee-Thorp 等：FNet，用傅里叶变换混合词元（Mixing Tokens with Fourier Transforms，2021）](https://arxiv.org/abs/2105.03824): trong Transformer 中 dùng FFT  thay thế tự chú ý
- [Smith：科学家和工程师的数字信号处理指南（The Scientist and Engineer's Guide to Digital Signal Processing）](http://www.dspguide.com/): Đọc thêm về FFT, mở cửa sổ và phân tích tần số
- [Vaswani 等：注意力就是你所需要的一切（Attention Is All You Need，2017）](https://arxiv.org/abs/1706.03762)Từ: 里叶频率 phân giải 推导的正弦位置编码
- [Radford 等：Whisper（2022）](https://arxiv.org/abs/2212.04356): sử dụng Mél谱图 như là biểu hiện nhập của nhận dạng tiếng
