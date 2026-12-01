# 梯度检查点与激活重计算 (Controlação de gradientes e recomputada de ativação)

> Controlo de propagada (re-propagação) reter cada atividade intermediária. Em 70B 参数、128K 上下文下, cada processo (Rank) de atividade ocupa até 3 TB.

**Type:** Build
**Languages:** Python (with numpy, optional torch)
**Prerequisites:** 阶段 10 第 04 课（预训练 Mini-GPT）、阶段 10 第 05 课（扩展与分布式）
**Time:** 约 70 分钟

## 问题(O problema)

訓練 Transformer 时, cada nível são conservados contra a direção de pedidos de cada operação de entrada:`d`、序列长度 `L`、 volume `B`De cada nível, de cada nível.`12 * B * L * d`- Não.

Em`d=8192, L=8192, B=1`时, aproximadamente 8,05 亿(805M) 个值,BF16 下每层约1.6 GB,64 层模型激活约103 GB──这还没有乘微批量大小,没有加关注软max 中间量(每头`L^2`), também não se planeja em fazer parte do volume de correlação.

Atividade de atividade é uma solução padrão: o uso de atividade é reduzido em relação ao número de níveis de atividade, o custo é de FLOP adicionais, o lucro é de baixa proporção em relação ao número de níveis de atividade.

朴素检查点每步增加约33% 前向FLOPs──若采用Korthikanti等人的智能选择进行选择性检查点(Selective Checkpointing), pode ser inferior a 5% do FLOP 开销节省 5 倍内存──配合FP8 矩阵乘法、FSDP 卸载和专家并行 MoE, este ponto é especialmente importante:内存和费的计算都不起浪浪──

## 概念(O conceito)

### O que o retrocesso realmente precisa)

`output = layer(input)` Contrário à necessidade`grad_input`和 `grad_params`, calcular as suas necessidades:

- `input`, e a linha de cálculo .`grad_params = input.T @ grad_output`- Não.
- 部分激活导数中量,ReLU/GELU/softmax 的导数依赖激活值──

Antes de começar, você deve ter um plano de controle de dados.`tensor.retain_grad()`, e todas as operações que precisam de entrada, todos manterão a referência.

### 朴素全量检查点(Naive Full Checkpointing)

Vai desmantelar a rede`N`段──前向只保存各段的*输入*──反向需要中间量时,重新运行该段前向,将中间量重新物化(Rematerialization),再求导──

Por exemplo, 32 Layer Transformer  demolido em 32 段, cada 段 1 层。

- O que é o seu nome?
- 额外计算: per段多一次前向,总前向FLOPs 约增加 33%;由于反向是前向两倍, completa treino passo de 1 + 2 = 3 unidades de mudança para 1 + 1 + 2 = 4 unidades。

É o método original de Chen 等人 em 2016:`sqrt(L)`Layer One Checkpoint, equilibrar memória e cálculo.$L=64$时为8 个检查点.

### 选择性检查点(Ponto de Controle Seletivo,Korthikanti 2022)

Os custos de ativação são diferentes.`B*L*L*heads`, sequência de longo prazo * 2o * crescimento;`B*L*4d`, , 线性增长──长序列下软max 占主导──

选择性检查点保留储存便宜的激活,如线性投影、残差,只重算储存昂贵的注意力激活――只支付少量重算 FLOPs,就能省下$O(L^2)$- Não.

Megatron-Core irá implementá-lo para a seleção activa de cálculo.

### 卸载(Offload)

A alternativa ao peso-computação é: entre o frente e o inverso, enviar a ativação para o processador central (CPU).

完全分片数据并行第二版(Full Sharded Data Parallel 2,FSDP2) será desligado como um programa original.

### 重计算成本模型 (Remátil do Modelo de Custos)

Em`L`层中每 `k`层设置朴素检查点, cada passo FLOPs 为:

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

选择性检查点只重算注意力内核 (Kernel), não重算整层:

```
flops_recompute_selective = L * f_attention ~= L * f_layer * 0.15
overhead_selective = (3 + 0.15) / 3 - 1 = 0.05 = 5%
```

### 内存节省模型(Modelo de poupança de memória)

Cada nível de atividade é`A`- Não.`L`层总激活内存为 `L * A`- Não.

Total volume de inspecção`L * input_volume`, Standard Transformer 约为 `L * 1/10 A`, economia `9 * L * A * 1/10`- Não.

Cada um`k`层一个检查点:保存 `L/k * A`,加上 当前活动段内 `k-1`A atividade do nível.

- Não .`k = sqrt(L)`, memorias e custos de cálculo`sqrt(L)`缩放, é o melhor peso de cada nível de custo.

### 何时不做检查点 ((quando não chegar ao ponto de controlo)

-  já estão em fase de execução, mas de qualquer forma, todas elas devem ser concluídas
- Se o primeiro nível de controle está calculado, não é necessário fazer um checkpoint;
- 已使用 FlashAttention 的注意力内核── Flash 已快速重算软max,额外层级检查点新增收益很少──

### 实现模式(Patrões de implementação)

1. **函数包装（Function Wrapper）：**- Não .`torch.utils.checkpoint.checkpoint(fn, input)`- Não, não. - Não, não.`input`, o resto está em contra-revolução.

