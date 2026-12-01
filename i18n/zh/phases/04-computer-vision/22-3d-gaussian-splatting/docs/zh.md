# 从零构建三维高斯(3D高斯人从零开始)

> 场景由数百万个三维高的构成点云.每个高处都有位置,方向,尺度,不透明度,以及随着观察方向的变化颜色.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 13 课（三维视觉与 NeRF），阶段 1 第 12 课（张量运算），阶段 4 第 10 课（扩散基础，可选）
**Time:** 约 90 分钟

## 学习目标 (学习目标)

- 解释为什么三维高斯在2026年取代NeRF,成为现实三维重建的生产默认方案
- 列出每个高斯的六类参数:位置,旋转四元数,尺度,不透明度,球颜色,可选特征,以及各占有多少浮点数
- 从零实现使用`alpha`合成二维高光器,再说明三维情况如何投影到相同的循环
- 使用 `nerfstudio`,我知道.`gsplat`或`SuperSplat`从20-50张照片重建场景,导出为glTF 扩展 `KHR_gaussian_splatting`或 开放美元 26.03 的`UsdVolParticleField3DGaussianSplat`模式

## 问题问题问题

神经辐射场 (神经辐射场) (Neural Radiance Field,NeRF) 将场景存储为多层感知机 (Multilayer Perceptron,MLP)权重.

三维高斯(3D高斯分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分

了解框架很简单,但数学中涉及不少环节,大多数介绍从光化开始,跳过投影和球──本课构建完整流程,先做二维版本,再扩展到三维──

## 概念:概念

### 一个高斯携带什么 (一个高斯携带什么)

一个三维高斯是空间中的参数分布,具有以下属性:

```
位置             mu         (3,)    世界坐标中的中心
旋转             q          (4,)    编码朝向的单位四元数
尺度             s          (3,)    各轴对数尺度，渲染时取指数
不透明度         alpha      (1,)    sigmoid 后的不透明度 [0, 1]
SH 系数          c_lm       (3 * (L+1)^2,)   视角相关颜色
```

旋转与尺度构成3x3 协方差:`Sigma = R S S^T R^T`定义高斯的三维形状――球函数(球和,SH) 让颜色随着观察方向的变化,表达镜面高光、微光泽、视角相关光,而无需存储以视角纹理为单位――SH 阶段为3 时,每个颜色通道有16 个系数,每个高斯的颜色只占48 个浮点数――

场景通常有100万至500万高斯,每个场景存储约60个浮点数,即3 +4 +3 +1 +48 +其他.

### 光化而非光线步进 (不是光线步进)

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

五步都适合GPU,无需逐个像素查询MLP──单张RTX 3080 Ti 可按每秒147 染 600 万图元──

### 投影步骤(投影步骤)

世界位置为`mu`、三维协方差为 `Sigma`影像成屏幕位置`mu'`、二维协方差`Sigma'`两维高斯:

```math
\begin{aligned}
\mu' &= \mathop{\mathrm{project}}(\mu) \\
\Sigma' &= J W \Sigma W^T J^T \qquad (2 \times 2) \\[6pt]
W &= \text{viewing transform (rotation + translation of camera)} \\
J &= \text{Jacobian of the perspective projection at } \mu'
\end{aligned}
```

两维高斯的覆盖范围圆形,轴由`Sigma'`图像中每个图像收到高斯贡献,权重为`exp(-0.5 * (p - mu')^T Sigma'^-1 (p - mu'))`,我知道.

### 编译规则 (编译规则)

对于像素,覆盖它的高斯按后到前排序,或使用反向公式等价地从前到后排序.

```math
\begin{aligned}
C_{\text{pixel}} &= \sum_i \alpha_i T_i c_i \\[6pt]
T_i &= \prod_{j < i} (1 - \alpha_j) && \text{transmittance up to } i \\
\alpha_i &= \text{opacity}_i \cdot \exp\left(-0.5 \, d^T \Sigma'^{-1} d\right) && \text{local contribution} \\
c_i &= \mathop{\mathrm{eval\_SH}}(\text{SH}_i, \text{view\_direction}) && \text{view-dependent colour}
\end{aligned}
```

这与**NeRF 体渲染的方程相同**由于这种一致性解释了为什么染质量能匹配NeRF,两者积分是相同的辐射场方程.

### 为什么可微 ((为什么这是可分化)

每一步,包括投影,瓦片分配,阿尔法合成,SH 求值,都对高斯参数可微.给定价值图像,计算染像素损失,穿过光器反向传播,使用梯度下降更新全部.`(mu, q, s, alpha, c_lm)` 约3万次代后,高斯找到合适的位置,尺寸和颜色.

### 致密化与剪枝 (缩和剪切)

固定高斯集合无法覆盖复杂场景.

- 当高梯度幅值高,尺度小时,在当前位置**克隆（Clone）**它表示,重建需要更多细节.
- 当大尺度高高高高时,将其**分裂（Split）**两个更小的高,因为一个高的高太平滑,不能适合这个区域.
- **剪枝（Prune）**透明度低于值高斯,它们没有贡献.

每个$N$场景通常从运动恢复结构 (从运动,SfM) 开始的点起,增长到训练结束的1-5M.

### 一段话理解球函数 (在一段落中)

视角相关颜色是单元球面上的函数`c(direction)`球函数是球面的里叶基.`L`让每一个人都能得到`(L+1)^2`个基函数――新视角颜色的求值,就是可以学习的SH系数与在观察方向处求值的基之间做点积――0 阶段等于一个系数,即常量颜色――3 阶段等于16 系数,足以表达朗明暗、镜面高光和轻微反射――SD 盖斯扬斯普拉丁论文默认使用 3 阶段――

### 2026年生产技术 (生产堆2026年)

```
1. 采集            智能手机 / DJI 无人机 / 手持扫描仪
2. SfM / 多视图立体视觉（MVS）  COLMAP 或 GLOMAP 求相机位姿与稀疏点
3. 训练 3DGS       nerfstudio / gsplat / inria 官方 / PostShot（RTX 4090 上约 10-30 分钟）
4. 编辑            SuperSplat / SplatForge（清理漂浮伪影、分割）
5. 导出            .ply -> glTF KHR_gaussian_splatting 或 .usd（OpenUSD 26.03）
6. 查看            Cesium / Unreal / Babylon.js / Three.js / Vision Pro
```

### 四维与生成式变体 (四维和生成变体)

- **四维高斯泼溅（4D Gaussian Splatting）**随着时间的变化,用于体积视频,例如2026年超人和A$AP罗基的直升机──
- **生成式泼溅（Generative splats）**通过文本生成高斯的模型,例如世界实验室的理石,可以生成整个场景.
- **三维高斯无迹变换（3D Gaussian Unscented Transform）**现在,我们在车上开车.

```figure
cv3-gaussian-splat
```

## 动手构建(建造它)

### 第1步:二维高斯(第一步:一个2维高斯人)

首先构建二维光器,三维情况投影后可归约为它.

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

`einsum`对于每一个高斯,像素对计算二次类型`diff^T Sigma^-1 diff`,我知道.

### 第2步:二维光器 (步骤2: 2D喷式片)

从前到后执行alpha 合成──二维中深度没有意义,因此为每高斯学习一个标量用于排序──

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

速度不快,实际实现使用基于瓦片的 CUDA 内核,但数学完全正确,而且完全可微.

### 第3步:可训练二维场景(步骤3:可训练的2D喷场景)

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

`log_scale`,我知道.`opacity_logit`,我知道.`colour_logits`都是无约束参数, 染时经过适当的激活函数映射.

### 第4步:用二维高斯拟合目标图像(步骤4:将2D高西亚纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳纳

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

两个形状的64个高座排列在200步后.

### 第五步:从二维到三维 (第五步:从二维到三维)

三维扩展保持相同的循环,增加以下内容:

1. 每个高斯的旋转由四个元表示,而不是单个角度.
2. 协方差为`R S S^T R^T`在其中`R`通过四元数构建,`S = diag(exp(log_scale))`,我知道.
3. 投影`(mu, Sigma) -> (mu', Sigma')`使用相机外参与`mu`处透视投影的雅可比矩阵 (雅可比矩阵)
4. 颜色变为球展开,在观察方向处求值.
5. 按真相机空间 z 深度排序,而不是使用可学习标量──

各种生产实现,包括`gsplat`,我知道.`inria/gaussian-splatting`,我知道.`nerfstudio`通过基于瓦片的CUDA内核在GPU完成这一过程.

### 第6步:球求值 (步6:球求值)

截至3阶段的SH基每通道有16个项目,求值如下:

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

可学习的`sh_coeffs`存储该高斯各方向的颜色──染时针对当前观察方向求值,得到RGB三维向量──

## 实际使用(使用它)

实际3DGS 工作使用 `gsplat`没有什么可做.`nerfstudio`其他:

```bash
pip install nerfstudio gsplat
ns-download-data example
ns-train splatfacto --data path/to/data
```

`splatfacto`是神经工作室的3DGS训练器.

2026年值得关注的导出选项:

- `.ply`据了解, 果的产品是可移植的.
- `.splat`游戏布 / 超级平板 量化格式──
- 鱼`KHR_gaussian_splatting`标签: 克罗诺斯 标准,可跨查看器移植,2026 年 2 月发布候选版
- 开通美元`UsdVolParticleField3DGaussianSplat`美元原生,用于NVIDIA Omniverse 与视觉Pro流水线.

对于四维或动态场景,`4DGS`与`Deformable-3DGS`通过随着时间变化的平均值和不透明度扩展相同的机制.

## 交付成果(发送它)

本课产出:

- `outputs/prompt-3dgs-capture-planner.md`采集活动,包括照片数量,相机路径和光照的提示词.
- `outputs/skill-3dgs-export-router.md`根据下游查看器或引擎,选择合适导出格式`.ply`现在,`.splat`技术的技能

## 练习(练习)

1. **（简单）**对于另一张合成图像运行上述二维训练器.`num_splats`设为`[16, 64, 256]`随着数量变化的曲线,找出收益递减点.
2. **（中等）**扩展二维光器,通过二阶波使每个高斯的RGB颜色依赖标志量观察角度──在对象图像上训练,验证模型可以重建两者──
3. **（困难）**克隆 `nerfstudio`随意收集场景的20张照片训练`splatfacto`导出为glTF`KHR_gaussian_splatting`在三.js `GaussianSplats3D`超级平板或 Babylon.js V9 查看器打开. 报告训练时间,高斯数量和染率.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [用于实时辐射场渲染的三维高斯泼溅（Kerbl 等，SIGGRAPH 2023）](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/)标签: 标签:
- [gsplat（Meta/nerfstudio）](https://github.com/nerfstudio-project/gsplat)产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产品: 产
- [nerfstudio Splatfacto](https://docs.nerf.studio/nerfology/methods/splat.html)参考训练方案
- [Khronos KHR_gaussian_splatting 扩展](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_gaussian_splatting/README.md):2026 年可移植格式
- [OpenUSD 26.03 发布说明](https://openusd.org/release/)其他:`UsdVolParticleField3DGaussianSplat`模式
- [THE FUTURE 3D：2026 年高斯泼溅现状](https://www.thefuture3d.com/blog-0/2026/4/4/state-of-gaussian-splatting-2026)业务概况
