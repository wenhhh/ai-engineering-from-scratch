# 里叶变换(La Transforma de Fourier)

> Cada señal es de las ondas de los cuerpos.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–04 课、第 19 课（复数，Complex Numbers）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde la realización de la DFT,并与 $O(N \log N)$El gobierno de la República de China ha aprobado el proyecto de ley de la Unión Europea para la protección de las personas con discapacidad.
- 解读频率系数, de la señal de la escalación de la magnitud de la señal, de la posición y de la potencia
-  aplicación de la cantidad de volumen, a través de FFT 相乘计算卷积
- Se puede utilizar para la distribución de la frecuencia de la transformer en la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de datos de la red de datos de datos de red de datos de datos de datos de la red de datos de datos de datos de datos de la red de red de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de cencias de de cencias de de de de de de cencias de cencias de de de cencias de de de de

## 问题背景 (El problema)

录音是随时采集的压力测量值,股票价格是天记录的数值,图像则是空间中的像素强度的网格──它们都是时域(Time Domain) o空域(Space Domain) datos, lo que ves es que el valor cambia con algún índice──

Pero muchos modelos en el tiempo son invisibles. ¿El audio es puro o yendo? ¿Hay un ciclo semanal? ¿Tiene una textura repetitiva?

里叶变换 (Forey Transform) transformará los datos de un dominio temporal a un dominio de frecuencia, dividirá la señal en diferentes ondas de frecuencia.

Esto es importante para el aprendizaje automático, ya que el dominio de la mente está en la red neuronal de la CNN, y el dominio de la información en la red neuronal de la CNN, es el proceso de ejecución de la secuencia. El modelo de la transformer, el código de posición, el código de frecuencia, se descompone para representar la posición.

## 核心概念 (El concepto)

### La definición de DFT)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $N$个样本    个样本 $x[0], x[1], \ldots, x[N-1]$,离散里叶变换(Discrete Fourier Transform,DFT) se produce $N$个频率系数 $X[0], X[1], \ldots, X[N-1]$¿Qué es esto ?

```math
X[k] = \sum_{n=0}^{N-1} x[n] \, e^{-2\pi i k n/N} \qquad \text{for } k = 0, 1, \ldots, N-1
```

Cada uno .$X[k]$Todo es un número.$\lvert X[k] \rvert$Con frecuencia$k$La amplitud de la tasa de cambio es de$A$、Casa buena caída en la primera $k$La verdadera onda de la frecuencia de los puntos se dará.$\lvert X[k] \rvert = AN/2$, por lo tanto, excluye$N/2$¡Incluso! ¡Encuentra el valor!$\angle X[k]$¿Te dice que la frecuencia de los cambios de posición?

¿Qué es esto?$e^{-2\pi i k n/N}$Es frecuente$k$处的旋转相量──DFT 计算信号与 $N$个等间隔频率 su respectiva relación grado $k$处含能量,相关值就大;否则接近零──

### Diferentes coeficientes de significado (que significa cada coeficiente)

**$X[0]$：直流分量（Direct Current Component，DC）。**Es la suma de todos los ejemplos, en proporción a la media, que representa el constante de la señal, es decir, el de la frecuencia de la señal.

```math
X[0] = \sum_{n=0}^{N-1} x[n] \, e^0 = \text{sum of all samples}
```

**$1 \le k \le N/2$ 时的 $X[k]$：正频率。** $X[k]$Muestra cada uno$N$个样本中出现 $k$个周期的频率──$k$越大, frecuencia más alta,振荡 más rápido.

**$X[N/2]$：奈奎斯特频率（Nyquist Frequency）。**Es el .$N$个样本所能表示的最高频率──超过它就会出现混叠 (Aliasing),即高频伪装成低频──

**$N/2 < k < N$ 时的 $X[k]$：负频率。**Para señales de valor real,$X[N-k] = \overline{X[k]}$◊ La frecuencia negativa es el reflejo de la frecuencia correcta, por lo que información útil se encuentra en el anterior.$N/2 + 1$个系数中.

