# 图像基础:像素、通道与颜色空间(Image Fundamentals  Pixels, canaux, espaces de couleur)

> L'image est la quantité de lumière qui constitue la valeur de l'échantillon.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 1 第 12 课（张量运算），阶段 3 第 11 课（PyTorch 入门）
**Time:** ~45 分钟

## Objectifs d'apprentissage)

- Expliquer comment les scénarios continuels se dissocient en images, ainsi que pourquoi les décisions de prise et de quantification déterminent les limites supérieures du modèle de sous-scenes
- Prendre des images comme numéros numériques numériques, les lire, les couper et les inspecter, et apprendre à changer HWC et CHW
- En transition entre RGB, grêle, HSV et YCbCr, expliquez les raisons de l'existence de chaque couleur dans l'espace
-  strictement selon le pré-entraînement PyTorch  exigences du modèle visuel exécuter la mise en œuvre des niveaux de pré-traitement: regroupement, normalisation, réglage, taille, priorité des voies

## 问题(Le problème)

Vous allez lire chaque article, télécharger chaque pré-entraînement, utiliser chaque API vidéo, tout en supposant que l'entrée soit utilisée pour un code spécifique.`float32`Tu es entré.`uint8`图像, il fonctionnera toujours, mais il sortira du déchet. Pour les RGB, le taux de précision de l'entrée de réseau de l'entraînement BGR diminuera de dix pour cent. Le modèle doit être priorisé, vous donnez l'entrée de la voie à la fin, le premier volume de la couche de l'entrée est considéré comme un élément de la voie.

知道卷积在什么上滑之后,卷积不复杂──难点是,相机、JPEG 解码器、PIL、OpenCV、torchvision 和 CUDA 内核对图像的理解不同──每技术都有自己的轴序、字节范围和通道约定──视觉工程师分不清这些,就会交付错流水线──

Cette formation a une base solide, et permet à l'autre cours de cette phase de s'y construire. À la fin, vous comprendrez ce qu'est le pixelin, pourquoi chaque image a trois nombres et non un, et ce qu'il a fait réellement avec le réseau d'images, ainsi que la façon de changer les deux ou trois cadres utilisés par défaut dans les cours suivants.

## 概念(Le concept)

### 完整预处理流程速览(Le pipeline complet de pré-traitement à un coup d'œil)

Tous les systèmes de production visuelle sont les mêmes en une même série de changements.

```mermaid
flowchart LR
    A["图像文件<br/>(JPEG/PNG)"] --> B["解码<br/>uint8 HWC"]
    B --> C["转换<br/>颜色空间<br/>(RGB/BGR/YCbCr)"]
    C --> D["缩放<br/>短边"]
    D --> E["中心裁剪<br/>模型尺寸"]
    E --> F["除以 255<br/>float32 [0,1]"]
    F --> G["减去均值<br/>除以标准差"]
    G --> H["转置<br/>HWC → CHW"]
    H --> I["组成批次<br/>CHW → NCHW"]
    I --> J["模型"]

    style A fill:#fef3c7,stroke:#d97706
    style J fill:#ddd6fe,stroke:#7c3aed
    style G fill:#fecaca,stroke:#dc2626
    style H fill:#bfdbfe,stroke:#2563eb
```

Les deux cadres rouges et bleus ont été remplacés par 80% de la faillite de la silence: la défaillance de la normalisation et de l'erreur de mise en page.

### 像素是采样值,不是方块(Un pixel est un échantillon, pas un carré)

Les données de l'émetteur-récepteur sont calculées sur les photons du réseau de l'émetteur-récepteur micro. Chaque émetteur-récepteur accumule la lumière, en une période de temps, en sortant une tension proportionnelle au nombre de photons, et réalise la tension de dispersation en un nombre entier.

