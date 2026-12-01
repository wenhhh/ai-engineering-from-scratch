# 键值缓存、Flash 注意与推理优化(KV缓存,闪光注意和推理优化)

> 训练是并行的,受浮点计算限制;推理是串行的,受内存限制──瓶不同,技巧也不同──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~75 分钟

## 问题问题问题

朴素自归解码器生成 $N$个词元需要$O(N^2)$工作量,每步都对完整前重算注意力──4K 词元响应需要16M次注意力操作,大部分冗余──前词元的每个隐藏状态一旦计算就确定了,只需要使用新词元查询对之前所有缓存的键和值计算注意力──

此外,注意力本身搬运大量数据――标准注意力实体化N×N 分数矩阵、N×d软max 输出、N×d 最终输出,对高带宽内存的读写过多──N≥2K 时,注意力先受内存限制,再受FLOPs 限制──经典注意力内核对现代GPU的利用率可实现水平低410倍──

两项均来自道人优化,将前沿推理从慢变成快:

1. **键值缓存（Key-Value Cache，KV Cache）。**保存每个前词元的 K、V 向量──新词元注意只需要一个查询对缓存键计算,每生成步骤从 $O(N^2)$降为$O(N)$,我知道.
2. **Flash Attention。**为了注意分块,使完整的N×N矩阵从不进入HBM──软max和矩阵乘法全部在静态随机存储存储器中完成──A100 上实际耗时快24倍,H100 配合FP8 快510倍──

到2026年,两者已普及.所有生产推理技术都假设使用它们,所有前沿模型默认启用Flash Attention.

## 概念:概念

![KV 缓存增长与 Flash Attention 分块](../assets/kv-cache-flash-attn.svg)

### 缓存数学

每个码器层, 每个词元, 跨所有KV头:

```
bytes_per_token_per_layer = 2 * n_kv_heads * d_head * dtype_size
                          ^
                          K 和 V
```

对于7B模型,32层、32头(全部用于K 和V)、d_head=128、fp16:

```
每词元每层 = 2 * 32 * 128 * 2 = 16384 字节 (16 KiB)
每词元（32 层）= 512 KiB
每 32K 上下文 = 16 GiB
```

对于Llama 3 70B,80层,头部=128 GQA 有8个KV头:

```
每词元每层 = 2 * 8 * 128 * 2 = 4096 字节 (4 KiB)
每 32K 上下文 = 10 GiB
```

在32K时的10Gb在128K时增长到40Gb,在批次大小1时,仅KV缓存就占据了整张40GBA100显存量.

**GQA 带来 KV 缓存收益。**使用64KV头的MHA将达到8倍,在32K时约80Gb;MLA则进一步缩小.

拖动各维度,观察缓存大小变化.

```figure
kv-cache-sizer
```

### 闪光注意:分块技巧(闪光注意 技巧)

标准注意力:

```
S = Q @ K^T          （HBM 读取，N×N，HBM 写入）
P = softmax(S)       （HBM 读取，HBM 写入）
O = P @ V            （HBM 读取，HBM 写入）
```

三次HBM 往返──H100的HBM 带宽为3TB/s,SRAM为30TB/s──相对于所有留在片上,每次HBM 往返都会慢10倍──

闪光注意:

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

每块一次 HBM 往返,总内存占用从 $O(N^2)$降到$O(N)$△反向传播重算部分前向值,而不是存储它们,进一步节省内存──

**数值技巧。**流式软max 跨块维护 `(max, sum)`确保最终归结精确――不是近似;除了fp16非结合性,Flash Attention 与标准注意力输出的比特相同――

**版本演进：**

| 版本 | 年份 | 关键变化 | 参考硬件加速比 |
|---------|------|-----------|-------------------------------|
| Flash 1 | 2022 | SRAM 分块内核 | A100 上 2× |
| Flash 2 | 2023 | 更好的并行性、因果优先顺序 | A100 上 3× |
| Flash 3 | 2024 | Hopper 异步、FP8 | H100 上 1.5–2×（约 740 TFLOPs FP16） |
| Flash 4 | 2026 | Blackwell 五阶段流水线、软件 exp2 | 推理优先，初期仅前向 |

发行时仅支持前向传播,训练仍使用Flash 3──Flash 4的GQA 和变长支持尚未实现(2026年中)。

### 推测解码:另一项延迟收益(推测解码 另一个延迟赢得)

低成本模型提出了N个词元,大模型并行验证全部N个. 如果接受了k个词元,就用一次大模型前向传播完成k 次生成――代码与散文中典型k=35――

2026年默认方案:
- **EAGLE 2 / Medusa。**集成草稿头,共享验证模型隐藏状态――无质量损失地加速23倍――
- **使用草稿模型的推测解码（Speculative decoding with draft model）。**消费级硬件加速24倍
- **前瞻解码（Lookahead decoding）。**雅可比 代,无需草稿模型――较小众,但无需额外模型成本――

### 连续批处理

经典批量推理等最慢的序列完成才开始新批次,短响提前结束时会浪费GPU.

连续批量处理最早由Orca提供,如今用于vLLM、TensorRT-LLM、SGLang:旧请求一结束,立即换入新请求──典型聊天负载吞吐量提高510倍──

### 分页注意力:将 KV 缓存视为虚拟内存(PagedAttention  KV缓存作为虚拟内存)

这是vLLM的招牌功能. 根据16个词元块分配,页表将逻辑位置映射到物理块. 它支持并行样本间共享的KV.

```figure
flash-attention-memory
```

## 动手实现(建立它)

```figure
iso-machine {"machine":"kv-cache"}
```

参见`code/main.py`或其化移植版本`code/main.rs`◎运行 版本:`rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson`我们实现了:

1. 朴素$O(N^2)$增量解码器――
2. 使用 KV 缓存的 $O(N)$解码器.
3. 模拟闪光注意力 运行最大值算法分块软max──

### 第1步:KV 缓存(第一步:KV缓存)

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

很简单:在每层,每列表中不断增加词元的 K、V 向量──

### 第2步:分块软max(第二步:软max)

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

输出与一次性`softmax(qK) V`个别的情况是相同的,但随时工作集只是`tile × d_head`块,而不是完整的`N × d_head`,我知道.

### 第3步:比较朴素与缓存解码(步骤3:比较天真与缓存解码)

计算注意力操作数――两个解码器执行的查询键比较次数相同:第 `t`步关注 `t`个词元,因此总计为1 + 2 + ... + N = N(N+1)/2──代码使用N = 10,为每个解码器都打印55──生成100个词元时,都执行5050次比较──缓存节省是K和V投影──没有缓存时,每一步都必须为完整前重新计算K和V,因此生成100个词元会计算5050个词元状态;使用缓存后,每个词元的K和V只计算一次,同样生成任务只需要计算100个词元状态──

## 实际应用 (使用它)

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

产业部署:

```bash
pip install vllm
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --tensor-parallel-size 4 \
    --max-model-len 32768 \
    --enable-prefix-caching \
    --kv-cache-dtype fp8
```

跨请求前缓存是2026年重要的收益:相同系统提示词、少样本示例或长上下文文档可跨调用重复使用 KV──对反复使用工具提示词的智能体负载,前缓存通常带来5倍吞吐量──

## 交付成果(发送它)

参见`outputs/skill-inference-optimizer.md`△该技能为新推理部署选择注意力实现,KV 缓存策略,量化与推测解码.

## 练习(练习)

1. **简单。**运行`code/main.py`△确认简单和缓存解码器输出相同,记录操作数差异──
2. **中等。**实现前缓存:给定提示词 P 和多个补充,对 P 做一次前向传播填充 KV 缓存,然后为各补充分支――测量相比比对每次重新编码 P 的加速比――
3. **困难。**实现玩具 页面注意:使用固定16个词元块和空列表管理 KV 缓存――序列结束时将块归回池――模拟1000次不同长度聊天补充,对比连续分配的内存碎片――

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Dao 等（2022）：FlashAttention：具备 IO 感知的快速省内存精确注意力（FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness）](https://arxiv.org/abs/2205.14135)闪电1
- [Dao（2023）：FlashAttention-2：通过更好的并行与工作划分加速注意力（FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning）](https://arxiv.org/abs/2307.08691)闪电2
- [Shah 等（2024）：FlashAttention-3：通过异步与低精度实现快速准确的注意力（FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision）](https://arxiv.org/abs/2407.08608)闪电3
- [FlashAttention-4 发布说明（Dao-AILab，2026）](https://github.com/Dao-AILab/flash-attention)黑尔 五阶段流水线与软件 exp2 技巧;仓库 README 说明本课提及的初步仅前向限制
- [Kwon 等（2023）：用 PagedAttention 高效管理大语言模型服务内存（Efficient Memory Management for Large Language Model Serving with PagedAttention）](https://arxiv.org/abs/2309.06180)们都在着.
- [Leviathan 等（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192)现在,我们要做什么?
- [Li 等（2024）：EAGLE：推测采样需要重新思考特征不确定性（EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty）](https://arxiv.org/abs/2401.15077)课程集成草稿方案的EAGLE-1/2论文
- [Cai 等（2024）：Medusa：具有多个解码头的简易大语言模型推理加速框架（Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads）](https://arxiv.org/abs/2401.10774)鱼与鱼同提及的梅杜萨方案
- [vLLM 文档：分页注意力（PagedAttention）](https://docs.vllm.ai/en/latest/design/kernel/paged_attention.html)阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读: 阅读 阅读 阅读 阅读 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅 阅                阅                                                                             
