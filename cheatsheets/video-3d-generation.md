---
id: video-3d-generation
title: 视频与三维生成
code: V3
subtitle: 视频 DiT 分块与时空分离注意力、世界模型、高斯溅射（3DGS）、NeRF 与多视角 3D：核心公式与故障修复。
hue: 170
sources: phases/08-generative-ai/10-video-generation, phases/08-generative-ai/12-3d-generation, phases/04-computer-vision/22-3d-gaussian-splatting, phases/04-computer-vision/28-world-models-video-diffusion
source_hash: 38ab20d6dd5f0e48
---

## 视频扩散流水线
type: architecture
from: phases/08-generative-ai/10-video-generation/docs/en.md, phases/04-computer-vision/28-world-models-video-diffusion/docs/en.md

```arch
node | vid | 1,1 | 视频 | T 帧序列 | client
node | vae | 2,1 | 3D VAE | 时空联合压缩 | model
node | patch | 3,1 | 分块 | t_p, h_p, w_p 块 | process
node | txt | 1,2 | 提示词 | 稠密重标注描述 | client
node | te | 2,2 | 文本编码器 | T5-XXL | model
node | dit | 3,2 | 视频 DiT | 3D 位置与分离注意力 | gpu
node | lat | 4,2 | 去噪潜变量 | ε 或 v 预测 | store
node | out | 4,1 | 生成帧 | VAE 解码还原 | client
edge | vid | vae |
edge | vae | patch | 潜变量
edge | patch | dit | 词元
edge | txt | te |
edge | te | dit | 交叉注意力
edge | dit | lat | 每步去噪
edge | lat | out |
```

## 渲染与拟合高斯溅射
type: flow
from: phases/04-computer-vision/22-3d-gaussian-splatting/docs/en.md

1. **Project**: 利用相机外参与内参将每个 3D 高斯投影至 2D 屏幕。
2. **Tile**: 将每个 2D 高斯分配到对应的 `16×16` 屏幕瓦片中。
3. **Sort**: 在每个瓦片内部按深度从近到远排序高斯点。
4. **Composite**: 按从前到后的顺序 Alpha 混合合成像素颜色。
5. **Loss**: 将渲染结果与真实照片逐像素对比计算损失。
6. **Backprop**: 通过梯度下降更新 `(mu, q, s, alpha, c_lm)` 参数。
7. **Densify**: 对梯度过高的区域克隆小高斯、分裂大高斯以加密。
8. **Prune**: 剔除不透明度过低的高斯，共训练约 30,000 轮迭代。

## 公式与关键尺度
type: concepts
from: phases/04-computer-vision/22-3d-gaussian-splatting/docs/en.md, phases/04-computer-vision/28-world-models-video-diffusion/docs/en.md, phases/08-generative-ai/10-video-generation/docs/en.md

- **协方差矩阵**: 由旋转四元数与缩放向量构成 $\Sigma = R S S^T R^T$。
- **屏幕投影**: $\Sigma' = J W \Sigma W^T J^T$，得到 2 × 2 屏幕空间协方差。
- **Alpha 合成**: $C = \sum_i \alpha_i T_i c_i$，其中 $T_i = \prod_{j < i} (1 - \alpha_j)$，NeRF 同理。
- **球谐颜色**: L 阶球谐函数每通道有 $(L+1)^2$ 项；3 阶共 16 项。
- **高斯内存**: 每个高斯约占 60 个浮点数，500 万高斯约占 240 MB。
- **视频词元数**: $(T / P_t) \cdot (H / P_h) \cdot (W / P_w)$。
- **时空分离注意力**: 复杂度从 $O((THW)^2)$ 降至 $(HW) \cdot T^2 + T \cdot (HW)^2$。
- **原始视频体量**: 10 秒 1080p 24 fps 共 240 帧，未压缩约 1.5 GB。

## 迷你视频 DiT
type: annotated-code
lang: python
from: phases/04-computer-vision/28-world-models-video-diffusion/code/main.py, phases/04-computer-vision/28-world-models-video-diffusion/docs/en.md

```python
vid = torch.randn(1, 4, 8, 16, 16)                # (N, C, T, H, W)
model = TinyVideoDiT(in_channels=4, dim=64, depth=2, heads=2)
out, grid = model(vid)                            # grid (4, 8, 8)，输出 (1, 256, 32)
tokens, grid = self.patch(x)                      # Conv3d 分块，步幅等于卷积核大小
xt = x.view(n, T, H * W, d).permute(0, 2, 1, 3).reshape(n * H * W, T, d)
a, _ = self.time_attn(self.ln1(xt), self.ln1(xt), self.ln1(xt), need_weights=False)
xs = xt.view(n, T, H * W, d).reshape(n * T, H * W, d)
a, _ = self.space_attn(self.ln2(xs), self.ln2(xs), self.ln2(xs), need_weights=False)
xs = xs + self.mlp(self.ln3(xs))                  # 先时间后空间注意力，再过 MLP
```

## 2D 高斯拟合单张图像
type: annotated-code
lang: python
from: phases/04-computer-vision/22-3d-gaussian-splatting/docs/en.md, phases/04-computer-vision/22-3d-gaussian-splatting/code/main.py

```python
model = Splats2D(num_splats=64, image_size=64)
opt = torch.optim.Adam(model.parameters(), lr=0.05)
for step in range(200):
    pred = model((64, 64))                        # 内部调用 rasterise_2d 栅格化
    loss = F.mse_loss(pred, target)
    opt.zero_grad(); loss.backward(); opt.step()
alphas = alphas.clamp(0.0, 0.99)                  # 位于 rasterise_2d 内部限幅
order = torch.argsort(depths)                     # 2D 中使用可学习深度标量排序
out = out + (T * a)[..., None] * colours_sorted[i][None, None, :]
T = T * (1.0 - a)                                 # 累积透射率衰减
```

## 课程核心函数
type: task-table
from: phases/04-computer-vision/28-world-models-video-diffusion/code/main.py, phases/04-computer-vision/28-world-models-video-diffusion/docs/en.md, phases/04-computer-vision/22-3d-gaussian-splatting/code/main.py, phases/08-generative-ai/10-video-generation/code/main.py

| 任务 | 代码 |
|---|---|
| 统计视频词元数量 | `count_tokens(T, H, W, p_t=2, p_h=8, p_w=8)` |
| 注入 3D 旋转位置编码 | `rope_3d(tokens, t_dim, h_dim, w_dim, grid)` |
| 先时间后空间注意力块 | `DividedAttentionBlock(dim=64, heads=2)` |
| 分块并叠加时间嵌入 | `patchify_with_pos(noisy)` |
| 测量帧间闪烁幅度 | `frame_deltas(clip)` |
| 计算二维高斯密度分布 | `eval_2d_gaussian(means, covs, points)` |
| 构建三维协方差矩阵 | `R @ S @ R.transpose(-1, -2)` |
| 计算视角相关球谐颜色 | `eval_sh_degree_3(sh_coeffs, dirs)` |

## nerfstudio 与资产导出
type: command-table
from: phases/04-computer-vision/22-3d-gaussian-splatting/docs/en.md

| 命令或格式 | 作用 |
|---|---|
| `pip install nerfstudio gsplat` | 安装训练器与 CUDA 高斯光栅化器 |
| `ns-download-data example` | 下载官方示例场景数据集 |
| `ns-train splatfacto --data path/to/data` | 训练 3DGS，RTX 4090 上约需 10–30 分钟 |
| `.ply` | 原始高斯点云，通用便携但体积最大 |
| `.splat` | 量化压缩格式 |
| `KHR_gaussian_splatting` | glTF 标准扩展，跨查看器通用 |
| `UsdVolParticleField3DGaussianSplat` | OpenUSD 26.03 标准 Schema |

## 3D 表示方式横向对比
type: comparison
from: phases/08-generative-ai/12-3d-generation/docs/en.md, phases/04-computer-vision/22-3d-gaussian-splatting/docs/en.md
span: 2

| 维度 | NeRF | 3D 高斯溅射 | 三平面（Triplane） | 网格（Mesh） |
|---|---|---|---|---|
| 存储载体 | MLP 隐式权重 | 显式 3D 高斯集合 | 三个二维特征网格 | 表面顶点 + PBR 材质 |
| 渲染方式 | 光线步进积分 | 光栅化加 Alpha 混合 | 光线步进加 MLP | 传统游戏引擎直接渲染 |
| 速度 | 比网格慢 100–1000 倍 | 4090 上 1080p ~100 fps | LRM 约 5 秒出资产 | TripoSR 约 1 秒出资产 |
| 可编辑性 | 须重新训练 | 直接移动子集高斯即可 | 未覆盖（不适用） | 发布前须重新拓扑 |

## 世界模型家族对比
type: comparison
from: phases/04-computer-vision/28-world-models-video-diffusion/docs/en.md

| 维度 | 纯视频生成 | 动作条件世界模型 | RL 世界模型 |
|---|---|---|---|
| 输入 | 文本或图像提示词 | 历史帧 + 控制动作 | 环境状态 + 动作 |
| 输出 | 视频帧序列 | 未来预测帧 | 下一潜状态 + 奖励 |
| 途中可控 | 否 | 是，通过潜在动作控制 | 是 |
| 代表模型 | Sora 2 | Genie 3 | DreamerV3 |

## 代码默认参数
type: defaults
from: phases/04-computer-vision/28-world-models-video-diffusion/code/main.py, phases/04-computer-vision/22-3d-gaussian-splatting/docs/en.md, phases/04-computer-vision/22-3d-gaussian-splatting/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `patch_t`, `patch_h`, `patch_w` | 2 | `VideoPatch3D` 将 T、H、W 各减半 |
| `dim` | 64 | 词元特征维度 |
| `heads` | 2 | 块内各注意力层头数 |
| `count_tokens` 中 `p_h`, `p_w` | 8 | 其中 `p_t` 为 2 |
| `num_splats` | 64 | 代码文件中的 `Splats2D` 高斯数 |
| Adam `lr` | 0.05 | 配套代码文件中使用 0.08 |
| Alpha 截断上限 | 0.99 | 单个高斯的最高不透明度 |
| 初始高斯数量 | 约 100k | 由 SfM 稀疏点云初始化 |

## 故障排查
type: troubleshooting
from: phases/08-generative-ai/10-video-generation/docs/en.md, phases/08-generative-ai/12-3d-generation/docs/en.md, phases/04-computer-vision/28-world-models-video-diffusion/code/main.py, phases/04-computer-vision/28-world-models-video-diffusion/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 视频帧之间剧烈闪烁 | 逐帧独立采样缺乏关联 | 跨帧施加注意力或共享初始噪声 |
| 显存溢出（OOM） | 启用了全 3D 时空联合注意力 | 拆分为空间与时间分离注意力 |
| 超过 10 秒的视频逐步漂移 | 自回归/滚动误差累积 | 使用滑动窗口加关键帧锚定 |
| 物体凭空消失或互相融合 | 模型缺少持久物体表征 | 发布前运行物体恒常性校验 |
| 拟合出的 3D 结果模糊重影 | 多视角图像几何结构互相矛盾 | 改用共享注意力的多视角扩散 |
| 高斯涨到千万级且过拟合 | 缺乏加密与剪枝控制 | 启用密度控制与低透明度剪枝启发式 |
| 导出网格表面布满孔洞 | 隐式场等值面拓扑缺陷 | 交付前运行网格重拓扑工具 |
| `rope_3d` 抛出 `ValueError` | `t_dim+h_dim+w_dim` 不等于 D | 确保三轴维度之和严格等于 D |

## 常见问答
type: qa
from: phases/04-computer-vision/22-3d-gaussian-splatting/docs/en.md, phases/08-generative-ai/10-video-generation/docs/en.md, phases/08-generative-ai/12-3d-generation/docs/en.md, phases/04-computer-vision/28-world-models-video-diffusion/docs/en.md

- **为什么 3DGS 迅速取代了 NeRF？** 因为它渲染达 100+ fps、训练只需数分钟，且支持直接局部编辑。
- **为什么 3DGS 的画质能媲美 NeRF？** 二者本质上积分的是完全相同的辐射场体渲染方程。
- **部署时限制视频 DiT 速度的瓶颈是什么？** 是显存带宽，而不是 FLOPs 算力。
- **是什么让 Sora 类模型实现最大幅度的提升？** 将训练标注替换为详尽约 10 倍的稠密重标注（Re-caption）。
- **2026 年主流 3D 生成流水线如何工作？** 先由扩散模型生成多视角图像，再快速拟合 3D 表示（常为高斯溅射）。
- **如何量化评估视频生成质量？** 用 FVD 衡量视觉连贯质量，用逐帧 CLIPScore 衡量文本对齐度。
