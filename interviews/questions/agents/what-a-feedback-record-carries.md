---
id: what-a-feedback-record-carries
title: 一条反馈记录里应该携带什么字段
card: agents
kind: concept
level: 1
roles: [agentic-ai-engineer, ai-developer-relations-engineer, forward-deployed-ai-engineer]
rounds: [screen, ml-breadth]
tags: [feedback-record, exit-code, truncation, redaction, telemetry]
minutes: 5
lessons: [phases/14-agent-engineering/37-runtime-feedback-loops]
manuals: []
practice: []
cheatsheet: [agent-workbench-ops]
related: [agents/tests-passed-but-nothing-ran]
updated: 2026-11-03
---

你把智能体运行的每一条 shell 命令都包装起来，好让下一轮能够读懂刚才发生了什么。这条记录里应该包含哪些字段、哪个字段告诉你命令是否成功，以及当这个字段为空时你该如何处理？

## Short answer

反馈记录包含以 `argv` 形式保存的精确命令、分字段存放的标准输出尾部与标准错误尾部、退出码、执行时长、开始时间，以及一句智能体原本预期的结果说明。退出码才是判断成功的可靠信号，因为输出文本可以五花八门而退出码不会说谎。如果运行器在捕获退出码之前就失败了，记录中会带有空退出码（null exit）和错误原因，而智能体循环绝不能据此向前推进。

## Full answer

### 核心字段

| 字段 | 存在的理由 |
|---|---|
| `command` | 精确的 `argv` 参数列表，消除 shell 展开带来的意外 |
| `stdout_tail` | 规范化截断后的输出末尾数行 |
| `stderr_tail` | 与标准输出分开保存的错误输出末尾数行 |
| `exit_code` | 唯一无歧义的成功判断信号 |
| `duration_ms` | 暴露慢速探测命令和失控进程 |
| `started_at` | 用于重放和排序的时间戳 |
| `agent_note` | 智能体在读取结果前写下的预期判断 |

### 不丢失报错信息的截断方式

巨大的日志会撑爆循环上下文。运行器只保留固定数量的首部行与尾部行，并在中间插入一行标记说明共移除了多少行。同一份原始输出每次都会产生完全一致的截断记录。绝不能做随机采样，因为最终报错和总结统计恰恰位于日志末尾。

### 在写入前完成脱敏

标准输出记录中可能包含敏感凭据。运行器必须在追加写入文件之前，先剥离 bearer token、密码赋值、API 密钥以及已知格式的密钥串。等到读取日志时再脱敏是致命错误，因为攻击者直接读取的就是磁盘上的文件。

### 反馈记录不是遥测监控

遥测（telemetry）是给运维人员跨时间回顾多轮运行用的，而反馈记录（feedback）是给当前运行的下一轮模型读取用的。两者虽然共用部分字段，但存放在不同文件中，也有着不同的保留周期。

## Follow-ups

- **Level 1:** 为什么要把标准错误（stderr）和标准输出（stdout）分开保存？ Expected: 因为测试失败摘要往往输出到其中一个流，而进度提示输出到另一个流，合并后一起截尾可能会把失败摘要埋进进度行里。
- **Level 2:** 某条命令超时了，反馈记录里应该记录什么？ Expected: 记录为空的退出码、写明超时原因的错误字段以及已捕获到的部分输出，同时循环拒绝继续推进。
- **Level 2:** `agent_note` 字段有什么作用？ Expected: 它记录了看到结果前的预期，让审阅者一眼看出智能体什么时候预期会成功却实际拿到了失败。
- **Level 3:** 一次重试成功了，审计时如何看到首次的失败？ Expected: 每条记录都有自己的命令 ID，而重试记录会携带父命令 ID，从而把整条重试链条串联可见，不会让重试伪装成一次独立的首次成功。

## Wrong answers

- "在输出文本里解析 error 这个词来判断是否失败。" 不同工具和语言的输出格式千差万别，只有退出码才是所有命令通用的标准信号。
- "保留完整输出，因为任何截断都可能漏掉关键信息。" 巨型记录会立刻把循环推超 token 预算，而确定性保留首尾的截断策略既省空间又保住了末尾关键行。
- "等人类打开日志查看时再做脱敏。" 未脱敏的磁盘文件本身就已经构成泄露，因此脱敏必须发生在追加写入之前。

## Taught in

[运行时反馈循环课程](../../../phases/14-agent-engineering/37-runtime-feedback-loops/)构建了写入该反馈记录的运行器。