### 逆 DFT(DFT inverso)

 Contrario a DFT  Basado en la frecuencia de los números de la señal original:

```math
x[n] = \frac{1}{N} \sum_{k=0}^{N-1} X[k] \, e^{2\pi i k n/N} \qquad \text{for } n = 0, 1, \ldots, N-1
```

En comparación con DFT hacia la derecha, la única diferencia es que los símbolos de índice son positivos y negativos, y más de uno.$1/N$归一化因子──

En cambio, la DFT puede completar la reconstrucción de la señal, no pierde información. Puede cambiar de dominio a dominio, volver a hacerlo sin ningún error.

### FFT: calcular rápido

La definición de DFT  complejidad $O(N^2)$Por lo tanto ,$N$Cada uno de los números de salida, todos los demás.$N$个输入样本求和──$N$= 100.000 veces, necesito $10^{12}$Siguiente operación.

快速里叶变换(Fast Fourier Transform,FFT) $O(N \log N)$計算相同的结果──$N$= 100 millones de veces, sólo se necesitan alrededor de 2 millones de veces de cálculo, no un millón de veces.

Cooley-Tukey 算法 es el más común de FFT, por la división y la conquista)

1. Se desglosará la señal en ejemplos de índices de números impares y ejemplos de índices de números raros.
2. 递归计算每一半的 DFT──
3. Uso de la palabra "twice factor"$e^{-2\pi i k/N}$,合并两个半长 DFT──

```math
\begin{aligned}
X[k] &= E[k] + e^{-2\pi i k/N} \, O[k] && \text{for } k = 0, \ldots, N/2 - 1 \\
X[k + N/2] &= E[k] - e^{-2\pi i k/N} \, O[k] && \text{for } k = 0, \ldots, N/2 - 1 \\[6pt]
\text{where } E &= \text{DFT of even-indexed samples} \\
O &= \text{DFT of odd-indexed samples}
\end{aligned}
```

Para que cada nivel de regreso sea necesario.$O(N)$工作量,递归共有 $\log_2(N)$层,总计 $O(N \log N)$¿Qué es eso?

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

En este caso, el nivel de longitud de un sistema de señal es de 2 a 2 y el nivel de longitud de un sistema de señal es de 2 a 2 a 2 a 4 a 4 a 4 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 7 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a 10 a`dft`, por lo tanto en la práctica generalmente se completará el signal (Zero-padding) hasta el siguiente 2 de  para aumentar la velocidad.`numpy.fft`Este tipo de base de datos FFT utiliza algoritmos mixtos para procesar cualquier longitud, pero es más rápido en la longitud de factores de calidad pequeños.

### 频谱分析(Análisis espectral)

**功率谱（Power Spectrum）**Por lo tanto ,$\lvert X[k] \rvert^2$, es decir, cada frecuencia de un número de modelos en el cuadrado, muestra la energía de cada frecuencia.

**相位谱（Phase Spectrum）**Por lo tanto ,$\angle X[k]$, es decir, la desviación de los pasos de cada frecuencia. La mayoría de las tareas de análisis se centran en el espectro de potencia y se ignoran los pasos.

```math
\begin{aligned}
\text{Power at frequency } k: \quad P[k] &= |X[k]|^2 = \mathop{\mathrm{Re}}(X[k])^2 + \mathop{\mathrm{Im}}(X[k])^2 \\
\text{Phase at frequency } k: \quad \phi[k] &= \mathop{\mathrm{atan2}}(\mathop{\mathrm{Im}}(X[k]), \mathop{\mathrm{Re}}(X[k]))
\end{aligned}
```

### 频率分辨率 (Resolución de frecuencia)

La frecuencia de la DFT depende de la cantidad de muestras.$N$y la tasa de$f_s$¿Qué es eso?

```math
\begin{aligned}
\text{Frequency of bin } k: \quad & f_k = k \cdot f_s / N \\
\text{Frequency resolution:} \quad & \Delta f = f_s / N \\
\text{Maximum frequency:} \quad & f_{\max} = f_s / 2 \quad \text{(Nyquist)}
\end{aligned}
```

