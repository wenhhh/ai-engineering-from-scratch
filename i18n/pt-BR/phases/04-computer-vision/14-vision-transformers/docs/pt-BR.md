# Transformador de visão, ViT)

> Caso o gráfico seja cortado em blocos de imagem, cada bloco seja visto como uma palavra, executar o Transformador Padrão, e depois continuar para frente.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 第 02 课（自注意力），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## Objectivos de aprendizagem)

- Desde zero implementar blocos de imagem embutidos, localizações de inserção e transformador, construindo o mínimo ViT
- Explica por que as pessoas pensavam que a ViT precisava de dados de treinamento marítimo , até que a DeiT e a MAE provaram que não era assim .
- Comparar as construções de ViT、Swin、ConvNeXt,分别为无先验、局部窗口注意力、卷积主干
- Utilização `timm`Com padrão de detecção linear / programa de micro-modução, em pequenos conjuntos de dados

## 问题(O problema)

十年间,卷积几乎就是计算机视觉的代名词――卷积神经网络, CNN) com muito forte归纳偏置 (incluindo o preconceito indutivo), tais como local性、平移等变性, as pessoas pensam que estes são irreparáveis―, dosovitski等等等) provou, que o Normal Transformer 应用于平展的图像块, mesmo sem um mecanismo de卷积, também pode ser combinado ou superar o melhor CNN em grande escala.

O resultado é que o transformador 缺少有用的先验,但能从足够多的数据中学到它们──后续工作 DeiT、MAE、DINO indicam que, desde que use um programa de treinamento adequado, incluindo fortalecimento, auto-supervisão, pre-treinamento, vaporizamento, ViT em pequenos dados também pode treinar bem──

Até 2026, a pura CNN continua a ter uma concorrência competitiva nos dispositivos de margem, ConvNeXt 最强; mas outros domínios são liderados pelo Transformer 主导:分割(Mask2Former、SegFormer) 检测(DETR、RT-DETR)、多模态(CLIP、SigLIP)、视频(VideoMAE、VJEPA)。

## 概念(O conceito)

### O gasoduto)

```mermaid
flowchart LR
    IMG["图像<br/>(3, 224, 224)"] --> PATCH["图像块嵌入<br/>卷积 16x16 s=16<br/>-> (768, 14, 14)"]
    PATCH --> FLAT["展平为<br/>(196, 768) 词元"]
    FLAT --> CAT["在开头添加<br/>[CLS] 词元"]
    CAT --> POS["添加可学习<br/>位置嵌入"]
    POS --> ENC["N 个 Transformer<br/>编码器模块"]
    ENC --> CLS["取 [CLS]<br/>词元输出"]
    CLS --> HEAD["MLP 分类器"]

    style PATCH fill:#dbeafe,stroke:#2563eb
    style ENC fill:#fef3c7,stroke:#d97706
    style HEAD fill:#dcfce7,stroke:#16a34a
```

共七步──图像块 -> 词元 -> 注意力 -> 分类器── Cada variante, incluindo DeiT、Swin、ConvNeXt、MAE 预训练, apenas altera um dos dois passos dos sete passos, o resto permanece inalterável──

### 图像块嵌入(Pach embutida)

关键在第一卷积──卷积核大小为 16,步幅为 16,因此 224x224 图像变化由16x16 图像块组成的14x14 网格,每个块投影为768 维嵌入──单次卷积同时完成分块与线性投影──

```
输入： (3, 224, 224)
卷积（3 -> 768, k=16, s=16，无填充）：
输出： (768, 14, 14)
展平空间维度：(196, 768)
```

196 个图像块 = 196 个词元── cada词元的特征维度为 768(ViT-B)、1024(ViT-L) 或 1280(ViT-H)──

### 类别词元(Token de classe)

Em sequência inicial adicionar um veículo aprendizagem:

```
tokens = [CLS; patch_1; patch_2; ...; patch_196]   形状 (197, 768)
```

Passou por N 个 Transformer 模块后,`[CLS]`O resultado é um gráfico completo.

### 位置嵌入(Incrustamento posicional)

Transformador 没有内置空间位置概念── para cada palavra adicionar um向量可学习:

```
tokens = tokens + learned_pos_embedding   （形状同样为 (197, 768)）
```

Embed é um parâmetro do modelo; treinamento baseado em gradiente faz com que ele se adapte à estrutura de imagem em duas dimensões.

### Transformador 编码器模块(Transformador bloqueador de codificação)

标准结构:多头自注意力(Multi-Head Self-Attention) 多层感知机(Multilayer Perceptron,MLP) 残差连接、前置层归归一化(Pre-LayerNorm) ⋅

```
x = x + MSA(LN(x))
x = x + MLP(LN(x))

MLP 包含两层，使用 GELU： Linear(d -> 4d) -> GELU -> Linear(4d -> d)
```

ViT-B/16                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

### Por que usar a pré-emissão?

早期 Transformer 使用后置层归一化(Post-LN,`x = LN(x + sublayer(x))`), não pre-calor 很难训练超过 6-8 层──前置层归一化(Pre-LN,`x = x + sublayer(LN(x))`) não precisa de pré-calor também pode ser treinado em profundidade.

### 图像块大小的权衡(Pato de tamanho trade-off)

- 16x16 图像块 -> 196 个词元,标准选择。
- 32x32 图像块 -> 49 个词元, mais rápido, mas a resolução é menor.
- 8x8 图像块 -> 784 个词元, mais preciso, mas $O(n^2)$O custo de atenção é difícil de expandir.

图像块越大,词元越少,速度越快,但空间细节越少──SwinV2 em divisão de janelas usa 4x4 图像块──

### DeiT 在 ImageNet-1k 上训练 ViT 的方案(Receita da DeiT para treinar ViT em ImageNet-1k)

O primeiro ViT  precisa de JFT-300M 才能超过 CNN──DeiT(Touvron etc,2020) apenas usando ImageNet-1k 将 ViT-B 训练到 81,8% 准确率, fez quatro ajustes:

1. 强数据增强:RandAugment、Mixup、CutMix、随机擦除(Random Erasing) ・・・
2. 随机深度(Stochastic Depth): treinamento 随机丢弃整个模块──
3. 重复增强(Repetido Augmentation): mesma imagem em cada lote em 3 vezes.
4. A CNN, um modelo de professores, pode melhorar ainda mais a precisão.

Todos os programas de treinamento modernos da ViT são originários da DeiT.

### Swin vs ConvNeXt ((Swin vs ConvNeXt)

- **Swin**(Liu 等,2021): Atenção baseada em janela. Cada módulo calcula atenção apenas dentro da janela local.
- **ConvNeXt**(Liu 等,2022): redesignado CNN, adotando com Swin para a seleção de arquitetura, incluindo por rotas envolvimento 层归归化 高斯差差线性单元 (GELU) 倒置瓶 (Gelaço de Engarrafamento Invertido) .

Em 2026, a ConvNeXt-V2 e a Swin-V2 atingiram o nível de produção; a escolha certa depende da técnica de avaliação, a ConvNeXt mais adequada para a preparação e o treinamento de componentes.

### MAE 预训练(MAE pré-treinamento)

Mascarado Autoencoder, MAE;He etc,2022):随机遮蔽 75% dos blocos de imagem, treinador de código só processa 25% do visível, re-entrenador de pequeno código de acordo com o código de saída reconstruir blocos de imagem ocultados.

MAE 使 ViT 仅使用ImageNet-1k 就能训练并达到当前最优的艺术状态,SOTA) nível, é o actual默认自监督方案──

```figure
batchnorm-inference
```

## 动手构建(Construir)

### 第 1 步:图像块嵌入(Passo 1: Embedding de parche)

```python
import torch
import torch.nn as nn

class PatchEmbedding(nn.Module):
    def __init__(self, in_channels=3, patch_size=16, dim=192, image_size=64):
        super().__init__()
        assert image_size % patch_size == 0
        self.proj = nn.Conv2d(in_channels, dim, kernel_size=patch_size, stride=patch_size)
        num_patches = (image_size // patch_size) ** 2
        self.num_patches = num_patches

    def forward(self, x):
        x = self.proj(x)
        return x.flatten(2).transpose(1, 2)
```

Uma vez, um volume, uma vez, uma vez, é um passo completo para a imagem.

### 第 2 步:Transformador 模块(Passo 2: Bloco de Transformador)

O primeiro plano é o de um grupo de pessoas que estão em um estado de "desemprego".

```python
class Block(nn.Module):
    def __init__(self, dim, num_heads, mlp_ratio=4, dropout=0.0):
        super().__init__()
        self.ln1 = nn.LayerNorm(dim)
        self.attn = nn.MultiheadAttention(dim, num_heads, dropout=dropout, batch_first=True)
        self.ln2 = nn.LayerNorm(dim)
        self.mlp = nn.Sequential(
            nn.Linear(dim, dim * mlp_ratio),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(dim * mlp_ratio, dim),
            nn.Dropout(dropout),
        )

    def forward(self, x):
        a, _ = self.attn(self.ln1(x), self.ln1(x), self.ln1(x), need_weights=False)
        x = x + a
        x = x + self.mlp(self.ln2(x))
        return x
```

`nn.MultiheadAttention` responsável por separar a atenção                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `batch_first=True`, por isso forma`(N, seq, dim)`- Não.

### 第 3 步:ViT 模型(Passo 3: O ViT)

