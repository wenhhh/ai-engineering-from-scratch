# 关键点检测与姿态估计 (Keypoint Detection & Pose Estimation)

> 姿态 bir grup 序有关键点──关键点检测器 热图回归器── kalan iş organizasyon ve yönetim──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 4 第 07 课（U-Net）
**Time:** 约 45 分钟

## 学习目标(Eğitim hedefleri)

-  Üstüne aşağıya ve aşağıya doğru hareket tahminlerini ayırt etmek, kendi uygunluklarını açıklamak
- Her bir anahtar noktasını bir yükseklik dağılımı için hedef, geri dönmek K 个关键点热图, ve düşünce sırasında 提取坐标
- 解释部件亲和场(Part Affinity Fields,PAFs), ve ayrıca nasıl olacak ki
- MediaPipe Pose veya MMPose kullanmak  üretim için

## 问题(Problem)

关键点任务有很多名称:人体姿态,17个身体关节;面部标志点,68 或 478 个点;手部,21 个点;动物姿态、机器人目标姿态、医学解剖标志点──它们的结构相同:检测物体上的 K 个离散点,输出其 (x, y) 坐标──

姿态估算 (Pose Estimation) is a motion capture, fitness application, sports analysis, gesture control, animation, augmented reality, Augmented Reality, AR) 试穿与机器人抓取的基础, 试穿与机器人抓取的基础, 试穿与机器人抓取的基础, 试穿与机器人抓取的基础, 试穿与机器人抓取的基础, 试穿与机器人抓取的基础, 试穿与机器人抓取的基础, 试穿与机器人抓取的基础, 试穿与机器人抓取的基础, 试穿与机器人抓取的基础, 试穿与机器人抓取的基础, 试穿与机器人抓取的基础, 试穿与机器人抓取的基础, 试穿与机器人抓取的基础, 试穿与机器人抓取的基础, 试穿穿与机器人抓取的基础, 试穿穿穿与机器人抓取的基础, 试穿穿穿穿与机器人抓取的基础, 试穿穿穿穿与机器人抓取的基础, 试穿着的基础, 三维姿态,即单相机估计,即单相机估计世界坐坐坐中的关位置, 是当前沿的前沿的.

工程 sorunu büyüklüğünde yer alır. 单张图像、单人姿势 20 毫秒级问题. 群中人群中每秒30 估计多人姿势,则是需要不同架构的另一问题.

## 概念(Konsep)

### Öz üstü aşağıya ve öz alt üstü aşağıya

```mermaid
flowchart LR
    subgraph TD["自顶向下流水线"]
        A1["检测人体框"] --> A2["裁剪每个框"]
        A2 --> A3["逐框关键点模型<br/>(HRNet, ViTPose)"]
    end
    subgraph BU["自底向上流水线"]
        B1["对图像运行一次"] --> B2["全部关键点热图<br/>+ 关联场"]
        B2 --> B3["将关键点分组为<br/>实例（贪心匹配）"]
    end

    style TD fill:#dbeafe,stroke:#2563eb
    style BU fill:#fef3c7,stroke:#d97706
```

- **自顶向下（Top-down）**İlk denetim, yeniden her bireyin kesim yapımı için yapılan çalışmaların en yüksek doğruluk oranı, maliyetlerin sayısal büyümesi ile birlikte.
- **自底向上（Bottom-up）**Bir kez daha, tüm önemli noktaları bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, bir kez daha, daha daha daha, daha daha daha daha, daha daha daha daha daha, daha daha daha daha daha, daha daha daha daha daha daha daha daha, daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha

Öz üstü aşağı yöntemi HRNet、ViTPose doğruluk oranında öncü; Öz alt üstü OpenPose、HigherHRNet yoğunluk durumunun topluğunu öne sürer.

### 热图回归 (Hitmap geri dönüşü)

Doğrudan geri dönme`(x, y)`Ama her bir anahtar noktası için bir öne çıkıyor .`H x W`热图(Heatmap), onun yüksek zirvesi gerçek konum merkezinde

```math
\text{target}[k, y, x] = \exp\left(-\frac{(x - \mathit{cx}_k)^2 + (y - \mathit{cy}_k)^2}{2 \sigma^2}\right)
```

推理时,每张热图的最大值索引 (Argmax) = 预测关键点位置

热图为何优于直接归归: 网络的空间结构,即卷积特征图,与空间输出自然对齐.高斯目标也有正则化作用,小定位差产生小损失,而不是零损失.

### 亚像素定位(Yüksek piksel yerleşimi)

Argmax  tam sayı koordinatını göstermek için, 2. resim kesinliğine ulaşmak için, en yüksek değer konumunu ve komşu nokta uygun bir polyaj hattını kullanarak, veya kodda olduğu gibi kullanmak için.`dx = 0.25 * (heatmap[y, x+1] - heatmap[y, x-1])`Daha yüksek bir komşu noktasına taşınmak`dy`Aynı zamanda.

### 部件亲和场(Part Affinity Fields,PAFs)

Bu OpenPose  aşağı yukarı bağlılık teknikleri, örneğin sol omuz sol omuz, iki yol alanı, bir noktadan diğerine doğru birim veikleri yönlendirmek için, omuz ve omuz ile omuz ile omuz ile omuz ile omuz ile bağlantılı olmak için, seçim noktaları ile omuz ile omuz ile bağlantılı olmak için, PAF, uyumlu omuz ile en yüksek nokta karşılamak için.

```
对每个连接（肢体）：
  PAF 通道：2（单位向量 x, y）
  线积分：对采样点的 (PAF . line_direction) 求和
  积分越高 = 匹配越强
```

方法简洁, 没有人裁剪,就能扩展到任意的人群规模──

### COCO 关键点(COCO anahtar noktaları)

标准人体姿态数据集,每人 17 个关键点,以正确关键点百分比 (Procentu Doğru Anahtar Noktalar, PCK) 目标关键点相似度 (Object Keypoint Similarity, OKS) 标志──OKS 相当于关键点领域交并比 (→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→

### İki boyut üç boyut

- **二维姿态（2D pose）**: Image坐标, has reached production quality, e.g. MediaPipe、HRNet、ViTPose。
- **三维姿态（3D pose）**Dünya ya da fotoğrafı:
  - Küçük bir çok katlı algılama makinesi ile (Multilayer Perceptron, MLP) iki boyutlu tahminler üç boyutlu olarak yükseltilecek, örneğin VideoPose3D.
  - Fotoğraflardan doğrudan geri dönüştürmek için üç boyutlara girmek için, örneğin PyMAF、MHFormer。
  - Use多视角设备获取真值, örneğin CMU Panoptic。

```figure
cv3-pose-heatmap
```

## 动手构建(Build It)

### 第 1 步:高斯热图目标(Adım 1: Gaussian 热图 hedefi)

```python
import numpy as np
import torch

def gaussian_heatmap(size, cx, cy, sigma=2.0):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    return np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * sigma ** 2)).astype(np.float32)

hm = gaussian_heatmap(64, 32, 32, sigma=2.0)
print(f"peak: {hm.max():.3f} at ({hm.argmax() % 64}, {hm.argmax() // 64})")
```

Her önemli noktayı bir araya getirmek için, tüm hedefleri elde etmek için.

### 第2 步:微型关键点头(Adım 2: Küçük anahtar nokta başı)

输出 K 个热图通道的 U-Net 风格模型──

```python
import torch.nn as nn
import torch.nn.functional as F

class TinyKeypointNet(nn.Module):
    def __init__(self, num_keypoints=4, base=16):
        super().__init__()
        self.down1 = nn.Sequential(nn.Conv2d(3, base, 3, 2, 1), nn.ReLU(inplace=True))
        self.down2 = nn.Sequential(nn.Conv2d(base, base * 2, 3, 2, 1), nn.ReLU(inplace=True))
        self.mid = nn.Sequential(nn.Conv2d(base * 2, base * 2, 3, 1, 1), nn.ReLU(inplace=True))
        self.up1 = nn.ConvTranspose2d(base * 2, base, 2, 2)
        self.up2 = nn.ConvTranspose2d(base, num_keypoints, 2, 2)

    def forward(self, x):
        h1 = self.down1(x)
        h2 = self.down2(h1)
        h3 = self.mid(h2)
        u1 = self.up1(h3)
        return self.up2(u1)
```

输入为 `(N, 3, H, W)`,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `(N, K, H, W)`◊ Kayıp, yüksek hedeflerin ortalama bir hata olmasıdır.

### 第 3 步:推理,提取关键点坐标(Adım 3: İndirim  anahtar nokta koordinatlarını çıkarın)

```python
def heatmap_to_coords(heatmaps):
    """
    heatmaps: (N, K, H, W)
    returns:  (N, K, 2) float coordinates in image pixels
    """
    N, K, H, W = heatmaps.shape
    hm = heatmaps.reshape(N, K, -1)
    idx = hm.argmax(dim=-1)
    ys = (idx // W).float()
    xs = (idx % W).float()
    return torch.stack([xs, ys], dim=-1)

coords = heatmap_to_coords(torch.randn(2, 4, 32, 32))
print(f"coords: {coords.shape}")  # (2, 4, 2)
```

推理时一行即可── 亚像素细化, 最大值位置周围插值──

### 第 4 步:合成关键点数据集(Adım 4: Sentetik anahtar nokta verisi)

很简单: 白色画布上画四点,学习预测它们──

```python
def make_synthetic_sample(size=64):
    img = np.ones((3, size, size), dtype=np.float32)
    rng = np.random.default_rng()
    kps = rng.integers(8, size - 8, size=(4, 2))
    for cx, cy in kps:
        img[:, cy - 2:cy + 2, cx - 2:cx + 2] = 0.0
    hms = np.stack([gaussian_heatmap(size, cx, cy) for cx, cy in kps])
    return img, hms, kps
```

足够简单,微型模型一分即可学会──

### 第5 步: eğitim(Adım 5: Eğitim)

```python
model = TinyKeypointNet(num_keypoints=4)
opt = torch.optim.Adam(model.parameters(), lr=3e-3)

for step in range(200):
    batch = [make_synthetic_sample() for _ in range(16)]
    imgs = torch.from_numpy(np.stack([b[0] for b in batch]))
    hms = torch.from_numpy(np.stack([b[1] for b in batch]))
    pred = model(imgs)
    # Upsample pred to full resolution
    pred = F.interpolate(pred, size=hms.shape[-2:], mode="bilinear", align_corners=False)
    loss = F.mse_loss(pred, hms)
    opt.zero_grad(); loss.backward(); opt.step()
```

## 实际使用(Yapın)

- **MediaPipe Pose**Google'ın WebGL ve mobil çalışma süresi ile ilgili üretim pozisyonu tahmincisi, 10 milisaniyeden daha düşük gecikme süresi sağlar.
- **MMPose**(OpenMMLab):全面研究代码库,提供各类当前最优,SOTA)架构与预训权重──
- **YOLOv8-pose**Bu, en hızlı gerçek zamanlı kişilik yapısı tahminini gerçekleştirmek için yapılan bir gelişme.
- **transformers HumanDPT / PoseAnything**Yeni bir görsel dil yöntemi, destek açık sözcükleri, yani herhangi bir şey, herhangi bir anahtar nokta birleştirme.

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-pose-stack-picker.md`Bu nedenle, bu konuyla ilgili olarak, MediaPipe / YOLOv8-pose / HRNet / ViTPose'ın önerisi sözcüklerini seçin.
- `outputs/skill-heatmap-to-coords.md`: Her türlü üretim pozisyona modeli kullanımındaki 亚像素热图转坐标程序的技能──

## 练习(Eğitimler)

1. **（简单）**Synthetic Four Point Database üzerinde eğitilen mikro tip anahtar nokta modeli. Rapor 200 adım sonrası tahmin anahtar nokta ile gerçek değer arasındaki ortalama L2  hatalar.
2. **（中等）**增加亚像素细化: 增加亚像素细化: 增加亚像素细化: 增加亚像素细化: 增加亚像素细化: 增加亚像素细化: 增加亚像素细化: 增加亚像素细化: 增加亚像素细化: 增加亚像素细分别沿 x、y 拟合一维抛物线――报告对整数 argmax 的准确率
3. **（困难）**Közel bir veri kümesi oluşturmak, her görüntüde iki dört anahtar nokta örneği örnekleri göstermek, PAF'nin kendi kendine akışını yukarı doğru akışını eğitmek, her bir anahtar noktayı hangi örneklere ait olduğunu tahmin etmek, OKS'yi değerlendirmek

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 关键点（Keypoint） | “标志点” | 物体上具有指定顺序的点，例如关节、角点、特征点 |
| 姿态（Pose） | “骨架” | 属于同一实例的有序关键点集合 |
| 自顶向下（Top-down） | “先检测再估计姿态” | 人体检测器加逐裁剪关键点模型的两阶段流水线，准确率最高 |
| 自底向上（Bottom-up） | “先姿态后分组” | 单次预测全部关键点再分组，耗时不随人数变化 |
| 热图（Heatmap） | “高斯目标” | 每关键点一张 H x W 张量，峰值位于真实位置，是优选回归目标 |
| 部件亲和场（PAF） | “部件之间的关联场” | 编码肢体方向的双通道单位向量场，用于将关键点分组为实例 |
| 目标关键点相似度（OKS） | “关键点 IoU” | COCO 的姿态评估指标 |
| 高分辨率网络（High-Resolution Net，HRNet） | “高分辨率网络” | 主流自顶向下关键点架构，全程保留高分辨率特征 |

## 延伸阅读(Daha Fazla Okumak)

- [OpenPose（Cao 等，2017）](https://arxiv.org/abs/1812.08008)PAF'in kendi kendine yükseltme yöntemini kullanmak, hala bu yöntemin en iyi açıklamasıdır.
- [HRNet（Sun 等，2019）](https://arxiv.org/abs/1902.09212): Öz üstü aşağıye referans yapı
- [ViTPose（Xu 等，2022）](https://arxiv.org/abs/2204.12484)Genel olarak, birçok temel noktada mevcut en iyi seviyeye ulaşmak için
- [MediaPipe Pose](https://developers.google.com/mediapipe/solutions/vision/pose_landmarker): Production real time gestory estimation,2026 yılının en hızlı dağıtılan teknolojisi
