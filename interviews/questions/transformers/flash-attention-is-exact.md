---
id: flash-attention-is-exact
title: 分块注意力内核 Flash Attention 是近似计算吗
card: transformers
kind: concept
level: 3
roles: [inference-engineer, applied-ai-engineer]
rounds: [ml-depth, design-review]
tags: [flash-attention, tiling, memory-bound, running-softmax, hbm]
minutes: 10
lessons: [phases/07-transformers-deep-dive/12-kv-cache-flash-attention]
manuals: []
practice: [flash-attention-online-softmax]
cheatsheet: [attention-variants, inference-optimization]
related: [transformers/count-attention-ops-with-cache]
updated: 2026-11-03
---

一位同事拒绝在一个对质量要求极高的模型上启用 Flash Attention，理由是“近似注意力会改变模型输出”。它究竟是不是近似算法？请从它改变和保持的数学性质，以及它背后的内存带宽动机做出解释。

## Short answer

它是精确计算，不是近似。内核把计算切块（Tiling），让完整的 N 乘 N 分数矩阵永远不必落进 GPU 主显存；每个分块在高速片上内存里现场算分、求指数，并借由动态更新的“当前最大值与当前指数和”逐步累积，最终归一化结果在数学上与单遍全局 Softmax 完全一致（仅存在浮点累加顺序的末位舍入差异）。真正改变的只是显存读写流量：原本三趟来回高带宽显存变成了每块输出只写一次，空间复杂度也从 N 平方降为 N。

## Full answer

### 为什么标准注意力这么慢

```text
S = Q @ K^T       read Q and K, write an N x N matrix
P = softmax(S)    read N x N, write N x N
O = P @ V         read N x N and V, write N x d
```

标准实现要来回读写高带宽主显存（HBM）三趟。在参考加速卡上主显存带宽约 3 TB/s，而片上 SRAM 带宽高达约 30 TB/s，因此每次落盘主显存都比片上计算慢一个数量级。从大约 2K 词元起，注意力就先撞上内存带宽墙而不是算力墙，传统内核对硬件算力的利用率低了 4 到 10 倍。

### 分块在线计算循环

```text
for each block of Q (about 128 x 128):
    load the Q tile on chip
    for each block of K, V:
        load the K and V tiles on chip
        scores for the tile
        running softmax aggregation
        accumulate into the output tile
    write the output tile once
```

整张 N 乘 N 分数矩阵在任何时刻都只以片上小块的形式短暂存在。反向传播时也选择按片重算部分中间值而非落盘存储，从而实现第二次显存大瘦身。

### 为什么结果在数学上严格精确

全局 Softmax 需要整行的全局最大值与全局指数和，而分块内核一次只看一小块。解法是在片上维护一对动态累积量（当前最大值与当前指数和），每当新分块刷出更大的最大值，就乘以 `exp(旧最大值 - 新最大值)` 把之前累加的指数和与部分输出一次性重缩放到新基准上。遍历完所有分块时，每一项都对齐到了同一个全局最大值并除以同一个全局总和。课程将其描述为“与标准注意力逐比特等价的输出”，唯一的微差来自 16 位浮点加法不满足严格结合律带来的末位舍入。

### 历代版本演进

| 版本 | 年份 | 核心改进 | 参考硬件加速比 |
|---|---|---|---|
| Flash 1 | 2022 | 片上分块精确核 | 在早期加速卡上提速 2 倍 |
| Flash 2 | 2023 | 更优并行拆分与因果优先调度 | 同硬件提速 3 倍 |
| Flash 3 | 2024 | 新卡异步流水线与 FP8 支持 | 再提速 1.5 到 2 倍 |
| Flash 4 | 2026 | 面向最新代硬件的五级流水线 | 推理优先，发布初期仅含前向核 |

### 怎么向那位同事解释

拿完全相同的输入分别跑一次标准核和分块核，对比输出张量差异。你会看到两者差值完全落在 16 位浮点舍入噪声量级，就跟你在标准核里换个批大小跑出来的末位波动一样，绝没有改变模型算法本身。

## Follow-ups

- **Level 3:** 为什么片上归约必须维护一个“动态最大值”，而不能只维护“动态总和”？ Expected: 为了数值稳定性；原始打分直接求指数极易上溢变成无穷大，必须始终减去当前见过的最大值，并在最大值升高时重缩放前面已累加的结果。
- **Level 3:** 为什么训练反向传播时宁可重算一些数值也不直接存下来？ Expected: 一旦存下来就等于把 N 乘 N 的大矩阵落盘到主显存，那正是分块内核费尽心思避免的显存瓶颈。
- **Level 4:** 最新一代发布初期只提供前向核，这对工程技术栈意味着什么？ Expected: 在线推理服务可以直接切上最新版吃满提速，而训练流水线在官方补齐反向核之前先停留在上一代版本。
- **Level 4:** 改了批大小之后，同一个输入跑出的输出还会逐比特完全一致吗？ Expected: 不一定逐比特全等，因为 16 位浮点归约顺序变了；这属于浮点确定性问题，而不是算法近似误差。

## Wrong answers

- "它为了省算力丢掉了小权重矩阵元。" 没有任何键被丢弃，所有位置都通过在线指数和严格计入最终输出。
- "只有超长上下文才用得上它。" 只要注意力受限于显存带宽就能受益，课程指出在普通上下文长度下早期加速卡上就能拿到 2 到 4 倍加速。
- "Flash Attention 减少了注意力的总浮点运算次数（FLOPs）。" 数学运算总量没有少，甚至反向还多了重算；它大幅削减的是高带宽主显存的读写流量。

## Taught in

课程 [KV 缓存与 Flash Attention](../../../phases/07-transformers-deep-dive/12-kv-cache-flash-attention/) 详解了片上分块、在线 Softmax 与历代版本表。
