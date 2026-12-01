# Evidence: cheatsheets/audio-features.md

缩写: P06 = phases/06-speech-and-audio. L01 = P06/01-audio-fundamentals, L02 = P06/02-spectrograms-mel-features, L03 = P06/03-audio-classification, L17 = P06/17-audio-evaluation-metrics. d = docs/en.md, c = code/main.py.

## 从波形到类别标签 (architecture, 8 nodes, 7 edges)
- 原始波形 [-1, 1] 浮点数: L02/d:12, L01/d:26
- 分帧 400 采样点、步长 160: L02/d:22
- STFT 汉宁窗与 FFT: L02/d:22
- 梅尔滤波器组 80 个三角滤波器: L02/d:26, 28
- Log-mel 作为 Whisper 输入: L02/d:30, 165
- MFCC 经 DCT-II 保留 13 维: L02/d:32
- 池化均值与方差得 26 维: L03/d:81
- 分类器 k-NN、CNN、AST、BEATs: L03/d:20-26
- 边 幅度谱（STFT 幅度输入滤波器组）: L02/d:28
- 边 余弦（k-NN 余弦相似度）: L03/c:112-122

## 核心公式 (concepts, 8)
- t = n / sr，16 kHz 下 10 s = 160,000 浮点数: L01/d:26
- 奈奎斯特 sr/2 与混叠: L01/d:39
- 10 kHz 采样 7 kHz 折叠至 3 kHz: L01/d:97
- 频箱 k = k · sr / N，分辨率 sr / N: L01/d:43, 132
- 梅尔刻度公式: L02/d:26
- 汉宁窗公式: L02/d:57-58
- 帧数 1 + (len - frame_len) // hop 得 998 帧: L02/d:45-50
- Mixup 公式: L03/d:173

## 特征默认参数 (defaults, 8)
- 帧长 400（16 kHz 下 25 ms）: L02/d:22
- 帧移 160（10 ms）: L02/d:22, 160
- 汉宁窗将边缘衰减至零: L02/d:22, 161
- 80 梅尔频箱覆盖 0 至 8 kHz: L02/d:26
- AST/PANNs/BEATs 用 128 log-mel: L02/d:130
- MFCC 取 13 维并舍弃能量第 0 维: L02/d:32, 120
- eps 1e-10 用于 log(mel_spec + 1e-10): L02/d:30, 103
- 小型设备关键词唤醒用 40 MFCCs: L02/d:133

## 代码常用操作 (task-table, 8)
- sine(freq_hz, sr, seconds, amp=0.5): L01/c:14
- peak_freq(samples, sr): L01/c:60
- frame_signal(signal, frame_len, hop): L02/c:43
- stft_magnitude(signal, frame_len, hop): L02/c:50
- mel_filterbank(n_mels, n_fft, sr): L03/c:61
- log_transform(mel_spec, eps=1e-10): L02/c:100
- dct_ii(x, n_coeffs): L02/c:104
- knn(q, bank, labels, k=3): L03/c:119

## MFCC k-NN 基线实现 (annotated-code, 8 lines)
- sr = 8000: L03/c:127
- stft_mag 汉宁窗后逐帧 DFT: L03/c:47-50, 98
- mel_filterbank(n_mels, frame_len, sr) 与 half = n_fft // 2 + 1: L03/c:65, 99
- apply_filterbank 加权求和: L03/c:77-82, 100
- log_transform 计算 log(max(v, eps)): L03/c:85-86, 101
- 逐帧 dct_ii 取 n_mfcc=13: L03/c:97, 102
- summarize 均值+方差得 26 维: L03/c:105-109, L03/d:81
- knn(feat, X_train, y_train, k=3) 余弦前 k 多数投票: L03/c:119-122, 154

## 模型评估打分 (annotated-code, 8 lines)
- jiwer 导入与 Compose 变换: L17/d:123-125
- wer(truth=..., hypothesis=..., transforms) 约 0.17: L17/d:126-132
- EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb"): L17/d:150-151
- cosine_similarity(emb_ref, emb_clone, dim=-1).item(): L17/d:155
- FrechetAudioDistance 与 get_fad_score: L17/d:161-163
- FAD 越低越好: L17/d:78

## 常用工具与库 (command-table, 8)
- soundfile 读 WAV/FLAC/OGG 为 float32: L01/d:105
- torchaudio.transforms.Resample 内置抗混叠: L01/d:106
- numpy.fft.rfft: L01/d:89
- torch.stft 向量化实现: L02/d:72
- librosa.power_to_db 参考归一化 dB: L02/d:107
- ffprobe 报告采样率/声道/编码: L01/d:109
- jiwer 支持规范化的 WER/CER: L17/d:32, 222
- ASTForAudioClassification.from_pretrained: L03/d:125-128

## 选择合适的分类器 (concepts, 7)
- 小数据集（<1000 片段）用 MFCC 均值 k-NN + 数据增强: L03/d:146
- 中等规模 1K-100K 微调 BEATs 或 AST: L03/d:147
- 大规模 >100K 从头训练或微调 Whisper 编码器: L03/d:148
- 端侧实时用 40-MFCC CNN 量化 int8: L03/d:149
- 多标签用 BEATs-iter3 配 BCE + mixup + SpecAugment: L03/d:150
- 互斥类别报告 top-1 与 top-5 准确率: L03/d:40
- 不均衡类别报告各类召回率与宏平均 F1: L03/d:42

## 评估指标词典 (glossary, 9)
- WER (S + D + I) / N: L17/d:32, 210
- CER 适用声调语言: L17/d:34
- RTFx 每墙钟秒处理的音频秒数，越高越好: L17/d:36
- MOS 1-5 分、20+ 听众、100+ 样本: L17/d:42
- UTMOS ~0.9 相关性: L17/d:44
- SECS ECAPA 余弦，> 0.75 可辨识: L17/d:46
- EER FAR = FRR，ECAPA 在 VoxCeleb1-O 为 0.87%: L17/d:58
- DER (FA + Miss + Confusion) / total_speaker_time: L17/d:64
- FAD VGGish 嵌入 Fréchet 距离，越低越好: L17/d:78, 217

## 故障排查 (troubleshooting, 8)
- 44.1 kHz 立体声输入 Whisper 需转 16 kHz 单声道 float32: L01/d:111
- 超过奈奎斯特频率混叠需降采样前低通滤波: L01/d:39
- 梅尔数 80 vs 128 不匹配需记录特征形状: L02/d:139
- 22.05 kHz 提取的特征需先固定采样率: L02/d:140
- dB 与 log 混淆，自定义代码不会自动识别: L02/d:141
- 归一化方式漂移使 WER 翻倍: L02/d:142
- 补零产生平坦末尾帧，改用对称或复制填充: L02/d:143
- 5% 总体 WER 掩盖口音 30% 失误，需切片报告: L17/d:193

## 常见问题 (qa, 6)
- 梅尔刻度符合对数音高感知: L02/d:16
- 加窗消除频谱泄漏: L02/d:61
- 原始幅度跨越 5-6 个数量级: L02/d:24
- 更大 FFT 提升频率分辨率但降低时间分辨率: L02/d:34
- DFT O(N²)、FFT O(N log N): L01/d:45, 89
- minDCF 在选定工作点加权代价: L17/d:60

## 实用提示 (tips, 7)
- 先对齐采样率: L01/d:111
- 非音乐任务一律从 80 log-mel 起步: L02/d:135
- 从冻结主干网络开始: L03/d:153
- 训练用均衡采样，评估保持原分布: L03/d:34
- 评分前规范化并报告规则: L17/d:184
- 延迟报告 P50/P95/P99: L17/d:185
- 保留内部私有留出集防止公开基准饱和: L17/d:194