Para distinguir entre dos frecuencias muy cercanas, se necesita más muestras; para capturar alta frecuencia, se necesita una tasa de extracción más alta.

### 卷积定理(El teorema de la convolución)

Esta es una de las conclusiones más importantes del procesamiento de señales, directamente relacionada con CNN.

**时域中的卷积等价于频域中的逐点乘法。**

```math
\begin{aligned}
& x * h = \text{IFFT}(\text{FFT}(x) \cdot \text{FFT}(h)) \\[4pt]
& \text{where } * \text{ is convolution and } \cdot \text{ is element-wise multiplication}
\end{aligned}
```

Su importancia está en:

- 长度为 $N$Y $M$Dos señales directamente implicadas, necesito.$O(NM)$Siguiente operación.
-  Basado en la FFT $O(N \log N)$:分别变换、相乘、再逆变换──
- Para el gran volumen de energía, FFT 卷积快得多──
- Esta es la operación que se ejecuta en el campo de la sensación.

Nota:DFT  calcular es un ciclo de volúmenes de la convulsión circular), señal de la convulsión inicial alrededor.$N + M - 1$¿Qué es eso?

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

加窗(Windowing) En el cálculo de DFT 前, hacer que los dos extremos de la señal gradualmente disminuyan a cero, lo que reduce la fuga.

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

En DFT, se puede añadir la función de ventana y el elemento de señal en forma de ventana:`X = DFT(x * w)`¿Qué es eso?

### Propiedades de la DFT

| 性质 | 时域 | 频域 |
|----------|-------------|-----------------|
| 线性性 | $ax + by$ | $aX + bY$ |
| 时移 | $x[n - k]$ | $X[f] e^{-2\pi i f k/N}$ |
| 频移 | $x[n] e^{2\pi i f_0 n/N}$ | $X[f - f_0]$ |
| 卷积 | $x * h$ | $X \cdot H$（逐点） |
| 乘法 | $x \cdot h$（逐点） | $X * H$（循环卷积，缩放 $1/N$） |
| 帕塞瓦尔定理（Parseval's Theorem） | $\sum \lvert x[n] \rvert^2$ | $\frac{1}{N} \sum \lvert X[k] \rvert^2$ |
| 共轭对称性（实输入） | $x[n]$ 为实数 | $X[k] = \overline{X[N-k]}$ |

El teorema de Paséval señala que la energía total entre dos dominios es la misma.

### Con la conexión con los codificadores posicionales)

El transformer utiliza la posición de la cuerda sinusoidal:

```math
\begin{aligned}
PE(pos, 2i) &= \sin\left(pos / 10000^{2i/d_{\text{model}}}\right) \\
PE(pos, 2i+1) &= \cos\left(pos / 10000^{2i/d_{\text{model}}}\right)
\end{aligned}
```

Cada uno por la dimensión$(2i, 2i+1)$Las frecuencias de los movimientos de la radio son diferentes. La frecuencia de las frecuencias es diferente de la frecuencia de los movimientos de la radio.

El resultado de este proceso es:

- **唯一性：**No habrá dos posiciones con el mismo código.
- **数值有界：**Sin y cos siempre está en el lugar$[-1, 1]$¿Qué es eso?
- **相对位置：** posición $p+k$El código puede indicar la posición.$p$编码的线性函数──模型可以学会关注相对位置──

### Conexión con CNNs)

En matemáticas, esto es el cálculo de la cuota.

Según el volumen de cálculo, el precio es igual a:
1. Para hacer entrada FFT
2. Para el volumen de la energía nuclear
3. En el campo de la acción
4. Para el resultado hacer contrario rápido 里叶变换 (transformación de Fourier rápida inversa, IFFT)

标准 CNN 实现采用直接卷积,因为对3x3 小核它更快――但对大核或全局卷积,基于FFT的方法快得多―― ciertas estructuras, como FNet, utilizan FFT 完全替代注意,以$O(N \log N)$Y no$O(N^2)$La complejidad alcanza la precisión de la competitividad.

### 谱图与短时里叶变换(Espectogramas y la Transforma de Fourier de corto tiempo)

Una vez FFT  da la frecuencia de la estructura de todo el señal, pero no le dice cuándo estas frecuencias aparecen  señales  Chirp, frecuencia con el tiempo de aumento de la señal) y y y la cuerda  todas las frecuencias aparecen simultáneamente) pueden tener la misma amplitud 

短时里叶变换(Short-Time Fourier Transform,STFT) mediante el cálculo de FFT  resolver este problema en la ventana de señales sobrepuestas.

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

谱图是音频机器学习模型的标准输入表示──Whisper、DeepSpeech 等语音识别模型处理梅尔谱图(Mel-spectrogram): se proyectará la frecuencia hasta más adecuada a la medida de梅尔 de la inteligencia humana音高感知(Mel Scale)

### 混叠(Aliasing)

Si el mensaje contiene más $f_s/2$(奈奎斯特频率) de los componentes, en$f_s$Se produce una mezcla de dos signos de 100 Hz, de 90 Hz, que se ven como los 10 Hz, pero no se pueden distinguir por el mismo tipo de signos.

```
示例：
  真实信号：90 Hz 正弦波
  采样率：100 Hz
  表观频率： 100 - 90 = 10 Hz

  以 100 Hz 采样率对 90 Hz 信号采样得到的样本
  与 10 Hz 信号的样本相同。
  无论用什么数学方法，都无法恢复原始的 90 Hz。
```

Por lo tanto, el módulo de conversión de datos analógicos a digitales (ADC) contiene un módulo de conversión de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos

### 补零 no aumentará la resolución (Zero-padding no aumenta la resolución)

Una opinión errónea es que el FFT pre-complemento puede mejorar la frecuencia de resolución. La realidad no es así.

La verdadera frecuencia de resolución depende del tiempo de observación.$T = N / f_s$❖ Deben distinguirse$\Delta f$Las dos frecuencias, al menos necesariamente.$T = 1 / \Delta f$秒的数据── no importa cuántos complementos, todo no puede cambiar esta limitación básica──

```figure
fourier-synthesis
```

## 动手实现(Construirlo)

### 第 1 步: desde el punto de vista de la realización de la DFT (Etapón 1: DFT desde cero)

$O(N^2)$La DFT 直接按定义实现──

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

### 第 2 步:逆 DFT(Pase 2: DFT inverso)

结构相同, índice取正,并除以 $N$¿Qué es eso?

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

### Paso 3: FFT (Cooley-Tukey))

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

### 第 4 步: frecuencias de análisis de espectro auxiliar de la función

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

实际工作中, utilizando FFT numpy de C 库支  de la alta optimización

```python
import numpy as np

signal = np.sin(2 * np.pi * 5 * np.arange(256) / 256)
spectrum = np.fft.fft(signal)
freqs = np.fft.fftfreq(256, d=1/256)

power = np.abs(spectrum) ** 2

positive_freqs = freqs[:len(freqs)//2]
positive_power = power[:len(power)//2]
```

Además de más alto análisis de frecuencias:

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

Espectros de potencia de una ventana de tiempo, esto es exactamente la entrada de los modelos de consumo de máquinas de aprendizaje de audio.

## 交付成果(Envío)

