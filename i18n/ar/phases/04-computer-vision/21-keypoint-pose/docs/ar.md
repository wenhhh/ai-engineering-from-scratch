# 关键点检测与姿态估计 (توقيع النقاط الرئيسية وتقدير الموقف)

> 姿态 هي مجموعة من النقاط الرئيسية. 关键点检测器是热图归归器.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 4 第 07 课（U-Net）
**Time:** 约 45 分钟

## 學习目標 (تعليم أهداف)

- التمييز بين التقديرات على الوضع فوق العلوي والعلى العلوي، وتوضيح المشهد الملائم له
- في كل نقطة مفاتيحة واحدة، يتم توزيعها على الهدف، والعودة إلى K 个关键点热图، ووضعها في الموقع
- 解释部件亲和场(Part Affinity Fields,PAFs) ، وكذلك كيف سيتم تحديد النقاط المفتاحية
- استخدام MediaPipe Pose أو MMPose  لإجراء إنتاج

## مشكلة (المشكلة)

关键点任务有很多名称: 的人体姿态,17 个身体关节; 面部标志点,68 或 478 个点; 手部,21 个点; 动物姿态、机器人目标姿态、医学解剖标志点──它们结构相同:检测物体上的 K 个离散点,输出其 (x, y) 坐标──

姿态估算(وضع التقدير) هو تحرك التقاط 健身应用、体育分析、手势控制、动画、增强现实( augmented reality,AR) حاول التقاط مع الجهاز الاستخدام الأساس.

مشكلة المهنية تكمن في الحجم. صورة واحدة، صورة واحدة، صورة واحدة هي مشكلة من 20 ملي ثانية.

## مفهوم (المفهوم)

### 自顶向下与自底上 (من أعلى إلى أسفل مقابل أسفل إلى الأعلى)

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

- **自顶向下（Top-down）**: أولاً، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، ثمّ، أيّ، أيّ، أيّ، أيّ، أيّ، أيّ، أيّ، أيّ، أيّ، أيّ، أيّ، أيّ، أيّ، أيّ، أيّ، أيّ.
- **自底向上（Bottom-up）**: مرة واحدة قبل الالتزام التنبؤات جميع النقاط الرئيسية مع المرتبطة، re分组── بغض النظر عن حجم الحشد، الوقت هو ثابت.

طرق التقدم إلى الأسفل HRNet、ViTPose في معدل التأكد في المقدمة؛ طرق التقدم إلى الأسفل OpenPose、HigherHRNet في المجال المزدحم في المجال المزدوج.

### 热图回归(تراجع خريطة الحرارة)

غير مباشرة`(x, y)`و لكن لكل نقطة مهمة`H x W`热图(حرارة الخريطة) ، أعلى قمة في مركز الواقع

```math
\text{target}[k, y, x] = \exp\left(-\frac{(x - \mathit{cx}_k)^2 + (y - \mathit{cy}_k)^2}{2 \sigma^2}\right)
```

推理时,每张热图最大值索引(Argmax)就是预测关键点位置──

热图为何优于直接归归: إنشاء شبكة الفضاء، أي صيغة الحجم، مع خروج الفضاء الطبيعي على كل شيء.

### 亚像素定位(موقع الفرعي للبيكسل)

Argmax  إعطاء عدد كامل من مقاييس  لتحقيق دقة الصورة، استخدام أقصى قيمة محل و نقطة مقاييس لخط المضربات، أو مثل كود`dx = 0.25 * (heatmap[y, x+1] - heatmap[y, x-1])`إلى أعلى من الجوار`dy`مع ذلك)

### 部件亲和场(جزء حقل التواصل،PAFs)

هذا OpenPose  إجراء من أسفل إلى الأعلى المرتبطة المهارات. على كل نقطة رئيسية للصفقة، مثل الرفع إلى الرفع اليسرى، التنبؤ مع طريقين، ترقية من نقطة واحدة إلى نقطة أخرى.

```
对每个连接（肢体）：
  PAF 通道：2（单位向量 x, y）
  线积分：对采样点的 (PAF . line_direction) 求和
  积分越高 = 匹配越强
```

方法简洁, لا تحتاج إلى قصة شخصية, على أن تتوسع إلى حجم أي مجموعة من الناس.

### (COCO 关键点(COCO نقاط مفتاح)

标准人体姿态数据集,每人 17 个关键点,以正确关键点百分比, % of Correct Keypoints,PCK) 与目标关键点相似性,OJECT Keypoint Similarity,OKS) 为标签.

