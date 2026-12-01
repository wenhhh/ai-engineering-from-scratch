# Evidence: cheatsheets/vlm-model-families.md

缩写: P = phases/12-multimodal-ai. L05 = P/05-llava-visual-instruction-tuning, L06 = P/06-any-resolution-patch-n-pack, L08 = P/08-llava-onevision-single-multi-video, L09 = P/09-qwen-vl-family-dynamic-fps, L10 = P/10-internvl3-native-multimodal. d = docs/en.md, c = code/main.py.

## 模型家族横向对比 (comparison, 7 rows)
- 视觉到 LLM 桥接: LLaVA 两层 GELU MLP L05/d:37. OneVision 同款投影器 L05/d:95. Qwen2-VL 合并图像块后接 MLP L09/d:47. InternVL3 无对齐预训练与投影器冻结阶段 L10/d:44.
- 构建范式: 事后对齐列表（LLaVA、Qwen-VL）L10/d:19, L10/c:73. 原生多模态预训练 L10/d:37, L10/c:73.
- 高分辨率支持: AnyRes 336 切片加缩略图 L05/d:89. AnyRes-9 与 AnyRes-4 配 384 图块 L08/d:37. 可被 28 整除的原生分辨率 L09/d:45. ViR 分档 L10/d:62-64.
- 视频处理: 逐帧拼接 L05/d:106. 32 帧每帧 196 词元 L08/d:39. 动态 FPS 与绝对时间 M-RoPE L09/d:56-57. 5% 视频文本对 L10/d:42.
- 视觉词元数: 576 与 2880 L05/d:101. 每样本 6000-9000 L08/d:35. 随输入缩放预算 L08/d:83. 256、576、2048+ L10/d:64.
- 训练阶段: 两阶段训练 L05/d:53-61. SI、OV、TT 三阶段 L08/d:45-49. 强化 OCR、定位与智能体 L09/d:3. 单阶段预训练接指令微调 L10/d:46.
- 替换 LLM 底座: 重训投影器 L05/d:78. 事后对齐仅重训适配器、原生方案不可换 L10/d:90. 原生方案无法更换底座 L10/c:72.

## LLaVA 前向传播链路 (architecture, 6 nodes, 5 edges)
- 336x336 图像输入至 CLIP ViT-L/14 @ 336: L05/d:36.
- 576 个 1024 维图像块: L05/d:43.
- 两层 MLP `1024 → 4096 → 4096, GELU`: L05/d:37, 44.
- 含 `system + <image> + user` 的提示词: L05/d:45.
- 将 `<image>` 替换为 576 个投影词元: L05/d:46.
- Vicuna-13B 及后续 Llama-3.1-8B 接入完整序列: L05/d:38, 47.

## Qwen-VL 演进路线 (flow, 5 steps)
1. Qwen-VL 448 分辨率、文本框定位、256 查询 Q-Former: L09/d:33-36, L09/c:168.
2. Qwen2-VL 引入 M-RoPE、原生动态分辨率与 MLP 投影器: L09/d:41-47, L09/c:169.
3. Qwen2.5-VL 增加动态 FPS、绝对时间 M-RoPE 与窗口注意力: L09/d:52-58.
4. JSON 工具调用使 ScreenSpot 从 55% 升至 84%: L09/d:59, 112.
5. Qwen3-VL 采用 Qwen3 底座、思考模式、强化 OCR 且保留 ViT 与 M-RoPE: L09/d:66, L09/c:171.

## 各家族适用场景 (tips, 6)
- LLaVA 在 8xA100 上约 20 小时: L05/d:127.
- OneVision 单模型覆盖三场景且开销可预测: L08/d:41, 83.
- Qwen2.5-VL 时间戳、JSON 智能体输出与 min_pixels/max_pixels: L09/d:56-59, 153.
- InternVL3 纯文本掉点更少但需承担原生训练算力: L10/d:76, 88.
- 事后对齐支持换底座且更省钱: L10/d:90, 92.
- 编码器冻结在 336x336 时采用 AnyRes: L06/c:175-176, L06/d:58.

## 课程简化代码索引 (task-table, 8)
- `MLPProjector(PATCH_DIM, HIDDEN_DIM, LLM_DIM)`: L05/c:98.
- `build_llava_prompt(system, user, image_tokens=576)`: L05/c:67, 116.
- `pack_batch(images, patch)`: L06/c:42.
- `build_dense_mask(pack)`: L06/c:52.
- `anyres_cost(img, tile=336, thumb=336)`: L06/c:64.
- `square_cost(img, side=336, patch=14)`: L06/c:92.
- `plan_video(budget)`: L08/c:77.
- `vir_sim(tiers)`: L10/c:46.

