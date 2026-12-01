# 频谱图、梅尔刻度与音频特征(Espectogramas, Mel Scale y características de audio)

> Las redes neuronales no son muy buenas en procesar directamente las ondas originales, las frecuencias son más adecuadas para ellas, las frecuencias son más avanzadas.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 01（音频基础）
**Time:** ~45 分钟

## 问题(El problema)

Un episodio de 10 segundos 16 kHz de sonido contiene 160.000 puntos de vuelo, todo en`[-1, 1]`En el interior, con los nombres de los perros o de los nombres de los gatos, el etiquetado de los gatos tiene casi ninguna relación.

频谱图 (spectrogram) resolvió este problema: se comprime el tiempo de la percepción humana ignorar detalles (microsegundos 动), se conserva la estructura de la percepción de la atención (en torno a 1025 ms de tiempo, en las ventanas de tiempo, qué frecuencias tienen mayor energía) 

梅尔频谱图 (Mel Spectrogram) 更多── Más adelante── Humanos a la alta audiencia de la percepción presentan una relación numérica: 100 Hz con 200 Hz 听起的距离, con 1000 Hz y 2000 Hz 类似──梅尔刻度根据此变变频率轴── Desde 2010 hasta 2026 años, el 梅尔刻度频谱图 ha sido el único elemento más importante del aprendizaje de las máquinas de habla──

## 概念(El concepto)

![从波形到 STFT、梅尔频谱图再到 MFCC 的处理层次](../assets/mel-features.svg)

**短时傅里叶变换（Short-Time Fourier Transform，STFT）。**Se puede hacer un cambio de forma rápido en el formato de la pantalla de la pantalla.`(n_frames, n_freq_bins)`Es decir, el tiempo de la música.

**对数幅度（Log-Magnitude）。**La longitud original transversa 56 个数级──取 `log(|X| + 1e-6)`O `20 * log10(|X|)`压缩动态范围── todas las líneas de producción utilizan la amplitud numérica, y no la amplitud original──

**梅尔刻度（Mel Scale）。**Es frecuencia de Hz por unidad`f` Por el $m = 2595 \cdot \log_{10}(1 + f / 700)$映射为梅尔值                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `m`∼1 kHz 以下近似线性,以上近似对数──覆盖 08 kHz 的 80 个梅尔频率桶是自动语音识别 (Automatic Speech Recognition,ASR) 的标准输入──

**梅尔滤波器组（Mel Filterbank）。**En el Mercador de la escala de un grupo de tres rectangulares de la misma línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea

**对数梅尔频谱图（Log-Mel Spectrogram）。** `log(mel_spec + 1e-10)`▽ It's Whisper、Parakeet 和 SeamlessM4T, también 2026

**梅尔频率倒谱系数（Mel-Frequency Cepstral Coefficients，MFCC）。**Se trata de un sistema de transmisión de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos

**分辨率取舍（Resolution Trade）。**FFT 越长, frecuencia de resolución cada vez mayor, pero el tiempo de resolución cada vez menor.

```figure
spectrogram-window
```

## 动手实现(Construirlo)

### 第 1 步:对波形分(Pase 1: enmarcar la forma de onda)

```python
def frame(signal, frame_len, hop):
    n = 1 + (len(signal) - frame_len) // hop
    return [signal[i * hop : i * hop + frame_len] for i in range(n)]
```

Un episodio de 10 segundos 16 kHz de frecuencia en`frame_len=400, hop=160`时会产生 998 ──

### 第 2 步:Hann 窗(Pase 2: Ventana Hann)

```python
import math

def hann(N):
    return [0.5 * (1 - math.cos(2 * math.pi * n / (N - 1))) for n in range(N)]
```

En el FFT, el factor de fuga de los elementos se elimina en la intersección de los puntos de intersección de los elementos de la FFT.

### Sección 3: Estadio de la magnitud de la FTE

```python
def stft_magnitude(signal, frame_len=400, hop=160):
    win = hann(frame_len)
    frames = frame(signal, frame_len, hop)
    return [magnitudes(dft([w * s for w, s in zip(win, f)])) for f in frames]
```

Productos y medio ambiente`torch.stft`O `librosa.stft`(La base de la adopción de la FFT y la medición de la velocidad) ◊ El ciclo de la enseñanza se utiliza en el`code/main.py`En el medio de la obra.

### Paso 4: el banco de filtros de mel)

```python
def hz_to_mel(f):
    return 2595.0 * math.log10(1.0 + f / 700.0)

def mel_to_hz(m):
    return 700.0 * (10 ** (m / 2595.0) - 1)

def mel_filterbank(n_mels, n_fft, sr, fmin=0, fmax=None):
    fmax = fmax or sr / 2
    mels = [hz_to_mel(fmin) + (hz_to_mel(fmax) - hz_to_mel(fmin)) * i / (n_mels + 1)
            for i in range(n_mels + 2)]
    hzs = [mel_to_hz(m) for m in mels]
    bins = [int(h * n_fft / sr) for h in hzs]
    fb = [[0.0] * (n_fft // 2 + 1) for _ in range(n_mels)]
    for m in range(n_mels):
        for k in range(bins[m], bins[m + 1]):
            fb[m][k] = (k - bins[m]) / max(1, bins[m + 1] - bins[m])
        for k in range(bins[m + 1], bins[m + 2]):
            fb[m][k] = (bins[m + 2] - k) / max(1, bins[m + 2] - bins[m + 1])
    return fb
```

Cuando`n_fft=400`时, que cubre 80 8 kHz de la formación de barricas de frecuencia mayor `(80, 201)`¿Qué es eso?`(n_frames, 201)`La amplitud de la matriz de la STFT multiplicada por su transposición, obtenido `(n_frames, 80)`De la frecuencia de la música.

### Paso 5: para el número de caracteres

```python
def log_mel(mel_spec, eps=1e-10):
    return [[math.log(max(v, eps)) for v in frame] for frame in mel_spec]
```

常见替代方式包括 `librosa.power_to_db`(en relación con la referencia de la integración) y`10 * log10(power + eps)`❖ Susurro Uso de más complejos procesos de corte y integración, ver`log_mel_spectrogram`¿Qué es eso?

### Sección 6: CFCM

```python
def dct_ii(x, n_coeffs):
    N = len(x)
    return [
        sum(x[n] * math.cos(math.pi * k * (2 * n + 1) / (2 * N)) for n in range(N))
        for k in range(n_coeffs)
    ]
```

Para cada uno de los factores que se ejecutan en el DCT, se conservan los 13 coeficientes, obtenidos por la MFCC.

## 实际应用(Use It)

Tecnología de 2026:

| 任务 | 特征 |
|------|----------|
| ASR（Whisper、Parakeet、SeamlessM4T） | 80 维对数梅尔特征，帧移 10 ms，窗长 25 ms |
| 文本转语音（Text-to-Speech，TTS）声学模型（VITS、F5-TTS、Kokoro） | 80 维梅尔特征，帧移 5–12 ms，以精细控制时序 |
| 音频分类（AST、PANNs、BEATs） | 128 维对数梅尔特征，帧移 10 ms |
| 说话人嵌入（ECAPA-TDNN、WavLM） | 80 维对数梅尔特征，或原始波形自监督学习（Self-Supervised Learning，SSL） |
| 音乐（MusicGen、Stable Audio 2） | EnCodec 离散词元（不是梅尔特征） |
| 关键词检测 | 面向微型设备的 40 维 MFCC |

经验法则:**只要不是处理音乐，就先用 80 维对数梅尔特征。** Adopción de otras configuraciones requiere proveer pruebas

## 2026 años todavía entrar en producción problemas(Trampas que todavía envían en 2026)

- **梅尔维数不匹配。**Entrenamiento con 80 dimensiones, la idea con 128 dimensiones, será silencioso y fallar.
- **上游采样率不匹配。**Las características de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de datos de la base de datos de datos de datos de la base de datos de datos de datos de datos de la base de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de
- **分贝与对数混淆。**Susurro  Requiere a las características de la persona, en lugar de las características de la persona.
- **归一化漂移。**训练时逐语句归结,推理时却使用全局归结.                                                                                                                                                                                                                                                     
- **填充导致泄漏。**En el último tiempo, el término "quadro" se utiliza para la traducción de "quadro".

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-feature-extractor.md` Esta habilidad se utiliza para seleccionar los tipos de características de los modelos de un determinado objetivo, los niveles de tamaño, la longitud y la movilidad, así como el modo de integración.

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`△ se compone de la frecuencia de la señal de la señal de la frecuencia de 200 → 4000 Hz), y se imprime cada un de los valores máximos de la frecuencia de la señal de la señal de la frecuencia de la señal.
2. **中等。**¿ Qué ?`n_mels`设为 `{40, 80, 128}`,将 `frame_len`设为 `{200, 400, 800}`¿Qué tipo de combinación puede distinguir mejor las señales de frecuencia?
3. **困难。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `power_to_db`, en AudioMNIST , en la pequeña CNN , en el sistema de noticias de la radio y televisión , en el sistema de noticias de la radio y televisión , en el sistema de noticias de la radio y televisión , en el sistema de noticias de la radio y televisión , en el sistema de noticias de la radio y televisión , en el sistema de noticias de la radio y televisión , en el sistema de noticias de la radio y televisión , en el sistema de noticias de la radio y televisión , en el sistema de noticias de la radio y televisión , en el sistema de noticias de la radio y televisión , en el sistema de noticias de la radio y televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el sistema de televisión , en el programa de televisión , en el cual se utiliza para comparar el mismo .`ref=max`La CFP-13 + 1 de la CFP-13 + 1 de la CFP-13 + 2 de la CFP-13 + 2 de la CFP-13 + 2 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 3 de la CFP-13 + 4 de la CFP-13 + 4 de la CFP-13 + 4 de la CFP-13 + 4 de la CFP-13 + 4 de la CFP-13 + 4 de la CFP-13 + 5 de la CFP-13 + 5 de la CFP-13 + 5 de la CFP-13 + 5 de la CFP-13 + 5 de la CFP-13 + 5 de la CFP-13 + 5 de la CFP++++++++++++ de la CFP++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 帧（Frame） | 一个切片 | 输入一次 FFT 的 25 ms 波形片段。 |
| 帧移（Hop） | 步幅 | 相邻帧之间的采样点数；ASR 默认 10 ms。 |
| 窗（Window） | Hann/Hamming 那类东西 | 逐点相乘，让帧边缘逐渐降至零的函数。 |
| 短时傅里叶变换（STFT） | 频谱图生成器 | 分帧加窗后做 FFT，生成时间 × 频率矩阵。 |
| 梅尔（Mel） | 变换后的频率 | 对数感知刻度；`m = 2595·log10(1 + f/700)`。 |
| 滤波器组（Filterbank） | 那个矩阵 | 将 STFT 投影到梅尔频率桶的三角滤波器。 |
| 对数梅尔特征（Log-Mel） | Whisper 的输入 | `log(mel_spec + eps)`；2026 年已标准化。 |
| 梅尔频率倒谱系数（MFCC） | 传统特征 | 对对数梅尔特征做 DCT；13 个去相关系数。 |

## 延伸阅读(Lea más)

- [Davis、Mermelstein（1980）：单音节词识别的参数表示比较](https://ieeexplore.ieee.org/document/1163420)El proyecto de ley de la CFP se ha desarrollado en el marco de la CFP.
- [Stevens、Volkmann、Newman（1937）：测量音高心理量值的刻度](https://pubs.aip.org/asa/jasa/article-abstract/8/3/185/735757/)El tema es el tema de la historia de la historia.
- [OpenAI：Whisper 源码中的 log_mel_spectrogram](https://github.com/openai/whisper/blob/main/whisper/audio.py):阅读参考实现。
- [librosa 特征提取文档](https://librosa.org/doc/latest/api/feature.html)¿Qué es esto ?`mfcc`¿Qué es esto?`melspectrogram`Y la referencia de la función de movimiento y ventana.
- [NVIDIA NeMo：音频预处理](https://docs.nvidia.com/deeplearning/nemo/user-guide/docs/en/main/asr/asr_all.html#featurizers): Façãtur Parakeet 和 Canary 模型的生产级流水线──
