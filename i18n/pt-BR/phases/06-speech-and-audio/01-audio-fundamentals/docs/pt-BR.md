# 音频基础:波形、采样与里叶变换(Audio Fundamentos  Ondas, Amostra, Transformação de Fourier)

> O formato de onda é o sinal original, o gráfico de frequência é a forma de expressão, o traço é o formato adequado à aprendizagem de máquina.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1 · 06（向量与矩阵），阶段 1 · 14（概率分布）
**Time:** ~45 分钟

## 问题(O problema)

O sistema de conversão é um sistema de conversão, que é um sistema de conversão, que é um sistema de conversão, que é um sistema de conversão, que é um sistema de conversão, que é um sistema de conversão, que é um sistema de conversão.

Cada erro no sistema de fala pode ser traçado a três questões:

1. Qual é a taxa de amostragem quando registados dados, qual é a taxa de amostragem exigida pelo modelo?
2. O sinal foi de confusão?
3. Você opera em um ponto de amostra ou em um campo de expressão?

弄清这些问题,阶段6的剩余内容就容易处理――弄错了,即使Whisper-Large-v4也只会产生无用结果――

## 概念(O conceito)

![波形、采样、离散傅里叶变换和频率桶的可视化](../assets/audio-fundamentals.svg)

**波形（Waveform）。**取值在 `[-1.0, 1.0]`de um número de pontos de um nível, em indice de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um ponto de um de um ponto de um ponto de um ponto de um ponto de um ponto de um de um ponto de um ponto de um`t = n / sr`16 kHz Abaixo de 10 segundos de som contém 160.000 个浮点数.

**采样率（Sampling Rate，sr）。**Número de pontos de amostragem por segundo.

| 采样率 | 用途 |
|------|-----|
| 8 kHz | 电话、旧式网络语音。4 kHz 的奈奎斯特频率会损失辅音信息，不宜用于自动语音识别（Automatic Speech Recognition，ASR）。 |
| 16 kHz | ASR 标准。Whisper、Parakeet、SeamlessM4T v2 都接收 16 kHz 音频。 |
| 22.05 kHz | 较早的 TTS 模型的声码器训练。 |
| 24 kHz | 现代 TTS（Kokoro、F5-TTS、xTTS v2）。 |
| 44.1 kHz | CD 音频、音乐。 |
| 48 kHz | 电影、专业音频、高保真 TTS（VALL-E 2、NaturalSpeech 3）。 |

**奈奎斯特–香农采样定理（Nyquist-Shannon）。**采样率为 `sr`时, pode sem diferença `sr/2`A frequência:`sr/2`边界称为*奈奎斯特频率(Nyquist Frequency) *──高于它的能量会发生*混叠(Aliasing)*,折叠到较低频率并污染信号──降采样前务必低通波──

**位深（Bit Depth）。**16 位脉冲编码调制(Pulse-Code Modulation,PCM;有符号 int16,范围 ±32,767) é um formato de câmbio geral.`soundfile`Espera para ler int16, mas para os usuários fornecer `[-1, 1]`范围的 float32 数组──

**傅里叶变换（Fourier Transform）。**Qualquer sinal limitado é de diferentes frequências de transmissão.`N`个采样点计算                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `N`个复数系数, cada freqüência de barricas em relação a um.`bin k`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `k · sr / N`Hz──模长表示该频率的幅度,角度表示相位──

**快速傅里叶变换（Fast Fourier Transform，FFT）。**- Não .`N`Por 2 时, para calcular DFT `O(N log N)`算法── todos os níveis de base de áudio usam FFT── em 16 kHz, para 1024 pontos de amostragem fazer FFT, coberto por 512 barris de freqüência disponíveis de 08 kHz, resolução de 15,6 Hz──

**分帧与加窗（Framing + Window）。**Não se trata de fazer uma FFT em todo o tempo, mas de fazer uma FFT em cada um dos segmentos.

```figure
mel-scale
```

## 动手实现(Construir)

### 第 1 步:读取音频并绘制波形(Passo 1: ler um clipe e traçar a forma de onda)

