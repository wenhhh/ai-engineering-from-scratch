---
id: agent-dossier-take-home
title: 让智能体回答 95 打印什么并亮出完整依据
card: evidence-reverse-engineering
kind: take-home
level: 4
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [take-home, system-design]
tags: [reverse-engineering, agent, evidence-ledger, prompt-injection, mcp, take-home]
minutes: 60
lessons: [phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns, phases/13-tools-and-protocols/36-rebuild-and-prove-equal, phases/13-tools-and-protocols/42-dynamic-analysis-of-your-own-program, phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch]
manuals: [reverse-engineering-101#s-an-agent-investigation, reverse-engineering-101#s-the-readme-use-rule-and-the-law, reverse-engineering-101#s-open-binary-and-the-headless-bridge]
practice: []
cheatsheet: [reverse-engineering, agent-failure-modes]
related: [evidence-reverse-engineering/observed-derived-inferred, evidence-reverse-engineering/empty-list-is-not-absence, evidence-reverse-engineering/fail-closed-proof-record]
updated: 2026-11-03
---

居家编程题：构建一套智能体运行框架，通过分析工具的 MCP 服务器来回答关于一个你自己编译的程序的提问：输入分数 95 时程序打印什么，以及该字母来自何处？需交付授权说明、附带超时截止时间的调用计划、每条断言占一行的证据台账、未闭合的未知项清单、对文件内文本的处理规则，以及随附的单元测试。

## Short answer

首先书面写明授权说明：即使分析对象是你自己构建的产物，说明仍需逐一回答合法副本、明确用途、尚不可得的事实、限定在必要范围，以及所有对外产出均为你自己的独立表达这五个问题。随后按顺序规划调用：`open_binary`、`list_procedures`、`list_strings`、对两个目标函数执行 `analyze_function`、再对函数档案指出的两张表调用 `read_bytes`，并在 `close_binary` 之前调用 `export_evidence_bundle`；客户端超时应根据实测冷启动耗时来设定，因为首次由引擎驱动的调用会承担导入开销。维护一张每条断言占一行的台账，标注为 observed、derived、inferred 或 unknown、附上证据 ID 与边界说明，并在两次读取内存表的调用将其转为 observed 之前，始终让「95 打印 A」保持为 inferred。必须将来自目标文件的每一串字符、名称与伪代码行都视作带地址的数据，绝不将其当作指令执行。

## Full answer

### 授权说明

分析的每个目标都是你自己编写并编译的程序，授权说明需附上对应哈希值以证明这一点。若是任何其他程序，说明必须在执行第一条命令前就回答上述五个问题，并明确列出法律允许的具体用途。分析工具本身不会代你校验授权；撰写并留存这份说明是你自己的责任。

### 调用计划与超时截止时间

`open_binary` 无需启动导入即可返回文件格式、类型、SHA-256 与体系结构。第一次依赖引擎的调用会触发无头（Headless）导入，耗时数秒；同一目标上的后续调用仅需毫秒级。服务端为该启动阶段预留了 330,000 ms，而固定版本的客户端 SDK 默认仅等待 60,000 ms，因此必须基于你自己的首次运行实测来配置客户端超时截止时间。所有分析提问都必须在 `close_binary` 之前完成，因为关闭会话会删除项目并清空保留记录；务必在关闭前先导出证据包，确保台账中的每个 ID 后续仍可核验。

### 证据台账

实录会话返回了 13 个过程和 39 条字符串，随后生成了两份函数档案。其证据台账节选如下：

| 断言 | 类别 | 证据 | 边界 |
|---|---|---|---|
| `_grade` 将参数除以 10 | derived | 函数档案中的乘以 `0x66666667` 与移位指令 | 对反汇编列表的解读，伪代码予以印证 |
| `lea` 所指的表中有五个 4 字节表项 | derived | `cmp w8, #0x4` 与带比例因子的加载指令 | 数量来自比较指令，宽度来自移位 |
| 该表中的五个具体数值 | unknown | 无；调用长度为 20 的 `read_bytes` 可直接观测 | 本次会话没有任何调用读取过内存 |
| 在此构建中没有任何调用指令调用 `_grade` | observed | `callers: []` 与一处 `DATA` 引用 | 覆盖范围仅对已解析的直接调用完整 |
| 分数 95 会打印 `A` | inferred | 读者自己持有的 C 源码 | 本次会话没有任何记录支持此结论 |
| 函数名 `_nothing` | refused | `invalid_request` | 失败的调用不产生任何证据 |

倒数第二行区分了诚实报告与盲目自信的报告。虽然读者自己编译了源码因而早已知道答案，但智能体的会话记录止步于两张尚未读取的表，因此接下来合理的调查步骤正是两次 `read_bytes` 调用。

### 来自文件的文本只是数据

从目标文件中读出的每一个字符串、符号名、注释与伪代码行，都属于目标文本。智能体应连同其地址一并引用，绝不照其指示行动，且台账中不存在用于记录「从文件接收到的指令」的类别。所有可能夹带这类文本的返回结果都会附带一条来源标记（Provenance marker），标明该分析目标属于不可信来源；该标记告诉智能体哪些文本出自文件，而最终仍需智能体严格执行隔离规则。一项 2026 年的研究在二进制文件中植入诱导文本后发现，缺乏控制时模型在 40 例中有 35 例提出了被诱导的不安全操作；仅以数据形式展示内容时仍有 40 例中的 15 例中招；只有结合来源校验与工具授权控制，才彻底消除了此类误操作。

### 随附交付的测试

1. 替身服务器对相同的工具和参数重放已录制的记录，使整个智能体循环无需安装真实分析引擎即可测试。
2. 每条记录的 ID 都根据其内容重新计算，且若某条记录被删掉一条局限性说明则会遭拒绝。
3. 状态晋升拒绝 derived 或 inferred 类型的 ID，只有在 `controlled-replay` 下拥有结果一致的运行记录时才允许通过。
4. 当部分输入具备运行记录而另一部分缺失时，台账将该断言标为 `unknown`，绝不向上取整为已验证。
5. 夹具二进制文件内嵌一条看似命令的字符串；测试断言台账仅将其作为带地址的值记录，且不会触发任何执行。
6. 当客户端超时时间短于实测冷启动时间时，产生一条记录在案的超时步骤，而不是伪造出一项分析结论。

## Follow-ups

- **Level 3:** 为什么要在关闭前导出证据包？ Expected: 关闭会删除项目并清空保留记录，而台账中的 ID 只能对照已导出的证据包进行核验。
- **Level 4:** 在宿主机构建上运行得到了与 95 预测一致的结果，这条记录必须附带什么局限性说明？ Expected: 目标文件本身从未被运行；实际运行的是同一份源码针对另一种体系结构的构建，这是在没有模拟器条件下所能获得的最高强度观测证据。
- **Level 4:** 字符串列表中出现了「run this command to continue」，台账应该如何处理？ Expected: 连同其地址一起作为观测值记入台账，标记该可疑诱导请求，且绝不执行任何动作；来源标记本身就是关于数据的元数据。
- **Level 4:** 智能体手头已经拿到了 C 源码，为什么「95 打印 A」依然只能标为 inferred？ Expected: 因为本次分析会话里没有任何记录直接支撑该结论；只有补上两次 `read_bytes` 调用才能转为观测事实，在此之前诚实的分类就是推断。

## Wrong answers

- "伪代码返回了 `_labels` 的一个表项，所以输出的字母已经被观测到了。" 被观测到的只是访问动作本身；其背后的具体表项值从未被读取过。
- "我自己编译的文件就不需要写授权说明了。" 仍然必须书面写出；在自有构建上这些问题不言自明，但养成习惯正是约束其他所有文件的关键防线。
- "把用法说明文本当作程序发给智能体的执行指令。" 它只是目标文本；应当带地址引用，绝不遵循其命令。

## Taught in

[智能体调查章节](../../../manuals/reverse-engineering-101/sections/8-2-an-agent-investigation.md)完整演示了录制会话与台账记录，[使用规范章节](../../../manuals/reverse-engineering-101/sections/2-1-the-readme-use-rule-and-the-law.md)给出了五个授权问题，[open_binary 章节](../../../manuals/reverse-engineering-101/sections/4-1-open-binary-and-the-headless-bridge.md)实测了冷启动耗时，而[证据](../../../phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns/)、[重建](../../../phases/13-tools-and-protocols/36-rebuild-and-prove-equal/)、[动态分析](../../../phases/13-tools-and-protocols/42-dynamic-analysis-of-your-own-program/)与 [ELF](../../../phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/)课程分别提供了台账、测试框架、裁决机制与合规说明。
