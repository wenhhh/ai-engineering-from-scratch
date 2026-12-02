# 单目深度与几何估计 (Monocular Depth & Geometry Estimation)

> Derinlik çizimi, tek yollu bir görüntüdür, her bir görüntü, bir fotoğrafın mesafesini gösterir. Geçmişte, herhangi bir görsel görsel veya laser radarı yoktur.

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 17 课（自监督视觉）、阶段 4 第 07 课（U-Net）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- 区分相对深度与度量深度,各生产模型的分别,
- DINOv2 骨干网络的深度任何V3, 无需标定即可预测任意单张图像的深度
- 解释单张图像为何能支持单眼深度估计,包括透线线索,纹理梯度和学习的先验,以及绝对尺度和遮几何等,无法恢复的内容
- Derinlik çizim ve ip açı makinesi ile, iki boyutlu inceleme üç boyutlu bir şekilde yükseltilecek.

## 问题(Problem)

Deniz, iki boyutlu bilgisayar görme eksikliğinin bir parçasıdır. RGB verildiğinde, resim düzleminde hangi konumdaki şeylerin olduğunu biliyorsun, ama ne kadar uzak olduğunu bilmiyorsun.

单目深度估算 (单目深度估算) ), yani单 RGB 预测深度,过去输出模糊且不可靠── 2026 yılına kadar, büyük ön eğitim kodlayıcıları bu noktayı değiştirdi:Depth Anything V3 结的 DINOv2 骨干网络,生成能泛化到室内、室外、医疗和卫星领域深度图──Marigold derinliği genişleme sorunu için yeniden inşa edecek, ZooDepth 则返回真实度距离.

Derinlik de iki boyutlu inceleme ile üç boyutlu anlayış arasındaki köprüdür: inceleme çerçevesinin resmini derinlik ile çarpır, iki boyutlu nesneyi üç boyutlu bir noktaya yükseltebilir. Bu, artırılmış gerçeklik, AR) koruma sistemi, engel akışı hattı ve  kaldırmak için bir bardak  makine çekirdeği.

## 核心概念(Köncept)

### Denizlik ile ölçüm derinliği (Relative vs metric depth)

- **相对深度（Relative Depth）**: Düzenli ama gerçek birim yok `z`△ A △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B △ B  B  B  B  B  B  B  B  B  B  B  B  B  B  B  B  B  B  B  B  B  B  B  B  B  B  B  B   B                                                                                                                                                                                                                       
- **度量深度（Metric Depth）**: Mİ'nin fotoğrafın mutlak mesafesini ifade etmesi, modelin görüntü ipli ile gerçek mesafe arasındaki istatistik ilişkiyi öğrenmesini gerektirir.

MiDaS、Deepth Anything V3 和 Marigold 生成相对深度──ZoeDepth、UniDepth 和 Metric3D 生成度量深度──相机内参に対して量模型敏感,相对模型则不是──

### 编码器解码器模式(Kodeci-dekodeci kalıp)

```mermaid
flowchart LR
    IMG["图像 (H x W x 3)"] --> ENC["冻结 ViT 编码器<br/>(DINOv2 / DINOv3)"]
    ENC --> FEATS["密集特征<br/>(H/14, W/14, d)"]
    FEATS --> DEC["深度解码器<br/>（卷积上采样器，<br/>DPT 风格）"]
    DEC --> DEPTH["深度图<br/>(H, W, 1)"]

    style ENC fill:#dbeafe,stroke:#2563eb
    style DEC fill:#fef3c7,stroke:#d97706
    style DEPTH fill:#dcfce7,stroke:#16a34a
```

Derinlik Herhangi bir V3 结编码器,仅训练密集预测 Transformer(Dense Prediction Transformer,DPT)风格解码器──编码器提供丰富特征,解码器将其插值回图像分辨率并归归深度──

### Neden tek bir resim derinlik de oluşturabilir?

İki boyutlu görüntüler derinlik ile ilgili birçok tek ipucu içerir:

- **透视（Perspective）**Üç boyutlu düz çizgi bir araya gelmiştir.
- **纹理梯度（Texture Gradient）**Yüzey yapısı daha küçük, daha yakın.
- **遮挡顺序（Occlusion Order）**Yakınlık nesneyi gizler.
- **大小恒常性（Size Constancy）**Motosiklet, insan vücutları ve diğer bilinen nesneler yakın ölçümler sağlar.
- **大气透视（Atmospheric Perspective）**Evden uzakta olan nesneler daha çok daha fazla mavi görünüyordu.

Bu ipuçlarını milyarlarca görüntü üzerinde eğitilen ViT'de içe aktarıyor.

### 单目深度无法做到什么 (Monocular derinliği ne yapamaz)

- İçeri girme veya olayda bilinen nesneler olmadığı durumlarda geri kazanılmak**绝对度量尺度（Absolute Metric Scale）**△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                        
-  Geri dönüşüm**被遮挡几何（Occluded Geometry）**- Oturma sırtından bakınca, kesin bir sonuca varamayacağım.
- 处理**完全无纹理或反光表面（Untextured / Reflective Surfaces）**Örneğin, ayna, cam,  duvar yüzeyi.

### 2026 yılının derinliği her şey V3 ((2026'da derinlik her şey V3)

- Uygulamalı DINOv2 ViT-L/14 作为结编码器──
- DPT 解码器 kullanın.
- Farklı kaynaklardan gelen görüntüler üzerinde yoğun bir izleme yapılması gerekmez.
- Bu**任意数量的视觉输入预测空间一致的几何，无论是否已知相机位姿**- Evet.
- Tek gözde derinliklerde, herhangi bir bakış açısı, görsel 染和相机位姿估计上, en ileri düzeyde ulaşmak için.

2026'da derinliklere ihtiyaç duyulduğunda doğrudan bağlantı kurabilecek bir model.

### Marigold: Using扩散估计深度 (Dünyet için yayılma)

Marigold(Ke等,CVPR 2024) derinlik tahmininin yeniden yapılandırılması, RGB, hedef derinlik çizimidir.

### İçsel ve çubuklu kamera)

Derinlik için`d`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `(u, v)`提升为相机坐标系中的三维点 `(X, Y, Z)`- ...

```math
\begin{aligned}
f_x, f_y, c_x, c_y &= \text{camera intrinsics} \\
X &= (u - c_x) \cdot d / f_x \\
Y &= (v - c_y) \cdot d / f_y \\
Z &= d
\end{aligned}
```

İç参 来源可交换图像文件格式(Exchangeable Image File Format,EXIF)元数据、标定图案或单目内参估计器, örneğin Perspective Fields、UniDepth。没有内参时,也可假设 6070° 视场角(View Field,FOV)并将主点设在图像中心来染点云──

### 评估(Beyalanma)

İki standart gösterge:

- **绝对相对误差（Absolute Relative Error，AbsRel）**- ...`mean(|d_pred - d_gt| / d_gt)`, daha düşük daha iyi, üretim modeli genellikle 0.050.1
- **delta < 1.25（阈值准确率（Threshold Accuracy））**:满足 `max(d_pred/d_gt, d_gt/d_pred) < 1.25`Sıcaklık oranı, daha yüksek, daha iyi, SOTA                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               

                                                                                                                                                                                                                                                              

```figure
depth-sweep
```

## 动手构建(Build It)

### 第 1 步:深度指标(Adım 1: Derinlik ölçümleri)

```python
import torch

def abs_rel_error(pred, target, mask=None):
    if mask is not None:
        pred = pred[mask]
        target = target[mask]
    return (torch.abs(pred - target) / target.clamp(min=1e-6)).mean().item()


def delta_accuracy(pred, target, threshold=1.25, mask=None):
    if mask is not None:
        pred = pred[mask]
        target = target[mask]
    ratio = torch.maximum(pred / target.clamp(min=1e-6), target / pred.clamp(min=1e-6))
    return (ratio < threshold).float().mean().item()
```

评估前始终屏蔽无效深度像素,零值、非数(NaN) 和和值──

### 第 2 步:尺度与偏移对齐 (Adım 2: Ölçek ve şifte ayarlama)

                                                                                                                                                                                                                                                              `a * pred + b = target` minimum iki kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat

```python
def align_scale_shift(pred, target, mask=None):
    if mask is not None:
        p = pred[mask]
        t = target[mask]
    else:
        p = pred.flatten()
        t = target.flatten()
    A = torch.stack([p, torch.ones_like(p)], dim=1)
    coeffs, *_ = torch.linalg.lstsq(A, t.unsqueeze(-1))
    a, b = coeffs[:2, 0]
    return a * pred + b
```

评估 MiDaS / Depth Anything 时,先运行 `align_scale_shift`,再运行 `abs_rel_error`- Evet.

### 第 3 步:将深度提升为点云(Adım 3: Derinliği bir nokta bulutuna kaldırın)

```python
import numpy as np

def depth_to_point_cloud(depth, intrinsics):
    H, W = depth.shape
    fx, fy, cx, cy = intrinsics
    v, u = np.meshgrid(np.arange(H), np.arange(W), indexing="ij")
    z = depth
    x = (u - cx) * z / fx
    y = (v - cy) * z / fy
    return np.stack([x, y, z], axis=-1)


depth = np.random.uniform(0.5, 4.0, (240, 320))
intr = (320.0, 320.0, 160.0, 120.0)
pc = depth_to_point_cloud(depth, intr)
print(f"point cloud shape: {pc.shape}  (H, W, 3)")
```

Bir fonksiyon, çeşitli üç yönlü geliştirme uygulamalarına hizmet edebilir.`.ply`MeshLab veya CloudCompare ile açılıyor.

### 第 4 步:用合成深度场景做冒烟测试(Adım 4: Sintez derinlik sahnesine sahip duman testi)

```python
def synthetic_depth(size=96):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    # Floor: linear gradient from near (top) to far (bottom)
    depth = 1.0 + (yy / size) * 4.0
    # Box in the middle: closer
    mask = (np.abs(xx - size / 2) < size / 6) & (np.abs(yy - size * 0.6) < size / 6)
    depth[mask] = 2.0
    return depth.astype(np.float32)


gt = torch.from_numpy(synthetic_depth(96))
pred = gt + 0.3 * torch.randn_like(gt)  # simulated prediction
aligned = align_scale_shift(pred, gt)
print(f"before align  absRel = {abs_rel_error(pred, gt):.3f}")
print(f"after align   absRel = {abs_rel_error(aligned, gt):.3f}")
```

### 步骤 5:Depth Anything V2 用法(reference)

```python
import numpy as np
from transformers import pipeline
from PIL import Image

pipe = pipeline(task="depth-estimation", model="depth-anything/Depth-Anything-V2-Large-hf")

image = Image.open("street.jpg").convert("RGB")
out = pipe(image)
depth_np = np.array(out["depth"])
```

Sadece üç yol lazım.`out["depth"]`Bu, bir dizi sayı için bir hesaplama yaptırmak için kullanılır.`depth_anything_3`包:`DepthAnything3.from_pretrained("depth-anything/DA3MONO-LARGE")`Üstüne yükleme,`model.inference(images).depth`返回形状为 `[N, H, W]`Bu çok önemli bir şey.

## 实际应用(Use It)

- **Depth Anything V3**(Meta AI / ByteDance,20242026): 骨干网络模型, pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro pro
- **Marigold**(ETH,2024): görme kalitesi en yüksek, daha yavaş.
- **UniDepth**(ETH,2024): Aynı zamanda ölçüm derinliği ile相机内参――
- **ZoeDepth**(Intel,2023): Ölçme derinliği modeli, daha eski ama hala güvenilir.
- **MiDaS v3.1**Daha erken ama sabit, iyi bir kıyaslama.

典型集成模式:

1. 接收 RGB ──
2. derinlik modeli derinlik resim üretir.
3. 检测器生成边界框──
4.                                                                                                                                                                                                                                                               
5. Aşağı游应用:AR 遮、路径规划、对象尺寸估计、替代立体视觉──

√ realtime kullanım için,INT8 √ 量化 Depth Anything V2 Small consummate level GPU √ 518x518 √ 解析度下可达到每秒30 √ ⋅

## 交付产物(Gemiş Ol)

本课产 出:

- `outputs/prompt-depth-model-picker.md`Geçit ̊ Ölçü veya ̊Devity demand ̊Scenario tipi ile ilgili olarak, Depth Anything V3 ̊Marigold ̊UniDepth veya MiDaS ̊ seçin.
- `outputs/skill-depth-to-pointcloud.md`Bu nedenle, bu konularda, bir dizi farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlerden, farklı yönlendirilir.`.ply`- Evet.

## 练习(Eğitimler)

1. **（简单）**Bu nedenle, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, bir görüntüleme yaparak, birleştirmek için, birleştirmek için, birleştirmek için, birleştirmek için, birleştirmek için, birleştirmek, birleştirmek, birleştirmek, birleştirmek, birleştirmek, birleştirmek, birleştirmek, birleştirmek, birleştirmek, birleştirmek, birleştirmek, birleştirmek,
2. **（中等）**给定 RGB 与 Depth Anything V2 的深度,提升为点云并使用 `open3d`染──室内と室外の2シーンを比較する,記録はどちらがより可信──
3. **（困难）**5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5 5                                                                                                                                                                    

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 单目深度（Monocular Depth） | “单图深度” | 从一帧 RGB 估计深度，无需立体视觉或 LiDAR |
| 相对深度（Relative Depth） | “有序深度” | 有顺序但没有现实单位的 z 值 |
| 度量深度（Metric Depth） | “绝对距离” | 以米表示的深度，需要标定或接受度量监督训练的模型 |
| 绝对相对误差（Absolute Relative Error，AbsRel） | “绝对相对误差” | $\lvert d_{\text{pred}} - d_{\text{gt}} \rvert / d_{\text{gt}}$ 的均值，标准深度指标 |
| 阈值准确率（Delta Accuracy） | “delta < 1.25” | 预测与真值差距在 25% 以内的像素比例 |
| 针孔相机（Pinhole Camera） | “fx, fy, cx, cy” | 将 (u, v, d) 提升为 (X, Y, Z) 的相机模型 |
| 密集预测 Transformer（Dense Prediction Transformer，DPT） | “密集预测 Transformer” | 冻结 ViT 编码器之上的卷积解码器，用于深度估计 |
| DINOv2 骨干网络（DINOv2 Backbone） | “有效的原因” | 无需深度标签就能跨领域泛化的自监督特征 |

## 延伸阅读(Daha Fazla Okumak)

- [Depth Anything V3 论文页面](https://depth-anything.github.io/): kullanın DINOv2 编码器's SOTA 单目深度
- [Marigold（Ke 等，CVPR 2024）](https://marigoldmonodepth.github.io/)Yayılma derinliği tahminine dayanan:
- [UniDepth（Piccinelli 等，2024）](https://arxiv.org/abs/2403.18913):带内参的度度深度
- [MiDaS v3.1（Intel ISL）](https://github.com/isl-org/MiDaS)Klasik: derinlik ile derinlik
- [DINOv3 博客文章（Meta）](https://ai.meta.com/blog/dinov3-self-supervised-vision-model/): 提升深度准确率编码器家族
