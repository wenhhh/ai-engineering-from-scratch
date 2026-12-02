# از零构建三维高斯(3D گاسین اسپلاتینگ از ابتدا)

> صحنه ها از میلیون ها نقطه ی سه بعدی تشکیل شده اند. هر نقطه ای دارای موقعیت، جهت، اندازه، عدم شفافیت و همچنین رنگ های تغییر یافته با توجه به جهت مشاهده است.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 13 课（三维视觉与 NeRF），阶段 1 第 12 课（张量运算），阶段 4 第 10 课（扩散基础，可选）
**Time:** 约 90 分钟

## 学习目标 (هدف های یادگیری)

- توضیح اینکه چرا در سال 2026، این سیستم جایگزین NeRF می شود و به یک برنامه تولید استاندارد برای ساخت مجدد سه بعدی تبدیل می شود
- فهرست شش دسته از پارامترهای هر کوس: موقعیت ، گردش چهارگانه ، اندازه ، عدم شفافیت ، رنگ توپ ، ویژگی های انتخاب پذیر و همچنین تعداد نقاط مختلف
- از صفر实现 استفاده`alpha`ساخت دستگاه دو بعدی، توضیح مجدد چگونگی طرح در دو بعدی به یک چرخه
- استفاده کنید`nerfstudio``gsplat`یا`SuperSplat`از 20-50 张照片 بازسازی صحنه،导出为 glTF 扩展 `KHR_gaussian_splatting`یا OpenUSD 26.03 `UsdVolParticleField3DGaussianSplat`模式

## 问题(مشکل)

نوروز رادیو میدان (Neural Radiance Field, NeRF) می تواند صحنه را به عنوان یک دستگاه درک چند لایه (Multilayer Perceptron, MLP) ذخیره کند.

三维高斯(3D Gaussian Splatting,3DGS;Kerbl、Kopanas、Leimkühler、Drettakis,SIGGRAPH 2023) همه چیز را تغییر داد. منظر آشکار است. مجموعه سه بعدی高斯,GPU 光化染超过每秒100,训练只需数分钟.

درک چارچوب بسیار ساده است، اما در ریاضیات شامل نه چندان环节، بیشتر معرفی از نور化 آغاز، پرتاب از طرح و توپ──本课构建完整流程,先做二维版本,再扩展到三维──

## مفهوم

### یک高斯携带什么 (چیزی که یک گاسین حمل می کند)

یک سه بعدی تقسیم بندی پارامتراتیک در فضا است که دارای ویژگی های زیر است:

```
位置             mu         (3,)    世界坐标中的中心
旋转             q          (4,)    编码朝向的单位四元数
尺度             s          (3,)    各轴对数尺度，渲染时取指数
不透明度         alpha      (1,)    sigmoid 后的不透明度 [0, 1]
SH 系数          c_lm       (3 * (L+1)^2,)   视角相关颜色
```

旋转与尺度构成3x3 协方差(Covariance):`Sigma = R S S^T R^T`, تعریف گوسس در سه بعدی شکلها. , توپ ها. , کارآمدی: , گوسفند های هارمونیک, SH) اجازه دهید رنگ با تغییر جهت مشاهده، نشان دادن عکس ها. , نورهای کوچک, نورهای مرتبط با چشم, و بدون نیاز به ذخیره سازی به صورت صورت های چشم.

صحنه معمولاً دارای یک میلیون تا پنج میلیون گوز است، هر یک از آنها حدود ۶۰ نقطه فلو ذخیره می کند، یعنی ۳ + ۴ + ۳ + ۱ + ۴۸ + دیگر.

### نور化،而非光线步进 ((رسترایش، نه اشعه راه رفتن)

```mermaid
flowchart LR
    SCENE["数百万三维高斯<br/>（位置、旋转、尺度、<br/>不透明度、SH 颜色）"] --> PROJ["投影到二维<br/>（相机外参与内参）"]
    PROJ --> TILES["分配到瓦片<br/>（屏幕空间 16x16）"]
    TILES --> SORT["每瓦片<br/>按深度排序"]
    SORT --> ALPHA["从前到后<br/>Alpha 合成"]
    ALPHA --> PIX["像素颜色"]

    style SCENE fill:#dbeafe,stroke:#2563eb
    style ALPHA fill:#fef3c7,stroke:#d97706
    style PIX fill:#dcfce7,stroke:#16a34a
```

五步都适合GPU,无需逐像素查询MLP──单张RTX 3080 Ti 可按每秒147 染 600万图元──

