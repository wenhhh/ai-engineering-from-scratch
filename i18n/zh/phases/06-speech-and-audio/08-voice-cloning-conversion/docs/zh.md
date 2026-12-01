# 声音克隆与声音转换(声音克隆和声音转换)

> 声音用别人的声音阅读你的文本;声音转换保留你所说的内容,而将声音转换为别人的声音.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 06（说话人识别），阶段 6 · 07（文本转语音）
**Time:** ~75 分钟

## 问题问题问题

2026年,使用消费级GPU和5秒音频就足以高质量克隆任何人的声音――ElevenLabs、F5-TTS、OpenVoice v2 和 VoiceBox都提供零样本或少样本克隆――这种技术既可造福用户 (无障碍文本转语音、配音、辅助发声),也可成为武器 (诈电话、政治深度伪造、知识产权盗窃)

两项密切相关任务:

- **声音克隆（Voice Cloning，文本转语音侧）：**文本 + 5 秒参考声音 → 该声音说出的音频──
- **声音转换（Voice Conversion，语音侧）：**源音频(A 说 X) + B 的参考声音 → B 说 X 的音频。

两者都将波形分解为内容"",说话者与人",再组合一个来源的内容与另一来源的说话者身份.

交付时关键约束是:**欧盟（《人工智能法案》，2026 年 8 月开始执行）和加利福尼亚州（AB 2905，2025 年生效）在法律上要求水印与授权门控**流水线必须嵌入不可听水印,并拒绝未经批准的克隆.

## 概念:概念

![声音克隆与转换：分解、替换说话人、重新组合](../assets/voice-cloning.svg)

**零样本克隆（Zero-Shot Cloning）。**编码器将其映射为编码器嵌入,文本转语音(文本到语音,TTS) 解码器以该嵌入和文本为条件生成──

采用者包括F5-TTS(2024) 、您的TTS(2022) 、XTTS v2(2024) 、OpenVoice v2(2024) 。

**少样本微调（Few-Shot Fine-Tuning）。**录制目标声音 530分钟,对基础模型进行一小时低级适配(低级适应,LoRA) 微调,质量从尚可跃升到难以区分──Coqui 和 ElevenLabs 都支持这种模式,社区也使用它微调 F5-TTS──

**声音转换（Voice Conversion，VC）。**分类:

- **识别–合成（Recognition-Synthesis）。**用类似自动语音识别的模型提取内容表示 (如软音素后验概率、音素后验概率图 PPG),再用目标说话人嵌入重新合成──对语言和口音变化稳健,KNN-VC(2023)、Diff-HierVC(2023) 采用它──
- **解耦（Disentanglement）。**训练自编码器,在瓶的潜在空间中分离内容、说话人和律,推理时替换说话的人嵌入──质量较低但更快,AutoVC(2019) 和VITS-VC 变体采用它──

**基于神经编解码器的克隆（Neural Codec-Based Cloning，2024 年以后）。**音频视频视频为 SoundStream / EnCodec 的离散词元,在这些词元上训练大型自归或流匹配模型──短提示词元下质量与ElevenLabs相当──

### 伦理不是附加功能(道德的部分,不是一个螺栓)

**水印（Watermarking）。**珀斯 (Perth) 和SilentCipher (SilentCipher) 将在2024年约1632位标识嵌入音频,人耳无法察觉.

**授权门控（Consent Gates）。**每个克隆输出都必须关联可验证的同意记录,例如本人罗希特 于2026-04-22 授权此声音用于X 用途──存入可检查改的日志──

**检测（Detection）。**挑战赛公布:面对 ElevenLabs、VALL-E 2 和 Bark 输出,最先进的检测器等错误率为0.82.3%──

### 2026 年数据 (数字)

| 模型 | 零样本？ | SECS（目标相似度） | WER（可懂度） | 参数量 |
|-------|-----------|--------------------|--------------|--------|
| F5-TTS | 是 | 0.72 | 2.1% | 3.35 亿 |
| XTTS v2 | 是 | 0.65 | 3.5% | 4.7 亿 |
| OpenVoice v2 | 是 | 0.70 | 2.8% | 2.2 亿 |
| VALL-E 2 | 是 | 0.77 | 2.4% | 3.7 亿 |
| VoiceBox | 是 | 0.78 | 2.1% | 3.3 亿 |

说话人嵌入余弦相似度 (Speaker Embedding Cosine Similarity,SECS)>0.70 时,大多数听者通常无法输出与目标区分.

```figure
sp-voice-factorize
```

## 动手实现(建立它)

### 第1步:以识别合成方式分解,main.py 中的纯代码演示(步骤1:分解与识别合成 (仅在main.py 中进行代码演示))

```python
def clone_pipeline(ref_audio, text, target_embedder, tts_model):
    speaker_emb = target_embedder.encode(ref_audio)
    mel = tts_model(text, speaker=speaker_emb)
    return vocoder(mel)
```

概念简单,主要实现体量在`tts_model`和说话人编码器中.

### 第2步:用F5-TTS 零样本克隆(步骤2:F5-TTS的零射击克隆)

```python
from f5_tts.api import F5TTS
tts = F5TTS()
wav = tts.infer(
    ref_file="rohit_5s.wav",
    ref_text="The quick brown fox jumps over the lazy dog.",
    gen_text="Please add milk and bread to my list.",
)
```

转录必须与音频完全一致,不匹配会破坏对齐.

### 第3步:用KNN-VC 转换声音(步骤3:用KNN-VC转换语音)

```python
import torch
from knnvc import KNNVC  # 2023 model, https://github.com/bshall/knn-vc
vc = KNNVC.load("wavlm-base-plus")
out_wav = vc.convert(source="my_voice.wav", target_pool=["alice_1.wav", "alice_2.wav"])
```

KNN-VC 用WavLM 提取源音频与目标池的逐嵌入,再使用目标池中近邻替换每个源──这是非参数方法,一分钟目标语音即可使用──

### 第4步:嵌入水印(步骤4:嵌入一个水印)

```python
from silentcipher import SilentCipher
sc = SilentCipher(model="2024-06-01")
payload = b"consent_id:abc123;ts:1745353200"
watermarked = sc.embed(wav, sr=24000, message=payload)
detected = sc.detect(watermarked, sr=24000)   # returns payload bytes
```

载荷约32位,经 MP3 重编码并加入轻微噪音后仍可检测──

### 第5步:授权门控(第5步:同意门)

```python
def cloned_inference(text, ref_audio, consent_record):
    assert verify_signature(consent_record), "Signed consent required"
    assert consent_record["speaker_id"] == hash_speaker(ref_audio)
    wav = tts.infer(ref_file=ref_audio, gen_text=text)
    wav = watermark(wav, payload=consent_record["id"])
    return wav
```

## 实际应用 (使用它)

2026 年技术:

| 情况 | 选择 |
|-----------|------|
| 5 秒零样本克隆、开源 | F5-TTS 或 OpenVoice v2 |
| 商业生产克隆 | ElevenLabs Instant Voice Clone v2.5 |
| 声音转换（改写声音） | KNN-VC 或 Diff-HierVC |
| 多说话人微调 | StyleTTS 2 加说话人适配器 |
| 跨语言克隆 | XTTS v2 或 VALL-E X |
| 深度伪造检测 | Wav2Vec2-AASIST |

## 常见陷 (陷)

- **参考转录不对齐。**标准标准要求参考文本与参考音频完全匹配,包括标点.
- **参考音频有混响。**声声会破坏克隆效果――录制干声,并靠近麦克风――
- **情绪不匹配。**通过快速的参考声音,将使所有产品都显得快乐.
- **语言泄漏。**克隆英语说话人后要求说法语,常常带有原口音;使用跨语言模型 ((XTTS、VALL-E X) ⋅
- **没有水印。**2026年8月起,在欧盟无法合法交付.

## 交付成果(发送它)

保存为`outputs/skill-voice-cloner.md`◎设计包含授权门控、水印和质量目标的化或转换流水线.

## 练习(练习)

1. **简单。**运行`code/main.py`通过计算两个说话人在替换前后的余弦相似度,演示说话人嵌入替换.
2. **中等。**用OpenVoice v2 克隆自己的声音,测量参考与克隆之间的SECS,并通过语 测量字符错误率(Character Error Rate,CER) ⋅
3. **困难。**对于20个克隆输出加上SilentCipher水印,进行 128 kbps MP3编解码后检测载荷,报告比特准确率.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 零样本克隆（Zero-Shot Clone） | 5 秒足够 | 预训练模型加说话人嵌入，不需训练。 |
| 音素后验概率图（Phonetic Posteriorgram，PPG） | 音素后验图 | 逐帧 ASR 后验概率，用作语言无关内容表示。 |
| KNN-VC | 最近邻转换 | 用最近的目标池帧替换每个源帧。 |
| 神经编解码 TTS（Neural Codec TTS） | VALL-E 风格 | 对 EnCodec/SoundStream 词元建模的自回归模型。 |
| 水印（Watermark） | 不可听签名 | 嵌入音频、经重编码仍保留的比特。 |
| 说话人嵌入余弦相似度（SECS） | 克隆保真度 | 目标与克隆说话人嵌入的余弦相似度。 |
| AASIST | 深度伪造检测器 | 检测合成语音的防伪模型。 |

## 延伸阅读(进一步阅读)

- [Chen 等（2024）：F5-TTS 论文](https://arxiv.org/abs/2410.06885)开源最先进的零样本克隆.
- [Baevski 等 / Microsoft（2023）：VALL-E 论文](https://arxiv.org/abs/2301.02111)和 [VALL-E 2 论文（2024）](https://arxiv.org/abs/2406.05370)们都在着.
- [Qian 等（2019）：AutoVC 论文](https://arxiv.org/abs/1905.05879)基于解的声音转换.
- [Baas、Waubert de Puiseau、Kamper（2023）：KNN-VC 论文](https://arxiv.org/abs/2305.18975)基于检索的声音转换.
- [SilentCipher（2024）：音频水印](https://github.com/sony/silentcipher)可用于生产的32位音频水印
- [ASVspoof 2025 结果](https://www.asvspoof.org/)检测器与合成器的抗争竞赛,2026年更新.
