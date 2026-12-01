# Evidence: cheatsheets/video-3d-vision.md

缩写: P04 = phases/04-computer-vision. L12 = P04/12-video-understanding, L13 = P04/13-3d-vision-nerf, L22 = P04/22-3d-gaussian-splatting, L26 = P04/26-monocular-depth, L27 = P04/27-multi-object-tracking. d = docs/en.md, c = code/main.py.

## 视频理解模型 (concepts, 8)
- 2D + 池化逐帧 2D CNN 后平均，无法建模运动: L12/d:46, 54
- 3D 卷积 (T, H, W) 核建模运动（C3D、I3D、SlowFast）: L12/d:61, 66
- I3D 沿时间膨胀 2D 核，3x3 变 3x3x3: L12/d:63
- (2+1)D 空间接时间，参数更少: L12/d:211, 265
- 分离注意力先时间后空间: L12/d:81
- 均匀采样为 2D+池化默认: L12/d:99
- 稠密采样取随机连续窗配 3D 卷积: L12/d:100
- 片段与视频级准确率同时汇报: L12/d:107-111

## 3D、深度与追踪选型 (concepts, 8)
- NeRF 用 MLP 表示场景，训练数小时: L13/d:73, 112, L22/d:19
- 3DGS 显式高斯训练数分钟: L22/d:21
- Depth Anything V3 相对深度、冻结 DINOv2: L26/d:32, 48, 70
- ZoeDepth 度量深度对内参敏感: L26/d:32
- Marigold 扩散深度 10–50 去噪步: L26/d:80
- ByteTrack 30+ fps 行人车辆追踪: L27/d:255
- DeepSORT / StrongSORT 重遮挡配 ReID: L27/d:257
- SAM 3.1 Multiplex 人群同类别高密度追踪: L27/d:256

## 基于检测的追踪流程 (architecture, 8 nodes)
- 第 t 帧输入: L27/d:31
- 检测器输出 t 时刻检测框: L27/d:31
- 匈牙利指派（IoU / 余弦 / 运动）: L27/d:34
- 更新已匹配轨迹: L27/d:36
- 截至 t-1 历史轨迹: L27/d:32
- 卡尔曼匀速预测: L27/d:32-33, 58
- 未匹配检测新建轨迹: L27/d:37
- 未匹配轨迹超 N 帧老化删除: L27/d:38

## 核心公式 (concepts, 8)
- PointNet f(P) = max MLP(p) 排列不变性: L13/d:42-48
- 位置编码 sin/cos(2^l pi p) 最高 L=10: L13/d:92-96
- 体渲染 C(r)、T_i、delta_i: L13/d:100-106
- Sigma = R S S^T R^T 与 Sigma' = J W Sigma W^T J^T: L22/d:39, 64-71
- 3DGS 像素 C = sum alpha_i T_i c_i 与 T_i 连乘: L22/d:79-86
- 针孔模型 X, Y, Z: L26/d:86-93
- AbsRel mean(|d_pred - d_gt| / d_gt): L26/d:101
- MOTA 1 - (FN + FP + ID switches) / GT: L27/d:93

## 采样、权重膨胀与 (2+1)D (annotated-code, 8 lines)
- sample_uniform 与 sample_dense: L12/d:133, 140, L12/c:7, 16
- FramePool(num_classes=10) 逐帧 ResNet-18 取均值: L12/d:152, 175
- x = torch.randn(2, 8, 3, 224, 224) 形状 (N, T, 3, H, W): L12/d:168, 176
- conv2d 3 到 64，inflate_2d_to_3d(conv2d, time_kernel=3) 除以 time_kernel: L12/d:191, 199-200, 207
- Conv2Plus1D(3, 64) 接 torch.randn(1, 3, 8, 56, 56): L12/d:203, 229-230

## 渲染单条 NeRF 光线 (annotated-code, 8 lines)
- positional_encoding(x, L=10) 从 (5, 3) 到 (5, 60): L13/d:186-189, L13/c:32
- t_vals = torch.linspace(2.0, 6.0, N)，N = 64: L13/d:251-252
- delta、alpha、trans、weights、rendered、depth: L13/d:242-247, L13/c:68-69

## 深度评估指标与 3D 点云反投影 (annotated-code, 8 lines)
- align_scale_shift(pred, gt) 拟合 a * pred + b: L26/d:136, 192
- abs_rel_error 生产级 0.05–0.1: L26/d:101, 193
- delta_accuracy threshold=1.25（SOTA 0.9+）: L26/d:102, 124
- intr = (320.0, 320.0, 160.0, 120.0) 内参: L26/d:161, 170
- depth_to_point_cloud(depth, intr) 输出 (H, W, 3): L26/d:171-172
- depth-estimation Depth-Anything-V2-Large-hf 与 PIL 转 numpy: L26/d:204-211

## IoU 与匈牙利目标关联 (annotated-code, 10 lines)
- bbox_iou(track_boxes, det_boxes)、cost = 1 - iou、低于阈值填 1e6: L27/d:167-169, L27/c:50
- linear_sum_assignment(cost): L27/d:174, L27/c:54
- cost < 1.0 时更新轨迹: L27/d:175-177
- 丢弃超过 max_age 的轨迹: L27/d:185, L27/c:66
- SimpleTracker iou_threshold=0.3, max_age=5: L27/d:151, L27/c:33
- tracker.step(dets, f) 返回 (t.id, t.bbox): L27/d:186, 210

## 命令与导出格式 (command-table, 8)
- pip install nerfstudio gsplat: L22/d:322
- ns-download-data example: L22/d:323
- ns-train splatfacto --data path/to/data（4090 10–30 分钟）: L22/d:324-327
- .ply 原始云便携最大: L22/d:331
- .splat 量化格式: L22/d:332
- KHR_gaussian_splatting glTF 标准: L22/d:333
- UsdVolParticleField3DGaussianSplat OpenUSD: L22/d:334
- model.track(source, tracker="bytetrack.yaml") YOLOv8 + ByteTrack: L27/d:248

## 默认值与关键数字 (defaults, 8)
- T 取 8, 16, 32, or 64，越多信号与算力越高: L12/d:103
- time_kernel 3 并除以该值: L12/d:188, 207
- NeRF L 10，L_dir=4: L13/d:96, 198
- 64 采样点，t 从 2.0 至 6.0: L13/d:251-252, 260
- SH 3 阶，每通道 16 系数共 48 浮点数: L22/d:39
- ~30,000 轮迭代，~100k 增至 1–5M 高斯: L22/d:92, L22/d:102
- iou_threshold 0.3，max_age=5: L27/d:151
- delta 1.25（25% 误差内）: L26/d:102, 252

## 故障排查 (troubleshooting, 8)
- 时间池化顺序不变性混淆开关门，改用运动模型: L12/d:55, L12/d:66, 73
- 除以 time_kernel 保持 BN 统计量: L12/d:207
- 缺少位置编码致 NeRF 模糊: L13/d:90, 96
- 相对深度无度量锚点，度量模型需内参: L26/d:29-32, 64
- 反光表面深度失真: L26/d:66
- MiDaS 评测前调用 align_scale_shift: L26/d:152
- ByteTrack 二阶段恢复与 DeepSORT ReID: L27/d:51, 68
- 卡尔曼预测跨越短遮挡: L27/d:58, 270

## 常见问答 (qa, 5)
- 3DGS 与 NeRF 体渲染方程一致: L22/d:88
- 2D+池化复用 ImageNet 主干，差距约 5–10 分: L12/d:181
- IDF1 测身份归属，HOTA 测运动与学术对比: L27/d:97
- 无内参无绝对尺度且无遮挡几何: L26/d:64-65
- ByteTrack 低置信度二阶段找回短遮挡: L27/d:68
