# rea、提供器与 Evidence

> rea 将提问方式、会话与 Evidence 记录标准化，并将导入、分析和反编译交给其绑定的引擎（此处为 Ghidra 12.1.4）完成。

你用 `clang -O1` 编译了 `ledger.c`，想知道当 `before` 为 0 时 `percent_change` 的机器码会做什么。你可以在 Ghidra 中打开文件并自行阅读反汇编清单，也可以向 rea 提问，由 rea 代你询问 Ghidra 并返回一条记录，说明它发现了什么以及如何得知。本节将划清这两个程序之间的界限。

读完本节后，你可以说出 rea 在 Ghidra 之上增加了什么、它从不做什么，以及针对单个问题应选用哪种适配器。

## rea 标准化的三件事 {#s-rea-providers-and-evidence-three-things-rea-standardizes}

**Evidence（证据）：** 每次成功分析调用所返回的唯一记录类型。它是一个包含 16 个字段的严格对象，字段依次为 `evidence_id`、`subject`、`provider`、`analysis_profile`、`predicate_type`、`operation`、`parameters`、`raw_result`、`normalized_result`、`confidence`、`authority`、`environment`、`limitations`、`relationship_coverage`、`locations` 和 `evidence_links`。

其 ID 由 `ev_` 加上语义内容的 SHA-256 组成。对同一组字节的相同观察，在任何机器上都会得到相同的 ID。即使 `relationship_coverage` 的值为 `null`，ID 也会将其覆盖在内。因此，旧版 rea 生成的记录可能会在新版校验中失败（[第 5.4 节](#s-evidence-bundles-export-and-import)）。`confidence` 的取值为 `observed`、`derived` 或 `inferred` 之一，而 `authority` 说明支撑该事实的来源类型。

MCP 文档为工具制定了规则：产出 Evidence 的工具会将其完整规范的 Evidence 记录返回两次，一次作为文本，一次作为结构化内容 {{mcp Tool results}}。[第 1.2 节](#s-rea-function-end-to-end) 会逐字段阅读一条记录，[第 5 部分](#p-5) 则会完整介绍该记录结构。

**Provider（提供器）：** 隐藏在统一接口背后的分析引擎。`GhidraProvider implements AnalysisProviderCandidate` 提供了 `identity()`、`capabilities()`、`inspectAvailability()`、`inspectTargetSupport(target)`、`resolveAnalysisProfile(...)` 和 `createClient(...)`。在 6.7.0 版本中，会话支持四个深度提供器——`hopper`、`ghidra`、`ida` 和 `kuna`——以及无需引擎的辅助提供器。本手册仅使用 `ghidra`。Kuna 需要由你自行安装，其已记录的覆盖范围仅限 Linux，捕获所用 Mac 报告其状态为 `not_configured`。

注册表按 ID 对候选者排序，并在不启动引擎的情况下选中其中一个。注册顺序绝不会改变选择结果或调用方看到的内容。一旦绑定，提供器便保持绑定状态：rea 不会在运行时故障后替换为其他提供器 {{mcp Identity and discovery}}。

**Adapter（适配器）：** 调用方接入会话的方式。一次性 CLI 提供 153 个命令和 1 个别名，而 MCP 服务器提供 207 个工具和 6 个提示词。捕获结果的 `server_identity.catalog.counts` 报告了这些数字（[捕获文件](manuals/reverse-engineering-101/capture/out/02-capabilities.json)）。两个适配器共享同一个 `BinarySession`，由其管理 CLI 和 MCP 服务器的唯一活动目标。CLI 名称在单词间使用连字符，MCP 名称则使用 `_`。原生分析族是个例外：`rea function` 调用 `analyze_function`，`rea decompile` 调用 `procedure_pseudo_code`，`rea analyze` 调用 `binary_overview`。

rea 不会替你规划调查方案。维护者在路线图中明确了这一分工（[rea issue 32](https://github.com/morluto/rea/issues/32)）。由智能体选择目标，并根据检查、捕获、跟踪和对比结果来构建调查流程。同一份文档要求工具结果将观察、推断和未知项区分开来。因此，规划权始终留在你或你的智能体手中，而 rea 用一条可供你核验的记录来回答每个问题。

捕获套件在同一文件上同时运行了两种适配器：

```listing
title: 四个一次性命令及其退出状态
source: capture/out/00-commands.txt
lang: text
note: 仅截取前四个命令。每条命令的耗时因每次录制而异已省略，其余命令也已省略。
---
$ rea doctor --provider ghidra --format json --filter-output healthy,environment_healthy,scope,scope_checks
[exit 0] (… s) -> 01-doctor-ghidra.json

$ rea capabilities --format json
[exit 0] (… s) -> 02-capabilities.json

$ rea inspect-artifact fixtures/ledger-arm64-O1 --format json
[exit 0] (… s) -> 03-inspect-artifact.json

$ rea inspect-binary-layout fixtures/ledger-x86_64-O1.o --format json
[exit 1] (… s) -> 04-inspect-binary-layout.json
…
```

前三个命令大约在一秒内完成，因为它们都没有启动 Ghidra。第四个命令失败了，[第 3.2 节](#s-inspect-binary-layout-and-the-load-image) 会解释原因。[图 1.1](#fig-1-1) 将每个名称标注在了界限的对应一侧。

```figure
id: fig-1-1
kind: layers
title: rea 标准化的部分与交给 Ghidra 处理的部分
claim: rea 负责适配器、会话与 Evidence 记录，Ghidra 负责导入、分析与反编译，两者之间每次交互仅传递一行 JSON。
caption: 自上而下阅读各层栈。计数来自 capabilities 与 overview 捕获结果，文件名来自夹具列表，类名来自对应版本标签下的 rea 架构图。
```

## rea 交给 Ghidra 处理的工作 {#s-rea-providers-and-evidence-what-rea-leaves-to-ghidra}

rea 本身没有反汇编器，也没有反编译引擎。对于原生可执行文件，它会在一个新的临时工程上启动 `analyzeHeadless`，并导入该文件的私有副本。它让 Ghidra 运行默认的自动分析，随后通过套接字向其提问。所有回答都出自 Ghidra。

每条 `analyze_function` 记录都在其限制说明中写明，函数档案汇总了 Ghidra 的 FunctionManager、Listing、ReferenceManager、BasicBlockModel 与反编译器所报告的内容（[捕获文件](manuals/reverse-engineering-101/capture/out/06-function-percent-change.json)）。提供器文档也划定了同样的界线：伪代码由 Ghidra 反编译器生成，它和汇编都不是原始源码 {{ghidra Admitted function-analysis semantics}}。

**Bridge（桥接器）：** `ReaGhidraBridge.java`，一个由 `analyzeHeadless` 作为最后一个后置脚本运行的 `GhidraScript`，随后在 Unix 套接字上提供请求服务。每条请求是一行 JSON：`{ id, token, method, params }`，每条回复是 `{ id, ok: true, result }` 或 `{ id, ok: false, error }`。桥接器通过单个 Java `switch` 回答 17 个清单方法和 13 个函数方法。[第 4 部分](#p-4) 将逐一追踪这些方法。

Ghidra 也承担了主要的时间开销。在捕获所用 Mac 上，每个需要 Ghidra 的一次性命令耗时 7 到 9 秒（[捕获目录](manuals/reverse-engineering-101/capture)），其中导入与自动分析占用了大部分时间。在单个 MCP 会话内，第一次 Ghidra 调用耗时 5 到 7 秒（[捕获目录](manuals/reverse-engineering-101/capture)），而此后在同一文件上的每次调用耗时均不足 100 毫秒。

## rea 自行读取的内容 {#s-rea-providers-and-evidence-what-rea-reads-by-itself}

在任何引擎启动之前，rea 会先自行读取文件。它通过 `7f 45 4c 46`、`MZ` 以及四个 Mach-O 魔数来识别 ELF、PE 与 Mach-O，并以 64 KiB 分块对每个目标计算 SHA-256。它识别十种架构：`x86`、`x86_64`、`arm`、`arm64`、`mips`、`6502`、`riscv`、`powerpc`、`m68k` 和 `hexagon`。原始二进制文件（raw binary）没有文件头，因此需由调用方指定其架构。只有原始二进制文件可以使用 `6502` 或大端序 `m68k`，且其入口地址必须与处理器相匹配。

两条命令展示了不依赖 Java 的读取结果。`rea inspect-artifact` 通过提供器 `rea-artifact-graph` 遍历文件，无需 Java 即可在不到一秒内返回一条 Evidence 记录（[捕获文件](manuals/reverse-engineering-101/capture/out/03-inspect-artifact.json)）。在 macOS 上，`rea inspect-macho` 通过 `xcrun` 调用 Xcode 工具，耗时约三秒（[捕获文件](manuals/reverse-engineering-101/capture/out/04-inspect-macho.json)）。[第 3 部分](#p-3) 将解析这些记录。

## 原生代码之外的格式 {#s-rea-providers-and-evidence-formats-beyond-native-code}

rea 还有另外三种本手册会涉及的读取器。`inspect-wasm-artifact` 通过 WABT 工具读取 WebAssembly 模块；`inspect-go-binary` 读取 Go 构建信息；原始二进制格式则允许你为没有文件头的文件指定架构和入口地址来打开它。捕获套件在夹具模块上运行了 `inspect-wasm-artifact`，命令以退出码 0 结束（[捕获文件](manuals/reverse-engineering-101/capture/out/16-inspect-wasm-artifact.json)）。[第 6.2 节](#s-inspect-wasm-artifact) 将阅读该记录。

```takeaways
- 向 rea 请求 Evidence 记录，并在有疑问时直接查阅 Ghidra 的原始反汇编清单。
- 单个问题使用 CLI，多轮连续查询使用 MCP 服务器。
- 把 16 个字段视为契约，把 `normalized_result` 中的函数档案视为 Ghidra 的回答。
- 对同一文件上的首次 Ghidra 查询预计耗时 7 到 9 秒，后续查询只需数毫秒。
```

Sources: 本节来源：mcp Tool results, Identity and discovery (rea docs/mcp-contracts.md); ghidra Admitted function-analysis semantics (rea docs/ghidra-provider.md); rea at 27dc42d: src/domain/evidence.ts, src/ghidra/GhidraProvider.ts, src/composition/binary.ts, src/application/binary/AnalysisProviderRegistry.ts, src/application/binary/BinarySession.ts, src/cliCommandNames.ts, src/ghidra/GhidraClient.ts, src/ghidra/GhidraClientWire.ts, src/ghidra/protocol.ts, src/ghidra/GhidraInventoryValues.ts, src/ghidra/GhidraFunctionValues.ts, bridge/ghidra/ReaGhidraBridge.java, src/domain/binaryTarget.ts, src/application/BinaryTargetResolver.ts, src/domain/binaryTargetTypes.ts, src/catalogIdentity.ts, src/go/GoBinaryProvider.ts, src/wasm/WabtArtifactProvider.ts, src/kuna/KunaProvider.ts, docs/architecture.mermaid, docs/roadmap.md; rea issue 32 (roadmap); capture/README.md; capture/out/00-commands.txt, 00-fixtures.txt, 02-capabilities.json, 03-inspect-artifact.json, 04-inspect-macho.json, 05-analyze-arm64-O1.json, 06-function-percent-change.json, 10-mcp-session.txt, 16-inspect-wasm-artifact.json
