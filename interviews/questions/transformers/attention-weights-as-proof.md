---
id: attention-weights-as-proof
title: 一张注意力热力图算不上可解释性证明
card: transformers
kind: concept
level: 3
roles: [ai-evaluation-reliability-engineer, applied-ai-engineer, inference-engineer]
rounds: [ml-depth, design-review]
tags: [interpretability, attention-weights, ablation, induction-heads, probing]
minutes: 10
lessons: [phases/05-nlp-foundations-to-advanced/10-attention-mechanism, phases/07-transformers-deep-dive/03-multi-head-attention, phases/19-capstone-projects/33-multihead-self-attention]
manuals: []
practice: []
cheatsheet: [transformers-attention]
related: [transformers/heads-are-nearly-free]
updated: 2026-11-03
---

一篇待审论文把注意力权重热力图作为证据，宣称模型“正在针对正确词元进行推理”。你是审稿人。你会怎么评价这些热力图？需要补上什么证据才能让你信服某个注意力头确实在执行特定功能？

## Short answer

注意力权重只是位置上的概率分布，其本身算不上因果解释：在许多任务上，哪怕把权重打乱或替换成任意对抗分布，最终预测结果依然分毫不差，因此热力图只表明权重去了哪里，而不证明它起了作用。审稿时应要求补充消融实验（Ablation）或反事实检验：把该头置零或打乱，证明预测确实随之变化。经过探针实证站得住脚的头角色包括：关注前一词元的头、复制头，以及寻找当前词元先前出现位置并复制其后续词元的归纳头（Induction heads）。

## Full answer

### 文献中的经典警示

2019 年的一项研究表明，在部分任务上即使任意置换注意力分布或替换成对抗性构造的权重，模型的输出依然保持不变。课程由此定下准则：不配合消融或反事实检验，绝不能拿注意力权重当推理证据。审稿人喜欢热力图因为它们直观好懂，但这恰恰是需要警惕的理由，而不是放行的理由。

### 注意力头权重能展示什么

课程模块里的检查钩子会返回形状为 `(B, H, T, T)` 的逐头权重。在训练好的模型里，不同头呈现出不同模式：有的紧盯紧邻前一个词元、有的聚焦序列开头、有的几乎均匀铺开。这些都只是现象描述；想把描述升级为因果宣称，必须施加干预。

### 足以令审稿人信服的四类证据

1. **消融实验（Ablation）：** 将该头的输出置零，或把权重替换成均匀分布，测量损失或特定预测概率的变化；真正起作用的头必定撬动指标。
2. **反事实输入：** 篡改热力图高亮指向的那个词元，验证输出是否按照假说预言的方向改变。
3. **针对宣称角色的行为测试：** 例如验证归纳头时，喂入一段重复两次的随机词元序列，证明该头精准关注上一次出现位置的后一个词元，且消融该头后复制行为随之消失。
4. **跨随机种子与跨提示词复现：** 挑出一张好看例子的单张热力图只是个案轶事。

### 审稿意见怎么写

请作者保留热力图作为直观示意，但必须补上干预实验结果作为核心证据。如果消融掉该头后预测纹丝不动，那张热力图就只是装饰品。

## Follow-ups

- **Level 3:** 某个注意力头在所有位置上几乎均匀分布，这说明什么？ Expected: 单凭权重本身说明不了什么；它可能在汇总全局平均信息，也可能什么都没干，只有做消融才知道。
- **Level 3:** 用一句话描述验证归纳头（Induction head）的实验。 Expected: 构造一段重复两次的随机词元序列，验证该头从第二次出现的词元指向第一次出现后的下一词元，且消融该头会消除整段的复制能力。
- **Level 4:** 为什么有时把注意力权重随意置换，模型输出却毫无变化？ Expected: 被关注位置的值向量可能携带着高度相近的冗余信息，其他头可能存在功能冗余，后续层也可能把差异补偿回来。
- **Level 4:** 在论文主图中什么结果应该取代热力图成为核心图？ Expected: 在消融与反事实编辑下，损失或目标预测概率的变化幅度，并附上跨多个随机种子的误差带。

## Wrong answers

- "某处权重很高，说明那个词元导致了当前输出。" 权重只反映信息查询去向，因果性必须靠干预实验证明。
- "把所有头的权重求平均，就能看出模型整体在关注什么。" 每个头分工截然不同，求平均不仅抹平了各自角色，依然不构成因果证据。
- "只要热力图画出来符合人类直觉，就证明模型按人类方式思考。" 符合人类直觉不是科学检验，置换实验已经证明很符合直觉的热力图也可能对输出毫无影响。

## Taught in

课程 [注意力机制](../../../phases/05-nlp-foundations-to-advanced/10-attention-mechanism/) 指出了权重解释陷阱，课程 [多头注意力](../../../phases/07-transformers-deep-dive/03-multi-head-attention/) 列出了经探针验证的头角色，综合项目 [多头自注意力](../../../phases/19-capstone-projects/33-multihead-self-attention/) 暴露了权重检查钩子。
