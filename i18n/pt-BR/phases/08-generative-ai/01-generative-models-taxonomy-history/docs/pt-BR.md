# 生成模型:分类与历史(Modelos geracionais  Taxonomia & História)

> As imagens, textos, vídeos e modelos 3D podem ser classificados como uma das cinco grandes categorias.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2（机器学习基础），阶段 3（深度学习核心），阶段 7 · 14（Transformer）
**Time:** ~45 分钟

## 问题(O problema)

生成模型 (Generative Model) só faz uma coisa:$p_{\text{data}}(x)$ Extração de um modelo de treinamento, a saída parece ser de um novo modelo de distribuição igual.

- É difícil .$p_{\text{data}}$O espaço em que há milhões de dimensões (RGB 512x512), a mostra está distribuída em uma pequena quantidade de formas (Manifold), mas você pode ter apenas 10 milhões de exemplos.

Os últimos 12 anos, há cinco tipos de métodos que se deixaram para baixo.

## 概念(O conceito)

![生成模型的五大类：按建模对象分类](../assets/taxonomy.svg)

**1. 显式密度，可精确计算（Explicit Density, Tractable）。**- Não .$\log p(x)$写成实际可计算的求和──自归归模型(Autoregressive Model, como PixelCNN、WaveNet、GPT) descomponha $p(x) = \prod_i p(x_i \mid x_{<i})$△归一化流(Normalizar Flow, como RealNVP、Glow) com simples base distribuída de transformação de configuração $p(x)$△优点:精确似然、清晰的训练损失──缺点:自归推理是串行的(长序列慢),流需要可逆架构(限制架构选择)

**2. 显式密度，近似计算（Explicit Density, Approximate）。**Por$\log p(x)$构建证据下界(Evidência Lower Bound, ELBO)并优化它──变分自编码器(Variational Autoencoder,VAE;Kingma,2013) adoção de modelos de codificação e de decodificação de diferentes tipos de dados, tais como DDPM;Ho,2020) treinamento de desvio de ruído,隐式优化加权 ELBO──扩散是 2026年图像,视频和3D 的主流骨干──

**3. 隐式密度（Implicit Density）。** completamente saltar sobre a densidade; aprender a produzir um gerador de amostras $G(z)$E distinguir o verdadeiro falso$D(x)$ é a geração de uma rede de oposição gerativa, GAN; Goodfellow, 2014  é a formação de uma rede de oposição gerativa, mas a formação de uma rede de oposição gerada por uma rede de oposição gerativa, GAN, Goodfellow, 2014  é a formação de uma rede de oposição gerativa, mas a formação de uma rede de oposição gerativa, GAN, GAN, Goodfellow, 2014  é a formação de uma rede de oposição gerativa, mas a formação de uma rede de oposição gerada por uma rede de oposição gerativa, GAN, GAN, Goodfellow, 2014  é a formação de uma nova rede de oposição, mas ainda em 2026  é o estilo de oposição de uma rede de oposição gerada por uma rede de oposição gerada por uma rede de oposição gerada por uma rede de oposição gerada por uma rede de oposição gerada por uma rede de oposição gerada por uma rede de oposição gerada por uma rede de oposição gerada por uma rede de oposição gerada por uma rede de oposição gerada por uma rede de oposição.

**4. 基于分数／连续时间（Score-based / Continuous-time）。** direct learning à escala de densidade numérica $\nabla_x \log p(x)$,即分数(Score) ・Song与Ermon(2019)证明分数匹配(Score Matching) 将扩散推广为随机微分方程(Stochastic Differential Equation,SDE) ・流匹配(Flow Matching;Lipman,2023) é um método popular de 2024 a 2026 anos: treinamento não precisa de模拟、路径更直,采样比DDPM 快 4 至 10 倍。Stable Diffusion 3、Flux、AudioCraft 2 都使用流匹配──

**5. 离散编码上的词元自回归（Token-based Autoregressive）。**Usar o vector quantizado VAE, VQ-VAE) ou o residual quantificador para comprimir os dados de alta dimensão em um conjunto de palavras separadas.

## 简史 ((Uma breve história)

| 年份 | 模型 | 重要意义 |
|------|-------|-----------------|
| 2013 | VAE（Kingma） | 首个具有可用训练损失的深度生成模型。 |
| 2014 | GAN（Goodfellow） | 隐式密度，无需似然，却生成了惊人清晰的样本。 |
| 2015 | DRAW、PixelCNN | 序列式图像生成。 |
| 2017 | Glow、RealNVP | 可逆流；用深层模型计算精确似然。 |
| 2017 | Progressive GAN | 首次生成百万像素人脸。 |
| 2019 | StyleGAN / StyleGAN2 | 在人脸这一领域，照片级真实感仍难以超越。 |
| 2020 | DDPM（Ho） | 扩散走向实用。 |
| 2021 | CLIP、DALL-E 1、VQGAN | 文生图进入主流。 |
| 2022 | Imagen、Stable Diffusion 1、DALL-E 2 | 潜空间扩散加文本条件成为普及能力。 |
| 2022 | ControlNet、LoRA | 精细控制预训练扩散模型。 |
| 2023 | SDXL、Midjourney v5、流匹配（Flow Matching） | 扩大规模并改善训练动力学。 |
| 2024 | Sora、Stable Diffusion 3、Flux.1 | 视频扩散；流匹配胜出。 |
| 2025 | Veo 2、Kling 1.5、Runway Gen-3、Nano Banana | 生产级视频。 |
| 2026 | 一致性（Consistency）与整流流（Rectified Flow） | 从扩散骨干实现单步采样。 |

## 五问初 ((A triagem de cinco perguntas)

看到新生成模型论文时,先回答以下五问,再读方法部分──

1. **建模对象是什么？**Como é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é?
2. **密度是显式还是隐式？**Autor está escrito?$\log p(x)$- Não .
3. **采样一次完成还是迭代完成？**代 significa pensar mais devagar; 次生成 geralmente significa contra-treinamento ou disti──
4. **条件是无条件、类别、文本、图像，还是姿态？**Determina a perda e a estrutura da estrutura.
5. **评估采用弗雷歇起始距离（Fréchet Inception Distance，FID）、CLIP 分数、起始分数（Inception Score，IS）、人类偏好，还是任务准确率？**Cada tipo tem um padrão de falha conhecido.

Neste estágio, a cada aula, você vai responder novamente a estas cinco perguntas.

```figure
autoencoder-bottleneck
```

## 动手实现(Construir)

Este código de aula é uma visualização de leveza: usando três métodos de brinquedo: (Densidade Nuclear, Dispersão Direita, Gerador de GAN) de uma distribuição mista de dimensões elevadas, permitindo que você perceba a diferença entre a densidade visível e a densidade oculta em uma questão de impressão em uma tela.

运行 `code/main.py` Extrair 2000 amostras de duas formas de alta distribuição misturada, e imprimir:

```text
explicit density (histogram): p(x in [-0.5, 0.5]) ≈ 0.38
approximate density (KDE):     p(x in [-0.5, 0.5]) ≈ 0.41
implicit (nearest-sample gen): 20 new samples printed, no p(x)
```

Nota: Os dois primeiros métodos permitem que você pergunte: "Qual é a probabilidade de esse ponto surgir?"

## 实际应用(Use It)

2026 ano, que tarefa deve ser usada para que classe?

| 任务 | 最佳类别 | 原因 |
|------|-------------|-----|
| 窄领域照片级人脸 | StyleGAN 2/3 | 仍然最清晰，推理最快。 |
| 通用文生图 | 潜空间扩散（Latent Diffusion）与流匹配 | SD3、Flux.1、DALL-E 3。 |
| 快速文生图 | 整流流与蒸馏（Distillation） | SDXL-Turbo、SD3-Turbo、LCM。 |
| 文生视频 | 扩散 Transformer 与流匹配 | Sora、Veo 2、Kling。 |
| 语音与音乐 | 基于词元的自回归（AR；AudioLM、VALL-E、MusicGen）或流匹配（AudioCraft 2） | 离散词元可低成本扩展。 |
| 3D 场景 | 高斯泼溅（Gaussian Splatting）拟合与扩散先验 | 3D-GS 用于重建，扩散用于新视角。 |
| 密度估计（不采样） | 流（Flow） | 唯一具有精确 $\log p(x)$ 的类别。 |
| 仿真／物理 | 流匹配、分数 SDE | 直线路径、平滑向量场。 |

## 交付成果(Enviá-lo)

保存为 `outputs/skill-model-chooser.md`- Não.

A capacidade de recepção de tarefas descreve, e dá resultados: 1) Categoria de modelos a utilizar, 2) Lista de três programas abertos e três programas de gestão, 3) Modelo de probabilidade de falha, 4) Calculação e orçamento de tempo.

## 练习(Exercícios)

1. **简单。**判断以下五款产品的模型类别与骨干:ChatGPT image、Midjourney v7、Sora、Runway Gen-3、ElevenLabs──证据应来自公开技术报告──
2. **中等。**O artigo afirmou que a adopção de um modelo de expansão foi rápida 100 vezes mais rápida.
3. **困难。**选择一个关注的领域 (如蛋白质结构、CAD、分子、轨迹) ⋅ 针对该领域当前最先进的模型 (SOTA) ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅    ⋅                                                                                                                                                                           

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 生成模型（Generative Model） | “生成新东西” | 学习 $p_{\text{data}}(x)$ 的采样器，也可能提供 $\log p(x)$。 |
| 显式密度（Explicit Density） | “可以计算它” | 模型提供闭式或可计算的 $\log p(x)$。 |
| 隐式密度（Implicit Density） | “GAN 风格” | 只有采样器，无法计算给定点的 $p(x)$。 |
| 证据下界（ELBO） | “证据下界” | $\log p(x)$ 的可计算下界；VAE 与扩散优化它。 |
| 分数（Score） | “对数密度的梯度” | $\nabla_x \log p(x)$；扩散和 SDE 模型学习这个场。 |
| 流形假设（Manifold Hypothesis） | “数据分布在曲面上” | 高维数据集中于低维流形，解释了降维为何有效。 |
| 自回归（Autoregressive） | “预测下一个部分” | 将联合分布分解为条件分布的乘积。 |
| 潜变量（Latent） | “压缩编码” | 解码器可据以重建输入的低维表示。 |

## 生产说明:五类模型,五种推理形态(Nota de produção: cinco famílias, cinco formas de inferência)

Cada tipo de modelo é adaptado a diferentes tipos de modelos de serviços de custo de curvatura.

- **自回归（第 1、5 类）。**串行解码主导延迟;键值缓存(KV-cache)、连续批处理(Continuous Batching) 和推测解码(Speculative Decoding) 都可直接应用──
- **VAE／扩散／流匹配（第 2、4 类）。**Não existe LLM 意义上的解码──成本 = `num_steps × step_cost`, entre os `step_cost`É executado em resolução de espaço total Transformer ou U-Net, custo de uma primeira viagem de difusão.
- **GAN（第 3 类）。**Uma vez, não há nenhuma regulação, não há caché de KV, não há tempo de tempo de expressão.

论文摘要中比扩散更快,应解读为更少步数 × 相同步成本或相同步数 × 更低步数成本──其余是营销说法──

## 延伸阅读(Ler mais)

- [Goodfellow 等（2014）：生成对抗网络（Generative Adversarial Nets）](https://arxiv.org/abs/1406.2661)O que é que é que é?
- [Kingma 与 Welling（2013）：自编码变分贝叶斯（Auto-Encoding Variational Bayes）](https://arxiv.org/abs/1312.6114)O que é que é o que é?
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2006.11239)O DDPM 论文──
- [Song 等（2021）：通过 SDE 进行基于分数的生成建模（Score-Based Generative Modeling through SDEs）](https://arxiv.org/abs/2011.13456)O que é o SDE?
- [Lipman 等（2023）：用于生成建模的流匹配（Flow Matching for Generative Modeling）](https://arxiv.org/abs/2210.02747)O que é que é o que é?
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206):Difusão estável 3。
