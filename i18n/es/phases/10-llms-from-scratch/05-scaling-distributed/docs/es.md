# 扩展规模:分布式训练、FSDP、DeepSpeed(Escalado: Entrenamiento distribuido, FSDP, DeepSpeed)

> 124M 模型能在单张 GPU上训练――现在试试70亿参数:模型装不进显存,数据在单机上需要运行数周――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 04 课（预训练迷你 GPT）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- Utiliza PyTorch distribuido y distribuido de datos paralela, DDP) para realizar el entrenamiento de datos para la distribución de datos, en múltiples GPUs 间同步梯度
- Para determinar la escala del modelo calcular el peso, el estado del optimizador, la escala, el presupuesto de memoria activa, determinar los requisitos mínimos de hardware
- 配置全分片数据并行(Full Sharded Data Parallel, FSDP) o DeepSpeed 零冗余优化器(Zero Redundancy Optimizer, ZeRO) en la fase de la configuración, el modelo se dividirá en varios GPUs, con capacidad para superar un modelo de memoria de memoria

## 问题(El problema)

Un modelo de parámetros 7B utiliza 16 bits de floating point,FP16), sólo el peso se necesita 14 GB. Adam  optimizador para cada parámetros extraconseguir dos estados, es decir, una etapa ∙ 2 etapa estimación, también se necesita 28 GB.

Una NVIDIA A100 tiene 80 GB de almacenamiento.

80GB  ya se han utilizado 56GB, sólo quedan 24GB 存活(Activaciones), es decir, el cálculo de transmisión tiene que ser mantenido hasta el valor medio de transmisión.

Reprobar 70B 参数──FP16 权重就有140GB,单卡放不下──仅存权重就至少需要2张 A100,2 x 80GB = 160GB──加上优化器状态和梯度,需要更多:至少3张以上,实际根据分片策略往往需要8-16张──

Llama 3 405B en 16,384 张 NVIDIA H100 上训练, estimado cálculo costo de 1 mil millones de dólares.

Este curso presenta cuatro estrategias para hacer posible el entrenamiento a gran escala: datos conjuntos, cantidades conjuntas, flujos conjuntos y piezas de datos conjuntas. Antes de abordar el marco de entrenamiento distribuido, primero utilizarás Python puro para imitar los esquemas y entender su mecanismo.

## 概念(El concepto)

### ¿Por qué se necesita distribución?

Estas son las cuentas de memoria del modelo real, cada número es calculado, no una estimación.

| 模型 | 参数量 | 权重（FP16） | Adam 状态 | 梯度（FP16） | 总计，不含激活 |
|-------|--------|----------------|-------------|------------------|----------------------|
| GPT-2 Small | 124M | 248 MB | 992 MB | 248 MB | 1.5 GB |
| Llama 3 8B | 8B | 16 GB | 64 GB | 16 GB | 96 GB |
| Llama 3 70B | 70B | 140 GB | 560 GB | 140 GB | 840 GB |
| Llama 3 405B | 405B | 810 GB | 3,240 GB | 810 GB | 4,860 GB |

Adán  estado Esta columna sólo es grande.

单张H100 有80GB──Llama 3 405B 至少需要61张H100 才能存下权重、优化器和梯度,加上激活还会更多──Meta 使用 16,384张GPU,不是因为想用,而是因为必须用──

### 数据并行(Paralelismo de datos)

Esta es la estrategia distribuida más simple. Se copiará el modelo completo a N 张 GPU, cada entrenamiento de los lotes se divide en N 份. Cada GPU se ejecuta hacia adelante y hacia atrás en su propia pieza de datos, luego se median los niveles de todas las GPU.

**优点：**吞吐量线性扩展──N 张 GPU Cada paso procesar N 倍数据, comunicación sólo se limita a la media de la gradiente, puede superponerse con el cálculo──

**缺点：**Cada GPU conserva el modelo completo, el estado y la escala del optimizador.

**计算：**Éficaz lote de tamaño = por_gpu_batch_size x N⋅N=64 张 GPU、单卡批大小 16 时,有效批大小为 1,024。Llama 3 Cada paso有效批大小为 1600万词元。

```mermaid
graph TD
    subgraph DataParallel["数据并行（N=4 张 GPU）"]
        B["完整批次\n(1024 个样本)"] --> S["拆分"]
        S --> G1["GPU 1\n完整模型副本\n256 个样本"]
        S --> G2["GPU 2\n完整模型副本\n256 个样本"]
        S --> G3["GPU 3\n完整模型副本\n256 个样本"]
        S --> G4["GPU 4\n完整模型副本\n256 个样本"]
        G1 --> AR["全归约（AllReduce）\n平均梯度"]
        G2 --> AR
        G3 --> AR
        G4 --> AR
        AR --> U["更新\n（所有 GPU 相同）"]
    end

    style B fill:#1a1a2e,stroke:#e94560,color:#fff
    style G1 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G2 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G3 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G4 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style AR fill:#1a1a2e,stroke:#51cf66,color:#fff
    style U fill:#1a1a2e,stroke:#51cf66,color:#fff
```

### 张量并行(Paralelo tensor)

Se divide una sola capa en varias GPUs.

Por ejemplo, la carga de la matriz de la forma anterior (8192, 8192) es de 4 路张量并行时, cada GPU 保存 (8192, 2048) 分片, se introduzca en su propio segmento y obtiene un resultado parcial, re-pasa por todo归约 (reducir) o todo recoger (reunir) 合并, formar un total salida (output).

**优点：**降低单卡模型权重内存──70B 模型拆分到8张 GPU,每卡保存约8.75B 参数权重──

**缺点：**Cada nivel requiere una GPU rápida 间通信, cada matriz multiplicada por tiempo, el total de la red de conexión aumenta el retraso.

**实际应用：**Megatron-LM 开创张量并行──Llama 3 405B en cada nodo utiliza 8 路张量并行──

### 流水线并行(Paralelo de la tubería)

按层拆分模型──GPU 1 运行第1-8层,GPU 2 运行第9-16层,GPU 3 运行第17-24层,GPU 4 运行第25-32层──数据沿流水线流动:GPU 1 计算自己的层并把激活发发送给 GPU 2,GPU 2 计算后发送给 GPU 3,依次类推──

**优点：**La GPU 间通信 es muy pequeña, sólo transmite la activación de la línea de borde, en comparación con la escalada o el poder es importante mucho más.

**缺点：**流水线气泡 (流水线气泡) 烟台泡) ⋅GPU 4 计算微批次 (微批次) ⋅Micro-batch) 1 ⋅GPU 1、2、3 已完成各自部分,处于空;反向传播时顺序反过来──简单流水线有N 个阶段时,GPU 率只有1/N──

**GPipe 和 PipeDream**通过把批次分成微批次解决气泡问题――GPU 1 完成微批次 1 的前向后立即开始微批次 2,使各流水线阶段计算重叠――有M个微批次、N个阶段时,气泡比例降至 (N-1) /M──M=16、N=4 时,空比例为3/16 = 18.75%――

### Full split (FSDP: Datos totalmente fragmentados paralelamente)

FSDP combina la expansibilidad de la paralelismo de datos con la eficiencia de memoria de las piezas. Por cada GPU no se conserva el modelo completo, sino solo 1/N del estado de los parámetros, gradientes y optimizadores.

Cada nivel de la FPSD  ejecutar**全收集（All-gather）**, desde todas las GPU  recoger los parámetros completos hasta cada GPU en la memoria内存中──前向结束后,丢弃非本地参数──反向时再次全收藏,重建参数以计算梯度;反向结束后执行**归约散发（Reduce-scatter）**, por la escala, por la escala, por la escala, por la escala.

**70B 模型在 8 张 GPU 上的计算：**

| 组件 | 不使用 FSDP | 使用 FSDP |
|-----------|-------------|-----------|
| 权重（FP16） | 每卡 140 GB | 每卡 17.5 GB |
| Adam 状态（FP32） | 每卡 560 GB | 每卡 70 GB |
| 梯度（FP16） | 每卡 140 GB | 每卡 17.5 GB |
| **总计** | **每卡 840 GB** | **每卡 105 GB** |

No se puede colocar un solo chip de 80 GB de GPU en el modelo de 70B. 8 de cada uno de ellos se pueden colocar en un solo chip de 80 GB de GPU.

Porque antes de cada capa se recolecta todo, el costo de la comunicación es más alto que el de los datos comunes.

```mermaid
graph TD
    subgraph FSDP["全分片数据并行（FSDP，4 张 GPU）"]
        direction TB
        S["模型：4 层，已分片"]

        subgraph GPU1["GPU 1"]
            G1S["分片：1/4 参数\n1/4 优化器状态\n1/4 梯度"]
        end
        subgraph GPU2["GPU 2"]
            G2S["分片：1/4 参数\n1/4 优化器状态\n1/4 梯度"]
        end
        subgraph GPU3["GPU 3"]
            G3S["分片：1/4 参数\n1/4 优化器状态\n1/4 梯度"]
        end
        subgraph GPU4["GPU 4"]
            G4S["分片：1/4 参数\n1/4 优化器状态\n1/4 梯度"]
        end

        AG["全收集（All-Gather）\n（重建完整参数\n在每层之前）"]
        FW["前向传播\n（临时保存完整参数）"]
        RS["归约散发（Reduce-Scatter）\n（分发梯度分片\n在反向传播之后）"]

        S --> GPU1
        S --> GPU2
        S --> GPU3
        S --> GPU4
        GPU1 --> AG
        GPU2 --> AG
        GPU3 --> AG
        GPU4 --> AG
        AG --> FW
        FW --> RS
    end

    style G1S fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G2S fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G3S fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G4S fill:#1a1a2e,stroke:#0f3460,color:#fff
    style AG fill:#1a1a2e,stroke:#e94560,color:#fff
    style FW fill:#1a1a2e,stroke:#51cf66,color:#fff
    style RS fill:#1a1a2e,stroke:#e94560,color:#fff
```

### Profundidad de la velocidad

ZeRO de DeepSpeed, es decir, Zero Redundancy Optimizer, es similar al FSDP en concepto, pero desarrollado por Microsoft independientemente.

| 阶段 | 分片内容 | 内存节省 | 通信 |
|-------|--------|---------------|---------------|
| ZeRO-1 | 仅优化器状态 | 约缩小 4 倍 | 与数据并行相同 |
| ZeRO-2 | 再加梯度 | 约缩小 8 倍 | 稍多 |
| ZeRO-3 | 再加参数 | 约缩小 N 倍，N 张 GPU | 每层全收集 |

ZeRO-3 等价于 FSDP,名称不同,机制相同. Después del concepto de verificación de la velocidad profunda, PyTorch se unió a la FSDP original para implementarla.

DeepSpeed también introdujo ZeRO-Offload, que optimizará el estado de descarga del dispositivo a un CPU con una capacidad más grande, así como ZeRO-Infinity, que descarga a un SSD NVMe.

### 混合精度训练(Trenamiento de precisión mixta)

现代训练同时使用多种浮点格式:

- **前向传播：**FP16 o cerebro浮点格式(Brain Float 16,BF16),均为16位──内存为FP32的一半,张量核心(Tensor core)
- **主权重（Master weights）：**FP32,32 位──由优化器维护,保证权重更新的数值精度──
- **损失缩放（Loss scaling）：**El inversor de la pérdida multiplicará a grandes números constantes, evitando que el FP16 se descienda a cero; el optimizador de los pasos de la primera división a la misma cantidad constantes.

BF16 tiene el mismo índice de rango, media de 8 puntos, pero la precisión disminuye, el número final es de 7 puntos, FP32 es de 23 puntos. Debido a que puede expresarse el mismo rango de valor, muy poco necesita pérdida reducida.

El procesador de volumen de Google (Tensor Processing Unit, TPU) utilizaba el BF16 (BF16), NVIDIA A100, H100, y también el FP16 y BF16 (BF16).

**7B 模型的内存比较：**

| 精度 | 权重 | 优化器 | 梯度 | 总计 |
|-----------|---------|-----------|-----------|-------|
| 全部 FP32 | 28 GB | 56 GB | 28 GB | 112 GB |
| 混合精度，BF16 + FP32 主权重 | 14 GB | 56 GB | 14 GB | 84 GB |

混合精度为这个模型节省28GB──不管如何,优化器状态仍然是FP32,它占据大部分内存──

### Megatron-LM 与三维并行(Megatron-LM y el paralelismo 3D)

El entrenamiento de verdadera escala se combina con tres clases:

- En el punto de entre**数据并行**, amplificar
- En el punto de uso**张量并行**, deshacer la capa a 8 张 GPU
- En el punto de entre el uso**流水线并行**, separar las capas en diferentes máquinas

