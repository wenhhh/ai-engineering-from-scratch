# من零构建三维高斯(3D غوسيان Splatting من الصفر)

> المشهد هو نطاق من الملايين من النقاط التي تتكون من ثلاث أبعاد عالية. كل نطاق له موقع، اتجاه، حجم، عدم الشفافية، فضلا عن الألوان المتغيرة مع اتجاه الملاحظة.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 13 课（三维视觉与 NeRF），阶段 1 第 12 课（张量运算），阶段 4 第 10 课（扩散基础，可选）
**Time:** 约 90 分钟

## 學习目標 (تعليم أهداف)

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- قم بتحديد ست فئات من العناصر في كل كوس: الموقع ، والحركة ، والحجم ، والغموض ، واللون ، والخصائص المختارة ، وكذلك عدد النقاط المتحركة
- من التطبيق التالي`alpha`الجهاز الاصطناعي الثنائي الارتفاع الضوئي، وإعادة شرح كيفية عرض الوضع الثلاثي إلى نفس الدورة
- استخدام `nerfstudio`.`gsplat`أو`SuperSplat`من 20-50 张照片重建场景,导出为 glTF 扩展 `KHR_gaussian_splatting`أو أوفندوستور 26.03 `UsdVolParticleField3DGaussianSplat`模式

## مشكلة (المشكلة)

المجال الإشعاعي العصبي (Neural Radiance Field, NeRF) سوف يحتفظ المشهد بثمن متعدد المستويات من المجهزة الإدراكية (Multilayer Perceptron, MLP)

三维高斯(3D Gaussian Splatting,3DGS;Kerbl、Kopanas、Leimkühler、Drettakis,SIGGRAPH 2023) غير كل هذا. المشهد هو واضح ثلاث维高斯集合,GPU光化染超过每秒100, التدريب فقط تحتاج إلى عدد من الدقائق.

فهم الإطار بسيط جدا، ولكن في الرياضيات يتضمن الكثير من الحلقات، معظم التعارف من الضوء化 ابتداء، قفز على الإضفاء والكرة──本课构建完整流程,先做二维版本,再扩展到三维──

## مفهوم (المفهوم)

### واحد高斯 حمل ما ((ما يحمل غوسيان)

ثلاثة أبعاد هي توزيعات معادلة في الفضاء، ولها خصائص:

```
位置             mu         (3,)    世界坐标中的中心
旋转             q          (4,)    编码朝向的单位四元数
尺度             s          (3,)    各轴对数尺度，渲染时取指数
不透明度         alpha      (1,)    sigmoid 后的不透明度 [0, 1]
SH 系数          c_lm       (3 * (L+1)^2,)   视角相关颜色
```

旋轉與尺度构成3x3 协方差(Covariance):`Sigma = R S S^T R^T`، تعريف جوز ثلاث ابعاد الأشكال. وظيفة هارمونيات دائرية. SH) جعل اللون يتغير مع اتجاه الملاحظة، وتعبير عن المشاهد عالية الضوء.

المشهد عادة ما يكون 100 مليون إلى 500 مليون كوس، كل تخزين حوالي 60 نقطة فوق، أي 3 + 4 + 3 + 1 + 48 + 其他.

### النور، وليس النور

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

五步都适合GPU,无需逐像素查询MLP──单张RTX 3080 Ti 可按每秒 147 染 6000000 图元──

### 投影步骤(خطوة الإشارة)

العالم الموقع`mu`、三维协方差为 `Sigma`الصور على الشاشة`mu'`、二维协方差 `Sigma'`من الدرجة الثانية:

```math
\begin{aligned}
\mu' &= \mathop{\mathrm{project}}(\mu) \\
\Sigma' &= J W \Sigma W^T J^T \qquad (2 \times 2) \\[6pt]
W &= \text{viewing transform (rotation + translation of camera)} \\
J &= \text{Jacobian of the perspective projection at } \mu'
\end{aligned}
```

المجموعة المغطاة للعدد الثاني هي حلقة، ويتم تحديدها`Sigma'`خصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص`exp(-0.5 * (p - mu')^T Sigma'^-1 (p - mu'))`.

### ألفا 合成规则(قاعدة التركيب الألفا)

بالنسبة لقطة، تغطي ارتفاعها حسب الترتيبات من الخلف إلى الخلف، أو استخدام معادلات العكسية من الصيغة من الخلف إلى الخلف.

```math
\begin{aligned}
C_{\text{pixel}} &= \sum_i \alpha_i T_i c_i \\[6pt]
T_i &= \prod_{j < i} (1 - \alpha_j) && \text{transmittance up to } i \\
\alpha_i &= \text{opacity}_i \cdot \exp\left(-0.5 \, d^T \Sigma'^{-1} d\right) && \text{local contribution} \\
c_i &= \mathop{\mathrm{eval\_SH}}(\text{SH}_i, \text{view\_direction}) && \text{view-dependent colour}
\end{aligned}
```

هذا مع**NeRF 体渲染的方程相同**، فقط تعمل على مجموعة واضحة من النادرات، وليس على الاختيارات السرية على طول الضوء. هذا التوافق يفسر لماذا يمكن أن تتطابق النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة عن النتائج الناتجة الناتجة عن النتائج الناتجة الناتجة عن النتجة الناتجة الناتجة عن الناتجة الناتجة الناتجة عن الناتجة الناتجة الناتجة عن الناتجة الناتجة الناتجة عن الناتجة الناتجة الناتجة عن الناتجة الناتجة الناتجة الناتجة عن الناتجة الناتجة الناتجة عن الناتجة الناتجة الناتجة الناتجة عن الناتجة الناتجة الناتجة الناتجة عن الناتجة الناتجة الناتجة عن الناتجة الناتجة الناتجة عن الناتجة الناتجة عن الناتجة الناتجة الناتجة الناتجة عن الناتجة الناتجة الناتجة عن الناتجة الناتجة الناتجة عن الناتجة الناتجة عن الناتجة الناتجة الناتجة الناتجة الناتجة عن الناتجة الناتجة الناتية.

### لماذا يمكن التمييز)

كل خطوة، بما في ذلك الإشارة، والقطعة التوزيع، والصيغة التكوينية، والحصول على القيمة، والحصول على القيمة الحقيقية للصورة، والحساب، والانكماش، والانكماش، والانخفاض، والتحديث الكامل.`(mu, q, s, alpha, c_lm)`بعد حوالي 30 ألف مرة، وجد كوس المكان المناسب، والقياس واللون.

### 致密化与剪枝(توسيق وقطع)

لا يمكن أن تغطي مجموعة عالية الثابتة المشهد المعقدة.

- عندما ارتفع التسلسلات، ارتفع القيمة،**克隆（Clone）**إنه يظهر أن إعادة البناء تحتاج إلى مزيد من التفاصيل
- عندما تكون الحد الأقصى مرتفعاً**分裂（Split）**لثنين من الأعلى، لأن أعلى من المُسطح، لا يمكن أن يتناسب المنطقة.
- **剪枝（Prune）**عدم الشفافية أقل من قيمة القيمة، فهي لا تساهم.

كل$N$المشهد عادة من من خلال تحرك استعادة الهيكل (من الحركة،SfM) نقطة البدء حوالي 100،000 个高斯، النمو إلى نهاية التدريب 1-5M。

### 一段话理解球函数 ((الآلحانات الكهروموجية في فقرة واحدة)

视角相关颜色是 `c(direction)` 球函数是球面的里叶基──截至阶数 `L`كل طريق يصل`(L+1)^2`个基函数。新视角颜色的求值,就是可学习 SH系数与在观察方向处求值的基之间做点积──0 阶等于一个系数,即常量颜色──3 阶等于16 系数,足以表达朗明暗、镜面高光和轻微反射──SD Gaussian Splatting论文默认使用 3 阶段──

### 2026 年生产技术(المركز الإنتاج 2026)

```
1. 采集            智能手机 / DJI 无人机 / 手持扫描仪
2. SfM / 多视图立体视觉（MVS）  COLMAP 或 GLOMAP 求相机位姿与稀疏点
3. 训练 3DGS       nerfstudio / gsplat / inria 官方 / PostShot（RTX 4090 上约 10-30 分钟）
4. 编辑            SuperSplat / SplatForge（清理漂浮伪影、分割）
5. 导出            .ply -> glTF KHR_gaussian_splatting 或 .usd（OpenUSD 26.03）
6. 查看            Cesium / Unreal / Babylon.js / Three.js / Vision Pro
```

### أربع أبعاد مع التغيرات المنتجة

- **四维高斯泼溅（4D Gaussian Splatting）**: 高斯随时间变化,用于体积视频,例如 2026 年Superman和 A$AP Rocky 的直升机──
- **生成式泼溅（Generative splats）**من النموذج الذي ينتج من النص، مثل الممر في مختبرات العالم، يمكن أن ينتج المشهد بأكمله.
- **三维高斯无迹变换（3D Gaussian Unscented Transform）**:NVIDIA NuRec تستخدم للقيادة الذاتية مثل التغيرات الحقيقية

```figure
cv3-gaussian-splat
```

## 动手构建(بنيها)

### 第 1 步:二维高斯(خطوة 1: غوسيان ثنائي الأبعاد)

أولاً بناء جهاز الضوء الثاني الأبعاد، ثم التقاط الحالة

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

`einsum`لكل كوس، مثلث للحساب الثاني نوع`diff^T Sigma^-1 diff`.

### 第2 步:二维光器(خطوة 2: 2D رستريسر)

من قبل إلى بعد تنفيذ ألفا 合成──二维中深度 لا معنى لها، لذلك يتم استخدام حجم واحد للتنظيم لكل كوس للدراسة──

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

السرعة ليست سريعة، الواقعية تنفيذ استخدام القنبلة القياسية القائمة على قطعة، ولكن الرياضيات صحيحة تماما، ويمكن أن تكون بسيطة تماما.

### 第3 步:可训练二维场景(خطوة 3: مشهد 2D قابل للتدريب)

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

`log_scale`.`opacity_logit`.`colour_logits`                                                                                                                                                                                                                                                              

### 第 4 步:用二维高斯拟合目标图像(خطوة 4: تطبيق غوسيان 2D إلى صورة هدف)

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

بعد 200 خطوة، يتم ترتيب 64 كوس إلى شكلين.

### 第5 步: من 2维 إلى 3维(خطوة 5: من 2D إلى 3D)

ثلاثة أبعاد التوسع يحتفظ نفس الدورة، زيادة المحتوى التالي:

1. كل دورة من كوس تعبر عن أربعة أرقام، وليس زاوية واحدة.
2. 协方差为 `R S S^T R^T`، من بينهم`R`من قبل أربعة أجزاء`S = diag(exp(log_scale))`.
3. 投影 `(mu, Sigma) -> (mu', Sigma')`استخدام相机 خارج المشاركة `mu`处透视投影的雅可比矩阵 ((جاكوبيان) 💚
4. 颜色变为球展开,在观察方向处求价值──
5. 按真相机空间 z 深度排序، بدلاً من استخدام قابل للتعلم

كل عملية تتم، بما في ذلك`gsplat`.`inria/gaussian-splatting`.`nerfstudio`،كلنا نستخدم CUDA في النواة في GPU لإكمال هذه العملية

### 第 6 步:球求值(الخطوة 6: تقييم الأرمنيكات الكهرومائية)

截至 3 阶段 SH 基 基 基 基 通道有 16 项, مطلوبة القيمة هي:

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

可学习的`sh_coeffs`                                                                                                                                                                                                                                                              

## 实际使用(استعمل ذلك)

 عملي 3DGS 工作使用 `gsplat`(ميتا) أو `nerfstudio`:

```bash
pip install nerfstudio gsplat
ns-download-data example
ns-train splatfacto --data path/to/data
```

`splatfacto`هو جهاز تدريب 3DGS في استوديو العصبية.

2026 سنة تستحق الاهتمام

- `.ply`:原始高斯点云,可移植、文件最大──
- `.splat`:PlayCanvas / SuperSplat 量化格式。
- غالف`KHR_gaussian_splatting`:Khronos 标准,可跨查看器移植,2026 年 2 月发布候选版(Release Candidate,RC) ・・・
- أوفن دولس`UsdVolParticleField3DGaussianSplat`:USD 原生، تستخدم في NVIDIA Omniverse و Vision Pro 流水线。

 بالنسبة للمشهد الحركي`4DGS`مع`Deformable-3DGS`توسع نفس الآلية من خلال التغيرات المتوسطة في الوقت الحالي والغموض

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-3dgs-capture-planner.md`: لتنظيم الأنشطة المحددة للمنظورات، بما في ذلك عدد الصور، والمسارات والإضاءة.
- `outputs/skill-3dgs-export-router.md`: حسب آلة المشاهدة أو المحرك، اختيار مناسبة`.ply`- لا ، لا`.splat`مهارات (بالإنجليزية: / glTF / USD)

## 练习(تمارين)

1. **（简单）**على صورة أخرى مصنوعة`num_splats`设为 `[16, 64, 256]`,分别 رسم متوسط الاختلافات (MSE) مع التغيرات في عدد المدارات، والتحديد من نقطة الإيرادات والخفض.
2. **（中等）**扩展二维光器,通过二阶波使每个高斯的RGB 颜色依赖标量观察角度──在对象图像上训练,验证模型可以重建两者──
3. **（困难）**克隆 `nerfstudio`، مع 20 صورة من المشهد التي يمكن جمعها`splatfacto`على سبيل المثال: مكتبة النباتات و المظهر و الغرفة`KHR_gaussian_splatting`, في ثلاثة . جي إس`GaussianSplats3D`、SuperSplat أو Babylon.js V9 查看器打开── 報告訓練時間、高斯數量和染率──

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [用于实时辐射场渲染的三维高斯泼溅（Kerbl 等，SIGGRAPH 2023）](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/): original论文
- [gsplat（Meta/nerfstudio）](https://github.com/nerfstudio-project/gsplat): توليد درجة CUDA 光器
- [nerfstudio Splatfacto](https://docs.nerf.studio/nerfology/methods/splat.html): إشارة إلى البرنامج التدريبي
- [Khronos KHR_gaussian_splatting 扩展](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_gaussian_splatting/README.md):2026 سنة قابل للاستقلال
- [OpenUSD 26.03 发布说明](https://openusd.org/release/):`UsdVolParticleField3DGaussianSplat`模式
- [THE FUTURE 3D：2026 年高斯泼溅现状](https://www.thefuture3d.com/blog-0/2026/4/4/state-of-gaussian-splatting-2026): الصناعة
