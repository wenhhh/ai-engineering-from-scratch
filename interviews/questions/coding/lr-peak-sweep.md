---
id: lr-peak-sweep
title: 扫描峰值学习率并标记发散运行
card: coding
kind: take-home
level: 3
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer, ai-evaluation-reliability-engineer]
rounds: [coding, take-home]
tags: [learning-rate, sweep, divergence, schedule]
minutes: 25
lessons: [phases/19-capstone-projects/44-cosine-lr-warmup]
manuals: []
practice: [lab-learning-rate-sweep]
cheatsheet: [optimizers-schedules]
related: [coding/adamw-decoupled-decay]
updated: 2026-11-03
---

在开启一次长时间训练前，你需要为预热加余弦调度挑选峰值学习率。请编写扫描流程：在每个候选学习率下用固定种子训练一个小模型，判定哪些运行发生了发散，选出最稳定的最优学习率，并报告发生发散的最小学习率。同时说明代码中“发散”的具体定义。

## Short answer

在每个候选学习率下使用相同种子运行同一套训练循环，记录最终损失和完整损失历史。只要运行结束时的最终损失不是有限数，或者损失相比初始值上升了，就应判定为发散，而不仅仅是在出现 NaN 时才算发散。最优学习率是在所有稳定运行中最终损失最低的那一个，若损失相同则取较小的学习率；同时报告最小的发散学习率作为上限，因为它界定了峰值学习率能够上探的最大边界。

## Full answer

### 为什么先扫描峰值学习率

学习率调度课程的建议是先扫描峰值学习率再调其他项，因为峰值是最敏感的超参数，且其最优点随模型规模变化较弱。在小模型上做扫描能为大规模正式训练提供很强的先验参考。预热比例和下限学习率影响相对较小，可以放到后面再调。

### 扫描实现

```python
def is_diverged(losses):
    final = losses[-1]
    return not np.isfinite(final) or final > losses[0]


def run_sweep(rates, train_fn, seed):
    results = {}
    for lr in rates:
        losses = train_fn(lr, seed)
        results[lr] = (losses[-1], is_diverged(losses))
    return results


def best_lr(results):
    stable = [(loss, lr) for lr, (loss, div) in results.items() if not div]
    return min(stable)[1] if stable else None


def smallest_diverging_lr(results):
    div = [lr for lr, (_, d) in results.items() if d]
    return min(div) if div else None
```

每次运行都使用同一颗种子，使不同运行之间唯一的变量只有学习率。结果按学习率建键存储，并在取最小值之前先过滤掉发散运行，因为 NaN 既不大于也不小于任何数，否则可能被错误选中。当所有候选学习率都发散时，`best_lr` 返回 `None`，网格搜索必须向更低区间移动。

### 发散的含义

结束时仍是有限数值、但比初始损失更高的运行同样属于发散。一次运行可能在扫描期间一路攀升却依然返回一个普通浮点数。若只检查非有限值，就会把这种运行错判为稳定，进而让扫描推荐出一个在正式长训练结束预热后就会爆炸的学习率。

### 如何解读扫描结果

调度会在预热结束时到达峰值，随后向底限衰减。紧贴最小发散学习率下方的峰值较为激进；留出一定安全余量的峰值更能扛住初期步数里嘈杂的梯度范数。在选定运行中把梯度范数和学习率并排记录下来：调得好的预热会显示梯度范数随学习率上升而后趋稳，而过高的峰值则会在预热结束后依然维持高位梯度范数。

## Follow-ups

- **Level 3:** 两个学习率给出了相同的最终损失，选哪一个？ Expected: 选较小的那一个，因为它距离发散上限还有更充裕的安全余量。
- **Level 3:** 为什么实验练习会把最小发散学习率与二除以损失最大曲率作对比？ Expected: 对于二次型损失，梯度下降只有低于这一界限时才稳定，因此实测上限应当落在该界限附近，不匹配则说明扫描实现存在缺陷。
- **Level 4:** 预热长度按绝对步数设定，为什么短程扫描会把长程正式训练误导？ Expected: 相同的绝对步数在长训练中只占极小比例，使长训练几乎一上来就处于峰值；应当把预热设成总步数的比例。

## Wrong answers

- "直接在所有运行里挑最终损失最低的那个学习率。" 必须先过滤掉 NaN 和损失上升的运行，否则取最小值函数可能返回发散学习率。
- "只有损失变成 NaN 或无穷大才算发散。" 最终有限但高于起点的损失同样是发散，长程训练也会重演这一崩溃。
- "因为预热保护训练起步，所以先扫描预热长度。" 峰值才是最敏感的超参数，预热比例应在确定峰值后再调优。

## Taught in

[余弦学习率调度课程](../../../phases/19-capstone-projects/44-cosine-lr-warmup/)指出应先扫描峰值学习率并伴随记录梯度范数，而[学习率扫描实验](../../../practice/lab-learning-rate-sweep/)则实现了带发散判定的扫描流程。
