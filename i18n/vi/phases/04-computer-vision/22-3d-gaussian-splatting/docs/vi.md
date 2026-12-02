# Từ零构建三维高斯(3D Gaussian Splatting từ đầu)

> Các cảnh được tạo thành bởi hàng triệu điểm của 3 chiều cao. Mỗi đỉnh có vị trí, hướng, kích thước, không minh bạch, cũng như màu sắc thay đổi theo hướng quan sát.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 13 课（三维视觉与 NeRF），阶段 1 第 12 课（张量运算），阶段 4 第 10 课（扩散基础，可选）
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Giải thích tại sao 3D cao ốc sẽ thay thế NeRF vào năm 2026 để trở thành một chương trình sản xuất tiêu chuẩn thực tế
- Đặt ra 6 loại tham số của mỗi cao: vị trí, quay bốn điểm số, kích thước, không minh bạch, màu bóng, tính năng có thể chọn, cũng như bao nhiêu điểm nổi.
- Từ zero thực hiện sử dụng`alpha`合成二维高光器, tái mô tả 3维 tình huống chiếu vào cùng một vòng lặp
- Sử dụng `nerfstudio``gsplat`Hoặc`SuperSplat`Từ 20-50 张照片重建场景,导出为 glTF 扩展 `KHR_gaussian_splatting`Hoặc OpenUSD 26,03 của `UsdVolParticleField3DGaussianSplat`模式

## 问题(Vấn đề)

神经辐射场 (Neural Radiance Field, NeRF) sẽ tồn tại các cảnh tượng cho nhiều tầng cảm nhận机 (Multilayer Perceptron, MLP)权重── mỗi 染像素 phải đi dọc theo ánh sáng 查询 MLP hàng trăm lần──训练数小时,染数秒,而且权重无法直接编辑;想移动场景中的椅子,就得重新训练──

三维高斯(3D Gaussian Splating,3DGS;Kerbl、Kopanas、Leimkühler、Drettakis,SIGGRAPH 2023) đã thay đổi tất cả mọi thứ.

Nhận thức khung rất đơn giản, nhưng trong toán học liên quan đến không ít环节, phần lớn giới thiệu từ ánh sáng 化 bắt đầu, nhảy qua chiếu và bóng ── 本课构建完整流程,先做二维版本,再扩展到三维──

## 概念(The Concept)

### Một cái gì đó mà người Gaussian mang theo

Một tri-dimensional là phân bố số hóa trong không gian, có các thuộc tính sau:

```
位置             mu         (3,)    世界坐标中的中心
旋转             q          (4,)    编码朝向的单位四元数
尺度             s          (3,)    各轴对数尺度，渲染时取指数
不透明度         alpha      (1,)    sigmoid 后的不透明度 [0, 1]
SH 系数          c_lm       (3 * (L+1)^2,)   视角相关颜色
```

Chuyển và kích thước cấu thành 3x3 协方差(Covariance):`Sigma = R S S^T R^T`, định nghĩa Cao Cao's's 3 chiều hình dạng. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

Các cảnh thường có khoảng 100 triệu đến 500 triệu điểm cao, mỗi kho lưu trữ khoảng 60 điểm cao, tức là 3 + 4 + 3 + 1 + 48 + khác.

### 光化,而非光线步进(Rasterisation, không phải là ray marching)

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

五步都适合 GPU, không cần thiết để truy vấn hình ảnh MLP。单张 RTX 3080 Ti 可按每秒 147 染 600.000 图元。

### 投影步骤(Bước chiếu)

Thế giới vị trí`mu`、三维协方差为 `Sigma`Đọc thêm:`mu'`、二维协方差 `Sigma'`của 2 chiều cao:

```math
\begin{aligned}
\mu' &= \mathop{\mathrm{project}}(\mu) \\
\Sigma' &= J W \Sigma W^T J^T \qquad (2 \times 2) \\[6pt]
W &= \text{viewing transform (rotation + translation of camera)} \\
J &= \text{Jacobian of the perspective projection at } \mu'
\end{aligned}
```

Phạm vi bao phủ của hai tầng cao là tròn, tròn của nó.`Sigma'`Các đặc điểm của khối lượng cung cấp.`exp(-0.5 * (p - mu')^T Sigma'^-1 (p - mu'))`

### Alpha 合成规则 (Điều lệ tạo ra alpha)

Đối với một hình ảnh, phủ lên cao của nó theo thứ tự từ sau đến trước, hoặc sử dụng các công thức ngược chiều tương đương từ trước đến sau. Màu sắc được sử dụng từ những năm 1980 để tổng hợp các phương pháp tương tự của tất cả các thiết bị quang bán trương:

```math
\begin{aligned}
C_{\text{pixel}} &= \sum_i \alpha_i T_i c_i \\[6pt]
T_i &= \prod_{j < i} (1 - \alpha_j) && \text{transmittance up to } i \\
\alpha_i &= \text{opacity}_i \cdot \exp\left(-0.5 \, d^T \Sigma'^{-1} d\right) && \text{local contribution} \\
c_i &= \mathop{\mathrm{eval\_SH}}(\text{SH}_i, \text{view\_direction}) && \text{view-dependent colour}
\end{aligned}
```

