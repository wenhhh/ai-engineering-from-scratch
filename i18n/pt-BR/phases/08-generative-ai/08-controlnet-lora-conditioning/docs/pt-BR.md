# ControlNet、LoRA 与条件控制(ControlNet, LoRA & Conditização)

> ControlNet 让你克隆预训扩散模型,使用深度图,姿态骨架,涂或边缘图引导它──LoRA 让你只训练一千万参数,就能微调200亿参数的模型── ambas juntamente transformaram a Estable Diffusion de brinquedos em imagens fluidity de 2026 entre todas as instituições 

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 10（从零实现大语言模型，提供 LoRA 基础）
**Time:** ~75 分钟

## 问题(O problema)

As mulheres em roupas vermelhas estão ocupadas nas ruas, não há nenhuma indicação sobre o modelo de cães em que estão, não há nenhuma indicação sobre o que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é

Para cada sinal (~gestão, profundidade, capacidade, divisão) do modelo de novas condições de treinamento zero, o custo é muito alto.

Você também quer ensinar um novo conceito de modelo ((sua cara, produtos, estilo), não pesar todo o modelo, esperar um aumento de tamanho de pequeno 100 vezes.

ControlNet + LoRA + 文本,就是2026年实践者工具箱──多数生产图像流水线会在SDXL/SD3/Flux基模型上叠加 2 至 5 个 LoRA、1 至 3 个 ControlNet 和一个 IP-Adapter──

## 概念(O conceito)

![ControlNet 克隆编码器；LoRA 添加低秩增量](../assets/controlnet-lora.svg)

### ControlNet(Zhang 等,2023)(ControlNet (Zhang et al., 2023))

取预训练 SD,*克隆* U-Net's编码器半部,结原网络──训练克隆网络接收额外条件输入(边缘、深度、姿态)──通过*零卷积(Zero Convolution) *跳跃连接,将克隆网络接回原网络的解码器半部(初始化为零的1×1卷积,开始无操作,再学习增量)。

```text
SD U-Net decoder:   ... ← orig_enc_features + zero_conv(controlnet_enc(condition))
```

零卷积初始化 significa ControlNet de恒等作用开始, treinamento pre não vai destruir o modelo original.

Diferentes Modelos de ControleNet e de Pequenas Partes

```text
features += weight_a * control_a(depth) + weight_b * control_b(pose)
```

### LoRA(Hu 等,2021)(LoRA (Hu et al., 2021))

Para qualquer nível linear no modelo$W \in \mathbb{R}^{d \times d}$, 结 $W$Não se inscreveu em um aumento de nível:

```math
W' = W + \Delta W, \quad \Delta W = B A, \quad A \in \mathbb{R}^{r \times d}, \quad B \in \mathbb{R}^{d \times r}
```

Entre eles $r \ll d$ Atenção geralmente com o ranking de 4 a 16, gravidade de pequeno ajustamento ranking de 64 a 128 $2 \cdot d \cdot r$- Não .$d^2$ SDXL$d=640$- Não.$r=16$, cada adaptador é de 20k 参数 em vez de 410k, menos de 20 vezes.

推理时可以缩缩小Lora:$W' = W + \alpha \cdot B A$- Não.$\alpha = 0.5\text{-}1.5$                                                                                                                                                                                                                                                              

### Adaptador IP ((Ye等,2023) ((Adaptador IP (Ye et al., 2023)))

Um pequeno adaptador de condições de extração de texto também recebe imagens. Utiliza um editador de imagens CLIP para gerar imagens.

## 组合矩阵(Matriz de composição)

| 工具 | 控制内容 | 大小 | 使用时机 |
|------|------------------|------|-------------|
| ControlNet | 空间结构（姿态、深度、边缘） | 70-360MB | 精确布局、构图 |
| LoRA | 风格、主体、概念 | 20-200MB | 个性化、风格 |
| IP-Adapter | 参考图像中的风格或主体 | 20MB | 文本无法描述外观 |
| 文本反演（Textual Inversion） | 将单个概念表示为新词元 | 10KB | 旧方案，大多已被 LoRA 替代 |
| DreamBooth | 针对主体全量微调 | 2-5GB | 强身份保持、高计算预算 |
| T2I-Adapter | 更轻的 ControlNet 替代方案 | 70MB | 边缘设备、推理预算受限 |

ControlNet 约等于空间控制, LoRA 约等于语义控制── ambas usadas em conjunto──

```figure
v4-controlnet-zero
```

## 动手实现(Construir)

`code/main.py`Em um nível, há dois mecanismos:

1. **LoRA。**结预训线性层 $W$ Treinamento baixo $BA$,使 $W + BA$匹配目标线性层――展示 $r = 1$足以完美学习秩为 1 的修正──

2. **轻量 ControlNet。**Um modelo base                                                                                                                                                                                                                                                              

### 第 1 步:LoRA 数学(Passo 1: LoRA matemática)

```python
def lora(W, A, B, x, alpha=1.0):
    # W is frozen; A, B are the trainable low-rank factors.
    return [W[i][j] * x[j] for i, j in ...] + alpha * (B @ (A @ x))
```

### 第 2 步:零初始化侧支网络(Passo 2: rede lateral zero-init)

```python
side_out = control_net(x, condition)
gated = gate * side_out  # gate initialized to 0
h = base(x) + gated
```

Primeiro passo: saída e modelo base são completamente iguais.`gate`Não haverá deslocamentos catastróficos.

## 常见陷(Pitfalls)

- **LoRA 缩放过大。** $\alpha = 2$Ou $\alpha = 3$É comum que a prática de reforço de resultados, mas produz excesso de formalização ou de perda de resultados.$\alpha \le 1.5$- Não.
- **ControlNet 权重冲突。**姿态 ControlNet 和深度 ControlNet são de peso 1.0, normalmente são excessivos controles.
- **LoRA 用错基模型。**SDXL LoRA em SD 1.5 上因注意力维度不匹配而静默无效──Diffusers 0.30+ 会警告──
- **文本反演漂移。**Em um ponto de verificação, o treinamento de palavras mudou para outro ponto de verificação.
- **LoRA 权重合并与存储。**Pode aumentar o peso do modelo LoRA                                                                                                                                                                                                                                                           $\alpha$De que forma?

## 实际应用(Use It)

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

## 交付成果(Enviá-lo)

保存 `outputs/skill-sd-toolkit-composer.md` tarefas de recepção de habilidades (s)  input material:提示词、可选参考图、可选姿态、可选深度、可选涂), output tool assemblage、权重,以及可复现的种子方案──

## 练习(Exercícios)

1. **简单。**Em`code/main.py`- Não , não .`r`De 1 变到4── qual ranking pode exactamente corresponder ao ranking para 2?
2. **中等。** para dois objetivos de mudança de treinamento LoRA, juntamente carregando e mostrando a sua relação  relação  quando destruindo a sua relação?
3. **困难。**Us difusores 叠加 SDXL-base + Canny-ControlNet(权重 0.8) + 风格 LoRA($\alpha$0.8) + IP-Adaptor ((权重 0.6);;改变组合权重,测量弗雷歇起始距离(FID)与提示词遵循的权衡──

## 关键术语(Condimentos-chave)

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

## 生产说明:LoRA 切换、ControlNet 通路与多租户服务(Nota de produção: LoRA swaps, controlNet lanes, serviço multi-tenant)

O software como serviço,SaaS, fornecerá em um mesmo ponto de verificação centenas de LoRA e dez outros ControlNet.

- **热切换 LoRA，不合并。**- Não .$W' = W + \alpha \cdot B \cdot A$O modelo de base, que permite que cada passo seja estimado em cerca de 3% a 5%, está fixado.$\alpha$E-mail: http://www.e-mail.com/`pipe.load_lora_weights()`+ `pipe.set_adapters([...], adapter_weights=[...])`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`2 · d · r · num_layers`O peso, o peso, o tempo, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o tempo, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o peso, o tempo, o tempo, o tempo, o tempo, o tempo, o tempo, o tempo, o tempo, o tempo, o tempo, o tempo.
- **ControlNet 是第二条注意力通路。**O controle de 1.0 de dois pesos significa que cada passo aumenta duas vezes para frente, não uma vez, mas para frente.
- **LoRA 也量化。**基模型量化后(见第07 课,8GB 上的流),LoRA 增量也能良好量化为8位或4位──量化低排适应(Quantized LoRA,QLoRA)式加载允许在4位 流 基模型上叠加5至10 LoRA,而不爆内存──

Flux Técnico:Flux-on-8GB de Niels                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `weight_name="pytorch_lora_weights.safetensors"`叠加风格 LoRA(`pipe.load_lora_weights("user/style-lora")`O programa de entrega da maioria dos organismos SaaS em 2026 é:

## 延伸阅读(Ler mais)

- [Zhang、Rao、Agrawala（2023）：为文生图扩散模型添加条件控制（Adding Conditional Control to Text-to-Image Diffusion Models）](https://arxiv.org/abs/2302.05543)- Não, não.
- [Hu 等（2021）：LoRA：大语言模型的低秩适配（LoRA: Low-Rank Adaptation of Large Language Models）](https://arxiv.org/abs/2106.09685)LoRA, inicialmente utilizado para LLM, posteriormente transplantado para expansão.
- [Ye 等（2023）：IP-Adapter：兼容文本的图像提示适配器（IP-Adapter: Text Compatible Image Prompt Adapter）](https://arxiv.org/abs/2308.06721): IP-Adaptador
- [Mou 等（2023）：T2I-Adapter：学习适配器以发掘更多可控能力（T2I-Adapter: Learning Adapters to Dig Out More Controllable Ability）](https://arxiv.org/abs/2302.08453)O sistema de controlo é mais fácil de usar.
- [Ruiz 等（2023）：DreamBooth：微调文生图扩散模型实现主体驱动生成（DreamBooth: Fine Tuning Text-to-Image Diffusion Models for Subject-Driven Generation）](https://arxiv.org/abs/2208.12242)O DreamBooth.
- [HuggingFace Diffusers：ControlNet／LoRA／IP-Adapter 文档](https://huggingface.co/docs/diffusers/training/controlnet)Referência:
