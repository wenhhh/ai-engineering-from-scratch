# 音频分类: from MFCC 的 k 近邻到 AST 与 BEATs(ऑडियो वर्गीकरण  MFCC पर k-NN से AST और BEATs तक)

> 狗叫还是警笛到这是什么语言,都是音频分类──特征是梅尔特征,架构每十年一次发展,评估始终离不开曲线下面积(Area Under the Curve,AUC)、F1 和逐类召回率──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 3 · 06（卷积神经网络），阶段 5 · 08（用于文本的卷积神经网络与循环神经网络）
**Time:** ~75 分钟

## 问题(प्रश्न)

拿到一段 10秒音频,你想知道它是什么:城市声音(警笛、电钻、狗) 语音命令(是/否/停止) 语言识别(en/es/ar) 说话人情绪(愤怒/中性),或环境声音(室内/室外、杂人声) 👇 ये सभी*音频分类(ऑडियो वर्गीकरण) *──2026 साल की मूलभूत संरचना परिपक्व हैः

核心困难不是网络,而是数据──音频数据集存在严重类别不均衡、显著领域偏移(干净与杂环境) तथा标签噪音(谁来界定城市杂人声和餐厅噪音?)──80% प्रश्न डेटा整理,增强和评估, बजाय CNN 转换成变压器──

## 概念(कन्सेप्ट)

![音频分类的演进：MFCC 的 k 近邻到 AST 再到 BEATs](../assets/audio-classification.svg)

**基于梅尔频率倒谱系数（Mel-Frequency Cepstral Coefficients，MFCC）的 k 近邻（k-Nearest Neighbors，k-NN；1990 年代基线）。**MFCC 展平, लेबल के साथ नमूना पुस्तकालय के साथ गणना की तुलना में, पहले के लिए वापस आ गया 个邻居的多数票――在干净的小数据集(Speech Commands、ESC-50) पर अप्रत्याशित रूप से अच्छा प्रदर्शन किया गया, GPU की आवश्यकता नहीं थी――

**对数梅尔特征上的二维 CNN（2015–2019）。**`(T, n_mels)`कई विशेषताओं के लिए छवि के रूप में, ResNet-18 या VGG 风格架构 का उपयोग करें, समय轴 के लिए समग्र औसत मूल्य को इकट्ठा करें, पुनः श्रेणी के लिए नरम अधिकतम करें। यह अभी भी 2026 के अधिकांश Kaggle 竞赛的基线 है।

**音频频谱图 Transformer（Audio Spectrogram Transformer，AST；2021–2024）。**• 16×16), जोड़े स्थान में सम्मिलित,输入视觉变压器, व्हिजन ट्रांसफार्मर, व्हिट) ⋅

**BEATs 与 WavLM-base（2024–2026）。**कई मिलियन घंटे के ऑडियो में स्व-निरीक्षण पूर्व प्रशिक्षण, उद्देश्य के लिए, केवल मूल निगरानी सीखने के लिए आवश्यक डेटा का 110% है।

**将 Whisper 编码器作为冻结骨干网络（2024）。**取出 Whisper 编码器,丢弃解码器,接上线性分类器──不做音频增强,在语言识别和简单事件分类上也能接近最先进水平── यह免费午餐式基线──

### 类别不平衡才是真正挑战 (वर्ग असंतुलन ही वास्तविक चुनौती है)

ईएससी-50 में 50 वर्ग, प्रति वर्ग 40 段, संतुलित और आसान है।

-  प्रशिक्षण समय संतुलन के लिए, मूल्यांकन समय ऐसा नहीं करना
- 混合增强(मिश्रण): दो段音频和标签做线性插值──
- 频谱增强(SpecAugment):随机遮蔽时间带与频率带――方法简单,但至关重要――

### 评估(मूल्यांकन)

- 多类别互斥任务(Speech Commands): शीर्ष-1 准确率、 शीर्ष-5 准确率。
- 多类别多标签任务(AudioSet、UrbanSound 风格): औसत精度均值(मध्यम औसत सटीकता,मैप)
- 严重 असंतुलन कार्यः प्रति वर्ग बुलाने की दर बढ़ोतरी औसत F1

आपको पता होना चाहिए की 2026 साल डेटाः

| 基准测试 | 基线 | 2026 年最先进水平 | 来源 |
|-----------|----------|-----------|--------|
| ESC-50 | 82%（AST） | 97.0%（BEATs-iter3） | BEATs 论文（2024） |
| AudioSet mAP | 0.485（AST） | 0.548（BEATs-iter3） | HEAR 2026 排行榜 |
| Speech Commands v2 | 98%（CNN） | 99.0%（Audio-MAE） | HEAR v2 结果 |

```figure
mfcc-pipeline
```

## 动手实现(यह निर्माण)

### 第 1 步:提取特征(चरण 1: फीट्यूरिज़)

```python
def featurize_mfcc(signal, sr, n_mfcc=13, n_mels=40, frame_len=400, hop=160):
    mag = stft_magnitude(signal, frame_len, hop)
    fb = mel_filterbank(n_mels, frame_len, sr)
    mels = apply_filterbank(mag, fb)
    log = log_transform(mels)
    return [dct_ii(frame, n_mfcc) for frame in log]
```

### 第 2 步:定长汇总(चरण 2: निश्चित लंबाई का सारांश)

```python
def summarize(mfcc_frames):
    n = len(mfcc_frames[0])
    mean = [sum(f[i] for f in mfcc_frames) / len(mfcc_frames) for i in range(n)]
    var = [
        sum((f[i] - mean[i]) ** 2 for f in mfcc_frames) / len(mfcc_frames) for i in range(n)
    ]
    return mean + var
```

简单但有效: 13系 MFCC 沿时间求平均值和方差, प्राप्त 26 维定长嵌入, गणना लगभग क्षणिक रूप से पूरी हुई। 2017 तक, इस पद्धति ने भी ईएससी-50 पर अग्रणी तंत्रिका नेटवर्क की आधारशिला को हराया था।

### 第 3 步:k近邻(चरण 3:k-NN)

```python
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a)) or 1e-12
    nb = math.sqrt(sum(x * x for x in b)) or 1e-12
    return dot / (na * nb)

def knn_classify(q, bank, labels, k=5):
    sims = sorted(range(len(bank)), key=lambda i: -cosine(q, bank[i]))[:k]
    votes = Counter(labels[i] for i in sims)
    return votes.most_common(1)[0][0]
```

### 第4 步: अपग्रेड फॉर नंबर मेल विशेषता पर CNN(स्टेप 4: लॉग-मेल पर CNN में अपग्रेड)

PyTorch 实现:

```python
import torch.nn as nn

class AudioCNN(nn.Module):
    def __init__(self, n_mels=80, n_classes=50):
        super().__init__()
        self.body = nn.Sequential(
            nn.Conv2d(1, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(64, 128, 3, padding=1), nn.ReLU(),
            nn.AdaptiveAvgPool2d(1),
        )
        self.head = nn.Linear(128, n_classes)

    def forward(self, x):  # x: (B, 1, T, n_mels)
        return self.head(self.body(x).flatten(1))
```

300 मिलियन पैरामीटर। एक ही चेंज RTX 4090 पर, ईएससी-50 के साथ प्रशिक्षण लगभग 10 मिनट, सटीकता दर 80% से अधिक है।

### 步骤 5:微调预训练音频 ट्रांसफार्मर(AST के उदाहरण के लिए)

```python
from transformers import ASTFeatureExtractor, ASTForAudioClassification

ext = ASTFeatureExtractor.from_pretrained("MIT/ast-finetuned-audioset-10-10-0.4593")
model = ASTForAudioClassification.from_pretrained(
    "MIT/ast-finetuned-audioset-10-10-0.4593",
    num_labels=50,
    ignore_mismatched_sizes=True,
)

inputs = ext(audio, sampling_rate=16000, return_tensors="pt")
logits = model(**inputs).logits
```

इस उदाहरण का एक छोटा सा उदाहरण है Hub 上 की AST. 2026 के लिए एक आम चुनाव के रूप में बीएटी नहीं प्रकाशित किया गया है Hugging Face Hub 上: कृपया से[microsoft/unilm 中的 BEATs 发布目录](https://github.com/microsoft/unilm/tree/master/beats)डाउनलोड चेक पॉइंट,并 उपयोग इस भंडारण के `BEATs`和 `BEATsConfig`类加载;微调循环的结构保持相同──

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

| 情况 | 起步方案 |
|-----------|-----------|
| 微型数据集（<1000 段） | MFCC 均值上的 k-NN（你的基线）加音频增强 |
| 中等数据集（1K–100K） | 微调 BEATs 或 AST |
| 大型数据集（>100K） | 从零训练或微调 Whisper 编码器 |
| 实时、边缘端 | 40 维 MFCC 的 CNN，量化为 int8（关键词检测风格） |
| 多标签（AudioSet） | BEATs-iter3 加二元交叉熵损失、Mixup 和 SpecAugment |
| 语言识别 | MMS-LID、SpeechBrain VoxLingua107 基线 |

决策 सिद्धांत:**从冻结骨干网络开始，而不是全新模型**️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

## 交付成果(जहाज यह)

保存为 `outputs/skill-classifier-designer.md`                                                                                                                                                                                                                                                              

## 练习(अनुশীলन)

1. **简单。**运行 `code/main.py` यह चार वर्गों में संश्लेषित डेटा संग्रह ([[不同音高的纯音) ]] पर प्रशिक्षण k-NN MFCC 基线―― रिपोर्ट混矩阵──
2. **中等。**`summarize`替换为 [平均值、方差、偏度、峰度]── एक ही संश्लेषित डेटासेट में, क्या चार चरणों का रक्कमकरण औसत मूल्य और वर्ग अंतर से बेहतर है?
3. **困难。**उपयोग `torchaudio`, ESC-50 में भाग 1 折上 प्रशिक्षण二维 CNN──報告五折交叉验证准确率──加入 स्पेसऑगमेंट(时间掩码 = 20,频率掩码 = 10), रिपोर्ट परिवर्तन मात्रा──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| AudioSet | 音频领域的 ImageNet | Google 的 YouTube 弱标签数据集，含 200 万段、632 类。 |
| ESC-50 | 小型分类基准 | 50 类 × 每类 40 段环境声音。 |
| AST | 音频频谱图 Transformer | 对数梅尔图块上的 ViT；2021 年最先进架构。 |
| BEATs | 自监督音频 | Microsoft 模型，截至 2026 年 iter3 领先 AudioSet。 |
| 混合增强（Mixup） | 成对增强 | `x = λ·x1 + (1-λ)·x2; y = λ·y1 + (1-λ)·y2`。 |
| 频谱增强（SpecAugment） | 基于遮蔽的增强 | 将频谱图随机时间带和频率带置零。 |
| 平均精度均值（mAP） | 主要的多标签指标 | 跨类别与阈值计算的平均精度均值。 |

## 延伸阅读( आगे पढ़ना)

- [Gong、Chung、Glass（2021）：AST，音频频谱图 Transformer](https://arxiv.org/abs/2104.01778):20212024 वर्ष के प्रतिनिधि वास्तुकला
- [Chen 等（2022，2024 年修订）：BEATs，使用声学分词器进行音频预训练](https://arxiv.org/abs/2212.09058):2024 के बाद का स्वीकृत कार्यक्रम
- [Park 等（2019）：频谱增强 SpecAugment](https://arxiv.org/abs/1904.08779):占主导的音频增强方法──
- [Piczak（2015）：ESC-50 数据集](https://github.com/karolpiczak/ESC-50): आज तक उपयोग में आए 50 वर्ग
- [Gemmeke 等（2017）：AudioSet 数据集](https://research.google.com/audioset/):632 类 YouTube 声音分类体系, अभी भी स्वर्ण मानक है
