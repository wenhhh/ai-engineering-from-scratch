# AnalysisSnapshot 与精确匹配答案缓存

> 快照会将精确答案缓存在绑定了目标摘要与分析配置摘要的查询 id 下，而只要派发一次写入类调用，缓存就会立即失效。

捕获脚本针对四个函数各运行了一次 `rea function fixtures/ledger-arm64-O1 NAME --provider ghidra`，每次耗时都在 7.9 到 9.0 秒之间（见[捕获命令](manuals/reverse-engineering-101/capture/out/00-commands.txt)）。每次运行都要把同样的 33,872 字节导入一个全新的 Ghidra 工程，随后又将该工程丢弃。你一定希望针对同一文件的第二次提问能够零开销复用结果。学完本节后，你将能判断哪些调用可以由快照应答，能够手工构造查询 id，并能预测 rea 何时会拒绝重放或保存缓存。

## 被称为快照的三种事物 {#s-snapshots-and-the-answer-cache-three-things-called-a-snapshot}

在 rea 中，“快照”一词涵盖了三种不同的事物，而其中只有一种是可以长期保留的缓存。

**目标快照（Target snapshot）:** Ghidra 启动器使用 `-readOnly` 和 `-deleteProject` 参数导入输入文件时创建的私有副本。它在会话关闭时即被删除，分析结果不会保留。每次新的提供方会话都会重新将目标导入一个新的临时工程 {{mcp Ghidra first-query deadlines and recovery}}。

**分析快照缓存（Analysis snapshot cache）:** 单个会话的内存查找表 `AnalysisSnapshotCache`，针对同一目标身份最多保存 10,000 条缓存项。这就是本节讨论的缓存。

**快照文件（Snapshot file）:** `close_binary` 写入并由 `open_binary` 读取的 JSON 文件。它保存了目标身份、提供方绑定、缓存条目以及会话的 Evidence 证据包。CLI 文档清楚地划定了它的边界：它保存的是已缓存的观测结果，而不是保存下来的提供方数据库。只有符合条件的精确查询才能复用结果，新的或实时查询仍可能启动提供方 {{cli Save and reuse analysis snapshots}}。

## 查询 id {#s-snapshots-and-the-answer-cache-the-query-id}

**查询 id（Query id）:** `query_` 加上一个规范 JSON 对象的 SHA-256 哈希，该对象包含四项内容：目标（target）、绑定（binding）、操作（operation）以及参数（parameters）。目标是不含路径的身份信息，包括 `sha256`、`kind`、`format` 和 `architecture`；`raw-binary` 目标还会携带 `entry_point`。绑定则是提供方及其分析配置。在本次捕获中，这些值分别是 `01b5d08b` 开头的摘要、`executable`、`mach-o`、`arm64`、Ghidra `12.1.4` 以及如下所示的分析配置。

```listing
title: 每个缓存键都携带的 Ghidra 分析配置
source: capture/out/05-analyze-arm64-O1.json
lang: json
note: 该分析配置摘自 binary_overview 记录，二十五个参数中省略了二十个。
---
"upstream_analysis_profile": {
  "provider": {
    "id": "ghidra",
    "name": "Ghidra",
    "version": "12.1.4"
  },
  "parameters": {
    "target_kind": "executable",
    "target_format": "mach-o",
    "architecture": "arm64",
    …
    "function_references": "complete-body-and-entry-reference-manager-v2",
    …
    "analyzer_preset": "ghidra-default"
  },
  "digest": "3fc72c9b…"
},
```

这些参数是版本化的字符串，每项对应 Ghidra 适配器做出的一项观测契约。摘要则是提供方与参数的规范 JSON 的 SHA-256 哈希。只有当缓存条目的绑定提供方与摘要都与当前选中的分析配置完全一致时，缓存才算命中。如果某个新版本把 `function_references` 从 `-v2` 升级到 `-v3`，摘要就会改变，于是所有基于旧摘要生成的缓存条目都会停止匹配。这就是本节主旨句中“精确匹配”的含义。

6.7.0 版本正是这样一次升级。对于该 Mach-O 目标，参数列表保留了原有的 25 个键名，但有两个取值发生了变化：`instruction_references` 从 `exact-address-incoming-v1` 变为 `exact-address-incoming-without-synthetic-entry-v2`，`function_boundary_observations` 从 `ghidra-function-boundary-limitations-v3` 变为 `-v4`。摘要随之从 `966e6016…` 变为 `3fc72c9b…`，因此没有任何 6.5.0 版本的快照条目能够匹配 6.7.0 会话。同一个 Ghidra 会话生成了证据包摘要中的全部八行记录，因此它们全都携带摘要 `3fc72c9b…`（见[导出与导入](#s-evidence-bundles-export-and-import)）。

## 缓存会应答哪些调用 {#s-snapshots-and-the-answer-cache-which-calls-the-cache-answers}

在任何提供方运行之前，`isSnapshotCacheable` 会判定某次调用能否从缓存中应答。只有当以下条件全部满足时，调用才符合缓存资格：

- 该操作不属于有状态操作，即不是 `health`、`current_address`、`current_procedure`、`current_document`、`goto_address` 或 `list_documents`。
- 作用域限定于文档的操作必须显式指定 `document`。
- 默认依赖游标位置的操作（如 `xrefs`）必须显式指定 `address`。
- 相应能力声明了 `mutatesArtifact: false`、`cachePolicy` 不为 `live`，且不涉及权限变更。
- 其 `cachePolicy` 为 `snapshot`，或者它不写入文件系统。

Ghidra 适配器将除写入类操作和 `list_documents` 之外的所有操作都标记为 `cachePolicy: "snapshot"`。`prepareSessionExecution` 会计算查询 id 并查找缓存，命中时 `BinarySession` 无需触碰提供方即可直接返回结果。重放的应答会额外附带一条局限说明："Loaded from a local REA analysis snapshot; this call did not re-run the provider."。

重放出来的记录会标明当前已打开目标的路径，这是由 `rebindEvidenceToTargetPath` 函数写入存储记录的。`evidence_id` 不会因此改变，因为路径不在哈希计算范围内。在 Windows 上，Ghidra 必须在重放前先行准入（admit）源文件，因此缓存命中时仍可能会启动提供方。

当缓存未命中时，提供方就会运行，并将结果绑定到当前分析配置和目标上。随后系统创建并记录一条 Evidence 记录，同时以该查询 id 存入一条缓存条目。

捕获过程中没有发生任何缓存重放，因为 25 次 MCP 调用中没有哪两次具有完全相同的操作和参数。`open_binary` 之后第一次由 Ghidra 支撑的调用是 `list_procedures`，在执行无头导入期间耗时 6 到 7 秒；而同一目标上后续的每次分析调用耗时都不到 100 毫秒（见[会话记录](manuals/reverse-engineering-101/capture/out/10-mcp-session.txt)）。后续调用之所以快，是因为桥接服务已经在运行，而不是因为命中了缓存。如果再次以 `"procedure": "_percent_change"` 调用 `analyze_function`，那才会是第一次缓存重放。

```figure
id: fig-5-4
kind: decision
title: 一次 analyze_function 调用经过快照缓存的路径
claim: 可缓存的调用会依据目标、绑定、操作和参数生成查询 id，而写入类调用会在到达 Ghidra 之前关闭缓存。
caption: 从上到下阅读。虚线回复代表缓存重放，实线调用代表运行提供方。虚线琥珀色箭头代表写入类调用在派发前做出的状态变更。数值取自函数捕获与会话捕获。
```

## 保存与加载 {#s-snapshots-and-the-answer-cache-save-and-load}

`close_binary` 接收 `snapshot_path` 和 `overwrite` 参数。`closeWithSnapshot` 会排空正在进行的调用、导出快照、写入文件并关闭提供方，其回执中会增加 `primitive_entries`、`workflow_entries` 和 `evidence_records` 字段。`open_binary` 同样接收 `snapshot_path`，在打开目标前先行读取文件并将缓存条目导入新会话。捕获脚本关闭两个目标时都没有传入路径，因此其两次 `close_binary` 结果均为 `null`（见 `10-mcp-15-close-binary-O1.json` 和 `10-mcp-25-close-binary-O2.json`）。在 CLI 上对应的标志是 `--snapshot`。

通常情况下，精确缓存命中会在 rea 启动提供方进程之前直接读取 {{cli Save and reuse analysis snapshots}}。但在 Windows 上，Ghidra 提供方可能会先启动，因为它必须先准入源文件。

加载快照文件时会执行完整校验。所有条目必须按规范 id 顺序排列，每个查询 id 都会重新计算并必须一致，且不允许出现重复 id。每条缓存条目在证据包中都必须有对应且具备相同分析配置和相同结果的 Evidence 记录；若证据包中包含属于其他目标的记录，整个文件都会加载失败。

写入操作是原子性的：文件会以 `0600` 权限创建暂存文件、刷盘同步，再以重命名或硬链接方式落盘。若将快照导入目标或分析配置不同的会话中，系统会拒绝并报错 "Analysis snapshot profile_mismatch: target, provider, or analysis profile does not match the active binary"。

## 写入类调用前的失效机制 {#s-snapshots-and-the-answer-cache-invalidation-before-a-mutating-call}

部分 Ghidra 操作会修改会话数据库，例如用于重命名函数或添加注释的 `annotate_native_function`。这些操作的 `effects` 中都列有 `mutates_artifact`，并且各自携带一条指明后果的局限说明。

```listing
title: binary_session 所描述的一个写入类操作
source: capture/out/10-mcp-04-binary-session.json
lang: json
note: 三条局限说明中省略了两条。
---
{
  "operations": [
    "annotate_native_function"
  ],
  "effects": [
    "mutates_artifact",
    "launches_process",
    "may_write_filesystem"
  ],
  "limitations": [
    …
    "Metadata edits invalidate immutable analysis snapshots and are discarded on close. CLI returns the updated dossier before session cleanup; this is not a saved Ghidra project."
  ],
  "available": true,
  "reason": null,
  "availability_code": null
}
```

在 rea 将这类调用发送给提供方之前，`BinarySession` 会先调用 `invalidateSnapshot`。缓存随即被清空并置起失效标志。此后每次查找都不会命中，任何新结果也不会再存入缓存，尝试导出快照时会报错 "Analysis snapshots are unavailable because analysis metadata may have changed"。该错误信息还会给出出路：先用 `export_evidence_bundle` 导出 Evidence，再不带快照关闭目标并重新打开。发生变更后再导入快照也会被以同样的方式拒绝。

在 6.7.0 版本中，执行顺序是：先失效缓存，再调用提供方。因为失败的响应无法证明写入操作没有到达 Ghidra，所以即便写入类调用最终失败，也会关闭缓存。6.4.0 版本曾采用相反顺序，仅在调用成功后才使缓存失效。

CLI 文档明确规定了这一规则：元数据写入会清空当前活动会话的快照缓存，即使其响应失败也不例外，因为提供方可能已经应用了该修改 {{cli Save and reuse analysis snapshots}}。

```takeaways
- 使用相同参数重复查询即可获得缓存答案，并记得阅读附加的局限说明。
- 在执行任何注释或重命名修改前，先用 `close_binary` 配合 `snapshot_path` 保存快照。
- 升级 rea 后遇到 `profile_mismatch` 拒绝属正常现象，重新运行分析即可。
- 始终把快照视为对过往提问的答案集合，绝不要把它当成保存下来的 Ghidra 工程。
```

Sources: 本节参考来源：capture/README.md; capture/out/00-commands.txt, capture/out/05-analyze-arm64-O1.json, capture/out/10-mcp-04-binary-session.json, capture/out/10-mcp-09-analyze-function-percent-change-O1.json, capture/out/10-mcp-15-close-binary-O1.json, capture/out/10-mcp-25-close-binary-O2.json, capture/out/10-mcp-session.txt, capture/fixtures/bundle-rea-6.5.0-O1.json; rea 6.7.0 at 27dc42d: src/domain/analysisSnapshot.ts, src/domain/analysisProfile.ts, src/domain/evidence.ts, src/application/binary/AnalysisSnapshotCache.ts, src/application/binary/BinarySession.ts, src/application/binary/BinarySessionExecution.ts, src/application/binary/BinarySessionRecords.ts, src/application/JsonFiles.ts, src/server/registerCloseLifecycleTool.ts, src/server/registerSessionTools.ts, src/ghidra/GhidraLauncher.ts, src/ghidra/GhidraAnalysisProfile.ts, src/ghidra/GhidraProviderCapabilities.ts; rea docs/cli.md, rea docs/mcp-contracts.md
