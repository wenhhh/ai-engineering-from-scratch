# 音频基础:波形、采样与里叶变换(Audio Fondements  Vagues, échantillonnage, transformation de Fourier)

> La forme de l'onde est le signal original, le schéma de fréquence est la forme de représentation, les caractéristiques sont adaptées à l'apprentissage automatique.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1 · 06（向量与矩阵），阶段 1 · 14（概率分布）
**Time:** ~45 分钟

## 问题(Le problème)

Le modèle entraîne des erreurs normales, le taux d'erreur de mots, le taux d'erreur de mots, le taux de réaction, le taux d'erreur de mots, le taux de réaction, le taux d'erreur de mots, le taux de réaction, le taux d'erreur de mots, le taux d'erreur de mots, le taux d'erreur de mots, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, le taux de réaction, etc.

Chaque erreur dans le système de voix peut être tracée à l'une des trois questions:

1. Quel est le taux d'échantillonnage lors de l'enregistrement des données, quel est le taux d'échantillonnage requis par le modèle ?
2. Le signal est-il passé ?
3. Vous opérez avec un échantillon original ou un échantillon fréquent ?

Pour résoudre ces problèmes, le reste de la phase 6 est facile à gérer.

## 概念(Le concept)

![波形、采样、离散傅里叶变换和频率桶的可视化](../assets/audio-fundamentals.svg)

**波形（Waveform）。**取值在 `[-1.0, 1.0]`Le nombre de points de l'échantillon est calculé en seconde par rapport au taux de l'échantillon.`t = n / sr`16 kHz. Le 10 secondes de son contient 160 000 points de diffusion.

**采样率（Sampling Rate，sr）。**Nombre de points d'échantillonnage par seconde:

| 采样率 | 用途 |
|------|-----|
| 8 kHz | 电话、旧式网络语音。4 kHz 的奈奎斯特频率会损失辅音信息，不宜用于自动语音识别（Automatic Speech Recognition，ASR）。 |
| 16 kHz | ASR 标准。Whisper、Parakeet、SeamlessM4T v2 都接收 16 kHz 音频。 |
| 22.05 kHz | 较早的 TTS 模型的声码器训练。 |
| 24 kHz | 现代 TTS（Kokoro、F5-TTS、xTTS v2）。 |
| 44.1 kHz | CD 音频、音乐。 |
| 48 kHz | 电影、专业音频、高保真 TTS（VALL-E 2、NaturalSpeech 3）。 |

**奈奎斯特–香农采样定理（Nyquist-Shannon）。**采样率为 `sr`时, peuvent sans différence `sr/2`La fréquence de la réaction`sr/2`La limite est appelée fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la

**位深（Bit Depth）。**16 位脉冲编码调制(Pulse-Code Modulation, PCM;有符号 int16,范围 ±32,767) is通用交换格式──音乐使用 24 位,内部数字信号处理(Digital Signal Processing,DSP) utiliser 32 位浮点数──`soundfile`Lire la suite de l'article 16`[-1, 1]`范围的浮动32 数组──

**傅里叶变换（Fourier Transform）。**任何有限信号都是 différentes fréquences 弦波的叠加──离散里叶变换(Discrete Fourier Transform,DFT) visant `N`个采样点计算 `N`个复数系数, chaque fréquence de baril à l'égard de l'un`bin k`Pour la fréquence de traitement`k · sr / N`Hz──模长表示该频率的幅度,角度表示相位──

**快速傅里叶变换（Fast Fourier Transform，FFT）。**- Je suis là .`N`Pour calculer le DFT`O(N log N)`Toutes les fonctions de base utilisent FFT. À 16 kHz, les 512 barils de fréquences disponibles de 08 kHz peuvent être couverts à 15 6 Hz.

**分帧与加窗（Framing + Window）。**Il est également possible de faire une transition de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de

```figure
mel-scale
```

## 动手实现(Cachez-le)

### 第 1 步:读取音频并绘制波形(Étap 1: lire un clip et dessiner la forme d'onde)

