# 键值缓存、Flash Attention与推理优化(KV Cache, Flash Attention & Inference Optimization)

> 训练是并行的,受浮点计算限制;推理是串行的,受内存限制──瓶不同,技巧也不同──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~75 分钟

## 问题(El problema)

朴素自归解码器生成                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     $N$个词元需要   个词元需要 $O(N^2)$工作量, cada paso para la completa pre重算注意力──4K 词元响应 requiere 16M veces de atención operación, la mayor parte reducción── cada estado oculto de la pre词元 una vez calculado ya está determinado, sólo necesita utilizar nuevos palabras para consultar la clave y el valor de cálculo de la pre pre pre pre pre缓存──

Además, la atención en sí misma se traslada una gran cantidad de datos. La atención estándar se materializa N×N 分数矩阵、N×d softmax 输出、N×d 最终输出,对高带宽内存, HBM) 读写过多──N≥2K 时, la atención primero recibe la limitación de la memoria, re-recibir FLOPs 限制──

两项均来自道等人的优化,将前沿推理从慢变成快:

1. **键值缓存（Key-Value Cache，KV Cache）。**保存每个前词元的 K、V向量──新词元注意只需要一个查询对缓存键计算,每生成步骤从 $O(N^2)$降为 $O(N)$¿Qué es eso?
2. **Flash Attention。**Para la atención, el bloque de la matriz completa de N×N no entra en el HBM.

Para el año 2026, ambos han sido populares. Todas las tecnologías de producción de la tecnología vLLM, TensorRT-LLM, SGLang, llama.cpp) se supone que los usan, todos los modelos de la primera línea de la tecnología están en marcha con Flash Attention.

## 概念(El concepto)

![KV 缓存增长与 Flash Attention 分块](../assets/kv-cache-flash-attn.svg)

### KV 缓存数学(KV matemáticas de caché)

Cada uno de los cv:

```
bytes_per_token_per_layer = 2 * n_kv_heads * d_head * dtype_size
                          ^
                          K 和 V
```

对于7B 模型,32层、32头(全部用于K 和 V) 、d_head=128、fp16:

```
每词元每层 = 2 * 32 * 128 * 2 = 16384 字节 (16 KiB)
每词元（32 层）= 512 KiB
每 32K 上下文 = 16 GiB
```

Para Llama 3 70B,80 niveles, cabezas = 128 GQA tiene 8 cabezas KV:

```
每词元每层 = 2 * 8 * 128 * 2 = 4096 字节 (4 KiB)
每 32K 上下文 = 10 GiB
```

El tamaño de los 32K 时的10 GiB en 128K 时的增长到40 GiB, en la cantidad de grandes cantidades de 1 时的仅KV 缓存就会占占整张 40 GB A100 显存.

**GQA 带来 KV 缓存收益。**El MHA de 64 KV 头将达到 8 veces mayor, en 32K 时约80 GiB; MLA 则进一步缩小.

拖动各维度, observar la capacidad de almacenamiento en grandes cambios.

```figure
kv-cache-sizer
```

### Atención flash:分块技巧(Attención flash  el truco de la balsa)

标准注意力:

```
S = Q @ K^T          （HBM 读取，N×N，HBM 写入）
P = softmax(S)       （HBM 读取，HBM 写入）
O = P @ V            （HBM 读取，HBM 写入）
```

Tres veces HBM 往返──H100 带宽为 3 TB/s,SRAM为 30 TB/s──相对于全部留在片上,每次 HBM 往返都会慢10倍──

Atención instantánea:

```
对 Q 的每个块（块大小约 128 × 128）：
    将 Q_tile 加载到 SRAM
    对 K、V 的每个块：
        将 K_tile、V_tile 加载到 SRAM
        计算 S_tile = Q_tile @ K_tile^T       (SRAM)
        执行流式 softmax 聚合                 (SRAM)
        累加到 O_tile                         (SRAM)
    将 O_tile 写入 HBM
```

Cada bloque de una vez HBM 往返,总内存占用从 $O(N^2)$降到 $O(N)$ Contrarrestrarse a la carga de la parte anterior, en lugar de almacenarlas, más adelante conservarse la memoria.

**数值技巧。**流式 softmax 跨块维护 `(max, sum)`, Garantizar la concordancia final, no es similar; eliminar fp16 no conjugable, Flash Attention con el estándar de atención de salida por bit es igual.

**版本演进：**

| 版本 | 年份 | 关键变化 | 参考硬件加速比 |
|---------|------|-----------|-------------------------------|
| Flash 1 | 2022 | SRAM 分块内核 | A100 上 2× |
| Flash 2 | 2023 | 更好的并行性、因果优先顺序 | A100 上 3× |
| Flash 3 | 2024 | Hopper 异步、FP8 | H100 上 1.5–2×（约 740 TFLOPs FP16） |
| Flash 4 | 2026 | Blackwell 五阶段流水线、软件 exp2 | 推理优先，初期仅前向 |

Flash 4                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

### 推测解码:另一项延迟收益(Descifrado especulativo  el otro ganancia de latencia)

低成本模型提出 N 个词元,大模型并行验证全部 N 个.

Programa de acción para el año 2026:
- **EAGLE 2 / Medusa。**集成草稿头,共享验证模型隐藏状态──无质量损失地加速 23倍──
- **使用草稿模型的推测解码（Speculative decoding with draft model）。**El consumo de hardware se acelera 24 veces.
- **前瞻解码（Lookahead decoding）。**Jacobi 代, no necesita un modelo de proyecto, pero no necesita un costo adicional de un modelo.

### 连续批处理 (partida continua)

经典批量推理等最慢序列完成才开始新批次,短响应提前结束时会浪费GPU──

连续批处理最早由Orca 提供,如今用于vLLM、TensorRT-LLM、SGLang:旧请求一结束,立即换入新请求──典型聊天负载吞吐量提高510倍──

### 分页注意力:将 KV 缓存视为虚拟内存(PagedAttention  KV caché como memoria virtual)

Es la función de la vLLM. KV 缓存按16 词元块分配,页表将逻辑位置映射到物理块――它支持在并行样本间共享 KV(束搜索、并行采样) 热切换前以缓存提示词,并消除内存碎片――相比简单连续分配,吞吐量升4倍――

```figure
flash-attention-memory
```

## 动手实现(Construirlo)

```figure
iso-machine {"machine":"kv-cache"}
```

参见 `code/main.py`O su versión Rust 移植 `code/main.rs`△运行 Rust 版本:`rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson`❖ Nosotros realizamos:

1. 朴素                        $O(N^2)$增量解码器── también se puede ver en el video.
2. Utiliza KV 缓存的 $O(N)$¿Qué es eso?
3. 模拟 Flash Attention 运行最大值算法分块软max──

### 第 1 步:KV 缓存(Pase 1: KV caché)

```python
class KVCache:
    def __init__(self, n_layers, n_heads, d_head):
        self.K = [[[] for _ in range(n_heads)] for _ in range(n_layers)]
        self.V = [[[] for _ in range(n_heads)] for _ in range(n_layers)]

    def append(self, layer, head, k, v):
        self.K[layer][head].append(k)
        self.V[layer][head].append(v)

    def read(self, layer, head):
        return self.K[layer][head], self.V[layer][head]
```

很简单: en cada nivel  cada lista se añade constantemente cada palabra de K V 向量

### Paso 2: la cantidad de agua de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta de la planta

```python
def tiled_softmax_dot(q, K, V, tile=4):
    """Flash-attention-style softmax(qK^T)V with running max/sum."""
    m = float("-inf")
    s = 0.0
    out = [0.0] * len(V[0])
    for start in range(0, len(K), tile):
        k_block = K[start:start + tile]
        v_block = V[start:start + tile]
        scores = [sum(qi * ki for qi, ki in zip(q, k)) for k in k_block]
        new_m = max(m, *scores)
        exp_old = math.exp(m - new_m) if m != float("-inf") else 0.0
        exp_new = [math.exp(sc - new_m) for sc in scores]
        s = s * exp_old + sum(exp_new)
        for j in range(len(out)):
            out[j] = out[j] * exp_old + sum(e * v[j] for e, v in zip(exp_new, v_block))
        m = new_m
    return [o / s for o in out]
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `softmax(qK) V`Es lo mismo, pero cualquier momento de trabajo es sólo un`tile × d_head`块, y no completo `N × d_head`¿Qué es eso?

### Paso 3: Comparar la codificación en caché con la de naivo)

计算注意力操作数──两个 decodificadores ejecutar las preguntas 键比较次数相同:第 `t`步关注 `t`个词元, por lo tanto, el total de cuentas es de 1 + 2 + ... + N = N(N+1)/2。 código utiliza N = 10, para cada decodificador se imprime 55。 genera 100 个词元, cuando ambos ejecutan 5050 veces comparar。缓存节省是K和V 投影。 sin缓存, cada paso debe ser completado pre重新计算 K和V, por lo tanto, genera 100 个词元会计算50 个词元状态; después de usar缓存, cada词元的 K和V solo se calcula una vez, de la misma manera, la tarea de generación solo necesita calcular 100 个词元状态。

## 实际应用(Use It)

```python
# HuggingFace transformers auto-enables KV cache on decoder-only generate().
from transformers import AutoModelForCausalLM
model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.2-3B",
    attn_implementation="flash_attention_2",  # use FA3 if Hopper
    torch_dtype="bfloat16",
)
# generate() uses KV cache automatically
```

VLLM 生产部署:

```bash
pip install vllm
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --tensor-parallel-size 4 \
    --max-model-len 32768 \
    --enable-prefix-caching \
    --kv-cache-dtype fp8
