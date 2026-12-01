# 视觉自归建模:下一尺度预测(视觉自降模型 (VAR):下一个规模预测)

> 扩散模型沿时间代采样 (代采样) 去噪音步骤) .VAR沿尺度代采样:预测1x1词元,再预测2x2、4x4,直到最终分辨率,各尺度之前一个尺度为条件.

**Type:** Build
**Languages:** Python (with PyTorch)
**Prerequisites:** 阶段 7 第 03 课（多头注意力），阶段 8 第 06 课（DDPM）
**Time:** ~90 分钟

## 问题问题问题

自归归(Autoregressive,AR) 生成主导语言建模,因为它的扩展可预测:更多计算、更多参数、更低困惑度、更好输出──2024年前图像生成有两次主要的AR 尝试:PixelRNN/PixelCNN(逐像素),以及DALL-E 1/Parti/MuseGAN(在VQ-VAE编码上逐词元) ⋅

两者都受生成顺序困扰──像素和词元排列成二维网格,AR 模型却必须按一维光顺序访问──早期角落像素不知道图像最终会变成什么样──生成质量随着规模升级的表现不像文本上的GPT,相同的计算量下从未达到扩散质量──

视觉自归归(视觉 Autoregressive,VAR) 通过改变生成对象解决顺序问题──它不逐个空间位置预测图像词元,而以增分辨率预测整张图像──第1步:预测 1x1词元(整图摘要);第二步:预测 2x2词元网格(粗特征);第3步:预测 4x4 网格;第K 步:预测最终 (H/8) 网格──

每个尺度关注此前所有的尺度,自尺度内部并行.

## 概念:概念

### 语器 (VQ-VAE 多尺度分词器)

需要**多尺度离散分词器（Multi-scale Discrete Tokenizer）**对图像$x$它们的分辨率逐步提高.

```text
x -> 编码器（encoder） -> 潜变量 f
f -> 在此分辨率分词： 1x1: 词元网格 z_1 形状为 (1, 1)
f -> 在此分辨率分词： 2x2: 词元网格 z_2 形状为 (2, 2)
...
f -> 在此分辨率分词： (H/p)x(W/p): 词元网格 z_K 形状为 (H/p, W/p)
```

各$z_k$使用相同码本 (典型大小4096至16384) ◎各尺寸分词不独立,训练要求各尺寸残差求和可重建$f$其他:

```math
f \approx \mathop{\mathrm{upsample}}(\mathop{\mathrm{embed}}(z_1), \text{target\_size}) + \cdots + \mathop{\mathrm{upsample}}(\mathop{\mathrm{embed}}(z_K), \text{target\_size})
```

这是**残差向量量化（Residual Vector Quantization，Residual VQ）**变体――尺度$k$捕获尺度$1 \ldots k-1$遗漏的内容──解码器接收所有尺寸嵌入并产生图像──

多尺度VQ 分词器只训练一次 (类似于VQGAN),然后结――全部生成工作由上层自归模型完成――

### 下一尺度预测(下一个规模预测)

生成模型是变形器,它看到前面所有的尺度词元,预测下一尺度词元.

输入序列结构:
```text
[START, z_1 tokens, z_2 tokens, z_3 tokens, ..., z_K tokens]
```

位置嵌入同时编码尺度索引与尺度内空间位置――注意量按尺度顺序因果,在尺度内部则分块交互:尺度$k$位 位置$(i, j)$的词元可以关注尺度$1 \ldots k$包含尺度的所有词元$k$没有尺度内序,也没有尺度内因果性,因此,同尺度所有位置都并行预测.

训练损失:每尺度$k$给定此前所有尺度词元,预测 $z_k$△对离散 VQ 编码使用交叉损失――结构与GPT相似,只是序列现在具有尺寸结构――

### 生成 (一代)

推理时:
```text
生成 z_1 = 从以下分布采样： p(z_1)                    # 1 个词元
生成 z_2 = 从以下分布采样： p(z_2 | z_1)              # 并行生成 4 个词元
生成 z_3 = 从以下分布采样： p(z_3 | z_1, z_2)         # 并行生成 16 个词元
...
解码：f = 对尺度 1..K 嵌入并上采样后求和
image = VAE_decoder(f)
```

$K = 10$个尺度时,生成需要10次变压器 前向传播. 每次并行产生整个尺度,没有尺度内逐个词元自归归.

### 下一尺度为何优于下一词元(为什么下一个规模胜过下一个代币)

三个结构优势:
1. **由粗到细符合自然图像统计。**人类视觉感知和图像数据集有尺度相关规则:低频结构稳定可预测,高频细节依赖低频内容――下一尺度预测利用这一规则――
2. **尺度内并行生成。**不同于GPT式词元自归,VAR 一步产生某个尺度全部词元──有效产生长度按数量尺度而非线性增长──
3. **没有生成顺序偏差。**尺度 k 词元能看到全部尺度 k-1;没有左侧或上方偏差迫使早期词元在后续上下文出现前做出决定──

### 缩放定律 (缩放定律)

等证明VAR在ImageNet上的FID遵循了律缩曲线,类似于GPT的困惑性.参数或计算量翻倍,差距可靠地减半. 它是第一个像语言模型一样清晰地展示这种缩放行为的图像生成模型. 因此,VAR的规模表现可以根据计算量预测,而无需逐架构经验猜测.

### 与扩散的关系 (与扩散的关系)

随着VAR和扩散的数据压缩思路,都将生成分解成更容易的子问题序列.

- 扩散:逐步增加噪音,学习撤销一步.
- 逐步增加分辨率,学习预测下一尺度.

它们沿着问题的不同轴推进,都产生可计算的条件分布――实证上 VAR 推理更快(传播次数更少、尺度内全并行),在类别条件上 ImageNet 上匹敌或胜过 DiT──文本条件 VAR(VARclip、HART) 是活跃的研究方向──

```figure
gx-var-next-scale
```

## 动手实现(建立它)

在`code/main.py`您将:
1. 在合成图像数据中构建微型**多尺度 VQ 分词器**,我知道.
2. 训练**VAR 式 Transformer**执行词元的下一尺度预测――
3. 调用变压器四次(四个尺度)并解码完成采样――
4. 验证尺度顺序训练使生成在尺度内部并行.

重要的是看到尺度结构的注意力掩盖和尺度内并行产生真正的工作.

## 交付成果(发送它)

本课产生`outputs/skill-var-tokenizer-designer.md`为了设计多尺寸分词器:尺寸数量,尺寸比例,码本大小,残差共享,解码器架构.

## 练习(练习)

1. **尺度数消融（Scale Count Ablation）。**用4、6、8、10个尺度训练 VAR,测量重建质量与自归传播次数的关系.

2. **码本大小（Codebook Size）。**训练码本大小为 512、4096、16384 的分词器──更大码本重建更好,但更难预测──找出收益转折点──

3. **尺度内并行检查（Parallel-within-scale Check）。**对于训练好的VAR 显式测量注意力模式――尺度 k 内,模型是否关注跨尺度位置而不是尺度内位置?验证掩码实现――

4. **VAR 与 DiT 缩放（VAR vs DiT Scaling）。**在相同的图像网类别条件任务上,以匹配参数预算 (如33M,130M、458M) 训练VAR与DiT――绘制FID与计算量关系――VAR应在每个规模的领先DiT,在小规模复现论文结果――

5. **文本条件（Text Conditioning）。**扩展VAR,通过自适应层归归一化(Adaptive Layer Normalization,adaLN)接收文本嵌入(CLIP 池化)作为额外条件――这是HART方案――文本对齐采样FID 提高多少?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| VAR | “视觉自回归” | 在 VQ 词元网格金字塔上通过下一尺度预测生成图像 |
| 下一尺度预测（Next-scale Prediction） | “先粗后细” | 模型以此前所有尺度为条件，在递增分辨率尺度上预测词元 |
| 多尺度 VQ 分词器（Multi-scale VQ Tokenizer） | “残差 VQ” | 产生 K 个递增分辨率词元网格的 VQ-VAE，解码器对所有尺度求和 |
| 尺度 k（Scale k） | “金字塔第 k 层” | K 个分辨率层之一，从 k=1 的 1x1 到 k=K 的 (H/p)x(W/p) |
| 尺度内并行（Parallel-within-scale） | “每尺度一次前向传播” | 尺度 k 全部词元在一次 Transformer 传播中预测，而非自回归 |
| 跨尺度因果（Causal-across-scales） | “尺度顺序注意力” | 尺度 $k$ 词元可关注尺度 $1 \ldots k$ 的全部内容，不能关注 $k+1 \ldots K$ |
| 残差 VQ（Residual VQ） | “相加式分词” | 每尺度词元编码低尺度遗留残差，解码器对所有尺度嵌入求和 |
| VAR 缩放定律（VAR Scaling Law） | “图像 GPT 缩放” | FID 随计算量遵循可预测幂律，类似语言模型困惑度 |
| HART | “混合 VAR 与文本” | 文本条件 VAR 变体，将 MaskGIT 式迭代解码与 VAR 尺度结构结合 |
| 尺度位置嵌入（Scale Position Embedding） | “(scale, row, col) 三元组” | 位置编码同时携带尺度索引与尺度内空间坐标 |

## 延伸阅读(进一步阅读)

- [Tian 等，2024：视觉自回归建模：通过下一尺度预测实现可扩展图像生成（Visual Autoregressive Modeling: Scalable Image Generation via Next-Scale Prediction）](https://arxiv.org/abs/2404.02905) 论文,权威参考
- [Peebles 与 Xie，2022：使用 Transformer 的可扩展扩散模型（Scalable Diffusion Models with Transformers）](https://arxiv.org/abs/2212.09748),扩散对基线
- [Esser 等，2021：驯服 Transformer 以合成高分辨率图像（Taming Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2012.09841)语的扩展:VQGAN,VAR 多尺寸分词器家族
- [van den Oord 等，2017：神经离散表示学习（Neural Discrete Representation Learning）](https://arxiv.org/abs/1711.00937), 散图像分词基础
- [Tang 等，2024：HART：使用混合自回归 Transformer 高效生成视觉内容（HART: Efficient Visual Generation with Hybrid Autoregressive Transformer）](https://arxiv.org/abs/2410.10812)文本条件 VAR
