# 视频理解:时序建模(Vidéo compréhension  Modélisation temporaire)

> 视频 est une série d'images, plus les lois physiques qui les relient. Chaque type de modèle vidéo va être considéré comme un axe supplémentaire.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## Objectifs d'apprentissage)

- 区分三类主要视频建模方法(二维网络加池化、三维卷积、时空 Transformer), et prévoir le poids de son coût et le taux de précision
- Dans PyTorch, réalisation de la saisie, de la séquestration et du second niveau de réseau de la séquestration
-  expliquer pourquoi l'inflation de l'I3D  trois dimensions du volume nucléaire  efficace de déplacement ImageNet  poids, ainsi que la décomposition (2+1) D  volume  quelles sont les différences
- Comprendre les normes de reconnaissance de données et indicateurs:Kinetics-400/600、UCF101、Something-Something V2, ainsi que le taux de précision de la catégorie des films et des vidéos

## 问题(Le problème)

Une vidéo de 30 secondes  30  contient 900 images  La pratique la plus directe de la vidéo classification est de faire fonctionner 900 images classification, puis de regrouper les résultats d'une certaine manière Lorsque presque tout le monde peut voir une action, par exemple, le sport                                                                                                                                                                                                                              

Chaque type d'architecture vidéo pose des questions fondamentales: quand construire une structure de temps, comment construire ?

Le mécanisme de traitement de l'image centrale est déjà disponible, la compréhension vidéo est principalement axée sur la mesure du temps, la conception et la concentration.

## 概念(Le concept)

### 三大架构家族 (Les trois familles architecturales)

```mermaid
flowchart LR
    V["视频片段<br/>（T 帧）"] --> A1["二维网络加池化<br/>逐帧运行二维 CNN，<br/>沿时间取平均"]
    V --> A2["三维卷积<br/>沿以下维度卷积<br/>T x H x W"]
    V --> A3["时空<br/>Transformer<br/>在 (t, h, w)<br/>词元间计算注意力"]

    A1 --> C["未归一化得分（Logits）"]
    A2 --> C
    A3 --> C

    style A1 fill:#dbeafe,stroke:#2563eb
    style A2 fill:#fef3c7,stroke:#d97706
    style A3 fill:#dcfce7,stroke:#16a34a
```

### Deux dimensions du réseau

选择取一个二维卷积神经网络 (CNN),例如ResNet、EfficientNet、ViT──对每个样本独立运行网络,对逐个嵌入取平均或最大池化、注意力池化),再将池化后的向量送进分类器──

优点:
- 可直接迁移 ImageNet 预训练结果──
- 实现最简单──
- 成本低:T  * 单张图像推理成本──

缺点:
- L'action est une simple assemblage d'expériences.
- L'ordre est sans lien avec l'ordre; les portes ouvertes et les portes closes sont identiques.

适用场景: tâches du principal au-delà de l'observation 小视频数据集上的迁移学习,以及初始基线──

### 3D)

Le réseau simultanément à l'échelle de l'espace et du temps fait le volume.

I3D techniques: sélectionner un entraînement pré-entraînement en deux dimensions ImageNet 模型, en suivant le nouveau temps, répéter chaque deuxième dimension du volcan nucléaire, réaliser une inflation) ──3x3

优点:
- 直接对运动建模──
- I3D  Expansion gratuite et capacité d'apprentissage de la migration

缺点:
- 浮点运算量 (FLOPs) est environ 3 fois plus rapide que le second réseau, car chaque 3x3 卷积核 est devenu 3x3x3──
- 时间卷积核较小;长程运动需要金字塔或双流方法──

适用场景:以运动为信号的动作识别, tels que Quelque chose-Quelque chose V2, ainsi que dans la cinétique les caractéristiques du mouvement occupent la catégorie dominante.

### Transformateurs spatio-temporaux)

Pour le modèle de vidéo, vous pouvez utiliser des images en temps libre et des images en temps libre.

需要关注的注意模式:
- **联合注意力（Joint）**: (t, h, w) 上统一计算大规模注意力──成本随 `T*H*W`呈平方增长, 开销很大──
- **分离注意力（Divided）**Chaque module a deux calculs d'attention, une fois au long du temps, une fois au long de l'espace, pour étendre les coûts approximatifs.
- **分解注意力（Factorised）**: différents modules de l'utilisation attention du temps et attention de l'espace.

优点:
- Dans les différents principaux cadres, le taux de précision est le plus élevé.
- 通过图像块膨胀, 通过图像转变器 通过图像块膨胀, 通过图像转变器 通过图像转变器 通过图像转变
- 通过稀疏注意力支持长上下文视频──

缺点:
- 計算需求大──
- Il faut choisir avec prudence le mode d'attention, sinon le temps de fonctionnement augmentera considérablement.

适用场景: grande collection de données 高保真视频理解, ainsi que des tâches de mode de vidéo

### 采样(prélèvement de cadre)

Un passage de 10 secondes, de 30 secondes, a 300; mettre les 300 dans n'importe quel modèle est une perte de temps.

