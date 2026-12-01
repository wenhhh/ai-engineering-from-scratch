# 音频分类: de la MFCC de k近邻到 AST 与 BEATs(Clasificación de audio  De k-NN en MFCC a AST y BEATs)

> Desde el tiempo de la construcción de la estructura, el desarrollo de la estructura se ha desarrollado cada década, evaluando siempre la superficie de la estructura.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 3 · 06（卷积神经网络），阶段 5 · 08（用于文本的卷积神经网络与循环神经网络）
**Time:** ~75 分钟

## 问题(El problema)

拿到一段 10 秒音频,你想知道它是什么: 城市声音(警笛、电钻、狗) 语音命令(是/否/停止) 语言识别(en/es/ar) 说话人情绪(愤怒/中性),或环境声音(室内/室外、杂人声) 👇

核心困难不是网络, sino datos. 音频数据集存在严重类别不平衡,显著领域偏移,以及标签噪音, quién viene a definir 城市杂人声和餐厅噪音?) ⋅ 80% de los problemas se encuentran en la organización, mejora y evaluación de datos, y no en la transformación de CNN en Transformer.

## 概念(El concepto)

![音频分类的演进：MFCC 的 k 近邻到 AST 再到 BEATs](../assets/audio-classification.svg)

**基于梅尔频率倒谱系数（Mel-Frequency Cepstral Coefficients，MFCC）的 k 近邻（k-Nearest Neighbors，k-NN；1990 年代基线）。**Se ha mostrado de forma inesperada en los comandos de habla, ESC-50), sin necesidad de GPU.

**对数梅尔特征上的二维 CNN（2015–2019）。**¿ Qué ?`(T, n_mels)`Para el número de características visualizadas como imágenes, utilizar la arquitectura de estilo ResNet-18 o VGG, para el eje de tiempo hacer la acumulación de valor promedio general, volver a hacer el tipo de suavemax.

**音频频谱图 Transformer（Audio Spectrogram Transformer，AST；2021–2024）。**Se puede utilizar para el proceso de composición de un gráfico de un conjunto de gráficos (por ejemplo, 16×16), integrar la posición de inserción, ingresar el transformer de visión, ViT, etc.

**BEATs 与 WavLM-base（2024–2026）。**En los millones de horas de audio, se realiza un entrenamiento preliminar de supervisión, dirigido a las tareas de micro-modución, sólo se necesita el 110% de los datos necesarios para aprender supervisión original. En 2026, este es el punto de partida de las tareas de supervisión de audio no de audio.

**将 Whisper 编码器作为冻结骨干网络（2024）。**取出 Whisper 编码器,丢弃解码器,接上线性分类器──不做音频增强,在语言识别和简单事件分类上也能接近最先进水平──这是免费午餐式基线──

### 类别不平衡才是真正挑战 (la verdadera desbalance es el desequilibrio de clases)

ESC-50 tiene 50 clases, por clase 40 段, equilibrado y fácil.

-                                                                                                                                                                                                                                                               
- 混合增强(Mixup): para los dos segmentos de la música y sus etiquetas
- 频谱增强(SpecAugment):随机遮蔽时间带与频率带―― método sencillo, pero es esencial―

### 评估(Evaluación)

- Más de un grupo de tareas de intercambio:
- Más de un millón de personas en el mundo han estado recibiendo una mejor calidad de vida.
- 严重不均衡任务:逐类召回率加宏平均 F1──

Usted debe saber de 2026 años datos:

| 基准测试 | 基线 | 2026 年最先进水平 | 来源 |
|-----------|----------|-----------|--------|
| ESC-50 | 82%（AST） | 97.0%（BEATs-iter3） | BEATs 论文（2024） |
| AudioSet mAP | 0.485（AST） | 0.548（BEATs-iter3） | HEAR 2026 排行榜 |
| Speech Commands v2 | 98%（CNN） | 99.0%（Audio-MAE） | HEAR v2 结果 |

```figure
mfcc-pipeline
```

## 动手实现(Construirlo)

### 第 1 步:提取特征(Pase 1: Featurise)

```python
def featurize_mfcc(signal, sr, n_mfcc=13, n_mels=40, frame_len=400, hop=160):
    mag = stft_magnitude(signal, frame_len, hop)
    fb = mel_filterbank(n_mels, frame_len, sr)
    mels = apply_filterbank(mag, fb)
    log = log_transform(mels)
    return [dct_ii(frame, n_mfcc) for frame in log]
```

### Sección 2: Resumen de duración fija

```python
def summarize(mfcc_frames):
    n = len(mfcc_frames[0])
    mean = [sum(f[i] for f in mfcc_frames) / len(mfcc_frames) for i in range(n)]
    var = [
        sum((f[i] - mean[i]) ** 2 for f in mfcc_frames) / len(mfcc_frames) for i in range(n)
    ]
    return mean + var
```

