---
id: video-3d-vision
title: 视频理解、深度估计与三维视觉
code: VD
subtitle: 采样视频帧、建模时间维度、渲染 NeRF 与高斯溅射、估计单目深度并跨帧追踪目标。
hue: 190
sources: phases/04-computer-vision/12-video-understanding, phases/04-computer-vision/13-3d-vision-nerf, phases/04-computer-vision/22-3d-gaussian-splatting, phases/04-computer-vision/26-monocular-depth, phases/04-computer-vision/27-multi-object-tracking, phases/04-computer-vision/28-world-models-video-diffusion
source_hash: c86ac84265db2ca6
---

## 视频理解模型
type: concepts
from: phases/04-computer-vision/12-video-understanding/docs/en.md

- **2D + 池化**: 逐帧过 2D CNN 后沿时间维求平均。
- **3D 卷积**: 采用 `(T, H, W)` 三维卷积核直接建模运动。
- **I3D**: 将预训练 2D 卷积核沿时间轴膨胀扩展为 3D。
- **(2+1)D**: 先做 2D 空间卷积，再接 1D 时间卷积。
- **分离注意力**: 每个块内先做时间注意力，再做空间注意力。
- **均匀采样**: 等间距取 T 帧，为 2D+池化默认方案。
- **稠密采样**: 随机截取连续时间窗，常用于 3D 卷积网络。
- **片段/视频准确率**: 分别汇报单片段准确率与多片段均值准确率。

## 3D、深度与追踪选型
type: concepts
from: phases/04-computer-vision/13-3d-vision-nerf/docs/en.md, phases/04-computer-vision/22-3d-gaussian-splatting/docs/en.md, phases/04-computer-vision/26-monocular-depth/docs/en.md, phases/04-computer-vision/27-multi-object-tracking/docs/en.md

- **NeRF**: 用一个 MLP 隐式表达场景，通常需训练数小时。
- **3DGS**: 显式三维高斯集合，仅需数分钟即可完成训练。
- **Depth Anything V3**: 基于冻结 DINOv2 的相对深度估计模型。
- **ZoeDepth**: 度量（绝对尺度）深度模型，对相机内参敏感。
- **Marigold**: 基于扩散模型的深度估计，需 10–50 步去噪。
- **ByteTrack**: 行人与车辆 30+ fps 实时追踪首选。
- **DeepSORT**: 适合严重遮挡场景，引入 ReID 外观特征。
- **SAM 3.1 Multiplex**: 适合人群等单类别高密度多目标。

## 基于检测的追踪流程
type: architecture
from: phases/04-computer-vision/27-multi-object-tracking/docs/en.md

```arch
node | frame | 1,1 | 第 t 帧 | 视频输入 | client
node | det | 2,1 | 检测器 | t 时刻检测框 | model
node | assoc | 3,1 | 匈牙利匹配 | IoU/余弦/运动 | process
node | upd | 4,1 | 更新 | 已匹配轨迹
node | prev | 1,2 | 截至 t-1 轨迹 | | store
node | kal | 2,2 | 卡尔曼预测 | 匀速运动模型 | process
node | born | 3,2 | 新建轨迹 | 未匹配检测框
node | age | 4,2 | 老化管理 | 超 N 帧未中删除
edge | frame | det |
edge | det | assoc | 检测框
edge | prev | kal |
edge | kal | assoc | 预测框
edge | assoc | upd | 匹配
edge | assoc | born | 未匹配检测
edge | assoc | age | 未匹配轨迹
```

## 核心公式
type: concepts
from: phases/04-computer-vision/13-3d-vision-nerf/docs/en.md, phases/04-computer-vision/22-3d-gaussian-splatting/docs/en.md, phases/04-computer-vision/26-monocular-depth/docs/en.md, phases/04-computer-vision/27-multi-object-tracking/docs/en.md

- **PointNet**: $f(P) = \max_{p \in P} \mathrm{MLP}(p)$，对点云排列顺序完全不变。
- **位置编码**: $\sin(2^l \pi p), \cos(2^l \pi p)$，最高展开至 $L = 10$ 级。
- **体渲染**: $C = \sum_i T_i (1 - e^{-\sigma_i \delta_i}) c_i$，其中 $T_i = e^{-\sum_{j<i} \sigma_j \delta_j}$。
- **3DGS 形状**: $\Sigma = R S S^T R^T$；屏幕投影 $\Sigma' = J W \Sigma W^T J^T$。
- **3DGS 像素**: $C = \sum_i \alpha_i T_i c_i$，其中 $T_i = \prod_{j<i} (1 - \alpha_j)$。
- **针孔反投影**: $X = (u - c_x) d / f_x$, $Y = (v - c_y) d / f_y$, $Z = d$。
- **AbsRel**: $|d_{pred} - d_{gt}| / d_{gt}$ 的均值，越低越好。
- **MOTA**: $1 - (FN + FP + \mathrm{IDSW}) / GT$。

## 采样、权重膨胀与 (2+1)D
type: annotated-code
lang: python
from: phases/04-computer-vision/12-video-understanding/docs/en.md, phases/04-computer-vision/12-video-understanding/code/main.py

```python
idx = sample_uniform(num_frames_total, T)          # 沿时长均匀抽帧
idx = sample_dense(num_frames_total, T)            # 随机截取连续时间窗
model = FramePool(num_classes=10)                  # 逐帧 ResNet-18 后沿 T 求均值
x = torch.randn(2, 8, 3, 224, 224)                 # (N, T, 3, H, W)
conv2d = nn.Conv2d(3, 64, kernel_size=3, padding=1, bias=False)
conv3d = inflate_2d_to_3d(conv2d, time_kernel=3)   # 沿时间轴复制并除以 3
c = Conv2Plus1D(3, 64)                             # 先空间卷积，后时间卷积
c(torch.randn(1, 3, 8, 56, 56))                    # 接收与 conv3d 相同的 3D 输入
```

## 渲染单条 NeRF 光线
type: annotated-code
lang: python
from: phases/04-computer-vision/13-3d-vision-nerf/docs/en.md, phases/04-computer-vision/13-3d-vision-nerf/code/main.py

```python
y = positional_encoding(x, L=10)                   # (5, 3) 升维至 (5, 60)
t_vals = torch.linspace(2.0, 6.0, N)               # 沿每条光线采样 N = 64 个点
delta = torch.cat([t_vals[1:] - t_vals[:-1], torch.full_like(t_vals[:1], 1e10)])
alpha = 1.0 - torch.exp(-sigma * delta)            # 每个采样区间的不透明度
trans = torch.cumprod(torch.cat([torch.ones_like(alpha[..., :1]), 1.0 - alpha + 1e-10], dim=-1), dim=-1)[..., :-1]
weights = alpha * trans                            # 透射率乘以不透明度得到权重
rendered = (weights.unsqueeze(-1) * rgb).sum(dim=-2)  # 积分合成最终像素颜色
depth = (weights * t_vals).sum(dim=-1)             # 光线期望深度值
```

## 深度评估指标与 3D 点云反投影
type: annotated-code
lang: python
from: phases/04-computer-vision/26-monocular-depth/docs/en.md, phases/04-computer-vision/26-monocular-depth/code/main.py

```python
aligned = align_scale_shift(pred, gt)              # 相对深度先拟合 a * pred + b 对齐
abs_rel_error(aligned, gt)                         # 生产级模型通常在 0.05–0.1
delta_accuracy(pred, target, threshold=1.25)       # SOTA 模型常达 0.9+
intr = (320.0, 320.0, 160.0, 120.0)                # 相机内参 fx, fy, cx, cy
pc = depth_to_point_cloud(depth, intr)             # 输出形状 (H, W, 3)
pipe = pipeline(task="depth-estimation", model="depth-anything/Depth-Anything-V2-Large-hf")
out = pipe(image)
depth_np = np.array(out["depth"])                  # 将 PIL 灰度深度图转为 numpy
```

## IoU 与匈牙利目标关联
type: annotated-code
lang: python
from: phases/04-computer-vision/27-multi-object-tracking/docs/en.md, phases/04-computer-vision/27-multi-object-tracking/code/main.py

```python
iou = bbox_iou(track_boxes, det_boxes)             # (tracks, detections) 交并比矩阵
cost = 1 - iou
cost[iou < self.iou_threshold] = 1e6               # 屏蔽低于阈值的弱匹配
row, col = linear_sum_assignment(cost)             # 求解最小总代价指派
for r, c in zip(row, col):
    if cost[r, c] < 1.0:
        self.tracks[r].update(det_boxes[c], frame)
self.tracks = [t for t in self.tracks if frame - t.last_frame <= self.max_age]
tracker = SimpleTracker()                          # 默认 iou_threshold=0.3, max_age=5
tracks = tracker.step(dets, f)                     # 返回 (id, bbox) 列表
```

