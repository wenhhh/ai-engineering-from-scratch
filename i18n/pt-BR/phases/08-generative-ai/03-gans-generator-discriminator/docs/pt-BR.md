# 生成对抗网络: generator与判别器(GANs  Generador vs Discriminador)

> Bom amigo, em 2014 as técnicas foram completamente saltar sobre a densidade. Duas redes, uma falsidade, uma falsidade; contínuo oposição, até que a falsidade não pode ser distinguida. Parece que não deve funcionar, também frequentemente falha.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 3 · 08（优化器），阶段 8 · 02（VAE）
**Time:** ~75 分钟

## 问题(O problema)

变分自编码器 (Variational Autoencoder, VAE) é um modelo de erro, devido ao erro de forma média do decodificador.

O bom amigo de pensamento:$D(x)$Diferenciar imagens reais e imagens falsas, re-treinar gerador $G(z)$ fraudulent $D$- Não.$G$O sinal de perda vem de$D$Quando estamos a julgar a realidade.$G$改进,信号也更新,追逐不断移动的目标―― Se duas redes estiverem recebidas,$G$Nunca escrevi.`log p(x)`Em caso de aprendizagem de dados distribuídos.

É o que eu quero dizer.

```math
\min_G \max_D \; \mathbb{E}_{\text{real}}[\log D(x)] + \mathbb{E}_{\text{fake}}[\log(1 - D(G(z)))]
```

Em 2026, a generação de geradores de redes (GAN) deixou de ser o gerador mais avançado, a propagação e a combinação de recursos já se tornaram mais populares. Mas o StyleGAN 2/3 ainda é o modelo de cara mais claro já entregue.

## 概念(O conceito)

![GAN 训练：生成器与判别器的极小极大博弈](../assets/gan.svg)

**生成器（Generator）$G(z)$。**- Não .$z \sim \mathcal{N}(0, I)$映射为样本 $\hat{x}$△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                       

**判别器（Discriminator）$D(x)$。**将样本映射为标量概率 (或分数) ⋅真实 → 1,伪造 → 0⋅

**损失。**两种交替更新:

- **训练 $D$：** $\text{loss}_D = -[ \log D(x) + \log(1 - D(G(z))) ]$△真实=1、伪造=0 的二元交叉(Binary Cross-Entropy, BCE) △
- **训练 $G$：** $\text{loss}_G = -\log D(G(z))$这是好友 使用的*非和(Non-saturating) *形式;原始的 $\log(1 - D(G(z)))$Em$D$Muito confiante, faz a escala desaparecer.

**训练循环。** $D$更新一步,$G$更新一步,反复执行──

**为何有效。**- Não .$G$完美匹配 $p_{\text{data}}$- Não .$D$Não é possível fazer melhor que adivinhar, só pode fazer 0,5.$G$Não se consegue mais obter gradiente, alcançar o equilíbrio.

**为何失效。**模式崩(Mode Collapse;$G$找到 $D$∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞$D$Aprendi muito depressa.$\log D$和) 、 treinamento não estável (和) 

## 让 GAN 可用变体(Variantes que fizeram os GAN funcionar)

| 年份 | 创新 | 解决办法 |
|------|------------|-----|
| 2015 | DCGAN | 卷积／反卷积、批归一化、LeakyReLU：首个稳定架构。 |
| 2017 | WGAN、WGAN-GP | 用 Wasserstein 距离与梯度惩罚替换 BCE，解决梯度消失。 |
| 2017 | 谱归一化（Spectral Normalization） | 对判别器施加 Lipschitz 界。2026 年判别器仍在使用。 |
| 2018 | Progressive GAN | 先训练低分辨率，再逐层增加。首次实现百万像素结果。 |
| 2019 | StyleGAN / StyleGAN2 | 映射网络与自适应实例归一化。固定领域照片级真实感的最先进方法。 |
| 2021 | StyleGAN3 | 无混叠、平移等变，2026 年仍是人脸金标准。 |
| 2022 | StyleGAN-XL | 有条件、感知类别、更大规模。 |
| 2024 | R3GAN | 用更强的正则化重塑方案；无需技巧即可处理 1024²。 |

```figure
gan-minimax
```

## 动手实现(Construir)

`code/main.py`Em um nível duplo de dados mistos, treinamos o GAN de pequeno tipo. Geradores e divisores são máquinas de percepção de múltiplas camadas de um único concebido.

### 第 1 步:非和损失(Passo 1: perda não saturante)

Quando D é um grande homem de confiança , G é um falso homem , um bom amigo .$\log(1 - D(G(z)))$趋向 0──此时 G 的梯度基本为零,无法改进──非和形式 $-\log D(G(z))$O comportamento de crescimento é muito confiante quando aumenta rapidamente, para que G forneça fortes sinais.

```python
def g_loss(d_fake):
    # maximize log D(G(z))  <=>  minimize -log D(G(z))
    return -sum(math.log(max(p, 1e-8)) for p in d_fake) / len(d_fake)
```

### 第 2 步: generator cada novo passo,判别器也更新一步(Passo 2: um discriminador passo por passo gerador)

```python
for step in range(steps):
    # train D
    real_batch = sample_real(batch_size)
    fake_batch = [G(z) for z in sample_noise(batch_size)]
    update_D(real_batch, fake_batch)

    # train G
    fake_batch = [G(z) for z in sample_noise(batch_size)]  # fresh fakes
    update_G(fake_batch)
```

G                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

### 第 3 步:监测模式崩(Passo 3: vigiar o colapso do modo)

```python
if step % 200 == 0:
    samples = [G(z) for z in sample_noise(500)]
    mode_a = sum(1 for s in samples if s < 0)
    mode_b = 500 - mode_a
    if min(mode_a, mode_b) < 50:
        print("  [!] mode collapse: one mode is starved")
```

Sintoma típico: um dos dois modelos reais não é mais gerado.

## 常见陷(Pitfalls)

- **判别器过强。**A taxa de aprendizagem de D é reduzida de 2 a 5 vezes, ou se inscreve no exemplo/ruído de nível.
- **生成器记住单个模式。**给 D 输入加噪声, use小批量判别层 (Minibatch Discrimination), ou modificar WGAN-GP。
- **批归一化泄漏统计量。**Real batches e falsificados batches passaram por um mesmo batch de regeneração
- **钻起始分数的空子。**样本少时,弗雷歇起始距离(Fréchet Inception Distance,FID)
- **条件任务中的单次采样并不属实。**Você ainda precisa de um guia de classe para obter uma saída disponível.

## 实际应用(Use It)

GAN 技术:

| 场景 | 选择 |
|-----------|------|
| 固定姿态的照片级真实人脸 | StyleGAN3（最清晰、最小） |
| 动漫／风格化人脸 | StyleGAN-XL 或 Stable Diffusion LoRA |
| 图像到图像转换 | Pix2Pix／CycleGAN（阶段 8 · 04）或 ControlNet（阶段 8 · 08） |
| 快速单步文生图 | 扩散的对抗蒸馏（SDXL-Turbo、SD3-Turbo） |
| 扩散训练器内部的感知损失 | 对图像裁剪块使用小型 GAN 判别器 |
| 多模态、开放式任务 | 不用 GAN，改用扩散或流匹配 |

GAN 清晰但领域狭──一旦领域扩展到照片、任意文本提示词、视频,就转向扩散──对抗技巧作为组件(感知损失、蒸)延续,而不是独立生成器──

## 交付成果(Enviá-lo)

保存 `outputs/skill-gan-debugger.md` capacidade de recepção de GAN  operação de GAN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               

## 练习(Exercícios)

1. **简单。**Usado por definição`code/main.py`, re-configurar `D_LR = 5 * G_LR`A perda de peso de G.D.D. vai tornar-se num número normal?
2. **中等。**Usar WGAN 损失替换Goodfellow BCE:$\text{loss}_D = \mathbb{E}[D(\text{fake})] - \mathbb{E}[D(\text{real})]$- Não.$\text{loss}_G = -\mathbb{E}[D(\text{fake})]$, vai ter o direito de cortar`[-0.01, 0.01]`O treinamento é mais estável?
3. **困难。**Para ampliar um exemplo de dimensão para dados de dimensão dupla, os dados de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de dimensão de

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 生成器（Generator） | “G” | 噪声到样本的网络，`G: z → x̂`。 |
| 判别器（Discriminator） | “D” | 区分真假的分类器 `D: x → [0, 1]`。 |
| 极小极大（Minimax） | “博弈” | 对联合目标执行 $\min_G \max_D$。 |
| 非饱和损失（Non-saturating Loss） | “修复方法” | G 使用 $-\log D(G(z))$，而非 $\log(1 - D(G(z)))$。 |
| 模式崩溃（Mode Collapse） | “G 只记住了一样东西” | 尽管数据多样，生成器只产生很少几种输出。 |
| WGAN | “Wasserstein” | 以推土机距离（Earth-Mover Distance）加梯度惩罚替换 BCE，梯度更平滑。 |
| 谱归一化（Spectral Norm） | “Lipschitz 技巧” | 限制 D 的权重范数以约束斜率，稳定训练。 |
| StyleGAN | “那个能用的” | 映射网络与自适应实例归一化（Adaptive Instance Normalization，AdaIN）；2026 年仍是顶尖人脸方案。 |

## 生产说明:单次推理是 GAN 的长期优势(Nota de produção: inferência de um tiro é a vantagem duradoura da GAN)

O GAN não é mais líder na qualidade de amostras produzidas no setor aberto, mas o custo de produção ainda é líder.

- **没有预填充和解码阶段。**Só uma vez.$G(z)$Antes de divulgar, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da primeira marca, o tempo da marca.
- **没有键值缓存（KV-cache）压力。**O único estado é o poder de carga.
- **连续批处理很简单。**Cada pedido de floating point operations (FLOPs) é igual e fixo, permitindo que o servidor atinja a sua taxa de ocupação objetiva.

Assim, o GAN 蒸(SDXL-Turbo、SD3-Turbo、ADD、LCM) é a principal tecnologia de 2026: manter a distribuição do modelo de distribuição de base de expansão, que irá comprimir 20 a 50 passos de distribuição de fluxo de água para 1 a 4 vezes o GAN 式前向传播──对抗损失仍作为训练时调节手段,将慢生成器变快──

## 延伸阅读(Ler mais)

- [Goodfellow 等（2014）：生成对抗网络（Generative Adversarial Nets）](https://arxiv.org/abs/1406.2661):原始 GAN 论文──
- [Radford 等（2015）：用 DCGAN 进行无监督表示学习（Unsupervised Representation Learning with DCGAN）](https://arxiv.org/abs/1511.06434)A primeira estática.
- [Arjovsky、Chintala、Bottou（2017）：Wasserstein GAN](https://arxiv.org/abs/1701.07875)- Não.
- [Miyato 等（2018）：GAN 的谱归一化（Spectral Normalization for GANs）](https://arxiv.org/abs/1802.05957)Não é o que eu quero.
- [Karras 等（2020）：分析与改进 StyleGAN 图像质量（Analyzing and Improving the Image Quality of StyleGAN）](https://arxiv.org/abs/1912.04958)- Não, não.
- [Karras 等（2021）：无混叠生成对抗网络（Alias-Free Generative Adversarial Networks）](https://arxiv.org/abs/2106.12423)- Não, não.
- [Sauer 等（2023）：对抗扩散蒸馏（Adversarial Diffusion Distillation）](https://arxiv.org/abs/2311.17042)- O que é isso?
