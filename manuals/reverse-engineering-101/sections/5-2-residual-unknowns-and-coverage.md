# ResidualUnknown、record_unknown 与覆盖度

> 未知项是一种带有独立 id 和修订链的持久化记录，而任何结果中的空列表都在提醒你去检查覆盖度。

`_percent_change` 的[档案](manuals/reverse-engineering-101/capture/out/10-mcp-09-analyze-function-percent-change-O1.json)列出了 `"callees": []`。智能体读到这一行，便写下“该函数不调用任何函数”。但这条记录能支撑的结论比这少得多：它只说明了 Ghidra 解析出了哪些调用，而对于仍然悬而未决的部分，rea 提供了专门的记录类型。学完本节后，你将能够读懂 ResidualUnknown 的各个字段，使用 `record_unknown` 登记一条未知项，并准确说明一个空列表究竟能证明什么。

## 空列表能证明什么 {#s-residual-unknowns-and-coverage-what-an-empty-list-proves}

档案里有一个空的 `callees` 数组，而在 840 行之后还有一条针对它的局限说明。被调用方列表仅包含已解析的调用目标。该记录表明这一集合是完整的：`relationship_coverage.status` 为 `complete`，且 `unresolved_calls` 为空。这里的“完整”是指 Ghidra 返回了所有已解析的调用引用，并不代表 Ghidra 找出了程序在运行时可能发起的所有调用。

```listing
title: 一个空列表与限定其含义的局限说明
source: capture/out/10-mcp-09-analyze-function-percent-change-O1.json
lang: json
note: 展示文件的第 1052 行与第 1894 行，中间内容已省略。
---
"callees": [],
…
"Resolved reference metadata identifies computed, indirect, external, call, jump, and data edges; unresolved targetless flows remain unknown, and function classifications distinguish thunks and externals.",
```

提供方文档规定了相同的边界：调用方与被调用方列表仅保存 Ghidra 解析出的函数 {{ghidra Admitted function-analysis semantics}}。

每个 rea 工具背后的设计准则更加简短：缺少覆盖度意味着“未知”，而非“不存在” {{design Define the contract}}。

**关系覆盖度（Relationship coverage）:** Evidence 记录中的 `relationship_coverage` 字段，用于说明调用方和被调用方集合的完整程度。其状态为 `complete`、`partial` 或 `unknown`。值为 `partial` 时会列出局限说明，并可指明受限的方向；值为 `unknown` 时会给出原因。当提供方未报告 `procedure_callers` 或 `procedure_callees` 的覆盖度时，rea 会写入 `unknown`。任何其他未报告覆盖度的操作，其记录中该字段为 `null`。

提供方的注意事项保留在 `limitations` 中，不会使覆盖度降为部分。同一份契约也界定了 `complete` 的边界：它表示 rea 在没有已知读取限制的情况下返回了该集合，并不宣称涵盖运行时可能发生的所有调用边 {{design Define the contract}}。

档案中确有一部分以数字声明了自身的覆盖度：值流（value flow）会报告是否发生截断，以及省略了多少条操作、输入和边。`inspect-evidence-bundle` 会为证据包中的每份档案重复汇报这些数字。

```listing
title: 证据包摘要中一份档案的覆盖度数值
source: capture/out/11-inspect-evidence-bundle-O1.json
lang: json
note: 八条记录中的一条，native_dossier 之前的字段已省略。
---
"native_dossier": {
  "available": true,
  "procedure_address": "0x100000500",
  "procedure_name": "_percent_change",
  "value_flow": {
    "status": "observed",
    "truncated": false,
    "omitted_operations_lower_bound": 0,
    "known_omitted_inputs": 0,
    "known_omitted_edges": 0
  }
}
```

这里的零是 rea 为之背书的计数；而其他地方的空数组则不带这种保证。契约明确了这些字段的用途：`native_dossier.value_flow` 专门独立报告截断情况、不可用元数据以及未知元数据 {{mcp Tool results}}。

捕获中另外两个空列表传达着同样的教训。`14-compare-bundles.json` 中的 `rea compare` 列出了十条仅存在于单侧证据包中的记录，并将每一条都归类为 `unknown`，其结论类型为 `unresolved_branch`，因为证据包本身并没有标记声明自己包含全部记录（见[对比](#s-compare-and-compare-functions)）。`15-js-app-view-summary.json` 中的 JavaScript 摘要视图针对一个六文件应用报告了 `"semantic_unknowns": 118`，并将语义覆盖度标记为 `unknown`（见[应用图](#s-analyze-javascript-application)）。[图 5.2](#fig-5-3) 将这三个列表并排展示。

```figure
id: fig-5-3
kind: comparison
title: 三个空列表及其各自能证明的事实
claim: 带有完整覆盖度的空 callees 数组、数值为零的未知计数以及单侧证据包记录，都只证明“未观测到任何结果”，绝不证明“什么都不存在”。
caption: 每列从上到下阅读，依次为捕获到的值、记录本身的措辞以及你能据此做出的陈述。数据取自 capture/out/10-mcp-09-analyze-function-percent-change-O1.json、10-mcp-14-export-evidence-bundle-O1.json 和 14-compare-bundles.json。
```

## ResidualUnknown 记录 {#s-residual-unknowns-and-coverage-the-residualunknown-record}

**残留未知项（Residual unknown）:** 现有证据尚未敲定的问题。它被保存为一条带有 `unk_` id、修订链、状态以及解决该问题所需证据的记录。一条残留未知项包含以下字段。

| 字段 | 取值 |
| --- | --- |
| `unknown_id` | `unk_` 加上对 `domain`、`question`、`scope_digest` 以及存在时的 `comparison_conclusion_scope` 计算的 SHA-256 |
| `revision` | 从 1 开始的整数 |
| `previous_revision_digest` | 上一修订版的摘要，修订版 1 为 `null` |
| `revision_digest` | 排除本字段后的整条记录的 SHA-256 |
| `scope_digest` | 目标产物的 SHA-256，或 `null` |
| `question` | 非空文本，空白字符折叠为单个空格 |
| `status` | `open`、`investigating`、`blocked`、`contradicted` 或 `resolved` |
| `severity` | `low`、`medium`、`high` 或 `critical` |
| `domain` | 自由文本；rea 自身的对比任务使用 `function-comparison` |
| `comparison_conclusion_scope` | 可选：该未知项所关涉的对比 `ev_` id 与维度，仅用于 `function-comparison` 域 |
| `supporting_evidence_ids`、`contradicting_evidence_ids` | `ev_` id 列表，同一 id 不能同时出现在两个列表中 |
| `required_authority`、`required_confidence`、`required_environment` | 敲定该问题所需的证据条件 |
| `recommended_probes` | 由 `operation` 和 `rationale` 组成的探测建议对 |
| `relationships` | 指向另一条 `unk_` id 的 `depends-on`、`related-to` 或 `contradicts` 关系 |
| `resolution` | `null`，或带至少一个 `ev_` id 的 `verified`，或 `withdrawn`，或 `out-of-scope` |
| `mutation_evidence_ids` | 修改过此未知项的记录的 `ev_` id 列表，至少包含一个 |

模式校验会拒绝违反十一条规则中任意一条的记录。其中四条用于维护身份与修订链的健全：未知项 id 必须与其自身字段的哈希匹配；修订版摘要必须匹配；只有修订版 1 可以没有前驱版本；只有已解决（resolved）的未知项才可携带解决结论（resolution）。

其余七条用于校验证据与关联关系：处于矛盾（contradicted）状态的未知项必须提供反驳证据；未知项不能关联自身，且同一条关系不能重复出现；同一证据 id 不能在同一列表中重复出现，也不能同时既支持又反驳同一未知项；对比作用域必须指明支持或反驳该未知项的某条对比记录，且仅允许用于 `function-comparison` 域。

id 的设计让问题文本直接决定了身份。`createResidualUnknown` 会先折叠问题文本中的空白字符，再对 `domain`、`question`、`scope_digest`（以及存在时的对比作用域）的规范 JSON 计算哈希。因此，针对同一目标、在同一域中提出相同问题时，总会得到相同的 `unk_` id；第二次带着同一问题调用 `record_unknown` 将返回 `already-exists`。若输入中指定了反驳证据，初始状态为 `contradicted`，否则为 `open`。

任何变更都是一次新建修订，而非原地编辑。`update_unknown` 接收 `expected_revision` 与完整的新状态。如果未知项 id 不存在，台账会返回 `not-found`；如果期望的修订版本号已过时，则会返回 `revision-conflict`。新修订版的 `revision` 加一，并将旧版的 `revision_digest` 作为自己的 `previous_revision_digest`。

`list_unknowns` 支持按 `status`、`severity` 和 `domain` 过滤，并按 id 顺序返回所有未知项的当前最新版本。默认返回全部结果；传入 `offset` 和 `limit` 可分页读取。返回结果包含 `total` 和 `next_offset`，该字段在最后一页时为 `null`。

每一次变更本身也是一条 Evidence 记录。其提供方为 `rea-unknown-registry` 版本 `1`，谓词类型为 `rea.residual-unknown-mutation`，置信度为 `derived`，权威性为 `analyst-inference`。它携带一条固定的局限说明："Registry mutation evidence records analyst intent, not proof of the answer." 未知项的 `mutation_evidence_ids` 字段记录了这些变更记录的 id，从而让两份台账共享同一条哈希链接的历史链条。

```figure
id: fig-5-2
kind: structure
title: 一条 ResidualUnknown 及其修订链
claim: 未知项在历次修订中保持 id 不变，每个修订版都指明上一版本的摘要，且每次变更都会写入一条独立的 Evidence 记录。
caption: 从左向右阅读。修订版 1 是 registerFunctionComparisonTool.ts 在对比捕获中为 _total 对比登记的未知项。右列展示了调用 update_unknown 时会变更的字段。
```

## rea 自行开启的未知项 {#s-residual-unknowns-and-coverage-unknowns-that-rea-opens-itself}

智能体可以通过 `record_unknown` 登记未知项，而 rea 自身也会在某些情况下自动开启未知项。只要 `compare_functions` 的状态不是 `unchanged`，它就会登记一条域为 `function-comparison` 的未知项。状态为 `changed` 的对比会获得 `medium` 严重程度，其支持证据为左侧档案与对比记录本身，反驳证据为右侧档案，因此初始状态为 `contradicted`。

状态为 `unknown` 的对比会获得 `high` 严重程度，且三条记录均作为支持证据。每条未知项都会在 `comparison_conclusion_scope` 中标明该对比记录：`changed` 对比列出发生变化的维度，而 `unknown` 对比则列出状态未知的维度并附加 `overall` 维度。两者均要求 `shipped-artifact` 权威性与 `observed` 置信度，且都推荐同一种探测操作：`analyze_function`，推荐理由为 "Capture complete dossiers for both functions under the same target context."。

捕获过程中两次触发了这条规则。`10-mcp-21-compare-functions-total.json` 中的 `_total` 对比结果为 `changed`，因此它开启了一条严重程度为 `medium`、状态为 `contradicted` 的未知项。`10-mcp-20-compare-functions-percent-change.json` 中的 `_percent_change` 对比在 references 维度上为 `unknown`，于是它开启了一条严重程度为 `high`、状态为 `open` 的未知项，作用域覆盖 `overall` 和 `references`。

捕获文件中都没有显示这两条记录，因为两次证据包导出都发生在对比操作之前。因此捕获中的所有计数都显示为 `"unknowns": 0` 或 `"unknown_revisions": 0`。`rea compare` 的摘要为未知项历史保留了独立的计数器：`unknowns_added`、`unknowns_advanced` 和 `unknowns_diverged`（见 `14-compare-bundles.json`），同样因为这个原因，它们全都是零。

工作流工具在无法完成任务时也会做同样的处理。对应标签页的用户可见错误目录列出了各自登记的问题文本，例如验证重构时登记的问题是 "Does the reconstruction satisfy every declared claim?"。[第 35 课](phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns)在 Python 中构建了相同的台账，同样以问题文本作为身份标识，并将所需权威性作为关闭条件。

```takeaways
- 在把空列表称为“无”之前，先读取 `relationship_coverage` 和 `limitations`。
- 用 `record_unknown` 记录尚未解决的问题，并写明能够关闭它的权威性要求。
- 调用 `update_unknown` 时传入 `expected_revision`，遇到 `revision-conflict` 后重新读取该未知项。
- 只能用已观测记录的 `evidence_ids` 来关闭未知项，绝不能仅凭一句话了事。
```

Sources: 本节参考来源：capture/out/10-mcp-09-analyze-function-percent-change-O1.json, capture/out/11-inspect-evidence-bundle-O1.json, capture/out/10-mcp-14-export-evidence-bundle-O1.json, capture/out/10-mcp-20-compare-functions-percent-change.json, capture/out/10-mcp-21-compare-functions-total.json, capture/out/14-compare-bundles.json, capture/out/15-js-app-view-summary.json; phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns; rea 6.7.0 at 27dc42d: src/domain/residualUnknown.ts, src/domain/relationshipCoverage.ts, src/domain/evidence.ts, src/application/binary/BinarySession.ts, src/application/investigation/EvidenceLedger.ts, src/application/investigation/UnknownEvidence.ts, src/server/registerSessionRecordTools.ts, src/server/registerFunctionComparisonTool.ts, src/server/recordDerivedEvidence.ts, docs/user-visible-errors.csv; rea docs/ghidra-provider.md, rea docs/tool-design.md, rea docs/mcp-contracts.md
