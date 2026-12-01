# 声音克隆与声音转换(आवाज क्लोनिंग और आवाज रूपांतरण)

> 声克隆用别人的声音阅读你的文本;声音转换保留你所说的内容,而将声音转变为别人的声音── दोनों एक ही प्रकार के विघटन पर निर्भर करते हैंः

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 06（说话人识别），阶段 6 · 07（文本转语音）
**Time:** ~75 分钟

## 问题(प्रश्न)

2026 साल, खपत स्तर के जीपीयू और 5 सेकंड के लिए पर्याप्त ध्वनि का उपयोग करके किसी भी व्यक्ति की आवाज को उच्च गुणवत्ता वाले रूप से विकसित किया गया है।

दो गहन संबंधित कार्य:

- **声音克隆（Voice Cloning，文本转语音侧）：**文本 + 5 秒参考声音 → The sound says बाहर आया音频──
- **声音转换（Voice Conversion，语音侧）：**源音频(A 说 X) + B 的参考声音 → B 说 X 的音频。

 दोनों को सामग्री में तब्दील कर दिया जाएगा  वार्ताकार और व्यक्ति, पुनः एक स्रोत की सामग्री को दूसरे स्रोत के वार्ताकार के रूप में पुनः गठबंधन करेगा

2026 साल के वितरण के दौरान एक महत्वपूर्ण बंधन यह हैः**欧盟（《人工智能法案》，2026 年 8 月开始执行）和加利福尼亚州（AB 2905，2025 年生效）在法律上要求水印与授权门控**流水线必须嵌入不可听水印,并拒绝未经同意的克隆──

## 概念(कन्सेप्ट)

![声音克隆与转换：分解、替换说话人、重新组合](../assets/voice-cloning.svg)

**零样本克隆（Zero-Shot Cloning）。**5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा 5 सेकंड का एक टुकड़ा एक टुकड़ा एक टुकड़ा है।

采用者包括 F5-TTS(2024) 、YourTTS(2022) 、XTTS v2(2024) 、OpenVoice v2(2024) 👇

**少样本微调（Few-Shot Fine-Tuning）。**录制目标声音 530 分钟, बुनियादी मॉडल पर एक小时低级适配进行(Low-Rank Adaptation,LoRA) लघु调,质量从尚可跃升到难以区分──Coqui 和 ElevenLabs 都支持这种模式,社区也使用它微调 F5-TTS──

**声音转换（Voice Conversion，VC）。**विभाजनः

- **识别–合成（Recognition-Synthesis）。**इस प्रकार के उदाहरण के लिए, एक विशिष्ट भाषा के लिए एक विशिष्ट भाषा का उपयोग करना आवश्यक है।
- **解耦（Disentanglement）。** प्रशिक्षण स्वयं编码器, बोतल के潜在空间 में सामग्री, बोलने वाले और 律, विचार करते समय बोलने वाले को बदलने के लिए 嵌入── गुणवत्ता कम लेकिन तेजी से, ऑटोवीसी(2019) और VITS-VC 变体采用它──

**基于神经编解码器的克隆（Neural Codec-Based Cloning，2024 年以后）。**VALL-E、VALL-E 2、NaturalSpeech 3、VoiceBox 将音频视为 SoundStream / EnCodec के अलग शब्दवंश, इन शब्दों पर प्रशिक्षण बड़े स्व-वापस या流匹配模型──短提示词下质量与ElevenLabs 相当──

### 伦理不是附加功能(नैतिकता का एक बिट, एक बोल्ट-ऑन नहीं)

**水印（Watermarking）。**Perth) और SilentCipher (२०२४) के बीच 16 32 位 标识嵌入音频, 人耳无法察觉── इसे पुनः编码,流式传输和常见编辑, यह उत्पादन के लिए उपयोग में आने वाला ओपन सोर्स प्रोग्राम है──

**授权门控（Consent Gates）。**प्रत्येक क्लोन आउटपुट को संबंधित सत्यापित सहमति रिकॉर्ड की आवश्यकता होती है, उदाहरण के लिए 本人 रोहित 于 2026-04-22 授权此声音用于 X 用途──存入可检测改的日志──

**检测（Detection）。**AASIST、RawNet2、Wav2Vec2-AASIST 都 provide tester──ASVspoof 2025  चुनौती प्रतियोगिता公布:面对ElevenLabs、VALL-E 2 和 Bark 输出, सबसे उन्नत परीक्षक का त्रुटि दर 0.82.3% है──

### 2026 साल डाटा(संख्या (2026))

| 模型 | 零样本？ | SECS（目标相似度） | WER（可懂度） | 参数量 |
|-------|-----------|--------------------|--------------|--------|
| F5-TTS | 是 | 0.72 | 2.1% | 3.35 亿 |
| XTTS v2 | 是 | 0.65 | 3.5% | 4.7 亿 |
| OpenVoice v2 | 是 | 0.70 | 2.8% | 2.2 亿 |
| VALL-E 2 | 是 | 0.77 | 2.4% | 3.7 亿 |
| VoiceBox | 是 | 0.78 | 2.1% | 3.3 亿 |

बोल बोलने वाले में शामिल हैं अतिरिक्त स्ट्रिंग समानता (Speaker Embedding Cosine Similarity, SECS)>0.70 , अधिकांश श्रोता आमतौर पर आउटपुट और लक्ष्य विभाजन नहीं कर सकते हैं।

```figure
sp-voice-factorize
```

## 动手实现(यह निर्माण)

### 第 1 步:以识别合成方式分解,main.py 中的纯代码演示(चरण 1: पहचान-संश्लेषण के साथ विघटित करें (main.py में केवल कोड-डेमो)

```python
def clone_pipeline(ref_audio, text, target_embedder, tts_model):
    speaker_emb = target_embedder.encode(ref_audio)
    mel = tts_model(text, speaker=speaker_emb)
    return vocoder(mel)
```

概念 सरल, मुख्य रूप से `tts_model`和说话人编码器中──

### 第 2 步: F5-TTS 零样本克隆 (F5-TTS के साथ शून्य शॉट क्लोन के साथ चरण 2)

```python
from f5_tts.api import F5TTS
tts = F5TTS()
wav = tts.infer(
    ref_file="rohit_5s.wav",
    ref_text="The quick brown fox jumps over the lazy dog.",
    gen_text="Please add milk and bread to my list.",
)
```

参照转录必须与音频完全一致,不匹配会破坏对齐──

### 第 3 步:用 KNN-VC 转换声音(चरण 3: KNN-VC के साथ आवाज रूपांतरण)

```python
import torch
from knnvc import KNNVC  # 2023 model, https://github.com/bshall/knn-vc
vc = KNNVC.load("wavlm-base-plus")
out_wav = vc.convert(source="my_voice.wav", target_pool=["alice_1.wav", "alice_2.wav"])
```

KNN-VC का उपयोग WavLM 提取源音频与目标池的逐嵌入, पुनः उपयोग लक्ष्य池中近邻替换每源── यह गैर-参数 विधि है, एक मिनट लक्ष्य语音即可使用──

### 第 4 步:嵌入水印(चरण 4: एक वॉटरमार्क एम्बेड करें)

```python
from silentcipher import SilentCipher
sc = SilentCipher(model="2024-06-01")
payload = b"consent_id:abc123;ts:1745353200"
watermarked = sc.embed(wav, sr=24000, message=payload)
detected = sc.detect(watermarked, sr=24000)   # returns payload bytes
```

载荷约 32位,经 MP3 重编码并加入轻微噪音后仍可检测──

### 第 5 步:授权门控(चरण 5: सहमति गेट)

```python
def cloned_inference(text, ref_audio, consent_record):
    assert verify_signature(consent_record), "Signed consent required"
    assert consent_record["speaker_id"] == hash_speaker(ref_audio)
    wav = tts.infer(ref_file=ref_audio, gen_text=text)
    wav = watermark(wav, payload=consent_record["id"])
    return wav
```

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

| 情况 | 选择 |
|-----------|------|
| 5 秒零样本克隆、开源 | F5-TTS 或 OpenVoice v2 |
| 商业生产克隆 | ElevenLabs Instant Voice Clone v2.5 |
| 声音转换（改写声音） | KNN-VC 或 Diff-HierVC |
| 多说话人微调 | StyleTTS 2 加说话人适配器 |
| 跨语言克隆 | XTTS v2 或 VALL-E X |
| 深度伪造检测 | Wav2Vec2-AASIST |

## 常见陷(झपड़ा)

- **参考转录不对齐。**F5-TTS आदि मॉडल संदर्भ ग्रंथों और संदर्भ ध्वनि के साथ पूर्ण मेल करने की आवश्यकता है, जिसमें संकेत बिंदु शामिल हैं।
- **参考音频有混响。**पुनः आवाज क्लोन प्रभाव को नष्ट करेगी।
- **情绪不匹配。**सभी के लिए एक अच्छा समय है।
- **语言泄漏。**克隆英语说话人后要求说法语,常仍带有原口音;跨语言模型的使用:
- **没有水印。**2026 में अगस्त से यूरोपीय संघ में कानूनी वितरण असंभव है।

## 交付成果(जहाज यह)

保存为 `outputs/skill-voice-cloner.md` डिजाइन में अधिकार नियंत्रण, जल छाप तथा गुणवत्ता लक्ष्य के निर्माण या जल प्रवाह के परिवर्तन शामिल हैं

## 练习(अनुশীলन)

1. **简单。**运行 `code/main.py`                                                                                                                                                                                                                                                              
2. **中等。**Using OpenVoice v2 克隆自己的声音,测量参考与克隆之间的SECS,并通过语测字符错误率(Character Error Rate,CER) 
3. **困难。**20 सेकंड के लिए SilentCipher जलप्रिंट, 128 kbps MP3 डाउनलोड करने के बाद परीक्षण लोड, रिपोर्ट बिट सटीकता दर

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 零样本克隆（Zero-Shot Clone） | 5 秒足够 | 预训练模型加说话人嵌入，不需训练。 |
| 音素后验概率图（Phonetic Posteriorgram，PPG） | 音素后验图 | 逐帧 ASR 后验概率，用作语言无关内容表示。 |
| KNN-VC | 最近邻转换 | 用最近的目标池帧替换每个源帧。 |
| 神经编解码 TTS（Neural Codec TTS） | VALL-E 风格 | 对 EnCodec/SoundStream 词元建模的自回归模型。 |
| 水印（Watermark） | 不可听签名 | 嵌入音频、经重编码仍保留的比特。 |
| 说话人嵌入余弦相似度（SECS） | 克隆保真度 | 目标与克隆说话人嵌入的余弦相似度。 |
| AASIST | 深度伪造检测器 | 检测合成语音的防伪模型。 |

## 延伸阅读( आगे पढ़ना)

- [Chen 等（2024）：F5-TTS 论文](https://arxiv.org/abs/2410.06885): ओपन सोर्स सबसे अग्रणी शून्य नमूना क्लोन
- [Baevski 等 / Microsoft（2023）：VALL-E 论文](https://arxiv.org/abs/2301.02111)和 [VALL-E 2 论文（2024）](https://arxiv.org/abs/2406.05370):                                                                                                                                                                                                                                                               
- [Qian 等（2019）：AutoVC 论文](https://arxiv.org/abs/1905.05879): हल के आधार पर आवाज परिवर्तन
- [Baas、Waubert de Puiseau、Kamper（2023）：KNN-VC 论文](https://arxiv.org/abs/2305.18975): जांच के आधार पर आवाज परिवर्तन
- [SilentCipher（2024）：音频水印](https://github.com/sony/silentcipher): प्रयोग में लाया जा सकता है उत्पादन में 32 位音频水印
- [ASVspoof 2025 结果](https://www.asvspoof.org/): जांचकर्ता और संश्लेषक के प्रति प्रतिद्वंद्वी प्रतियोगिता, 2026 साल नवीनीकरण
