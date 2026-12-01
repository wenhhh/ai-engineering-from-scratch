# Evidence: cheatsheets/video-language.md

缩写: L17 = phases/12-multimodal-ai/17-video-language-temporal-grounding, L18 = phases/12-multimodal-ai/18-long-video-million-token, CV12 = phases/04-computer-vision/12-video-understanding, C12 = phases/19-capstone-projects/12-video-understanding-pipeline. d = docs/en.md, c = code/main.py, ts = code/ts.

## 场景索引流水线（毕业项目） (architecture, 9 nodes, 9 edges)
- 视频文件（YouTube URL 或本地 MP4）: C12/d:28, 71
- 场景切分（TransNetV2 或 PySceneDetect）: C12/d:31, 73
- 从关键帧提取 VLM 字幕与帧向量: C12/d:33, 77
- Whisper-v3-turbo 音轨 ASR 与词级时间戳: C12/d:36, 75
- 多向量 Qdrant 存储三组具名向量: C12/d:39, 79
- 自然语言用户问题: C12/d:81
- 三路稠密检索经 RRF 融合取 top-k=5 场景: C12/d:42, 81
- 时序定位在榜首场景内精修起止时间: C12/d:45, 83
- VLM 综合答案与时间戳: C12/d:48, 51, 85

## 视频 VLM 架构对比 (comparison, 6 rows)
- 抽帧：2 FPS 16 帧 L17/d:37、Video-LLaVA 8 帧 L17/c:114、动态 FPS L17/c:116
- 压缩器：Video Q-former 32 查询 L17/d:38、MLP L17/c:114、时间对齐 M-RoPE L17/d:56, L17/c:116
- 时间位置：1D 时间 RoPE、可学习嵌入、M-RoPE L17/d:29；(t, h, w) 绝对时间戳 L17/d:51, 55
- 特点：ImageBind 音频分支 L17/d:39、共享图文编码器 L17/c:114、2025 最佳开源 L17/c:116
- 回答“何时发生”："early in the clip"、"at 4.2 seconds" L17/d:59、8–16 帧系统 L17/d:47
- 短板：固定片段长度 L17/d:41、不支持长视频 L17/d:47

## 长视频四条技术路线 (comparison, 5 rows)
- 代表：Gemini 1.5/2.5 Pro L18/d:27, 31；LWM/LongVILA L18/d:35, 39, 41；Video-XL/LongVA L18/d:43, 47, 49；VideoAgent L18/d:53, 57
- 机制：单次前向 L18/d:29；分块环形轮转 L18/d:37；摘要词元 L18/d:47；LLM 调检索工具 L18/d:55-60
- 代价：数百万词元 L18/d:29；线性扩展 L18/d:39；压缩上下文 L18/d:47；仅编码相关片段 L18/d:65
- 短板：闭源 L18/d:33；跨设备 L18/d:37；丢精确帧 L18/d:51；检索质量瓶颈 L18/d:65
- 选型决策策略: L18/c:108-111

## VideoAgent 检索循环 (flow, 5 steps)
1. LLM 读取问题: L18/d:59, L18/c:75
2. find_clips(keyword=...) 调用: L18/d:60, L18/c:77
3. 工具返回片段时间戳: L18/d:61, L18/c:79
4. VLM 编码 3 x 30s 片段（~7290 词元）: L18/d:62, L18/c:80
5. LLM 综合答案或追问: L18/d:63

## 词元预算计算 (concepts, 7)
- tokens(duration_s, fps, per_frame): L18/c:15-16
- 1 分钟 30 FPS 196 词元得 352k: L17/d:19
- 3x3 池化 64 词元，5 分钟 19,200: L17/d:75
- 384 原生 ~729 词元，3x3 后 81: L18/d:19
- 30 分钟 145,800，2 FPS 291,600: L18/d:19
- 2 小时 583k: L18/d:21
- 3 * 30 * 81 + 200 省 99%: L18/c:82, 94

## 视觉侧视频模型家族 (concepts, 7)
- 2D + 池化无法建模运动: CV12/d:46, 54
- 3D 卷积 (T, H, W) C3D/I3D/SlowFast: CV12/d:61
- I3D 膨胀 3x3 至 3x3x3: CV12/d:63
- (2+1)D 参数更少: CV12/d:211
- 联合注意力平方复杂度 T*H*W: CV12/d:80
- 分离注意力: CV12/d:81
- 因子分解注意力: CV12/d:82

## 代码中的核心函数 (task-table, 8)
- uniform_sample(duration, n): L17/c:18
- dynamic_sample(motion, fps_cap=4, total_budget=32): L17/c:25-26
- evaluate_grounding(predictions, ground_truth, tol_iou=0.3): L17/c:56-57
- iou(a_start, a_end, b_start, b_end): L17/c:43
- sample_uniform(num_frames_total, T): CV12/c:7
- sample_dense(num_frames_total, T, rng=None): CV12/c:16
- inflate_2d_to_3d(conv2d, time_kernel=3): CV12/c:42
- multi_vector_search(query, scenes, k=5): C12/c:91

## 采样、定位与卷积膨胀 (annotated-code, 7 lines)
- uni = uniform_sample(duration, 8) 与 step * (i + 0.5): L17/c:80, 21-22
- dyn = dynamic_sample(motion, fps_cap=4, total_budget=12) 限制 1 至 fps_cap: L17/c:83, 34
- result = evaluate_grounding(predictions, ground) 判定 best_iou >= tol_iou: L17/c:102, 69
- result["recall"] 命中率: L17/c:73, 103
- FramePool(num_classes=10, pretrained=False) 逐帧 ResNet-18 求均值: CV12/c:90, 26-39
- inflate_2d_to_3d(c2d, time_kernel=3) 复制并相除: CV12/c:99, 56
- Conv2Plus1D(3, 16) 空间->BN->激活->时间: CV12/c:106, 80

## 运行毕业项目流水线 (command-table, 8)
- python main.py: C12/c:9, 153-162
- npm run typecheck: C12/ts/README.md:24
- npm test 与 stages.test.ts: C12/ts/README.md:25, C12/ts/tests/stages.test.ts
- npm start 自终止演示: C12/ts/README.md:26
- npm run serve :8123 端口: C12/ts/README.md:27
- GET /jobs: C12/ts/src/server.ts:26
- GET /job/:id 未知返回 404: C12/ts/src/server.ts:28-31
- 阶段枚举 chunk, embed, index, qa: C12/ts/src/types.ts:21

## 默认参数 (defaults, 7)
- fps_cap 4: L17/c:25
- total_budget 32: L17/c:26
- tol_iou 0.3: L17/c:57
- time_kernel 3: CV12/c:42
- RRF 1.0 / (60 + rank + 1): C12/c:104
- multi_vector_search 中 k 5: C12/c:91
- T 8（亦可用 16, 32, 64）: CV12/d:103, CV12/c:86

## 故障排查 (troubleshooting, 8)
- 开关门无法区分因顺序不变池化，改用 3D 卷积或 Transformer: CV12/d:55, CV12/d:66, 73
- 运动类别近随机猜测，训练 R(2+1)D: CV12/d:255-256
- BatchNorm 与除以 time_kernel: CV12/d:207
- 联合注意力平方复杂度，改用分离注意力: CV12/d:80-81, 91
- 均匀采样丢峰值，改用上限动态 FPS: L17/d:63, 103
- "early in the clip" 改用 M-RoPE 与 JSON 输出: L17/d:59, 102, 105
- 2 小时 1 FPS 583k 词元，增大池化或用 VideoAgent: L18/d:21, 83
- 计数幻觉须单独统计准确率: C12/d:23, 138

## 常见问答 (qa, 7)
- 时间对齐 M-RoPE 绝对时间适配动态 FPS 间隔: L17/d:55-57
- 带时间与事件字段的结构化 JSON: L17/d:105
- 3x3 双线性与智能体 6x6 池化: L17/d:75, 77
- 15 分钟片段用开源 72B 原生上下文: L18/d:79
- 2+ 小时用 VideoAgent 或分层摘要: L18/d:83
- 78% 片段 / 82% 视频归因测试时均值: CV12/d:111
- 单向量合并导致检索退化: C12/d:121

## 评测基准 (concepts, 4)
- VideoMME 短中长 2500+ 样本: L17/d:81, 145
- TempCompass 时序前后排序: L17/d:82
- EgoSchema 长程第一人称视频: L17/d:83
- 大海捞针标记 Recall@k: L18/d:69, 71
