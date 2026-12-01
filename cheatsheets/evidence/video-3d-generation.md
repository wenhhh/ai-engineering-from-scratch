# Evidence: cheatsheets/video-3d-generation.md

缩写: V = phases/08-generative-ai/10-video-generation, G = phases/08-generative-ai/12-3d-generation, GS = phases/04-computer-vision/22-3d-gaussian-splatting, W = phases/04-computer-vision/28-world-models-video-diffusion. d = docs/en.md, c = code/main.py.

## 视频扩散流水线 (architecture, 8 nodes, 7 edges)
- T 帧视频输入: V/d:12, W/d:55
- 3D VAE 时空联合压缩: V/d:14, 27
- 切分为 [t_p, h_p, w_p] 时空块: V/d:27
- 稠密重标注提示词: V/d:39
- T5-XXL 文本编码器与交叉注意力: V/d:39
- 视频 DiT 3D 位置编码与分离注意力: V/d:31-34, W/d:61-64
- 去噪潜变量（ε 或 v 预测）: V/d:43
- VAE 解码还原视频帧（分块、DiT、解码）: V/d:23

## 渲染与拟合高斯溅射 (flow, 8 steps)
1. 相机外参内参投影: GS/d:47
2. 分配至 16x16 屏幕瓦片: GS/d:48
3. 瓦片内按深度排序: GS/d:49
4. 从前到后 Alpha 混合: GS/d:50-51
5. 渲染像素对照真值损失: GS/d:92
6. 梯度下降更新 (mu, q, s, alpha, c_lm): GS/d:92
7. 高梯度区克隆小高斯、分裂大高斯: GS/d:98-99
8. 剪枝低透明度，训练 ~30,000 轮: GS/d:92, 100

## 公式与关键尺度 (concepts, 8)
- Sigma = R S S^T R^T: GS/d:39
- 2 × 2 投影协方差 Sigma' = J W Sigma W^T J^T: GS/d:67
- C = sum alpha_i T_i c_i 与 T_i 连乘（同 NeRF）: GS/d:81-82, GS/d:88
- (L+1)^2 每通道基函数，3 阶得 16 项: GS/d:39, 106
- 每高斯 ~60 浮点数，五百万约 240 MB: GS/d:41
- 词元数量计算公式: W/d:58
- 分离复杂度 (H*W)*T^2 + T*(H*W)^2 对比 O((THW)^2): W/d:64, 216
- 240 帧原始视频约 1.5 GB: V/d:12, 142

## 迷你视频 DiT (annotated-code, 9 lines)
- vid = torch.randn(1, 4, 8, 16, 16) 形状 (N, C, T, H, W): W/d:240, W/c:84
- TinyVideoDiT(in_channels=4, dim=64, depth=2, heads=2): W/c:85
- grid (4, 8, 8) 与 out (1, 256, 32): W/d:248
- self.patch(x)（Conv3d 步幅等于核大小）: W/c:58, W/c:9-13, W/d:155
- 时间注意力重排与 reshape: W/c:36-37
- 空间注意力重排与 reshape: W/c:40-41
- 残差 MLP: W/c:44

## 2D 高斯拟合单张图像 (annotated-code, 10 lines)
- Splats2D(num_splats=64, image_size=64)、Adam lr=0.05、200 步: GS/d:255-258
- pred、mse_loss、zero_grad、backward、step: GS/d:259-261
- forward 中调用 rasterise_2d: GS/d:231
- alphas.clamp(0.0, 0.99): GS/c:30
- torch.argsort(depths) 可学习深度标量: GS/c:32, GS/d:162
- out = out + (T * a)... 与 T = T * (1.0 - a): GS/c:40-41

## 课程核心函数 (task-table, 8)
- count_tokens(T, H, W, p_t=2, p_h=8, p_w=8): W/c:64
- rope_3d(tokens, t_dim, h_dim, w_dim, grid): W/d:162
- DividedAttentionBlock(dim=64, heads=2): W/c:23
- patchify_with_pos(noisy): V/c:139
- frame_deltas(clip): V/c:187
- eval_2d_gaussian(means, covs, points): GS/c:8
- R @ S @ R.transpose(-1, -2): GS/c:65
- eval_sh_degree_3(sh_coeffs, dirs): GS/c:108

## nerfstudio 与资产导出 (command-table, 7)
- pip install nerfstudio gsplat: GS/d:322
- ns-download-data example: GS/d:323
- ns-train splatfacto --data path/to/data（4090 上 10–30 分钟）: GS/d:324, 327
- .ply 原始点云便携但最大: GS/d:331
- .splat 量化格式: GS/d:332
- KHR_gaussian_splatting glTF 跨查看器标准: GS/d:333
- UsdVolParticleField3DGaussianSplat OpenUSD 26.03: GS/d:15, 334

## 3D 表示方式横向对比 (comparison, 4 rows)
- NeRF：MLP 权重、光线积分、慢 100–1000x、重训编辑: GS/d:19, G/d:60
- 3DGS：显式高斯、光栅化混合、4090 1080p ~100 fps、平移子集: G/d:29, GS/d:21
- 三平面：三张二维轴对齐网格 G/d:142、光线步进+MLP G/d:152、LRM ~5 s G/d:47
- 网格：PBR 材质 G/d:145、游戏引擎 G/d:124、TripoSR ~1 s G/d:51、重拓扑工具 G/d:109

## 世界模型家族对比 (comparison, 4 rows)
- 三类世界模型的输入与输出: W/d:32-40
- Sora 2 途中不可控: W/d:48
- Genie 3 潜在动作条件控制: W/d:49, 71
- DreamerV3 显式动作条件控制: W/d:50

## 代码默认参数 (defaults, 8)
- patch_t=2, patch_h=2, patch_w=2 将 T/H/W 减半: W/c:7, W/d:155
- dim=64: W/c:7
- heads=2: W/c:23
- count_tokens 中 p_h=8, p_w=8, p_t=2: W/c:64
- 代码文件中 num_splats=64: GS/c:46
- 文档 lr=0.05，代码 0.08: GS/d:256, GS/c:119
- alpha 截断 0.99: GS/c:30
- SfM 初始化 ~100k 高斯: GS/d:102

## 故障排查 (troubleshooting, 8)
- 逐帧独立采样致闪烁: V/d:97
- 全 3D 注意力 OOM 改因子分解: V/d:98
- 超 10s 长片段漂移用滑窗与关键帧: V/d:101
- 缺乏持久物体表征，发布前做合理性检查: W/d:79, W/d:274
- 视角不一致改用共享注意力多视角扩散: G/d:106
- 膨胀至 10M 高斯需加密加剪枝: G/d:108
- 网格孔洞需重拓扑: G/d:109
- t_dim+h_dim+w_dim != D 报 ValueError: W/d:170-171

## 常见问答 (qa, 6)
- 3DGS 100+ fps、分钟级训练、直接编辑: GS/d:21
- 同一辐射场体渲染方程: GS/d:88
- 瓶颈在显存带宽而非 FLOPs: V/d:142
- 详尽约 10x 的重标注: V/d:99
- 多视角扩散后做 3D 拟合: G/d:19
- FVD 与逐帧 CLIPScore: W/d:104-105