### 投影步骤(خطای پیش بینی)

موقعیت جهانی`mu`、三维协方差为 `Sigma`اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم اونم که اونم که اونم که اونم`mu'`、二维协方差 `Sigma'`دو تا درجه:

```math
\begin{aligned}
\mu' &= \mathop{\mathrm{project}}(\mu) \\
\Sigma' &= J W \Sigma W^T J^T \qquad (2 \times 2) \\[6pt]
W &= \text{viewing transform (rotation + translation of camera)} \\
J &= \text{Jacobian of the perspective projection at } \mu'
\end{aligned}
```

دو ابعاد از دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابعاد دو ابداد دو ابداد دو ابداد دو ابداد`Sigma'``exp(-0.5 * (p - mu')^T Sigma'^-1 (p - mu'))`

### الفا 合成规则 (قاعده ترکیب الفا)

برای یک تصویر، پوشش آن به اساس ارتفاع از پس تا پیش رده، یا استفاده از معادلات برعکس جهت از پیش تا بعد رده. رنگ از سال 1980 استفاده شده است از تمام دستگاه های نور شفاف از همان ترکیب:

```math
\begin{aligned}
C_{\text{pixel}} &= \sum_i \alpha_i T_i c_i \\[6pt]
T_i &= \prod_{j < i} (1 - \alpha_j) && \text{transmittance up to } i \\
\alpha_i &= \text{opacity}_i \cdot \exp\left(-0.5 \, d^T \Sigma'^{-1} d\right) && \text{local contribution} \\
c_i &= \mathop{\mathrm{eval\_SH}}(\text{SH}_i, \text{view\_direction}) && \text{view-dependent colour}
\end{aligned}
```

این با**NeRF 体渲染的方程相同**این توافق توضیح می دهد که چرا کیفیت رنگ به NeRF مطابقت دارد، زیرا هر دو از آنها یک معادلۀ میدان تابش هستند.

### چرا قابل تفاوت است؟

هر مرحله از جمله طرح، توزیع، ترکیب، وادار کردن، دریافت ارزش، تمام برای شاخص های بالا قابل استفاده است.`(mu, q, s, alpha, c_lm)` حدود ۳۰ هزار بار بعد، 高斯 موقعیت مناسب، اندازه و رنگ پیدا کرد

### 致密化与剪枝 (بخش بندی و برش)

                                                                                                                                                                                                                                                              

- وقتی که ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارتفاع ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت ارت**克隆（Clone）**این نشان می دهد که بازسازی اینجا نیاز به جزئیات بیشتری دارد.
- وقتی که اندازه بالاست،**分裂（Split）**به دو ارتفاع کوچکتر، چون ارتفاعی خیلی ساده است، نمی تواند به این منطقه مناسب باشد.
- **剪枝（Prune）**عدم شفافیت کمتر از ارزش های بالا است، آنها هیچ سهمی ندارند.

هر$N$بعدی代执行致密化──场景通常 از توسط حرکات بازسازی ساختار( ساختار از حرکت،SfM) نقطه آغاز شدن حدود 100k 个高斯، رشد تا پایان تمرین 1-5M──

### 一段话理解球函数 ((هارمونیک های کره ای در یک پاراگراف)

视角相关颜色是单位球面上的函数 `c(direction)`△ تابع توپ △ در سطح توپ △ در قسمت مرحله ای △ در قسمت مرحله ای △ در قسمت قسمت دوم`L`، هر راه رو که مي تونيم بدست بياريم`(L+1)^2`个基函数。新视角颜色的求值,就是可学习 SH系数与在观察方向处求值的基之间做点积。0 阶等于系数,即常量颜色。3 阶等于16 系数,足以表达朗明暗、镜面高光与轻微反射。SD Gaussian Splatting 论文默认使用 3 阶。

### سال تولید فناوری 2026

```
1. 采集            智能手机 / DJI 无人机 / 手持扫描仪
2. SfM / 多视图立体视觉（MVS）  COLMAP 或 GLOMAP 求相机位姿与稀疏点
3. 训练 3DGS       nerfstudio / gsplat / inria 官方 / PostShot（RTX 4090 上约 10-30 分钟）
4. 编辑            SuperSplat / SplatForge（清理漂浮伪影、分割）
5. 导出            .ply -> glTF KHR_gaussian_splatting 或 .usd（OpenUSD 26.03）
6. 查看            Cesium / Unreal / Babylon.js / Three.js / Vision Pro
```

### چهار بعدی با تولید شکل تغییراتی (۴D و انواع تولید)

- **四维高斯泼溅（4D Gaussian Splatting）**:高斯随时变化,用于体积视频,例如 2026年Superman和 A$AP Rocky的直升机──
- **生成式泼溅（Generative splats）**از متن تولید مدل های بلند، به عنوان مثال ماربل آزمایشگاه های جهانی، می توان کل صحنه را تولید کرد.
- **三维高斯无迹变换（3D Gaussian Unscented Transform）**:NVIDIA NuRec به صورت اتوماتیک رانندگی می کند

```figure
cv3-gaussian-splat
```

## 动手构建(بنیاد آن)

### 第 1 步:二维高斯( مرحله 1: یک گاوسیان 2D)

اول ساخت دو بعدی نور، بعدش ساخت سه بعدی نور

```python
import torch
import torch.nn as nn
import torch.nn.functional as F


def eval_2d_gaussian(means, covs, points):
    """
    means:  (G, 2)      centres
    covs:   (G, 2, 2)   covariance matrices
    points: (H, W, 2)   pixel coordinates
    returns: (G, H, W)  density at every pixel for every Gaussian
    """
    G = means.size(0)
    H, W, _ = points.shape
    flat = points.view(-1, 2)
    inv = torch.linalg.inv(covs)
    diff = flat[None, :, :] - means[:, None, :]
    d = torch.einsum("gpi,gij,gpj->gp", diff, inv, diff)
    density = torch.exp(-0.5 * d)
    return density.view(G, H, W)
```

`einsum`برای هر کوس، مثلث برای محاسبه دو نوع`diff^T Sigma^-1 diff`

### 第2 步:二维光器( مرحله 2: 2D اسپلاتینگ راسترایزر)

از قبل تا بعد اجرای الفا 合成 ∙ در طول دو بعدی هیچ معنی ای ندارد، بنابراین برای هر کلاس یادگیری یک مقدار برای ترتیب استفاده می شود.

```python
def rasterise_2d(means, covs, colours, opacities, depths, image_size):
    """
    means:     (G, 2)
    covs:      (G, 2, 2)
    colours:   (G, 3)
    opacities: (G,)     in [0, 1]
    depths:    (G,)     per-Gaussian scalar used for ordering
    image_size: (H, W)
    returns:   (H, W, 3) rendered image
    """
    H, W = image_size
    yy, xx = torch.meshgrid(
        torch.arange(H, dtype=torch.float32, device=means.device),
        torch.arange(W, dtype=torch.float32, device=means.device),
        indexing="ij",
    )
    points = torch.stack([xx, yy], dim=-1)

    densities = eval_2d_gaussian(means, covs, points)
    alphas = opacities[:, None, None] * densities
    alphas = alphas.clamp(0.0, 0.99)

    order = torch.argsort(depths)
    alphas = alphas[order]
    colours_sorted = colours[order]

    T = torch.ones(H, W, device=means.device)
    out = torch.zeros(H, W, 3, device=means.device)
    for i in range(means.size(0)):
        a = alphas[i]
        out += (T * a)[..., None] * colours_sorted[i][None, None, :]
        T = T * (1.0 - a)
    return out
```

سرعت سریع نیست، به طور عملی از CUDA 内核 مبتنی بر قطعه ها استفاده می شود، اما ریاضیات کاملا درست است، و کاملا قابل استفاده است.

### 第3 步:可训练二维场景( مرحله 3: یک صحنه اسپلات 2D قابل آموزش)

```python
class Splats2D(nn.Module):
    def __init__(self, num_splats=128, image_size=64, seed=0):
        super().__init__()
        g = torch.Generator().manual_seed(seed)
        H, W = image_size, image_size
        self.means = nn.Parameter(torch.rand(num_splats, 2, generator=g) * torch.tensor([W, H]))
        self.log_scale = nn.Parameter(torch.ones(num_splats, 2) * math.log(2.0))
        self.rot = nn.Parameter(torch.zeros(num_splats))  # single angle in 2D
        self.colour_logits = nn.Parameter(torch.randn(num_splats, 3, generator=g) * 0.5)
        self.opacity_logit = nn.Parameter(torch.zeros(num_splats))
        self.depth = nn.Parameter(torch.rand(num_splats, generator=g))

    def covs(self):
        s = torch.exp(self.log_scale)
        c, si = torch.cos(self.rot), torch.sin(self.rot)
        R = torch.stack([
            torch.stack([c, -si], dim=-1),
            torch.stack([si, c], dim=-1),
        ], dim=-2)
        S = torch.diag_embed(s ** 2)
        return R @ S @ R.transpose(-1, -2)

    def forward(self, image_size):
        covs = self.covs()
        colours = torch.sigmoid(self.colour_logits)
        opacities = torch.sigmoid(self.opacity_logit)
        return rasterise_2d(self.means, covs, colours, opacities, self.depth, image_size)
```

`log_scale``opacity_logit``colour_logits`                                                                                                                                                                                                                                                              

### 第 4 步:用二维高斯拟合目标图像( مرحله 4: مناسب شدن گاسیان 2D به یک تصویر هدف)

```python
import math
import numpy as np

def make_target(size=64):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    img = np.zeros((size, size, 3), dtype=np.float32)
    # Red circle
    mask = (xx - 20) ** 2 + (yy - 20) ** 2 < 10 ** 2
    img[mask] = [1.0, 0.2, 0.2]
    # Blue square
    mask = (np.abs(xx - 45) < 8) & (np.abs(yy - 40) < 8)
    img[mask] = [0.2, 0.3, 1.0]
    return torch.from_numpy(img)


target = make_target(64)
model = Splats2D(num_splats=64, image_size=64)
opt = torch.optim.Adam(model.parameters(), lr=0.05)

for step in range(200):
    pred = model((64, 64))
    loss = F.mse_loss(pred, target)
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 40 == 0:
        print(f"step {step:3d}  mse {loss.item():.4f}")
```

بعد از 200 قدم، 64 高斯 به دو شکل مرتب می شوند. این یک روش کامل برای کاهش درجه در هندسه های ظاهری است.

### 第5 步: از دو维到三维( مرحله 5: از دو بعدی به سه بعدی)

سه بعدی گسترش ادامه یک چرخه، افزودن محتوای زیر:

1. هر چرخۀ گوز از چهار عدد است نه از یک زاویه.
2. 协方差为 `R S S^T R^T`، از جمله`R`از چهار عددی ساخته شده،`S = diag(exp(log_scale))`
3. 投影 `(mu, Sigma) -> (mu', Sigma')`استفاده از عکس خارج از شرکت`mu`处透视投影的雅可比矩阵 (جاکوبیان)
4. رنگ تغییر برای توپ 展开,在观察方向处求价
5. 按真相机空间 z 深度排序, بجای استفاده قابل یادگیری标量──

تولید مختلف، از جمله`gsplat``inria/gaussian-splatting``nerfstudio`، همه با استفاده از CUDA در هسته ای بر روی GPU این فرآیند را به پایان رسانده است.

### 第 6 步:球求值( مرحله 6: ارزیابی هارمونیک های کره ای)

تا 3 مرحله SH 基 هر راه 16 قطعه دارد، ارزش تقاضا به شرح زیر است:

```python
def eval_sh_degree_3(sh_coeffs, dirs):
    """
    sh_coeffs: (..., 16, 3)   last dim is RGB channels
    dirs:      (..., 3)       unit vectors
    returns:   (..., 3)
    """
    C0 = 0.282094791773878
    C1 = 0.488602511902920
    C2 = [1.092548430592079, 1.092548430592079,
          0.315391565252520, 1.092548430592079,
          0.546274215296039]
    x, y, z = dirs[..., 0], dirs[..., 1], dirs[..., 2]
    x2, y2, z2 = x * x, y * y, z * z
    xy, yz, xz = x * y, y * z, x * z

    result = C0 * sh_coeffs[..., 0, :]
    result = result - C1 * y[..., None] * sh_coeffs[..., 1, :]
    result = result + C1 * z[..., None] * sh_coeffs[..., 2, :]
    result = result - C1 * x[..., None] * sh_coeffs[..., 3, :]

    result = result + C2[0] * xy[..., None] * sh_coeffs[..., 4, :]
    result = result + C2[1] * yz[..., None] * sh_coeffs[..., 5, :]
    result = result + C2[2] * (2.0 * z2 - x2 - y2)[..., None] * sh_coeffs[..., 6, :]
    result = result + C2[3] * xz[..., None] * sh_coeffs[..., 7, :]
    result = result + C2[4] * (x2 - y2)[..., None] * sh_coeffs[..., 8, :]

    # degree 3 terms omitted here for brevity; full 16-coefficient version in the code file
    return result
```

قابل یادگیری`sh_coeffs`存储 高斯各方向的颜色──染时针对当前观察方向求值,得到RGB 三维向量──

## 实际使用(استفاده کنید)

实际 3DGS 工作使用 `gsplat`(متا) یا `nerfstudio`:

```bash
pip install nerfstudio gsplat
ns-download-data example
ns-train splatfacto --data path/to/data
```

`splatfacto`این یک دستگاه آموزش 3DGS استودیو است.

در سال 2026، توجه به:

- `.ply`:原始高斯点云,可移植、文件最大──
- `.splat`:PlayCanvas / SuperSplat 量化格式。
- glTF `KHR_gaussian_splatting`:Khronos 标准,可跨查看器移植,2026 年 2 月发布候选版(Release Candidate,RC) ⋅
- OpenUSD `UsdVolParticleField3DGaussianSplat`:USD 原生، برای استفاده از NVIDIA Omniverse و Vision Pro 流水线

◄ برای چهار جنبه یا صحنه های متحرک`4DGS`با`Deformable-3DGS` از طریق تغییر متوسط و عدم شفافیت در زمان، مکانیسم مشابهی گسترش یافت.

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-3dgs-capture-planner.md`: برای نوع مشخصی از صحنه ها برنامه ریزی فعالیت های جمع آوری، از جمله تعداد عکس ها٬ مسیر عکس ها و روش های نور
- `outputs/skill-3dgs-export-router.md`: بر اساس زیر صفحه نمایش، انتخاب مناسب برای نمایش`.ply`-`.splat`مهارت های (درآمدی)

## تمرینات

1. **（简单）**برای یک تصویر ترکیب دیگر،`num_splats`设为 `[16, 64, 256]`,分别绘制均方差 (MSE) با تغییر منحنیات تعداد، پیدا کردن نقطه سود و کاهش
2. **（中等）**扩展二维光器,通过二阶波使每个高斯的RGB 颜色依赖标量观察角度──在对对目标图像上训练,验证模型可重建两者──
3. **（困难）**克隆 `nerfstudio`، با استفاده از هر صحنه ای که می تونید جمع آوری کنید 20张照片 آموزش`splatfacto`مثلا کتاب میز، گیاه، چشمان، اتاق`KHR_gaussian_splatting`، در سه.ج.س`GaussianSplats3D`、SuperSplat یا Babylon.js V9 查看器打开── گزارش زمان آموزش、عددی بالا و میزان عفونت──

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 三维高斯泼溅（3DGS） | “高斯泼溅图元” | 用数百万三维高斯显式表示场景，每个高斯携带位置、旋转、尺度、不透明度和球谐颜色 |
| 协方差（Covariance） | “高斯形状” | `Sigma = R S S^T R^T`，表示高斯朝向与各向异性尺度 |
| Alpha 合成（Alpha compositing） | “从后到前混合” | 与 NeRF 体渲染方程相同，此处作用于显式稀疏集合 |
| 致密化（Densification） | “克隆与分裂” | 在重建欠拟合处自适应增加高斯 |
| 剪枝（Pruning） | “删除低不透明度图元” | 移除训练中不透明度趋近零的高斯 |
| 球谐函数（Spherical harmonics） | “视角相关颜色” | 球面上的傅里叶基，将颜色存为观察方向的函数 |
| Splatfacto | “nerfstudio 的 3DGS” | 2026 年最简单的 3DGS 训练路径 |
| `KHR_gaussian_splatting` | “glTF 标准” | Khronos 2026 年扩展，让 3DGS 可跨查看器与引擎移植 |

## 延伸阅读( ادامه مطلب)

- [用于实时辐射场渲染的三维高斯泼溅（Kerbl 等，SIGGRAPH 2023）](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/): 原始论文
- [gsplat（Meta/nerfstudio）](https://github.com/nerfstudio-project/gsplat): تولیدی درجه CUDA 光器
- [nerfstudio Splatfacto](https://docs.nerf.studio/nerfology/methods/splat.html): برنامه آموزش
- [Khronos KHR_gaussian_splatting 扩展](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_gaussian_splatting/README.md):2026 سال قابل انتقال
- [OpenUSD 26.03 发布说明](https://openusd.org/release/):`UsdVolParticleField3DGaussianSplat`模式
- [THE FUTURE 3D：2026 年高斯泼溅现状](https://www.thefuture3d.com/blog-0/2026/4/4/state-of-gaussian-splatting-2026)صنعت:
