# 频谱图、梅尔刻度与音频特征(Spectogram, Mel Scale & Audio Features)

> Các mạng thần kinh không giỏi xử lý trực tiếp hình dạng sóng nguyên thủy, các tần số phù hợp hơn với chúng, các tần số tần số phù hợp hơn hơn nữa.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 01（音频基础）
**Time:** ~45 分钟

## 问题(Vấn đề)

Một đoạn 10 giây 16 kHz có 160.000 个浮点, tất cả đều trong `[-1, 1]`Trong, với  chó gọi  hoặc  từ  thẻ cat  gần như không liên quan gì.

频谱图 (Spectrogram) giải quyết vấn đề này: nó nén các chi tiết thời gian mà con người cảm nhận bỏ qua (microsekundary) 动), giữ lại cấu trúc của cảm nhận quan tâm (construction of sensory attention)  Trong khoảng 1025 ms, trong cửa sổ thời gian, những tần số nào có năng lượng cao hơn) 

梅尔频谱图 (Mel Spectrogram) 更多──人类对音高的感知呈数关系:100 Hz 与 200 Hz 听取的距,与1000 Hz 和2000 Hz 相同──梅尔刻度根据此变频率轴──从2010年到2026年,梅尔刻度频谱图一直是语音机学习最重要的单项特征──

## 概念(The Concept)

![从波形到 STFT、梅尔频谱图再到 MFCC 的处理层次](../assets/mel-features.svg)

**短时傅里叶变换（Short-Time Fourier Transform，STFT）。**将波形切成重叠 (典型设置:25 ms 窗、10 ms 移,在16 kHz 下即400 / 160 个采样点)  (每乘以窗函数) 默认 Hann;Hamming 的取舍略有不同),再做快速里叶变换(Fast Fourier Transform,FFT) ) 将幅谱堆叠成形为`(n_frames, n_freq_bins)`                                                                                                                                                                                                                                                              

**对数幅度（Log-Magnitude）。**Đường độ ban đầu vượt qua 56 个数级.`log(|X| + 1e-6)`Hoặc`20 * log10(|X|)`压缩动态范围── tất cả các dòng dòng nước sản xuất đều sử dụng cho chiều cao số, chứ không phải chiều cao nguyên thủy──

**梅尔刻度（Mel Scale）。**以 Hz theo tần số`f` Thông qua $m = 2595 \cdot \log_{10}(1 + f / 700)$映射为梅尔值 `m`∼1 kHz 以下近似线性,以上近似对数──覆盖 08 kHz 80 个梅尔频率桶是自动语音识别(自动语音识别,ASR) 的标准输入。

**梅尔滤波器组（Mel Filterbank）。**Trong một bộ các bộ tròn tròn khác nhau trên độ ưa, mỗi bộ tròn là một bộ trục tần số của các bộ trục tần số FFT.

**对数梅尔频谱图（Log-Mel Spectrogram）。** `log(mel_spec + 1e-10)`▽它是 Whisper、Parakeet 和 SeamlessM4T 的输入, cũng là 2026 年通用音频前端──

**梅尔频率倒谱系数（Mel-Frequency Cepstral Coefficients，MFCC）。**Đối với các mô hình tần số làm II 型离散余弦变换 (Discret Cosine Transform, DCT), giữ trước 13 系数, để liên quan và tiếp tục nén hơn. Nó tiếp tục chiếm ưu thế cho đến khoảng năm 2015, trực tiếp xử lý các mô hình tần số có tính năng của khối lượng mạng thần kinh (Convolutional Neural Network, CNN) và Transformer 赶上来.

**分辨率取舍（Resolution Trade）。**FFT 越长,频率分辨率越高,但时间分辨率越低──音频机器学习默认采用25 ms / 10 ms;音乐用50 ms / 12.5 ms;瞬态检测(鼓点、爆破音)用5 ms / 2 ms──

```figure
spectrogram-window
```

## 动手实现(Construit It)

### 第 1 步:对波形分(Bước 1: khung hình sóng)

```python
def frame(signal, frame_len, hop):
    n = 1 + (len(signal) - frame_len) // hop
    return [signal[i * hop : i * hop + frame_len] for i in range(n)]
```

Một đoạn 10 giây 16 kHz 频率`frame_len=400, hop=160`时会产生 998 ──

### 第 2 步:Hann 窗(Step 2: cửa sổ Hann)

```python
import math

def hann(N):
    return [0.5 * (1 - math.cos(2 * math.pi * n / (N - 1))) for n in range(N)]
```

Trong FFT trước từng yếu tố, loại bỏ các phát tán phổ gây ra trong các không-零端 điểm cắt

### 第 3 步:STFT 幅度(Stage 3: STFT magnitudo)

```python
def stft_magnitude(signal, frame_len=400, hop=160):
    win = hann(frame_len)
    frames = frame(signal, frame_len, hop)
    return [magnitudes(dft([w * s for w, s in zip(win, f)])) for f in frames]
```

生产环境使用 `torch.stft`Hoặc`librosa.stft`(Phần dưới sử dụng FFT và định lượng hóa)  Các vòng lặp trong đây được sử dụng trong giáo dục, trong`code/main.py`Trung xử lý ngắn âm thanh.

