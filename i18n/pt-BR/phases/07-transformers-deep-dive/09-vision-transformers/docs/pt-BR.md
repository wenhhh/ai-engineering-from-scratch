# Transformador de visão, ViT)

> A imagem é a rede de um bloco, a frase é a rede de um elemento, o mesmo transformador pode processá-la.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 4 · 03（卷积神经网络），阶段 4 · 14（视觉 Transformer 入门）
**Time:** ~45 分钟

## 问题(O problema)

Antes de 2020, o computer vision significava "volume", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", "imagem", " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " "

Dosovitskiy 等(2020) 一张图像值 16x16 个词(An Image is Worth 16x16 Words) indicam que pode ser completamente eliminado o envolvimento: colocar a imagem cortada em um grande e fixo bloco, colocar cada bloco de projeção linear em seu embuxo, reinstalar a sequência para o padrão Transformer 编码器── tamanho suficiente, por exemplo, em ImageNet-21k ou maior data集预训练,ViT 能匹敌或超越基于ResNet的模型──

ViT  começou em 2026 ano modelo mais amplo: uma estrutura, vários modelos, Whisper 将音频词元化, ViT 将图像词元化;机器人使用动作词元,视频使用像素词元, Transformer não está disposto, dá-lhe a sequência, é aprender.

Até 2026, o ViT  e seus sucessores (DeiT, Swin, DINOv2, ViT-22B, SAM 3) ocupam a maioria dos setores de visão.

## 概念(O conceito)

![图像 → 图块 → 词元 → Transformer](../assets/vit.svg)

### 第 1 步:图块化(Passo 1  patch)

- Não .`H × W × C`Imagens desfeitas`N × (P·P·C)`Definição:`224 × 224`Imagens`16 × 16`Com um bloco, obtemos 196 blocos, cada um com 768 valores.

```
图像 (224, 224, 3) → 14 × 14 网格，每图块 16x16x3 → 196 个长度 768 的向量
```

图块大小是调节杆──图块小的意味着更多词元、更高分辨率,以及二次注意力成本;图块大则更粗、更便宜──

### 第 2 步:线性嵌入(Passo 2  incorporação linear)

Uma matriça que se pode aprender irá projetar os diferentes blocos planos.`d_model` É igual ao volume de energia nuclear`P`、 步幅为`P`O que é que é o "PyTorch"`nn.Conv2d(C, d_model, kernel_size=P, stride=P)`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

### 第 3 步: 前置 `[CLS]`词元并添加位置嵌入(Step 3  prepend token CLS, adicionar embutidos posicionais)

- Antes de começar,`[CLS]`词元, seu estado oculto final é usado para representar imagens de classe.
- 添加可学习位置嵌入 ([[Vit) original]] ou [[二维正弦编码]] ([[后续变体]])
- Depois de 2024, o RoPE se expandiu para uma posição de 2 dimensões, deixando de usar implantes visíveis.

### 第 4 步: Standard Transformer 编码器(Passo 4  codificador padrão de transformador)

- Não .`LayerNorm → Self-Attention → + → LayerNorm → MLP → +`O módulo, totalmente igual ao BERT, não tem uma camada especial de visão.

### 第 5 步:输出头 (passo 5 cabeça)

- Não .`[CLS]`隐藏状态 → 线性层 → softmax──DINOv2 或 SAM 则丢弃 `[CLS]`, usar diretamente o bloco embutidos.

### 重要变体(Variantes que importaram)

| 模型 | 年份 | 变化 |
|-------|------|--------|
| ViT | 2020 | 原始方案，固定图块大小，完整全局注意力。 |
| DeiT | 2021 | 蒸馏，可仅在 ImageNet-1k 上训练。 |
| Swin | 2021 | 带移位窗口的分层结构，固定的次二次成本。 |
| DINOv2 | 2023 | 自监督，无需标签，最佳通用视觉特征。 |
| ViT-22B | 2023 | 22B 参数，扩展定律适用。 |
| SigLIP | 2023 | ViT 与语言配对，使用 sigmoid 对比损失。 |
| SAM 3 | 2025 | 分割一切；ViT-Large 与可提示掩码解码器。 |

### Por que gastaste algum tempo?

ViT 需要*大量* data才能匹配 CNN, pois não tem a atribuição de CNN (平移不变性、局部性) ⋅ Se não houver >100M 张标注图像或强大的自监督预训, a mesma quantidade de cálculos da CNN 仍然胜出──Deit resolveu este problema em 2021 com técnicas de蒸, DINOv2 resolverá completamente em 2023 com auto-supervisão──

```figure
n5-patch-stream
```

## 动手实现(Construir)

参见 `code/main.py` Apenas com base em padrões de implementação de blocos ∞ linear embutidos e verificações de racionalidade ∞ não treinamento, qualquer grandeza real de ViT ∞ precisa de PyTorch 和数小时 GPU 时间∞

### 第 1 步:模拟图像(Passo 1: imagem falsa)

- Não .`(R, G, B)`O mapa de rotas do grupo representa imagens de 24 × 24 RGB. Usando 6 × 6 blocos, obtém 16 blocos, cada um com 108 dimensões embutidas em um módulo.

### 第 2 步:图块化(Passo 2: parchear)

```python
def patchify(image, P):
    H = len(image)
    W = len(image[0])
    patches = []
    for i in range(0, H, P):
        for j in range(0, W, P):
            patch = []
            for di in range(P):
                for dj in range(P):
                    patch.extend(image[i + di][j + dj])
            patches.append(patch)
    return patches
```

按光顺序遍历网格,即行优先── todas as ViT utilizam esta ordem──

### 第 3 步:线性嵌入(Passo 3: embebed linear)

O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?`(patch_flat_size, d_model)`矩阵──验证前置 `[CLS]`后输出形为 `(N_patches + 1, d_model)`- Não.

### 第 4 步: calcular os parâmetros de ViT reais (VIT realista)

打印 ViT-Base 参数:12 层、12 头、d=768、patch=16──与 ResNet-50(约25M) comparar。 ViT-Base 约86M,ViT-Large 约307M,ViT-Huge 约632M──

## 实际应用(Use It)

```python
from transformers import ViTImageProcessor, ViTModel
import torch
from PIL import Image

processor = ViTImageProcessor.from_pretrained("google/vit-base-patch16-224-in21k")
model = ViTModel.from_pretrained("google/vit-base-patch16-224-in21k")

img = Image.open("cat.jpg")
inputs = processor(img, return_tensors="pt")
out = model(**inputs).last_hidden_state   # (1, 197, 768): [CLS] + 196 patches
cls_emb = out[:, 0]                       # image representation
```

**DINOv2 嵌入是 2026 年图像特征的默认方案。**结骨干, training microtype output heads, suitable for分类,检索,检测,图像描述──Meta's DINOv2 检查点在所有非文本视觉任务上优于CLIP──

**选择图块大小。**小模型用16×16(ViT-B/16),密预测(分割)用8×8或14×14(SAM、DINOv2),超大模型用14×14──

## 交付成果(Enviá-lo)

参见 `outputs/skill-vit-configurator.md` Esta habilidade, de acordo com o conjunto de dados de grandeza, resolução e orçamento de cálculo, para novas tarefas de visão, escolher ViT 变体和图块大小──

## 练习(Exercícios)

1. **简单。**运行 `code/main.py` Número de blocos de verificação é igual a `(H/P) * (W/P)`,展平图块维度 é igual a `P*P*C`- Não.
2. **中等。**实现二维正弦位置嵌入,将每个图块 `row`和 `col`Por exemplo, a tecnologia de transmissão de torque de Python é usada para a transmissão de torque de Python.
3. **困难。**构建三层 ViT(PyTorch), usando 4×4 图块在1000张 MNIST 图像上训练,测试准确率──再在同样1000张图像上加入 DINOv2 预训(简化为训练编码器从被遮蔽图块预测图块嵌入)──准确率是否提高?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 图块（Patch） | “视觉 Transformer 的词元” | 图像中 `P × P × C` 区域像素值的展平向量。 |
| 图块化（Patchify） | “切开再展平” | 将图像切成不重叠图块，各自展平为向量。 |
| `[CLS]` 词元 | “图像摘要” | 前置的可学习词元，其最终嵌入就是图像表示。 |
| 归纳偏置（Inductive bias） | “模型的假设” | ViT 比 CNN 的先验更少，需要更多数据弥补差距。 |
| DINOv2 | “自监督 ViT” | 通过图像增强与动量教师无标签训练，提供 2026 年最佳通用图像特征。 |
| SigLIP | “CLIP 后继” | 用 sigmoid 对比损失训练 ViT 与文本编码器；相同计算量下优于 CLIP。 |
| Swin | “窗口化 ViT” | 带局部注意力与移位窗口的分层 ViT，复杂度低于二次。 |
| 寄存器词元（Register tokens） | “2023 年的技巧” | 少量额外可学习词元吸收注意力汇聚点，改善 DINOv2 特征。 |

## 延伸阅读(Ler mais)

- [Dosovitskiy 等（2020）：一张图像值 16x16 个词：大规模图像识别的 Transformer（An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale）](https://arxiv.org/abs/2010.11929)O que é que é que é?
- [Touvron 等（2021）：训练数据高效的图像 Transformer 与基于注意力的蒸馏（Training data-efficient image transformers & distillation through attention）](https://arxiv.org/abs/2012.12877)- Não.
- [Liu 等（2021）：Swin Transformer：使用移位窗口的分层视觉 Transformer（Swin Transformer: Hierarchical Vision Transformer using Shifted Windows）](https://arxiv.org/abs/2103.14030)- Sim, sim.
- [Oquab 等（2023）：DINOv2：无监督学习稳健视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193)- Não, não.
- [Darcet 等（2023）：视觉 Transformer 需要寄存器（Vision Transformers Need Registers）](https://arxiv.org/abs/2309.16588)O programa de inscrição é:
