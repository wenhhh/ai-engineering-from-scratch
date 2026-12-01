---
id: async-rl-sample-age
title: 设计异步 RL 采样并控制样本陈旧度
card: post-training
kind: design
level: 4
roles: [inference-engineer]
rounds: [system-design]
tags: [async-rl, staleness, grpo, weight-update, miles]
minutes: 15
lessons: []
manuals: [miles-101#s-run-rollout-and-training-at-once, miles-101#s-read-the-run, miles-101#s-split-rollout-and-training, miles-101#s-the-correction-methods, miles-101#s-handle-long-responses, miles-101#s-run-a-separate-eval-fleet]
practice: []
cheatsheet: [miles-rl, async-disaggregated-inference]
related: [post-training/gap-remove-before-reweight]
updated: 2026-11-03
---

你将一个强化学习（RL）任务从单张 GPU 迁移到集群，其中采样（rollout）引擎与训练器运行在分离的设备上。团队希望生成与训练同时进行，使双方互不等待。请设计这一异步方案：哪些参数旋钮至关重要，会出现什么新的失效模式，以及在日志中需要重点监控哪些指标。

## Short answer

异步训练允许引擎在训练器更新参数的同时生成下一批样本，代价是部分样本来自较旧的权重版本。异步包含两种模式：超前一步（one step ahead）模式在默认更新间隔下，每个样本最多滞后一个权重版本；完全异步（fully async）模式中工作节点持续生成、训练器不断消费缓冲区，样本陈旧度取决于训练器的消费速度。因此必须为样本陈旧度设置上限，决定每次权重更新时如何处理仍在运行中的请求，并在允许更旧样本时相应调低学习率。日常监控需重点关注每个样本的权重版本、被丢弃样本的比例、裁剪比例（clip fraction）以及训练与采样两侧的概率差（gap）。

## Full answer

### 为什么异步仅在分离部署下有收益

当采样和训练位于同一张 GPU 上时，两者必须轮流执行，整个训练窗口内生成都会暂停；共置（colocated）的完全异步模式仅用于熟悉参数配置。在分离的设备上，如果不做重叠调度，训练器会在采样期间空闲，引擎则会在训练期间空闲。异步执行正是为了消除这部分等待时间。

### 关键参数旋钮

| 配置项 | 决定内容 |
|---|---|
| `--update-weights-interval` | 每隔多少步向引擎同步一次权重更新 |
| `--max-weight-staleness` | 样本允许来源的最老权重版本；未设置则表示不加限制 |
| `--async-unused-samples-handler` | 对过于陈旧的样本采取丢弃或重试处理 |
| `--async-max-concurrent-samples` | 引擎同时生成的最大样本并发数 |
| `--pause-generation-mode` | 权重更新时对运行中请求的处理方式：abort、retract 或 in place；默认为 retract |

在完全异步模式下，过采样批大小（over-sampling batch size）不起作用。

### 新的失效模式：陈旧样本

使用两代之前权重生成的样本，对当前训练器而言属于离策略（off-policy）数据。训练器概率与引擎概率之比此时会携带并非由底层算子引起的偏差。有两个信号可以反映这一点。在每次采样仅做一次优化器更新的同步运行中，裁剪比例 `train/pg_clipfrac` 为 0，因为执行训练的策略就是采样时的策略；若此类运行中裁剪比例大于 0，说明样本并非来自当前权重。对数概率差也会因同样原因随样本陈旧度增大而上升。

### 学习率随陈旧度调整

一项针对小模型异步 GRPO 的研究同时调整了权重更新间隔步数与学习率，结果显示最大稳定学习率与更新间隔步数成反比：间隔步数翻倍，学习率大约减半。手册尚未亲自实测该规律，仅将其作为起步经验法则。当你调高更新间隔或放宽陈旧度上限时，应按相同比例调低学习率，并观察概率差与奖励变化。

### 需要监控的指标

- 采样指标中的权重版本统计：样本究竟有多陈旧。
- 被丢弃或重试样本的占比。占比过高说明引擎做了大量无用功。
- `train/pg_clipfrac` 与对数概率差，对照同步运行的基线范围进行判读。
- `perf/update_weights_time` 与单步耗时之比。在分离部署下，权重更新是跨网络传输而非单卡内拷贝，传输方式本身也是一项关键架构选择。

### 对残余偏差的修正

样本陈旧度上限会直接丢弃最差的过旧样本。对于其余保留样本，截断重要性采样（truncated importance-sampling）修正会用设上限的两侧概率比对每个词元重新加权。务必先剔除陈旧样本，再对残余偏差做重加权。

## Follow-ups

- **Level 3:** 为什么在每次采样做一次更新的同步运行中，裁剪比例恰好为 0？ Expected: 因为训练器中的策略仍是生成这批样本的策略，所以每个概率比都为 1，没有任何词元会触发裁剪区间。
- **Level 4:** 你会选择哪种暂停模式，选错会有哪些代价？ Expected: retract 会保留正在运行请求的已生成进度并在新权重下继续生成，导致单条回答内混杂不同权重版本；abort 会丢弃已有进度；in place 会在请求运行期间直接替换权重；完全异步模式会拒绝其中部分选项，因此需要查阅所用版本的参数说明。
- **Level 4:** 一条部分生成的回答在版本 5 下开始生成，在版本 7 下完成。这会在哪里体现出来？ Expected: 会体现在对数概率差上，因为其中部分词元来自比训练器当前更旧的权重；开启部分采样（partial rollout）或提高陈旧度上限后，需要密切观察概率差。
- **Level 4:** 专用的评估集群如何融入这一设计？ Expected: 评估集群只加载检查点快照，从不参与训练侧的权重更新，因此它的滞后按步数报告；在手册所读取的版本中，该特性无法与采样容错机制同时启用。

## Wrong answers

- "在单卡上也跑完全异步模式，反正代码一样。" 单张 GPU 上两侧仍需轮流运行，训练期间生成依然会暂停，你只会付出样本陈旧度的代价却得不到任何重叠收益。
- "不设置陈旧度上限，这样就不会浪费任何样本。" 未设置上限意味着毫无限制；极其陈旧的样本会把更新拉向错误方向，概率差会在并非算子问题的情况下持续扩大。
- "沿用同步训练的学习率。" 最大稳定学习率会随样本陈旧度下降；当调高更新间隔时，应按大致相同的比例调低学习率。

## Taught in

[《Miles 101》第 4.1 节](../../../manuals/miles-101/sections/4-1-run-rollout-and-training-at-once.md)列出了异步模式与相关配置，[第 5.1 节](../../../manuals/miles-101/sections/5-1-read-the-run.md)讲解了如何将裁剪比例作为陈旧度信号解读，[第 6.1 节](../../../manuals/miles-101/sections/6-1-split-rollout-and-training.md)涵盖了分离部署与权重传输方案。
