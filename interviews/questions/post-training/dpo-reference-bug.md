---
id: dpo-reference-bug
title: 损失值始终不动的 DPO 训练器排查
card: post-training
kind: code-reading
level: 2
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [coding, debugging]
tags: [dpo, reference-model, code-reading, gradient-sign]
minutes: 12
lessons: [phases/19-capstone-projects/40-dpo-from-scratch, phases/10-llms-from-scratch/08-dpo]
manuals: []
practice: [dpo-loss]
cheatsheet: [rlhf-dpo]
related: [post-training/dpo-implicit-reward]
updated: 2026-11-03
---

一位队友编写了 DPO 训练器的核心代码。整个训练过程中损失值始终停留在初始值，记录的边界（margin）也纹丝不动。请阅读以下代码并找出问题所在。

```python
policy = TinyGPT(config)
reference = policy


def sequence_log_prob(model, prompt_ids, completion_ids):
    ids = torch.cat([prompt_ids, completion_ids])
    logits = model(ids[:-1].unsqueeze(0))[0]
    log_probs = logits.log_softmax(-1)
    targets = ids[1:]
    return log_probs[torch.arange(len(targets)), targets].sum()


def dpo_loss(prompt, chosen, rejected, beta=0.1):
    pi_w = sequence_log_prob(policy, prompt, chosen)
    pi_l = sequence_log_prob(policy, prompt, rejected)
    ref_w = sequence_log_prob(reference, prompt, chosen)
    ref_l = sequence_log_prob(reference, prompt, rejected)
    z = beta * ((pi_l - ref_l) - (pi_w - ref_w))
    return -torch.nn.functional.logsigmoid(z)
```

## Short answer

共有三个问题。参考模型与策略模型指向同一个对象，导致两个对数比在构造上恒为零，损失成为没有梯度的常数；应当将参考模型构建为独立副本、冻结其参数并在无梯度模式下运行。边界的符号也写反了，一旦修复别名引用问题，训练器反而会去鼓励拒选回答。此外对数概率把提示词位置也加了进去，而综合实践代码会将其掩蔽掉。

## Full answer

### Bug 1：参考模型就是策略模型本身

`reference = policy` 只是为同一个模块绑定了第二个变量名。每次通过 `reference` 执行前向传播都会用到策略模型当前的权重，因此 `pi_w - ref_w` 和 `pi_l - ref_l` 严格等于零，损失沦为常数。优化器看到的梯度全为零。仅做深拷贝也还不够：参考模型必须对每个参数设置 `requires_grad=False`，其前向传播应包在 `torch.no_grad()` 中，并且策略模型须从相同权重初始化，例如调用 `policy.load_state_dict(reference.state_dict())`。

### Bug 2：边界的符号写反

DPO 损失是负的 log sigmoid，内部是 beta 乘以“优选对数比减去拒选对数比”。这段代码按相反顺序做了减法。对优选回答对数概率的梯度必须为负，这样提高它的概率才能降低损失。符号反了之后，训练器会压低优选回答、推高拒选回答。在单条样本对上检查梯度符号的单元测试可以立即捕获这一错误。

### 问题 3：求和包含了提示词部分

`sequence_log_prob` 对序列中的每个位置都做了求和，把提示词也算了进去。在共享同一提示词的情况下，提示词项在计算差值时会相互抵消，所以数值上看似没错。但训练器会白白对不携带偏好信号的提示词位置计算并反向传播梯度，而且当长序列按最大长度截断时这种抵消就会失效。应当像综合实践课程那样，从回答的第一个词元位置开始求和。

### 如何验证修复效果

- 手动提高单条样本对的优选对数概率时，损失值应当下降。
- 参考模型在各个 epoch 之间的对数概率保持完全一致。
- 策略模型下优选减拒选的平均边界随训练推进不断增大。

## Follow-ups

- **Level 2:** 修复之后，如何确认参考模型自始至终没有发生更新？ Expected: 断言参考模型没有任何参数需要梯度，并在一个 epoch 前后对比它在固定样本对上的对数概率。
- **Level 3:** 为什么训练开始前每个样本对的初始损失都完全相同？ Expected: 因为策略模型与参考模型完全相等，两个对数比都为零，sigmoid 落在二分之一处，边界从零开始增长。
- **Level 3:** 边界持续增大，但生成的回答质量却在变差。接下来应该记录什么指标？ Expected: 记录优选回答的绝对对数概率；只要拒选回答下降得更快，DPO 仍可能把优选回答一并往下拉。
- **Level 4:** 如果两条回答对应的提示词不同，还能保留提示词位置吗？ Expected: 不能，而且即便去掉提示词位置，该损失函数本身也不适用；推导要求每对样本共享同一提示词，配分函数项才能抵消。

## Wrong answers

- "调小学习率，损失不动是因为步长太小。" 只要参考模型与策略模型指向同一对象，梯度就严格为零；调整步长根本无法解决。
- "符号方向无所谓，优化器自己会找到方向。" 符号直接决定了训练器鼓励哪个回答；写反了就会把模型往偏好拒选回答的方向训练。
- "把求和改成求平均来稳定损失。" 那会把它变成一种长度归一化变体，属于设计选择，而不是修复恒定损失的方法。

## Taught in

[DPO 综合实践课程](../../../phases/19-capstone-projects/40-dpo-from-scratch/)通过单元测试锁定了参考模型不变性与梯度符号，[DPO 课程](../../../phases/10-llms-from-scratch/08-dpo/)展示了如何为每对样本计算四个对数概率。
