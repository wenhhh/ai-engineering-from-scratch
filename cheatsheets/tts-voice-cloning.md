---
id: tts-voice-cloning
title: 语音合成、声音克隆与音频编解码器
code: TV
subtitle: 文本转音素转梅尔谱再转波形、带授权与水印的声音克隆，以及基于 RVQ 编解码器的音频离散化。
hue: 320
sources: phases/06-speech-and-audio/07-text-to-speech, phases/06-speech-and-audio/08-voice-cloning-conversion, phases/06-speech-and-audio/13-neural-audio-codecs
source_hash: 0c206b955d3a0633
---

## TTS 与克隆流水线
type: architecture
from: phases/06-speech-and-audio/07-text-to-speech/docs/en.md, phases/06-speech-and-audio/08-voice-cloning-conversion/docs/en.md

```arch
node | text | 1,1 | 输入文本 | 先做文本归一化 | client
node | g2p | 2,1 | 音素转换 | espeak, G2P 回退 | process
node | ac | 3,1 | 声学模型 | 文本到 80 通道梅尔 | model
node | voc | 4,1 | 声码器 | HiFi-GAN 转波形 | model
node | ref | 2,2 | 参考音频 | 5 秒音频及文本 | store
node | spk | 3,2 | 说话人编码 | 说话人嵌入向量 | model
node | wm | 4,2 | 音频水印 | ~32 位载荷标识 | process
edge | text | g2p |
edge | g2p | ac | 音素
edge | ac | voc | 梅尔谱
edge | ref | spk |
edge | spk | ac | 嵌入
edge | voc | wm | 波形
```

## 代码中的任务函数
type: task-table
from: phases/06-speech-and-audio/07-text-to-speech/docs/en.md, phases/06-speech-and-audio/08-voice-cloning-conversion/docs/en.md, phases/06-speech-and-audio/13-neural-audio-codecs/docs/en.md, phases/06-speech-and-audio/13-neural-audio-codecs/code/main.py
span: 2

| 任务 | 代码 |
|---|---|
| 文本转音素序列 | `phonemize("Hello world", language="en-us", backend="espeak")` |
| CPU 端运行 Kokoro | `KPipeline(lang_code="a")`，再调用 `tts(text, voice="af_bella")` |
| 零样本声音克隆 | `F5TTS().infer(ref_file=<wav>, ref_text=<text>, gen_text=<text>)` |
| 音色转换 | `vc.convert(source=<wav>, target_pool=[<wav>, <wav>])` |
| 嵌入隐蔽音频水印 | `sc.embed(wav, sr=24000, message=payload)` |
| 6 kbps 码率 EnCodec | `model.set_target_bandwidth(6.0)` |
| 拆分 Mimi 语义与声学码 | `semantic = codes[:, 0]`, `acoustic = codes[:, 1:]` |
| 教学级玩具 RVQ 编码 | `rvq_encode(values, codebook_size=8, n_codebooks=4)` |

## 声音克隆与水印嵌入
type: annotated-code
lang: python
from: phases/06-speech-and-audio/08-voice-cloning-conversion/docs/en.md, phases/06-speech-and-audio/07-text-to-speech/docs/en.md

```python
from f5_tts.api import F5TTS
tts = F5TTS()
wav = tts.infer(ref_file="my_voice_5s.wav",                    # 5 秒参考音频
    ref_text="The quick brown fox jumps over the lazy dog.",    # 文本须逐字精确匹配
    gen_text="Please remind me to water the plants.")
sc = SilentCipher(model="2024-06-01")
payload = b"consent_id:abc123;ts:1745353200"
watermarked = sc.embed(wav, sr=24000, message=payload)  # 嵌入约 32 位水印载荷
detected = sc.detect(watermarked, sr=24000)             # 检出原始载荷字节
```

## 使用神经编解码器编码
type: annotated-code
lang: python
from: phases/06-speech-and-audio/13-neural-audio-codecs/docs/en.md

```python
model = EncodecModel.encodec_model_24khz()
model.set_target_bandwidth(6.0)            # 单位 kbps，对应 8 个码本
with torch.no_grad():
    encoded = model.encode(wav)
codes, scale = encoded[0]                  # (1, n_codebooks, n_frames)
wav_recon = model.decode([(codes, scale)])
mimi = loaders.get_mimi()                  # 来自 moshi.models
codes = mimi.encode(wav)                   # (1, 8, frames@12.5Hz)
semantic = codes[:, 0]                     # 第 0 码本：与 WavLM 对齐的语义内容
acoustic = codes[:, 1:]                    # 其余码本：音色、韵律与环境声
```

## 授权校验门禁
type: flow
from: phases/06-speech-and-audio/08-voice-cloning-conversion/docs/en.md

1. **Gate**: `verify_signature(consent_record)` 必须通过，否则报错 `"Signed consent required"`。
2. **Speaker**: `consent_record["speaker_id"]` 必须等于 `hash_speaker(ref_audio)`。
3. **Clone**: 调用 `tts.infer(ref_file=ref_audio, gen_text=text)` 合成音频。
4. **Mark**: 调用 `watermark(wav, payload=consent_record["id"])` 嵌入追溯水印。
5. **Log**: 将授权记录写入防篡改审计日志。

## 核心公式与数字
type: concepts
from: phases/06-speech-and-audio/13-neural-audio-codecs/docs/en.md, phases/06-speech-and-audio/13-neural-audio-codecs/code/main.py, phases/06-speech-and-audio/07-text-to-speech/docs/en.md, phases/06-speech-and-audio/07-text-to-speech/code/main.py

- **RVQ**: 第 1 级码本量化编码器输出，后续每一级码本依次量化上一级残差。
- **解码重建**: 解码器将每帧在各个码本选出的向量直接相加。
- **组合词表**: 8 个各含 1024 个码字的码本可表示 $1024^8 = 10^{24}$ 种状态。
- **语言模型词元数**: 10 秒 Mimi 音频产生 $10 \times 12.5 \times 8 = 1000$ 个词元。
- **玩具 RVQ 比特数**: 8 个码字占 3 bit，每帧比特数为 `3 × 码本数`。
- **梅尔帧移**: 24 kHz 采样率下 12.5 ms 帧移等于 300 个采样点。
- **HiFi-GAN 上采样**: 步长 `8, 8, 2, 2` 合计 256 倍，将梅尔帧率还原为音频采样率。

## 编解码器关键参数
type: defaults
from: phases/06-speech-and-audio/13-neural-audio-codecs/docs/en.md, phases/06-speech-and-audio/07-text-to-speech/docs/en.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| EnCodec-24k 帧率 | 75 Hz | 默认 4 个码本 @ 1.5 kbps |
| DAC-44.1k 帧率 | 86 Hz | 保真度最高，支持全频带 44.1 kHz |
| SNAC-24k 粗粒度帧率 | ~12 Hz | 细节层运行在 50 Hz |
| Mimi 帧率 | 12.5 Hz | 8 个码本 @ 4.4 kbps |
| 单码本码字数 | 1024 | 每个编码取值 0–1023 |
| 常用码本总数 | 8-12 | 更多码本提升音质但拉长序列 |
| Kokoro 输出采样率 | 24 kHz | 接入 16 kHz 下游须先重采样 |

## 代表模型概览
type: concepts
from: phases/06-speech-and-audio/07-text-to-speech/docs/en.md, phases/06-speech-and-audio/08-voice-cloning-conversion/docs/en.md, phases/06-speech-and-audio/13-neural-audio-codecs/docs/en.md

- **Tacotron 2**: 自回归 seq2seq，速度慢且长文本容易跳字漏词。
- **FastSpeech 2**: 引入时长预测器，单遍并行生成，比 Tacotron 快 10 倍。
- **VITS**: 编码器、流式时长建模与 HiFi-GAN 端到端联合训练，参数约 25M。
- **F5-TTS**: 流匹配扩散 Transformer，仅需 5 秒样本即可克隆，约 335M。
- **Kokoro**: 82M 参数、可在 CPU 实时运行，仅支持英语。
- **KNN-VC**: 将每帧 WavLM 源特征替换为目标音色池中的最近邻帧。
- **Mimi**: 码本 0 蒸馏自 WavLM 语义特征，码本 1–7 负责声学细节。

