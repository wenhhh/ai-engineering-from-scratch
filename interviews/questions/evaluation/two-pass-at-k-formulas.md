---
id: two-pass-at-k-formulas
title: 两个评估框架与两种 pass at k 公式
card: evaluation
kind: code-reading
level: 3
roles: [ai-evaluation-reliability-engineer, agentic-ai-engineer, applied-ai-engineer]
rounds: [coding, ml-depth]
tags: [pass-at-k, estimator, code-exec, bias]
minutes: 10
lessons: [phases/19-capstone-projects/27-eval-harness-fixture-tasks, phases/19-capstone-projects/72-code-exec-metric]
manuals: []
practice: []
cheatsheet: [eval-driven-agents]
related: [evaluation/pass-at-k-reading]
updated: 2026-11-03
---

仓库中有两个评估框架都在计算 pass at k。第一个接收经验通过率 p 并返回 `1 - (1 - p) ** k`。第二个接收采样总数 n、通过次数 c 和 k，并返回 `1 - C(n - c, k) / C(n, k)`。请阅读这两个实现：它们何时一致、何时存在差异，报告中应当采用哪一个？

## Short answer

第一个公式把每次抽取都视为成功率为 p 的独立试验，是一个代入（Plug-in）估计量。第二个公式计算的是从已运行的 n 个样本中抽取 k 个样本时至少包含一次通过的精确概率，属于代码生成基准通用的无偏估计量。两者仅在 n 趋于很大时才趋于一致；对于实际运行出的有限样本，代入公式估值更低且噪声更大，还会在 k 超过 n 时外推结果。报告中应当使用无偏估计量，并在旁边附上原始计数。

## Full answer

### 阅读第一个函数

```python
def pass_at_k(empirical_pass_rate, k):
    if k <= 0:
        return 0
    p = max(0, min(1, empirical_pass_rate))
    return 1 - (1 - p) ** k
```

它对 p 做区间裁剪并假设各次抽取相互独立。由于它接受任意 k，甚至可以接受大于评估框架实际采样数 n 的 k，从而导致只跑了五次采样却打印出十次采样的 pass at k。

### 阅读第二个函数

```python
def pass_at_k(n, c, k):
    if k > n:
        return float(c > 0)
    if n - c < k:
        return 1
    log_prob = 0
    for i in range(k):
        log_prob += math.log(n - c - i) - math.log(n - i)
    return 1 - math.exp(log_prob)
```

它拒绝外推：当 k 大于 n 时，它只返回是否至少有一个样本通过，这已是另一项指标，应当如实标注。当失败样本数少于 k 时，任何大小为 k 的子集必定包含至少一个通过样本，因此直接返回 1。其余情况下，它在对数空间里连乘每次无放回抽到失败的概率，以避免巨大的组合数溢出。估计层再将该值在全部任务上求平均。

### 两者的差异所在

令 k 等于 n。只要有哪怕一个样本通过，第二个函数就返回 1。而第一个函数返回的结果小于 1，因为它假设的是有放回抽样。总体而言，无放回抽样使 k 次全失败的概率更低，因此相同 n 和 c 下精确无偏值大于或等于代入估值。此外，代入估计在 n 较小时既存在偏差又具备较大方差。

### 报告规范

每个任务至少运行 n 次且确保 n 不小于 k，正如实战项目示例中所用的十次采样配五次 pass at k。用 c 除以 n 报告一次采样通过率，用无偏函数报告 pass at k，并附上原始计数。绝不要为未采样的 k 打印对应的 pass at k。

## Follow-ups

- **Level 3:** 在第二个函数中，为什么当 n 减 c 小于 k 时直接返回 1？ Expected: 因为你无法从少于 k 个失败样本中挑出 k 个全部失败的样本，所以任意 k 子集必然包含一次通过。
- **Level 3:** 为什么要在对数空间里计算连乘积？ Expected: 中等规模的 n 就会让二项式系数溢出；比值的对数只是几个对数项的短求和。
- **Level 4:** 某团队每题只跑了五次采样却汇报十次采样的 pass at k，这有什么问题？ Expected: k 超过了实际采样数 n，该档位根本没有实测数据；第二个函数会退化为判断是否有样本通过，第一个函数则会强行外推。
- **Level 4:** 两个函数在 k 等于 1 时结果一致吗？ Expected: 一致；当 k 为 1 时，两者都简化为 c 除以 n。

## Wrong answers

- "它们只是同一个公式的两种写法。" 两者只有在 n 很大时才接近；针对实测有限样本，代入公式的结果偏低且方差更大。
- "Pass at k 就是智能体答对的概率。" 它衡量的是 k 个样本组成的集合里至少出现一次正确的概率；如果没有选择器，用户依然只能拿到单次采样。
- "每题多跑几次采样能提高一次采样通过率。" 更多采样只会让估计更精确，一次采样通过率本身的期望仍取决于单次样本的成功率。

## Taught in

[评估框架实战项目](../../../phases/19-capstone-projects/27-eval-harness-fixture-tasks/)使用了独立性公式，而[代码执行指标实战项目](../../../phases/19-capstone-projects/72-code-exec-metric/)给出了无偏估计量及各类边界情况处理。
