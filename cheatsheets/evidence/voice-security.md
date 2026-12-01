# Evidence: cheatsheets/voice-security.md

缩写: P06 = phases/06-speech-and-audio. L06 = P06/06-speaker-recognition-verification, L16 = P06/16-anti-spoofing-audio-watermarking, E23 = phases/18-ethics-safety-alignment/23-watermarking-synthid-stable-signature-c2pa. d = docs/en.md, c = code/main.py.

## 验证与水印签名架构 (architecture, 8 nodes, 6 edges)
- 待测语音低于 3 秒时 EER 明显退化: L06/d:142
- 反欺骗检测 AASIST 或 RawNet2 辨别真伪: L16/d:3, 37-39, 182
- 声纹编码器 ECAPA-TDNN 输出 192-d 向量: L06/d:22, 24
- 与开发集标定阈值比较余弦分数: L06/d:22, 144
- 每次 TTS 输出均注入 AudioSeal 水印: L16/d:153
- AudioSeal 16-bit 负载: L16/d:51
- C2PA 签名溯源元数据: L16/d:71, E23/d:52
- 取 3-5 段干净注册样本均值: L06/d:109-110, 143
- 水印后执行 `c2pa_sign` 签名边: L16/d:142-143

## 代码中的核心任务 (task-table, 8)
- `verify(enroll, test, threshold=0.75)`: L06/d:82
- `eer(same_scores, diff_scores)` 返回 EER 与阈值: L06/d:89, 100
- `Pipeline.from_pretrained("pyannote/speaker-diarization-3.1")`: L06/d:121
- `AudioSeal.load_generator("audioseal_wm_16bits")`: L16/d:108
- `detector.detect_watermark(watermarked, sample_rate=16000)`: L16/d:116
- `spectral_rolloff(spec, percentile=0.85)`: L16/d:82
- `watermarked_sample(n, seed_prefix, bias=0.9)`: E23/c:41
- `detect(tokens)` 计算 z-score: E23/c:52-53

## 使用 ECAPA 验证声纹 (annotated-code, 6 lines)
- `from speechbrain.pretrained import EncoderClassifier`: L06/d:105
- `EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb")`: L06/d:107
- 用 `torch.stack(...).mean(0)` 对 3-5 段干净样本求注册均值: L06/d:109-110
- `clf.similarity(enroll, clf.encode_batch(load("test.wav"))).item()`: L06/d:112
- `verdict = score > 0.25` 并按业务数据调优: L06/d:113

## 嵌入与检测 AudioSeal 水印 (annotated-code, 7 lines)
- `load_generator` 与 `load_detector`: L16/d:108-109
- `load_wav("generated.wav", sr=16000)[None, None, :]`: L16/d:111
- 16 比特负载张量: L16/d:112
- `generator.get_watermark(audio, sample_rate=16000, message=payload)`: L16/d:113
- `watermarked = audio + watermark`: L16/d:114
- `detector.detect_watermark` 返回判定结果与解出负载: L16/d:116-118

## 生成音频合规发布流程 (flow, 6 steps)
1. 存在克隆参考时先执行 `verify_consent(user_id, clone_reference)`: L16/d:139-140
2. `tts_model.synthesize(text, voice)`: L16/d:141
3. `audioseal_embed(audio, payload=build_payload(user_id, model_id))`: L16/d:142
4. `c2pa_sign(audio_with_wm, user_id, timestamp=now())` 生成清单: L16/d:143-144
5. 合规留存策略审计日志: L16/d:147
6. 在 CI 中运行水印检测器: L16/d:161

## 核心公式 (concepts, 6)
- EER 满足 FAR = FRR: L06/d:16
- AAM-softmax `cos(θ + m)`，常用 `m=0.2, s=30`: L06/d:30
- 验证 1:1、辨认 1:N 与开集定义: L06/d:12, 162-164
- 对前 K 词元哈希并为绿名单 logits 加 `δ`: E23/d:27-28
- `z-score` 为 `(green - expected) / sqrt(expected * p(1-p))`，`p=0.5`: E23/c:53, 62-64
- 比特恢复准确率定义: L16/d:185

## 常见水印方案对比 (concepts, 6)
- AudioSeal 逐帧局部嵌入，抗 MP3/AAC、EQ、±10% 变速与 +10 dB SNR: L16/d:47-49
- WavMark 32 bits/sec，会被高斯噪声或 MP3 消除: L16/d:55-58
- WaveVerify 的 FiLM 生成器、MoE 检测器与抗倒放变速: L16/d:63
- Stable Signature 微调解码器，二次微调可移除: E23/d:42-44
- SynthID-text 偏置采样不抗改写: E23/d:25-36
- 音高偏移令比特恢复率跌破 0.6: L16/d:67

## 关键基准数值 (defaults, 8)
- ECAPA 192-d 与 WavLM-large 256-d: L06/d:22
- ECAPA 典型阈值 0.25: L06/d:113
- 3-5 段干净注册样本取均值: L06/d:109
- ECAPA-TDNN 在 VoxCeleb1-O 达 0.87%、15 M 参数: L06/d:43
- ASVspoof 5 约 7.23% EER，真实环境 5-10%: L16/d:33
- AudioSeal 16-bit 负载，16 kHz 逐帧写入: L16/d:47, 51
- 检测器速度 485× realtime，比 WavMark 快 1000×: L16/d:50
- `z >= 4` 属于极强证据: E23/c:88

## 缩写词表 (glossary, 8)
- ECAPA-TDNN 一维卷积、挤压激励与注意力池化输出 192-d: L06/d:24
- PLDA 在余弦特征上算似然比: L06/d:35, 167
- AS-norm 按冒充者队列均值与标准差归一化: L06/d:36
- CM 反欺骗真伪判别模型: L16/d:182
- SASV 声纹验证加 CM 融合系统: L16/d:183
- AASIST 频谱图注意力网络 SOTA 模型: L16/d:37, 187
- C2PA 防篡改签名来源元数据: E23/d:52, 107
- SynthID 覆盖文本、图像、音频与视频: E23/d:104

## 故障排查 (troubleshooting, 8)
- VoxCeleb 网视频与电话信道不匹配: L06/d:141
- 短于 3 秒导致 EER 恶化: L06/d:142
- 含噪注册样本污染锚点，需 ≥3 段干净录音: L06/d:143
- 模长主导得分时应先 L2 归一化: L06/d:145
- AASIST 过拟合 ASVspoof LA 需校准: L16/d:162
- 变调抹除水印需配被动检测兜底: L16/d:163
- 重编码剥离 C2PA 需叠加水印: L16/d:164
- 文本水印无法经受同义改写: E23/d:64

## 选型指南 (tips, 6)
- 闭集 1:1 边缘端用 ECAPA-TDNN + 余弦阈值: L06/d:133
- 开集云端用 WavLM-SV + AS-norm: L06/d:134
- 说话人分离用 `pyannote/speaker-diarization-3.1`: L06/d:135
- 每次 TTS 输出都嵌入 AudioSeal: L16/d:153
- 声纹解锁用 AASIST + ECAPA 集成加活体挑战: L16/d:154
- 呼叫中心抽样 20% 跑 AASIST: L16/d:155

## 常见问题 (qa, 5)
- 变调可破坏水印，因此检测与水印需并用: L16/d:18, 67
- 活体口令防回放但防不住实时克隆: L16/d:165
- 未见 SynthID 信号不能证明为真: E23/d:63
- 元数据易被剥离而信息丰富、水印持久但比特少: E23/d:55-56
- 报告 EER 时须一并给出 `threshold_at_eer`: L06/d:100
