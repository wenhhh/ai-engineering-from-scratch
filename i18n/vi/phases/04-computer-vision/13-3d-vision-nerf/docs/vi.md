# 三维视觉:点云与神经辐射场(3D Vision  Point Clouds & NeRFs)

> Trí hình ảnh có hai dạng: điểm mây là đầu ra ban đầu của cảm biến; trường bức xạ thần kinh là trường học được học tập.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 1 第 12 课（张量运算）
**Time:** 约 45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分显式三维表示 (点云、网格、体素) với隐式三维表示 (有符号距离场、神经辐射场), hiểu các tình huống thích hợp của riêng mình
- Nghĩ kỹ thuật đối tượng hàm của PointNet, giải thích làm thế nào nó làm cho mạng thần kinh đối với các tập hợp điểm không có trật tự có tính không thay đổi
- Theo dõi quá trình tiến về phía trước của trường phát xạ thần kinh: ánh sáng chiếu, nhiễm sắc thể, định vị mã hóa, mật độ và màu sắc đầu ra của nhiều tầng cảm nhận
- Sử dụng `nerfstudio`Hoặc`instant-ngp`, từ một số hình ảnh hình ảnh nhỏ để thực hiện dựa trên mô hình huấn luyện trước

## 问题(Vấn đề)

相机产生二维图像──激光雷达(Light Detection and Ranging,LIDAR)产生一组无序三维点──运动恢复结构(Struktur from Motion)流水线产生稀疏三维关键点云──神经辐射场(Neural Radiance Field,NeRF) từ少量带位姿图像重建完整三维场景──这些都属于视觉,却都不需要像卷积神经网络(Convolutional Neural Network,CNN) 所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所

Vì vậy, hình ảnh 3 chiều rất quan trọng, bởi vì hầu hết các nhiệm vụ của máy tính có giá trị cao đều hoạt động trong 3 không gian: nắm bắt, tránh, dẫn đường, tăng cường thực tế, và các kỹ sư hình ảnh 2 chiều chỉ hiểu được những lĩnh vực phát triển nhanh nhất, bao gồm AR / thực tế ảo, VR, nội dung, máy tính, công nghệ tự lái, cũng như NeRF trong bất động sản hoặc xây dựng.

两类表示因不同原因占主导地位──点云是传感器直接提供的数据;NeRF 及其后续方法(三维高斯、神经有符号距离场) 则是让神经网络学习场景后得到的表示──

## 概念(The Concept)

### 点云(Thủy điểm)

Đúng là $\mathbb{R}^3$Trung $N$个点构成的无序集合, mỗi điểm cũng có thể có đặc điểm, ví dụ như màu, cường độ, quy mô.

```
cloud = [
  (x1, y1, z1, r1, g1, b1),
  (x2, y2, z2, r2, g2, b2),
  ...
  (xN, yN, zN, rN, gN, bN),
]
```

Không có mạng lưới, cũng không có mối quan hệ kết nối.

- **置换不变性（Permutation invariance）**: Output không thể phụ thuộc vào thứ tự.
- **可变点数 N（Variable N）**Một mô hình phải xử lý các điểm khác nhau.

PointNet ((Qi 等,2017) đã giải quyết hai vấn đề bằng một cách suy nghĩ: đối với mỗi điểm ứng dụng chia sẻ các bộ cảm nhận đa tầng của Perceptron, MLP), sử dụng lại đối với hàm hàm (最大池化) tập hợp. Kết quả là một khối lượng xích thước cố định không liên quan đến thứ tự.

```math
f(P) = \max_{p \in P} \mathop{\mathrm{MLP}}(p)
```

Đây là toàn bộ lõi của PointNet. Các biến thể sâu hơn, chẳng hạn như PointNet++、Point Transformer, đã tăng sự phân loại và tập hợp địa phương, nhưng các kỹ thuật hàm đối với vẫn không thay đổi.

### PointNet 架构(Khảo trình kiến trúc PointNet)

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

 chia sẻ MLP biểu hiện cùng một MLP  độc lập xử lý mỗi điểm。 để tăng hiệu quả, có thể thực hiện 1x1 卷积 dọc theo kích thước điểm。

### 神经辐射场(Nơ-ron X quang trường, NeRFs)

NeRF(Mildenhall 等,2020) đề xuất 能否 từ N 张照片重建三维场景,并使用一个本身就是场景的神经网络回答──网络将`(x, y, z, viewing_direction)`映射为`(density, colour)`染新视角 là một vòng tròn chiếu ánh sáng của mạng.

```
NeRF MLP:  (x, y, z, theta, phi) -> (sigma, r, g, b)

渲染新视角的像素 (u, v)：
  1. 从相机经过像素 (u, v) 投射一条光线
  2. 沿光线在距离 t_1, t_2, ..., t_N 处采样
  3. 在每个点查询 MLP
  4. 按 (1 - exp(-sigma * dt)) 加权合成颜色
  5. 总和即渲染像素的颜色
```

损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损数 损失函数 损数 损失函数 损数 损数 损失函数 损数 损失函数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数

### NeRF 中的位置编码(Nhệp mã vị trí trong NeRF)

直接输入 `(x, y, z)`MLP thông thường không thể biểu thị chi tiết频 cao, vì MLP trên tần số chuyển sang频 thấp. NeRF trong đầu vào MLP trước, sẽ mã hóa mỗi tập hợp thành 里叶特征 (Feature Fourier) để giải quyết vấn đề này:

```math
\gamma(p) = \left(\sin(2^0 \pi p), \cos(2^0 \pi p), \sin(2^1 \pi p), \cos(2^1 \pi p), \ldots\right)
```

最多使用 $L=10$个频率级别―― đây là cùng một kỹ năng xử lý vị trí của Transformer, cũng sẽ xuất hiện một lần nữa trong điều kiện thời gian của mô hình phổ biến (第十课)―― thiếu nó, kết quả của NeRF sẽ bị mờ.

### 体染(Vô hình hóa khối lượng)

```math
\begin{aligned}
C(r) &= \sum_i T_i \left(1 - \exp(-\sigma_i \delta_i)\right) c_i \\[4pt]
T_i &= \exp\left(-\sum_{j<i} \sigma_j \delta_j\right) \\
\delta_i &= t_{i+1} - t_i
\end{aligned}
```

`T_i`là tỷ lệ thông qua của truyền), cho thấy có nhiều ánh sáng đến điểm $i$`(1 - exp(-sigma_i * delta_i))`Ừ $i$ng không minh bạch.`c_i`Đơn màu. Cuối cùng, hình ảnh là sự gia tăng của ánh sáng.

### Phương pháp tiếp theo của NeRF (NefRF)

纯 NeRF 训练缓慢,需要几小时; 染染也慢,每张图像需要几秒――后续演进如下:

- **Instant-NGP**(2022): dùng Hash-grid Encoding để thay thế MLP's position input,数秒内训练完成──
- **Mip-NeRF 360**: xử lý không giới hạn cảnh quan và chống ︎
- **三维高斯泼溅（3D Gaussian Splatting）**(2023): dùng hàng triệu 3D thay thế khối lượng, vài phút trong tập luyện, thực thời gian, là hiện tại sản xuất tiêu chuẩn.

Năm 2026 hầu hết các sản phẩm NeRF thực tế được sử dụng thực tế là 3D, nhưng khung hiểu vẫn là NeRF.

### 数据集与基准(Dữ liệu và tiêu chuẩn)

- **ShapeNet**:将三维计算机辅助设计 (CAD) mô hình
- **ScanNet**: dùng để phân chia thực tế trong phòng quét
- **KITTI**: dùng cho tự lái trong phòng ngoài
- **NeRF Synthetic**- **Blended MVS**: được sử dụng trong việc tạo hình ảnh
- **Mip-NeRF 360**Số liệu: 无界真实场景──

```figure
nerf-rays
```

## 动手构建(Xây dựng nó)

### 第 1 步:PointNet 分类器(Step 1: PointNet phân loại)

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

Khoảng 1.6M tham số, mỗi điểm xử lý 1.024 điểm.

### 第 2 步:位置编码(Step 2: Mã hóa vị trí)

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

- Đúng rồi.`2^l * pi`, dần dần tăng tần suất.

### 第 3 步:微型 NeRF MLP(Step 3: Tiny NeRF MLP)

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

So với NeRF ban đầu, nó có hai MLP có độ sâu 8), mô hình này rất nhỏ, nhưng đủ để thể hiện cấu trúc.

### 第 4 步:沿光线进行体染(Bước 4: Phân tích quy mô dọc theo một tia)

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

Một ánh sáng ∼ 64 điểm chụp, cùng trở thành một hình ảnh RGB và một giá trị độ sâu.

## 实际使用(Tận dụng nó)

实际工作可使用:

- `nerfstudio`(Tancik 等): 当前 NeRF / Instant-NGP / 高斯 的参考库,提供命令行与网页查看器──
- `pytorch3d`(Meta): 可微染、点云工具和网格操作。
- `open3d`:点云处理、配准和可视化。

Trong khi đó, NRF đã thay thế hoàn toàn bởi vì nó phát triển nhanh hơn 100 lần, và chất lượng xây dựng lại tương đương.

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-3d-task-router.md`Theo nhiệm vụ và nhập dữ liệu chọn thích hợp (từ:
- `outputs/skill-point-cloud-loader.md`:为 .ply / .pcd / .xyz 文件编写 PyTorch `Dataset`Các kỹ năng, thực hiện đúng sự tập trung và lấy điểm

## 练习(Các bài tập)

1. **（简单）**展示 PointNet 的置换不变性:将同一点云运行两次,其中一次打乱点的顺序――验证除浮点误差外,输出完全相同――
2. **（中等）**Thực hiện hàm tạo ánh sáng tối thiểu, được cho một vị trí tham gia trong một máy ảnh, cho mỗi hình ảnh tạo ra ánh sáng tại điểm và hướng của H x W hình ảnh.
3. **（困难）**Sử dụng hình ảnh màu sắc hình chữ cái 染                                                                                                                                                                                                                                                         

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [PointNet（Qi 等，2017）](https://arxiv.org/abs/1612.00593): có phân loại không thay đổi tình dục
- [NeRF（Mildenhall 等，2020）](https://arxiv.org/abs/2003.08934):将照片三维重建转化为 神经网络问题论文
- [Instant-NGP（Müller 等，2022）](https://arxiv.org/abs/2201.05989):哈希网格,1000 倍加速
- [三维高斯泼溅（Kerbl 等，2023）](https://arxiv.org/abs/2308.04079): thay thế NeRF trong môi trường sản xuất
