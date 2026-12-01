# 音频评估:WER、MOS、UTMOS、MMAU、FAD 与开放排行榜(ऑडियो मूल्यांकन  WER, MOS, UTMOS, MMAU, FAD, और ओपन लीडरबोर्ड)

> 无法衡量,就无法交付──本课列出 2026年各音频任务的指标:自动语音识别(WER、CER、RTFx)、文本转语音(MOS、UTMOS、SECS、ASR 往返词错误率)、音频语言(MMAU、LongAudioBench)、音乐(FAD、CLAP)、说话人(EER),以及可用于比较排行列──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、06、07、09、10；阶段 2 · 09（模型评估）
**Time:** ~60 分钟

## 问题(प्रश्न)

प्रत्येक ध्वनि कार्य में कई मापदंड होते हैं, विभिन्न आयामों को मापते हैं।

| 任务 | 主指标 | 次指标 |
|------|---------|-----------|
| 自动语音识别（ASR） | 词错误率 WER | 字符错误率 CER、实时因子倒数 RTFx、首词元延迟 |
| 文本转语音（TTS） | 平均意见分 MOS / UTMOS | 说话人嵌入余弦相似度 SECS、ASR 往返 WER、CER、首音频时间 TTFA |
| 声音克隆 | SECS（ECAPA 余弦） | MOS、CER |
| 说话人验证 | 等错误率 EER | 最小检测成本 minDCF、工作点的错误接受率 FAR / 错误拒绝率 FRR |
| 说话人分离 | 分离错误率 DER | Jaccard 错误率 JER、说话人混淆 |
| 音频分类 | top-1、平均精度均值 mAP | 宏平均 F1、逐类召回率 |
| 音乐生成 | 弗雷歇音频距离 FAD | CLAP、听评小组 MOS |
| 音频语言模型 | MMAU-Pro | LongAudioBench、AudioCaps FENSE |
| 流式语音到语音（S2S） | 延迟 P50/P95 | WER、MOS |

## 概念(कन्सेप्ट)

![音频评估矩阵：指标、任务与 2026 年排行榜](../assets/eval-landscape.svg)

### स्व动语音识别指标(ASR मेट्रिक्स)

**词错误率（Word Error Rate，WER）。** `(S + D + I) / N`◊评分前转小写、去标点、归结数字──使用 `jiwer`या OpenAI की `whisper_normalizer` 5% ने व्यक्त किया कि उनका स्वर मानव स्तर पर पहुंच गया है

**字符错误率（Character Error Rate，CER）。**समान सूत्र, अनुसार字符计算──用于普通话、语等分词边界不明的声调语言──

**实时因子倒数（Inverse Real-Time Factor，RTFx）。**प्रति सेकंड वास्तविक समय प्रसंस्करण के लिए ध्वनि सेकंड संख्या, अधिक उच्च अधिक अच्छा है।

**首词元延迟（First-Token Latency）。**इनपुट ऑडियो频 से लेकर प्रथम ट्रांसक्रिप्शन शब्द के वास्तविक उपयोग तक, प्रवाह के लिए महत्वपूर्ण है।

### 文本转语音指标(टीटीएस मेट्रिक्स)

**平均意见分（Mean Opinion Score，MOS）。**人工 15 分评分,黄金标准但慢── प्रति नमूना कम से कम 20 名听者, प्रति मॉडल कम से कम 100 样本──

**UTMOS（2022–2026）。**MOS 预测器, ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

**说话人编码器余弦相似度（Speaker Encoder Cosine Similarity，SECS）。**प्रयोग में ध्वनि क्लोन, गणना संदर्भ के साथ क्लोन आउटपुट ECAPA 嵌入余弦──&gt; 0.75 表示可辨识的 क्लोन──

**ASR 往返词错误率（WER-on-ASR-Round-Trip）。**प्रयोग विस्पर 识别 TTS 输出,对照输入文本计算 WER,捕获可理解度退化──2026 साल के सबसे उन्नत स्तर पर अंग्रेजी परीक्षण के लिए WER &lt;2%(普通话测试集改为报告 CER) ⋅

**首音频时间（Time-to-First-Audio，TTFA）。**实际墙钟延迟,कोकोरो-82M 约100 ms,F5-TTS 约1秒──

### 声音克隆专用指标(आवाज क्लोनिंग-विशिष्ट)

उपयोग **SECS、MOS、CER**三件套──SECS उच्च और MOS 低 का अर्थ है स्वर के प्रति लेकिन नहीं प्राकृतिक; विपरीत के लिए ध्वनि प्राकृतिक लेकिन बोलने वाला नहीं

### 说话人验证(स्पीकर सत्यापन)

**等错误率（Equal Error Rate，EER）。** गलत स्वीकृति दर मूल्य के साथ प्रतिषेध दर मूल्य के साथ असलीकरण दर समान समान असलीकरण दर समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान समान सससससमान सससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससस

**最小检测成本（Minimum Detection Cost，minDCF）。**(FAR=0.01) के अतिरिक्त अधिभार लागत, ईईआर से अधिक निकट उत्पादन में।

### 说话人分离(दयावहन)

**说话人分离错误率（Diarization Error Rate，DER）。** `(FA + Miss + Confusion) / total_speaker_time`◊漏检语音、误报语音、说话人混分别按占比计算──AMI 会议现实范围约1020%──pianonote 3.1 加商业精度-2,在录音良好的音频上 DER &lt;10%──

**Jaccard 错误率（Jaccard Error Rate，JER）。**DER का प्रतिस्थापन सूचक,

### 音频分类(ऑडियो वर्गीकरण)

多标签使用所有类别的**平均精度均值（Mean Average Precision，mAP）**✿BEATs-iter3 在 ऑडियोसेट 上为 0.548──

互斥多类使用 **top-1、top-5 准确率**✿ ऑडियो-MAE 在 स्पीच कमांड v2 上 上 top-1 为 99.0%──

असंतुलित कार्य**宏平均 F1**和**逐类召回率**️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

### 音乐生成 (संगीत पीढ़ी)

**弗雷歇音频距离（Fréchet Audio Distance，FAD）。**वास्तविकता और उत्पादन ध्वनि के VGGish 嵌入分布距离,越低越好──MusicGen-small 在 MusicCaps上为4.5,MusicLM为4.0──

**CLAP 分数（CLAP Score）。**प्रयोग प्रयोग तुलना भाषा音频预训练(CLAP)嵌入衡量文本音频对齐,&gt; 0.3 表示合理对齐──

**听评小组 MOS（Listening Panel MOS）。**仍是消费级音乐的最终判断. Suno v5 ने अपने स्वयं के परिणामों के लिए ELO 1293 प्राप्त किया।

### 音频语言基准(ऑडियो-भाषा बेंचमार्क)

**大规模多音频理解（Massive Multi-Audio Understanding，MMAU）。**10,000 से अधिक प्रश्नों का उत्तर

**MMAU-Pro。**1800 个难例,分语音、声音、音乐、多音频四类──四选一随机概率 25%──Gemini 2.5 Pro 总体约60%,所有模型多音频约22%──

**LongAudioBench。**शायद钟音频搭配语义查询──Audio Flamingo Next 超过双子 2.5 प्रो──

**AudioCaps / Clotho。**音频描述基准, प्रयोग SPICE、CIDER、FENSE 指标──

### 流式语音到语音(श्राव भाषण-शब्द)

**延迟 P50 / P95 / P99。**उपयोगकर्ता बोलने से पहले श्रव्य प्रतिक्रिया के वास्तविक समय तक।

आउटपुट पर **WER / MOS**

**插话响应性（Barge-In Responsiveness）。**उपयोगकर्ता से उपयोगकर्ता के लिए समय का अंत करने के लिए, लक्ष्य 150 ms है।

### 2026 साल排行榜 (2026 के शीर्ष स्थान)

| 排行榜 | 赛道 | URL |
|------------|--------|-----|
| Open ASR 排行榜（HF） | 英语、多语言、长音频 | `huggingface.co/spaces/hf-audio/open_asr_leaderboard` |
| TTS Arena（HF） | 英语 TTS | `huggingface.co/spaces/TTS-AGI/TTS-Arena` |
| Artificial Analysis Speech | TTS 与 STT，成对投票计算 ELO | `artificialanalysis.ai/speech` |
| MMAU-Pro | 大型音频语言模型推理 | `sonalkum.github.io/mmau-pro` |
| SpeakerBench / VoxSRC | 说话人识别 | `voxsrc.github.io` |
| MMAU 音乐子集 | 音乐音频语言模型 | MMAU 内部 |
| HEAR 基准 | 自监督音频 | `hearbenchmark.com` |

```figure
sp-wer-align
```

## 动手实现(यह निर्माण)

### 第 1 步:带归一化的 WER

```python
from jiwer import wer, Compose, ToLowerCase, RemovePunctuation, Strip

transform = Compose([ToLowerCase(), RemovePunctuation(), Strip()])
score = wer(
    truth="Please turn on the lights.",
    hypothesis="please turn on the light",
    truth_transform=transform,
    hypothesis_transform=transform,
)
# ~0.17
```

### 第 2 步:TTS 往返 WER(चरण 2:TTS वापसी-यात्रा WER)

```python
def ttr_wer(tts_model, asr_model, texts):
    errors = []
    for txt in texts:
        audio = tts_model.synthesize(txt)
        recog = asr_model.transcribe(audio)
        errors.append(wer(truth=txt, hypothesis=recog))
    return sum(errors) / len(errors)
```

### 第 3 步:声音克隆 SECS(चरण 3: आवाज क्लोनिंग के लिए SECS)

```python
from speechbrain.inference.speaker import EncoderClassifier
sv = EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb")

emb_ref = sv.encode_batch(load_wav("reference.wav"))
emb_clone = sv.encode_batch(load_wav("cloned.wav"))
secs = torch.nn.functional.cosine_similarity(emb_ref, emb_clone, dim=-1).item()
```

### 第 4 步:音乐生成 FAD(चरण 4: संगीत पीढ़ी के लिए FAD)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()
score = fad.get_fad_score("generated_folder/", "reference_folder/")
```

### 第5 步:说话人验证 EER,与第6 课相同代码(चरण 5: स्पीकर सत्यापन के लिए EER (सीमा 6 के समान कोड))

```python
def eer(same_scores, diff_scores):
    thresholds = sorted(set(same_scores + diff_scores))
    best = (1.0, 0.0)
    for t in thresholds:
        far = sum(1 for s in diff_scores if s >= t) / len(diff_scores)
        frr = sum(1 for s in same_scores if s < t) / len(same_scores)
        if abs(far - frr) < best[0]:
            best = (abs(far - frr), (far + frr) / 2)
    return best[1]
```

## 实际应用(इसे उपयोग करें)

प्रत्येक तैनाती में निश्चित मूल्यांकन उपकरण, प्रत्येक मॉडल अद्यतन परिचालन, तीन मूलभूत नियमः

1. **评分前归一化。**转小写、去标点、展开数字, रिपोर्ट归结规则──
2. **报告分布而非均值。**延迟报告 P50/P95/P99,分类报告逐类召回率,MMAU 按类报告──
3. **运行一个标准公共基准。**यहां तक कि उत्पादन डेटा अलग, रिपोर्ट ओपन एएसआर / टीटीएस एरेना / एमएमएयू  परिणाम, भी कर सकते हैं करने के लिए समीक्षक के अनुसार समान शर्तों तुलना

## 常见陷(झपड़ा)

- **UTMOS 外推。**VCTK 风格干净语音上训练,对噪音、克隆、情绪音频评分不佳──
- **MOS 听评偏差。**20 名 अमेज़न मैकेनिकल तुर्क 工人不等于 20 名目标用户──
- **FAD 依赖参考集。**अलग-अलग मॉडल के साथ एक ही संदर्भ वितरण
- **汇总 WER。** कुल 5% संभव कवरिंग के साथ 30% की WER, जनसंख्या के लक्षणों के अनुसार
- **公共基准饱和。**बहुसंख्यक अग्रिम मॉडल मानक आधार पर ऊपरी सीमा के करीब आते हैं, वास्तविक प्रवाह के आंतरिक छोड़े हुए भाग को प्रतिबिंबित करने की आवश्यकता होती है।

## 交付成果(जहाज यह)

保存为 `outputs/skill-audio-evaluator.md`️ किसी भी ध्वनि प्रवृत्ति के लिए चयन सूचकांक, आधार और रिपोर्ट प्रारूप जारी करना

## 练习(अनुশীলन)

1. **简单。**运行 `code/main.py`, शिक्षण में प्रवेश पर गणना WER、CER、EER、SECS、近似 FAD 和近似 MMAU。
2. **中等。**构建 TTS 往返 WER 评估工具,将 Kokoro 或 F5-TTS 输出送进 Whisper,对 50 条提示词计算 WER,标记 &gt; 10% 的提示词──
3. **困难。**MMAU-Pro 语音与多音频子集 (MMAU-Pro 语音与多音频子集) 各 50 项) पर मूल्यांकन करने के लिए 10 课选LALM, रिपोर्ट क्रमशः सटीकता दर, सार्वजनिक डेटा तुलना

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词错误率（WER） | ASR 分数 | 归一化后词级 `(S+D+I)/N`。 |
| 字符错误率（CER） | 字符版 WER | 用于声调语言或字符级系统。 |
| 平均意见分（MOS） | 人的意见 | 1–5 分，至少 20 名听者 × 100 个样本。 |
| UTMOS | 机器学习 MOS 预测器 | 学得的模型，与人工 MOS 相关性约 0.9。 |
| 说话人编码器余弦相似度（SECS） | 声音克隆相似度 | 参考与克隆的 ECAPA 余弦。 |
| 等错误率（EER） | 说话人验证分数 | FAR = FRR 的阈值处错误率。 |
| 说话人分离错误率（DER） | 说话人分离分数 | (FA + Miss + Confusion) / total。 |
| 弗雷歇音频距离（FAD） | 音乐生成质量 | VGGish 嵌入上的弗雷歇距离。 |
| 实时因子倒数（RTFx） | 吞吐量 | 每秒实际时间处理的音频秒数。 |

## 延伸阅读( आगे पढ़ना)

- [jiwer 项目](https://github.com/jitsi/jiwer):带归一化工具的WER/CER 库
- [UTMOS 论文，Saeki 等（2022）](https://arxiv.org/abs/2204.02152):学得的MOS 预测器──
- [弗雷歇音频距离论文，Kilgour 等（2019）](https://arxiv.org/abs/1812.08466)संगीत उत्पादन मानक
- [Open ASR 排行榜](https://huggingface.co/spaces/hf-audio/open_asr_leaderboard):2026 साल 动态排名──
- [TTS Arena 排行榜](https://huggingface.co/spaces/TTS-AGI/TTS-Arena): आर्टिफिशियल वोटिंग टीटीएस 排名──
- [MMAU-Pro 基准](https://sonalkum.github.io/mmau-pro/): बड़े पैमाने पर音频语言模型推理排行榜──
- [HEAR 基准](https://hearbenchmark.com/):音频自监督学习基准──
