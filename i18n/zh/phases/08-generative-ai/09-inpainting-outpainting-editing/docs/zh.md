# 局部重绘、扩图与图像编辑(涂料,外涂 &图像编辑)

> 文生图创建新内容,局部重绘修改已有内容――在生产中,70%可计费图像工作是编辑:换背景、去标志、扩画布、重生一只手――局部重绘是扩散发挥价值的地方――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 8 · 08（ControlNet 与 LoRA）
**Time:** ~75 分钟

## 问题问题问题

客户发来一张完美的产品图片,背景却有分散的注意力标牌――你想抹掉标牌,剩余的图像完全不变――不能从零文生图,否则颜色,光照,产品角度都会改变――你只想重新生成*掩码区域*,并让它遵循周围的下文――

这就是局部重绘染.

- **局部重绘（Inpainting）。**重新生成掩码内部,保留外部像素.
- **扩图（Outpainting）。**重新生成掩码外部 (或画布外),保留内部――
- **图像编辑（Image Editing）。**重新生成整张图,但保持与原图的语义或结构一致.

2026年每条扩散流水线都提供局部重绘模式:Flux.1-Fill、稳定扩散油漆、SDXL-Inpaint、DALL-E 3 Edit──它们遵循相同的原理──

## 概念:概念

![局部重绘：感知掩码的去噪，通过重新注入保留上下文](../assets/inpainting.svg)

### 朴素方法及其问题(这个天真的方法 (以及为什么这是错误的))

带掩码运行标准文生图. 每个采样步骤,把带噪声潜变量的非掩码区域替换为干净图像正向扩散后的结果.

### 专用局部重绘模型 (正确的涂料模型)

训练修改后的U-Net,输入通道从4 改为9:

```text
input = concat([ noisy_latent (4ch), encoded_image (4ch), mask (1ch) ], dim=channel)
```

额外通道是AE编码后的源图像副本和单通道掩码――训练时随时遮盖图像区域,让模型只对掩码区进行噪音;非掩码区作为干净信号条件提供――推理时模型可以看到掩码周围内容,生成协调补充――

采用这种 9 通道 (或类似) 输入──散器 提供`StableDiffusionInpaintPipeline`,我知道.`FluxFillPipeline`,我知道.

### 编辑:无需重训的编辑:SDEdit (Meng等,2022) 免费编辑

为了增加噪音的源,`t`然后用新提示词将反向链从`t`运行到0──无需重训──起始`t`在保真度与创作自由间权衡:

- `t/T = 0.3`→ 几乎与图源相同,只有小幅风格变化
- `t/T = 0.6`→ 中度编辑,保留粗结构
- `t/T = 0.9`几乎纯粹的噪音产生,极少保留源图

### 根据"中文版"的规定,

在`(input_image, instruction, output_image)`三元组上微调扩散模型――推理时同时输入图像和文本指令――为条件――有两个无分类器导导――Classifier-Free Guidance,CFG) 尺度:图像尺度、文本尺度――

### 重新涂料 (Lugmayr等,2022)

保留标准无条件扩散模型──在每反向步骤重采样,偶尔跳回更大的噪音状态并重新生成,从而避免边界伪影──没有训练好的局部重绘模型在使用时──

```figure
inpaint-mask-reinject
```

## 动手实现(建立它)

`code/main.py`在五维数据实现玩具一维局部重绘方案. 我们在五维混合数据上训练了DDPM,每个样本由两个中的五个浮点组成.

### 第1步:五维 DDPM 数据

```python
def sample_data(rng):
    cluster = rng.choice([0, 1])
    center = [-1.0] * 5 if cluster == 0 else [1.0] * 5
    return [c + rng.gauss(0, 0.2) for c in center], cluster
```

### 第2步:在全部五维上训练去噪音器 (第2步:列车指标所有五个)

标准 DDPM──网络对五维带噪音输入输出五维噪音预测──

### 第3步:推理时执行感知掩码的反向过程

```python
def inpaint_step(x_t, mask, clean_image, alpha_bars, t, rng):
    # replace unmasked dims with a freshly noised version of the clean source
    a_bar = alpha_bars[t]
    for i in range(len(x_t)):
        if not mask[i]:
            x_t[i] = math.sqrt(a_bar) * clean_image[i] + math.sqrt(1 - a_bar) * rng.gauss(0, 1)
    # ...then run the normal reverse step on x_t
```

这是简单的方法,对玩具一维数据有效.

### 第4步:扩图(步骤4:外漆)

扩图就是反转掩码的局部重绘:遮住新建的、原本不存在的画布,使用原图填补其余部分──训练目标完全相同──

## 常见陷 (陷)

- **接缝（Seams）。**简单方法留下可见边界,因为梯度信息不能跨越掩码――修复:掩码膨胀 8至16像素,或使用专用局部重绘模型――
- **掩码泄漏（Mask Leakage）。**条件图像未遮盖区域质量差或有噪音,会污染掩码内产生.
- **CFG 与掩码大小交互。**高CFG加小掩码会产生过和补丁──小编辑降低CFG──
- **SDEdit 保真度断崖。**从`t/T = 0.5`到了`t/T = 0.6`通过搜索并保存检查点.
- **提示词不匹配。**提示词应描述*整张*图像,而不仅仅是新内容──用只猫坐在椅子上,而不是只猫──

## 实际应用 (使用它)

| 任务 | 流水线 |
|------|----------|
| 移除物体，小掩码 | SD-Inpaint 或 Flux-Fill，标准提示词 |
| 替换天空 | SD-Inpaint + “日落时的蓝天” |
| 扩展画布 | SDXL 扩图模式（8px 羽化）或 Flux-Fill 配扩图掩码 |
| 重新生成手／脸 | SD-Inpaint，提示词重新描述主体，另加 ControlNet-Openpose |
| 改变一个区域的风格 | 在掩码区以 `t/T=0.5` 运行 SDEdit |
| “改成日落” | InstructPix2Pix 或 Flux-Kontext |
| 替换背景 | SAM 掩码 → SD-Inpaint |
| 超高保真 | 最难情况用 Flux-Fill 或 GPT-Image（托管） |

标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签

## 交付成果(发送它)

保存`outputs/skill-editing-pipeline.md`△技能接收原图,编辑描述,可选掩码,输出:掩码生成方法,基模型,CFG尺度,图像与文本) △SDEdit-t或局部重绘模式,以及质量检查清单.

## 练习(练习)

1. **简单。**在`code/main.py`中将被遮维度比例从0.2 改为0.8 .
2. **中等。**实现重绘:每第十个反向步骤跳回5步,再再再去噪音.
3. **困难。**用拥抱面部扩散器 在 20个个人的面部重生任务上比较 SD 1.5 涂料 + 控制网-开放和流动.1-填充.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 局部重绘（Inpainting） | “填洞” | 重新生成掩码内部，保留外部像素。 |
| 扩图（Outpainting） | “扩画布” | 重新生成画布外部，保留内部。 |
| 9 通道 U-Net（9-channel U-Net） | “专用局部重绘模型” | 输入为 `noisy \| encoded-source \| mask` 的 U-Net。 |
| SDEdit | “带噪声等级的图生图” | 加噪至时间 `t`，用新提示词去噪。 |
| InstructPix2Pix | “纯文本编辑” | 在（图像、指令、输出）三元组上微调扩散。 |
| RePaint | “无需重训” | 反向过程周期性加噪，以减少接缝。 |
| SAM | “Segment Anything” | 通过点击或框选生成掩码，配合局部重绘。 |
| Flux-Kontext | “带上下文编辑” | 接收参考图与编辑指令的 Flux 变体。 |

## 生产说明:编辑流水线对延迟敏感(制作注:编辑管道是延迟敏感的)

用户编辑图像时预期往返低于5秒――L4 上10242 的30步SDXL-Inpaint 需要3至4秒,另有SAM 掩码生成(约200 ms) 和VAE 编解码(合计约500 ms) ⋅生产角度看,它受首词元时间(时间到第一代币,TTFT) 而不是吞吐量限制:批大小1、低并发,应最小化每个阶段:

- **SAM-H 较慢。**总体而言,这是一项非常重要的任务.
- **尽可能跳过编码。** `pipe.image_processor.preprocess(img)`编码为潜变量──若保持上次生成的潜变量(代编辑界面很常见),通过 `latents=...`直接传入,跳过一次VAE编码.
- **掩码膨胀也影响吞吐量。**微掩码意味着大部分的U-Net前向传播被浪费,因为未遮蔽的像素无论如何都会被固定.`diffusers`的`StableDiffusionInpaintPipeline`始终运行完整的U-Net;只有9通道专用局部重绘变体利用掩码计算――
- **Flux-Kontext 是 2025 年的答案。**对于`(source_image, instruction)`单次前向传播,无独立掩码,无SDEdit 噪声扫描──H100 上约1.5秒交付一次编辑──架构启示:合并阶段──

## 延伸阅读(进一步阅读)

- [Lugmayr 等（2022）：RePaint：使用去噪扩散概率模型进行局部重绘（RePaint: Inpainting using Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2201.09865)没有必要的训练的局部重绘.
- [Meng 等（2022）：SDEdit：使用随机微分方程引导图像合成与编辑（SDEdit: Guided Image Synthesis and Editing with Stochastic Differential Equations）](https://arxiv.org/abs/2108.01073)们都在着.
- [Brooks、Holynski、Efros（2023）：InstructPix2Pix](https://arxiv.org/abs/2211.09800)文本指令编辑
- [Kirillov 等（2023）：分割一切（Segment Anything）](https://arxiv.org/abs/2304.02643),掩码来源.
- [Ravi 等（2024）：SAM 2：分割图像与视频中的一切（SAM 2: Segment Anything in Images and Videos）](https://arxiv.org/abs/2408.00714)视频: 视频:
- [Hertz 等（2022）：通过交叉注意力控制实现提示词到提示词图像编辑（Prompt-to-Prompt Image Editing with Cross-Attention Control）](https://arxiv.org/abs/2208.01626)关注层级编辑
- [Black Forest Labs（2024）：Flux.1-Fill 与 Flux.1-Kontext](https://blackforestlabs.ai/flux-1-tools/):2024 年工具.
