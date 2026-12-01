# Difusão estável:架构与微调(Difusão estável  Arquitetura & Fine-Tuning)

> Estabilidade de difusão em potencial espaço de execução DDPM, através de transferência de atenção receção de texto condições, com rápida determinação de forma constante eficiente de busca de solução de

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散），阶段 7 第 02 课（自注意力）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Relação de cinco componentes de fluxo de água estável: VAE, codificador de textos, U-Net, regulador, verificador de segurança, bem como seu papel real
- Explicar a expansão potencial, bem como por que em 4x64x64  potencial espaço e não 3x512x512  treino em imagem, pode ser reduzido 48 vezes computado sem perda de qualidade
- Utilização `diffusers`Produção de imagens, execução de imagens, correção de imagens e gerenciamento de controlnet
- Em pequenos conjuntos de dados de auto-definção, use LoRA 微调 Stable Diffusion, e então, em sua análise, carrega LoRA 适配器

## 问题(O problema)

直接在 512x512 RGB 图像上训练 DDPM 成本高──每训步都需要反向传播经过看3x512x512 = 786,432 输入值的U-Net,采样则需要同一个U-Net的50多次前向传播──达到2022年发布的稳定扩散1.5质量水平时,像素空间扩散大约需要256 GPU 月训练,在消费级 GPU 上每张图像生成1030秒──

让开权重文生图可用技巧是**潜在扩散（Latent diffusion）**, por Rombach etc publicado em CVPR 2022。Previous training VAE,将 3x512x512 图像映射为 4x64x64 潜在张量并还原,再在潜在空间扩散──计算量减少 `(3*512*512)/(4*64*64) = 48x`A mesma GPU de alta em baixa de 10 segundos para 2 segundos.

Quase todos os modelos de geração de imagens modernos, como SDXL、SD3、FLUX、HunyuanDiT、Wan-Video, são modelos de potencial expansão, apenas em um sistema de codificação automática、para fazer ruído(U-Net ou DiT) e mudanças nas condições do texto.

## 概念(O conceito)

### O gasoduto)

```mermaid
flowchart LR
    TXT["文本提示词"] --> TE["文本编码器<br/>（CLIP-L 或 T5）"]
    TE --> CT["文本<br/>嵌入"]

    NOISE["噪声<br/>4x64x64"] --> UNET["UNet<br/>（通过交叉注意力<br/>关注文本的<br/>去噪器）"]
    CT --> UNET

    UNET --> SCHED["调度器<br/>（DPM-Solver++、<br/>Euler）"]
    SCHED --> LATENT["干净潜在表示<br/>4x64x64"]
    LATENT --> VAE["VAE 解码器"]
    VAE --> IMG["512x512<br/>RGB 图像"]

    style TE fill:#dbeafe,stroke:#2563eb
    style UNET fill:#fef3c7,stroke:#d97706
    style SCHED fill:#fecaca,stroke:#dc2626
    style IMG fill:#dcfce7,stroke:#16a34a
```

- **变分自编码器（Variational Autoencoder，VAE）**O editor irá transformar imagens em representações potenciais, para uso em desenhos e treinamento; o decodificador irá representar potencialmente de volta para imagens.
- **文本编码器（Text encoder）**SD 1.x/2.x Utilizando CLIP 文本编码器,SDXL Utilizando CLIP-L + CLIP-G,SD3/FLUX Utilizando T5-XXL,产生词元嵌入序列──
- **U-Net**Em cada nível de resolução há um nível de atenção de interseção em cada nível de resolução.
- **调度器（Scheduler）**O que é um sistema de previsão de ruído, como o DDIM, o Euler, o DPM-Solver, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o SIGMA, o S.
- **安全检查器（Safety checker）**O que é um problema é que o sistema de controle de dados não é adequado para a gestão de dados.

### 无分类器引导(Guia livre de classificadores,CFG)

Normal textbook condições para cada palavra de ordem`c` 学习 `epsilon_theta(x_t, t, c)` CFG em formação na mesma rede, com 10% probabilidade de perda `c`, substituindo-se por embutidos em espaço, fazendo um modelo simultaneamente prever condições e ruído incondicional.

```math
\epsilon = \epsilon_{\text{uncond}} + w \cdot (\epsilon_{\text{cond}} - \epsilon_{\text{uncond}})
```

`w`É a força de condução,`w=0`Não há condições.`w=1`Para condições normais,`w>1`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é.`w=7.5`- Não.

CFG 使文生图 atinge produção de qualidade. Não há,提示词对输出的影响弱;

### 潜在空间几何(Geometria latente do espaço)

O potencial de quatro canais do VAE não é apenas uma imagem comprimida, mas um fluxo, seu cálculo operacional é muito importante para a redação de palavras, palavras e valores são feitos em torno dele; expansão U-Net também será todo o orçamento construído para este espaço.

两个推论:

1. **图生图（Img2img）**O código de imagem é um tipo de código de imagem, que pode ser usado para representar o som de um objeto, como um sinal de que o objeto é um objeto.
2. **图像修补（Inpainting）**A mesma coisa que o quadro, mas o dispositivo de ruído apenas actualiza a zona de encoberta, a zona não coberta mantém o código posterior de potencial representação.

### U-Net 架构(A arquitetura da U-Net)

SD U-Net é a 10a 课 TinyUNet 的放大版,增加三项内容:

- Cada espaço tem uma resolução .**Transformer 模块**, contendo atenção própria e a atenção intersectorial para o texto embutidos.
- **时间嵌入（Time embedding）**O que é um sistema de expressão?
- 编码器和解码器在对应分辨率之间**跳跃连接（Skip connections）**- Não.

SD 1.5                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

### LoRA 微调(LoRA afinamento)

Estabilidade de difusão  completa micro-modução requer 20 GB ou mais de armazenamento, actualização 8.6 bilhões de parametros.

```
原始：    W_q : (d_in, d_out)   冻结
LoRA:     W_q + alpha * (A @ B)   其中 A : (d_in, r), B : (r, d_out)

r 通常为 4–32。
```

Quase todas as comunidades são micro-reformadas através da LoRA, a Civi-AI e o Face Abraçador, que gerenciam milhões de pessoas.

### 常见调度器(Agendadores você vai ver)

- **DDIM**A definição é:
- **Euler 祖先采样（Euler ancestral）**Como é que é?
- **DPM-Solver++ 2M Karras**A definição de um sistema de gestão de dados é:
- **LCM / TCD / Turbo**O modelo de conformidade com os diferentes tipos de variações, sacrificando parte da qualidade em troca de 14 步采样.

Em`diffusers`O mediador de câmbio só precisa de uma linha, às vezes não é necessário ter uma nova formação para resolver o problema de amostra.

```figure
cv3-latent-compression
```

## 动手实现(Construir)

本课端到端使用 `diffusers`, em vez de reconstruir a partir de zero, a Diffusão Estabil­e­da, necessita de reconstruir o VAE, o texto, o codificador, a U-Net e o redutor, cada um tem uma classe especializada, o objectivo é a experiência na utilização de API­s de produção.

### 第 1 步:文生图(Passo 1: texto-à-imagem)

```python
import torch
from diffusers import StableDiffusionPipeline

pipe = StableDiffusionPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5",
    torch_dtype=torch.float16,
).to("cuda")

image = pipe(
    prompt="a dog riding a skateboard in tokyo, studio ghibli style",
    guidance_scale=7.5,
    num_inference_steps=25,
    generator=torch.Generator("cuda").manual_seed(42),
).images[0]
image.save("dog.png")
```

`float16`A sua capacidade de produção é de aproximadamente R$ 5 milhões.`num_inference_steps=25`, de acordo com o DDIM `num_inference_steps=50`- Não.

### 第 2 步:更换调度器(Passo 2: Troca o cronograma)

```python
from diffusers import DPMSolverMultistepScheduler, EulerAncestralDiscreteScheduler

pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
pipe.scheduler = EulerAncestralDiscreteScheduler.from_config(pipe.scheduler.config)
```

调度器状态与 U-Net 权重解, pode usar DDPM 训练, reutilizar qualquer调度器采样──

### 第 3 步:图生图(Passo 3: Imagem para imagem)

```python
from diffusers import StableDiffusionImg2ImgPipeline
from PIL import Image

img2img = StableDiffusionImg2ImgPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5",
    torch_dtype=torch.float16,
).to("cuda")

init_image = Image.open("dog.png").convert("RGB").resize((512, 512))
out = img2img(
    prompt="a dog riding a skateboard, oil painting",
    image=init_image,
    strength=0.6,
    guidance_scale=7.5,
).images[0]
```

`strength`Indicação de número de ruídos em movimento, 0,0 não mudou, 1,0 totalmente reproduzido.

### 第 4 步:图像修补(Passo 4: Imagem)

```python
from diffusers import StableDiffusionInpaintPipeline

inpaint = StableDiffusionInpaintPipeline.from_pretrained(
    "runwayml/stable-diffusion-inpainting",
    torch_dtype=torch.float16,
).to("cuda")

image = Image.open("dog.png").convert("RGB").resize((512, 512))
mask = Image.open("dog_mask.png").convert("L").resize((512, 512))

out = inpaint(
    prompt="a cat",
    image=image,
    mask_image=mask,
    guidance_scale=7.5,
).images[0]
```

掩码白色像素是需要重新生成的区域,黑色像素保留──

### 第 5 步:加载 LoRA(Passo 5: Louração)

```python
pipe.load_lora_weights(
    "artificialguybr/studioghibli-redmond-1-5v-studio-ghibli-lora-for-liberteredmond-sd-1-5",
    weight_name="StudioGhibliRedmond-15V-LiberteRedmond-StdGBRedmAF-StudioGhibli.safetensors",
)
pipe.fuse_lora(lora_scale=0.8)

image = pipe(prompt="a village square, StdGBRedmAF, Studio Ghibli").images[0]
```

模型卡中的触发短语(`StdGBRedmAF, Studio Ghibli`) para a utilização deste estilo:`lora_scale`控制强度:0.0 表示无效, 1.0 表示完整效果──`fuse_lora`O adaptador será adaptado para aumentar a velocidade, mas não pode ser trocado diretamente.`pipe.unfuse_lora()`- Não.

