# Evidence: cheatsheets/vlm-architectures.md

缩写: V25 = phases/04-computer-vision/25-vision-language-models, M03 = phases/12-multimodal-ai/03-blip2-qformer-bridge, M04 = phases/12-multimodal-ai/04-flamingo-gated-cross-attention, M05 = phases/12-multimodal-ai/05-llava-visual-instruction-tuning, M07 = phases/12-multimodal-ai/07-open-weight-vlm-recipes, C60 = phases/19-capstone-projects/60-projection-layer-modality-align, C61 = phases/19-capstone-projects/61-cross-attention-fusion. d = docs/en.md, c = code/main.py.

## ViT-MLP-LLM 基本范式 (architecture, 7 nodes, 6 edges)
- 图像输入 `H x W x 3`: V25/d:31
- 视觉编码器 CLIP-L、SigLIP、DINOv3: V25/d:31, 47
- 2-4 层 MLP 或 Q-former 投影桥接: V25/d:33, 48
- 文本提示、LLM 分词器与 `(M, d_llm)` 文本词元: V25/d:35-36
- 交错或拼接至 LLM 空间内的视觉词元: V25/d:34, 37
- 解码器 LLM 生成文本回答: V25/d:39-40, 49
- 边标注 `(N, d_vit)` 与 `(N, d_llm)`: V25/d:32, 34

## 模态桥接机制 (concepts, 8)
- MLP 投影器 Linear、GELU、Linear 将 `(N_patches, d_vit)` 映射至 `(N_patches, d_llm)`: V25/d:126-130, 136
- Q-Former 32 个可学习查询与冻结 ViT 交互产出 32 个视觉词元: M03/d:29, 40
- Perceiver 重采样器 K = 64 个潜变量，固定输出数量: M04/d:33, 38
- 门控交叉注意力 `tanh(alpha) * cross + x`，alpha 初始 0: M04/d:49, 53
- 交叉注意力 Q 来自一路、K/V 来自另一路: C61/d:146
- 余弦对齐损失 `1 - cos_sim`，范围 0 至 2: C60/d:56
- DeepStack 堆叠多层 ViT 特征: V25/d:55, 272
- CMER 定义: V25/d:95, 274

## 三阶段训练流程 (flow, 5 steps)
1. 对齐阶段冻结 ViT 与 LLM 仅训练图文描述投影器: V25/d:61
2. LLaVA 第一阶段 558k 图文对、LM 损失、耗时数小时: M05/d:55, 57
3. 预训练解冻全部参数、500M+ 交错图文对: V25/d:62
4. 指令微调使用（图像、问题、回答）三元组: V25/d:63
5. LLaVA 第二阶段联合训练投影器与 LLM、158k 对话轮次: M05/d:61

## 代码中的核心任务 (task-table, 8)
- `Projector(vit_dim=768, llm_dim=4096, hidden=4096)`: V25/d:124
- `deepstack_features(per_layer_features)`: V25/c:40
- `cross_modal_error_rate(image_emb, text_emb, text_confidence)`: V25/c:31, V25/d:188
- `perceiver_resampler(patches, num_latents=8, num_blocks=2)`: M04/c:114
- `gated_cross_attention_step(text_hidden, visual, alpha=0.0)`: M04/c:125
- `interleaved_mask(seq)` 仅关联最近前置图像: M04/c:89-91, 146
- `build_llava_prompt(system, user, image_tokens=576)`: M05/c:116
- `causal_mask(length)`: C61/c:45

## 将图像词元并入文本序列 (annotated-code, 7 lines)
- `vision_tokens = self.vit(image)` 及形状注释: V25/d:153
- `vision_embeds = self.projector(vision_tokens)`: V25/d:154
- `text_embeds = self.llm.get_input_embeddings()(input_ids)`: V25/d:157
- `out = text_embeds.clone()`: V25/d:166
- `for b in range(input_ids.size(0)):`: V25/d:168
- `positions = (input_ids[b] == self.image_token_id).nonzero(as_tuple=True)[0]`: V25/d:169
- `out[b, positions] = vision_embeds[b]` 与 `<image>` 占位符: V25/d:174, 178

## 仅训练模态对齐投影层 (annotated-code, 9 lines)
- `cfg = AlignConfig()` 768、1024、512 与 200 步: C60/c:49-56, 207
- `encoder = VisionEncoder(encoder_cfg).eval()`: C60/c:151
- `freeze(encoder)` 设置 `requires_grad_(False)`: C60/c:124-126, 152
- `projector = MLPProjector(...)`: C60/c:157
- `with torch.no_grad()` 下计算 `cls = encoder(img)` 与 `text_emb = text(ids)`: C60/c:171-173
- 冻结的 `MockTextEmbedding` 嵌入表: C60/c:73, 154-155
- `image_emb = projector(cls)`: C60/c:175
- `loss = cosine_alignment_loss(image_emb, text_emb)`: C60/c:176

## 桥接架构关键数值 (defaults, 7)
- Q-Former 32 查询与 188M 参数: M03/d:23
- Perceiver 6 个块后输出 64 潜变量: M04/d:33, 38
- 每 M = 4 层插入门控，alpha 初始 0: M04/d:44, 53
- LLaVA 576 词元、24x24 网格: M03/d:73, MLP `1024 → 4096 → 4096`: M05/d:37
- AnyRes 2880 词元、336x336 切片加缩略图: M05/d:89
- 词元甜点 576-1024，64 个不足以支撑 OCR: M07/d:51
- 动态分辨率长边限制 min 256, max 1280: M07/d:96

## 故障排查 (troubleshooting, 6)
- 图像词元数报错 ValueError 时先预填充对齐: V25/d:170-173
- 约 12% 爬取图文对缺乏视觉依据: V25/d:90；记录 CMER 并转人工复核: V25/d:98
- 空间推理仅 50-60%，需用关键点/姿态、深度或检测模型: V25/d:106
- 微调损害文本能力因门控过宽过快: M04/d:125, alpha 初始 0: M04/d:53, 门控调度: M04/d:150
- OCR 效果差因 64 词元不足，改用 576-1024 词元: M07/d:51, 或对 OCR 启用 AnyRes: M07/d:71
- LLaVA 上下文快速耗尽因单图 576 词元: M03/d:73, 改用 32 词元 Q-Former: M03/d:75, M07/d:53

## 缩写词表 (glossary, 6)
- VLM 为图像编码器连接完整语言模型: V25/d:21
- ITC 图文对比损失: M03/d:47, 129
- ITM 图文匹配二分类: M03/d:48, 130
- ITG 基于图像的文本生成: M03/d:49, 131
- CMER 跨模态错误率定义: V25/d:92, 274
- AnyRes 分块拼接机制: M05/d:165

## 常见问题 (qa, 6)
- 省词元预算选 Q-Former，重单词元质量选 MLP: M03/d:75
- 单图省预算选 BLIP-2，少样本多图选 Flamingo: M04/d:109
- alpha=0 使第 0 步等价于预训练 LLM: M04/d:58
- 交叉注意力无掩码以保证整图全可见: C61/d:59
- 两层配 GELU 引入非线性弯折，线性仅旋转缩放: C60/d:44
- 视觉词元数解释 ~60% 方差、编码器 ~20%、连接器 ~5%: M07/d:81-83

## 默认开源 VLM 实战配方 (tips, 6)
- SigLIP 2 SO400m/14 与分割定位用 DINOv2 ViT-g/14: M07/d:92
- 图像块接 2 层 MLP，非预算受限不用 Q-Former: M07/d:93
- 低成本 7B、高质量 70B: M07/d:94；LLM 规模决定上限: M07/d:55
- PixMo + ShareGPT4V + Cauldron: M07/d:95；人工标注优于蒸馏: M07/d:15, 61
- 阶段 1 固定 384，OCR 任务升至 1280 动态分辨率: M07/d:75, 渐进升温: M07/d:71
- SigLIP 相比 CLIP 在 MMMU 提升 3 分以上: M07/d:41
