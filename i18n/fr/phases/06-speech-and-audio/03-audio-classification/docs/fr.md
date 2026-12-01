# 音频分类: de la MFCC de k 近邻到 AST 与 BEATs(Classification audio  De k-NN sur les MFCC à AST et BEATs)

> De 狗叫还是警笛到这是什么语言,都是音频分类.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 3 · 06（卷积神经网络），阶段 5 · 08（用于文本的卷积神经网络与循环神经网络）
**Time:** ~75 分钟

## 问题(Le problème)

拿到一段 10 秒音频,你想知道它是什么: 警笛,电钻,狗) 语音命令(是/否/停止) 语言识别(en/es/ar) 说话人情绪(愤怒/中性),或环境声音(室内/室外、杂人声) 👇

Le problème principal n'est pas le réseau, mais les données. Les données sont des catégories de déséquilibre, des écarts de champs importants, ainsi que le bruit des étiquettes. 80% des questions sont posées dans l'organisation, la mise en valeur et l'évaluation des données, plutôt que de transformer la CNN en Transformer.

## 概念(Le concept)

![音频分类的演进：MFCC 的 k 近邻到 AST 再到 BEATs](../assets/audio-classification.svg)

**基于梅尔频率倒谱系数（Mel-Frequency Cepstral Coefficients，MFCC）的 k 近邻（k-Nearest Neighbors，k-NN；1990 年代基线）。**Pour chaque épisode de la série, le MFCC 展平, avec la similitude des étiquettes de la base de données de l'échantillon, retourne à la majorité des voix de K 个邻居.

**对数梅尔特征上的二维 CNN（2015–2019）。**Il va`(T, n_mels)`Pour les images visuelles, utilisez ResNet-18 ou VGG 风格架构, pour le temps axes faire l'ensemble de la moyenne de la valeur, pour les catégories faire le softmax.

**音频频谱图 Transformer（Audio Spectrogram Transformer，AST；2021–2024）。**Il est également possible de modifier le format de la vidéo en utilisant les modèles de la vidéo vidéo.

**BEATs 与 WavLM-base（2024–2026）。**En 2026 il s'agit du point de départ par défaut des tâches non-linguistiques.

**将 Whisper 编码器作为冻结骨干网络（2024）。**取出 Whisper 编码器,丢弃解码器,接上线性分类器──不做音频增强,在语言识别和简单事件分类上也能接近最先进水平──这是免费午餐式基线──

### 类别不平衡才是真正挑战 (Le déséquilibre de classe est le vrai défi)

ESC-50 a 50 classes, pour chaque classe 40 segments, équilibré et facile.

-                                                                                                                                                                                                                                                               
- 混合增强(Mixup): pour les deux épisodes et leurs étiquettes
- 频谱增强(SpecAugment): Avec le temps de couverture avec la fréquence avec le procédé simple, mais essentiel

### 评估(Évaluation)

- Classe de commandes de communication: 1° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 5° de précision, 7° de précision, 7° de précision, 7° de précision, 7° de précision, 7° de précision, 7° de précision, 7° de précision, 7° de précision, et de précision.
- │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │
- 严重不均衡任务:

Vous devriez savoir de 2026:

| 基准测试 | 基线 | 2026 年最先进水平 | 来源 |
|-----------|----------|-----------|--------|
| ESC-50 | 82%（AST） | 97.0%（BEATs-iter3） | BEATs 论文（2024） |
| AudioSet mAP | 0.485（AST） | 0.548（BEATs-iter3） | HEAR 2026 排行榜 |
| Speech Commands v2 | 98%（CNN） | 99.0%（Audio-MAE） | HEAR v2 结果 |

```figure
mfcc-pipeline
```

## 动手实现(Cachez-le)

### 第 1 步:提取特征(Étapes 1: Featurise)

```python
def featurize_mfcc(signal, sr, n_mfcc=13, n_mels=40, frame_len=400, hop=160):
    mag = stft_magnitude(signal, frame_len, hop)
    fb = mel_filterbank(n_mels, frame_len, sr)
    mels = apply_filterbank(mag, fb)
    log = log_transform(mels)
    return [dct_ii(frame, n_mfcc) for frame in log]
```

### 第 2 步: 定长汇总(Étapes 2: résumé de longueur fixe)

```python
def summarize(mfcc_frames):
    n = len(mfcc_frames[0])
    mean = [sum(f[i] for f in mfcc_frames) / len(mfcc_frames) for i in range(n)]
    var = [
        sum((f[i] - mean[i]) ** 2 for f in mfcc_frames) / len(mfcc_frames) for i in range(n)
    ]
    return mean + var
```

