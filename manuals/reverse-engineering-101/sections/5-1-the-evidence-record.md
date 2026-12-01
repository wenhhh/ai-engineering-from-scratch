# Evidence 记录

> 每一次成功的 rea 观测都会生成一条包含十六个字段的严格记录，其 id 是对语义内容（排除文件路径）计算得到的 SHA-256 哈希。

智能体告诉你，当 `before` 为 0 时，`_percent_change` 返回 0。你想知道 rea 究竟观测到了什么、是哪个引擎给出的结论，以及在另一台机器上得出的相同论断是否会拥有相同的 id。本次捕获的答案保存在[一条证据记录](manuals/reverse-engineering-101/capture/out/10-mcp-09-analyze-function-percent-change-O1.json)中。学完本节后，你将能够读懂 Evidence 记录的全部十六个字段，指出其中哪三个字段承载了可信度决策，并能根据捕获到的记录重新计算 `ev_` id。

## 每次成功观测对应一条记录 {#s-the-evidence-record-one-record-for-every-successful-observation}

**Evidence 记录（Evidence record）:** rea 为每次成功观测返回的唯一记录类型。其模式为一个包含十六个字段的严格对象：多出字段的记录会被拒绝，缺少字段的记录亦然。对于没有调用方（caller）或被调用方（callee）集合的操作，仍会写入 `relationship_coverage` 字段，其值为 `null`。MCP 服务器会将完整的规范记录返回两次，分别作为 `structuredContent` 和一段文本副本 {{mcp Tool results}}。

```listing
title: _percent_change 档案记录的十六个字段
source: capture/out/10-mcp-09-analyze-function-percent-change-O1.json
lang: json
note: 省略了分析配置参数、原始结果、规范化结果、十条局限说明中的九条以及覆盖度诊断信息。捕获工具用标记替换了该记录的文本副本。
---
"evidence_id": "ev_b492c85eb9570bd5f8e866f94523122c8600ea0106603d90e9ea5445cf757b2a",
"subject": {
  "name": "ledger-arm64-O1",
  "digest": {
    "sha256": "01b5d08b08fb94678be5919d0e753d44b505a53107c95b94634f0e5d41c9e375"
  },
  "format": "mach-o",
  "architecture": "arm64",
  "local_path": "$CAPTURE/fixtures/ledger-arm64-O1"
},
"provider": {
  "id": "ghidra",
  "name": "Ghidra",
  "version": "12.1.4"
},
"analysis_profile": {
  …
  "digest": "3fc72c9b4b78498fb992b938f8f3389dc670244a293c1d40abf5e1d10162ed3b"
},
"predicate_type": "rea.analysis",
"operation": "analyze_function",
"parameters": {
  "procedure": "_percent_change"
},
"raw_result": {
  …
},
"normalized_result": {
  …
},
"confidence": "observed",
"authority": "shipped-artifact",
"environment": null,
"limitations": [
  "The session serves operations only after Ghidra reports default auto-analysis complete; incomplete analysis does not expose partial results.",
  …
],
"relationship_coverage": {
  "status": "complete",
  …
},
"locations": [],
"evidence_links": []
```

| 字段 | 本记录中的值 | 承载内容 |
|---|---|---|
| `evidence_id` | `ev_b492c85eb957` 及后续 52 位十六进制字符 | `ev_` 加上一个 SHA-256 哈希 |
| `subject` | `ledger-arm64-O1`、sha256 `01b5d08b08fb`、`mach-o`、`arm64` 及路径 | 被分析的文件，或 `null` |
| `provider` | `ghidra`、Ghidra、`12.1.4` | 产生该事实的分析引擎 |
| `analysis_profile` | 摘要 `3fc72c9b4b7` | 已提交的引擎设置，或 `null` |
| `predicate_type` | `rea.analysis` | 论断的类型 |
| `operation` | `analyze_function` | 产生该记录的工具 |
| `parameters` | `{"procedure": "_percent_change"}` | 按原样记录的调用方输入 |
| `raw_result` | Ghidra 报告 | 提供方原始格式，或 `null` |
| `normalized_result` | 档案（dossier），含 16 个键 | 智能体读取的规范结果 |
| `confidence` | `observed` | `observed`、`derived` 或 `inferred` |
| `authority` | `shipped-artifact` | 五种来源类型之一 |
| `environment` | `null` | 运行的平台与隔离环境，或 `null` |
| `limitations` | 10 条字符串 | 该事实未覆盖的范围 |
| `relationship_coverage` | `complete` | 调用方与被调用方集合是完整、部分还是未知；其他操作为 `null` |
| `locations` | `[]` | 地址、范围、产物路径或文件偏移 |
| `evidence_links` | `[]` | 本记录所派生自的 `ev_` id 列表 |

对象 `format` 取自 28 种容器名称之一，涵盖从 `mach-o`、`elf` 到 `javascript` 和 `directory`。架构取自十个家族之一：`x86`、`x86_64`、`arm`、`arm64`、`mips`、`6502`、`riscv`、`powerpc`、`m68k` 和 `hexagon`。只有 `raw-binary` 格式可以取 `6502` 或 `m68k` 架构。位置（location）具有五种形态之一：`address`、`address-range`、`artifact-path`、`file-offset` 或 `file-offset-range`。

MCP 处理程序可以在引擎启动前执行预检（preflight check），并在引擎响应后构建记录。它使用当前目标、提供方和操作调用 `createEvidence`，同一次调用还会传入参数、结果、分析配置、原始结果、局限说明、位置和关联链接。

部分工具会向记录写入缩减后的参数集。处理程序会先记录所有源记录，再记录本条记录，然后将其返回。在 Ghidra 会话内部，二进制会话会发起完全相同的调用。

当生成方省略某些字段时，会有三条默认值补全空缺。若生成方未指定置信度或权威性，记录将获得 `observed` 和 `shipped-artifact`。目标名称取路径的最后一段。若完全没有目标对象，记录会附加一条局限说明："Artifact identity is unavailable for this observation."。

## 置信度与权威性 {#s-the-evidence-record-confidence-and-authority}

**置信度（Confidence）:** `observed`、`derived` 或 `inferred` 这三个词之一。它始终是一个分类标签，绝不是数值。**权威性（Authority）:** 事实背后的来源类型，取自 `shipped-artifact`、`controlled-replay`、`historical-reference`、`external-service` 或 `analyst-inference` 之一。这两个字段由生成方设定，捕获文件中展示了四个生成方。

| 生成方 | `confidence` | `authority` | 记录文件 |
|---|---|---|---|
| `analyze_function`，提供方 `ghidra` | `observed` | `shipped-artifact` | `10-mcp-09-analyze-function-percent-change-O1.json` |
| `binary_overview`，提供方 `rea-workflow` | `derived` | `shipped-artifact` | `05-analyze-arm64-O1.json` |
| `compare_functions`，提供方 `rea-function-comparison` | `derived` | `analyst-inference` | `10-mcp-20-compare-functions-percent-change.json` |
| `inspect_analysis_view`，提供方 `rea-analysis-view` | `derived` | `shipped-artifact` | `15-js-app-view-summary.json` |
| `record_unknown`，提供方 `rea-unknown-registry` | `derived` | `analyst-inference` | 捕获中无对应文件 |

请谨慎理解 `observed`。在函数档案中，它表示 rea 以磁盘上的字节作为权威来源，忠实记录了 Ghidra 返回的结果；它并不意味着反编译出的伪代码就是程序的原始源码。提供方文档也明确指出了这一点：汇编文本是完整的 Ghidra Listing 文本，而伪代码是 Ghidra 反编译器生成的结果 {{ghidra Admitted function-analysis semantics}}。

