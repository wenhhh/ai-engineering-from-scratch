# 键值缓存、Flash Attention 与推理优化(KV कैश, फ्लैश ध्यान और इन्फरेंस अनुकूलन)

>  प्रशिक्षण  समयक्रम,  अव अवयव बिंदु गणना प्रतिबंध; 推理  समयक्रम, 内存 प्रतिबंध──瓶不同,技巧也不同──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~75 分钟

## 问题(प्रश्न)

朴素自归解码器生成 $N$个词元需要 $O(N^2)$工作量, प्रत्येक चरण में पूर्ण पूर्व重算注意力──4K 词元响应 में 16M बार ध्यान संचालन की आवश्यकता होती है, अधिकांश冗余── पूर्व词元 की प्रत्येक छिपी हुई स्थिति एक बार गणना हो जाने पर, केवल पूर्व सभी कैश की कुंजी और मूल्य गणना ध्यान के लिए नए शब्द का उपयोग करना आवश्यक है──

इसके अलावा, ध्यान स्वयं बड़ी मात्रा में डेटा को स्थानांतरित करता है। मानक ध्यान को भौतिक रूप से N×N 分数矩阵、N×d softmax 输出、N×d अंतिम आउटपुट, उच्च बैंडविड्थ मेमोरी,HBM) के लिए अधिक से अधिक पढ़ना।

 दो तत्वों में से एक है दाव आदि के उन्नति,  अग्रिम विचार  धीमी से  त्वरित हो जाएगा:

1. **键值缓存（Key-Value Cache，KV Cache）。**保存 प्रत्येक पूर्व词元的 K、V向量──新词元注意只需一个查询对缓存键计算,每生成步骤从 $O(N^2)$降为 $O(N)$
2. **Flash Attention。**ध्यान के लिए, पूर्ण एन×एन 矩阵 को एचबीएम में प्रवेश करने से रोकें──softmax तथा矩阵乘法 सभी स्थैतिक随机存储存储器 में पूरा करें──A100 上实际耗时快24倍,H100 配合FP8 快510倍──

2026 तक, दोनों लोकप्रिय हो चुके हैं। सभी उत्पादन तकनीकें उन्हें उपयोग करने का अनुमान लगा रही हैं।

## 概念(कन्सेप्ट)

![KV 缓存增长与 Flash Attention 分块](../assets/kv-cache-flash-attn.svg)

### KV 缓存数学(KV कैश गणित)

प्रत्येक क्वेरी स्तर, प्रत्येक शब्द, सभी केवी के माध्यम सेः

```
bytes_per_token_per_layer = 2 * n_kv_heads * d_head * dtype_size
                          ^
                          K 和 V
```

对于7B 模型,32 层、32 头(全部用于K 和 V) 、d_head=128、fp16:

```
每词元每层 = 2 * 32 * 128 * 2 = 16384 字节 (16 KiB)
每词元（32 层）= 512 KiB
每 32K 上下文 = 16 GiB
```

                                                                                                                                                                                                                                                              

```
每词元每层 = 2 * 8 * 128 * 2 = 4096 字节 (4 KiB)
每 32K 上下文 = 10 GiB
```

32K के 10 GiB के 128K के 40 GiB तक बढ़कर, 1 के बैट में केवल KV 缓存 ही पूरे 40 GB A100 显存占成.

**GQA 带来 KV 缓存收益。**64 केवी के साथ एमएचए 8 गुना अधिक होगा, 32K के समय में लगभग 80 गिब; एमएलए में और अधिक संपीड़न होगा।

拖动各维度,观察缓存大小变化──增大序列长度或批次,看看它多快超过单张GPU容量:

```figure
kv-cache-sizer
```

### फ्लैश ध्यान:分块技巧(फ्लैश ध्यान  टाइलिंग ट्रिक)

标准注意力:

```
S = Q @ K^T          （HBM 读取，N×N，HBM 写入）
P = softmax(S)       （HBM 读取，HBM 写入）
O = P @ V            （HBM 读取，HBM 写入）
```

तीन बार एचबीएम 往返──H100 का एचबीएम 带宽为3TB/s,SRAM为30TB/s──相对于全部留在片上,每次HBM 往返都会慢10倍──

फ्लैश ध्यानः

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

प्रत्येक खंड एक बार HBM 往返,总内存占用从 $O(N^2)$降到 $O(N)$ विपरीत दिशा में प्रसारित भारोत्तोलन के भाग को पूर्व दिशा में मूल्य में, और न कि भंडारण में, और अधिक बचत में रखा गया है।

**数值技巧。**流式 softmax 跨块维护 `(max, sum)`, गारंटी अंतिम पुनरावृत्ति सटीक¬ नहीं निकट; हटाने fp16 गैर-संबद्ध, फ्लैश ध्यान मानक ध्यान के साथ एक ही विशेषता के लिए आउटपुट

**版本演进：**

| 版本 | 年份 | 关键变化 | 参考硬件加速比 |
|---------|------|-----------|-------------------------------|
| Flash 1 | 2022 | SRAM 分块内核 | A100 上 2× |
| Flash 2 | 2023 | 更好的并行性、因果优先顺序 | A100 上 3× |
| Flash 3 | 2024 | Hopper 异步、FP8 | H100 上 1.5–2×（约 740 TFLOPs FP16） |
| Flash 4 | 2026 | Blackwell 五阶段流水线、软件 exp2 | 推理优先，初期仅前向 |

फ्लैश 4 के GQA और परिवर्तन के लिए समर्थन अभी भी जारी है।

### 推测解码:另一项延迟收益(अन्य विलंबता जीत

低成本模型提出 N 个词元,大模型并行验证全部 N 个. यदि k 个词元 स्वीकार करें, तो एक बार बड़े मॉडल के साथ प्रसारण को पूरा करें k 次生成──代码与散文中典型 k=35──

2026 वर्ष की योजनाः
- **EAGLE 2 / Medusa。**集成草稿头,共享验证模型隐藏状态──无质量损失地加速23倍──
- **使用草稿模型的推测解码（Speculative decoding with draft model）。**消费级硬件上加速24倍
- **前瞻解码（Lookahead decoding）。**जैकोबी 代,无需草稿模型──较小众,但无需额外模型成本──

### 连续批处理 (लगातार खेप)

经典批量推理等最慢序列完成才开始新批次,短响应提前结束时会浪费GPU──

连续批处理最早由Orca 提供,如今用于vLLM、TensorRT-LLM、SGLang:旧请求一结束,立即换入新请求──典型聊天负载吞吐量提高510倍──

### 分页注意力:将 KV 缓存视为虚拟内存(PagedAttention  KV कैश वर्चुअल मेमोरी के रूप में)

यह vLLM का एक संकेत है। यह 16 词元块分布 पर KV 缓存, पृष्ठ सारणी को भौतिक ब्लॉक में मानचित्रित करेगा। यह KV के साथ-साथ साझा करने में मदद करता है।

```figure
flash-attention-memory
```

## 动手实现(यह निर्माण)

```figure
iso-machine {"machine":"kv-cache"}
```

参见 `code/main.py`या इसके Rust 移植 संस्करण `code/main.rs`运行 रुस्ट 版本:`rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson` हम इसे पूरा करते हैंः

1. 朴素 $O(N^2)$增量解码器──
2. उपयोग KV 缓存的 $O(N)$解码器──
3. 模拟 फ्लैश ध्यान 运行最大值算法分块软max──

### 第 1 步:KV 缓存(चरण 1: KV कैश)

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

很简单: प्रत्येक स्तर में K  V  量 के लगातार शब्द के क्रम में अतिरिक्त शब्द

### 第 2 步:分块 softmax(चरण 2: टाइल softmax)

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

 आउटपुट एवं एक बार `softmax(qK) V`एक ही है, लेकिन किसी भी समय काम करने के लिए केवल `tile × d_head`块, बजाय अपूर्ण `N × d_head`

### 第 3 步:比较朴素与缓存解码(चरण 3: साफ़ और कैश किए गए डिकोडिंग की तुलना करें)

计算注意力操作数── दो解码器执行的查询键比较次数相同:第 `t`步关注 `t`个词元, इसलिए कुल गणना 1 + 2 + ... + N = N(N+1)/2──代码使用 N = 10, प्रत्येक解码器都打印 55──生成 100 个词元时,两者都执行 5050 次比较──缓存节省是K与V投影──没有缓存时,每一步都必须为完整前重新计算 K和V,因此生成 100 个词元会计算 5050 个词元状态;缓存使用后,每个词元的K和V只计算一次,同样生成任务只需要计算100 个词元状态──

## 实际应用(इसे उपयोग करें)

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

वीएलएलएम 生产部署:

```bash
pip install vllm
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --tensor-parallel-size 4 \
    --max-model-len 32768 \
    --enable-prefix-caching \
    --kv-cache-dtype fp8
```

跨请求前缓存是2026 के महत्वपूर्ण लाभ:相同系统提示词、少样本示例或长上下文文档可跨调用重复使用 KV──对反复使用工具提示词的智能体负载,前缓存通常带来5倍吞吐量──

## 交付成果(जहाज यह)

参见 `outputs/skill-inference-optimizer.md` इस कौशल के लिए नई सिफारिशों के लिए ध्यान केंद्रित करने के लिए चयन करें  KV 缓存策略、量化与推测解码──

## 练习(अनुশীলन)

1. **简单。**运行 `code/main.py`                                                                                                                                                                                                                                                              
2. **中等。**实现前缓存:给定提示词 P 和多个补充,对 P 做一次前向传播填充 KV 缓存,然后为各补充全分支――测量相比比对每次重新编码 P 的加速比──
3. **困难。**实现玩具 PagedAttention: उपयोग फिक्स्ड 16 词元块和空列表管理 KV 缓存──序列结束时将块归归池──模拟 1,000 बार अलग-अलग लंबाई में बातचीत,对比连续分配的内存碎片──

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Dao 等（2022）：FlashAttention：具备 IO 感知的快速省内存精确注意力（FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness）](https://arxiv.org/abs/2205.14135): फ्लैश 1
- [Dao（2023）：FlashAttention-2：通过更好的并行与工作划分加速注意力（FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning）](https://arxiv.org/abs/2307.08691): फ्लैश 2
- [Shah 等（2024）：FlashAttention-3：通过异步与低精度实现快速准确的注意力（FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision）](https://arxiv.org/abs/2407.08608): फ्लैश 3..
- [FlashAttention-4 发布说明（Dao-AILab，2026）](https://github.com/Dao-AILab/flash-attention): ब्लैकवेल 五阶段流水线与软件 exp2 技巧; गोदाम README
- [Kwon 等（2023）：用 PagedAttention 高效管理大语言模型服务内存（Efficient Memory Management for Large Language Model Serving with PagedAttention）](https://arxiv.org/abs/2309.06180):vLLM 论文。
- [Leviathan 等（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192): सुझाव
- [Li 等（2024）：EAGLE：推测采样需要重新思考特征不确定性（EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty）](https://arxiv.org/abs/2401.15077):本课集成草稿方案 के ईजीएलई-1/2 论文
- [Cai 等（2024）：Medusa：具有多个解码头的简易大语言模型推理加速框架（Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads）](https://arxiv.org/abs/2401.10774): विंग एग्ल ऎथ्थ提及的 मेडुसा 方案──
- [vLLM 文档：分页注意力（PagedAttention）](https://docs.vllm.ai/en/latest/design/kernel/paged_attention.html)                                                                                                                                                                                                                                                              
