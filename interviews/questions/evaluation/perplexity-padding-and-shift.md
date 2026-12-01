---
id: perplexity-padding-and-shift
title: 批大小增大后困惑度反而虚高变好
card: evaluation
kind: code-reading
level: 3
roles: [ai-evaluation-reliability-engineer, ai-data-engineer]
rounds: [coding, debugging]
tags: [perplexity, padding, off-by-one, language-modeling]
minutes: 10
lessons: [phases/19-capstone-projects/41-eval-pipeline, phases/19-capstone-projects/73-perplexity-calibration]
manuals: []
practice: []
cheatsheet: [llm-evaluation]
related: [evaluation/perplexity-health-check]
updated: 2026-11-03
---

一位同事的困惑度评估代码先计算每个带填充（Pad）批次中每个位置的交叉熵，在批次内求平均后取指数，再对各个批次的结果求平均。最终汇报的困惑度非常漂亮，而且每当批大小（Batch size）增大时指标还会变得更好。请阅读这段描述，指出其中的缺陷并给出正确的计算方式。

## Short answer

其中存在三个缺陷：填充位置留在了分母里，稀释了平均损失，所以批大小越大引入的填充越多，指标反而显得越好。按批次求平均会让短批次中的每个词元获得比长批次词元更高的权重。此外目标序列必须向后错移一位，因为某个位置的 logits 预测的是下一个词元。应当在全语料范围内对真实目标位置的损失求和，统计真实位置总数，最后统一相除一次再取指数。

## Full answer

### 正确的统计方式

```python
pred = logits[:, :-1, :]
target = ids[:, 1:]
target_mask = attn[:, 1:]
loss_per_pos = cross_entropy(pred, target, reduction="none") * target_mask
total_nll += loss_per_pos.sum()
total_tokens += target_mask.sum()
ppl = exp(total_nll / total_tokens)
```

错移一位操作让每个预测与紧随其后的目标词元对齐。掩码同时从分子和分母中剔除了填充目标位置。除法只在全部语料累加结束时执行一次。校准实战项目将同一规则封装成函数，接收每条序列的负对数似然与词元计数，并将两者总和相除。

### 为什么每个缺陷都很关键

- **分母包含填充位置。** 填充目标在掩码后贡献零损失，却依然被计作一个位置。填充越多均值就越低，因此填充更多的大批次会报出更好的模型成绩。
- **对每批次均值再求平均。** 全是短序列的批次与全是长序列的批次获得相同权重，导致短序列的每个词元比长序列更重要。先求和再相除的形式则对每个真实词元等权对待。
- **未做错移对齐。** 如果训练时目标位置错位，损失依然会下降，因此缺陷在训练中容易被掩盖。但在评估指标中，这会让算出来的数字根本不再表示下一词元似然。

### 契约校验

困惑度不可能低于 1；若出现低于 1 的情况说明总损失为负，最常见的原因是适配器返回了 log p 而不是负 log p。真实词元数为零时绝不能执行除法；实战项目在这种情况下会返回 NaN，并交由运行器决定如何处理。

## Follow-ups

- **Level 3:** 为什么错移一位（Off-by-one）缺陷在训练中会静默，在评估指标中却很致命？ Expected: 即使目标错位，模型依然能学到一定模式使损失不断下降，但评估指标测到的已不再是下一词元似然。
- **Level 3:** 如果适配器只返回每条序列的均值，评估框架能合并它们吗？ Expected: 只有在同时提供每条序列的真实词元数时才能合并；直接对序列均值再求平均会按序列而非按词元加权。
- **Level 4:** 留出集上的困惑度远低于生产环境文本，你会怀疑什么？ Expected: 分词器不匹配，或者留出文本泄露进了训练集；在宣称模型质量提升前必须先核查这两点。

## Wrong answers

- "对损失做掩码就够了。" 掩码必须同时作用于分母；把填充位置算进总数同样会稀释均值。
- "对每批次困惑度求平均已经足够接近了。" 这种做法会抬高短序列中每个词元的权重，且结果会随批次切分方式波动；先求和再相除才是严格定义。
- "数字越低模型就一定越好。" 它只说明对当前文本分布的拟合更好，不能代表下游任务能力。

## Taught in

[评估流水线实战项目](../../../phases/19-capstone-projects/41-eval-pipeline/)指出了这两处陷阱及正确计数方式，而[困惑度与校准实战项目](../../../phases/19-capstone-projects/73-perplexity-calibration/)给出了语料级实现函数与契约规范。
