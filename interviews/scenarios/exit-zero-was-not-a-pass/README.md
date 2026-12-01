---
id: exit-zero-was-not-a-pass
title: 退出码为零却并非通过
card: scenarios
kind: incident
level: 4
roles: [ai-evaluation-reliability-engineer, agentic-ai-engineer]
rounds: [debugging, design-review, system-design]
tags: [evidence, bundles, ci, reverse-engineering, unknowns]
minutes: 30
lessons: [phases/14-agent-engineering/26-failure-modes-agentic]
manuals: []
practice: []
cheatsheet: []
related: [scenarios/an-empty-list-is-not-none, scenarios/plausible-is-not-equal]
updated: 2026-11-03
system:
  version: rea 6.7.0 at 27dc42d with the Ghidra provider
  model: no model; the fixtures are the ledger binaries built at -O1 and -O2
  hardware: one aarch64 Mac
source:
  - manuals/reverse-engineering-101/capture/out/00-commands.txt
  - manuals/reverse-engineering-101/capture/out/14-compare-bundles.json
  - manuals/reverse-engineering-101/capture/out/12-evidence-export.txt
  - manuals/reverse-engineering-101/capture/out/13-evidence-import.json
  - manuals/reverse-engineering-101/capture/out/13-evidence-import-rea-6.5.0.json
  - manuals/reverse-engineering-101/capture/out/11-bundles.txt
  - manuals/reverse-engineering-101/sections/5-5-compare-and-compare-functions.md
  - manuals/reverse-engineering-101/sections/5-4-evidence-bundles-export-and-import.md
  - manuals/reverse-engineering-101/sections/r-3-errors.md
---

## Situation

某团队将已发布二进制文件的证据包（Evidence bundle）保存在版本控制中。每晚的定时任务会用 rea 分析当前构建、导出证据包，运行 `rea compare` 与前一晚的证据包进行比对，并在命令以退出码 0 结束时向团队频道发送「无变更（no change）」。连续三周，该任务每晚都在报告「无变更」。随后一次发布更改了编译优化级别，但该任务依然报告「无变更」。一名审阅者手动打开两个证据包后发现，两者之间没有任何一条记录是共有的。

同一周内还发生了另外两件事。该任务还会保存每个证据包文件的摘要以检测编辑行为，而一位同事导出同一批记录时却生成了不同的摘要。此外，从 6.5.0 版本升级之后，一个无人修改过的归档证据包在导入时遭到了拒绝。你需要说明该任务这三周以来究竟度量了什么，并重新设计它。

## Evidence

- [导入与比对命令及其退出码](evidence/the-three-commands.txt)
- [比对结果的开头部分](evidence/compare-status-and-summary.txt)
- [十处变更中的第一处](evidence/one-unresolved-record.txt)
- [结果末尾的局限性说明](evidence/the-closing-limitation.txt)
- [同一批记录的 MCP 导出与 CLI 导出](evidence/two-exports-one-content.txt)
- [当前版本写入的证据包导入计数](evidence/import-of-the-current-bundle.txt)
- [旧版本写入的证据包导入结果](evidence/old-bundle-refused.txt)

## Questions

1. 比对命令在两个没有任何共有记录的证据包上以退出码 0 结束。该任务读取了什么，原本又应该读取什么？
2. 每处变更都被归类为 `unknown`、类别为 `unresolved_branch`，且 `records_removed` 为 0。为什么 rea 不把仅存在于一侧的记录判定为删除？
3. 同一批八条记录的两次导出拥有不同的摘要和字节数。归档中应该保存哪个摘要，又该如何检查两个文件是否包含相同的证据？
4. 旧证据包被拒绝并提示 `retryable: false`。是哪条记录失败了，为什么偏偏是这一条，团队又该如何处理在旧版本下保存的证据？
5. 请写出夜间任务的聚合判断规则，并说明哪个工具才能回答它原本想问的问题。

## Walkthrough

1. **对照结果读取退出码。** 命令记录显示 `rea compare` 的退出码为 0。当前版本证据包的导入也以 0 退出。只有旧版本证据包的导入以 1 退出。`rea compare` 返回退出码 0 仅表示比对过程顺利执行完毕，并不表示它找到了两个相等的集合。该任务把进程状态当作了最终判定结论，从未解析输出结果。
2. **读取状态与摘要。** 结果显示 `status: "unknown"`。所有的 `records_` 计数器均为 0，而 `unresolved` 为 10。这说明两个证据包没有任何共有记录，既没有任何记录被归类为未变更，也没有任何记录被归类为已变更。该任务发出的「无变更」消息，实际上描述的是一场根本没有可比对象的比对。
3. **读取其中一条变更。** 第一条变更具有右侧 ID，但左侧为空。其分类为 `unknown`，结论类型为 `unresolved_branch`。该变更附带的局限性说明指出，证据包不包含清单完整性标记，因此单侧存在可能反映的是采集不完整。rea 无法区分一条记录究竟是被删除了，还是在那一侧从未被采集到，因为证据包格式本身并不记录采集是否完整。
4. **读取末尾的局限性说明。** 同一句话结束了整个结果：单侧归属仍保持 unknown。这两个证据包是由两次不同的构建生成的。两者之间没有任何 `evidence_id` 能匹配上，因为该 ID 是记录语义内容的哈希值，而内容描述的是不同的文件。`rea compare` 针对的是同一构建的两个证据包，回答「这组证据中发生了什么变化」。对于两次不同的构建，问题应当交给 `compare_functions`，逐个函数进行比对。
5. **读取两次导出结果。** MCP 导出与 CLI 导出包含完全相同的 JSON 内容，但字节数不同：178398 字节与 178397 字节。多出的一字节是采集套件为其副本附加的换行符。规范摘要是由 `rea evidence-export` 生成的那个，比对结果也将该摘要列为其左侧证据包摘要。通过文件摘要来比对的任务必须先对两个文件做规范化处理，或者直接比对 JSON 内容。
6. **读取两次导入结果。** 当前版本证据包的导入报告为 8 条中导入 8 条。旧版本证据包的导入在 `records.3.evidence_id` 处因 `evidence_integrity_mismatch` 中止，并带有 `retryable: false`。字节本身确实是旧版本写入的原始字节。原因在于哈希规则发生了变化：当前版本在计算记录身份时会包含值为 `null` 的 `relationship_coverage`，而旧版本省略了它。记录 0 到 2 是带有 coverage 对象的档案（dossier），因此它们的 ID 仍能通过校验。记录 3 是第一条没有 coverage 的记录，所以它是第一个校验失败的 ID。

## Resolution

这三周以来，该任务所度量的仅仅是 `rea compare` 能否正常启动，从未读取过状态字段。重新设计后的任务会解析 JSON 并执行一条规则：凡是状态为 `unknown`，或 `unresolved` 大于 0 的结果均不算通过，且消息中必须标明计数。只有状态为 `unchanged` 且每条记录都已明确分类时，才算 `pass`。该任务只比对同一次构建的证据包。当构建发生变化时，它应打开两个构建并对关注的每个函数调用 `compare_functions`，同时按手册中对 `_percent_change` 和 `_total` 的说明读取每条记录的八个维度。

归档库在每个证据包旁保存来自 `rea evidence-export` 的规范摘要，以及写入该证据包的 rea 版本号。团队不对已保存的证据做迁移。对于旧证据包，团队保留旧版本程序以供读取，并用当前版本重新生成仍需使用的证据。改动后的第一次夜间运行输出了 `unresolved: 10` 的结果并亮起红标，这正是两次不同构建本应得到的结果。

## Wrong turns

- "退出码 0 意味着比对通过。" 退出码只表明命令执行完成。真正的判定结论在 `status` 字段中，而这里它是 `unknown`。
- "右侧有十条未解析记录且左侧为空，说明新增了十条记录。" 证据包不携带完整性标记，因此 rea 无法判断左侧是否采集完整。它给出的是 unknown，你也不应自行臆断。
- "通过重新计算 ID 并导入来修复旧证据包。" 该拒绝属于不可重试错误，且 rea 不做证据迁移。由你自己重新计算出来的 ID，不再是工具写入的原始证据。
- "比对文件摘要来检测变更。" 同批记录的两次有效导出之间相差了一个末尾换行符。应当比对规范摘要或 JSON 内容。

## Generalize

一个会说「我不知道」的工具，需要一个能听懂这句话的读取端。任何将结果转化为通过或失败的流水线，都必须读取承载判定结论的字段，并将除 pass 之外的所有值（包括 unknown、unresolved 和 skipped）一律视为未通过。在每份产出的制品旁记录生成它的工具版本，因为格式自身的身份校验规则可能跨版本变化；同时务必比对规范形式，而非原始文件字节。

## Taught in

[Reverse Engineering 101 的比对页面](../../../manuals/reverse-engineering-101/sections/5-5-compare-and-compare-functions.md#rea-compare-on-two-bundles)解读了这一结果，[证据包页面](../../../manuals/reverse-engineering-101/sections/5-4-evidence-bundles-export-and-import.md#a-bundle-from-an-earlier-release)解释了两次导出与被拒导入，[错误参考](../../../manuals/reverse-engineering-101/sections/r-3-errors.md#codes-that-are-not-errors)列出了拒绝下结论但仍以 0 退出的结果类型，而[失效模式课程](../../../phases/14-agent-engineering/26-failure-modes-agentic/)则阐明了只标记崩溃的流水线为何会漏掉大多数故障。