### 第 4 步: 梅尔波器组(Step 4: mel filterbank)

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

Khi đó`n_fft=400`时, phủ sóng 08 kHz của 80  Mel tần số thùng hình thành `(80, 201)`矩阵――将 `(n_frames, 201)`của STFT  chiều rộng矩阵 nhân bằng chuyển đổi của nó, nhận được `(n_frames, 80)`- Đúng vậy.

### 第 5 步:对数梅尔特征(Step 5: log-mel)

```python
def log_mel(mel_spec, eps=1e-10):
    return [[math.log(max(v, eps)) for v in frame] for frame in mel_spec]
```

常见替代方式包括 `librosa.power_to_db`(Tương đối với giá trị tham chiếu của phân phân định) và`10 * log10(power + eps)`❖ Nhầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm ầm`log_mel_spectrogram`

### 第 6 步:MFCC(Bước 6: MFCCs)

```python
def dct_ii(x, n_coeffs):
    N = len(x)
    return [
        sum(x[n] * math.cos(math.pi * k * (2 * n + 1) / (2 * N)) for n in range(N))
        for k in range(n_coeffs)
    ]
```

Đối với mỗi số tính năng thực hiện DCT, giữ trước 13系, được MFCC 矩阵.

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

| 任务 | 特征 |
|------|----------|
| ASR（Whisper、Parakeet、SeamlessM4T） | 80 维对数梅尔特征，帧移 10 ms，窗长 25 ms |
| 文本转语音（Text-to-Speech，TTS）声学模型（VITS、F5-TTS、Kokoro） | 80 维梅尔特征，帧移 5–12 ms，以精细控制时序 |
| 音频分类（AST、PANNs、BEATs） | 128 维对数梅尔特征，帧移 10 ms |
| 说话人嵌入（ECAPA-TDNN、WavLM） | 80 维对数梅尔特征，或原始波形自监督学习（Self-Supervised Learning，SSL） |
| 音乐（MusicGen、Stable Audio 2） | EnCodec 离散词元（不是梅尔特征） |
| 关键词检测 | 面向微型设备的 40 维 MFCC |

经验法则:**只要不是处理音乐，就先用 80 维对数梅尔特征。**Ứng dụng các cấu hình khác cần phải cung cấp bằng chứng.

## 2026 年仍会进入生产问题(Thân thủng vẫn xuất khẩu vào năm 2026)

- **梅尔维数不匹配。** tập với 80 维, suy nghĩ với 128 维, sẽ lặng lẽ thất bại.
- **上游采样率不匹配。**22.05 kHz 下计算的梅尔特征与16 kHz 下不同──应在特征提取*之前*修改采样率──
- **分贝与对数混淆。**Whisper  yêu cầu các đặc điểm, chứ không phải分贝梅尔特征──某些拥抱脸 流水线会自动检测,自定义代码不会──
- **归一化漂移。**训练时逐语句归结,推理时却使用全局归结.
- **填充导致泄漏。**Trong âm thanh cuối cùng, sẽ làm cho phần cuối tạo ra một tần số bình thường.

## 交付成果(Ship It)

保存为 `outputs/skill-feature-extractor.md`các kỹ năng này được sử dụng cho các mô hình mục tiêu cho phép lựa chọn các đặc điểm loại, số lượng, độ dài và chuyển động, cũng như cách kết hợp.

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`△ nó tạo ra tín hiệu sạc频频频频频频频频频频频频 từ 200 → 4000 Hz), và in ấn mỗi giá trị lớn nhất của nó trên các dòng sạc频频.
2. **中等。**sẽ`n_mels`设为 `{40, 80, 128}`,将 `frame_len`设为 `{200, 400, 800}`, tái vận hành.  Long axis time measurement pinpeak带宽.  Which combination can best distinguish the frequencies of the signal?
3. **困难。**实现 `power_to_db`, trên AudioMNIST trên sử dụng nhỏ CNN phân loại máy so sánh 3 loại nhập khẩu của ASR 准确率:`ref=max`Các đặc điểm của MFCC-13 加一阶差分和二阶差分―― báo cáo top-1 准确率――

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Davis、Mermelstein（1980）：单音节词识别的参数表示比较](https://ieeexplore.ieee.org/document/1163420):MFCC 论文。
- [Stevens、Volkmann、Newman（1937）：测量音高心理量值的刻度](https://pubs.aip.org/asa/jasa/article-abstract/8/3/185/735757/):Mel刻度的原始论文
- [OpenAI：Whisper 源码中的 log_mel_spectrogram](https://github.com/openai/whisper/blob/main/whisper/audio.py):阅读参考实现。
- [librosa 特征提取文档](https://librosa.org/doc/latest/api/feature.html)- Có thể là:`mfcc``melspectrogram`Và 移和窗函数的参考.
- [NVIDIA NeMo：音频预处理](https://docs.nvidia.com/deeplearning/nemo/user-guide/docs/en/main/asr/asr_all.html#featurizers):面向 鱼和加拿大 模型的生产级流水线──
