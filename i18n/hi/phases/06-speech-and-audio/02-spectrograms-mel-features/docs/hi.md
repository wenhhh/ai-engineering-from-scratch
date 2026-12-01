# 频谱图、梅尔刻度与音频特征(स्पेक्ट्रोग्राम, मेल स्केल और ऑडियो फीचर्स)

> न्यूरियल नेटवर्क मूल तरंगों को सीधे संसाधित करने में माहिर नहीं है, आवृत्ति चित्र अधिक अनुकूल हैं, मेर आवृत्ति चित्र अधिक आगे हैं। 2026 के प्रत्येक स्वचालित भाषा पहचान, पाठ परिवर्तन और ध्वनि वर्गीकरण प्रणाली, सफलता इस पूर्व-संसाधित चयन पर निर्भर करती है।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 01（音频基础）
**Time:** ~45 分钟

## 问题(प्रश्न)

एक 10 सेकंड 16 kHz के ध्वनी में 160,000                                                                                                                                                                                                                                                         `[-1, 1]`इन, के साथ लगभग कोई संबंध नहीं है। मूल तरंगों में जानकारी होती है, लेकिन यह प्रारूप मॉडल के लिए आसान नहीं है।

频谱图 (Spectrogram) ने इस समस्या को हल कियाः यह मानव संवेदना को अनदेखा करने के समय के विवरण को संपीड़ित करता है (microsekundary) 动), संवेदनात्मक चिंता के ढांचे को बनाए रखता है (~ 1025 ms के समय के खिड़की के भीतर, कौन सी आवृत्ति अधिक ऊर्जा के साथ है) 

梅尔频谱图 (Mel Spectrogram) आगे  मानव के लिए ध्वनि के उच्चतम से संबंधित संज्ञानात्मक संख्यात्मक संबंधः 100 हर्ट्ज और 200 हर्ट्ज  ध्वनि दूरी, 1000 हर्ट्ज और 2000 हर्ट्ज के बराबर 梅尔刻度 इस परिवर्तन आवृत्ति轴 के अनुसार . 2010 से 2026 तक, मे尔刻度频谱图 हमेशा से ही एक महत्वपूर्ण विशेषता रही है।

## 概念(कन्सेप्ट)

![从波形到 STFT、梅尔频谱图再到 MFCC 的处理层次](../assets/mel-features.svg)

**短时傅里叶变换（Short-Time Fourier Transform，STFT）。**                                                                                                                                                                                                                                                              `(n_frames, n_freq_bins)`                                                                                                                                                                                                                                                              

**对数幅度（Log-Magnitude）。**मूल आयाम 56 个数级跨越`log(|X| + 1e-6)`या `20 * log10(|X|)`压缩动态范围── सभी उत्पादन प्रवाह जल लाइनों का उपयोग मूल आयाम के बजाय संख्यात्मक आयाम के लिए किया जाता है──

**梅尔刻度（Mel Scale）。**以 हर्ट्ज़ के रूप में आवृत्ति`f`   के माध्यम से $m = 2595 \cdot \log_{10}(1 + f / 700)$映射为梅尔值 `m`∼1 kHz निम्न निकटता,以上 निकटता से संख्या ∼80 8 kHz का 80  मेल आवृत्ति बैरल स्वचालित भाषा पहचान (Automatic Speech Recognition,ASR) का मानक प्रविष्टि है।

**梅尔滤波器组（Mel Filterbank）。**मेल 波器在梅尔刻度上等间隔排列的一组三角波器── प्रत्येक 波器是相邻的 FFT 频率桶的加权和──STFT 幅与波器组矩阵相乘,一次矩阵乘法就得到梅尔频谱图──

**对数梅尔频谱图（Log-Mel Spectrogram）。** `log(mel_spec + 1e-10)` यह है Whisper、Parakeet 和 SeamlessM4T का输入, यह भी 2026 साल के लिए आम इस्तेमाल में आया है

**梅尔频率倒谱系数（Mel-Frequency Cepstral Coefficients，MFCC）。**                                                                                                                                                                                                                                                              

**分辨率取舍（Resolution Trade）。**एफएफटी 越长, आवृत्ति分辨率越高,但时间分辨率越低──音频机器学习默认采用25 ms / 10 ms;音乐用50 ms / 12.5 ms;瞬态检测(鼓点、爆破音) 5 ms / 2 ms──

```figure
spectrogram-window
```

## 动手实现(यह निर्माण)

### 第 1 步:对波形分(चरण 1: तरंग के रूप को फ्रेम)

```python
def frame(signal, frame_len, hop):
    n = 1 + (len(signal) - frame_len) // hop
    return [signal[i * hop : i * hop + frame_len] for i in range(n)]
```

एक भाग 10 सेकंड 16 kHz के ध्वनि आवृत्ति में`frame_len=400, hop=160`时会产生 998 ──

### 第 2 步:हैन 窗(चरण 2:हैन खिड़की)

```python
import math

def hann(N):
    return [0.5 * (1 - math.cos(2 * math.pi * n / (N - 1))) for n in range(N)]
```

FFT में पूर्व-प्रती-पर-पर तत्व चरणों में, गैर-零端 बिंदु कटौती में उत्पन्न होने वाले प्रवृत्तिक रिसाव को समाप्त करना

### 第 3 步:STFT 幅度(चरण 3: STFT परिमाण)

```python
def stft_magnitude(signal, frame_len=400, hop=160):
    win = hann(frame_len)
    frames = frame(signal, frame_len, hop)
    return [magnitudes(dft([w * s for w, s in zip(win, f)])) for f in frames]
```