简单但有效: à l'égard de 13 facteurs de MFCC 沿时间求平均值和方差, obtenu 26 dimensions déterminées, calculés presque instantanément. Jusqu'en 2017, cette méthode a également battu les bases de réseau neuronal les plus avancées de l'ESC-50.

### 第 3 步:k近邻(Étapes 3: k-NN)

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

### Étape 4: mise à niveau pour CNN sur les messages logés)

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

300 000 paramètres. Dans un seul RTX 4090 , avec ESC-50  entraînement environ 10 minutes, le taux de précision est supérieur à 80%.

### 步骤 5: Micro调预训练音频 Transformer(à titre d'exemple AST)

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

Cet exemple est le modèle AST du Hub. Comme les BEATs de 2026 ne sont pas publiés sur Hugging Face Hub.[microsoft/unilm 中的 BEATs 发布目录](https://github.com/microsoft/unilm/tree/master/beats)Téléchargez le point de contrôle et utilisez le stockage.`BEATs`et `BEATsConfig`La structure du cycle de micro-régulation reste la même.

## 实际应用(Utilisez-le)

2026:

| 情况 | 起步方案 |
|-----------|-----------|
| 微型数据集（<1000 段） | MFCC 均值上的 k-NN（你的基线）加音频增强 |
| 中等数据集（1K–100K） | 微调 BEATs 或 AST |
| 大型数据集（>100K） | 从零训练或微调 Whisper 编码器 |
| 实时、边缘端 | 40 维 MFCC 的 CNN，量化为 int8（关键词检测风格） |
| 多标签（AudioSet） | BEATs-iter3 加二元交叉熵损失、Mixup 和 SpecAugment |
| 语言识别 | MMS-LID、SpeechBrain VoxLingua107 基线 |

决策原则:**从冻结骨干网络开始，而不是全新模型**Les classes de BEATs, en quelques heures au lieu de quelques semaines, atteignent 95% du niveau avancé.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-classifier-designer.md` Pour la sélection de l'architecture, la mise en œuvre et la mise en œuvre de la stratégie et de l'indicateur d'évaluation de la classe

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`Il est également utilisé dans les techniques de formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation
2. **中等。**Il va`summarize`替换为 [平均值、方差、偏度、峰度]── Dans le même ensemble de données, est-ce que la quadrupélation est supérieure à la valeur moyenne plus le quadrupé ?
3. **困难。**Utilisation `torchaudio`, dans le cadre du programme ESC-50 第 1 折上训练二维 CNN──报告五折交叉验证准确率──加入规范时间掩码 = 20,频率掩码 = 10),报告变量──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| AudioSet | 音频领域的 ImageNet | Google 的 YouTube 弱标签数据集，含 200 万段、632 类。 |
| ESC-50 | 小型分类基准 | 50 类 × 每类 40 段环境声音。 |
| AST | 音频频谱图 Transformer | 对数梅尔图块上的 ViT；2021 年最先进架构。 |
| BEATs | 自监督音频 | Microsoft 模型，截至 2026 年 iter3 领先 AudioSet。 |
| 混合增强（Mixup） | 成对增强 | `x = λ·x1 + (1-λ)·x2; y = λ·y1 + (1-λ)·y2`。 |
| 频谱增强（SpecAugment） | 基于遮蔽的增强 | 将频谱图随机时间带和频率带置零。 |
| 平均精度均值（mAP） | 主要的多标签指标 | 跨类别与阈值计算的平均精度均值。 |

## 延伸阅读(Profondir la lecture)

- [Gong、Chung、Glass（2021）：AST，音频频谱图 Transformer](https://arxiv.org/abs/2104.01778):20212024 代表架构──
- [Chen 等（2022，2024 年修订）：BEATs，使用声学分词器进行音频预训练](https://arxiv.org/abs/2212.09058):2024: le programme de référence à la fin de l'année
- [Park 等（2019）：频谱增强 SpecAugment](https://arxiv.org/abs/1904.08779):: pour augmenter le nombre de voix
- [Piczak（2015）：ESC-50 数据集](https://github.com/karolpiczak/ESC-50)Il existe jusqu'à présent 50 classes de base.
- [Gemmeke 等（2017）：AudioSet 数据集](https://research.google.com/audioset/):632 类 YouTube 声音分类体系, est toujours l'étalon-or.
