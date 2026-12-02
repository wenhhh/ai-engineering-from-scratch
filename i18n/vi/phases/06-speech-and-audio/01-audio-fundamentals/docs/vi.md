# 音频基础:波形、采样与里叶变换(Audio Fundamentals  Tần hình, Phân mẫu, Fourier Transform)

> Hình dạng là tín hiệu nguyên thủy, hình dạng biểu hiện là hình thức, đặc điểm là hình thức phù hợp với học máy.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1 · 06（向量与矩阵），阶段 1 · 14（概率分布）
**Time:** ~45 分钟

## 问题(Vấn đề)

麦克风产生声压随时间变化的信号,网络神经接收却是张量――两者之间有一整套约定,违约定会造成不易察觉的错误:模型训练正常,词错率,WER) 翻倍;文本转语音,文字转语音,TTS) 输出声;声音克隆系统记住麦克风而不是说话人――

Mỗi sai lầm trong hệ thống tiếng nói đều có thể được tìm thấy trong ba vấn đề:

1. Tỷ lệ lấy mẫu trong việc ghi dữ liệu là bao nhiêu, mô hình yêu cầu tỷ lệ lấy mẫu gì?
2. Có sự lộn xộn nào không?
3. Bạn đang làm gì là biểu hiện mẫu nguyên thủy hay biểu hiện thường xuyên?

Để giải quyết những vấn đề này, phần còn lại của giai đoạn 6 sẽ dễ dàng xử lý.

## 概念(The Concept)

![波形、采样、离散傅里叶变换和频率桶的可视化](../assets/audio-fundamentals.svg)

**波形（Waveform）。**取值在 `[-1.0, 1.0]`Các phân tích của một chiều nổi điểm, lấy lấy số lượng đầu tiên chỉ số.`t = n / sr`❖ 16 kHz 下 10 秒音频 chứa 160.000 个浮点数──

**采样率（Sampling Rate，sr）。**Số điểm lấy mẫu mỗi giây.

| 采样率 | 用途 |
|------|-----|
| 8 kHz | 电话、旧式网络语音。4 kHz 的奈奎斯特频率会损失辅音信息，不宜用于自动语音识别（Automatic Speech Recognition，ASR）。 |
| 16 kHz | ASR 标准。Whisper、Parakeet、SeamlessM4T v2 都接收 16 kHz 音频。 |
| 22.05 kHz | 较早的 TTS 模型的声码器训练。 |
| 24 kHz | 现代 TTS（Kokoro、F5-TTS、xTTS v2）。 |
| 44.1 kHz | CD 音频、音乐。 |
| 48 kHz | 电影、专业音频、高保真 TTS（VALL-E 2、NaturalSpeech 3）。 |

**奈奎斯特–香农采样定理（Nyquist-Shannon）。**采样率为`sr`时, có thể không khác biệt nghĩa là cao nhất `sr/2`                                                                                                                                                                                                                                                              `sr/2`边界 được gọi là *奈奎斯特频率 (Nýquist频率) *──高于它的能量会发生*混叠 (混叠)  (Aliasing) *, gấp xuống thấp hơn tần số并污染信号──降采样前务必低通波──

**位深（Bit Depth）。**16 位脉冲编码调制(Pulse-Code Modulation,PCM; có符号 int16, phạm vi ±32,767) là một dạng chuyển đổi thông thường.`soundfile`等库读取 int16, nhưng向用户提供 `[-1, 1]`范围的浮动32 数组──

**傅里叶变换（Fourier Transform）。**Bất kỳ tín hiệu nào đều có tần số khác nhau.`N`个采样点计算 `N`个复数系数, mỗi tần số桶 đối với một.`bin k`đối với tần suất`k · sr / N`Hz──模长表示该频率的幅度,角度表示相位──

**快速傅里叶变换（Fast Fourier Transform，FFT）。**Khi đó`N`为 2 的时, được sử dụng để tính toán DFT `O(N log N)`算法── tất cả các tầng dưới của bộ âm thanh đều sử dụng FFT── ở 16 kHz 下, cho 1024 điểm lấy mẫu làm FFT, có thể được bao phủ 512桶 tần số có sẵn của 08 kHz, độ phân giải là 15.6 Hz──

**分帧与加窗（Framing + Window）。**Không đối với toàn段音频 làm một lần FFT, mà là cắt成重叠的**(通常长25 ms、移10 ms),每乘以窗函数(Hann、Hamming) 消除边缘不连续,再分别做 FFT──这就是短时里叶变换(Short-Time Fourier Transform,STFT)。第02 课从这里继续──

```figure
mel-scale
```

## 动手实现(Construit It)

### 第 1 步:读取音频并绘制波形(Bước 1: đọc một clip và vẽ hình dạng sóng)

`code/main.py` chỉ sử dụng tiêu chuẩn `wave`模块,让演示不依赖外部库――生产环境会使用 `soundfile`Hoặc`torchaudio.load`(两者都回归 `(waveform, sr)`元组:

```python
import soundfile as sf
waveform, sr = sf.read("clip.wav", dtype="float32")  # shape (T,), sr=int
```

### 第 2 步: từ cơ bản原理合成正弦波(Bước 2: tổng hợp một sóng âm từ nguyên tắc đầu tiên)

```python
import math

def sine(freq_hz, sr, seconds, amp=0.5):
    n = int(sr * seconds)
    return [amp * math.sin(2 * math.pi * freq_hz * i / sr) for i in range(n)]
```

16 kHz 采样率持续 1 秒的 440 Hz 正弦波(标准音 A) chứa 16.000 个浮点数――使用 `wave.open(..., "wb")`,以16位 PCM 编码写入;;

### 第 3 步:手工计算 DFT(Bước 3: tính toán DFT bằng tay)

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

复杂度为 `O(N²)`, dùng`N=256`验证正确性尚可, nhưng không phù hợp với thực音频──实际代码调用 `numpy.fft.rfft`Hoặc`torch.fft.rfft`

### 第 4 步: tìm ra chủ频(Bước 4: tìm tần số thống trị)

幅度峰值索引 `k_star`đối với tần suất`k_star * sr / N`◊ Đối với 440 Hz 正弦波运行时, đỉnh giá trị nên xuất hiện trong tủ tần số `440 * N / sr`

### 第 5 步:演示混叠(Bước 5: chứng minh tên gọi)

Sử dụng 10 kHz 采采率采集 7 kHz 正弦波(奈奎斯特频率 = 5 kHz) ・7 kHz 音调高于奈奎斯特频率,会折叠至`10 − 7 = 3 kHz`,FFT 峰值 xuất hiện ở 3 kHz. Đây là biểu diễn hỗn hợp cổ điển, cũng giải thích tại sao mỗi mô hình chuyển đổi máy tính (Digital-to-Analog Converter,DAC) và mô hình chuyển đổi máy tính (Analog-to-Digital Converter,ADC) đều có hình dạng tường thấp.

## 实际应用( Sử dụng nó)

2026 năm thực tế giao hàng sẽ được sử dụng:

| 任务 | 库 | 原因 |
|------|---------|-----|
| 读写 WAV/FLAC/OGG | `soundfile`（libsndfile 封装） | 速度最快、稳定，返回 float32。 |
| 重采样 | `torchaudio.transforms.Resample` 或 `librosa.resample` | 内置正确的抗混叠处理。 |
| STFT / 梅尔特征 | `torchaudio` 或 `librosa` | 适合 GPU，属于 PyTorch 生态。 |
| 实时流处理 | `sounddevice` 或 `pyaudio` | 跨平台 PortAudio 绑定。 |
| 检查文件 | `ffprobe` 或 `soxi` | 命令行工具，速度快，可报告采样率、声道数和编解码器。 |

决策原则:**先匹配采样率，再匹配其他条件**❖ Nhầm  yêu cầu 16 kHz、单声道、float32──传入 44.1 kHz 立体声音频, sinh ra không cần phải gặp gỡ trông giống như mô hình故障──

## 交付成果(Ship It)

保存为 `outputs/skill-audio-loader.md`◊ kỹ năng này giúp kiểm tra âm thanh vào có phù hợp với yêu cầu mô hình và không phù hợp khi đúng

## 练习(Các bài tập)

1. **简单。**以 16 kHz 合成 1 giây 220 Hz + 440 Hz + 880 Hz 混合音频──运行 DFT, xác nhận dự kiến tần số桶 xuất hiện ba đỉnh──
2. **中等。**以 48 kHz 录制一段 3 秒的人声 WAV──使用 `torchaudio.transforms.Resample`(带抗混叠)降采样至16 kHz,再用朴素抽取(每三个采样点取一个)降至16 kHz──分别进行FFT──混叠出现在哪里?
3. **困难。** chỉ sử dụng `math`和第3 步的 DFT,从零构建 STFT──长 400,移 160,使用 Hann 窗──用 `matplotlib.pyplot.imshow`图画幅度, đây là bức tranh của lớp 2.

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

## 延伸阅读(Vì tiếp tục đọc)

- [Shannon（1949）：噪声存在时的通信](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf): 采样定理的理论来源论文: 采样定理的理论来源论文: 采样定理的理论来源论文:
- [Smith：《科学家与工程师数字信号处理指南》](https://www.dspguide.com/ch8.htm): miễn phí, giáo dục DSP cổ điển
- [librosa 文档：音频入门](https://librosa.org/doc/latest/auto_tutorials/index.html):包含代码的实践教程──
- [Heinrich Kuttruff：《室内声学》第 6 版](https://www.taylorfrancis.com/books/mono/10.1201/9781315372150/room-acoustics-heinrich-kuttruff)Đọc: giải thích vì sao không phải là một cuốn sách tham khảo của làn sóng âm thanh chính xác.
- [Steve Eddins：FFT 解读笔记](https://blogs.mathworks.com/steve/2020/03/30/fft-spectrum-and-spectral-densities/)Đánh giá của dòng tần số:
