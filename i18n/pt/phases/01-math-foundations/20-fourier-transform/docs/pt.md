# 里叶变换(A Transforma de Fourier)

> Cada sinal é de onda de um lado e outro.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–04 课、第 19 课（复数，Complex Numbers）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Desde o zero de realização do DFT,并与 $O(N \log N)$O FFT Cooley-Tukey
- 解读频率系数, de sinal de aumento de valor, fase e espectro de potência
-  aplicado ao cálculo do volume, através da FFT
- A partir de agora, o sistema de transmissão de dados pode ser usado para fazer a transmissão de dados.

## 问题背景 (O problema)

录音是随时采集的压力测量值,股票价格是天记录的数值,图像则是空间中的像素强度的网格──它们都是时域(Time Domain) 或空域(Space Domain) 数据, você vê que o valor é alterado com algum índice──

Mas muitos padrões são invisíveis no tempo. O tempo é puro ou sinistro.

里叶变换 (Forei Transform) vai transformar dados do tempo do domínio para o frequência do domínio, dividir o sinal em diferentes frequências de os cordos de cada cordão.

Este é importante para o aprendizado de máquina, porque o frequência de pensamento é muito importante. O frequência de pensamento é muito importante.

## 核心概念 (O conceito)

### DFT 的定义(A definição DFT)

- Não .$N$- Não .$x[0], x[1], \ldots, x[N-1]$,离散里叶变换(Discrete Fourier Transform,DFT) produzir $N$个频率系数 $X[0], X[1], \ldots, X[N-1]$- Não .

```math
X[k] = \sum_{n=0}^{N-1} x[n] \, e^{-2\pi i k n/N} \qquad \text{for } k = 0, 1, \ldots, N-1
```

Cada um .$X[k]$São muitos.$\lvert X[k] \rvert$Com frequência$k$de aumento em relação ao valor de um valor não realçado.$A$É bom que estejamos aqui.$k$O número de pontos de frequência é o mesmo que o número de pontos de frequência.$\lvert X[k] \rvert = AN/2$, portanto, exceto$N/2$É possível ler a sua forma.$\angle X[k]$Diz-te que a frequência é muito baixa.

关键洞见:$e^{-2\pi i k n/N}$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $k$处的旋转相量──DFT 计算信号与 $N$个等间隔频率 个等间隔频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等$k$处含能量,相关值就大;否则接近零──

### Diferentes números significados (que significa cada coeficiente)

**$X[0]$：直流分量（Direct Current Component，DC）。**É a razão de todas as amostras, em proporção ao valor médio, que representa o movimento constante do sinal, ou seja, o movimento de zero frequência.

```math
X[0] = \sum_{n=0}^{N-1} x[n] \, e^0 = \text{sum of all samples}
```

**$1 \le k \le N/2$ 时的 $X[k]$：正频率。** $X[k]$Indicar cada $N$个样本中出现 $k$个周期的频率──$k$越大,频率越高,振荡越快──

**$X[N/2]$：奈奎斯特频率（Nyquist Frequency）。**É isso .$N$个样本所能表示的最高频率──超过它就会出现混叠

**$N/2 < k < N$ 时的 $X[k]$：负频率。**Para o sinal de valor real,$X[N-k] = \overline{X[k]}$◊ A frequência negativa é o reflexo da frequência correta, por isso informações úteis estão localizadas no primeiro$N/2 + 1$- Não, não.

### 逆 DFT(DFT inverso)

逆 DFT 根据频率系数重建原始信号:

```math
x[n] = \frac{1}{N} \sum_{k=0}^{N-1} X[k] \, e^{2\pi i k n/N} \qquad \text{for } n = 0, 1, \ldots, N-1
```

Em comparação com a DFT em direção a positivo, a única diferença é que os símbolos de índice são positivos e não negativos, e mais de um.$1/N$归一化因子──

O DFT pode completar a reconstrução de sinais, não perder informações. Você pode transferi-lo de um domínio de tempo para outro, sem erros.

### FFT: accelerar calcular (FFT: fazer rápido)

DFT  complexidade $O(N^2)$- Não .$N$Cada um dos números de saída, todos os outros.$N$个输入样本求和──$N$= 100 milhões de dólares, preciso.$10^{12}$Próximo cálculo.

快速里叶变换(Fast Fourier Transform,FFT) $O(N \log N)$計算相同的结果──$N$= 100 milhões de vezes, apenas cerca de 2 milhões de vezes de operação, e não um bilhão de vezes.

Cooley-Tukey 算法 é o mais comum FFT, através da divisão e conquista)

1. A partir de agora, o sistema de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de
2. 递归计算每一半的DFT──
3. Use旋转因子 (Factores de dois)$e^{-2\pi i k/N}$,合并两个半长 DFT──

```math
\begin{aligned}
X[k] &= E[k] + e^{-2\pi i k/N} \, O[k] && \text{for } k = 0, \ldots, N/2 - 1 \\
X[k + N/2] &= E[k] - e^{-2\pi i k/N} \, O[k] && \text{for } k = 0, \ldots, N/2 - 1 \\[6pt]
\text{where } E &= \text{DFT of even-indexed samples} \\
O &= \text{DFT of odd-indexed samples}
\end{aligned}
```

Para que cada camada seja devolvida, é necessário.$O(N)$工作量,递归共有 $\log_2(N)$层,总计 $O(N \log N)$- Não.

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

Aqui implementado o K-2 ((radix-2) FFT em sinal de duração de 2 é o mais rápido.`dft`, portanto, na prática geralmente será o sinal de zero-padding para o próximo 2 de  para aumentar a velocidade.`numpy.fft`Este tipo de base de dados FFT usa algoritmos de base mista para processar qualquer comprimento, mas é mais rápido em comprimento de fatores de qualidade menores.

### 频谱分析(Análise espectral)

**功率谱（Power Spectrum）**Por$\lvert X[k] \rvert^2$, isto é, cada frequência é um número de modelos quadrados, mostrando a energia de cada frequência.

**相位谱（Phase Spectrum）**Por$\angle X[k]$, isto é, a deslocação de cada frequência de um ponto de câmbio. A maioria das tarefas de análise se concentra na escala de potência e ignora o ponto de câmbio.

```math
\begin{aligned}
\text{Power at frequency } k: \quad P[k] &= |X[k]|^2 = \mathop{\mathrm{Re}}(X[k])^2 + \mathop{\mathrm{Im}}(X[k])^2 \\
\text{Phase at frequency } k: \quad \phi[k] &= \mathop{\mathrm{atan2}}(\mathop{\mathrm{Im}}(X[k]), \mathop{\mathrm{Re}}(X[k]))
\end{aligned}
```

### 频率分辨率 (frequência de resolução)

A frequência de resolução do DFT depende do número de amostras.$N$E a taxa de$f_s$- Não.

```math
\begin{aligned}
\text{Frequency of bin } k: \quad & f_k = k \cdot f_s / N \\
\text{Frequency resolution:} \quad & \Delta f = f_s / N \\
\text{Maximum frequency:} \quad & f_{\max} = f_s / 2 \quad \text{(Nyquist)}
\end{aligned}
```

Para distinguir duas frequências muito próximas, é necessário mais amostras; para capturar alta frequência, é necessário maior taxa de amostragem.

### 卷积定理 ((O teorema da convolução)

Esta é uma das conclusões mais importantes no processamento de sinais, diretamente relacionada à CNN.

**时域中的卷积等价于频域中的逐点乘法。**

```math
\begin{aligned}
& x * h = \text{IFFT}(\text{FFT}(x) \cdot \text{FFT}(h)) \\[4pt]
& \text{where } * \text{ is convolution and } \cdot \text{ is element-wise multiplication}
\end{aligned}
```

A sua importância reside em:

- 长度为 $N$和 $M$Dois sinais diretos envolvidos, necessários.$O(NM)$Próximo cálculo.
-  Baseada em FFT $O(N \log N)$O que é que eu quero dizer?
- Para o grande volume, o FFT 卷积快得多──
- É assim que se realiza o grande sentimento.

Nota:DFT  calcular é ciclo de volumes ((Circular Convolution), sinal de início de volta.$N + M - 1$- Não.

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

### 加窗(janela)

DFT 假设信号具有周期性,把 $N$个样本视为无限重复信号的一个周期――如果信号首尾值不同,边界会出现不连续,表现为虚假的高频成分――这称为频谱泄漏(Spectral Leakage)―

加窗(windowing) Em calcular DFT 前, fazer que os dois extremos do sinal gradualmente diminuam para zero, reduzindo assim a fuga.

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

Em DFT, a função de janela e o sinal por elemento são multiplicados por janela:`X = DFT(x * w)`- Não.

### Propriedades do DFT

| 性质 | 时域 | 频域 |
|----------|-------------|-----------------|
| 线性性 | $ax + by$ | $aX + bY$ |
| 时移 | $x[n - k]$ | $X[f] e^{-2\pi i f k/N}$ |
| 频移 | $x[n] e^{2\pi i f_0 n/N}$ | $X[f - f_0]$ |
| 卷积 | $x * h$ | $X \cdot H$（逐点） |
| 乘法 | $x \cdot h$（逐点） | $X * H$（循环卷积，缩放 $1/N$） |
| 帕塞瓦尔定理（Parseval's Theorem） | $\sum \lvert x[n] \rvert^2$ | $\frac{1}{N} \sum \lvert X[k] \rvert^2$ |
| 共轭对称性（实输入） | $x[n]$ 为实数 | $X[k] = \overline{X[N-k]}$ |

O teorema de Passeval observa que a energia total entre dois domínios é a mesma.

### Com relação a código de localização (Connection to positional encoding)

Origem Transformador 使用正弦位置编码(Sinusoidal Positional Encoding):

```math
\begin{aligned}
PE(pos, 2i) &= \sin\left(pos / 10000^{2i/d_{\text{model}}}\right) \\
PE(pos, 2i+1) &= \cos\left(pos / 10000^{2i/d_{\text{model}}}\right)
\end{aligned}
```

Cada um para a dimensão$(2i, 2i+1)$O número de frequências de cada um dos grupos de frequência é de uma forma única, semelhante ao número de frequências de cada um dos grupos de frequência.

A partir deste, obtemos as seguintes características:

- **唯一性：**Não haverá duas posições com o mesmo código.
- **数值有界：**O pecado e o cos estão sempre presentes.$[-1, 1]$- Não.
- **相对位置：**- O que é ?$p+k$O código pode ser representado como localização.$p$编码的线性函数──模型可以学会关注相对位置──

### Com o contacto com a CNN (Connection to CNNs)

O volume é utilizado para fazer o cálculo de volumes.

De acordo com o teor de volume, ele é igual a:
1. Para fazer entrada FFT
2. Para o volume nuclear fazer FFT
3. Em frequência
4. Para o resultado fazer ao contrário de rápido 里叶变换 (IFFT)

标准 CNN 实现采用直接卷积,因为对3x3 小核它更快――但对大核或全局卷积,基于FFT的方法快得多――某些架构,如Fnet,使用FFT 完全替代注意,以$O(N \log N)$Não é$O(N^2)$A complexidade alcança a precisão da competitividade.

### 谱图与短时里叶变换(Espectogramas e a Transforma Fourier de Curto Tempo)

Uma vez, o FFT fornece a frequência do sinal inteiro, mas não diz quando essas frequências aparecem.

短时里叶变换(Short-Time Fourier Transform,STFT) através de calcular FFT  resolver este problema em uma janela de sinais sobrepostos. O resultado é um esquema de forma a indicar que o eixo é o tempo e o eixo é a frequência.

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

谱图是音频机器学习模型的标准输入表示──Whisper、DeepSpeech 等语音识别模型处理梅尔谱图(Mel-spectrogram):将频率映射到更符合人类音高感知的梅尔尺度(Mel Scale) 的谱图──

### 混叠(Aliasing)

Se o sinal contém mais de $f_s/2$(奈奎斯特频率) de composição, em$f_s$A produção de sinais de 100 Hz e 90 Hz parece ser a mesma que a de 10 Hz, mas não é possível distinguir os dois por exemplo.

```
示例：
  真实信号：90 Hz 正弦波
  采样率：100 Hz
  表观频率： 100 - 90 = 10 Hz

  以 100 Hz 采样率对 90 Hz 信号采样得到的样本
  与 10 Hz 信号的样本相同。
  无论用什么数学方法，都无法恢复原始的 90 Hz。
```

Assim, o modulo de conversor analógico-a-digital (ADC) contém um módulo de conversor de ondas de onda, que é capaz de transferir mais frequência do que o padrão de frequência.

### 补零 não vai aumentar a resolução (Zero-padding não aumenta a resolução)

Um erro comum é: o FFT pode aumentar a frequência de resolução. O fato não é assim. O complementamento só coloca valores entre os pontos de frequência existentes, fazendo com que o espectro pareça mais liso, mas não consegue revelar os detalhes de frequência que não existem no modelo original.

A frequência real da resolução depende apenas do tempo de observação.$T = N / f_s$- Tem de se distinguir.$\Delta f$De duas frequências, pelo menos necessárias.$T = 1 / \Delta f$Não importa o número de números, não há como mudar esta limitação básica.

```figure
fourier-synthesis
```

## 动手实现(Construir)

### 第 1 步: desde zero a realização da DFT (estágio 1: DFT a partir do zero)

$O(N^2)$De DFT 直接按定义实现──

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

### 第 2 步:逆 DFT(Passo 2: DFT inverso)

Estrutura igual, índice de correção, e$N$- Não.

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

### 第 3 步:FFT(Passo 3: FFT (Cooley-Tukey))

递归 FFT 要求长度为 2 的──按偶数与奇数索引分分、递归,再用旋转因子合并──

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

### 第 4 步:频谱分析辅助函数(Étap 4: Auxiliares de análise espectral)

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

实际工作中, usando FFT numpy de C 库支  de alta otimização

```python
import numpy as np

signal = np.sin(2 * np.pi * 5 * np.arange(256) / 256)
spectrum = np.fft.fft(signal)
freqs = np.fft.fftfreq(256, d=1/256)

power = np.abs(spectrum) ** 2

positive_freqs = freqs[:len(freqs)//2]
positive_power = power[:len(power)//2]
```

+ + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + +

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

谱图矩阵的形状为 (n_frequencies, n_time_frames) ⋅ cada linha é um tempo de janela de energia, isto é, o volume de entrada de um modelo de aprendizagem de máquinas de rádio.

## 交付成果(Enviá-lo)

运行 `code/fourier.py`, gerado `outputs/prompt-spectral-analyzer.md`✿TypeScript 版本 `code/fourier.ts`Vai escrever o mesmo documento.

## 练习(Exercícios)

1. **识别纯音。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

2. **FFT 与 DFT 对照验证。**O crescimento de 64 de sinal de DFT$O(N^2){}$) Com a FFT, a diferença entre todos os fatores de verificação está em 1e-10 dentro.

3. **通过示例验证卷积定理。**创建信号 x = [1, 2, 3, 4, 0, 0, 0, 0] 和波器 h = [1, 1, 1, 0, 0, 0, 0, 0]──u 嵌套循环直接计算循环卷积,再通过 FFT 计算,即变换、相乘、逆变换──验证结果相同,再适当补零以计算线性卷积──

4. **加窗效果。** 创建频率相近的10 Hz与12 Hz 两弦波之和,以128 Hz 采样1秒──分别在不加窗、加 Hann 窗、加 Hamming 窗时计算功率谱──

5. **位置编码分析。**生成 d_model = 128、max_pos = 512 的正弦位置编码──对每对位置 $(p_1, p_2)$, calcular o número de pontos.$\lvert p_1 - p_2 \rvert$Como o ponto-conto muda com o aumento da distância?

### 提示(Pensas)

**练习 1。**Em 1 segundo, recolhe 128 amostras.$k$号频点即代表 $k$Hz, portanto, para a frequência inteira, o índice de maior valor entre os pontos de frequência 1 a 63 é frequência.`generate_signal`和 `magnitude_spectrum` Após a inclusão do ruído, verifique se o valor máximo ainda está no mesmo ponto de frequência, enquanto o valor do valor do ponto de frequência restante tem aumentado.

**练习 2。**Utilize 2  como a duração, porque `fft`Vai dar sinal para a separação de meio.`max(abs(a - b))`◊ Consumo de tempo em comparação com o$N / \log_2 N$- Não.

**练习 3。**Para o ciclo, calcula-se.$n$= 0 、1 和 2 时的$y[n] = \sum_k h[k] x[(n-k) \bmod 8]$,并将前三值与 `convolve_direct`和 `convolve_fft`Para comparar, a comprimento de volume linear é de 4 + 3 - 1 = 6, portanto, primeiro verifique se a comprimento 8 já é suficiente.

**练习 4。**Utilização `hann_window`- Não.`hamming_window`- Não.`apply_window`和 `power_spectrum`, e estatisticamente, a quantidade de pico independente entre 9 e 13 Hz pode ser distinguida. 10 Hz e 12 Hz são completados em 1 segundo, portanto, não adicionar a janela pode parecer melhor.

**练习 5。**Utilização `positional_encoding(pos, 128)`計算每个编码──比较位置 (0, 10) 与位置 (100, 110) 的点积: dois valores devem concordar em aproximadamente 1e-10 范围内──然后固定一个 $p_1$, desenhar pontos de acumulação$\lvert p_1 - p_2 \rvert$变化的曲线──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Cooley 与 Tukey：复傅里叶级数的机器计算算法（An Algorithm for the Machine Calculation of Complex Fourier Series，1965）](https://www.ams.org/journals/mcom/1965-19-090/S0025-5718-1965-0178586-1/): alterar o campo de cálculo original FFT 论文
- [3Blue1Brown：傅里叶变换究竟是什么（But what is the Fourier Transform?）](https://www.youtube.com/watch?v=spUNpyF58BY): Outro tipo de mudança de visualização
- [Lee-Thorp 等：FNet，用傅里叶变换混合词元（Mixing Tokens with Fourier Transforms，2021）](https://arxiv.org/abs/2105.03824): em Transformer 中用 FFT 替代自注意力
- [Smith：科学家和工程师的数字信号处理指南（The Scientist and Engineer's Guide to Digital Signal Processing）](http://www.dspguide.com/)Introdução a FFT, adição de fenômenos e análise de frequência
- [Vaswani 等：注意力就是你所需要的一切（Attention Is All You Need，2017）](https://arxiv.org/abs/1706.03762)Por: 里叶频率分解推导的正弦位置编码
- [Radford 等：Whisper（2022）](https://arxiv.org/abs/2212.04356): usar Mel谱图 como um sinal de entrada de reconhecimento de voz
