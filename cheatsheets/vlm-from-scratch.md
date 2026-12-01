---
id: vlm-from-scratch
title: 从零构建视觉语言模型
code: BV
subtitle: 分块嵌入、ViT 编码器、MLP 投影器、交叉注意力解码器、InfoNCE 与 LM 预训练及 R@K/EM/BLEU-4 评测。
hue: 25
sources: phases/19-capstone-projects/58-vision-encoder-patches, phases/19-capstone-projects/59-vit-transformer, phases/19-capstone-projects/60-projection-layer-modality-align, phases/19-capstone-projects/61-cross-attention-fusion, phases/19-capstone-projects/62-vision-language-pretraining, phases/19-capstone-projects/63-multimodal-eval
source_hash: 70009b06f92fcb5f
---

## VLM 完整架构栈
type: architecture
from: phases/19-capstone-projects/58-vision-encoder-patches/docs/en.md, phases/19-capstone-projects/59-vit-transformer/docs/en.md, phases/19-capstone-projects/60-projection-layer-modality-align/docs/en.md, phases/19-capstone-projects/61-cross-attention-fusion/docs/en.md, phases/19-capstone-projects/62-vision-language-pretraining/docs/en.md

```arch
node | img | 1,1 | 图像输入 | 224x224x3 | client
node | patch | 2,1 | PatchEmbed | Conv2d, 196 块 + CLS | process
node | vit | 3,1 | ViT | 12 块, 12 头, pre-LN | model
node | proj | 4,1 | MLPProjector | 线性, GELU, 线性 | process
node | text | 1,2 | 描述编号 | 均值池化文本表 | client
node | dec | 3,2 | 解码器 | 因果自注意力 + 交叉注意力 | model
node | loss | 4,2 | 损失函数 | InfoNCE + LM | process
edge | img | patch |
edge | patch | vit | 197 词元
edge | vit | proj | CLS
edge | vit | dec | memory K, V
edge | text | dec | queries
edge | proj | loss | image_emb
edge | dec | loss | logits
```

## 运行各阶段课程
type: command-table
span: 2
from: phases/19-capstone-projects/58-vision-encoder-patches/docs/en.md, phases/19-capstone-projects/59-vit-transformer/docs/en.md, phases/19-capstone-projects/60-projection-layer-modality-align/docs/en.md, phases/19-capstone-projects/61-cross-attention-fusion/docs/en.md, phases/19-capstone-projects/62-vision-language-pretraining/docs/en.md, phases/19-capstone-projects/63-multimodal-eval/docs/en.md

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` (58) | 输出 `(1, 197, 768)` 词元，验证 unfold 与 Conv2d 等价 |
| `python3 code/main.py` (59) | 编码输出 `(1, 197, 768)`，约 86M 参数 |
| `python3 code/main.py` (60) | 训练 200 步，对齐损失从约 1.07 降至约 0.80 |
| `python3 code/main.py` (61) | 验证输出 `(2, 10, text_vocab)`、掩码 `(10, 10)` 与缓存一致性 |
| `python3 code/main.py` (62) | 预训练 50 步，对比损失约 2.77 降至 2.4，LM 从 6.24 降至 4.7 |
| `python3 code/main.py` (63) | 输出 50 步训练前后的各项多模态评测指标 |
| `python3 -m unittest code/test_main.py` | 运行单节课程的单元测试 |

## 构建与图像编码
type: annotated-code
lang: python
from: phases/19-capstone-projects/58-vision-encoder-patches/code/main.py, phases/19-capstone-projects/59-vit-transformer/code/main.py

```python
cfg = ViTConfig()                         # 224 尺寸，16 块，隐藏 768，12 层，12 头
encoder = VisionEncoder(cfg).eval()       # 前端分块加 ViT 编码器堆叠
img = synthesize_image(seed=0)            # 合成范围 [0, 1] 的 (1, 3, 224, 224) 图像
tokens, cls = encoder(img)                # 返回 (1, 197, 768) 词元与 (1, 768) CLS
pos = sinusoidal_2d(grid_h, grid_w, dim)  # 维度 dim 须能被 4 整除
ref = unfold_then_linear(img, weight, bias, cfg.patch_size)
nn.Conv2d(cfg.in_channels, cfg.hidden,
          kernel_size=cfg.patch_size, stride=cfg.patch_size)
x = x + self.attn(self.ln1(x))            # pre-LN 注意力残差连接
x = x + self.ffn(self.ln2(x))             # 4 倍宽度的 GELU MLP 残差块
```

## 对齐、融合与预训练
type: annotated-code
lang: python
from: phases/19-capstone-projects/60-projection-layer-modality-align/code/main.py, phases/19-capstone-projects/61-cross-attention-fusion/code/main.py, phases/19-capstone-projects/62-vision-language-pretraining/code/main.py

```python
projector = MLPProjector(cfg.vision_hidden, cfg.projection_hidden, cfg.text_hidden)
freeze(encoder)                                     # 冻结编码器 requires_grad_(False)
loss = cosine_alignment_loss(image_emb, text_emb)   # 1 - cos 的均值损失
mask = causal_mask(10)                              # (10, 10) 下三角因果掩码
logits = decoder(text_ids, memory, use_cache=True)  # 缓存图像 K、V 记忆向量
contrast, sim = info_nce_loss(image_emb, text_emb, self.log_tau)
lm = lm_loss(logits, targets, padding_id=PAD_ID)    # 忽略编号为 0 的 PAD_ID
total = contrast + cfg.lm_weight * lm
```

## VLM 中的三种注意力
type: comparison
from: phases/19-capstone-projects/59-vit-transformer/docs/en.md, phases/19-capstone-projects/61-cross-attention-fusion/docs/en.md

| 对比维度 | ViT 自注意力 | 解码器自注意力 | 交叉注意力 |
|---|---|---|---|
| 查询（Query） | 图像词元 | 文本词元 | 文本词元 |
| 键与值（K/V） | 图像词元 | 文本词元 | 图像记忆词元 |
| 掩码 | 无掩码 | 因果掩码 `(Nt, Nt)` | 无掩码 |
| 输出形状 | `(B, 197, 768)` | `(B, Nt, hidden)` | `(B, Nt, hidden)` |
| 原因 | 纯编码器且双向可见 | 自回归生成禁止前瞻 | 整张图像全局可见 |
| 缓存机制 | 不使用 | 不使用 | 每图只计算一次图像 K、V |

## 单步预训练流程
type: flow
from: phases/19-capstone-projects/62-vision-language-pretraining/code/main.py, phases/19-capstone-projects/62-vision-language-pretraining/docs/en.md

1. **批次采样**: 从 200 对图文语料中无放回抽取 16 对样本。
2. **图像编码**: 返回图像记忆词元序列与投影后的 `image_emb`。
3. **文本编码**: 对描述编号查表后均值池化得到 `text_emb`。
4. **InfoNCE**: 对双方 L2 归一化，分别沿行与列算交叉熵再求均值。
5. **解码前向**: 输入 `text_ids[:, :-1]` 并预测 `text_ids[:, 1:]`。
6. **LM 损失**: 计算忽略填充符 id 0 的交叉熵损失。
7. **Adam 更新**: 联合优化 `contrast + lm_weight * lm`，每 5 步打印一次日志。

## 关键形状与参数数字
type: concepts
from: phases/19-capstone-projects/58-vision-encoder-patches/docs/en.md, phases/19-capstone-projects/59-vit-transformer/docs/en.md, phases/19-capstone-projects/60-projection-layer-modality-align/docs/en.md, phases/19-capstone-projects/63-multimodal-eval/docs/en.md

- **图像块数量**: 224 / 16 得到 14x14 网格，共 196 个 768 维图像块。
- **注意力开销**: 每层每个头需计算 196 词元间的 38,416 个注意力分数。
- **投影参数量**: ViT-Base/16 投影卷积占 590,592 参数，CLS 词元另增 768 参数。
- **头维度**: 768 / 12 个头得出单头 64 维。
- **编码器体量**: 单块约 7.1M，12 块共约 85M，整套编码器约 86M 参数。
- **投影头规模**: `768 -> 1024 -> 512` 结构的投影器约 1.3M 参数。
- **余弦损失**: 完全对齐为 0，方向相反为 2。
- **随机基线（N=50）**: R@1 为 0.02，R@5 为 0.10，R@10 为 0.20。

## 模型评估方法
type: task-table
span: 2
from: phases/19-capstone-projects/63-multimodal-eval/code/main.py

| 任务 | 代码 |
|---|---|
| 构造评测样本集 | `build_eval_suite(seed, n_samples, vocab_size, max_len)` |
| 计算图文双向召回率 | `i2t, t2i = recall_at_k(sim, k)` |
| 计算 VQA 精确匹配率 | `vqa_exact_match(predictions, references)` |
| 计算文本描述 BLEU-4 | `bleu4(generated, references, smoothing=True)` |
| 汇总全部三项评测指标 | `evaluate(model, suite)` |
| 评测间隙联合前向训练 | `contrast, lm, _ = model(imgs, ids)` |

## 配置默认值
type: defaults
from: phases/19-capstone-projects/58-vision-encoder-patches/code/main.py, phases/19-capstone-projects/59-vit-transformer/code/main.py, phases/19-capstone-projects/60-projection-layer-modality-align/code/main.py, phases/19-capstone-projects/61-cross-attention-fusion/code/main.py, phases/19-capstone-projects/62-vision-language-pretraining/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `image_size`, `patch_size` | 224 | 块大小 16，隐藏层 768 |
| `depth`, `heads` | 12 | `mlp_ratio` 4.0，LayerNorm eps 1e-6 |
| 对齐训练 `steps` | 200 | 32 组图文对，学习率 3e-4 |
| `projection_hidden` | 1024 | `text_hidden` 512 |
| 解码器 `hidden` | 256 | 8 头，4 层深度，197 个视觉词元 |
| 预训练 `batch_size` | 16 | 50 步训练，学习率 5e-4 |
| `lm_weight` | 1.0 | 语言模型损失的加权系数 |
| `init_log_tau` | math.log(1.0 / 0.07) | 温度缩放因子钳位在 1e-3 到 100.0 之间 |

## 常见报错与修复
type: troubleshooting
from: phases/19-capstone-projects/58-vision-encoder-patches/code/main.py, phases/19-capstone-projects/59-vit-transformer/code/main.py, phases/19-capstone-projects/60-projection-layer-modality-align/code/main.py, phases/19-capstone-projects/61-cross-attention-fusion/code/main.py, phases/19-capstone-projects/62-vision-language-pretraining/code/main.py, phases/19-capstone-projects/63-multimodal-eval/code/main.py

| 现象 | 原因 | 解决方法 |
|---|---|---|
| `patch_size ... must divide image_size` | 图像块无法构成整数网格 | 选取能整除图像边长的块尺寸 |
| `PatchEmbed` 报 `spatial mismatch` | 输入图像尺寸与配置不一致 | 将图像缩放到配置的 `image_size` |
| `sinusoidal_2d dim must be divisible by 4` | 隐藏维度不是 4 的倍数 | 使用 4 的整数倍作为隐藏维度 |
| `hidden ... not divisible by heads` | 注意力头维度不是整数 | 选用能整除 `hidden` 的头数 |
| `could not load lesson 58 main.py` | 课程子目录被移动或改名 | 保持同级课程文件夹目录结构完整 |
| `causal mask shape ... does not match` | 掩码形状不等于 `(Nt, Nt)` | 调用 `causal_mask(nt)` 重新生成 |
| `batch_size ... cannot exceed corpus size` | 无放回采样批次过大 | 减小批大小或扩充图文语料对 |
| `k ... not in [1, N]` | 召回 K 值超过候选池大小 | 保证 K 不超过样本总数 N |

## 常见问题
type: qa
from: phases/19-capstone-projects/58-vision-encoder-patches/docs/en.md, phases/19-capstone-projects/59-vit-transformer/docs/en.md, phases/19-capstone-projects/60-projection-layer-modality-align/docs/en.md, phases/19-capstone-projects/61-cross-attention-fusion/docs/en.md, phases/19-capstone-projects/62-vision-language-pretraining/docs/en.md

- **为什么用图像块而不是直接输入像素？** 150,528 个像素词元会让注意力计算彻底失控。
- **为什么对齐阶段要冻结视觉编码器？** 这样只需训练 1.3M 参数的轻量投影器，收敛极快。
- **为什么采用交叉注意力后期融合？** 文本表示保持纯净，且每张图的图像 K、V 只需计算一次。
- **为什么要将温度系数设为可学习参数？** 过小会使梯度带噪，过大则会抹平 softmax 分布。