```
连续场景                         传感器网格                      数字图像
（无限细节）                     （H x W 个探测器）              （H x W 个整数）

    ~~~~~                        +--+--+--+--+--+                 210 198 180 155 120
   ~   ~   ~                     |  |  |  |  |  |                 205 195 178 152 118
  ~ 光线  ~      ---->           +--+--+--+--+--+     ---->       200 190 175 150 115
   ~~~~~                         |  |  |  |  |  |                 195 185 170 148 112
                                 +--+--+--+--+--+                 188 180 165 145 108
```

Il y a deux options qui décident de la limite de tout:

- **空间采样（Spatial sampling）**Il y a beaucoup trop de détecteurs à chaque angle de vue.
- **强度量化（Intensity quantization）**Décider de la répartition de l'électricité plus petit. 8 bits avec 256 degrés, est de montrer les normes. 10、12、16 bits fournissent une progression plus lisse, pour la médecine image、 haute dynamique de la gamme (High Dynamic Range, HDR) et les flux de l'eau de l'émetteur de courant d'origine.

Le tableau n'est pas un carré de couleur de surface, mais une mesure.

### Pourquoi trois canaux ?

Un seul détecteur statistique l'ensemble des photon dans le spectre visible, obtenir la grêle. Pour obtenir la couleur, le détecteur utilise le réseau rouge-vert-bleu.

```
内存中的一个像素：

    (R, G, B) = (210, 140, 30)   <- 偏红的橙色

一幅 H x W 的 RGB 图像：

    形状 (H, W, 3)     存储形式：H 行，每行 W 个像素，每像素 3 个值
                                 uint8 的每个值都在 [0, 255] 内
```

La profondeur des photographies augmente, les ondes de lumière augmentent, les ondes de lumière augmentent, les ondes de lumière augmentent.

### 两种布局约定:HWC et CHW(Deux conventions de mise en page:HWC et CHW)

Comme une quantité, deux sortes d'ordre, chacun choisit une sorte de

```
HWC（高度、宽度、通道）                CHW（通道、高度、宽度）

   W ->                                    H ->
  +-----+-----+-----+                     +-----+-----+
H |R G B|R G B|R G B|                   C |R R R R R R|
| +-----+-----+-----+                   | +-----+-----+
v |R G B|R G B|R G B|                   v |G G G G G G|
  +-----+-----+-----+                     +-----+-----+
                                          |B B B B B B|
                                          +-----+-----+

   PIL、OpenCV、matplotlib、              PyTorch、多数深度学习
   几乎所有磁盘图像文件                  框架、cuDNN 内核
```

CHW existe en raison du roulement du noyau le long de H、W 滑.

Tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu sais, tu es, tu es, tu sais, tu sais, tu es, tu sais, tu sais, tu es, tu sais, tu es, tu es, tu sais, tu es, tu es, tu sais, tu es, tu es, tu es, tu es, tu sais, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es, tu es

```
img_chw = img_hwc.transpose(2, 0, 1)      # NumPy
img_chw = img_hwc.permute(2, 0, 1)        # PyTorch tensor
```

L'écriture de l'écriture:

```mermaid
flowchart TB
    subgraph HWC["HWC：像素交错存储（PIL、OpenCV、JPEG）"]
        H1["第 0 行：R G B | R G B | R G B ..."]
        H2["第 1 行：R G B | R G B | R G B ..."]
        H3["第 2 行：R G B | R G B | R G B ..."]
    end
    subgraph CHW["CHW：通道以堆叠平面存储（PyTorch、cuDNN）"]
        C1["R 平面：完整 H x W 的红色值"]
        C2["G 平面：完整 H x W 的绿色值"]
        C3["B 平面：完整 H x W 的蓝色值"]
    end
    HWC -->|"transpose(2, 0, 1)"| CHW
    CHW -->|"transpose(1, 2, 0)"| HWC
```

### 字节范围与数据类型(variétés de données et dtype)

Les trois principales règles:

| 约定 | 数据类型 | 范围 | 常见位置 |
|------------|-------|-------|------------------|
| 原始值 | `uint8` | [0, 255] | 磁盘文件、PIL、OpenCV 输出 |
| 归一化 | `float32` | [0.0, 1.0] | `img.astype('float32') / 255` 之后 |
| 标准化 | `float32` | 大致 [-2, +2] | 减均值、除标准差之后 |

卷积网络在标准化输入上训练――ImageNet 统计量 `mean=[0.485, 0.456, 0.406]`- Je suis là.`std=[0.229, 0.224, 0.225]`, est l'ensemble de l'ensemble de l'éducation d'ImageNet                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `uint8`, est l'application de la vision la plus commune de la faillite du silence.

### 颜色空间 et ses raisons d'existence

RGB est un format d'acquisition, mais ce n'est pas toujours le modèle le plus utile.

```
 RGB               HSV                       YCbCr / YUV

 R 红              H 色相（角度 0-360）     Y 亮度
 G 绿              S 饱和度（0-1）          Cb 蓝黄色度
 B 蓝              V 明度（0-1）            Cr 红绿色度

 与传感器输出      将颜色与亮度分离。        将亮度与颜色分离。
 呈线性关系        适用于颜色阈值处理、      JPEG 和多数视频编解码器
                   界面滑块和简单滤镜。      对色度通道进行更强的压缩，
                                             因为人眼对色度细节的
                                             敏感度低于对 Y 的敏感度。
```

La plupart des sites de télévision de la région de la Nouvelle-Zélande sont situés dans les régions suivantes:

- **HSV（色相、饱和度、明度，Hue Saturation Value）**: classique code de l'ordinateur, selon la couleur, le partage, le poids blanc,
- **YCbCr（亮度与色度）**:读取 JPEG 内部、视频流水线、只处理 Y 的超分辨率模型──
- **灰度（Grayscale）**:光学字符识别(Optical Character Recognition, OCR) 、文档模型, ainsi que les couleurs sont perturbateurs de la variation et non des scénarios de signaux。

La RGB 转灰度 est plus forte et non moyenne, car l'œil humain est plus sensible au vert que au rouge-bleu:

```math
Y = 0.299 R + 0.587 G + 0.114 B \qquad \text{(ITU-R BT.601, the classic weights)}
```

### 纵横比、调整大小与插值 (ratio d'aspect, redimensionnement et interpolation)

Chaque modèle a une taille d'entrée fixe, la plupart des images sont de 224x224, les tests modernes de 384x384 ou 512x512[6].

- **缩放短边，再中心裁剪**: Standard ImageNet 配方──保持纵横比,丢弃一条边缘像素──
- **缩放并填充**Il est également possible de faire des tests de détection de la quantité de données.
- **直接缩放到目标**:拉伸图像──便宜但扭曲几何, acceptable pour de nombreuses catégories de tâches──

Le nouveau système de calcul de la valeur de l'image est différent.

```
最近邻（Nearest neighbour）  最快，有块状感，掩码/标签的唯一选择
双线性（Bilinear）           快速、平滑，多数图像缩放的默认方法
双三次（Bicubic）            较慢，放大时更清晰
Lanczos                     最慢，质量最佳，用于最终显示
```

Règles d'expérience: entraînement à double ligne, pour les personnes à regarder du matériel à double ou trois fois ou lanczos, contenant un nombre complet de catégories d'ID contenus à proximité.

```figure
conv-output-size
```

## 动手实现(Cachez-le)

### 第 1 步: Construire un image image 张量并检查形状(Étapes 1: Construire un tensor d'image et inspecter sa forme)

De la définition de la synthèse d'images, commence à faire la première expérience dépendant uniquement de NumPy 离线运行──文件解码是独立边界:JPEG或 PNG 解码器

```python
import numpy as np

def synthetic_rgb(h=128, w=192, seed=0):
    rng = np.random.default_rng(seed)
    yy, xx = np.meshgrid(np.linspace(0, 1, h), np.linspace(0, 1, w), indexing="ij")
    r = (np.sin(xx * 6) * 0.5 + 0.5) * 255
    g = yy * 255
    b = (1 - yy) * xx * 255
    rgb = np.stack([r, g, b], axis=-1) + rng.normal(0, 6, (h, w, 3))
    return np.clip(rgb, 0, 255).astype(np.uint8)

arr = synthetic_rgb()

print(f"type:   {type(arr).__name__}")
print(f"dtype:  {arr.dtype}")
print(f"shape:  {arr.shape}     # (H, W, C)")
print(f"min:    {arr.min()}")
print(f"max:    {arr.max()}")
print(f"pixel at (0, 0): {arr[0, 0]}")
```

预期输出:`shape: (H, W, 3)`- Je suis là.`dtype: uint8`, portée `[0, 255]`不管字节 provient du décodeur d'images ou du générateur de synthèse, c'est le type de décodeur.

### 第 2 步: démolition de la distribution de données et réorganisation des canaux)

R、G、B, puis de la HWC 转变 en la CHW de PyTorch

```python
R = arr[:, :, 0]
G = arr[:, :, 1]
B = arr[:, :, 2]
print(f"R shape: {R.shape}, mean: {R.mean():.1f}")
print(f"G shape: {G.shape}, mean: {G.mean():.1f}")
print(f"B shape: {B.shape}, mean: {B.mean():.1f}")

arr_chw = arr.transpose(2, 0, 1)
print(f"\nHWC shape: {arr.shape}")
print(f"CHW shape: {arr_chw.shape}")
```

Il existe trois plans de gravité, un par voie.

### 第 3 步:灰度与 HSV 转换(Étape 3: Conversion des échelles de gris et des échelles de gris avec HSV)

Avant de faire une augmentation de puissance et de graisse, refaire à la main pour réaliser la RGB à HSV.

```python
def rgb_to_grayscale(rgb):
    weights = np.array([0.299, 0.587, 0.114], dtype=np.float32)
    return (rgb.astype(np.float32) @ weights).astype(np.uint8)

def rgb_to_hsv(rgb):
    rgb_f = rgb.astype(np.float32) / 255.0
    r, g, b = rgb_f[..., 0], rgb_f[..., 1], rgb_f[..., 2]
    cmax = np.max(rgb_f, axis=-1)
    cmin = np.min(rgb_f, axis=-1)
    delta = cmax - cmin

    h = np.zeros_like(cmax)
    mask = delta > 0
    argmax = np.argmax(rgb_f, axis=-1)
    rmax = mask & (argmax == 0)
    gmax = mask & (argmax == 1)
    bmax = mask & (argmax == 2)
    h[rmax] = ((g[rmax] - b[rmax]) / delta[rmax]) % 6
    h[gmax] = ((b[gmax] - r[gmax]) / delta[gmax]) + 2
    h[bmax] = ((r[bmax] - g[bmax]) / delta[bmax]) + 4
    h = h * 60.0

    s = np.divide(delta, cmax, out=np.zeros_like(delta), where=cmax > 0)
    v = cmax
    return np.stack([h, s, v], axis=-1)

gray = rgb_to_grayscale(arr)
hsv = rgb_to_hsv(arr)
print(f"gray shape: {gray.shape}, range: [{gray.min()}, {gray.max()}]")
print(f"hsv   shape: {hsv.shape}")
print(f"hue range: [{hsv[..., 0].min():.1f}, {hsv[..., 0].max():.1f}] degrees")
print(f"sat range: [{hsv[..., 1].min():.2f}, {hsv[..., 1].max():.2f}]")
print(f"val range: [{hsv[..., 2].min():.2f}, {hsv[..., 2].max():.2f}]")
```

输出色相以度计,和度和明度在 [0, 1]── Ceci est en rapport avec OpenCV `hsv_full`Je suis d'accord.

### 第 4 步:归一化、标准化及其逆变换(Étaphe 4: Normalize, normaliser et inverser)

De l'original à l'original, le modèle est modifié en imageNet.