## 术语缩写
type: glossary
from: phases/06-speech-and-audio/07-text-to-speech/docs/en.md, phases/06-speech-and-audio/08-voice-cloning-conversion/docs/en.md, phases/06-speech-and-audio/13-neural-audio-codecs/docs/en.md

- **TTS**: 文本转语音，由文本前端、声学模型与声码器三部分组成。
- **VC**: 音色转换（Voice Conversion），将说话人 A 的内容改用 B 的音色说出。
- **PPG**: 音素后验图（Phonetic Posteriorgram），将逐帧 ASR 后验作为内容表征。
- **RVQ**: 残差矢量量化（Residual Vector Quantization），多级小码本级联量化。
- **SECS**: 说话人嵌入余弦相似度，高于 0.70 时多数听众已难以分辨差异。
- **UTMOS**: 无参考平均意见分预测器，真实人声得分约 4.08。
- **CMOS**: 对比平均意见分，衡量 A 与 B 的主观偏好差异。
- **PESQ / ViSQOL**: 与人工 MOS 高度相关的客观语音质量指标。

## 故障排查
type: troubleshooting
from: phases/06-speech-and-audio/07-text-to-speech/docs/en.md, phases/06-speech-and-audio/08-voice-cloning-conversion/docs/en.md, phases/06-speech-and-audio/13-neural-audio-codecs/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| `"Dr."` 被念成 `"Drive"` | 缺少文本归一化前端 | 送入音素转换前先做文本归一化 |
| 专有名词发音严重错误 | 词表外未登录词（OOV） | 配备兜底的字素转音素（G2P）模型 |
| 合成波形幅值超出 `±1.0` | 梅尔谱归一化尺度不一致 | 使用 `np.clip(wav, -1, 1)` 限幅 |
| 下游流水线出现频谱混叠 | 将 24 kHz Kokoro 直接喂给 16 kHz | 下游消费前先重采样对齐 |
| 声音克隆对齐错乱 | 参考文本与参考音频内容不符 | 逐字（含标点）精确匹配音频 |
| 克隆音频带有明显回声 | 参考录音环境混响过重 | 在干声环境近麦录制参考样本 |
| 法语克隆仍带原说话人口音 | 跨语种发音特征泄漏 | 改用 XTTS 或 VALL-E X |
| 音频语言模型静默失败 | 混用了 12.5 Hz Mimi 与 50 Hz EnCodec | 全链路严格保持单一帧率 |

## 选型建议
type: tips
from: phases/06-speech-and-audio/07-text-to-speech/docs/en.md, phases/06-speech-and-audio/08-voice-cloning-conversion/docs/en.md, phases/06-speech-and-audio/13-neural-audio-codecs/docs/en.md

- CPU 实时英文合成：选用 Kokoro。
- 5 秒参考样本零样本克隆：选用 F5-TTS 或 OpenVoice v2。
- 将既有语音改写为目标音色：选用 KNN-VC 或 Diff-HierVC。
- 在音频词元上训练生成式语言模型：从 Mimi 或 SNAC 起步。
- 纯网络压缩传输管线：选用 Opus，单位比特音质最优。
- 追求极高保真重建：选用 DAC-44.1k。
- 每次声音克隆都必须强制绑定水印与授权记录。

## 常见问答
type: qa
from: phases/06-speech-and-audio/13-neural-audio-codecs/docs/en.md, phases/06-speech-and-audio/08-voice-cloning-conversion/docs/en.md

- **为什么要拆分语义词元与声学词元？** 纯重构导向的词元直接从文本生成语音时容易含糊不清。
- **为什么用 RVQ 而不用单个大码本？** 单一大码本若要达到同等表达力需要数百万个码字。
- **Mimi 中哪个码本最关键？** 第 0 号码本；一旦丢失，合成语音的可懂度会彻底崩塌。
- **声音克隆与音色转换有何区别？** 克隆以文本和参考音为输入；转换以源语音和目标音为输入。
- **少样本微调音色需要多少数据？** 通常需 5–30 分钟目标说话人录音，LoRA 微调约一小时。
