# 视频理解:时序建模(Vídeo Compreensão  Modelagem Temporal)

> 视频 é uma série de imagens, adicionando-as às leis físicas de ligação.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## Objectivos de aprendizagem)

- 区分三类主要视频建模方法(二维网络加池化、三维卷积、时空 Transformer), e prever o peso de seu custo e a precisão
- Em PyTorch implementar a captação, a sequência de acumulação e a rede de acumulação de bases de linha
-  Explicar por que a I3D  inflação                                                                                                                                                                                                                                                        
- Compreender os padrões de movimentos de identificação de dados e indicadores: Kinética-400/600、UCF101、Algo-Algo V2, bem como o top-1  Precision rate de categorias de filme e vídeo

## 问题(O problema)

Um vídeo de 30 segundos  de 30  contém 900 张图像. A prática mais direta de classificação de vídeos é executar 900 张图像分类, e então agrupar os resultados de alguma forma. Quando quase todos conseguem ver a ação, por exemplo, o exercício físico     健身视频, esse método é eficaz; mas quando a ação é definida pelo próprio movimento, ele é gravemente falhado:  vai fazer algo parecer apenas dois objetos estáticos em qualquer um de cada um.

A resposta determina o resto de tudo, incluindo custos de cálculo, estratégias de treinamento prévio, capacidade de reutilização de ImageNet e o peso, bem como o conjunto de dados para treinamento.

Este curso tem um significado menor do que o curso de imagens estáticas. Já existe um mecanismo de processamento de imagens básico, o vídeo compreensão é principalmente focado em amostras, construções e aglomerações em dimensões de tempo.

## 概念(O conceito)

### 三大架构家族 (As três famílias arquitetônicas)

```mermaid
flowchart LR
    V["视频片段<br/>（T 帧）"] --> A1["二维网络加池化<br/>逐帧运行二维 CNN，<br/>沿时间取平均"]
    V --> A2["三维卷积<br/>沿以下维度卷积<br/>T x H x W"]
    V --> A3["时空<br/>Transformer<br/>在 (t, h, w)<br/>词元间计算注意力"]

    A1 --> C["未归一化得分（Logits）"]
    A2 --> C
    A3 --> C

    style A1 fill:#dbeafe,stroke:#2563eb
    style A2 fill:#fef3c7,stroke:#d97706
    style A3 fill:#dcfce7,stroke:#16a34a
```

### 2D + piscina)

Selecionar uma rede neural de segunda dimensão (CNN), por exemplo, ResNet, EfficientNet, ViT, para cada tipo de rede de operação independente, para cada tipo de inserção em média, ou para o máximo de concentração, para que o volume posterior de concentração seja enviado para uma divisão de máquinas.

优点:
- 可直接迁移 ImageNet 预训练结果──
- 实现最简单――
- 成本低:T  * 单张图像推理成本──

缺点:
- Não podemos ver o movimento.
- 序池化与序无关; 开门和 关门看起来是一样的.

适用场景: além de um espectador, a sua missão é de mudar de vida para o mundo de outras pessoas.

### 3D convulsões)

将二维 (H, W) 卷积核替换为三维 (T, H, W) 卷积核──网络同时沿空间和时间做卷积──早期代表包括 C3D、I3D、SlowFast──

Técnicas de I3D: selecionar o pré-treinamento de 2D ImageNet 模型, em seguida, a duplicação de cada 2D volumes, a realização de inflação) ──3x3 二维卷积变为 3x3 三维卷积── assim, o 3D modelo é capaz de obter um forte pre-treinamento peso, sem necessidade de treinamento de cabeça──

优点:
- 直接对运动建模──
- I3D  inflação gratis带来迁移学习能力──

缺点:
- 浮点运算量 (FLOPs) é aproximadamente 3 vezes maior do que a operação de 2 dimensões, pois cada 3x3 volúdio nuclear se transformou em 3x3x3──
- 时间卷积核较小;长程运动需要金字塔或双流方法──

适用场景:以运动为信号的动作识别,例如 Something-Something V2, bem como características do movimento na cinética.

### Transformador 时空 Transformadores espaciotemporais)

O modelo representativo inclui TimeSformer、ViViT、Video Swin、VideoMAE。

需要关注的注意模式:
- **联合注意力（Joint）**:在 (t, h, w) 上统一计算大规模注意力──成本随 `T*H*W`呈平方增长,开销很大──
- **分离注意力（Divided）**Cada módulo tem duas vezes de atenção calculada, uma vez ao longo do tempo, uma vez ao longo do espaço, expandir custos quase lineares.
- **分解注意力（Factorised）**Diferentes módulos de uso: atenção ao tempo e atenção ao espaço.

优点:
- Em todos os principais níveis, a taxa de precisão é de 0,5% (STOA).
- 通过图像块膨胀, 从图像 Transformer(ViT)迁移──
- 通过稀疏注意力支持长上下文视频──

缺点:
- 計算需求大──
-  deve ser cuidadoso escolher o modo de atenção, caso contrário o tempo de funcionamento aumentará drasticamente

适用场景: grandes conjuntos de dados, 高保真视频理解, bem como muitas tarefas de vídeo-contentado.

### 采样(tomada de amostras de quadro)

Uma parte de 10 segundos, por segundo 30 , tem 300 ; colocar todos os 300  em qualquer modelo é muito desperdiçado.

- **均匀采样（Uniform sampling）**O método de seleção de T  é um método padrão de acumulação de redes em duas dimensões.
- **密集采样（Dense sampling）**Como o movimento precisa de proximidade, o movimento é um processo de seleção.
- **多片段采样（Multi-clip）**A partir do mesmo vídeo, várias janelas, diferentes categorias, em teste.

T normalmente é 8、16、32 ou 64。T 越大,时序信号越丰富,计算成本也越高──

### 评估(Evaluation)

Dividido em dois níveis:
- **片段级准确率（Clip-level accuracy）**Modelo só vê um T 片段, relatório top-k―
- **视频级准确率（Video-level accuracy）**A média de previsão de cada vídeo é de:

始终同时报告两者──片段级 78%、视频级 82% 模型高度依赖测试时平均; 80% / 81% 模型则具有更稳固的单段表现──

### 常见数据集(Datos que você vai encontrar)

- **Kinetics-400 / 600 / 700**O conjunto de dados de YouTube contém 400 mil fragmentos, fornecidos em URL do YouTube, muitos dos quais já estão desfeitos.
- **Something-Something V2**Por exemplo, o movimento definido por movimento pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento que pode ser definido como um movimento.
- **UCF-101**- Não.**HMDB-51**Os anos mais cedo, a escala menor, mas ainda relatará os resultados.
- **AVA**A partir de agora, o sistema de controle de dados é mais fácil de obter.

```figure
v4-video-temporal
```

## 动手构建(Construir)

### 第 1 步:采样器(Passo 1: Amostra de quadro)

Para as amostras de massa média e de massa intensiva utilizadas em listas ou em vídeos.

```python
import numpy as np

def sample_uniform(num_frames_total, T):
    if num_frames_total <= T:
        return list(range(num_frames_total)) + [num_frames_total - 1] * (T - num_frames_total)
    step = num_frames_total / T
    return [int(i * step) for i in range(T)]


def sample_dense(num_frames_total, T, rng=None):
    rng = rng or np.random.default_rng()
    if num_frames_total <= T:
        return list(range(num_frames_total)) + [num_frames_total - 1] * (T - num_frames_total)
    start = int(rng.integers(0, num_frames_total - T + 1))
    return list(range(start, start + T))
```

两者都回归 `T`个索引,用于切片视频张量──

### 第 2 步:二维网络加池化基线(Passo 2: Uma linha de base 2D + pool)

Para cada operação, a ResNet-18 em 2D, a média de aceleração, a reapreciação, a classificação dos recursos.

```python
import torch
import torch.nn as nn
from torchvision.models import resnet18, ResNet18_Weights

class FramePool(nn.Module):
    def __init__(self, num_classes=400, pretrained=True):
        super().__init__()
        weights = ResNet18_Weights.IMAGENET1K_V1 if pretrained else None
        backbone = resnet18(weights=weights)
        self.features = nn.Sequential(*(list(backbone.children())[:-1]))  # global avg pool kept
        self.head = nn.Linear(512, num_classes)

    def forward(self, x):
        # x: (N, T, 3, H, W)
        N, T = x.shape[:2]
        x = x.view(N * T, *x.shape[2:])
        feats = self.features(x).view(N, T, -1)
        pooled = feats.mean(dim=1)
        return self.head(pooled)

model = FramePool(num_classes=10)
x = torch.randn(2, 8, 3, 224, 224)
print(f"output: {model(x).shape}")
print(f"params: {sum(p.numel() for p in model.parameters()):,}")
```

Para tarefas de visão externa, esta linha de base e o modelo real tridimensional geralmente estão entre 5-10% e 100%; às vezes, também é melhor, pois ele usa uma rede de imagem mais forte.

### 第 3 步:I3D 风格的膨胀三维卷积(Passo 3: Um convênio 3D inflado em estilo I3D)

沿新增时间轴重重权重,将单个二维卷积转为三维卷积──

```python
def inflate_2d_to_3d(conv2d, time_kernel=3):
    out_c, in_c, kh, kw = conv2d.weight.shape
    weight_3d = conv2d.weight.data.unsqueeze(2)  # (out, in, 1, kh, kw)
    weight_3d = weight_3d.repeat(1, 1, time_kernel, 1, 1) / time_kernel
    conv3d = nn.Conv3d(in_c, out_c, kernel_size=(time_kernel, kh, kw),
                        padding=(time_kernel // 2, conv2d.padding[0], conv2d.padding[1]),
                        stride=(1, conv2d.stride[0], conv2d.stride[1]),
                        bias=False)
    conv3d.weight.data = weight_3d
    return conv3d

conv2d = nn.Conv2d(3, 64, kernel_size=3, padding=1, bias=False)
conv3d = inflate_2d_to_3d(conv2d, time_kernel=3)
print(f"2D weight shape:  {tuple(conv2d.weight.shape)}")
print(f"3D weight shape:  {tuple(conv3d.weight.shape)}")
x = torch.randn(1, 3, 8, 56, 56)
print(f"3D output shape:  {tuple(conv3d(x).shape)}")
```

Além de`time_kernel`能使激活幅度大致保持不变, isto é importante para evitar a primeira destruição da quantidade de batches.

### 第 4 步:分解式 (2+1) D 卷积(Étapes 4: Factorizado (2+1) D conv)

Descompõe-se em três dimensões em dois dimensões em espaço e tempo.

```python
class Conv2Plus1D(nn.Module):
    def __init__(self, in_c, out_c, kernel_size=3):
        super().__init__()
        mid_c = (in_c * out_c * kernel_size * kernel_size * kernel_size) \
                // (in_c * kernel_size * kernel_size + out_c * kernel_size)
        self.spatial = nn.Conv3d(in_c, mid_c, kernel_size=(1, kernel_size, kernel_size),
                                 padding=(0, kernel_size // 2, kernel_size // 2), bias=False)
        self.bn = nn.BatchNorm3d(mid_c)
        self.act = nn.ReLU(inplace=True)
        self.temporal = nn.Conv3d(mid_c, out_c, kernel_size=(kernel_size, 1, 1),
                                  padding=(kernel_size // 2, 0, 0), bias=False)

    def forward(self, x):
        return self.temporal(self.act(self.bn(self.spatial(x))))

c = Conv2Plus1D(3, 64)
x = torch.randn(1, 3, 8, 56, 56)
print(f"(2+1)D output: {tuple(c(x).shape)}")
```

完整的 R(2+1) D 网络相当于把ResNet-18 中每3x3 卷积替换为 `Conv2Plus1D`- Não.

## 实际使用(Use It)

两个库覆盖生产环境中的视频工作:

- `torchvision.models.video`:提供带 Kinetics 预训权重的 R(2+1) D、MViT、Swin3D,API 与图像模型相同──
- `pytorchvideo`(Meta): fornecer modelos de armazenamento de dados e padrões de mudança de dados.

对于视觉语言视频模型,例如视频描述、视频问答,使用 `transformers`(`VideoMAE`- Não.`VideoLLaMA`- Não.`InternVideo`)。

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-video-architecture-picker.md`De acordo com a importância do movimento e do visual, a quantidade de dados e o orçamento de cálculo, escolha-se a combinação de dados e dados.
- `outputs/skill-frame-sampler-auditor.md`: Check频流水线采样器的技能, marcar índice差一错误,`num_frames < T`时采样不均、缺少保持宽高比的剪裁等常见问题──

## 练习(Exercícios)

1. **（简单）**Estimação do T=8 do FramePool e do T=8 do I3D 风格三维 ResNet 浮点运算量──论证为什么二维网络加池化成本低 3-5 倍──
2. **（中等）**O corpo é um corpo de movimentos que se movem em direção à direção do movimento.
3. **（困难）**A ResNet-18 será substituída por cada Conv2d`Conv2Plus1D`, construção R(2+1) D-18── de ImageNet 预训的ResNet-18 膨胀第一卷积的权重── em exercício 2 运动数据集上训练,并超过 FramePool──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 二维网络加池化（2D + pool） | “逐帧分类器” | 对每个采样帧运行二维 CNN，沿时间对特征平均池化，再分类 |
| 三维卷积（3D convolution） | “时空卷积核” | 沿 (T, H, W) 做卷积的核，可原生建模运动 |
| 膨胀（Inflation） | “将二维权重提升到三维” | 沿新增时间轴重复二维卷积权重以初始化三维卷积，再除以 kernel_T，保持激活尺度 |
| (2+1)D | “分解式卷积” | 将三维拆成二维空间加一维时间；参数更少，中间增加非线性 |
| 分离注意力（Divided attention） | “先时间后空间” | 每层有两次注意力计算的 Transformer 模块：一次针对同帧词元，一次针对同位置词元 |
| 片段（Clip） | “T 帧窗口” | 采样得到的 T 帧子序列，是视频模型的输入单位 |
| 片段与视频准确率（Clip vs video accuracy） | “两种评估设置” | 片段：每个视频采样一次；视频：对多个采样片段求平均 |
| Kinetics | “视频领域的 ImageNet” | 400-700 个动作类别，300k 以上 YouTube 片段，是标准视频预训练语料 |

## 延伸阅读(Ler mais)

- [I3D：动作识别将走向何方（Carreira 与 Zisserman，2017）](https://arxiv.org/abs/1705.07750)Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introdução: Introduu: Introdução: Introdução: Introdução: Introduu: Introduu: Introduu: Introduu: Introduu: Introduu: Introduu: Introduu: Introdu
- [R(2+1)D：深入审视时空卷积（Tran 等，2018）](https://arxiv.org/abs/1711.11248)A linha de base é forte até hoje.
- [TimeSformer：只需时空注意力吗？（Bertasius 等，2021）](https://arxiv.org/abs/2102.05095)Primeiro vídeo transformador de desempenho forte
- [VideoMAE（Tong 等，2022）](https://arxiv.org/abs/2203.12602)O que é o "Mastered Autoencoder" (Mastered Autoencoder)
