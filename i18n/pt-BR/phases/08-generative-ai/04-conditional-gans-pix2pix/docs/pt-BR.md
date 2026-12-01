# 条件生成对抗网络与 Pix2Pix(GANs condicionais & Pix2Pix)

> O primeiro grande avanço de 2014 a 2017 foi o controle do GAN. O GAN produziu: tags adicionais, imagens ou frases. O Pix2Pix conseguiu uma versão condicional de imagem, em áreas estreitas, que ainda venceu todos os modelos de imagem em uso geral.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 03（GAN），阶段 4 · 06（U-Net），阶段 3 · 07（卷积神经网络）
**Time:** ~75 分钟

## 问题(O problema)

无条件 GAN 随机生成人脸,演示有用,生产无用――你想要的就是:*草图转照片*、*地图转飞拍照片*、*白天场景转夜晚*、*灰度图上色*──$x$, exigir o produto que tenha algum significado para a relação$y$Todos.$x$Há muitas razões .$y$△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                                                            

条件生成对抗网络(Conditional Generative Adversarial Network,cGAN;Mirza 与 Osindero,2014) 将条件 $c$Com o tempo de participar$G$和 $D$O sistema de configuração de imagens é um sistema de configuração de imagens de imagem em formato de imagem, que é um sistema de configuração de imagem de imagem em formato de imagem, que é um sistema de configuração de imagem em formato de imagem, que é um sistema de configuração de imagem em formato de imagem, que é um sistema de configuração de imagem em formato de imagem.

## 概念(O conceito)

![Pix2Pix：U-Net 生成器与 PatchGAN 判别器](../assets/pix2pix.svg)

**条件 G。** $G(x, z) \to y$ Em Pix2Pix,$z$Não há ruído de entrada, pois isoladamente o ruído é ignorado.

**条件 D。** $D(x, y) \to [0, 1]$◊输入是(条件,输出) * esse é o seu *──关键区别在此:D 必须判断 $y$Sim ou não$x$Uma致, não apenas $y$É verdade?

**U-Net 生成器。**带跨越瓶的跳跃连接(Skip Connection) 编码器和解码器──对输入和输出共享低层结构(边缘、轮) 任务至关重要──没有跳跃连接,高频细节会消失──

**PatchGAN 判别器。**D não produz um único número falso, e produz$N \times N$网格, cada unidade julga cerca de 70×70 像素的感受野,最后取平均──这是马尔可夫随机场(Markov Random Field)

**损失。**

```math
\begin{aligned}
\text{loss}_G &= -\log D(x, G(x)) + \lambda \cdot \lVert y - G(x) \rVert_1 \\
\text{loss}_D &= -\log D(x, y) - \log(1 - D(x, G(x)))
\end{aligned}
```

L1 项稳定训练,将 G 推向已知目标──L1 产生 L2 较 L1 产生更清晰的边缘,因为要求是中位数而非均值──Pix2Pix 默认$\lambda = 100$- Não.

## CycleGAN: não está em data 

Pix2Pix 需要成对 $(x, y)$Datação: Zhu 等,2017) através de aderir * ciclo de concordância:$G: X \to Y$和 $F: Y \to X$, treinamento $F(G(x)) \approx x$且 $G(F(y)) \approx y$                                                                                                                                                                                                                                                              

Em 2026, as tarefas de imagem sem parâmetros são utilizadas principalmente em proliferação (ControlNet、IP-Adapter) em vez de CycleGAN, mas a ideia de concordança de ciclo ainda existe em quase todos os artigos de adaptação em áreas sem parâmetros.

```figure
gx-patchgan
```

## 动手实现(Construir)

`code/main.py`Em um nível de dados, a realização de micro-condições GAN.$c$É uma classificação de um tipo de classificação.

### 第 1 步:在 G 与 D 的输入中附加条件(Passo 1: aplique condição tanto às entradas G como D)

```python
def G(z, c, params):
    return mlp(concat([z, one_hot(c)]), params)

def D(x, c, params):
    return mlp(concat([x, one_hot(c)]), params)
```

独热编码(One-hot Encoding) 最简单──较大模型使用学习得到的嵌入 (嵌入) ‧逐特征线性调制 (调制) ‧Feature-wise Linear Modulation (FiLM) ‧交叉注意力 (交叉注意力) ‧ Cross-attention (Attenção cruzada) ‧

### 第 2 步: realizar treinamento condicional

```python
for step in range(steps):
    x, c = sample_real_conditional()
    noise = sample_noise()
    update_D(x_real=x, x_fake=G(noise, c), c=c)
    update_G(noise, c)
```

O gerador deve corresponder à distribuição real de uma determinada condição, e não à distribuição de margens.

### 第 3 步:逐类验证输出(Passo 3: verificar a saída por classe)

```python
for c in [0, 1]:
    samples = [G(noise, c) for noise in batch]
    mean_c = mean(samples)
    assert_near(mean_c, real_mean_for_class_c)
```

## 常见陷(Pitfalls)

- **忽略条件。**G 学会了边缘化,D 因条件信号太弱而从不惩罚──修复:更强地给 D 注入条件(在早期层,而不仅在末层),使用投影判别器(Projection Discriminator;Miyato 与 Koyama,2018)。
- **L1 权重太低。**G 漂向任意看似真实、但不忠于输入的输出──Pix2Pix 类任务从 $\lambda \approx 100$Começa.
- **L1 权重太高。**G 生成模糊输出, porque L1  ainda $L_p$范数── treinamento estabilizado 后向下退火──
- **D 中的真实目标泄漏。**- Não .$(x, y)$拼接为 D 输入,而不只是 $y$◊ não pode verificar a concordância.
- **类内模式崩溃（Mode Collapse）。**Cada classe pode ser separada.

## 实际应用(Use It)

2026 ano imagem para imagem de missão actual:

| 任务 | 最佳方法 |
|------|---------------|
| 草图 → 照片，同领域、成对数据 | Pix2Pix／Pix2PixHD（仍然快且清晰） |
| 草图 → 照片，无配对 | 配合 Scribble 条件模型的 ControlNet |
| 语义分割 → 照片 | SPADE／GauGAN2 或 SD + ControlNet-Seg |
| 风格迁移（Style Transfer） | 扩散搭配 IP-Adapter 或 LoRA；GAN 方法属于旧方案 |
| 深度 → 照片 | Stable Diffusion 上的 ControlNet-Depth |
| 超分辨率（Super-resolution） | Real-ESRGAN（GAN）、ESRGAN-Plus 或 SD-Upscale（扩散） |
| 上色 | ColTran、基于扩散的上色器或 Pix2Pix-color |
| 白天 → 夜晚、季节、天气 | CycleGAN 或基于 ControlNet 的方案 |

A Pix2Pix continua a ser um instrumento adequado: a) Há milhares de componentes para exemplos; b) As missões são estreitas e repetidas; c) Necessitam de uma rápida avaliação.

## 交付成果(Enviá-lo)

保存 `outputs/skill-img2img-chooser.md` habilidades de recepção de tarefas descrição  dados disponíveis  de parâmetros de comparação de imagens  de parâmetros de imagem (LPIPS)  de distância de início de trabalho (Fréchet Inception Distance, FID)  de tarefas especiais (Transação de parâmetros de imagem)  de parâmetros de comparação de imagens (LPIPS)  de parâmetros de comparação de imagens (Pix2Pix, CycleGAN, ControlNet, Variante, SDXL + IP-Adapter)  de treinamento

## 练习(Exercícios)

1. **简单。**修改 `code/main.py`, aumentar a terceira classe, confirmar que cada classe de ruído continuará a ser mapeada de forma correta,
2. **中等。**Em um nível de configuração, será alterado o L1 para perda sensorial (como com um pequeno conjunto D)
3. **困难。**Em um nível de configuração, a estrutura CycleGAN: duas distribuições, dois geradores, ciclo de perda.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 条件 GAN（Conditional GAN） | “带标签的 GAN” | G(z, c)、D(x, c)。两个网络都能看到条件。 |
| Pix2Pix | “图像到图像 GAN” | 使用 U-Net G、PatchGAN D 和 L1 损失的成对 cGAN。 |
| U-Net | “带跳跃连接的编码器与解码器” | 对称卷积网络，跳跃连接保留高频信息。 |
| PatchGAN | “局部真实感分类器” | D 输出逐图块分数，而非全局分数。 |
| CycleGAN | “无配对图像转换” | 两个 G 加循环一致性损失，无需成对数据。 |
| SPADE | “GauGAN” | 用语义图归一化中间激活，实现分割到图像生成。 |
| FiLM | “逐特征线性调制” | 条件产生逐特征仿射变换，低成本实现条件控制。 |

## 生产说明:Pix2Pix 作为延迟受限场景的基线(Nota de produção: Pix2Pix como uma linha de base limitada à latência)

Quando o Pix2Pix                                                                                                                                                                                                                                                            

| 路径 | 步数 | 单张 L4 在 512² 下的典型延迟 |
|------|-------|----------------------------------------|
| Pix2Pix（U-Net 前向传播） | 1 | ~30 ms |
| SD-Inpaint 或 SD-Img2Img | 20 | ~1.2 s |
| SDXL-Turbo Img2Img | 1-4 | ~0.15-0.35 s |
| ControlNet + SDXL base | 20-30 | ~3-5 s |

Pix2Pix em estado estático batch de troca de volume (s) = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = =

## 延伸阅读(Ler mais)

- [Mirza 与 Osindero（2014）：条件生成对抗网络（Conditional Generative Adversarial Nets）](https://arxiv.org/abs/1411.1784)O que é que é o problema?
- [Isola 等（2017）：使用条件对抗网络进行图像到图像转换（Image-to-Image Translation with Conditional Adversarial Networks）](https://arxiv.org/abs/1611.07004)- Não, não.
- [Zhu 等（2017）：使用循环一致对抗网络进行无配对图像转换（Unpaired Image-to-Image Translation using Cycle-Consistent Adversarial Networks）](https://arxiv.org/abs/1703.10593)- O que é isso?
- [Wang 等（2018）：使用条件 GAN 合成高分辨率图像（High-Resolution Image Synthesis with Conditional GANs）](https://arxiv.org/abs/1711.11585)- Não, não.
- [Park 等（2019）：使用空间自适应归一化进行语义图像合成（Semantic Image Synthesis with Spatially-Adaptive Normalization）](https://arxiv.org/abs/1903.07291):SPADE/GauGAN。
- [Miyato 与 Koyama（2018）：带投影判别器的 cGAN（cGANs with Projection Discriminator）](https://arxiv.org/abs/1802.05637):投影 D。
