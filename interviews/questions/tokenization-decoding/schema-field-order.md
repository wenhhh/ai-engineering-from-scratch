---
id: schema-field-order
title: 输出百分百通过格式校验，答案却全是错的
card: tokenization-decoding
kind: design
level: 3
roles: [applied-ai-engineer, agentic-ai-engineer, forward-deployed-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [design-review, system-design]
tags: [structured-output, json-schema, field-order, constrained-decoding, schema-design]
minutes: 10
lessons: [phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding]
manuals: []
practice: []
cheatsheet: [structured-outputs]
related: [tokenization-decoding/constrained-decoding-how]
updated: 2026-11-03
---

你在评审一个信息抽取服务的 Schema：`{"answer": ..., "reasoning": ..., "date": <严格年月日正则>}`，由受限解码强制执行。上线后格式合规率达到了完美的百分之百，但回答准确率很差，而且模型经常凭空编造日期。这个设计哪里错了？怎么改？

## Short answer

这里藏着两个任何语法校验器都看不出来的缺陷。第一，`answer` 字段排在了 `reasoning` 前面，迫使模型在还没开始任何推理分析前就先拍脑袋定下答案；第二，严苛的日期正则没有留出表达“未知”的合法出口，模型为了满足语法只好硬编一个日期。应当把推理字段放在最前面、把结论放在最后面，并在 Schema 中允许日期填 `null` 或未知占位符；字段顺序决定逻辑因果而不是排版美观，没有逃生通道的语法只会逼模型自信地撒谎。

## Full answer

### 缺陷一：过早拍板承诺

自回归生成是从左到右进行的。把 `answer` 放在第一位时，模型连一个字的分析都还没写出来就必须先吐出最终标签，后面紧跟的 `reasoning` 只能变成替既定错误自圆其说的事后狡辩。调换两个字段的顺序后，模型先把分析过程写进上下文，最终 `answer` 就能条件依赖于前面的推理。两种写法的 JSON 同样合法，但只有第二种能做对题。

```json
{"reasoning": "... therefore ...", "answer": "yes"}
```

### 缺陷二：没有安全出口的死板文法

日期正则只放行格式标准的日期。当源文档里根本没写日期时，模型被 Logit 掩码禁止输出 `"unknown"`，一个把所有诚实词元都置为负无穷的掩码，最后只能逼出不诚实的胡编乱造。必须在 Schema 里显式放行 `null` 或哨兵字符串，并在提示词里嘱咐找不到时填它。

### 评审时还应顺带排查的三个坑

- **状态机库后面挂递归 Schema：** 有限状态机只能把递归压平到固定深度，嵌套评论等树状结构必须切换成上下文无关文法引擎。
- **巨型枚举：** 包含 10,000 个选项的枚举会让文法编译极慢甚至超时，应当先用检索器缩小候选集合再受限解码。
- **不带 Schema 的纯 JSON 模式：** 它只保住花括号和引号语法，不保证包含你要求的字段。

### 能提前揪出此类问题的评估方案

格式合规率只是四项指标之一。必须补充语义有效率（由裁判或人工标注集打分）、字段非空覆盖率以及 p50/p99 延迟。一个“格式合规率满分、语义有效率惨不忍睹”的系统，正对应本题的场景。

### 团队评审铁律

打回所有把 `answer` 或 `decision` 排在推理字段之前的 Schema；拒绝不传 Schema 的裸 JSON 模式；标红所有挂在纯状态机引擎上的递归 Schema。

## Follow-ups

- **Level 3:** 既然格式合规率已经是百分百，怎么度量语义有效率？ Expected: 抽取标注样本交由独立裁判或内容规则核验事实准确性，将语义有效率与语法合规率分开追踪。
- **Level 3:** 如果业务输出需要嵌套评论树这种递归结构，架构要改哪里？ Expected: 有限状态机无法处理任意深度递归，必须换用上下文无关文法（CFG）解码引擎。
- **Level 4:** 产品方为了压低首字等待，坚持要求先把结论字段流式吐给用户看，如何化解冲突？ Expected: 明确摆出权衡代价：要么拆成两次调用，要么把推理放进对用户隐藏的前置字段之后再输出可见结论，或者接受多等一会儿的延迟；绝不能指望把答案放最前还能保持同等准确率。
- **Level 4:** 监控面板上什么信号本可以早早暴露“模型在编造日期”？ Expected: 在一个本来经常缺失日期的语料上，日期字段覆盖率却接近 100%，这就是典型报警信号；应当拿线上字段覆盖率去对比源语料基准率。

## Wrong answers

- "把日期正则写得再严格一点，只放行合理年份。" 病根正是文法没有留出缺失出口，收得越紧模型越只能编造。
- "在提示词里叮嘱模型‘找不到就别瞎编’。" Logit 掩码已经把表示不知道的词元设成负无穷了，写再多诚实指令也吐不出来。
- "所有输出都通过 Schema 校验了，说明系统完全正常。" 校验器只检查结构形状，看不出结论抢跑在推理前，也看不出日期是捏造的。

## Taught in

课程 [结构化输出与受限解码](../../../phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/) 指出了字段顺序陷阱、无出口的过严文法以及四维评估方案。
