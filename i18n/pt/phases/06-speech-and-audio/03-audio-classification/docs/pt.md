# 音频分类: de K-NN em MFCCs para AST e BEATs)

> Desde o início da história, a história da construção de uma estrutura é muito mais complexa e, em muitos casos, a história da construção de uma estrutura é muito mais complexa.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 3 · 06（卷积神经网络），阶段 5 · 08（用于文本的卷积神经网络与循环神经网络）
**Time:** ~75 分钟

## 问题(O problema)

拿到一段 10 秒音频,你想知道它是什么: 警笛,电钻,狗) 语音命令 (语音命令) 语音命令 (语音命令) 语音命令 (语音命令) 语音音音 (语音命令) 语音音 (语音命令) 语音 (语音音音) 语音 (语音命令) 语音 (语音命令) 语音 (语音命令) 语音 (语音音音音) 语音 (语音命令) 语音 (语音命令) 语音 (语音音音音) 语音 (语音音音音) 语音 (语音音音) 语音 (语音音音) 语音) 语音 (语音音) 语音 (语音) 语音 (语音) 语音) 语音 (语音) 语音 (语音) 语音) 语音 (语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音 (语音) 语音) 语音) 语音 (语音) 语音) 语音 (语音) 语音) 语音 (语音) 语

O problema central não é a rede, mas os dados. O grupo de dados de rádio tem uma série de categorias de desequilíbrio, uma mudança significativa de áreas, bem como o ruído de etiquetas.

## 概念(O conceito)

![音频分类的演进：MFCC 的 k 近邻到 AST 再到 BEATs](../assets/audio-classification.svg)

**基于梅尔频率倒谱系数（Mel-Frequency Cepstral Coefficients，MFCC）的 k 近邻（k-Nearest Neighbors，k-NN；1990 年代基线）。**Para mostrar a semelhança de um conjunto de dados de um grupo de pessoas, a maioria dos membros da comunidade de pessoas que estão em um grupo de pessoas que não têm acesso a um sistema de dados de um grupo de pessoas, não é necessário que o seu computador seja processado.

**对数梅尔特征上的二维 CNN（2015–2019）。**- Não .`(T, n_mels)`Para a quantidade de características visualizadas como imagens, usar a ResNet-18 ou VGG 风格架构, para o eixo do tempo fazer uma quantificação de valor total, para o tipo fazer softmax.

**音频频谱图 Transformer（Audio Spectrogram Transformer，AST；2021–2024）。**Para o desenvolvimento de um sistema de visão, a configuração de um sistema de visão pode ser feita através de um sistema de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de um sistema de visão de visão de visão de um sistema de visão de visão de visão de um sistema de visão de visão de visão de um sistema de visão de visão de visão de visão de um sistema de visão de visão de visão de visão de visão de visão de um sistema de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de visão de

**BEATs 与 WavLM-base（2024–2026）。**Em milhões de horas de rádio, realizar um treinamento de auto-supervisão, dirigido a tarefas de micro-modução, apenas precisa de 110% do original monitoramento de dados necessários para aprender.

**将 Whisper 编码器作为冻结骨干网络（2024）。**取出 Whisper 编码器,丢弃解码器,接上线性分类器──不做音频增强,在语言识别和简单事件分类上也能接近最先进水平──这是免费午餐式基线──

### O desequilíbrio de classes é o verdadeiro desafio)

ESC-50 tem 50 classes, por classe 40 段, equilibrado e fácil.

-                                                                                                                                                                                                                                                               
- 混合增强(Mixup):对两段音频及其标签做线性插值──
- 频谱增强(SpecAugment):随机遮蔽时间带与频率带――方法简单,但至关重要――

### 评估(Evaluation)

- 多类别互斥任务(Comando de fala):top-1 准确率、top-5 准确率。
- 多类别多标签任务(AudioSet、UrbanSound 风格): média de precisão média, mapa)
- 严重不均衡任务:逐类召回率加宏平均 F1──

Você deve saber de 2026 anos dados:

| 基准测试 | 基线 | 2026 年最先进水平 | 来源 |
|-----------|----------|-----------|--------|
| ESC-50 | 82%（AST） | 97.0%（BEATs-iter3） | BEATs 论文（2024） |
| AudioSet mAP | 0.485（AST） | 0.548（BEATs-iter3） | HEAR 2026 排行榜 |
| Speech Commands v2 | 98%（CNN） | 99.0%（Audio-MAE） | HEAR v2 结果 |

```figure
mfcc-pipeline
```

## 动手实现(Construir)

### 第 1 步:提取特征(Passo 1: featurise)

```python
def featurize_mfcc(signal, sr, n_mfcc=13, n_mels=40, frame_len=400, hop=160):
    mag = stft_magnitude(signal, frame_len, hop)
    fb = mel_filterbank(n_mels, frame_len, sr)
    mels = apply_filterbank(mag, fb)
    log = log_transform(mels)
    return [dct_ii(frame, n_mfcc) for frame in log]
```

### 第 2 步:定长汇总(Passo 2: resumo de duração fixa)

```python
def summarize(mfcc_frames):
    n = len(mfcc_frames[0])
    mean = [sum(f[i] for f in mfcc_frames) / len(mfcc_frames) for i in range(n)]
    var = [
        sum((f[i] - mean[i]) ** 2 for f in mfcc_frames) / len(mfcc_frames) for i in range(n)
    ]
    return mean + var
```

简单但有效: contra 13系 MFCC 沿时间求平均值和方差, obtém 26 dimensiones definidas, calculação quase instantaneamente concluída. Até 2017, este método também havia vencido a primeira linha de rede neuronal no ESC-50 .

### 第 3 步:k近邻(Passo 3: k-NN)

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

### 第 4 步:升级为对数梅尔特征上的CNN(Passo 4: atualização para a CNN em log-mels)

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

300 milhões de parâmetros. Em um único RTX 4090 , com o ESC-50  treinar cerca de 10 minutos, a precisão é superior a 80%.

### 步骤 5: Micro调预训练音频 Transformer(Em AST por exemplo)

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

Este exemplo é o AST do Hub 上. Como um dos BEATs de 2026 não foi publicado no Hugging Face Hub 上:[microsoft/unilm 中的 BEATs 发布目录](https://github.com/microsoft/unilm/tree/master/beats)Download checkpoint,并 use esse armazém `BEATs`和 `BEATsConfig`类加载; estrutura do micro-modulamento do ciclo manter-se igual.

## 实际应用(Use It)

Tecnologia de 2026:

| 情况 | 起步方案 |
|-----------|-----------|
| 微型数据集（<1000 段） | MFCC 均值上的 k-NN（你的基线）加音频增强 |
| 中等数据集（1K–100K） | 微调 BEATs 或 AST |
| 大型数据集（>100K） | 从零训练或微调 Whisper 编码器 |
| 实时、边缘端 | 40 维 MFCC 的 CNN，量化为 int8（关键词检测风格） |
| 多标签（AudioSet） | BEATs-iter3 加二元交叉熵损失、Mixup 和 SpecAugment |
| 语言识别 | MMS-LID、SpeechBrain VoxLingua107 基线 |

决策原则:**从冻结骨干网络开始，而不是全新模型**❖ Minúsculas de BEATs, em vez de algumas semanas, alcançam 95% do nível de avanço.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-classifier-designer.md`◊ para a seleção de estruturas de tarefas, métodos de reforço, estratégias de equilíbrio e indicadores de avaliação de categorias.

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`◊ É um conjunto de dados sintetizados em quatro categorias ([[ diferentes sons de alta pureza]])
2. **中等。**- Não .`summarize`替换为 [均值、方差、偏度、峰度]── Em um mesmo conjunto de dados, é melhor a quadruplicidade do que o valor médio?
3. **困难。**Utilização `torchaudio`, em ESC-50 第 1 折上訓練二维 CNN──報告五折交叉验证准确率──加入SpecAugment(時間掩码 = 20,频率掩码 = 10),報告變量──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| AudioSet | 音频领域的 ImageNet | Google 的 YouTube 弱标签数据集，含 200 万段、632 类。 |
| ESC-50 | 小型分类基准 | 50 类 × 每类 40 段环境声音。 |
| AST | 音频频谱图 Transformer | 对数梅尔图块上的 ViT；2021 年最先进架构。 |
| BEATs | 自监督音频 | Microsoft 模型，截至 2026 年 iter3 领先 AudioSet。 |
| 混合增强（Mixup） | 成对增强 | `x = λ·x1 + (1-λ)·x2; y = λ·y1 + (1-λ)·y2`。 |
| 频谱增强（SpecAugment） | 基于遮蔽的增强 | 将频谱图随机时间带和频率带置零。 |
| 平均精度均值（mAP） | 主要的多标签指标 | 跨类别与阈值计算的平均精度均值。 |

## 延伸阅读(Ler mais)

- [Gong、Chung、Glass（2021）：AST，音频频谱图 Transformer](https://arxiv.org/abs/2104.01778):20212024 代表架构──
- [Chen 等（2022，2024 年修订）：BEATs，使用声学分词器进行音频预训练](https://arxiv.org/abs/2212.09058):2024: Programa de avaliação de resultados
- [Park 等（2019）：频谱增强 SpecAugment](https://arxiv.org/abs/1904.08779):占主导的音频增强方法──
- [Piczak（2015）：ESC-50 数据集](https://github.com/karolpiczak/ESC-50)A partir de hoje, 50 classes de base estão disponíveis.
- [Gemmeke 等（2017）：AudioSet 数据集](https://research.google.com/audioset/):632 类 YouTube 声音分类体系, ainda é o padrão ouro.