Llama 3 405B en 16,384 张 H100
- 节点内 8 路张量并行, por节点 8 张 GPU
- 节点间 16 路流水线并行,16 个流水线阶段
- 余余维度上 128 路数据并行,16,384 / 8 / 16 = 128

Esta forma de tres dimensiones de descomposición, 8 x 16 x 128 = 16,384, hace que el entrenamiento pueda extenderse a miles de GPUs.

DeepSeek V3  adopta diferentes métodos ⋅ su arquitectura especializada mezcla cada palabra sólo activa 671B 参数中的 37B ⋅ por lo tanto cada GPU sólo necesita calcular los parámetros activos,并保存相应激活── ellos usan 2,048 张 H800 训练,不到 Meta GPU 数的1/8,成本为$5.6M，Meta 则估计为 $100M:

```mermaid
graph TD
    subgraph ThreeD["三维并行（Llama 3 405B）"]
        direction TB
        subgraph DP["数据并行（128 路）\n把批次拆到 128 组"]
            subgraph PP["流水线并行（16 路）\n把层拆到 16 个阶段"]
                subgraph TP["张量并行（8 路）\n把每层拆到 8 张 GPU"]
                    G1["GPU 1\n第 1-N 层的切片"]
                    G2["GPU 2\n第 1-N 层的切片"]
                    G8["GPU 8\n第 1-N 层的切片"]
                end
            end
        end
    end

    N1["总计： 8 x 16 x 128 = 16,384 GPUs"]

    style G1 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G2 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G8 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style N1 fill:#1a1a2e,stroke:#e94560,color:#fff
```

```figure
paged-kv-cache
```

## 动手实现(Construirlo)

### 步骤 1:模拟数据并行(Pase 1: Simulación de la paralelismo de datos)

Para hacer esto, se debe hacer una reducción de la carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de

```python
import numpy as np

def simulate_data_parallelism(data, num_gpus, model_fn):
    batch_size = len(data)
    shard_size = batch_size // num_gpus
    remainder = batch_size % num_gpus

    gpu_losses = []
    gpu_gradients = []

    offset = 0
    for gpu_id in range(num_gpus):
        extra = 1 if gpu_id < remainder else 0
        shard = data[offset:offset + shard_size + extra]
        offset += shard_size + extra

        loss, grad = model_fn(shard)
        gpu_losses.append(loss)
        gpu_gradients.append(grad)

    avg_loss = np.mean(gpu_losses)
    avg_gradient = np.mean(gpu_gradients, axis=0)

    return avg_loss, avg_gradient
```

La información que se transmite a los vecinos es de 1/N 梯度, de otro vecino recibe 1/N, a través de N-1 步骤, cada uno de ellos obtiene una media completa x¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

### 步骤 2:模拟张量并行(Pase 2: Simula el paralelismo de la tensión)

Para que el peso de la matriz se descompone en varias GPU, cada uno ejecuta la matriz multiplicada, reajunta y reúne los resultados.

```python
def simulate_tensor_parallelism(input_data, weight_matrix, num_gpus):
    d_in, d_out = weight_matrix.shape
    assert d_out % num_gpus == 0, f"d_out {d_out} not divisible by num_gpus {num_gpus}"
    shard_size = d_out // num_gpus

    partial_results = []
    for gpu_id in range(num_gpus):
        start = gpu_id * shard_size
        end = start + shard_size
        weight_shard = weight_matrix[:, start:end]

        partial = input_data @ weight_shard
        partial_results.append(partial)

    full_output = np.concatenate(partial_results, axis=-1)

    direct_output = input_data @ weight_matrix
    error = np.abs(full_output - direct_output).max()

    return full_output, error
```

误差应恰好为零,或在机器精度 (机器精度) 机器精度 (机器精度) 机器精度 (机器精度) 机量并行在数学上是精确的,结果与单卡完整矩阵乘法相同. 误差应恰好为零,或在机器精度 (机器精度) 机器精度 (机器精度) 机量并行在数学上是精确的,结果与单卡完整矩阵乘法相同.

列并行(Columna-paralelo) Layer lineal separación de salida dimensiones,合并时拼接;行并行(Row-parallel) separación de entrada dimensiones,合并时求和。Transformer 前网络的第一升维线性层用列并行,第二降维层用行并行,从而避免两层之间全归约──

### 步骤 3:模拟流水线并行(Pase 3: Simula el paralelismo de la tubería)

Desmantelar el modelo en GPU virtual, mostrando el problema de la burbuja en el cálculo de la fase posterior.

```python
def simulate_pipeline_parallelism(num_layers, num_stages, num_microbatches):
    layers_per_stage = num_layers // num_stages

    timeline = {}
    clock = 0

    for mb in range(num_microbatches):
        for stage in range(num_stages):
            start_time = max(
                timeline.get((stage, mb - 1, "fwd"), (0, 0))[1] if mb > 0 else 0,
                timeline.get((stage - 1, mb, "fwd"), (0, 0))[1] if stage > 0 else 0,
            )
            end_time = start_time + layers_per_stage
            timeline[(stage, mb, "fwd")] = (start_time, end_time)

    last_fwd_end = max(v[1] for v in timeline.values())

    for mb in range(num_microbatches - 1, -1, -1):
        for stage in range(num_stages - 1, -1, -1):
            deps = [last_fwd_end]
            if mb < num_microbatches - 1 and (stage, mb + 1, "bwd") in timeline:
                deps.append(timeline[(stage, mb + 1, "bwd")][1])
            if stage < num_stages - 1 and (stage + 1, mb, "bwd") in timeline:
                deps.append(timeline[(stage + 1, mb, "bwd")][1])
            start_time = max(deps)
            end_time = start_time + layers_per_stage
            timeline[(stage, mb, "bwd")] = (start_time, end_time)

    total_time = max(v[1] for v in timeline.values())
    compute_time = num_microbatches * num_stages * layers_per_stage * 2
    bubble_fraction = 1.0 - compute_time / (total_time * num_stages)

    return timeline, total_time, bubble_fraction
```

4 fases ∙ 1 micro-grupo de tiempo, la proporción de burbujas es del 75%, en cualquier momento de cuatro cv ∙ 16 micro-grupo de tiempo se reduce a aproximadamente el 19% ∙ Eliminar el precio de la burbuja es memoria: debe conservar al mismo tiempo todos los micro-grupo de activación en el camino ∙

### 步骤 4:内存计算器(Pase 4: Calculador de memoria)

精确计算训练 de cualquier tamaño de modelo de la necesidad de memoria.

```python
def memory_calculator(
    params_billions,
    precision_bytes=2,
    optimizer="adam",
    num_gpus=1,
    sharding="none",
    sequence_length=2048,
    batch_size_per_gpu=1,
    hidden_dim=None,
    num_layers=None,
):
    params = params_billions * 1e9

    weight_memory = params * precision_bytes

    if optimizer == "adam":
        optimizer_memory = params * 4 * 2
    elif optimizer == "sgd":
        optimizer_memory = params * 4
    else:
        optimizer_memory = 0

    gradient_memory = params * precision_bytes

    total_no_activation = weight_memory + optimizer_memory + gradient_memory

    if hidden_dim and num_layers:
        activation_per_layer = (
            sequence_length * batch_size_per_gpu * hidden_dim * precision_bytes * 4
        )
        activation_memory = activation_per_layer * num_layers
    else:
        activation_memory = params * precision_bytes * 0.5

    if sharding == "fsdp" or sharding == "zero3":
        weight_memory /= num_gpus
        optimizer_memory /= num_gpus
        gradient_memory /= num_gpus
    elif sharding == "zero2":
        optimizer_memory /= num_gpus
        gradient_memory /= num_gpus
    elif sharding == "zero1":
        optimizer_memory /= num_gpus

    per_gpu_total = weight_memory + optimizer_memory + gradient_memory + activation_memory

    return {
        "params_billions": params_billions,
        "weights_gb": weight_memory / 1e9,
        "optimizer_gb": optimizer_memory / 1e9,
        "gradients_gb": gradient_memory / 1e9,
        "activations_gb": activation_memory / 1e9,
        "per_gpu_total_gb": per_gpu_total / 1e9,
        "total_across_gpus_gb": per_gpu_total * num_gpus / 1e9,
        "fits_on_80gb": per_gpu_total / 1e9 <= 80,
        "num_gpus": num_gpus,
        "sharding": sharding,
    }
```

Este calculador responde a todas las preguntas de los ingenieros: ¿Cuánto GPU necesito? ¿Cuánto GPU necesito? ¿Cuánto GPU necesito? ¿Cuánto GPU necesito? ¿Cuánto tiempo necesito para usar?

### 步骤 5:混合精度模拟(Pase 5: Simulación de precisión mixta)

Comparar el uso de memoria de FP32、FP16 y el entrenamiento de precisión mixta.

```python
def mixed_precision_comparison(params_billions):
    params = params_billions * 1e9

    fp32_weights = params * 4
    fp32_optimizer = params * 4 * 2
    fp32_gradients = params * 4
    fp32_total = fp32_weights + fp32_optimizer + fp32_gradients

    fp16_weights = params * 2
    fp16_master = params * 4
    fp16_optimizer = params * 4 * 2
    fp16_gradients = params * 2
    fp16_total = fp16_weights + fp16_master + fp16_optimizer + fp16_gradients

    mixed_weights = params * 2
    mixed_optimizer = params * 4 * 2
    mixed_gradients = params * 2
    mixed_total = mixed_weights + mixed_optimizer + mixed_gradients

    return {
        "fp32_total_gb": fp32_total / 1e9,
        "fp16_with_master_gb": fp16_total / 1e9,
        "mixed_bf16_gb": mixed_total / 1e9,
        "savings_vs_fp32": 1 - mixed_total / fp32_total,
    }
```

La mayoría de las personas más sorprendentes es que la precisión mixta no hará que la memoria se reduzca a la mitad.

## 实际应用(Use It)

### 运行全部模拟(Run Todas las simulaciones)

```python
def run_all_demos():
    print("=" * 70)
    print("DATA PARALLELISM SIMULATION")
    print("=" * 70)

    np.random.seed(42)
    data = np.random.randn(64, 32)
    weight = np.random.randn(32, 16)

    def model_fn(batch):
        output = batch @ weight
        loss = np.mean(output ** 2)
        grad = 2 * batch.T @ (batch @ weight) / len(batch)
        return loss, grad

    for n_gpus in [1, 2, 4, 8]:
        loss, grad = simulate_data_parallelism(data, n_gpus, model_fn)
        print(f"  {n_gpus} GPUs: loss={loss:.4f}, grad_norm={np.linalg.norm(grad):.4f}")

    print()
    print("=" * 70)
    print("TENSOR PARALLELISM SIMULATION")
    print("=" * 70)

    x = np.random.randn(4, 8192)
    W = np.random.randn(8192, 8192)

    for n_gpus in [1, 2, 4, 8]:
        output, error = simulate_tensor_parallelism(x, W, n_gpus)
        print(f"  {n_gpus} GPUs: output_shape={output.shape}, max_error={error:.2e}")

    print()
    print("=" * 70)
    print("PIPELINE PARALLELISM SIMULATION")
    print("=" * 70)

    for n_mb in [1, 4, 8, 16, 32]:
        _, total_t, bubble = simulate_pipeline_parallelism(32, 4, n_mb)
        print(f"  {n_mb:2d} micro-batches: total_time={total_t:4d}, bubble={bubble:.1%}")

    print()
    print("=" * 70)
    print("MEMORY CALCULATOR")
    print("=" * 70)

    configs = [
        (7, "none", 1),
        (7, "fsdp", 8),
        (70, "none", 1),
        (70, "fsdp", 8),
        (70, "fsdp", 16),
        (405, "fsdp", 64),
        (405, "fsdp", 128),
    ]

    print(f"  {'Model':>8} {'Sharding':>8} {'GPUs':>5} {'Per-GPU':>10} {'Fits 80GB':>10}")
    print("  " + "-" * 50)
    for params, shard, gpus in configs:
        result = memory_calculator(params, num_gpus=gpus, sharding=shard)
        fits = "Yes" if result["fits_on_80gb"] else "No"
        print(f"  {params:>6}B {shard:>8} {gpus:>5} {result['per_gpu_total_gb']:>8.1f}GB {fits:>10}")

    print()
    print("=" * 70)
    print("MIXED PRECISION COMPARISON")
    print("=" * 70)

    for params_b in [7, 13, 70, 405]:
        result = mixed_precision_comparison(params_b)
        print(f"  {params_b}B: FP32={result['fp32_total_gb']:.0f}GB, "
              f"Mixed BF16={result['mixed_bf16_gb']:.0f}GB, "
              f"Savings={result['savings_vs_fp32']:.0%}")
```

