# 端到端解析 rea function

> 单次 `rea function` 调用会打开文件、绑定 Ghidra、导入私有副本、通过套接字提出一个问题，并在约八秒内打印出一条 Evidence 记录。

你输入了 `rea function fixtures/ledger-arm64-O1 _percent_change --provider ghidra --format json`。大约八秒后，标准输出收到了 1881 行 JSON，退出状态为 0。其中就包含你关于 `before == 0` 行为的答案，而紧挨着它的，还有一处源码从未写过的反编译器产物。

读完本节后，你可以逐一读懂该记录的每一个顶层字段，并指出它是由系统的哪一部分写入的。你还能指出 Ghidra 伪代码与你的 C 源码存在分歧的那一处位置。

## 命令本身 {#s-rea-function-end-to-end-the-command}

```listing
title: 录制下来的命令
source: capture/out/00-commands.txt
lang: text
note: 耗时已省略，因为每次录制的耗时都会变化，并如[套件说明](manuals/reverse-engineering-101/capture/README.md)所记录保持在 7 到 9 秒之间。
---
$ rea function fixtures/ledger-arm64-O1 _percent_change --provider ghidra --format json
[exit 0] (… s) -> 06-function-percent-change.json
```

`function` 接收一个路径和一个过程名，并以 `{ procedure }` 为参数运行 MCP 操作 `analyze_function`。`--provider ghidra` 指定引擎，而 `--format json` 和 `--filter-output` 在命令执行前就已在可执行文件边界被解析。如果不带 `--format`，终端输出格式为 TOON，且退出码 `0` 表示操作已完成。该结果仍可能包含部分证据、警告或待定问题 {{cli Output and exit status}}。[图 1.2](#fig-1-2) 追踪了这次调用穿过系统的全过程。

```figure
id: fig-1-2
kind: sequence
title: 一次 rea function 运行的逐步流程
claim: 单条命令会依次完成打开文件、绑定 Ghidra、在私有副本上启动无头 JVM、通过套接字提问，以及返回一条 Evidence 记录。
caption: 自上而下阅读，每行对应一个编号步骤。第 1 行与第 12 行来自命令记录，名称与摘要来自函数捕获文件，文件副本名称来自概览捕获文件，超时期限来自对应版本标签下的源码。
```

## 从命令到桥接器 {#s-rea-function-end-to-end-from-the-command-to-the-bridge}

1. 会话解析 Mach-O 文件头、读取架构并计算文件哈希。记录中的 `subject` 承载该结果：`mach-o`、`arm64` 以及 `00-fixtures.txt` 为 `ledger-arm64-O1` 列出的 SHA-256。
2. 注册表选中 `ghidra`（因为命令指定了它），并记录 `selection_source: "request"`。
3. 提供器构建分析配置文件——一组带版本号的契约名称列表，例如 `function_body_evidence: "complete-inclusive-ranges-v1"`——并对其计算哈希。记录中的摘要 `3fc72c9b…` 就是这个哈希值。
4. 客户端创建私有运行时根目录并分配 `bridge.sock`。它将文件复制为 `target-<sha256[0:12]>.bin` 并同时重新哈希，随后通过 `java` 启动 `ghidra.Ghidra ghidra.app.util.headless.AnalyzeHeadless`，传入 `-import`、`-readOnly` 和 `-deleteProject`。副本名为 `target-01b5d08b08fb.bin`，概览记录中显示该名称为其 `document`（[捕获文件](manuals/reverse-engineering-101/capture/out/05-analyze-arm64-O1.json)）。启动超时期限为 330,000 ms。
5. 客户端发送 `ping`。只有当 `run_id`、令牌（token）、配置摘要、目标 SHA-256 和 `analysis_complete` 全部匹配时，它才接受该会话。
6. 客户端写入一行请求 `analyze_function` 的 JSON。Ghidra 执行分析并回写一行 JSON。
7. rea 将该操作的限制说明语句添加到答案中，并将结果保存为一条 Evidence 记录。
8. 客户端在 10 秒期限内发送 `shutdown`，Ghidra 删除临时工程。

## 逐字段阅读记录 {#s-rea-function-end-to-end-the-record-field-by-field}

```listing
title: 记录的头部字段
source: capture/out/06-function-percent-change.json
lang: json
note: 在 provider 字段后截断。analysis_profile 与结果字段见后续清单。
---
{
  "evidence_id": "ev_b492c85e…",
  "subject": {
    "name": "ledger-arm64-O1",
    "digest": {
      "sha256": "01b5d08b…"
    },
    "local_path": "$CAPTURE/fixtures/ledger-arm64-O1",
    "format": "mach-o",
    "architecture": "arm64"
  },
  "provider": {
    "id": "ghidra",
    "name": "Ghidra",
    "version": "12.1.4"
  },
…
```

`evidence_id` 对语义内容做哈希，并排除了 `subject.name` 和 `subject.local_path`，因此同一份字节即使位于不同路径下也会得到相同的 ID。`provider` 标明引擎及其版本。下一个字段将答案与引擎的设置绑定在一起：

```listing
title: 分析配置文件
source: capture/out/06-function-percent-change.json
lang: json
note: 仅保留 25 个参数中的 5 个及摘要字段。
---
  "analysis_profile": {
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
      "import_mode": "ephemeral-source-immutable",
      …
      "loader": "auto-from-header",
      …
    },
    "digest": "3fc72c9b…"
  },
  "predicate_type": "rea.analysis",
  "operation": "analyze_function",
  "parameters": {
    "procedure": "_percent_change"
  },
```

**Analysis profile（分析配置文件）：** 提供器承诺的设置集合，按 RFC 8785 规范化 JSON 计算哈希。只要修改一个契约版本，摘要就会改变，rea 正是通过这种方式拒绝旧快照（[第 5.3 节](#s-snapshots-and-the-answer-cache)）。`predicate_type` 是默认标签 `rea.analysis`，`operation` 是 MCP 操作名。`parameters` 是调用方的输入，也是记录标识的一部分。

`raw_result` 在 `value` 下保存提供器原生的函数档案及其自身的空 `limitations`，而 `normalized_result` 将同一份档案作为规范结果保存。`confidence` 为 `observed`，`authority` 为 `shipped-artifact`，这是静态读取磁盘文件的默认值。`environment` 为 `null`，因为程序并未实际运行。

`limitations` 包含十条字符串：四条是每个 Ghidra 操作都会携带的限制，五条属于 `analyze_function`，还有一条是关于 macOS 原生反编译器的（[捕获目录](manuals/reverse-engineering-101/capture/out)）。`locations` 和 `evidence_links` 为空。`relationship_coverage` 的状态为 `complete`，其唯一一条诊断说明指出仅返回了 Ghidra 已解析的调用引用。[图 1.3](#fig-1-3) 展示了这 16 个字段的布局。

```figure
id: fig-1-3
kind: structure
title: 一条 Evidence 记录的 16 个字段
claim: 记录中的每个字段要么表示标识、来源、答案，要么表示对答案的限制，而记录 ID 覆盖了除显示名称外的全部内容。
caption: 阅读字段名、它在本记录中的取值以及说明。数据取自 capture/out/06-function-percent-change.json，字段清单来自对应版本标签下的 src/domain/evidence.ts。
```

## 深入 normalized_result {#s-rea-function-end-to-end-inside-normalized-result}

**Procedure（过程）：** 函数标识。`_percent_change` 位于 `0x100000500`，其函数体是 `0x100000500` 到 `0x100000517` 的单个闭区间，共 24 字节，`contains_entry` 为 true。FunctionManager 的签名为 `undefined _percent_change()`，因为 Ghidra 的符号不带类型。反编译器在 `native_api` 下给出的视图则是 `ulong _percent_change(ulong param_1,int param_2)`，且每个参数都标有 `confidence: "low"`。而你的源码是 `int percent_change(int before, int after)`。两者都是观察结果，正如限制说明所言：“Types and calling conventions are Ghidra decompiler observations, not source declarations.”

```listing
title: 这六条指令
source: capture/out/06-function-percent-change.json
lang: json
note: assembly 数组未做任何删减。
---
    "assembly": [
      "0x100000500: cbz w0, 0x100000514",
      "0x100000504: sub w8, w1, w0",
      "0x100000508: mov w9, #0x64",
      "0x10000050c: mul w8, w8, w9",
      "0x100000510: sdiv w0, w8, w0",
      "0x100000514: ret"
    ],
```

六条指令每条四字节，正好构成这 24 字节。`cbz w0` 对应你的 `if (before == 0) return 0;`，此时 `before` 位于 `w0`，而 `mov w9, #0x64` 就是常数 100。伪代码则讲了一个更长的故事：

```listing
title: 展开换行符后的伪代码
source: capture/out/06-function-percent-change.json
lang: text
note: pseudocode 字段是单个 JSON 字符串。本清单将其逐行展开展示，每一行都是该字符串的子串。
---
ulong _percent_change(ulong param_1,int param_2)
{
  uint uVar1;
  int iVar2;
  iVar2 = (int)param_1;
  if (iVar2 != 0) {
    uVar1 = 0;
    if (iVar2 != 0) {
      uVar1 = ((param_2 - iVar2) * 100) / iVar2;
    }
    param_1 = (ulong)uVar1;
  }
  return param_1;
}
```

外层 `if` 是你的防护条件，而内层 `if` 在你的源码里并不存在。`native_value_flow` 揭示了它的由来。操作 `0x100000510#7`、`#8`、`#9` 和 `#10` 分别是常数 0 的 `COPY`、`INT_NOTEQUAL`、`CBRANCH` 和 `INT_SDIV`。这四者都带有 `sdiv` 指令的地址。Ghidra 对 `sdiv` 的建模规定当除数为 0 时结果为 0，而反编译器把这个模型打印成了第二重检查。

两个检查在语义上都正确，但其中一个是冗余的，只有对照源码才能分清哪一个是。[第 4.6 节](#s-analyze-function-and-pseudocode)与[提升至伪代码课程](phases/13-tools-and-protocols/34-lifting-to-pseudocode)会对此做更深入的剖析。

**References（引用）：** 函数档案列出了两条入向引用。一条是来自函数 `entry`（Ghidra 命名的函数，位于 `0x1000005d0`，长 368 字节）内部 `0x1000006a0` 的 `UNCONDITIONAL_CALL`。另一条是来自 `0x100008118` 的 `DATA` 引用，没有所属过程，位于概览记录中从 `0x100008000` 开始的 `__LINKEDIT` 段内（[捕获文件](manuals/reverse-engineering-101/capture/out/05-analyze-arm64-O1.json)）。唯一一条出向引用是 `cbz` 的 `CONDITIONAL_JUMP`。`callers` 列出了 `entry`，而 `callees` 为空，因为该函数不调用任何其他函数。`unresolved_calls` 为空，`facet_availability` 将档案的全部八个切片（facet）均标记为可用。

**Basic blocks（基本块）：** 共三个，起始地址分别为 `0x100000500`、`0x100000504` 和 `0x100000514`，其 `end` 值为半开区间右端点（不包含该地址本身）。函数体范围则使用包含右端点的闭区间，正如其契约名 `complete-inclusive-ranges-v1` 所声明的那样。比较地址时务必分清这两种约定。

`native_value_flow` 包含 13 个 p-code 操作和 13 条定义-使用（def-use）边，且 `truncated: false`。每个操作都带有 `is_dead: true`，限制说明解释道该标志仅反映 Java AST 状态，而真实归属由 `block_membership` 报告。每次阅读数字之前，请先阅读限制说明。

```takeaways
- 运行 `rea function PATH NAME --provider ghidra --format json` 并保存整条记录。
- 在信任其他任何字段之前，先用自己的 `shasum -a 256` 核对 `subject.digest.sha256`。
- 在阅读 `normalized_result` 之前，先读 `confidence`、`authority` 和 `limitations`。
- 把伪代码与汇编对照阅读，并做好心理准备：反编译器可能会多出源码从未写过的检查。
```

Sources: 本节来源：cli Output and exit status (rea docs/cli.md); rea at 27dc42d: src/cli/coreBinaryCommands.ts, src/cliCommandNames.ts, src/cliOutput.ts, src/domain/binaryTarget.ts, src/application/BinaryTargetResolver.ts, src/application/binary/AnalysisProviderRegistry.ts, src/ghidra/GhidraAnalysisProfile.ts, src/ghidra/GhidraClient.ts, src/ghidra/GhidraTargetSnapshot.ts, src/ghidra/GhidraJavaLaunch.ts, src/ghidra/GhidraLauncher.ts, src/config/providerStartupTimeout.ts, src/ghidra/GhidraClientStartup.ts, src/ghidra/GhidraSessionValues.ts, src/ghidra/GhidraClientWire.ts, bridge/ghidra/ReaGhidraBridge.java, src/ghidra/GhidraProviderClient.ts, src/server/registerEvidenceTools.ts, src/domain/evidence.ts, src/domain/analysisProfile.ts, src/domain/relationshipCoverage.ts; capture/README.md; capture/fixtures/ledger.c; capture/out/00-commands.txt, 00-fixtures.txt, 02-capabilities.json, 05-analyze-arm64-O1.json, 06-function-percent-change.json