## 命令与导出格式
type: command-table
from: phases/04-computer-vision/22-3d-gaussian-splatting/docs/en.md, phases/04-computer-vision/27-multi-object-tracking/docs/en.md

| 命令或格式 | 作用 |
|---|---|
| `pip install nerfstudio gsplat` | 安装 3DGS 训练与光栅化工具 |
| `ns-download-data example` | 下载示例三维数据集 |
| `ns-train splatfacto --data path/to/data` | 训练 3DGS，RTX 4090 上约 10–30 分钟 |
| `.ply` | 原始高斯点云，通用便携但体积最大 |
| `.splat` | 量化压缩格式 |
| `KHR_gaussian_splatting` | 跨查看器通用的 glTF 标准扩展 |
| `UsdVolParticleField3DGaussianSplat` | OpenUSD 场景描述 Schema |
| `model.track(source, tracker="bytetrack.yaml")` | YOLOv8 搭配 ByteTrack 执行追踪 |

## 默认值与关键数字
type: defaults
from: phases/04-computer-vision/12-video-understanding/docs/en.md, phases/04-computer-vision/13-3d-vision-nerf/docs/en.md, phases/04-computer-vision/22-3d-gaussian-splatting/docs/en.md, phases/04-computer-vision/26-monocular-depth/docs/en.md, phases/04-computer-vision/27-multi-object-tracking/docs/en.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| 每个片段采样帧数 T | 8, 16, 32, or 64 | T 越大运动信息越足，算力开销也越大 |
| `time_kernel` | 3 | 权重膨胀后须除以该值以保方差 |
| NeRF 位置编码 `L` | 10 | 视角方向通常使用 `L_dir=4` |
| 每条光线采样点数 | 64 | 采样区间 t 从 2.0 到 6.0 |
| 球谐函数阶数 | 3 | 每通道 16 个系数，共 48 个浮点数 |
| 3DGS 迭代次数 | ~30,000 | 将约 10 万初始高斯扩增至 1–5M |
| 追踪器 `iou_threshold` | 0.3 | 配套 `max_age=5` |
| Delta 精度阈值 | 1.25 | 误差落在真值 25% 以内的像素占比 |

## 故障排查
type: troubleshooting
from: phases/04-computer-vision/12-video-understanding/docs/en.md, phases/04-computer-vision/13-3d-vision-nerf/docs/en.md, phases/04-computer-vision/26-monocular-depth/docs/en.md, phases/04-computer-vision/27-multi-object-tracking/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| “开门”与“关门”分类无法区分 | 时间池化具有帧序置换不变性 | 改用 3D 卷积或 `(2+1)D` 建模时序 |
| 权重膨胀后 BatchNorm 崩溃 | 激活方差随时间核成倍放大 | 膨胀权重必须除以 `time_kernel` |
| 渲染出的 NeRF 画面模糊 | 缺少高频位置编码 | 为空间坐标添加傅里叶位置编码 |
| 远近排序正确但绝对米数错 | 使用了相对深度模型 | 换用度量深度模型并提供相机内参 |
| 玻璃与镜面深度完全错乱 | 镜面反射表面破坏视觉假设 | 对高反光材质像素结果不予采信 |
| MiDaS 输出的 AbsRel 极高 | 预测与真值尺度及偏移未对齐 | 评测前先调用 `align_scale_shift` |
| 拥挤人群附近频繁 ID 跳变 | 仅依靠单一阈值 IoU 关联 | 启用 ByteTrack 二次匹配或 ReID |
| 短暂遮挡后目标轨迹丢失 | 缺少目标运动学预测 | 引入卡尔曼滤波预测遮挡期位置 |

## 常见问答
type: qa
span: 2
from: phases/04-computer-vision/12-video-understanding/docs/en.md, phases/04-computer-vision/22-3d-gaussian-splatting/docs/en.md, phases/04-computer-vision/26-monocular-depth/docs/en.md, phases/04-computer-vision/27-multi-object-tracking/docs/en.md

- **为什么 3DGS 画质能匹敌 NeRF？** 二者采用完全相同的体渲染合成积分方程。
- **为什么视频任务常从 2D + 池化起步？** 可直接复用 ImageNet 预训练权重，通常已达基准的 5–10 分以内。
- **多目标追踪选哪个指标？** 看身份连续性选 IDF1；体育分析与学术对比选 HOTA。
- **单张图像永远无法还原什么信息？** 无相机内参时的绝对物理尺度，以及被遮挡区域的几何。
- **为什么要保留低置信度检测框？** ByteTrack 用它们在第二阶段找回被短暂遮挡的目标轨迹。
