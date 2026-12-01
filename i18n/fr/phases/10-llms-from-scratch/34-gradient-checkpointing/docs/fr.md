# 梯度检查点与激活重计算 (Connection de contrôle et recomputation de l'activation par degré)

> Réponse: Réservation de chaque activité intermédiaire. Réservation de chaque activité intermédiaire.

**Type:** Build
**Languages:** Python (with numpy, optional torch)
**Prerequisites:** 阶段 10 第 04 课（预训练 Mini-GPT）、阶段 10 第 05 课（扩展与分布式）
**Time:** 约 70 分钟

## 问题(Le problème)

訓練 Transformer 时, chaque niveau conserve les différentes opérations nécessaires à la direction de la direction de l'entrée: attention intègre  Q/K/V 投影、softmax 输出、前网络`d`、序列长度 `L`、 les lots `B`Chaque niveau est nécessaire.`12 * B * L * d`Il y a des points.

Dans le`d=8192, L=8192, B=1`时, il y a environ 8,05 亿 (805M) de valeur, BF16 下每层约1.6 GB,64 层模型激活约103 GB──这还没有乘微批量大小,没有加关注软max 中间量(每头`L^2`), ne prévoit pas non plus de la part de la même page.

L'actionnement est basé sur deux facettes: BF16  L'état de l'optimisateur peut atteindre 80 Go, mais l'activation rend le volume total supérieur.

朴素检查点每步增加约33% 前向FLOPs──若采用Korthikanti等人的智能选择进行选择性检查点(Selective Checkpointing),可以低于5%的FLOP 开销节省 5 倍内存──配合FP8 矩阵乘法、FSDP 卸载和专家并行 MoE,这一点特别重要:内存和费的计算都不起负担浪浪──

## 概念(Le concept)

### Réaction à la réalité (Qu'est-ce que le rétrograde a vraiment besoin)

`output = layer(input)` Réaction à la demande`grad_input`et `grad_params`, pour les calculer:

- `input`, et le niveau de l'utiliser pour calculer .`grad_params = input.T @ grad_output`Il y a une autre.
- 部分激活导数中量,ReLU/GELU/softmax 导数 部分激活导数中量,ReLU/GELU/softmax 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数 导数

Avant de se déplacer à l'autograd, il faut le faire.`tensor.retain_grad()`, ainsi que chaque opération qui doit être introduite, nous conserverons les citations.

### 朴素全量检查点(Naïve Full Checkpointing)

Le réseau sera démantelé`N`段──前向 保存 输入*──反向需要中量时,重新运行该段前向,将中量重新物化(Rematerialization),再求导──

Par exemple, 32 étages Transformer  décomposé en 32 étages, chaque étage 1 étage 

- Je suis en train de faire une petite partie de mon travail.
- 额外计算: pour chaque étape de plusieurs fois avant, le total avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant avant

C' est Chen et autres 2016 original method:`sqrt(L)`L'équilibre entre l'inventaire et le calcul$L=64$Il y a 8 points de contrôle.

### 选择性检查点(Pôle de contrôle sélectif,Korthikanti 2022)

Les coûts d'activation sont différents.`B*L*L*heads`, avec la longueur de la séquence * 2 fois * augmentation;`B*L*4d`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

选择性检查点保留储存便宜的激活,如线性投影、残差,重算储存昂贵的注意力激活――, paying only a small amount of weight-calculation FLOPs,就能省下$O(L^2)$Je suis là.

Megatron-Core va le réaliser en tant que système de calcul sélectif.

### 卸载(Offload)

L'alternative du calcul est: entre avant et arrière, le transfert d'activation au processeur central (CPU) en interne. Il nécessite une largeur de PCIe, un espace vide et un espace libre pour le coût de re-logiabilisation.

完全分片数据并行第二版(Full Sharded Data Parallel 2,FSDP2) sera déchargé en tant que résultat initial。

### 重计算成本模型 (Modèle de coûts de recompte)

Dans le`L`La couche`k`层设置朴素检查点, chaque étape FLOPs 为:

```
flops_fwd_normal = L * f_layer
flops_bwd_normal = 2 * L * f_layer
flops_total_normal = 3 * L * f_layer

flops_fwd_ckpt = L * f_layer
flops_recompute = L * f_layer  # one extra forward per layer in the segment
flops_bwd_ckpt = 2 * L * f_layer
flops_total_ckpt = 4 * L * f_layer
overhead = 4 / 3 - 1 = 0.33 = 33%
```

选择性检查点 重算内核注意力 (en anglais seulement), 重算全层:

```
flops_recompute_selective = L * f_attention ~= L * f_layer * 0.15
overhead_selective = (3 + 0.15) / 3 - 1 = 0.05 = 5%
```

### Modèle de mémoire d'épargne)

Chaque niveau d' activation est`A`Il y a une autre.`L`层总激活内存为 `L * A`Il y a une autre.

Toutes les quantités de contrôle sont conservées.`L * input_volume`, Standard Transformer 约为 `L * 1/10 A`, épargne`9 * L * A * 1/10`Il y a une autre.

Chaque jour`k`层一个检查点: conservation `L/k * A`,加上当前活动段内 `k-1`La couche de l'activation.

- Je suis là .`k = sqrt(L)`, le coût de la mémoire et du calcul des charges`sqrt(L)`缩放, est le meilleur poids de chaque niveau de coûts en même temps.

### 何时不做检查点 (Quand pas au point de contrôle)

- Les travaux de construction sont effectués à l'intérieur du bâtiment, mais ils doivent être effectués de toute façon.
- Si la première phase de calcul est la première, il n'y a pas de point de contrôle.
- 已使用 FlashAttention 的注意力内核── Flash 已快速重算软max,额外层级检查点新增收益很少──

### 实现模式(Pétons de mise en œuvre)

1. **函数包装（Function Wrapper）：**- Je veux le faire .`torch.utils.checkpoint.checkpoint(fn, input)`包装分段──PyTorch 只保存 `input`, le reste est en reverse.

2. **装饰器方式（Decorator-Based）：**Le trainer décide de l'emballage des pièces lors de la mise en place.

3. **手动显式重算（Manual Explicit Recompute）：**Je suis en train de me faire connaître.`recompute_forward`, avec le conservation de l'entrée

Les résultats de l'emballage sont les mêmes.

### Avec TP / PP / FP8 ]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]

- **张量并行（Tensor Parallelism，TP）：**Les points de contrôle doivent être collectés ou redistribués, et doivent traiter les coûts de communication.
- **流水线并行（Pipeline Parallelism，PP）：**Il est généralement utilisé pour les étapes de chaque passage de l'eau, en utilisant le système de contrôle de l'arrière-plan.
- **FP8 重计算（FP8 Recompute）：**Le PQ8 est en train de se développer.

```figure
activation-recompute
```

## 动手实现(Cachez-le)

### 步骤 1:分段玩具模型(Étapes 1: Un modèle de jouet avec des segments)

```python
import numpy as np


def linear_forward(x, w, b):
    return x @ w + b


def relu(x):
    return np.maximum(x, 0)


def layer_forward(x, w1, b1, w2, b2):
    h = relu(linear_forward(x, w1, b1))
    return linear_forward(h, w2, b2)


def model_forward(x, params):
    activations = [x]
    h = x
    for w1, b1, w2, b2 in params:
        h = layer_forward(h, w1, b1, w2, b2)
        activations.append(h)
    return h, activations
```

### 步骤 2: besoin de tout activé de simple reversement

```python
def model_backward(grad_output, activations, params):
    grads = [None] * len(params)
    g = grad_output
    for i in range(len(params) - 1, -1, -1):
        w1, b1, w2, b2 = params[i]
        x_in = activations[i]
        h_pre = linear_forward(x_in, w1, b1)
        h = relu(h_pre)
        gh = g @ w2.T
        gw2 = h.T @ g
        gb2 = g.sum(axis=0)
        g_pre = gh * (h_pre > 0)
        gx = g_pre @ w1.T
        gw1 = x_in.T @ g_pre
        gb1 = g_pre.sum(axis=0)
        grads[i] = (gw1, gb1, gw2, gb2)
        g = gx
    return g, grads
```

