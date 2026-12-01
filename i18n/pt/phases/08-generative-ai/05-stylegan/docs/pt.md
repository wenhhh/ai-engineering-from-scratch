# StyleGAN(StyleGAN)

> - Não .$z$E assim, mistura-te a cada camada.$z$映射成中间变量 $w$, re-apresentando AdaIN em cada nível de resolução * injectado * $w$ Apenas esta mudança já resolveu o potencial espaço, deixando que a fotografia se torne um problema resolvido continuamente durante sete anos

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 03（GAN），阶段 4 · 08（归一化），阶段 3 · 07（卷积神经网络）
**Time:** ~45 分钟

## 问题(O problema)

DCGAN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $z$映射为图像──问题是 $z$控制一切:姿态、光照、身份、背景纠一起$z$Não podes exigir um modelo da mesma pessoa, diferente de forma, porque não se desintegra assim.

Karras 等(2019,NVIDIA) propôs: não o faça diretamente $z$输入卷积层──用恒定的 `4×4×512`张量作为网络输入,学习一个八层多层感知机(Multilayer Perceptron,MLP),将 $z \in Z \to w \in W$△ através de * auto-adaptamento em casos de regeneração  Adaptive Instance Normalization, AdaIN) * em cada resolução $w$A primeira é a de um novo uso.$w$O filme é um filme de ficção científica, que conta com uma série de personagens de ficção científica.

O resultado é:$W$O nível de alta resolução é de baixa resolução.$w$, níveis de alta resolução com imagem B $w$, é possível trocar dois tipos de imagens. Isto abriu a edição, o estilo de campo, bem como toda a "StyleGAN" (reversão)

## 概念(O conceito)

![StyleGAN：映射网络、AdaIN 与逐层噪声](../assets/stylegan.svg)

**映射网络（Mapping Network）。** $f: Z \to W$, 8 níveis de MLP.$Z = \mathcal{N}(0, I)^{512}$- Não.$W$Não é obrigatório a alta distribuição, mas sim a aprendizagem de forma adequada aos dados.

**合成网络（Synthesis Network）。**Desde o aprendizado habitual`4×4×512`開始── cada bloco de resolução:`upsample → conv → AdaIN(w_i) → noise → conv → AdaIN(w_i) → noise`Resolução: 4 、8 、16 、32 、64 、128 、256 、512 、1024 、

**AdaIN。**

```math
\mathop{\mathrm{AdaIN}}(x, y) = y_{\text{scale}} \cdot \frac{x - \mathop{\mathrm{mean}}(x)}{\mathop{\mathrm{std}}(x)} + y_{\text{bias}}
```

Entre eles $y_{\text{scale}}$Com$y_{\text{bias}}$- Não .$w$O que é um tipo de projeção de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de imagem de um tipo de imagem de um tipo de imagem de um tipo de imagem de uma imagem de uma forma de uma imagem de uma forma de uma imagem de uma imagem de uma imagem de uma forma de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma forma de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma imagem de uma.

**逐层噪声（Per-layer Noise）。**Para cada característica, adicionar um único nível de ruído, por um fator de conduta individual que pode ser aprendido, é reduzido.

**截断技巧（Truncation Trick）。**推理时采样 $z$, calcular $w = \text{mapping}(z)$, re-compute$w' = \hat{w} + \psi \cdot (w - \hat{w})$, entre os $\hat{w}$É um grande número de amostras.$w$平均值──$\psi < 1$以多样性换质量── quase todos os StyleGAN 演示都使用 $\psi \approx 0.7$- Não.

## StyleGAN 1 até 2 até 3

| 版本 | 年份 | 创新 |
|---------|------|------------|
| StyleGAN | 2019 | 映射网络、AdaIN、噪声与渐进增长。 |
| StyleGAN2 | 2020 | 用权重解调（Weight Demodulation）替代 AdaIN（修复水滴伪影）；跳跃／残差架构；路径长度正则化。 |
| StyleGAN3 | 2021 | 无混叠卷积与等变卷积核，消除纹理粘在像素网格上的现象。 |
| StyleGAN-XL | 2022 | 类别条件、1024²、ImageNet。 |
| R3GAN | 2024 | 以更强正则化重塑方案；参数少 20 倍，在 FFHQ-1024 上缩小与扩散的差距。 |

Em 2026, StyleGAN3  ainda é um padrão de cenário: a) alta taxa de fotos em áreas estreitas; b) pouca padrão de dados em áreas adaptadas; c) baseado em reprodutores de fotos; c) encontrar novas fotos em áreas de produção.$w$, re-editar $w$O que é que é o "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento" do "desenvolvimento"

```figure
gx-stylegan-mapping
```

## 动手实现(Construir)

`code/main.py`En un dimension implementar brinquedos  estilo de leveza  GAN : mapear MLP  recebido  aprender  constante $w$导出缩放/偏置调制的合成函数, bem como nível de ruído por nível.$w$Os efeitos podem ser iguais ou melhores que os resultados.$z$拼接到生成器输入──

### 第 1 步:映射网络(Passo 1: rede de mapeamento)

```python
def mapping(z, M):
    h = z
    for i in range(num_layers):
        h = leaky_relu(add(matmul(M[f"W{i}"], h), M[f"b{i}"]))
    return h
```

### 第 2 步:自适应实例归一化 (Etapho 2: normalização de instâncias adaptativas)

```python
def adain(x, w_scale, w_bias):
    mu = mean(x)
    sd = std(x)
    x_norm = [(xi - mu) / (sd + 1e-8) for xi in x]
    return [w_scale * xi + w_bias for xi in x_norm]
```

                                                                                                                                                                                                                                                              $w$- Não, não.

### 第 3 步: gradual ruído

```python
def add_noise(x, sigma, rng):
    return [xi + sigma * rng.gauss(0, 1) for xi in x]
```

Cada caminho de sigma é um aprendizado.

## 常见陷(Pitfalls)

- **水滴伪影（Droplet Artifacts）。**O AdaIN do StyleGAN 1 vai ter um valor médio de zero, levando a um fluxo de água em um gráfico de características.
- **纹理粘连（Texture Sticking）。**O estiloGAN 1、2 segue a estrutura de um estábulo em vez de um estábulo em objetos, inserindo-se no seu valor.
- **模式覆盖（Mode Coverage）。**截断 `ψ < 0.7`Parece limpo, mas só de uma área de forma estreita.`ψ = 1.0`- Não.
- **反演有损。**Vai fazer fotos reais .$W$Normalmente, por meio de um sistema de codificação e/ou de reestilo.

## 实际应用(Use It)

| 用途 | 方法 |
|----------|----------|
| 照片级真实人脸（动漫、产品、窄领域） | StyleGAN3 FFHQ／自定义微调 |
| 从照片编辑人脸 | e4e 反演 + StyleSpace／InterFaceGAN 方向 |
| 换脸／表情动作重演 | StyleGAN + 编码器 + 混合 |
| 虚拟形象流水线 | StyleGAN3 配合自适应判别器增强（Adaptive Discriminator Augmentation，ADA）做少数据微调 |
| 少量图像的领域适应 | 冻结映射网络，微调合成网络 |
| 多模态或文本条件生成 | 不用它，改用扩散 |

Para o output é a apresentação de um produto em nível de qualidade, em mesma qualidade, o StyleGAN em custo de estimulação, 4090 mm acima <10 ms) e a clareza superou a expansão.

## 交付成果(Enviá-lo)

保存 `outputs/skill-stylegan-inversion.md`                                                                                                                                                                                                                                                                                                  $W$Na sua primeira edição, o editor de "PDF" (em inglês: "PDF") publicou um relatório sobre a evolução da linguagem e da linguagem.

## 练习(Exercícios)

1. **简单。**- Não .`adain_on=True`和 `adain_on=False`运行 `code/main.py`❖ Comparar a variação fixa de potência com a variação perturbadora de potência de deslocamento de potência.
2. **中等。**实现混合正则化(Mixing Regularization): para treinamento$w_a$- Não.$w_b$, sintetizado na primeira metade$w_a$, última parte usados$w_b$◊ ¿解码器 Ĉu学到解风格?
3. **困难。**取预训练 StyleGAN3 FFHQ 模型(ffhq-1024.pkl),在有标签样本上训练支持向量机(Support Vector Machine,SVM),找到控制微笑的$w$方向; relatório promover多远后身份开始漂移──

## 关键术语(Condimentos-chave)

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

## 生产说明:为何 2026 年仍交付 StyleGAN(Nota de produção: por que o StyleGAN ainda vai para o mercado em 2026)

StyleGAN3 em 4090 上生成一张 10242 FFHQ 人脸不到10 ms:`num_steps = 1`, sem VAE 解码, sem交叉注意计算── do ponto de vista da produção, é o limite de atraso do gerador de imagens──, 50 步 SDXL加 VAE 解码约需3秒,差为 **300 倍** Para produtos de um sector restrito ([[Virtual Image Service]], [[Identification_ID]]s, [[Material Person Face_Material Personage_Made]]s), é necessário que o custo total de propriedade, [[TCO]]s seja elevado.

两个运维影响:

- **无需调度器，也无需批处理器。** alcançar a taxa de ocupação objetiva de unidades estáticas de melhor qualidade.  Continuar a processar unidades é fundamental para o modelo de grandes línguas (LLM) e a expansão, mas aqui o número de unidades de operações por pedido é o mesmo, portanto não há lucros.
- **截断 `ψ` 是安全调节参数。** `ψ < 0.7`A partir do mapa de um tamanho de rede de área de tamanho de rede, a área de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de tamanho de rede de tamanho de rede de tamanho de rede de tamanho de área de tamanho de área de tamanho de área de tamanho de área de tamanho de tamanho de área de tamanho de tamanho de área de tamanho de tamanho de área de tamanho de tamanho de área de tamanho de tamanho de tamanho de área de tamanho de tamanho de tamanho de tamanho de área de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de tamanho de`ψ`, usuários superiores aumentam-na.

## 延伸阅读(Ler mais)

- [Karras 等（2019）：基于风格的 GAN 生成器架构（A Style-Based Generator Architecture for GANs）](https://arxiv.org/abs/1812.04948)- Não, não.
- [Karras 等（2020）：分析与改进 StyleGAN 图像质量（Analyzing and Improving the Image Quality of StyleGAN）](https://arxiv.org/abs/1912.04958)- Não, não.
- [Karras 等（2021）：无混叠生成对抗网络（Alias-Free Generative Adversarial Networks）](https://arxiv.org/abs/2106.12423)- Não, não.
- [Tov 等（2021）：为 StyleGAN 图像操作设计编码器（Designing an Encoder for StyleGAN Image Manipulation）](https://arxiv.org/abs/2102.02766)E4e 反演──
- [Sauer 等（2022）：StyleGAN-XL：将 StyleGAN 扩展到大型多样数据集（StyleGAN-XL: Scaling StyleGAN to Large Diverse Datasets）](https://arxiv.org/abs/2202.00273)- É o que eu quero.
- [Huang 等（2024）：R3GAN：GAN 已死，GAN 万岁！（R3GAN: The GAN is dead; long live the GAN!）](https://arxiv.org/abs/2501.05441)Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod: Mod
