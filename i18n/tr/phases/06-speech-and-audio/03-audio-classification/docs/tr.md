# 音频分类: MFCC'den yakın komşularına AST ile BEATs'e kadar(Audio sınıflandırması  MFCC'den AST ve BEAT'e kadar k-NN'den)

> Bu, tüm sesler için bir çeşit özelliktir. Bu özellikler, yapıların on yılda bir gelişmesi, değerlendirmenin her zaman açık olmayan eğri altında yerleşim oranıdır.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 3 · 06（卷积神经网络），阶段 5 · 08（用于文本的卷积神经网络与循环神经网络）
**Time:** ~75 分钟

## 问题(Problem)

拿到一段 10秒音频,你想知道它是什么:城市声音(警笛、电钻、狗)、语音命令(是/否/停止) 语言识别(en/es/ar) 、说话人情绪(愤怒/中性),或环境声音(室内/室外、杂人声) 👇 bunlar*音频分类(Audio Classification) *──2026 yılının temel yapılandırması olgunlaşmıştır:对数梅特征 → 卷积神经网络(Convolutional Neural Network,CNN)  Transformer → softmax──

核心困难不是网络,而是数据──音频数据集存在严重类别不平衡、显著领域偏移(干净与杂环境) 以及标签噪音(谁来界定城市杂人声和餐厅噪音?)──问题80% DATA整理、增强和评估,而不是将CNN 转换为 Transformer──

## 概念(Konsep)

![音频分类的演进：MFCC 的 k 近邻到 AST 再到 BEATs](../assets/audio-classification.svg)

**基于梅尔频率倒谱系数（Mel-Frequency Cepstral Coefficients，MFCC）的 k 近邻（k-Nearest Neighbors，k-NN；1990 年代基线）。**MFCC 展平, etiketlerle birlikte yapılan örnek kütüphanelerinin hesaplama 余弦 benzerliği, önceki K 个邻近的多数票――on干净的小数据集――Speech Commands、ESC-50) üzerinde beklenmedik şekilde performans gösterdi, GPU gerekmedi――

**对数梅尔特征上的二维 CNN（2015–2019）。**- Ben de .`(T, n_mels)`ResNet-18 veya VGG biçim yapısı kullanılarak, zaman akciyle ilgili genel ortalama değer birikimi, yeniden sınıflarla ilgili yumuşaklıklılık yapılarak görüntüleme yapılır.

**音频频谱图 Transformer（Audio Spectrogram Transformer，AST；2021–2024）。**Bu, bir video üzerinde çalışmanın en iyi seviyesine ulaşmak için bir video üzerinde çalışmanın en iyi yönünü oluşturur.

**BEATs 与 WavLM-base（2024–2026）。**Bir milyon saatlik sesli yayınlarda kendiliğinden izleme ön eğitimi yapılır. Görevleri incelemek için sadece orijinal izleme öğrenme verisinin %10'unu kullanmak gerekir.

**将 Whisper 编码器作为冻结骨干网络（2024）。**取出 Whisper 编码器,丢弃解码器,接上线性分类器──不做音频增强,在语言识别和简单事件分类上也能接近最先进水平──这是免费午餐式基线──

### 类别不平衡才是真正挑战 (Sınıf dengesizliği gerçek bir meydan okuma)

ESC-50'de 50 sınıf, her sınıfı 40 bölüm, dengeli ve kolay.

- 訓練時均衡采样, eval時不這樣做──
- 混合增强(Mixup):对两段音频及其标签做线性插值──
- 频谱增强(SpecAugment):随机遮蔽时间带与频率带──方法简单,但至关重要──

### 评估(Beyalanma)

- Çok sınıflı birbirine yönlendirme görevleri:
- 多类别多标签任务(AudioSet、UrbanSound 风格): ortalama netlik ortalama doğruluk,mAP)
- 严重不均衡任务:逐类召回率加宏平均 F1──

2026 yılının verileri:

| 基准测试 | 基线 | 2026 年最先进水平 | 来源 |
|-----------|----------|-----------|--------|
| ESC-50 | 82%（AST） | 97.0%（BEATs-iter3） | BEATs 论文（2024） |
| AudioSet mAP | 0.485（AST） | 0.548（BEATs-iter3） | HEAR 2026 排行榜 |
| Speech Commands v2 | 98%（CNN） | 99.0%（Audio-MAE） | HEAR v2 结果 |

```figure
mfcc-pipeline
```

## 动手实现(Build It)

### 第 1 步:提取特征(Adım 1: Featurise)

```python
def featurize_mfcc(signal, sr, n_mfcc=13, n_mels=40, frame_len=400, hop=160):
    mag = stft_magnitude(signal, frame_len, hop)
    fb = mel_filterbank(n_mels, frame_len, sr)
    mels = apply_filterbank(mag, fb)
    log = log_transform(mels)
    return [dct_ii(frame, n_mfcc) for frame in log]
```

### 第 2 步:定长汇总(Adım 2: sabit uzunluklı özet)

```python
def summarize(mfcc_frames):
    n = len(mfcc_frames[0])
    mean = [sum(f[i] for f in mfcc_frames) / len(mfcc_frames) for i in range(n)]
    var = [
        sum((f[i] - mean[i]) ** 2 for f in mfcc_frames) / len(mfcc_frames) for i in range(n)
    ]
    return mean + var
```

简单但有效: MFCC'nin 13 系 沿时间求平均值和方差, 26 维定长嵌入,计算几乎瞬间完成──2017 yılına kadar, bu yöntem de ESC-50'de en gelişmiş sinir ağları temelini yendi.

### 第 3 步:k 近邻(Hatım 3:k-NN)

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

### 第4 步: 升级为对数梅尔特征上 CNN(4 步: 升级到CNN on log-mels)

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

300 milyon parametre. RTX 4090 üzerinde, ESC-50'yi kullanarak 10 dakikada eğitim yapılır.

### 步骤 5:微调预训练音频 Transformer(AST örneği olarak)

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

Bu örnek, Hub'un AST'sidir. 2026 yılında belirlenmiş bir seçim olarak BEAT'ler Hugging Face Hub'da yayınlanmamıştır.[microsoft/unilm 中的 BEATs 发布目录](https://github.com/microsoft/unilm/tree/master/beats)Download Checkpoint,并使用该仓库的 `BEATs`和 `BEATsConfig`类加载;微调循环的结构保持相同──

## 实际应用(Use It)

2026 yılının teknolojisi:

| 情况 | 起步方案 |
|-----------|-----------|
| 微型数据集（<1000 段） | MFCC 均值上的 k-NN（你的基线）加音频增强 |
| 中等数据集（1K–100K） | 微调 BEATs 或 AST |
| 大型数据集（>100K） | 从零训练或微调 Whisper 编码器 |
| 实时、边缘端 | 40 维 MFCC 的 CNN，量化为 int8（关键词检测风格） |
| 多标签（AudioSet） | BEATs-iter3 加二元交叉熵损失、Mixup 和 SpecAugment |
| 语言识别 | MMS-LID、SpeechBrain VoxLingua107 基线 |

决策原則:**从冻结骨干网络开始，而不是全新模型**❖ Beats'in sınıfı, birkaç saat yerine birkaç hafta içinde en gelişmiş seviyesinin %95'ine ulaşabilmektedir.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-classifier-designer.md`◊ belirli sesli sınıf görev seçimi yapı, güçlendirme biçimi, sınıf dengeleme stratejisi ve değerlendirme göstergesi için

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`◊ It is in four categories synthesis data collection (BİRÇİK SİZMET) on training k-NN MFCC 基线―― rapor karışıklık 矩阵――
2. **中等。**- Ben de .`summarize`替换为 [平均值、方差、偏度、峰度]── Aynı birleşik veri kümesinde, dört aşamasında birikleşme ortalama değer artı 方差den üstün müdür?
3. **困难。**Kullanım`torchaudio`, ESC-50 第 1 折上訓練二维 CNN──報告五折交叉验证准确率──加入 SpecAugment(時間掩码 = 20,频率掩码 = 10), rapor değişim miktarı──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| AudioSet | 音频领域的 ImageNet | Google 的 YouTube 弱标签数据集，含 200 万段、632 类。 |
| ESC-50 | 小型分类基准 | 50 类 × 每类 40 段环境声音。 |
| AST | 音频频谱图 Transformer | 对数梅尔图块上的 ViT；2021 年最先进架构。 |
| BEATs | 自监督音频 | Microsoft 模型，截至 2026 年 iter3 领先 AudioSet。 |
| 混合增强（Mixup） | 成对增强 | `x = λ·x1 + (1-λ)·x2; y = λ·y1 + (1-λ)·y2`。 |
| 频谱增强（SpecAugment） | 基于遮蔽的增强 | 将频谱图随机时间带和频率带置零。 |
| 平均精度均值（mAP） | 主要的多标签指标 | 跨类别与阈值计算的平均精度均值。 |

## 延伸阅读(Daha Fazla Okumak)

- [Gong、Chung、Glass（2021）：AST，音频频谱图 Transformer](https://arxiv.org/abs/2104.01778):2021 2024 yılının temsil yapı¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
- [Chen 等（2022，2024 年修订）：BEATs，使用声学分词器进行音频预训练](https://arxiv.org/abs/2212.09058):2024 yılından sonraki standart programı
- [Park 等（2019）：频谱增强 SpecAugment](https://arxiv.org/abs/1904.08779):占主导的音频增强方法──
- [Piczak（2015）：ESC-50 数据集](https://github.com/karolpiczak/ESC-50)Bu günümüzde kullanılan 50 sınıfı vardır.
- [Gemmeke 等（2017）：AudioSet 数据集](https://research.google.com/audioset/):632 类 YouTube 声音分类体系, hâlâ altın standart.
