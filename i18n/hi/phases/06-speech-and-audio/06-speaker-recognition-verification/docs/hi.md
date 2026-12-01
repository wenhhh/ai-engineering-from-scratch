# 说话人识别与验证(स्पीकर मान्यता और सत्यापन)

> स्वचालित语音识别问说了什么,说话人识别问谁说的──数学形式看起来相同,都是嵌入式加弦,但生产中的每一个决策都围绕着一个等错误率数字展开──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 5 · 22（嵌入模型）
**Time:** ~45 分钟

## 问题(प्रश्न)

उपयोगकर्ता कहते हैं निकासी आदेश, आप जानना चाहते हैंः क्या यह व्यक्ति अपनी कथित पहचान है?

2018 से पहले उच्च मिश्रित मॉडल का उपयोग करें सामान्य पृष्ठभूमि मॉडल(GMM-UBM) प्लस i-वेक्टर, आदि त्रुटि दर अभी भी उपलब्ध है, लेकिन आसानी से मार्ग परिवर्तन (फोन और नोटबुक) और भावनात्मक प्रभावों के लिए है।

यह संकेत है**等错误率（Equal Error Rate，EER）**:调整决策值,使错误接受率,FAR) = गलत अस्वीकार दर,FALSE Reject Rate,FRR),交点即 EER──论文、排行榜和采购讨论都会使用它──

## 概念(कन्सेप्ट)

![通过嵌入、余弦与等错误率实现注册及验证的流水线](../assets/speaker-verification.svg)

**流水线（Pipeline）。**पंजीकृत समय रिकॉर्डिंग लक्ष्य भाषण 530 सेकंड音频, गणना निश्चित维嵌入(ECAPA-TDNN 为 192 维,WavLM-बड़ा 为 256 维) ◊ सत्यापन समय提取测试语句嵌入, गणना余弦相似度,与值比较──

**ECAPA-TDNN（2020，2026 年仍占主导）。**强化通道注意力、传播与聚聚合的时延神经网络(उत्तेजित चैनल ध्यान, प्रसार और संश्लेषण - समय-विलंब तंत्रिका नेटवर्क)  एक आयाम के साथ संपीड़न उत्तेजना के साथ एक आयाम के खंड积块、多头注意力池化, पुनः कनेक्टिविटी के साथ 192 维 के 线性层――

**WavLM-SV（2022 年以后）。**AAM 损失微调已预训练的 WavLM-大自监督学习(Self-Supervised Learning,SSL)骨干──质量更高但更慢,大小超过300MB,相比之下另一方案为15MB──

**x-vector（基线）。**时延神经网络 (TDNN) 加统计池化── क्लासिक方案, CPU 和边缘端 पर अभी भी मूल्यवान है──

**AAM-softmax。**में मानक softmax के कोण अंतरिक्ष में शामिल होने के लिए`m`,正确类别使用 `cos(θ + m)`, अनिवार्य विभिन्न वर्गों को कोणों पर विभाजित करना।`m=0.2`、 संकुचित系数 `s=30`

### 打分(स्कोरिंग)

- पंजीकरण और परीक्षण के बीच**余弦相似度（Cosine）**, मूल्य निर्धारण के आधार पर
- **概率线性判别分析（Probabilistic Linear Discriminant Analysis，PLDA）。**इस परियोजना को संभावित अंतरिक्ष में एम्बेड किया जाएगा, जिसमें एक ही वार्ताकार के साथ एक ही वार्ताकार के साथ एक ही वार्ताकार के साथ एक ही संख्या में गणना की जा सकती है।
- **分数归一化（Score Normalization）。** `S-norm`या `AS-norm`एक समूह के अनुसार, प्रत्येक अंक के लिए औसत मूल्य और मानक अंतर का निर्धारण किया गया है, विभिन्न क्षेत्रों में मूल्यांकन अपरिहार्य है।

### 应了解的 2026年数据(आपको पता होना चाहिए (2026)

| 模型 | VoxCeleb1-O 等错误率 | 参数量 | 吞吐量（A100） |
|-------|-----------------|--------|-------------------|
| x-vector（经典） | 3.10% | 500 万 | 400× 实时 |
| ECAPA-TDNN | 0.87% | 1500 万 | 200× 实时 |
| WavLM-SV large | 0.42% | 3.16 亿 | 20× 实时 |
| Pyannote 3.1 分段与嵌入 | 0.65% | 600 万 | 100× 实时 |
| ReDimNet（2024） | 0.39% | 2400 万 | 100× 实时 |

### 说话人分离(दयावहन)

确定多人音频中谁在何时说话──流水线为:语音活动检测(आवाज गतिविधि पता लगाने,VAD)→ 分段 → 每段提取嵌入 → 聚类(凝聚式或谱聚类)→ 平滑边界──现代技术 `pyannote.audio`3.1 एक बार के लिए बोलने वाले व्यक्ति के विभाजन, सम्मिलन और संवर्धन को एक बार के लिए संवर्धन करना।

```figure
sp-eer-crossover
```

## 动手实现(यह निर्माण)

### 第 1 步: MFCC से 统计量构造教学嵌入(चरण 1: MFCC के आंकड़ों से खिलौना एम्बेडिंग)

```python
def embed_mfcc_stats(signal, sr):
    frames = featurize_mfcc(signal, sr, n_mfcc=13)
    mean = [sum(f[i] for f in frames) / len(frames) for i in range(13)]
    std = [
        math.sqrt(sum((f[i] - mean[i]) ** 2 for f in frames) / len(frames))
        for i in range(13)
    ]
    return mean + std  # 26-d
```

यह शिक्षा के लिए ही है।`code/main.py`संश्लेषित बोलने वाले डेटा पर इसका प्रयोग अवधारणा सत्यापन हेतु किया जाता है।

### 第 2 步:余弦相似度与值(चरण 2: कॉसिनस समानता + सीमा)

```python
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    return dot / (na * nb) if na and nb else 0.0

def verify(enroll, test, threshold=0.75):
    return cosine(enroll, test) >= threshold
```

### 第 3 步: से成对相似度计算 EER (EER)

```python
def eer(same_scores, diff_scores):
    thresholds = sorted(set(same_scores + diff_scores))
    best = (1.0, 1.0, 0.0)  # (fa, fr, threshold)
    for t in thresholds:
        fr = sum(1 for s in same_scores if s < t) / len(same_scores)
        fa = sum(1 for s in diff_scores if s >= t) / len(diff_scores)
        if abs(fa - fr) < abs(best[0] - best[1]):
            best = (fa, fr, t)
    return (best[0] + best[1]) / 2, best[2]
```

返回等错误率及对应值 (RETURN等错误率及对应值)                                                                                                                                                                                                                                                  

### 第 4 步:用SpeechBrain 实现生产方案(चरण 4: स्पीचब्रेन के साथ उत्पादन)

```python
from speechbrain.pretrained import EncoderClassifier

clf = EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb")

# enroll: average the embeddings of 3-5 clean samples
enroll = torch.stack([clf.encode_batch(load(x)) for x in enrollment_clips]).mean(0)
# verify
score = clf.similarity(enroll, clf.encode_batch(load("test.wav"))).item()
verdict = score > 0.25   # ECAPA typical threshold; tune on your data
```

### 第5 步: Using pyannote 做说话人分离(चरण 5: pyannote के साथ डायरीज करें)

```python
from pyannote.audio import Pipeline

pipe = Pipeline.from_pretrained("pyannote/speaker-diarization-3.1")
diarization = pipe("meeting.wav", num_speakers=None)
for turn, _, speaker in diarization.itertracks(yield_label=True):
    print(f"{turn.start:.1f}–{turn.end:.1f}  {speaker}")
```

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

| 情况 | 选择 |
|-----------|------|
| 封闭集 1:1 验证、边缘端 | ECAPA-TDNN 加余弦阈值 |
| 开放集验证、云端 | WavLM-SV 加 AS-norm |
| 说话人分离（会议、播客） | `pyannote/speaker-diarization-3.1` |
| 防伪（重放 / 深度伪造检测） | AASIST 或 RawNet2 |
| 微型嵌入式设备（关键词检测加注册） | Titanet-Small（NeMo） |

## 常见陷(झपड़ा)

- **通道不匹配。**VoxCeleb (网络视频) प्रशिक्षण मॉडल टेलीफोन ध्वनि मॉडल के बराबर नहीं है, हमेशा लक्ष्य मार्ग पर मूल्यांकन में है।
- **语句过短。**测试音频短于3秒时,EER急剧恶化──
- **带噪注册。**एक 条杂注册音频就会污染参考点── कम से कम 3 条干净样本并取平均──
- **跨条件固定阈值。** हमेशा लक्ष्य क्षेत्र से आने वाले विकास के लिए मूल्य में सुधार करना
- **对未归一化嵌入使用余弦。**पहले L2 归一化,否则幅值会主导结果──

## 交付成果(जहाज यह)

保存为 `outputs/skill-speaker-verifier.md` चयन मॉडल, पंजीकरण समझौता, मूल्य निर्धारण योजना तथा धोखाधड़ी से बचाव उपायों

## 练习(अनुশীলन)

1. **简单。**运行 `code/main.py` यह रचना रचना  बोल बोल बोल                                                                                                                                                                                                                                                          
2. **中等。**में 30 条 VoxCeleb1 语句上使用SpeechBrain ECAPA(5 名说话人,每人 6 条),分别用余弦与PLDA 计算 EER。
3. **困难。**उपयोग `pyannote.audio`构建完整的注册 → 说话人分离 → 验证流水线,在 AMI 开发集上评估说话人分离错误率──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 等错误率（EER） | 核心指标 | 错误接受率等于错误拒绝率的阈值处的错误率。 |
| 验证（Verification） | 1:1 | “这是 Alice 吗？” |
| 辨识（Identification） | 1:N | “是谁在说话？” |
| 开放集（Open-Set） | 可能未知 | 测试集可以包含未注册说话人。 |
| 注册（Enrollment） | 登记 | 计算说话人的参考嵌入。 |
| AAM-softmax | 那个损失函数 | 带加性角度间隔的 softmax，强制簇间分离。 |
| 概率线性判别分析（PLDA） | 经典打分 | 在嵌入上进行似然比打分的概率线性判别分析。 |
| 说话人分离错误率（Diarization Error Rate，DER） | 说话人分离指标 | 漏检加误报加说话人混淆。 |

## 延伸阅读( आगे पढ़ना)

- [Snyder 等（2018）：X-Vectors，用于说话人识别的稳健深度神经网络嵌入](https://www.danielpovey.com/files/2018_icassp_xvectors.pdf): क्लासिक गहराई में सम्मिलित निबंध
- [Desplanques 等（2020）：ECAPA-TDNN 论文](https://arxiv.org/abs/2005.07143):20202026 वर्ष的主导架构──
- [Chen 等（2022）：WavLM，面向全栈语音处理的大规模自监督预训练](https://arxiv.org/abs/2110.13900): प्रयोग में लिए लोग सत्यापित और पृथक के आत्म पर्यवेक्षण के लिए
- [Bredin 等（2023）：pyannote.audio 3.1 项目](https://github.com/pyannote/pyannote-audio)उत्पादन श्रेणीः भाषा के क्षेत्र में सम्मिलित प्रौद्योगिकी से अलग
- [VoxCeleb 排行榜（2026 年更新）](https://www.robots.ox.ac.uk/~vgg/data/voxceleb/):各模型的当前 EER 排名──
