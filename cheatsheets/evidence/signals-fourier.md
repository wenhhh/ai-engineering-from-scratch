# Evidence: cheatsheets/signals-fourier.md

缩写: L19 = phases/01-math-foundations/19-complex-numbers, L20 = phases/01-math-foundations/20-fourier-transform, A01 = phases/06-speech-and-audio/01-audio-fundamentals, A02 = phases/06-speech-and-audio/02-spectrograms-mel-features. d = docs/en.md. L20/c = code/fourier.py, A02/c = code/main.py.

## 8 点 Cooley-Tukey FFT 分解 (architecture, 6 nodes, 6 edges)
- x[0..7] 8 个采样点按奇偶拆分: L20/d:93-94
- 偶数半支 x[0,2,4,6]: L20/d:93
- 奇数半支 x[1,3,5,7]: L20/d:94
- E[0..3] 来自 4 点 FFT: L20/d:95
- O[0..3] 来自 4 点 FFT: L20/d:96
- X[0..7] 用旋转因子合并: L20/d:97-98
- X[k] = E[k] + twiddle O[k] 与 X[k + N/2] = E[k] - twiddle O[k]: L20/d:81-82

## 波形到对数梅尔谱与 MFCC (flow, 6 steps)
1. 25 ms 窗长与 10 ms 步长，16 kHz 下 400 与 160 采样点: A02/d:22
2. hann(N) 窗函数衰减边缘: A02/d:57-61, 161
3. 每帧 FFT 幅值，形状 (n_frames, n_freq_bins): A02/d:22
4. 三角滤波器组，0–8 kHz 80 梅尔带: A02/d:26-28
5. log(mel_spec + 1e-10) 压缩: A02/d:30
6. II 型 DCT 取前 13 个系数: A02/d:32, 120

## 代码中的任务函数 (task-table, 8 rows)
- point * euler(math.pi / 4) 旋转: L19/d:338-339
- roots_of_unity(N) 单位根: L19/d:383-384
- O(N^2) 复杂度 dft(x) 与 idft(X): L20/d:300, 319, L19/d:359
- 2 的幂长度 fft(x): L20/d:334-337
- power_spectrum(X) 功率谱: L20/d:360
- convolve_fft(x, h) 零填充至 len(x) + len(h) - 1: L20/d:363-378
- frame(signal, frame_len, hop) 分帧: A02/d:45
- mel_filterbank(n_mels, n_fft, sr) 滤波器组: A02/d:83

## NumPy 与 SciPy 频谱操作 (annotated-code, 9 lines)
- sf.read("clip.wav", dtype="float32") 范围 [-1, 1]: A01/d:41, 61
- np.fft.fft(signal)、np.fft.fftfreq(256, d=1/256) 与 np.abs(spectrum) ** 2: L20/d:389-392
- scipy.signal 的 windows.hann(256): L20/d:401-403
- fftconvolve(signal, kernel, mode='full') 卷积: L20/d:411-413
- stft(signal, fs=sample_rate, nperseg=256) 与 np.abs(Zxx) ** 2: L20/d:421-422
- 形状 (n_frequencies, n_time_frames): L20/d:425
- print(cmath.exp(1j * cmath.pi)) 与 e^{i pi} = -1: L19/d:405-407, L19/d:138

## 从零实现梅尔特征 (annotated-code, 7 lines)
- hz_to_mel 函数: A02/d:77-78, A02/c:56-57
- stft_magnitude(signal, frame_len=400, hop=160) Hann + DFT: A02/d:66-69
- mel_filterbank，80 梅尔带与 n_fft=400 得到 (80, 201): A02/d:98, A02/c:64
- mel_spec = apply_filterbank(cmag, fb): A02/c:85, 149
- lm = log_transform(mel_spec) 且 eps=1e-10: A02/c:100, 150
- mfcc = dct_ii(lm[len(lm) // 2], 13)，第 0 维为能量: A02/c:159-161

## 核心公式 (concepts, 8 bullets)
- 复数乘法：模相乘、角相加: L19/d:61, 114-120
- 极坐标 r 与 atan2: L19/d:107-108
- 欧拉公式与旋转: L19/d:131, 153
- DFT 定义: L20/d:34
- 逆 DFT 正指数与 1/N 精确重构: L20/d:60-65
- 频点频率、分辨率与 Nyquist: L20/d:127-129
- 卷积定理: L20/d:143
- 梅尔刻度公式: A02/d:26

## 常见采样率 (command-table, 6 rows)
- 8 kHz 电话语音: A01/d:32
- 16 kHz，10 秒对应 160,000 浮点数: A01/d:26, 33
- 22.05 kHz 采样率: A01/d:34
- 24 kHz 采样率: A01/d:35
- 44.1 kHz 采样率: A01/d:36
- 48 kHz 采样率: A01/d:37

## 常用窗函数 (command-table, 4 rows)
- Rectangular -13 dB: L20/d:183
- Hann 公式与 -31 dB: L20/d:184, 190
- Hamming 公式与 -42 dB: L20/d:185, 191
- Blackman -58 dB: L20/d:186

## 默认值与关键数字 (defaults, 8 rows)
- 400 采样点对应 25 ms: A02/d:22, 50
- 160 步长对应 10 ms，10 秒共 998 帧: A02/d:22, 50
- 80 梅尔带，音频分类用 128: A02/d:26, 130
- 13 维 MFCC，唤醒词用 40: A02/d:32, 133
- 对数梅尔 eps 1e-10: A02/d:30
- 对数幅值 eps 1e-6: A02/d:24
- 16 kHz 下 1024 点 FFT 含 512 频点、15.6 Hz: A01/d:45
- 16-bit PCM，±32,767: A01/d:41

## 故障排查 (troubleshooting, 8 rows)
- 采样率不匹配看似模型故障，用 16 kHz 单声道 float32: A01/d:111
- 7 kHz 在 10 kHz 采样下折叠成 3 kHz，降采样前先低通: A01/d:97, A01/d:39
- 加窗抑制频谱泄漏: L20/d:175-177
- 梅尔带数不匹配: A02/d:139
- Whisper 需用 log 而非 dB: A02/d:141
- 归一化漂移使 WER 翻倍: A02/d:142
- 末尾补零引起频谱平坦泄漏: A02/d:143
- 循环卷积需零填充至 N + M - 1: L20/d:155

## 常见问答 (qa, 6 bullets)
- 补零不增加分辨率，T = 1 / delta f: L20/d:280-282
- 共轭对称只需保留前 N/2 + 1 系数: L20/d:53
- i 为 90 度旋转: L19/d:220
- RoPE 旋转查询与键向量: L19/d:245
- 梅尔刻度与对数音高感知: A02/d:16
- Parseval 能量守恒: L20/d:209

## 实践提示 (tips, 6 bullets)
- 非音乐任务从 80 维对数梅尔谱起步: A02/d:135
- FFT 点数在频率与时间分辨率间权衡: A02/d:34
- 2 的幂与零填充: L20/d:106
- 单位根模为 1 且和为零: L19/d:387-389
- DFT 后接 IDFT 精确还原信号: L19/d:378
- 第 0 维系数编码能量常被丢弃: A02/d:120
