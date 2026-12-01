---
id: vlm-model-families
title: 开源 VLM 模型家族：LLaVA、Qwen-VL 与 InternVL
code: OV
subtitle: 横向对比 LLaVA、LLaVA-OneVision、Qwen-VL 与 InternVL3 的连接器、分辨率、视频、词元与训练方案。
hue: 265
sources: phases/12-multimodal-ai/05-llava-visual-instruction-tuning, phases/12-multimodal-ai/06-any-resolution-patch-n-pack, phases/12-multimodal-ai/08-llava-onevision-single-multi-video, phases/12-multimodal-ai/09-qwen-vl-family-dynamic-fps, phases/12-multimodal-ai/10-internvl3-native-multimodal
source_hash: e83f3e03568b511c
---

## 模型家族横向对比
type: comparison
span: 2
from: phases/12-multimodal-ai/05-llava-visual-instruction-tuning/docs/en.md, phases/12-multimodal-ai/08-llava-onevision-single-multi-video/docs/en.md, phases/12-multimodal-ai/09-qwen-vl-family-dynamic-fps/docs/en.md, phases/12-multimodal-ai/10-internvl3-native-multimodal/docs/en.md, phases/12-multimodal-ai/10-internvl3-native-multimodal/code/main.py

| 对比维度 | LLaVA-NeXT | LLaVA-OneVision | Qwen-VL 系列 | InternVL3 |
|---|---|---|---|---|
| 视觉到 LLM 桥接 | 两层 MLP（GELU） | 同款 MLP 投影器 | Qwen2-VL：合并图像块接两层 MLP | 原生融合，无独立对齐阶段 |
| 构建范式 | 基于文本 LLM 事后对齐 | 基于文本 LLM 事后对齐 | 基于文本 LLM 事后对齐 | 原生多模态预训练 |
| 高分辨率支持 | AnyRes：336 图块加缩略图 | AnyRes-9 或 AnyRes-4（384 图块） | Qwen2-VL：任意可被 28 整除的宽高 | ViR 自动选择低/中/高档位 |
| 视频处理 | 逐帧词元拼接 | 32 帧，每帧 196 词元 | 动态 FPS 与绝对时间 M-RoPE | 预训练含 5% 视频文本对 |
| 视觉词元数 | 基础 576，AnyRes 2880 | 每样本均衡在 6000-9000 | 随输入分辨率动态缩放 | ViR 切换 256、576 或 2048+ |
| 训练阶段 | 先对齐，后指令微调 | SI、OV、TT 三阶段 | Qwen3-VL：强化 OCR、定位与智能体 | 单阶段预训练接指令微调 |
| 替换 LLM 底座 | 重训投影器即可 | 重训投影器即可 | 重训适配器即可 | 后期无法替换 |

## LLaVA 前向传播链路
type: architecture
from: phases/12-multimodal-ai/05-llava-visual-instruction-tuning/docs/en.md

```arch
node | img | 1,1 | 图像输入 | 336x336 | client
node | vit | 2,1 | CLIP ViT-L/14 | 336 尺寸, 576 块, 1024 维 | model
node | mlp | 3,1 | 2 层 MLP | 1024 → 4096 → 4096, GELU | process
node | prompt | 1,2 | 提示词 | system + <image> + user | client
node | splice | 2,2 | 替换 <image> | 嵌入 576 个视觉词元 | process
node | llm | 3,2 | 语言模型 | Vicuna-13B 或 Llama-3.1-8B | model
edge | img | vit |
edge | vit | mlp | 图像块
edge | mlp | splice | 576 词元
edge | prompt | splice |
edge | splice | llm | 完整序列
```

## Qwen-VL 演进路线
type: flow
from: phases/12-multimodal-ai/09-qwen-vl-family-dynamic-fps/docs/en.md, phases/12-multimodal-ai/09-qwen-vl-family-dynamic-fps/code/main.py

1. **Qwen-VL (2023)**: 448 分辨率，检测框输出为文本，采用 256 查询的 Q-Former。
2. **Qwen2-VL (2024)**: 引入 M-RoPE、原生动态分辨率与 MLP 投影器。
3. **Qwen2.5-VL (2025)**: 增加动态 FPS、绝对时间 M-RoPE 与 ViT 窗口注意力。
4. **Qwen2.5-VL 智能体**: 原生支持 JSON 工具调用，ScreenSpot 准确率由 55% 升至 84%。
5. **Qwen3-VL (2025)**: 换装 Qwen3 底座、思考模式与更多 OCR 数据，保留 ViT 与 M-RoPE。

## 各家族适用场景
type: tips
from: phases/12-multimodal-ai/05-llava-visual-instruction-tuning/docs/en.md, phases/12-multimodal-ai/06-any-resolution-patch-n-pack/docs/en.md, phases/12-multimodal-ai/06-any-resolution-patch-n-pack/code/main.py, phases/12-multimodal-ai/08-llava-onevision-single-multi-video/docs/en.md, phases/12-multimodal-ai/09-qwen-vl-family-dynamic-fps/docs/en.md, phases/12-multimodal-ai/10-internvl3-native-multimodal/docs/en.md

- **LLaVA**: 需要低成本、可复现的基线配方；第二阶段在 8 卡 A100 上约需 20 小时。
- **LLaVA-OneVision**: 需要单个模型兼顾单图、多图与视频，并保持可预测的算力成本。
- **Qwen2.5-VL**: 需要带时间戳的视频理解、JSON 动作的 GUI 智能体或 `min_pixels`/`max_pixels` 控制。
- **InternVL3**: 不允许纯文本能力退化，且算力预算充足可承担原生多模态预训练。
- **事后对齐方案**: 计划后续更换更强 LLM 底座；对多数团队而言成本远低于原生重训。
- **AnyRes 分块平铺**: 视觉编码器被冻结在 336x336，但业务仍需看清高分辨率细节。

## 课程简化代码索引
type: task-table
from: phases/12-multimodal-ai/05-llava-visual-instruction-tuning/code/main.py, phases/12-multimodal-ai/06-any-resolution-patch-n-pack/code/main.py, phases/12-multimodal-ai/08-llava-onevision-single-multi-video/code/main.py, phases/12-multimodal-ai/10-internvl3-native-multimodal/code/main.py

| 任务 | 代码 |
|---|---|
| 投影 ViT 图像块 | `MLPProjector(PATCH_DIM, HIDDEN_DIM, LLM_DIM)` |
| 构造 LLaVA 提示词 | `build_llava_prompt(system, user, 576)` |
| 打包混合尺寸批次 | `pack_batch(images, patch)` |
| 生成稠密块对角掩码 | `build_dense_mask(pack)` |
| 计算 AnyRes 词元开销 | `anyres_cost(img, tile=336, thumb=336)` |
| 计算方形缩放词元开销 | `square_cost(img, side=336, patch=14)` |
| 规划 OneVision 视频帧 | `plan_video(budget)` |
| 计算 ViR 平均词元数 | `vir_sim(tiers)` |

## M-RoPE、动态 FPS 与工具调用
type: annotated-code
lang: python
from: phases/12-multimodal-ai/09-qwen-vl-family-dynamic-fps/code/main.py

```python
cfg = MRoPEConfig(hidden=48, temporal_dim=16, height_dim=16, width_dim=16)
mrope_angles(cfg, 0, 5, 7)      # 图像块：t=0、h=行坐标、w=列坐标
mrope_angles(cfg, 3, 5, 7)      # 视频第 3 帧：t=3
mrope_rotate(cfg, vec, 3, 5, 7) # 按各自时间/高/宽频段旋转向量
plan = VideoPlan(duration_s=600.0, tokens_per_frame=81,
                 budget=32768, motion="low")
plan.fps()                      # 取首个不超过 fps_max 的候选帧率
plan.frame_times()              # 为每一帧生成对应时间戳
plan.total_tokens()             # 帧数乘以每帧词元数
parse_tool_call(raw)            # 截取首尾花括号区间再 json.loads 解析
```

## 词元数量计算
type: concepts
from: phases/12-multimodal-ai/05-llava-visual-instruction-tuning/docs/en.md, phases/12-multimodal-ai/06-any-resolution-patch-n-pack/docs/en.md, phases/12-multimodal-ai/08-llava-onevision-single-multi-video/docs/en.md, phases/12-multimodal-ai/09-qwen-vl-family-dynamic-fps/docs/en.md

- **LLaVA 基础版**: 每图 576 词元；在 2048 上下文中可为文本留出 1472 词元。
- **AnyRes 2x2**: 4 * 576 + 576 = 2880 个视觉词元。
- **AnyRes 4x4**: 1344x1344 图像产生 9216 + 576，总计约 9800 词元。
- **Qwen2-VL 原生分辨率**: 1120x672 对应 40x24 个合并后图像块，共 960 词元。
- **OneVision 单图**: 采用带 2x2 池化的 AnyRes-9，即 9 * 182 + 182 = 1820 词元。
- **OneVision 视频**: 32 帧经 2x2 池化后得 32 * 196 = 6272 词元。
- **动态 FPS 上限**: $fps_{max} = B / (T \cdot \text{每帧词元数})$。
- **Qwen2.5-VL 视频**: 60 秒 4 FPS、每帧 81 词元合计占用 19440 词元。

## 训练配方对比
type: comparison
from: phases/12-multimodal-ai/05-llava-visual-instruction-tuning/docs/en.md, phases/12-multimodal-ai/08-llava-onevision-single-multi-video/docs/en.md, phases/12-multimodal-ai/08-llava-onevision-single-multi-video/code/main.py, phases/12-multimodal-ai/10-internvl3-native-multimodal/docs/en.md

| 阶段 | LLaVA | OneVision | InternVL3 |
|---|---|---|---|
| 第一阶段 | 仅训练 MLP，55.8 万描述对 | SI：单图 AnyRes 训练 | 原生联合预训练 |
| 第二阶段 | MLP + LLM，15.8 万 GPT-4 对话 | OV：按 0.5 / 0.3 / 0.2 混合训练 | 多模态指令微调 |
| 第三阶段 | 无 | TT：目标任务混合微调 | 无 |
| 参数冻结 | 第 1 阶段冻结 ViT 与 LLM | 不重置已有权重 | 全程无冻结阶段 |
| 训练数据 | LAION-CC-SBU 与 LLaVA-Instruct | LLaVA-NeXT 数据加自采数据 | 文本/交错/描述/视频按 40/35/20/5 配比 |

## 课程默认参数
type: defaults
from: phases/12-multimodal-ai/05-llava-visual-instruction-tuning/code/main.py, phases/12-multimodal-ai/06-any-resolution-patch-n-pack/code/main.py, phases/12-multimodal-ai/08-llava-onevision-single-multi-video/code/main.py, phases/12-multimodal-ai/09-qwen-vl-family-dynamic-fps/docs/en.md, phases/12-multimodal-ai/09-qwen-vl-family-dynamic-fps/code/main.py, phases/12-multimodal-ai/10-internvl3-native-multimodal/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `anyres_cost` 图块与缩略图 | 336 | 14 号块下每个切片含 576 词元 |
| `square_cost` 边长 | 336 | 每张图固定产出 576 词元 |
| LLaVA 提示词 `image_tokens` | 576 | 替换图像占位符的词元数量 |
| `MRoPEConfig` 基频 `base` | 10000.0 | 各轴向频段共用的 RoPE 基数 |
| Qwen2-VL 视频采样率 | 1-2 FPS | 支持任意帧数输入 |
| OneVision 教学规划预算 | 4096 | 示例代码中每样本视觉词元上限 |
| 动态 FPS 演示预算 | 32768 | 3 倍池化后每帧 81 词元 |
| `dvd_throughput` `llm_tokens` | 128 | 每次请求生成的输出词元数 |

## 故障排查
type: troubleshooting
from: phases/12-multimodal-ai/06-any-resolution-patch-n-pack/docs/en.md, phases/12-multimodal-ai/08-llava-onevision-single-multi-video/docs/en.md, phases/12-multimodal-ai/09-qwen-vl-family-dynamic-fps/docs/en.md, phases/12-multimodal-ai/10-internvl3-native-multimodal/docs/en.md

| 现象 | 原因 | 解决方法 |
|---|---|---|
| 文字压扁或图表标签丢失 | 强行缩放到 336 正方形 | 保持原生宽高比并设定最大像素上限 |
| 大尺寸图像迅速塞满上下文 | AnyRes 4x4 占用约 9800 词元 | 改用原生打包或 M-RoPE 消除分块冗余 |
| 不同图像的图像块互相注意 | 缺少块对角注意力掩码 | 按累计偏移生成掩码或走 `cu_seqlens` 路径 |
| 训练后单图理解能力退化 | 先练视频或多图打乱了课程顺序 | 严格按 SI、OV、TT 顺序推进 |
| GSM8K 数学推理掉分 5-10 分 | 事后对齐造成的语言遗忘代价 | 原生预训练并保留至少 40% 纯文本比例 |
| 长视频超出位置频率覆盖范围 | 位置缩放系数写死 | 采用随最大输入尺度缩放的 MRoPE-v2 |

## 缩写词表
type: glossary
from: phases/12-multimodal-ai/06-any-resolution-patch-n-pack/docs/en.md, phases/12-multimodal-ai/08-llava-onevision-single-multi-video/docs/en.md, phases/12-multimodal-ai/09-qwen-vl-family-dynamic-fps/docs/en.md, phases/12-multimodal-ai/10-internvl3-native-multimodal/docs/en.md

- **M-RoPE**: 多模态旋转位置编码，在隐藏维中划分时间、高度与宽度三个频段。
- **V2PE**: 可变视觉位置编码，按模态自适应切分频段带宽。
- **NaFlex**: SigLIP 2 原生弹性分辨率模式，单权重支持 256、729 或 1024 词元。
- **ViR**: 视觉分辨率路由器，在编码前先选出够用的最小分辨率档位。
- **DvD**: 视觉与语言分离部署，将编码器与 LLM 拆放在不同 GPU 上。
- **SI, OV, TT**: OneVision 三个训练阶段：单图、全能混合、目标任务迁移。

## 常见问题
type: qa
from: phases/12-multimodal-ai/05-llava-visual-instruction-tuning/docs/en.md, phases/12-multimodal-ai/08-llava-onevision-single-multi-video/docs/en.md, phases/12-multimodal-ai/09-qwen-vl-family-dynamic-fps/docs/en.md, phases/12-multimodal-ai/10-internvl3-native-multimodal/docs/en.md

- **为什么 MLP 会击败 Q-Former？** 训练仅需单一 LM 损失且便于更换 LLM，同时上下文扩至 32k-128k+ 后 576 词元不再昂贵。
- **OneVision 与 Qwen2.5-VL 的词元预算策略有何不同？** OneVision 固定总预算并按比例压缩池化，Qwen2.5-VL 预算则随输入尺寸自然增长。
- **为什么 M-RoPE 不需要位置查找表？** 每个词元直接按其 `(t, h, w)` 坐标旋转向量，静态图像令 `t = 0`。
- **为什么不全部采用原生多模态预训练？** 算力开销等同重训纯文本 LLM、交错语料稀缺，且日后无法替换底座 LLM。
- **DvD 分离部署能带来多少收益？** 对 8B LLM 配 400M 编码器的组合，单节点吞吐量可提升约 2 倍。