- **均匀采样（Uniform sampling）**Le T  est le moyen par défaut de l'accumulation de réseaux à deux dimensions.
- **密集采样（Dense sampling）**Le mouvement nécessite une proximité.
- **多片段采样（Multi-clip）**: du même vidéo:                                                                                                                                                                                                                                                             

T est généralement 8、16、32 ou 64。T 越大,时序信号越丰富,计算成本也越高──

### 评估(Évaluation)

Il est divisé en deux niveaux:
- **片段级准确率（Clip-level accuracy）**Le modèle ne regarde qu'un seul T, rapporte le top-k.
- **视频级准确率（Video-level accuracy）**: pour chaque vidéo, plusieurs séries préviennent en moyenne; le taux de précision est plus élevé, aussi plus stable.

始终同时报告两者──片段级 78%、视频级 82% 模型高度依赖测试时平均; 80% / 81% 模型则具有更稳固的单片段表现──

### 常见数据集(Data sets que vous rencontrerez)

- **Kinetics-400 / 600 / 700**Il contient 400 000 extraits, fournis sur l'URL YouTube, dont beaucoup de liens sont déjà éteints.
- **Something-Something V2**: 将 X de gauche à droite ──二维网络加池化无法解决──
- **UCF-101**- Je suis là.**HMDB-51**Les années plus tôt, la taille plus petite, mais encore rapportent les résultats.
- **AVA**: dans l'espace et dans le temps pour effectuer des mouvements* position*,

```figure
v4-video-temporal
```

## 动手构建(Cachez-le)

### 第 1 步:采样器(Étapes 1: échantillonneur de cadre)

Pour les échantillonnages moyens et intensifs utilisés dans les listes ou les vidéos.

```python
import numpy as np

def sample_uniform(num_frames_total, T):
    if num_frames_total <= T:
        return list(range(num_frames_total)) + [num_frames_total - 1] * (T - num_frames_total)
    step = num_frames_total / T
    return [int(i * step) for i in range(T)]


def sample_dense(num_frames_total, T, rng=None):
    rng = rng or np.random.default_rng()
    if num_frames_total <= T:
        return list(range(num_frames_total)) + [num_frames_total - 1] * (T - num_frames_total)
    start = int(rng.integers(0, num_frames_total - T + 1))
    return list(range(start, start + T))
```

Ils sont de retour.`T`个索引, utilisé pour le clip vidéo 张量。

### 第 2 步:二维网络加池化基线(Étapes 2: Une base de base 2D + pool)

Pour chaque fonctionnement, la résonnet 18 est mise en moyenne, la répartition des caractéristiques est effectuée.

```python
import torch
import torch.nn as nn
from torchvision.models import resnet18, ResNet18_Weights

class FramePool(nn.Module):
    def __init__(self, num_classes=400, pretrained=True):
        super().__init__()
        weights = ResNet18_Weights.IMAGENET1K_V1 if pretrained else None
        backbone = resnet18(weights=weights)
        self.features = nn.Sequential(*(list(backbone.children())[:-1]))  # global avg pool kept
        self.head = nn.Linear(512, num_classes)

    def forward(self, x):
        # x: (N, T, 3, H, W)
        N, T = x.shape[:2]
        x = x.view(N * T, *x.shape[2:])
        feats = self.features(x).view(N, T, -1)
        pooled = feats.mean(dim=1)
        return self.head(pooled)

model = FramePool(num_classes=10)
x = torch.randn(2, 8, 3, 224, 224)
print(f"output: {model(x).shape}")
print(f"params: {sum(p.numel() for p in model.parameters()):,}")
```

Pour les tâches de l'observateur extérieur, cette ligne de base et le modèle réel à trois dimensions sont généralement de 5 à 10 points de pourcentage; parfois, c'est encore mieux, car il utilise un réseau ImageNet principal plus fort.

### 第 3 步:I3D 风格的膨胀三维卷积(Étapes 3: Une convection 3D gonflée à la manière I3D)

沿新增时间轴重重权重,将单个二维卷积转为三维卷积──

```python
def inflate_2d_to_3d(conv2d, time_kernel=3):
    out_c, in_c, kh, kw = conv2d.weight.shape
    weight_3d = conv2d.weight.data.unsqueeze(2)  # (out, in, 1, kh, kw)
    weight_3d = weight_3d.repeat(1, 1, time_kernel, 1, 1) / time_kernel
    conv3d = nn.Conv3d(in_c, out_c, kernel_size=(time_kernel, kh, kw),
                        padding=(time_kernel // 2, conv2d.padding[0], conv2d.padding[1]),
                        stride=(1, conv2d.stride[0], conv2d.stride[1]),
                        bias=False)
    conv3d.weight.data = weight_3d
    return conv3d

conv2d = nn.Conv2d(3, 64, kernel_size=3, padding=1, bias=False)
conv3d = inflate_2d_to_3d(conv2d, time_kernel=3)
print(f"2D weight shape:  {tuple(conv2d.weight.shape)}")
print(f"3D weight shape:  {tuple(conv3d.weight.shape)}")
x = torch.randn(1, 3, 8, 56, 56)
print(f"3D output shape:  {tuple(conv3d(x).shape)}")
```