### 第 6 步:LoRA 训练概要(Passo 6: Treinamento de LoRA, esboço)

Realmente LoRA está treinado .`peft`Ou `diffusers.training`, em geral, como segue:

```python
# Pseudocode
for step, batch in enumerate(dataloader):
    images, prompts = batch
    latents = vae.encode(images).latent_dist.sample() * 0.18215

    t = torch.randint(0, num_train_timesteps, (batch_size,))
    noise = torch.randn_like(latents)
    noisy_latents = scheduler.add_noise(latents, noise, t)

    text_emb = text_encoder(tokenizer(prompts))

    pred_noise = unet(noisy_latents, t, text_emb)  # LoRA weights injected here

    loss = F.mse_loss(pred_noise, noise)
    loss.backward()
    optimizer.step()
```

只有LoRA 矩阵接收梯度,基础 U-Net、VAE 和文本编码器结──批次为 1 并启用梯度检查点(Gradiente checkpointing)时,8 GB 显存即可容纳──

## 实际应用(Use It)

Produção de produtos em desenvolvimento

- **模型家族**• SD 1.5  adaptado à micro-reforma da comunidade de origem aberta, SDXL  adaptado à maior segurança, SD3 / FLUX  adaptado ao melhor nível e às exigências de licença rigorosas.
- **调度器**:2030 步用 DPM-Solver++ 2M Karras, atraso requer inferior a 1 秒 com LCM-LoRA。
- **精度**- Não, não.`float16`,A100 及更新硬件用 `bfloat16`, manifestando-se em`bitsandbytes`Utilização `int8`- Não.
- **条件控制**O texto puro disponível, mais forte controle é aumentar o ControlNet na linha de fluxo de água base, usando Canny 边缘、深度或姿态──

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `AUTO1111`- Não .`ComfyUI`; produção de API `diffusers`- Não .`accelerate`, ou de tensorRT 编译的`optimum-nvidia`- Não.

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-sd-pipeline-planner.md`De acordo com o orçamento atrasado, a escolha de SD 1.5 / SDXL / SD3 / FLUX 及调度器和精度的提示词──
- `outputs/skill-lora-training-setup.md`Para auto-definir o conjunto de dados, escrever um treinamento completo de LoRA, contendo habilidades de descrição de imagem, gerenciamento, grandeza e taxa de aprendizagem.

## 练习(Exercícios)

1. **（简单）**- Não .`[1, 3, 5, 7.5, 10, 15]`Em meio`guidance_scale`生成同一提示词,描述图像变化―― de que orientar o valor começou a surgir a falsa imagem?
2. **（中等）**取任意真实照片, em `StableDiffusionImg2ImgPipeline`- Não .`strength`- Não .`[0.2, 0.4, 0.6, 0.8, 1.0]`Qual a intensidade que pode manter a estrutura ao mudar de estilo?
3. **（困难）**Utilizando 1020 张 image training LoRA do mesmo sujeito, por exemplo, 物、标志或角色, e gerando novas cenas do mesmo sujeito.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 潜在扩散（Latent diffusion） | “在潜在表示中扩散” | 在 VAE 潜在空间 4x64x64 而非像素空间 3x512x512 运行完整 DDPM，节省 48 倍计算 |
| VAE 缩放因子（VAE scale factor） | “0.18215” | 将 VAE 原始潜在表示缩放到近似单位方差的常数，每条 SD 流水线都硬编码它 |
| 无分类器引导（Classifier-free guidance） | “CFG” | 混合条件与无条件噪声预测，是影响最大的单项推理调节参数 |
| 调度器（Scheduler） | “采样器” | 将噪声与模型预测变为去噪潜在轨迹的算法 |
| 低秩适配（LoRA） | “低秩适配器” | 在不改基础权重的前提下微调注意力层的小型低秩分解矩阵 |
| 交叉注意力（Cross-attention） | “文本图像注意力” | 从潜在词元到文本词元的注意力，在 U-Net 每层级注入提示词信息 |
| ControlNet | “结构条件” | 单独训练的适配器，通过额外输入如 Canny、深度、姿态、分割引导 SD |
| DPM-Solver++ | “默认调度器” | 二阶确定性常微分方程求解器，2026 年低步数 20–30 步下质量最佳 |

## 延伸阅读(Ler mais)

- [使用潜在扩散合成高分辨率图像（Rombach 等，2022）](https://arxiv.org/abs/2112.10752)Estabilidade de difusão:
- [无分类器扩散引导（Ho 与 Salimans，2022）](https://arxiv.org/abs/2207.12598):CFG 论文
- [LoRA：大语言模型低秩适配（Hu 等，2021）](https://arxiv.org/abs/2106.09685)LoRA foi originalmente usado para o tratamento de linguagem natural, quase sem necessidade de modificação em sua mudança para o SD
- [diffusers 文档](https://huggingface.co/docs/diffusers): Vários referências de SD / SDXL / SD3 / FLUX 流水线
