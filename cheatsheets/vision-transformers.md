---
id: vision-transformers
title: 视觉 Transformer 与图像块词元
code: VT
subtitle: 分块、嵌入、添加 CLS 与位置编码并运行 Pre-LN 块；涵盖词元计数、参数计算与任意分辨率打包。
hue: 220
sources: phases/04-computer-vision/14-vision-transformers, phases/07-transformers-deep-dive/09-vision-transformers, phases/12-multimodal-ai/01-vision-transformer-patch-tokens, phases/12-multimodal-ai/06-any-resolution-patch-n-pack, phases/19-capstone-projects/58-vision-encoder-patches, phases/19-capstone-projects/59-vit-transformer
source_hash: 75419a9d2b4e8c01
---

## ViT 流水线
type: architecture
from: phases/04-computer-vision/14-vision-transformers/docs/en.md

```arch
node | img | 1,1 | 图像输入 | (3, 224, 224) | client
node | patch | 2,1 | 图像块嵌入 | conv 16x16 s=16 | process
node | flat | 3,1 | 展平 | (196, 768) 词元 | process
node | cls | 4,1 | 前置 [CLS] | 197 个词元 | store
node | pos | 4,2 | 加学习位置 | (197, 768) | store
node | enc | 3,2 | N 个编码块 | pre-LN | gpu
node | take | 2,2 | 取 [CLS] 输出 | | process
node | head | 1,2 | MLP 分类头 | | model
edge | img | patch |
edge | patch | flat |
edge | flat | cls |
edge | cls | pos |
edge | pos | enc |
edge | enc | take |
edge | take | head |
```

## 形状与计算成本
type: concepts
from: phases/12-multimodal-ai/01-vision-transformer-patch-tokens/docs/en.md, phases/19-capstone-projects/58-vision-encoder-patches/docs/en.md, phases/19-capstone-projects/59-vit-transformer/docs/en.md, phases/04-computer-vision/14-vision-transformers/docs/en.md

- **网格**: $(H/P) \times (W/P)$ 个图像块；224 尺寸配 16 块得 14x14 = 196 个词元。
- **图像块向量**: $3P^2$ 个值；当 P = 16 时为 768 维。
- **线性投影**: `nn.Conv2d(3, D, kernel_size=P, stride=P)` 等价于先展开（unfold）再做线性映射。
- **序列长度**: 图像块 + 1 个 CLS + 寄存器词元；ViT-B/16 在 224 下为 197。
- **注意力开销**: $n^2$；196 个词元产生 38,416 个分数，150,528 像素则达 226 亿个。
- **注意力头维度**: `head_dim = hidden / num_heads`；768 / 12 = 64。
- **单块参数量**: $12 D^2$ + 3k；在 D = 768 时约 7.1M，12 块共 85M。
- **分块嵌入参数量**: `3 * P * P * hidden + hidden`；ViT-Base/16 为 590,592。

## 微型 ViT 前向传播
type: annotated-code
lang: python
from: phases/04-computer-vision/14-vision-transformers/code/main.py, phases/04-computer-vision/14-vision-transformers/docs/en.md

```python
vit = ViT(image_size=64, patch_size=16, num_classes=10, dim=192, depth=6, num_heads=3)
x = self.patch(x)                                 # (N, 16, 192)
cls = self.cls_token.expand(x.size(0), -1, -1)
x = torch.cat([cls, x], dim=1)                    # (N, 17, 192)
x = x + self.pos_embed                            # 可学习参数，trunc_normal 标准差 0.02
for blk in self.blocks:
    x = blk(x)                                    # 先做 pre-LN 注意力，再接 MLP
return self.head(self.ln(x[:, 0]))                # 仅根据 [CLS] 词元分类
```

## ViT-B 规模的 Pre-LN 块
type: annotated-code
lang: python
from: phases/19-capstone-projects/59-vit-transformer/code/main.py, phases/19-capstone-projects/59-vit-transformer/docs/en.md

```python
cfg = ViTConfig()                                 # 224 尺寸，块 16，隐藏 768，12 层，12 头
qkv = self.qkv(x).reshape(b, n, 3, h, hd).permute(2, 0, 3, 1, 4)
q, k, v = qkv[0], qkv[1], qkv[2]
scores = (q @ k.transpose(-2, -1)) * self.scale   # 缩放系数为 1 / sqrt(head_dim)
attn = F.softmax(scores, dim=-1)                  # 无掩码，编码器采用双向注意力
x = x + self.attn(self.ln1(x), store_attn=store_attn)
x = x + self.ffn(self.ln2(x))                     # 隐藏维先升至 4 倍再还原
tokens, cls = encoder(img)                        # 输出形状 (1, 197, 768) 与 (1, 768)
```

## 代码中的核心任务
type: task-table
from: phases/04-computer-vision/14-vision-transformers/docs/en.md, phases/19-capstone-projects/58-vision-encoder-patches/code/main.py, phases/12-multimodal-ai/01-vision-transformer-patch-tokens/code/main.py, phases/12-multimodal-ai/06-any-resolution-patch-n-pack/code/main.py, phases/07-transformers-deep-dive/09-vision-transformers/code/main.py

| 任务 | 代码 |
|---|---|
| 加载预训练 ViT-B/16 | `timm.create_model("vit_base_patch16_224")` |
| 标准库切分扁平图像块 | `patchify(image, patch_size)` |
| 生成固定二维位置表 | `sinusoidal_2d(grid_h, grid_w, dim)` |
| 验证 Conv2d 等价数学 | `unfold_then_linear(x, weight, bias, patch_size)` |
| 计算词元序列长度 | `seq_length(cfg)` |
| 计算前向传播 FLOPs | `flops_per_forward(cfg)` |
| 混合尺寸图像打包 | `pack_batch(images, patch)` |
| 构造块对角注意力掩码 | `build_dense_mask(pack)` |

## 常用命令
type: command-table
from: phases/19-capstone-projects/58-vision-encoder-patches/docs/en.md, phases/19-capstone-projects/59-vit-transformer/docs/en.md, phases/12-multimodal-ai/01-vision-transformer-patch-tokens/docs/en.md

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` (19.58) | 前端分块输出形状 `(1, 197, 768)` |
| `python3 code/main.py` (19.59) | 完整编码器，约 86M 参数 |
| `python3 -m unittest code/test_main.py` | 运行形状与数学等价性测试 |
| `code/main.py` (12.01) | 图像块分词器与几何尺寸计算器 |

## 模型规模参数
type: defaults
from: phases/04-computer-vision/14-vision-transformers/docs/en.md, phases/07-transformers-deep-dive/09-vision-transformers/docs/en.md, phases/19-capstone-projects/59-vit-transformer/docs/en.md, phases/12-multimodal-ai/01-vision-transformer-patch-tokens/docs/en.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| ViT-B/16 | 86M | dim=768，depth=12，heads=12 |
| ViT-Large | ~307M | hidden=1024，depth=24，heads=16 |
| ViT-Huge | ~632M | 特征维度 1280 |
| SigLIP So400M | 400M | hidden=1152，depth=27，heads=16 |
| 微型 ViT（第 4.14 课） | 2.8M | dim=192，depth=6，适配 CPU |
| MLP 扩展倍率 | 4x | 2x 易欠拟合，8x 易过拟合 |
| 寄存器词元数 | 4 | DINOv2 与 SigLIP 2 采用 |
| MAE 掩码比例 | 75% | 编码器仅处理可见的 25% |

## 图像块尺寸与词元计数
type: defaults
from: phases/04-computer-vision/14-vision-transformers/docs/en.md, phases/12-multimodal-ai/01-vision-transformer-patch-tokens/docs/en.md, phases/12-multimodal-ai/06-any-resolution-patch-n-pack/docs/en.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| 224 分辨率，块大小 16 | 196 tokens | 标准配置 |
| 224 分辨率，块大小 32 | 49 tokens | 速度更快但分辨率更低 |
| 224 分辨率，块大小 8 | 784 tokens | 粒度更细，注意力呈平方开销 |
| SigLIP 2 SO400m/14（384） | 729 patch tokens | 2026 默认 VLM 视觉塔 |
| NaFlex 词元预算 | 256, 729, 1024 | 单个检查点，推理时按需选取 |
| AnyRes 672x672（2x2 + 缩略图） | 2880 | 4 * 576 + 576 |
| OCR 与文档任务 | 1024-4096 tokens | 自然照片仅需 256-576 |

## 混合批次 Patch-n'-Pack 打包
type: flow
from: phases/12-multimodal-ai/06-any-resolution-patch-n-pack/docs/en.md, phases/12-multimodal-ai/06-any-resolution-patch-n-pack/code/main.py

1. **网格切分**: 按块大小 14 计算每张图的原生图像块网格。
2. **序列展平**: 每张图各自展平为独立的可变长词元序列。
3. **序列拼接**: 将全部序列拼接为一条序列，偏移量构成 `cu_seqlens`。
4. **掩码隔离**: 构造块对角注意力掩码，使图像块仅关注同图内部。
5. **位置编码**: 为每个图像块分配 2D RoPE 或分数坐标位置。
6. **打包结果**: 576 + 256 + 768 个词元合并为 1600 词元序列，零填充浪费。

## 池化与位置编码选择
type: concepts
from: phases/12-multimodal-ai/01-vision-transformer-patch-tokens/docs/en.md, phases/07-transformers-deep-dive/09-vision-transformers/docs/en.md, phases/19-capstone-projects/58-vision-encoder-patches/docs/en.md, phases/12-multimodal-ai/06-any-resolution-patch-n-pack/docs/en.md

- **[CLS] 词元**: 其最终隐藏状态代表整张图像；原始 ViT 与 CLIP 采用该设计。
- **均值池化**: 对全部图像块输出取平均；SigLIP 与 DINOv2 采用该方式。
- **寄存器词元**: 额外加入 4 至 16 个词元吸收高范数伪影，送入 LLM 前将其丢弃。
- **可学习一维位置编码**: 将模型绑定到训练时的固定分辨率。
- **二维正弦编码**: 固定无参（0 参数），维度一半编码行、另一半编码列。
- **2D-RoPE 与 M-RoPE**: 按 `(row, col)` 旋转 q 与 k，无需维护位置查找表。
- **交接给 VLM**: 跳过池化步骤，每个图像块直接作为 LLM 的输入词元。

## 故障排查
type: troubleshooting
from: phases/04-computer-vision/14-vision-transformers/docs/en.md, phases/12-multimodal-ai/01-vision-transformer-patch-tokens/docs/en.md, phases/12-multimodal-ai/06-any-resolution-patch-n-pack/docs/en.md, phases/19-capstone-projects/58-vision-encoder-patches/code/main.py, phases/19-capstone-projects/59-vit-transformer/code/main.py

| 现象 | 原因 | 解决方法 |
|---|---|---|
| ViT 在 ImageNet-1k 上逊于 ResNet | 缺乏 CNN 归纳偏置且数据量不足 | 采用 DeiT 训练配方或 MAE 预训练 |
| 深层编码器难以收敛训练 | 超过 6-8 层后使用 Post-LN | 改用 pre-LN 结构 |
| 更换分辨率导致位置失效 | 使用了可学习一维位置表 | 对位置表插值，或改用 2D-RoPE |
| 文字被压扁或图表标签丢失 | 强制缩放为正方形尺寸 | 按图像原生分辨率编码 |
| 超过 50% 的词元是填充 | 对齐填充至最长边尺寸 | 使用带注意力掩码的 Patch-n'-Pack |
| 出现高范数异常图像块 | 缺乏汇集注意力的吸收词元 | 添加寄存器词元 |
| 网格计算抛出 ValueError | `patch_size` 不能整除 `image_size` | 选用能整除图像尺寸的分块大小 |
| `sinusoidal_2d` 抛出异常 | 特征维度无法被 4 整除 | 选用 4 的倍数的特征维度 |

## 常见问题
type: qa
from: phases/04-computer-vision/14-vision-transformers/docs/en.md, phases/07-transformers-deep-dive/09-vision-transformers/docs/en.md, phases/12-multimodal-ai/01-vision-transformer-patch-tokens/docs/en.md, phases/19-capstone-projects/58-vision-encoder-patches/docs/en.md

- **为什么用图像块而不是直接输入像素？** 224x224 图像含 150,528 个像素词元，注意力开销呈平方级爆炸。
- **为什么选择 pre-LN？** 无需繁琐预热即可稳定训练深层堆叠块。
- **选 14 还是 16 大小的图像块？** 14 号块产生更多词元，适合 OCR 等密集任务，但计算更慢。
- **密集视觉特征该选哪个主干？** DINOv2 擅长密集特征；需匹配文本时选用 CLIP 或 SigLIP。
- **用可学习位置编码还是正弦编码？** 固定分辨率下可学习编码占优；分辨率动态变化时正弦编码更稳妥。
