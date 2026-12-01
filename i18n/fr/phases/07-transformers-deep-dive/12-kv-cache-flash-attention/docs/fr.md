# 键值缓存、Flash Attention avec suggestion d'optimisation(KV Cache, Attention Flash & Optimisation d'inference)

>                                                                                                                                                                                                                                                               

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~75 分钟

## 问题(Le problème)

朴素自归解码器生成 $N$个词元需要 $O(N^2)$工作量, chaque étape à l'attention complète de l'avance 重算力──4K 词元响应需要16M次注意操作,大部分冗余──每个隐藏状态的前词元 once calculated就确定,只需要使用新词元查询对所有以前存储的键和值计算注意力──

En outre, l'attention elle-même transporte une grande quantité de données. La concentration est une quantité de données.

Les deux éléments sont les suivants:

1. **键值缓存（Key-Value Cache，KV Cache）。**保存 K、V 向量──新词元注意只需一个查询对缓存键计算,每生成步骤从 $O(N^2)$降为 $O(N)$Il y a une autre.
2. **Flash Attention。**Pour le contrôle des blocs, le N×N complet ne pénètre pas dans le HBM.

D'ici 2026, les deux sont déjà largement utilisés. Toutes les technologies de production sont supposées être utilisées, et tous les modèles de première ligne sont censés être activés avec Flash Attention.

## 概念(Le concept)

![KV 缓存增长与 Flash Attention 分块](../assets/kv-cache-flash-attn.svg)

### KV 缓存数学(KV mathématiques de cache)

Chaque niveau de code, chaque mot, chaque tête de code:

```
bytes_per_token_per_layer = 2 * n_kv_heads * d_head * dtype_size
                          ^
                          K 和 V
```

Pour le modèle 7B, 32 niveaux, 32 têtes, tout est utilisé pour K et V)

```
每词元每层 = 2 * 32 * 128 * 2 = 16384 字节 (16 KiB)
每词元（32 层）= 512 KiB
每 32K 上下文 = 16 GiB
```

Pour Llama 3, 70B, 80 Layer, la tête est de 128 GQA, il y a 8 têtes KV:

```
每词元每层 = 2 * 8 * 128 * 2 = 4096 字节 (4 KiB)
每 32K 上下文 = 10 GiB
```

Le stockage de KV est de 40 GB A100.

**GQA 带来 KV 缓存收益。**L'utilisation de 64 KV à MHA atteindra 8 fois plus grande, environ 80 GiB en 32K; le MLA se réduira davantage.

拖动各维度, observer le cache de grandes variations.

```figure
kv-cache-sizer
```

### Attention à la lumière:分块技巧(attention à la lumière  le truc de la carreaux)

标准注意力:

```
S = Q @ K^T          （HBM 读取，N×N，HBM 写入）
P = softmax(S)       （HBM 读取，HBM 写入）
O = P @ V            （HBM 读取，HBM 写入）
```

Trois fois HBM 往返── H100 de HBM 带宽为 3 TB/s, SRAM为 30 TB/s── par rapport à tout le reste sur la carte, chaque fois HBM 往返都会慢 10 倍──

Attention à la lumière:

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

Chaque bloc à la fois HBM 往返,总内存占用从 $O(N^2)$- Je ne sais pas .$O(N)$ Les réactions négatives de la répartition des valeurs négatives, au lieu de les stocker, économisent davantage la mémoire.

**数值技巧。**流式 softmax 跨块维护 `(max, sum)`, Garantie de la définitive intégration exact¬¬¬ n'est pas approximative; supprimer fp16 non-conjure, Attention Flash avec la production de l'attention standard est la même chose¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

**版本演进：**

| 版本 | 年份 | 关键变化 | 参考硬件加速比 |
|---------|------|-----------|-------------------------------|
| Flash 1 | 2022 | SRAM 分块内核 | A100 上 2× |
| Flash 2 | 2023 | 更好的并行性、因果优先顺序 | A100 上 3× |
| Flash 3 | 2024 | Hopper 异步、FP8 | H100 上 1.5–2×（约 740 TFLOPs FP16） |
| Flash 4 | 2026 | Blackwell 五阶段流水线、软件 exp2 | 推理优先，初期仅前向 |

Flash 4                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

### 推测解码:另一项延迟收益(Décodage spéculatif  l'autre gain de latence)

低成本模型提出 N 个词元,大模型并行验证全部 N 个.

Le programme de l'année 2026:
- **EAGLE 2 / Medusa。**集成草稿头,共享验证模型隐藏状态──无质量损失地加速 23倍──
- **使用草稿模型的推测解码（Speculative decoding with draft model）。**Le niveau de consommation de matériel accélère de 24 倍.
- **前瞻解码（Lookahead decoding）。**Jacobi 代, 无需草稿模型──较小众,但无需额外模型成本──

### 连续批处理 (en série continue)

Le processus de calcul de la masse classique, le plus lent, est terminé avant de commencer la nouvelle série, le temps de réaction est passé à court terme.

连续批处理最早由Orca 提供,如今用于vLLM、TensorRT-LLM、SGLang:旧请求一结束,立即换入新请求──典型聊天负载吞吐量提高510倍──

###  KV cache comme mémoire virtuelle)

C'est la fonction de l'appel de vLLM. KV 缓存 selon 16 词元块分配, page表将逻辑位置映射到物理块.

```figure
flash-attention-memory
```

## 动手实现(Cachez-le)

```figure
iso-machine {"machine":"kv-cache"}
```

参见 `code/main.py`Ou encore Rust 移植 version `code/main.rs` Rust 版本:`rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson`❖ Nous réalisons:

1. 朴素 $O(N^2)$- Je suis en train de faire une petite histoire.
2. Utilisation de KV 缓存的$O(N)$- Je suis un homme.
3. 模拟 Flash Attention 运行最大值算法分块软max──

### 第 1 步:KV 缓存(Étapes 1: KV cache)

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

很简单: K、V 向量 de K、V 向量 de mots sont constamment ajoutés à chaque rangée de la liste.

### 第 2 步:分块 softmax(Étapes 2: softmax en carreaux)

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

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `softmax(qK) V`C'est la même chose, mais c'est juste une histoire.`tile × d_head`块, et non complet `N × d_head`Il y a une autre.

### 第 3 步: Comparer le simple avec le cache

计算注意力操作数──两个解码器执行的查询键比较次数相同:第 `t`步关注 `t`个词元, donc le total est de 1 + 2 + ... + N = N(N+1)/2。 codes utilisent N = 10, pour chaque décodeur sont imprimés 55。 générer 100 个词元, toutes deux exécutent 5050 fois comparison。缓存节省是 K 与 V 投影。没有缓存时,每一步都必须为完整前重新计算 K 和 V,因此产生 100 个词元会计算 5050 个词元状态;使用缓存后,每个词元的 K 和 V 只有计算一次,同样生成任务只需要计算100 个词元状态。

## 实际应用(Utilisez-le)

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

Le cache de l'outil de réutilisation de KV, le cache de l'outil de réutilisation de KV, le cache de l'outil de réutilisation de KV, le cache de l'outil de réutilisation de KV, est généralement 5 fois plus lourd que le cache de l'outil de réutilisation de KV.

## 交付成果(Envoyez-le)

参见 `outputs/skill-inference-optimizer.md` Cette compétence est utilisée pour le déploiement des nouvelles techniques de sélection de l'attention à la réalisation de KV  stratégies de stockage  quantification et dépistage 

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py` Confirmer la même production de l'ordinateur de résolution de cache, enregistrer les différences de nombre d'opérations
2. **中等。**实现前缓存:给定提示词 P 和多个补充,对 P做一次前向传播填充 KV 缓存,然后为各补充全分支――测量相比比对每次重新编码 P 的加速比――
3. **困难。**实现玩具 PagedAttention: utiliser fixes 16 词元块和空列表管理 KV 缓存。序列结束时将块归归池──模拟 1,000 times不同长度聊天补全,对比连续分配的内存碎片──

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Dao 等（2022）：FlashAttention：具备 IO 感知的快速省内存精确注意力（FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness）](https://arxiv.org/abs/2205.14135)Le flash 1...
- [Dao（2023）：FlashAttention-2：通过更好的并行与工作划分加速注意力（FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning）](https://arxiv.org/abs/2307.08691)Le flash 2...
- [Shah 等（2024）：FlashAttention-3：通过异步与低精度实现快速准确的注意力（FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision）](https://arxiv.org/abs/2407.08608)Le flash 3...
- [FlashAttention-4 发布说明（Dao-AILab，2026）](https://github.com/Dao-AILab/flash-attention)Le projet de loi de l'Union européenne sur les droits de l'homme et de la défense des droits de l'homme (CEDEAO) a été adopté par le Conseil européen de l'environnement (CEP) en juin 2003.
- [Kwon 等（2023）：用 PagedAttention 高效管理大语言模型服务内存（Efficient Memory Management for Large Language Model Serving with PagedAttention）](https://arxiv.org/abs/2309.06180)Le thème de la réforme
- [Leviathan 等（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192)Je suis en train de vous dire:
- [Li 等（2024）：EAGLE：推测采样需要重新思考特征不确定性（EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty）](https://arxiv.org/abs/2401.15077)Le projet de loi de l'UEGLE-1/2 论文
- [Cai 等（2024）：Medusa：具有多个解码头的简易大语言模型推理加速框架（Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads）](https://arxiv.org/abs/2401.10774)Le programme Medusa 方案 
- [vLLM 文档：分页注意力（PagedAttention）](https://docs.vllm.ai/en/latest/design/kernel/paged_attention.html)Le pouvoir de la page de conception
