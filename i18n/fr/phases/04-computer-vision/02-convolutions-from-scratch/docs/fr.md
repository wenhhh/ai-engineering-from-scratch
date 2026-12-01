# 从零实现卷积(Convolution depuis le début)

> Le volume est une couche de micro-ensemble de l'image en mouvement, partageant le même groupe de poids à chaque position.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 4 第 01 课（图像基础）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `im2col` version
- 计算任意输入尺寸、卷积核大小、填充和步幅组合下输出空间尺寸,并解释公式 `(H - K + 2P) / S + 1`De la base
- Hand工设计卷积核 ([[边缘]],模糊、化、Sobel), expliquer pourquoi chaque modèle d'activation correspondant est produit
- Rassembler le volume en un extracteur de caractéristiques, expliquant la relation entre la profondeur et la taille du volume

## 问题(Le problème)

Pour les images RGB de 224x224 utilisant une couche complète de connexion, chaque neurone a besoin de 224 * 224 * 3 = 150,528 pouces d'entrée. Il n'y a que la seule couche cachée de 1000 unités, il y a déjà 1.5 milliards de paramètres, à ce moment-là, aucun contenu utile n'a été appris. Pire encore, cette couche ne sait pas si les chiens du coin supérieur gauche et du coin inférieur droit appartiennent à la même structure. Elle considère chaque position de la image comme indépendante, mais cela va à l'encontre des caractéristiques de l'image: déplacer les chats en trois dimensions, ne devrait pas forcer le réseau à réapprendre le concept de chat.

L'image modèle nécessite deux qualités:**平移等变性（Translation equivariance）**, c'est-à-dire l'entrée en phase avec l'extension; ainsi que**参数共享（Parameter sharing）**, c'est-à-dire que le même détecteur fonctionne dans tous les emplacements.

Le volume n'est pas inventé pour l'apprentissage en profondeur. Le JPEG comprimé, le high-end blurb, le bord de la vidéo industrielle, ainsi que tous les appareils audio 波器 déjà livrés, sont basés sur le même système de calcul. Le volume a été créé en 2012 et a été créé en 2020 par ImageNet, qui a dirigé le réseau neuronal convectionnel (CNN) en raison de la même méthode de données qui peut apparaître à n'importe quel endroit.

## 概念(Le concept)

### Un noyau, glissant)

Deux dimensions du volume utilisent une petite matrice de poids appelée volume nucléaire (nucle) ou filtre (filtre) pour le faire glisser et calculer chaque position par élément.

```mermaid
flowchart LR
    subgraph IN["输入 (H x W)"]
        direction LR
        I1["5 x 5 图像"]
    end
    subgraph K["卷积核 (3 x 3)"]
        K1["学习得到的<br/>权重"]
    end
    subgraph OUT["输出 (H-2 x W-2)"]
        O1["3 x 3 特征图"]
    end
    I1 --> |"滑动卷积核<br/>在每个位置<br/>计算点积"| O1
    K1 --> O1

    style IN fill:#dbeafe,stroke:#2563eb
    style K fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

Voici un exemple concret de 5x5 输入上使用 3x3 卷积核:

```
输入 X (5 x 5)：               卷积核 W (3 x 3)：

  1  2  0  1  2                   1  0 -1
  0  1  3  1  0                   2  0 -2
  2  1  0  2  1                   1  0 -1
  1  0  2  1  3
  2  1  1  0  1

卷积核遍历每个有效的 3 x 3 窗口。输出 Y 为 3 x 3：

 Y[0,0] = sum( W * X[0:3, 0:3] )
 Y[0,1] = sum( W * X[0:3, 1:4] )
 Y[0,2] = sum( W * X[0:3, 2:5] )
 Y[1,0] = sum( W * X[1:4, 0:3] )
 ... 依此类推
```

Dans cette formule**共享权重、局部性和滑动窗口**C'est tout le cœur de l'idée. Le reste du travail est la gestion des indices et des dimensions.

### 输出尺寸公式 (formula de taille de sortie)

给定输入空间尺寸 `H`、卷积核大小 `K`Remplissez`P`et la longueur`S`- Le numéro de la liste:

```math
H_{\text{out}} = \left\lfloor \frac{H - K + 2P}{S} \right\rfloor + 1
```

Rappelez-vous cette formule. Quand vous concevrez chaque architecture, vous compterez plusieurs dizaines de fois.

| 场景 | H | K | P | S | H_out |
|----------|---|---|---|---|-------|
| 有效卷积，无填充 | 32 | 3 | 0 | 1 | 30 |
| 同尺寸卷积（保持尺寸） | 32 | 3 | 1 | 1 | 32 |
| 下采样 2 倍 | 32 | 3 | 1 | 2 | 16 |
| 2x2 池化 | 32 | 2 | 0 | 2 | 16 |
| 大感受野 | 32 | 7 | 3 | 2 | 16 |

 avec la taille remplie  avec le même rembourrage $P$,使 $S = 1$时 $H_{\text{out}} = H$Pour le nombre de choses.$K$- Je suis là .$P = (K - 1) / 2$ C'est la raison pour laquelle 3x3 est le plus grand nucléaire: il est le plus petit nombre rare de nucléaire encore à sa position centrale

### - Je suis en train de faire un petit détour.

 sans remplissage, chaque bobin réduit les caractéristiques  après avoir été compilé 20 couches, 224x224 images deviennent 184x184, ce qui réduit le calcul des limites, et rend plus complexe le besoin de correspondance de forme 

```
在 5 x 5 输入周围补零（P = 1）：

  0  0  0  0  0  0  0
  0  1  2  0  1  2  0
  0  0  1  3  1  0  0
  0  2  1  0  2  1  0       现在卷积核可以以像素
  0  1  0  2  1  3  0       (0, 0) 为中心，仍然有三行
  0  2  1  1  0  1  0       三列数值可供相乘。
  0  0  0  0  0  0  0
```

实践中会遇到这些模式:`zero`Je suis là.`reflect`(à l'image du bord, dans le modèle généré éviter la bordure dure)`replicate`(réplique le bord)`circular`(environnement, pour les questions environnantes)

### - Je suis en train de faire un pas.

步幅是滑动的步长.`stride=1`Il y a une autre.`stride=2`Pour réduire la taille de l'espace à moitié, la CNN a besoin d'un niveau de charge indépendant.

```
5 x 5 输入、3 x 3 卷积核，步幅为 1：

  起点： (0,0) (0,1) (0,2)        -> 输出行 0
          (1,0) (1,1) (1,2)        -> 输出行 1
          (2,0) (2,1) (2,2)        -> 输出行 2

  输出：3 x 3

相同输入，步幅为 2：

  起点： (0,0) (0,2)              -> 输出行 0
          (2,0) (2,2)              -> 输出行 1

  输出：2 x 2
```

### 多输入通道 (multiple canaux d'entrée)

En réalité, chaque image a trois voies de passage. Pour l'entrée RGB, l'entrée est une dimension de 3x3x3 et chaque passage est une dimension de 3x3.

```
输入：   (C_in,  H,  W)        3 x 5 x 5
卷积核： (C_in,  K,  K)        3 x 3 x 3（一个卷积核）
输出：   (1,     H', W')       二维特征图

对于产生 C_out 个输出通道的层，堆叠 C_out 个卷积核：

权重：   (C_out, C_in, K, K)   例如 64 x 3 x 3 x 3
输出：   (C_out, H', W')       64 x 3 x 3

参数量：C_out * C_in * K * K + C_out   （+ C_out 表示偏置）
```

规划模型时, vous devez calculer la dernière ligne.`64 * 3 * 3 * 3 + 64 = 1,792`Le coût est très bas.

### Le truc de l'im2col)

嵌套循环易读,但运行缓慢──GPU 适合大型矩阵乘法──技巧是: va entrer chaque sensation de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre de la fenêtre

```mermaid
flowchart LR
    X["输入<br/>(C_in, H, W)"] --> IM2COL["im2col<br/>（提取图像块）"]
    IM2COL --> COLS["列矩阵<br/>(C_in * K * K, H_out * W_out)"]
    W["权重<br/>(C_out, C_in, K, K)"] --> FLAT["展平<br/>(C_out, C_in * K * K)"]
    FLAT --> MM["矩阵乘法"]
    COLS --> MM
    MM --> OUT["输出<br/>(C_out, H_out * W_out)<br/>重塑为 (C_out, H_out, W_out)"]

    style X fill:#dbeafe,stroke:#2563eb
    style W fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

Le processus de réalisation du volume dans l'environnement de production est une sorte de variation de ce processus, en plus de la technique de stockage par bloc, par exemple le volume direct, Winograd et utilisé pour le changement rapide du volume nucléaire.

### 感受野 (campe réceptif)

Un 3x3 卷积观察 9 输入像素──堆叠 2 3x3 卷积, dans le second niveau, les neurones sont en mesure d'observer 5x5 输入像素──三 3x3 卷积得到 7x7 感受野──一般而言:

```
堆叠 L 层 K x K 卷积（步幅 1）后的 RF = 1 + L * (K - 1)

有步幅时：RF 随各层的步幅呈乘法增长。
```

一路使用3x3在VGG、ResNet和ConvNeXt 中奏效的根本原因是, deux 3x3卷积和一个5x5卷积观察相同的输入区域,但使用更少参数,而且中间多多一个非线性变化──

```figure
convolution-kernel
```

## 动手实现(Cachez-le)

### 第 1 步: remplir数组(Étapes 1: Enfoncer un tableau)

D'un minimum de base opération commence: éditer une fonction de remplir zéro dans H x W numéro autour du groupe.

```python
import numpy as np

def pad2d(x, p):
    if p == 0:
        return x
    h, w = x.shape[-2:]
    out = np.zeros(x.shape[:-2] + (h + 2 * p, w + 2 * p), dtype=x.dtype)
    out[..., p:p + h, p:p + w] = x
    return out

x = np.arange(9).reshape(3, 3)
print(x)
print()
print(pad2d(x, 1))
```

Utiliser les dernières techniques `x.shape[:-2]`, la même fonction sans modification est capable de traiter `(H, W)`- Je suis là.`(C, H, W)`Ou `(N, C, H, W)`Il y a une autre.

### 第 2 步: avec un cycle de mise en place de 2 dimensions

C'est une réalisation de référence, bien que lente, mais signification claire.`torch.nn.functional.conv2d`C'est ce que je dois faire.

```python
def conv2d_naive(x, w, b=None, stride=1, padding=0):
    c_in, h, w_in = x.shape
    c_out, c_in_w, kh, kw = w.shape
    assert c_in == c_in_w

    x_pad = pad2d(x, padding)
    h_out = (h + 2 * padding - kh) // stride + 1
    w_out = (w_in + 2 * padding - kw) // stride + 1

    out = np.zeros((c_out, h_out, w_out), dtype=np.float32)
    for oc in range(c_out):
        for i in range(h_out):
            for j in range(w_out):
                hs = i * stride
                ws = j * stride
                patch = x_pad[:, hs:hs + kh, ws:ws + kw]
                out[oc, i, j] = np.sum(patch * w[oc])
        if b is not None:
            out[oc] += b[oc]
    return out
```

Les quatre niveaux de cycle de placement: sortie du canal, de la ligne, ainsi que l'implication et l'implication de C_in、kh、kw. Vous l'utiliserez comme base, pour chaque réalisation plus rapide.

### 第 3 步: Using手工设计的卷积核验证(Étapes 3: Vérifiez avec un noyau conçu à la main)

Construire un noyau solide en forme de couche, en appliquant le processus de synthèse de l'image, observant la résistance des positions en forme de couche.

```python
def synthetic_step_image():
    img = np.zeros((1, 16, 16), dtype=np.float32)
    img[:, :, 8:] = 1.0
    return img

sobel_x = np.array([
    [[-1, 0, 1],
     [-2, 0, 2],
     [-1, 0, 1]]
], dtype=np.float32)[None]

x = synthetic_step_image()
y = conv2d_naive(x, sobel_x, padding=1)
print(y[0].round(1))
```

预期第7 列出现较大的正值(亮度从左向右增加),其他位置均为零──

### 第 4 步:im2col(Étapes 4: im2col)

Transformer chaque volume de la fenêtre de taille de l'entrée en une colonne de la matrice.`C_in=3, K=3`时, chaque rangée a 27 valeurs numériques.

```python
def im2col(x, kh, kw, stride=1, padding=0):
    c_in, h, w = x.shape
    x_pad = pad2d(x, padding)
    h_out = (h + 2 * padding - kh) // stride + 1
    w_out = (w + 2 * padding - kw) // stride + 1

    cols = np.zeros((c_in * kh * kw, h_out * w_out), dtype=x.dtype)
    col = 0
    for i in range(h_out):
        for j in range(w_out):
            hs = i * stride
            ws = j * stride
            patch = x_pad[:, hs:hs + kh, ws:ws + kw]
            cols[:, col] = patch.reshape(-1)
            col += 1
    return cols, h_out, w_out
```

Il y a encore un cycle Python, mais le calcul principal sera maintenant effectué par une fois le matricule de multiplication de l'échelle.

### Par le biais de l'im2col 和矩阵乘法加速卷积(Étapes 5: Conv rapidement via l'im2col + matmul)

Utilisez une fois la méthode de rechange de quatre cycles.

```python
def conv2d_im2col(x, w, b=None, stride=1, padding=0):
    c_out, c_in, kh, kw = w.shape
    cols, h_out, w_out = im2col(x, kh, kw, stride, padding)
    w_flat = w.reshape(c_out, -1)
    out = w_flat @ cols
    if b is not None:
        out += b[:, None]
    return out.reshape(c_out, h_out, w_out)
```

L'accès à l'information est un processus de communication.

```python
rng = np.random.default_rng(0)
x = rng.normal(0, 1, (3, 16, 16)).astype(np.float32)
w = rng.normal(0, 1, (8, 3, 3, 3)).astype(np.float32)
b = rng.normal(0, 1, (8,)).astype(np.float32)

y_naive = conv2d_naive(x, w, b, padding=1)
y_im2col = conv2d_im2col(x, w, b, padding=1)

print(f"max abs diff: {np.max(np.abs(y_naive - y_im2col)):.2e}")
```

`max abs diff`Il faut que`1e-5`左右── différence est basée sur l'ordre de l'élément, et non sur l'erreur du processus──

### 第 6 步:一组手工设计的卷积核(Étapes 6: Une banque de noyaux conçus à la main)

Ces cinq appareils montrent ce qu'un seul épisode peut exprimer avant l'entraînement.

```python
KERNELS = {
    "identity": np.array([[0, 0, 0], [0, 1, 0], [0, 0, 0]], dtype=np.float32),
    "blur_3x3": np.ones((3, 3), dtype=np.float32) / 9.0,
    "sharpen": np.array([[0, -1, 0], [-1, 5, -1], [0, -1, 0]], dtype=np.float32),
    "sobel_x": np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], dtype=np.float32),
    "sobel_y": np.array([[-1, -2, -1], [0, 0, 0], [1, 2, 1]], dtype=np.float32),
}

def apply_kernel(img2d, kernel):
    x = img2d[None].astype(np.float32)
    w = kernel[None, None]
    return conv2d_im2col(x, w, padding=1)[0]
```

 Appliqué à des images de gris arbitrée,模糊波器 rend l'image douce,化波器 augmenter le bord,Sobel-x produit une forte réponse au bord vertical,Sobel-y produit une forte réponse au bord horizontal── ceux-ci sont les modèles de formation de AlexNet et VGG de la première couche, car quelle que soit la tâche suivante, un bon modèle d'image a besoin d'un bord et d'un détecteur de taches──

## 实际应用(Utilisez-le)

PyTorch de `nn.Conv2d`Pour le même fonctionnement, le même code est automatiquement intégré.

```python
import torch
import torch.nn as nn

conv = nn.Conv2d(in_channels=3, out_channels=64, kernel_size=3, stride=1, padding=1)
print(conv)
print(f"weight shape: {tuple(conv.weight.shape)}   # (C_out, C_in, K, K)")
print(f"bias shape:   {tuple(conv.bias.shape)}")
print(f"param count:  {sum(p.numel() for p in conv.parameters())}")

x = torch.randn(8, 3, 224, 224)
y = conv(x)
print(f"\ninput  shape: {tuple(x.shape)}")
print(f"output shape: {tuple(y.shape)}")
```

Je ne sais pas .`padding=1`改为 `padding=0`, la production est de 222x222;`stride=1`改为 `stride=2`, la production est réduite à 112x112;; utilisée est toujours la formule ci-dessus retenue;;

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-cnn-architect.md`: à déterminer la taille de l'entrée, le budget et les objectifs, conception par niveau K/S/P  configuration correcte `Conv2d`Les propos de la société
- `outputs/skill-conv-shape-calculator.md`: étape par étape à travers les spécifications du réseau, retourner à la forme de sortie de chaque module, les capacités de perception et de paramétrage.

## 练习(Les exercices)

1. **（简单）**给定 128x128 灰度输入和 `[Conv3x3(s=1,p=1), Conv3x3(s=2,p=1), Conv3x3(s=1,p=1), Conv3x3(s=2,p=1)]`堆叠, manuel calcul de chaque couche de la taille et du sensation de l'espace de sortie `nn.Sequential`La preuve
2. **（中等）**扩展 `conv2d_naive`et `conv2d_im2col`, le faire accepter `groups`参数―― preuve `groups=C_in=C_out`能实现 chaque passage en volume, et 参数为`C * K * K`, et non `C * C * K * K`Il y a une autre.
3. **（困难）**Écriture`conv2d_im2col`Les résultats de l'enquête ont été obtenus en fonction des résultats obtenus.`x`et `w`Le niveau de l'entrée et du poids`torch.autograd.grad`Pour les tests de comparaison, il est important de noter que le taux de`col2im`Il faut que la fenêtre soit surmontée.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 卷积（Convolution） | “滑动滤波器” | 在每个空间位置使用共享权重的可学习点积；数学上是互相关，但通常称为卷积 |
| 卷积核 / 滤波器（Kernel / filter） | “特征检测器” | 形状为 (C_in, K, K) 的小型权重张量，与输入窗口的点积产生一个输出像素 |
| 步幅（Stride） | “每次跳多远” | 连续两次放置卷积核之间的步长；步幅 2 将每个空间维度减半 |
| 填充（Padding） | “边缘补零” | 在输入周围补充数值，使卷积核能够以边界像素为中心；`same` 填充使输出尺寸等于输入尺寸 |
| 感受野（Receptive field） | “神经元能看到多少” | 给定输出激活所依赖的原始输入区域，随深度和步幅增加而扩大 |
| im2col | “通用矩阵乘法（GEMM）技巧” | 将每个感受野窗口重排成列，使卷积变成一次大型矩阵乘法，是快速卷积内核的核心 |
| 逐通道卷积（Depthwise conv） | “每通道一个卷积核” | 满足 `groups == C_in` 的卷积，每个输出通道只由对应输入通道计算，是 MobileNet 和 ConvNeXt 的基础 |
| 平移等变性（Translation equivariance） | “输入平移，输出也平移” | 输入平移 k 个像素时，输出也平移 k 个像素的性质；共享权重天然带来这一性质 |

## 延伸阅读(Profondir la lecture)

- [深度学习卷积算术指南（Dumoulin 与 Visin，2016）](https://arxiv.org/abs/1603.07285)Les images sont souvent utilisées dans les cours de toutes sortes.
- [CS231n：用于视觉识别的卷积神经网络](https://cs231n.github.io/convolutional-networks/): classique讲义, contenant les premiers im2col 解释
- [带注释的卷积网络（fast.ai）](https://nbviewer.org/github/fastai/fastbook/blob/master/13_convolutions.ipynb): Le journal de la classe numérique de la construction du volume manuel à la formation
- [CNN 感受野算术（Dang Ha The Hien）](https://distill.pub/2019/computing-receptive-fields/): Écriture de la qualité de l'écriture
