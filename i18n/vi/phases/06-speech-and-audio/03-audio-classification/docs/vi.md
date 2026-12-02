# 音频分类: từ MFCC 的 k 近邻到 AST 与 BEATs(Tân loại âm thanh  Từ k-NN trên MFCC đến AST và BEATs)

> Từ  chó gọi hay cảnh báo  đến  đây là ngôn ngữ , đều là 音频分类.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 3 · 06（卷积神经网络），阶段 5 · 08（用于文本的卷积神经网络与循环神经网络）
**Time:** ~75 分钟

## 问题(Vấn đề)

拿到一段 10秒音频,你想知道它是什么:城市声音(警笛、电钻、狗)、语音命令(是/否/停止) 语言识别(en/es/ar) 、说话人情绪(愤怒/中性),或环境声音(室内/室外、杂人声) ⋅这些都是*音频分类) ⋅Audio Classification) ⋅⋅2026年的基线架构已经成熟:对数个特征 → 卷积神经网络(Convolutional Neural Network,CNN) ⋅ Transformer → softmax⋅

核心困难不是网络,而是数据――音频数据集存在严重类别不平衡、显著领域偏移(干净与杂环境) 以及标签噪音(谁来界定城市杂人声和餐厅噪音?)──80% vấn đề trong việc sắp xếp, tăng cường và đánh giá dữ liệu, thay vì chuyển đổi CNN thành Transformer──

## 概念(The Concept)

![音频分类的演进：MFCC 的 k 近邻到 AST 再到 BEATs](../assets/audio-classification.svg)

**基于梅尔频率倒谱系数（Mel-Frequency Cepstral Coefficients，MFCC）的 k 近邻（k-Nearest Neighbors，k-NN；1990 年代基线）。**Để phân tích các biểu tượng của MFCC 展平, với các biểu tượng của các biểu tượng, trả lại trước K 个邻近的多数票―― trong干净的小数据集(Speech Commands、ESC-50) biểu diễn rất tốt, không cần GPU――

**对数梅尔特征上的二维 CNN（2015–2019）。**sẽ`(T, n_mels)`Đối với các tính năng hình ảnh, sử dụng ResNet-18 hoặc VGG 风格架构, đối với tim axis làm toàn diện trung bình giá trị tích tụ, lại đối với các loại làm mềmmax. Nó vẫn là cơ sở của hầu hết các Kaggle 竞赛 năm 2026.

**音频频谱图 Transformer（Audio Spectrogram Transformer，AST；2021–2024）。**Để có thể kiểm soát được các khối hình ảnh, hãy chọn các mô hình hình ảnh, ví dụ: 16×16), bạn có thể chọn các mô hình hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, và hình ảnh, hình ảnh, và hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, hình ảnh, và hình ảnh, và hình ảnh.

**BEATs 与 WavLM-base（2024–2026）。**Trong hàng triệu giờ nghe, thực hiện tự giám sát dự kiến đào tạo, đối với nhiệm vụ nhỏ调, chỉ cần 110% của dữ liệu cần thiết để học được. Năm 2026, đây là điểm bắt đầu mặc định của nhiệm vụ không nghe.

**将 Whisper 编码器作为冻结骨干网络（2024）。**取出 Whisper 编码器,丢弃解码器,接上线性分类器──不做音频增强,在语言识别和简单事件分类上也能接近最先进水平──这是免费午餐式基线──

### 类别不平衡才是真正挑战 (không cân bằng lớp học là thách thức thực sự)

ESC-50 có 50 lớp, mỗi lớp 40 đoạn, cân bằng và dễ dàng.

- 训练时均衡采样, đánh giá时不这样做──
- 混合增强(Mixup): đối với hai đoạn音频 và các nhãn làm线性插值──
- 频谱增强(SpecAugment):随机遮蔽时间带与频率带――方法简单,但至关重要――

### 评估(Học xét)

- 多类别互斥任务(Speech Commands): top-1 准确率、top-5 准确率。
- 多类别多标签任务(AudioSet、UrbanSound 风格): trung bình精度平均值(Mức trung bình chính xác,mAP)。
- 严重不均衡任务: từng lớp triệu hồi tỷ lệ tăng trung bình F1

Bạn nên biết về 2026 năm dữ liệu:

| 基准测试 | 基线 | 2026 年最先进水平 | 来源 |
|-----------|----------|-----------|--------|
| ESC-50 | 82%（AST） | 97.0%（BEATs-iter3） | BEATs 论文（2024） |
| AudioSet mAP | 0.485（AST） | 0.548（BEATs-iter3） | HEAR 2026 排行榜 |
| Speech Commands v2 | 98%（CNN） | 99.0%（Audio-MAE） | HEAR v2 结果 |

```figure
mfcc-pipeline
```

## 动手实现(Construit It)

### 第 1 步:提取特征(Bước 1: Featurise)

```python
def featurize_mfcc(signal, sr, n_mfcc=13, n_mels=40, frame_len=400, hop=160):
    mag = stft_magnitude(signal, frame_len, hop)
    fb = mel_filterbank(n_mels, frame_len, sr)
    mels = apply_filterbank(mag, fb)
    log = log_transform(mels)
    return [dct_ii(frame, n_mfcc) for frame in log]
```

### 第 2 步:定长汇总(Bước 2: tổng kết dài nhất định)

```python
def summarize(mfcc_frames):
    n = len(mfcc_frames[0])
    mean = [sum(f[i] for f in mfcc_frames) / len(mfcc_frames) for i in range(n)]
    var = [
        sum((f[i] - mean[i]) ** 2 for f in mfcc_frames) / len(mfcc_frames) for i in range(n)
    ]
    return mean + var
```

简单但有效: đối với 13 hệ thống MFCC 沿时间求平均值和方差, có 26 维定长嵌入, tính toán gần như hoàn thành ngay lập tức. Cho đến năm 2017, phương pháp này cũng đã đánh bại các hệ thống mạng thần kinh tiên tiến nhất trên ESC-50 .

### 第 3 步:k近邻(Step 3: k-NN)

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

### 第4 步: nâng cấp cho số lượng trên CNN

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

300.000 tham số. Trong đơn张 RTX 4090 上, sử dụng ESC-50  luyện tập khoảng 10 phút, tỷ lệ chính xác hơn 80%.

### 步骤 5:微调预训练音频 Transformer(以 AST 为例)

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

Ví dụ nhỏ này là AST trên Hub. Như năm 2026 chọn nhầm của BEATs không được xuất bản trên Hugging Face Hub 上: xin hãy từ[microsoft/unilm 中的 BEATs 发布目录](https://github.com/microsoft/unilm/tree/master/beats)Download checkpoint,并 sử dụng kho `BEATs`和 `BEATsConfig`类加载; cấu trúc của vòng lặp nhỏ giữ nguyên

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

| 情况 | 起步方案 |
|-----------|-----------|
| 微型数据集（<1000 段） | MFCC 均值上的 k-NN（你的基线）加音频增强 |
| 中等数据集（1K–100K） | 微调 BEATs 或 AST |
| 大型数据集（>100K） | 从零训练或微调 Whisper 编码器 |
| 实时、边缘端 | 40 维 MFCC 的 CNN，量化为 int8（关键词检测风格） |
| 多标签（AudioSet） | BEATs-iter3 加二元交叉熵损失、Mixup 和 SpecAugment |
| 语言识别 | MMS-LID、SpeechBrain VoxLingua107 基线 |

决策原则:**从冻结骨干网络开始，而不是全新模型**❖ Các nhóm BEATs có thể đạt được 95% mức độ tiên tiến trong vài giờ thay vì vài tuần.

## 交付成果(Ship It)

保存为 `outputs/skill-classifier-designer.md`❖ Đối với các loại định nghĩa, các loại định nghĩa, các loại đánh giá và các tiêu chuẩn đánh giá.

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`◊ Nó được đào tạo trên các tập hợp dữ liệu tổng hợp bốn loại khác nhau (不同音高的纯音) k-NN MFCC 基线――报告混矩阵――
2. **中等。**sẽ`summarize`替换为 [平均值、方差、偏度、峰度]── trên cùng một tập dữ liệu tổng hợp, bốn giai đoạn 矩池化 có tốt hơn so với giá trị trung bình cộng với tỷ lệ?
3. **困难。**Sử dụng `torchaudio`, trong ESC-50 第 1 折上训练二维 CNN──报告五折交叉验证准确率──加入规范时间掩码 = 20,频率掩码 = 10),报告变量──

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

## 延伸阅读(Vì tiếp tục đọc)

- [Gong、Chung、Glass（2021）：AST，音频频谱图 Transformer](https://arxiv.org/abs/2104.01778):20212024 năm đại diện cấu trúc:
- [Chen 等（2022，2024 年修订）：BEATs，使用声学分词器进行音频预训练](https://arxiv.org/abs/2212.09058):2024: Chương trình thông qua sau năm
- [Park 等（2019）：频谱增强 SpecAugment](https://arxiv.org/abs/1904.08779):占主导的音频增强方法──
- [Piczak（2015）：ESC-50 数据集](https://github.com/karolpiczak/ESC-50):沿用至今的50类基准──
- [Gemmeke 等（2017）：AudioSet 数据集](https://research.google.com/audioset/):632 类 YouTube 声音分类体系, vẫn là tiêu chuẩn vàng.