```

跨请求前缓存是2026年的重要收益:相同系统提示词、少样本示例或长上下文文档可跨调用复用 KV──对反复使用工具提示词的智能体负载,前缓存通常带来5倍吞吐量──

## 交付成果(Envío)

参见 `outputs/skill-inference-optimizer.md` Esta habilidad se utiliza para la implementación de la estrategia de Caching de la KV, la calificación y la evaluación de la información.

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Confirmar que la simple y la caché de código de salida son las mismas, registran las diferencias de número de operaciones
2. **中等。**实现前缓存:给定提示词 P 和多个补充,对 P做一次前向传播填充 KV 缓存,然后为各补充全分支――测量相比比对每次重新编码 P 的加速比――
3. **困难。**实现玩具 PagedAttención: utilizar fijo 16 词元块和空列表管理 KV 缓存──序列结束时将块归归池──模拟 1,000 times different lengthness 聊天补全,对比连续分配的内存碎片──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 键值缓存（KV cache） | “让解码变快的技巧” | 保存每个前缀词元的 K、V，新查询直接关注它们，不再重算。 |
| 高带宽内存（HBM） | “GPU 主内存” | H100 为 80 GB，B200 为 192 GB，带宽约 3 TB/s。 |
| 静态随机存取存储器（SRAM） | “片上内存” | 每个流式多处理器（Streaming Multiprocessor，SM）的高速内存；H100 每 SM 约 256 KB，带宽约 30 TB/s。 |
| Flash Attention | “分块注意力内核” | 不在 HBM 中实体化 N×N 矩阵即可计算注意力。 |
| 连续批处理（Continuous batching） | “无需等待的批处理” | 无需清空整批，就能移出已完成序列、加入新序列。 |
| 分页注意力（PagedAttention） | “vLLM 招牌” | 用页表和固定块分配 KV 缓存，消除碎片。 |
| 前缀缓存（Prefix caching） | “复用长提示词” | 跨请求缓存共享前缀 KV，为智能体显著降本。 |
| 推测解码（Speculative decoding） | “草稿与验证” | 低成本草稿模型提出词元，大模型一次验证 k 个。 |

## 延伸阅读(Lea más)

- [Dao 等（2022）：FlashAttention：具备 IO 感知的快速省内存精确注意力（FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness）](https://arxiv.org/abs/2205.14135):Flash 1 ⋅
- [Dao（2023）：FlashAttention-2：通过更好的并行与工作划分加速注意力（FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning）](https://arxiv.org/abs/2307.08691):Flash 2..
- [Shah 等（2024）：FlashAttention-3：通过异步与低精度实现快速准确的注意力（FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision）](https://arxiv.org/abs/2407.08608):Flash 3..
- [FlashAttention-4 发布说明（Dao-AILab，2026）](https://github.com/Dao-AILab/flash-attention)El programa de investigación de la Universidad de Chicago (U.S.) se desarrolló en el año 2000 en el campo de la investigación de la ciencia y la tecnología.
- [Kwon 等（2023）：用 PagedAttention 高效管理大语言模型服务内存（Efficient Memory Management for Large Language Model Serving with PagedAttention）](https://arxiv.org/abs/2309.06180)El trabajo de la Comisión de Asuntos Exteriores
- [Leviathan 等（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192)¿Qué es esto?
- [Li 等（2024）：EAGLE：推测采样需要重新思考特征不确定性（EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty）](https://arxiv.org/abs/2401.15077)El proyecto de ley de la EAGLE-1/2 论文.
- [Cai 等（2024）：Medusa：具有多个解码头的简易大语言模型推理加速框架（Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads）](https://arxiv.org/abs/2401.10774)El programa Medusa 方案 
- [vLLM 文档：分页注意力（PagedAttention）](https://docs.vllm.ai/en/latest/design/kernel/paged_attention.html)16 词元块与页表设计的权威 深入讲解──
