---
id: observed-derived-inferred
title: 关于 grade(55) 的一句话对应哪三个置信度词
card: evidence-reverse-engineering
kind: concept
level: 1
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer, applied-ai-engineer]
rounds: [screen, ml-breadth]
tags: [reverse-engineering, evidence, confidence, authority, decompiler]
minutes: 6
lessons: [phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns]
manuals: [reverse-engineering-101#s-the-evidence-record]
practice: []
cheatsheet: [reverse-engineering]
related: []
updated: 2026-11-03
---

智能体向反编译器查询 `grade`，读了伪代码的默认分支后汇报称「grade(55) 返回 0，observed」。该行伪代码是 `uVar1 = -(param_1 >> 0x1f) ^ (uint)((ulong)((long)param_1 * 0x66666667) >> 0x3f);`，而对应位置的机器字节是 `xor eax, eax`。隐藏在这句话里的各层断言分别对应哪一个置信度词？

## Short answer

置信度必须是三个词之一，绝不能写成数字：`observed` 表示直接从字节或实际运行中读出的事实，`derived` 表示从已观测记录中推算出的事实，而 `inferred` 表示尚未有任何观测直接支撑的预期。关于反编译器打印出了什么的记录属于 observed，其权限来源为 `shipped-artifact`，因为磁盘上的目标文件就是数据来源。默认返回值为 0 这一判断属于 derived，它由反汇编中的 `xor` 指令以及那个恒等于 0 却从未直接写出 0 的表达式推算而来。至于 `grade(55)` 在实际运行时确实返回 0，在有一条权限为 `controlled-replay` 的 `execute_function` 记录与之印证之前，始终只能属于 inferred。

## Full answer

### 两个核心枚举

| 取值 | 含义 |
|---|---|
| `observed` | 从字节或实际运行中直接读取 |
| `derived` | 基于已观测记录推算得出 |
| `inferred` | 尚未有观测记录陈述的预期 |
| `shipped-artifact` | 磁盘上的交付文件作为依据来源 |
| `controlled-replay` | 由你控制执行的一次运行产出该事实 |
| `analyst-inference` | 分析人员自己的推理判断 |
| `historical-reference` | 更早的代码树或历史文档 |
| `external-service` | 位于文件与宿主机之外的外部服务 |

当生成器没有额外声明时，记录默认获得 `observed` 与 `shipped-artifact`。解读 `observed` 时必须格外谨慎：在函数档案里，它只意味着工具如实记录了反编译器返回的内容，依据权限是二进制字节，绝不意味着伪代码就是程序的原始源码。

### 代价最高的两类混淆

第一类是把伪代码误当作对程序运行行为的观测。它只是对反编译器打印结果的观测。上面的表达式和机器指令对任何输入都会产出 0，但智能体并不理解这一点，只是因为文本由工具生成就轻信了它。第二类是把空列表当作不存在的证明。缺少覆盖率代表未知，而不代表不存在。

### 断言如何晋升状态

断言只能通过观测到的运行记录从推断晋升为已支撑：`pass` 表示每个输入都有结果一致的运行且无一分歧，`fail` 表示任意一次运行出现分歧，`unknown` 表示部分输入有运行而其余输入没有，`unsupported` 表示没有任何输入具备运行记录。用同一份源码在宿主机上编译运行也算数，但必须附带「目标文件本身从未被运行」这条局限性说明。那句话必须一直跟着这条断言走，因为丢掉它的报告就丢失了读者必须知情的关键边界。

## Follow-ups

- **Level 1:** 为什么置信度用单词表示而不是概率数值？ Expected: 这三个词标明了证据支撑的性质类别，而一个数字会掩盖它到底属于哪一类。
- **Level 2:** 将同一份源码针对宿主机编译并运行，结果与预测一致，那么关于 x86-64 目标文件的断言算 observed 吗？ Expected: 算，但必须附带局限性说明「实际运行的是宿主机版本而非目标文件本身」；这是在没有模拟器时所能获得的最高强度观测。
- **Level 2:** 在你自己的测试框架控制下执行一次运行，会获得哪个权限来源标记？ Expected: `controlled-replay`，与直接读取静态文件所得的 `shipped-artifact` 相对。
- **Level 3:** 反编译器的函数签名显示该函数返回 16 字节并带有第三个参数，这属于什么词？ Expected: 属于分析提供方的推断；函数档案也将其返回类型置信度标为低，证据记录必须如实反映。

## Wrong answers

- "因为是工具生成的，所以就是 observed。" 工具输出的文本是被观测到了；该文本所描述的程序行为仍只是 derived 或 inferred。
- "给它标一个百分之九十的置信度。" 置信度是只有三个枚举值的分类标签，不是数值。
- "那个表达式是反编译器的漏洞。" 它的语义完全正确只是极其晦涩；同一个符号位在两种写法下相互抵消，而机器指令只用了两个字节就表达了同一含义。

## Taught in

[证据课程](../../../phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns/)用这三个置信度词与五种权限来源构建了台账，而[证据记录章节](../../../manuals/reverse-engineering-101/sections/5-1-the-evidence-record.md)展示了实际录制的档案字段。