Đây là**NeRF 体渲染的方程相同**, chỉ ảnh hưởng đến tập hợp hiếm có rõ ràng, chứ không phải là các mẫu ánh sáng. Sự phù hợp này giải thích tại sao chất lượng màu có thể phù hợp với NeRF, cả hai tích là phương trình trường phóng xạ tương tự.

### Tại sao có thể phân biệt được)

Mỗi bước, bao gồm chiếu, phân phối các mảnh, alpha synthesis, SH 求值, tất cả đối với các tham số cao có thể nhỏ.`(mu, q, s, alpha, c_lm)` khoảng 30.000 lần sau đó, Cao tìm thấy vị trí thích hợp, kích thước và màu sắc

### 致密化与剪枝 (Denshification và cắt)

固定高斯集合无法覆盖复杂场景―― tập luyện bao gồm hai cơ chế tự thích ứng:

- Khi cao thang độ giá trị cao, độ giờ, ở vị trí hiện tại**克隆（Clone）**Nó cho thấy việc xây dựng lại cần nhiều chi tiết hơn.
- Khi có một số lượng lớn,**分裂（Split）**Vì hai cái cao hơn, vì một cái cao quá trơn, không thể phù hợp với khu vực này.
- **剪枝（Prune）**Sự không minh bạch thấp hơn giá trị cao, chúng không đóng góp.

Mỗi$N$Các trường hợp thường từ từ cơ cấu hồi phục vận động (Structure from Motion,SfM) điểm khởi đầu khoảng 100k 个高斯, tăng lên đến 1-5M kết thúc tập luyện.

### 一段话理解球函数(Họm mạc hình trong một đoạn)

视角相关颜色是单位球面上的函数 `c(direction)` 球函数 là 里叶基的球面.`L`, mọi người đều có được`(L+1)^2`个基函数。新视角颜色的求值,就是可学习 SH系数与在观察方向处求值的基之间做点积。0 阶等于一个系数,即常量颜色。3 阶等于16 系数,足以表达朗明暗、镜面高光与轻微反射。SD Gaussian Splatting 论文默认使用 3 阶。

### 2026 年生产技术(Lớp sản xuất năm 2026)

```
1. 采集            智能手机 / DJI 无人机 / 手持扫描仪
2. SfM / 多视图立体视觉（MVS）  COLMAP 或 GLOMAP 求相机位姿与稀疏点
3. 训练 3DGS       nerfstudio / gsplat / inria 官方 / PostShot（RTX 4090 上约 10-30 分钟）
4. 编辑            SuperSplat / SplatForge（清理漂浮伪影、分割）
5. 导出            .ply -> glTF KHR_gaussian_splatting 或 .usd（OpenUSD 26.03）
6. 查看            Cesium / Unreal / Babylon.js / Three.js / Vision Pro
```

### 四维与生成式变体(4D và các biến thể tạo ra)

- **四维高斯泼溅（4D Gaussian Splatting）**: 高斯随时间变化,用于体积视频, ví dụ như 2026 年Superman和 A$AP Rocky 的直升机──
- **生成式泼溅（Generative splats）**Từ văn bản tạo ra mô hình cao, ví dụ như Marble của World Labs, có thể tạo ra toàn bộ cảnh tượng.
- **三维高斯无迹变换（3D Gaussian Unscented Transform）**NVIDIA NuRec dùng để tự lái giống như thực sự biến đổi.

```figure
cv3-gaussian-splat
```

## 动手构建(Xây dựng nó)

### 第 1 步:二维高斯(Bước 1: Một Gaussian 2D)

Trước tiên xây dựng 2 chiều quang, 3 chiều tình huống chiếu sau đó có thể được chuyển về cho nó.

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

`einsum`Đối với mỗi cao điểm, hình ảnh đối với tính toán thứ hai`diff^T Sigma^-1 diff`

### 第 2 步:二维光器(Bước 2: 2D splating rasteriser)

Từ trước đến sau thực hiện alpha 合成──二维中深度 không có ý nghĩa, do đó, cho mỗi高斯 học một lượng tiêu chuẩn được sử dụng để sắp xếp──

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

速度不快, thực tế thực hiện bằng cách sử dụng CUDA 内核 dựa trên các mảnh, nhưng toán học hoàn toàn chính xác, và hoàn toàn có thể.

### 第 3 步:可训练二维场景(Bước 3: Một cảnh 2D có thể được luyện tập)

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

`log_scale``opacity_logit``colour_logits`Đó là một số tham số không giới hạn, 染时经适当激活函数映射── đây là mô hình tiêu chuẩn của tất cả 3DGS 实现──

### 第 4 步:用二维高斯拟合目标图像(Step 4: Đưa Gaussians 2D vào một hình ảnh mục tiêu)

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

