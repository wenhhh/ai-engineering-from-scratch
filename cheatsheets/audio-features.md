---
id: audio-features
title: 音频特征、分类与评估指标
code: AF
subtitle: 采样、分帧、加窗、梅尔频谱、MFCC、音频分类与指标评分；附课程标准库 Python 实现。
hue: 25
sources: phases/06-speech-and-audio/01-audio-fundamentals, phases/06-speech-and-audio/02-spectrograms-mel-features, phases/06-speech-and-audio/03-audio-classification, phases/06-speech-and-audio/17-audio-evaluation-metrics
source_hash: d15810aa67e33083
---

## 从波形到类别标签
type: architecture
from: phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md, phases/06-speech-and-audio/03-audio-classification/docs/en.md, phases/06-speech-and-audio/03-audio-classification/code/main.py

```arch
node | wav | 1,1 | 原始波形 | [-1, 1] 浮点数 | client
node | frame | 2,1 | 分帧 | 400 采样点，步长 160 | process
node | stft | 3,1 | STFT | 汉宁窗 + FFT | process
node | mel | 4,1 | 梅尔滤波器组 | 80 个三角滤波器 | process
node | log | 4,2 | Log-mel | Whisper 输入 | store
node | mfcc | 3,2 | MFCC | DCT-II，保留 13 维 | process
node | pool | 2,2 | 时序池化 | 均值+方差，26 维 | process
node | clf | 1,2 | 分类器 | k-NN、CNN、AST、BEATs | model
edge | wav | frame |
edge | frame | stft |
edge | stft | mel | 幅度谱
edge | mel | log | 取对数
edge | log | mfcc | DCT
edge | mfcc | pool |
edge | pool | clf | 余弦
```

## 核心公式
type: concepts
from: phases/06-speech-and-audio/01-audio-fundamentals/docs/en.md, phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md, phases/06-speech-and-audio/03-audio-classification/docs/en.md

- **时长**: $t = n / sr$；16 kHz 下 10 秒音频共 160,000 个浮点数。
- **奈奎斯特频率**: $sr / 2$；高于此频率的能量会混叠到低频频箱中。
- **混叠示例**: 以 10 kHz 采样 7 kHz 纯音，会折叠表现为 $10 - 7 = 3$ kHz。
- **频箱位置**: 第 $k$ 个频箱对应 $k \cdot sr / N$ Hz，频率分辨率为 $sr / N$。
- **梅尔刻度**: $m = 2595 \cdot \log_{10}(1 + f / 700)$。
- **汉宁窗**: $w(n) = 0.5 (1 - \cos(2 \pi n / (N - 1)))$。
- **帧数计算**: $1 + (T - L) / hop$；16 kHz 10 秒音频共得 998 帧。
- **Mixup 增强**: $x = \lambda x_1 + (1 - \lambda) x_2$，标签 $y$ 按同比例混合。

## 特征默认参数
type: defaults
from: phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md, phases/06-speech-and-audio/01-audio-fundamentals/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| 帧长（Frame length） | 400 | 16 kHz 下对应 25 ms |
| 帧移（Hop） | 160 | 16 kHz 下对应 10 ms |
| 窗函数（Window） | Hann | 将帧边缘平滑衰减至零 |
| ASR 梅尔频箱数 | 80 | 覆盖 0 至 8 kHz |
| 分类任务梅尔频箱数 | 128 | 适用于 AST、PANNs、BEATs |
| MFCC 系数数量 | 13 | 舍弃代表能量的第 0 号系数 |
| 对数下限 `eps` | 1e-10 | 计算 log(mel_spec + 1e-10) |
| 关键词唤醒 | 40 维 MFCC | 适用于小型端侧设备 |

## 代码常用操作
type: task-table
from: phases/06-speech-and-audio/01-audio-fundamentals/code/main.py, phases/06-speech-and-audio/02-spectrograms-mel-features/code/main.py, phases/06-speech-and-audio/03-audio-classification/code/main.py

| 任务 | 代码 |
|---|---|
| 合成正弦纯音 | `sine(freq_hz, sr, seconds, amp=0.5)` |
| 查找主频峰值 | `peak_freq(samples, sr)` |
| 对信号分帧 | `frame_signal(signal, frame_len, hop)` |
| 计算 STFT 幅度谱 | `stft_magnitude(signal, frame_len, hop)` |
| 构建梅尔滤波器组 | `mel_filterbank(n_mels, n_fft, sr)` |
| 计算对数梅尔谱 | `log_transform(mel_spec, eps=1e-10)` |
| 计算 MFCC 系数 | `dct_ii(x, n_coeffs)` |
| k-NN 最近邻投票 | `knn(q, bank, labels, k=3)` |

## MFCC k-NN 基线实现
type: annotated-code
lang: python
from: phases/06-speech-and-audio/03-audio-classification/code/main.py

```python
sr = 8000                                   # 示例代码采样率
mag = stft_mag(signal, frame_len, hop)      # 先加汉宁窗，再逐帧做 DFT
fb = mel_filterbank(n_mels, frame_len, sr)  # 形状为 n_mels x (n_fft // 2 + 1)
mels = apply_filterbank(mag, fb)            # 按梅尔频箱加权求和
lm = log_transform(mels)                    # 计算 log(max(v, eps))
feats = [dct_ii(f, n_mfcc) for f in lm]     # 每帧提取 13 个倒谱系数
emb = summarize(feats)                      # 均值与方差拼接得 26 维特征
pred = knn(emb, X_train, y_train, k=3)      # 余弦相似度取前 k 个多数投票
```

## 模型评估打分
type: annotated-code
lang: python
from: phases/06-speech-and-audio/17-audio-evaluation-metrics/docs/en.md
span: 2

```python
from jiwer import wer, Compose, ToLowerCase, RemovePunctuation, Strip
transform = Compose([ToLowerCase(), RemovePunctuation(), Strip()])
score = wer(truth="Please turn on the lights.", hypothesis="please turn on the light",
            truth_transform=transform, hypothesis_transform=transform)
sv = EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb")
secs = torch.nn.functional.cosine_similarity(emb_ref, emb_clone, dim=-1).item()  # SECS 说话人相似度
fad = FrechetAudioDistance()
score = fad.get_fad_score("generated_folder/", "reference_folder/")  # 越低越好
```

## 常用工具与库
type: command-table
from: phases/06-speech-and-audio/01-audio-fundamentals/docs/en.md, phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md, phases/06-speech-and-audio/03-audio-classification/docs/en.md, phases/06-speech-and-audio/17-audio-evaluation-metrics/docs/en.md

| 命令 / 库 | 作用 |
|---|---|
| `soundfile` | 将 WAV、FLAC、OGG 读取为 float32 数组 |
| `torchaudio.transforms.Resample` | 内置抗混叠滤波的重采样器 |
| `numpy.fft.rfft` | 面向实数音频信号的实数 FFT |
| `torch.stft` | 向量化加速的 STFT 实现 |
| `librosa.power_to_db` | 基于参考值归一化的分贝（dB）转换 |
| `ffprobe` | 查看音频文件的采样率、声道数与编解码格式 |
| `jiwer` | 支持文本规范化的 WER 与 CER 计算工具 |
| `ASTForAudioClassification.from_pretrained` | 加载预训练 AST 模型用于微调 |

## 选择合适的分类器
type: concepts
from: phases/06-speech-and-audio/03-audio-classification/docs/en.md

- **少于 1000 条音频**: 基于 MFCC 均值特征的 k-NN 配合音频数据增强。
- **1K 至 100K 条音频**: 微调 BEATs 或 AST 预训练模型。
- **超过 100K 条音频**: 从头训练或微调 Whisper 编码器。
- **端侧实时推理**: 采用量化为 int8 的 40 维 MFCC CNN 模型。
- **多标签分类**: 使用 BEATs-iter3 搭配 BCE 损失、Mixup 与 SpecAugment。
- **互斥单标签**: 报告 Top-1 与 Top-5 准确率。
- **类别不均衡**: 报告各类别召回率与宏平均 F1（macro F1）。

## 评估指标词典
type: glossary
from: phases/06-speech-and-audio/17-audio-evaluation-metrics/docs/en.md

- **WER**: 词错误率，经文本规范化后计算 (S + D + I) / N。
- **CER**: 字错误率，适用于声调语言及汉字等非空格分词语言。
- **RTFx**: 实时率倍数，每秒墙钟时间能处理的音频秒数，越高越好。
- **MOS**: 平均意见分，1 至 5 分，需 20+ 听众评估 100+ 样本。
- **UTMOS**: 学习得到的 MOS 预测器，与人工 MOS 相关性约 0.9。
- **SECS**: 参考音频与克隆音频的 ECAPA 余弦相似度，高于 0.75 即具备可辨识度。
- **EER**: 误接受率（FAR）等于误拒绝率（FRR）的阈值；ECAPA 在 VoxCeleb1-O 上为 0.87%。
- **DER**: 说话人日志错误率，(虚警 + 漏检 + 混淆) / 总说话人时长。
- **FAD**: 基于 VGGish 嵌入的 Fréchet 距离，数值越低越好。

## 故障排查
type: troubleshooting
from: phases/06-speech-and-audio/01-audio-fundamentals/docs/en.md, phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md, phases/06-speech-and-audio/17-audio-evaluation-metrics/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 出现看似模型故障的乱码输出 | 将 44.1 kHz 立体声直接送入 Whisper | 重采样为 16 kHz 单声道 float32 |
| FFT 在错误频率上出现峰值 | 高于奈奎斯特频率的能量发生混叠 | 降采样前先做低通抗混叠滤波 |
| 上线部署后出现静默失效 | 训练用 80 梅尔频箱而推理用 128 | 在训练和推理两端打印特征张量形状 |
| 梅尔频谱图分布明显异常 | 提取特征时误用了 22.05 kHz | 提取特征前先统一固定采样率 |
| Whisper 输入特征图异常 | 送入了 dB-mel 而非 log-mel | 改喂 log-mel，自定义代码不会自动识别 |
| 线上实际 WER 翻倍 | 训练按单句归一化而推理用全局统计 | 训练与推理采用完全一致的归一化方式 |
| 片段末尾出现大片平坦帧 | 在音频末尾直接补零填充 | 改用对称填充或边界复制填充 |
| 5% 的平均 WER 掩盖了口音 30% 失误 | 只看了聚合后的总体 WER | 按人口统计学与口音分片分别报告 |

## 常见问题
type: qa
from: phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md, phases/06-speech-and-audio/01-audio-fundamentals/docs/en.md, phases/06-speech-and-audio/17-audio-evaluation-metrics/docs/en.md

- **为什么用梅尔刻度而不用赫兹？** 因为人耳对音高的感知遵循对数刻度。
- **为什么要对分帧信号加窗？** 消除帧边界处截断引起的频谱泄漏。
- **为什么要对幅度谱取对数？** 原始频谱幅度的动态范围横跨 5 至 6 个数量级。
- **FFT 点数越大越好吗？** 越大频率分辨率越高，但时间分辨率会随之变差。
- **为什么用 FFT 而不用直接 DFT？** 直接 DFT 复杂度为 O(N²)，FFT 仅需 O(N log N)。
- **为什么采用 minDCF 指标？** 它会在选定的工作点上按不同错误的代价加权评估。

## 实用提示
type: tips
from: phases/06-speech-and-audio/01-audio-fundamentals/docs/en.md, phases/06-speech-and-audio/02-spectrograms-mel-features/docs/en.md, phases/06-speech-and-audio/03-audio-classification/docs/en.md, phases/06-speech-and-audio/17-audio-evaluation-metrics/docs/en.md

- 对齐其他任何参数前，先确保采样率完全匹配。
- 只要不是专门做音乐任务，一律优先从 80 维 log-mel 起步。
- 优先从冻结预训练主干网络起步，不要一上来就从头训练。
- 在训练阶段使用类别均衡采样，在评估阶段保持真实分布不要均衡。
- 计算 WER 前先做文本规范化，并在报告中写明规范化规则。
- 延迟评估务必同时报告 P50/P95/P99 分位数。
- 保留一份内部私有的留出测试集，公开基准测试很容易过拟合饱和。
