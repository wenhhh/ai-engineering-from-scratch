# export_evidence_bundle、evidence-export 与 evidence-import

> 证据包是一个按规范 JSON 排序的七数组对象，因此相同的记录无论是从 MCP 服务器还是从 CLI 导出，都会得到完全相同的字节序列。

智能体的 MCP 连接今晚就要断开，它在 `ledger-arm64-O1` 上收集的八条记录也会随之清空。明天同事想在另一台没有安装 Ghidra 的 Mac 上核查这些结果。学完本节后，你将能把一个会话导出为证据包，在没有分析引擎的情况下阅读其摘要，并将其重新导入新的会话或 CLI 校验流程中。

## export_evidence_bundle {#s-evidence-bundles-export-and-import-export-evidence-bundle}

**证据包（Evidence bundle）:** 一个包含七个数组的 JSON 对象，分别是 `artifacts`、`providers`、`environments`、`scenarios`、`captures`、`unknowns` 和 `records`。前五个数组直接由记录本身构建：它们依次存放去重后的目标对象（按摘要、格式和架构）、去重后的提供方、去重后的环境，以及可控重放记录和进程捕获记录。所有记录按 `evidence_id` 排序，排列顺序本身不带任何业务含义。

该 MCP 工具接收一个 `path` 参数和一个 `overwrite` 标志，并返回路径、字节数、记录数量以及未知项数量。

```listing
title: 在 ledger-arm64-O1 上执行八次调用后导出的 export_evidence_bundle
source: capture/out/10-mcp-14-export-evidence-bundle-O1.json
lang: json
note: 省略了请求体以及结果的文本副本。
---
"structuredContent": {
  "result": {
    "path": "$WORK/bundle-O1.json",
    "bytes": 178853,
    "records": 8,
    "unknowns": 0
  }
}
```

写入过程兼具规范性与原子性。`writeEvidenceBundle` 会再次校验证据包并流式输出规范 JSON 片段；`writeTextParts` 则以 `wx` 标志和 `0600` 权限创建暂存文件并刷盘同步。若 `overwrite` 为 true，它会将文件重命名覆盖目标路径；若要求目标文件不得存在，则通过硬链接将其就位。契约也作出了同样规定：完整的证据包导出会将规范 JSON 流式写入文件，并在一个原子步骤中对外可见 {{mcp Tool results}}。

捕获工具将服务器写出的文件复制为 `11-bundle-O1.json`，对其中的捕获目录做了脱敏处理，并在末尾追加了一个换行符。其七个数组分别包含：1 个产物、1 个提供方、0 个环境、0 个场景、0 个捕获、0 个未知项以及 8 条记录。

```listing
title: 本次捕获生成的两个证据包文件
source: capture/out/11-bundles.txt
lang: text
note: 未做任何删节。
---
94fca3db…  178398  11-bundle-O1.json (the bytes export_evidence_bundle wrote, with the capture path masked and a newline added)
6130b135…  286433  11-bundle-O2.json (the bytes export_evidence_bundle wrote, with the capture path masked and a newline added)
```

## 检查证据包：inspect-evidence-bundle {#s-evidence-bundles-export-and-import-inspect-evidence-bundle}

你不需要 rea 的引擎，也不需要打开会话，就可以读取一个证据包。`rea inspect-evidence-bundle` 接收包含 `path`、`detail` 和可选 `filters` 的 JSON 参数，为每条记录打印一行摘要而省去完整载荷。MCP 工具 `get_evidence_bundle` 对当前活跃会话中的记录使用完全相同的投影视图。

```listing
title: 证据包 O1 的摘要，展示第一条记录与第一条档案记录
source: capture/out/11-inspect-evidence-bundle-O1.json
lang: json
note: 省略了每行的 subject 与 provider、第二条记录以及最后五条记录。
---
{
  "kind": "evidence-bundle-summary",
  "filters": {},
  "total_retained_records": 8,
  "matching_records": 8,
  "unknown_revisions": 0,
  "records": [
    {
      "evidence_id": "ev_2c883c7b…",
      …
      "operation": "procedure_assembly",
      …
      "limitation_count": 6,
      "native_dossier": {
        "available": false,
        "reason": "different-operation"
      }
    },
    …
    {
      "evidence_id": "ev_41e8ca1c…",
      …
      "operation": "analyze_function",
      "confidence": "observed",
      "authority": "shipped-artifact",
      "analysis_profile_digest": "3fc72c9b…",
      "retention": "complete-record",
      "limitation_count": 10,
      "native_dossier": {
        "available": true,
        "procedure_address": "0x100000518",
        "procedure_name": "_grade",
        …
```