## 交付成果(Envío)

本课产 出  `outputs/prompt-distributed-training-planner.md` La escala de los modelos de entrada y el hardware disponible, esta parte de la propuesta (Prompt) dará un plan de entrenamiento distribuido completo: estrategia de ejecución, presupuesto de memoria, gastos de comunicación y volumen de producción previsto.

## 练习(Ejercicios)

1. 修改内存计算器,加入激活检查点──启用后,只每第 K 层保存激活,典型 K=1,表示全部重算──展示内存与计算的权衡:节省多少内存,训练慢多少?

2. 扩展流水线并行模拟,实现 PipeDream 使用 一前向一反向(One Forward, One Backward,1F1B)调度──对 4 阶段、8 微批次,与简单调度比气泡比例──1F1B 更早开始反向传播,因此峰值内存应更小──

3. 实现梯度累积 ()  Gradiente acumulación () 模拟器── no es cada pequeña parte de la fase posterior, sino que es la forma de la fase anterior de la fase posterior.

4. Construir un estimador de costes ⋅ dar un modelo determinado ∞$2/hr，H100 为 $3.50/h, así como estrategias de ejecución, estimados de costos totales de dólares.$100M，DeepSeek V3 约 $5.6M.

5. Para el cálculo de memoria, se incluye el ZeRO-Offload. Supongamos que cada nodo de CPU tenga 512 GB de memoria.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 数据并行（Data parallelism） | “每卡复制模型” | 每卡处理不同数据分片，每步后通过全归约平均梯度 |
| 张量并行（Tensor parallelism） | “把一层拆到多个 GPU” | 划分权重矩阵，每卡计算部分矩阵乘法，需要快速 NVLink 互连 |
| 流水线并行（Pipeline parallelism） | “把层拆到多个 GPU” | 每卡运行不同层组，数据通过微批次流经流水线，减少气泡 |
| 全分片数据并行（Fully Sharded Data Parallel，FSDP） | “全部分片” | 每卡保存权重、梯度、优化器状态的 1/N，计算前全收集 |
| 零冗余优化器（Zero Redundancy Optimizer，ZeRO） | “DeepSpeed 版 FSDP” | 三个阶段依次分片优化器状态、再加梯度、再加参数 |
| 全归约（All-reduce） | “跨 GPU 求平均” | 集合操作，每卡最终得到所有 GPU 输入之和或平均值，通常采用环形全归约 |
| 全收集（All-gather） | “从所有 GPU 收集” | 集合操作，每卡最终得到全部 GPU 数据的拼接，FSDP 用它重建完整参数 |
| 归约散发（Reduce-scatter） | “求和并分发” | 先归约求和，再把不同块散发到不同 GPU，FSDP 用它分片梯度 |
| 混合精度（Mixed precision） | “半精度训练” | 前向、反向采用 FP16/BF16，优化器状态采用 FP32；节省约 25% 而非 50% 内存，因为优化器占主导 |
| 流水线气泡（Pipeline bubble） | “流水线空闲时间” | GPU 等待前一阶段数据的空闲时间占比，可用更多微批次降低 |

## 延伸阅读(Lea más)

- [Rajbhandari 等，2020：《ZeRO：面向万亿参数模型训练的内存优化》](https://arxiv.org/abs/1910.02054)-- definición de tres partes de estaciones de DeepSpeed ZeRO 论文
- [Shoeybi 等，2020：《Megatron-LM：利用模型并行训练数十亿参数语言模型》](https://arxiv.org/abs/1909.08053)-- NVIDIA 面向变压器 的张量并行
- [Narayanan 等，2021：《使用 Megatron-LM 在 GPU 集群上高效训练大规模语言模型》](https://arxiv.org/abs/2104.04473)-- 结合数据、张量、流水线的三维并行
- [Zhao 等，2023：《PyTorch FSDP：扩展全分片数据并行的经验》](https://arxiv.org/abs/2304.11277)-- PyTorch 原生 FSDP 实现
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- 16,384 张 GPU  entrenamiento y tres dimensiones
- [DeepSeek-V3 技术报告](https://arxiv.org/abs/2412.19437)-- 混合专家架构 cómo reducir el coste de entrenamiento a un nivel cuantitativo
