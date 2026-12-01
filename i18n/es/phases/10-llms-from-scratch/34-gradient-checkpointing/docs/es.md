# 梯度检查点与激活重计算 (Controle de puntos de control y recomputación de activación de gradientes)

> En el proceso de la distribución de datos, el número de datos de la base de datos de datos de la base de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de

**Type:** Build
**Languages:** Python (with numpy, optional torch)
**Prerequisites:** 阶段 10 第 04 课（预训练 Mini-GPT）、阶段 10 第 05 课（扩展与分布式）
**Time:** 约 70 分钟

## 问题(El problema)

训练 Transformer 时, cada nivel se conserva en contra de la demanda de la dirección de las operaciones de entrada:`d`、序列长度 `L`、 cantidad `B`De las capas, de las capas`12 * B * L * d`个浮点数── es el número de puntos

En el`d=8192, L=8192, B=1`时, aproximadamente 8.05 亿(805M) 个值,BF16 下每层约1.6 GB,64 层模型激活约103 GB──这还没有乘微批量大小,没有加关注软max 中间量(每头`L^2`), tampoco se tiene en cuenta la cantidad de partes de la misma.

El estado de la máquina de optimización puede alcanzar los 80 GB, pero la activación hace que el volumen total sea superior.

朴素检查点每步增加约33% 前向FLOPs──若采用Korthikanti等人的智能选择进行选择性检查点(Selective Checkpointing), puede ser inferior al 5% de FLOP 开销节省 5 倍内存──配合FP8 矩阵乘法、FSDP 卸载和专家并行 MoE, esto es especialmente importante:内存和费的计算都不起负担浪浪──

## 概念(El concepto)

### Reverso hacia la necesidad real de qué

`output = layer(input)` En contra de la necesidad`grad_input`Y `grad_params`, calcular las necesidades:

- `input`, línea de la capa con el cálculo `grad_params = input.T @ grad_output`¿Qué es eso?
- 部分激活导数中量,ReLU/GELU/softmax 的导数取决于激活值──

Antes de que se realice una búsqueda automática de la imagen, se puede ver el gráfico de Autograd.`tensor.retain_grad()`, así como cada operación que necesita entrada, todos se reservarán los referentes.

### 朴素全量检查点 (Návio en el punto de control completo)

La red se deshacerá`N`段──前向只保存各段的*输入*──反向需要中间量时,重新运行该段前向,将中间量重新物化(Rematerialization),再求导──

Por ejemplo: 32 niveles Transformer se divide en 32 niveles, cada uno de ellos 1 nivel.

- En el caso de los grupos de la población, el número de personas que viven en el área de la población es de 32 millones.
- 额外计算: por cada tramo más una vez hacia adelante, el total de los FLOP hacia adelante aumentó aproximadamente un 33%; debido a que el inversor es hacia adelante dos veces, el entrenamiento completo pasó de 1 + 2 = 3 unidades a 1 + 1 + 2 = 4 unidades。

Este es el método original de Chen 等人 2016:`sqrt(L)`Un punto de control, equilibrio entre la memoria y el cálculo.$L=64$时为8 个检查点.

### 选择性检查点(Punto de control selectivo,Korthikanti 2022)

Los costos de activación son diferentes.`B*L*L*heads`, con secuencia de longitud* segunda* crecimiento;FFN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                `B*L*4d`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , y , , , , , , , , , , , , , , , , y , , , , , , , , , , , ,

选择性检查点保留存储便宜的激活,如线性投影、残差,只重算存储昂贵的注意力激活──只支付少量重算 FLOPs,就能省下$O(L^2)$¿Qué es eso?

Megatron-Core se llevará a cabo para la selección de la activación de la carga de cálculo.

### 卸载(Offload)

El método de cálculo pesado es: entre el frente y el reverso, enviar la activación al procesador central (CPU) en memoria. Requiere PCIe 带宽,空带宽 en relación con el costo de reubicación.

完全分片数据并行第二版(Full Sharded Data Parallel 2,FSDP2) se descargará como un proyecto original── Cuando la GPU recibe un límite de memoria、CPU-GPU 传输 todavía tiene un volumen, descargará muy eficaz──

### 重计算成本模型 (modelo de costo de recomputo)

En el`L`层中每 `k`层设置朴素检查点, cada paso FLOPs 为:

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

选择性检查点只重算注意力内核 (en inglés)

```
flops_recompute_selective = L * f_attention ~= L * f_layer * 0.15
overhead_selective = (3 + 0.15) / 3 - 1 = 0.05 = 5%
```

### 内存节省模型(Modelo de ahorro de memoria)

Cada nivel de activación`A`¿Qué es eso?`L`层总激活内存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `L * A`¿Qué es eso?

¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡`L * input_volume`, Standard Transformer 约为 `L * 1/10 A`, el gobierno`9 * L * A * 1/10`¿Qué es eso?

Cada uno`k`层一个检查点: guardar `L/k * A`,加上当前活动段内 `k-1`La actividad de la capa.

Cuando`k = sqrt(L)`, memoria y el costo de cálculo`sqrt(L)`缩放, es el mejor peso de los diferentes niveles de costos en simultáneo.

### 何时不做检查点 (cuando no a un punto de control)

- en el nivel más interno de la fase de flujo de agua de ejecución, en cualquier caso, deben completarse
- Si la primera etapa de la fase dominante calcula, entonces no se hace un punto de control;
- 已使用 FlashAttention的注意力内核──Flash 已快速重算软max,额外层级检查点新增收益很少──

### 实现模式(Putrones de implementación)

1. **函数包装（Function Wrapper）：**¿ Qué ?`torch.utils.checkpoint.checkpoint(fn, input)`包装分段──PyTorch sólo conservar `input`, el resto está en contraposición.

2. **装饰器方式（Decorator-Based）：**Marcar las capas para que puedan ser inspeccionadas, y el entrenador decidir qué partes deben empacarse en la configuración.

3. **手动显式重算（Manual Explicit Recompute）：**Auto-editar y escribir`recompute_forward`, usando el almacenamiento de la entrada

El resultado de las funciones es el mismo, el empaquetador es el uso habitual estándar.

### Las interacciones con el TP / PP / FP8

- **张量并行（Tensor Parallelism，TP）：**El tiempo de recomposición de los puntos de control de entrada debe recogerse o redistribuirse, y debe tratarse el coste de la comunicación.
- **流水线并行（Pipeline Parallelism，PP）：**Normalmente, los puntos de control de los pasos de cada flujo de agua se ponen en marcha, permitiendo que los pasos de los pasos de los pasos de control de los flujos de agua se vuelvan a utilizar.
- **FP8 重计算（FP8 Recompute）：**El período de cálculo de actualización de la historia debe estar en consonancia con el anterior, de lo contrario el P8 se aclarará.

```figure
activation-recompute
```

## 动手实现(Construirlo)

### 步骤 1:分段玩具模型(Pase 1: Un modelo de juguete con segmentos)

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

### Paso 2: Necesita toda la activación de la simple reversación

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

### Paso 3: Cada uno de los puntos de control de la memoria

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

### 步骤 4: costo modelo(Pase 4: Modelo de costo)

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

### 步骤 5:内存估算器(Pase 5: Estimador de memoria)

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

### 步骤 6: el mejor分段大小(Pase 6: tamaño óptimo del segmento)

```python
def optimal_segment(n_layers):
    return int(round(np.sqrt(n_layers)))
```

### 步骤 7: seleccionar puntos de control (selective checkpoint decision)

```python
def should_recompute(layer_type, activation_bytes, recompute_flops_ratio):
    if layer_type == "attention" and activation_bytes > 100 * 1e6:
        return True
    if layer_type == "ffn" and activation_bytes > 500 * 1e6:
        return recompute_flops_ratio < 0.1
    return False
```

## Usar el método

- **torch.utils.checkpoint**¿Qué es esto ?`from torch.utils.checkpoint import checkpoint`,PyTorch's Standard Packaging Machine──Función de Packaging, sólo guardar la entrada, inverso tiempo de carga──
- **Megatron-Core 激活重计算（Activation Recomputation）**: apoyo `selective`¿Qué es esto?`full`¿Qué es esto?`block`模式, es el estándar de entrenamiento de la vanguardia de 2024
- **FSDP2 卸载（Offload）**¿Qué es esto ?`module.to_empty(device="cpu")`配合 de la FSDP2 `offload_policy`, activará los fragmentos de la CPU, y no volverá a calcular.
- **DeepSpeed ZeRO-Offload**:将优化器状态和激活卸载到CPU,补充检查点策略──

## 交付成果(Envío)

本课产 出  `outputs/prompt-activation-recompute-policy.md`,提示词接收模型配置(层数、隐藏维度、序列长度、批量) y GPU内存 disponible,输出逐层重计算策略(no / selectivo / completo / descargado)。

## 练习(Ejercicios)

1. 验证正确性── Comparación `model_forward`¿ Qué es eso ?`model_backward`(完整激活) con `model_forward_checkpointed`¿ Qué es eso ?`model_backward_checkpointed`(分段) ◊ Los elementos de la escala deben ser iguales en el rango de precisión del aparato.

2. Se dividirá en grandes`k`Desde 1 扫描 hasta `L`, dibujar FLOP 开销和内存曲线, encontrar puntos de recuerdo

3. 实现选择性检查点:保存注意力模块输入,但不保存中间量──对 seq=8192 de 32 niveles de modelo, la medición en relación con el FLOP de todo el nivel de control──

4. 增加卸载──将分段输入保存到模拟的CPU 缓冲区(独立列表)──按字节/时间测量PCIe 带宽, encontrar el punto de equilibrio de la carga y el peso

5. Para el verdadero transformador PyTorch .`torch.utils.checkpoint`Hacer pruebas de base.`torch.cuda.max_memory_allocated`测内存, simultáneamente 测每步时间──

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Chen 等人，2016：以次线性内存成本训练深度网络](https://arxiv.org/abs/1604.06174)El proyecto de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley.
- [Korthikanti 等人，2022：减少大型 Transformer 模型的激活重计算](https://arxiv.org/abs/2205.05198)El análisis de costes y la evaluación de los costes
- [Pudipeddi 等人，2020：使用新执行算法以恒定内存训练大型神经网络](https://arxiv.org/abs/2002.05645)Por medio de un modelo re-re-materializado, se logra un sistema de sustitución de la memoria permanente.
- [Ren 等人，2021：ZeRO-Offload，让十亿级模型训练普及](https://arxiv.org/abs/2101.06840)El proyecto de ley de la Unión Europea se ha desarrollado en el marco de la aplicación de la ley de la Unión Europea.
- [PyTorch torch.utils.checkpoint 文档](https://pytorch.org/docs/stable/checkpoint.html): standar aplikasi程序接口(Interfaz de programación de aplicaciones,API)
- [Megatron Bridge 激活重计算文档](https://docs.nvidia.com/nemo/megatron-bridge/latest/training/activation-recomputation.html)-- 选择性、全量和分块模式──
