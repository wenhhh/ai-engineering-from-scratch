# 关键点检测与姿态估计 (→)

> 姿态 یک گروه از نقاط کلیدی است. 关键点检测器 热图归归器. 余下的工作是组织与管理.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 4 第 07 课（U-Net）
**Time:** 约 45 分钟

## 学习目标 (هدف های یادگیری)

-  تشخیص وضعیت بالا و پایین، نشان دادن موقعیت های مناسب
- به هر نقطه کلیدی یک نقطه بالا برای هدف توزیع، بازگشت به K 个关键点热图، و در حال بررسی
- 解释部件亲和场(قسمت نقاط ارتباط،PAFs) و همچنین از پایین به بالا جریان آب چگونه می تواند
- استفاده از MediaPipe Pose یا MMPose  برای تولید

## 问题(مشکل)

关键点任务有很多名称: 的人体姿态,17 个身体关节;面部标志点,68 یا 478 个点;手部,21 个点;动物姿态、机器人目标姿态、医学解剖标志点──它们结构相同:检测物体上的 K 个离散点,输出其 (x, y) 坐标──

姿态估计 (Pose Estimation) 动作捕捉,健身应用,体育分析,手势控制,动画,增强现实, Augmented Reality,AR) 试穿与机器人抓取的基础.

工程问题在规模上. 单张图像,单人姿势是一个20毫秒级的问题.                                                                                                                                                                                                                                                   

## مفهوم

### از بالا به پایین با پایین به بالا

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

- **自顶向下（Top-down）**: اول بررسی کننده، دوباره برای هر کس برش می کند
- **自底向上（Bottom-up）**یک بار پیش رو و پیش رو و پیش بینی تمام نقاط کلیدی و مرتبط با بازنشستگی

از طریق روش بالا به پایین HRNet、ViTPose در نرخ دقت پیشرو؛ از طریق روش پایین به بالا OpenPose、HigherHRNet در میزان تولید صحنه های شلوغ پیشرو است。

### 热图回归 (بازدید نقشه گرمای)

غیر مستقیم برگشت`(x, y)`، بلکه برای هر نقطه کلیدی`H x W`热图(حرارتی نقشه) ، اوج اوج آن به مرکز واقع است.

```math
\text{target}[k, y, x] = \exp\left(-\frac{(x - \mathit{cx}_k)^2 + (y - \mathit{cy}_k)^2}{2 \sigma^2}\right)
```

推理时,每张热图的最大值索引(Argmax)就是预测关键点位置──

热图为何优于直接归归: ساختار فضایی شبکه، به عنوان یک ساختار فضایی، با فضای خروجی طبیعی به یک شکل می باشد.

### 亚像素定位 ((تعمیر موقعیت زیر پیکسل)

Argmax  برای رسیدن به دقت دو تصویر، با استفاده از حداکثر موقعیت و نقطه مناسب برای جزییات، یا مانند کد استفاده می شود`dx = 0.25 * (heatmap[y, x+1] - heatmap[y, x-1])`به سمت بالاتر از همسایه`dy`همکار)

### 部件亲和场(جزء زمینه های ارتباط،PAFs)

این OpenPose است که مهارت های مربوط به بالا و پایین را انجام می دهد. برای هر نقطه کلیدی مرتبط با چپ شانه تا چپ شانه، پیش بینی دو مسیر، کدگذاری از یک نقطه به نقطه دیگر در یک نقطه واحد است.

```
对每个连接（肢体）：
  PAF 通道：2（单位向量 x, y）
  线积分：对采样点的 (PAF . line_direction) 求和
  积分越高 = 匹配越强
```

روش ساده، نیازی به برش فردی ندارد، به اندازه هر گروه انسانی گسترش می یابد.

### COCO 关键点(COCO کلیدپوائنٹس)

标准人体姿态数据集,每人 17 个关键点,以正确关键点百分比, ٪ of Correct Keypoints, PCK) با هدف (→ ٪)

### دو بعدی با سه بعدی

- **二维姿态（2D pose）**: تصویر坐标، به کیفیت تولید رسیده است، به عنوان مثال MediaPipe、HRNet、ViTPose。
- **三维姿态（3D pose）**: جهان یا相机坐标, هنوز هم فعال است مطالعه جهت:
  - با استفاده از دستگاه های کوچک و چند لایه ای (Multilayer Perceptron,MLP) دو بعدی پیش بینی به سه بعدی ارتقا می یابد، به عنوان مثال VideoPose3D.
  - از تصویر به طور مستقیم به سه بعدی برگردد، به عنوان مثال PyMAF、MHFormer
  - استفاده از دستگاه های متعدد برای بدست آوردن ارزش واقعی، به عنوان مثال CMU Panoptic

```figure
cv3-pose-heatmap
```

## 动手构建(بنیاد آن)

### 第 1 步:高斯热图目标( مرحله 1: هدف نقشه گرما گاسیان)

```python
import numpy as np
import torch

def gaussian_heatmap(size, cx, cy, sigma=2.0):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    return np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * sigma ** 2)).astype(np.float32)

hm = gaussian_heatmap(64, 32, 32, sigma=2.0)
print(f"peak: {hm.max():.3f} at ({hm.argmax() % 64}, {hm.argmax() // 64})")
```

هر نقطه کلیدی را در کنار محور محور قرار دهید و به اندازه ی کامل به هدف برسید.

### 第2 步:微型关键点头( مرحله 2: سر کلید کوچک)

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

输入为 `(N, 3, H, W)`, برای صادرات`(N, K, H, W)`                                                                                                                                                                                                                                                              

### 第3 步:推理,提取关键点坐标( مرحله 3: نتیجه گیری  استخراج نقاط کلیدی)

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

推理时一行即可── برای انجام تجزیه تصویر، می توان در موقعیت حداکثر ارزش در اطراف ارزش قرار داد──

### 第4 步:合成关键点数据集( مرحله 4: مجموعه داده های کلید مصنوعی)

خیلی ساده: روی نقاشی سفید چهار نقطه را نقاشی کنید، یاد بگیرید آنها را پیش بینی کنید.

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

足够简单, مدل کوچک یک دقیقه即可学会.

### 第5 步: آموزش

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

## 实际使用(استفاده کنید)

- **MediaPipe Pose**: گوگل تولید وضعیت ارزیابی، ارائه شده WebGL با موبایل در زمان اجرا، تاخیر کمتر از 10 میلی ثانیه است.
- **MMPose**(OpenMMLab): جامع مطالعه کودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکودکود
- **YOLOv8-pose**: تنها پیش بینی برای گسترش سریعترین تخمین های چهره مردم در زمان واقعی
- **transformers HumanDPT / PoseAnything**: از روش های جدید زبان بصری حمایت کنید

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-pose-stack-picker.md`بر اساس تاخیر٬ مقیاس جمعیت و دو یا سه نیاز، انتخاب کنید MediaPipe / YOLOv8-pose / HRNet / ViTPose
- `outputs/skill-heatmap-to-coords.md`: مهارت های برنامه نویسی برای استفاده از هر مدل تولید موضعی

## تمرینات

1. **（简单）**در مجموعه داده های چهار نقطه ای ترکیب شده، مدل کلیدی کوچک را آموزش دهید. گزارش 200 مرحله بعد پیش بینی متوسط L2 اشتباه بین نقطه کلیدی و ارزش واقعی.
2. **（中等）**增加亚像素细化: به عنوان حداکثر موقعیت تعیین شده، از استفاده از جداول تصاویر نزدیک در امتداد x、y 拟合一维抛物线―― گزارش نسبت به عدد ارگماکس دقت افزایش یافته است
3. **（困难）**构建 دو گروه ترکیب داده ها، هر تصویر نشان دهنده دو نمونه نقشه چهار نقطه کلیدی است٬ آموزش با جریان خودرویی PAF، پیش بینی هر نقطه کلیدی مربوط به کدام نمونه است٬ و ارزیابی OKS٬

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [OpenPose（Cao 等，2017）](https://arxiv.org/abs/1812.08008)استفاده از روش خودکشی PAF، هنوز بهترین توضیح این روش است
- [HRNet（Sun 等，2019）](https://arxiv.org/abs/1902.09212): از بالا به پایین
- [ViTPose（Xu 等，2022）](https://arxiv.org/abs/2204.12484): به عنوان یک حالت عادی، در بسیاری از زمینه ها به بهترین سطح فعلی رسیده است
- [MediaPipe Pose](https://developers.google.com/mediapipe/solutions/vision/pose_landmarker): تولید واقعی زمان وضعیت تخمین، 2026 سریع ترین تکنولوژی های پیاده سازی شده