`binary_overview` 记录的置信度为 `derived`，因为是 rea 工作流根据多次提供方调用计算得出的。其第一条局限说明写明了这一点："Derived by an REA composed workflow." 其余八条则是它继承自 Ghidra 的局限说明，每条都以提供方、版本号和操作名开头，例如 "Ghidra (ghidra 12.1.4) read_binary_inventory_summary:"（见 `05-analyze-arm64-O1.json`）。[第 35 课](phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns)用纯 Python 构建了使用相同三个置信度词和五种权威性分类的台账。

## 局限说明、位置与关联链接 {#s-the-evidence-record-limitations-locations-and-links}

`limitations` 是一个纯字符串数组，生成方会在继承的局限说明之后追加自己的说明。对比记录同时体现了这两种来源：它的第一条是没有目标对象时自动添加的局限说明，接下来的 26 条则来自左右两侧档案各自的局限说明，每条分别带有 `Left:` 或 `Right:` 前缀。

```listing
title: compare_functions 记录的可信度字段
source: capture/out/10-mcp-20-compare-functions-percent-change.json
lang: json
note: 27 条局限说明中仅展示前两条。
---
"confidence": "derived",
"authority": "analyst-inference",
"environment": null,
"limitations": [
  "Artifact identity is unavailable for this observation.",
  "Left: Cancelling an active Ghidra request terminates its ephemeral database and discards session annotations. The selected target remains open; the next provider query imports the original artifact again.",
  …
],
"locations": [],
"evidence_links": [
  "ev_b492c85eb9570bd5f8e866f94523122c8600ea0106603d90e9ea5445cf757b2a",
  "ev_142cc943d8259d42ce5d62ad5eb0417fcde4de4ee9a20afbfe1fdbc51ed3d259"
]
```

`evidence_links` 列出了计算派生记录所依赖的源记录。对比记录链接了参与对比的两份函数档案，而视图记录则链接其父记录。`locations` 指明事实在产物中被观测到的位置。`15-js-app.json` 中的 JavaScript 记录携带了一条 `artifact-path` 位置 `artifact-root`；而 Ghidra 档案的该字段为空，因为其地址信息存放在 `normalized_result` 内部。

即使 `analysis_profile` 为空，它也属于记录身份的一部分。该字段始终存在，值为配置对象或 `null`，且两种取值都会参与记录 id 的计算 {{mcp Tool results}}。

如果分析配置的提供方与记录的 `provider` 不一致，系统会报错 "Analysis profile provider does not match Evidence provider" 并拒绝该记录。配置摘要是其提供方与参数的规范 JSON 的 SHA-256 哈希。[快照缓存](#s-snapshots-and-the-answer-cache)也会使用同一摘要作为键的一部分。

## id 是语义内容的哈希 {#s-the-evidence-record-the-id-is-a-hash-of-the-semantic-content}

**语义投影（Semantic projection）:** id 所计算哈希的记录视图。它保留 `subject.digest`、`subject.format` 和 `subject.architecture`，而丢弃 `subject.name` 和 `subject.local_path`。其余所有字段按原样参与哈希，当 `relationship_coverage` 的值为 `null` 时也不例外。6.5.0 版本曾将值为 `null` 的覆盖度字段排除在哈希之外，因此 6.7.0 版本会拒绝 6.5.0 证据包中这类记录的 id（见[导出与导入](#s-evidence-bundles-export-and-import)）。

该 id 由 `ev_` 加上语义投影规范 JSON 的 SHA-256 哈希组成。对象键按 RFC 8785 的要求排序。`parseEvidence` 会在读取每条记录时重新计算哈希，若不匹配则拒绝并报错 "Evidence semantic identifier does not match its record"。

你可以用几行 Node 代码完成同样的校验。下面的脚本会排序键名、无空格序列化、剔除两个展示字段并计算哈希。向它传入一个证据包文件和一条记录索引，即可校验证据包中的单条记录。

```javascript
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const canonical = (value) => {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}`;
};

const file = JSON.parse(readFileSync(process.argv[2], "utf8"));
const pick = (value, index) => {
  if (value.response) return value.response.result.structuredContent;
  if (value.records) return value.records[index];
  return value;
};
const record = pick(file, Number(process.argv[3] ?? 0));
const { evidence_id, subject, ...rest } = record;
const projection = {
  subject: subject === null ? null : { digest: subject.digest, format: subject.format, architecture: subject.architecture },
  ...rest,
};
const digest = createHash("sha256").update(canonical(projection)).digest("hex");
console.log(evidence_id, evidence_id === `ev_${digest}` ? "match" : "mismatch");
```

在 `05-analyze-arm64-O1.json` 上运行它，会输出 `ev_91bddcdbd53ddd56996c6009458495bbd91fdc8c885238b33432e67691cf1f06 match`，这正是该文件第 2 行的 id。在 `10-mcp-09-analyze-function-percent-change-O1.json` 上运行，它匹配 `ev_b492c85eb9570bd5f8e866f94523122c8600ea0106603d90e9ea5445cf757b2a`。它同样匹配 `10-mcp-20` 中的对比记录，以及传入索引 0 时 `11-bundle-O1.json` 中的第一条记录。`subject.local_path` 中经过脱敏处理的 `$CAPTURE` 路径不会造成任何影响，因为该字段在哈希范围之外。

捕获中有两个文件未能匹配，而它们共同揭示了同一条规则。`15-js-app.json` 失败是因为捕获工具使用 `--filter-output` 从 `normalized_result` 中裁掉了 `graph` 和 `semantic_graph`。`15-js-app-view-summary.json` 失败则是因为捕获工具在 `normalized_result.summary.input_path` 和 `locations` 中将捕获目录脱敏成了 `$CAPTURE`。出现在 `subject` 中的路径处于哈希之外；而出现在其他任何位置的路径都会进入哈希，因此携带这类路径的记录在每台机器上都会得到不同的 id。

```figure
id: fig-5-1
kind: structure
title: 一条 Evidence 记录的十六个字段
claim: id 对除 subject.name 和 subject.local_path 之外的所有记录字段计算哈希，因此对同一字节序列的相同观测在任何机器上都会获得相同的 id。
caption: 从上到下阅读。实线行进入哈希计算，虚线行为展示字段。数值取自函数捕获结果，摘要仅显示前几位十六进制字符。
```

[《Inside a Decompiler》](https://aiengineeringfromscratch.com/inside-a-decompiler?symbols=off)交互机器会将单次反编译每个阶段的产物记录在一份证据台账中。该台账使用相同的三个置信度词，并额外设有一个专门存放未知项的托盘。此链接打开的是关闭符号表状态的运行示例，方便你观察哪些事实会从已观测（observed）移入未知（unknown）。

```takeaways
- 先阅读 `confidence`、`authority` 和 `limitations`，再看 `normalized_result`，并将这三项一并抄录到笔记中。
- 将 `observed` 理解为“rea 记录了引擎输出”，绝不能理解为“已还原出原始源码”。
- 对从其他机器收到的每条记录重新计算其 `ev_` id。
- 在你自己的记录中，不要把路径放入 `normalized_result` 和 `locations`，否则每台机器生成的 id 都会不同。
```

Sources: 本节参考来源：capture/out/10-mcp-09-analyze-function-percent-change-O1.json, capture/out/10-mcp-20-compare-functions-percent-change.json, capture/out/05-analyze-arm64-O1.json, capture/out/15-js-app.json, capture/out/15-js-app-view-summary.json, capture/out/11-bundle-O1.json; phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns; rea 6.7.0 at 27dc42d: src/domain/evidence.ts, src/domain/relationshipCoverage.ts, src/domain/canonicalDigest.ts, src/domain/analysisProfile.ts, src/domain/binaryTargetTypes.ts, src/server/registerEvidenceTools.ts, src/application/binary/BinarySession.ts, src/application/investigation/UnknownEvidence.ts; rea docs/mcp-contracts.md, rea docs/ghidra-provider.md; the Inside a Decompiler machine: scripts/decompiler-machine/model.mjs
