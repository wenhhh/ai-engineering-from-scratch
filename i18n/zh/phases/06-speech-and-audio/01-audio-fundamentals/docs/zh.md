# 音频基础:波形、采样与里叶变换(音频基础 波形,样本,福利尔转换)

> 波形是原始信号,频谱图是表示形式,梅尔特征是适合机器学习的形式.现代自动语音识别和文本转语流水线都经历了这些层次,第一步是理解采样与里叶变化.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1 · 06（向量与矩阵），阶段 1 · 14（概率分布）
**Time:** ~45 分钟

## 问题问题问题

麦克风产生声压随时间变化的信号,神经网络接收却是张量――两者之间有一套约定,违约会导致不易察觉的错误:模型训练正常,词错率,WER) 翻倍;文本转语音,文字转语音,TTS) 输出声;声音克隆系统记住麦克风而不是说话人――

语音系统中的每一个错误都可以追溯到三个问题之一:

1. 数据录制时采样率是多少,模型要求采样率是多少?
2. 信号是否发生了混?
3. 你操作的是原始采样点还是频域表示?

弄清楚这些问题,阶段6的剩余内容就很容易处理.

## 概念:概念

![波形、采样、离散傅里叶变换和频率桶的可视化](../assets/audio-fundamentals.svg)

**波形（Waveform）。**取值在`[-1.0, 1.0]`换分钟时间除分量:`t = n / sr`◎16 kHz 下 10 秒音频含有 160,000 个浮点数──

**采样率（Sampling Rate，sr）。**每秒采样点数量──2026年常见采样率:

| 采样率 | 用途 |
|------|-----|
| 8 kHz | 电话、旧式网络语音。4 kHz 的奈奎斯特频率会损失辅音信息，不宜用于自动语音识别（Automatic Speech Recognition，ASR）。 |
| 16 kHz | ASR 标准。Whisper、Parakeet、SeamlessM4T v2 都接收 16 kHz 音频。 |
| 22.05 kHz | 较早的 TTS 模型的声码器训练。 |
| 24 kHz | 现代 TTS（Kokoro、F5-TTS、xTTS v2）。 |
| 44.1 kHz | CD 音频、音乐。 |
| 48 kHz | 电影、专业音频、高保真 TTS（VALL-E 2、NaturalSpeech 3）。 |

**奈奎斯特–香农采样定理（Nyquist-Shannon）。**采样率为`sr`时,可以无歧义地表示最高`sr/2`频率:`sr/2`边界称为*奈奎斯特频率 (NYQUIST频率) *──高于它的能量会发生*混叠 (混叠) ,折叠到较低频率并污染信号──降采前务必低通波──

**位深（Bit Depth）。**16位脉冲编码调制(脉冲码调制,PCM;有符号 int16,范围 ±32,767) 是通用交换格式──音乐使用 24位,内部数字信号处理(数字信号处理,DSP) 使用 32位浮点数──`soundfile`等库读取 int16,但向用户提供`[-1, 1]`范围的浮动32 数组――

**傅里叶变换（Fourier Transform）。**任何有限信号都是不同频率正弦波的叠加.`N`个样点计算`N`个复数系数,每个频率桶对应一个.`bin k`对应频率`k · sr / N`模长表示该频率的幅度,角度表示相位.

**快速傅里叶变换（Fast Fourier Transform，FFT）。**当 当`N`为 2 的时,用于计算DFT 的`O(N log N)`算法──所有音频库底层都使用FFT──在16kHz下,对1024个采样点进行FFT,可覆盖08kHz的512个可用频率桶,分辨率为15.6Hz──

**分帧与加窗（Framing + Window）。**不对整段音频做一次FFT,而是切成重叠的**(通常长25 ms、移10 ms),每乘以窗函数(Hann、Hamming) 消除边缘不连续,再分别做FFT──这就是短时里叶变换(短时间Fourier变换,STFT)。第02课从这里继续──

```figure
mel-scale
```

## 动手实现(建立它)

### 第1步:读取音频并绘制波形(第一步:阅读片段并绘制波形)

`code/main.py`仅使用标准库的`wave`模块,让演示不依赖外部库――生产环境会使用`soundfile`或`torchaudio.load`(两者都回来了)`(waveform, sr)`元组:

```python
import soundfile as sf
waveform, sr = sf.read("clip.wav", dtype="float32")  # shape (T,), sr=int
```

### 第2步:从基本原理合成正弦波 (步骤2:从第一原理合成一个弦波)

```python
import math

def sine(freq_hz, sr, seconds, amp=0.5):
    n = int(sr * seconds)
    return [amp * math.sin(2 * math.pi * freq_hz * i / sr) for i in range(n)]
```

采样率下持续1秒的440 Hz 正弦波(标准音 A) 包含16000个浮点数量──使用`wave.open(..., "wb")`编码写入16位PCM

### 第3步:手工计算 DFT(步骤3:手动计算 DFT)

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

复杂性为`O(N²)`用`N=256`验证正确性尚可,但不适合真实音频――实际代码调用 `numpy.fft.rfft`或`torch.fft.rfft`,我知道.

### 第4步:找出主频 (步4:找到主频)

幅度峰值索引`k_star`对应频率`k_star * sr / N`△对440 Hz 正弦波运行时,峰值应出现在频率桶中`440 * N / sr`,我知道.

### 第5步:演示混叠(第5步:展示名)

用10kHz采采采率采集7kHz 正弦波(奈奎斯特频率=5kHz) ・7kHz 音调高于奈奎斯特频率,会折叠到`10 − 7 = 3 kHz`FFT 峰值现在3kHz──这是经典的混叠演示,也解释了为什么每个数量转换器 (Digital-to-Analog Converter,DAC) 和模数转换器 (Analog-to-Digital Converter,ADC) 都配有壁式低通波器──

## 实际应用 (使用它)

实际交付将使用到2026年的技术:

| 任务 | 库 | 原因 |
|------|---------|-----|
| 读写 WAV/FLAC/OGG | `soundfile`（libsndfile 封装） | 速度最快、稳定，返回 float32。 |
| 重采样 | `torchaudio.transforms.Resample` 或 `librosa.resample` | 内置正确的抗混叠处理。 |
| STFT / 梅尔特征 | `torchaudio` 或 `librosa` | 适合 GPU，属于 PyTorch 生态。 |
| 实时流处理 | `sounddevice` 或 `pyaudio` | 跨平台 PortAudio 绑定。 |
| 检查文件 | `ffprobe` 或 `soxi` | 命令行工具，速度快，可报告采样率、声道数和编解码器。 |

决策原则:**先匹配采样率，再匹配其他条件**〔语〕要求16 kHz、单声道、浮动32──传入44.1 kHz立体声音频,产生无需输出见面看起来像模型故障──

## 交付成果(发送它)

保存为`outputs/skill-audio-loader.md`△该技能帮助检查频频输入是否符合下游模型要求,并不符合时正确重采样.

## 练习(练习)

1. **简单。**以16kHz 合成1秒的220Hz +440Hz +880Hz 混合音频――运行 DFT,确认预期频率桶出现三个峰值――
2. **中等。**以48kHz录制一段3秒的人声WAV──使用 `torchaudio.transforms.Resample`降采样到16kHz,再使用朴素抽取(每三个采样点取一个)降到16kHz──分别进行FFT──混叠现在出现在哪里?
3. **困难。**仅使用`math`和第3步的DFT,从零构建STFT──长400,移160,使用Hann窗──用`matplotlib.pyplot.imshow`绘制幅度,这是第02课的频谱图.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Shannon（1949）：噪声存在时的通信](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)采样定理的理论来源论文
- [Smith：《科学家与工程师数字信号处理指南》](https://www.dspguide.com/ch8.htm)免费的经典的DSP教材
- [librosa 文档：音频入门](https://librosa.org/doc/latest/auto_tutorials/index.html)包含代码的实践教程.
- [Heinrich Kuttruff：《室内声学》第 6 版](https://www.taylorfrancis.com/books/mono/10.1201/9781315372150/room-acoustics-heinrich-kuttruff)解释真实音频为什么不是纯正弦波的参考书.
- [Steve Eddins：FFT 解读笔记](https://blogs.mathworks.com/steve/2020/03/30/fft-spectrum-and-spectral-densities/)对于频率桶的直觉,
