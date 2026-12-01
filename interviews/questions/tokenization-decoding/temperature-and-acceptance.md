---
id: temperature-and-acceptance
title: 推测解码在代码上飞快，写创意故事却毫无加速
card: tokenization-decoding
kind: tradeoff
level: 2
roles: [inference-engineer, applied-ai-engineer]
rounds: [ml-depth, screen]
tags: [speculative-decoding, temperature, sampling, acceptance-rate, greedy]
minutes: 8
lessons: [phases/07-transformers-deep-dive/16-speculative-decoding, phases/10-llms-from-scratch/25-speculative-decoding, phases/10-llms-from-scratch/15-speculative-decoding-eagle3, phases/17-infrastructure-and-production/05-eagle3-speculative-decoding]
manuals: []
practice: [lab-sampling-temperature]
cheatsheet: [speculative-decoding]
related: [tokenization-decoding/speedup-from-alpha]
updated: 2026-11-03
---

你们的创意写作产品在采样时使用了较高的温度（Temperature），开启推测解码后几乎没有任何加速；而完全相同的配置跑在代码补全上却快得飞起。请解释这一差异的原因，并说明在温度降为零时接受率检验会变成什么规则。

## Short answer

接受率取决于校验器在多大比例上同意草稿采样出的词元。高温会把目标模型的概率分布拉平，草稿的采样会分散到大量候选词元上，导致“校验概率除以草稿概率”的比值跌向词表大小的倒数，几乎所有草稿都会被拒，白白付出草稿开销。相比之下代码和结构化输出高度可预测，接受率可攀升至 0.9 以上。当温度降为零时，检验规则退化为简单的相等比较：如果草稿词元等于校验器最可能输出的词元则接受，否则直接输出校验器的最可能词元并结束本步。

## Full answer

### 为什么温度是决定性的开关

接受判定条件为 `u < min(1, q(d) / p(d))`。当两个分布都在同一个词元上高度尖锐时，比值接近 1，草稿轻松通过。一旦调高温度，两个分布同时变得平坦：草稿开始抽中校验器只给极小概率的词元，比值大幅缩水，拒绝率急剧堆高。课程练习专门在温度 1.5 下运行循环展示了这种崩塌：算法比普通解码还要慢，因为草稿前向成本照付不误，通过的词元却寥寥无几。

### 为什么任务类型拉开巨大差距

| 工作负载 | 课程实测加速比 |
|---|---|
| 日常对话 | 2 到 3 倍 |
| 代码生成 | 3 到 5 倍 |
| 创意写作 | 接近零 |

代码与结构化输出下一个词元往往高度确定，哪怕不怎么完美的草稿也能在绝大多数时候与校验器不谋而合；EAGLE-3 课程在这类输出上测得超过 0.9 的接受率。而高温下的开放式散文有太多同样合理的续写方向，草稿很难刚好撞中校验器抽到的那一个。

### 温度为零的贪婪解码特例

温度为零时两个模型都变成完全确定性的。检验条件直接简化为 `argmax(q) == d`：匹配即接受，不匹配就吐出 `argmax(q)` 并终止本步。此时根本不需要计算残差分布，因为校验器心目中的合法选择只有唯一一个词元。

### 生产环境应对策略

- 按请求温度动态关闭推测解码，或将高温请求直接路由到普通解码池；EAGLE-3 课程明确将温度感知开关列为调优旋钮。
- 对于只有 1 到 5 个词元的超短输出也不要开启草稿，否则草稿启动开销会喧宾夺主。
- 按产品业务面分别测量接受率，只在真正赚钱的地方开启；生产课程给出的高并发盈亏底线约为 0.55。

## Follow-ups

- **Level 2:** 如果草稿模型与校验器的分布完全一模一样，接受率比值会是多少？ Expected: 恒等于 1，每个草稿都会百分百接受，每次前向稳定吐出全部草稿加一个奖励词元。
- **Level 3:** 草稿模型采样时允许使用和校验器不同的温度吗？ Expected: 允许，前提是计算比值与残差时传入的 `p` 必须是草稿实际采样用的那个分布；最终输出依然严格服从校验器分布，但温度不匹配会拉低接受率。
- **Level 3:** 在服务层如何实现这道温度开关？ Expected: 读取请求参数里的温度和最大/预期输出长度，高于温度阈值或低于长度阈值时关闭推测解码，具体阈值依据实测接受率标定。
- **Level 4:** 为什么高并发下的实际速度损失比单请求公式算出来的还要惨？ Expected: 被拒草稿要额外付出校验和重算，在满载批处理下这些计算必须串行排队，而且大 batch 本身就已经吃光了推测解码原本想利用的空闲显存带宽，结果尾延迟直接恶化。

## Wrong answers

- "把产品温度调低好让推测解码生效。" 产品设高温自有业务需求，应该改的是这些请求的解码路径，而不是阉割产品体验。
- "草稿模型太小了，换个大一点的草稿就好。" 目标分布本身平坦时换更大草稿也没用，面对几十种同等合理的词，更大的草稿依然猜不准校验器会抽中哪一个。
- "高温下使用推测解码会改变输出分布。" 拒绝采样修正规则在任何温度下都严格保持输出分布一丝不变，变的只是加速比。

## Taught in

课程 [第 7 阶段推测解码](../../../phases/07-transformers-deep-dive/16-speculative-decoding/) 将接受率与解码策略关联起来，课程 [第 10 阶段推测解码](../../../phases/10-llms-from-scratch/25-speculative-decoding/) 给出了贪婪特例与负载对比表，课程 [EAGLE-3 原理](../../../phases/10-llms-from-scratch/15-speculative-decoding-eagle3/) 点出了温度感知开关，课程 [生产级 EAGLE-3](../../../phases/17-infrastructure-and-production/05-eagle3-speculative-decoding/) 定下了高并发接受率底线。
