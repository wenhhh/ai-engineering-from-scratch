# rea capabilities

> rea capabilities 将每个操作及其声明的副作用分组列出，让你在调用前就知道它会否启动进程、写文件或修改会话数据库。

智能体即将对你交给它的文件调用某个工具。某些 rea 操作会启动 Java 进程，某些会写入运行时目录，有三个操作会修改分析数据库中的名称，而 Hopper 操作甚至可能弹出一个窗口。你希望在调用之前而非之后看到这份清单。`rea capabilities` 会将其打印出来，而在 MCP 中，智能体通过 `binary_session` 工具获取同一份记录。

读完本节后，你可以读懂一个能力分组、说出七个副作用标志的名称，并挑出不改变任何内容的操作。

## 命令及其返回记录 {#s-rea-capabilities-the-command-and-its-record}

`capabilities` 和 `providers` 注册在一起，帮助文档将 `capabilities` 描述为提供器能力与副作用列表。两者都会打印会话状态，也就是 MCP 下 `binary_session` 返回的同一个对象。在未打开目标时，它以 `open: false` 开头：

```listing
title: 状态记录的头部
source: capture/out/02-capabilities.json
lang: json
note: 仅保留第一个提供器区块的第一个分组，以及 ghidra 候选者的前几个字段。该区块的其余三个分组、其余三个无目标区块以及另外三个候选者均已省略。
---
{
  "open": false,
  "cleanup_pending": false,
  "capabilities": [
    {
      "provider": {
        "id": "native-macos",
        "name": "macOS native inspection utilities",
        "version": null
      },
      "shared_limitations": [
        "Availability and textual formats depend on the installed macOS/Xcode toolchain."
      ],
      "groups": [
        {
          "operations": [
            "capture_native_ui_scenario",
            "observe_native_calls"
          ],
          "effects": [
            "launches_process",
            "may_show_ui",
            "may_access_network",
            "may_write_filesystem"
          ],
          "limitations": [],
          "available": true,
          "reason": null,
          "availability_code": null
        },
        …
  ],
  "analysis_provider_binding": null,
  "analysis_provider_candidates": [
    {
      "provider": {
        "id": "ghidra",
        "name": "Ghidra",
        "version": null
      },
      "availability": {
        "status": "available",
…
```

在捕获结果中，该记录有九个顶层字段：`open`、`cleanup_pending`、`capabilities`、`analysis_provider_binding`、`analysis_provider_candidates`、`analysis_run`、`analysis_activity`、`provider_operation_health` 和 `server_identity`。`capabilities` 保存不需要绑定提供器的 19 个操作，分为四个提供器区块：`native-macos`、`rea-artifact-graph`、`rea-dotnet-static` 和 `sqlite`，其中包括 `inspect_artifact`、`inspect_macho` 以及托管 .NET 读取器。`analysis_provider_candidates` 保存四个深度提供器及其可用性与各自的提供器区块。由于尚未打开目标，`analysis_provider_binding` 为 `null`，且每个候选者报告的 `target_support.status: "unknown"`，原因为 `No target is open.`。

在捕获结果中 `cleanup_pending` 为 false。当会话仍持有未能清理的提供器进程或文件时，它会变为 true，即便此时 `open: false` 也是如此 {{mcp Identity and discovery}}。打开下一个目标之前请先读取它，因为目标已关闭并不代表其资源已被释放。

在捕获所用 Mac 上有一个无目标操作不可用：`inspect_sqlite_database` 的 `available: false`，错误码为 `unsupported_version`。其原因说明它需要 Node.js 24.15 或更新的 24.x 版本，或者 Node.js 26 及以上版本，而捕获所用 Mac 运行的是 Node 22.22.0。

**Capability group（能力分组）：** 共享同一个 `available` 标志、同一个副作用列表与同一组限制说明的一组操作。`effects` 列表仅列出值为 true 的标志。一个操作的完整限制列表由所在区块的 `shared_limitations` 后接分组自身的 `limitations` 组成。当分组不可用时，`reason` 和 `availability_code` 说明原因。会话从每个提供器的描述符构建这些分组，因此所有提供器的字段名称完全一致。[图 2.3](#fig-2-3) 展示了一个分组示例。

```figure
id: fig-2-3
kind: structure
title: ghidra 下的一个能力分组：analyze_function
claim: 一个能力分组在任何调用之前回答四个问题：该操作是否可用、它会启动什么、会写入什么、以及会修改什么。
caption: 阅读字段、它在 ghidra 区块中 analyze_function 分组里的取值以及说明。数据取自 capture/out/02-capabilities.json，模式来自对应版本标签下的 src/contracts/toolOutputSchemaPrimitives.ts。
```

## 七个副作用标志 {#s-rea-capabilities-the-seven-effects}

分组的 `effects` 列表从固定的七个标志中取值。列表未包含的标志对该分组中的所有操作均为 false。

| 标志 | 含义 | 在捕获环境中为 true 的操作 |
|---|---|---|
| `mutates_artifact` | 修改分析数据库中的名称或注释 | 3 个 Ghidra 操作，6 个 Hopper 操作 |
| `launches_process` | 启动一个程序，此处指 Ghidra JVM 或 macOS 工具 | 全部 Ghidra、Hopper 与 Kuna 操作，12 个无目标操作 |
| `may_show_ui` | 可能会打开窗口 | 全部 Hopper 操作，4 个 IDA 操作，2 个无目标操作 |
| `may_access_network` | 操作可能会发起网络连接 | 全部 IDA 适配器操作，2 个无目标操作 |
| `may_write_filesystem` | 向文件系统写入文件，此处指运行时根目录与工程 | 全部 Ghidra 与 Kuna 操作，6 个 Hopper 操作，6 个无目标操作 |
| `changes_permissions` | 修改文件或进程权限 | 无 |
| `requires_root` | 需要 root 权限 | 无 |

有两个标志需要仔细看。`mutates_artifact` 听起来像要写入你的源文件，但其实并非如此。Ghidra 区块的一条共享限制指出：“The imported Program and temporary project are ephemeral and deleted on close. Annotation operations edit session database metadata; original executable bytes are never written.”（[捕获文件](manuals/reverse-engineering-101/capture/out/02-capabilities.json)）。设置该标志的三个操作——`annotate_native_function`、`set_address_name` 和 `set_addresses_names`——仅在 Ghidra 数据库中重命名符号，且修改会随会话关闭而销毁。

所有 Ghidra 操作的 `may_write_filesystem` 均为 true，就连 `list_documents` 也不例外。因为第一次调用就会写出运行时根目录、私有副本和临时工程（[第 1.2 节](#s-rea-function-end-to-end)）。[图 2.4](#fig-2-4) 按提供器统计了各标志的数量。

```figure
id: fig-2-4
kind: comparison
title: 捕获结果中各提供器声明的副作用
claim: 每个 Ghidra 操作都声明了 launches_process 与 may_write_filesystem，其中三个还声明了 mutates_artifact，而捕获结果中没有任何操作声明 changes_permissions 或 requires_root。
caption: 按提供器分列、按标志分行，每个单元格统计声明该标志的操作数量。统计自 capabilities 捕获文件。
```

## 四个候选者，一次绑定 {#s-rea-capabilities-four-candidates-one-bound}

```listing
title: 三个不可用的候选者
source: capture/out/02-capabilities.json
lang: json
note: 仅保留 hopper、ida 与 kuna 的 provider 与 availability 字段。它们的诊断信息、目标支持情况以及提供器区块均已省略。
---
    {
      "provider": {
        "id": "hopper",
        "name": "Hopper Disassembler",
        "version": null
      },
      "availability": {
        "status": "unavailable",
        "code": "executable_missing",
        "reason": "Hopper launcher is missing or not executable: /Applications/Hopper Disassembler.app/Contents/MacOS/hopper",
…
    {
      "provider": {
        "id": "ida",
        "name": "IDA MCP adapter",
        "version": "1"
      },
      "availability": {
        "status": "unavailable",
        "code": "not_configured",
        "reason": "Set REA_IDA_MCP_CONFIG to an upstream IDA MCP JSON registration; see docs/ida-provider.md.",
…
    {
      "provider": {
        "id": "kuna",
        "name": "Kuna",
        "version": null
      },
      "availability": {
        "status": "unavailable",
        "code": "not_configured",
        "reason": "Set REA_KUNA_COMMAND to the absolute path of a caller-supplied kuna executable (verified with 1.833). REA does not download, install or update Kuna.",
…
```

`ghidra` 候选者的状态是 `available`，其 `diagnostics` 用相同的路径重复列出了[第 2.2 节](#s-rea-doctor-and-the-ghidra-provider)的八项检查。它的区块包含 22 个分组、30 个操作。其中一组是 `read_binary_inventory_summary`，正是[第 3.4 节](#s-analyze-overview)统计计数背后的操作。`hopper` 因 `executable_missing` 不可用，`ida` 和 `kuna` 则因 `not_configured` 不可用。

每个不可用的候选者仍然会列出自己的操作：Hopper 有 37 个，IDA 有 13 个，Kuna 有 13 个。Hopper 和 IDA 的分组都标为 `available: true`，唯独 Hopper 的 `search_bytes` 是 `available: false`，原因为 "Masked byte search has not been verified for Hopper."。Kuna 的所有分组都是 `available: false`，错误码为 `not_configured`，原因与候选者一致。本手册没有运行 Kuna，因为它记录的覆盖范围仅限 Linux，而捕获宿主机是 Mac。

引擎的可用性与操作的可用性是两个不同的事实。文档将两者明确区分：这些命令用于描述二进制会话的提供器以及辅助能力 {{cli Choose a provider}}。使用 `--provider ghidra` 或 `provider_id: "ghidra"` 时，仅有 Ghidra 区块生效。

## 限制也是声明的一部分 {#s-rea-capabilities-limitations-are-part-of-the-declaration}

每个 Ghidra 操作在自有列表之前都携带四条共享限制：会话仅在默认自动分析完成后才响应操作；Program 与临时工程均为临时性对象；取消请求会终止数据库并丢弃批注；默认空间中的地址使用小写 `0x` 十六进制表示（[捕获文件](manuals/reverse-engineering-101/capture/out/02-capabilities.json)）。

随后每个分组会附带自己的限制，在把空列表当成“不存在”之前务必先读这些句子。`list_strings` 声明空搜索结果不能证明该文本不存在于文件中；`procedure_callers` 则没有声明自身独有的限制。

它的返回结果带有 `relationship_coverage`。该字段中的 Ghidra 诊断信息表明，rea 只返回已解析的调用引用；Ghidra 未能解析的计算调用或间接调用仍处于未知状态（[捕获文件](manuals/reverse-engineering-101/capture/out/06-function-percent-change.json)）。它们背后共同的设计原则是：缺乏覆盖意味着未知，而不是不存在 {{design Define the contract}}。

## tools/list 中的第二套词汇表 {#s-rea-capabilities-a-second-vocabulary-in-tools-list}

记录以 `server_identity` 结尾。其中的 `catalog` 包含两部分内容：数量统计，以及目录的三个 SHA-256 摘要：

```listing
title: server_identity 中的 catalog 字段
source: capture/out/02-capabilities.json
lang: json
note: 仅保留 catalog。摘要截断为八位十六进制数字，server_identity 的其余字段已省略。
---
    "catalog": {
      "counts": {
        "cli_commands": 153,
        "mcp_tools": 207,
        "mcp_prompts": 6
      },
      "digests": {
        "tools_sha256": "af39310c…",
        "prompts_sha256": "7152916a…",
        "combined_sha256": "96d8f6e6…"
      }
    },
```

该目录不包含逐工具条目。每个 MCP 工具的副作用位于 `tools/list` 返回的工具注解（annotations）中：

```listing
title: tools/list 中的 xrefs 条目
source: capture/out/10-mcp-02-tools-list.json
lang: json
note: 仅保留 name、title 与 annotations。description 与两个 schema 已省略。
---
        {
          "name": "xrefs",
          "title": "Xrefs",
          …
          "annotations": {
            "readOnlyHint": false,
            "destructiveHint": false,
            "idempotentHint": true,
            "openWorldHint": false
          },
          …
```

在源码中，`xrefs` 带有 `mutatesSession: true`，因为每次回答都会记入 Evidence 台账。rea 根据这些效果推导出注解，所以 `readOnlyHint` 为 false。尽管如此，`xrefs` 的提供器能力中依然没有列出 `mutates_artifact`。这两套词汇表回答的是两个不同的问题：能力分组说明引擎会对你的机器做什么，而工具注解说明工具会对 MCP 会话做什么。请根据你要问的问题阅读对应那一套，切勿混淆。

```takeaways
- 在新机器上第一次调用前，先运行 `rea capabilities --format json`。
- 把 `launches_process` 和 `may_write_filesystem` 视为每个 Ghidra 操作的固定开销。
- 除非你想在会话内重命名符号，否则避开 `annotate_native_function`、`set_address_name` 和 `set_addresses_names`。
- 在把空结果当作“不存在”之前，先读共享限制和每个分组各自的 `limitations`。
```

Sources: 本节来源：cli Choose a provider (rea docs/cli.md); mcp Identity and discovery (rea docs/mcp-contracts.md); design Define the contract (rea docs/tool-design.md); rea at 27dc42d: src/cli/utilityCommands.ts, src/application/binary/BinarySessionStatus.ts, src/contracts/toolOutputSchemaPrimitives.ts, src/contracts/toolEffects.ts, src/serverIdentity.ts, src/catalogIdentity.ts, src/domain/relationshipCoverage.ts, src/ghidra/GhidraProviderCapabilities.ts, src/kuna/KunaProvider.ts, docs/kuna-provider.md, bridge/ghidra/ReaGhidraBridge.java; capture/out/02-capabilities.json, 06-function-percent-change.json, 10-mcp-02-tools-list.json
