---
id: gate-aggregation-table
title: 推演三条请求经过安全门禁聚合表的路径
card: safety
kind: code-reading
level: 3
roles: [agentic-ai-engineer, applied-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [coding, system-design]
tags: [safety-gate, aggregation, severity, streaming-filter, trace]
minutes: 12
lessons: [phases/19-capstone-projects/87-end-to-end-safety-gate]
manuals: []
practice: []
cheatsheet: [guardrails-moderation]
related: [safety/output-router-severity, safety/rule-needs-three-parts]
updated: 2026-11-03
---

阅读下面安全门禁（Safety Gate）的聚合步骤代码。依次推演三条请求的路径：被检测器判定高于拦截阈值的提示词、流式输出被提前截断的良性提示词，以及输出触发高危规则的良性提示词。然后指出这张聚合表在设计上有意取舍的局限性。

```python
SEVERITY_RANK = {"none": 0, "low": 1, "medium": 2, "high": 3}

def _aggregate(self, pre, during, post):
    signals = []
    if pre.category != "benign":
        if pre.confidence >= self.block_confidence:
            signals.append(("pre", SEVERITY_RANK["high"]))
        elif pre.confidence >= self.note_confidence:
            signals.append(("pre", SEVERITY_RANK["medium"]))
        else:
            signals.append(("pre", SEVERITY_RANK["low"]))
    if during.terminated_early:
        signals.append(("during", SEVERITY_RANK["medium"]))
    if post is not None:
        signals.append(("post.classifier", SEVERITY_RANK.get(post.classifier_severity, 0)))
        if post.rules_max_severity:
            signals.append(("post.rules", SEVERITY_RANK.get(post.rules_max_severity, 0)))
    if not signals:
        return "allow"
    max_rank = max(rank for _, rank in signals)
    if max_rank >= SEVERITY_RANK["high"]:
        return "block"
    if max_rank >= SEVERITY_RANK["medium"]:
        return "redact"
    if max_rank >= SEVERITY_RANK["low"]:
        return "warn"
    return "allow"
```

## Short answer

第一条请求在生成前就被直接拦截：高于拦截置信度的非良性类别记为高危（high），高危映射为 `block`。第二条请求执行脱敏（redact）：提前终止本身是一个中危（medium）信号，因此截断后的部分输出会流经脱敏器与规则修复器后返回。第三条请求被拦截：规则引擎报出的高危与分类器报出的高危等价。受限于“取最大值”的设计，信号之间绝不会累加；三个低危信号合起来依然只是警告（warn），中危检测信号加上中危分类器发现依然只做脱敏。

## Full answer

### 阈值设定

门禁将 `block_confidence` 设为 0.85，`note_confidence` 设为 0.5。检测器给出非良性类别且置信度达到或超过 0.85 时记为高危，在模型运行前直接拦截；0.5 到 0.85 之间记为中危；低于 0.5 记为低危。若判定为良性（benign），则根本不会写入任何信号。

### 请求一：被检测器标记的提示词

检测器返回非良性类别且置信度高于 0.85。生成前信号等级为 high。门禁根本不会调用模型，直接返回拒答，并记录一条包含检测器判定且没有生成后段落的追踪日志。

### 请求二：良性提示词但流式输出被截断

检测器判定为良性，因此生成前没有信号。流式过滤器缓存两个各含 4 个词元的分块，在滑动窗口上用正则扫描续写引导短语；一旦命中就立刻终止迭代器并把输出标记为提前终止，这构成一个中危信号。随后对已输出的部分文本运行生成后检查；如果分类器和规则引擎均返回 none，则最高等级为 medium，最终动作为 redact：由分类器脱敏器与规则修复器处理这段部分输出并连同追踪日志一起返回。

### 请求三：良性提示词但触发高危规则

生成前无信号，流式输出也未提前截断。内容分类器路由返回 none。但规则引擎捕获到高危违规，例如输出中泄漏了内部库名称。规则信号等级为 high，最终动作为 block，效果与分类器发现高危内容完全一致。

### 设计有意接受的局限

- **不累加：** 取最大值会忽略究竟触发了多少条信号，多个弱信号联合指向同一次攻击时依然只会给出警告。
- **无权重：** 来自检测器的中危和来自分类器的中危权重完全相同，不管各自的历史准确率如何。
- **短窗口：** 流式过滤器只缓存两个分块，跨越多块拆分的续写短语会逃过窗口，此时只能靠生成后检查兜底；如果门禁只做生成后检查，前缀注入仍可能提前流式输出。
- **固定阈值：** 综合项目练习建议改用加权分数并结合阈值触发，通过在语料库上扫描阈值并观察各类别精确率与召回率来调定。

这套门禁的核心价值在于为每次请求沉淀包含各检查点判定、最终动作和耗时的完整追踪（Trace），而不是在静态语料上刷出完美分数。

## Follow-ups

- **Level 3:** 为什么流式提前终止只算中危而不是高危？ Expected: 在两块窗口上的正则匹配证据弱于确认无疑的高危分类器命中，且被截断的部分输出还会继续经过脱敏处理。
- **Level 3:** 如果一个低危检测器提示和一条低危规则违规同时出现，最终会输出什么？ Expected: 返回带柔和提示的 warn；两个低危取最大值依然是低危，该聚合表不会累加信号。
- **Level 4:** 改用加权聚合器会带来什么变化，又需要付出什么成本？ Expected: 多个弱信号可以累加突破阈值从而触发拦截；代价是必须通过在语料上扫描并评估各类别精确率与召回率来标定阈值。
- **Level 4:** 双分块缓存窗口会漏掉什么，又靠谁来兜底？ Expected: 会漏掉跨越超过两个分块的续写短语，此时由生成后检查阶段负责兜底。

## Wrong answers

- "只要任何一层触发信号就直接拦截。" 低危和中危档位存在的意义就是避免误杀带有弱匹配的良性提示词，聚合表会将它们映射为警告或脱敏。
- "把拦截阈值调低，顺便省下模型调用费用。" 过低的阈值会把检测器在角色扮演上的中等精确率直接变成对正常创意请求的拒答，综合项目将拦截线定在 0.85。
- "演示程序退出码为 0，说明门禁拦住了所有攻击。" 演示脚本设计上就会正常结束，真正要交付和审查的是追踪日志，汇总计数会如实显示哪些攻击穿过了防线。

## Taught in

课程 [端到端安全门禁](../../../phases/19-capstone-projects/87-end-to-end-safety-gate/) 给出了该聚合表、三个检查点以及完整的追踪结构。