生产环境 उपयोग `torch.stft`या `librosa.stft`(निम्न स्तर पर एफएफटी एवं वेटरमेटिंग का उपयोग किया जाता है)`code/main.py`中处理短音频──

### 第 4 步: मेल波器组(स्टेप 4: मेल फिल्टरबैंक)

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

`n_fft=400`时, 08 kHz के 80 मेल आवृत्ति बैरल का गठन `(80, 201)`矩阵――将 `(n_frames, 201)`STFT 幅矩阵 गुणा इसके परिवर्तन, प्राप्त `(n_frames, 80)`मेर चक्रीयता चित्र

### 第5 步:对数梅尔特征(步 5: लॉग-मेल)

```python
def log_mel(mel_spec, eps=1e-10):
    return [[math.log(max(v, eps)) for v in frame] for frame in mel_spec]
```

常见替代方式包括 `librosa.power_to_db`(संदर्भ मूल्य में एकीकरण के लिए तुलनात्मक रूप से)`10 * log10(power + eps)` चुप्पी प्रयोग अधिक जटिल काटना और एकीकरण प्रक्रिया, इसे देखें `log_mel_spectrogram`

### 第 6 步:एमएफसीसी(चरण 6: एमएफसीसी)

```python
def dct_ii(x, n_coeffs):
    N = len(x)
    return [
        sum(x[n] * math.cos(math.pi * k * (2 * n + 1) / (2 * N)) for n in range(N))
        for k in range(n_coeffs)
    ]
```

प्रत्येक संख्यात्मक विशेषता के लिए डीसीटी निष्पादित करने के लिए, पहले 13系 को बनाए रखा जाता है, जिसे एमएफसीसी मैट्रिक्स द्वारा प्राप्त किया जाता है।

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

| 任务 | 特征 |
|------|----------|
| ASR（Whisper、Parakeet、SeamlessM4T） | 80 维对数梅尔特征，帧移 10 ms，窗长 25 ms |
| 文本转语音（Text-to-Speech，TTS）声学模型（VITS、F5-TTS、Kokoro） | 80 维梅尔特征，帧移 5–12 ms，以精细控制时序 |
| 音频分类（AST、PANNs、BEATs） | 128 维对数梅尔特征，帧移 10 ms |
| 说话人嵌入（ECAPA-TDNN、WavLM） | 80 维对数梅尔特征，或原始波形自监督学习（Self-Supervised Learning，SSL） |
| 音乐（MusicGen、Stable Audio 2） | EnCodec 离散词元（不是梅尔特征） |
| 关键词检测 | 面向微型设备的 40 维 MFCC |

经验法则:**只要不是处理音乐，就先用 80 维对数梅尔特征。** अन्य संरचनाओं का उपयोग करके साक्ष्य प्रदान करने की आवश्यकता है

## 2026 साल में उत्पादन में समस्याएं आएंगी (जिसमें 2026 में भी समस्याएं आएंगी)

- **梅尔维数不匹配。** 80 维 के साथ अभ्यास करें, 128 维 के साथ विचार करें,                                                                                                                                                                                                                                                      
- **上游采样率不匹配。**22.05 kHz नीचे गणना की मेल विशेषताएं 16 kHz नीचे भिन्न हैं।
- **分贝与对数混淆。**चुप्पी  मांगें संख्यात्मक विशेषताएं, अलग अलग विशेषताएं  कुछ गले लगाना 流水线会自动检测,自定义代码不会──
- **归一化漂移。**训练时逐语句归结,推理时却使用全局归结.
- **填充导致泄漏。**                                                                                                                                                                                                                                                              

## 交付成果(जहाज यह)

保存为 `outputs/skill-feature-extractor.md` इस कौशल को विशिष्ट लक्ष्य मॉडल के लिए विशेषता प्रकार, मेल्विंथ,  लम्बाई और  स्थानांतरण तथा एकीकरण विधि का चयन करने के लिए 

## 练习(अनुশীলन)

1. **简单。**运行 `code/main.py` यह संश्लेषित साउथ频信号(आकृति से 200 → 4000 हर्ट्ज), और प्रति अधिकतम मूल्य स्थित मेल आवृत्ति桶── को छपकर चित्रित किया जा सकता है, पुष्टि परिणाम साउथ频 से मेल खाती──
2. **中等。**`n_mels`设为 `{40, 80, 128}`,将 `frame_len`设为 `{200, 400, 800}`, पुनःप्रवाह करें। समय के साथ-साथ शिखर के साथ-साथ किस प्रकार के संयुग्मन को सबसे अधिक बार संकेतों को पहचानने में सक्षम बनाया जाता है?
3. **困难。**实现 `power_to_db`, AudioMNIST पर छोटे सीएनएन 分类器 तुलना तीन प्रकार के इनपुट का एएसआर 准确率:`ref=max`                                                                                                                                                                                                                                                              

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Davis、Mermelstein（1980）：单音节词识别的参数表示比较](https://ieeexplore.ieee.org/document/1163420):MFCC 论文──
- [Stevens、Volkmann、Newman（1937）：测量音高心理量值的刻度](https://pubs.aip.org/asa/jasa/article-abstract/8/3/185/735757/): मेल्刻度的原始论文
- [OpenAI：Whisper 源码中的 log_mel_spectrogram](https://github.com/openai/whisper/blob/main/whisper/audio.py):阅读参考实现。
- [librosa 特征提取文档](https://librosa.org/doc/latest/api/feature.html):`mfcc``melspectrogram`तथा 移和窗函数 के संदर्भ में
- [NVIDIA NeMo：音频预处理](https://docs.nvidia.com/deeplearning/nemo/user-guide/docs/en/main/asr/asr_all.html#featurizers):面向 परकीट 和 कॅनरी 模型的生产级流水线──
