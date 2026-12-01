---
id: read-the-three-aggregators
title: 读懂投票聚合器代码并找出其中的盲区
card: multi-agent
kind: code-reading
level: 3
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [coding, debugging]
tags: [consensus, plurality, semantic-clustering, code-reading, monoculture]
minutes: 12
lessons: [phases/16-multi-agent-and-swarms/14-consensus-and-bft, phases/16-multi-agent-and-swarms/13-shared-memory-blackboard]
manuals: []
practice: []
cheatsheet: [multi-agent]
related: [multi-agent/three-copies-of-one-model-voted]
updated: 2026-11-03
---

阅读共识课程中的聚类与简单多数聚合器代码。五个智能体针对某项研究中的百分比数值进行投票：三个共享同一基座模型的智能体给出了 `42%`，另外两个智能体给出了 `4.2%`。后两个智能体各自的置信度都高于那三个中的任意一个，但三个智能体的置信度总和仍然更大。请说明简单多数聚合器会返回什么、按置信度加权的聚合器会返回什么，以及规范化函数对 `4.2 percent` 这一答案会做何处理。

```python
@dataclass
class Vote:
    agent: str
    answer: str
    confidence: float

    def canonical(self) -> str:
        return "".join(c for c in self.answer.lower().strip() if c.isalnum() or c == "." or c == "%")


def plurality(votes: list[Vote]) -> tuple[str, dict[str, int]]:
    counts: dict[str, int] = {}
    rep: dict[str, str] = {}
    for v in votes:
        key = v.canonical()
        counts[key] = counts.get(key, 0) + 1
        rep.setdefault(key, v.answer)
    winner_key = max(counts, key=counts.get)
    return rep[winner_key], counts
```

## Short answer

单纯按票数人头计票的简单多数聚合器会统计出错误候选 `42%` 得三票、`4.2%` 得两票，因此返回错误答案，因为它只按票数人头计算，而错误簇的人头更多。置信度加权聚合器按簇累加置信度并将最高簇的占比与阈值比较，由于错误簇总和更大，在阈值为 0.5 时它同样返回 `42%`，而在更高阈值下则可能返回无胜出者。规范化函数只保留字母、数字、小数点和百分号，于是 `4.2 percent` 会变成 `4.2percent`，从而落入与 `4.2%` 不同的簇，把正确答案的选票进一步拆散。

## Full answer

### 这段代码做了什么

`canonical` 先将答案转为小写并去除首尾空白，随后只保留字母数字、小数点和百分号，这是课程中的粗粒度语义聚类实现。`plurality` 则按规范化键累计票数，保留每个键首次出现的原始答案作为代表文本，并返回票数最多的键对应的代表文本。

### 模型单一化场景下的结果

| 聚合器 | 规则 | 在本题中的结果 |
|---|---|---|
| 简单多数（Plurality） | 得票最多者胜出 | 错误，三个相关联的错误投票压倒了两个正确投票 |
| 置信度加权 | 按簇累加置信度，最高簇占比需超过阈值 | 错误，因为错误簇总置信度更高；若未达到更高阈值则判定无胜出者 |
| 几何中位数风格 | 综合簇规模与簇内置信度紧密度评分 | 错误，因为三票簇既更庞大，其置信度分布也同样紧密 |

课程的核心结论指出了边界所在：当错误簇在人数和总置信度上同时超过正确簇时，没有任何聚合器能扭转结果。这种场景必须依靠模型多样性或外部验证，而不是更好的投票算法。

### 规范化函数的盲区

表达相同数值的两个智能体可能被分进不同簇。经过规范化后，`4.2%` 与 `4.2 percent` 的结果不同，`four point two percent` 也会落在第三处。正确簇每被拆分一次，都是在变相帮错误簇赢下投票。在生产环境中，应当把数值连同单位统一规范化为同一种表示，或改用嵌入相似度聚类，并在日志中将规范化键与原始答案并列保存，方便排查是否发生分裂。

### 这两个百分比的由来

场景中的数值沿用了共享记忆课程里的记忆投毒案例：原页面写着 4.2%，检索智能体却写成了 42%。共识课程复用这两个数字，让投票针对一个拥有已知原始出处的断言展开，这也正是投票之后还能接入验证器的原因。

### 简单多数代码看不到的信息

这段代码既不知道哪些智能体共享基座模型，也看不到置信度和原始出处。它只机械地返回票数最多的答案，既不检查投票者是否相互独立，也不核验结果是否准确。投票者相互独立只能提高正确多数的概率而不能保证必定正确，而题干中的三个智能体共享同一个基座模型，它们的错误天然存在相关性。

## Follow-ups

- **Level 3:** 为什么 `plurality` 要单独维护一个 `rep` 字典？ Expected: 为了在确定获胜键后能够返回原始答案文本，因为规范化键只适合做比较，并不适合直接展示给用户。
- **Level 3:** 在加权投票中没有任何簇达到阈值占比时，返回结果是什么？ Expected: 返回无胜出者以及各簇权重，由调用方决定重试或升级处理，而不是勉强接受一个微弱多数。
- **Level 4:** 面对迎合从众场景（两个智能体以很低的置信度照抄第一个看到的答案），哪个聚合器能识别出来，为什么？ Expected: 置信度加权聚合器可以识别，因为照抄者携带的权重极低，而简单多数会把它们当成完整的一票计入。
- **Level 4:** 如果让你替换 `canonical` 函数，你会如何测试新实现？ Expected: 构造一张包含必须聚为同一簇的答案对（涵盖单位变体和英文拼写数字）以及绝对不能混为一簇的答案对的测试表，作为单元测试运行。

## Wrong answers

- "只要至少有五个智能体，简单多数就够用了。" 无论总规模多大，只要同一模型的三个副本占比过半就会成为多数，而计数完全察觉不到相关性。
- "这个规范化函数已经够好，因为它处理了大小写和空格。" 它把 `4.2%` 和 `4.2 percent` 拆成了两簇，正确簇每一次分裂都在帮错误答案增加胜算。
- "置信度越高答案越对，直接按置信度加权就行了。" 加权只能抑制低置信度的从众附和，对错误簇本身就极其自信的情况无能为力。

## Taught in

[智能体共识与拜占庭容错课程](../../../phases/16-multi-agent-and-swarms/14-consensus-and-bft/)构建了这几种聚合器，而[共享记忆与黑板模式课程](../../../phases/16-multi-agent-and-swarms/13-shared-memory-blackboard/)则是这两个百分比案例的出处。
