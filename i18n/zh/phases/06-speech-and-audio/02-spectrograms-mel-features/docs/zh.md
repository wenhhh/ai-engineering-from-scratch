# 频谱图、梅尔刻度与音频特征(谱程,梅尔尺度和音频特征)

> 神经网络不擅长直接处理原始波形,频谱图更适合它们,梅尔频谱图则更进一步.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 01（音频基础）
**Time:** ~45 分钟

## 问题问题问题

一段10秒 16kHz的音频包含16万个浮点,都在`[-1, 1]`内,与狗叫或单词猫标签几乎没有相关性.原始波形包含信息,但这种形式不容易于模型提取.

频谱图 (频谱图) 解决了这个问题:它缩小了人类感知忽略的时间细节 (微秒级动),保留了感知关注的结构 (在约1025ms的时间窗户内,哪些频率具有更高的能量) 

梅尔频谱图 (Mel Spectrogram) 进一步――人类对音频的感知呈数关系:100 Hz 与 200 Hz 听力距离,与1000 Hz 和 2000 Hz 相同――梅尔刻度根据此变化频率轴――从2010年到2026年,梅尔刻度频谱图一直是语音机学习最重要的单项特征――

## 概念:概念

![从波形到 STFT、梅尔频谱图再到 MFCC 的处理层次](../assets/mel-features.svg)

**短时傅里叶变换（Short-Time Fourier Transform，STFT）。**将波形切成重叠 (典型设置:25 ms窗,10 ms 移,在16 kHz 下即400 / 160 个采样点) .`(n_frames, n_freq_bins)`频谱图.

**对数幅度（Log-Magnitude）。**原始幅度跨越56个数量级.`log(|X| + 1e-6)`或`20 * log10(|X|)`压缩动态范围――所有生产流线都使用数幅而不是原始幅度――

**梅尔刻度（Mel Scale）。**以Hz为单位频率`f`通过$m = 2595 \cdot \log_{10}(1 + f / 700)$映射为梅尔值`m`△1 kHz 以下近似线性,以上近似对数量──覆盖 08 kHz 的 80 个梅尔频率桶是自动语音识别的标准输入.

**梅尔滤波器组（Mel Filterbank）。**在梅尔刻度等间隔排列的一组三角波器──每波器是相邻的FFT频率桶的加权和──STFT幅与波器组矩阵相乘,一次矩阵乘法就得到梅尔频谱图──

**对数梅尔频谱图（Log-Mel Spectrogram）。** `log(mel_spec + 1e-10)`△它是Whisper、Parakeet 和 SeamlessM4T的输入,也是2026年通用音频前端.

**梅尔频率倒谱系数（Mel-Frequency Cepstral Coefficients，MFCC）。**对于数量频谱图做做II 型离散余弦变换 (Discret Cosine Transform,DCT),保留前13个系数,以去相关并进一步缩小.直到大约2015年,它一直占主导地位,直接处理数量特征的卷积神经网络 (Convolutional Neural Network,CNN) 和变压器 (Transformer 赶上来.

**分辨率取舍（Resolution Trade）。**频率分辨率越高,时间分辨率越低.

```figure
spectrogram-window
```

## 动手实现(建立它)

### 第1步:对波形分(第一步:形波形)

```python
def frame(signal, frame_len, hop):
    n = 1 + (len(signal) - frame_len) // hop
    return [signal[i * hop : i * hop + frame_len] for i in range(n)]
```

一段10秒 16kHz的音频在`frame_len=400, hop=160`时会产生998个──

### 第2步:汉窗 (步骤2:汉窗)

```python
import math

def hann(N):
    return [0.5 * (1 - math.cos(2 * math.pi * n / (N - 1))) for n in range(N)]
```

在FFT前进元素相乘,消除在非零端点截断造成的频谱泄漏 (Spectal Leakage) 

### 第3步:STFT幅度(步骤3:STFT大小)

```python
def stft_magnitude(signal, frame_len=400, hop=160):
    win = hann(frame_len)
    frames = frame(signal, frame_len, hop)
    return [magnitudes(dft([w * s for w, s in zip(win, f)])) for f in frames]
```

生产环境使用`torch.stft`或`librosa.stft`循环用于教学,在`code/main.py`中处理短音频――

### 第4步:梅尔波器组(步骤4:梅尔波器组)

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

当 当`n_fft=400`时,覆盖08kHz的80个梅尔频率桶形成`(80, 201)`矩阵――将`(n_frames, 201)`转换的 STFT 幅矩阵乘以它的转换,得到`(n_frames, 80)`现在,我们在车上.

### 第五步:对数量特征 (第五步: log-mel)

```python
def log_mel(mel_spec, eps=1e-10):
    return [[math.log(max(v, eps)) for v in frame] for frame in mel_spec]
```

常见替代方式包括`librosa.power_to_db`(与参考值归纳的分贝相比) 和`10 * log10(power + eps)`语 使用更复杂的切断加归化流程,参见其`log_mel_spectrogram`,我知道.

### 第6步:MFCC(第6步:MFCC)

```python
def dct_ii(x, n_coeffs):
    N = len(x)
    return [
        sum(x[n] * math.cos(math.pi * k * (2 * n + 1) / (2 * N)) for n in range(N))
        for k in range(n_coeffs)
    ]
```

对于每一个对数的特征执行DCT,保留前13系数,得到MFCC矩阵.

## 实际应用 (使用它)

2026 年技术:

| 任务 | 特征 |
|------|----------|
| ASR（Whisper、Parakeet、SeamlessM4T） | 80 维对数梅尔特征，帧移 10 ms，窗长 25 ms |
| 文本转语音（Text-to-Speech，TTS）声学模型（VITS、F5-TTS、Kokoro） | 80 维梅尔特征，帧移 5–12 ms，以精细控制时序 |
| 音频分类（AST、PANNs、BEATs） | 128 维对数梅尔特征，帧移 10 ms |
| 说话人嵌入（ECAPA-TDNN、WavLM） | 80 维对数梅尔特征，或原始波形自监督学习（Self-Supervised Learning，SSL） |
| 音乐（MusicGen、Stable Audio 2） | EnCodec 离散词元（不是梅尔特征） |
| 关键词检测 | 面向微型设备的 40 维 MFCC |

经验法则:**只要不是处理音乐，就先用 80 维对数梅尔特征。**采用其他配置需要提供证据.

## 2026年仍将进入生产问题 (陷在2026年仍将出现)

- **梅尔维数不匹配。**训练用80维,推理用128维,会静默失败――两端都记录特征形状――
- **上游采样率不匹配。**根据数据显示,在数据库中,
- **分贝与对数混淆。**语 要求对数码特征,而不是分贝梅特征――某些拥抱面孔 流水线会自动检测,自定义代码不会――
- **归一化漂移。**训练时逐语句归结,推理时却使用全局归结.
- **填充导致泄漏。**在音频末尾补零,会使尾部产生平坦频谱──应使用对称填充或复制填充──

## 交付成果(发送它)

保存为`outputs/skill-feature-extractor.md` 对于给定目标模型选择特征类型,数量,长度和移动以及归结方式.

## 练习(练习)

1. **简单。**运行`code/main.py`△它合成扫频信号(频率从200 → 4000 Hz),并打印每最大值所在的梅尔频率桶──可选绘图,确认结果与扫频一致──
2. **中等。**将`n_mels`设为`{40, 80, 128}`将`frame_len`设为`{200, 400, 800}`时间轴测量峰值带宽 什么组合能最好辨别频频信号?
3. **困难。**实现`power_to_db`根据"中文网"的数据,在AudioMNIST上使用小型CNN 分类器比较三种输入的ASR准确率:`ref=max`报告前一准确率――

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Davis、Mermelstein（1980）：单音节词识别的参数表示比较](https://ieeexplore.ieee.org/document/1163420)们的们
- [Stevens、Volkmann、Newman（1937）：测量音高心理量值的刻度](https://pubs.aip.org/asa/jasa/article-abstract/8/3/185/735757/)们的故事
- [OpenAI：Whisper 源码中的 log_mel_spectrogram](https://github.com/openai/whisper/blob/main/whisper/audio.py)阅读参考实现.
- [librosa 特征提取文档](https://librosa.org/doc/latest/api/feature.html)其他:`mfcc`,我知道.`melspectrogram`以及移动和窗函数的参考.
- [NVIDIA NeMo：音频预处理](https://docs.nvidia.com/deeplearning/nemo/user-guide/docs/en/main/asr/asr_all.html#featurizers)面向鱼和加拿大鱼 模型的生产级流水线