`code/main.py`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `wave`模块,让演示不依赖外部库――生产环境会使用 `soundfile`Ou `torchaudio.load`(Les deux sont de retour `(waveform, sr)`- Je suis un homme.

```python
import soundfile as sf
waveform, sr = sf.read("clip.wav", dtype="float32")  # shape (T,), sr=int
```

### 第 2 步: du principe de base synthèse de la force de la force de l'orientation

```python
import math

def sine(freq_hz, sr, seconds, amp=0.5):
    n = int(sr * seconds)
    return [amp * math.sin(2 * math.pi * freq_hz * i / sr) for i in range(n)]
```

16 kHz 采样率 1 seconde de 440 Hz 正弦波(标准音 A) contient 16 000 个浮点数──使用 `wave.open(..., "wb")`, en 16 postes PCM 编码写入;;

### 第 3 步:手工计算 DFT(Étapes 3: calculer le DFT à la main)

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

 complexité pour `O(N²)`, utilisez `N=256`验证正确性尚可,但不适合真实音频──实际代码调用 `numpy.fft.rfft`Ou `torch.fft.rfft`Il y a une autre.

### 第 4 步: trouver la fréquence dominante

幅度峰值索引 `k_star`Pour la fréquence de traitement`k_star * sr / N`◊ Pour 440 Hz, la valeur maximale doit être présentée dans le baril de fréquence `440 * N / sr`Il y a une autre.

### 第 5 步:演示混叠(Étapes 5: démontrer le pseudonyme)

Utilisation de 10 kHz 采样率采集 7 kHz 正弦波(奈奎斯特频率 = 5 kHz) ・7 kHz 音调高于奈奎斯特频率,会折叠至`10 − 7 = 3 kHz`,FFT 峰值 apparaît à 3 kHz。 c'est une classique démonstration de mélange, explique également pourquoi chaque modèle de convertisseur (DAC) et modèle de convertisseur (ADC) sont tous équipés de 壁式低通波器。

## 实际应用(Utilisez-le)

Les techniques utilisées pour la livraison en 2026:

| 任务 | 库 | 原因 |
|------|---------|-----|
| 读写 WAV/FLAC/OGG | `soundfile`（libsndfile 封装） | 速度最快、稳定，返回 float32。 |
| 重采样 | `torchaudio.transforms.Resample` 或 `librosa.resample` | 内置正确的抗混叠处理。 |
| STFT / 梅尔特征 | `torchaudio` 或 `librosa` | 适合 GPU，属于 PyTorch 生态。 |
| 实时流处理 | `sounddevice` 或 `pyaudio` | 跨平台 PortAudio 绑定。 |
| 检查文件 | `ffprobe` 或 `soxi` | 命令行工具，速度快，可报告采样率、声道数和编解码器。 |

决策原则:**先匹配采样率，再匹配其他条件**──Susper 要求 16 kHz、单声道、float32──传入 44.1 kHz 立体声音频, résultant de l'absence de besoin de rencontrer

## 交付成果(Envoyez-le)

保存为 `outputs/skill-audio-loader.md`◊ Cette compétence aide à vérifier si les données de sortie sont conformes aux exigences du modèle et ne sont pas conformes à la norme.

## 练习(Les exercices)

1. **简单。**Été 16 kHz 合成 1 secondes de 220 Hz + 440 Hz + 880 Hz 混合音频──运行 DFT, confirmer que trois sommets apparaissent sur le barrage de fréquence prévue──
2. **中等。**Ét 48 kHz enregistrement à 3 secondes`torchaudio.transforms.Resample`(带抗混叠)降采样至16 kHz,再用朴素抽取(每三个采样点取一个)降低至16 kHz──分别进行FFT──混叠现出哪里?
3. **困难。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `math`Et le troisième étape de la DFT, de la construction de STFT, est de 400, de 160 à l'utilisation de Hann 窗, de 160.`matplotlib.pyplot.imshow`La longueur de dessin, c'est le tableau de fréquence du deuxième cours.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Shannon（1949）：噪声存在时的通信](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)Le thème de la théorie de la détermination
- [Smith：《科学家与工程师数字信号处理指南》](https://www.dspguide.com/ch8.htm)Le programme de formation est un programme de formation de la part de la population.
- [librosa 文档：音频入门](https://librosa.org/doc/latest/auto_tutorials/index.html): contenant des codes de pratique.
- [Heinrich Kuttruff：《室内声学》第 6 版](https://www.taylorfrancis.com/books/mono/10.1201/9781315372150/room-acoustics-heinrich-kuttruff)Pourquoi ce n'est pas une référence pour la pure pure pure.
- [Steve Eddins：FFT 解读笔记](https://blogs.mathworks.com/steve/2020/03/30/fft-spectrum-and-spectral-densities/)Il faut 10 minutes pour le savoir.