Sau 200 bước, 64 个高斯会排列成两个形状――这是完整的思路: tiến hành hạ độ đối với các hình học hiển nhiên――

### 第 5 步: từ 2维 đến 3维(Bước 5: Từ 2D đến 3D)

三维扩展 giữ lại cùng một vòng lặp, tăng thêm nội dung sau:

1. Mỗi vòng quay của Cao Cao được biểu thị bởi bốn chữ số, chứ không phải một góc đơn lẻ.
2. 协方差为 `R S S^T R^T`, trong số đó `R`Từ 4元 số xây dựng,`S = diag(exp(log_scale))`
3. 投影 `(mu, Sigma) -> (mu', Sigma')`Sử dụng máy tính bên ngoài tham gia `mu`处透视投影的雅可比矩阵 (đồng tiếng Jacobian)
4. 颜色变为球展开, 在观察方向处求价值──
5. 按真相机空间 z độ sâu xếp hạng, thay vì sử dụng có thể học được tiêu chuẩn.

Các sản phẩm thực hiện, bao gồm:`gsplat``inria/gaussian-splatting``nerfstudio`, tất cả sử dụng các CUDA dựa trên các mảnh vỡ trong lõi trên GPU để hoàn thành quá trình này.

### 第 6 步:球求值(Bước 6: Đánh giá hợp nhất hình cầu)

截至 3 阶段 SH 基 mỗi đường có 16 项, giá trị yêu cầu như sau:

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

可学习的 `sh_coeffs`存储 高斯各方向的颜色──染时针对当前观察方向求值,得到RGB 三维向量──

## 实际使用(Tận dụng nó)

 thực tế 3DGS 工作使用 `gsplat`(Meta) hoặc `nerfstudio`- Có thể là:

```bash
pip install nerfstudio gsplat
ns-download-data example
ns-train splatfacto --data path/to/data
```

`splatfacto`Đó là một thiết bị huấn luyện 3DGS của một nhà nghiên cứu thần kinh.

2026 năm đáng quan tâm:

- `.ply`Đơn vị: nguyên始高斯点云,可移植、文件最大──
- `.splat`:PlayCanvas / SuperSplat 量化格式。
- glTF `KHR_gaussian_splatting`:Khronos 标准,可跨查看器移植,2026 年 2 月发布候选版(Release Candidate,RC) ⋅
- OpenUSD `UsdVolParticleField3DGaussianSplat`:USD 原生, được sử dụng cho NVIDIA Omniverse 与 Vision Pro 流水线。

Đối với các tình huống động,`4DGS`Với`Deformable-3DGS` Thông qua các biến đổi theo thời gian, giá trị trung bình và không minh bạch mở rộng cùng một cơ chế.

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-3dgs-capture-planner.md`: cho các hoạt động thu thập hình ảnh, bao gồm số lượng ảnh, đường ảnh và ánh sáng
- `outputs/skill-3dgs-export-router.md`Theo: n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n`.ply`- `.splat`/ glTF / USD)

## 练习(Các bài tập)

1. **（简单）**Đối với một hình ảnh tổng hợp khác, các hình ảnh được sử dụng trên.`num_splats`设为 `[16, 64, 256]`,分别绘制平均方差 (MSE) theo đường cong thay đổi số bước, tìm ra điểm thu nhập giảm.
2. **（中等）**扩展二维光器, thông qua hai giai đoạn波使 mỗi cao của RGB màu phụ thuộc vào kích thước quan sát góc độ ── trong một đối tượng đối tượng hình ảnh trên đào tạo, thử nghiệm mô hình có thể tái tạo hai người──
3. **（困难）**克隆 `nerfstudio`, sử dụng tùy ý thu thập các cảnh 20 张照片 tập luyện `splatfacto`Ví dụ: bàn ăn, cây trồng, mặt, phòng.`KHR_gaussian_splatting`, trong Three.js `GaussianSplats3D`、SuperSplat hoặc Babylon.js V9 查看器打开;; báo cáo thời gian tập luyện、高斯数量和染率;;

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [用于实时辐射场渲染的三维高斯泼溅（Kerbl 等，SIGGRAPH 2023）](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/): 原始论文
- [gsplat（Meta/nerfstudio）](https://github.com/nerfstudio-project/gsplat): sản xuất cấp CUDA 光器
- [nerfstudio Splatfacto](https://docs.nerf.studio/nerfology/methods/splat.html): Khảo trình đào tạo
- [Khronos KHR_gaussian_splatting 扩展](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_gaussian_splatting/README.md):2026 年可移植格式
- [OpenUSD 26.03 发布说明](https://openusd.org/release/)- Có thể là:`UsdVolParticleField3DGaussianSplat`模式
- [THE FUTURE 3D：2026 年高斯泼溅现状](https://www.thefuture3d.com/blog-0/2026/4/4/state-of-gaussian-splatting-2026)Công nghiệp:
