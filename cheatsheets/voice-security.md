---
id: voice-security
title: 声纹验证、反欺骗与音频水印
code: SV
subtitle: 注册并校验说话人声纹、检测伪造合成语音，并为每次生成的语音嵌入水印与 C2PA 签名。
hue: 0
sources: phases/06-speech-and-audio/06-speaker-recognition-verification, phases/06-speech-and-audio/16-anti-spoofing-audio-watermarking, phases/18-ethics-safety-alignment/23-watermarking-synthid-stable-signature-c2pa
source_hash: 724639f70381c5ae
---

## 验证与水印签名架构
type: architecture
from: phases/06-speech-and-audio/06-speaker-recognition-verification/docs/en.md, phases/06-speech-and-audio/16-anti-spoofing-audio-watermarking/docs/en.md

```arch
node | test | 1,1 | 待测语音 | 3 秒及以上 | client
node | cm | 2,1 | 反欺骗检测 | AASIST 或 RawNet2 | model
node | emb | 3,1 | 声纹编码器 | ECAPA-TDNN, 192-d | model
node | score | 4,1 | 余弦打分 | 阈值取自验证集 | process
node | gen | 1,2 | TTS 输出 | 每次语音生成 | model
node | wm | 2,2 | AudioSeal | 16-bit 负载水印 | process
node | c2pa | 3,2 | C2PA 清单 | 密码学签名元数据 | store
node | enr | 4,2 | 声纹注册库 | 3 至 5 段干净均值 | store
edge | test | cm | 真伪判定
edge | cm | emb | 真人语音
edge | emb | score |
edge | enr | score | 注册锚点
edge | gen | wm |
edge | wm | c2pa | 签名
```

## 代码中的核心任务
type: task-table
from: phases/06-speech-and-audio/06-speaker-recognition-verification/docs/en.md, phases/06-speech-and-audio/16-anti-spoofing-audio-watermarking/docs/en.md, phases/18-ethics-safety-alignment/23-watermarking-synthid-stable-signature-c2pa/code/main.py
span: 2

| 任务 | 代码 |
|---|---|
| 验证说话人身份 | `verify(enroll, test, threshold=0.75)` |
| 计算 EER 与对应阈值 | `eer(same_scores, diff_scores)` |
| 会议说话人日志分离 | `Pipeline.from_pretrained("pyannote/speaker-diarization-3.1")` |
| 加载音频水印生成器 | `AudioSeal.load_generator("audioseal_wm_16bits")` |
| 检测音频水印与负载 | `detector.detect_watermark(watermarked, sample_rate=16000)` |
| 简化版伪造语音特征 | `spectral_rolloff(spec, percentile=0.85)` |
| 简化版文本水印采样 | `watermarked_sample(n, seed_prefix, bias=0.9)` |
| 计算绿名单词元 z-score | `detect(tokens)` |

## 使用 ECAPA 验证声纹
type: annotated-code
lang: python
from: phases/06-speech-and-audio/06-speaker-recognition-verification/docs/en.md

```python
from speechbrain.pretrained import EncoderClassifier
clf = EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb")
enroll = torch.stack([clf.encode_batch(load(x))           # 取 3-5 段干净样本
                      for x in enrollment_clips]).mean(0)  # 求向量均值作为注册模板
score = clf.similarity(enroll, clf.encode_batch(load("test.wav"))).item()
verdict = score > 0.25                                     # 根据业务数据调定阈值
```

## 嵌入与检测 AudioSeal 水印
type: annotated-code
lang: python
from: phases/06-speech-and-audio/16-anti-spoofing-audio-watermarking/docs/en.md

```python
generator = AudioSeal.load_generator("audioseal_wm_16bits")
detector = AudioSeal.load_detector("audioseal_detector_16bits")
audio = load_wav("generated.wav", sr=16000)[None, None, :]
payload = torch.tensor([[1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0]])
watermark = generator.get_watermark(audio, sample_rate=16000, message=payload)
watermarked = audio + watermark
result, decoded_payload = detector.detect_watermark(watermarked, sample_rate=16000)
```

## 生成音频合规发布流程
type: flow
from: phases/06-speech-and-audio/16-anti-spoofing-audio-watermarking/docs/en.md