```python
mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
std = np.array([0.229, 0.224, 0.225], dtype=np.float32)

def preprocess_imagenet(rgb_uint8):
    x = rgb_uint8.astype(np.float32) / 255.0
    x = (x - mean) / std
    x = x.transpose(2, 0, 1)
    return x

def deprocess_imagenet(chw_float32):
    x = chw_float32.transpose(1, 2, 0)
    x = x * std + mean
    x = np.clip(x * 255.0, 0, 255).astype(np.uint8)
    return x

x = preprocess_imagenet(arr)
print(f"preprocessed shape: {x.shape}     # (C, H, W)")
print(f"preprocessed dtype: {x.dtype}")
print(f"preprocessed mean per channel:  {x.mean(axis=(1, 2)).round(3)}")
print(f"preprocessed std  per channel:  {x.std(axis=(1, 2)).round(3)}")

roundtrip = deprocess_imagenet(x)
max_diff = np.abs(roundtrip.astype(int) - arr.astype(int)).max()
print(f"roundtrip max pixel diff: {max_diff}    # should be 0 or 1")
```

Chaque approche moyenne devrait être proche de zéro, chaque approche standard est proche de 1.`transforms.Normalize`调用内部工作──

### 第5 步: de zéro调整图像大小(Étapes 5: Redimensionner à partir de zéro)

Récemment, chaque sortie de l'image sera insérée dans une image source.

```python
def resize_coordinates(source_length, target_length):
    if target_length == 1:
        return np.zeros(1, dtype=np.float32)
    return np.linspace(0, source_length - 1, target_length, dtype=np.float32)

def nearest_resize(image, target_height, target_width):
    y = np.rint(resize_coordinates(image.shape[0], target_height)).astype(int)
    x = np.rint(resize_coordinates(image.shape[1], target_width)).astype(int)
    return image[y[:, None], x[None, :]]

def bilinear_resize(image, target_height, target_width):
    y = resize_coordinates(image.shape[0], target_height)
    x = resize_coordinates(image.shape[1], target_width)
    y0 = np.floor(y).astype(int)
    x0 = np.floor(x).astype(int)
    y1 = np.minimum(y0 + 1, image.shape[0] - 1)
    x1 = np.minimum(x0 + 1, image.shape[1] - 1)
    wy = (y - y0)[:, None, None]
    wx = (x - x0)[None, :, None]

    source = image.astype(np.float32)
    top = source[y0[:, None], x0[None, :]] * (1 - wx)
    top += source[y0[:, None], x1[None, :]] * wx
    bottom = source[y1[:, None], x0[None, :]] * (1 - wx)
    bottom += source[y1[:, None], x1[None, :]] * wx
    result = top * (1 - wy) + bottom * wy
    return np.clip(np.rint(result), 0, 255).astype(image.dtype)

target_height = arr.shape[0] * 3
target_width = arr.shape[1] * 3
nearest = nearest_resize(arr, target_height, target_width)
bilinear = bilinear_resize(arr, target_height, target_width)

def local_roughness(x):
    gy = np.diff(x.astype(float), axis=0)
    gx = np.diff(x.astype(float), axis=1)
    return float(np.abs(gy).mean() + np.abs(gx).mean())

for name, out in [("nearest", nearest), ("bilinear", bilinear)]:
    print(f"{name:>8}  shape={out.shape}  roughness={local_roughness(out):6.2f}")
```

Les images sont plus simples, car chaque image est en deux positions.

## 实际应用(Utilisez-le)

PyTorch effectue la même opération sur la quantité de lots et d'équipements de support.

```python
import torch
import torch.nn.functional as F

image_hwc = torch.from_numpy(synthetic_rgb(256, 320))
batch = image_hwc.permute(2, 0, 1).unsqueeze(0).float() / 255.0

height, width = batch.shape[-2:]
scale = 256 / min(height, width)
resized_height = round(height * scale)
resized_width = round(width * scale)
batch = F.interpolate(
    batch,
    size=(resized_height, resized_width),
    mode="bilinear",
    align_corners=False,
    antialias=True,
)

top = (resized_height - 224) // 2
left = (resized_width - 224) // 2
batch = batch[:, :, top:top + 224, left:left + 224]

mean = torch.tensor([0.485, 0.456, 0.406]).view(1, 3, 1, 1)
std = torch.tensor([0.229, 0.224, 0.225]).view(1, 3, 1, 1)
batch = (batch - mean) / std

print(f"tensor dtype: {batch.dtype}")
print(f"batched shape: {tuple(batch.shape)}")
print(f"per-channel mean: {batch.mean(dim=(0, 2, 3)).tolist()}")
print(f"per-channel std:  {batch.std(dim=(0, 2, 3)).tolist()}")
```