## M-RoPE、动态 FPS 与工具调用 (annotated-code, 10 lines)
- `MRoPEConfig(hidden=48, temporal_dim=16, height_dim=16, width_dim=16)`: L09/c:110.
- `mrope_angles` 处理图像 `(0, 5, 7)` 与视频 `t=3`: L09/c:27, 114-115.
- `mrope_rotate` 按各轴向旋转频段: L09/c:40-59.
- `VideoPlan(duration_s, tokens_per_frame=81, budget=32768, motion)` 配 `600.0` 低运动示例: L09/c:62-67, 129, 132-135.
- `plan.fps()` 返回首个不超过 `fps_max` 的候选值: L09/c:69-80.
- `plan.frame_times()` 时间戳生成: L09/c:82-86.
- `plan.total_tokens()` 为帧数乘每帧词元: L09/c:88-89.
- `parse_tool_call` 先截取 `{` 到 `}` 再 `json.loads`: L09/c:92-104.

## 词元数量计算 (concepts, 8)
- 576 词元后在 2048 上下文中余 1472: L05/d:51.
- `4 * 576 + 576 = 2880`: L06/d:56.
- 1344x1344 的 4x4 切分为 `9216 + 576 ≈ 9800`: L06/d:58.
- 1120x672 为 40x24 个合并块共 960 词元: L09/d:45.
- AnyRes-9 配 2x2 池化为 `9 * 182 + 182 = 1820`: L08/d:37.
- `32 * 196 = 6272`: L08/d:39.
- `fps_max = B / (T * tokens_per_frame)`: L09/d:92.
- 60 秒 4 FPS、每帧 81 词元合计 19440: L09/d:97.

## 训练配方对比 (comparison, 5 rows)
- 第一阶段: 仅训 MLP 对齐 558k 样本对 L05/d:55. SI 单图 AnyRes L08/d:47. 原生预训练 L10/d:37, 46.
- 第二阶段: 158k GPT-4 对话联合训投影器与 LLM L05/d:61. OV 混合比例 0.5 / 0.3 / 0.2 L08/c:109. 接指令微调 L10/d:46.
- 第三阶段: TT 目标任务混合微调 L08/d:49.
- 参数冻结: 第 1 阶段冻结 ViT 与 LLM L05/d:55. 不重置权重 L08/d:48. 无冻结阶段 L10/d:44.
- 训练数据: LAION-CC-SBU L05/d:55, LLaVA-Instruct L05/d:166. LLaVA-NeXT 数据加 OneVision 数据 L08/d:47. 40/35/20/5 配比 L10/d:39-42.

## 课程默认参数 (defaults, 8)
- `anyres_cost` 图块与缩略图均为 336: L06/c:64；每 336 图块 576 词元: L05/c:131, L06/d:56.
- `square_cost` 边长 336: L06/c:92.
- `image_tokens=576`: L05/c:116.
- `MRoPEConfig` 基频 10000.0: L09/c:24.
- Qwen2-VL 视频默认 1-2 FPS、支持任意帧数: L09/d:48.
- OneVision 教学规划器预算 4096: L08/c:125.
- 动态 FPS 预算 32768、3x 池化后每帧 81 词元: L09/c:124, 132.
- `dvd_throughput` 中 `llm_tokens` 为 128: L10/c:52-53.

## 故障排查 (troubleshooting, 6)
- 方形缩放扭曲文字与图表标签: L06/d:25；采用最大像素上限与原生比例: L06/d:94.
- AnyRes 4x4 约 9800 词元，M-RoPE 无分块冗余: L06/d:58, 66.
- 块对角掩码与 `cu_seqlens`: L06/d:40, 76-83.
- 错误训练顺序损害单图能力: L08/d:51.
- 事后对齐令 GSM8K 掉 5-10 分: L10/d:27；40% 纯文本下限: L10/c:92.
- MRoPE-v2 缩放解决长视频频率范围: L09/d:60.

## 缩写词表 (glossary, 6)
- M-RoPE 定义: L06/d:137, L09/d:148.
- V2PE 定义: L10/d:50-56, 129.
- NaFlex 256/729/1024: L06/d:70, 136.
- ViR 定义: L10/d:62, 130.
- DvD 定义: L10/d:68, 131.
- SI、OV、TT 定义: L08/d:47-49.

## 常见问题 (qa, 5)
- MLP 因单 LM 损失、易换 LLM 及 32k-128k+ 长上下文胜过 Q-Former: L05/d:76-78, 109.
- OneVision 固定预算调池化，Qwen2.5-VL 随输入缩放: L08/d:83.
- M-RoPE 按 `(t, h, w)` 旋转、图像取 `t = 0`、无需位置表: L09/d:46, 84.
- 原生预训练代价高、缺交错数据且不可换 LLM: L10/d:88-90.
- DvD 让 8B 模型配 400M 编码器吞吐约翻倍: L10/d:70.
