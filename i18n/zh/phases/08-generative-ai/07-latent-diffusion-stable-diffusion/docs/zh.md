# 潜空间扩散与稳定扩散

> 在512×512 图像上做像素空间扩散,计算浪费堪称灾难――Rombach等等(2022) 注意,生成图像不需要全部786k维,只需要足够表达语义结构的维度,剩余部分交给单独的解码器――在VAE潜空间里运行扩散,这个想法就是稳定扩散――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 02（VAE），阶段 8 · 06（DDPM），阶段 7 · 09（视觉 Transformer）
**Time:** ~75 分钟

## 问题问题问题

5122 像素空间扩散意味着U-Net 处理形状为`[B, 3, 512, 512]`张量――500M 参数 U-Net 每个采样步骤需要100GFLOPS──50步就是每张图像5 TFLOPS──在十亿张图像上训练,计算账单高得离谱──

多数浮点运算都在把感知上不重要细节传输网络,这些高频纹理本由有损变化自编码器 (编码器) 变化自动编码器,VAE) 压缩掉.

这就是稳定传播方案.SD 1.x/2.x 用860M U-Net 处理.`64×64×4`潜变量,SDXL 用2.6B U-Net 处理`128×128×4`SD3 将 U-Net 换成带流匹配 (Flow Matching) 的扩散变压器 (Difusion Transformer,DiT) ・Flux.1-dev (Black Forest Labs,2024) 提供12B 参数的DiT-MMDiT──它们都运行在同一两个阶段基础上──

## 概念:概念

![潜空间扩散：VAE 压缩与潜空间内的扩散](../assets/latent-diffusion.svg)

**两个阶段，分别训练。**

1. **阶段 1：VAE。**编码器$E(x) \to z$解码器$D(z) \to x$△压缩目标:每个空间轴下采样8倍,再调整通道,使潜变量总大小约为像素数的1/16──损失 = 重建(L1 + 学习感知图像块相似度(学习感知图像块相似度,LPIPS)感知损失) + KL(权重小,不强迫$z$过高斯,因为没有必要从$z$精确采样) 常加入对抗损失训练,使解码图像清晰

2. **阶段 2：在 $z$ 上扩散。**将$z = E(x_{\text{real}})$视为数据,训练U-Net(或DIT)对$z_t$通过扩散采样推理$z_0$再令$x = D(z_0)$,我知道.

**文本条件（Text Conditioning）。**额外两个组件──结文本编码器(SD 1.x 用CLIP-L,SD 2/XL 用CLIP-L+OpenCLIP-G,SD3 和流动用T5-XXL)──交叉注意力(跨度注意力) 注入:每个U-Net块接收`[Q = image features, K = V = text tokens]`并混合──词元(Token) 是对文本影响图像的唯一途径──

**损失函数与第 06 课完全相同。**类似于噪音上的DDPM/流匹配均差 (MSE),只能换数据域.

## 架构变体(建筑变体)

| 模型 | 年份 | 骨干 | 潜变量形状 | 文本编码器 | 参数 |
|-------|------|----------|--------------|--------------|--------|
| SD 1.5 | 2022 | U-Net | 64×64×4 | CLIP-L（77 词元） | 860M |
| SD 2.1 | 2022 | U-Net | 64×64×4 | OpenCLIP-H | 865M |
| SDXL | 2023 | U-Net + 精修器（Refiner） | 128×128×4 | CLIP-L + OpenCLIP-G | 2.6B + 6.6B |
| SDXL-Turbo | 2023 | 蒸馏模型 | 128×128×4 | 同上 | 1 至 4 步采样 |
| SD3 | 2024 | 多模态 DiT（Multimodal DiT，MMDiT） | 128×128×16 | T5-XXL + CLIP-L + CLIP-G | 2B / 8B |
| Flux.1-dev | 2024 | MMDiT | 128×128×16 | T5-XXL + CLIP-L | 12B |
| Flux.1-schnell | 2024 | 蒸馏 MMDiT | 128×128×16 | T5-XXL + CLIP-L | 12B，1 至 4 步 |

趋势:使用DIT 替换U-Net(在潜变量图块上运行变压器),扩大文本编码器(T5 在提示词遵循上优于CLIP),增加潜变量通道(4 → 16 为更多细节留出空间)

```figure
noise-schedule
```

## 动手实现(建立它)

`code/main.py`在第六 课 DDPM 上叠加玩具一维VAE (用于演示的固定0.5倍缩缩编码器及其精确逆操作解码器;真实VAE 会是卷积网络),并通过无分类器引导 (Classifier-Free Guidance,CFG) 加入类别条件.

### 第1步:编码器与解码器(第一步:编码器/解码器)

```python
def encode(x):    return x * 0.5          # toy "compression" to smaller scale
def decode(z):    return z * 2.0
```

实际上,AE有很好的训练权重.$z$上运行,无需关心原始数据空间――

### 第2步:在`z`空间扩散(步骤2:在z空间中扩散)

网络看到的数据是与第06课相同的DDPM$z = E(x)$采样$z_0$后,用$D(z_0)$解码.

### 第3步:无分类器引导(步骤3:无分类器引导)

训练时以10% 概率丢弃类别标签(换为空词元) ――推理时计算 $\epsilon_{\text{cond}}$与$\epsilon_{\text{uncond}}$然后:

```python
eps_cfg = (1 + w) * eps_cond - w * eps_uncond
```

$w = 0$表示无引导(完整多样性),$w = 3$是默认值,$w = 7+$过度化

### 第4步:文本条件,概念而非代码(步骤4:文本条件 (概念,不是代码))

用结文本编码器的输出替换类别标签.通过交叉注意力将文本嵌入输入U-Net:

```python
h = h + CrossAttention(Q=h, K=text_embed, V=text_embed)
```

这就是类型条件扩散模型与稳定扩散唯一的实质差异.

## 常见陷 (陷)

- **VAE 尺度不匹配。**SD 1.x VAE 编码后应用缩放常量`scaling_factor ≈ 0.18215`忘记它会让U-Net在差异严重的错误的潜变量上训练.
- **文本编码器静默出错。**需要至少128个词元的T5-XXL,回归仅 CLIP 会损失信息――必需检查`use_t5=True`否则提示词保真度骤降.
- **混用潜空间。**由于使用者不适应,可使用 SD3 式.
- **CFG 太高。** `w > 10`产生过和、油图像,过拟合提示词而牺牲多样性.`w = 3-7`,我知道.
- **负向提示词泄漏。**空负向提示词变成空词元;有内容的负向提示词成为$\epsilon_{\text{uncond}}$两者不同,有些流水线默默认使用空词元

## 实际应用 (使用它)

2026年生产技术:

| 目标 | 推荐骨干 |
|--------|----------------------|
| 窄领域、成对数据、从零训练模型 | SDXL 微调（LoRA／全量），交付最快 |
| 开放领域文生图、开放权重 | Flux.1-dev（12B，Apache／非商业）或 SD3.5-Large |
| 最快推理、开放权重 | Flux.1-schnell（1 至 4 步，Apache）或 SDXL-Lightning |
| 最佳提示词遵循、托管 | GPT-Image／DALL-E 3（仍然）、Midjourney v7、Imagen 4 |
| 编辑工作流 | Flux.1-Kontext（2024 年 12 月），原生接收图像与文本 |
| 研究、基线 | SD 1.5，虽旧但研究充分 |

## 交付成果(发送它)

保存`outputs/skill-sd-prompter.md`△技能接收文本提示词与目标风格,输出:模型与检查点、CFG 尺度、采样器、负向提示词、分辨率、可选控制网/IP-适配器组合,以及逐步质量检查清单──

## 练习(练习)

1. **简单。**使用引导 $w \in \lbrace 0, 1, 3, 7, 15 \rbrace$运行`code/main.py`根据类别记录样本平均值.$w$下类平均值偏离并超出真实数据平均值?
2. **中等。**玩具线性编码器将被换成带重建损失的tanh-MLP编码器和解码器.
3. **困难。**用扩散器 配置真实稳定扩散 推理:加载 `sdxl-base`运行 30 个 爱勒步并计时时――再换成`sdxl-turbo`其他类型的类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类型,类,类型,类,类,类型,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,类,

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 第一阶段（First Stage） | “VAE” | 训练好的编码器与解码器，将 512² 压缩为 64²。 |
| 第二阶段（Second Stage） | “U-Net” | 潜空间上的扩散模型。 |
| CFG | “引导尺度” | $(1+w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$；调节条件强度。 |
| 空词元（Null Token） | “空提示词嵌入” | 用于 $\epsilon_{\text{uncond}}$ 的无条件嵌入。 |
| 交叉注意力（Cross-attention） | “文本进入的方式” | 每个 U-Net 块将文本词元作为 K 和 V 进行注意力计算。 |
| DiT | “扩散 Transformer” | 用潜变量图块上的 Transformer 替代 U-Net，扩展性更好。 |
| MMDiT | “多模态 DiT” | SD3 架构，文本与图像流通过联合注意力交互。 |
| VAE 缩放因子（VAE Scaling Factor） | “魔法数字” | 潜变量除以约 5.4，让扩散在单位方差空间运行。 |

## 生产说明:在 8GB 消费级 GPU 上运行Flux-12B(生产注:运行Flux-12B在8GB消费 GPU上)

参考流动集成是我只有消费级GPU,能交付吗?的典型方案――技巧是将在推理文献中的同一套调节方法应用到扩散的DIT:

1. **错峰加载（Staggered Loading）。**流有四个无需同时留在显存的网络:T5-XXL 文本编码器(fp32 约10GB) 、CLIP-L(小) 、12B MMDiT,以及VAE──先编码提示词,*删除*编码器,加载DiT,去噪声,*删除*DiT,再加载VAE 解码──消费级 8GB GPU 每次只能容纳一个阶段──
2. **通过 bitsandbytes 做 4 位量化（Quantization）。**T5 编码器和DiT 都使用`BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_compute_dtype=torch.bfloat16)`记忆量减少8倍;根据Aritra的基准测试
3. **CPU 卸载（CPU Offload）。** `pipe.enable_model_cpu_offload()`随着前进传播自动在CPU与GPU之间交换模块──延迟增加10%至20%,但让流水线能够运行──

内存计算:量化 T5 为`10 GB T5 / 8 = 1.25 GB`量化了`12 B params × 0.5 bytes = ~6 GB`量并行 (Tensor Parallelism,TP) =1 推理的极端形态:无模型并行,量化到极致――生产会在H100上运行 TP=2或 TP=4;单台开发笔记本则使用此方案――

## 延伸阅读(进一步阅读)

- [Rombach 等（2022）：使用潜空间扩散模型合成高分辨率图像（High-Resolution Image Synthesis with Latent Diffusion Models）](https://arxiv.org/abs/2112.10752)稳定扩散
- [Podell 等（2023）：SDXL：改进潜空间扩散模型以合成高分辨率图像（SDXL: Improving Latent Diffusion Models for High-Resolution Image Synthesis）](https://arxiv.org/abs/2307.01952)没有什么可做.
- [Peebles 与 Xie（2023）：使用 Transformer 的可扩展扩散模型（Scalable Diffusion Models with Transformers，DiT）](https://arxiv.org/abs/2212.09748)现在,我们要做什么?
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206)其他:SD3、MMDiT──
- [Ho 与 Salimans（2022）：无分类器扩散引导（Classifier-Free Diffusion Guidance）](https://arxiv.org/abs/2207.12598)其他国家
- [Labs（2024）：Flux.1，Black Forest Labs 公告（Black Forest Labs announcement）](https://blackforestlabs.ai/announcing-black-forest-labs/)流动第一系列
- [Hugging Face Diffusers 文档](https://huggingface.co/docs/diffusers/index)查查点的参考实现:
