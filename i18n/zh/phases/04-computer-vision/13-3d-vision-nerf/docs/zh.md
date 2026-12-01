# 三维视觉:点云与神经辐射场(3D视觉 点云和NeRF)

> 三维视觉有两种形式――点云是传感器的原始输出;神经辐射场是学习的体积场――两者都回答空间中什么东西在哪里──

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 1 第 12 课（张量运算）
**Time:** 约 45 分钟

## 学习目标 (学习目标)

- 区分显式三维表示 (点云、网格、体素) 与隐式三维表示 (有符号距离场、神经辐射场),理解各自的适用场景
- 了解PointNet的对称函数技巧,说明它如何让神经网络对无序点集具有变化性
- 随着神经辐射场的前向过程:光线投射,体染,位置编码,多层感知机密度和颜色输出头
- 使用 `nerfstudio`或`instant-ngp`基于预训练模型的三维重建,从少量带位姿图像进行

## 问题问题问题

相机产生二维图像──激光雷达(光检测和范围,LIDAR)产生一组无序三维点──运动恢复结构(结构从运动流线产生稀疏三维关键点云──神经辐射场(神经辐射场,NeRF) 从少量带位姿图像重建完整三维场景──这些都属于视觉,但都不需要卷积神经网络(转变神经网络,CNN) 所所所需的密张量──

三维视觉之所以重要,是因为几乎所有高价值机器任务都运行在三维空间中:抓取,避难,导航,增强现实,以及房地产或建筑中的NeRF 三维重建.

两类表示因不同原因占主导地位. 点云是传感器直接提供的数据; NeRF 及其后续方法 (三维高斯、神经有符号距离场) 是让神经网络学习场景后得到的表示.

## 概念:概念

### 点云(点云)

是$\mathbb{R}^3$中 中$N$个点构成的无序集合,每个点还可附带特征,例如颜色,强度,法向量.

```
cloud = [
  (x1, y1, z1, r1, g1, b1),
  (x2, y2, z2, r2, g2, b2),
  ...
  (xN, yN, zN, rN, gN, bN),
]
```

没有网格,也没有连接关系.

- **置换不变性（Permutation invariance）**输出不能依赖于序列.
- **可变点数 N（Variable N）**模型必须处理不同大小的点云.

聚合式是一个与顺序无关的固定小量.

```math
f(P) = \max_{p \in P} \mathop{\mathrm{MLP}}(p)
```

这就是PointNet的全部核心.比如PointNet++、Point Transformer等更深层次的变体增加了分层采样和局部聚合,但对称函数技巧保持不变.

### 项目项目 架构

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

共享MLP表示同一个MLP 独立处理每个点――可实现可用沿点维度的1x1卷积实现,提高效率.

### 神经辐射场 (神经辐射场)

根据"新能源"的建议, 美国政府将在2020年提出"能否从N张照片重建三维场景"的建议,并使用一个本身就是场景的神经网络回答.`(x, y, z, viewing_direction)`映射为`(density, colour)`染新视角就是对网络执行光线投射循环.

```
NeRF MLP:  (x, y, z, theta, phi) -> (sigma, r, g, b)

渲染新视角的像素 (u, v)：
  1. 从相机经过像素 (u, v) 投射一条光线
  2. 沿光线在距离 t_1, t_2, ..., t_N 处采样
  3. 在每个点查询 MLP
  4. 按 (1 - exp(-sigma * dt)) 加权合成颜色
  5. 总和即渲染像素的颜色
```

损失函数比较染像和训练照片中的真值像素――反向传播穿过染步骤,更新MLP――没有三维真值,也没有显式几何;场景存储在MLP权重中――

### 位置编码 (NeRF 中的位置编码)

直接输入`(x, y, z)`由于频谱上偏向低频,MLP无法表示高频细节.

```math
\gamma(p) = \left(\sin(2^0 \pi p), \cos(2^0 \pi p), \sin(2^1 \pi p), \cos(2^1 \pi p), \ldots\right)
```

最多使用 $L=10$个频率级别――这与变压器处理位置的技巧相同,也会再次出现扩散模型的时间条件中――

### 体染(体量表现)

```math
\begin{aligned}
C(r) &= \sum_i T_i \left(1 - \exp(-\sigma_i \delta_i)\right) c_i \\[4pt]
T_i &= \exp\left(-\sum_{j<i} \sigma_j \delta_j\right) \\
\delta_i &= t_{i+1} - t_i
\end{aligned}
```

`T_i`是透射率(传输率),表示有多少光到达点$i$,我知道.`(1 - exp(-sigma_i * delta_i))`是点$i$透明度不高.`c_i`颜色.最终的像素是光线的加权和.

### 什么替代了NRF)

纯NeRF 训练缓慢,需要几小时;染染也慢,每张图像需要几秒钟.

- **Instant-NGP**(2022):用哈希网格编码(哈希网格编码) 替换MLP的位置输入,数秒内训练完成──
- **Mip-NeRF 360**处理无界场景与抗──
- **三维高斯泼溅（3D Gaussian Splatting）**实际时间染,是当前的生产默认方案.

2026年几乎所有实际的NeRF产品使用的实际都是三维高斯,但理解框架仍然是NeRF.

### 数据集与基准 (数据集和基准)

- **ShapeNet**计算机辅助设计 (CAD) 模型视为点云,进行分类与分类.
- **ScanNet**为了分开真实室内扫描.
- **KITTI**用于自动驾驶室外激光雷达点云
- **NeRF Synthetic**现在,**Blended MVS**图像数据集:用于视角合成的带位姿图像数据集
- **Mip-NeRF 360**据集:无界真实场景

```figure
nerf-rays
```

## 动手构建(建造它)

### 第1步:PointNet 分类器(第一步:PointNet分类器)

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

约1.6M参数,每点处理1,024个点.

### 第2步:位置编码(步骤2:位置编码)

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

乘以`2^l * pi`随着这些变化,

### 第3步:微型NeRF MLP(步骤3:微型NeRF MLP)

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

与原始NeRF相比,它包含两个深度为8的MLP主干),这个模型很小,但足以展示架构.

### 第4步:沿光线进行体染 (第4步:沿光线进行体染)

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

一条光线、64个采样点,合成一个RGB像素和一个深度值.

## 实际使用(使用它)

实际工作可使用:

- `nerfstudio`现在的NeRF/即时NGP/高斯的参考库,提供命令行与网页查看器.
- `pytorch3d`微染、点云工具和网格操作──
- `open3d`处理,配准和可视化.

部署中,三维高斯基本取代了纯 NeRF,因为它的传播速度快100倍,重建质量相当.

## 交付成果(发送它)

本课产出:

- `outputs/prompt-3d-task-router.md`根据任务与输入数据选择合适三维表示:
- `outputs/skill-point-cloud-loader.md`:为 .ply / .pcd / .xyz 文件编写 PyTorch `Dataset`实际上,这些技能是为了实现统一,集中化和点采样.

## 练习(练习)

1. **（简单）**展示PointNet的置换不变性:将同一点云运行两次,其中一次打乱点的顺序――验证除浮点误差外,输出完全相同――
2. **（中等）**实现最小光源函数,给定相机内参与位姿,为 H x W 图像的每个像素产生光源点和方向.
3. **（困难）**使用彩色立方形染色视图的合成数据集训练TinyNeRF,数据由可微染或简单光线追踪器生成.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [PointNet（Qi 等，2017）](https://arxiv.org/abs/1612.00593)具有置换不变性的分类器
- [NeRF（Mildenhall 等，2020）](https://arxiv.org/abs/2003.08934)将照片三维重建转化为神经网络问题论文
- [Instant-NGP（Müller 等，2022）](https://arxiv.org/abs/2201.05989), , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,
- [三维高斯泼溅（Kerbl 等，2023）](https://arxiv.org/abs/2308.04079)在生产环境中取代NeRF的架构
