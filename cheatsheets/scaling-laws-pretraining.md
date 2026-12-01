---
id: scaling-laws-pretraining
title: 缩放定律与预训练
code: SL
subtitle: Chinchilla 公式、过训练权衡、从原始文本到打包批次的数据流水线，以及迷你 GPT 训练循环。
hue: 12
sources: phases/07-transformers-deep-dive/13-scaling-laws, phases/10-llms-from-scratch/03-data-pipelines, phases/10-llms-from-scratch/04-pre-training-mini-gpt
source_hash: 25df98856cc91049
---

## 数据流水线
type: architecture
from: phases/10-llms-from-scratch/03-data-pipelines/docs/en.md

```arch
node | raw | 1,1 | 原始文本 | Common Crawl ~250 TB | store
node | html | 2,1 | 剥离 HTML | 仅保留可见文本 | process
node | lang | 3,1 | 语种识别 | lid.176.bin, 0.8 置信度 | process
node | qual | 4,1 | 质量过滤 | 困惑度或启发式 | process
node | dedup | 4,2 | 数据去重 | MinHash + LSH | process
node | pii | 3,2 | 隐私清除 | 正则与 NER | process
node | pack | 2,2 | 分词打包 | 文档间插 EOS | process
node | load | 1,2 | DataLoader | 随机打乱批次 | queue
edge | raw | html |
edge | html | lang |
edge | lang | qual |
edge | qual | dedup |
edge | dedup | pii |
edge | pii | pack |
edge | pack | load | 序列与掩码
```

## 核心公式
type: concepts
from: phases/07-transformers-deep-dive/13-scaling-laws/docs/en.md, phases/10-llms-from-scratch/03-data-pipelines/docs/en.md, phases/10-llms-from-scratch/04-pre-training-mini-gpt/docs/en.md

- **计算量**: 标准 Transformer 约为 $C \approx 6 \times N \times D$ FLOPs。
- **Hoffmann 损失**: $L(N, D) = \frac{A}{N^\alpha} + \frac{B}{D^\beta} + E$
- **拟合常数**: $\alpha \approx 0.34$, $\beta \approx 0.28$, $E \approx 1.69$, $A \approx 406$, $B \approx 411$。
- **算力最优**: $N_{\text{opt}} \sim C^{0.5}$, $D_{\text{opt}} \sim C^{0.5}$, $D/N \approx 20$。
- **Jaccard 相似度**: 共享切片占全部切片比例，超过 0.8 即去重。
- **压缩比**: 每个词元对应的字符数，英文约为 3–4。
- **初始损失**: 约为 $\ln(V)$，256 字节词表起点约为 5.55。
- **注意力缩放**: 除以 $\sqrt{d_k}$，维度为 64 时即除以 8。

## 与 Chinchilla 基准对比
type: comparison
from: phases/07-transformers-deep-dive/13-scaling-laws/docs/en.md, phases/10-llms-from-scratch/03-data-pipelines/docs/en.md

| 维度 | GPT-3 | Chinchilla | Llama 3 8B |
|---|---|---|---|
| 参数量 | 175B | 70B | 8B |
| 词元数 | ~300B | 1.4T | 15T |
| 每参数词元数 | 约 1.7 | 约 20 | 1,875 |
| 结论 | 训练不足 | 算力最优设计 | 超出最优点 94× |
| 原因 | Kaplan 定律：一味放大 N | 最小化单位 FLOP 损失 | 大规模推理成本更低 |

## 算力最优与过训练对比
type: comparison
from: phases/07-transformers-deep-dive/13-scaling-laws/docs/en.md, phases/07-transformers-deep-dive/13-scaling-laws/code/main.py

| 维度 | Chinchilla 最优 | 过训练（Over-trained） |
|---|---|---|
| 优化目标 | 每单位训练 FLOP 的训练损失 | 含推理在内的全生命周期总成本 |
| 每参数词元数 | 约 20 | 100 至 500，取决于推理流量 |
| 付出代价 | 仅在训练阶段支付一次 | 一次性多花预训练 FLOPs |
| 推理成本 | 更高，因为 N 更大 | 更低，因为 N 更小 |
| 代码检查 | `compute_optimal(C)` | `chinchilla_loss(N_under, D_over)` |
| 示例 | Chinchilla 70B @ 1.4T | Llama 3 8B @ 15T |

## 运行数据流水线
type: annotated-code
lang: python
from: phases/10-llms-from-scratch/03-data-pipelines/code/main.py

```python
raw_docs = generate_sample_corpus()
cleaned_docs = [clean_text(doc) for doc in raw_docs]   # 去除 HTML、URL 与多余空白
filtered_docs = [doc for doc in cleaned_docs if quality_filter(doc)]   # 检查长度、大写比例与符号
deduped_docs, num_removed = deduplicate(filtered_docs, threshold=0.8)   # MinHash + LSH 去重
tokenizer = SimpleTokenizer()
tokenizer.train_bpe(all_text, num_merges=100)
token_ids = tokenize_corpus(deduped_docs, tokenizer)   # 每篇文档末尾附加 eos_id
sequences, masks = pack_sequences(token_ids, seq_length, pad_id=0)   # seq_length 为 128
loader = PreTrainingDataLoader(sequences, masks, batch_size)   # batch_size 为 4，随机打乱
stats = compute_statistics(deduped_docs, token_ids, sequences, tokenizer.vocab_size())
```

## 单步训练流程
type: flow
from: phases/10-llms-from-scratch/04-pre-training-mini-gpt/docs/en.md, phases/10-llms-from-scratch/04-pre-training-mini-gpt/code/main.py

1. **Batch**: 取出 `seq_len + 1` 个词元，输入去掉末尾词元，目标去掉首个词元。
2. **Mask**: 用 `np.triu(np.full((seq_len, seq_len), -1e9), k=1)` 屏蔽未来位置。
3. **Forward**: 经嵌入层、全部块与最终 LayerNorm，用 `token_embed.T` 算 logits。
4. **Loss**: `cross_entropy_loss(logits, target_ids)` 采用减最大值后的 log-softmax。
5. **Backward**: 计算所有参数的梯度。
6. **Update**: 执行 `block.ffn.W1 -= lr * gW1` 等张量更新。
7. **Schedule**: GPT-2 前 2,000 步线性预热，随后余弦衰减。

## 课程核心函数
type: task-table
from: phases/07-transformers-deep-dive/13-scaling-laws/code/main.py, phases/10-llms-from-scratch/03-data-pipelines/code/main.py, phases/10-llms-from-scratch/04-pre-training-mini-gpt/code/main.py, phases/10-llms-from-scratch/04-pre-training-mini-gpt/docs/en.md

| 任务 | 代码 |
|---|---|
| 预测损失值 | `chinchilla_loss(N, D)` |
| 求算力最优 N 与 D | `compute_optimal(C_flops, n_grid=200)` |
| 生成词切片（Shingles） | `get_shingles(text, k=5)` |
| 对签名分桶 | `lsh_buckets(signature, bands=16)` |
| 训练迷你 GPT | `train_mini_gpt(corpus, num_steps=200)` |
| 统计 GPT-2 家族参数 | `parameter_breakdown()` |
| 估算权重与 KV 显存 | `memory_estimate()` |

## 默认参数
type: defaults
from: phases/10-llms-from-scratch/03-data-pipelines/code/main.py, phases/10-llms-from-scratch/04-pre-training-mini-gpt/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `min_words` | 50 | 丢弃过短残页 |
| `max_ratio_caps` | 0.3 | 丢弃全大写垃圾文本 |
| `max_ratio_special` | 0.1 | 丢弃特殊符号噪声 |
| `num_hashes` | 128 | MinHash 签名长度 |
| `bands` | 16 | 分桶带越多，召回率越高 |
| `threshold` | 0.8 | 判定重复的 Jaccard 阈值 |
| `vocab_size` | 50257 | `MiniGPT`：768 维、12 头、12 层 |
| `max_seq_len` | 1024 | GPT-2 上下文窗口长度 |

## 故障排查
type: troubleshooting
from: phases/10-llms-from-scratch/03-data-pipelines/docs/en.md, phases/10-llms-from-scratch/04-pre-training-mini-gpt/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 模型逐字背诵复述训练段落 | 数据中存在大量重复文档 | 执行 MinHash 去重（网页数据约占 38%） |
| 输出夹杂 HTML 标签 | 直接使用了原始网页文本 | 训练前先剥离 HTML 标签 |
| 打包后的文档彼此泄露注意力 | 跨文档共享了注意力计算 | 改用块对角注意力掩码 |
| 序列利用率低于 90% | 大量填充（Padding）造成浪费 | 文档间插入 EOS 连续打包 |
| 英文置信度低于 0.8 | 并非干净的英文文本 | 将该文档过滤剔除 |
| 训练初期即发散 | 初始学习率过高 | 为学习率加入预热（Warmup） |
| `exp` 溢出为无穷大 | logits 数值过大 | 计算 exp 前先减去最大值 |
| 靠近第 1 块时梯度消失 | 缺少残差通路 | 添加 `x + sublayer(x)` 残差连接 |

## GPT-2 Small 规模参数
type: concepts
from: phases/10-llms-from-scratch/04-pre-training-mini-gpt/docs/en.md

- **总参数**: 启用权重绑定后共 124,438,272 个参数。
- **词元嵌入**: `(50257, 768)` 共 38,597,376 个参数。
- **单块参数**: 7,080,960（注意力层 2,359,296 + 前馈网络 FFN 4,718,592）。
- **注意力头**: 12 个头、每头 64 维；FFN 从 768 升维至 3,072。
- **权重绑定**: 输出头复用词元嵌入矩阵，节省约 38M 参数。
- **KV 缓存**: 每词元 18,432 个值；FP32 下 1024 词元约占 75MB。
- **权重初始化**: 初始化标准差为 0.02。

## 借助缩放定律做决策
type: tips
from: phases/07-transformers-deep-dive/13-scaling-laws/docs/en.md, phases/10-llms-from-scratch/03-data-pipelines/docs/en.md

- 若基座模型每参数词元数低于 20，微调很容易提前饱和。
- 当推理成本占主导时，优先选择训练更久的较小模型。
- 超过 Chinchilla 最优值 1000× 后，对数损失变化往往被噪声淹没。
- 依据连续损失曲线规划预算；基准测试分数跃升常是评分器离散化假象。
- 更好的数据、Muon 与 MoE 只平移常数项，不改变缩放律形状。
- 预留数据天花板：高质量英文过滤语料约 5 至 10 万亿词元。
- Llama 3 语料配比：网页 50%、代码 25%、书籍与论文 13%、数学 8%、多语言 4%。

## 常见问答
type: qa
from: phases/07-transformers-deep-dive/13-scaling-laws/docs/en.md, phases/10-llms-from-scratch/03-data-pipelines/docs/en.md, phases/10-llms-from-scratch/04-pre-training-mini-gpt/docs/en.md

- **$E$ 代表什么？** 不可约损失，即数据分布本身的固有熵。
- **为什么要过训练？** 训练成本只付一次，而推理成本要持续支付。
- **为什么不对每篇文档单独填充？** 填充会浪费算力；应连续打包并加掩码隔离。
- **为什么解码阶段慢？** 解码受限于内存带宽，而预填充阶段受限于计算算力。
