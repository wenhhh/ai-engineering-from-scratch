---
id: sinusoidal-table-swap
title: 将可学习位置表替换为固定正弦位置表
card: coding
kind: take-home
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [coding, take-home]
tags: [positional-encoding, sinusoidal, parameter-count]
minutes: 20
lessons: [phases/19-capstone-projects/35-gpt-model-assembly]
manuals: []
practice: [sinusoidal-positional-encoding]
cheatsheet: [positional-encoding, gpt-from-scratch-training]
related: [coding/top-k-then-sample]
updated: 2026-11-03
---

参考小号 GPT 配置使用了形状为 1024 乘 768 的可学习位置嵌入表。请将其替换为构造时计算的正弦位置表，加到一批词元嵌入上，并说明参数量变化了多少以及为什么模型依然可以正常前向传播。

## Short answer

构造一张每个位置占一行、每个特征占一列的表，其中第 `2i` 列存放正弦值、第 `2i + 1` 列存放余弦值，角度为位置除以基数的 `2i` 除以模型宽度次幂。将其注册为缓冲区，每次前向传播时切片取出前 `T` 行并加到词元嵌入上，且不修改调用方的原数组。由于新表与可学习表形状完全相同，前向传播保持不变，而总参数量减少了 786,432 个，因为该表不再是需要学习的权重参数。

## Full answer

### 构造正弦位置表

```python
def sinusoidal_pe(max_len, d_model, base):
    pos = np.arange(max_len)[:, None]
    end = 2 * (d_model // 2)
    i = np.arange(0, end, 2)
    angle = pos / base ** (i / d_model)
    pe = np.zeros((max_len, d_model))
    pe[:, 0:end:2] = np.sin(angle)
    pe[:, 1:end:2] = np.cos(angle)
    return pe


class SinusoidalPositions(nn.Module):
    def __init__(self, max_len, d_model, base):
        super().__init__()
        table = torch.as_tensor(sinusoidal_pe(max_len, d_model, base)).float()
        self.register_buffer("pe", table)

    def forward(self, x):
        return x + self.pe[: x.shape[1]]
```

指数部分是 `2i` 除以模型宽度，因此跨各列的频率从一递减到基数分之一。各列在正弦和余弦之间交替排列；把所有正弦放在前半部分、所有余弦放在后半部分属于另一种排布方式，与参考实现不匹配。位置编号从零开始。如果模型宽度为奇数，最后一列没有配对列，因此保持为零。该表先用 numpy 一次性算好再存成 torch 缓冲区，这样它会自动随模型迁移到目标设备，相加时两个张量便位于同一设备上。

### 为什么前向传播保持不变

模型组装会在进入第一个块之前把位置向量加到每个词元向量上。下游网络层并不关心这个向量来自可学习查找表还是固定公式表。形状契约完全一致，因此各网络块、最终 LayerNorm 以及绑定权重的输出头都可以原样运行。

### 参数量变化

原可学习位置表包含 1024 行、每行 768 个数值。将其从参数列表中移除后，去重参数总数减少 786,432 个。参数统计函数必须按唯一张量去重，避免把绑定了权重的语言模型头重复计算两次，同时也绝不能把缓冲区计入参数量。

### 必须避免的两个错误

- 用 `+=` 原地相加会修改调用方传入的嵌入张量，而训练循环可能仍在引用它。
- 在计算指数时除以偶数部分宽度而不是完整模型宽度，会让奇数宽度模型错误地用上更窄模型的频率分布。

## Follow-ups

- **Level 2:** 为什么要交替排列正弦和余弦列，而不是分成前后两半？ Expected: 按交替排布训练出来的检查点把相邻两列视为一对旋转分量，两种排布互不兼容。
- **Level 2:** 基数参数控制什么？ Expected: 它控制最低频率，从而决定变化最慢的那几列在周期重复前能覆盖的最大位置跨度。
- **Level 3:** 组装课程指出，改用哪种位置编码方案会让这个模型演变为下一代模型家族？ Expected: 在注意力内部应用的旋转位置编码（RoPE）替代加性位置表，同时保持网络块和输出头结构不变。
- **Level 3:** 固定表没有可学习参数，模型为此付出了什么代价？ Expected: 模型失去了从数据中自适应学习位置特征的能力，换取的是构造时即可外推或扩展到任意设定长度的便利。

## Wrong answers

- "把表注册为可学习参数以便优化器继续微调。" 这样它又变回了可学习表，参数量并不会下降。
- "位置从一开始编号，避免第零行全为零和一。" 参考实现从零开始，第零行正是位置零的编码。
- "正弦列和余弦列使用相同指数但不同的基数。" 同一对列共享同一个角度，只是三角函数不同。

## Taught in

[GPT 组装课程](../../../phases/19-capstone-projects/35-gpt-model-assembly/)把这一替换设为练习并给出了参数变化量，而[正弦位置编码练习](../../../practice/sinusoidal-positional-encoding/)则校验交替排布格式。
