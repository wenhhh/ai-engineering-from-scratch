# Evidence: cheatsheets/audio-generation-alms.md

缩写: L09 = phases/06-speech-and-audio/09-music-generation, L10 = phases/06-speech-and-audio/10-audio-language-models, G11 = phases/08-generative-ai/11-audio-generation, M19 = phases/12-multimodal-ai/19-audio-language-whisper-to-af3, M20 = phases/12-multimodal-ai/20-omni-models-thinker-talker. d = docs/en.md, c = code/main.py.

## 音频如何化为编解码词元 (architecture, 6 nodes, 5 edges)
- 原始波形 16-48 kHz: G11/d:3
- 卷积编码器每时间步向量: G11/d:26, 29-30
- RVQ 8 码本 @ 75 Hz 与码本索引: G11/d:26, 31-34
- 生成器采用 token-AR 或扩散: G11/d:18, 39-41
- 解码器为编码器逆过程: G11/d:26
- 音频输出: G11/d:18, 26

## 关键性能数字 (concepts, 7)
- 75 Hz 8 RVQ 码本每秒 600 词元: G11/d:26
- ~75 词元/秒，每用户需 ≥75 词元/秒: G11/d:132
- 50 Hz 语音词元需 Talker ≥50 tok/s: M20/d:92
- 码本典型规模 1024 或 2048: G11/d:123
- EnCodec 32 kHz、4 码本: L09/d:24, 163
- 100 Hz 下 30 s 对应 (3000, 80): M19/d:41
- 低于 500ms 用户不再察觉延迟: M20/d:26

## 两大生成器家族 (concepts, 6)
- 词元自回归在展平 RVQ 词元上跑仅解码器 Transformer: G11/d:39
- 延迟并行为 K 条流施加逐流偏移: G11/d:39
- VALL-E 文本提示词加 3 秒人声样本: G11/d:39
- Stable Audio Open 在压缩音频上做潜空间扩散、适合循环: L09/d:30
- Stable Audio 2.5 在连续潜表示上做流匹配: G11/d:41
- 音乐流匹配占优、语音 token-AR 主导: G11/d:43

## MusicGen、旋律引导与 FAD (annotated-code, 11 lines)
- 导入、get_pretrained、set_generation_params、generate、torchaudio.save 32000: L09/d:80-86
- small 300M 速度快: L09/d:89
- torchaudio.load、generate_with_chroma、melody.squeeze()、sr: L09/d:94-99
- 保留旋律并替换音色: L09/d:102
- FrechetAudioDistance 与 get_fad_score: L09/d:107-110
- VGGish 距离 L09/d:113. 越低越好 L09/d:40

## 音频语言模型训练模板 (flow, 6)
1. 音频编码器可选 Whisper、BEATs、CLAP、WavLM: L10/d:29
2. 投影器用线性层或 MLP 映射到 LLM 嵌入空间: L10/d:30
3. LLM 解码器读取交错文本+音频词元生成文本: L10/d:31
4. 第 1 阶段冻结编码器+LLM，在 ASR/描述上训投影器: L10/d:35
5. 第 2 阶段全量/LoRA 微调指令任务: L10/d:36
6. 第 3 阶段可选语音解码器实现语音输入输出: L10/d:37

## 投影器与音频 Q-Former (annotated-code, 10 lines)
- AudioProjector 类、audio_dim=1280、llm_dim=4096、down/act/up、forward: L10/d:115-123
- QFormer(n_queries=8, hidden=20)、N=8 查询: M19/c:114, 117
- qf.forward(frames) 输入 99 帧输出 8 词元: M19/c:116, 118-120

## Log-Mel 与编码器默认设置 (defaults, 7)
- 16 kHz 重采样: M19/d:35
- 25ms 窗长、win_ms: int = 25: M19/d:36, M19/c:25
- 10ms 帧移、hop_ms: int = 10、100 Hz 帧率: M19/d:36, 41, M19/c:25
- 80 梅尔滤波器 0-8000 Hz: M19/d:38
- math.log(1 + x) 动态范围压缩: M19/c:70, M19/d:39
- 32 或 64 查询，AF3 用 64: M19/d:61, 73
- 12 层 Whisper 编码器在 ALM 模式中冻结: M19/d:45, 49

## Thinker 与 Talker 双核架构 (architecture, 5 nodes, 4 edges)
- 麦克风与 VAD 语音分词: M20/d:21
- Thinker 7B-80B 文本生成 M20/d:36. Thinker 采用 TMRoPE M20/d:51-53
- Talker 200M-1B 离散语音词元（残差 VQ 索引）: M20/d:37
- 语音解码器 SNAC、MoVQGAN 输出音频采样: M20/d:38
- 各阶段间流式传输: M20/d:42-47

## 7B 规模下的 TTFAB 延迟预算 (defaults, 8)
- 麦克风到音频词元 40-80ms: M20/d:80
- 7B 下预填充 100-200ms，70B 更多: M20/d:81
- Thinker 首文本词元 40ms: M20/d:82
- Talker 首文本词元 20ms: M20/d:83
- 首批语音词元提交 40ms: M20/d:84
- 残差 VQ 解码 30ms、rvq_decode = 30: M20/d:85, M20/c:42
- 波形解码 50-80ms、wave_decode = 70: M20/d:86, M20/c:45
- 7B 总计 320-510ms，70B 600-900ms: M20/d:88

## 故障排查 (troubleshooting, 8)
- 超过 30 秒循环需交叉淡化或 ACE-Step: L09/d:139
- 节拍漂移需 BPM 标签与 librosa beat_track: L09/d:140
- 吐字含糊需商业 API 或微调: L09/d:141
- 静音幻觉源于 Whisper 编码器，加 VAD 门禁: L10/d:160
- 超过 10 分钟说话人混淆需先做说话人日志切分: L10/d:159
- 多音频接近 25% 随机水平: L10/d:66, 158
- RVQ 误差累积需更高层设温度 0: G11/d:88
- 边界杂音需精细 overlap-add: G11/d:90

## 代码常用操作 (task-table, 7)
- AutoProcessor.from_pretrained("Qwen/Qwen2.5-Omni-7B"): L10/d:94
- model.generate(**inputs, max_new_tokens=200): L10/d:106
- load_dataset("gamma-lab-umd/MMAU-Pro", split="test"): L10/d:132
- evaluate_mmau_pro_comprehensive.py: L10/d:143
- window_frames(wave, 16000, 25, 10): M19/c:77
- ttfab(cfg): M20/c:26
- generate(counts, style, start, length, rng, temperature=1.0): G11/c:45

## 常见问题 (qa, 6)
- 仅文字转写无音乐无情绪可用级联: M19/d:96
- 音乐、情绪、多说话人、复杂推理需端到端: M19/d:97
- 级联丢失情绪、说话人、时序、伪造线索: M19/d:85-88
- 7B Talker 跟不上 50 tok/s 下限: M20/d:92
- TMRoPE 为视觉、音频、文本赋予绝对时间戳: M20/d:53, 131
- Qwen2.5-Omni 默认半双工，Moshi 全双工: M20/d:68, 70

## 实用提示 (tips, 5)
- 只生成纯器乐音乐: L09/d:66
- 嵌入水印与元数据: L09/d:69
- 按 category 分别报告: L10/d:144
- 编解码器决定上限，DAC 开源最佳: G11/d:87
- 声音克隆配套滥用检测与退出名单: G11/d:92