`code/main.py`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `wave`模块,让演示不依赖外部库――生产环境会使用 `soundfile`Ou `torchaudio.load`(两者都回归 `(waveform, sr)`- O que é isso?

```python
import soundfile as sf
waveform, sr = sf.read("clip.wav", dtype="float32")  # shape (T,), sr=int
```

### 第 2 步: desde o princípio fundamental sintetizando a onda de sinusoide (Step 2: sintetizar uma onda sinusa a partir dos primeiros princípios)

```python
import math

def sine(freq_hz, sr, seconds, amp=0.5):
    n = int(sr * seconds)
    return [amp * math.sin(2 * math.pi * freq_hz * i / sr) for i in range(n)]
```

16 kHz 采样率下持续 1 秒的 440 Hz 正弦波(标准音 A) contém 16.000 个浮点数──使用 `wave.open(..., "wb")`, em 16 lugares PCM 编码写入;;

### 第 3 步:手工计算 DFT(Passo 3: calcular o DFT à mão)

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

 complexidade `O(N²)`, usá-lo`N=256`验证正确性尚可,但不适合真实音频──实际代码调用 `numpy.fft.rfft`Ou `torch.fft.rfft`- Não.

### 第 4 步:找出主频(Passo 4: encontrar a frequência dominante)

幅度 peak value índice `k_star`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `k_star * sr / N`◊ Para 440 Hz, o valor máximo deve aparecer no barril de frequência `440 * N / sr`- Não.

### 第 5 步:演示混叠(Étap 5: demonstrar aliasing)

Usar 10 kHz 采采率采集 7 kHz 正弦波(奈奎斯特频率 = 5 kHz) ・7 kHz 音调高于奈奎斯特频率,会折叠至`10 − 7 = 3 kHz`,FFT 峰值出现在3 kHz──这是经典混叠演示,也解释为什么每个数模转换器 (Digital-to-Analog Converter,DAC) 和模数转换器 (Analog-to-Digital Converter,ADC) 都配有壁式低通波器──

## 实际应用(Use It)

2026 ano de entrega real será usado para a tecnologia:

| 任务 | 库 | 原因 |
|------|---------|-----|
| 读写 WAV/FLAC/OGG | `soundfile`（libsndfile 封装） | 速度最快、稳定，返回 float32。 |
| 重采样 | `torchaudio.transforms.Resample` 或 `librosa.resample` | 内置正确的抗混叠处理。 |
| STFT / 梅尔特征 | `torchaudio` 或 `librosa` | 适合 GPU，属于 PyTorch 生态。 |
| 实时流处理 | `sounddevice` 或 `pyaudio` | 跨平台 PortAudio 绑定。 |
| 检查文件 | `ffprobe` 或 `soxi` | 命令行工具，速度快，可报告采样率、声道数和编解码器。 |

决策原则:**先匹配采样率，再匹配其他条件**──Susper 要求 16 kHz、单声道、float32──传入 44.1 kHz 立体声音频,产生的无需输见看起来像模型故障──

## 交付成果(Enviá-lo)

保存为 `outputs/skill-audio-loader.md`◊ Esta habilidade ajuda a verificar se a entrada de áudio está em conformidade com os requisitos do modelo e não está em conformidade quando estiver em conformidade.

## 练习(Exercícios)

1. **简单。**Em 16 kHz 合成 1 秒的 220 Hz + 440 Hz + 880 Hz 混合音频──运行 DFT, confirmar que três valores máximos aparecem no barril de freqüência de espera──
2. **中等。**以 48 kHz 录制一段 3 秒的人声 WAV──使用 `torchaudio.transforms.Resample`(带抗混叠)降采样至16 kHz,再用朴素抽取(每三个采样点取一个)降低至16 kHz──分别进行 FFT──混叠现出哪里?
3. **困难。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `math`和第3 步的DFT,从零构建 STFT──长 400,移 160,使用 Hann 窗──用 `matplotlib.pyplot.imshow`Esboço de extensão, é o segundo ciclo.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Shannon（1949）：噪声存在时的通信](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)O estudo foi publicado em 18 de janeiro de 2015.
- [Smith：《科学家与工程师数字信号处理指南》](https://www.dspguide.com/ch8.htm)O que é que é o DSP?
- [librosa 文档：音频入门](https://librosa.org/doc/latest/auto_tutorials/index.html)O código de instrução é um código de instrução.
- [Heinrich Kuttruff：《室内声学》第 6 版](https://www.taylorfrancis.com/books/mono/10.1201/9781315372150/room-acoustics-heinrich-kuttruff)Explicar o que é que não é um livro de referência de puro puro sinistro.
- [Steve Eddins：FFT 解读笔记](https://blogs.mathworks.com/steve/2020/03/30/fft-spectrum-and-spectral-densities/)- Não, não. - Não, não.