2. **装饰器方式（Decorator-Based）：**O treinador decide quais peças devem ser embaladas durante a configuração.

3. **手动显式重算（Manual Explicit Recompute）：**Auto-editar, fazer-se-de-por-`recompute_forward`, usando o preservado de entrada ,

O resultado é o mesmo, o envasador é o padrão habitual.

### Com o TP / PP / FP8

- **张量并行（Tensor Parallelism，TP）：**O controlo de entrada deve ser recolhido ou redistribuído, necessitando de processar os custos de comunicação.
- **流水线并行（Pipeline Parallelism，PP）：**Normalmente, em cada fase de cada fluxo de água, o ponto de verificação é o ponto de configuração anterior, permitindo que o controle seja ativado por várias vezes.
- **FP8 重计算（FP8 Recompute）：**O período de revisão da história deve estar em conformidade com o período anterior, caso contrário, o FP8 缩放漂移――多数框架会保存缩放快照――

```figure
activation-recompute
```

## 动手实现(Construir)

### 步骤 1:分段玩具模型(Passo 1: Um modelo de brinquedo com segmentos)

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

### 步骤 2: precisa de todas as atividades simples e reversa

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

### 步骤 3: cada k 层检查点的内存(Passo 3: Checkpoint-Every-k Memory)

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

### 步骤 4: custo modelo(Pase 4: Modelo de custo)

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

### 步骤 5:内存估算器(Passo 5: Estimador de memória)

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

### 步骤 6: o melhor分段大小(Passo 6: Tamanho óptimo do segmento)

```python
def optimal_segment(n_layers):
    return int(round(np.sqrt(n_layers)))
```

### 步骤 7: seleccion性检查点决策(Pase 7: Decisão seletiva de ponto de controlo)

```python
def should_recompute(layer_type, activation_bytes, recompute_flops_ratio):
    if layer_type == "attention" and activation_bytes > 100 * 1e6:
        return True
    if layer_type == "ffn" and activation_bytes > 500 * 1e6:
        return recompute_flops_ratio < 0.1
    return False
```

## Use It)

- **torch.utils.checkpoint**- Não .`from torch.utils.checkpoint import checkpoint`,PyTorch's standard packaging apparatus── embalagem função, apenas guardar entrada, contra-a-tempo-corrida──
- **Megatron-Core 激活重计算（Activation Recomputation）**:支持 `selective`- Não.`full`- Não.`block`模式, é um padrão de treinamento de 2024 para a frente.
- **FSDP2 卸载（Offload）**- Não .`module.to_empty(device="cpu")`配合 FSDP2 `offload_policy`, vai ativar a CPU, e não o recomputo.
- **DeepSpeed ZeRO-Offload**Otimizar o estado do dispositivo e ativar o descarregamento até a CPU, complementar o ponto de verificação estratégia.

## 交付成果(Enviá-lo)

本课产 出 `outputs/prompt-activation-recompute-policy.md`,提示词接收模型配置(层数、隐藏维度、序列长度、批量) 和可用 GPU 内存,输出逐层重计算策略(none / selective / full / offload) ⋅

## 练习(Exercícios)

1. 验证正确性──`model_forward`+ `model_backward`(完整激活)`model_forward_checkpointed`+ `model_backward_checkpointed`(分段) ◊ Os parâmetros devem ser iguais no âmbito da precisão do aparelho.

2. Vai dividir-se em grande .`k`De 1 扫描 à `L`, desenhar FLOP 开销和内存曲线, encontrar um ponto de viragem.

3. 实现选择性检查点:保存注意力模块输入,但不保存中间量──对 seq=8192 的 32 层模型,测量对整层检查点的 FLOP 开销──

4. 增加卸载──将分段输入保存到模拟的CPU 缓冲区( lista independente)──按字节/时间测量PCIe 带宽, encontrar o 卸载与重算的亏平衡点──

5. Para o verdadeiro transformador PyTorch  abre e fecha `torch.utils.checkpoint`Fazer um teste de preparação.`torch.cuda.max_memory_allocated`测内存, simultáneamente 测每步时间──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Chen 等人，2016：以次线性内存成本训练深度网络](https://arxiv.org/abs/1604.06174)O primeiro artigo do artigo 1.o do Tratado de Maastricht foi publicado em 1996.
- [Korthikanti 等人，2022：减少大型 Transformer 模型的激活重计算](https://arxiv.org/abs/2205.05198)O método de cálculo de custos é o método de cálculo de custos.
- [Pudipeddi 等人，2020：使用新执行算法以恒定内存训练大型神经网络](https://arxiv.org/abs/2002.05645)A re-materialização através do modelo reverso é a realização de um alternativo da memória permanente.
- [Ren 等人，2021：ZeRO-Offload，让十亿级模型训练普及](https://arxiv.org/abs/2101.06840)A partir de hoje, a Comissão tem de realizar uma revisão dos dados.
- [PyTorch torch.utils.checkpoint 文档](https://pytorch.org/docs/stable/checkpoint.html)Interface de Programação de Aplicações, API)
- [Megatron Bridge 激活重计算文档](https://docs.nvidia.com/nemo/megatron-bridge/latest/training/activation-recomputation.html)-- 选择性、全量和分块模式──
