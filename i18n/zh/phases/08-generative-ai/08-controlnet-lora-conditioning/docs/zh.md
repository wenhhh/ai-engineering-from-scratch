# 控制网,LoRA与条件控制

> 仅靠文本,控制信号很拙――ControlNet 让你建立预训练扩散模型,使用深度图,姿态骨架,涂或边缘图引导它――LoRA 让你只训练1000万参数,就能微调200亿参数的模型――两者共同将稳定扩散从玩具变成2026年各机构交付的图像流水线――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 10（从零实现大语言模型，提供 LoRA 基础）
**Time:** ~75 分钟

## 问题问题问题

穿红的女人在繁忙的街道上狗这样的提示词,没有告诉模型狗在*哪里*、女人是什么*姿态*、街道是什么*透视*──文本只能确定描述图像所需信息的约10%──其余是视觉信息,难以用语言高效描述──

为每种信号 (姿态,深度,能力,分) 从零训练新条件模型,代价过高.

你还想教模型新概念 (你的脸,产品,风格),不重训整个模型,希望参数增量小100倍――这就是低级适配 (低级适配),插入现有注意力权重的低级适配器――

控制网+LoRA+文本,就是2026年实践者工具箱――大多数生产图像流水线将在SDXL/SD3/Flux基模型上叠加2至5个LoRA、1至3个控制网和一个IP-适配器――

## 概念:概念

![ControlNet 克隆编码器；LoRA 添加低秩增量](../assets/controlnet-lora.svg)

### 控制网 (Zhang等,2023)

取预训 SD,*克隆*U-Net的编码器半部,结原网络――训练克隆网络接收额外条件输入(边缘、深度、姿态) ――通过*零卷积(零卷积) *跳跃连接,将克隆网络接回原网络的解码器半部(初始化为零的1×1卷积,开始无操作,再学习增量) ――

```text
SD U-Net decoder:   ... ← orig_enc_features + zero_conv(controlnet_enc(condition))
```

零卷积初始化意味着控制网从恒等作用开始,训练前也不会破坏原型模型──使用标准扩散损失,在 1M组提示词、条件、图像) 三元组上训练──

其他类型的控制网以小型支支模型交付:

```text
features += weight_a * control_a(depth) + weight_b * control_b(pose)
```

### 洛拉 (Hu等,2021)

对于模型中的任意线性层$W \in \mathbb{R}^{d \times d}$结 $W$并加入低排名增量:

```math
W' = W + \Delta W, \quad \Delta W = B A, \quad A \in \mathbb{R}^{r \times d}, \quad B \in \mathbb{R}^{d \times r}
```

其中$r \ll d$△注意力通常使用四至十六,重度微调用四至十二八.$2 \cdot d \cdot r$没有什么.$d^2$◎SDXL 注意力若$d=640$,我知道.$r=16$根据本模型的数据,每个适配器的参数为20k而不是410k,少于20倍.

推理时可以缩小LORA:$W' = W + \alpha \cdot B A$,我知道.$\alpha = 0.5\text{-}1.5$很常见. 许多LORA可以相叠加,但还需要注意它们会非线性交互.

### 通过"IP-Adapter" (Ye等,2023)

一个除文外还接收*图像*条件的微型适配器──使用Clip图像编码器产生图像词元(Token),与文本词元一起注入交叉注意力(跨度注意力)──每个基模型约20MB──无需LoRA,就能按照这个参考图的风格生成图像────

## 组合矩阵 (组合矩阵)

| 工具 | 控制内容 | 大小 | 使用时机 |
|------|------------------|------|-------------|
| ControlNet | 空间结构（姿态、深度、边缘） | 70-360MB | 精确布局、构图 |
| LoRA | 风格、主体、概念 | 20-200MB | 个性化、风格 |
| IP-Adapter | 参考图像中的风格或主体 | 20MB | 文本无法描述外观 |
| 文本反演（Textual Inversion） | 将单个概念表示为新词元 | 10KB | 旧方案，大多已被 LoRA 替代 |
| DreamBooth | 针对主体全量微调 | 2-5GB | 强身份保持、高计算预算 |
| T2I-Adapter | 更轻的 ControlNet 替代方案 | 70MB | 边缘设备、推理预算受限 |

控制网等于空间控制,LoRA等于语义控制.

```figure
v4-controlnet-zero
```

## 动手实现(建立它)

`code/main.py`在一维中模拟两种机制:

1. **LoRA。**结预训线性层$W$练低排$BA$让$W + BA$匹配目标线性层――展示$r = 1$足以完美学习 排为 1 的修正.

2. **轻量 ControlNet。**一个结结基模型预测器,加上读额外信号的侧支网络──侧支输出由初始化为零的可学习标志门控──本例的零卷积版本──训练并观察门值逐渐增加──

### 第1步:LoRA 数学(第一步:LoRA数学)

```python
def lora(W, A, B, x, alpha=1.0):
    # W is frozen; A, B are the trainable low-rank factors.
    return [W[i][j] * x[j] for i, j in ...] + alpha * (B @ (A @ x))
```

### 第2步:零初始化侧支网络(第2步:零点侧网络)

```python
side_out = control_net(x, condition)
gated = gate * side_out  # gate initialized to 0
h = base(x) + gated
```

第0步输出与基模型完全相同.`gate`没有灾难性漂移.

## 常见陷 (陷)

- **LoRA 缩放过大。** $\alpha = 2$或$\alpha = 3$常见的增强效果做法,但会产生过度风格化或损坏的输出.$\alpha \le 1.5$,我知道.
- **ControlNet 权重冲突。**姿态控制网和深度控制网都使用权重1.0,通常会过度控制.安全默认值是权重和约1.0.
- **LoRA 用错基模型。**由于注意力维度不匹配而静默无效──diffuser 0.30+ 会警告──
- **文本反演漂移。**在某个检查点训练的词元转换到另一个检查点会严重漂移――LoRA更容易移植――
- **LoRA 权重合并与存储。**可将LoRA 进基模型权重以加快推理,但会失去运行缩小.$\alpha$能力──保留两个版本──

