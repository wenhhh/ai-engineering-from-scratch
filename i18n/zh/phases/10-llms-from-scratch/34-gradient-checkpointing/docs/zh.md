# 梯度检查点与激活重计算 (Gradient Checkpointing and Activation Recomputation)

> 反向传播(反传播) 保留每个中间激活──在 70B 参数、128K 上下文下,每个进程的激活占据了3TB──检查点(检查点) 用浮点运算量(浮点运算量,FLOPs) 换内存:不保存,改为重新计算──问题是丢弃哪些分段,答案不是全部──

**Type:** Build
**Languages:** Python (with numpy, optional torch)
**Prerequisites:** 阶段 10 第 04 课（预训练 Mini-GPT）、阶段 10 第 05 课（扩展与分布式）
**Time:** 约 70 分钟

## 问题问题问题

训练变压器时,每层都保存反向导所需的各操作输入:注意力输入、Q/K/V 投影、软max 输出、前网络(源网,FFN)输入、归结输出和残差流(残留流) 藏维度`d`序列长度`L`、批量`B`需要的层次`12 * B * L * d`个浮点数.

在`d=8192, L=8192, B=1`时,约有8.05亿亿 (805M) 个值,BF16 下每层约1.6GB,64层模型激活约103GB──这还没有乘以微量大小,没有加重注意力软max中间量(每头`L^2`),也没有计划进入张量并行的部分副本.

成本来自两面:BF16 权重加优化器状态可能装入80GB,但激活将使总量超限――梯度检查点(Gradient Checkpointing),也称激活重计算(激活重计算),是标准解决方案:丢弃大部分激活,反向期间重复前向恢复――代价是额外的FLOP,收益是内存按检查点分段数对总层数的比例下降.

简单检查点每步增加约33% 前向FLOP──若采用科尔蒂坎蒂等人的智能选择进行选择性检查点(选择性检查点),可低于5%的FLOP 开销节省 5倍内存──配合FP8 矩阵乘法、FSDP 卸载和专家并行MOE,这一点特别重要:内存和费用的计算都不起负担――

## 概念:概念

### 反向实际需要什么?

`output = layer(input)`△反向需要`grad_input`和 `grad_params`计算它们需要:

- `input`通过它计算`grad_params = input.T @ grad_output`,我知道.
- 部分激活导数中量,ReLU/GELU/softmax 的导数取决于激活值.

前向自动在自动求导图(Autograd Graph) 中保存这些内容──每次`tensor.retain_grad()`任何需要输入的操作都会保留引用.

### 朴素全量检查点(无辜的完整检查站)

将网络拆除`N`段──前向只保存各段的*输入*──反向需要中间量时,重新运行该段前向,将中间量重新物化(再实物化),再求导──

例如:32层变压器 拆为32段,每段1层.

- 内存:32 个层输入(小),对比32 *(每层激活量)
- 额外计算:每段多次前向,总前向FLOP大约增加33%.由于反向是前向两倍,完整的训练步骤从1 + 2 = 3 单位变为1 + 1 + 2 = 4 单位.

这是陈等人2016年的原始方法:每年`sqrt(L)`层一个检查点,平衡内存与计算.$L=64$时为8个检查点.

### 选择性检查点(选择性检查点,Korthikanti 2022)

激活成本不同.注意力软max 输出大小为`B*L*L*heads`随序列长度*二次*增长;FFN 隐藏激活为`B*L*4d`长序列下软max 占主导地位

选择性检查点保留储存便宜的激活,如线性投影,残差,只重计算储存昂贵的注意力激活.$O(L^2)$存储

据悉,在2024年起,大多数前沿训练都采用了这种方法.

### 卸载 (卸载)

重计算的替代方案是:在前向和反向之间将激活送到中央处理器 (中央处理单元,CPU) 内存. 它需要PCIe宽,空宽,相对于重新物化成本,足够有利可图.

完全分片数据并行第二版(完全碎片数据并行 2,FSDP2) 将作为原生选项卸载.

### 重计算成本模型 (重计算成本模型)

在`L`层中每一个`k`层设置简单检查点,每步FLOPs为:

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

选择性检查点只重算注意力内核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核核

```
flops_recompute_selective = L * f_attention ~= L * f_layer * 0.15
overhead_selective = (3 + 0.15) / 3 - 1 = 0.05 = 5%
```

### 内存节省模型 (记忆储蓄模型)

每层激活量为`A`,我知道.`L`层总激活内存为`L * A`,我知道.

全量检查点(分段大小 1) 仅保存 `L * input_volume`标准变压器 约为`L * 1/10 A`节省约`9 * L * A * 1/10`,我知道.

每个`k`层一个检查点:保存 `L/k * A`加入当前活动段内`k-1`层的激活.

当 当`k = sqrt(L)`存储和重计算成本都随着`sqrt(L)`缩放是各层成本相同时的最佳权衡.

### 何时不做检查点 (当不到检查点)

- 已经在执行流水线阶段的内层,它们无论如何都必须完成.
- 如果首尾层主导阶段计算,则不对其做检查点;变压器中较少见.
- 已使用 FlashAttention 的注意力内核── Flash 已快速重算软max,额外层次检查点新增收益很少──

### 实现模式(实施模式)

1. **函数包装（Function Wrapper）：**用`torch.utils.checkpoint.checkpoint(fn, input)`包装分段──PyTorch 只保存`input`其他内容则反向重算.

2. **装饰器方式（Decorator-Based）：**标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标标 标标标标 标标 标标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 

3. **手动显式重算（Manual Explicit Recompute）：**自编写反向传播,调用自定义 `recompute_forward`保存的输入重复前向.

包装器是标准的常用法.

### 与TP/PP/FP8 的交互(与TP/PP/FP8 的交互)

- **张量并行（Tensor Parallelism，TP）：**重算时检查点输入必须收集或重新分散,需要处理通信成本.
- **流水线并行（Pipeline Parallelism，PP）：**通常对各流水线阶段的前向设置检查点,让逆序微批次使用激活内存.
- **FP8 重计算（FP8 Recompute）：**重算期间更新的历史必须与原始前向一致,否则FP8将缩放漂移.

```figure
activation-recompute
```

## 动手实现(建立它)

### 步骤 1:分段玩具模型(步骤 1: 一个玩具模型与细节)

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

### 步骤2:需要全部激活的朴素反向(步骤2: 无明反向需要所有激活)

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

### 步骤3:每一个检查点的内存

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

### 步骤 4:成本模型(步骤 4:成本模型)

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

### 步骤 5:内存估算器(步骤 5: 记忆估计器)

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

### 步骤 6:最佳分段大小(步骤 6:最佳段子大小)

```python
def optimal_segment(n_layers):
    return int(round(np.sqrt(n_layers)))
```

### 步骤 7:选择性检查点决策(步骤 7:选择性检查点决策)

```python
def should_recompute(layer_type, activation_bytes, recompute_flops_ratio):
    if layer_type == "attention" and activation_bytes > 100 * 1e6:
        return True
    if layer_type == "ffn" and activation_bytes > 500 * 1e6:
        return recompute_flops_ratio < 0.1
    return False
```

## 使用方法 (使用它)

- **torch.utils.checkpoint**其他:`from torch.utils.checkpoint import checkpoint`包装函数,只保存输入,反向时重算
- **Megatron-Core 激活重计算（Activation Recomputation）**支持`selective`,我知道.`full`,我知道.`block`模式,是2024年起前沿训练的标准选项.
- **FSDP2 卸载（Offload）**其他:`module.to_empty(device="cpu")`配合FSDP2 的`offload_policy`现在,我们将把分片激活到CPU,而不是重算.
- **DeepSpeed ZeRO-Offload**系统的状态和动态下载到CPU,补充检查点策略.

## 交付成果(发送它)

本课产出发 `outputs/prompt-activation-recompute-policy.md`提示词接收模型配置 (层数,隐藏维度,序列长度,批量) 和可用的GPU内存,输出逐层重计算策略 (无/选择性/完全/放电) 👇

## 练习(练习)

1. 验证正确性――比较`model_forward`其他`model_backward`与 `model_forward_checkpointed`其他`model_backward_checkpointed`参数梯度必须在机器精度范围内相同.

2. 将分段大小`k`从 1 扫描到`L`绘制FLOP 开销和内存曲线,找出拐点.

3. 实现选择性检查点:保存注意力模块输入,但不保存中间量――对 seq=8192 的32层模型,测量对整层检查点的 FLOP 开销――

4. 增加卸载――将分段输入保存到模拟的CPU缓冲区(独立列表)――按字节/时间测量PCIe 带宽,找到卸载与重量的亏平衡点

5. 对真实PyTorch变压器 开启和关闭`torch.utils.checkpoint`通过.`torch.cuda.max_memory_allocated`测内存,同时测每步时间.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Chen 等人，2016：以次线性内存成本训练深度网络](https://arxiv.org/abs/1604.06174)官方提出梯度检查点的原始论文
- [Korthikanti 等人，2022：减少大型 Transformer 模型的激活重计算](https://arxiv.org/abs/2205.05198)选择性重计算及形式化成本分析
- [Pudipeddi 等人，2020：使用新执行算法以恒定内存训练大型神经网络](https://arxiv.org/abs/2002.05645)通过反向模式重新物化实现恒定内存的替代方案.
- [Ren 等人，2021：ZeRO-Offload，让十亿级模型训练普及](https://arxiv.org/abs/2101.06840)起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起
- [PyTorch torch.utils.checkpoint 文档](https://pytorch.org/docs/stable/checkpoint.html)应用程序接口:标准应用程序接口:API)
- [Megatron Bridge 激活重计算文档](https://docs.nvidia.com/nemo/megatron-bridge/latest/training/activation-recomputation.html)-- 选择性、全量和分块模式――
