# 语音防伪与音频水印:ASVspoof 5、AudioSeal、WaveVerify(वॉइस एंटी-स्पूफिंग और ऑडियो वाटरमार्किंग  ASVspoof 5, ऑडियोसील, वेववेरीफाई)

> 音符克隆 की डिलीवरी की गति रक्षा से अधिक है। 2026 साल में उत्पादन की गई ध्वनि प्रणाली को दो चीजों की आवश्यकता होगीः वास्तविक और नकली ध्वनि के परीक्षणकर्ता को अलग करना (AASIST, RawNet2) और संपीड़न और संपादन अभी भी बरकरार है।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 06（说话人识别），阶段 6 · 08（声音克隆）
**Time:** ~75 分钟

## 问题(प्रश्न)

三种相关防护:

1. **防伪 / 深度伪造检测（Anti-Spoofing / Deepfake Detection）。**给定音频,判断是合成还是真实──ASVspoof 基准(2019 → 2021 → 5) 是黄金标准──
2. **音频水印（Audio Watermarking）。**ऑडियो सील (Meta) और वेवमार्क (WavMark) के साथ खुला विकल्प है।
3. **可信来源证明（Authenticated Provenance）。**इस प्रकार के लिए, सामग्री प्रामाणिकता पहल (C2PA) ।

检测应对不配合的攻击者,水印处理合规:AI 生成音频应被识别为AI 生成──2026 साल में दोनों ही जरूरत है──

## 概念(कन्सेप्ट)

![防伪、水印与来源证明：三层防护](../assets/spoofing-watermark.svg)

### एएसवीपॉफ 5:20242025 साल की基准(एएसवीपॉफ 5  2024-2025 बेंचमार्क)

तुलना में पहले संस्करण का सबसे बड़ा बदलावः

- **众包数据**, अब नहीं है रिकॉर्डिंग रूम干净音频, अधिक निकट वास्तविक परिस्थितियों में
- **约 2000 名说话人**, इस बारे में 100 नामों.
- **32 种攻击算法。**文文转语音、声音转换和对抗扰动──
- **两条赛道。**प्रतिरोधक उपायों (उत्तर उपाय,CM) स्वतंत्र जांच, तथा जैव पहचान प्रणाली के प्रतिरोधक नकली

अमेरिकी वायुसेना के 5 सबसे उन्नत आदि त्रुटि दर लगभग 7.23%; पुराने अमेरिकी वायुसेना के 2019 के 0.42% हैं।

### AASIST 与 RawNet2:检测模型家族(AASIST और RawNet2  पता लगाने मॉडल परिवार)

**AASIST**(2021, निरंतर अद्यतन तक 2026)  फ़्रीक्वेट स्पेक्ट्रम के प्रति ध्यान आकर्षित करना, वर्तमान यूएसएसपीओएफ 5 के प्रतिरोधात्मक उपाय मिशन का अग्रिम कार्यक्रम है

**RawNet2。**मूलभूत संरचनाएँ और संरचनाएँ

**NeXt-TDNN 加自监督学习（SSL）特征。**2025 साल में परिवर्तनःECAPA 风格、WavLM विशेषताएं और फोकस हानि, यूएसएसपीओ 2019 LA में 0.42% आदि त्रुटि दर हासिल की।

### ऑडियोसील:2024 साल默认水印(ऑडियोसील  2024 वॉटरमार्क डिफ़ॉल्ट)

मेटा **AudioSeal**(२०२४ साल जनवरी, v0.2 于 २०२४ साल 12 月发布) 关键设计:

- **局部定位。**16 kHz 采样分辨率 ((1/16000 सेकंड) नीचे
- **生成器与检测器联合训练。**उत्पादन यंत्र सीखने में अदृश्य संकेत, जांच यंत्र सीखने में वृद्धि परिवर्तन के बाद इसे बाहर ढूँढना
- **稳健。**经 MP3 / AAC 压缩、均衡、±10% 变速、混入 +10 dB
- **快速。**वेवमार्क की तुलना में 485 गुना अधिक परीक्षण की गति है।
- **容量。**प्रत्येक वाक्य में 16 बिट्स लोड, कोड मॉडल पहचान, उत्पादन समय, उपयोगकर्ता पहचान शामिल हैं।

### WavMark(WavMark)

AudioSeal 之前的开放基线,可逆神经网络,32 位/秒──

- साथ ही हिंसा की खोज बहुत धीमी है
- उच्च शोर या MP3 संपीड़न हटाने
- वास्तविक समय के लिए उपयुक्त नहीं है

### वेववेरीफाई,2025 年 7 月(वेववेरीफाई (जुलाई 2025))

针对 AudioSeal के कमजोरियों, विशेष रूप से समय परिवर्तन (反转、变速) ⋅ उपयोग विशेषता-आधारित श्रेणी के线性调制 (Figure-Wise Linear Modulation,FiLM) के जनरेटर और मिश्रित विशेषज्ञों (मिश्रण विशेषज्ञों,MoE) परीक्षक ⋅ मानक हमले पर AudioSeal ⋅ बराबर, भी समय सम्पादन को संभाल सकता है

### 攻击者利用的缺口(गेल विरोधी शोषण)

AudioMarkBench 音高偏移下, सभी जल छापों का बीट रिकवरी सटीकता दर 0.6 से कम है, जो जल छापों को लगभग पूरी तरह से हटा दिया गया है।**音高偏移是通用攻击。**2026 साल में कोई जलप्रकाशन नहीं होगा, इसलिए जलप्रकाशन के अलावा AASIST 检测── की भी आवश्यकता है।

### C2PA और सामग्री सत्यता पहल(C2PA / सामग्री प्रामाणिकता पहल)

यह मशीन सीखने की तकनीक नहीं है, बल्कि एक सरल प्रारूप है।

```figure
v4-audio-watermark
```

## 动手实现(यह निर्माण)

### 第 1 步:简单频谱特征检测器,教学示例(चरण 1: एक सरल स्पेक्ट्रल-विशेषता डिटेक्टर (खेलौना))

```python
def spectral_rolloff(spec, percentile=0.85):
    cum = 0
    total = sum(spec)
    if total == 0:
        return 0
    threshold = total * percentile
    for k, v in enumerate(spec):
        cum += v
        if cum >= threshold:
            return k
    return len(spec) - 1

def is_suspicious(audio):
    spec = magnitude_spectrum(audio)
    rolloff = spectral_rolloff(spec)
    return rolloff / len(spec) > 0.92
```

合成语音常具有异常平坦的高频能量──生产检测使用AASIST,而不是此段代码,但直觉成立──

### 第 2 步:ऑडियो सील 嵌入与检测(चरण 2: ऑडियो सील एम्बेड + पता लगाने)

```python
from audioseal import AudioSeal
import torch

generator = AudioSeal.load_generator("audioseal_wm_16bits")
detector = AudioSeal.load_detector("audioseal_detector_16bits")

audio = load_wav("generated.wav", sr=16000)[None, None, :]
payload = torch.tensor([[1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0]])
watermark = generator.get_watermark(audio, sample_rate=16000, message=payload)
watermarked = audio + watermark

result, decoded_payload = detector.detect_watermark(watermarked, sample_rate=16000)
# result: float in [0, 1] — probability of watermark presence
# decoded_payload: 16 bits; match against embedded payload
```

### 第3 步:等错误率评估(चरण 3: मूल्यांकन  ईईआर)

```python
def eer(real_scores, fake_scores):
    thresholds = sorted(set(real_scores + fake_scores))
    best = (1.0, 0.0)
    for t in thresholds:
        far = sum(1 for s in fake_scores if s >= t) / len(fake_scores)
        frr = sum(1 for s in real_scores if s < t) / len(real_scores)
        if abs(far - frr) < best[0]:
            best = (abs(far - frr), (far + frr) / 2)
    return best[1]
```

### 第 4 步:生产集成 (चरण 4: उत्पादन एकीकरण)

```python
def safe_tts(text, voice, clone_reference=None):
    if clone_reference is not None:
        verify_consent(user_id, clone_reference)
    audio = tts_model.synthesize(text, voice)
    audio_with_wm = audioseal_embed(audio, payload=build_payload(user_id, model_id))
    manifest = c2pa_sign(audio_with_wm, user_id, timestamp=now())
    return audio_with_wm, manifest
```

प्रत्येक उत्पादन के साथ: 1) जल印, 2) हस्ताक्षर सूची, 3) अनुपालन रणनीति के अनुसार

## 实际应用(इसे उपयोग करें)

| 用例 | 防护 |
|----------|---------|
| 交付 TTS / 声音克隆 | 每份输出嵌入 AudioSeal，不可省略 |
| 声纹解锁 | AASIST 与 ECAPA 集成，加活体挑战 |
| 呼叫中心欺诈检测 | 对 20% 来电样本运行 AASIST |
| 播客真实性 | 上传时 C2PA 签名；AI 生成时加 AudioSeal |
| 研究 / 训练检测器 | ASVspoof 5 训练、开发、评估集 |

## 常见陷(झपड़ा)

- **加水印却从不运行检测器。**无意义――将检测器放入持续集成(CI)。
- **检测未经校准。**एएसआईएसटी में एएसआईएसटी के प्रशिक्षण के दौरान वास्तविक सटीकता दर में कमी आई है,
- **音高偏移缺口。**强烈变调移除多数水印,需要检测回退──
- **剥离元数据后重新托管。**पुनः कोड को आसानी से सी 2 पी ए से परे किया जाता है, हमेशा एक ही समय में शामिल होते हैं
- **把活体挑战当检测。**要求用户说随机短语可防重放,不能防实时克隆──

## 交付成果(जहाज यह)

保存为 `outputs/skill-spoof-defender.md`                                                                                                                                                                                                                                                              

## 练习(अनुশীলन)

1. **简单。**运行 `code/main.py`, सिंथेस्ट ऑडियो पर शिक्षण जांच यंत्र एवं शिक्षण जल छाप सम्मिलित, परीक्षण
2. **中等。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `audioseal`, में TTS 输出嵌入 16 位载荷并重新解码──用噪音破坏音频,测量比特恢复准确率──
3. **困难。**ASVspoof 2019 LA 上微调 RawNet2 या AASIST,测量等错误率──再测试留下的 F5-TTS 生成片段,观察分布外(Out-of-Distribution,OOD)检测如何退化──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| ASVspoof | 那个基准 | 两年一届挑战赛，2024 年为 ASVspoof 5。 |
| 对抗措施（Countermeasure，CM） | 检测器 | 区分真实语音与合成 / 转换语音的分类器。 |
| 抗伪造自动说话人验证（SASV） | 说话人验证加 CM | 集成生物识别与伪造检测。 |
| AudioSeal | Meta 水印 | 可局部定位、16 位载荷，比 WavMark 快 485 倍。 |
| 比特恢复准确率（Bit Recovery Accuracy） | 水印存活率 | 攻击后恢复的载荷比特比例。 |
| 内容来源与真实性联盟标准（C2PA） | 来源清单 | 关于创建与作者身份的密码学元数据。 |
| AASIST | 检测器家族 | 基于图注意力的最先进防伪方案。 |

## 延伸阅读( आगे पढ़ना)

- [Todisco 等（2024）：ASVspoof 5 论文](https://dl.acm.org/doi/10.1016/j.csl.2025.101825):当前基准──
- [Defossez 等（2024）：AudioSeal 论文](https://arxiv.org/abs/2401.17264):默认水印方案
- [Chen 等（2025）：WaveVerify 论文](https://arxiv.org/abs/2507.21150): समय के हमले के लिए संयोजन परीक्षण
- [Jung 等（2022）：AASIST 论文](https://arxiv.org/abs/2110.01200): सबसे पहले जांच
- [AudioMarkBench 基准（2024）](https://proceedings.neurips.cc/paper_files/paper/2024/file/5d9b7775296a641a1913ab6b4425d5e8-Paper-Datasets_and_Benchmarks_Track.pdf):稳健性评估──
- [C2PA 规范](https://spec.c2pa.org/specifications/specifications/2.4/index.html): स्रोत:
