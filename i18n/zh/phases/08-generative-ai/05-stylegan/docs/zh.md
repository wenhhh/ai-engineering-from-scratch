# 们的们

> 多数生成器将$z$现在,我们要把它拆开.$z$映射成中间变量$w$通过AdaIN,在每个分辨率层次*注入*$w$只有这个变化就解决了潜空间,让照片级真实的人脸连续七年成为已解决的问题.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 03（GAN），阶段 4 · 08（归一化），阶段 3 · 07（卷积神经网络）
**Time:** ~45 分钟

## 问题问题问题

通过一组转置卷积将$z$映射为图像──问题是$z$控制一切:姿态、光照、身份、背景纠在一起.$z$你不能要求模型同一个人,不同姿态,因为表示并非如此分解

卡拉斯等 (2019年,NVIDIA) 提出:不要直接把$z$输入卷积层―― 用恒定的`4×4×512`张量作为网络输入,学习一个八层多层感知机 (Multilayer Perceptron,MLP),将$z \in Z \to w \in W$通过*自适应实例归归一化(适应性实例正常化,AdaIN) *在每个分辨率注入 $w$首先归纳各卷特征图,再使用$w$影像的影像缩放到和平移动.

结果是:$W$中高层风格(姿态、身份) 和精细风格(光照、颜色) 的轴大致正交──低分辨率层用图像A 的 $w$通过图像B的高分辨率层$w$通过" 互换两张图像的风格"",这开启了编辑"",跨领域风格化",以及整个"风格GAN反演"的研究方向.

## 概念:概念

![StyleGAN：映射网络、AdaIN 与逐层噪声](../assets/stylegan.svg)

**映射网络（Mapping Network）。** $f: Z \to W$八层的MLP.$Z = \mathcal{N}(0, I)^{512}$,我知道.$W$不强制为高斯分布,而是学习适应数据的形状.

**合成网络（Synthesis Network）。**从可学习常量`4×4×512`开始──每个分辨率块:`upsample → conv → AdaIN(w_i) → noise → conv → AdaIN(w_i) → noise`△分辨率逐次翻倍:4、8、16、32、64、128、256、512、1024。

**AdaIN。**

```math
\mathop{\mathrm{AdaIN}}(x, y) = y_{\text{scale}} \cdot \frac{x - \mathop{\mathrm{mean}}(x)}{\mathop{\mathrm{std}}(x)} + y_{\text{bias}}
```

其中$y_{\text{scale}}$与$y_{\text{bias}}$现在$w$图像的风格是图像的第一阶段和第二阶段统计量.

**逐层噪声（Per-layer Noise）。**通过可学习的单通道因子缩小,并控制随机细节而不会影响整个结构.

**截断技巧（Truncation Trick）。**推理时采样$z$计算$w = \text{mapping}(z)$再计算$w' = \hat{w} + \psi \cdot (w - \hat{w})$在其中$\hat{w}$是大量的样本.$w$平均值$\psi < 1$以多样性换质量――几乎每个 StyleGAN 演示都使用$\psi \approx 0.7$,我知道.

## 风格GAN 1 到 2 到 3

| 版本 | 年份 | 创新 |
|---------|------|------------|
| StyleGAN | 2019 | 映射网络、AdaIN、噪声与渐进增长。 |
| StyleGAN2 | 2020 | 用权重解调（Weight Demodulation）替代 AdaIN（修复水滴伪影）；跳跃／残差架构；路径长度正则化。 |
| StyleGAN3 | 2021 | 无混叠卷积与等变卷积核，消除纹理粘在像素网格上的现象。 |
| StyleGAN-XL | 2022 | 类别条件、1024²、ImageNet。 |
| R3GAN | 2024 | 以更强正则化重塑方案；参数少 20 倍，在 FFHQ-1024 上缩小与扩散的差距。 |

2026年,StyleGAN3 仍是以下场景的默认方案: (a) 高率狭域照片级真实感; (b) 少样本领域适应; (c) 基于反演的编辑;$w$编辑$w$开放领域的文生图不应选,应选扩散.

```figure
gx-stylegan-mapping
```

## 动手实现(建立它)

`code/main.py`在一维中实现玩具轻量风格-GAN:映射MLP、接收可学习常量向量并使用$w$导出的缩放/偏置调制的合成函数,以及逐层噪音.$w$效果可以匹配或优于它.$z$拼接到生成器输入──

### 第1步:映射网络(第一步:地图网络)

```python
def mapping(z, M):
    h = z
    for i in range(num_layers):
        h = leaky_relu(add(matmul(M[f"W{i}"], h), M[f"b{i}"]))
    return h
```

### 第2步:自适应实例归一化(步骤2:适应实例正常化)

```python
def adain(x, w_scale, w_bias):
    mu = mean(x)
    sd = std(x)
    x_norm = [(xi - mu) / (sd + 1e-8) for xi in x]
    return [w_scale * xi + w_bias for xi in x_norm]
```

个性图的缩放与偏移$w$经线性投影得到了.

### 第3步:逐层噪音 (第3步:每层噪音)

```python
def add_noise(x, sigma, rng):
    return [xi + sigma * rng.gauss(0, 1) for xi in x]
```

每个通道的西格马都能学习.

## 常见陷 (陷)

- **水滴伪影（Droplet Artifacts）。**风格GAN 1 的 AdaIN 将平均值清零,导致特征图中出现团状水滴.
- **纹理粘连（Texture Sticking）。**格式GAN 1、2的纹理跟随像素坐标而不是物体坐标,插值时可见。
- **模式覆盖（Mode Coverage）。**截断`ψ < 0.7`虽然看起来很干净,但只从狭的区域采样;需要多样性.`ψ = 1.0`,我知道.
- **反演有损。**将真实照片反演到$W$通常由优化或编码器 (e4e、ReStyle、HyperStyle) 进行.

## 实际应用 (使用它)

| 用途 | 方法 |
|----------|----------|
| 照片级真实人脸（动漫、产品、窄领域） | StyleGAN3 FFHQ／自定义微调 |
| 从照片编辑人脸 | e4e 反演 + StyleSpace／InterFaceGAN 方向 |
| 换脸／表情动作重演 | StyleGAN + 编码器 + 混合 |
| 虚拟形象流水线 | StyleGAN3 配合自适应判别器增强（Adaptive Discriminator Augmentation，ADA）做少数据微调 |
| 少量图像的领域适应 | 冻结映射网络，微调合成网络 |
| 多模态或文本条件生成 | 不用它，改用扩散 |

对于输出就是一张人脸照片的产品级演示,在相同质量门下,StyleGAN在推理成本,4090上 <10ms) 和清晰度上胜过扩散.

## 交付成果(发送它)

保存`outputs/skill-stylegan-inversion.md`◎技能接收真实照片,输出:反演方法 (e4e/ReStyle/HyperStyle) ◎预期潜空间损失、编辑预算(在$W$中移动多远才出现伪影),以及已验证可用的编辑方向列表 (年龄,表情,姿势) 👇

## 练习(练习)

1. **简单。**分别使用`adain_on=True`和 `adain_on=False`运行`code/main.py`△ 固定潜变量与扰动潜变量输出分散程度相比.
2. **中等。**实现混合正则化(混合规范化):对训练批次计算$w_a$,我知道.$w_b$合成前半部分使用$w_a$后半部分使用$w_b$解码器是否学到解码风格?
3. **困难。**取预训 StyleGAN3 FFHQ 模型(ffhq-1024.pkl),在有标签样本上训练支持向量机(支持向量机,SVM),找到控制微笑的$w$方向;报告推动多远后身份开始漂移――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 映射网络（Mapping Network） | “那个 MLP” | $f: Z \to W$，八层，将潜空间几何与数据统计解耦。 |
| W 空间（W Space） | “风格空间” | 映射网络的输出，大致解耦。 |
| AdaIN | “自适应实例归一化” | 归一化特征图，再由 $w$ 投影进行缩放和平移。 |
| 截断技巧（Truncation Trick） | “Psi” | $w = \text{mean} + \psi \cdot (w - \text{mean})$，$\psi<1$ 以多样性换质量。 |
| 路径长度正则化（Path-length Regularization） | “PL 正则化” | 惩罚单位 $w$ 变化引起的过大图像变化，使 $W$ 更平滑。 |
| 权重解调（Weight Demodulation） | “StyleGAN2 的修复” | 归一化卷积权重而非激活，消除水滴伪影。 |
| 无混叠（Alias-free） | “StyleGAN3 的技巧” | 加窗 sinc 滤波器，消除纹理粘附像素网格。 |
| 反演（Inversion） | “为真实图像找到 w” | 优化或编码 $x \to w$，使 $G(w) \approx x$。 |

## 生产说明:为何 2026年仍交付 StyleGAN(生产注:为什么 StyleGAN仍然在2026年发货)

风格GAN3 在 4090 上生成一张 10242 FFHQ 人脸不到10ms:`num_steps = 1`没有VAE解码,没有交叉注意力计算. 从生产角度来看,这是图像生成器的延迟下限.**300 倍**△对于狭领域的产品 (虚拟形象服务,身份证流水线,材料人脸生成),它总拥有成本 (Total Cost of Ownership,TCO) 上胜出.

两种运营影响:

- **无需调度器，也无需批处理器。**实现目标占用率的静态批次优化. 连续批次处理对大语言模型 (LLM) 和扩散至关重要,但每次请求的浮点运算次数相同,因此没有收益.
- **截断 `ψ` 是安全调节参数。** `ψ < 0.7`从映射网络值域的狭形区域采样.`ψ`高级用户则提高它.

## 延伸阅读(进一步阅读)

- [Karras 等（2019）：基于风格的 GAN 生成器架构（A Style-Based Generator Architecture for GANs）](https://arxiv.org/abs/1812.04948)们都在着.
- [Karras 等（2020）：分析与改进 StyleGAN 图像质量（Analyzing and Improving the Image Quality of StyleGAN）](https://arxiv.org/abs/1912.04958)们都在着.
- [Karras 等（2021）：无混叠生成对抗网络（Alias-Free Generative Adversarial Networks）](https://arxiv.org/abs/2106.12423)们都在着.
- [Tov 等（2021）：为 StyleGAN 图像操作设计编码器（Designing an Encoder for StyleGAN Image Manipulation）](https://arxiv.org/abs/2102.02766),我不想说.
- [Sauer 等（2022）：StyleGAN-XL：将 StyleGAN 扩展到大型多样数据集（StyleGAN-XL: Scaling StyleGAN to Large Diverse Datasets）](https://arxiv.org/abs/2202.00273),我很喜欢你.
- [Huang 等（2024）：R3GAN：GAN 已死，GAN 万岁！（R3GAN: The GAN is dead; long live the GAN!）](https://arxiv.org/abs/2501.05441)现代最小的甘方案
