# 音频分类: من K-NN على MFCC إلى AST و BEATs)

> من 狗叫还是警笛到这是什么语言,都是音频分类.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 3 · 06（卷积神经网络），阶段 5 · 08（用于文本的卷积神经网络与循环神经网络）
**Time:** ~75 分钟

## مشكلة (المشكلة)

拿到一段 10 秒音频,你想知道它是什么: صوت المدينة 警笛,电钻,狗) 语音命令 语音命令 语音命令 语音命令 语音命令 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语音 语 语音 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 

المشكلة الأساسية ليست شبكة الإنترنت، بل البيانات. يوجد مجموعة بيانات الصوتية في مجال التفاوتات الخطيرة، والتحركات الضخمة في مجالات التفاوت.

## مفهوم (المفهوم)

![音频分类的演进：MFCC 的 k 近邻到 AST 再到 BEATs](../assets/audio-classification.svg)

**基于梅尔频率倒谱系数（Mel-Frequency Cepstral Coefficients，MFCC）的 k 近邻（k-Nearest Neighbors，k-NN；1990 年代基线）。**ستعمل المجموعة المختلفة من المعلومات على الموقع، على أن تكون أكثر من المعلومات المختلفة.

**对数梅尔特征上的二维 CNN（2015–2019）。**ستعمل`(T, n_mels)`لعدد الميزات المطلوبة في صورة، باستخدام ResNet-18 أو VGG 风格架构، لعدد المحورات الزمنية لتحقيق التجميع، وإعادة للفئة لتحقيق التسعيرات المرنة.

**音频频谱图 Transformer（Audio Spectrogram Transformer，AST；2021–2024）。**سوف يتم تعيين عدد من الخصائص في الحجم المتحركات (مثل 16 × 16) ، ويمكنك الوصول إلى الموقع داخل، ويمكنك الوصول إلى المتحولات (Vision Transformer) ، ويت (VIT) ، ويمكنك الوصول إلى مستوى التقدم في دراسة مراقبة المجموعة الصوتية (MAP) ، ويمكنك الوصول إلى متوسط الدقة (MAP) في المجموعة (MAP) ، ويمكنك الوصول إلى المعدل (MAP) ، ويمكنك الوصول إلى المعدل (MAP) ، ويمكنك الوصول إلى المعدل (MAP) ، ويمكنك الوصول إلى المعدل (MAP) ، ويمكنك الوصول إلى المعدل (MAP) ، ويمكنك الوصول إلى المعدل (MAP) ، ويمكنك الوصول إلى المعدل (MAP) ، ويمكنك الوصول إلى المعدل (MAP) ، وذلك في المعدل (MAP) ، وذلك 0.485).

**BEATs 与 WavLM-base（2024–2026）。**في ملايين ساعات الصوتية، يتم إجراء تدريبات التحكم الذاتي، وذلك في الوقت الذي يحتاج فيه المهام الصغيرة، فقط إلى 110% من البيانات اللازمة للتعلم من المراقبة الأصلية.

**将 Whisper 编码器作为冻结骨干网络（2024）。**取出 Whisper 编码器,丢弃解码器,接上线性分类器──不做音频增强,在语言识别和简单事件分类上也能接近最先进水平──这是免费午餐式基线──

### 类别不平衡才是真正挑战 (إن عدم التوازن الطبقي هو التحدي الحقيقي)

ESC-50 لديها 50 فئة، لكل فئة 40 段، متوازنة وسهلة.

- التدريب في التوازن، التقييم في عدم القيام بذلك.
- 混合增强(Mixup): على اثنين من الصوتات وتعليقاتها
- 频谱增强(SpecAugment):随机遮蔽时间带与频率带――方法简单,但至关重要――

### 评估(التقييم)

- 多类别互斥任务(لوائح الخطاب): أعلى -1 准确率、أعلى-5 准确率。
- 多类别多标签任务(AudioSet、UrbanSound 风格): متوسط精度均值(متوسط متوسط دقة,mAP)
- 严重不均衡任务:逐类召回率加宏平均 F1

يجب أن تعرف ذلك 2026

| 基准测试 | 基线 | 2026 年最先进水平 | 来源 |
|-----------|----------|-----------|--------|
| ESC-50 | 82%（AST） | 97.0%（BEATs-iter3） | BEATs 论文（2024） |
| AudioSet mAP | 0.485（AST） | 0.548（BEATs-iter3） | HEAR 2026 排行榜 |
| Speech Commands v2 | 98%（CNN） | 99.0%（Audio-MAE） | HEAR v2 结果 |

```figure
mfcc-pipeline
```

## 动手实现(بنيها)

### 第 1 步:提取特征(خطوة 1: التفاصيل)

```python
def featurize_mfcc(signal, sr, n_mfcc=13, n_mels=40, frame_len=400, hop=160):
    mag = stft_magnitude(signal, frame_len, hop)
    fb = mel_filterbank(n_mels, frame_len, sr)
    mels = apply_filterbank(mag, fb)
    log = log_transform(mels)
    return [dct_ii(frame, n_mfcc) for frame in log]
```

### 第2 步:定长汇总(خطوة 2: ملخص طويل)

```python
def summarize(mfcc_frames):
    n = len(mfcc_frames[0])
    mean = [sum(f[i] for f in mfcc_frames) / len(mfcc_frames) for i in range(n)]
    var = [
        sum((f[i] - mean[i]) ** 2 for f in mfcc_frames) / len(mfcc_frames) for i in range(n)
    ]
    return mean + var
```

简单但有效: على 13 فاصل من MFCC 沿时间求平均值和方差,得到 26 维定长嵌入,计算几乎瞬间完成──直到 2017، هذه الطريقة أيضا هزمت في ESC-50 على أقدم شبكات العصبية الأساسية──

### 第 3 步:k 近邻(خطوة 3: k-NN)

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

### 第4 步:升级为对数梅尔特征在CNN(الخطوة 4: الترقية إلى CNN على المدونات)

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

3000000 ديموغرافية. في واحد ريتكس 4090، مع إسك 50  التدريب حوالي 10 دقائق، معدل الدقة أكثر من 80٪.

### 步骤 5:微调预训练音频 محول صناعة الصناعة الصناعية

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

هذا المثال هو تحليل AST على Hub. كـ 2026 سنة المعتمدة اختيارات البيت لم يتم نشر في Hugging Face Hub 上: يرجى من[microsoft/unilm 中的 BEATs 发布目录](https://github.com/microsoft/unilm/tree/master/beats)قم بتنزيل نقطة التفتيش واستخدام مخزن`BEATs`和 `BEATsConfig`类加载; 微调循环的结构保持相同.

## 实际应用(استعمل ذلك)

2026 سنة التقنية:

| 情况 | 起步方案 |
|-----------|-----------|
| 微型数据集（<1000 段） | MFCC 均值上的 k-NN（你的基线）加音频增强 |
| 中等数据集（1K–100K） | 微调 BEATs 或 AST |
| 大型数据集（>100K） | 从零训练或微调 Whisper 编码器 |
| 实时、边缘端 | 40 维 MFCC 的 CNN，量化为 int8（关键词检测风格） |
| 多标签（AudioSet） | BEATs-iter3 加二元交叉熵损失、Mixup 和 SpecAugment |
| 语言识别 | MMS-LID、SpeechBrain VoxLingua107 基线 |

المبدأ القرار:**从冻结骨干网络开始，而不是全新模型**◊ التدريبات التدريبية للدراسات البيئية، في غضون بضعة ساعات، وبدلاً من بضعة أسابيع، يمكن أن تصل إلى 95% من مستوى التقدم.

## 交付成果(شحن ذلك)

保存为 `outputs/skill-classifier-designer.md` لتحديد الصوت فئة المهام اختيار البنية والتزايد من النمط

## 练习(تمارين)

1. **简单。**运行 `code/main.py`◊ انها في أربع فصائل مركبة المعلومات ◊ مختلف الصوتات عالية من الصوت النقي) على التدريب k-NN MFCC 基线―― تقرير混矩阵――
2. **中等。**ستعمل`summarize`替换为 [均值、方差、偏度、峰度]── في مجموعة بيانات متكاملة واحدة، هل تكون الوضع في أربعة مراحل أفضل من متوسط القيمة المضافة إلى الاختلاف؟
3. **困难。**استخدام `torchaudio`، في ESC-50 第 1 折上訓練二维 CNN──報告五折交叉验证准确率──加入 SpecAugment(时间掩码 = 20 ،频率掩码 = 10),报告变量──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| AudioSet | 音频领域的 ImageNet | Google 的 YouTube 弱标签数据集，含 200 万段、632 类。 |
| ESC-50 | 小型分类基准 | 50 类 × 每类 40 段环境声音。 |
| AST | 音频频谱图 Transformer | 对数梅尔图块上的 ViT；2021 年最先进架构。 |
| BEATs | 自监督音频 | Microsoft 模型，截至 2026 年 iter3 领先 AudioSet。 |
| 混合增强（Mixup） | 成对增强 | `x = λ·x1 + (1-λ)·x2; y = λ·y1 + (1-λ)·y2`。 |
| 频谱增强（SpecAugment） | 基于遮蔽的增强 | 将频谱图随机时间带和频率带置零。 |
| 平均精度均值（mAP） | 主要的多标签指标 | 跨类别与阈值计算的平均精度均值。 |

## 延伸阅读(تعالي القراءة)

- [Gong、Chung、Glass（2021）：AST，音频频谱图 Transformer](https://arxiv.org/abs/2104.01778):20212024 代表架构──
- [Chen 等（2022，2024 年修订）：BEATs，使用声学分词器进行音频预训练](https://arxiv.org/abs/2212.09058):2024 سنة بعد المفهوم
- [Park 等（2019）：频谱增强 SpecAugment](https://arxiv.org/abs/1904.08779):占主导的音频增强方法──
- [Piczak（2015）：ESC-50 数据集](https://github.com/karolpiczak/ESC-50): على طول 50 قسم من المستخدمين حتى الآن
- [Gemmeke 等（2017）：AudioSet 数据集](https://research.google.com/audioset/):632 类 YouTube 声音分类体系, مازال الذهب المعيار
