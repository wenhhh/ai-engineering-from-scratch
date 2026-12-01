---
id: mdi-ranks-noise-feature
title: 随机森林把用户 ID 排成了最重要的特征
card: math-classical-ml
kind: debug
level: 3
roles: [ai-data-engineer, ai-evaluation-reliability-engineer, applied-ai-engineer]
rounds: [debugging, ml-depth]
tags: [random-forest, feature-importance, permutation-importance, leakage]
minutes: 12
lessons: [phases/02-ml-fundamentals/04-decision-trees]
manuals: []
practice: [gini-best-split]
cheatsheet: [classical-ml]
related: [math-classical-ml/gini-for-a-mixed-node, math-classical-ml/bag-or-boost-the-base-model]
updated: 2026-11-03
---

随机森林的特征重要性把一个用户 ID 列排在了榜单最前列。这一列是整数，几乎每一行都有不同的值。团队想基于它制定一条产品规则。你该如何向他们解释，又该如何验证？

## Short answer

随机森林默认的特征重要性是平均不纯度下降量（MDI），它把所有使用该特征的分裂所带来的不纯度降幅累加起来。一列几乎每行取值都不同的特征会提供海量候选分裂阈值，树就会利用它靠运气切出许多小的纯样本组，这些不纯度下降在训练集上不断累加。应当改跑排列重要性（Permutation importance）检验：在留出数据上打乱这一列的值并测量准确率下降幅度，如果是纯噪声 ID，降幅应当接近于零。

## Full answer

### 默认重要性的计算方式

```text
importance(feature) = sum over nodes that split on it of
                      (samples at node / total samples) * impurity decrease
```

这个数字是训练过程的免费副产品，课程指出了它的两项固有偏差：偏向于拥有更多不同取值的特征，以及偏向于拥有更多候选分裂点的特征。用户 ID 列正是这两点的极端代表。每棵树总能找到一个阈值恰好把几个同标签的样本孤立出来，这个增益在自助采样集上看起来很真实，但公式里没有任何环节去检验它能否泛化到新数据上。

### 真正检验泛化能力的方法

排列重要性在模型未曾见过的留出数据上打乱单个特征列的取值，并观察模型得分下降了多少。模型真正依赖的特征在被打乱后会导致得分大幅下跌；只吸收了训练噪声的特征则几乎不会引起得分变化。它需要为每个特征的每次重复计算跑一次完整评估，速度比默认方法慢，但它回答的才是团队真正关心的问题。课程中专门把这当成一道练习题：构造一个高基数纯噪声特征，不纯度方法会把它排到高位，而排列重要性不会。

### 应该向团队传达的行动方案

1. 他们看到的高排名并不代表这个 ID 具有任何预测能力。
2. 在验证集上对该列做多次打乱并取平均，运行排列重要性检查。
3. 去掉该 ID 重新训练并对比验证分数；如果分数保持不变，说明该 ID 没有携带有效信息。
4. 如果排列重要性也把该 ID 排得很高，应将其视为数据泄漏：通过时间顺序或数据来源与目标变量暗中关联的 ID 在生产环境中会失效，绝不能基于它制定任何产品规则。

## Follow-ups

- **Level 3:** 为什么不同取值很多会让树很容易找到看起来很不错的分裂点？ Expected: 候选阈值越多，就越有概率碰巧把几个同标签样本分开；这种增益只在训练样本上成立，换到新数据上就消失了。
- **Level 3:** 如果排列重要性结果接近零且去掉后验证分数依然稳定，这说明什么？ Expected: 说明该 ID 根本没有携带模型依赖的有效信号，它只是在训练中吸收了噪声，真正起作用的是其他特征。
- **Level 4:** 如果排列重要性测出来该 ID 的重要性也很高，现在怎么判断？ Expected: 怀疑存在数据泄漏；可能是 ID 暗中跟随时间或数据来源编码了目标信息，而这种关联在生产环境里很快就会断裂。
- **Level 4:** 如何计算排列重要性才能保证结果不过于乐观？ Expected: 在模型未训练过的留出数据上进行，每次只打乱目标那一列并保持其他所有列不动，重复多次取平均值。

## Wrong answers

- "森林模型认为这个 ID 有用，所以它就是有用的。" 不纯度累加统计的是拟合训练噪声的分裂；高基数列天生最容易积累这类虚假分裂。
- "保险起见把所有整数列都删掉。" 诸如计数之类的整数特征往往包含真实信号；应当用排列检验去验证这一特定列。
- "两种重要性排序方法总是得出一致结论。" 课程的练习专门构造了相反的反例：不纯度方法把纯噪声特征排在前面，而排列方法将其排到后面。

## Taught in

[决策树课](../../../phases/02-ml-fundamentals/04-decision-trees/)定义了这两种重要性度量，并点出了不纯度方法的固有偏差。
