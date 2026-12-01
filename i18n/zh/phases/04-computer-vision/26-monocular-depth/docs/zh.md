# 单目深度与几何估计 (单目深度与几何估计)

> 深度图是单通道图像,每个图像表示相机的距离.过去,没有立体视觉或激光雷达. 仅凭RGB图像预测深度曾被认为是不可能的. 到2026年,ViT编码器将增加轻量预测,将能够控制误差在真值的几百分点内.

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 17 课（自监督视觉）、阶段 4 第 07 课（U-Net）
**Time:** 约 60 分钟

## 学习目标 (学习目标)

- 区分相对于深度和度量深度,指出各生产模型
- 使用基于DINOv2 骨干网络的深度任何东西 V3,无需标记即可预测任意单张图像的深度
- 解释单张图像为什么能支持单眼深度估计,包括透视线索,纹理梯度和学习先验,以及无法恢复的内容,包括绝对尺寸和遮蔽几何
- 通过深度图和针孔相机内参,将二维检测升级为三维点

## 问题问题问题

深度是二维计算机视觉缺失的轴. 给定RGB,你知道物体在图像平面上出现在什么位置,却不知道有多远. 深度传感器,例如双眼装置,激光雷达和飞行时间.

单目深度估计 (单目深度估计),即从单 RGB 预测深度,过去输出模糊且不可靠. 到2026年,大型预训编码器改变了这一点:深度任何东西 V3 使用结的 DINOv2 骨干网络,生成能泛化到室内、室外、医疗和卫星领域的深度图.

深度也是二维检测与三维理解之间的桥梁:将检测框的像素乘以深度,就能把二维对象升级为三维点云――这是增强现实.

## 核心概念 (概念)

### 相对深度与度量深度 (相对对比对度深度)

- **相对深度（Relative Depth）**没有实体单位`z`值──像素A比像素B近,但距离比例没有定到米──
- **度量深度（Metric Depth）**模型需要学习图像线索与真实距离之间的统计关系.

度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度,度度度度度度度度度度度度度度

### 编码器解码器模式(编码器-解码器模式)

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

编码器提供丰富的特征,解码器将其插值回图像分辨率并回归深度――

### 为什么单张图像也能产生深度?

两维图像包含了许多与深度相关的单指线:

- **透视（Perspective）**两维中平行线在二维中聚聚.
- **纹理梯度（Texture Gradient）**表面纹理更小,更密.
- **遮挡顺序（Occlusion Order）**接近物体遮远处物体
- **大小恒常性（Size Constancy）**汽车,人体等已知物体提供近似尺度.
- **大气透视（Atmospheric Perspective）**室外的物体显得更,更偏蓝.

通过数十亿图像的训练,ViT会内化这些线索. 拥有充足的数据和强大骨干网络,即使没有明确的三维监督,单眼深度也可以达到合理的准确率.

### 单目深度不能做到什么?

- 在没有进入或场景中已知物体的情况下恢复**绝对度量尺度（Absolute Metric Scale）**网络能预测杯子距离是子的两倍,不知道杯子在1米或10米外.
- 恢复**被遮挡几何（Occluded Geometry）**没有人能说出.
- 处理**完全无纹理或反光表面（Untextured / Reflective Surfaces）**网络会输出看起来是合理但错误的深度.

### 2026年的深度任何东西 V3 ((2026年任何东西 V3 的深度)

- 使用普通DINOv2 ViT-L/14 作为结编码器
- 使用DPT解码器──
- 没有必要明确的深度监督,除了光度一致性之外,
- 从**任意数量的视觉输入预测空间一致的几何，无论是否已知相机位姿**,我知道.
- 在单眼深度,任意视角几何,视觉染色和相机位姿势估计上达到最先进的水平.

这是一个可以直接接入的模型,

### 金:用扩散估计深度 (金)

根据CvPR2024的预测,深度估计重构为生图扩散,条件是RGB,目标是深度图.

### 内参与针孔相机(内在和孔相机)

将深度为`d`像素`(u, v)`提升为相机坐标系中的三维点`(X, Y, Z)`其他:

```math
\begin{aligned}
f_x, f_y, c_x, c_y &= \text{camera intrinsics} \\
X &= (u - c_x) \cdot d / f_x \\
Y &= (v - c_y) \cdot d / f_y \\
Z &= d
\end{aligned}
```

内参来自可交换图像文件格式(可交换图像文件格式,EXIF)元数据、标定图案或单目内参估计器,例如视角场、UniDeepth──没有内参时,也可假设6070°视场角,视场场角,FOV)并将主点设置在图像中心来染点云──可用于可视化,但不适合测量──

### 评估

两个标准指标:

- **绝对相对误差（Absolute Relative Error，AbsRel）**其他:`mean(|d_pred - d_gt| / d_gt)`越低越好,生产模型通常为0.050.1──
- **delta < 1.25（阈值准确率（Threshold Accuracy））**满足`max(d_pred/d_gt, d_gt/d_pred) < 1.25`像素比例越高越好,SOTA 超过0.9──

对于深度 (度任何东西V3、MiDaS),评估采用这两个指标的尺度与偏移不变版本.

```figure
depth-sweep
```

## 动手构建(建造它)

### 第1步:深度指标 (步骤1:深度指标)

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

评估前始终屏蔽无效深度像素,包括零值、非数和值

### 第2步:尺度与偏移对齐 (步骤2:尺度和转移的配合)

对于相对深度模型,计算指标前先将预测与真值对齐.对齐.`a * pred + b = target`进行最小二乘拟合:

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

评估MIS/深度任何事 时,先运行 `align_scale_shift`运行`abs_rel_error`,我知道.

### 第3步:将深度提升为点云(步骤3: 提高深度到点云)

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

一个函数即可服务各种三维升级应用.`.ply`通过 MeshLab或CloudCompare 打开.

### 第4步:用合成深度场景做冒烟测试(步骤4:使用合成深度场景进行烟雾测试)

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

### 步骤5:深度任何东西 V2 用法(参考)

```python
import numpy as np
from transformers import pipeline
from PIL import Image

pipe = pipeline(task="depth-estimation", model="depth-anything/Depth-Anything-V2-Large-hf")

image = Image.open("street.jpg").convert("RGB")
out = pipe(image)
depth_np = np.array(out["depth"])
```

只有三行.`out["depth"]`是PIL 灰度图像,需要转换为NumPy 数组后再进行数学运算.`depth_anything_3`包:`DepthAnything3.from_pretrained("depth-anything/DA3MONO-LARGE")`负载对单眼深度模型,`model.inference(images).depth`返回形状为`[N, H, W]`极度数组

## 实际应用 (使用它)

- **Depth Anything V3**(Meta AI / ByteDance,20242026):相对深度默认方案,生产中速度最快的VT大型骨干网络模型──
- **Marigold**视觉质量最高,推理较慢.
- **UniDepth**气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气气
- **ZoeDepth**据报道,该报告还在"智能2023"中显示,
- **MiDaS v3.1**较早但稳定,是良好的比较基线.

典型集成模式:

1. 接收RGB ──
2. 深度模型生成深度图――
3. 检测器生成边界框──
4. 通过深度将边界框中心升级到三维;若有点云则合并.
5. 下游应用:AR 遮、路径规划、对象尺寸估计、替代立体视觉──

对于实时使用,INT8 量化深度任何V2 小在消费级GPU上,518x518分辨率下可达到每秒30──

## 交付产物(运输它)

本课产出:

- `outputs/prompt-depth-model-picker.md`根据延迟、度量或相对深度需求及场景类型,选择深度任何东西 V3、Marigold、UniDepth或 MiDaS──
- `outputs/skill-depth-to-pointcloud.md`根据图形的深度构建,`.ply`,我知道.

## 练习(练习)

1. **（简单）**在任意10张桌面照片上运行 深度任何东西 V2──将深度保存为灰度 PNG 并检查,找到一个深度预测看起来错误的对象,解释单目线索为什么失效──
2. **（中等）**给定RGB与深度任何 V2 的深度,提升为点云并使用 `open3d`染色――比较室内和室外的两个场景,记录哪个更可信――
3. **（困难）**拍摄5对已知物体位置变化的图像,例如瓶子向相机接近30厘米.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Depth Anything V3 论文页面](https://depth-anything.github.io/)使用DINOv2 编码器的 SOTA 单目深度
- [Marigold（Ke 等，CVPR 2024）](https://marigoldmonodepth.github.io/)基于扩散的深度估计
- [UniDepth（Piccinelli 等，2024）](https://arxiv.org/abs/2403.18913)带内参的度量深度
- [MiDaS v3.1（Intel ISL）](https://github.com/isl-org/MiDaS)经典相对深度基线
- [DINOv3 博客文章（Meta）](https://ai.meta.com/blog/dinov3-self-supervised-vision-model/)编码器家族:提升深度准确率