À l' exception de`time_kernel`La normalisation des lots est importante pour éviter la première perturbation du lot de calcul.

### 第 4 步:分解式 (2+1) D 卷积(Étapes 4: Factorisé (2+1) D conv)

Le résultat est le même, les paramètres sont moins nombreux, le taux de précision sur certains points de référence est plus élevé.

```python
class Conv2Plus1D(nn.Module):
    def __init__(self, in_c, out_c, kernel_size=3):
        super().__init__()
        mid_c = (in_c * out_c * kernel_size * kernel_size * kernel_size) \
                // (in_c * kernel_size * kernel_size + out_c * kernel_size)
        self.spatial = nn.Conv3d(in_c, mid_c, kernel_size=(1, kernel_size, kernel_size),
                                 padding=(0, kernel_size // 2, kernel_size // 2), bias=False)
        self.bn = nn.BatchNorm3d(mid_c)
        self.act = nn.ReLU(inplace=True)
        self.temporal = nn.Conv3d(mid_c, out_c, kernel_size=(kernel_size, 1, 1),
                                  padding=(kernel_size // 2, 0, 0), bias=False)

    def forward(self, x):
        return self.temporal(self.act(self.bn(self.spatial(x))))

c = Conv2Plus1D(3, 64)
x = torch.randn(1, 3, 8, 56, 56)
print(f"(2+1)D output: {tuple(c(x).shape)}")
```

完整的 R(2+1) D 网络相当于把ResNet-18 中每3x3卷积替换为 `Conv2Plus1D`Il y a une autre.

## 实际使用(Use It)

两个库覆盖生产环境中的视频工作:

- `torchvision.models.video`: fournir avec Kinétique 预训权重的R(2+1) D、MViT、Swin3D,API avec le même modèle d'image
- `pytorchvideo`(Meta): fournir un modèle de données et des normes de changement de kinétique / SSv2 / AVA

Pour le modèle de vidéo, par exemple, la description de la vidéo, la réponse à la question de la vidéo, l'utilisation.`transformers`(le secteur de l'énergie)`VideoMAE`- Je suis là.`VideoLLaMA`- Je suis là.`InternVideo`)。

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-video-architecture-picker.md`Selon l'importance de l'apparence et du mouvement, la taille et le budget de calcul du groupe de données, choisissez les deux dimensions du réseau / I3D / (2+1) D / Transformer.
- `outputs/skill-frame-sampler-auditor.md`: Check频流水线采样器's skills, marquer l'indexation差一错,`num_frames < T`时采样不均、缺少保持宽高比的裁剪等常见问题──

## 练习(Les exercices)

1. **（简单）**Œuvre de calcul de la résistance de la Réseau de 3 dimensions 论证为什么二维网络加池化成本低 3-5倍──
2. **（中等）**                                                                                                                                                                                                                                                              
3. **（困难）**Pour remplacer chaque Conv2d`Conv2Plus1D`, construire R(2+1) D-18── de l'imageNet 预训练的ResNet-18 膨胀第一卷积的权重── de l'exercice 2 运动数据集上训练,并超过 FramePool──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 二维网络加池化（2D + pool） | “逐帧分类器” | 对每个采样帧运行二维 CNN，沿时间对特征平均池化，再分类 |
| 三维卷积（3D convolution） | “时空卷积核” | 沿 (T, H, W) 做卷积的核，可原生建模运动 |
| 膨胀（Inflation） | “将二维权重提升到三维” | 沿新增时间轴重复二维卷积权重以初始化三维卷积，再除以 kernel_T，保持激活尺度 |
| (2+1)D | “分解式卷积” | 将三维拆成二维空间加一维时间；参数更少，中间增加非线性 |
| 分离注意力（Divided attention） | “先时间后空间” | 每层有两次注意力计算的 Transformer 模块：一次针对同帧词元，一次针对同位置词元 |
| 片段（Clip） | “T 帧窗口” | 采样得到的 T 帧子序列，是视频模型的输入单位 |
| 片段与视频准确率（Clip vs video accuracy） | “两种评估设置” | 片段：每个视频采样一次；视频：对多个采样片段求平均 |
| Kinetics | “视频领域的 ImageNet” | 400-700 个动作类别，300k 以上 YouTube 片段，是标准视频预训练语料 |

## 延伸阅读(Profondir la lecture)

- [I3D：动作识别将走向何方（Carreira 与 Zisserman，2017）](https://arxiv.org/abs/1705.07750): Introduction à la méthode d'inflation et à la cinétique
- [R(2+1)D：深入审视时空卷积（Tran 等，2018）](https://arxiv.org/abs/1711.11248): décomposition, jusqu'à présent encore fort
- [TimeSformer：只需时空注意力吗？（Bertasius 等，2021）](https://arxiv.org/abs/2102.05095)Le premier transformateur vidéo de haute performance
- [VideoMAE（Tong 等，2022）](https://arxiv.org/abs/2203.12602)Le codeur automatique masqué (MASKED AUTOCODER)
