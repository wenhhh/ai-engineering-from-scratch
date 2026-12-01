# Mundo Modelo & Video Diffusion)

> O modelo de vídeo de alguns segundos, é o simulador do mundo.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散）、阶段 4 第 12 课（视频理解）、阶段 4 第 23 课（DiT 与整流流）
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- 解释纯视频生成模型(Sora 2) com a animação condições mundo modelo(Genie 3、DreamerV3)
- 描述视频扩散 Transformer(Diffusion Transformer,DiT):时空图像块、三维位置编码、跨 (T, H, W) 词元的联合注意力
- 理世界模型如何接入机器人:视觉语言模型(Vision-Language Model,VLM)规划 → 视频模型模拟 → 逆动力学输出动作
- 针对创意视频、交互仿真、自动驾驶合成等用例,select Sora 2、Genie 3、Runway GWM-1 Worlds、Wan-Video 或 HunyuanVideo

## 问题(O problema)

视频生成与世界建模在2026年走向融合―― um modelo de vídeo que pode gerar um minuto de continuidade, em certo sentido já aprendi como o mundo se move, incluindo a existência de objetos, a gravidade, as relações causativas e o estilo―― se fazer a ação ((向左走、開門) se tornar uma condição de previsão, o modelo de vídeo se tornará um simulador de aprendizado, capaz de substituir o motor de jogo, o simulador de condução ou o ambiente de um computador―

实际影响已经显现了――Genie 3 从单张图像生成可玩的环境;Runway GWM-1 Worlds 合成无限可探索场景;Sora 2 生成带同步音频和物理建模一分钟视频。NVIDIA Cosmos-Drive、Wayve Gaia-2 和 Tesla DrivingWorld 生成真实驾驶视频,作为自动驾驶训练数据──世界模型范式正逐渐接管机器人的仿真迁移(Sim-to-real) ⋅

Este curso é um curso de visão geral da fase 4, que irá gerar imagens, compreender vídeos e conectar o pensamento de inteligência para o modelo de arquitetura que está a ser orientado para a pesquisa dominante.

## 核心概念 (O conceito)

### "Três famílias de modelagem mundial")

```mermaid
flowchart LR
    subgraph GEN["纯视频生成"]
        G1["文本 / 图像提示"] --> G2["视频 DiT"] --> G3["视频帧"]
    end
    subgraph ACTION["动作条件世界模型"]
        A1["过去帧 + 动作"] --> A2["潜动作视频 DiT"] --> A3["后续帧"]
        A3 --> A1
    end
    subgraph RL["用于 RL 的世界模型（DreamerV3）"]
        R1["状态 + 动作"] --> R2["潜空间转移模型"] --> R3["下一潜变量 + 奖励"]
        R3 --> R1
    end

    style GEN fill:#dbeafe,stroke:#2563eb
    style ACTION fill:#fef3c7,stroke:#d97706
    style RL fill:#dcfce7,stroke:#16a34a
```

- **Sora 2**É um modelo de produção de vídeo puro, sem interfaces de movimento, não pode ser controlado durante o processo de desenvolvimento.
- **Genie 3**- Não.**GWM-1 Worlds**- Não.**Mirage / Magica**É um modelo mundial de condições de movimento, de observação de vídeo, de projeção de imagens, de projeção de imagens, de projeção de imagens, de projeção de imagens, de projeção de imagens, de projeção de imagens, de projeção de imagens, de projeção de imagens, de projeção de imagens, de projeção de imagens, de projeção de imagens, de projeção de imagens, de projeção de imagens, de projeção de imagens, de projeção de imagens, de projeção de imagens, de projeção de imagens, de imagens, de imagens, de imagens e de imagens.
- **DreamerV3**Com o tradicional forte química aprendizagem, o mundo modelo família, em potencial espaço, é explicitamente utilizado como condição de previsão, e utiliza o treinamento de sinal de recompensa.

### 视频 DiT 架构(Video DiT arquitetura)

```
视频潜变量：          (C, T, H, W)
空间分块：            每帧划分为 P_h x P_w 图像块网格
时间分块：            将 P_t 帧组合成一个时间块
最终词元：            (T / P_t) * (H / P_h) * (W / P_w) 个词元
```

位置编码是三维的:为每 (t, h, w) 坐标使用旋转嵌入或学习嵌入──

- **全联合注意力（Full Joint Attention）**Todos os meus comentários$N$个词元的复杂性为 $O(N^2)$,长视频 difícil de suportar.
- **分离注意力（Divided Attention）**O tempo é o tempo.`(H*W) * T^2`) com atenção espacial:`T * (H*W)^2`(TimeSformer 和多数视频 DiT Usar este método。
- **窗口注意力（Window Attention）**Em (t, h, w) 局部窗口内计算,Video Swin 使用此方式──

2026 ano cada vídeo expansão modelo são adotados acima três modelos, recaducção de auto-adaptação camada de regeneração ((Adaptive Layer Normalization, AdaLN) condição de regulação ((第 23 课)

### 以动作为条件:潜动作模型 (Condicionamento das ações: modelos de ação latentes)

Genie 通过判别式预测连续两之间的动作,为每学习一个**潜动作（Latent Action）** O modelo resolve o código para então deduzir o potencial como condição, e não como um teclado de pressão.

Sora 完全跳过动作接口──解码器 从过去时空词元预测后续时空词元,提示决定起始条件,在生成过程中没有额外控制──

### 物理合理性(Plausibilidade física)

Sora 2 em 2026 ano de publicação**物理合理性（Physical Plausibility）**, incluindo peso, equilíbrio, persistência e relação de consequências dos objetos, a equipe tem melhorado o desempenho de um objeto caído, de um papel e de um fracasso intencional (por exemplo, saltar sem sucesso) em comparação com a Sora 1.

合理性 ainda é o principal ponto de fracasso. 20242025 2025 2025 2025 2024 2025 2024 2025 2024 2025 2026 2026 2026 2026 2026 2024 2024 2024 2024 2024 2024 2024 2024 2024 2024 2024 2024 2025 2024 2024 2025 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20  20 20  20  20 20  20   20 20  20                                                                 

### Automóveis de condução mundial modelos)

驾驶世界模型以轨迹、边界框或导航地图为条件生成逼真道路场景,用途包括:

- **Cosmos-Drive-Dreams**(NVIDIA): Produção de vídeo para treinamento RL
- **Gaia-2**(Wayve): em condições de desenvolvimento de cenários, utilizados para avaliação estratégica.
- **DrivingWorld**(Tesla): "Memórias de clima, tempo e condições de trânsito".
- **Vista**(ByteDance): Synthet可响应交互的驾驶场景──

Eles substituíram a coleta de cenários de margem real caros, como pessoas que andam por ruas durante a noite, ou tipos de veículos que podem ser vistos em poucos lugares, ou talvez necessitem de milhões de libras para conduzir para coletá-los.

### 机器人技术:VLM、视频模型与逆动力学(Robotics stack: VLM + modelo de vídeo + dinâmica inversa)

Está em formação três componentes:

1. **VLM**解析目标, por exemplo, 拿起红色杯,规划高层动作序列──
2. **视频生成模型（Video Generation Model）**模拟执行各动作后的画面,预测未来 N  的观测──
3. **逆动力学模型（Inverse Dynamics Model）**提取能产生这些观测的具体电机指令──

Isto substituiu a forma de recompensa (Reward Shaping) com o consumo de grandes quantidades de amostras de RL. O modelo mundial é responsável pela imaginação, a inversão de energia é responsável pela execução.

### 评估(Evaluation)

- **视觉质量（Visual Quality）**:弗雷歇视频距离(Fréchet Video Distance,FVD) 、 usuário estudo。
- **提示对齐（Prompt Alignment）**A resposta visual à pergunta, VQA)
- **物理合理性（Physical Plausibility）**O que é um "computador de dados" é um "computador de dados" que é um "computador de dados" ou um "computador de dados" que é um "computador de dados" ou um "computador de dados" que é um "computador de dados" ou um "computador de dados" ou um "computador de dados" ou um "computador de dados" ou um "computador de dados" ou um "computador de dados" ou um "computador de dados" ou um "computador de dados" ou um "computador de dados" ou um "computador de dados" ou um "computador de dados".
- **可控性（Controllability）**A partir de agora, o sistema de avaliação de dados deve ser aplicado em todos os sistemas de dados.

### 2026 年模型格局(Paisagem modelo em 2026)

| 模型 | 用途 | 参数量 | 输出 | 许可 |
|-------|-----|------------|--------|---------|
| Sora 2 | 文生视频、音频 | — | 1 分钟 1080p 视频与音频 | 仅 API |
| Runway Gen-5 | 文本或图像生成视频 | — | 10 秒片段 | API |
| Runway GWM-1 Worlds | 交互世界 | — | 无限三维展开 | API |
| Genie 3 | 从图像生成交互世界 | 110 亿以上 | 可玩的画面 | 研究预览 |
| Wan-Video 2.1 | 开放文生视频 | 140 亿 | 高质量片段 | 非商用 |
| HunyuanVideo | 开放文生视频 | 130 亿 | 10 秒片段 | 宽松许可 |
| Cosmos / Cosmos-Drive | 自动驾驶仿真 | 70–140 亿 | 驾驶场景 | NVIDIA 开放许可 |
| Magica / Mirage 2 | AI 原生游戏引擎 | — | 可修改世界 | 产品 |

```figure
v4-world-rollout
```

## 动手构建(Construir)

### 第 1 步:视频三维分块(Passo 1: 3D patch para vídeo)

```python
import torch
import torch.nn as nn


class VideoPatch3D(nn.Module):
    def __init__(self, in_channels=4, dim=64, patch_t=2, patch_h=2, patch_w=2):
        super().__init__()
        self.proj = nn.Conv3d(
            in_channels, dim,
            kernel_size=(patch_t, patch_h, patch_w),
            stride=(patch_t, patch_h, patch_w),
        )
        self.patch_t = patch_t
        self.patch_h = patch_h
        self.patch_w = patch_w

    def forward(self, x):
        # x: (N, C, T, H, W)
        x = self.proj(x)
        n, c, t, h, w = x.shape
        tokens = x.reshape(n, c, t * h * w).transpose(1, 2)
        return tokens, (t, h, w)
```

步幅等卷积核尺寸的三维卷积充当空分块器,生成 `(T, H, W) -> (T/2, H/2, W/2)`O que é que é isso?

### 第 2 步:三维旋转位置编码(Passo 2: codificação de posição rotativa 3D)

    `t`- Não.`h`- Não.`w`轴分别应用旋转位置嵌入(Rotary Position Embeddings,RoPE):

```python
def rope_3d(tokens, t_dim, h_dim, w_dim, grid):
    """
    tokens: (N, T*H*W, D)
    grid: (T, H, W) sizes
    t_dim + h_dim + w_dim == D
    """
    T, H, W = grid
    n, seq, d = tokens.shape
    if t_dim + h_dim + w_dim != d:
        raise ValueError(f"t_dim+h_dim+w_dim ({t_dim}+{h_dim}+{w_dim}) must equal D={d}")
    assert seq == T * H * W
    t_idx = torch.arange(T, device=tokens.device).repeat_interleave(H * W)
    h_idx = torch.arange(H, device=tokens.device).repeat_interleave(W).repeat(T)
    w_idx = torch.arange(W, device=tokens.device).repeat(T * H)
    # Simplified: just scale channels by frequencies. Real RoPE rotates pairs.
    freqs_t = torch.exp(-torch.log(torch.tensor(10000.0)) * torch.arange(t_dim // 2, device=tokens.device) / (t_dim // 2))
    freqs_h = torch.exp(-torch.log(torch.tensor(10000.0)) * torch.arange(h_dim // 2, device=tokens.device) / (h_dim // 2))
    freqs_w = torch.exp(-torch.log(torch.tensor(10000.0)) * torch.arange(w_dim // 2, device=tokens.device) / (w_dim // 2))
    emb_t = torch.cat([torch.sin(t_idx[:, None] * freqs_t), torch.cos(t_idx[:, None] * freqs_t)], dim=-1)
    emb_h = torch.cat([torch.sin(h_idx[:, None] * freqs_h), torch.cos(h_idx[:, None] * freqs_h)], dim=-1)
    emb_w = torch.cat([torch.sin(w_idx[:, None] * freqs_w), torch.cos(w_idx[:, None] * freqs_w)], dim=-1)
    return tokens + torch.cat([emb_t, emb_h, emb_w], dim=-1)
```

Aqui está a forma simplificada de adição. A verdadeira RoPE é a rotação de frequência em direção ao canal, a informação de localização é a mesma.

### 第 3 步:分离注意力模块(Passo 3: Bloco de atenção dividido)

```python
class DividedAttentionBlock(nn.Module):
    def __init__(self, dim=64, heads=2):
        super().__init__()
        self.time_attn = nn.MultiheadAttention(dim, heads, batch_first=True)
        self.space_attn = nn.MultiheadAttention(dim, heads, batch_first=True)
        self.ln1 = nn.LayerNorm(dim)
        self.ln2 = nn.LayerNorm(dim)
        self.ln3 = nn.LayerNorm(dim)
        self.mlp = nn.Sequential(nn.Linear(dim, 4 * dim), nn.GELU(), nn.Linear(4 * dim, dim))

    def forward(self, x, grid):
        T, H, W = grid
        n, seq, d = x.shape
        # time attention: same (h, w), across t
        xt = x.view(n, T, H * W, d).permute(0, 2, 1, 3).reshape(n * H * W, T, d)
        a, _ = self.time_attn(self.ln1(xt), self.ln1(xt), self.ln1(xt), need_weights=False)
        xt = (xt + a).reshape(n, H * W, T, d).permute(0, 2, 1, 3).reshape(n, seq, d)
        # space attention: same t, across (h, w)
        xs = xt.view(n, T, H * W, d).reshape(n * T, H * W, d)
        a, _ = self.space_attn(self.ln2(xs), self.ln2(xs), self.ln2(xs), need_weights=False)
        xs = (xs + a).reshape(n, T, H * W, d).reshape(n, seq, d)
        xs = xs + self.mlp(self.ln3(xs))
        return xs
```

Time attention in various space positions 跨时间计算, espaço atenção em vários 跨位置计算.$O(T^2 + (HW)^2)$操作代替一次 $O((THW)^2)$操作, é o núcleo do TimeSformer 和所有现代视频 DiT.

### 第 4 步:组装微型视频 DiT(Passo 4: Compõem um pequeno vídeo DiT)

```python
class TinyVideoDiT(nn.Module):
    def __init__(self, in_channels=4, dim=64, depth=2, heads=2):
        super().__init__()
        self.patch = VideoPatch3D(in_channels=in_channels, dim=dim, patch_t=2, patch_h=2, patch_w=2)
        self.blocks = nn.ModuleList([DividedAttentionBlock(dim, heads) for _ in range(depth)])
        self.out = nn.Linear(dim, in_channels * 2 * 2 * 2)

    def forward(self, x):
        tokens, grid = self.patch(x)
        for blk in self.blocks:
            tokens = blk(tokens, grid)
        return self.out(tokens), grid
```

Não é um gerador de vídeo disponível, mas sim uma demonstração de estrutura correta de cada componente.

### 第 5 步:检查形状(Passo 5: Verificar as formas)

```python
vid = torch.randn(1, 4, 8, 16, 16)  # (N, C, T, H, W)
model = TinyVideoDiT()
out, grid = model(vid)
print(f"input  {tuple(vid.shape)}")
print(f"tokens grid {grid}")
print(f"output {tuple(out.shape)}")
```

O que é que eu quero dizer ?`grid = (4, 8, 8)`和 `out = (1, 256, 32)`; pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré pré

## 实际应用(Use It)

2026                                                                                                                                                                                                                                                              

- **Sora 2 API**(OpenAI):文生视频、同步音频, adoção de alta definição preço
- **Runway Gen-5 / GWM-1**(Runway): 图生视频、交互世界──
- **Wan-Video 2.1 / HunyuanVideo**- Não, não.
- **Cosmos / Cosmos-Drive**(NVIDIA): "A auto-estrada é a mesma coisa que a auto-estrada".
- **Genie 3**A investigação é feita por um grupo de investigadores.

构建交互世界模型演示时,先使用 Wan-Video保证质量,再叠加潜动作适配器提供交互――自动驾驶仿真则以 Cosmos-Drive 作为 2026年开放参考――

机器人实践中的技术:

1. 语言目标 → VLM(Qwen3-VL)→ 高层计划。
2. 计划 → 潜动作视频模型 → 想象展开──
3. 展开结果 → 逆动力学模型 → 低层动作──
4. 执行动作 → 将观测反到第 1 步──

## 交付产物(Enviá-lo)

本课产出:

- `outputs/prompt-video-model-picker.md`De acordo com o seu trabalho, escolha Sora 2 Runway Wan Hunuan Video ou Cosmos.
- `outputs/skill-physical-plausibility-checks.md`Definir habilidades de inspeção automática, abrangendo a permanência, a gravidade e a continuidade dos objetos, em entrega de qualquer geração de vídeo.

## 练习(Exercícios)

1. **（简单）**計算 5 秒 360p 视频在补丁-t=2、补丁-h=8、补丁-w=8 时的词元数,推理该规模注意的内存需求──
2. **（中等）**Para explicar o modelo de vídeo real, por que é necessário separar atenção,
3. **（困难）**构建最简潜动作视频模型:使用任意简单二维游戏的 (frame_t, action_t, frame_{t+1}) 三元组数据集,以动作嵌入为条件训练微型视频 DiT,展示不同动作产生不同后续──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 世界模型（World Model） | “学习出来的模拟器” | 给定状态与动作，预测未来观测的模型 |
| 视频 DiT（Video DiT） | “时空 Transformer” | 使用三维分块与分离注意力的扩散 Transformer |
| 潜动作（Latent Action） | “推断出的控制” | 从帧对推断的离散或连续动作潜变量，用于下一帧生成的条件 |
| 分离注意力（Divided Attention） | “先时间后空间” | 每个模块执行两次注意力，先跨时间再跨空间，使 $O(N^2)$ 成本可控 |
| 对象恒存性（Object Permanence） | “物体持续存在” | 视频模型必须学习的场景属性，在食物与玻璃器皿上是经典失效点 |
| 弗雷歇视频距离（Fréchet Video Distance，FVD） | “视频分布距离” | 弗雷歇 Inception 距离（Fréchet Inception Distance，FID）的视频对应指标，主要视觉质量指标 |
| 逆动力学模型（Inverse Dynamics Model） | “观测转动作” | 给定当前状态与下一状态，输出连接两者的动作，闭合机器人控制回路 |
| Cosmos-Drive | “NVIDIA 驾驶仿真” | 用于 RL 与评估的开放权重自动驾驶世界模型 |

## 延伸阅读(Ler mais)

- [Sora 技术报告（OpenAI）](https://openai.com/index/video-generation-models-as-world-simulators/)
- [Genie：生成式交互环境（Bruce 等，2024）](https://arxiv.org/abs/2402.15391)O mundo é um mundo.
- [TimeSformer（Bertasius 等，2021）](https://arxiv.org/abs/2102.05095)Video Transformer de atenção separada
- [DreamerV3（Hafner 等，2023）](https://arxiv.org/abs/2301.04104): para RL's World Model
- [Cosmos-Drive-Dreams（NVIDIA，2025）](https://research.nvidia.com/labs/toronto-ai/cosmos-drive-dreams/): condução mundial modelo
- [2026 年十大视频生成模型（DataCamp）](https://www.datacamp.com/blog/top-video-generation-models)
- [从视频生成到世界模型：综述仓库](https://github.com/ziqihuangg/Awesome-From-Video-Generation-to-World-Model/)
