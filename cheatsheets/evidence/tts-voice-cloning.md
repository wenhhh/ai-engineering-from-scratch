# Evidence: cheatsheets/tts-voice-cloning.md

缩写: P06 = phases/06-speech-and-audio. L07 = P06/07-text-to-speech, L08 = P06/08-voice-cloning-conversion, L13 = P06/13-neural-audio-codecs. d = docs/en.md, c = code/main.py.

## TTS 与克隆流水线 (architecture, 7 nodes, 6 edges)
- 文本在音素转换前先归一化: L07/d:16, 153
- 音素转换器 espeak 与 G2P 回退: L07/d:79, 154
- 声学模型文本转梅尔谱 [T, 80]、mel_channels=80: L07/d:17, 116, 131
- HiFi-GAN 声码器梅尔谱转波形: L07/d:18, 174-175
- 5 秒参考音频及对应文本: L07/d:108
- 说话人编码器生成说话人嵌入供解码器条件化: L08/d:27
- 约 32 位载荷水印: L08/d:112

## 代码中的任务函数 (task-table, 8)
- phonemize("Hello world", language="en-us", backend="espeak"): L07/d:79
- KPipeline(lang_code="a") 与 voice="af_bella": L07/d:89-90
- F5TTS().infer(ref_file, ref_text, gen_text): L07/d:99-105, L08/d:80-86
- vc.convert(source=..., target_pool=[...]): L08/d:97
- sc.embed(wav, sr=24000, message=payload): L08/d:108
- model.set_target_bandwidth(6.0): L13/d:90
- semantic = codes[:, 0] 与 acoustic = codes[:, 1:]: L13/d:122-123
- rvq_encode(values, codebook_size=8, n_codebooks=4): L13/c:46

## 声音克隆与水印嵌入 (annotated-code, 9 lines)
- from f5_tts.api import F5TTS 与 tts = F5TTS(): L08/d:80-81
- ref_file="my_voice_5s.wav"、ref_text、gen_text: L07/d:101-105
- 参考文本必须与音频逐字匹配: L08/d:89
- SilentCipher(model="2024-06-01") 与 payload 字节: L08/d:106-107
- sc.embed 约 32 位: L08/d:108, 112
- sc.detect 检出载荷字节: L08/d:109

## 使用神经编解码器编码 (annotated-code, 11 lines)
- EncodecModel.encodec_model_24khz() 与 set_target_bandwidth(6.0) kbps: L13/d:89-90
- 6 kbps 对应 8 个码本: L13/d:99
- torch.no_grad()、model.encode(wav)、codes, scale = encoded[0] 与形状: L13/d:93-96
- model.decode([(codes, scale)]): L13/d:105
- from moshi.models import loaders 与 loaders.get_mimi(): L13/d:116-117
- mimi.encode(wav) 形状 (1, 8, frames@12.5Hz): L13/d:120
- semantic 与 WavLM 对齐，acoustic 含音色/韵律/噪声: L13/d:61, 122-126

## 授权校验门禁 (flow, 5 steps)
1. verify_signature(consent_record) 与 "Signed consent required": L08/d:118
2. consent_record["speaker_id"] == hash_speaker(ref_audio): L08/d:119
3. tts.infer(ref_file=ref_audio, gen_text=text): L08/d:120
4. watermark(wav, payload=consent_record["id"]): L08/d:121
5. 防篡改审计日志: L08/d:44

## 核心公式与数字 (concepts, 7)
- RVQ 第一码本量化输出，第二码本量化残差: L13/d:27
- 解码器逐帧求和所选码字: L13/d:29
- 1024 码字、8 码本、1024^8 = 10^24: L13/d:27
- 10 × 12.5 × 8 = 1000 词元: L13/d:130-134
- 玩具 RVQ codebook_size 8，bits_per_frame = n_cb * 3: L13/c:77, 84
- 24 kHz 下 12.5 ms 等于 300 采样点: L07/c:114
- upsample_rates=[8, 8, 2, 2] 得 256x: L07/d:116, 118

## 编解码器关键参数 (defaults, 7)
- EnCodec-24k 75 Hz，默认 4 码本 @ 1.5 kbps: L13/d:33, 47
- DAC-44.1k 86 Hz，最高保真，44.1 kHz 全频带: L13/d:35, 48
- SNAC-24k ~12 Hz 粗粒度，50 Hz 细节: L13/d:37, 49
- Mimi 12.5 Hz，8 码本 @ 4.4 kbps: L13/d:39, 50
- 每码取值 0–1023，共 1024 码字: L13/d:99, L13/d:27
- 8–12 码本平衡保真度与序列长度: L13/d:155
- Kokoro 输出 24 kHz，16 kHz 下游须重采样: L07/d:156

## 代表模型概览 (concepts, 7)
- Tacotron 2 seq2seq、自回归、慢且长句易晃: L07/d:26
- FastSpeech 2 时长预测、单遍快 10×: L07/d:28
- VITS 编码器 + 流式时长 + HiFi-GAN 端到端 25M: L07/d:30, L07/d:65
- F5-TTS 流匹配扩散 Transformer 5 秒 335M: L07/d:32
- Kokoro 82M CPU 可跑纯英文: L07/d:34
- KNN-VC WavLM 帧最近邻替换: L08/d:100
- Mimi 码本 0 蒸馏 WavLM，1–7 声学: L13/d:39

## 术语缩写 (glossary, 8)
- TTS 三大组件: L07/d:16-18
- VC A 的内容 B 的音色: L08/d:17
- PPG 逐帧 ASR 后验: L08/d:161
- RVQ 级联小码本: L13/d:174
- SECS > 0.70 多数人难分辨: L08/d:58
- UTMOS 无参考 MOS，真声 4.08: L07/d:54, 62
- CMOS A/B 偏好比较: L07/d:53
- PESQ / ViSQOL 与 MOS 相关: L13/d:178

## 故障排查 (troubleshooting, 8)
- "Dr. Smith" 误读为 Drive，音素化前须归一化: L07/d:153
- 未登录专有名词配兜底 G2P: L07/d:154
- 越过 ±1.0 用 np.clip(wav, -1, 1): L07/d:155
- Kokoro 24 kHz 与 16 kHz 重采样防混叠: L07/d:156
- 参考文本含标点须与音频对齐: L08/d:140
- 混响参考改用干声近麦录制: L08/d:141
- 口音语言泄漏改用 XTTS 或 VALL-E X: L08/d:143
- 12.5 Hz Mimi 混用 50 Hz EnCodec 静默失败: L13/d:156

## 选型建议 (tips, 7)
- Kokoro CPU 实时英文: L07/d:142
- F5-TTS 或 OpenVoice v2 5 秒零样本克隆: L08/d:131
- KNN-VC 或 Diff-HierVC 音色转换: L08/d:133
- 生成模型用 Mimi 或 SNAC，压缩用 Opus: L13/d:151
- Opus 每比特最优: L13/d:75
- DAC-44.1k 最高保真重建: L13/d:145
- 强制水印与授权门禁: L08/d:21, 44

## 常见问答 (qa, 5)
- 纯重构编解码从文本生成语音模糊: L13/d:19
- 单一大码本需数百万码字: L13/d:27
- Mimi 码本 0 承载内容，丢失则失真不可懂: L13/d:157
- 克隆输入文本+参考，转换输入源语音+参考: L08/d:16-17
- 少样本微调 5–30 分钟录音配一小时 LoRA: L08/d:31
