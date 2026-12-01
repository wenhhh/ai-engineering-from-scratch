# 潜空间扩散与稳定扩散 (Difusão latente e difusão estável)

> Em 512×512 图像上做像素空间扩散,计算浪费堪称灾难──Rombach等(2022) observe, gerar imagens não precisa de 786k 维, apenas precisa de expressar o tamanho da estrutura, o restante parte é entregue a um soldeador único.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 02（VAE），阶段 8 · 06（DDPM），阶段 7 · 09（视觉 Transformer）
**Time:** ~75 分钟

## 问题(O problema)

5122 像素空间扩散 significa U-Net 处理形为 `[B, 3, 512, 512]`A rede U-Net de 500M de parâmetros Cada fase de amostragem requer cerca de 100 GFLOPS──50 步就是每张图像 5 TFLOPS──

O número de pontos de operação é reduzido para um número de pontos de operação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação de rotação

É o sistema de difusão estável. SD 1.x/2.x usando 860M U-Net  Processamento `64×64×4`- O que é isso?`128×128×4`,SD3 vai transformar a U-Net em um transformer de difusão, DiT) ――Flux.1-dev(Black Forest Labs,2024) fornecerá 12B 参数 DiT-MMDiT── todos operam na mesma fase.

## 概念(O conceito)

![潜空间扩散：VAE 压缩与潜空间内的扩散](../assets/latent-diffusion.svg)

**两个阶段，分别训练。**

1. **阶段 1：VAE。**编码器 $E(x) \to z$, descifrador $D(z) \to x$△ Objetivo de compressão: para cada espaço轴下采样 8 倍, reajuste o caminho, fazer potencial variação总大小约为像素数的 1/16──损失 = 重建(L1 + 学习感知图像块相似度(Lerned Perceptual Image Patch Similarity,LPIPS)感知损失) + KL(权重小,不强迫$z$É muito mais alto, porque não é preciso.$z$精确采样) 常加入对抗损失训练,使解码图像清晰──

2. **阶段 2：在 $z$ 上扩散。**- Não .$z = E(x_{\text{real}})$视为数据, training U-Net (U-Net) $z_t$O ruído é estimado em média em cerca de 100 mil pessoas.$z_0$, re- orden $x = D(z_0)$- Não.

**文本条件（Text Conditioning）。**额外两个组件──结文本编码器(SD 1.x 用 CLIP-L,SD 2/XL 用 CLIP-L+OpenCLIP-G,SD3 和 Flux 用 T5-XXL)──交叉注意力(Cross-attention) 注入:`[Q = image features, K = V = text tokens]`Não mistura.

**损失函数与第 06 课完全相同。**Da mesma forma, no DDPM/流匹配均差 (MSE) no ruído, apenas mudanças de domínio de dados.

## 架构变体(variantes de arquitetura)

| 模型 | 年份 | 骨干 | 潜变量形状 | 文本编码器 | 参数 |
|-------|------|----------|--------------|--------------|--------|
| SD 1.5 | 2022 | U-Net | 64×64×4 | CLIP-L（77 词元） | 860M |
| SD 2.1 | 2022 | U-Net | 64×64×4 | OpenCLIP-H | 865M |
| SDXL | 2023 | U-Net + 精修器（Refiner） | 128×128×4 | CLIP-L + OpenCLIP-G | 2.6B + 6.6B |
| SDXL-Turbo | 2023 | 蒸馏模型 | 128×128×4 | 同上 | 1 至 4 步采样 |
| SD3 | 2024 | 多模态 DiT（Multimodal DiT，MMDiT） | 128×128×16 | T5-XXL + CLIP-L + CLIP-G | 2B / 8B |
| Flux.1-dev | 2024 | MMDiT | 128×128×16 | T5-XXL + CLIP-L | 12B |
| Flux.1-schnell | 2024 | 蒸馏 MMDiT | 128×128×16 | T5-XXL + CLIP-L | 12B，1 至 4 步 |

趋势: utilizar DiT 替换 U-Net(在潜变量图块上运行Transformer), ampliar文本编码器(T5 在提示词遵循上优于CLIP),增加潜变量通道(4 → 16 为更多细节留出空间)

```figure
noise-schedule
```

## 动手实现(Construir)

`code/main.py`Na segunda aula DDPM  上叠加玩具一维VAE( para a demonstração de um codificador fixo de 0,5 vezes acréscimo e seu precisamente oposto operação; real VAE 会是卷积网络),并通过无分类器引导(Classifier-Free Guidance,CFG)加入类别条件──它展示,无论处理原始一维值还是编码值,同样扩散损失都有效,这正是关键洞见──

### 第 1 步:编码器与解码器(Passo 1: codificador/decodificador)

```python
def encode(x):    return x * 0.5          # toy "compression" to smaller scale
def decode(z):    return z * 2.0
```

A verdade é que a VAE tem um bom peso de treinamento.$z$A primeira é a "Show Me Your Life".

### Segundo passo:`z`空间扩散(Passo 2: difusão no espaço z)

O mesmo que o DDPM do curso 06 ⋅ dados vistos na rede são $z = E(x)$- Sim, sim.$z_0$后,用 $D(z_0)$- Não.

### 第 3 步:无分类器引导(Passo 3: orientação sem classificador)

 training 时以 10% 概率丢弃类别标签(换为空词元) 推理时计算 $\epsilon_{\text{cond}}$Com$\epsilon_{\text{uncond}}$E depois:

```python
eps_cfg = (1 + w) * eps_cond - w * eps_uncond
```

$w = 0$Indicações de desempenho$w = 3$É um valor de referência,$w = 7+$O que é que é o que é?

### 第 4 步:文本条件,概念而非代码(Passo 4: condicionamento de texto (conceito, não código))

Us结文编码器的输出替换类别标签──通过交叉注意力将文本嵌入输入U-Net:

```python
h = h + CrossAttention(Q=h, K=text_embed, V=text_embed)
```

É a única diferença substancial entre o modelo de expansão e a difusão estável.

## 常见陷(Pitfalls)

- **VAE 尺度不匹配。**SD 1.x VAE 编码后应用缩放常量(`scaling_factor ≈ 0.18215`O U-Net pode ser treinado em variáveis de erro grave.
- **文本编码器静默出错。**SD3                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            `use_t5=True`,否则提示词保真度骤降──
- **混用潜空间。**SDXL、SD3、Flux Utilize different VAE。 em SDXL 潜变量上训练的低秩适配(Low-Rank Adaptation,LoRA) não pode ser usado em SD3。Hugging Face difusores 0.30+ 拒绝加载不匹配检查点。
- **CFG 太高。** `w > 10`产生过和、油图像,过拟提示词而牺牲多样性──最佳区间为 `w = 3-7`- Não.
- **负向提示词泄漏。**空负向提示词成为空词元;有内容的负向提示词成为 $\epsilon_{\text{uncond}}$                                                                                                                                                                                                                                                              

## 实际应用(Use It)

2026       

| 目标 | 推荐骨干 |
|--------|----------------------|
| 窄领域、成对数据、从零训练模型 | SDXL 微调（LoRA／全量），交付最快 |
| 开放领域文生图、开放权重 | Flux.1-dev（12B，Apache／非商业）或 SD3.5-Large |
| 最快推理、开放权重 | Flux.1-schnell（1 至 4 步，Apache）或 SDXL-Lightning |
| 最佳提示词遵循、托管 | GPT-Image／DALL-E 3（仍然）、Midjourney v7、Imagen 4 |
| 编辑工作流 | Flux.1-Kontext（2024 年 12 月），原生接收图像与文本 |
| 研究、基线 | SD 1.5，虽旧但研究充分 |

## 交付成果(Enviá-lo)

保存 `outputs/skill-sd-prompter.md` habilidades de recepção de texto ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒   ⇒  ⇒ ⇒     ⇒  ⇒ ⇒ ⇒                                                                                                                                                                                                                                          

## 练习(Exercícios)

1. **简单。**Utilize guia $w \in \lbrace 0, 1, 3, 7, 15 \rbrace$运行 `code/main.py`, segundo o tipo de registos, valor médio de amostras.$w$O valor médio da categoria abaixo é superior ao valor médio dos dados reais?
2. **中等。**O que é o problema? O que é o problema?
3. **困难。**Usar difusores  configurar real Estabilidade de difusão 推理:加载 `sdxl-base`,CFG=7,运行 30 个 Euler 步并计时――再换成 `sdxl-turbo`,4 步、CFG=0── o mesmo objeto、 diferente qualidade, descrição de mudança及原因──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 第一阶段（First Stage） | “VAE” | 训练好的编码器与解码器，将 512² 压缩为 64²。 |
| 第二阶段（Second Stage） | “U-Net” | 潜空间上的扩散模型。 |
| CFG | “引导尺度” | $(1+w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$；调节条件强度。 |
| 空词元（Null Token） | “空提示词嵌入” | 用于 $\epsilon_{\text{uncond}}$ 的无条件嵌入。 |
| 交叉注意力（Cross-attention） | “文本进入的方式” | 每个 U-Net 块将文本词元作为 K 和 V 进行注意力计算。 |
| DiT | “扩散 Transformer” | 用潜变量图块上的 Transformer 替代 U-Net，扩展性更好。 |
| MMDiT | “多模态 DiT” | SD3 架构，文本与图像流通过联合注意力交互。 |
| VAE 缩放因子（VAE Scaling Factor） | “魔法数字” | 潜变量除以约 5.4，让扩散在单位方差空间运行。 |

## 生产说明:在 8GB 消费级 GPU 上运行 Flux-12B(Nota de produção: executando Flux-12B em uma GPU de consumo de 8GB)

Referência Flux 集成是我只有消费级GPU,能交付吗?                                                                                                                                                                                                                                                    

1. **错峰加载（Staggered Loading）。**Flux tem quatro sistemas de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de
2. **通过 bitsandbytes 做 4 位量化（Quantization）。**T5 编码器和 DiT 都使用 `BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_compute_dtype=torch.bfloat16)` O volume de memória reduzido 8 vezes; segundo o estudo de Aritra, a qualidade do texto é invisível.
3. **CPU 卸载（CPU Offload）。** `pipe.enable_model_cpu_offload()`随着前向传播自动在CPU与GPU 间交换模块──延迟增加10%至20%,但让流水线可运行──

内存计算: 量化 T5 为 `10 GB T5 / 8 = 1.25 GB`, quantificar o DiT para`12 B params × 0.5 bytes = ~6 GB`,另加激活──用 stas00 的术语,这是张量并行(Tensor Parallelism,TP) =1 推理的极端形形:无模型并行,量化到极致──生产会在H100 上运行 TP=2 或 TP=4;单台开发笔记本则使用此方案──

## 延伸阅读(Ler mais)

- [Rombach 等（2022）：使用潜空间扩散模型合成高分辨率图像（High-Resolution Image Synthesis with Latent Diffusion Models）](https://arxiv.org/abs/2112.10752):Difusão estável:
- [Podell 等（2023）：SDXL：改进潜空间扩散模型以合成高分辨率图像（SDXL: Improving Latent Diffusion Models for High-Resolution Image Synthesis）](https://arxiv.org/abs/2307.01952)- Não, não.
- [Peebles 与 Xie（2023）：使用 Transformer 的可扩展扩散模型（Scalable Diffusion Models with Transformers，DiT）](https://arxiv.org/abs/2212.09748)- Não.
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206):SD3、MMDiT。
- [Ho 与 Salimans（2022）：无分类器扩散引导（Classifier-Free Diffusion Guidance）](https://arxiv.org/abs/2207.12598)- Não, não.
- [Labs（2024）：Flux.1，Black Forest Labs 公告（Black Forest Labs announcement）](https://blackforestlabs.ai/announcing-black-forest-labs/)Fluxo 1 系列──
- [Hugging Face Diffusers 文档](https://huggingface.co/docs/diffusers/index)A Comissão Europeia (UE) não pode fazer qualquer alteração.