### (ثلاثة أبعاد مقابل ثلاثة أبعاد)

- **二维姿态（2D pose）**: صور مقعدة، قد حققت جودة الإنتاج، على سبيل المثال MediaPipe、HRNet、ViTPose。
- **三维姿态（3D pose）**: العالم أو相机坐标, ما زالت نشطة في الدراسة الاتجاهات:
  - باستخدام جهاز تحديد التعرف متعدد الطبقات (Multilayer Perceptron,MLP) سيتم تحسين التوقعات إلى ثلاثة مستويات ، على سبيل المثال VideoPose3D.
  - من الصورة مباشرة إلى ثلاثى الأبعاد، على سبيل المثال PyMAF、MHFormer
  - استخدام多视角设备获取真值,例如 CMU Panoptic。

```figure
cv3-pose-heatmap
```

## 动手构建(بنيها)

### 第 1 步:高斯热图目标(خطوة 1: هدف خريطة الحرارة الغوسية)

```python
import numpy as np
import torch

def gaussian_heatmap(size, cx, cy, sigma=2.0):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    return np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * sigma ** 2)).astype(np.float32)

hm = gaussian_heatmap(64, 32, 32, sigma=2.0)
print(f"peak: {hm.max():.3f} at ({hm.argmax() % 64}, {hm.argmax() // 64})")
```

وكل نقطة مفاتيحة تتراكم على طول الطريق، ويتم الحصول على حجم الحرارة المطلوب.

### 第2 步:微型关键点头(خطوة 2: رأس مفتاح صغير)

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

输入为 `(N, 3, H, W)`, للخارج`(N, K, H, W)` خسارة هي خطأ في الوسيلة المتوسط للقطاع المتوسط مقارنة مع الغاية المرتفعة

### 第 3 步:推理,提取关键点坐标(خطوة 3: الإستثمار  استخراج نقاط المفتاح)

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

推理时一行即可──进行亚像素细化,可在最大值位置周围插值──

### 第 4 步:合成关键点数据集(خطوة 4: مجموعة بيانات النقاط الرئيسية الاصطناعية)

很简单: على اللوحة البيضاء رسم أربعة نقاط، تعلم التنبؤ بهم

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

足够简单, 微型模型一分即可学会──

### 第5 步: تدريب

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

## 实际使用(استعمل ذلك)

- **MediaPipe Pose**: Google من تشخيص وضع الإنتاج، تقدم WebGL مع التشغيل المحمول، التأخير أقل من 10 ملي ثانية.
- **MMPose**(OpenMMLab): جامع دراسة كودكود, provide各类当前最优, SOTA)
- **YOLOv8-pose**: التقدم إلى التنشر من أجل تحقيق أسرع تقديرات لظروف الأشخاص في الوقت الحقيقي
- **transformers HumanDPT / PoseAnything**:较新视觉语言方法,支持开放词汇姿态,即任意物体、任意关键点集合──

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-pose-stack-picker.md`: حسب تأخر 、 حجم المجموعة و ̇二维 أو ثلاث维需求, اختيار MediaPipe / YOLOv8-pose / HRNet / ViTPose
- `outputs/skill-heatmap-to-coords.md`: كتابة مهارات كل نموذج وضعية الإنتاج المستخدمة في البرنامج

## 练习(تمارين)

1. **（简单）**في مجموعة بيانات مركبة من أربع نقاط تدريب نموذج النقاط الرئيسية الصغيرة.
2. **（中等）**增加亚像素细化: منح أقصى قيمة موقع، باستخدام الصور القريبة على حدة على طول x、y 拟合一维抛物线──报告对整数 argmax 的准确率增加──
3. **（困难）**构建双人合成数据集,每张图像展示两个四关键点图案例──训练带PAF自底上流水线,预测各关键点归属哪个实例,并评估OKS──

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [OpenPose（Cao 等，2017）](https://arxiv.org/abs/1812.08008): استخدام طريقة PAF للصعود إلى الأعلى، لا يزال أفضل تفسير لهذا الإجراء
- [HRNet（Sun 等，2019）](https://arxiv.org/abs/1902.09212):自顶向下参考架构
- [ViTPose（Xu 等，2022）](https://arxiv.org/abs/2204.12484): في عامة في تي كالتمثيل الرئيسية، في العديد من المراحل الأساسية لتحقيق أفضل مستويات الحالية
- [MediaPipe Pose](https://developers.google.com/mediapipe/solutions/vision/pose_landmarker): إنتاج حقيقي الوقت التوقعات، 2026 أسرع تقنية تم نشرها
