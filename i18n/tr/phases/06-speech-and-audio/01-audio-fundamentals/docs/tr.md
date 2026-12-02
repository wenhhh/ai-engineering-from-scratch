# 音频基础:波形、采样与里叶变换(Audio Fundamentals  Waveforms, Sampling, Fourier Transform)

> 波形是原始信号,频谱图是表示形式,梅尔特征是适合机器学习的形式――现代自动语音识别和文本转语音流水线都经过这些层次,第一步是理解采样与里叶变化――

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1 · 06（向量与矩阵），阶段 1 · 14（概率分布）
**Time:** ~45 分钟

## 问题(Problem)

麦克风产生声压随时变化的信号,神经网络接收却是张量―― ikisi arasında bir bütün ayar vardır, 违约会导致不易察觉的错误:模型训练正常,词错率,WER) 翻倍;文本转语音,文本转语音,TTS) 输出声;声音克隆系统记住麦克风而不是说话人――

语音系统中的每一个错误都追溯到三个问题之一:

1. Veriler kaydedilirken nasıl bir örnekleme oranı vardır?
2. - Sinyal karışıklık mı?
3. İşleminiz orijinal örnek noktası mı yoksa frekans noktası mı?

Bu sorunları çözmek için, aşama 6'nın geri kalanı kolayca işlenir.

## 概念(Konsep)

![波形、采样、离散傅里叶变换和频率桶的可视化](../assets/audio-fundamentals.svg)

**波形（Waveform）。**取值在 `[-1.0, 1.0]`Birinci seviye birimleri, örneklemeler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler için birimler içinimler`t = n / sr`❖ 16 kHz 下的 10 秒音频包含 160,000 个浮点数──

**采样率（Sampling Rate，sr）。**Her saniye için örnek noktası sayısı──2026 yılın adet üzre örnekleme oranı:

| 采样率 | 用途 |
|------|-----|
| 8 kHz | 电话、旧式网络语音。4 kHz 的奈奎斯特频率会损失辅音信息，不宜用于自动语音识别（Automatic Speech Recognition，ASR）。 |
| 16 kHz | ASR 标准。Whisper、Parakeet、SeamlessM4T v2 都接收 16 kHz 音频。 |
| 22.05 kHz | 较早的 TTS 模型的声码器训练。 |
| 24 kHz | 现代 TTS（Kokoro、F5-TTS、xTTS v2）。 |
| 44.1 kHz | CD 音频、音乐。 |
| 48 kHz | 电影、专业音频、高保真 TTS（VALL-E 2、NaturalSpeech 3）。 |

**奈奎斯特–香农采样定理（Nyquist-Shannon）。**采样率为`sr`时,可以无歧义地表示最高 `sr/2`Çevreyi sıklıkla kullanmak.`sr/2`边界称为*奈奎斯特频率(Nyquist Frequency) *。高于它的能量会发生*混叠(Aliasing)*,折叠到较低频率并污染信号──降采前务必低通波──

**位深（Bit Depth）。**16 位脉冲编码调制(Pulse-Code Modulation,PCM;有符号 int16,范围 ±32,767) is通用交换格式──音乐使用 24 位,内部数字信号处理(Digital Signal Processing,DSP) 位浮点数──`soundfile`İnterneti okuyacak ama kullanıcılara verilecek.`[-1, 1]`范围的浮动32 数组──

**傅里叶变换（Fourier Transform）。**任何有限信号都是不同频率正弦波的叠加──离散里叶变换(Discret Fourier Transform,DFT) 针对 `N`个采样点计算 `N`个复数系数, her frekanslı bir kemer bir 个应一个──`bin k`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `k · sr / N`Hz──模长表示该频率的幅度,角度表示相位──

**快速傅里叶变换（Fast Fourier Transform，FFT）。**- Evet .`N`DFT'yi hesaplamak için 2 时,`O(N log N)`Algoritme. Tüm ses kütüphanelerinin alt katı seviyeleri FFT kullanıyor. 16 kHz'de 1024 tane örnekleme noktasına FFT yaparak, 08 kHz'de 512 tane kullanılabilir frekanslı kutuyu kaplayabilirsiniz.

**分帧与加窗（Framing + Window）。**Bu yüzden, bu kısımdaki kısımlar, bir kez FFT yapmayı, bir kez FFT yapmayı değil, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı değil, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez FFT yapmayı, bir kez yapmayı, bir kez yapmayı, bir kez yapmayı, bir kez yapmayı, bir kez yapmayı, bir kez yapmayı, bir kez yapmayı, bir kez yapmayı, bir kez yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı, yapmayı,

```figure
mel-scale
```

## 动手实现(Build It)

### 第 1 步:读取音频并绘制波形(Adım 1: bir klip okuyun ve dalga şeklini çizin)

`code/main.py`仅使用标准库的 `wave`模块,让演示不依赖外部库――生产环境会使用 `soundfile`Ya da`torchaudio.load`(两者都回归)`(waveform, sr)`元组):

```python
import soundfile as sf
waveform, sr = sf.read("clip.wav", dtype="float32")  # shape (T,), sr=int
```

### 第 2 步: from basic原理合成正弦波 (Base 2: Sinüs dalgasını ilk ilkelerden sentez edin)

```python
import math

def sine(freq_hz, sr, seconds, amp=0.5):
    n = int(sr * seconds)
    return [amp * math.sin(2 * math.pi * freq_hz * i / sr) for i in range(n)]
```

16 kHz 采样率下持续 1 秒的 440 Hz 正弦波(标准音 A) içerir 16.000 个浮点数──使用 `wave.open(..., "wb")`, 16 kişilik PCM kod yazısı

### 第 3 步:手工计算 DFT(Adım 3: DFT'yi el ile hesaplayın)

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

复杂度为 `O(N²)`, `N=256`验证正确性尚可,但不适合真实音频──实际代码调用 `numpy.fft.rfft`Ya da`torch.fft.rfft`- Evet.

### 第 4 步:找出主频(Adım 4: baskın frekansı bul)

幅度峰值索引 `k_star`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `k_star * sr / N`◊ 440 Hz normal dalga çalışması sırasında, zirve değerleri frekans çubuklarında ortaya çıkmalıdır `440 * N / sr`- Evet.

### 第 5 步:演示混叠(Adım 5: isim değiştirmeyi göster)

10 kHz 采采率采集 7 kHz 正弦波(奈奎斯特频率 = 5 kHz) ・7 kHz 音调高于奈奎斯特频率,会折叠至`10 − 7 = 3 kHz`,FFT 峰 değeri 3 kHz'de ortaya çıkar. Bu klasik bir karışım gösterisi. Ayrıca neden her bir sayı modülü dönüştürücü (Digital-to-Analog Converter,DAC) ve sayı modülü dönüştürücü (Analog-to-Digital Converter,ADC) hepsi  Wall-style low通波器) olduğunu açıkladı.

## 实际应用(Use It)

2026 yılında gerçek teslimat için kullanılan teknikler:

| 任务 | 库 | 原因 |
|------|---------|-----|
| 读写 WAV/FLAC/OGG | `soundfile`（libsndfile 封装） | 速度最快、稳定，返回 float32。 |
| 重采样 | `torchaudio.transforms.Resample` 或 `librosa.resample` | 内置正确的抗混叠处理。 |
| STFT / 梅尔特征 | `torchaudio` 或 `librosa` | 适合 GPU，属于 PyTorch 生态。 |
| 实时流处理 | `sounddevice` 或 `pyaudio` | 跨平台 PortAudio 绑定。 |
| 检查文件 | `ffprobe` 或 `soxi` | 命令行工具，速度快，可报告采样率、声道数和编解码器。 |

决策原則:**先匹配采样率，再匹配其他条件**── Susmak  16 kHz ‖单声道、float32──传入 44.1 kHz 立体声音频, oluşurken hiçbir ihtiyaç duymadan karşılaşmak oluşur.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-audio-loader.md`◊ Bu beceri, sesli girişlerin aşağıdaki model gereksinimlerine uygun olup olmadığını ve uygun olmadığında doğru şekilde tekrar yapıldığını kontrol etmenize yardımcı olur.

## 练习(Eğitimler)

1. **简单。**16 kHz 合成 1 saniyede 220 Hz + 440 Hz + 880 Hz 混合音频──运行 DFT,预期频率桶 üzerinde üç zirve değerinin ortaya çıktığını doğrula
2. **中等。**以 48 kHz 录制一段 3 秒的人声 WAV──使用 `torchaudio.transforms.Resample`(带抗混叠)降采样至16 kHz,再用朴素抽取(每三个采样点取一个)降低至16 kHz──分别进行FFT──混叠现出哪里?
3. **困难。**Sadece kullanmak`math`Hızlı ve hızlı bir şekilde hareket etmek için, HAN 窗──用`matplotlib.pyplot.imshow`図幅, bu da 2. sınıfın frekans çizgisidir.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Shannon（1949）：噪声存在时的通信](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf): 采样定理的理论来源论文──
- [Smith：《科学家与工程师数字信号处理指南》](https://www.dspguide.com/ch8.htm)Bu yüzden, bu konuda çok şey öğrendim.
- [librosa 文档：音频入门](https://librosa.org/doc/latest/auto_tutorials/index.html):包含代码的实践教程──
- [Heinrich Kuttruff：《室内声学》第 6 版](https://www.taylorfrancis.com/books/mono/10.1201/9781315372150/room-acoustics-heinrich-kuttruff)Bu yüzden, bu kitapta, "Neden gerçek bir akım?"
- [Steve Eddins：FFT 解读笔记](https://blogs.mathworks.com/steve/2020/03/30/fft-spectrum-and-spectral-densities/)- 10 dakika sonra.