1. **授权校验**: 若传入声音克隆参考，先调用 `verify_consent(user_id, clone_reference)`。
2. **语音合成**: 调用 `tts_model.synthesize(text, voice)` 生成语音。
3. **嵌入水印**: 调用 `audioseal_embed(audio, payload=build_payload(user_id, model_id))`。
4. **C2PA 签章**: 运行 `c2pa_sign(audio_with_wm, user_id, timestamp=now())` 生成来源清单。
5. **审计留存**: 按数据留存策略写入不可篡改审计日志。
6. **持续抽检**: 在 CI 流水线中定期运行水印检测器。

## 核心公式
type: concepts
from: phases/06-speech-and-audio/06-speaker-recognition-verification/docs/en.md, phases/18-ethics-safety-alignment/23-watermarking-synthid-stable-signature-c2pa/docs/en.md, phases/18-ethics-safety-alignment/23-watermarking-synthid-stable-signature-c2pa/code/main.py, phases/06-speech-and-audio/16-anti-spoofing-audio-watermarking/docs/en.md

- **EER**: 等错误率，即误接受率（FAR）与误拒绝率（FRR）相等时的工作点。
- **AAM-softmax**: 对正类角度施加加性间隔 $\cos(\theta + m)$，常用 $m = 0.2$、$s = 30$。
- **任务模式**: 验证为 1:1 比对；辨认为 1:N 检索；开集指测试集中含未注册说话人。
- **绿名单（Green list）**: 对前 K 个词元哈希分组，为绿名单词元的 logits 加上偏置 $\delta$。
- **z-score**: `(绿名单命中数 - 期望) / sqrt(n * p * (1 - p))`，其中 $p = 0.5$。
- **比特恢复准确率**: 经过音频攻击或压缩后仍能正确解出的负载比特比例。

## 常见水印方案对比
type: concepts
from: phases/06-speech-and-audio/16-anti-spoofing-audio-watermarking/docs/en.md, phases/18-ethics-safety-alignment/23-watermarking-synthid-stable-signature-c2pa/docs/en.md

- **AudioSeal**: 局部逐帧嵌入，可抗 MP3、AAC、均衡器、±10% 变速与 +10 dB 信噪比噪声。
- **WavMark**: 容量 32 比特/秒，但高斯噪声或 MP3 压缩即可将其抹除。
- **WaveVerify**: 采用 FiLM 生成器与 MoE 检测器，可抗倒放与变速攻击。
- **Stable Signature**: 将水印微调进图像解码器权重，二次微调解码器即可破坏。
- **SynthID-text**: 通过偏置下一词元采样写入水印，转写改写即可消去。
- **变调攻击**: 几乎所有音频水印在遭遇音高偏移后的比特恢复准确率均低于 0.6。

## 关键基准数值
type: defaults
from: phases/06-speech-and-audio/06-speaker-recognition-verification/docs/en.md, phases/06-speech-and-audio/16-anti-spoofing-audio-watermarking/docs/en.md, phases/18-ethics-safety-alignment/23-watermarking-synthid-stable-signature-c2pa/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| ECAPA 嵌入维度 | 192-d | WavLM-large 为 256 维 |
| ECAPA 判别阈值 | 0.25 | SpeechBrain 典型起步值，需按数据校准 |
| 注册样本数量 | 3-5 | 取干净录音求向量均值 |
| ECAPA 在 VoxCeleb1-O | 0.87% | EER 指标，参数量约 15M |
| ASVspoof 5 SOTA | ~7.23% | EER；真实开放场景下通常为 5-10% |
| AudioSeal 负载长度 | 16-bit | 16 kHz 下逐帧局部嵌入 |
| AudioSeal 检测速度 | 485× realtime | 比 WavMark 快约 1000 倍 |
| 文本水印 z-score | 4 | z >= 4 即为极强的水印证据 |

## 缩写词表
type: glossary
from: phases/06-speech-and-audio/06-speaker-recognition-verification/docs/en.md, phases/06-speech-and-audio/16-anti-spoofing-audio-watermarking/docs/en.md, phases/18-ethics-safety-alignment/23-watermarking-synthid-stable-signature-c2pa/docs/en.md