Les quatre étapes doivent être strictement exécutées: 字节转浮点并从 HWC 转 NCHW,短边缩至256,中心裁剪 224x224,再减 ImageNet 平均值、除标准差──颠倒顺序会改变模型收到的内容──

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-vision-preprocessing-audit.md`: Le modèle ou le ensemble de données de la carte de transfert pour l'équipe doit respecter le précise pré-traitement de l'invariable
- `outputs/skill-image-tensor-inspector.md`: à la forme d'image, à la quantité ou au nombre, au type de rapport, à la structure, à la portée et à l'apparence de la capacité de l'information à être originale, unifiée ou normalisée.

## 练习(Les exercices)

1. **（简单）**Créer avec 4 couleurs différentes 2x2 RGB `uint8`Numéro de la HWC 转 CHW 再转回, imprimer deux formes, prouver往返 et conserver toutes les valeurs
2. **（中等）**编写 `standardize(img, mean, std)`及逆函数, faire un uint8 图像通过 `roundtrip_max_diff <= 1`测试──同一调用必须既支持HWC 单图,也支持NCHW 批次──
3. **（困难）**取三通道 ImageNet 标准化张量, 通过学习 RGB 加权混合为单灰度通道的1x1卷积──权重初始化为 `[0.299, 0.587, 0.114]`Il s'agit d'un document de référence qui est écrit en ligne.`rgb_to_grayscale`Quels sont les autres changements de couleur classiques que l'on peut écrire en 1x1 ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 像素（Pixel） | “彩色方块” | 网格一个位置的光强采样；彩色三个数，灰度一个数 |
| 通道（Channel） | “颜色” | 堆叠成图像张量的并行空间网格之一；HWC 最后一轴，CHW 第一轴 |
| HWC / CHW | “形状” | 图像张量轴顺序：磁盘和 PIL 用 HWC，PyTorch、cuDNN 用 CHW |
| 归一化（Normalize） | “缩放图像” | 除以 255 让像素位于 [0, 1]，必要但不充分 |
| 标准化（Standardize） | “零中心化” | 逐通道减均值、除标准差，使输入分布匹配训练分布 |
| 灰度转换（Grayscale conversion） | “平均通道” | 用 0.299/0.587/0.114 加权求和，匹配人眼亮度感知 |
| 插值（Interpolation） | “缩放怎样选像素” | 新旧网格不对齐时决定输出值的规则；标签用最近邻，训练用双线性，显示用双三次 |
| 纵横比（Aspect ratio） | “宽除以高” | 区分“缩放并填充”与“缩放并拉伸”的比例 |

## 延伸阅读(Profondir la lecture)

- [Charles Poynton：颜色空间导览（A Guided Tour of Color Space）](https://web.archive.org/web/20251220000525/https://poynton.ca/PDFs/Guided_tour.pdf): expliquer clairement pourquoi il y a tant d'espace de couleurs, et quand chacun est important
- [PyTorch 视觉变换文档（Vision Transforms Docs）](https://pytorch.org/vision/stable/transforms.html): processus de transformation complète de l'utilisation de la production de composés réels
- [JPEG 如何工作（How JPEG Works，Colt McAnlis）](https://www.youtube.com/watch?v=F1kYBnY6mwg): direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct: direct
- [ImageNet 预处理约定（torchvision models）](https://pytorch.org/vision/stable/models.html)- Le numéro de la liste:`mean=[0.485, 0.456, 0.406]`La source de l'autorité, ainsi que le modèle dans la bibliothèque pourquoi tout le monde le demande
