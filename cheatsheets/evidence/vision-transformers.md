# Evidence: cheatsheets/vision-transformers.md

缩写: V414 = phases/04-computer-vision/14-vision-transformers, V709 = phases/07-transformers-deep-dive/09-vision-transformers, M01 = phases/12-multimodal-ai/01-vision-transformer-patch-tokens, M06 = phases/12-multimodal-ai/06-any-resolution-patch-n-pack, C58 = phases/19-capstone-projects/58-vision-encoder-patches, C59 = phases/19-capstone-projects/59-vit-transformer. d = docs/en.md, c = code/main.py.

## ViT 流水线 (architecture, 8 nodes, 7 edges)
- 图像输入 `(3, 224, 224)`: V414/d:31
- 图像块嵌入 `conv 16x16 s=16`: V414/d:31
- 展平为 `(196, 768)` 词元序列: V414/d:32
- 前置 `[CLS]`，共 197 个词元: V414/d:33, 64
- 添加可学习位置嵌入 `(197, 768)`: V414/d:34, 74
- N 个 Transformer 编码块（pre-LN）: V414/d:35, 81, 94
- 提取 `[CLS]` 词元输出: V414/d:36
- MLP 分类头: V414/d:37

## 形状与计算成本 (concepts, 8 bullets)
- `(H/P) x (W/P)` 网格，224 配 16 得 14x14 = 196: M01/d:31, 34
- `3 P^2` 个数值，16 x 16 x 3 = 768: M01/d:31, 35
- `nn.Conv2d(3, D, kernel_size=P, stride=P)` 等价于先展开再线性投影: M01/d:38, C58/d:46
- 含 CLS 共 197 个词元，寄存器词元额外计入: M01/d:36, M01/c:49-52
- `196 * 196 = 38,416` 对比 `150,528 * 150,528 = 22.6 billion`: C58/d:38
- `head_dim = hidden / num_heads`，`768 / 12 = 64`: C59/d:52
- 单块约 `12 * 768^2 + 3k = 7.1M`，12 块共 85M: M01/d:83-85
- `3 * P * P * hidden + hidden` 为 590,592: C58/d:54, 58

## 微型 ViT 前向传播 (annotated-code, 8 lines)
- `ViT(image_size=64, patch_size=16, num_classes=10, dim=192, depth=6, num_heads=3)`: V414/c:65
- 前向传播函数体: V414/c:53-60
- 形状 `(N, 16, 192)` 与 `(N, 17, 192)`: V414/d:253
- 使用 `trunc_normal_` 标准差 0.02 初始化 `pos_embed`: V414/c:50
- pre-LN 编码块实现: V414/c:31-36, V414/d:157

## ViT-B 规模的 Pre-LN 块 (annotated-code, 8 lines)
- `ViTConfig` 默认值 224、16、768、depth 12、heads 12: C59/c:49-55
- `qkv` 变形与维度重排及 `q, k, v` 拆分: C59/c:91-92
- 使用 `self.scale = 1.0 / math.sqrt(cfg.head_dim)` 计算分数: C59/c:81, 94
- `F.softmax` 无掩码，双向编码器: C59/c:95, C59/d:72
- pre-LN 残差连接代码行: C59/c:131-132
- FFN 维度从 `hidden` 升至 `4 * hidden` 再回到 `hidden`: C59/d:56
- `tokens, cls = encoder(img)` 输出 `(1, 197, 768)`: C59/c:195, C59/c:165, C59/d:99

## 代码中的核心任务 (task-table, 8 rows)
- `timm.create_model("vit_base_patch16_224", ...)`: V414/d:237
- `patchify(image, patch_size)`: V709/c:17
- `sinusoidal_2d(grid_h, grid_w, dim)`: C58/c:42
- `unfold_then_linear(x, weight, bias, patch_size)`: C58/c:149
- `seq_length(cfg)`: M01/c:49
- `flops_per_forward(cfg)`: M01/c:88
- `pack_batch(images, patch)`: M06/c:42
- `build_dense_mask(pack)`: M06/c:52