简单但有效: contra 13 coeficientes de MFCC 沿时间求平均值和方差, obtuvo 26 dimensiones definidas, el cálculo casi instantáneamente completado. Hasta 2017, este método también había derrotado a las bases de redes neuronales más avanzadas en el ESC-50 

### 第 3 步:k近邻(Pase 3: k-NN)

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

### Paso 4: actualización a CNN en el registro de mensajes)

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

300 millones de parámetros. En un solo CD RTX 4090 arriba, con ESC-50  entrenamiento de aproximadamente 10 minutos, la precisión de más del 80%.

### 步骤 5: Micro调预训练音频 Transformer(en AST por ejemplo)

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

Este ejemplo es el AST de Hub 上. Como 2026 años de elección por defecto de BEATs no se publicó en Hugging Face Hub 上: por favor,[microsoft/unilm 中的 BEATs 发布目录](https://github.com/microsoft/unilm/tree/master/beats)Descarga el punto de control y usa el almacén.`BEATs`Y `BEATsConfig`类加载; la estructura del micro-círculo se mantenga igual.

## 实际应用(Use It)

Tecnología de 2026:

| 情况 | 起步方案 |
|-----------|-----------|
| 微型数据集（<1000 段） | MFCC 均值上的 k-NN（你的基线）加音频增强 |
| 中等数据集（1K–100K） | 微调 BEATs 或 AST |
| 大型数据集（>100K） | 从零训练或微调 Whisper 编码器 |
| 实时、边缘端 | 40 维 MFCC 的 CNN，量化为 int8（关键词检测风格） |
| 多标签（AudioSet） | BEATs-iter3 加二元交叉熵损失、Mixup 和 SpecAugment |
| 语言识别 | MMS-LID、SpeechBrain VoxLingua107 基线 |

Principios de decisión:**从冻结骨干网络开始，而不是全新模型**❖ La clasificación de los BEATs puede alcanzar el 95% del nivel de avanzada en pocas horas en vez de en pocas semanas.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-classifier-designer.md`◊ para la selección de la estructura de las tareas de la clase de trabajo, la forma de mejorar, la estrategia de equilibrio y los indicadores de evaluación de la clase de trabajo.

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`◊ se ha desarrollado en cuatro clases de datos de sintesis ([[ diferentes sonidos de alta pureza]]) en el entrenamiento k-NN MFCC 基线── informes混矩阵──
2. **中等。**¿ Qué ?`summarize`替换为 [均值、方差、偏度、峰度]── en el mismo conjunto de datos de composición, ¿es la cuadrangularidad superior a la media de valor y cuadrangular?
3. **困难。**Uso `torchaudio`, en el ESC-50 第 1 折上训练二维 CNN──报告五折交叉验证准确率──加入规格Augment(时间掩码 = 20,频率掩码 = 10),报告变量──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| AudioSet | 音频领域的 ImageNet | Google 的 YouTube 弱标签数据集，含 200 万段、632 类。 |
| ESC-50 | 小型分类基准 | 50 类 × 每类 40 段环境声音。 |
| AST | 音频频谱图 Transformer | 对数梅尔图块上的 ViT；2021 年最先进架构。 |
| BEATs | 自监督音频 | Microsoft 模型，截至 2026 年 iter3 领先 AudioSet。 |
| 混合增强（Mixup） | 成对增强 | `x = λ·x1 + (1-λ)·x2; y = λ·y1 + (1-λ)·y2`。 |
| 频谱增强（SpecAugment） | 基于遮蔽的增强 | 将频谱图随机时间带和频率带置零。 |
| 平均精度均值（mAP） | 主要的多标签指标 | 跨类别与阈值计算的平均精度均值。 |

## 延伸阅读(Lea más)

- [Gong、Chung、Glass（2021）：AST，音频频谱图 Transformer](https://arxiv.org/abs/2104.01778):2021 2024 años de representación arquitectura
- [Chen 等（2022，2024 年修订）：BEATs，使用声学分词器进行音频预训练](https://arxiv.org/abs/2212.09058):2024: el programa de trabajo de la UE para el año siguiente.
- [Park 等（2019）：频谱增强 SpecAugment](https://arxiv.org/abs/1904.08779):占主导的音频增强方法──
- [Piczak（2015）：ESC-50 数据集](https://github.com/karolpiczak/ESC-50)El estudio de la investigación de la investigación de la ciencia y la tecnología de la información sobre la salud y la salud
- [Gemmeke 等（2017）：AudioSet 数据集](https://research.google.com/audioset/):632 类 YouTube 声音分类体系, todavía es el estándar de oro.
