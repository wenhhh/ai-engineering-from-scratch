# Autoencoders & Variation Autoencoders, VAE)

> Normalmente, o auto-codificador primeiro se comprime e reconstrui. Ele lembra, mas não gera.$z = \mu + \sigma \cdot \epsilon$Esta técnica de parâmetros pesados, permite que todos os modelos de imagem de expansão e fluxo de espaço utilizadas em 2026 estejam equipados com VAE em seu terminal de entrada.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 3 · 07（卷积神经网络），阶段 8 · 01（分类）
**Time:** ~75 分钟

## 问题(O problema)

A partir de um ponto de seleção e descolagem, obtém-se o ruído, não há um amostragem, apenas o modelo de compressão de embalagem foi alterado.

O que você realmente quer é: a) O espaço de código é uma distribuição de forma fácil, por exemplo, para uma distribuição de alta qualidade.$\mathcal{N}(0, I)$• b) O desenho de qualquer modelo pode produzir números razoáveis; c) O codificador e o codificador ainda têm uma boa capacidade de compressão.

Kingma em 2013 propôs VAE através do seguinte modo para resolvê-lo: treinamento codificador de saída * distribuição * $q(z \mid x) = \mathcal{N}(\mu(x), \sigma(x)^2)$, usando KL 散度(KullbackLeibler Divergence,KL) punição será distribuída para os primeiros experimentos $\mathcal{N}(0, I)$, re-$q(z \mid x)$采样 $z$后解码──推理时丢弃编码器,采样 $z \sim \mathcal{N}(0, I)$Não resolvi o problema.

Em 2026 anos, VAE  muito pouca entrega independente, porque a qualidade de imagem pura já foi expandida além, mas ainda é o primeiro editor de todas as imagens que você usa em sua linha de fluxo de água.

## 概念(O conceito)

![自编码器与 VAE：重参数化技巧](../assets/vae.svg)

**自编码器（Autoencoder）。** $z = \text{encoder}(x)$- Não .$\hat{x} = \text{decoder}(z)$, perda = $\lVert x - \hat{x} \rVert^2$◊编码空间没有结构──

**VAE 编码器。**输出两个向量:$\mu(x)$Com$\log \sigma^2(x)$ Definir$q(z \mid x) = \mathcal{N}(\mu, \mathop{\mathrm{diag}}(\sigma^2))$- Não.

**重参数化技巧（Reparameterization Trick）。**De$q(z \mid x)$样样不可微──将样本改写为 $z = \mu + \sigma \cdot \epsilon$, entre os $\epsilon \sim \mathcal{N}(0, I)$Agora.$z$Sim $(\mu, \sigma)$A função de determinação, adicionada ao ruído não-parametral, pode ser fluída.`μ`和 $\sigma$- Não.

**损失。**证据下界(Evidência Lower Bound, ELBO) contém dois elementos:

```math
\begin{aligned}
\text{loss} &= \text{reconstruction} + \beta \cdot \mathrm{KL}[q(z \mid x) \,\Vert\, \mathcal{N}(0, I)] \\
&= \lVert x - \hat{x} \rVert^2 + \beta \cdot \sum_i \frac{\sigma_i^2 + \mu_i^2 - \log \sigma_i^2 - 1}{2}
\end{aligned}
```

Criação de projetos$\hat{x}$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x$- O senhor.$q(z \mid x)$推向先验──两者相互制约──$\beta$- Não.$<1$) o padrão é mais claro, mas o espaço de codificação não é tão alto;$\beta$- Não.$>1$O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?

**采样（Sampling）。**推理时抽取                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        $z \sim \mathcal{N}(0, I)$, entregue para a expansão, apenas uma vez para a expansão, sem necessidade de expansiones, como a

```figure
vae-latent-grid
```

## 动手实现(Construir)

`code/main.py`Não precisa de um numpy ou uma tocha, para realizar um VAE de pequeno tipo. O input é extraído de 8 dimensões de distribuição misturada.

### 第 1 步:编码器前向传播(Passo 1: encoder para frente)

```python
def encode(x, enc):
    h = tanh(add(matmul(enc["W1"], x), enc["b1"]))
    mu = add(matmul(enc["W_mu"], h), enc["b_mu"])
    log_sigma2 = add(matmul(enc["W_sig"], h), enc["b_sig"])
    return mu, log_sigma2
```

Utilização $\log \sigma^2$Não é$\sigma$, fazer a saída da rede não restringida (((对 σ使用软plus是陷:$\sigma \approx 0$时梯度 desaparecer)

### 第 2 步:重参数化与解码(Passo 2: reparameterize e decode)

```python
def reparameterize(mu, log_sigma2, rng):
    eps = [rng.gauss(0, 1) for _ in mu]
    sigma = [math.exp(0.5 * lv) for lv in log_sigma2]
    return [m + s * e for m, s, e in zip(mu, sigma, eps)]

def decode(z, dec):
    h = tanh(add(matmul(dec["W1"], z), dec["b1"]))
    return add(matmul(dec["W_out"], h), dec["b_out"])
```

### 第 3 步:证据下界(Passo 3: o ELBO)

```python
def elbo(x, x_hat, mu, log_sigma2, beta=1.0):
    recon = sum((a - b) ** 2 for a, b in zip(x, x_hat))
    kl = 0.5 * sum(math.exp(lv) + m * m - lv - 1 for m, lv in zip(mu, log_sigma2))
    return recon + beta * kl, recon, kl
```

As duas distribuições são altas, portanto KL tem uma solução de fechamento precisa. Não há valores de acumulação.

### 第 4 步:生成(Passo 4: gerar)

```python
def sample(dec, z_dim, rng):
    z = [rng.gauss(0, 1) for _ in range(z_dim)]
    return decode(z, dec)
```

É o que eu faço.

## 常见陷(Pitfalls)

- **后验崩溃（Posterior Collapse）。**O KL 项                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $q(z \mid x) \to \mathcal{N}(0, I)$, que conduz$z$Não me leve .$x$É um bom momento para a nossa vida.$\beta=0$渐渐升至 1) 、自由比特(Free Bits), ou para não ativo dimension saltar KL。
- **样本模糊。**O elevado descifrador parece significar MSE reconstrução, ele é o valor médio de base base em L2, enquanto o valor médio de um conjunto de números razoáveis é um número confuso.
- **β 过早过大。**见后验崩──从 $\beta \approx 0.01$Começamos a aumentar.
- **潜变量维度太小。**MNIST 可用 16 维,ImageNet 2562 可用 256 维,ImageNet 10242 可用 2048 维──Stable Diffusion of VAE  512×512×3 压缩为 64×64×4 (conclusão de 512×512×3 压缩为 64×64×4) 

## 实际应用(Use It)

A tecnologia da AAE para 2026:

| 场景 | 选择 |
|-----------|------|
| 扩散的图像潜变量编码器 | Stable Diffusion VAE（`sd-vae-ft-ema`）或 Flux VAE |
| 音频潜变量编码器 | Encodec（Meta）、SoundStream 或 DAC（Descript） |
| 视频潜变量 | Sora 的时空图块、Latte VAE、WAN VAE |
| 解耦表示学习（Disentangled Representation Learning） | β-VAE、FactorVAE、TCVAE |
| 离散潜变量（供 Transformer 建模） | VQ-VAE、残差向量量化（Residual Vector Quantization，RVQ；ResidualVQ） |
| 用于生成的连续潜变量 | 普通 VAE，然后在该潜空间中用条件流／扩散模型 |

O modelo de expansão espacial é o modelo de expansão entre o codificador e o discricionador. O modelo de expansão é o VAE.

## 交付成果(Enviá-lo)

保存 `outputs/skill-vae-trainer.md`- Não.

技能输入: dados集概况、目标潜变量维度、下游用途(重建、采样或潜空间扩散输入) 输出:架构选择(普通/β/VQ/RVQ)  调度、潜变量维度、解码器似然(高斯或分类),以及评估计划(重建 MSE、逐维 KL,以及弗雷歇距离(Fréchet Distance,比较 $q(z \mid x)$Com$\mathcal{N}(0, I))$)。

## 练习(Exercícios)

1. **简单。**- Não .`code/main.py`Em meio$\beta$改为 `0.01`- Não.`0.1`- Não.`1.0`- Não.`5.0` Record final reconstruir MSE 和 KL♦ para o seu conjunto de dados, qual $\beta$É o melhor?
2. **中等。**A taxa de variação de probabilidade de Bernouli, de transferência de perda de dados, em comparação com a taxa de variação de qualidade de dados, em uma versão de valor duplo da mesma composição, é de aproximadamente 0,00%.
3. **困难。**- Não .`code/main.py`扩展成微型 VQ-VAE:用 K=32 条目的码本近邻寻找替换连续 $z$◊ Comparar a reconstrução da MSE, o relatório utilizou

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 自编码器（Autoencoder） | 编码与解码网络 | $x \to z \to \hat{x}$，学习 MSE。不是生成式模型。 |
| 变分自编码器（VAE） | 带采样器的自编码器 | 编码器输出分布，KL 惩罚塑造编码空间。 |
| 证据下界（ELBO） | 证据下界 | $\log p(x) \ge \text{recon} - \mathrm{KL}[q(z \mid x) \Vert p(z)]$；当 $q = p(z \mid x)$ 时下界紧致。 |
| 重参数化（Reparameterization） | $z = \mu + \sigma \cdot \epsilon$ | 将随机节点改写为确定性函数加纯噪声，使反向传播可穿过采样。 |
| 先验（Prior） | $p(z)$ | 潜变量的目标分布，通常为 $\mathcal{N}(0, I)$。 |
| 后验崩溃（Posterior Collapse） | “KL 项占了上风” | 编码器忽略 $x$，输出先验；解码器只能凭空构造。 |
| β-VAE | 可调 KL 权重 | $\text{loss} = \text{recon} + \beta \cdot \mathrm{KL}$。$\beta$ 越大，越解耦，但越模糊。 |
| VQ-VAE | 离散潜变量 | 用最近的码本向量替换连续 $z$，从而支持 Transformer 建模。 |

## 生产说明:VAE 是扩散服务器最繁忙的路径(Nota de produção: o VAE é o caminho mais quente em um servidor de difusão)

Em Stable Diffusion/Flux/SD3 流水线, cada pedido é chamado de VAE 两次:编码一次 (编码一次) 图生图/局部重绘时),解码一次 (解码一次).`128×128×16`潜变量上采样回 `1024×1024×3` Há duas influências reais:

- **切片或分块解码。** `diffusers` fornecer `pipe.vae.enable_slicing()`Com`pipe.vae.enable_tiling()`分块以少量接伪影换取 $O(\text{tile}^2)$Não é$O(H \cdot W)$消费级 GPU 处理 10242 及更高分辨率时必不可――
- **解码器用 bf16，最后缩放的数值计算用 fp32。**SD 1.x VAE 以 fp32 发布,在 10242 及以上转变为 fp16 会*静默产生 NaN*。SDXL 提供`madebyollin/sdxl-vae-fp16-fix`,务必优先选fp16-fix 版本或使用bf16──

## 延伸阅读(Ler mais)

- [Kingma 与 Welling（2013）：自编码变分贝叶斯（Auto-Encoding Variational Bayes）](https://arxiv.org/abs/1312.6114)O que é que é o que é?
- [Higgins 等（2017）：β-VAE：在受约束变分框架中学习基础视觉概念（β-VAE: Learning Basic Visual Concepts with a Constrained Variational Framework）](https://openreview.net/forum?id=Sy2fzU9gl):解 β-VAE。
- [van den Oord 等（2017）：神经离散表示学习（Neural Discrete Representation Learning）](https://arxiv.org/abs/1711.00937):VQ-VAE。
- [Vahdat 与 Kautz（2021）：NVAE：深层分层变分自编码器（NVAE: A Deep Hierarchical Variational Autoencoder）](https://arxiv.org/abs/2007.03898)A melhor imagem de VAE.
- [Rombach 等（2022）：使用潜空间扩散模型合成高分辨率图像（High-Resolution Image Synthesis with Latent Diffusion Models）](https://arxiv.org/abs/2112.10752)• Difusão estável;
- [Défossez 等（2022）：高保真神经音频压缩（High Fidelity Neural Audio Compression）](https://arxiv.org/abs/2210.13438):Encodec,音频 VAE 标准。
