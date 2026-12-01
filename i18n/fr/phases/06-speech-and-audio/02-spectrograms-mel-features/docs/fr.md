# 频谱图、梅尔刻度与音频特征(Spectrogrammes, échelle de mélange et caractéristiques audio)

> Le réseau ne peut pas traiter directement les ondes d'origine, le spectre est plus adapté à eux, le spectre est plus avancé.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 01（音频基础）
**Time:** ~45 分钟

## 问题(Le problème)

Une section de 10 secondes 16 kHz de son contient 160 000 points de diffusion, tout en`[-1, 1]`Les étiquettes de chat sont presque sans rapport avec les étiquettes de chat. Les formes originales contiennent des informations, mais cette forme n'est pas facile à prélever.

Le spectrogramme résolve ce problème: il concentre les détails du temps ignorés par la perception humaine, conserve la structure de la perception et de l'attention dans la fenêtre de temps d'environ 1025 ms, quelles fréquences ont une plus grande énergie.

Le spectrogramme de Mel est un symbole de la fréquence de l'écoute de la voix. Il est également utilisé pour la fréquence de l'écoute de la voix.

## 概念(Le concept)

![从波形到 STFT、梅尔频谱图再到 MFCC 的处理层次](../assets/mel-features.svg)

**短时傅里叶变换（Short-Time Fourier Transform，STFT）。**La définition typique est de 25 ms de fenêtre, 10 ms de déplacement, à 16 kHz, soit 400 / 160 points d'échantillonnage.`(n_frames, n_freq_bins)`La fréquence est la fréquence.

**对数幅度（Log-Magnitude）。**La longueur d'onde de l'échelle est de 5 à 6 degrés.`log(|X| + 1e-6)`Ou `20 * log10(|X|)`Toutes les lignes de production sont utilisées pour la longueur d'onde, et non la longueur d'onde originale.

**梅尔刻度（Mel Scale）。**À la fréquence de Hz`f`- Je suis là.$m = 2595 \cdot \log_{10}(1 + f / 700)$映射为梅尔值 `m`∼1 kHz 以下近似线性,以上近似对数──覆盖 08 kHz 80 个梅尔频率桶是自动语音识别(Automatic Speech Recognition,ASR) 的标准输入──

**梅尔滤波器组（Mel Filterbank）。**Dans le tableau de bord, chaque tableau est le plus grand et le plus grand de la bande de fréquence de la bande de bord.

**对数梅尔频谱图（Log-Mel Spectrogram）。** `log(mel_spec + 1e-10)`▽ It's Whisper、Parakeet 和 SeamlessM4T, également disponible en 2026

**梅尔频率倒谱系数（Mel-Frequency Cepstral Coefficients，MFCC）。**Il a été le principal outil de traitement jusqu'environ 2015, en traitement direct des caractéristiques du réseau de volume de neurones de plusieurs neurones (CNN) et Transformer (Rachter à venir).

**分辨率取舍（Resolution Trade）。**FFT 越长, fréquence de résolution de plus en plus élevée, mais temps de résolution de plus en plus bas.

```figure
spectrogram-window
```

## 动手实现(Cachez-le)

### 第 1 步:对波形分(Étapes 1: encadrer la forme d'onde)

```python
def frame(signal, frame_len, hop):
    n = 1 + (len(signal) - frame_len) // hop
    return [signal[i * hop : i * hop + frame_len] for i in range(n)]
```

Une section de 10 secondes 16 kHz`frame_len=400, hop=160`Il y aura 998 personnes.

### 第 2 步:Hann 窗(Étapes 2: Fenêtre Hann)

```python
import math

def hann(N):
    return [0.5 * (1 - math.cos(2 * math.pi * n / (N - 1))) for n in range(N)]
```

En FFT, les fuites de spectre sont éliminées par phase par phase.

### 第 3 步:STFT 幅度(Étapes 3: grandeur de la FST)

```python
def stft_magnitude(signal, frame_len=400, hop=160):
    win = hann(frame_len)
    frames = frame(signal, frame_len, hop)
    return [magnitudes(dft([w * s for w, s in zip(win, f)])) for f in frames]
```

Produit et environnement`torch.stft`Ou `librosa.stft`(Le niveau de base utilise la FFT et la quantification)`code/main.py`Le traitement est court.

### La première étape est la suivante:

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

- Je suis là .`n_fft=400`时, couvrant 80 000 kHz de fréquence de formation`(80, 201)`Je suis un homme.`(n_frames, 201)`La largeur de la matrice est multipliée par son transfert, obtenu `(n_frames, 80)`Le nombre de fois que je suis venu

### 第5 步:对数梅尔特征(Étapes 5: log-mel)

```python
def log_mel(mel_spec, eps=1e-10):
    return [[math.log(max(v, eps)) for v in frame] for frame in mel_spec]
```

常见替代方式包括 `librosa.power_to_db`(par rapport à la valeur de référence de la répartition) et`10 * log10(power + eps)`◊ Sous-murmures Utilisation de processus de coupe plus complexe, voir `log_mel_spectrogram`Il y a une autre.

### 第6 步:MFCC(Étapes 6:MFCC)

```python
def dct_ii(x, n_coeffs):
    N = len(x)
    return [
        sum(x[n] * math.cos(math.pi * k * (2 * n + 1) / (2 * N)) for n in range(N))
        for k in range(n_coeffs)
    ]
```

Pour chaque facteur de fonctionnement de la DCT, conservant les 13 facteurs, on obtient la MFCC.

## 实际应用(Utilisez-le)

2026:

| 任务 | 特征 |
|------|----------|
| ASR（Whisper、Parakeet、SeamlessM4T） | 80 维对数梅尔特征，帧移 10 ms，窗长 25 ms |
| 文本转语音（Text-to-Speech，TTS）声学模型（VITS、F5-TTS、Kokoro） | 80 维梅尔特征，帧移 5–12 ms，以精细控制时序 |
| 音频分类（AST、PANNs、BEATs） | 128 维对数梅尔特征，帧移 10 ms |
| 说话人嵌入（ECAPA-TDNN、WavLM） | 80 维对数梅尔特征，或原始波形自监督学习（Self-Supervised Learning，SSL） |
| 音乐（MusicGen、Stable Audio 2） | EnCodec 离散词元（不是梅尔特征） |
| 关键词检测 | 面向微型设备的 40 维 MFCC |

经验法则:**只要不是处理音乐，就先用 80 维对数梅尔特征。**Œuvre d'autres structures doivent fournir des preuves 

## 2026 années encore entrer en production problèmes(Pages qui sont encore expédiés en 2026)

- **梅尔维数不匹配。**Ćoûchâî avec 80 dimensions, Ćoûchâî avec 128 dimensions, Ćiâtièmuèté échoué──
- **上游采样率不匹配。**Le taux de variation des caractéristiques de la fréquence de l'échantillonnage doit être modifié avant la fréquence de variation des caractéristiques de la fréquence de l'échantillonnage.
- **分贝与对数混淆。**Le sourire  exige des caractéristiques numériques, plutôt que des caractéristiques.
- **归一化漂移。**训练时逐语句归结,推理时却使用全局归结.
- **填充导致泄漏。**Dans le dernier épisode, le texte est remplacé par le texte suivant:

## 交付成果(Envoyez-le)

保存为 `outputs/skill-feature-extractor.md` Cette compétence est utilisée pour choisir les caractéristiques du type de modèle à objectif déterminé, le nombre de dimensions, la longueur et le mouvement ainsi que le mode de regroupement.

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`◊ elle synthétise des signaux de fréquence de 200 → 4000 Hz), et imprime chaque baril de fréquence maximale de la valeur de la mesure.
2. **中等。**Il va`n_mels`设为 `{40, 80, 128}`,将 `frame_len`设为 `{200, 400, 800}`, reprise. À l'échelle du temps, quel est le composé le plus capable de détecter le signal ?
3. **困难。** réaliser `power_to_db`, en audioMNIST en ligne avec des petites cnn, comparer les trois types d'entrées de l'asr 准确率:`ref=max`C) CdP-13 + 1 étape et 2 étape de la différence de rapport

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Davis、Mermelstein（1980）：单音节词识别的参数表示比较](https://ieeexplore.ieee.org/document/1163420)Le projet de loi de la Commission sur les droits de l'homme
- [Stevens、Volkmann、Newman（1937）：测量音高心理量值的刻度](https://pubs.aip.org/asa/jasa/article-abstract/8/3/185/735757/)Le thème de la rédaction de la lettre de la lettre de la première lettre
- [OpenAI：Whisper 源码中的 log_mel_spectrogram](https://github.com/openai/whisper/blob/main/whisper/audio.py):阅读参考实现──
- [librosa 特征提取文档](https://librosa.org/doc/latest/api/feature.html)- Le numéro de la liste:`mfcc`- Je suis là.`melspectrogram`Et aussi la référence des fonctions de déplacement et de fenêtre.
- [NVIDIA NeMo：音频预处理](https://docs.nvidia.com/deeplearning/nemo/user-guide/docs/en/main/asr/asr_all.html#featurizers)Le projet de construction de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de production de la ligne de production de production de la ligne de production de production de la ligne de production de production de la ligne de production de production de la ligne de production de production de la ligne de production de production de la ligne de production de production de la ligne de production de la ligne de production de production de la ligne de production de la ligne de production de la ligne de production de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de production de la ligne de la ligne de la ligne de production de la ligne de l'éternelle de la ligne de la ligne de la ligne de par les Canaries.
