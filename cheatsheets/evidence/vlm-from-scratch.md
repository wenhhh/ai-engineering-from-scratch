# Evidence: cheatsheets/vlm-from-scratch.md

缩写: L58 = phases/19-capstone-projects/58-vision-encoder-patches, L59 = phases/19-capstone-projects/59-vit-transformer, L60 = phases/19-capstone-projects/60-projection-layer-modality-align, L61 = phases/19-capstone-projects/61-cross-attention-fusion, L62 = phases/19-capstone-projects/62-vision-language-pretraining, L63 = phases/19-capstone-projects/63-multimodal-eval. d = docs/en.md, c = code/main.py.

## VLM 完整架构栈 (architecture, 7 nodes, 7 edges)
- 图像输入 `224x224x3`: L58/d:27
- `PatchEmbed` 卷积与 196 图像块加 CLS: L58/d:21, 46, 72-74
- `ViT` 12 块、12 头、pre-LN: L59/d:3, 21
- `MLPProjector` 线性、GELU、线性，接入 CLS: L60/d:21, 29-31
- 描述编号与均值池化文本表: L60/d:32-33, 72, L62/d:30
- 解码器含因果自注意力与交叉注意力，图像记忆作 K/V、文本作查询: L61/d:12-14, 31
- InfoNCE 加 LM 联合损失: L62/d:3, 39-40

## 运行各阶段课程 (command-table, 7 rows)
- 第 58 课 `python3 code/main.py` 输出 `(1, 197, 768)` 及 unfold 等价验证: L58/d:81-84, 62
- 第 59 课编码输出 `(1, 197, 768)` 约 86M 参数: L59/d:96-99
- 第 60 课 200 步训练损失约 1.07 降至 0.80: L60/d:74, 79-82
- 第 61 课输出 `(2, 10, text_vocab)`、掩码 `(10, 10)` 与 KV 缓存验证: L61/d:99-102
- 第 62 课 50 步对比损失从 `ln(16) = 2.77` 降至 2.4、LM 从 6.24 降至 4.7: L62/d:86-89
- 第 63 课输出训练前后对比指标: L63/d:97-105
- `python3 -m unittest code/test_main.py`: L58/d:103, L59/d:125, L60/d:108, L61/d:126, L62/d:114, L63/d:131

## 构建与图像编码 (annotated-code, 10 lines)
- `ViTConfig` 默认 224、16、768、12、12: L59/c:49-57
- `VisionEncoder(cfg).eval()`: L59/c:149-160, 186
- `synthesize_image(seed=0)` 生成范围 `[0, 1]` 的 `(1, 3, 224, 224)`: L58/c:132-146
- `tokens, cls = encoder(img)` 输出 `(B, 197, 768)` 与 `(B, 768)`: L59/c:152-153, 162-166, 195
- `sinusoidal_2d` 要求维度能被 4 整除: L58/c:42-50
- `unfold_then_linear(img, weight, bias, cfg.patch_size)`: L58/c:149, 216
- `nn.Conv2d(cfg.in_channels, cfg.hidden, kernel_size=cfg.patch_size, stride=cfg.patch_size)`: L58/c:79-85
- `attn` 与 `ffn` 的 pre-LN 残差连接: L59/c:130-133
- 4 倍宽度 GELU MLP: L59/c:56, 106-119

## 对齐、融合与预训练 (annotated-code, 8 lines)
- `MLPProjector(cfg.vision_hidden, cfg.projection_hidden, cfg.text_hidden)`: L60/c:157
- `freeze(encoder)` 设置 `requires_grad_(False)`: L60/c:124-126, 152
- `cosine_alignment_loss` 求 `1 - cos` 均值: L60/c:113-121
- `causal_mask(10)` 为 `(10, 10)` 下三角矩阵: L61/c:45-46, 239
- `decoder(text_ids, memory, use_cache=True)`: L61/c:183-184, 247
- `info_nce_loss(image_emb, text_emb, self.log_tau)`: L62/c:73-74, 175
- `lm_loss(logits, targets, padding_id=PAD_ID)` 且 `PAD_ID = 0`: L62/c:54, 98-111, 184
- `total = contrast + cfg.lm_weight * lm`: L62/c:247

## VLM 中的三种注意力 (comparison, 6 rows)
- 查询 Query: ViT 图像词元: L59/d:72. 解码器自注意力文本词元: L61/d:52. 交叉注意力文本词元: L61/d:53
- 键与值 K/V: ViT 图像词元: L59/d:72. 解码器文本词元: L61/d:52. 交叉注意力图像记忆词元: L61/d:31, 53
- 掩码: ViT 无掩码: L59/d:72. 解码器因果 `(Nt, Nt)`: L61/d:52. 交叉注意力无掩码: L61/d:53
- 输出形状: ViT `(1, 197, 768)`: L59/d:99. 解码器与交叉注意力 `(B, Nt, hidden)`: L61/d:118
- 原因: 纯编码器双向可见: L59/d:72. 禁止前瞻: L61/d:52. 整张图像可见: L61/d:53, 59
- 缓存机制: 每图仅计算一次图像 K、V: L61/d:63

## 单步预训练流程 (flow, 7 steps)
1. 从 200 对样本无放回抽取 16 对: L62/c:64-65, 244, L62/d:67
2. `encode_image` 返回词元与 `projector(cls)`: L62/c:163-165, 172
3. `TextSideEncoder` 对非填充词元均值池化: L62/c:114-128, 173
4. InfoNCE 归一化后对 `sim` 与 `sim.T` 计算 `cross_entropy` 取均值: L62/c:86-95, L62/d:45
5. 输入 `text_ids[:, :-1]`、目标 `text_ids[:, 1:]`: L62/c:178-179
6. `ignore_index=padding_id` 且 `PAD_ID` 为 0: L62/c:54, 111
7. Adam 优化 `contrast + lm_weight * lm`，每 5 步输出: L62/c:232, 247-259

## 关键形状与参数数字 (concepts, 8 bullets)
- 14x14 网格共 196 块，每块 768 个值: L58/d:21
- 196 个词元产生 38,416 个注意力分数: L58/d:38
- 投影参数 590,592，CLS 占 768: L58/d:58
- 隐藏 768 配 12 头得 `head_dim` 64: L59/d:52
- 每块约 7.1M，12 块共 85M，总计约 86M: L59/d:64-66
- `768 -> 1024 -> 512` 投影器约 1.3M: L60/d:52
- 余弦损失对齐为 0、相反为 2: L60/d:56
- N=50 随机基线 R@1 0.02、R@5 0.10、R@10 0.20: L63/d:74-78

## 模型评估方法 (task-table, 6 rows)
- `build_eval_suite(seed, n_samples, vocab_size, max_len)`: L63/c:173, 301-302
- `recall_at_k(sim, k)` 返回 `(i2t, t2i)`: L63/c:77-97
- `vqa_exact_match(predictions, references)`: L63/c:100-106
- `bleu4(generated, references, smoothing=True)`: L63/c:122-123
- `evaluate(model, suite)`: L63/c:213, 307, 326
- `contrast, lm, _ = model(imgs, ids)`: L63/c:318

## 配置默认值 (defaults, 8 rows)
- `image_size` 224、`patch_size` 16、`hidden` 768: L58/c:23-27, L59/c:50-53
- `depth` 12、`heads` 12、`mlp_ratio` 4.0、`eps` 1e-6: L59/c:54-56, 125
- 对齐训练 `steps` 200、样本对 32、学习率 3e-4: L60/c:55-57
- `projection_hidden` 1024、`text_hidden` 512: L60/c:51-52
- 解码器 `hidden` 256、`heads` 8、`depth` 4、`vision_tokens` 197: L61/c:28-35
- 预训练 `batch_size` 16、`steps` 50、学习率 5e-4: L62/c:65-67
- `lm_weight` 1.0: L62/c:68
- `init_log_tau` 为 `math.log(1.0 / 0.07)`，钳位范围 1e-3 至 100.0: L62/c:69, 89

## 常见报错与修复 (troubleshooting, 8 rows)
- `patch_size` 必须整除 `image_size`: L58/c:31-34
- `PatchEmbed.forward` 空间尺寸不匹配报错: L58/c:94-98
- `sinusoidal_2d` 维度必须能被 4 整除: L58/c:49-50
- `hidden` 不能被 `heads` 整除: L59/c:60-62, L61/c:41
- 无法从 `LESSON_58` 加载第 58 课 `main.py`: L59/c:23, 32-35
- 因果掩码形状不匹配 `(n, n)`: L61/c:69-73
- `replace=False` 时 `batch_size` 超出语料大小: L62/c:234-238
- `k` 不在 `[1, N]` 范围内: L63/c:85-86

## 常见问题 (qa, 4 bullets)
- 150,528 个像素词元的注意力计算成本无法承受: L58/d:19
- 冻结编码器后仅需训练 1.3M 参数的投影器: L60/d:60
- 后期融合保持文本独立且每图仅计算一次图像特征: L61/d:21
- 温度过小引入噪声、过大平滑分布: L62/d:49
