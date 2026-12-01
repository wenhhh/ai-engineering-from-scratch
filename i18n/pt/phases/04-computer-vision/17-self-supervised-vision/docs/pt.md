# 自监督视觉:SimCLR、DINO、MAE(Visão auto-supervisionada  SimCLR, DINO, MAE)

> 标签是监督视觉的瓶──自监督预训练 删除了这种依赖: de 100M 张无标签图像学习视觉特征, reutilize 10k 张有标签图像微调──

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 4 第 14 课（视觉 Transformer）
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- 理三类主要自监督方法:对比学习(SimCLR) 、教师学生(DINO) 、掩码重建(MAE),说明各自优化什么
- Desde zero para a realização de InfoNCE  Loss, explicar por que o lote de 512 é eficaz, enquanto 32 vai falhar
- Explicar por que a percentagem de obscuridade de 75% do MAE não é arbitrária, bem como a diferença entre essa percentagem e a percentagem de obscuridade de 15% do BERT
- Utilize DINOv2 ou MAE's ImageNet  checkpoint para realizar uma pesquisa linear e uma pesquisa de amostras zero

## 问题(O problema)

监督式 ImageNet tem 1,3M 张标签图像, estimativa de custo de marcação de até 1000 milhões de dólares. O conjunto de dados médicos e industriais é menor, mas mais caro. Cada equipe de visão pergunta: será que pode primeiro usar um treinamento de pré-aprendizagem de dados sem etiqueta barato, como o YouTube , páginas de Internet para capturar imagens, redes de câmeras, imagens de satélite, digitalização de satélites, reutilizar pequenos grupos de tags?

O sistema de aprendizagem (SSL) é um sistema de aprendizagem (auto-supervisão, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendizagem, aprendiz

观念变化在于,代理任务,即模型在训练中要完成任务,不必等于下游任务―― é importante que ela deve forçar o modelo a aprender características úteis――预测灰度图色、旋转图像并分旋转角、遮蔽图像块重建,都曾有效──能扩展到大规模三类方法是对比学习、教师学生蒸和掩码重建――

## 概念(O conceito)

### 三类方法 (três famílias)

```mermaid
flowchart LR
    A["对比学习<br/>SimCLR, MoCo, CLIP"] --> AT["拉近正样本对<br/>（同一图像，两次增强）<br/>推远负样本"]
    B["教师学生<br/>DINO, BYOL, iBOT"] --> BT["学生预测教师输出；<br/>教师权重是学生权重<br/>的指数移动平均"]
    C["掩码重建<br/>MAE, BEiT, SimMIM"] --> CT["遮蔽 75% 图像块；<br/>重建像素或<br/>词元目标"]

    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#fef3c7,stroke:#d97706
    style C fill:#dcfce7,stroke:#16a34a
```

### Para comparar com o aprendizado (Contrastive learning, SimCLR)

Para uma aplicação de imagem duas vezes, obtém duas visões. Deixe que ambas passem pelo mesmo programador e projeto. Minimizar essa perda:

```
每批 2N 个视图中，正样本对 (z_i, z_j) 的损失：

   L_ij = -log( exp(sim(z_i, z_j) / tau) / sum_k in batch \ {i} exp(sim(z_i, z_k) / tau) )

sim = 余弦相似度
tau = 温度（标准值 0.1）
```

É o que significa que a informação sobre o INFONCE 损失── cada modelo precisa de muitas amostras negativas, portanto, a grandeza do lote é importante, SimCLR 需要 512-8192── MoCo 引入保存过去批次特征的动量队列(Momentum Queue),将负样本数与批量大小解──

### Teacher-student,DINO)

两个同架构网络,分别是学生与教师――教师权重是学生权重的指数移动平均 (Exponencial Moving Average,EMA)―― ambas recebem imagens para aumentar a visão――训练学生输出匹配教师输出,不使用显式负样本――

```
loss = CE( student_output(view_1),  teacher_output(view_2) )
     + CE( student_output(view_2),  teacher_output(view_1) )

teacher_weights = m * teacher_weights + (1 - m) * student_weights   (m ≈ 0.996)
```

Por que não se desmorona? Previsão habitual: professor de produção através de centralização, redução de cada dimensão média, bem como agitação, separação em menor temperatura, prevenção de uma determinada dimensão dominante, prevenção da produção de produção de produção por distribuição medializada.

DINOv2 vai expandir DINO   142M 张精选图像── obter características em zero Sample视觉检索与密预测 达到当前最佳(State of the Art,SOTA) nível──

### 掩码重建 (Reconstrução mascarada, MAE)

O sistema de encobrimento ViT  75% da entrada de blocos de imagem, apenas 25% da entrada de código, apenas 25% da visão, e o objetivo do treinamento é reconstruir as imagens de blocos de imagem encobertos.

```
编码器：可见的 25% 图像块 -> 特征
解码器：特征 + 遮蔽位置的掩码词元 -> 重建像素
损失：仅在被遮蔽图像块上计算重建像素与原始像素的均方误差（MSE）
```

Para MAE 有效的关键设计:

- **75% 遮蔽比例（Mask ratio）**Se apenas se reconstruir 25%, a tarefa é quase muito simples, pois a altura de imagem é ligada ao nível da área, o CNN pode ser facilmente concluído.
- **非对称编码器与解码器（Asymmetric encoder/decoder）**: grande ViT 编码器只看可见图像块; pequeno解码器,8层、512维, responsável pela reconstrução。预训比朴素BEiT 快3倍。
- **像素空间重建目标（Pixel-space reconstruction target）**O objetivo é mais simples do que o de BEIT, o efeito é melhor também em ViT.

O que é que é um "descodificador"?

### Porquê 75%, e não 15%?

BERT 遮蔽 15% 的词元,MAE 遮蔽 75%──区别在信息密度中──

- Natural language cada palavra é muito alta. Mesmo que apenas prevê 15%, ainda é difícil, pois cada posição de escuridão tem muitas complementações razoáveis.
- As imagens de blocos de imagem são mais baixas, não cobertas, e geralmente podem ser identificadas com precisão.

75%  suficientemente alto, para que simples espaço fora não possa resolver tarefas, o programador deve mostrar o conteúdo da imagem.

### 线性探测评估 (a avaliação com sonda linear)

O nível de avaliação é de:**线性探测（Linear Probe）**O sistema de classificação de imagens é um sistema de classificação de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de

- SimCLR ResNet-50: cerca de 71% ((2020 ano)
- DINO ViT-S/16: cerca de 77%(2021 anos)
- MAE ViT-L/16: cerca de 76%(2022 anos)
- DINOv2 ViT-g/14: cerca de 86%(2023 anos)

A pesquisa linear mede a qualidade das características; a pesquisa secundária geralmente aumenta 2-5 pontos centíferos, mas também mistura o efeito do re-treinamento e da produção.

```figure
data-augmentation
```

## 动手构建(Construir)

### 第 1 步:双视图增强流水线(Passo 1: Duas visões de aumento de pipeline)

```python
import torch
import torchvision.transforms as T

two_view_train = lambda: T.Compose([
    T.RandomResizedCrop(96, scale=(0.2, 1.0)),
    T.RandomHorizontalFlip(),
    T.ColorJitter(0.4, 0.4, 0.4, 0.1),
    T.RandomGrayscale(p=0.2),
    T.ToTensor(),
])


class TwoViewDataset(torch.utils.data.Dataset):
    def __init__(self, base):
        self.base = base
        self.aug = two_view_train()

    def __len__(self):
        return len(self.base)

    def __getitem__(self, i):
        img, _ = self.base[i]
        v1 = self.aug(img)
        v2 = self.aug(img)
        return v1, v2
```

- Cada vez .__getitem__Retorna duas visões de reforço da mesma imagem, não precisa de etiquetação.

### 第 2 步:InfoNCE 损失(Passo 2: Perda de informação)

```python
import torch.nn.functional as F

def info_nce(z1, z2, tau=0.1):
    """
    z1, z2: (N, D) L2-normalised embeddings of paired views
    """
    N, D = z1.shape
    z = torch.cat([z1, z2], dim=0)  # (2N, D)
    sim = z @ z.T / tau              # (2N, 2N)

    mask = torch.eye(2 * N, dtype=torch.bool, device=z.device)
    sim = sim.masked_fill(mask, float("-inf"))

    targets = torch.cat([torch.arange(N, 2 * N), torch.arange(0, N)]).to(z.device)
    return F.cross_entropy(sim, targets)
```

调用前对嵌入进行 L2 归一化──`tau=0.1`SimCLR 默认值; temperatura cada vez menor, perda cada vez maior, necessidade de negativos mais.

### 第 3 步:InfoNCE 基本检查(Passo 3: Verificação de sanidade da informação)

```python
z1 = F.normalize(torch.randn(16, 32), dim=-1)
z2 = z1.clone()
loss_same = info_nce(z1, z2, tau=0.1).item()
z2_random = F.normalize(torch.randn(16, 32), dim=-1)
loss_random = info_nce(z1, z2_random, tau=0.1).item()
print(f"InfoNCE with identical pairs:  {loss_same:.3f}")
print(f"InfoNCE with random pairs:     {loss_random:.3f}")
```

O mesmo correlacionamento deve produzir perdas menores, em grandes volumes e em baixas temperaturas, aproximando-se de 0−16 para os lotes de amostras, o que pode causar correlacionamento.$\log(2N-1) \approx \log(31) \approx 3.4$- Não.

### 第 4 步:MAE 风格遮蔽 (Passo 4: mascaragem no estilo MAE)

```python
def random_mask_indices(num_patches, mask_ratio=0.75, seed=0):
    g = torch.Generator().manual_seed(seed)
    n_keep = int(num_patches * (1 - mask_ratio))
    perm = torch.randperm(num_patches, generator=g)
    visible = perm[:n_keep]
    masked = perm[n_keep:]
    return visible.sort().values, masked.sort().values


num_patches = 196
visible, masked = random_mask_indices(num_patches, mask_ratio=0.75)
print(f"visible: {len(visible)} / {num_patches}")
print(f"masked:  {len(masked)} / {num_patches}")
```

简单、快速,给定种子后结果确定──实际 MAE 实现会批量处理,并保留独立掩码为每样本──

## 实际使用(Use It)

DINOv2 é o padrão de produção de 2026:

```python
import torch
from transformers import AutoImageProcessor, AutoModel

processor = AutoImageProcessor.from_pretrained("facebook/dinov2-base")
model = AutoModel.from_pretrained("facebook/dinov2-base")
model.eval()

# Per-image embeddings for zero-shot retrieval
with torch.no_grad():
    inputs = processor(images=[pil_image], return_tensors="pt")
    outputs = model(**inputs)
    embedding = outputs.last_hidden_state[:, 0]  # CLS token
```

O desenvolvimento de 768 dimensões embutidas é a base da pesquisa de imagens moderna, e a base da mudança de padrões e padrões para a linha de fluxo de água.

图文嵌入中的对应选择是 SigLIP ou OpenCLIP;对 MAE 风格微调,`timm`仓库提供所有 MAE 检查点──

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-ssl-pretraining-picker.md`Baseado em dados de grandeza, recursos de cálculo e tarefas de seleção de SimCLR / MAE / DINOv2
- `outputs/skill-linear-probe-runner.md`A competência de avaliação de pesquisas lineares para a conexão arbitrária de um codificador com um conjunto de dados com etiquetação.

## 练习(Exercícios)

1. **（简单）**验证: para um bom emplacamento, a baixa temperatura fará com que o InfoNCE 损失下降; para um emplacamento casual, a baixa temperatura fará com que o perdão suba.`tau in [0.05, 0.1, 0.2, 0.5]`Relação com a perda.
2. **（中等）**实现 DINO 风格的中心缓冲区── quando a exposição não se centraliza, a escola se desintegra em círculos de frequência.
3. **（困难）**Em 10o curso, a TinyUNet participou do treinamento MAE no CIFAR-100 e apresentou o 10o relatório de 10、50、200 rotas de precisão de detecção linear.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 自监督（Self-supervised） | “无需标签” | 用代理任务从无标签数据产生有用表示 |
| 代理任务（Pretext task） | “替代任务” | 自监督学习期间使用的目标，例如重建图像块、匹配视图，预训练后丢弃 |
| 线性探测（Linear probe） | “冻结编码器加线性头” | 标准自监督评估，只在冻结特征上训练线性分类器 |
| InfoNCE | “对比损失” | 对余弦相似度做 softmax，正样本对作为目标类别，其余都是负样本 |
| 指数移动平均教师（EMA teacher） | “移动平均教师” | 教师权重是学生权重的指数移动平均，BYOL、MoCo、DINO 使用此方法 |
| 遮蔽比例（Mask ratio） | “隐藏图像块的百分比” | MAE 中被遮蔽图像块的占比，视觉为 75%，文本为 15% |
| 表示坍塌（Representation collapse） | “常数输出” | 编码器对所有输入输出同一常数向量的自监督失败，可用中心化、锐化或负样本防止 |
| DINOv2 | “生产自监督主干” | Meta 2023 年的自监督 ViT，2026 年最强的通用图像特征 |

## 延伸阅读(Ler mais)

- [SimCLR（Chen 等，2020）](https://arxiv.org/abs/2002.05709):对比学习参考
- [DINO（Caron 等，2021）](https://arxiv.org/abs/2104.14294)O método do professor estudante
- [MAE（He 等，2022）](https://arxiv.org/abs/2111.06377):ViT's掩码自编码器预训练
- [DINOv2（Oquab 等，2023）](https://arxiv.org/abs/2304.07193):将自监督 ViT 扩展为生产可用特征