## 常用命令 (command-table, 4 rows)
- `python3 code/main.py` (19.58) 输出 `(1, 197, 768)`: C58/d:81, 84
- `python3 code/main.py` (19.59) 约 86M 参数: C59/d:96, 99
- `python3 -m unittest code/test_main.py`: C58/d:103, C59/d:125
- `code/main.py` (12.01) 图像块分词器与几何计算器: M01/d:109

## 模型规模参数 (defaults, 8 rows)
- ViT-B/16 86M，`dim=768, depth=12, heads=12`: V414/d:90, 266
- ViT-Large 约 307M: V709/d:105；`hidden=1024, depth=24, heads=16`: C59/d:105
- ViT-Huge 约 632M: V709/d:105；特征维度 1280: V414/d:57
- SigLIP So400M 400M，`hidden=1152, depth=27, heads=16`: C59/d:68, 105, M01/d:95
- 微型 ViT 2.8M，`dim=192, depth=6`，CPU 运行: V414/d:212, 218
- MLP 4x，2x 欠拟合，8x 过拟合: C59/d:56
- 4 个寄存器词元，DINOv2 与 SigLIP 2: M01/d:52, 98, C59/d:108
- MAE 掩码 75%，编码器仅见 25%: V414/d:124

## 图像块尺寸与词元计数 (defaults, 7 rows)
- 块大小 16 得 196 个词元: V414/d:98
- 块大小 32 得 49 个词元: V414/d:99
- 块大小 8 得 784 个词元，呈平方开销: V414/d:100
- SigLIP 2 SO400m/14（384 分辨率）得 729 个图像块词元: M01/d:94, 96
- NaFlex 预算 256、729、1024: M06/d:70, 136
- AnyRes 672x672 2x2 + 缩略图 = 2880: M06/d:56
- OCR 需 1024-4096 词元，自然照片 256-576: M06/d:89, 91

## 混合批次 Patch-n'-Pack 打包 (flow, 6 steps)
1. 按块大小 14 计算原生网格: M06/d:37
2. 按图像各自展平为序列: M06/d:38
3. 拼接并由偏移生成 `cu_seqlens`: M06/d:39, 79, M06/c:46-49
4. 构造块对角注意力掩码: M06/d:40, 76
5. 分配 2D RoPE 或分数位置: M06/d:41
6. 576 + 256 + 768 拼为 1600 词元序列，无填充: M06/d:43

## 池化与位置编码选择 (concepts, 7 bullets)
- `[CLS]` 词元用于原始 ViT 与 CLIP: M01/d:50
- 均值池化用于 SigLIP 与 DINOv2: M01/d:51
- 4 至 16 个寄存器词元吸收伪影并在交接前丢弃: M01/d:52, 54
- 可学习一维位置编码绑定训练分辨率: M01/d:42
- 固定二维正弦编码零参数，行与列各占半数维度: C58/d:50, 55
- 2D-RoPE 按 `(row, column)` 旋转 q 与 k，无需位置表: M01/d:44, M06/d:137
- 交接给 VLM 时跳过池化: M01/d:54

## 故障排查 (troubleshooting, 8 rows)
- ViT 在 ImageNet-1k 上负于 ResNet，可用 DeiT 或 MAE: V414/d:21, 106, 126
- Post-LN 超过 6-8 层难以训练，应改用 pre-LN: V414/d:94
- 可学习位置表需插值，2D-RoPE 适配任意网格: M01/d:42, 44
- 方形缩放会压扁文字并破坏标签: M06/d:25
- 常规填充浪费超 50% 词元: M06/d:27
- 高范数异常图像块需加入寄存器词元: M01/d:52
- `patch_size` 必须整除 `image_size`: C58/c:31-34
- `sinusoidal_2d` 的维度必须能被 4 整除: C58/c:49-50

## 常见问题 (qa, 5 bullets)
- 150,528 个词元的平方注意力开销过高: M01/d:19, C58/d:19
- pre-LN 无需预热即可稳定训练深层堆叠: V414/d:94
- 14 号块产生更多词元适合 OCR 但速度较慢: M01/d:71, 148
- DINOv2 擅长密集特征，CLIP/SigLIP 适合文本匹配: M01/d:65
- 固定分辨率下可学习位置编码胜出，变化分辨率下正弦编码更佳: C58/d:108
