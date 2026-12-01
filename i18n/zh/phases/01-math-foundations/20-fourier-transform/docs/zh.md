# 里叶变换(福利尔变形)

> 每个信号都是正弦波的和. 里叶变变告诉你,它由哪些正弦波组成.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–04 课、第 19 课（复数，Complex Numbers）
**Time:** ~90 分钟

## 学习目标 (学习目标)

- 从零实现DFT,并与$O(N \log N)$利-图基FT对照验证
- 解读频率系数,从信号中提取幅值,相位和功率谱
- 通过FFT相乘计算卷积
- 将里叶频率分解与变压器 位置编码、CNN卷积层联系起来

## 问题背景问题

录音是随时间采集的压力测量值,股票价格是按天记录的数值,图像是空间中的像素强度的网格.它们都是时域 (Time Domain) 或空域 (Space Domain) 数据,你看到的数值随着某个索引发生变化.

但在时域中,许多模式是不可见的.频频是纯音还是弦?股价是否有每周周期?图像是否有重复纹理?这些问题关注频率成分,而时域隐藏它们.

里叶变换 (Fourier Transform) 将数据从时域转换到频域,把信号分解为不同频率的正弦波.

这对机器学习很重要,因为频域思维无处不在――卷积神经网络――卷积神经网络――CNN) 执行卷积,而卷积在频域中就是乘法――变压器 位置编码使用频率分解来表示位置――音频模型,如语音识别和音乐生成,处理的是谱图 (谱图),也就是声音的频率――时间序列模型寻找周期性模式――理解里叶变化,就掌握了处理这些问题的概念语言――

## 核心概念 (概念)

### 定义DFT的定义

给定$N$个样本$x[0], x[1], \ldots, x[N-1]$发出了"形转变"的信息.$N$个频率系数$X[0], X[1], \ldots, X[N-1]$其他:

```math
X[k] = \sum_{n=0}^{N-1} x[n] \, e^{-2\pi i k n/N} \qquad \text{for } k = 0, 1, \ldots, N-1
```

每个$X[k]$城市是复数.$\lvert X[k] \rvert$与频率$k$幅为正比.未做归化时,振幅为$A$恰好落在第一个$k$号频点上的真正弦波会给出$\lvert X[k] \rvert = AN/2$由于$N/2$即可读出振幅.$\angle X[k]$告诉你这个频率的相位偏移.

关键洞见:$e^{-2\pi i k n/N}$是频率$k$处的旋转相量――DFT 计算信号与$N$个等间隔频率各自的相关程度.$k$处含能量,相关值就大;否则接近零.

### 各个系数的含义 (每个系数意味着什么)

**$X[0]$：直流分量（Direct Current Component，DC）。**它是所有样本的和,与平均值正比,表示信号的恒定偏移,即零频偏移.

```math
X[0] = \sum_{n=0}^{N-1} x[n] \, e^0 = \text{sum of all samples}
```

**$1 \le k \le N/2$ 时的 $X[k]$：正频率。** $X[k]$表示每 $N$个样本中出现$k$个周期的频率――$k$越大,频率越高,振荡越快――

**$X[N/2]$：奈奎斯特频率（Nyquist Frequency）。**这是$N$个样本所能表示的最高频率──超过它就会出现混叠,即高频伪装成低频──

**$N/2 < k < N$ 时的 $X[k]$：负频率。**对于实值信号,$X[N-k] = \overline{X[k]}$△负频率是正频率的镜像,因此有用的信息位于前面$N/2 + 1$个系数中.

### 逆 DFT(反向 DFT)

逆DFT 根据频率系数重建原始信号:

```math
x[n] = \frac{1}{N} \sum_{k=0}^{N-1} X[k] \, e^{2\pi i k n/N} \qquad \text{for } n = 0, 1, \ldots, N-1
```

与正向DFT相比,唯一的区别是指数符号为正与非负,并且有多个.$1/N$归一化因子――

逆DFT 能完美重建信号,不丢失信息――你可以从时域转到频域,再无误地转回来――DFT 是换基,也就是在另一个坐标系中重新表达相同信息――

### 快速计算 (快速计算)

上述定义的DFT 复杂度为$O(N^2)$对$N$输出系数中的每一个,都要对$N$个输入样本求和.$N$需要一个百万.$10^{12}$接下来运算.

快速里叶变换(快速利转换,FFT) 以$O(N \log N)$计算相同的结果.$N$实际上,它使频率分析变得实用.

库利-图基算法是最常见的FT,通过分治 (分和征服) 工作:

1. 将信号分成偶数索引样本和奇数索引样本.
2. 归计算每一半的DFT.
3. 使用旋转因子 (双重因素)$e^{-2\pi i k/N}$两半长的DFT.

```math
\begin{aligned}
X[k] &= E[k] + e^{-2\pi i k/N} \, O[k] && \text{for } k = 0, \ldots, N/2 - 1 \\
X[k + N/2] &= E[k] - e^{-2\pi i k/N} \, O[k] && \text{for } k = 0, \ldots, N/2 - 1 \\[6pt]
\text{where } E &= \text{DFT of even-indexed samples} \\
O &= \text{DFT of odd-indexed samples}
\end{aligned}
```

对于每层的递归,只需要$O(N)$工作量,递归共有$\log_2(N)$层,总计$O(N \log N)$,我知道.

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

实现的基-2 (radix-2)FFT 在信号长度为2的时最快. 只要一个小问题长度为奇数,它就会回到正常状态.`dft`由于这种情况,通常将信号补零 (零) 补到下一个2的以提升速度.`numpy.fft`这种库级FFT使用混合基算法处理任意长度,但仅含小质因数的长度最快.

### 频谱分析 (频谱分析)

**功率谱（Power Spectrum）**为$\lvert X[k] \rvert^2$显示各频率处的能量.

**相位谱（Phase Spectrum）**为$\angle X[k]$分析任务中的大多数都关注功率谱,而忽略相位.

```math
\begin{aligned}
\text{Power at frequency } k: \quad P[k] &= |X[k]|^2 = \mathop{\mathrm{Re}}(X[k])^2 + \mathop{\mathrm{Im}}(X[k])^2 \\
\text{Phase at frequency } k: \quad \phi[k] &= \mathop{\mathrm{atan2}}(\mathop{\mathrm{Im}}(X[k]), \mathop{\mathrm{Re}}(X[k]))
\end{aligned}
```

### 频率分辨率 (频率分辨率)

频率分辨率取决于样本数量$N$和采样率$f_s$,我知道.

```math
\begin{aligned}
\text{Frequency of bin } k: \quad & f_k = k \cdot f_s / N \\
\text{Frequency resolution:} \quad & \Delta f = f_s / N \\
\text{Maximum frequency:} \quad & f_{\max} = f_s / 2 \quad \text{(Nyquist)}
\end{aligned}
```

要区分两个非常接近的频率,需要更多的样本;要捕获高频率,需要更高的采样率.

### 卷积定理 (卷积定理)

这也是信号处理中最重要的结论之一,

**时域中的卷积等价于频域中的逐点乘法。**

```math
\begin{aligned}
& x * h = \text{IFFT}(\text{FFT}(x) \cdot \text{FFT}(h)) \\[4pt]
& \text{where } * \text{ is convolution and } \cdot \text{ is element-wise multiplication}
\end{aligned}
```

它的重要性在于:

- 长度为$N$和 $M$两个信号直接卷积,需要$O(NM)$接下来运算.
- 基于FFT的卷积需要$O(N \log N)$变化,变化,变化,变化.
- 对于大卷积核,FFT 卷积快得多.
- 这就是在大体验中执行的操作.

注意:DFT 计算是循环卷积 (循环卷积),信号会首尾环绕――若需要无环绕的线性卷积 (线性卷积) 计算前先将两个信号都补零到$N + M - 1$长度――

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

### 窗户

假设信号具有周期性,把$N$个样本视为无限重复信号的一个周期. 如果信号首尾值不同,边界会出现不连续,表现为虚假的高频成分.

加窗(窗户) 在计算DFT前,使信号两端逐渐衰退到零,从而减少泄漏.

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

在DFT前,将窗函数与信号对元素相乘即可加窗:`X = DFT(x * w)`,我知道.

### 的性质 (DFT特性)

| 性质 | 时域 | 频域 |
|----------|-------------|-----------------|
| 线性性 | $ax + by$ | $aX + bY$ |
| 时移 | $x[n - k]$ | $X[f] e^{-2\pi i f k/N}$ |
| 频移 | $x[n] e^{2\pi i f_0 n/N}$ | $X[f - f_0]$ |
| 卷积 | $x * h$ | $X \cdot H$（逐点） |
| 乘法 | $x \cdot h$（逐点） | $X * H$（循环卷积，缩放 $1/N$） |
| 帕塞瓦尔定理（Parseval's Theorem） | $\sum \lvert x[n] \rvert^2$ | $\frac{1}{N} \sum \lvert X[k] \rvert^2$ |
| 共轭对称性（实输入） | $x[n]$ 为实数 | $X[k] = \overline{X[N-k]}$ |

帕塞瓦尔定理指出,两个领域的总能量是相同的.

### 与位置编码的联系(连接到位置编码)

原始变压器 使用正弦位置编码:

```math
\begin{aligned}
PE(pos, 2i) &= \sin\left(pos / 10000^{2i/d_{\text{model}}}\right) \\
PE(pos, 2i+1) &= \cos\left(pos / 10000^{2i/d_{\text{model}}}\right)
\end{aligned}
```

每个对维度$(2i, 2i+1)$频率从高频率 (第0、1维) 排到低频率 (最后几维度) 之间振. 这使每个位置具有独特的模式,类似于里叶系数唯一标识一个信号.

获得的关键性质:

- **唯一性：**没有两个位置拥有相同的编码.
- **数值有界：**总是存在的.$[-1, 1]$,我知道.
- **相对位置：**位置$p+k$的编码可以表示位置$p$编码的线性函数――模型可以学会关注相对位置――

### 与CNN的联系(与CNN的联系)

卷积层通过在信号或图像上滑动,将学习到的波器 (卷积核,核) 应用于输入.

根据卷积定理,它等于:
1. 输入做FFT
2. 对卷积核做FFT
3. 在频域相乘
4. 对结果做逆快速里叶变换 (IFFT)

标准CNN实现了直接卷积的采用,因为对3x3小核它更快.$O(N \log N)$而不是$O(N^2)$复杂性达到竞争力的准确率.

### 谱图与短时里叶变换(光谱图和短时间福利尔转换)

一次FFT 给出整个信号的频率成分,但不告诉你这些频率何时出现.

短时里叶变换 (短时福利尔变换,STFT) 通过在重叠信号窗口计算FFT 解决这个问题.结果是谱图:一轴为时间,另一轴为频率的二维表示,每个点的强度显示该时刻,该频率处的能量.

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

谱图是音频机器学习模型的标准输入表示――语,深语等语音识别模型处理梅尔谱图(Mel-spectrogram):将频率映射到更符合人类音高感知的梅尔尺度的梅尔图――

### 混叠(接)

如果信号含有超过$f_s/2$含量:$f_s$采样会产生混杂的副本. 采样100 Hz 采样90 Hz 信号看起来与10 Hz 信号相同,仅仅是样本无法区分两者.

```
示例：
  真实信号：90 Hz 正弦波
  采样率：100 Hz
  表观频率： 100 - 90 = 10 Hz

  以 100 Hz 采样率对 90 Hz 信号采样得到的样本
  与 10 Hz 信号的样本相同。
  无论用什么数学方法，都无法恢复原始的 90 Hz。
```

因此模数转换器 (ADC) 将包含抗混波器,在采样前移除超过奈奎斯特频率的成分.在机器学习中,未经适当的低通波就下采样图的特征会产生混,某些架构通过抗混池化层来解决这个问题.

### 补零不会提高分辨率 (零不增加分辨率)

一个常见误解是:FFT 前补零能提高频率分辨率――事实并非如此――补零只插入现有频率点之间的值,使频谱看起来更平滑,但无法揭示原始样本中不存在的频率细节――

实际频率分辨率仅取决于观测时间.$T = N / f_s$要分别$\Delta f$两次频率,至少需要$T = 1 / \Delta f$秒的数据――不管补充多少零,都不能改变这个基本限制――

```figure
fourier-synthesis
```

## 动手实现(建立它)

### 第1步:从零实现DFT(第一步:从零实现DFT)

$O(N^2)$直接按定义实现.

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

### 第2步:逆DFT(步骤2:逆DFT)

结构相同,指数取正,并除以$N$,我知道.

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

### 第3步:FFT(步骤3:FFT (库利-图基))

递归 FFT 要求长度为 2 的──按偶数与奇数索引分分、递归,再使用旋转因子合并──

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

### 第4步:频谱分析辅助函数(步骤4:光谱分析辅助员)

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

## 实际应用 (使用它)

实际工作中,使用由高度优化的C库支的型FFT──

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

谱图矩阵的形状为 (n_频率,n_time_frames) ⋅每列是一个时间窗口的功率谱,这正是音频机器学习模型消费的输入──

## 交付成果(发送它)

运行`code/fourier.py`产生`outputs/prompt-spectral-analyzer.md`△TypeScript 版本 `code/fourier.ts`我会写出同一个文件.

## 练习(练习)

1. **识别纯音。**创建一个未知频率的单正弦波信号,以128 Hz 采样1秒.

2. **FFT 与 DFT 对照验证。**生长度为 64 的随机信号,分别计算 DFT($O(N^2){}$) 与FFT──验证所有系数的差异都在1e-10内──测量两个函数在长度256、512、1024、2048的信号上运行时间,绘制DFT耗时与FFT耗时比较──

3. **通过示例验证卷积定理。**创建信号 x = [1, 2, 3, 4, 0, 0, 0, 0] 和波器 h = [1, 1, 1, 0, 0, 0, 0, 0]――用嵌套循环直接计算循环卷积,再通过FFT 计算,即变换、相乘、逆变换――验证结果相同,再适当补零以计算线性卷积――

4. **加窗效果。**创建频率相对近的10 Hz和12 Hz 两个正弦波和,以128 Hz 采样1秒. 分别在不加窗,加窗,加窗,加窗时计算功率谱.

5. **位置编码分析。**生成 d_model = 128、max_pos = 512 的正弦位置编码──对每对位置$(p_1, p_2)$计算编码的点积――展示点积只依赖于$\lvert p_1 - p_2 \rvert$随着距离的增加,点积会如何变化?

### 提示(提示)

**练习 1。**在1秒内收集 128 个样本时,第 个$k$号频点即代表$k$因此,对于整数频率,第1到63号频点最大值的索引是频率.请选择整数赫兹的频率.`generate_signal`和 `magnitude_spectrum`加入噪音后,检查峰值是否仍在同一频率点,而其余频率点幅值有所上升.

**练习 2。**使用 2 的作为长度,因为`fft`检查所有系数的信号.`max(abs(a - b))`应大致按时间.$N / \log_2 N$增长.

**练习 3。**对于循环卷积,手算$n$时间的 0 、1 和 2 时的$y[n] = \sum_k h[k] x[(n-k) \bmod 8]$,并将前三值与 `convolve_direct`和 `convolve_fft`对比――线性卷积长度为4 + 3 - 1 = 6,因此先检查长度8是否已经足够的.

**练习 4。**使用 `hann_window`,我知道.`hamming_window`,我知道.`apply_window`和 `power_spectrum`并且统计了9到13Hz之间可分辨的独立峰值数量,10Hz和12Hz在1秒内恰好完成了整个周期,因此不加窗可能看起来最好――改用10.5Hz和12.5Hz再试一次,就能看到加窗所抑制的频谱泄漏――

**练习 5。**使用 `positional_encoding(pos, 128)`计算每个编码――比较位置 (0, 10) 与位置 (100, 110) 的点积:两个值必须在约1e-10范围内一致――然后固定一个$p_1$绘制点积随$\lvert p_1 - p_2 \rvert$变化的曲线.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Cooley 与 Tukey：复傅里叶级数的机器计算算法（An Algorithm for the Machine Calculation of Complex Fourier Series，1965）](https://www.ams.org/journals/mcom/1965-19-090/S0025-5718-1965-0178586-1/)改变计算领域的原始FFT论文
- [3Blue1Brown：傅里叶变换究竟是什么（But what is the Fourier Transform?）](https://www.youtube.com/watch?v=spUNpyF58BY)色的里叶变变可见入口
- [Lee-Thorp 等：FNet，用傅里叶变换混合词元（Mixing Tokens with Fourier Transforms，2021）](https://arxiv.org/abs/2105.03824)在变压器中使用FFT 替代自注意力
- [Smith：科学家和工程师的数字信号处理指南（The Scientist and Engineer's Guide to Digital Signal Processing）](http://www.dspguide.com/)详细介绍 频谱分析的免费在线教材
- [Vaswani 等：注意力就是你所需要的一切（Attention Is All You Need，2017）](https://arxiv.org/abs/1706.03762)通过里叶频率分解推导的正弦位置编码
- [Radford 等：Whisper（2022）](https://arxiv.org/abs/2212.04356)语音识别的输入表示
