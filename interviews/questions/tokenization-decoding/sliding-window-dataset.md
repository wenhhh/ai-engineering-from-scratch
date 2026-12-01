---
id: sliding-window-dataset
title: 计算词元流滑动窗口数据集的样本数量
card: tokenization-decoding
kind: code-reading
level: 2
roles: [ai-data-engineer, applied-ai-engineer, inference-engineer]
rounds: [coding, ml-depth]
tags: [dataset, sliding-window, stride, shift-by-one, reproducibility]
minutes: 8
lessons: [phases/19-capstone-projects/31-tokenized-dataset-sliding-window]
manuals: []
practice: []
cheatsheet: [gpt-from-scratch-training]
related: [tokenization-decoding/read-the-decoder-round-trip]
updated: 2026-11-03
---

阅读课程中的这段数据集代码。其中 `ids` 是把整个语料拼接成的单条词元 ID 张量。

```python
@staticmethod
def count_windows(num_ids, context_length, stride):
    usable = num_ids - (context_length + 1)
    if usable < 0:
        return 0
    return 1 + usable // stride

def __getitem__(self, index):
    start = index * self.stride
    end = start + self.context_length + 1
    window = self.ids[start:end]
    return window[:-1].clone(), window[1:].clone()
```

为什么每个窗口都要比上下文长度多取 1 个 ID？把步长（`stride`）减半后样本总数怎么变？加载器又做了什么来确保两次训练跑出一致的数据顺序？

## Short answer

因为预测目标就是把输入序列向左错移一位，所以长度为 T 的输入样本需要切出 `T + 1` 个 ID；总窗口数为 `1 + floor((N - T - 1) / stride)`，当序列短于 `T + 1` 时返回 0。把步长从 T 减半到 `T / 2` 会得到大约两倍数量的训练样本且相邻窗口重叠一半，而把步长设为 1 则会把样本数放大约 T 倍。数据加载器用“基础随机种子加上当前轮次索引（epoch）”来初始化生成器，既保证了重启复现顺序完全一致，又确保每一轮都有全新的洗牌顺序。

## Full answer

### 张量形状契约

因果语言模型接收形状为 `(B, T)` 的输入 ID 与 `(B, T)` 的目标 ID，其中位置 t 的目标正是位置 `t + 1` 的输入。从同一块内存切出一个长度为 `T + 1` 的窗口，再用 `window[:-1]` 和 `window[1:]` 错位切片，在结构上彻底杜绝了标签对齐出错的可能。

### 窗口总数计算公式

```text
examples = max(0, 1 + (N - (T + 1)) // S)
```

当末尾剩下的片段凑不齐 `T + 1` 个 ID 时直接丢弃。当然也可以选择填充（Padding），但那会在损失函数里引入额外的掩码逻辑，因此课程选择了简洁的直接丢弃策略。

### 步长与冗余度对照

| 步长 `stride` | 相邻重叠 | 产出样本数 |
|---|---|---|
| T | 无重叠 | 约 `N / T` |
| `T / 2` | 每个窗口重叠一半 | 约两倍 |
| 1 | 几乎全部重叠 | 约 T 倍 |

重叠越多，窗口边界越多样，模型在单轮内见到的“预测下一词元”起点组合也越多，代价则是每轮计算量成倍增加。绝大多数大规模预训练都会把步长设成等于上下文长度，因为语料本身已经庞大到单轮都看不完。

### 内存开销

数据集在内存里只存一份原始词元流 `ids`，每次按索引动态计算起止下标再切片，因此哪怕把步长调得很小产生海量样本，总内存占用也不会随之暴涨。

### 跨轮次确定性洗牌

```python
generator = torch.Generator()
generator.manual_seed(base_seed + epoch)
```

固定基础种子保证任何两次运行在每一轮都经历一模一样的数据顺序，加上 `epoch` 偏移则让每一轮都能洗出不同的新顺序。缺少这一设计时，两个只改了一个超参数的对照实验连数据顺序都不一样，损失曲线分叉了都分不清究竟是超参数起了作用还是抽样运气不同。

## Follow-ups

- **Level 2:** 为什么不把末尾不够长的窗口补齐填充，而选择直接丢掉？ Expected: 填充后必须搭配损失掩码来屏蔽填充位置不计入梯度，直接丢弃能让训练与损失计算保持简单干净。
- **Level 3:** 为什么每轮用 `base_seed + epoch` 重新设种子，而不是在训练开始时设一次种子一直用到尾？ Expected: 只设一次种子虽然也能复现，但第 k 轮的数据顺序依赖前面所有轮次推进后的生成器状态；按轮次索引直接设种可以在断点续训恢复第 k 轮时一步算出准确顺序。
- **Level 3:** 把步长设为 1 会付出什么代价、换来什么？ Expected: 每轮计算量膨胀约 T 倍且存在极高样本冗余，换来最大程度的边界位置多样性。
- **Level 4:** 有人先按滑动窗口切好所有样本，再随机划分训练集和验证集，会出什么严重问题？ Expected: 重叠的相邻窗口会横跨训练/验证边界，导致验证集原文大段泄漏进训练集；必须先切分原始 ID 流，再对各自分流独立构建滑动窗口。

## Wrong answers

- "总样本数直接就是 `N // T`。" 这算漏了每个窗口多出来的那 1 个目标偏移 ID 以及步长参数，两个都得写进公式。
- "固定随机种子会让每一轮训练都看到一模一样的数据顺序。" 种子加上了 `epoch` 索引，所以每轮都会获得全新但可复现的洗牌。
- "输入和目标取的是同一段切片。" 目标是窗口向左移动一位后的切片，靠 `T + 1` 长度的一次切片同时切出两者。

## Taught in

综合项目 [词元化滑动窗口数据集](../../../phases/19-capstone-projects/31-tokenized-dataset-sliding-window/) 给出了窗口计数公式、错位切片方式与带轮次种子的加载器。
