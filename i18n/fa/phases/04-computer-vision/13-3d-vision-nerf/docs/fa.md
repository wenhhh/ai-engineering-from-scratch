# 三维视觉:点云与神经辐射场(3D Vision  Point Clouds & NeRFs)

> سه بعدی دید دو نوع شکل دارد. نقطه ابر، خروجی اولیه یک حسگر است. میدان اشعه عصبی، میدان حجم یادگیری است. هر دو پاسخ به هر چیزی در فضا است.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 1 第 12 课（张量运算）
**Time:** 约 45 分钟

## 学习目标 (هدف های یادگیری)

- 区分显式三维表示 (点云、网格、体素) با隐式三维表示 ((有符号距离场、神经辐射场), درک موقعیت های مناسب خود
- درک تکنیک های عملکرد معادل PointNet، توضیح می دهد که چگونه شبکه عصبی را به مجموعه های بی ترتیب تبدیل می کند
- در حال حاضر، این روش ها در حال انجام است.
- استفاده کنید`nerfstudio`یا`instant-ngp`, از تعداد کمی با تصاویر صورت صورت را بر اساس مدل پیش تمرین سه بعدی بازسازی

## 问题(مشکل)

相机产生二维图像──激光雷达(光检测和射程,LIDAR)产生一组无序三维点──运动恢复结构(结构 از حرکت)流水线产生稀疏三维关键点云──神经辐射场(神经辐射场,NeRF) از少量带位姿图像重建完整三维场景──这些都属于视觉,但都不需要像卷积神经网络(Convolutional Neural Network,CNN) 所所的密张量──

سه بعدی تصویری به این دلیل مهم است که تقریبا تمام وظایف دستگاه های با ارزش بالا در سه بعدی فضا اجرا می شوند: گرفتاری، جلوگیری، هدایت، افزایش واقعیت، واقعیت افزوده، AR) پوشش،                                                                                                                                                                                                                                         

دو نوع نمایش به دلایل مختلف به طور عمده در حال حاضر است.

## مفهوم

### 点云(پايده ها)

.$\mathbb{R}^3$中 $N$个点构成的无序集合,每点还可附带特征,例如颜色,强度,法向量──

```
cloud = [
  (x1, y1, z1, r1, g1, b1),
  (x2, y2, z2, r2, g2, b2),
  ...
  (xN, yN, zN, rN, gN, bN),
]
```

没有网格,也没有连接关系―― دو ویژگی به شبکه های عصبی مشکل می آورد:

- **置换不变性（Permutation invariance）**:输出 نمی تواند به ترتیب بستگی داشته باشد
- **可变点数 N（Variable N）**: یک مدل باید با نقاط مختلف متفاوت باشد.

PointNet ((Qi 等,2017) با یک فکر دو را حل کرد: برای هر نقطه از کاربرد مشترک چندین لایه حس می کنند (Multilayer Perceptron,MLP) ، دوباره با استفاده از نام تابع (((最大池化) جمع بندی.

```math
f(P) = \max_{p \in P} \mathop{\mathrm{MLP}}(p)
```

این است که تمام هسته PointNet. تغییرات عمیق تر مانند PointNet++، Point Transformer، افزایش یافته است، اما مهارت های عملکردی به عنوان یک تغییر باقی مانده است.

### معماری PointNet 架构

```mermaid
flowchart LR
    PTS["N 个点<br/>(x, y, z)"] --> MLP1["共享 MLP<br/>(64, 64)"]
    MLP1 --> MLP2["共享 MLP<br/>(64, 128, 1024)"]
    MLP2 --> MAX["最大池化<br/>（对称）"]
    MAX --> FEAT["全局特征<br/>(1024,)"]
    FEAT --> FC["MLP 分类器"]
    FC --> CLS["类别未归一化得分"]

    style MLP1 fill:#dbeafe,stroke:#2563eb
    style MAX fill:#fef3c7,stroke:#d97706
    style CLS fill:#dcfce7,stroke:#16a34a
```

 اشتراک گذاری MLP نشان دهنده یک MLP 独立处理 هر نقطه  برای افزایش بهره وری، قابل استفاده در طول طول نقطه 

### 神经辐射场 (نورال تابش میدان، نیورال تابش میدان)

NeRF(Mildenhall 等,2020) پیشنهاد کرد能否 از N 张照片重建三维场景,并用一个本身就是场景的神经网络回答──网络将`(x, y, z, viewing_direction)`映射为`(density, colour)`染新视角就是 در این شبکه اجرا نور رخش چرخه

```
NeRF MLP:  (x, y, z, theta, phi) -> (sigma, r, g, b)

渲染新视角的像素 (u, v)：
  1. 从相机经过像素 (u, v) 投射一条光线
  2. 沿光线在距离 t_1, t_2, ..., t_N 处采样
  3. 在每个点查询 MLP
  4. 按 (1 - exp(-sigma * dt)) 加权合成颜色
  5. 总和即渲染像素的颜色
```

损失函数 مقایسه 染像素与训练照片中的真值像素――反向传播穿过染步骤,更新 MLP――没有三维真值,也没有显式几何;场景存储在 MLP 权重中――

### کدگذاری موقعیت در NeRF

直接输入 `(x, y, z)`MLP معمولی نمی تواند جزئیات فرکانس را نشان دهد، زیرا MLP در فرکانس بالا به فرکانس پایین می پردازد.

```math
\gamma(p) = \left(\sin(2^0 \pi p), \cos(2^0 \pi p), \sin(2^1 \pi p), \cos(2^1 \pi p), \ldots\right)
```

آخرین استفاده$L=10$个频率级层―― این با تکنیک های پردازش موقعیت ترانسفورمور یکسان است، همچنین دوباره در شرایط زمانی مدل گسترش پیدا می کند.

### 体染(برآورد حجم)

```math
\begin{aligned}
C(r) &= \sum_i T_i \left(1 - \exp(-\sigma_i \delta_i)\right) c_i \\[4pt]
T_i &= \exp\left(-\sum_{j<i} \sigma_j \delta_j\right) \\
\delta_i &= t_{i+1} - t_i
\end{aligned}
```

`T_i`.درخشش (درخشش) ، نشان دهنده مقدار نور به نقطه$i$`(1 - exp(-sigma_i * delta_i))`آره$i$عدم شفافیت:`c_i`رنگها هستند. عکس های نهایی در طول نور هستند.

### روش های بعدی NRF (که جایگزین NRF ها شد)

纯 NeRF 训练缓慢,需要数小时; 染染也慢,每张图像需要数秒.

- **Instant-NGP**(2022): با استفاده از هاش-گرید کدگذاری) جایگزین MLP موقعیت وارد، چند ثانیه آموزش تکمیل شده
- **Mip-NeRF 360**:处理无界场景与抗──
- **三维高斯泼溅（3D Gaussian Splatting）**(2023): با استفاده از میلیون ها سه بعدی جایگزین کردن بوسیوم میدان, چند دقیقه در تمرین, واقعی زمان, است که در حال حاضر تولید استاندارد برنامه.

در سال 2026 تقریبا تمام محصولات واقعی استفاده شده از NeRF در واقع سه بعدی هستند، اما چارچوب درک هنوز NeRF است.

### اعداد و ارقام و شاخص های مرجع)

- **ShapeNet**:将三维计算机辅助设计 (CAD) مدل
- **ScanNet**: برای تقسیم بندی
- **KITTI**: برای استفاده در محیط های خودران
- **NeRF Synthetic**-**Blended MVS**: برای استفاده از تصویر و تصویر
- **Mip-NeRF 360**اعداد و ارقام:无界真实场景

```figure
nerf-rays
```

## 动手构建(بنیاد آن)

### 第 1 步:پاینت نت 分类器(پایز 1: طبقه بندی کننده پاینت نت)

```python
import torch
import torch.nn as nn

class PointNet(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.mlp1 = nn.Sequential(
            nn.Conv1d(3, 64, 1),    nn.BatchNorm1d(64),   nn.ReLU(inplace=True),
            nn.Conv1d(64, 64, 1),   nn.BatchNorm1d(64),   nn.ReLU(inplace=True),
        )
        self.mlp2 = nn.Sequential(
            nn.Conv1d(64, 128, 1),  nn.BatchNorm1d(128),  nn.ReLU(inplace=True),
            nn.Conv1d(128, 1024, 1), nn.BatchNorm1d(1024), nn.ReLU(inplace=True),
        )
        self.head = nn.Sequential(
            nn.Linear(1024, 512),   nn.BatchNorm1d(512),  nn.ReLU(inplace=True),
            nn.Dropout(0.3),
            nn.Linear(512, 256),    nn.BatchNorm1d(256),  nn.ReLU(inplace=True),
            nn.Dropout(0.3),
            nn.Linear(256, num_classes),
        )

    def forward(self, x):
        # x: (N, 3, num_points) — transposed for Conv1d
        x = self.mlp1(x)
        x = self.mlp2(x)
        x = torch.max(x, dim=-1)[0]       # (N, 1024)
        return self.head(x)

pts = torch.randn(4, 3, 1024)
net = PointNet(num_classes=10)
print(f"output: {net(pts).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

حدود 1.6M 参数، هر نقطه ی پردازش 1,024 个点

### 第2 步:位置编码( مرحله 2: کدگذاری موقعیت)

```python
def positional_encoding(x, L=10):
    """
    x: (..., D) -> (..., D * 2 * L)
    """
    freqs = 2.0 ** torch.arange(L, dtype=x.dtype, device=x.device)
    args = x.unsqueeze(-1) * freqs * 3.141592653589793
    sinc = torch.cat([args.sin(), args.cos()], dim=-1)
    return sinc.reshape(*x.shape[:-1], -1)

x = torch.randn(5, 3)
y = positional_encoding(x, L=10)
print(f"input:  {x.shape}")
print(f"encoded: {y.shape}     # (5, 60)")
```

乘以 `2^l * pi`،در حال افزایش فرکانس به تدریج

### 第3 步:微型 NeRF MLP( مرحله 3: کوچک NeRF MLP)

```python
class TinyNeRF(nn.Module):
    def __init__(self, L_pos=10, L_dir=4, hidden=128):
        super().__init__()
        self.L_pos = L_pos
        self.L_dir = L_dir
        pos_dim = 3 * 2 * L_pos
        dir_dim = 3 * 2 * L_dir
        self.trunk = nn.Sequential(
            nn.Linear(pos_dim, hidden), nn.ReLU(inplace=True),
            nn.Linear(hidden, hidden),  nn.ReLU(inplace=True),
            nn.Linear(hidden, hidden),  nn.ReLU(inplace=True),
            nn.Linear(hidden, hidden),  nn.ReLU(inplace=True),
        )
        self.sigma = nn.Linear(hidden, 1)
        self.color = nn.Sequential(
            nn.Linear(hidden + dir_dim, hidden // 2), nn.ReLU(inplace=True),
            nn.Linear(hidden // 2, 3), nn.Sigmoid(),
        )

    def forward(self, x, d):
        x_enc = positional_encoding(x, self.L_pos)
        d_enc = positional_encoding(d, self.L_dir)
        h = self.trunk(x_enc)
        sigma = torch.relu(self.sigma(h)).squeeze(-1)
        rgb = self.color(torch.cat([h, d_enc], dim=-1))
        return sigma, rgb

nerf = TinyNeRF()
x = torch.randn(128, 3)
d = torch.randn(128, 3)
s, c = nerf(x, d)
print(f"sigma: {s.shape}   rgb: {c.shape}")
```

در مقایسه با NeRF اصلی، این مدل بسیار کوچک است، اما برای نشان دادن ساختار است.

### 第 4 步:沿光线进行体染( مرحله 4: رندرد حجم در امتداد یک شعاع)

```python
def volumetric_render(sigma, rgb, t_vals):
    """
    sigma: (..., N_samples)
    rgb:   (..., N_samples, 3)
    t_vals: (N_samples,) distances along the ray
    """
    delta = torch.cat([t_vals[1:] - t_vals[:-1], torch.full_like(t_vals[:1], 1e10)])
    alpha = 1.0 - torch.exp(-sigma * delta)
    trans = torch.cumprod(torch.cat([torch.ones_like(alpha[..., :1]), 1.0 - alpha + 1e-10], dim=-1), dim=-1)[..., :-1]
    weights = alpha * trans
    rendered = (weights.unsqueeze(-1) * rgb).sum(dim=-2)
    depth = (weights * t_vals).sum(dim=-1)
    return rendered, depth, weights


N = 64
t_vals = torch.linspace(2.0, 6.0, N)
sigma = torch.rand(N) * 0.5
rgb = torch.rand(N, 3)
rendered, depth, weights = volumetric_render(sigma, rgb, t_vals)
print(f"rendered colour: {rendered.tolist()}")
print(f"depth:           {depth.item():.2f}")
```

یک پرتوی٬۶۴ نقطه نمونه، به یک تصویر RGB و یک ارزش عمق تبدیل می شوند.

## 实际使用(استفاده کنید)

实际工作可使用:

- `nerfstudio`(Tancik 等): Current NeRF / Instant-NGP / 高斯 的 مرجع库,提供命令行与网页查看器──
- `pytorch3d`(میتا):可微染、点云工具和网格操作。
- `open3d`:点云处理、配准和可视化

در این گزارش، نروهای خالص را به طور اساسی جایگزین کرده اند، زیرا سرعت گسترش آن 100 برابر سریع است، و کیفیت بازسازی برابر است.

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-3d-task-router.md`در این بخش، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش.
- `outputs/skill-point-cloud-loader.md`:为 .ply / .pcd / .xyz 文件编写 PyTorch `Dataset`مهارت های درست اجرا کردن، تمرکز و نقطه گیری

## تمرینات

1. **（简单）**展示 PointNet 的置换不变性:将同一点云运行两次,其中一次打乱点的顺序――验证除浮点误差外,输出完全相同――
2. **（中等）**实现 حداقل عملکرد تولید نور، به صورت مشخص در یک تصویر، برای هر تصویر H x W تصویر تولید نور نقطه و جهت
3. **（困难）**با استفاده از رنگین ترازو رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین  رنگین    رنگین                                                                                                                        

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 点云（Point cloud） | “激光雷达的三维点” | 无序的 (x, y, z) 集合，每点可附带特征 |
| PointNet | “首个处理点云的神经网络” | 逐点共享 MLP 加对称的最大池化，结构上保证置换不变性 |
| 神经辐射场（NeRF） | “MLP 就是场景” | 将 (x, y, z, dir) 映射到 (density, colour) 的网络，通过光线投射渲染 |
| 位置编码（Positional encoding） | “傅里叶特征” | 将每个坐标编码为多个频率的 sin/cos，克服 MLP 的低频偏置 |
| 体渲染（Volumetric rendering） | “光线积分” | 使用透射率与 alpha，将沿光线的样本合成为单个像素 |
| Instant-NGP | “哈希网格 NeRF” | 用多分辨率哈希网格替换 NeRF 的坐标 MLP，速度快 100-1000 倍 |
| 三维高斯泼溅（3D Gaussian splatting） | “数百万个高斯” | 场景等于三维高斯集合，实时渲染、数分钟训练 |
| 有符号距离场（Signed Distance Field，SDF） | “带符号的距离场” | 返回到最近表面有符号距离的函数，是另一类隐式表示 |

## 延伸阅读( ادامه مطلب)

- [PointNet（Qi 等，2017）](https://arxiv.org/abs/1612.00593): دارای تغییر ناپذیر جنسی
- [NeRF（Mildenhall 等，2020）](https://arxiv.org/abs/2003.08934):将照片三维重建转化为 神经网络问题论文
- [Instant-NGP（Müller 等，2022）](https://arxiv.org/abs/2201.05989):哈希网格,1000 倍加速
- [三维高斯泼溅（Kerbl 等，2023）](https://arxiv.org/abs/2308.04079): در محیط تولید جایگزین ساختار NeRF
