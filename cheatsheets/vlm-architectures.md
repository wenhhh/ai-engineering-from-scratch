---
id: vlm-architectures
title: 视觉语言模型架构总览
code: VL
subtitle: ViT、模态桥接与 LLM：投影器、Q-Former、Perceiver、门控交叉注意力、训练阶段与配方数值。
hue: 265
sources: phases/04-computer-vision/25-vision-language-models, phases/12-multimodal-ai/03-blip2-qformer-bridge, phases/12-multimodal-ai/04-flamingo-gated-cross-attention, phases/12-multimodal-ai/05-llava-visual-instruction-tuning, phases/12-multimodal-ai/07-open-weight-vlm-recipes, phases/19-capstone-projects/60-projection-layer-modality-align, phases/19-capstone-projects/61-cross-attention-fusion
source_hash: b92752a01ece3c9a
---

## ViT-MLP-LLM 基本范式
type: architecture
from: phases/04-computer-vision/25-vision-language-models/docs/en.md

```arch
node | img | 1,1 | 图像输入 | H x W x 3 | client
node | vit | 2,1 | 视觉编码器 | CLIP-L, SigLIP, DINOv3 | model
node | proj | 3,1 | 投影桥接 | 2-4 层 MLP 或 Q-former | process
node | txt | 1,2 | 文本提示 | | client
node | tok | 2,2 | LLM 分词器 | 文本词元 (M, d_llm) | process
node | cat | 3,2 | 交错或拼接 | LLM 空间内的视觉词元 | process
node | llm | 4,2 | 解码器 LLM | 生成文本回答 | model
edge | img | vit |
edge | vit | proj | (N, d_vit)
edge | proj | cat | (N, d_llm)
edge | txt | tok |
edge | tok | cat |
edge | cat | llm |
```

## 模态桥接机制
type: concepts
from: phases/04-computer-vision/25-vision-language-models/docs/en.md, phases/12-multimodal-ai/03-blip2-qformer-bridge/docs/en.md, phases/12-multimodal-ai/04-flamingo-gated-cross-attention/docs/en.md, phases/19-capstone-projects/60-projection-layer-modality-align/docs/en.md, phases/19-capstone-projects/61-cross-attention-fusion/docs/en.md

- **MLP 投影器**: 由 Linear、GELU、Linear 构成，将 `(N_patches, d_vit)` 映射至 `(N_patches, d_llm)`。
- **Q-Former**: 32 个可学习查询向冻结 ViT 图像块做交叉注意力，输出 32 个视觉词元。
- **Perceiver 重采样器**: 设定 K = 64 个潜变量，无论输入多少图像块均压缩为 64 个词元。
- **门控交叉注意力**: $y = \tanh(\alpha) \cdot \mathrm{cross} + x$，参数 $\alpha$ 初始值为 0。
- **交叉注意力**: 查询 Q 来自文本流，键 K 与值 V 来自图像流。
- **余弦对齐损失**: $1 - \cos(\mathrm{image}, \mathrm{text})$，0 表示完全对齐，2 表示完全相反。
- **DeepStack**: 堆叠多层 ViT 浅深特征，而不只取最后一层。
- **CMER**: 跨模态错误率，指文本置信度高但图文相似度低的输出占比。

## 三阶段训练流程
type: flow
from: phases/04-computer-vision/25-vision-language-models/docs/en.md, phases/12-multimodal-ai/05-llava-visual-instruction-tuning/docs/en.md

1. **模态对齐**: 冻结 ViT 与 LLM，仅在图文对上训练投影器。
2. **LLaVA 第一阶段**: 55.8 万条图文描述对，仅计算描述上的语言模型损失，耗时仅数小时。
3. **联合预训练**: 解冻全部参数，在 5 亿+ 交错图文数据上训练。
4. **指令微调**: 在（图像、问题、回答）三元组上进行微调。
5. **LLaVA 第二阶段**: 在 15.8 万轮视觉指令对话上联合训练投影器与 LLM。