运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/fourier.py`, generado`outputs/prompt-spectral-analyzer.md`✿TypeScript  versión `code/fourier.ts`Habrá escrito el mismo documento.

## 练习(Ejercicios)

1. **识别纯音。**Crear una señal de onda de un solo cordón de frecuencia desconocida ((1 a 50 Hz), a 128 Hz 采样 1 秒── con su frecuencia de reconocimiento de DFT 并验证答案──再加入标准差为0.5高的噪音,重复实验── ¿Cómo afecta el ruido al espectro?

2. **FFT 与 DFT 对照验证。**Se calcula el tamaño de la señal de 64 veces.$O(N^2){}$) con FFT. La diferencia entre todos los coeficientes de prueba está en 1e-10 内.

3. **通过示例验证卷积定理。**创建信号 x = [1, 2, 3, 4, 0, 0, 0, 0] 和波器 h = [1, 1, 1, 0, 0, 0, 0, 0]──u 嵌套循环直接计算循环卷积,再通过 FFT 计算,即变换、相乘、逆变换──验证结果相同,再适当补零以计算线性卷积──

4. **加窗效果。**创建频率相近的10 Hz和12 Hz 两个正弦波之和,以128 Hz 采样1秒──分别在不加窗、加 Hann 窗、加 Hamming 窗时计算功率谱── ¿Cuál es el tipo de ventana más fácil de distinguir entre dos picos? ¿Por qué?

5. **位置编码分析。**生成 d_model = 128、max_pos = 512 的正弦位置编码──对每对位置 $(p_1, p_2)$, calcular el número de puntos.$\lvert p_1 - p_2 \rvert$¿Cómo cambia el punto de concentración a medida que aumenta la distancia?

### 提示(Intigo)

**练习 1。**En 1 segundo recoger 128 muestras, 1$k$号频点即代表 $k$Hz, por lo tanto, para la frecuencia de los números enteros, el índice de mayor valor en los puntos de frecuencia de 1 a 63 es la frecuencia. Por favor, seleccione la frecuencia de los números enteros de Hz.`generate_signal`Y `magnitude_spectrum` Después de la incorporación del ruido, comprobar si el valor máximo sigue en el mismo punto de frecuencia, mientras que el valor de la frecuencia de los puntos restantes ha aumentado.

**练习 2。**Uso 2 de  como longitud, porque `fft`Se pondrá una señal a la mitad de la división.`max(abs(a - b))`◊ El tiempo que se consume debe ser de gran envergadura$N / \log_2 N$增长── en el mismo lugar.

**练习 3。**Para el ciclo, el cálculo$n$= 0 、1 y 2 时的$y[n] = \sum_k h[k] x[(n-k) \bmod 8]$,并将前三值与 `convolve_direct`Y `convolve_fft`Por lo tanto, primero comprobar si la longitud 8 es suficiente.

**练习 4。**Uso `hann_window`¿Qué es esto?`hamming_window`¿Qué es esto?`apply_window`Y `power_spectrum`, y se calcula que el número de picos independientes entre 9 y 13 Hz puede ser distinguido. 10 Hz y 12 Hz completan un ciclo completo en 1 segundo, por lo que no se puede añadir una ventana.

**练习 5。**Uso `positional_encoding(pos, 128)`計算每个编码──比较位置 (0, 10) 与位置 (100, 110) 的点积: dos valores deben coincidir en aproximadamente 1e-10 范围内──然后固定一个 $p_1$, dibujo de puntos de acumulación$\lvert p_1 - p_2 \rvert$变化的曲线──

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Cooley 与 Tukey：复傅里叶级数的机器计算算法（An Algorithm for the Machine Calculation of Complex Fourier Series，1965）](https://www.ams.org/journals/mcom/1965-19-090/S0025-5718-1965-0178586-1/): el trabajo original de FFT en el campo de la transformación de la matemática
- [3Blue1Brown：傅里叶变换究竟是什么（But what is the Fourier Transform?）](https://www.youtube.com/watch?v=spUNpyF58BY): de color de las flores cambiando de visibilidad
- [Lee-Thorp 等：FNet，用傅里叶变换混合词元（Mixing Tokens with Fourier Transforms，2021）](https://arxiv.org/abs/2105.03824): en Transformer 中Use FFT 替代自注意力
- [Smith：科学家和工程师的数字信号处理指南（The Scientist and Engineer's Guide to Digital Signal Processing）](http://www.dspguide.com/)En profundidad: introducción a la FFT, la ampliación de la ventana y el análisis de la frecuencia de los cursos en línea
- [Vaswani 等：注意力就是你所需要的一切（Attention Is All You Need，2017）](https://arxiv.org/abs/1706.03762): por la frecuencia de la descomposición de la posición de la línea de cuerdas
- [Radford 等：Whisper（2022）](https://arxiv.org/abs/2212.04356): usar el gráfico de gráficos como indicación de entrada de reconocimiento de los idiomas
