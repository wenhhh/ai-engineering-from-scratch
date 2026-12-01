# 音频基础:波形、采样与里叶变换(Fundamentos de audio  Olas, muestras, transformación de Fourier)

> La forma de onda es la señal original, el gráfico de frecuencias es la forma de expresión, las características son las formas adecuadas para el aprendizaje automático. La forma de reconocimiento automático de los idiomas y el texto translúcido a través de los flujos de agua pasa por estos niveles, el primer paso es la comprensión de los cambios de la forma y el proceso de aprendizaje.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1 · 06（向量与矩阵），阶段 1 · 14（概率分布）
**Time:** ~45 分钟

## 问题(El problema)

麦克风产生声压随时变化的信号, neural network reception 却是张量── entre ellos hay un conjunto completo de约定,违约定会造成不易察觉的错误:模型训练正常,词错误率,WER) 却翻倍;文本转语音,文本转语音,TTS) 输出声;声音克隆系统记住麦克风而不是说话人──

Cada error en el sistema de habla se remonta a uno de los tres problemas:

1. ¿Cuál es la tasa de muestreo en la grabación de datos, qué tasa de muestreo requiere el modelo?
2. ¿Se ha producido alguna confusión?
3. ¿Estás operando en el punto de muestra original o en el campo de indicación?

弄清这些问题,阶段6的剩余内容就容易处理――弄错了, incluso Whisper-Large-v4 también sólo producirá resultados inútiles―

## 概念(El concepto)

![波形、采样、离散傅里叶变换和频率桶的可视化](../assets/audio-fundamentals.svg)

**波形（Waveform）。**取值在 `[-1.0, 1.0]`En el caso de los grupos de puntos de referencia, el número de puntos de referencia se puede calcular por segundo, a menos que se trate de la tasa de referencia:`t = n / sr`❖ 16 kHz 下的 10 秒音频 contiene 160.000 个浮点数──

**采样率（Sampling Rate，sr）。**Número de puntos de toma por segundo.

| 采样率 | 用途 |
|------|-----|
| 8 kHz | 电话、旧式网络语音。4 kHz 的奈奎斯特频率会损失辅音信息，不宜用于自动语音识别（Automatic Speech Recognition，ASR）。 |
| 16 kHz | ASR 标准。Whisper、Parakeet、SeamlessM4T v2 都接收 16 kHz 音频。 |
| 22.05 kHz | 较早的 TTS 模型的声码器训练。 |
| 24 kHz | 现代 TTS（Kokoro、F5-TTS、xTTS v2）。 |
| 44.1 kHz | CD 音频、音乐。 |
| 48 kHz | 电影、专业音频、高保真 TTS（VALL-E 2、NaturalSpeech 3）。 |

**奈奎斯特–香农采样定理（Nyquist-Shannon）。**采样率为 `sr`时, puede decir sin diferencia`sr/2`La frecuencia de la acción.`sr/2`边界称为*奈奎斯特频率 (Nyuquist Frequency) *──高于它的能量会发生*混叠 (Allying) *,折叠到较低频率并污染信号──降采样前务必低通波──

**位深（Bit Depth）。**16 位脉冲编码调制(Pulse-Code Modulation,PCM;有符号 int16,范围 ±32,767) is通用交换格式──音乐使用 24 位,内部数字信号处理(Digital Signal Processing,DSP) utiliza 32 位浮点数──`soundfile`Esperar la lectura de la página 16, pero a los usuarios se les ofrece `[-1, 1]`范围的浮动32 数组──

**傅里叶变换（Fourier Transform）。**Cualquier señal limitada es diferente frecuencia de la carga de la onda.`N`个采样点计算                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `N`个复数系数, cada frecuencia de cada barril se corresponde a uno.`bin k`Por lo tanto, el número de`k · sr / N`Hz──模长表示该频率的幅度,角度表示相位──

**快速傅里叶变换（Fast Fourier Transform，FFT）。**Cuando`N`Por 2 de 时, para calcular DFT `O(N log N)`算法── todos los niveles de base de la base de sonido utilizan FFT── en 16 kHz abajo, para 1024 puntos de toma hacer FFT, se puede cubrir 512 barricas de frecuencia disponible de 08 kHz, resolución de 15.6 Hz──

**分帧与加窗（Framing + Window）。**No se trata de una vez en el tiempo, sino de una vez en el tiempo.

```figure
mel-scale
```

## 动手实现(Construirlo)

### 第 1 步:读取音频并绘制波形(Pase 1: lea un clip y traza la forma de onda)