## 代码中的核心任务
type: task-table
span: 2
from: phases/04-computer-vision/25-vision-language-models/docs/en.md, phases/04-computer-vision/25-vision-language-models/code/main.py, phases/12-multimodal-ai/04-flamingo-gated-cross-attention/code/main.py, phases/12-multimodal-ai/05-llava-visual-instruction-tuning/code/main.py, phases/19-capstone-projects/61-cross-attention-fusion/code/main.py

| 任务 | 代码 |
|---|---|
| 构建视觉投影器 | `Projector(vit_dim=768, llm_dim=4096, hidden=4096)` |
| 堆叠多深度 ViT 特征 | `deepstack_features(per_layer_features)` |
| 计算跨模态错误率 CMER | `cross_modal_error_rate(image_emb, text_emb, text_confidence)` |
| 将图像块重采样为固定潜变量 | `perceiver_resampler(patches, num_latents=8, num_blocks=2)` |
| 零门控交叉注意力单步 | `gated_cross_attention_step(text_hidden, visual, alpha=0.0)` |
| 文本词元仅关联最近前置图像 | `interleaved_mask(seq)` |
| 构造含 576 词元的 LLaVA 提示 | `build_llava_prompt(system, user, image_tokens=576)` |
| 生成自回归因果掩码 | `causal_mask(length)` |

## 将图像词元并入文本序列
type: annotated-code
lang: python
from: phases/04-computer-vision/25-vision-language-models/docs/en.md

```python
vision_tokens = self.vit(image)                 # (B, N_patches, d_vit)
vision_embeds = self.projector(vision_tokens)   # (B, N_patches, d_llm)
text_embeds = self.llm.get_input_embeddings()(input_ids)  # (B, M, d_llm)
out = text_embeds.clone()                       # 先拷贝再回填，避免原地改写冲突
for b in range(input_ids.size(0)):              # 逐样本查找占位符位置
    positions = (input_ids[b] == self.image_token_id).nonzero(as_tuple=True)[0]
    out[b, positions] = vision_embeds[b]        # 用视觉嵌入替换 <image> 槽位
```

## 仅训练模态对齐投影层
type: annotated-code
lang: python
from: phases/19-capstone-projects/60-projection-layer-modality-align/code/main.py

```python
cfg = AlignConfig()                    # 维度 768 -> 1024 -> 512，训练 200 步
encoder = VisionEncoder(encoder_cfg).eval()
freeze(encoder)                        # 冻结全部参数 requires_grad_(False)
projector = MLPProjector(cfg.vision_hidden, cfg.projection_hidden, cfg.text_hidden)
with torch.no_grad():
    _, cls = encoder(img)              # 提取 CLS 池化输出且不记录编码器梯度
    text_emb = text(ids)               # 冻结的 MockTextEmbedding 文本嵌入
image_emb = projector(cls)
loss = cosine_alignment_loss(image_emb, text_emb)
```

## 桥接架构关键数值
type: defaults
from: phases/12-multimodal-ai/03-blip2-qformer-bridge/docs/en.md, phases/12-multimodal-ai/04-flamingo-gated-cross-attention/docs/en.md, phases/12-multimodal-ai/05-llava-visual-instruction-tuning/docs/en.md, phases/12-multimodal-ai/07-open-weight-vlm-recipes/docs/en.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| Q-Former 查询数 | 32 | BLIP-2 中参与训练的桥接参数约 1.88 亿 |
| Perceiver 潜变量数 K | 64 | 经过 6 个重采样器块后输出 |
| 门控插入频率（每 M 层） | 4 | Flamingo 方案，alpha 初始化为 0 |
| LLaVA 单图词元数 | 576 | 24x24 网格，MLP 维度 `1024 → 4096 → 4096` |
| AnyRes 单图词元数 | 2880 | 由 336x336 分块切片加缩略图拼接 |
| 词元数量甜点区间 | 576-1024 | 64 个词元对于 OCR 远远不够 |
| 动态分辨率范围 | min 256, max 1280 | 按长边像素限制区间 |

## 故障排查
type: troubleshooting
from: phases/04-computer-vision/25-vision-language-models/docs/en.md, phases/12-multimodal-ai/04-flamingo-gated-cross-attention/docs/en.md, phases/12-multimodal-ai/07-open-weight-vlm-recipes/docs/en.md, phases/12-multimodal-ai/03-blip2-qformer-bridge/docs/en.md, phases/19-capstone-projects/61-cross-attention-fusion/docs/en.md

| 现象 | 原因 | 解决方法 |
|---|---|---|
| 图像词元替换时抛出 `ValueError` | 占位符数量与实际图像块数不匹配 | 提前将每个样本填充至相同词元数 |
| 高置信度却凭空捏造物体 | 网页爬取图文对约 12% 缺乏视觉依据 | 监控 CMER 并把高 CMER 样本转人工复核 |
| 上下方位、数量判断频繁出错 | VLM 在空间推理测试上仅约 50-60% 准确率 | 改用姿态估计、深度或目标检测专有模型 |
| 微调后纯文本能力明显下滑 | 交叉注意力门控打开过快过宽 | 从 alpha=0 启动并检查门控升温调度 |
| OCR 识别效果差 | 保留的视觉词元数量过少 | 提高至 576-1024 个词元或启用 AnyRes |
| 多图上下文迅速写满 | 单图即占 576 词元，视频帧消耗更大 | 改用仅输出 32 词元的 Q-Former 桥接 |

## 缩写词表
type: glossary
from: phases/04-computer-vision/25-vision-language-models/docs/en.md, phases/12-multimodal-ai/03-blip2-qformer-bridge/docs/en.md, phases/12-multimodal-ai/05-llava-visual-instruction-tuning/docs/en.md, phases/19-capstone-projects/61-cross-attention-fusion/docs/en.md

- **VLM**: 视觉语言模型，将图像编码器接入完整大语言模型。
- **ITC**: 图文对比学习，对池化查询向量与文本 CLS 计算 CLIP 风格损失。
- **ITM**: 图文匹配，针对难负样本训练二分类判别器。
- **ITG**: 基于图像的文本生成，在查询输出上计算因果语言模型损失。
- **CMER**: 跨模态错误率，用于量化幻觉问题的核心指标。
- **AnyRes**: 将高分辨率图像切分为图块并与缩略图拼接词元的方法。

## 常见问题
type: qa
from: phases/12-multimodal-ai/03-blip2-qformer-bridge/docs/en.md, phases/12-multimodal-ai/04-flamingo-gated-cross-attention/docs/en.md, phases/12-multimodal-ai/07-open-weight-vlm-recipes/docs/en.md, phases/19-capstone-projects/61-cross-attention-fusion/docs/en.md, phases/19-capstone-projects/60-projection-layer-modality-align/docs/en.md

- **选 Q-Former 还是 MLP？** 词元预算紧张时选 Q-Former；追求单词元信息保真度时选 MLP。
- **选 BLIP-2 还是 Flamingo？** 预算有限的单图问答选 BLIP-2；少样本或多图交错场景选 Flamingo。
- **为什么将 alpha 初始化为 0？** 可确保第 0 步时模型行为与原始预训练纯文本 LLM 完全一致。
- **为什么交叉注意力不加掩码？** 任意文本位置在生成前都应当能看到整张完整图像。
- **为什么用两层 MLP 而不是单层线性层？** GELU 引入了非线性弯折；单层线性变换只能旋转和缩放。
- **做消融实验应先调哪个组件？** 视觉词元数量解释约 60% 的方差，编码器占约 20%，连接器仅占约 5%。

## 默认开源 VLM 实战配方
type: tips
from: phases/12-multimodal-ai/07-open-weight-vlm-recipes/docs/en.md

- 视觉编码器首选 SigLIP 2 SO400m/14；需要分割或定位时再并联 DINOv2 ViT-g/14。
- 连接器直接用两层 MLP 映射图像块词元，除非受词元预算限制，否则跳过 Q-Former。
- 语言底座按成本选 7B、按上限效果选 70B，LLM 自身能力决定了模型上限。
- 数据优先组合 PixMo + ShareGPT4V + Cauldron，稠密人工标注优于模型蒸馏数据。
- 第一阶段固定 384 分辨率对齐，面对 OCR 场景再逐步升至最高 1280 动态分辨率。
- 优先升级视觉编码器而非连接器；将 CLIP 换为 SigLIP 可在 MMMU 上提升 3 分以上。
