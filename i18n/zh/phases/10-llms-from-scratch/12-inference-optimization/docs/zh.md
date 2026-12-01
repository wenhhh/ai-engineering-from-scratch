# 推理优化(推理优化)

> 大语言模型推理由两个阶段组成――预填充(预填)并行处理提示词,受计算限制;解码(解码) 一次生成一个词元,受内存限制――每一个优化都针对其中一个或两个阶段――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-08 课（Transformer 架构、注意力）
**Time:** ~120 分钟

## 学习目标 (学习目标)

- 实现键值缓存(KV缓存),消除自归词元生成过程中的重复计算
- 解释大语言模型推理的预填充和解码阶段以及为什么两者具有不同的瓶 (计算限制和内存限制)
- 实现连续批处理 (连续批处理) 概念,在并发请求下最大化GPU利用率
- 比较推理优化技术 (关键值缓存、推测解码、FlashAttention)及其吞吐量与延迟权衡

## 问题问题问题

你在4张A100GPU上部署Llama370B──单个用户每秒获得约50个词元,看起来很快──随后100个用户同时访问端点,吞吐量降至每秒3个词元──你每月支付25,000美元的GPU费用,回答速度却比人打字还慢──

从1用户到100用户,模型本身没有变化:权重,架构和数学运算都相同.变化是工作调度方式.简单推理会浪费超过90%可用的GPU算力.等待第47个词元的用户占据整个批量位,而GPU内存总线在矩阵乘法之间置.同时,新用户的2000个词元提示词本可以有效利用此段空时间进行计算.

这不是扩容问题,而是调度问题. 本课程介绍的关键值缓存,连续批量处理,$25k 还是 $五千个

在4张A100-80GB上部署Llama 3 70B,低并发时每用户每秒获得约50个词元;通过连续批量处理与PagedAttention,在100个并发请求下仍然可以维持每用户每秒15-25个词元(每秒代币,TPS) ⋅没有这些优化,相同的硬件在该并发量下只能为每用户提供5个TPS──相同的GPU、相同的模型,吞吐量却差4倍──

## 概念:概念

### 预填充与解码 (预填与解码)

每个大语言模型推理请求都有两个不同的阶段.

**预填充（Prefill）**处理完整输入提示词――所有词元都已知,因此可以在整个序列上并行计算注意力――这是大型矩阵乘法,GPU 核心保持忙碌――瓶是计算:硬件每秒能提供多少浮点运算(浮点运算每秒,FLOPS) ・A100的BF16 算力为 312 TFLOPS――在单张A100上,70B 模型处理 4,096 词元提示词的预填充需要400ms――

**解码（Decode）**一次生成一个输出词元――每一个新词元关注所有前一个词元,但每次前向传播只产生一个词元――权力矩阵大小与预填充时相同,只是现在乘以单个矩阵相乘而不是矩阵相乘――GPU 核心在微秒内完成计算,然后等待下一批权力从内存传送到内存――瓶是内存带宽:将模型权力从高带宽内存 (High Bandwidth Memory,HBM) 传输到计算单元的速度――A100 带宽为2TB/s,FP16 70B 模型 140 GB,完整阅读需要70ms,这就是单个解码步骤的时间限制.

```mermaid
graph LR
    subgraph "预填充（Prefill，计算受限）"
        P1["全部提示词词元"] --> P2["并行注意力"]
        P2 --> P3["充分利用矩阵乘法"]
    end

    subgraph "解码（Decode，内存受限）"
        D1["一次一个词元"] --> D2["串行生成"]
        D2 --> D3["等待内存读取"]
    end

    P3 --> D1
```

**运算字节比（Ops:byte Ratio）**也称算术强度 (算术强度) 算术强度 (算术强度),体现这种权衡――它衡量从内存载入每个字节后执行多少次运算――

```
ops:byte ratio = FLOPs per token / bytes read from memory
```

预填一批 4,096 个词元时,每载入一个权重,约执行 4,096 次乘加运算,比例高,因此受计算限制。批大小为 1 的解码中,每载入一个权重,约执行 1 次运算,比例低,因此受内存限制。

核心认识是:*解码受内存限制,因为生成单个词元需要读取整个模型*──以下每一个优化,要么减少读取量,要么增加每次读取所处理的词元批量,要么完全避免读取──

### 键值缓存(KV缓存)

注意力计算中,每个词元的查询(查询)关注所有前前词元的键 (关键) 和值 (值) 量量――没有缓存时,生成第N个词元需要重新计算前N-1个词元的键值投影――生成第2个词元时投影第1个词元,生成第3个时再次投影,生成第4个时再次投影――到第1000个词元时,第1个词元已经投影了999次――

键值缓存保存所有前词元的键值投影──生成第N个词元时,只计算第N个词元的键和值,再与第1到N-1个词元的缓存 K/V 拼接──

```mermaid
graph TD
    subgraph "不使用键值缓存（KV Cache）"
        A1["词元 5：重算词元 1-4 的 K,V"]
        A2["词元 6：重算词元 1-5 的 K,V"]
        A3["词元 7：重算词元 1-6 的 K,V"]
    end

    subgraph "使用键值缓存（KV Cache）"
        B1["词元 5：计算 K5,V5，从缓存读取 K1-4,V1-4"]
        B2["词元 6：计算 K6,V6，从缓存读取 K1-5,V1-5"]
        B3["词元 7：计算 K7,V7，从缓存读取 K1-6,V1-6"]
    end
```

**键值缓存的内存公式（Memory Formula for KV Cache）：**

```
KV cache size = 2 * num_layers * num_kv_heads * head_dim * seq_len * bytes_per_param
```

对于Llama 3 70B(80层,采用分组查询注意力 GQA 的 8个键值头,head_dim=128,BF16):

```
每词元（Per Token）: 2 * 80 * 8 * 128 * 2 bytes = 327,680 bytes = 320 KB
4,096 词元时: 320 KB * 4,096 = 1.28 GB
128K 词元时: 320 KB * 131,072 = 40 GB
```

拉马370B单次 128K 上下文对话就消耗40GB的键值缓存,占A100内存的一半──100个并发用户──每人4K词元时,只需要128GB的键值缓存──这就是关键值缓存管理成为推理优化核心挑战的原因──

### 连续批处理

静态批处理 (静态批处理) 等待N个请求到齐,再一起处理,并在*全部*完成后才接收新请求――如果一个请求需要500个词元,另一个只需要10个,那么短请求完成后,它的槽位还需要置490个解码步骤――

连续批处理也称为代级批处理 (连续批处理) 代级批处理 (连续批处理) 代级批处理 (连续批处理) 代级批处理 (连续批处理) 代级批处理 (连续批处理) 代级批处理 (连续批处理) 代级批处理 (连续批处理) 代级批处理 (连续批处理) 代级批处理 (连续批处理) 代级批处理 (连续批处理) 代级批处理 (连续批处理) 代级批处理 (连续批处理) 代代代代代处理 (连续批处理) 代代代处理 (连续批处理) 代处理 (连续批处理) 代处理 (连续批处理) 代处理 (连续批处理) 代处理 (连续批处理) 代处理 (连续批处理) 代处理 (连续批处理) 代处理) 代处理 (连续批处理) 代处理 (连续批处理) 代处理) 代处理 (连续批处理) 代处理 (连续批处理) 代处理) 代处理 (连续批处理) 代处理 (连续批处理) 代处理 (连续批处理) 代代处理) 代代代代处理 (代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代代

```mermaid
sequenceDiagram
    participant GPU
    participant R1 as 请求 1（50 词元）
    participant R2 as 请求 2（10 词元）
    participant R3 as 请求 3（30 词元）
    participant R4 as 请求 4（等待中）

    Note over GPU: 静态批处理（Static Batching）
    GPU->>R1: 处理批次 [R1, R2, R3]
    Note over R2: R2 在第 10 步完成
    Note over R2: 浪费 40 步……
    Note over R3: R3 在第 30 步完成
    Note over R3: 浪费 20 步……
    GPU->>R4: 第 50 步终于开始 R4

    Note over GPU: 连续批处理（Continuous Batching）
    GPU->>R1: 处理批次 [R1, R2, R3]
    Note over R2: R2 在第 10 步完成
    GPU->>R4: 第 11 步插入 R4
    Note over R3: R3 在第 30 步完成
```

吞吐量改善取决于输出长度差异. 长度一致时,连续批处理与静态批处理相当. 长度不同时,这是常见的情况.

### 分页注意力(页面注意力)

每个请求的关键值缓存是一个连续内存块.随着请求的到来和结束,内存发生碎片化,就像操作系统中的RAM碎片. 4K 词元的请求需要连续 1.28 GB. 即使总共空 2 GB,也可能没有连续 1.28 GB.

从vLLM的 PagedAttention 将操作系统的虚拟内存应用到键值缓存――它不用于每个请求分配连续块,而是分配固定大小的页 (页) ,通常每页 16个词元――页可以位于 GPU 物理内存的任意位置――页表.

```mermaid
graph TD
    subgraph "连续分配（Contiguous Allocation）"
        C1["请求 A：2GB 块"]
        C2["[空闲：0.5GB]"]
        C3["请求 B：1GB 块"]
        C4["[空闲：1.5GB，但已碎片化]"]
    end

    subgraph "PagedAttention"
        P1["页池：256 页，每页 16 个词元"]
        P2["请求 A：页 3,7,12,45,88..."]
        P3["请求 B：页 1,4,9,22,67..."]
        P4["无碎片、无浪费"]
    end
```

页面关注 还支持共享前的**写时复制（Copy-on-write）**如果 50 个请求共享相同的系统提示词,则该提示词的关键值缓存页面只存活一次,由所有 50 个请求引用.

报告称,PagedAttention使内存浪费接近零,约4%,而简单分配约为60-80%.

### 推测解码(推测解码)

解码慢是因为它串行执行:生成一个词元,反进去,再生成下一个.

推测解码用小而快的**草稿模型（Draft Model）**生成 K 个候选词元,再由大型**目标模型（Target Model）**在一次前向传播中处理全部K个候选人,这类似于预填:并行、计算受限且高效. 如果目标模型认同草稿预测,就在一次目标模型前向传播的时间内接受全部K个词元.

```mermaid
graph LR
    D["草稿模型（Draft Model，1B）"] -->|"生成 5 个词元<br/>~5ms"| C["候选词元： the cat sat on the"]
    C --> T["目标模型（Target Model，70B）"]
    T -->|"一次验证全部 5 个<br/>~70ms"| V{"匹配？"}
    V -->|"5 个中 4 个匹配"| A["75ms 接受 4 个词元<br/>串行需 280ms"]
    V -->|"第 5 个位置不匹配"| R["拒绝词元 5<br/>从目标模型重新采样"]
```

加速取决于**接受率（Acceptance Rate）**草稿预测与目标模型一致的频率――Llama 3 8B 为Llama 3 70B 生成草稿时,自然语言任务的典型接受率为70-85%,对应2-3倍解码加速――

推测解码的三种方法:

| 方法 | 草稿来源 | 接受率 | 开销 |
|--------|-------------|-----------------|----------|
| 草稿与目标（Draft-target，Leviathan 等） | 独立小模型 | 70-85% | 草稿模型内存 |
| EAGLE（Li 等） | 目标模型上的轻量头 | 75-90% | 约 1% 额外参数 |
| n 元语法查找（N-gram Lookup） | 词元 n 元语法表 | 40-60% | 可忽略 |

**EAGLE**在目标模型隐藏状态上训练一个小型自归头 (Autoregressive Head),利用目标模型倒数第二层特征预测下一词元的嵌入.

**n 元语法推测解码（N-gram Speculative Decoding）**维护一张来自当前下文或预建语料的 n 元语法续接表――如果草稿匹配与此前出现的内容,例如重复模式,代码或结构化输出,就能在零神经网络开销下生效――平均接受率较低,但每次推基本上没有成本――

推测解码在*数学上精确*,输出分布与目标模型分布完全相同,并非近似――验证步骤确保每个被接受的词的概率,恰好等于目标模型原来的分配概率――

### 前缓存(前缓存)

许多请求共享相同的前,例如聊天机器人的系统提示词、检索增强生成(RAG) 上下文块、少样本示例集──没有前缓存时,每个请求都必须从零重新计算这些共享词元的关键值缓存──

缓存保存常见前的关键值缓存,并跨请求复用──带有已知前的新请求到来时,系统复制或引用已存储的关键值条目,只计算独有的后的关键值──

如果所有请求共享2000个词元的系统提示词,前缓存可为每一个请求省约400ms预填充.

根源树,也称Trie) 实现前缓存,按词元内容索引前──匹配已存在前的请求无需计算即可获得相应键值缓存──树还支持部分前匹配:如果一个2000个词元前有1,500个词元与缓存条目相同,就复用这1,500个,只重算剩余500个.

### 推理引擎 (推理引擎)

生产大语言模型服务主要由三种引擎主导:

| 引擎 | 关键创新 | 最适合 |
|--------|---------------|----------|
| vLLM | PagedAttention、连续批处理 | 通用服务、最高兼容性 |
| SGLang | RadixAttention（前缀缓存）、结构化生成 | 多轮聊天机器人、约束解码 |
| TensorRT-LLM | NVIDIA 内核融合、FP8 量化 | NVIDIA 硬件上的最大单 GPU 吞吐量 |

**vLLM**它支持最广泛的模型,运行于各厂商的GPU (NVIDIA、AMD、Intel),通过PagedAttention和连续批量处理实现强吞吐量.

**SGLang**基于与vLLM相似的基础,增加了前缓存的RadixAttention,以及用于结构化大语言模型程序领域的专用语言 (DSL).如果工作负载涉及多轮对话,工具使用或约束解码 (JSON输出,正则表达式引导生成),SGLang往往可通过前重复获得高于vLLM的2-5倍的性能.

**TensorRT-LLM**将模型编译为优化后的NVIDIA GPU 内核――它融合运算,把注意力,线性变化和激活放在一个内核中,在H100上使用FP8,并集成NVIDIA Triton 推理服务器 进行生产部署――它实现了NVIDIA硬件上最高单个GPU吞吐量,但配置工作更多,而且只能用于NVIDIA GPU――

拉马3 70B 的实际数值:

| 指标 | vLLM | SGLang | TensorRT-LLM |
|--------|------|--------|---------------|
| 吞吐量（1 个用户） | ~50 TPS | ~55 TPS | ~65 TPS |
| 吞吐量（100 个用户） | 总计 ~2,500 TPS | 总计 ~3,200 TPS | 总计 ~3,000 TPS |
| 首词元时间 | ~400ms | ~300ms（前缀命中） | ~350ms |
| 最大上下文 | 128K | 128K | 128K |

### 运算字节比框架 (Ops:Byte Framework)

没有测量,就无法优化.运算字节比告诉你当前受计算限制或内存限制,从而决定哪些优化有效.

```
计算上限（Compute Roof）：GPU 峰值 FLOPS
内存上限（Memory Roof）：peak bandwidth * ops:byte ratio
```

运算字节比较低 (解码、小批次) 时,会触及内存带宽上限. 增加算力,例如提高频率或核心数量,没有帮助.

运算字节比较高 (预填充、大批次) 当,会触及计算上限――优化内存带宽没有帮助――你需要更快的GPU、内核融合 (内核融合) 或降低精度,以获得更多的FLOPS――

| 场景 | ops:byte | 瓶颈 | 优化手段 |
|----------|----------|-------|---------------|
| 预填充，batch=1 | ~4,096 | 计算 | 内核融合、FP8 |
| 解码，batch=1 | ~1 | 内存 | 量化、键值压缩 |
| 解码，batch=32 | ~32 | 内存 | 更大批次、连续批处理 |
| 解码，batch=256 | ~256 | 过渡中 | 两者都重要 |
| 解码，batch=1024 | ~1,024 | 计算 | 内核融合、张量并行（Tensor Parallelism） |

交叉点约为 ops:byte = 156(312 TFLOPS / 2 TB/s) ⋅低于156 时受内存限制,高于156 时受计算限制――连续批量处理通过每次代装入更多词元,使解码接近这个交叉点――

```figure
context-window-slide
```

## 动手实现(建立它)

### 第1步:从零实现键值缓存(第一步:从零实现键值缓存)

构建多键值缓存,按层,按头储存键值投影,并展示内存增长规则.

```python
import numpy as np

class KVCache:
    def __init__(self, num_layers, num_heads, head_dim, max_seq_len, dtype=np.float16):
        self.num_layers = num_layers
        self.num_heads = num_heads
        self.head_dim = head_dim
        self.max_seq_len = max_seq_len
        self.dtype = dtype

        self.k_cache = np.zeros(
            (num_layers, num_heads, max_seq_len, head_dim), dtype=dtype
        )
        self.v_cache = np.zeros(
            (num_layers, num_heads, max_seq_len, head_dim), dtype=dtype
        )
        self.seq_len = 0

    def update(self, layer_idx, new_keys, new_values):
        num_new = new_keys.shape[1]
        end = self.seq_len + num_new
        self.k_cache[layer_idx, :, self.seq_len:end, :] = new_keys
        self.v_cache[layer_idx, :, self.seq_len:end, :] = new_values
        return (
            self.k_cache[layer_idx, :, :end, :],
            self.v_cache[layer_idx, :, :end, :]
        )

    def advance(self, num_tokens):
        self.seq_len += num_tokens

    def memory_bytes(self):
        return self.k_cache.nbytes + self.v_cache.nbytes

    def used_bytes(self):
        per_token = 2 * self.num_layers * self.num_heads * self.head_dim * np.dtype(self.dtype).itemsize
        return per_token * self.seq_len
```

### 第2步:带键值缓存的注意力(第二步:注意KV缓存)

简化多头注意力,在解码步骤中使用键值缓存.

```python
def scaled_dot_product_attention(query, keys, values):
    head_dim = query.shape[-1]
    scores = np.matmul(query, keys.transpose(0, 1, 3, 2)) / np.sqrt(head_dim)
    seq_len_q = scores.shape[-2]
    seq_len_k = scores.shape[-1]
    if seq_len_q > 1:
        mask = np.triu(np.ones((seq_len_q, seq_len_k), dtype=np.float32), k=seq_len_k - seq_len_q + 1)
        scores = scores + mask * (-1e9)
    max_scores = np.max(scores, axis=-1, keepdims=True)
    exp_scores = np.exp(scores - max_scores)
    attn_weights = exp_scores / np.sum(exp_scores, axis=-1, keepdims=True)
    return np.matmul(attn_weights, values)


class MultiHeadAttention:
    def __init__(self, d_model, num_heads):
        self.num_heads = num_heads
        self.head_dim = d_model // num_heads
        scale = np.sqrt(2.0 / d_model)
        self.W_q = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_k = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_v = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_o = np.random.randn(d_model, d_model).astype(np.float32) * scale

    def forward(self, x, kv_cache=None, layer_idx=0):
        batch, seq_len, d_model = x.shape
        Q = np.matmul(x, self.W_q).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        K = np.matmul(x, self.W_k).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        V = np.matmul(x, self.W_v).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)

        if kv_cache is not None:
            K_full, V_full = kv_cache.update(layer_idx, K[0], V[0])
            K = K_full[np.newaxis, :, :, :]
            V = V_full[np.newaxis, :, :, :]
            if seq_len == 1:
                kv_cache.advance(1)

        attn_out = scaled_dot_product_attention(Q, K, V)
        attn_out = attn_out.transpose(0, 2, 1, 3).reshape(batch, -1, d_model)
        return np.matmul(attn_out, self.W_o)
```

### 第3步:连续批处理模拟器(步骤3:连续批处理模拟器)

模拟静态批处理与连续批处理调度差异

```python
import heapq

class Request:
    def __init__(self, request_id, prompt_tokens, output_tokens, arrival_step):
        self.request_id = request_id
        self.prompt_tokens = prompt_tokens
        self.output_tokens = output_tokens
        self.arrival_step = arrival_step
        self.tokens_generated = 0
        self.start_step = None
        self.end_step = None

    def is_done(self):
        return self.tokens_generated >= self.output_tokens


def simulate_static_batching(requests, batch_size):
    step = 0
    completed = []
    queue = list(requests)
    queue.sort(key=lambda r: r.arrival_step)

    while queue:
        batch = []
        while queue and len(batch) < batch_size:
            r = queue.pop(0)
            r.start_step = max(step, r.arrival_step)
            batch.append(r)

        if batch:
            step = max(step, max(r.start_step for r in batch))
            max_output = max(r.output_tokens for r in batch)
            for r in batch:
                r.tokens_generated = r.output_tokens
                r.end_step = step + max_output
            step += max_output
            completed.extend(batch)

    return completed


def simulate_continuous_batching(requests, batch_size):
    step = 0
    completed = []
    queue = sorted(requests, key=lambda r: r.arrival_step)
    queue_idx = 0
    active = []
    waiting = []

    while queue_idx < len(queue) or active or waiting:
        while queue_idx < len(queue) and queue[queue_idx].arrival_step <= step:
            waiting.append(queue[queue_idx])
            queue_idx += 1

        while waiting and len(active) < batch_size:
            r = waiting.pop(0)
            r.start_step = step
            active.append(r)

        if not active:
            if waiting:
                step += 1
                continue
            elif queue_idx < len(queue):
                step = queue[queue_idx].arrival_step
                continue
            else:
                break

        for r in active:
            r.tokens_generated += 1

        done = [r for r in active if r.is_done()]
        for r in done:
            r.end_step = step + 1
            completed.append(r)
        active = [r for r in active if not r.is_done()]

        step += 1

    return completed


def batching_stats(completed):
    latencies = [r.end_step - r.arrival_step for r in completed]
    total_time = max(r.end_step for r in completed) - min(r.arrival_step for r in completed)
    total_tokens = sum(r.output_tokens for r in completed)
    return {
        "avg_latency": np.mean(latencies),
        "p50_latency": np.median(latencies),
        "p99_latency": np.percentile(latencies, 99),
        "total_time": total_time,
        "throughput": total_tokens / total_time if total_time > 0 else 0,
    }
```

### 第4步:前缓存(步骤4:预写缓存)

基于字典树 (字典树) 的前缓存,为共享前存储键值条目.

```python
class TrieNode:
    def __init__(self):
        self.children = {}
        self.kv_data = None
        self.hit_count = 0


class PrefixCache:
    def __init__(self, max_entries=1000):
        self.root = TrieNode()
        self.max_entries = max_entries
        self.total_entries = 0
        self.hits = 0
        self.misses = 0

    def _walk(self, token_ids):
        node = self.root
        depth = 0
        for tid in token_ids:
            if tid not in node.children:
                break
            node = node.children[tid]
            depth += 1
        return node, depth

    def lookup(self, token_ids):
        node, depth = self._walk(token_ids)
        if depth > 0:
            self.hits += 1
            current = self.root
            for tid in token_ids[:depth]:
                current = current.children[tid]
                current.hit_count += 1
            kv_entries = []
            current = self.root
            for tid in token_ids[:depth]:
                current = current.children[tid]
                if current.kv_data is not None:
                    kv_entries.append(current.kv_data)
            return depth, kv_entries
        self.misses += 1
        return 0, []

    def insert(self, token_ids, kv_per_token):
        node = self.root
        for i, tid in enumerate(token_ids):
            if tid not in node.children:
                if self.total_entries >= self.max_entries:
                    return i
                node.children[tid] = TrieNode()
                self.total_entries += 1
            node = node.children[tid]
            if i < len(kv_per_token):
                node.kv_data = kv_per_token[i]
        return len(token_ids)

    def hit_rate(self):
        total = self.hits + self.misses
        return self.hits / total if total > 0 else 0.0
```

### 第5步:推测解码模拟器(第5步: 猜测解码模拟器)

以可配置接受率模拟草稿与目标模型的推测解码

```python
class DraftModel:
    def __init__(self, vocab_size, acceptance_rate=0.8):
        self.vocab_size = vocab_size
        self.acceptance_rate = acceptance_rate

    def generate(self, context, num_tokens):
        tokens = np.random.randint(0, self.vocab_size, size=num_tokens)
        return tokens

    def get_probs(self, context, token):
        probs = np.random.dirichlet(np.ones(self.vocab_size))
        return probs


class TargetModel:
    def __init__(self, vocab_size):
        self.vocab_size = vocab_size

    def get_probs(self, context, tokens=None):
        if tokens is not None:
            return [np.random.dirichlet(np.ones(self.vocab_size)) for _ in tokens]
        return np.random.dirichlet(np.ones(self.vocab_size))


def speculative_decode(draft_model, target_model, context, num_speculative=5,
                       draft_cost=1.0, target_cost=10.0, verify_cost=12.0):
    total_tokens = 0
    total_cost = 0.0
    accepted_counts = []
    context = list(context)

    max_tokens = 100

    while total_tokens < max_tokens:
        draft_tokens = draft_model.generate(context, num_speculative)
        total_cost += draft_cost * num_speculative

        target_probs = target_model.get_probs(context, draft_tokens)
        total_cost += verify_cost

        accepted = 0
        for i, token in enumerate(draft_tokens):
            draft_p = draft_model.get_probs(context + list(draft_tokens[:i]), token)
            target_p = target_probs[i]

            r = np.random.random()
            acceptance_prob = min(1.0, target_p[token] / (draft_p[token] + 1e-10))

            if r < draft_model.acceptance_rate:
                accepted += 1
                context.append(token)
                total_tokens += 1
            else:
                new_token = np.random.choice(draft_model.vocab_size, p=target_p)
                context.append(new_token)
                total_tokens += 1
                break

        accepted_counts.append(accepted)

        if accepted == num_speculative:
            bonus_probs = target_model.get_probs(context)
            bonus_token = np.random.choice(draft_model.vocab_size, p=bonus_probs)
            context.append(bonus_token)
            total_tokens += 1

    sequential_cost = total_tokens * target_cost
    return {
        "total_tokens": total_tokens,
        "speculative_cost": total_cost,
        "sequential_cost": sequential_cost,
        "speedup": sequential_cost / total_cost if total_cost > 0 else 1.0,
        "avg_accepted": np.mean(accepted_counts),
        "acceptance_rate": np.mean(accepted_counts) / num_speculative,
    }


def compare_speculation_strategies(vocab_size=1000, num_trials=20):
    results = {}

    for name, acceptance_rate, spec_tokens in [
        ("Draft-target (8B->70B)", 0.78, 5),
        ("EAGLE", 0.85, 6),
        ("N-gram", 0.50, 4),
        ("No speculation", 0.0, 0),
    ]:
        if spec_tokens == 0:
            results[name] = {
                "speedup": 1.0,
                "acceptance_rate": 0.0,
                "avg_accepted": 0.0,
            }
            continue

        trial_results = []
        for _ in range(num_trials):
            draft = DraftModel(vocab_size, acceptance_rate=acceptance_rate)
            target = TargetModel(vocab_size)
            context = list(np.random.randint(0, vocab_size, size=10))
            result = speculative_decode(draft, target, context, num_speculative=spec_tokens)
            trial_results.append(result)

        results[name] = {
            "speedup": np.mean([r["speedup"] for r in trial_results]),
            "acceptance_rate": np.mean([r["acceptance_rate"] for r in trial_results]),
            "avg_accepted": np.mean([r["avg_accepted"] for r in trial_results]),
        }

    return results
```

### 第6步:键值缓存内存分析器(第6步:KV缓存内存分析器)

计算真实模型配置的关键值缓存内存需求――

```python
MODEL_CONFIGS = {
    "Llama-3-8B": {
        "num_layers": 32, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 8, "gqa": True,
    },
    "Llama-3-70B": {
        "num_layers": 80, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 70, "gqa": True,
    },
    "Llama-3-405B": {
        "num_layers": 126, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 405, "gqa": True,
    },
    "Mistral-7B": {
        "num_layers": 32, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 7, "gqa": True,
    },
    "GPT-4-est": {
        "num_layers": 120, "num_kv_heads": 96, "head_dim": 128,
        "model_params_b": 1800, "gqa": False,
    },
}


def kv_cache_memory(config, seq_len, dtype_bytes=2):
    per_token = 2 * config["num_layers"] * config["num_kv_heads"] * config["head_dim"] * dtype_bytes
    total = per_token * seq_len
    return {
        "per_token_bytes": per_token,
        "per_token_kb": per_token / 1024,
        "total_bytes": total,
        "total_mb": total / (1024 ** 2),
        "total_gb": total / (1024 ** 3),
    }


def memory_budget(config, gpu_memory_gb, model_dtype_bytes=2, kv_dtype_bytes=2):
    model_memory_gb = config["model_params_b"] * 1e9 * model_dtype_bytes / (1024 ** 3)
    overhead_gb = gpu_memory_gb * 0.1
    available_for_kv = gpu_memory_gb - model_memory_gb - overhead_gb

    if available_for_kv <= 0:
        return {"error": "Model does not fit in GPU memory", "model_memory_gb": model_memory_gb}

    per_token = 2 * config["num_layers"] * config["num_kv_heads"] * config["head_dim"] * kv_dtype_bytes
    max_tokens = int(available_for_kv * (1024 ** 3) / per_token)

    return {
        "gpu_memory_gb": gpu_memory_gb,
        "model_memory_gb": round(model_memory_gb, 1),
        "overhead_gb": round(overhead_gb, 1),
        "available_for_kv_gb": round(available_for_kv, 1),
        "max_total_tokens": max_tokens,
        "max_users_at_2k": max_tokens // 2048,
        "max_users_at_4k": max_tokens // 4096,
        "max_users_at_32k": max_tokens // 32768,
    }
```

## 实际应用 (使用它)

使用vLLM:

```python
from vllm import LLM, SamplingParams

llm = LLM(
    model="meta-llama/Meta-Llama-3-70B-Instruct",
    tensor_parallel_size=4,
    enable_prefix_caching=True,
    max_model_len=8192,
    gpu_memory_utilization=0.9,
)

params = SamplingParams(temperature=0.7, max_tokens=256)
outputs = llm.generate(["Explain inference optimization in one paragraph."], params)
```

使用SGLang 实现前缓存与结构化输出:

```python
import sglang as sgl

@sgl.function
def classify(s, text):
    s += sgl.system("You are a classifier. Output JSON only.")
    s += sgl.user(f"Classify this text: {text}")
    s += sgl.assistant(sgl.gen("result", regex=r'\{"label": "(positive|negative|neutral)"\}'))

runtime = sgl.Runtime(model_path="meta-llama/Meta-Llama-3-70B-Instruct", tp_size=4)
sgl.set_default_backend(runtime)

results = classify.run_batch([
    {"text": "This product is amazing!"},
    {"text": "Terrible experience."},
    {"text": "It was okay I guess."},
])
```

使用TensorRT-LLM:

```python
import tensorrt_llm
from tensorrt_llm.runtime import ModelRunner

runner = ModelRunner.from_dir("./llama-70b-trt-engine/", rank=0)

outputs = runner.generate(
    batch_input_ids=[tokenizer.encode("Explain KV caching.")],
    max_new_tokens=256,
    temperature=0.7,
)
```

## 交付成果(发送它)

本课产出:
- `outputs/skill-inference-optimization.md`用于诊断和优化大语言模型推理服务的技能

## 练习(练习)

1. 修改键值缓存分析器,比较FP16、FP8 和INT4键值缓存量化――针对4K上下面的Llama 3 70B,计算三种精度在4张A100-80GB上最大发发用户数量――INT4键值化应大致增加用户容量至4倍――

2. 扩展连续批量处理模拟器,跟踪GPU利用率,即每步已填充的批量位的比例――使用输出长度服从帕累托分布的50个请求,绘制静态和连续批量处理的利用率随着时间变化曲线――连续批量处理应保持80%以上的利用率――

3. 实现分组查询注意力(集成查询注意力,GQA) 版本的键值缓存,使 `num_kv_heads < num_query_heads`拉马370B有64个查询头,但只有8个关键值头.

4. 构建使用最近最少使用(最近使用最小,LRU) 淘汰的前缓存──将最大_入口 设为500,生成1,000个请求,其中60%共享5个常见前之一──测量命中率,并与无限缓存比较──良好的淘汰策略应任务中位率保持在55%以上──

5. 扩展推测解码模拟器,实现EAGLE-2风格的树式推测――不再生成K个草稿词元的单链,而是产生候选树,例如3层、每层2个分支,共8个叶候选――比较每轮验证接受的总词元数与线性推测的差异――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 预填充（Prefill） | “处理提示词” | 并行计算所有输入词元的注意力；完整矩阵乘法使 GPU 核心忙碌，因此受计算限制 |
| 解码（Decode） | “生成词元” | 每次前向传播产生一个词元，每次读取完整模型权重；计算先于下一批权重到达而结束，因此受内存限制 |
| 键值缓存（KV Cache） | “缓存注意力状态” | 存储所有先前词元的键值投影，避免每个解码步骤重算，以内存换计算 |
| 连续批处理（Continuous Batching） | “动态批处理” | 任一请求完成后立即向运行批中插入新请求，每次解码迭代评估，而不等待整批完成 |
| 分页注意力（PagedAttention） | “键值缓存的虚拟内存” | 以固定大小页而非连续块分配键值缓存，消除内存碎片，并支持共享前缀的写时复制 |
| 推测解码（Speculative Decoding） | “起草并验证” | 快速草稿模型提出多个词元，再由目标模型一次前向传播验证；数学精确，可提速 2-3 倍 |
| EAGLE | “自推测解码” | 在目标模型自身隐藏状态上训练轻量头的推测解码变体，接受率高于独立草稿模型 |
| 前缀缓存（Prefix Caching） | “复用系统提示词键值” | 保存常见前缀（系统提示词、少样本示例）的已算键值条目，跨请求复用以跳过冗余预填充 |
| 运算字节比（Ops:byte Ratio） | “算术强度” | 计算运算数与内存读取字节数之比，决定工作负载受计算限制（高比值）还是内存限制（低比值） |
| 首词元时间（Time to First Token，TTFT） | “TTFT” | 从接收请求到产生首个输出词元的延迟，长提示词时主要由预填充时间决定 |

## 延伸阅读(进一步阅读)

-                                                                                                                                                                                                                                                               
- 通过推测解码实现变压器 快速推理  (快速推理) 2023:奠基论文,证明草稿和验证推测可以在获得2-3倍的加速同时,保持精确的目标模型分布
- ,EAGLE:推测采样需要重新思考特征不确定性(2024):在目标模型本身特征上训练头,而不是使用独立草稿模型,从而提高接受率
- 等,SGLang:高效执行结构化语言模型程序(2024):引入用于前缓存的RadixAttention,以及多次大语言模型调用程序的编程模型
- 威廉姆斯等,屋顶线:面向多核结构的直观可视化性能模型 (2009):最初的屋顶线模型论文,以运算字节比分析计算和内存瓶的框架形式化
