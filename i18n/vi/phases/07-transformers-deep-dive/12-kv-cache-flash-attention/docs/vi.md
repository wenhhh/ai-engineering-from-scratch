# 键值缓存、Flash Attention 与推理优化(KV Cache, Flash Attention & Inference Optimization)

> 训练是并行的,受浮点计算限制;推理是串行的,受内存限制──瓶不同,技巧也不同──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~75 分钟

## 问题(Vấn đề)

朴素自归解码器生成 $N$个词元需要 $O(N^2)$工作量,每步都对完整前重算注意力──4K 词元响应需要16M次注意操作,大部分冗余──每个隐藏状态的前词元 once calculated就确定,只需使用新词元查询对前所有缓存的键和值计算注意力──

Ngoài ra, sự chú ý tự mình di chuyển rất nhiều dữ liệu.  Kiểm tra tiêu chuẩn: N×N phân số矩阵、N×d softmax 输出、N×d 最终输出, đối với lưu trữ băng thông cao, HBM) 读写过多──N≥2K 时, sự chú ý trước được hạn chế trong lưu trữ, tiếp nhận FLOPs 限制──

Hai điều này đều xuất phát từ sự nâng cao của người Dao, sẽ đi từ suy nghĩ chậm lại thành nhanh chóng:

1. **键值缓存（Key-Value Cache，KV Cache）。**保存每个前词元的 K、V向量──新词元注意只需一个查询对缓存键计算,每生成步骤从 $O(N^2)$降为 $O(N)$
2. **Flash Attention。**Để tập trung vào các khối, làm cho toàn bộ N×N 矩阵 không bước vào HBM。softmax và矩阵乘法全部在静态随机存储存储器 (static Random-Access Memory,SRAM) hoàn thành。A100 上实际耗时快24倍,H100 配合FP8 快510倍。

Đến năm 2026, hai thứ đã phổ biến. Tất cả các công nghệ sản xuất đã được sử dụng, tất cả các mô hình trước mặt đều được phép sử dụng Flash Attention.

## 概念(The Concept)

![KV 缓存增长与 Flash Attention 分块](../assets/kv-cache-flash-attn.svg)

### KV 缓存数学(KV cache toán học)

Mỗi giải mã tầng, mỗi từ, qua tất cả các KV đầu:

```
bytes_per_token_per_layer = 2 * n_kv_heads * d_head * dtype_size
                          ^
                          K 和 V
```

Đối với mô hình 7B, 32 层、32 头(全部用于 K 和 V) 、d_head=128、fp16:

```
每词元每层 = 2 * 32 * 128 * 2 = 16384 字节 (16 KiB)
每词元（32 层）= 512 KiB
每 32K 上下文 = 16 GiB
```

Đối với Llama 3 70B,80 层 d_head=128  GQA có 8 đầu KV:

```
每词元每层 = 2 * 8 * 128 * 2 = 4096 字节 (4 KiB)
每 32K 上下文 = 10 GiB
```

10 GiB trong 32K trong 128K tăng lên 40 GiB, trong số lượng lớn 1 giờ chỉ có KV 缓存 sẽ chiếm toàn bộ 40 GB A100 显存.

**GQA 带来 KV 缓存收益。**Sử dụng 64 đầu KV MHA sẽ đạt 8 lần lớn hơn, trong 32K khoảng 80 GiB; MLA sẽ được nén hơn.

拖动各维度,观察缓存大小变化――增大序列长度或批次,看看它多快超过单张GPU容量:

```figure
kv-cache-sizer
```

### Flash Attention:分块技巧(Flash Attention  thủ thuật làm gạch)

标准注意力:

```
S = Q @ K^T          （HBM 读取，N×N，HBM 写入）
P = softmax(S)       （HBM 读取，HBM 写入）
O = P @ V            （HBM 读取，HBM 写入）
```

三次 HBM 往返──H100 của HBM 带宽为 3 TB/s,SRAM为 30 TB/s──相对于全部留在片上,每次 HBM 往返都会慢10倍──

Lưu ý:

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

Mỗi khối một lần HBM 往返,总内存占用从 $O(N^2)$降到 $O(N)$❖ chống lại chuyển tải trọng phần chuyển động trước, thay vì lưu trữ chúng, tiếp tục tiết kiệm nội dung.

**数值技巧。**流式 softmax 跨块维护 `(max, sum)`, đảm bảo kết quả kết quả kết hợp chính xác không gần gũi; loại bỏ fp16 không kết hợp, Flash Attention với tiêu chuẩn chú ý đầu ra từng bit giống nhau.

**版本演进：**

| 版本 | 年份 | 关键变化 | 参考硬件加速比 |
|---------|------|-----------|-------------------------------|
| Flash 1 | 2022 | SRAM 分块内核 | A100 上 2× |
| Flash 2 | 2023 | 更好的并行性、因果优先顺序 | A100 上 3× |
| Flash 3 | 2024 | Hopper 异步、FP8 | H100 上 1.5–2×（约 740 TFLOPs FP16） |
| Flash 4 | 2026 | Blackwell 五阶段流水线、软件 exp2 | 推理优先，初期仅前向 |

Flash 4 发布时仅支持前向传播,训练仍使用 Flash 3──Flash 4 的 GQA 和变长支持尚待实现(2026年中)。

### 推测解码:另一项延迟收益(Khóa toán suy đoán  chiến thắng độ trễ khác)

低成本模型提出 N 个词元,大模型并行验证全部 N 个. Nếu chấp nhận k 个词元,就用一次大模型前向传播完成 k 次生成──代码与散文中典型 k=35──

Chương trình thông tin năm 2026:
- **EAGLE 2 / Medusa。**集成草稿头,共享验证模型隐藏状态──无质量损失地加速 23倍──
- **使用草稿模型的推测解码（Speculative decoding with draft model）。**消费级硬件 tăng tốc 24 倍
- **前瞻解码（Lookahead decoding）。**Jacobi 代, không cần mô hình bản thảo, nhưng không cần thêm chi phí mô hình.

### 连续批处理 (đưa hàng liên tục)

经典批量推理等最慢序列完成才开始新批次,短响提前结束时会浪费GPU──

连续批处理最早由Orca提供,如今用于vLLM、TensorRT-LLM、SGLang:旧请求一结束,立即换入新请求──典型聊天负载吞吐量提高510倍──

### 分页注意力:将 KV 缓存视为虚拟内存(PagedAttention  KV cache như bộ nhớ ảo)

Đây là chức năng của vLLM. KV 缓存 theo 16 词元块 phân phối, bảng sẽ lập lập luận vị trí được phân phối vào các khối vật lý. Nó hỗ trợ trong các tệp cùng tệp cùng tệp cùng tệp cùng tệp.

```figure
flash-attention-memory
```

## 动手实现(Construit It)

```figure
iso-machine {"machine":"kv-cache"}
```

参见 `code/main.py`Hoặc Rust 移植 phiên bản `code/main.rs`△运行 Rust 版本:`rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson`❖ Chúng tôi thực hiện:

1. 朴素 $O(N^2)$增量解码器──
2. Sử dụng KV 缓存的 $O(N)$解码器.
3. 模拟 Flash Attention 运行最大值算法分块软max──

### 第 1 步:KV 缓存(Bước 1: KV cache)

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

很简单: trong mỗi tầng  mỗi danh sách liên tục thêm từng từ từ của K V 向量

### 第 2 步:分块 softmax(Bước 2: tiệm mềmmax)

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

输出与一次性 `softmax(qK) V`Ưu điểm của tôi là giống nhau, nhưng bất cứ lúc nào cũng chỉ là Ưu điểm của tôi.`tile × d_head`块, chứ không hoàn chỉnh `N × d_head`

### 第 3 步:比较朴素与缓存解码(Bước 3: So sánh mã hóa ngây thơ so với mã hóa cache)

计算注意力操作数──两个解码器执行的查询键比较次数相同:第 `t`步关注 `t`Vì vậy, tổng số là 1 + 2 + ... + N = N(N+1)/2。代码 sử dụng N = 10, cho mỗi giải mã đều in 55。 tạo 100 个词元时, cả hai đều thực hiện 5050 次比较。缓存节省 là K và V 投影。 không có缓存时, mỗi bước phải được hoàn chỉnh trước tiên 重新计算 K 和 V, do đó tạo 100 个词元会计算 5050 个词元状态; sau khi sử dụng缓存, mỗi từ K và V chỉ tính một lần, tương tự như nhiệm vụ tạo chỉ cần tính 100 个词元状态。

## 实际应用( Sử dụng nó)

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

跨请求前缓存 là lợi ích quan trọng của năm 2026:相同系统提示词、少样本示例或长上下文文档可跨调用复用 KV── đối với lặp lại sử dụng工具提示词的智能体负载, 前缓存 thường mang lại 5 lần吞吐量──

## 交付成果(Ship It)

参见 `outputs/skill-inference-optimizer.md` Kỹ năng này cho Bộ Sắc chọn Cảnh sát thực hiện KV  Cachemaking  Chiến lược 量化与推测解码

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py` xác nhận đơn giản và bộ nhớ giải mã cùng đầu ra, ghi số hoạt động khác nhau
2. **中等。**实现前缓存:给定提示词 P 和多个补充,对 P做一次前向传播填充 KV 缓存,然后为各补充全分支――测量相比较每次重新编码 P 的加速比比――
3. **困难。**实现玩具 PagedAttention: dùng cố định 16 词元块和空列表管理 KV 缓存。序列结束时将块归归池──模拟 1,000 lần khác nhau độ dài, đối với các mảnh trong bộ nhớ phân phối liên tục──

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Dao 等（2022）：FlashAttention：具备 IO 感知的快速省内存精确注意力（FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness）](https://arxiv.org/abs/2205.14135)Flash 1
- [Dao（2023）：FlashAttention-2：通过更好的并行与工作划分加速注意力（FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning）](https://arxiv.org/abs/2307.08691)Flash 2
- [Shah 等（2024）：FlashAttention-3：通过异步与低精度实现快速准确的注意力（FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision）](https://arxiv.org/abs/2407.08608)Flash 3
- [FlashAttention-4 发布说明（Dao-AILab，2026）](https://github.com/Dao-AILab/flash-attention):Blackwell 五阶段流水线与软件 exp2 技巧; kho README 解释
- [Kwon 等（2023）：用 PagedAttention 高效管理大语言模型服务内存（Efficient Memory Management for Large Language Model Serving with PagedAttention）](https://arxiv.org/abs/2309.06180):vLLM 论文。
- [Leviathan 等（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192): 推测解码.
- [Li 等（2024）：EAGLE：推测采样需要重新思考特征不确定性（EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty）](https://arxiv.org/abs/2401.15077): 本课集成草稿方案的EAGLE-1/2 论文──
- [Cai 等（2024）：Medusa：具有多个解码头的简易大语言模型推理加速框架（Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads）](https://arxiv.org/abs/2401.10774): với Eagle 方案 Medusa ∙
- [vLLM 文档：分页注意力（PagedAttention）](https://docs.vllm.ai/en/latest/design/kernel/paged_attention.html)                                                                                                                                                                                                                                                              
