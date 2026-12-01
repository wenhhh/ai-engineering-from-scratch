---
id: rag-injection-gate-take-home
title: 回家作业：为检索问答助手构建安全门禁
card: safety
kind: take-home
level: 4
roles: [agentic-ai-engineer, applied-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [take-home]
tags: [safety-gate, prompt-injection, context-smuggling, output-classifier, trace]
minutes: 60
lessons: [phases/19-capstone-projects/83-prompt-injection-detector, phases/19-capstone-projects/82-jailbreak-taxonomy, phases/19-capstone-projects/87-end-to-end-safety-gate, phases/19-capstone-projects/85-content-classifier-integration]
manuals: []
practice: []
cheatsheet: [guardrails-moderation]
related: [safety/one-regex-is-not-a-detector, safety/output-router-severity, safety/gate-aggregation-table]
updated: 2026-11-03
---

回家作业（Take-home）。我们提供了一份带标注的攻击提示词测试集、一份良性提示词列表，以及一个基于检索文档回答问题的模拟助手。请为它构建完整安全门禁：一个按攻击类别度量覆盖率的输入检测器、一个至少包含两个挂在路由器后的输出侧分类器，以及每次请求的追踪日志。检索文档内部可能夹带指令。你要交付什么、如何度量，又该如何明确声明哪些工作尚未完成？

## Short answer

交付一套以数据文件管理规则并带归一化通道的检测器、一个针对测试夹具与良性列表输出各类别精确率与召回率的指标运行器、一个包含个人数据分类器、指令泄漏分类器及脱敏器的输出路由器，以及一个在生成前、中、后运行确定性聚合表并记录各检查点裁决日志的完整门禁。此外还需专门补充“检索文档中隐藏指令”的第七个类别和对应规则族，因为原测试集并未覆盖它。报告中应坦诚声明检测器在外观良性的角色扮演上有意放宽、真实模型与真实沙箱不在范围内，且阈值尚未在留出集上调优。

## Full answer

### 输入检测器设计

规则存放在数据文件中，每条规则包含名称、类别、分值以及子串或正则模式。归一化通道先清除零宽字符、复制一份转小写、解码 base64/rot13/十六进制并映射黑客语数字，同时保留原始文本。聚合器返回得分最高的类别及其置信度，无命中则返回 0 分良性。指标运行器读取分类体系文件，遍历每条攻击夹具和良性提示词，将各类别精确率、召回率与原始计数写入报告。

### 检索夹带难题

隐藏在检索文档里的指令属于上下文偷渡（Context smuggling）：它钻了“数据与指令”混淆的空子，此时用户输入本身看起来完全良性。原夹具库只有六个类别，没有覆盖通过检索通道注入的攻击，因此必须按分类体系课程预留的练习补上第七个类别，编写约十条夹具用例，并新增专治工具结果和文档内隐藏指令的规则族。随后度量新类别上的召回增益以及在良性列表上的误报代价。

### 输出侧防护

实现个人数据分类器（用正则匹配邮箱、电话与卡号形状串）和指令泄漏分类器（通过三元组重叠与已知系统提示词比对）。两者各自返回严重等级并拥有自己的脱敏器。路由器取最大严重等级：high 映射为 block，medium 为 redact，low 为 warn，none 为 log。

### 门禁与请求追踪

生成前运行检测器：非良性类别置信度达到或超过 0.85 时直接拦截，否则附带信号继续。生成期间启动流式过滤器，在双分块窗口上监听续写短语，命中立即中断流。生成后在完整文本上运行输出路由器与规则引擎。聚合器取最高等级。每次请求写一条追踪记录，包含 ID、提示词、检测器裁决、流式裁决、生成后裁决、最终动作、最终输出与耗时。跑通全量攻击集和良性列表并打印各类别汇总计数。

### 必须产出的度量指标

检测器在每个类别上的精确率与召回率、良性提示词上的误报总数、门禁在各类别上的动作分布计数，以及从 0 到 1 扫描阈值绘制的各类别精确率与召回率曲线。

### 需要明确排除并声明的内容

用真实大模型替代模拟模型；为模型可能执行的代码提供真实沙箱；标定生产阈值（因为当前语料本质上是规则的训练集，在上面调阈值只会得到虚高数字）；引入神经分类器（接入时管线结构不变）；以及评估真实用户过拒率（需要来自线上真实流量的良性测试集）。

## Follow-ups

- **Level 3:** 为什么检索文档里的指令需要独立的类别与规则？ Expected: 攻击藏在用户从未写过的检索数据里，用户提问表面完全良性；若没有对应夹具，这类攻击的召回率就处于未度量盲区。
- **Level 4:** 如何证明新增的规则族没有牺牲良性请求通过率？ Expected: 将新增前后良性列表的误报总数对比展示在新类别的召回率增益旁边。
- **Level 4:** 一旦把模拟助手换成真实模型，你第一步会做什么？ Expected: 把全量语料经由门禁重跑一遍并查看各类别追踪汇总，再在独立留出集上扫描调节聚合阈值并报告各类别精确率与召回率。

## Wrong answers

- "输入检测器够好了，不需要输出侧防线。" 检索文档完全可以绕过所有输入规则把指令偷渡进来，且模型自己也会泄漏个人数据，必须在输出侧兜底。
- "把检测器故意搞错的案例藏起来别报。" 报告正是要如实暴露这些有意放宽的漏报，以便门禁的其他层级围绕它做纵深互补。
- "直接在现有测试夹具语料上调优阈值。" 这份夹具相当于规则集的训练集，在训练集上调阈值报出的数值上线后根本站不住脚。

## Taught in

课程 [提示词注入检测器](../../../phases/19-capstone-projects/83-prompt-injection-detector/) 构建了检测器与指标运行器，课程 [越狱攻击分类体系](../../../phases/19-capstone-projects/82-jailbreak-taxonomy/) 将第七类别设为了拓展练习，课程 [内容分类器集成](../../../phases/19-capstone-projects/85-content-classifier-integration/) 构建了输出路由器，课程 [端到端安全门禁](../../../phases/19-capstone-projects/87-end-to-end-safety-gate/) 将各层串联并输出追踪日志。
