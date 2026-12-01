---
id: schema-valid-value-wrong
title: 零校验错误但发票总额依然算错
card: prompting-structured-output
kind: debug
level: 3
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer, forward-deployed-ai-engineer]
rounds: [debugging, design-review]
tags: [structured-outputs, hallucination, extraction-eval, enum]
minutes: 10
lessons: [phases/11-llm-engineering/03-structured-outputs, phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding, phases/13-tools-and-protocols/04-structured-output]
manuals: []
practice: []
cheatsheet: [structured-outputs]
related: [prompting-structured-output/json-mode-is-not-a-schema, prompting-structured-output/design-extraction-with-refusals]
updated: 2026-11-03
---

一条启用了严格模式强制校验的提取流水线，连续一个月零校验报错。但财务复核发现，相当一部分提取出的发票总额与原始单据不符，而且状态字段经常填着一个「枚举允许、但对当前单据而言错误」的值。研发工程师认为只要模式通过就代表结果正确。你该如何向他们解释，又要搭建什么来解决问题？

## Short answer

模式强制约束只保证结构形状正确，不保证事实真值。一个类型正确但数字错误的总金额能通过所有格式检查，枚举成员也可能合法却与业务事实相悖。需要搭建语义评估与复核机制：准备一套带黄金标准记录的标注文档集来统计整条完全匹配率与逐字段准确率，并利用重复提取的一致性或词元概率生成置信度信号，把低置信度字段送交人工复核。

## Full answer

### 模式看不见的失败类型

结构化输出课程列举了即使开启强制约束依然会出现的错误：

| 失败类型 | 示例 | 模式为何放行 |
|---|---|---|
| 编造取值 | 原文写着一个金额，记录里填了另一个 | 类型合法，内容错误 |
| 枚举混淆 | 模型选了枚举里允许但不符合单据的成员 | 该成员确实在集合内 |
| 数组长度偏差 | 明细项过多或过少 | 并非所有供应商都在解码阶段强制检查数组长度边界 |
| 可选字段遗漏 | 模型在不便填写时直接省略该字段 | 可选本身就意味着允许缺席 |

约束解码课程还补充了两个导致取值变差的根因：对缺失数据使用了过严的语法（逼着模型编造），以及把决策字段放在了推理字段之前。

### 需要搭建的防线

1. **带标注数据集。** 课程练习使用了 50 份手工标注标准记录的文档。用真实发票建集，包含各种疑难边缘单据。
2. **逐字段评估指标。** 统计整条记录的完全匹配率、每个字段的准确率，并将类型合规率作为接近 100% 的基础健康基线。
3. **逐字段置信度。** 对同一文档跑三次提取统计一致率，或读取词元概率，对出现分歧的字段打标。
4. **人工复核队列。** 低置信度记录在进入财务系统前先交给人工处理。
5. **模式结构修复。** 在状态字段之前加入推理字段，为每个枚举成员编写清晰说明，并在原文可能超出预设类别时增加 null 或「other」选项。

### 为什么单纯换大模型无法根治

结构化输出课程指出，语法强制约束能让小模型在结构化任务上胜过更大的模型，因为格式合规性与模型参数规模已经解耦。但字段取值的准确性并未解耦，只有基于标注集的语义评估才能告诉你准确率到底有多高。

## Follow-ups

- **Level 3:** 哪类错误是模式校验永远发现不了的？ Expected: 类型完全合法但内容错误的字段值，例如从错误行抄来的总金额。
- **Level 3:** 在不引入新模型的前提下，如何获得逐字段置信度？ Expected: 将提取流程运行三次并统计一致率，或者读取词元概率，然后把存在分歧的字段标记送审。
- **Level 4:** 模型总是把状态枚举里的某个成员选错，有哪些候选修复手段？ Expected: 为各枚举成员补全明确含义描述、在状态字段前放置推理字段，并检查原文是否存在现有成员都不适用的情况以决定是否补充 null 或「other」成员。
- **Level 4:** 一份完整的语义评估报告应该包含哪些内容？ Expected: 以接近 100% 的模式合规率作为基础基线，随后展示标注集上的整条完全匹配率和各字段准确率，并点名准确率最低的困难字段。

## Wrong answers

- "零校验错误就等于零提取错误。" 校验只查结构形状；财务复核发现的是任何形状检查都看不到的取值错误。
- "换一个更大的模型，数值自然就对了。" 模型大小只能改变出错概率，消除不了盲区；没有标注评估集你甚至不知道改善了多少。
- "给总金额字段加上更严格的正则模式。" 更严的语法不会让数字变真，过严的语法反而会逼着模型编造一个合规数字。

## Taught in

课程[结构化输出](../../../phases/11-llm-engineering/03-structured-outputs/)列出了模式无法拦截的失败类型并设立了标注提取评估，课程[约束解码](../../../phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/)分析了过严语法与字段顺序诱因，课程[结构化输出（工具与协议）](../../../phases/13-tools-and-protocols/04-structured-output/)区分了格式可靠性与模型规模。
