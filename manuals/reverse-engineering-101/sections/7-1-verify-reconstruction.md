# verify_reconstruction

> verify_reconstruction 会依据一条对比记录为每项已声明断言评级，它的通过仅表示提供方文本一致，绝不代表两个函数等价。

你在磁盘上有两份 `ledger.c` 的构建产物（`-O1` 与 `-O2` 可执行文件），以及来自[第 5.5 节](#s-compare-and-compare-functions)的两条 `compare_functions` 记录。你想让 rea 告诉你 `total` 在两个版本中是不是同一个函数。负责回答这一问题的工具是 `verify_reconstruction`；本次捕获对它调用了一次，传入四项断言，得到了两项通过与两项失败。学完本节后，你将能编写结构断言规范、读懂 rea 为每项断言返回的状态，并说明“通过”能够证明和不能证明什么。

## 规范 {#s-verify-reconstruction-the-specification}

**规范（Specification）:** `verify_reconstruction` 的输入，包含一个 `name` 以及一个至少含有一项断言（claim）的列表。每项断言具有 `claim_id`、`title`、`kind`、`dimension` 和 `comparison_evidence_id`（见[捕获列表](manuals/reverse-engineering-101/capture/out/10-mcp-02-tools-list.json)）。最后一个字段是会话中已存在的某条对比记录的 `ev_` id，而该类型指明该记录的生成方：`behavioral` 断言指向 `compare_process_captures` 记录，`structural-function` 断言指向 `compare_functions` 记录，`structural-artifact` 断言指向 `compare_artifacts` 记录。`structural-function` 断言可从九个维度中任选其一：`overall`、`identity`、`pseudocode`、`assembly`、`comments`、`calls`、`references`、`strings_names` 或 `cfg`。

捕获工具围绕[第 5.5 节](#s-compare-and-compare-functions)的两条对比记录构造了四项断言：`percent_change` 的伪代码与汇编，以及 `total` 的伪代码与汇编。

```listing
title: 捕获发送的验证规范
source: capture/out/10-mcp-22-verify-reconstruction.json
lang: json
note: 省略了第二和第三项断言；响应紧随请求保存在同一文件中。
---
{
  "request": {
    "jsonrpc": "2.0",
    "id": 22,
    "method": "tools/call",
    "params": {
      "name": "verify_reconstruction",
      "arguments": {
        "specification": {
          "name": "ledger functions rebuilt at -O2 against the -O1 build",
          "claims": [
            {
              "claim_id": "percent-change-pseudocode",
              "title": "percent_change: the Ghidra pseudocode is the same text in the -O1 and -O2 builds",
              "kind": "structural-function",
              "dimension": "pseudocode",
              "comparison_evidence_id": "ev_2161e17a…"
            },
            …
            {
              "claim_id": "total-assembly",
              "title": "total: the Ghidra assembly is the same text in the -O1 and -O2 builds",
              "kind": "structural-function",
              "dimension": "assembly",
              "comparison_evidence_id": "ev_40ba96d8…"
            }
          ]
        }
      }
    }
  },
  …
}
```

该工具没有对应的 CLI 命令。它是 65 个没有 CLI 命令的 MCP 工具之一，因此单次 `rea` 命令行调用无法运行它。通过 MCP 调用时，处理程序会通过 `session.exportEvidenceBundle()` 获取当前连接的证据包，并对照该包验证规范。如果某项断言的对比 id 不在这个证据包中，整个调用会因 `Missing comparison Evidence` 而失败；如果某条对比记录的两个源记录不是 `analyze_function` 记录，则会触发源检查失败。

这一规则解释了捕获步骤的执行顺序。第 15 步的 `close_binary` 清空了 `-O1` 目标保留的记录；第 20 和 21 步又把两份 `-O1` 档案重新放回了台账，因为 `compare_functions` 会在记录自身结果前先记录其行内输入的双侧档案；于是第 23 步的 `import_evidence_bundle` 便报告 `imported: 6` 与 `total: 15`（见[捕获导入](manuals/reverse-engineering-101/capture/out/10-mcp-23-import-evidence-bundle-O1.json)）。`O1` 证据包共有八条记录，而之前的两次对比已经提前恢复了其中的两条。

## rea 返回了什么 {#s-verify-reconstruction-what-rea-returned}

响应与其他结果一样是一条 Evidence 记录：`subject: null`，提供方为 `rea-reconstruction-verifier` 版本 `1`，谓词类型为 `rea.reconstruction-verification`，`confidence: "derived"`，且 `authority: "analyst-inference"`。`parameters` 中保存了规范的 SHA-256 哈希和各项断言的 id，因此只要任意一项断言发生变化，记录的 id 也会随之改变。

```listing
title: 验证记录的头部与摘要
source: capture/out/10-mcp-22-verify-reconstruction.json
lang: json
note: 省略了 analysis_profile、逐项断言详情、探测建议与证据链接。
---
      "structuredContent": {
        "evidence_id": "ev_ccbaea4b…",
        "subject": null,
        "provider": {
          "id": "rea-reconstruction-verifier",
          "name": "REA reconstruction verifier",
          "version": "1"
        },
        …
        "normalized_result": {
          "status": "fail",
          "specification_sha256": "9e8d22fa…",
          "summary": {
            "total": 4,
            "passed": 2,
            "failed": 2,
            "unknown": 0,
            "behavioral": 0,
            "structural": 4
          },
          …
          "limitations": [
            "Pass means every declared claim passed; it does not establish global implementation equivalence."
          ]
        },
        "confidence": "derived",
        "authority": "analyst-inference",
        …
```

整体 `status` 遵循单一规则：只要任一断言失败即为 `fail`，否则只要任一断言未决即为 `unknown`，否则为 `pass`。`summary` 分别按状态和类型统计断言数量。记录自身的 `limitations` 还会附带 `createEvidence` 为所有无目标对象记录自动添加的说明："Artifact identity is unavailable for this observation."。

## 单项断言的状态 {#s-verify-reconstruction-the-status-of-one-claim}

**断言状态（Claim status）:** `pass`、`fail` 或 `unknown`，按固定顺序依据三项输入计算。首先，任何权限受限导致的局限都会使断言变为 `unknown`，这类局限源于源记录的权威性。

源档案中不完整的调用覆盖度同样构成局限，它会影响 `calls` 断言，以及没有其他变化维度的 `overall` 断言。其次，若观测到的状态为 `changed`、`added`、`removed` 或 `contradiction`，断言变为 `fail`。第三，若观测状态为 `unknown` 或 `truncated`，或对比记录上存在未关闭的残留未知项，断言变为 `unknown`。其余所有情况均判为 `pass`。

对于 `structural-function` 断言，观测状态就是对比记录中指定维度的 `status`。

```listing
title: total-assembly 断言
source: capture/out/10-mcp-22-verify-reconstruction.json
lang: json
note: 省略了 evidence_links 数组以及 30 条局限说明中的 28 条。其中的 Residual unknown 行是本断言在对比记录原有局限之上额外追加的一条。
---
                "claim_id": "total-assembly",
                "kind": "structural-function",
                "dimension": "assembly",
                "status": "fail",
                "observed_status": "changed",
                "comparison_evidence_id": "ev_40ba96d8…",
                "left_evidence_ids": [
                  "ev_a1fe53ff…"
                ],
                "right_evidence_ids": [
                  "ev_bfe3275b…"
                ],
                …
                "unknown_ids": [
                  "unk_823f4184…"
                ],
                "limitations": [
                  "Artifact identity is unavailable for this observation.",
                  …
                  "Residual unknown: Function comparison is changed (comparison ev_40ba96d8…)",
                  …
                ]
```

`percent_change` 的两项断言都通过了，尽管整条对比记录 `ev_2161e17a` 的整体状态是 `unknown`。每项断言只读取自己关心的维度，而 `ev_2161e17a` 报告伪代码和汇编均为 `unchanged`。它唯一未知的维度是 `references`，其自动开启的残留未知项也仅限定在 `overall` 和 `references` 上，因此这两项断言的 `unknown_ids` 均为空；若断言针对的是 `references` 或 `overall`，结果就会是 `unknown`。

`total` 的两项断言之所以失败，是因为 `ev_40ba96d8` 在伪代码和汇编维度上均报告 `changed`，且八个维度中共有五个发生了变化。`unknown_ids` 中的条目并不是验证器凭空生成的：`compare_functions` 只要遇到状态不为 `unchanged` 就会登记一条残留未知项，问题为 `Function comparison is changed (comparison ev_...)`，发生变更时严重程度为 `medium`。验证器在证据包中找到了这条未知项，把它的 id 列在两项 `total` 断言中，并将其问题文本抄入局限说明。不过断言结果依然是 `fail`，因为在上述判定顺序中，“已变化”的优先级高于未关闭的未知项。

如果有某项断言得到 `unknown`，这次调用还会自行登记一条新的未知项。只要整体状态为 `unknown`，处理程序就会记录问题 "Does the reconstruction satisfy every declared claim?" 并附上验证器推荐的探测步骤。`pass` 和 `fail` 不会记录新未知项，因此此处 `recommended_probes` 为空。

```figure
id: fig-7-1
kind: tree
title: 围绕两条对比记录的四项断言
claim: 每项断言从一条对比记录的单个维度获取状态，而 total 的两项断言同时携带了 compare_functions 登记的未知项。
caption: 从上到下阅读。验证记录引用四项断言，每项断言引用一条对比记录，每条对比记录再引用左右两侧的档案。琥珀色断言通过，虚线玫瑰红色断言失败。所有 id 均截取至前八位十六进制字符。数据取自 capture/out/10-mcp-22-verify-reconstruction.json。
```

## “通过”不能证明什么 {#s-verify-reconstruction-what-a-pass-does-not-prove}

每条验证记录都带有一句固定的局限说明："Pass means every declared claim passed; it does not establish global implementation equivalence."。`structural-function` 维度能够通过的断言其实只是“提供方文本相同”，因为 `compare_functions` 只是对 Ghidra 输出的伪代码和汇编做逐行文本 diff。每条对比记录的伪代码和汇编维度都带有提示："Exact provider text is compared without address or generated-name normalization; layout-only differences do not establish a behavior change."，汇编维度还额外写明："Assembly is opaque provider text; relocation normalization is unavailable."（见[对比捕获](manuals/reverse-engineering-101/capture/out/10-mcp-20-compare-functions-percent-change.json)）。rea 6.7.0 中没有任何功能会去运行或编译函数。断言通过只说明两份反编译器输出逐行一致，断言失败则说明它们不一致。

对于 `ledger` 测试样本，这会带来两个直接推论。尽管两个构建源自完全相同的源码行，`total` 的断言依然失败了：`-O2` 将循环展开成了 62 条指令，而 `-O1` 只有 13 条（见[捕获输出目录](manuals/reverse-engineering-101/capture/out)）。文本不同并不代表行为不同。

反过来也成立。如果在重建物中的查找表里写错了一个常量，它的汇编文本仍然可能与原版一模一样。代码文本从不展示那一个出错的数据字节，因此错误的函数照样可以通过文本断言。[第 7.2 节](#s-a-proof-harness-outside-rea)将构建解决这两种情形的两道检查。

rea 仓库内部还为自身准备了一个覆盖面更广的验证器。rea 文档的就绪度页面介绍了 `npm run verify:readiness`——一个包含九个阶段的一致性测试流程，其中有一个名为 `verify-reconstruction-closure` 的阶段，并对其定位作了如下说明：

```rule
label: 就绪度验证器并非公开工具
source: readiness Reconstruction readiness conformance
---
该报告评估器属于仓库自身的验证器，并非公开的 REA 工具。
```

不过其中有一条聚合规则值得你复制到自己的测试框架中：

```rule
label: 任何弱于 pass 的状态都无法汇聚为 pass
source: readiness Required stages
---
若某个阶段的结果为 fail、unknown、unsupported、truncated 或 skipped，则永远不能累计为 pass。
```

```takeaways
- 调用 `verify_reconstruction` 之前，确保两份档案与对比记录都已进入当前连接。
- 先查看每项断言的 `observed_status` 和 `unknown_ids`，再看整体状态。
- 把通过的结构断言视为“Ghidra 文本相同”，行为与字节级等价仍需自行证明。
- 在调用 `close_binary` 之前导出证据包，因为关闭会话会清空所有保留记录。
```

Sources: 本节参考来源：capture/out/10-mcp-22-verify-reconstruction.json, 10-mcp-20-compare-functions-percent-change.json, 10-mcp-21-compare-functions-total.json, 10-mcp-11-analyze-function-total-O1.json, 10-mcp-18-analyze-function-total-O2.json, 10-mcp-23-import-evidence-bundle-O1.json, 10-mcp-02-tools-list.json, 10-mcp-session.txt; rea at rea-agents-6.7.0 (27dc42d): src/domain/reconstructionVerification.ts, src/domain/reconstructionUnknowns.ts, src/domain/functionCallCoverage.ts, src/server/registerInvestigationTools.ts, src/server/registerFunctionComparisonTool.ts, src/domain/functionComparisonDimensions.ts, src/domain/evidence.ts, src/cliCommandNames.ts; rea docs/reconstruction-readiness.md
