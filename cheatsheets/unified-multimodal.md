---
id: unified-multimodal
title: 统一多模态架构
code: UM
subtitle: 选择统一多模态设计方案：离散 NTP、双损失扩散、掩码扩散、解耦编码器、下一尺度预测及全模态流式交互。
hue: 290
sources: phases/08-generative-ai/19-visual-autoregressive-var, phases/12-multimodal-ai/11-chameleon-early-fusion-tokens, phases/12-multimodal-ai/12-emu3-next-token-for-generation, phases/12-multimodal-ai/13-transfusion-autoregressive-diffusion, phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified, phases/12-multimodal-ai/15-janus-pro-decoupled-encoders, phases/12-multimodal-ai/16-mio-any-to-any-streaming
source_hash: 7f3e1ab854d2d772
---

## 四种统一架构横向对比
type: comparison
span: 2
from: phases/12-multimodal-ai/11-chameleon-early-fusion-tokens/docs/en.md, phases/12-multimodal-ai/12-emu3-next-token-for-generation/docs/en.md, phases/12-multimodal-ai/13-transfusion-autoregressive-diffusion/docs/en.md, phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified/docs/en.md, phases/12-multimodal-ai/15-janus-pro-decoupled-encoders/docs/en.md

| 维度 | Chameleon、Emu3 | Transfusion | Show-o | Janus-Pro |
|---|---|---|---|---|
| 图像表示 | 离散 VQ 词元 | 连续 16x16 图像块 | 离散 VQ 词元 | 输入用 SigLIP，输出用 VQ |
| 图像损失 | 下一词元交叉熵 | 流匹配 MSE | 掩码词元交叉熵 | VQ 词元下一词元预测 |
| 图像注意力 | 因果注意力 | 图像块内部双向注意力 | 图像块内部双向注意力 | 文本风格共享主干 |
| 图像解码 | 逐词元 1024–4096 步 | 10–30 步扩散去噪 | ~16 步并行去噪 | 逐词元自回归 |
| 视觉编码器 | 单一 VQ 分词器 | 线性块投影 | 单一 VQ 分词器 | SigLIP 加 VQ 分词器 |
| 主要短板 | 分词器上限与推理慢 | 两种损失权重需精细调参 | 离散分词器存在有损 | 需同时训练两套分词器 |
| 关键指标 | Emu3 FID 5.4 vs SDXL 5.6 | 7B 下比 Chameleon 类高 3–5 FID | ~16 步对比 ~1000 步 | GenEval 0.80 vs DALL-E 3 0.67 |

## 架构选型建议
type: tips
from: phases/12-multimodal-ai/11-chameleon-early-fusion-tokens/docs/en.md, phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified/docs/en.md, phases/12-multimodal-ai/15-janus-pro-decoupled-encoders/docs/en.md, phases/12-multimodal-ai/12-emu3-next-token-for-generation/docs/en.md, phases/08-generative-ai/19-visual-autoregressive-var/docs/en.md, phases/12-multimodal-ai/16-mio-any-to-any-streaming/docs/en.md

- Chameleon 家族：需要用单个解码器同时输出图像生成与图文混排结果时选用。
- 适配器 VLM（LLaVA 家族）：仅需理解任务时选用，能更大程度复用预训练算力。
- Emu3：希望用单一权重加提示词模板同时覆画像生成、感知与视频时选用。
- Transfusion：画质排第一且能承担双损失工程管道复杂度的场景。
- Show-o：需要单个开源模型兼顾文生图、局部重绘与 VQA 且速度适中。
- Janus-Pro：同时需要理解与生成时选用；纯生图优先选 SD3 或 Flux。
- VAR：约 10 步生成类别条件图像，对比 DiT 的 28–50 步。
- MIO：需要单模型语音进、语音出，且首音字节延迟低于 500ms。

## Janus-Pro 解耦路由
type: architecture
from: phases/12-multimodal-ai/15-janus-pro-decoupled-encoders/docs/en.md, phases/12-multimodal-ai/15-janus-pro-decoupled-encoders/code/main.py

```arch
node | img | 1,1 | 输入图像 | | client
node | prompt | 1,2 | 文本提示 | 任务标签选路 | client
node | siglip | 2,1 | SigLIP-SO400m | 接 2 层 MLP |
node | vqin | 2,2 | VQ 分词器 | 可选图像条件 |
node | body | 3,1 | 共享主干 | DeepSeek-MoE-7B | model
node | vqout | 3,2 | 图像 VQ 词元 | 由主干预测 |
node | text | 4,1 | 文本输出 | 自回归生成 |
node | dec | 4,2 | VQ 解码器 | 还原像素 |
edge | img | siglip | 理解路径
edge | img | vqin | 生成路径
edge | prompt | body | 文本词元
edge | siglip | body |
edge | vqin | body |
edge | body | text |
edge | body | vqout |
edge | vqout | dec |
```

## Show-o 掩码采样循环
type: flow
from: phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified/code/main.py, phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified/docs/en.md

1. **Start**: 全部图像词元初始化为 `MASK`；演示采用 `SEQ_LEN` 16 与 `VOCAB` 8。
2. **Schedule**: `cosine_schedule(T)` 为 T=8 步生成每一步的掩码比例。
3. **Predict**: Transformer 并行预测所有被掩码位置的词元分布。
4. **Commit**: 保留置信度最高的词元，`keep_ratio = max(0.15, 1 - ratios[step])`。
5. **Repeat**: 其余置信度较低的位置继续保持掩码进入下一步。
6. **Finish**: 调用 `step_unmask(tokens, prompt_seed, 1.0)` 填满仍未解开的词元。

## 残差多尺度分词器（VAR）
type: annotated-code
lang: python
from: phases/08-generative-ai/19-visual-autoregressive-var/code/main.py

```python
SCALES = (1, 2, 4, 8)                       # 8x8 图像上的 4 个金字塔尺度
CODEBOOK = 16                               # 每个尺度的码本条目数
residual = img.copy()
for scale, book in zip(SCALES, codebooks):
    coarse = downsample(residual, scale)    # 池化下采样到 scale x scale
    tok = encode(coarse, book)              # 查找最近邻码字索引
    recon = book[tok]
    residual = residual - upsample(recon, IMG)  # 保留尚未重建的残差细节
    tokens.append(tok)
out = out + upsample(book[tok], IMG)        # 解码器将所有尺度的重建逐层相加
```

## 双损失训练步（Transfusion）
type: annotated-code
lang: python
from: phases/12-multimodal-ai/13-transfusion-autoregressive-diffusion/code/main.py

```python
weights = {"text_scale": 0, "img_scale": 0, "text_w": 1.0, "img_w": 0.1}
mask = build_mask(tokens)                   # 文本因果掩码，图像块内双向掩码
text_loss = sum(cross_entropy_toy(p) for p in text_probs) / len(text_probs)
t = random.random()                         # 每张图像采样一个时间步 t
xt = (1 - t) * x + t * n                    # 线性插值加噪图像块
target_vel = n - x                          # 流匹配速度场回归目标
img_loss = mse(pred_flat, tgt_flat)         # 流匹配 MSE 损失
total = weights["text_w"] * text_loss + weights["img_w"] * img_loss
```

## 代码中的任务函数
type: task-table
from: phases/08-generative-ai/19-visual-autoregressive-var/code/main.py, phases/12-multimodal-ai/11-chameleon-early-fusion-tokens/code/main.py, phases/12-multimodal-ai/12-emu3-next-token-for-generation/code/main.py, phases/12-multimodal-ai/15-janus-pro-decoupled-encoders/code/main.py, phases/12-multimodal-ai/16-mio-any-to-any-streaming/code/main.py

| 任务 | 代码 |
|---|---|
| 按尺度提取残差 VQ 词元 | `tokenize_multiscale(img, codebooks)` |
| 将 8x8 图像编码为 4 个词元 ID | `image_to_tokens(img)` |
| 统计图像词元消耗量 | `TokCost("image 512x512", 512, 8).tokens()` |
| 混合无分类器引导 Logits | `cfg_mix(cond_logits, uncond_logits, gamma)` |
| 温度 0.8 下带 CFG 采样 | `sample_tokens(cond, uncond, gamma=3.0)` |
| 在理解与生成路径间路由 | `route(prompt)` |
| 划分四模态不重叠词表 | `build_vocab()` |
| 追踪流式首音字节延迟预算 | `streaming_decode_latency(model_size_b=8)` |

## 核心公式
type: concepts
from: phases/08-generative-ai/19-visual-autoregressive-var/docs/en.md, phases/12-multimodal-ai/13-transfusion-autoregressive-diffusion/docs/en.md, phases/12-multimodal-ai/12-emu3-next-token-for-generation/code/main.py, phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified/docs/en.md, phases/12-multimodal-ai/11-chameleon-early-fusion-tokens/docs/en.md, phases/12-multimodal-ai/12-emu3-next-token-for-generation/docs/en.md

- **残差 VQ**: $f \approx \sum_k \mathrm{upsample}(\mathrm{embed}(z_k))$，第 k 尺度补足前 $k-1$ 尺度的残差。
- **流匹配**: $x_t = (1-t) x_0 + t \epsilon$，损失为 $v_\theta(x_t, t)$ 与 $\epsilon - x_0$ 的均方误差。
- **CFG**: `mixed = uncond + gamma * (cond - uncond)`。
- **余弦掩码率**: $\cos(\pi t / 2T)$，第 0 步全遮蔽（1.0），第 T 步无遮蔽。
- **Show-o 损失**: 仅在被遮蔽词元上算交叉熵；文本 NTP 仅遮蔽最后一个词元。
- **Chameleon 词表**: 32,000 个文本词元加 8,192 个图像 ID，共 40,192。
- **Emu3 视频词元**: `32 * 32 * 8 = 8,192` 个词元表示 256x256 8 FPS 的 4 秒视频。

## 关键参数数值
type: defaults
from: phases/12-multimodal-ai/11-chameleon-early-fusion-tokens/docs/en.md, phases/12-multimodal-ai/12-emu3-next-token-for-generation/docs/en.md, phases/12-multimodal-ai/13-transfusion-autoregressive-diffusion/docs/en.md, phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified/docs/en.md, phases/08-generative-ai/19-visual-autoregressive-var/docs/en.md, phases/12-multimodal-ai/16-mio-any-to-any-streaming/docs/en.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| Chameleon 码本大小 K | 8192 | 每张 512x512 图像占 1024 词元 |
| Emu3 码本大小 | 32768 | 每张 512x512 占 4096 词元，PSNR 30.5 dB |
| CFG 引导权重 | 3.0-7.0 | 需同时执行有条件与无条件前向 |
| Emu3 采样温度 | 0.8 | 感知理解任务取 1.0 |
| Transfusion 去噪步数 | 10-30 | 以先验文本为条件去噪 |
| MaskGIT 迭代步数 | 8-16 | 余弦调度表现稳定 |
| VAR 尺度数 K | 10 | 256x256 图像仅需 10 次前向 |
| TTFAB 延迟目标 | <500ms | 实现自然对话体感 |

## 故障排查
type: troubleshooting
from: phases/12-multimodal-ai/11-chameleon-early-fusion-tokens/docs/en.md, phases/12-multimodal-ai/12-emu3-next-token-for-generation/docs/en.md, phases/12-multimodal-ai/13-transfusion-autoregressive-diffusion/docs/en.md, phases/12-multimodal-ai/16-mio-any-to-any-streaming/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 34B 早期融合训练发散 | 深层 Logit 幅值爆炸 | 引入 QK-Norm 并在每次残差相加后加 Dropout |
| 图像 PSNR 卡在 26–28 dB | VQ-VAE 分词器重建上限 | 换用更强分词器或改用连续图像块 |
| 某个损失头压倒另一头 | NTP 与扩散步调度失衡 | 精细调节两项损失权重 |
| 生成图像出现明显伪影 | 采样温度设置过高 | 图像生成固定使用 0.8 温度 |
| 生成图像严重模式坍塌 | 采样温度设置过低 | 适当调高采样温度 |
| 生成一张 512x512 耗时 ~2 分钟 | 30 tok/s 下需生成 4096 词元 | 引入投机解码与 KV 缓存优化 |
| 模型缺乏跨模态上下文能力 | 跳过了交错数据第 2 阶段 | 完整跑完四个课程训练阶段 |
| 语音输出质量差 | 跳过了语音增强第 3 阶段 | 补充第 3 阶段音频训练数据 |

## 术语缩写
type: glossary
from: phases/08-generative-ai/19-visual-autoregressive-var/docs/en.md, phases/12-multimodal-ai/11-chameleon-early-fusion-tokens/docs/en.md, phases/12-multimodal-ai/12-emu3-next-token-for-generation/docs/en.md, phases/12-multimodal-ai/13-transfusion-autoregressive-diffusion/docs/en.md, phases/12-multimodal-ai/16-mio-any-to-any-streaming/docs/en.md

- **VAR**: 视觉自回归（Visual AutoRegressive），在 VQ 网格金字塔上做下一尺度预测。
- **VQ-VAE**: 矢量量化变分自编码器，将连续特征映射为离散码本索引。
- **NTP**: 下一词元预测（Next-Token Prediction），根据前 $0 \dots i$ 个词元预测第 $i+1$ 个。
- **CFG**: 无分类器引导（Classifier-Free Guidance），混合有条件与无条件 Logits。
- **IBQ**: 逆瓶颈量化器（Inverse Bottleneck Quantizer），Emu3 采用的 32768+ 码本分词器。
- **MMDiT**: 多模态 DiT，SD3 采用的联合注意力主干架构。
- **TTFAB**: 首音字节时间（Time-to-First-Audio-Byte），用户说话到首段输出音频的延迟。
- **Residual-VQ**: 堆叠残差码本，底层承载语义内容，高层补充语音韵律。

## 常见问答
type: qa
from: phases/12-multimodal-ai/15-janus-pro-decoupled-encoders/docs/en.md, phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified/docs/en.md, phases/08-generative-ai/19-visual-autoregressive-var/docs/en.md, phases/12-multimodal-ai/13-transfusion-autoregressive-diffusion/docs/en.md, phases/12-multimodal-ai/16-mio-any-to-any-streaming/docs/en.md

- **为什么单一视觉编码器往往兼顾不好？** VQ 离散码语义偏弱，而 SigLIP 特征不擅长像素重建。
- **为什么 Show-o 天然支持局部重绘（Inpainting）？** 其训练目标本就是预测掩码词元，遮住区域直接预测即可。
- **为什么 VAR 生成速度极快？** 每次 Transformer 前向可并行预测整个尺度的全部词元。
- **Transfusion 中文本能看到什么？** 文本看到此前文本与先前图像；图像块可看到此前文本且块内双向可见。
- **为什么 Janus-Pro 大幅领先 Janus？** 参数从 1.3B 扩至 7B，且第 2 阶段训练对从 26M 增至 72M。
- **MIO 如何区分不同模态的词元 ID？** 在统一词表中为每种模态分配互不重叠的 ID 区间。
