# 键值缓存、Flash Attention 与推理优化(KV Cache, Flash Attention & Inference Optimization)

>                                                                                                                                                                                                                                                               

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~75 分钟

## 问题(O problema)

朴素自归解码器生成 $N$个词元需要 $O(N^2)$工作量, cada passo é necessário 16M de vezes de atenção operação, a maior parte redundante.

Além disso, a atenção em si mesma transporta um grande número de dados. A atenção em si mesma é realizada em N×N, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d, N×d

Os dois elementos são derivados da melhoria do Tao e do outro, que irá avançar de lento para rápido:

1. **键值缓存（Key-Value Cache，KV Cache）。**保存每个前词元的 K、V向量──新词元注意力只需要一个查询对缓存键计算,每生成步骤从 $O(N^2)$降为 $O(N)$- Não.
2. **Flash Attention。**Para a atenção, fazer com que a N×N 矩阵 completa não entre em HBM──softmax com a矩阵乘法全部在静态随机存储存储器 (static Random-Access Memory,SRAM) 完成──A100 上实际耗时快24倍,H100 配合 FP8 快510倍──

Até 2026, ambos já foram utilizados em todos os países.

## 概念(O conceito)

![KV 缓存增长与 Flash Attention 分块](../assets/kv-cache-flash-attn.svg)

### KV 缓存数学(KV cache matemática)

Cada um dos quadros, cada um dos quadros,

```
bytes_per_token_per_layer = 2 * n_kv_heads * d_head * dtype_size
                          ^
                          K 和 V
```

Para 7B 模型, 32 层、32 头(全部用于 K 和 V)、d_head=128、fp16:

```
每词元每层 = 2 * 32 * 128 * 2 = 16384 字节 (16 KiB)
每词元（32 层）= 512 KiB
每 32K 上下文 = 16 GiB
```

Para Llama 3 70B,80 層 d_head=128 √ GQA há 8 KV √:

```
每词元每层 = 2 * 8 * 128 * 2 = 4096 字节 (4 KiB)
每 32K 上下文 = 10 GiB
```

O volume de 32K 时 10 GiB 时 128K 时增至40 GiB, em lote de 1 时只 KV 缓存就占占成全张 40 GB A100 显存.

**GQA 带来 KV 缓存收益。**Utilizando 64 KV, o MHA atingirá 8 vezes maior, em 32K, cerca de 80 GiB; o MLA se comprimirá ainda mais.

拖动各维度, observar缓存大小变化──增大序列长度或批次,看看它多快超过单张GPU容量:

```figure
kv-cache-sizer
```

### Atenção flash:分块技巧(Attenção flash  o truque de azulejos)

标准注意力:

```
S = Q @ K^T          （HBM 读取，N×N，HBM 写入）
P = softmax(S)       （HBM 读取，HBM 写入）
O = P @ V            （HBM 读取，HBM 写入）
```

Três vezes HBM 往返──H100  HBM 带宽为 3 TB/s,SRAM为 30 TB/s──相对于全部留在片上,每次 HBM 往返都会慢 10 倍──

Atenção flash:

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

Cada bloco de uma vez HBM 往返,总内存占占用从 $O(N^2)$- Desce para aqui .$O(N)$ contra-direcção de re-agregação de parte de valor anterior, em vez de armazená-los, mais economia de memória.

**数值技巧。**流式 softmax 跨块维护 `(max, sum)`, Garantizar a concessão final de precisão. Não é aproximada; remover fp16 não-conjuntura, Flash Attention e de atenção padrão são iguais em cada bits.

**版本演进：**

| 版本 | 年份 | 关键变化 | 参考硬件加速比 |
|---------|------|-----------|-------------------------------|
| Flash 1 | 2022 | SRAM 分块内核 | A100 上 2× |
| Flash 2 | 2023 | 更好的并行性、因果优先顺序 | A100 上 3× |
| Flash 3 | 2024 | Hopper 异步、FP8 | H100 上 1.5–2×（约 740 TFLOPs FP16） |
| Flash 4 | 2026 | Blackwell 五阶段流水线、软件 exp2 | 推理优先，初期仅前向 |

Flash 4                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

### 推测解码:另一项延迟收益(Descodificação especulativa  a outra latência ganha)

低成本模型提出 N 个词元,大模型并行验证全部 N 个.

Programa de acção de 2026:
- **EAGLE 2 / Medusa。**集成草稿头,共享验证模型隐藏状态──无质量损失地加速 23倍──
- **使用草稿模型的推测解码（Speculative decoding with draft model）。**A aceleração dos custos de hardware é de 2 4 倍.
- **前瞻解码（Lookahead decoding）。**Jacobi 代, 无需草稿模型──较小众,但无需额外模型成本──

### 连续批处理 (contínua realização de lotes)

经典批量推理等最慢序列完成才开始新批次,短响应提前结束时会浪费GPU──

连续批处理最早由Orca 提供,如今用于vLLM、TensorRT-LLM、SGLang:旧请求一结束,立即换入新请求──典型聊天负载吞吐量提高510倍──

### 分页注意力:将 KV 缓存视为虚拟内存(PagedAttention  KV cache como memória virtual)

É a função de advertência do vLLM. KV 缓存按16 词元块分配,页表将逻辑位置映射到物理块.

```figure
flash-attention-memory
```

## 动手实现(Construir)

```figure
iso-machine {"machine":"kv-cache"}
```

参见 `code/main.py`Ou Rust 移植版本 `code/main.rs`△运行 Rust 版本:`rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson`❖ Nós realizamos:

1. 朴素 $O(N^2)$- Não, não.
2. Utilize KV 缓存的 $O(N)$- Não.
3. 模拟 Flash Attention 运行最大值算法分块软max──

### 第 1 步:KV 缓存(Passo 1: cache KV)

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

很简单: em cada nível  cada lista continua a adicionar cada palavra a K V 向量

### 第 2 步:分块 softmax(Passo 2: softmax de azulejos)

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

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `softmax(qK) V`É o mesmo, mas qualquer momento é apenas um trabalho.`tile × d_head`块, em vez de completo `N × d_head`- Não.

### 第 3 步:比较朴素与缓存解码(Passo 3: comparar a descodificação ingênua com a em cache)

計算注意力操作数── dois decodificadores executando uma consulta 键比较次数相同:第 `t`步关注 `t`个词元, portanto, o total de contas é de 1 + 2 + ... + N = N(N+1)/2。 código usando N = 10, para cada um de seus módulos são impressos 55。 gerar 100 个词元, quando ambos executam 5050 个词元, os dois executam 5050 个词元, pois K é o que é o que é o 投影 V。 sem缓存, cada passo deve ser completamente previamente recalculado K 和 V, então gerar 100 个词元会计算 5050 个词元状态; após o uso do缓存, cada palavra de K 和 V é apenas calculada uma vez, assim como gerar tarefas que apenas necessitam de calcular 100 个词元状态。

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

跨请求前缓存是2026年重要收益:相同系统提示词、少样本示例或长上下文文档可跨调用复用 KV──对反复使用工具提示词的智能体负载,前缓存通常带来5倍吞吐量──

## 交付成果(Enviá-lo)

参见 `outputs/skill-inference-optimizer.md` Esta habilidade é utilizada para a seleção de atenção para a implementação do KV  estratégias de armazenamento  quantificação e avaliação 

## 练习(Exercícios)

1. **简单。**运行 `code/main.py` Confirmar a mesma saída de simples e de caixas, registando diferenças de número de operações
2. **中等。**实现前缓存:给定提示词 P 和多个补充,对 P 做一次前向传播填充 KV 缓存,然后为各补充分支――测量相比比较每次重新编码 P 的加速比比――
3. **困难。**实现玩具 PagedAttention: Use fixed 16 词元块和空列表管理 KV 缓存。序列结束时将块归归池──模拟 1,000 times different lengthness 聊天补全,对比连续分配的内存碎片──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Dao 等（2022）：FlashAttention：具备 IO 感知的快速省内存精确注意力（FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness）](https://arxiv.org/abs/2205.14135)- Flásh 1...
- [Dao（2023）：FlashAttention-2：通过更好的并行与工作划分加速注意力（FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning）](https://arxiv.org/abs/2307.08691)- Flash 2...
- [Shah 等（2024）：FlashAttention-3：通过异步与低精度实现快速准确的注意力（FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision）](https://arxiv.org/abs/2407.08608)- Flash 3...
- [FlashAttention-4 发布说明（Dao-AILab，2026）](https://github.com/Dao-AILab/flash-attention)O programa de ensino de Blackwell 五阶段流水线与软件 exp2 技巧; depósito README
- [Kwon 等（2023）：用 PagedAttention 高效管理大语言模型服务内存（Efficient Memory Management for Large Language Model Serving with PagedAttention）](https://arxiv.org/abs/2309.06180)O que é que é o problema?
- [Leviathan 等（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192)- Não, não.
- [Li 等（2024）：EAGLE：推测采样需要重新思考特征不确定性（EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty）](https://arxiv.org/abs/2401.15077)O programa de formação de professores de ensino superior é um dos principais programas de formação profissional da UE.
- [Cai 等（2024）：Medusa：具有多个解码头的简易大语言模型推理加速框架（Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads）](https://arxiv.org/abs/2401.10774)O programa Medusa 方案
- [vLLM 文档：分页注意力（PagedAttention）](https://docs.vllm.ai/en/latest/design/kernel/paged_attention.html)16 词元块与页表设计的权威 深入讲解──
