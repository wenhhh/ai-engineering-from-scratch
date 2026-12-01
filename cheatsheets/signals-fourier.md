---
id: signals-fourier
title: 复数、傅里叶变换与信号处理
code: CN
subtitle: 复平面旋转、DFT 与 FFT、窗函数、采样、语谱图、梅尔滤波器组与 MFCC。附课程 Python 实现。
hue: 290
sources: phases/01-math-foundations/19-complex-numbers, phases/01-math-foundations/20-fourier-transform, phases/06-speech-and-audio/01-audio-fundamentals, phases/06-speech-and-audio/02-spectrograms-mel-features
source_hash: 0f1df4b429171683
---

## 8 点 Cooley-Tukey FFT 分解
type: architecture
from: phases/01-math-foundations/20-fourier-transform/docs/en.md

```arch
node | x | 1,1 | x[0..7] | 8 个采样点
node | even | 2,1 | 偶数半支 | x[0,2,4,6]
node | odd | 2,2 | 奇数半支 | x[1,3,5,7]
node | ek | 3,1 | E[0..3] | 4 点 FFT
node | ok | 3,2 | O[0..3] | 4 点 FFT
node | out | 4,1 | X[0..7] | E[k] +/- 旋转因子 * O[k]
edge | x | even | 拆分
edge | x | odd | 拆分
edge | even | ek |
edge | odd | ok |
edge | ek | out | 合并
edge | ok | out | 旋转因子
```

## 波形到对数梅尔谱与 MFCC
type: flow
from: phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md, phases/06-speech-and-audio/02-spectrograms-mel-features/code/main.py

1. **Frame**: 以 25 ms 窗长、10 ms 步长分帧；16 kHz 下分别为 400 与 160 个采样点。
2. **Window**: 每帧乘以 `hann(N)`，将帧边缘平滑衰减至零。
3. **STFT**: 计算每帧的 FFT 幅值，得到形状 `(n_frames, n_freq_bins)`。
4. **Mel**: 乘以三角滤波器组；语音识别标准为 0–8 kHz 内 80 组梅尔带。
5. **Log**: 通过 `log(mel_spec + 1e-10)` 压缩动态范围。
6. **MFCC**: 对每帧对数梅尔谱做 `dct_ii`，保留前 13 个倒谱系数。

## 代码中的任务函数
type: task-table
from: phases/01-math-foundations/19-complex-numbers/docs/en.md, phases/01-math-foundations/20-fourier-transform/docs/en.md, phases/01-math-foundations/20-fourier-transform/code/fourier.py, phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md

| 任务 | 代码 |
|---|---|
| 将点逆时针旋转 45 度 | `point * euler(math.pi / 4)` |
| 单位圆上的 N 个单位根 | `roots_of_unity(N)` |
| O(N^2) 正逆变换 | `dft(x)` 后接 `idft(X)` |
| 2 的幂长度快速变换 | `fft(x)` |
| 计算各频率能量 | `power_spectrum(X)` |
| 用 FFT 实现线性卷积 | `convolve_fft(x, h)` |
| 将信号切分为短时帧 | `frame(signal, frame_len, hop)` |
| 构造梅尔滤波器组矩阵 | `mel_filterbank(n_mels, n_fft, sr)` |

## NumPy 与 SciPy 频谱操作
type: annotated-code
lang: python
from: phases/01-math-foundations/19-complex-numbers/docs/en.md, phases/01-math-foundations/20-fourier-transform/docs/en.md, phases/06-speech-and-audio/01-audio-fundamentals/docs/en.md

```python
waveform, sr = sf.read("clip.wav", dtype="float32")  # float32 归一化到 [-1, 1]
spectrum = np.fft.fft(signal)
freqs = np.fft.fftfreq(256, d=1/256)  # 每个频率 bin 对应的频率值
power = np.abs(spectrum) ** 2  # 功率谱
window = windows.hann(256)  # 来自 scipy.signal
result = fftconvolve(signal, kernel, mode='full')
frequencies, times, Zxx = stft(signal, fs=sample_rate, nperseg=256)
spectrogram = np.abs(Zxx) ** 2  # (n_frequencies, n_time_frames)
print(cmath.exp(1j * cmath.pi))  # 欧拉恒等式：结果接近 -1
```

## 从零实现梅尔特征
type: annotated-code
lang: python
from: phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md, phases/06-speech-and-audio/02-spectrograms-mel-features/code/main.py

```python
def hz_to_mel(f):
    return 2595.0 * math.log10(1.0 + f / 700.0)
mag = stft_magnitude(signal, frame_len=400, hop=160)  # 每帧加 Hann 窗后做 DFT
fb = mel_filterbank(n_mels, n_fft, sr)  # 80 梅尔带且 n_fft=400 时形状为 (80, 201)
mel_spec = apply_filterbank(cmag, fb)  # 每个梅尔带做一次加权求和
lm = log_transform(mel_spec)  # eps=1e-10
mfcc = dct_ii(lm[len(lm) // 2], 13)  # 第 0 维系数代表整体能量
```

## 核心公式
type: concepts
from: phases/01-math-foundations/19-complex-numbers/docs/en.md, phases/01-math-foundations/20-fourier-transform/docs/en.md, phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md

- **复数乘法**: $(a + bi)(c + di) = (ac - bd) + (ad + bc)i$，模长相乘、幅角相加。
- **极坐标**: $r = \sqrt{a^2 + b^2}$，$\theta = \mathop{\mathrm{atan2}}(b, a)$。
- **欧拉公式**: $e^{i\theta} = \cos\theta + i \sin\theta$，乘以它等价于旋转 $\theta$ 角。
- **DFT**: $X[k] = \sum_{n=0}^{N-1} x[n] \, e^{-2\pi i k n/N}$。
- **逆 DFT**: 指数取正号并乘以 $1/N$，可精确重构原信号。
- **频点分布**: $f_k = k \cdot f_s / N$，分辨率 $f_s / N$，最高频率 $f_s / 2$。
- **卷积定理**: $x * h = \text{IFFT}(\text{FFT}(x) \cdot \text{FFT}(h))$。
- **梅尔刻度**: $m = 2595 \cdot \log_{10}(1 + f / 700)$。

## 常见采样率
type: command-table
from: phases/06-speech-and-audio/01-audio-fundamentals/docs/en.md

| 采样率 | 常见用途 |
|---|---|
| 8 kHz | 电话语音，Nyquist 4 kHz 会丢失辅音，ASR 应避免使用 |
| 16 kHz | ASR 行业标准，10 秒片段含 160,000 个浮点数 |
| 22.05 kHz | 早期 TTS 声码器训练标准 |
| 24 kHz | 现代 TTS 常用采样率 |
| 44.1 kHz | CD 音频与音乐 |
| 48 kHz | 影视、专业音频与高保真 TTS |

## 常用窗函数
type: command-table
from: phases/01-math-foundations/20-fourier-transform/docs/en.md

| 窗函数 | 特点与旁瓣衰减 |
|---|---|
| 矩形窗（Rectangular） | 无加窗，旁瓣 -13 dB，要求信号在 N 内严格周期 |
| Hann 窗 | 0.5 (1 - cos(2 pi n / (N-1)))，-31 dB，通用首选 |
| Hamming 窗 | 0.54 - 0.46 cos(2 pi n / (N-1))，-42 dB，常用于语音分析 |
| Blackman 窗 | 主瓣较宽，旁瓣低至 -58 dB，适合强旁瓣抑制场景 |

## 默认值与关键数字
type: defaults
from: phases/06-speech-and-audio/01-audio-fundamentals/docs/en.md, phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| 16 kHz 下帧长 | 400 | 对应 25 ms 窗口 |
| 16 kHz 下步长 | 160 | 10 ms；10 秒共切出 998 帧 |
| ASR 梅尔滤波器数 | 80 | 音频分类常取 128 |
| MFCC 系数维数 | 13 | 唤醒词检测常取 40 |
| 对数梅尔 epsilon | 1e-10 | 用于 `log(mel_spec + eps)` |
| 对数幅值 epsilon | 1e-6 | 用于 `log(abs(X) + eps)` |
| 16 kHz 下 1024 点 FFT | 15.6 Hz | 0 至 8 kHz 共 512 个可用频点 |
| PCM 交换格式 | 16-bit | int16，取值范围 ±32,767 |

## 故障排查
type: troubleshooting
from: phases/06-speech-and-audio/01-audio-fundamentals/docs/en.md, phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md, phases/01-math-foundations/20-fourier-transform/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 输出乱码看似模型故障 | 音频采样率不匹配 | 优先核对采样率，统一为 16 kHz 单声道 float32 |
| 7 kHz 纯音在频谱中峰值为 3 kHz | 高于 Nyquist 产生混叠 | 降采样前先经过低通滤波器 |
| 频谱出现虚假高频分量 | 帧边界截断引起频谱泄漏 | 施加 Hann 或 Hamming 窗 |
| 推理时静默失效 | 梅尔带数不匹配（80 vs 128） | 在输入输出两端打印特征张量形状 |
| Whisper 识别结果异常 | 传入了 dB-mel 而非对数梅尔 | 改传 log-mel 特征 |
| 线上词错误率（WER）翻倍 | 训练与推理归一化不一致 | 严格对齐训练与推理的归一化参数 |
| 末尾几帧频谱平坦失真 | 末尾直接零填充 | 改为对称填充或边缘复制填充 |
| FFT 卷积结果发生首尾卷绕 | DFT 实际计算的是循环卷积 | 零填充至 `N + M - 1` 长度 |

## 常见问答
type: qa
from: phases/01-math-foundations/19-complex-numbers/docs/en.md, phases/01-math-foundations/20-fourier-transform/docs/en.md, phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md

- **补零能提高频率分辨率吗？** 不能，真实分辨率取决于采集时长 $T = 1 / \Delta f$。
- **为什么实信号只保留前 N/2 + 1 个频点？** 实数输入的 $X[N-k]$ 是 $X[k]$ 的共轭复数。
- **为什么乘以虚数单位 i 就是旋转？** 乘 i 相当于逆时针转 90 度，转两次即 $i^2 = -1$。
- **RoPE 位置编码如何使用复数旋转？** 它旋转查询与键向量，将相对位置转化为旋转角度。
- **为什么用梅尔刻度而非赫兹？** 人耳对音高的感知呈对数规律，100–200 Hz 听感差接近 1000–2000 Hz。
- **Parseval 定理说明了什么？** 信号在时域与频域的总能量完全守恒。

## 实践提示
type: tips
from: phases/01-math-foundations/19-complex-numbers/docs/en.md, phases/01-math-foundations/20-fourier-transform/docs/en.md, phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md

- 除音乐任务外，语音任务一律先从 80 维对数梅尔谱起步。
- 增大 FFT 点数会提升频率分辨率，但降低时间分辨率。
- 尽量让 FFT 长度为 2 的幂，不足时补零至下一个 2 的幂。
- N 个单位根的模长恒为 1，且求和等于零。
- 用 `idft(dft(x))` 与原信号 x 对照，误差必须达到机器精度级别。
- MFCC 第 0 维编码整体能量，模型通常会将其丢弃。