### 步骤 3: chaque étape de la mémoire

```python
def model_forward_checkpointed(x, params, k=4):
    saved_inputs = [x]
    h = x
    for i, (w1, b1, w2, b2) in enumerate(params):
        h = layer_forward(h, w1, b1, w2, b2)
        if (i + 1) % k == 0:
            saved_inputs.append(h)
    return h, saved_inputs


def model_backward_checkpointed(grad_output, saved_inputs, params, k=4):
    grads = [None] * len(params)
    g = grad_output
    segments = [(j * k, min((j + 1) * k, len(params))) for j in range(len(saved_inputs))]
    for seg_idx in range(len(saved_inputs) - 1, -1, -1):
        start, end = segments[seg_idx]
        if start >= end:
            continue
        x_in = saved_inputs[seg_idx]
        _, seg_acts = model_forward(x_in, params[start:end])
        g, seg_grads = model_backward(g, seg_acts, params[start:end])
        for j, gr in enumerate(seg_grads):
            grads[start + j] = gr
    return g, grads
```

### 步骤 4: modèle de coûts

```python
def checkpoint_cost(n_layers, segment_size, flops_per_layer=1.0):
    fwd = n_layers * flops_per_layer
    recompute = n_layers * flops_per_layer
    bwd = 2 * n_layers * flops_per_layer
    return {
        "fwd": fwd,
        "recompute": recompute,
        "bwd": bwd,
        "total": fwd + recompute + bwd,
        "overhead_vs_no_ckpt": (fwd + recompute + bwd) / (fwd + bwd) - 1.0,
    }


def selective_checkpoint_cost(n_layers, attention_fraction=0.15,
                              flops_per_layer=1.0):
    fwd = n_layers * flops_per_layer
    recompute = n_layers * attention_fraction * flops_per_layer
    bwd = 2 * n_layers * flops_per_layer
    return {
        "fwd": fwd,
        "recompute": recompute,
        "bwd": bwd,
        "total": fwd + recompute + bwd,
        "overhead_vs_no_ckpt": (fwd + recompute + bwd) / (fwd + bwd) - 1.0,
    }
```

### 步骤 5: Estimateur de mémoire

```python
def activation_memory_mb(n_layers, hidden=8192, seq=8192,
                        batch=1, bytes_per_value=2):
    per_layer = 12 * batch * seq * hidden * bytes_per_value
    return n_layers * per_layer / 1e6


def memory_after_checkpoint(n_layers, segment_size, hidden=8192,
                           seq=8192, batch=1, bytes_per_value=2):
    n_seg = max(1, n_layers // segment_size)
    saved = (n_seg + segment_size) * 1 * batch * seq * hidden * bytes_per_value
    return saved / 1e6
```

### 步骤 6: la meilleure partie de la taille du segment)

```python
def optimal_segment(n_layers):
    return int(round(np.sqrt(n_layers)))
```

### 步骤 7: choix de contrôle de point de décision

```python
def should_recompute(layer_type, activation_bytes, recompute_flops_ratio):
    if layer_type == "attention" and activation_bytes > 100 * 1e6:
        return True
    if layer_type == "ffn" and activation_bytes > 500 * 1e6:
        return recompute_flops_ratio < 0.1
    return False
```

## Utilisez-le

- **torch.utils.checkpoint**- Le numéro de la liste:`from torch.utils.checkpoint import checkpoint`,PyTorch's standard packaging apparatus, fonction de packaging, seulement conserver l'entrée, contre-retour à l'heure
- **Megatron-Core 激活重计算（Activation Recomputation）**: support `selective`- Je suis là.`full`- Je suis là.`block`模式, est un choix standard de formation à l'avant-garde de l'année 2024
- **FSDP2 卸载（Offload）**- Le numéro de la liste:`module.to_empty(device="cpu")`配合 du FSDP2 `offload_policy`, sera activé à la CPU, et non à la répartition.
- **DeepSpeed ZeRO-Offload**:将优化器状态和激活卸载到CPU, compléter le point de contrôle

## 交付成果(Envoyez-le)

本课产 出 `outputs/prompt-activation-recompute-policy.md`,提示词接收模型配置(层数、隐藏维度、序列长度、批量) et GPU内存 disponibles,输出逐层重计算策略(no / selective / full / offload) ⋅

## 练习(Les exercices)

1. 验证正确性── Comparaison `model_forward`+ `model_backward`(完整激活) avec `model_forward_checkpointed`+ `model_backward_checkpointed`(分段) ◊ Les paramètres doivent être les mêmes dans la précision du moteur.

2. Ça va être un gros coup.`k`De 1 扫描 à `L`, dessiner FLOP 开销和内存曲线, trouver un point de tournage

3. 实现选择性检查点: enregistrer l'entrée du module d'attention, mais pas la quantité moyenne.

4. 增加卸载──将分段输入保存到模拟的CPU 缓冲区(独立列表)──按字节/时间测量PCIe 带宽, trouver le déchargement et le poids du 亏衡点──

5. Pour le véritable PyTorch Transformer  ouvrir et fermer `torch.utils.checkpoint`Faire des tests de base.`torch.cuda.max_memory_allocated`测内存, simultanément 测每步时间──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 梯度检查点（Gradient Checkpointing） | “重做前向以省内存” | 只保存分段输入，反向重算中间量，得到梯度所需张量 |
| 激活重计算（Activation Recomputation） | “就是检查点” | 同一技术在高性能计算（High-Performance Computing，HPC）中的称呼 |
| 分段大小 k（Segment Size） | “每检查点多少层” | 一同丢弃并重新物化中间量的层数 |
| 选择性检查点（Selective Checkpointing） | “Korthikanti 的技巧” | 只重算存储昂贵的激活，如注意力 softmax，保留便宜的 |
| 全量检查点（Full Checkpointing） | “朴素版本” | 重算每段每层的中间量 |
| 块检查点（Block Checkpointing） | “粗粒度” | 对整个 Transformer 块设置检查点，粒度最大 |
| FLOP 开销（FLOP Overhead） | “计算税” | 每步额外 FLOPs = (recompute FLOPs) / (fwd + bwd FLOPs)；朴素为 33%，选择性为 5% |
| 激活卸载（Activation Offload） | “送到 CPU” | 前向到反向期间将激活转移到 CPU 内存，替代重计算 |
| sqrt-L 规则（sqrt-L Rule） | “经典最优值” | 各层成本相同时，最佳检查点间隔为 $\sqrt{L}$ 层 |
| 注意力 softmax 体积（Attention-Softmax Volume） | “O(L^2) 问题” | $L^2 \cdot \text{heads} \cdot \text{batch}$ 个浮点数，长上下文下主导激活内存 |

## 延伸阅读(Profondir la lecture)

- [Chen 等人，2016：以次线性内存成本训练深度网络](https://arxiv.org/abs/1604.06174): officiellement proposé le thème de la formation des chercheurs
- [Korthikanti 等人，2022：减少大型 Transformer 模型的激活重计算](https://arxiv.org/abs/2205.05198): sélectionnement des coûts et analyse des coûts formalisés
- [Pudipeddi 等人，2020：使用新执行算法以恒定内存训练大型神经网络](https://arxiv.org/abs/2002.05645): par le biais de la re-materialization par le mode inversé, réaliser un programme de remplacement de la mémoire permanente.
- [Ren 等人，2021：ZeRO-Offload，让十亿级模型训练普及](https://arxiv.org/abs/2101.06840): Large taille activement déchargée
- [PyTorch torch.utils.checkpoint 文档](https://pytorch.org/docs/stable/checkpoint.html): standar aplikasi程序接口(Interface de programmation d'application,API)
- [Megatron Bridge 激活重计算文档](https://docs.nvidia.com/nemo/megatron-bridge/latest/training/activation-recomputation.html)- 选择性、全量和分块模式──