## 实际应用 (使用它)

| 目标 | 2026 年流水线 |
|------|---------------|
| 复现品牌美术风格 | 约 30 张精选图像上训练秩 32 的 LoRA |
| 将我的脸放入生成图像 | DreamBooth 或 LoRA + IP-Adapter-FaceID |
| 指定姿态与提示词 | ControlNet-Openpose + SDXL + 文本 |
| 感知深度的构图 | ControlNet-Depth + SD3 |
| 参考图与提示词 | IP-Adapter + 文本 |
| 精确布局 | ControlNet-Scribble 或 ControlNet-Canny |
| 替换背景 | ControlNet-Seg + 局部重绘（Inpainting，第 09 课） |
| 快速单步风格 | SDXL-Turbo 上的 LCM-LoRA |

## 交付成果(发送它)

保存`outputs/skill-sd-toolkit-composer.md`◎技能接收任务 ◎输入材料:提示词、可选参考图、可选姿态、可选深度、可选涂),输出工具组合、权重,以及可复制的种子方案──

## 练习(练习)

1. **简单。**在`code/main.py`中将 洛拉 秩`r`从1变到4......哪个排列能精确匹配排列为2的目标增量?
2. **中等。**针对两个目标变化分别训练 LoRA,一起加载并展示相加交互.
3. **困难。**用扩散器 叠加SDXL-base + Canny-ControlNet(权重0.8) + 风格 LoRA($\alpha$变组合权重,测量过歇起始距离 (FID) 与提示词遵循的权衡――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| ControlNet | “空间控制” | 克隆编码器与零卷积跳跃连接，读取条件图像。 |
| 零卷积（Zero Convolution） | “从恒等开始” | 初始化为零的 1×1 卷积；ControlNet 起初无操作。 |
| LoRA | “低秩适配器” | $W + BA$，$r \ll d$；比全量微调少 100 倍参数。 |
| 秩 r（rank r） | “调节参数” | LoRA 压缩程度，通常 4 至 16，重度个性化为 64 以上。 |
| $\alpha$ | “LoRA 强度” | 运行时缩放 LoRA 增量。 |
| IP-Adapter | “参考图像” | 通过 CLIP 图像词元实现的小型图像条件适配器。 |
| DreamBooth | “完整主体微调” | 用主体约 30 张图像训练整个模型。 |
| 文本反演（Textual Inversion） | “新词元” | 只学习新词嵌入；旧方法，大多已被替代。 |

## 生产说明:LoRA 切换、ControlNet 通路与多租户服务(生产注:LoRA交换,ControlNet车道,多租户服务)

服务问题类似于大语言模型 (LLM) 多租户,生产文献在连续批量处理中与LoRAX/S-LoRA讨论了LLM的情况:

- **热切换 LoRA，不合并。**将$W' = W + \alpha \cdot B \cdot A$合进基模型,可以每步推断快速约3%至5%,但固定$\alpha$和基模型──将 LoRA 作为排列的热留存量增长;`pipe.load_lora_weights()`其他`pipe.set_adapters([...], adapter_weights=[...])`变换成本是`2 · d · r · num_layers`个权重,MB级,耗时不到一秒.
- **ControlNet 是第二条注意力通路。**克隆编码器与基模型并行运行――两个权重分别为1.0的控制网,这意味着每步增加两次前向传播,而不是一次合并传播――批量量按平方下降――每次活跃控制网 预算约1.5倍单步成本――
- **LoRA 也量化。**基模型量化后(见第07 课,8GB 上流),LoRA 增量也能良好量化为8位或4位――量化低排适应(量化LoRA,QLoRA) 式加载允许在4位的Flux基模型上叠加5至10个LoRA,而不爆内存――

流程特例:尼尔斯的Flux-on-8GB笔记本将基模型量化到4位;在量化基模型上使用`weight_name="pytorch_lora_weights.safetensors"`叠加风格 洛拉`pipe.load_lora_weights("user/style-lora")`) 仍可运行――这是2026年大多数SaaS机构的方案――

## 延伸阅读(进一步阅读)

- [Zhang、Rao、Agrawala（2023）：为文生图扩散模型添加条件控制（Adding Conditional Control to Text-to-Image Diffusion Models）](https://arxiv.org/abs/2302.05543)控制网
- [Hu 等（2021）：LoRA：大语言模型的低秩适配（LoRA: Low-Rank Adaptation of Large Language Models）](https://arxiv.org/abs/2106.09685)首先用于LLM,后移植到扩散.
- [Ye 等（2023）：IP-Adapter：兼容文本的图像提示适配器（IP-Adapter: Text Compatible Image Prompt Adapter）](https://arxiv.org/abs/2308.06721)接收器
- [Mou 等（2023）：T2I-Adapter：学习适配器以发掘更多可控能力（T2I-Adapter: Learning Adapters to Dig Out More Controllable Ability）](https://arxiv.org/abs/2302.08453)控制网更轻的替代方案.
- [Ruiz 等（2023）：DreamBooth：微调文生图扩散模型实现主体驱动生成（DreamBooth: Fine Tuning Text-to-Image Diffusion Models for Subject-Driven Generation）](https://arxiv.org/abs/2208.12242)梦想机
- [HuggingFace Diffusers：ControlNet／LoRA／IP-Adapter 文档](https://huggingface.co/docs/diffusers/training/controlnet)为了了解流水线.
