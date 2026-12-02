# 单目深度与几何估计 (Tương toán độ sâu đơn và hình học)

> Hình độ sâu là hình ảnh một đường, mỗi hình ảnh biểu hiện khoảng cách của camera. Trong quá khứ, không có hình ảnh trực tiếp hoặc radar laser.

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 17 课（自监督视觉）、阶段 4 第 07 课（U-Net）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分相对深度与度量深度, chỉ ra các mô hình sản xuất
- Sử dụng dựa trên DINOv2 骨干网络  Độ sâu bất cứ điều gì V3, không cần thiết để xác định hoặc dự đoán độ sâu của bất kỳ hình ảnh đơn 张
- Giải thích tại sao hình ảnh đơn có thể hỗ trợ ước tính độ sâu đơn, bao gồm cả đường dẫn qua đường dẫn, độ hình dạng và kinh nghiệm trước khi học, cũng như nội dung không thể phục hồi, bao gồm cả quy mô tuyệt đối và hình học bị che phủ
- Thông qua hình ảnh sâu và ống kính trong cơ quan, sẽ nâng cấp kiểm tra hai chiều lên ba điểm

## 问题(Vấn đề)

Độ sâu là một hệ thống không có tầm nhìn của máy tính hai chiều. Với RGB, bạn biết mọi thứ xuất hiện ở vị trí nào trên hình ảnh, nhưng không biết có bao nhiêu.

单目深度估计 (单目深度估计) 单目深度估计 (单目深度估计), tức từ单 RGB 预测深度,过去输出模糊且不可靠. Đến năm 2026, các bộ lập trình dự kiến lớn đã thay đổi điều này: Depth Anything V3 sử dụng kết结的 DINOv2 骨干网络,生成能泛化到室内、室外、医疗和卫星领域的深度图.

Độ sâu cũng là một cầu nối giữa kiểm tra hai chiều và hiểu biết ba chiều: sẽ làm cho hình ảnh của khung kiểm tra nhân bằng độ sâu, để có thể nâng cao các đối tượng hai chiều lên ba điểm.

## 核心概念 (Phái niệm)

### 相对深度与度度深度 (Tình tương đối với độ sâu mét)

- **相对深度（Relative Depth）**Có thứ tự nhưng không có đơn vị thực tế`z`Giá trị A so với B gần, nhưng tỷ lệ khoảng cách không xác định.
- **度量深度（Metric Depth）**: Em chỉ ra khoảng cách tuyệt đối của máy ảnh, yêu cầu mô hình học được mối quan hệ thống giữa đường dẫn hình ảnh và khoảng cách thực.

MiDaS、Đường độ bất cứ thứ gì V3 和 Marigold 生成相对深度──ZoeDepth、UniDepth 和 Metric3D 生成度量深度──度模型对相机内参敏感,相对模型则不是──

### 编码器解码器模式(Phương thức mã hóa-bẻ decoder)

```mermaid
flowchart LR
    IMG["图像 (H x W x 3)"] --> ENC["冻结 ViT 编码器<br/>(DINOv2 / DINOv3)"]
    ENC --> FEATS["密集特征<br/>(H/14, W/14, d)"]
    FEATS --> DEC["深度解码器<br/>（卷积上采样器，<br/>DPT 风格）"]
    DEC --> DEPTH["深度图<br/>(H, W, 1)"]

    style ENC fill:#dbeafe,stroke:#2563eb
    style DEC fill:#fef3c7,stroke:#d97706
    style DEPTH fill:#dcfce7,stroke:#16a34a
```

Độ sâu bất cứ điều gì V3 结编码器,仅训密预测 Transformer(Density Prediction Transformer,DPT)风格解码器──编码器提供丰富特征,解码器将插值回图像分辨率并回归深度──

### Tại sao một bức ảnh đơn lẻ cũng có thể tạo ra độ sâu (Why a single image produces depth at all)

Các hình ảnh hai chiều chứa nhiều chỉ dẫn liên quan đến độ sâu:

- **透视（Perspective）**: 3 chiều trong đường平行线在二维中会聚──
- **纹理梯度（Texture Gradient）**: xa trên bề mặt纹理更小,更密.
- **遮挡顺序（Occlusion Order）**: gần đối tượng 遮远 đối tượng
- **大小恒常性（Size Constancy）**: xe hơi, người, vật thể đã biết cung cấp các thước đo gần như.
- **大气透视（Atmospheric Perspective）**Trong phòng bên ngoài, đối tượng xuất hiện rõ hơn, hơn màu xanh dương.

Trong hàng tỷ hình ảnh được đào tạo, ViT sẽ kết hợp các đường dẫn này. Có đầy đủ dữ liệu và mạng lưới xương rồng mạnh mẽ, ngay cả khi không có giám sát rõ ràng, độ sâu đơn lẻ cũng có thể đạt được tỷ lệ chính xác hợp lý.

### 单目深度无法做到什么 (Điều mà độ sâu đơn phương không thể làm)

- Khôi phục trong trường hợp không có vật thể được biết đến trong không gian hoặc cảnh**绝对度量尺度（Absolute Metric Scale）**网络能预测 杯距离是子的两倍,不知道杯在1米还是10米外
-  Khôi phục**被遮挡几何（Occluded Geometry）**Không nhìn thấy mặt ghế, không thể tin cậy đoán.
- 处理**完全无纹理或反光表面（Untextured / Reflective Surfaces）**Ví dụ như gương, kính, tường, kết nối.

### 2026 年的 Depth Anything V3 ((Đâu sâu bất cứ điều gì V3 vào năm 2026)

- Sử dụng bình thường DINOv2 ViT-L/14 作为结编码器──
- Sử dụng DPT 解码器
- Trong các hình ảnh từ nhiều nguồn, không cần phải giám sát độ sâu rõ ràng ngoài sự phù hợp của độ sáng.
- Từ**任意数量的视觉输入预测空间一致的几何，无论是否已知相机位姿**
- Trong một góc độ sâu, bất kỳ quan điểm nào, hình ảnh và hình ảnh ảnh định vị được đánh giá đạt được mức độ tiên tiến nhất.

Đây là mô hình có thể được kết nối trực tiếp khi cần độ sâu vào năm 2026

### Marigold: dùng mở rộng ước tính độ sâu

Marigold(Ke 等,CVPR 2024) sẽ định giá độ sâu để xây dựng lại điều kiện để hình ảnh mở rộng, điều kiện là RGB, mục tiêu là hình ảnh độ sâu. Nó được đào tạo trước đó với Stable Diffusion 2 U-Net cho mạng lưới xương, sản xuất hình ảnh độ sâu của đối tượng biên giới ngoài rõ ràng.

### 内参与针孔相机(Tầm nội tâm và máy ảnh lỗ vít)

Để sâu hơn`d`                 `(u, v)`提升为相机坐标系中的三维点 `(X, Y, Z)`- Có thể là:

```math
\begin{aligned}
f_x, f_y, c_x, c_y &= \text{camera intrinsics} \\
X &= (u - c_x) \cdot d / f_x \\
Y &= (v - c_y) \cdot d / f_y \\
Z &= d
\end{aligned}
```

Nội dung từ định dạng tập tin hình ảnh có thể trao đổi (Exchangeable Image File Format, EXIF) (元数据、标定图案或单目内参估计器, ví dụ như Perspective Fields、UniDepth。没有内参时,也可假设 6070° 视场角, Field of View,FOV)并将主点设在图像中心来染点云──可用于可视化,但不适合测量──

### 评估(Học xét)

Hai tiêu chuẩn chỉ số:

- **绝对相对误差（Absolute Relative Error，AbsRel）**- Có thể là:`mean(|d_pred - d_gt| / d_gt)`, càng thấp càng tốt, mô hình sản xuất thường là 0.050.1
- **delta < 1.25（阈值准确率（Threshold Accuracy））**:满足 `max(d_pred/d_gt, d_gt/d_pred) < 1.25`Ưu điểm của hình ảnh, càng cao càng tốt, SOTA  vượt quá 0,9 ⋅

Đối với độ sâu tương đối với độ sâu bất cứ điều gì V3  MiDaS), đánh giá sử dụng hai chỉ số này với các phương pháp đo lường và chuyển biến không thay đổi.

```figure
depth-sweep
```

## 动手构建(Xây dựng nó)

### 第 1 步:深度指标(Bước 1: Métric độ)

```python
import torch

def abs_rel_error(pred, target, mask=None):
    if mask is not None:
        pred = pred[mask]
        target = target[mask]
    return (torch.abs(pred - target) / target.clamp(min=1e-6)).mean().item()


def delta_accuracy(pred, target, threshold=1.25, mask=None):
    if mask is not None:
        pred = pred[mask]
        target = target[mask]
    ratio = torch.maximum(pred / target.clamp(min=1e-6), target / pred.clamp(min=1e-6))
    return (ratio < threshold).float().mean().item()
```

评估前始终屏蔽无效深度像素, bao gồm零值、非数(NaN) 和和值──

### 第 2 步:尺度与偏移对齐 (Phase 2: Lớp nối quy mô và chuyển động)

Đối với mô hình độ sâu tương đối, chỉ số tính toán trước tiên sẽ dự đoán với giá trị thực đối với nhau.`a * pred + b = target` tiến hành tối thiểu 2乘拟合:

```python
def align_scale_shift(pred, target, mask=None):
    if mask is not None:
        p = pred[mask]
        t = target[mask]
    else:
        p = pred.flatten()
        t = target.flatten()
    A = torch.stack([p, torch.ones_like(p)], dim=1)
    coeffs, *_ = torch.linalg.lstsq(A, t.unsqueeze(-1))
    a, b = coeffs[:2, 0]
    return a * pred + b
```

评估 MiDaS / Depth Bất cứ điều gì 时,先运行 `align_scale_shift`,再运行 `abs_rel_error`

### 第 3 步:将深度提升为点云(Bước 3: nâng độ sâu lên một đám mây điểm)

```python
import numpy as np

def depth_to_point_cloud(depth, intrinsics):
    H, W = depth.shape
    fx, fy, cx, cy = intrinsics
    v, u = np.meshgrid(np.arange(H), np.arange(W), indexing="ij")
    z = depth
    x = (u - cx) * z / fx
    y = (v - cy) * z / fy
    return np.stack([x, y, z], axis=-1)


depth = np.random.uniform(0.5, 4.0, (240, 320))
intr = (320.0, 320.0, 160.0, 120.0)
pc = depth_to_point_cloud(depth, intr)
print(f"point cloud shape: {pc.shape}  (H, W, 3)")
```

Một hàm có thể phục vụ các ứng dụng nâng cao khác nhau.`.ply`, dùng MeshLab hoặc CloudCompare 打开。

### 第 4 步:用合成深度场景做冒烟测试(Bước 4: Kiểm tra khói với một cảnh sâu tổng hợp)

```python
def synthetic_depth(size=96):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    # Floor: linear gradient from near (top) to far (bottom)
    depth = 1.0 + (yy / size) * 4.0
    # Box in the middle: closer
    mask = (np.abs(xx - size / 2) < size / 6) & (np.abs(yy - size * 0.6) < size / 6)
    depth[mask] = 2.0
    return depth.astype(np.float32)


gt = torch.from_numpy(synthetic_depth(96))
pred = gt + 0.3 * torch.randn_like(gt)  # simulated prediction
aligned = align_scale_shift(pred, gt)
print(f"before align  absRel = {abs_rel_error(pred, gt):.3f}")
print(f"after align   absRel = {abs_rel_error(aligned, gt):.3f}")
```

### 步骤 5:Thực thẳm bất cứ điều gì V2 用法(参考)

```python
import numpy as np
from transformers import pipeline
from PIL import Image

pipe = pipeline(task="depth-estimation", model="depth-anything/Depth-Anything-V2-Large-hf")

image = Image.open("street.jpg").convert("RGB")
out = pipe(image)
depth_np = np.array(out["depth"])
```

Chỉ cần đi thôi.`out["depth"]`Đây là hình ảnh PIL 灰度, cần chuyển thành NumPy 数组后再进行数学运算.`depth_anything_3`包:`DepthAnything3.from_pretrained("depth-anything/DA3MONO-LARGE")`Lưu ý về mô hình sâu đơn`model.inference(images).depth`返回形状为 `[N, H, W]`                                                                                                                                                                                                                                                              

## 实际应用( Sử dụng nó)

- **Depth Anything V3**(Meta AI / ByteDance,20242026): tương đối với quy trình định sâu, sản xuất tốc độ nhanh nhất ViT-lớn 骨干网络模型──
- **Marigold**(ETH,2024): 视觉质量最高,推理较慢.
- **UniDepth**(ETH,2024): đồng thời ước tính độ sâu của thước đo với các pha cơ trong参.
- **ZoeDepth**(Intel,2023): mô hình độ sâu, cũ hơn nhưng vẫn đáng tin cậy.
- **MiDaS v3.1**: sớm hơn nhưng ổn định, là tốt so với cơ sở.

典型集成模式:

1. 接收 RGB ──
2. Mô hình độ sâu tạo ra hình ảnh độ sâu.
3. 检测器生成边界框──
4. 通过深度将边界框中心升升至三维;若有点云则合并──
5. 下游应用:AR 遮、路径规划、对象尺寸估计、替代立体视觉──

Đối với sử dụng thực thời gian, Int8  định lượng Độ sâu bất cứ điều gì V2 nhỏ trong tiêu thụ cấp GPU trên 518x518 phân giải xuống có thể đạt được khoảng mỗi giây 30 ──

## 交付产物(Ship It)

本课产 出:

- `outputs/prompt-depth-model-picker.md`Theo độ chậm, độ đo hoặc so với nhu cầu độ sâu và kiểu cảnh, chọn độ sâu bất cứ điều gì V3、Marigold、UniDepth hoặc MiDaS。
- `outputs/skill-depth-to-pointcloud.md`Từ kỹ năng xây dựng điểm sâu, xử lý đúng trong`.ply`

## 练习(Các bài tập)

1. **（简单）**Trong bất kỳ 10 张桌面照片运行 Depth Anything V2── sẽ lưu sâu cho độ xám PNG 并 kiểm tra, tìm ra một dự đoán độ sâu trông sai đối tượng, giải thích đơn chỉ dẫn tại sao không hiệu quả──
2. **（中等）**给定 RGB với độ sâu bất cứ điều gì V2 của độ sâu,提升为点云并使用 `open3d`染── so sánh hai cảnh trong và ngoài phòng, ghi lại có gì đáng tin cậy hơn──
3. **（困难）**拍摄5 đối với hình ảnh thay đổi vị trí của vật thể chỉ có thể biết, ví dụ: chai hướng về máy ảnh gần 30 cm.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 单目深度（Monocular Depth） | “单图深度” | 从一帧 RGB 估计深度，无需立体视觉或 LiDAR |
| 相对深度（Relative Depth） | “有序深度” | 有顺序但没有现实单位的 z 值 |
| 度量深度（Metric Depth） | “绝对距离” | 以米表示的深度，需要标定或接受度量监督训练的模型 |
| 绝对相对误差（Absolute Relative Error，AbsRel） | “绝对相对误差” | $\lvert d_{\text{pred}} - d_{\text{gt}} \rvert / d_{\text{gt}}$ 的均值，标准深度指标 |
| 阈值准确率（Delta Accuracy） | “delta < 1.25” | 预测与真值差距在 25% 以内的像素比例 |
| 针孔相机（Pinhole Camera） | “fx, fy, cx, cy” | 将 (u, v, d) 提升为 (X, Y, Z) 的相机模型 |
| 密集预测 Transformer（Dense Prediction Transformer，DPT） | “密集预测 Transformer” | 冻结 ViT 编码器之上的卷积解码器，用于深度估计 |
| DINOv2 骨干网络（DINOv2 Backbone） | “有效的原因” | 无需深度标签就能跨领域泛化的自监督特征 |

## 延伸阅读(Vì tiếp tục đọc)

- [Depth Anything V3 论文页面](https://depth-anything.github.io/): sử dụng DINOv2 编码器 của SOTA 单目深度
- [Marigold（Ke 等，CVPR 2024）](https://marigoldmonodepth.github.io/): dựa trên ước tính độ sâu của sự lan rộng
- [UniDepth（Piccinelli 等，2024）](https://arxiv.org/abs/2403.18913):带内参的度度深度
- [MiDaS v3.1（Intel ISL）](https://github.com/isl-org/MiDaS): Classic tương đối sâu
- [DINOv3 博客文章（Meta）](https://ai.meta.com/blog/dinov3-self-supervised-vision-model/): tăng độ chính xác tỷ lệ
