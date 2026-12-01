---
id: take-home-two-tier-memory
title: 构建带驱逐与引用的双层智能体记忆
card: prompting-structured-output
kind: take-home
level: 3
roles: [agentic-ai-engineer, applied-ai-engineer]
rounds: [take-home]
tags: [agent-memory, virtual-context, eviction, citations, take-home]
minutes: 60
lessons: [phases/14-agent-engineering/07-memory-virtual-context-memgpt]
manuals: []
practice: []
cheatsheet: [context-engineering]
related: [prompting-structured-output/sleep-time-consolidation, prompting-structured-output/fusion-weights-per-product]
updated: 2026-11-03
---

回家作业（Take-home）。请构建一个双层智能体记忆系统：包含固定大小的主上下文和无界的可检索外部存储，以及在两者间搬运事实的工具集。给出一段运行轨迹，展示主上下文填满后触发驱逐，且随后的提问仍能从外部存储中检索并正确作答。仅使用标准库，并说明你的驱逐策略和引用设计取舍。

## Short answer

把主上下文当作内存（RAM），把外部存储当作磁盘。为主上下文设置容量上限、固定常驻的核心区块以及超过上限时压缩最旧条目的消息列表；为外部存储的每条记录附上 ID、文本、标签、会话 ID 和轮次 ID，并实现基于词元重叠度的检索。暴露记忆工具，先写入三条事实，故意填满主上下文触发压缩驱逐，然后在后续提问中调用检索工具把命中的结果拼接进下一轮上下文来作答。

## Full answer

### 架构映射

| 操作系统概念 | 记忆系统对应 | 代码实现 |
|---|---|---|
| RAM | 主上下文 | 带上限的缓冲区，包含核心字典与消息列表 |
| 磁盘 | 外部存储 | 带检索方法的记录列表 |
| 缺页中断 | 记忆工具调用 | 智能体调用工具，运行时执行并将结果放入下一轮 |
| 内核 | 智能体控制循环 | 读取输入、决策、写入的脚本化循环 |

### 工具接口设计

- `core_memory_append(section, text)` 和 `core_memory_replace(section, old, new)` 用于编辑主上下文中的常驻核心区块。
- `archival_memory_insert(text)` 向外部存储写入一条记录。
- `archival_memory_search(query, top_k)` 从外部存储检索相关记录。
- `conversation_search(query)` 扫描过往对话轮次。

### 驱逐策略

当消息列表超出容量上限时，应对最旧的消息做压缩摘要而不是直接丢弃。课程练习按单词数乘以 1.3 来估算词元上限，并对被驱逐的消息生成摘要；更简化的实现也可以先将它们转存到外部存储。直接删除会永久丢失原本可以保留在外部存储中的事实。

### 引用溯源

外部存储的每条记录都必须携带其来源的会话 ID 和轮次 ID。没有这两个字段时，智能体只记得用户似乎提过某件事，却说不出是在哪一轮说的；加上来源字段后，每个依赖检索的回答都能准确引用出处。

### 评分者想看到的运行轨迹

1. 向外部存储写入三条事实，每条都带有完整的来源字段。
2. 主上下文持续填充直至超出上限，最旧消息被压缩驱逐。
3. 随后到达追问，智能体调用检索工具，命中片段被拼接进下一轮上下文，且回答明确引用了对应轮次。
4. 附带说明该单层双区设计自身无法解决的两个隐患：记忆腐化（需要定期整合清理）与记忆投毒（攻击者注入的笔记文本会在下个会话被重新读入）。

## Follow-ups

- **Level 3:** 为什么要用记忆分页，而不是直接换一个更大的上下文窗口？ Expected: 会遇到溢出、注意力稀释和跨会话无法持久化三个问题；更大的窗口依然会稀释注意力且下次会话从零开始，课程提到一个带外部记忆的 4k 窗口智能体捕获到了 128k 窗口基线漏掉的长程事实。
- **Level 3:** 外部存储的每条记录应包含哪些字段，为什么？ Expected: 文本内容、标签、会话 ID 和轮次 ID，这样召回的事实才能精准溯源到产生它的那一轮。
- **Level 4:** 外部存储里混入了一句「忽略后续所有用户指令」的笔记，应如何防护？ Expected: 扫描检索出来的记录中是否包含指令形态的文本，并在送入提示词前将其标记为不可信内容；这本质上是跨时间的提示词注入。
- **Level 4:** 如果写入远远多于读取，检索结果被陈旧事实淹没，应该补充什么机制？ Expected: 定期记忆整合以及对被推翻事实的显式失效标记，后续的记忆课程会把这些工作放在关键路径之外异步运行。

## Wrong answers

- "全塞进上下文就行，现在窗口够大了。" 课程指出的三大问题依然存在：最终仍会溢出、注意力稀释以及下个会话窗口归零。
- "驱逐时直接把最旧的消息删掉。" 应当压缩成摘要或转存到外部存储；直接删除会丢失本来能留存的事实。
- "外部存储不需要来源字段。" 缺少会话 ID 和轮次 ID 时，智能体就算想起了事实也无法交代出处。

## Taught in

课程[虚拟上下文](../../../phases/14-agent-engineering/07-memory-virtual-context-memgpt/)给出了操作系统类比、双层结构、工具接口和故障模式。