```python
class ViT(nn.Module):
    def __init__(self, image_size=64, patch_size=16, in_channels=3,
                 num_classes=10, dim=192, depth=6, num_heads=3, mlp_ratio=4):
        super().__init__()
        self.patch = PatchEmbedding(in_channels, patch_size, dim, image_size)
        num_patches = self.patch.num_patches
        self.cls_token = nn.Parameter(torch.zeros(1, 1, dim))
        self.pos_embed = nn.Parameter(torch.zeros(1, num_patches + 1, dim))
        self.blocks = nn.ModuleList([
            Block(dim, num_heads, mlp_ratio) for _ in range(depth)
        ])
        self.ln = nn.LayerNorm(dim)
        self.head = nn.Linear(dim, num_classes)
        nn.init.trunc_normal_(self.pos_embed, std=0.02)
        nn.init.trunc_normal_(self.cls_token, std=0.02)

    def forward(self, x):
        x = self.patch(x)
        cls = self.cls_token.expand(x.size(0), -1, -1)
        x = torch.cat([cls, x], dim=1)
        x = x + self.pos_embed
        for blk in self.blocks:
            x = blk(x)
        x = self.ln(x[:, 0])
        return self.head(x)

vit = ViT(image_size=64, patch_size=16, num_classes=10, dim=192, depth=6, num_heads=3)
x = torch.randn(2, 3, 64, 64)
print(f"output: {vit(x).shape}")
print(f"params: {sum(p.numel() for p in vit.parameters()):,}")
```

 参数 约2.8M, é um micro-vítico CPU que pode ser processado.`dim=768, depth=12, num_heads=12`- Não.

### 第 4 步: fundamental check,单图推理(Passo 4: verificação de sanidade  inferência de imagem única)

```python
logits = vit(torch.randn(1, 3, 64, 64))
print(f"logits: {logits}")
print(f"probs:  {logits.softmax(-1)}")
```

应能无错运行,概率之和为 1──

## 实际使用(Use It)

`timm`提供所有 ViT 变体及其ImageNet 预训练权重──一行即可:

```python
import timm

model = timm.create_model("vit_base_patch16_224", pretrained=True, num_classes=10)
```

`timm`É a produção de um visual transformador em 2026 em uma única API, que suporta ViT, DeiT, Swinn, Swinn-V2, ConvNeXt, ConvNeXt, MaxViT, MViT, EfficientFormer e dezenas de outros modelos.

 para o trabalho de imagem em texto,`transformers`提供 CLIP、SigLIP、BLIP-2、LLaVA── estes modelos são todos ViT 变体──

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-vit-vs-cnn-picker.md`De acordo com a dimensão do conjunto de dados, recursos de cálculo e técnicas de estimulação, entre ViT, ConvNeXt e Swin 
- `outputs/skill-vit-patch-and-pos-embed-inspector.md`: Verificação ViT Image block embedding and location embedding shape whether matching model anticipation sequence length skills, para detectar os erros de transplante mais comuns―

## 练习(Exercícios)

1. **（简单）**Impressão acima descrita de forma de cada quantidade de volume em meio à primeira fase da transmissão.`(N, 3, 64, 64)`-> 图像块 `(N, 16, 192)`-> 加 CLS 后 `(N, 17, 192)`-> 分类器输入 `(N, 192)`-> 输出 `(N, num_classes)`- Não.
2. **（中等）**Na quarta aula, a síntese de dados CIFAR sobre a preparação de`timm`ViT-S/16── Comparar com o ResNet-18 微调, tempo de treinamento e taxa de precisão final do relatório.
3. **（困难）**Para micro-ViT  Realizar MAE  Pre-treinamento: oculta 75% de blocos de imagem, treinamento de codificadores e pequenos decodificadores reconstruir blocos de ocultação.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 图像块嵌入（Patch embedding） | “第一个卷积” | 卷积核大小 = 步幅 = 图像块大小的卷积，将图像转为词元嵌入网格 |
| 类别词元（Class token） | “[CLS]” | 添加在词元序列开头的可学习向量，最终输出是全局图像表示 |
| 位置嵌入（Positional embedding） | “学习出来的位置” | 加到每个词元上的可学习向量，让 Transformer 知道每块来自哪里 |
| 前置层归一化（Pre-LN） | “子层之前做 LayerNorm” | 稳定的 Transformer 变体：使用 `x + sublayer(LN(x))`，而不是 `LN(x + sublayer(x))` |
| 多头注意力（Multi-head attention） | “并行注意力” | 将标准 Transformer 注意力拆到 num_heads 个独立子空间中，之后拼接 |
| ViT-B/16 | “基础规模，图像块 16” | 标准规模：dim=768、depth=12、heads=12、patch_size=16、image=224，约 86M 参数 |
| 数据高效图像 Transformer（Data-efficient Image Transformers，DeiT） | “数据高效的 ViT” | 仅在 ImageNet-1k 上使用强增强训练的 ViT，证明大型预训练数据集并非严格必需 |
| 掩码自编码器（Masked Autoencoder，MAE） | “遮蔽后重建” | 自监督预训练：遮蔽 75% 图像块并重建，是主流 ViT 预训练方案 |

## 延伸阅读(Ler mais)

- [一张图像相当于 16x16 个词（Dosovitskiy 等，2020）](https://arxiv.org/abs/2010.11929)O que é o "ViT 论文"
- [DeiT：数据高效的图像 Transformer（Touvron 等，2020）](https://arxiv.org/abs/2012.12877)Como fazer isso ?
- [掩码自编码器是可扩展的视觉学习器（He 等，2022）](https://arxiv.org/abs/2111.06377): MAE 预训练
- [timm 文档](https://huggingface.co/docs/timm): produção em uso de vários transformadores de visão
