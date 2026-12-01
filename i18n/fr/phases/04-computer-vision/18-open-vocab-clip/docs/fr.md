# 开放词汇视觉:CLIP(Vision vocabulaire ouvert  CLIP)

> 联合训练图像编码器和文本编码器,让匹配图像"", décrire le même point dans l'espace de partage"." Voilà tout le truc".""

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 17 课（自监督）
**Time:** 约 45 分钟

## Objectifs d'apprentissage)

- Expliquer l'architecture des deux tours du CLIP et l'objectif de l'entraînement par rapport à
- Utiliser un entraînement préalable CLIP ou SigLIP pour effectuer des classes de zéro échantillon, ne pas effectuer de formation spécialisée pour des tâches
- De la réalisation de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la
- 区分 CLIP、SigLIP、OpenCLIP et LLaVA/LLaMA-vision 模型, comprendre leur utilisation dans leur propre usage en 2026

## 问题(Le problème)

传统分类器采用封闭词汇(Closed Vocabulary):1000 类 ImageNet 模型只能预测1000 个标签──每增加一个类别,都需要标注数据并重新训练分类头──

Pour comparer les images et les images à des formations de langue (Contraastive Language-Image Pre-training, CLIP; Radford et autres, OpenAI, 2021) indiquent que 400M d'apprentissage et d'apprentissage de images et de descriptions réalisés sur les pages Web peuvent être utilisés pour décrire un ensemble de catégories, en utilisant uniquement le langage naturel.

Ce type de zéro échantillon de transfert de cliché est la raison pour laquelle chaque système visuel moderne est basé sur le point de départ du CLIP.

## 概念(Le concept)

### 双塔(Deux tours)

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

两个编码器都以线性投影结局,输出相同嵌入维度,CLIP-B/32为 512,CLIP-L/14为 1024;;进行L2 归结后计算余弦相似度(Cosine Similarity) 

### 优化目标 (l'objectif)

给定包含 $N$Pour les images et les descriptions, construire$N \times N$Réglage de similitude. Entrenage deux éditeurs, permettant à la ligne de comparaison de correspondre à la ligne de comparaison de haute, et à la ligne non-correlation de correspondre à la ligne de comparaison de faible.

```
sim_matrix = image_embeddings @ text_embeddings.T / tau

loss_i2t = cross_entropy(sim_matrix,       targets=arange(N))
loss_t2i = cross_entropy(sim_matrix.T,     targets=arange(N))
loss = (loss_i2t + loss_t2i) / 2
```

之所以对称,是因为图搜文与文搜图都应有效.`tau`La température est généralement de 0,07°C.

### Une meilleure perte)

SigLIP(Zhai etc,2023) utilisée pour remplacer le sigmoïde par le softmax:

```math
\begin{aligned}
\text{loss} &= \mathop{\mathrm{mean}}\limits_{\text{pairs}} \log\left(1 + \exp(-y_{ij} \cdot \text{sim}_{ij})\right) \\
y_{ij} &= \begin{cases} +1 & \text{if matching} \\ -1 & \text{otherwise} \end{cases}
\end{aligned}
```

Les classes de frais de CLIP sont classées en un seul groupe.

### 零样本分类(Classification à tir zéro)

给定已训练的 CLIP:

1. Pour chaque classe, une photo de la classe.
2. Utiliser le codeur de texte tous les types de mots -> `T`,形状为 (C, d)
3. 编码测试图像 -> `I`,形状为 (1, d)
4. Parallèlement = `I @ T.T`,形状为 (1, C)
5. 取最大值索引(Argmax) -> 预测类别──

提示词工程(Prompt Engineering) est très important。OpenAI pour ImageNet a publié 80 提示词模板, par exemple 一张 {} de photos一张模糊的 {} 照片一幅 {} de dessins等── pour chaque catégorie de tous les modèles emplacés en moyenne, il est possible d'améliorer de plus de 1-3% du taux de précision top-1.

### 2026 années CLIP 风格模型的应用(où les modèles CLIP sont utilisés en 2026)

- **零样本分类（Zero-shot classification）**: directement utiliser
- **图像检索（Image retrieval）**: une fois de plus, tous les images, suggestion en saisie de requête
- **文本条件检测（Text-conditioned detection）**Le système de détection de la quantité de gaz de l'air est un système de détection de la quantité de gaz de l'air de l'air.
- **文本条件分割（Text-conditioned segmentation）**:CLIPSeg;SAM 通过 CLIP 使用文本提示输入。
- **视觉语言模型（Vision-Language Model，VLM）**:LLaVA、Qwen-VL、InternVL va CLIP 家族视觉编码器连接到大语言模型(Large Language Model,LLM) ・・・
- **文生图（Text-to-image generation）**: Diffusion stable DATA-E 3 以 CLIP 文本嵌入为条件──

Une fois que l'espace de mise en commun est partagé, chaque tâche de visualisation et de langue est transformée en distance de calcul.

```figure
clip-contrastive
```

## 动手构建(Cachez-le)

### 第 1 步:微型双塔模型(Étapes 1: Un petit modèle à deux tours)

Le véritable CLIP est le ViT加 Transformer. Les deux tours de ce cours sont des machines de perception à petite couche qui traitent les caractéristiques de pré-téléchargement.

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

两个投影、相同维度输出、可学习温度, interfaces de forme avec réel API CLIP 一致──

### 第2 步:对比损失 (étape 2: Perte de contraste)

```python
def clip_loss(image_emb, text_emb, logit_scale):
    N = image_emb.size(0)
    sim = logit_scale * image_emb @ text_emb.T
    targets = torch.arange(N, device=sim.device)
    l_i = F.cross_entropy(sim, targets)
    l_t = F.cross_entropy(sim.T, targets)
    return (l_i + l_t) / 2
```

损失对称──logit_scale 越高,softmax 越尖,置信度越高,但也有不稳风险──

### 第 3 步:零样本分类器(Étapes 3: Classificateur à tir zéro)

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

Chaque étape par étape. C'est le processus de production de CLIP.

### 第 4 步: Basic check(Étapes 4: Vérifiez la santé mentale)

```python
torch.manual_seed(0)
model = TwoTower()

img = torch.randn(8, 128)
txt = torch.randn(8, 64)
i, t, scale = model(img, txt)
loss = clip_loss(i, t, scale)
print(f"batch size: {i.size(0)}   loss: {loss.item():.3f}")
```

La perte du modèle de démarrage devrait approcher`log(N) = log(8) = 2.08`, c'est une valeur de l'objectif de la structure qui n'a pas encore été apprise.

## 实际使用(Use It)

OpenCLIP est une option préconisée pour les communautés du 2026:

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

SigLIP 更新, dans la petite échelle, entraînement mieux, nouvelle travail priorité choisir:`google/siglip-base-patch16-224`✿ La face en éclats ✿ ✿

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-zero-shot-class-picker.md`: selon la liste et le domaine des catégories, pour zéro échantillon CLIP 设计类别模板的提示词──
- `outputs/skill-image-text-retriever.md`: utiliser des points de contrôle CLIP à construire des images dans l'indexation des compétences, soutenir la recherche de texte et la recherche d'images

## 练习(Les exercices)

1. **（简单）**Utilisation pré-entraînement OpenCLIP ViT-B/32 avec 80 模板提示词集, effectué dans le CIFAR-10 en zéro échantillonnage分类── rapport top-1 准确率, devrait être d'environ 85-90%──
2. **（中等）**Dans la même mission CIFAR-10, comparez les photos de la même carte avec les 80 cartes de taille moyenne.
3. **（困难）**构建零样本图像检查索引: utiliser CLIP 嵌入 1,000张图像, créer FAISS 索引, utiliser naturel语言描述查询──手工编写 20 个留出查询,报告检索回忆@5──

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [CLIP：从自然语言监督学习可迁移视觉模型（Radford 等，2021）](https://arxiv.org/abs/2103.00020)
- [SigLIP：用于语言图像预训练的 Sigmoid 损失（Zhai 等，2023）](https://arxiv.org/abs/2303.15343)
- [OpenCLIP](https://github.com/mlfoundations/open_clip): communauté code
- [Oquab 等（2023）：DINOv2：无监督学习稳健的视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193) Le thème original contient des caractéristiques de la classe CLIP et de la classe MAE.