`code/main.py`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `wave`模块,让演示不依赖外部库――生产环境会使用 `soundfile`O `torchaudio.load`(两者都回归 `(waveform, sr)`- ¿Qué es esto?

```python
import soundfile as sf
waveform, sr = sf.read("clip.wav", dtype="float32")  # shape (T,), sr=int
```

### Paso 2: sintetizar una onda seno a partir de los primeros principios)

```python
import math

def sine(freq_hz, sr, seconds, amp=0.5):
    n = int(sr * seconds)
    return [amp * math.sin(2 * math.pi * freq_hz * i / sr) for i in range(n)]
```

16 kHz 采样率下持续1秒的 440 Hz 正弦波(标准音 A) contiene 16.000 个浮点数──使用 `wave.open(..., "wb")`, en 16 puestos PCM 编码写入;;

### 第 3 步:手工计算 DFT(Pase 3: calcular el DFT a mano)

```python
def dft(x):
    N = len(x)
    out = []
    for k in range(N):
        re = sum(x[n] * math.cos(-2 * math.pi * k * n / N) for n in range(N))
        im = sum(x[n] * math.sin(-2 * math.pi * k * n / N) for n in range(N))
        out.append((re, im))
    return out
```

complicidad por `O(N²)`, usar `N=256`验证正确性尚可,但不适合真实音频──实际代码调用 `numpy.fft.rfft`O `torch.fft.rfft`¿Qué es eso?

### 第 4 步:找出主频(Etap 4: encontrar la frecuencia dominante)

幅度峰值索引 `k_star`Por lo tanto, el número de`k_star * sr / N`◊ En el caso de 440 Hz, el valor máximo debe aparecer en el barril de frecuencia `440 * N / sr`¿Qué es eso?

### 第 5 步:演示混叠(Pase 5: demuestra el alias)

Usando 10 kHz 采采率采集 7 kHz 正弦波(奈奎斯特频率 = 5 kHz) ・7 kHz 音调高于奈奎斯特频率,会折叠至`10 − 7 = 3 kHz`,FFT 峰值出现在3 kHz──这是经典混叠演示,也解释为什么每个数模转换器 (Digital-to-Analog Converter,DAC)和模数转换器 (Analog-to-Digital Converter,ADC)都配有墙式低通波器──

## 实际应用(Use It)

2026 años de entrega real se utilizarán de la tecnología:

| 任务 | 库 | 原因 |
|------|---------|-----|
| 读写 WAV/FLAC/OGG | `soundfile`（libsndfile 封装） | 速度最快、稳定，返回 float32。 |
| 重采样 | `torchaudio.transforms.Resample` 或 `librosa.resample` | 内置正确的抗混叠处理。 |
| STFT / 梅尔特征 | `torchaudio` 或 `librosa` | 适合 GPU，属于 PyTorch 生态。 |
| 实时流处理 | `sounddevice` 或 `pyaudio` | 跨平台 PortAudio 绑定。 |
| 检查文件 | `ffprobe` 或 `soxi` | 命令行工具，速度快，可报告采样率、声道数和编解码器。 |

Principios de decisión:**先匹配采样率，再匹配其他条件**──Susurro  Requiere 16 kHz、单声道、float32──传入 44.1 kHz 立体声音频, se produce sin necesidad de salir de encuentro.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-audio-loader.md`◊ Esta habilidad ayuda a comprobar si la entrada de audio está en conformidad con los requisitos del modelo de audio y si no está en conformidad con los mismos.

## 练习(Ejercicios)

1. **简单。**Es decir, el tiempo de la transmisión de las comunicaciones es de 16 kHz  sintetizado en 1 segundo de 220 Hz + 440 Hz + 880 Hz 混合音频──运行 DFT, confirmar que el anticipo de frecuencia del barril aparece tres valores máximos──
2. **中等。**以 48 kHz 录制一段 3 秒的人声 WAV──使用 `torchaudio.transforms.Resample`(带抗混叠)降采样至16 kHz,再用朴素抽取(每三个采样点取一个)降低至16 kHz──分别进行FFT──混叠现出哪里?
3. **困难。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `math`Y el tercer paso de DFT, desde zero construir STFT──长 400,移 160, usar Hann 窗──用 `matplotlib.pyplot.imshow`图画幅度, ése es el cuadro de frecuencia de la segunda clase 

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 采样率（Sample Rate） | 每秒有多少采样点 | ADC 测量信号的频率，以 Hz 为单位。 |
| 奈奎斯特频率（Nyquist） | 能表示的最高频率 | `sr/2`；高于它的能量会混叠回低频。 |
| 位深（Bit Depth） | 每个采样点的分辨率 | `int16` = 65,536 个量化级；`float32` = `[-1, 1]` 内的 24 位精度。 |
| 离散傅里叶变换（DFT） | 序列的傅里叶变换 | `N` 个采样点 → `N` 个复数频率系数。 |
| 快速傅里叶变换（FFT） | 快速的 DFT | 要求 `N` 为 2 的幂的 `O(N log N)` 算法。 |
| 频率桶（Bin） | 频率列 | `k · sr / N` Hz；分辨率 = `sr / N`。 |
| 短时傅里叶变换（STFT） | 频谱图的底层计算 | 随时间推进，分帧、加窗后做 FFT。 |
| 混叠（Aliasing） | 奇怪的频率伪影 | 奈奎斯特频率以上的能量镜像折叠到较低频率桶。 |

## 延伸阅读(Lea más)

- [Shannon（1949）：噪声存在时的通信](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)La teoría de la determinación de la naturaleza es una teoría de la naturaleza.
- [Smith：《科学家与工程师数字信号处理指南》](https://www.dspguide.com/ch8.htm)El programa de trabajo de la Universidad de San Francisco es un programa de formación de la Universidad de San Francisco.
- [librosa 文档：音频入门](https://librosa.org/doc/latest/auto_tutorials/index.html)En el caso de los Estados Unidos, el código de código es el código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de
- [Heinrich Kuttruff：《室内声学》第 6 版](https://www.taylorfrancis.com/books/mono/10.1201/9781315372150/room-acoustics-heinrich-kuttruff)Explicar verdad verdadero audio por qué no es un libro de referencia de puro puro puro.
- [Steve Eddins：FFT 解读笔记](https://blogs.mathworks.com/steve/2020/03/30/fft-spectrum-and-spectral-densities/)Con 10 minutos de tiempo, se puede ver la frecuencia.
