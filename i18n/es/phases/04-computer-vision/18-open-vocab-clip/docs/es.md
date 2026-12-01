# 开放词汇视觉:CLIP(Visión de vocabulario abierto  CLIP)

> 联合训练图像编码器和文本编码器,让匹配图像"",describir el mismo punto en el espacio compartido"."Ese es todo el arte"".

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 17 课（自监督）
**Time:** 约 45 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar la estructura de las dos torres de CLIP y el objetivo de la formación en comparación
- Utiliza pre-training CLIP o SigLIP  realizar un tipo de clase, no realizar ninguna tarea entrenamiento especial
- Desde el 0 realizando el 0 muestra 分类:编码类别提示词、计算余弦相似度、取最大值索引
- 区分 CLIP、SigLIP、OpenCLIP y LLaVA/LLaMA-vision 模型, entender sus respectivos usos en el año 2026

## 问题(El problema)

传统分类器采用封闭词汇(Closed Vocabulary):1000 类 ImageNet 模型只能预测1000 个标签──每增加一个类别,都需要标签数据并重新训练分类头──

Conforme a la formación previa de imágenes de lenguaje (Contraastive Language-Image Pre-training, CLIP; Radford etc., OpenAI, 2021) se indica que en la web capturada de 400M para imágenes y descripciones, se puede obtener un modelo:

Esta clase de muestras de migración (Zero-Shot Transfer) es la razón por la cual cada sistema visual moderno se inició desde el punto de inicio de CLIP.

## 概念(El concepto)

### 双塔(Dos torres)

```mermaid
flowchart LR
    IMG["图像"] --> IENC["图像编码器<br/>(ViT-L/14)"] --> IEMB["图像嵌入<br/>(1024,)"]
    TXT["图像描述"] --> TENC["文本编码器<br/>（Transformer）"] --> TEMB["文本嵌入<br/>(1024,)"]
    IEMB --> SIM["余弦相似度"]
    TEMB --> SIM

    style IENC fill:#dbeafe,stroke:#2563eb
    style TENC fill:#fef3c7,stroke:#d97706
    style SIM fill:#dcfce7,stroke:#16a34a
```

两个 codificadores están en línea de proyección terminando, salidas la misma dimensiones de inserción, CLIP-B/32 para 512, CLIP-L/14 para 1024;; realizar L2 归化后计算余弦相似度 (Cosine Similarity) ;;

### 优化目标 (el objetivo)

给定包含 $N$Para las imágenes y descripciones, la construcción$N \times N$Método de similitud: entrenar dos codificadores, haciendo que la correspondencia de la línea de contra-esquina sea alta y la incompatibilidad de la línea de contra-esquina sea baja.

```
sim_matrix = image_embeddings @ text_embeddings.T / tau

loss_i2t = cross_entropy(sim_matrix,       targets=arange(N))
loss_t2i = cross_entropy(sim_matrix.T,     targets=arange(N))
loss = (loss_i2t + loss_t2i) / 2
```

之所以对称,是因为图搜文与文搜图都应有效.`tau`Es la temperatura, normalmente como un estándar de matemáticas, inicialmente 0.07。

### SigLIP: una mejor pérdida)

SigLIP ((Zhai etc,2023) Usando para sustituir el sigmoide por el softmax:

```math
\begin{aligned}
\text{loss} &= \mathop{\mathrm{mean}}\limits_{\text{pairs}} \log\left(1 + \exp(-y_{ij} \cdot \text{sim}_{ij})\right) \\
y_{ij} &= \begin{cases} +1 & \text{if matching} \\ -1 & \text{otherwise} \end{cases}
\end{aligned}
```

 Perder por pérdida la clasificación de los grupos requeridos por CLIP.  SigLIP en pequeños grupos de entrenamiento es mejor, la misma cantidad de datos puede coincidir o superar CLIP.

### 零样本分类(clasificación de tiro cero)

给定已训练的 CLIP:

1. Para cada clase de redacción de la siguiente:
2. Us text本编码器编码全部类别提示词 -> `T`,形状为 (C, d)
3. 编码测试图像 -> `I`,形状为 (1, d)
4. La similaridad = `I @ T.T`,形状为 (1, C)
5. 取最大值索引(Argmax) -> 预测类别──

提示词工程(Prompt Engineering) es importante. OpenAI para ImageNet publicó 80 提示词模板, por ejemplo, fotos de 一张 {} 照片一张模糊的 {} 照片一幅 {} 的素描等── para cada clase de todos los modelos de inserción, puede aumentar de media, de 1-3% de la tasa de precisión de la primera.

### 2026 年 CLIP 风格模型的应用(Donde se utilizan modelos de estilo CLIP en 2026)

- **零样本分类（Zero-shot classification）**: uso directo
- **图像检索（Image retrieval）**Una vez que se encuentran todas las imágenes, se pueden consultar.
- **文本条件检测（Text-conditioned detection）**El equipo de detección de la luz de la Tierra está conectado a la cámara de detección de luz de la Tierra.
- **文本条件分割（Text-conditioned segmentation）**:CLIPSeg;SAM 通过 CLIP 使用文本提示输入。
- **视觉语言模型（Vision-Language Model，VLM）**:LLaVA、Qwen-VL、InternVL se conectará a un modelo de lenguaje grande,LLM)
- **文生图（Text-to-image generation）**:Difusión estable DATA-E 3 以 CLIP 文本嵌入为条件──

Una vez que hay un espacio compartido, cada tarea de video y idioma se transforma en el cálculo de distancia.

```figure
clip-contrastive
```

## 动手构建(Construirlo)

### 第 1 步:微型双塔模型(Pase 1: Un pequeño modelo de dos torres)

Verdad CLIP es ViT加 Transformer. Las dos torres de este curso son para procesar las características de pre-título de las pequeñas capas de percepción de múltiples capas.

```python
import torch
import torch.nn as nn
import torch.nn.functional as F


class TwoTower(nn.Module):
    def __init__(self, img_in=128, txt_in=64, emb=64):
        super().__init__()
        self.image_proj = nn.Sequential(nn.Linear(img_in, 128), nn.ReLU(), nn.Linear(128, emb))
        self.text_proj = nn.Sequential(nn.Linear(txt_in, 128), nn.ReLU(), nn.Linear(128, emb))
        self.logit_scale = nn.Parameter(torch.ones([]) * 2.6592)  # ln(1/0.07)

    def forward(self, img_feats, txt_feats):
        i = F.normalize(self.image_proj(img_feats), dim=-1)
        t = F.normalize(self.text_proj(txt_feats), dim=-1)
        return i, t, self.logit_scale.exp()
```

两个 proyecciones ∞ la misma dimensión de salida ∞ temperatura de aprendizaje, forma de interfaz con API real CLIP ∞

### Paso 2: pérdida contrasterial)

```python
def clip_loss(image_emb, text_emb, logit_scale):
    N = image_emb.size(0)
    sim = logit_scale * image_emb @ text_emb.T
    targets = torch.arange(N, device=sim.device)
    l_i = F.cross_entropy(sim, targets)
    l_t = F.cross_entropy(sim.T, targets)
    return (l_i + l_t) / 2
```

损失对称──logit_scale 越高,softmax 越尖,置信度越高, pero también no está estable风险──

### Paso 3: Clasificador de tiro cero)

```python
@torch.no_grad()
def zero_shot_classify(model, image_feats, class_text_feats, class_names):
    """
    image_feats:      (N, img_in)
    class_text_feats: (C, txt_in)   one averaged embedding per class
    """
    i = F.normalize(model.image_proj(image_feats), dim=-1)
    t = F.normalize(model.text_proj(class_text_feats), dim=-1)
    sim = i @ t.T
    pred = sim.argmax(dim=-1)
    return [class_names[p] for p in pred.tolist()]
```

Cada paso por paso. Este es el proceso de producción de CLIP  puntos de inspección de uso de la muestra.

### Paso 4: Control de la cordura)

```python
torch.manual_seed(0)
model = TwoTower()

img = torch.randn(8, 128)
txt = torch.randn(8, 64)
i, t, scale = model(img, txt)
loss = clip_loss(i, t, scale)
print(f"batch size: {i.size(0)}   loss: {loss.item():.3f}")
```

 Con el tiempo de inicio de los modelos de pérdida se debe acercar `log(N) = log(8) = 2.08`, es un valor objetivo que no se ha aprendido hasta la estructura.

## 实际使用(Use It)

OpenCLIP es una opción de la comunidad para el año 2026:

```python
import open_clip
import torch
from PIL import Image

model, _, preprocess = open_clip.create_model_and_transforms("ViT-B-32", pretrained="laion2b_s34b_b79k")
tokenizer = open_clip.get_tokenizer("ViT-B-32")

image = preprocess(Image.open("dog.jpg")).unsqueeze(0)
text = tokenizer(["a photo of a dog", "a photo of a cat", "a photo of a car"])

with torch.no_grad():
    image_features = model.encode_image(image)
    text_features = model.encode_text(text)
    image_features = image_features / image_features.norm(dim=-1, keepdim=True)
    text_features = text_features / text_features.norm(dim=-1, keepdim=True)
    probs = (100.0 * image_features @ text_features.T).softmax(dim=-1)

print(probs)
```

SigLIP 更新, en pequeña escala entrenamiento mejor, nueva trabajo prioridad seleccionarlo:`google/siglip-base-patch16-224`✿Cabos de cara 提供两者──

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-zero-shot-class-picker.md`Según la lista de categorías y campos, para cero muestras CLIP 设计类别模板的提示词──
- `outputs/skill-image-text-retriever.md`: utilizar cualquier punto de control CLIP  Construir imágenes en la búsqueda de índices, soportar la consulta de texto y la consulta de imágenes

## 练习(Ejercicios)

1. **（简单）**Utiliza Pre-Training OpenCLIP ViT-B/32 con 80 模板提示词集, en CIFAR-10 realizar un 0 de muestras de clases.
2. **（中等）**En la misma CIFAR-10 任务, comparar fotos de un solo modelo con 80 modelos de media inserción, explica la diferencia cuantitativa, explica por qué el modelo es efectivo.
3. **（困难）**构建零样本图像检查索引: con CLIP 嵌入 1,000张图像,建立 FAISS 索引,使用自然语言描述查询──手工编写 20 个留出查询,报告检索回忆@5──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 双塔（Two-tower） | “双编码器” | 独立图像与文本编码器，以相同维度的投影头结束 |
| 零样本（Zero-shot） | “无需任务专用训练” | 推理时仅根据文本描述的类别分类，不使用标签 |
| 温度 / logit_scale（Temperature / logit_scale） | “tau” | 在 softmax 前缩放相似度矩阵的可学习标量 |
| 提示词模板（Prompt template） | “一张 {} 的照片” | 用自然语言包裹类别名，平均多个模板可提高零样本准确率 |
| 对比语言图像预训练（CLIP） | “图文模型” | OpenAI 2021 年模型，也是 2026 年该领域的通用术语 |
| SigLIP | “采用 sigmoid 的 CLIP” | 用逐对 sigmoid 替换 softmax，小批量训练更好 |
| OpenCLIP | “开放复现” | 社区在 LAION 上训练的 CLIP 变体，是开源流水线的生产默认选择 |
| 视觉语言模型（Vision-Language Model，VLM） | “视觉加语言模型” | CLIP 家族编码器加 LLM，训练后回答图像相关问题 |

## 延伸阅读(Lea más)

- [CLIP：从自然语言监督学习可迁移视觉模型（Radford 等，2021）](https://arxiv.org/abs/2103.00020)
- [SigLIP：用于语言图像预训练的 Sigmoid 损失（Zhai 等，2023）](https://arxiv.org/abs/2303.15343)
- [OpenCLIP](https://github.com/mlfoundations/open_clip): comunidad代码库
- [Oquab 等（2023）：DINOv2：无监督学习稳健的视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193) El artículo original contiene comparación entre las características del modelo CLIP y MAE.