这些行按 `evidence_id` 排序，因此第一行是 `procedure_assembly` 记录，而 `_grade` 档案排在第三。对于非档案类型的记录，`native_dossier` 会报告不可用，原因为 `different-operation`。这八行分别对应四份 `analyze_function` 档案（`_percent_change`、`_grade`、`_total` 和 `_grade_label`），以及 `list_procedures`、`procedure_assembly`、`xrefs` 和 `list_strings` 各一条记录。由于它们全部由同一个 Ghidra 会话生成，每行都携带相同的配置摘要 `3fc72c9b…`。O2 证据包则包含两行，即 -O2 构建版本中 `_total` 与 `_percent_change` 的档案（见 `11-inspect-evidence-bundle-O2.json`）。

契约列出了摘要支持的过滤条件：可选的 `filters` 可以精确匹配 `evidence_id`、`operation`、`target_sha256`、`analysis_profile_digest` 或 `procedure_address` {{mcp Tool results}}。

## CLI 上的 evidence-export 与 evidence-import {#s-evidence-bundles-export-and-import-evidence-export-and-evidence-import-on-the-cli}

`rea evidence-export SOURCE OUTPUT` 读取一个证据包，执行校验后再次以规范格式写出，返回输出路径、字节数和记录数。捕获脚本将 `11-bundle-O1.json` 导出到一个临时工作文件，并对比了两者的摘要。

```listing
title: 相同记录经由 MCP 导出与 CLI 导出的对比
source: capture/out/12-evidence-export.txt
lang: text
note: 未做任何删节。
---
94fca3db…  178398  export_evidence_bundle over MCP, out/11-bundle-O1.json
47160c2d…  178397  evidence-export over the CLI, $WORK/canonical-O1.json
same bytes as the MCP export: no
same JSON content as the MCP export: yes
```

那 1 字节的差异正是捕获工具在副本末尾追加的换行符。去掉这个换行符后，该副本就是 178,397 字节，其摘要为 `47160c2d`，与 CLI 输出文件完全一致。对于同一批记录，MCP 服务器与 CLI 会写出逐字节一致的规范输出，这正印证了本节开篇的主旨句。

`rea evidence-import PATH` 校验证据包并报告其计数。在 CLI 中并不存在会话，因此 `imported` 和 `total` 都是文件中的记录总数：在 `13-evidence-import.json` 中返回 `{"imported": 8, "unknowns_added": 0, "total": 8}`。CLI 文档明确了二者的界限：如需读取完整保存的记录内容，需使用独立的 CLI 命令 {{cli Import, export and compare Evidence}}。

## 导入活跃会话：import_evidence_bundle {#s-evidence-bundles-export-and-import-import-evidence-bundle-into-a-live-session}

在 MCP 中，同名词的命令会把记录合并进当前连接的台账。处理程序读取并校验文件后调用 `importEvidenceBundle`，返回新增记录数、新增未知项修订数以及新的总数。台账会添加它尚未持有的每条记录，并保留它已经持有的记录；如果遇到 id 相同但内容冲突的记录，则会拒绝并报错 "Conflicting evidence record"。

```listing
title: 将 O1 证据包导入分析过 O2 的会话
source: capture/out/10-mcp-23-import-evidence-bundle-O1.json
lang: json
note: 省略了请求体和结果的文本副本。
---
"result": {
  "imported": 6,
  "unknowns_added": 0,
  "total": 15
}
```

八条中导入了六条，总计十五条。该会话此前已经关闭过 O1，而 `close_binary` 会清空台账——即便当时并没有打开任何二进制文件也不例外 {{mcp Retained application Evidence inputs}}。打开另一个目标或重启当前目标则会保留已有记录。

因此，当 O2 打开时，O1 的记录已经不在台账中了。随后会话针对 `_percent_change` 和 `_total` 运行了两次 `compare_functions`，并以行内参数传入了两份 O1 档案。该工具会在记录自身结果之前先将两侧输入记录写入台账，于是这两条 O1 记录又回到了台账中，随后的导入便只新增了其余六条。

这十五条记录由六条新导入的记录和九条原本已在台账中的记录组成：

- 来自第 17、18 次调用的两份 O2 档案。
- 两次对比作为源记录重新写入台账的两份 O1 档案。
- 来自第 20、21 次调用的两条对比记录。
- 来自第 22 次调用的 `verify_reconstruction` 记录。
- 两次对比自动开启的未知项所对应的两条变更记录（见[残留未知项](#s-residual-unknowns-and-coverage)）。

[图 5.5](#fig-5-5) 追踪了一个证据包从会话流向四个读取方的完整路径。

```figure
id: fig-5-5
kind: flow
title: 一个证据包从 MCP 会话流向四个读取方
claim: 一个规范文件离开会话后，CLI 摘要、CLI 导出、CLI 导入以及第二个 MCP 会话都可以无需 Ghidra 直接读取它。
caption: 从左向右阅读。实线青色代表持久化写入，实线墨色代表调用。数据取自 capture/out/10-mcp-14-export-evidence-bundle-O1.json、11-bundles.txt、11-inspect-evidence-bundle-O1.json、12-evidence-export.txt、13-evidence-import.json 和 10-mcp-23-import-evidence-bundle-O1.json。
```

## 来自早期版本的证据包 {#s-evidence-bundles-export-and-import-a-bundle-from-an-earlier-release}

读取证据包的 rea 版本会使用它自己的哈希规则校验每一条 id。捕获工具保留了 rea 6.5.0 为本手册生成的 O1 证据包，并在 6.7.0 中将其传给 `rea evidence-import`，结果导入以退出码 1 终止。

```listing
title: rea 6.7.0 拒绝 rea 6.5.0 生成的 O1 证据包
source: capture/out/13-evidence-import-rea-6.5.0.json
lang: json
note: 省略了修复建议和详细信息。
---
{
  "error": "Analysis failed",
  "code": "evidence_integrity_mismatch",
  "category": "integrity_mismatch",
  "message": "Evidence bundle does not match the bundle schema at records.3.evidence_id: Evidence semantic identifier does not match its record. Supply an unmodified bundle written by export_evidence_bundle or rea evidence-export.",
  "retryable": false,
  …
}
```

该证据包的字节内容正是 6.5.0 写出的原样字节。6.5.0 版本在计算语义投影时会略过值为 `null` 的 `relationship_coverage`，而 6.7.0 版本则会把 `null` 一同纳入哈希（见[Evidence 记录](#s-the-evidence-record)）。旧证据包中的第 0 到第 2 条记录是带有覆盖度的 `analyze_function` 档案，因此它们的 id 依然校验通过；第 3 条记录是 `list_procedures` 记录，它是第一条覆盖度为 `null` 的记录，所以成为了第一条校验失败的 id。

此错误不可重试，且 rea 不会迁移已保存的 Evidence。归档每个证据包时请一并记录生成它的 rea 版本，以便日后仍能用对应版本重新读取。若要在新版本中使用旧证据，请使用新版本重新运行分析并导出新的证据包。

```takeaways
- 在调用 `close_binary` 之前先导出证据包，因为关闭会清空台账。
- 将证据包导入任何地方之前，先用 `rea inspect-evidence-bundle` 查看其内容。
- 两人交换证据时，请比对证据包的摘要，切勿只看文件名。
- 当会话中已包含部分记录时，导入返回的 `imported` 小于包内记录总数属正常现象。
- 归档每个证据包时一并记录 rea 版本，并在工具升级后重新生成证据。
```

Sources: 本节参考来源：capture/README.md; capture/out/10-mcp-14-export-evidence-bundle-O1.json, capture/out/10-mcp-23-import-evidence-bundle-O1.json, capture/out/11-bundle-O1.json, capture/out/11-bundles.txt, capture/out/11-inspect-evidence-bundle-O1.json, capture/out/11-inspect-evidence-bundle-O2.json, capture/out/12-evidence-export.json, capture/out/12-evidence-export.txt, capture/out/13-evidence-import.json, capture/out/13-evidence-import-rea-6.5.0.json, capture/fixtures/bundle-rea-6.5.0-O1.json; rea 6.7.0 at 27dc42d: src/domain/evidenceBundle.ts, src/server/registerSessionRecordTools.ts, src/application/EvidenceBundleFiles.ts, src/application/EvidenceBundleCommands.ts, src/application/JsonFiles.ts, src/cliEvidenceCommands.ts, src/cli/analysisViewCommands.ts, src/application/investigation/EvidenceLedger.ts, src/server/registerFunctionComparisonTool.ts, src/server/sessionEvidence.ts; rea docs/mcp-contracts.md, rea docs/cli.md