- **ECAPA-TDNN**: 基于一维卷积、挤压激励与注意力池化提取 192 维声纹的模型。
- **PLDA**: 概率线性判别分析，在余弦特征之上执行似然比打分。
- **AS-norm**: 自适应分数归一化，利用冒充者样本群统计量校准每个得分。
- **CM**: 反欺骗对策模型，用于区分真人录音与合成伪造语音。
- **SASV**: 抗欺骗说话人验证，将声纹验证与反欺骗融为一体的生物认证系统。
- **AASIST**: 基于频谱图图注意力网络的反欺骗前沿模型。
- **C2PA**: 具备密码学签名和防篡改校验的内容来源元数据规范。
- **SynthID**: 覆盖文本、图像、音频与视频的多模态内容水印体系。

## 故障排查
type: troubleshooting
from: phases/06-speech-and-audio/06-speaker-recognition-verification/docs/en.md, phases/06-speech-and-audio/16-anti-spoofing-audio-watermarking/docs/en.md, phases/18-ethics-safety-alignment/23-watermarking-synthid-stable-signature-c2pa/docs/en.md

| 现象 | 原因 | 解决方法 |
|---|---|---|
| 电话语音上 EER 明显升高 | 模型仅在 VoxCeleb 网络视频上训练 | 在目标电话信道上重新评估与微调 |
| 验证 EER 急剧恶化 | 待测音频时长不足 3 秒 | 收集更长语音片段后再打分 |
| 个别说话人注册模板总是失败 | 某段注册录音存在严重底噪 | 改用 3 段以上干净录音取均值 |
| 向量模长主导了相似度分数 | 嵌入向量未做 L2 归一化 | 计算分数前先执行 L2 归一化 |
| 检测器在真实业务中频繁失灵 | AASIST 过拟合了 ASVspoof LA 数据集 | 使用业务域实采音频重新校准 |
| 音频编辑后水印检不出 | 遭遇大幅度变调处理 | 保留无水印被动检测作为兜底 |
| 经平台转存后 C2PA 清单丢失 | 转码与重编码剥离了文件元数据 | 与 AudioSeal 音频水印联合使用 |
| 文本水印在摘要后消失 | 文本改写破坏了 n-gram 绿名单链 | 切勿单独依赖文本水印做最终判定 |

## 选型指南
type: tips
from: phases/06-speech-and-audio/06-speaker-recognition-verification/docs/en.md, phases/06-speech-and-audio/16-anti-spoofing-audio-watermarking/docs/en.md

- 端侧闭集 1:1 验证：选用 ECAPA-TDNN 配余弦相似度阈值。
- 云端开集识别：选用 WavLM-SV 配合 AS-norm 分数归一化。
- 会议与播客说话人分离：选用 `pyannote/speaker-diarization-3.1`。
- 发布 TTS 或声音克隆服务：为每段输出默认加注 AudioSeal 水印。
- 声纹解锁门禁：串联 AASIST 与 ECAPA 集成打分，并加入随机文本活体挑战。
- 呼叫中心防欺诈：对 20% 通话抽样送入 AASIST 检测。

## 常见问题
type: qa
from: phases/06-speech-and-audio/16-anti-spoofing-audio-watermarking/docs/en.md, phases/18-ethics-safety-alignment/23-watermarking-synthid-stable-signature-c2pa/docs/en.md, phases/06-speech-and-audio/06-speaker-recognition-verification/docs/en.md

- **上水印好还是上检测器好？** 两者都要部署，因为变调攻击就能破坏绝大多数水印。
- **随机口令活体挑战能防住克隆吗？** 它可以拦截录音回放，但防不住毫秒级实时变声克隆。
- **未检出 SynthID 信号就一定是人类创作吗？** 不是，其他模型或未加水印的系统也不会带该信号。
- **为什么要同时用 C2PA 和水印？** 元数据信息丰富但极易在转码时被剥离，水印则保留在波形中但负载比特有限。
- **汇报 EER 时应当同时给出什么？** 必须同时报告 EER 数值与取得该 EER 时的判定阈值。
