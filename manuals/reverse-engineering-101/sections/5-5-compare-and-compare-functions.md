# compare_functions 与 rea compare

> compare_functions 在八个维度上比对两份档案，并将每个维度报告为 unchanged、changed 或 unknown；其汇编维度本质上是不做重定位归一化的文本对比。

你用 `-O2` 重新编译了 `ledger.c`，在采信关于 `-O1` 构建的某条论断之前，你想先弄清编译器到底改动了哪些函数。捕获脚本轮流打开两个构建版本，针对 `_percent_change` 和 `_total` 向 rea 提出了这个问题。学完本节后，你将能读懂对比记录，说出八个维度各自对比的内容，并指明将字节级证明留在 rea 之外的那条边界。

## 两份档案输入，一条派生记录输出 {#s-compare-and-compare-functions-two-dossiers-in-one-derived-record-out}

`compare_functions` 接收两份完整的 Evidence 记录作为 `left` 和 `right`。两者都会经过 `parseEvidence` 解析，因此任何 id 被篡改的记录都会被拒绝；且两者都必须是谓词类型为 `rea.analysis` 的 `analyze_function` 记录，否则工具会返回 "Expected analyze_function Evidence"。捕获脚本传入了前几次调用刚获得的档案。

```listing
title: 跨两个构建版本对比 _percent_change 的请求
source: capture/out/10-mcp-20-compare-functions-percent-change.json
lang: json
note: 捕获工具保留了每个 evidence_id，并用标明所在文件名的占位符替换了完整档案。
---
"name": "compare_functions",
"arguments": {
  "left": {
    "evidence_id": "ev_b492c85e…",
    "record": "<cut by run.py: the complete analyze_function record, see 10-mcp-09-analyze-function-percent-change-O1.json>"
  },
  "right": {
    "evidence_id": "ev_142cc943…",
    "record": "<cut by run.py: the complete analyze_function record, see 10-mcp-17-analyze-function-percent-change-O2.json>"
  }
}
```

返回结果是一条来自提供方 `rea-function-comparison` 版本 `1` 的新 Evidence 记录。其谓词类型为 `rea.function-comparison`，置信度为 `derived`，权威性为 `analyst-inference`。两个输入 id 会同时出现在参数和 `evidence_links` 中。该记录没有目标对象，因此附带了关于产物身份的自动局限说明（见[Evidence 记录](#s-the-evidence-record)）。在记录自身之前，两个输入记录都会先写入会话台账，这也是[导入](#s-evidence-bundles-export-and-import)步骤随后发现台账里已经存在两条 O1 记录的原因。

```listing
title: _percent_change 对比结果的头部
source: capture/out/10-mcp-20-compare-functions-percent-change.json
lang: json
note: 省略了各个维度、变更详情与局限说明。
---
"normalized_result": {
  "status": "unknown",
  "function_match": {
    "status": "matched",
    "method": "symbol",
    "left_name": "_percent_change",
    "right_name": "_percent_change"
  },
  "left_subject_sha256": "01b5d08b…",
  "right_subject_sha256": "8bbbaa58…",
  "summary": {
    "unchanged": 7,
    "changed": 0,
    "unknown": 1
  },
```

**函数匹配（Function match）:** rea 用来判定两份档案是否描述同一函数的方式。通过 `symbol` 达成的 `matched` 表示两者的过程名称相同。`mismatched` 或 `ambiguous` 匹配会以 `explicit` 方法报告，而模糊匹配（ambiguous）会使整条对比记录的状态变为 `unknown`。

## 八个维度 {#s-compare-and-compare-functions-the-eight-dimensions}

`compareDimensions` 按固定顺序执行八项对比：`identity`、`pseudocode`、`assembly`、`comments`、`calls`、`references`、`strings_names` 和 `cfg`。每个维度包含状态（`unchanged`、`changed` 或 `unknown`）、左右两侧摘要、左右两侧计数、两个文本维度特有的 `text_delta`，以及 `conclusion_kind`。整体状态遵循以下规则：只要任一维度为未知则为 `unknown`，否则只要任一维度发生变化则为 `changed`，否则为 `unchanged`。

如果任一侧档案在 `facet_availability` 中声明了某个所需切面不可用，对应维度也会变为 `unknown` 且计数为 null；空切面若无可用性声明也会产生相同效果。调用（calls）维度还会读取 `relationship_coverage`。

| 维度 | 对比内容 | `_percent_change` | `_total` |
|---|---|---|---|
| `identity` | 规范化后的过程身份 | 未变（unchanged） | 未变（unchanged） |
| `pseudocode` | 反编译器文本，按行对比 | 未变（unchanged），272 与 272 码点 | 已变（changed），300 变为 2904 码点 |
| `assembly` | 汇编清单文本，按行对比 | 未变（unchanged），161 与 161 | 已变（changed），336 变为 1866 |
| `comments` | 规范化偏移处的注释文本 | 未变（unchanged），0 与 0 | 未变（unchanged），0 与 0 |
| `calls` | 已解析的被调用方 | 未变（unchanged），1 与 1 | 未变（unchanged），1 与 1 |
| `references` | 引用端点与类型 | 未知（unknown），3 与 3 | 已变（changed），4 变为 13 |
| `strings_names` | 被引用的字符串与名称 | 未变（unchanged），1 与 1 | 已变（changed），2 变为 11 |
| `cfg` | 地址规范化后的基本块与边 | 未变（unchanged），3 与 3 | 已变（changed），5 变为 16 |

## 一个未知维度 {#s-compare-and-compare-functions-one-unknown-dimension}

`_percent_change` 的对比中有七个维度为 `unchanged`，一个维度为 `unknown`，因此整条记录的整体状态为 `unknown`。这个未知维度就是 `references`。两侧各有三条引用和相同的具名端点，但每侧档案中都有一条入向引用是缺少源过程的 `DATA` 引用，因此该端点没有名称。

```listing
title: _percent_change 对比中的 references 维度
source: capture/out/10-mcp-20-compare-functions-percent-change.json
lang: json
note: 该维度内部未做任何删节。
---
{
  "dimension": "references",
  "left_count": 3,
  "right_count": 3,
  "evidence_links": [
    "ev_b492c85e…",
    "ev_142cc943…"
  ],
  "limitations": [
    "Unnamed reference endpoints have no stable identity across different artifacts, so equal named endpoints do not establish equal references."
  ],
  "status": "unknown",
  "left_digest": null,
  "right_digest": null,
  "text_delta": null,
  "conclusion_kind": "unresolved_branch"
},
```

这条规则仅在两份档案来自不同文件时生效。在同一个文件内部，地址本身就是稳定的身份标识；但 `-O1` 和 `-O2` 构建产物是两个不同的文件，因此 rea 无法断定左侧的未命名端点就是右侧的那个。不过，如果边的类型本身不同，依然会被记为变化，这正是 `_total` 的 references 维度显示 `changed` 的原因。

请先阅读摘要（summary），再看整体状态。一个未知维度就会把整条记录变成 `unknown`，并开启一条严重程度为 `high` 的残留未知项（见[残留未知项](#s-residual-unknowns-and-coverage)），但其余七个维度仍然保留各自的状态。关于 `_percent_change` 的伪代码或汇编的断言依然可以通过验证（见[验证](#s-verify-reconstruction)），而关于 `references` 或 `overall` 的断言则不会通过。

两次对比中的 `calls` 维度都各自携带两条局限说明，分别对应左右两侧。每条都说明仅返回了已解析的 Ghidra 调用引用——它们用于限定 `unchanged` 状态的边界，但不会改变该状态。

## 两个文本维度 {#s-compare-and-compare-functions-the-text-dimensions}

两个文本维度都是有预算限制的行级 diff：上限为 100 毫秒和 10,000 次编辑操作。如果 diff 超出预算，维度状态会变成 `unknown`，并附带局限说明 "Bounded line diff exceeded its time or edit-distance limit."。计数单位是文本的 Unicode 码点数，`text_delta` 则报告新增行数、删除行数与差异块（hunk）数。两个文本维度都会附带一条局限说明："Exact provider text is compared without address or generated-name normalization; layout-only differences do not establish a behavior change."

对于 `_total`，伪代码在 11 个差异块中增加了 109 行、删除了 11 行（见 `10-mcp-21-compare-functions-total.json`），汇编则在 2 个差异块中增加了 61 行、删除了 12 行。`-O2` 构建中的 `_total` 拥有 16 个基本块（`-O1` 中为 5 个）和 13 条引用（原版为 4 条）。这些是 rea 陈述的事实，记录也止步于此。至于编译器为何做出这种改动，就需要你自己对照两份汇编清单去回答了。

```figure
id: fig-5-6
kind: comparison
title: 跨 -O1 与 -O2 构建对比两个函数的 compare_functions 结果
claim: 编译器让 _percent_change 在七个维度上保持不变且 references 为未知，在五个维度上改变了 _total，而 rea 只报告计数而不解释原因。
caption: 每张表从上到下阅读。琥珀色行表示发生变化的维度，虚线行表示未知维度。数据取自 capture/out/10-mcp-20-compare-functions-percent-change.json 和 10-mcp-21-compare-functions-total.json。
```

## 汇编维度的局限 {#s-compare-and-compare-functions-the-assembly-limit}

无论汇编（assembly）维度的状态是 `unchanged` 还是 `changed`，它始终携带两条局限说明。

```listing
title: _total 对比中的 assembly 维度
source: capture/out/10-mcp-21-compare-functions-total.json
lang: json
note: 该维度内部未做任何删节。
---
{
  "dimension": "assembly",
  "left_count": 336,
  "right_count": 1866,
  "evidence_links": [
    "ev_a1fe53ff…",
    "ev_bfe3275b…"
  ],
  "limitations": [
    "Exact provider text is compared without address or generated-name normalization; layout-only differences do not establish a behavior change.",
    "Assembly is opaque provider text; relocation normalization is unavailable."
  ],
  "status": "changed",
  "left_digest": "40e2d441…",
  "right_digest": "e1140153…",
  "text_delta": {
    "added_lines": 61,
    "removed_lines": 12,
    "hunks": 2
  },
  "conclusion_kind": "derived_relationship"
},
```

rea 会在执行任何 diff 之前就附上这些限制说明。档案中的汇编是 Ghidra 的清单文本，其中直接嵌有地址和已解析的操作数。工具只是逐行比较这段文本：它既不解码指令，也不知道链接器会修补哪些操作数字节，更无法掩码屏蔽它们。同一段代码放在不同地址的副本在 diff 时会报 `changed`，可重定位目标文件与链接后的镜像对比也会报 `changed`。跨引擎对比同样如此：当两份档案来自不同提供方时，两个文本维度都会变成 `unknown`，并附带 "Exact text comparison requires one provider identity."。

因此，`unchanged` 的汇编维度只意味着来自同一引擎的文本完全一致，而 `changed` 只意味着文本不同——两者都不是关于机器码字节的陈述。真正的字节级证明必须将重定位字段清零，并同步比对所引用的数据表。[第 36 课](phases/13-tools-and-protocols/36-rebuild-and-prove-equal)构建了这套证明，第 7 部分也会在同一测试样本上运行它。references 维度还有一条自身局限，因为它只对比端点而不对比引用类型："Reference endpoints differ independently of provider reference-kind metadata."。

## 对两个证据包运行 rea compare {#s-compare-and-compare-functions-rea-compare-on-two-bundles}

`rea compare LEFT RIGHT`（也写作 `rea compare-bundles`）无需会话即可对比两个证据包文件。它按 `evidence_id` 对齐：同时出现在两个包中的记录会进行比较，仅出现在单侧包中的记录则被记为未决分支（unresolved branch）。只要存在一条未决变更，整体状态就会变成 `unknown`。

```listing
title: 对 O1 与 O2 证据包运行 rea compare
source: capture/out/14-compare-bundles.json
lang: json
note: 省略了十条变更中的九条，以及末尾的局限说明。
---
{
  "status": "unknown",
  "left_bundle_sha256": "47160c2d…",
  "right_bundle_sha256": "e0a9fe04…",
  "summary": {
    "records_unchanged": 0,
    "records_added": 0,
    "records_removed": 0,
    "records_changed": 0,
    "unknowns_unchanged": 0,
    "unknowns_added": 0,
    "unknowns_removed": 0,
    "unknowns_advanced": 0,
    "unknowns_diverged": 0,
    "unresolved": 10
  },
  "changes": [
    {
      "entity": "evidence",
      "key": "ev_142cc943…",
      "classification": "unknown",
      "conclusion_kind": "unresolved_branch",
      "left_evidence_ids": [],
      "right_evidence_ids": [
        "ev_142cc943…"
      ],
      "left_digest": null,
      "right_digest": "142cc943…",
      "limitations": [
        "EvidenceBundle has no inventory completeness marker; one-sided membership may reflect incomplete capture."
      ]
    },
```

十条未决、零条未变、零条移除。这是因为这两个证据包来自两个不同的文件——`ledger-arm64-O1` 和 `ledger-arm64-O2`。没有任何 `evidence_id` 同时存在于两边，于是十条记录全都是单侧记录。工具不会把单侧记录判为 `removed`，因为证据包不带有完整性标记。

它报告的摘要是规范字节的 SHA-256 哈希：`47160c2d` 正是 O1 证据包去掉捕获工具追加的末尾换行符后的摘要（见[导出与导入](#s-evidence-bundles-export-and-import)）。`rea compare` 用于回答同一个构建版本的两个证据包之间“这套证据集发生了什么变化”；如果是比较两个不同的构建版本，应该逐个函数使用 `compare_functions`。

```takeaways
- 向 `compare_functions` 传入完整的 `analyze_function` 记录，切勿传入摘要或视图。
- 先查看 `summary.unknown`，再看未知与发生变化的维度，最后读 `limitations`。
- 把未变的汇编维度理解为“同一引擎输出的文本一致”，绝不要等同于“字节一致”。
- 只对同一构建版本的两个证据包运行 `rea compare`，否则所有记录都会成为未决项。
```

Sources: 本节参考来源：capture/out/10-mcp-20-compare-functions-percent-change.json, capture/out/10-mcp-21-compare-functions-total.json, capture/out/14-compare-bundles.json, capture/out/12-evidence-export.txt; phases/13-tools-and-protocols/36-rebuild-and-prove-equal; rea 6.7.0 at 27dc42d: src/domain/functionComparisonSchemas.ts, src/domain/functionComparisonDimensions.ts, src/domain/functionComparisonNormalization.ts, src/domain/functionComparisonResults.ts, src/domain/bundleComparison.ts, src/server/registerFunctionComparisonTool.ts, src/cliEvidenceCommands.ts, src/application/EvidenceBundleCommands.ts; rea docs/mcp-contracts.md
