# 开放词汇视觉:CLIP(Visão de vocabulário aberto  CLIP)

> 联合训练图像编码器和文本编码器,让匹配图像"",descrever o mesmo ponto no espaço de partilha"."Este é o único truque"".

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 17 课（自监督）
**Time:** 约 45 分钟

## Objectivos de aprendizagem)

- Explicar a estrutura de duas torres do CLIP e o objetivo do treinamento
- Utilize pre-training CLIP ou SigLIP  realizar zero sample分类, não realizar nenhuma tarefa treinamento especial
- Desde zero realizando zero sample分类:编码类别提示词、计算余弦相似度、取最大值索引
- 区分 CLIP、SigLIP、OpenCLIP e LLaVA/LLaMA-vision 模型, compreendendo-os em seus respectivos usos em 2026

## 问题(O problema)

传统分类器采用封闭词汇(Closed Vocabulary):1000 类 ImageNet 模型只能预测 1000 个标签──每增加一个类别,都需要标注数据并重新训练分类头──

Comparar o treinamento pré-imagem de imagens de linguagem (Clipe, Radford, OpenAI, 2021) mostra que 400M de treinamento em imagens e descrições capturados na web podem ser obtidos através de um modelo:

Esta espécie de zero-sample migração (Zero-Shot Transfer) capacidade, é a razão pela qual cada sistema visual moderno começou a ser implementado no ponto de início do CLIP.

## 概念(O conceito)

### 双塔(Duas torres)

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

两个编码器都以线性投影结束,输出相同嵌入维度,CLIP-B/32为 512,CLIP-L/14为 1024;;进行L2 归结后计算余弦相似度(Cosine Similarity) 

### 优化目标 (O objetivo)

给定包含 $N$Para as imagens e descrições, construção$N \times N$Método de similaridade: Treinar dois codificadores, permitindo que a correspondência de uma linha de curva seja elevada e a desproporção de uma linha de curva seja baixa.

```
sim_matrix = image_embeddings @ text_embeddings.T / tau

loss_i2t = cross_entropy(sim_matrix,       targets=arange(N))
loss_t2i = cross_entropy(sim_matrix.T,     targets=arange(N))
loss = (loss_i2t + loss_t2i) / 2
```

之所以对称,是因为图搜文与文搜图都应有效.`tau`É temperatura (temperatura), normalmente como um padrão de quantidade, inicialmente 0.07。

### SigLIP: melhor perda

SigLIP ((Zhai etc,2023) Usando para substituir softmax

```math
\begin{aligned}
\text{loss} &= \mathop{\mathrm{mean}}\limits_{\text{pairs}} \log\left(1 + \exp(-y_{ij} \cdot \text{sim}_{ij})\right) \\
y_{ij} &= \begin{cases} +1 & \text{if matching} \\ -1 & \text{otherwise} \end{cases}
\end{aligned}
```

 Perde-se a perda de cada categoria de bates necessária para a CLIP.  SigLIP em pequenas bates de treinamento melhor, a mesma quantidade de dados pode ser combinada ou superior a CLIP.

### 零样本分类(Classificação de tiro zero)

给定已训练的 CLIP:

1. Para cada categoria 编写提示词:一张 {class} 的照片──
2. Use textbook编码器编码全部类别提示词 -> `T`,形状为 (C, d)
3. 编码测试图像 -> `I`,形状为 (1, d)
4. Para-similitude = `I @ T.T`,形状为 (1, C)
5. 取最大值索引(Argmax) -> 预测类别──

提示词工程(Prompt Engineering) É importante. OpenAI para ImageNet publicou 80 提示词模板, por exemplo, fotos de 一张 {} 照片一张模糊的 {} 照片一幅 {} 的素描等── para cada categoria de todos os modelos embutidos, pode aumentar de média 1-3% da top-1 准确率──

### 2026 年 CLIP 风格模型的应用(Onde os modelos de estilo CLIP são usados em 2026)

- **零样本分类（Zero-shot classification）**: direct usage。
- **图像检索（Image retrieval）**Uma única vez, todas as imagens,
- **文本条件检测（Text-conditioned detection）**A base DINO、OWL-ViT 为检测器接入 CLIP 文本塔──
- **文本条件分割（Text-conditioned segmentation）**:CLIPSeg;SAM 通過 CLIP 使用文本提示输入──
- **视觉语言模型（Vision-Language Model，VLM）**:LLaVA、Qwen-VL、InternVL 将 CLIP 家族视觉编码器连接到大语言模型(Large Language Model,LLM) 』
- **文生图（Text-to-image generation）**: Estabilidade de difusão DATA-E 3 以 CLIP 文本嵌入为条件──

Uma vez que há um espaço de inserção compartilhado, cada tarefa de vídeo e linguagem será transformada em distância de cálculo.

```figure
clip-contrastive
```

## 动手构建(Construir)

### 第 1 步:微型双塔模型(Passo 1: Um pequeno modelo de duas torres)

O CLIP é um ViT + Transformer. As duas torres do curso são processadores de características de pré-aumentar de pequenas camadas de percepção.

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

两个投影、相同维度输出、可学习温度, interface shape与真实 CLIP API 一致──

### 第 2 步:对比损失 (Pase 2: Perda contrasta)

```python
def clip_loss(image_emb, text_emb, logit_scale):
    N = image_emb.size(0)
    sim = logit_scale * image_emb @ text_emb.T
    targets = torch.arange(N, device=sim.device)
    l_i = F.cross_entropy(sim, targets)
    l_t = F.cross_entropy(sim.T, targets)
    return (l_i + l_t) / 2
```

Perda de peso: + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + +

### 第 3 步:零样本分类器(Passo 3: Classificador de tiro zero)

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

Cada passo por linha. É o processo de produção de um ponto de inspecção CLIP.

### 第 4 步:基本检查(Passo 4: Verificação de sanidade)

```python
torch.manual_seed(0)
model = TwoTower()

img = torch.randn(8, 128)
txt = torch.randn(8, 64)
i, t, scale = model(img, txt)
loss = clip_loss(i, t, scale)
print(f"batch size: {i.size(0)}   loss: {loss.item():.3f}")
```

 Como o modelo inicial de perda deve aproximar `log(N) = log(8) = 2.08`, é um valor de meta ainda não aprendido na estrutura.

## 实际使用(Use It)

O OpenCLIP é uma escolha padrão para os comunidades em 2026.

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

SigLIP 更新, em pequena escala, treinamento melhor, nova trabalho prioritário escolher:`google/siglip-base-patch16-224`                                                                                                                                                                                                                                                              

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-zero-shot-class-picker.md`O CLIP 设计类别模板的提示词──:
- `outputs/skill-image-text-retriever.md`: usar qualquer ponto de verificação CLIP  Construir imagens embutidas em índice de habilidades, apoiar consulta de texto e consulta de imagens

## 练习(Exercícios)

1. **（简单）**Utilize Pre-Training OpenCLIP ViT-B/32 com 80 模板提示词集, em CIFAR-10 para realizar zero amostra分类── relatório top-1 准确率, deve ser de cerca de 85-90%──
2. **（中等）**Na mesma missão CIFAR-10, compare fotos de modelos únicos com 80 modelos em média embutidos em quantificação, explicação de como os modelos são eficazes.
3. **（困难）**构建零样本图像检查索索引: Use CLIP 嵌入 1,000张图像, establish FAISS 索引, use natural language description query──手工编写 20 个留出 query,报告检索 recall@5──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [CLIP：从自然语言监督学习可迁移视觉模型（Radford 等，2021）](https://arxiv.org/abs/2103.00020)
- [SigLIP：用于语言图像预训练的 Sigmoid 损失（Zhai 等，2023）](https://arxiv.org/abs/2303.15343)
- [OpenCLIP](https://github.com/mlfoundations/open_clip): comunidade代码库
- [Oquab 等（2023）：DINOv2：无监督学习稳健的视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193) O artigo original contém uma comparação entre as características do modelo CLIP e MAE.
