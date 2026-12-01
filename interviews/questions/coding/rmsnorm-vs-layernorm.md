---
id: rmsnorm-vs-layernorm
title: 将最终 LayerNorm 无损替换为 RMSNorm
card: coding
kind: code-reading
level: 3
roles: [inference-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [coding, ml-depth]
tags: [layernorm, rmsnorm, normalization]
minutes: 10
lessons: [phases/19-capstone-projects/35-gpt-model-assembly]
manuals: []
practice: [layer-norm-rms-norm]
cheatsheet: [transformers-attention, gpt-from-scratch-training]
related: [coding/decay-split-param-groups]
updated: 2026-11-03
---

GPT 组装课程指出，只要替换激活函数并把 LayerNorm 换成 RMSNorm，就能将其模型演变为下一代开源模型家族。一位候选人提交了如下 RMSNorm 实现：

```python
def rms_norm(x, weight, eps):
    mean = x.mean(axis=-1, keepdims=True)
    var = ((x - mean) ** 2).mean(axis=-1, keepdims=True)
    return weight * (x - mean) / np.sqrt(var) + eps
```

这里哪里错了，正确的函数应当计算什么？

## Short answer

这段代码实现的是去掉了平移项的 LayerNorm，而不是 RMSNorm，并且把 epsilon 加在了平方根外面而非里面。RMSNorm 并不减去均值。它沿着最后一维计算平方均值的平方根（其中 epsilon 放在根号内部），用输入除以该结果，再乘以可学习的权重。

## Full answer

### 两种归一化

```python
def layer_norm(x, gamma, beta, eps):
    mean = x.mean(axis=-1, keepdims=True)
    var = ((x - mean) ** 2).mean(axis=-1, keepdims=True)
    return gamma * (x - mean) / np.sqrt(var + eps) + beta


def rms_norm(x, weight, eps):
    ms = (x ** 2).mean(axis=-1, keepdims=True)
    return weight * x / np.sqrt(ms + eps)
```

LayerNorm 对每个词元向量先中心化再缩放，然后施加可学习的缩放和平移。RMSNorm 保留向量的方向，只约束其幅值。它既不减去均值也没有平移参数，因此每层每个词元省去一次归约计算以及一组参数向量。

### epsilon 的位置

epsilon 的作用是在方差或均方接近零时确保除法仍有定义。放在平方根内部可以从下方限制分母。放在平方根外部则对零方差毫无保护作用，还会给每个输出加上一个常数偏移，无论哪种情况都是错的。对应练习针对这两种错误位置各自设置了一个变异测试。

### 沿着哪一维归约

两种归一化都沿最后一维（即特征维）做归约，针对每个批次元素中的每个词元独立计算。如果沿批次维归约，就会变成批次统计量，使输出随批次构成变化而改变，并破坏单样本推理。

### 有偏方差

LayerNorm 使用有偏方差，即平方偏差之和除以特征数。分母减一的无偏估计只是统计学里的习惯，用在这里并不合适，会导致输出与所有标准库实现相差一个随宽度变化的因子。

### 为什么在模型组装中可以安全替换

最终归一化位于最后一个块与绑定权重的输出头之间，两种函数的输入和输出形状完全相同。替换该类并去掉平移参数后，输出头、嵌入层以及生成循环都可以原封不动。

## Follow-ups

- **Level 3:** 调用方传入的 epsilon 参数控制什么，如果函数忽略它会怎样？ Expected: 它控制分母的下界；若忽略它而改用固定常数，当调用方传入不同数值时对照参考实现的测试就会失败。
- **Level 3:** 为什么 RMSNorm 没有平移参数？ Expected: 因为它没有对输入做中心化减均值，也就不需要恢复均值；如果确实需要偏移，下一个线性层的偏置也能吸收它。
- **Level 4:** 预训练检查点里存的是 LayerNorm 的缩放和平移参数，如果直接换成 RMSNorm 会坏在哪里？ Expected: 平移参数无处加载，而且原有的缩放参数是在中心化输入上训练出来的，加载后的模型不再等价于原训练函数。

## Wrong answers

- "RMSNorm 就是去掉了平移项的 LayerNorm。" 它同时去掉了减均值这一步，若不去掉这一点它就称不上另一种归一化层。
- "对于正常输入，epsilon 放在哪里没有影响。" 它恰恰就是为了应对方差接近零的输入才存在的。
- "使用无偏方差会更准确。" 标准库实现统一使用有偏形式，这是契约约定而非统计学优劣问题。

## Taught in

[GPT 组装课程](../../../phases/19-capstone-projects/35-gpt-model-assembly/)放置了最终 LayerNorm 并点明了向 RMSNorm 的替换，而[归一化练习](../../../practice/layer-norm-rms-norm/)则对两个函数同时进行校验。
