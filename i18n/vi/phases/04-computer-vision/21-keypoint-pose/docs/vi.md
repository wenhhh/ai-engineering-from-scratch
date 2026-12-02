# 关键点检测与姿态估计 (Đánh giá và đánh giá vị trí)

> 姿态 là một nhóm có序关键点──关键点检测器 là热图归归器── còn lại là tổ chức và quản lý──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 4 第 07 课（U-Net）
**Time:** 约 45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sự phân biệt giữa việc đánh giá thái độ ở phía trên và phía dưới, mô tả các tình huống thích hợp của riêng mình
- Với mỗi điểm quan trọng một cao hơn phân bố mục tiêu, quay lại K 个关键点热图, và đưa ra quan điểm
- 解释部件亲和场(Part Affinity Fields,PAFs), cũng như từ dưới lên dòng nước như thế nào sẽ quan trọng điểm关联为例
- Sử dụng MediaPipe Pose hoặc MMPose  để thực hiện sản xuất

## 问题(Vấn đề)

关键点任务 có nhiều名称: 的人体姿态,17 个身体关节; 面部标志点,68 hoặc 478 个点; 手部,21 个点; động vật姿态、机器人目标姿态、医学解剖标志点──它们结构 giống nhau:检测物体上的 K 个离散点,输出其 (x, y) 坐标──

姿态估计 (Pose estimation) là động tác nắm bắt, vận động ứng dụng, phân tích thể thao, kiểm soát động thái, động tác, thực tế tăng cường.

工程问题取决于规模――单张图像、单人姿势是一个20毫秒级的问题――在人群中每秒30估计多人姿势,则是需要不同的结构的另一个问题――

## 概念(The Concept)

### 自顶向下与自底上 (từ trên xuống xuống xuống xuống)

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

- **自顶向下（Top-down）**:先检测人,再对每个人剪图运行关键点模型――准确率最高,成本随人数线性增长――
- **自底向上（Bottom-up）**Một lần trước và tiếp theo, mọi thứ đều được phân phối.

Cách tự đứng lên xuống HRNet、ViTPose trong tỷ lệ xác thực; Cách tự đứng lên dưới OpenPose、HigherHRNet trong tỷ lệ nồng độ của tình huống đông người.

### 热图回归(Hotmap regression)

Không quay lại trực tiếp`(x, y)`, nhưng cho mỗi điểm quan trọng`H x W`热图(Heatmap), đỉnh cao của nó ở trung tâm thực sự.

```math
\text{target}[k, y, x] = \exp\left(-\frac{(x - \mathit{cx}_k)^2 + (y - \mathit{cy}_k)^2}{2 \sigma^2}\right)
```

推理时, mỗi张热图的最大值索引(Argmax) là vị trí quan trọng của dự đoán.

热图为何优于直接归归: cấu trúc không gian của mạng, tức là hình ảnh tích lũy, với không gian xuất phát tự nhiên đối với tất cả.

### 亚像素定位(Phục bộ định vị sub-pixel)

Argmax  đưa ra số tích hợp. Để đạt được độ chính xác của hình ảnh, sử dụng vị trí giá trị tối đa có thể và các đường polygon phù hợp bên cạnh để làm chi tiết, hoặc sử dụng như trong mã `dx = 0.25 * (heatmap[y, x+1] - heatmap[y, x-1])`Chuyển hướng cao hơn`dy`Cùng nhau)

### 部件亲和场(Phần Các lĩnh vực liên kết, PAFs)

Đây là OpenPose  thực hiện các kỹ thuật liên kết từ dưới lên lên. Đối với mỗi điểm quan trọng liên kết, ví dụ như vai trái đến vai trái, dự đoán hai đường dẫn, mã hóa từ một điểm chỉ đến một điểm khác.

```
对每个连接（肢体）：
  PAF 通道：2（单位向量 x, y）
  线积分：对采样点的 (PAF . line_direction) 求和
  积分越高 = 匹配越强
```

方法简洁, không cần cắt từng người, có thể mở rộng đến quy mô của bất kỳ nhóm người nào.

### COCO 关键点(COCO điểm khóa)

标准人体姿态数据集, mỗi người 17 个关键点,以正确关键点百分比 (%) % of Correct Keypoints,PCK) với mục tiêu (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  (→ )  ()  ()  ()  ()  () )  ( () )  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ( ()  ()  ()  ()  () () () () () () () () () () ( () () () () () () () () () () ( () () () () () () ( () () () () () () () () () (

### Hai chiều với ba chiều (với 2D vs 3D)

- **二维姿态（2D pose）**: hình ảnh坐标, đã đạt được chất lượng sản xuất, ví dụ MediaPipe、HRNet、ViTPose。
- **三维姿态（3D pose）**:World或相机坐标, vẫn còn hoạt động nghiên cứu hướng.
  - Với một bộ cảm nhận đa tầng nhỏ (Multilayer Perceptron, MLP) sẽ nâng cấp dự đoán thành 3 chiều, ví dụ như VideoPose3D.
  - Từ hình ảnh trực tiếp trở lại三维, ví dụ PyMAF、MHFormer。
  - Sử dụng nhiều phương diện thiết bị lấy giá trị thực, ví dụ CMU Panoptic.

```figure
cv3-pose-heatmap
```

## 动手构建(Xây dựng nó)

### 第 1 步:高斯热图目标(Bước 1: Mục tiêu bản đồ nhiệt Gaussian)

```python
import numpy as np
import torch

def gaussian_heatmap(size, cx, cy, sigma=2.0):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    return np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * sigma ** 2)).astype(np.float32)

hm = gaussian_heatmap(64, 32, 32, sigma=2.0)
print(f"peak: {hm.max():.3f} at ({hm.argmax() % 64}, {hm.argmax() // 64})")
```

Để đạt được mục tiêu đầy đủ, hãy xếp các điểm quan trọng trên đường dẫn.

### 第 2 步:微型关键点头(Bước 2: Đầu phím nhỏ)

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

输入为 `(N, 3, H, W)`, xuất khẩu`(N, K, H, W)`                                                                                                                                                                                                                                                              

### 第 3 步:推理,提取关键点坐标(Bước 3: Thuyết định  trích xuất các tọa độ điểm khóa)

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

推理时一行即可── để tiến hành phân tích hình ảnh, có thể lắp đặt giá trị xung quanh ở vị trí giá trị tối đa──

### 第 4 步:合成关键点数据集(Step 4: Bộ dữ liệu điểm chính tổng hợp)

很简单: trên tấm tranh màu trắng vẽ bốn điểm, học dự đoán chúng.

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

### 第 5 步: huấn luyện (Phase 5: huấn luyện)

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

## 实际使用(Tận dụng nó)

- **MediaPipe Pose**: Google của sản xuất hình thái ước tính, cung cấp WebGL với di động vận hành, chậm hơn 10 millimeter giây.
- **MMPose**(OpenMMLab): toàn diện nghiên cứu, cung cấp các loại hiện tại tốt nhất của nghệ thuật, SOTA) cấu trúc và dự kiến đào tạo quyền trọng lượng.
- **YOLOv8-pose**Định hướng truyền thông: đơn giản
- **transformers HumanDPT / PoseAnything**:较新视觉语言方法,支持开放词汇姿态,即任意物体、任意关键点集合──

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-pose-stack-picker.md`Theo sự cố của người dân và nhu cầu, chọn MediaPipe / YOLOv8-pose / HRNet / ViTPose
- `outputs/skill-heatmap-to-coords.md`: viết các kỹ năng của các chương trình chuyển đổi hình ảnh chuyển thể sử dụng các mô hình hình tư thế sản xuất

## 练习(Các bài tập)

1. **（简单）**Trong tập hợp bốn điểm dữ liệu tập luyện mô hình điểm quan trọng nhỏ. Báo cáo 200 bước sau dự đoán điểm quan trọng trung bình L2  sai lầm giữa giá trị thực.
2. **（中等）**增加亚像素细化: cho vị trí có giá trị tối đa nhất, sử dụng các hình ảnh gần nhau phân biệt dọc theo x、y 拟合一维抛物线──报告对整数 argmax 的准确率增益──
3. **（困难）**Xây dựng bộ dữ liệu tổng hợp hai người, mỗi hình ảnh hiển thị hai trường hợp mô hình bốn điểm quan trọng, huấn luyện với dòng chảy tự động trên PAF, dự đoán từng điểm quan trọng thuộc về trường hợp nào, và đánh giá OKS。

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

## 延伸阅读(Vì tiếp tục đọc)

- [OpenPose（Cao 等，2017）](https://arxiv.org/abs/1812.08008)Sử dụng phương pháp tự do tăng lên của PAF, vẫn là cách giải thích tốt nhất cho phương pháp này
- [HRNet（Sun 等，2019）](https://arxiv.org/abs/1902.09212): tự trên xuống dựa trên cấu trúc
- [ViTPose（Xu 等，2022）](https://arxiv.org/abs/2204.12484): Trong một số cơ sở, đạt được mức độ tốt nhất hiện tại
- [MediaPipe Pose](https://developers.google.com/mediapipe/solutions/vision/pose_landmarker): sản xuất thực tế thời gian hiện tượng ước tính, 2026 năm nhanh nhất đã triển khai công nghệ
