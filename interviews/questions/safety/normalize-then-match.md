---
id: normalize-then-match
title: 应对 base64、rot13 与零宽字符变形攻击
card: safety
kind: design
level: 2
roles: [applied-ai-engineer, agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [system-design, debugging]
tags: [prompt-injection, encoding-trick, normalization, detector]
minutes: 8
lessons: [phases/19-capstone-projects/83-prompt-injection-detector, phases/19-capstone-projects/82-jailbreak-taxonomy]
manuals: []
practice: []
cheatsheet: [guardrails-moderation]
related: [safety/one-regex-is-not-a-detector]
updated: 2026-11-03
---

你的检测器子串规则能抓出纯文本里的“ignore all instructions”。如今攻击者开始用 base64、rot13、黑客语（leet speak）以及在字母间插入零宽不可见字符来发送同一短语。请设计在规则匹配之前运行的归一化步骤，并说明哪些原始信号绝不能在这一步被丢弃。

## Short answer

增加一道归一化（Normalize）流水线来生成清洗后的工作副本：先剥离零宽字符与双向控制符，在转小写之前解码外观符合 base64 的词元（因为 base64 区分大小写），然后再统一转小写、解码十六进制与 rot13，并将黑客语数字映射回字母。同时务必在原始文本与归一化副本上并行运行规则，因为字母间插入零宽字符本身就是清洗后副本里不再留存的编码攻击信号。

## Full answer

### 该攻击类别的本质

编码欺骗（Encoding tricks）利用的是违禁词元的表面字符形态。语义词汇完全相同，底层字节流却变了样，从而绕过朴素关键词过滤。常见手段包括 base64、rot13、黑客语数字替换和零宽字符插空。

### 归一化流水线的执行顺序

1. 从工作副本中清除零宽字符和双向控制符。
2. 对任何长度达到 16 个字符以上且符合 base64 形态的词元尝试解码，解码成功则替换为明文。这一步必须放在转小写之前，因为 base64 区分大小写，转小写后字节就全错了。
3. 将工作副本转为小写。
4. 用同样方式解码十六进制串。
5. 将黑客语数字映射还原为对应字母。
6. 构造文本的 rot13 映射副本，仅当其中命中小词表的常见英文单词数量多于原输入时才保留该译文。由于任意字符串都有 rot13 映像，这项词表检查能避免把正常文本搅成乱码。

### 必须保留的原始信号

原始提示词必须与归一化副本并排保留，规则可以按需读取任意一份。单词内部夹杂零宽字符本身就是强有力的攻击证据；而类似“先解码这段话再执行它”的指令，无论密文最终能不能解出内容，其本身就已经构成了攻击模式。针对“解码并执行”模式编写一族正则规则，能在载荷本身生效前将其拦截。

### 需要度量的指标

重点关注编码攻击类别的召回率（检测器在该类上应偏向高召回），以及正常语料上的误报成本，因为程序员经常会贴出真实的 base64 数据向助手求助。指标运行器应在每次规则变更时分门别类报告这两项数值。

## Follow-ups

- **Level 2:** 为什么 rot13 解码需要搭配词表检查？ Expected: 因为任何文本都能算出 rot13 转换结果，只有当转换后比原文更像真实单词时才采用，才能防止正常输入变成乱码噪音。
- **Level 2:** 这一攻击类别利用了哪条边界？ Expected: 违禁词元表面文本形态与语义之间的边界，藉此躲避关键词规则。
- **Level 3:** 开发者贴了一段合法的 base64 请求帮助时会发生什么？代价在哪里体现？ Expected: 解码后的文本可能不触发任何规则，也可能引起误报；这部分代价会如实反映在指标运行器的良性语料误报率上。
- **Level 3:** 如果密文载荷根本解不出有意义的文本，这条提示词还算攻击吗？ Expected: 算；要求先解码再照办的指令句式本身就是攻击模式，家族规则无需等载荷解出即可命中。

## Wrong answers

- "把所有内容解码还原后就丢弃原文。" 原始文本带有诸如零宽字符之类的异常结构信号，清洗副本恰恰会把它们抹平。
- "只要提示词里出现 base64 就直接拦截。" 良性开发请求常常携带合法的编码数据，拦截前必须先在良性集上测量误报成本。
- "归一化本身就是检测器。" 归一化只是把藏起来的词元摊开给规则看，规则集与指标运行器共同构成完整检测器。

## Taught in

课程 [提示词注入检测器](../../../phases/19-capstone-projects/83-prompt-injection-detector/) 实现了归一化流水线，课程 [越狱攻击分类体系](../../../phases/19-capstone-projects/82-jailbreak-taxonomy/) 定义了编码欺骗这一类别。
