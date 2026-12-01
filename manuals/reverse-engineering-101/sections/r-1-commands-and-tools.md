# 本手册使用的命令与工具

> 采集过程运行的每一条 rea 命令与 MCP 工具，包括它回答什么问题、保存其输出的采集文件以及讲解它的章节。

rea 6.7.0 包含 153 条 CLI 命令和 207 个 MCP 工具。`binary_session` 在其目录信息中报告了这两个数量（[采集记录](manuals/reverse-engineering-101/capture/out/10-mcp-04-binary-session.json)）。采集套件实际运行了 17 条单次命令和 13 个工具，外加 `rea mcp` 以及每个会话启动时必须调用的两个 MCP 方法。CLI 名称之间用 `-` 连接单词，MCP 名称之间用 `_` 连接。有三条原生分析命令映射到名称不同的工具：`function` 调用 `analyze_function`，`decompile` 调用 `procedure_pseudo_code`，`analyze` 调用 `binary_overview`。采集时为每条命令都传入了 `--format json`，并在整条记录过大时使用 `--filter-output` 指定键列表（[采集记录](manuals/reverse-engineering-101/capture/out/00-commands.txt)）。

输出参数 `--format`、`--filter-output`、`--token-limit` 与 `--token-offset` 均支持 `--flag=value` 写法，例如 `--format=json` {{cli Output and exit status}}。setup 运行时也对 `--skill=false` 使用了相同写法。

## CLI 命令 {#s-ref-commands-and-tools-cli-commands}

| 命令 | 回答的问题 | 录制输出 | 所在章节 |
|---|---|---|---|
| `rea doctor --provider ghidra` | 提供方及其运行环境是否健康，逐项列出检查结果 | [输出](manuals/reverse-engineering-101/capture/out/01-doctor-ghidra.json) | [2.2](#s-rea-doctor-and-the-ghidra-provider) |
| `rea capabilities` | 分组列出各提供方的操作，并说明每组的可用性、副作用、局限性以及各提供方是否可用 | [输出](manuals/reverse-engineering-101/capture/out/02-capabilities.json) | [2.3](#s-rea-capabilities) |
| `rea inspect-artifact <path>` | 某个文件或软件包的按内容寻址工件图 | [输出](manuals/reverse-engineering-101/capture/out/03-inspect-artifact.json) | [3.1](#s-inspect-artifact) |
| `rea inspect-binary-layout <path>` | 通过 pwntools 配置读取 ELF 的节、符号与重定位信息；仅支持 Linux x64，因此在 macOS 上会以 `capability_unavailable` 失败 | [输出](manuals/reverse-engineering-101/capture/out/04-inspect-binary-layout.json) | [3.2](#s-inspect-binary-layout-and-the-load-image) |
| `rea inspect-macho <path>` | Mach-O 加载命令、段（segment）、节（section）、导入、导出与构建元数据 | [输出](manuals/reverse-engineering-101/capture/out/04-inspect-macho.json) | [3.2](#s-inspect-binary-layout-and-the-load-image) |
| `rea analyze <path> --provider ghidra` | `binary_overview`：目标文档、各段信息以及过程和字符串计数 | [输出](manuals/reverse-engineering-101/capture/out/05-analyze-arm64-O1.json)、[输出](manuals/reverse-engineering-101/capture/out/05-analyze-x86_64-O1.json) | [3.4](#s-analyze-overview) |
| `rea function <path> <name> --provider ghidra` | 单个过程的 `analyze_function` 完整档案（dossier） | [输出目录](manuals/reverse-engineering-101/capture/out) | [4.6](#s-analyze-function-and-pseudocode) |
| `rea decompile <path> <name> --provider ghidra` | 单个过程的 `procedure_pseudo_code` 伪代码 | [输出目录](manuals/reverse-engineering-101/capture/out) | [4.6](#s-analyze-function-and-pseudocode) |
| `rea address-to-file-offset <path> <address> --provider ghidra` | 单个虚拟地址对应的文件偏移 | [输出](manuals/reverse-engineering-101/capture/out/08-address-to-file-offset.json) | [3.3](#s-address-to-file-offset) |
| `rea inspect-evidence-bundle '{"path":..., "detail": "summary"}'` | 不含载荷正文、逐条列出的证据包记录摘要 | [输出目录](manuals/reverse-engineering-101/capture/out) | [5.4](#s-evidence-bundles-export-and-import) |
| `rea evidence-export <bundle> <out>` | 键名已排序的规范化证据包副本 | [输出](manuals/reverse-engineering-101/capture/out/12-evidence-export.json)、[输出](manuals/reverse-engineering-101/capture/out/12-evidence-export.txt) | [5.4](#s-evidence-bundles-export-and-import) |
| `rea evidence-import <bundle>` | 校验证据包中每条记录 ID 与清单，拒绝任何 ID 校验失败的证据包 | [输出](manuals/reverse-engineering-101/capture/out/13-evidence-import.json)、[输出](manuals/reverse-engineering-101/capture/out/13-evidence-import-rea-6.5.0.json) | [5.4](#s-evidence-bundles-export-and-import) |
| `rea compare <left> <right>` | 按记录成员关系与未知项修订版本对比两个证据包 | [输出](manuals/reverse-engineering-101/capture/out/14-compare-bundles.json) | [5.5](#s-compare-and-compare-functions) |
| `rea analyze-javascript-application <dir>` | 在不运行的情况下构建 JavaScript 或 Electron 应用的应用图谱 | [输出](manuals/reverse-engineering-101/capture/out/15-js-app.json)、[输出](manuals/reverse-engineering-101/capture/out/15-js-app-graph.json) | [6.1](#s-analyze-javascript-application) |
| `rea inspect-analysis-view <request.json>` | 已保存记录的摘要或某一分页视图 | [输出](manuals/reverse-engineering-101/capture/out/15-js-app-view-summary.json)、[输出](manuals/reverse-engineering-101/capture/out/15-js-app-view-modules.json) | [6.1](#s-analyze-javascript-application) |
| `rea inspect-wasm-artifact <path>` | 来自 WABT 1.0.42 的单个 WebAssembly 模块校验结果、节以及导入导出接口 | [输出](manuals/reverse-engineering-101/capture/out/16-inspect-wasm-artifact.json) | [6.2](#s-inspect-wasm-artifact) |
| `rea setup --client claude_code --skill=false` | 将 rea 条目写入 Claude Code 配置时的执行计划或写入结果 | [输出](manuals/reverse-engineering-101/capture/out/18-setup-claude-jsonc.json)、[输出](manuals/reverse-engineering-101/capture/out/18-setup-claude-duplicate.json)、[输出](manuals/reverse-engineering-101/capture/out/18-setup-configs.txt) | [8.1](#s-the-rea-mcp-server) |
| `rea mcp` | 通过 stdio 启动的 MCP 服务端 | [输出目录](manuals/reverse-engineering-101/capture/out)、[输出](manuals/reverse-engineering-101/capture/out/10-mcp-server.log) | [8.1](#s-the-rea-mcp-server) |

CLI 文档对退出状态作了明确说明 {{cli Output and exit status}}：操作完成时返回 `0`（允许存在部分证据或未决问题）；无法完成时返回 `1`；若进程被信号 `N` 终止则返回 `128 + N`。采集中有三条命令返回了 `1`：针对 Mach-O 文件运行 `inspect-binary-layout`、导入来自 rea 6.5.0 的证据包时的 `evidence-import`，以及一次 setup 演练（dry run）。显式传入 `--provider` 的优先级高于 `REA_ANALYSIS_PROVIDER`；若两者均未设置，rea 会选用唯一支持该目标的可用提供方 {{cli Choose a provider}}。

## MCP 方法与工具 {#s-ref-commands-and-tools-mcp-methods-and-tools}

| 名称 | 回答的问题 | 注解提示（Hints） | 对应 CLI 命令 | 录制输出 | 所在章节 |
|---|---|---|---|---|---|
| `initialize` | 协商后的协议版本、服务端能力、`serverInfo` 与指令字符串 | method | | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-01-initialize.json) | [8.1](#s-the-rea-mcp-server) |
| `tools/list` | 全部 207 个工具的 Schema 与注解信息 | method | | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-02-tools-list.json) | [8.1](#s-the-rea-mcp-server) |
| `open_binary` | 已打开的目标信息：路径、格式、类别、SHA-256、架构，并绑定但尚未启动提供方 | open world | none | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-03-open-binary-O1.json)、[输出](manuals/reverse-engineering-101/capture/out/10-mcp-16-open-binary-O2.json) | [4.1](#s-open-binary-and-the-headless-bridge) |
| `binary_session` | 当前目标、提供方绑定、运行 ID、工具可用性、客户端特性与服务端身份 | open world | none | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-04-binary-session.json) | [8.1](#s-the-rea-mcp-server) |
| `list_procedures` | 每个已分析过程的地址与名称，附带 thunk 与外部符号标志 | | none | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-05-list-procedures.json) | [4.2](#s-list-procedures-and-function-bodies) |
| `procedure_assembly` | 单个过程的完整汇编文本（以单一字符串返回） | | none | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-06-procedure-assembly-grade.json) | [4.3](#s-procedure-assembly) |
| `xrefs` | 引用某一指定地址的所有源地址 | | `rea xrefs` | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-07-xrefs-grade.json) | [4.4](#s-xrefs-and-the-jump-table) |
| `list_strings` | 每个已定义字符串及其编码、终止符与字节长度 | | none | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-08-list-strings.json) | [4.5](#s-list-strings) |
| `analyze_function` | 单个过程的完整档案（dossier） | | `rea function` | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-09-analyze-function-percent-change-O1.json)、[输出](manuals/reverse-engineering-101/capture/out/10-mcp-10-analyze-function-grade-O1.json)、[输出](manuals/reverse-engineering-101/capture/out/10-mcp-11-analyze-function-total-O1.json)、[输出](manuals/reverse-engineering-101/capture/out/10-mcp-12-analyze-function-grade-label-O1.json)、[输出](manuals/reverse-engineering-101/capture/out/10-mcp-13-analyze-function-missing.json)、[输出](manuals/reverse-engineering-101/capture/out/10-mcp-17-analyze-function-percent-change-O2.json)、[输出](manuals/reverse-engineering-101/capture/out/10-mcp-18-analyze-function-total-O2.json) | [4.6](#s-analyze-function-and-pseudocode) |
| `export_evidence_bundle` | 所写出证据包的路径、字节数、记录数与未知项数 | destructive | none | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-14-export-evidence-bundle-O1.json)、[输出](manuals/reverse-engineering-101/capture/out/10-mcp-19-export-evidence-bundle-O2.json) | [5.4](#s-evidence-bundles-export-and-import) |
| `import_evidence_bundle` | 已导入的记录及新的总记录数 | | none | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-23-import-evidence-bundle-O1.json) | [5.4](#s-evidence-bundles-export-and-import) |
| `compare_functions` | 从八个维度对比两份函数档案 | | none | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-20-compare-functions-percent-change.json)、[输出](manuals/reverse-engineering-101/capture/out/10-mcp-21-compare-functions-total.json) | [5.5](#s-compare-and-compare-functions) |
| `verify_reconstruction` | 为每条声明的验证项返回 pass、fail 或 unknown | | none | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-22-verify-reconstruction.json) | [7.1](#s-verify-reconstruction) |
| `close_binary` | 在销毁提供方进程与临时项目后返回 `null` | destructive, not idempotent | none | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-15-close-binary-O1.json)、[输出](manuals/reverse-engineering-101/capture/out/10-mcp-25-close-binary-O2.json) | [4.1](#s-open-binary-and-the-headless-bridge) |
| `inspect_wasm_artifact` | 将单个 WebAssembly 模块的 WABT 校验、节及接口信息作为 Evidence 返回 | open world | `rea inspect-wasm-artifact` | [输出](manuals/reverse-engineering-101/capture/out/10-mcp-24-inspect-wasm-artifact.json) | [6.2](#s-inspect-wasm-artifact) |

注解提示列（Hints）读取自 `tools/list` 中每个工具的四项注解：`readOnlyHint`、`destructiveHint`、`idempotentHint` 与 `openWorldHint`。空白单元格表示只读为 false、破坏性为 false、幂等为 true 且开放世界为 false，这也是大多数分析工具的默认形态。CLI 命令列中的“none”表示该工具属于那 65 个没有对应 CLI 命令的 MCP 工具之一。

## 采集套件设置的环境变量 {#s-ref-commands-and-tools-environment-variables-the-capture-set}

| 变量 | 在 6.7.0 中的作用 | 文档来源 |
|---|---|---|
| `GHIDRA_INSTALL_DIR` | Ghidra 安装目录，必须为绝对路径 | {{install Ghidra}} |
| `JAVA_HOME` | JDK 安装目录，必须为绝对路径 | {{install Ghidra}} |
| `REA_GHIDRA_STARTUP_TIMEOUT_MS` | 启动超时上限，默认 330,000 ms | {{mcp Ghidra first-query deadlines and recovery}} |
| `REA_ANALYSIS_PROVIDER` | 常驻默认提供方选择，可被 `--provider` 和 `provider_id` 覆盖 | {{cli Choose a provider}} |
| `REA_MCP_INPUT_SCHEMA_PROFILE` | 设为 `compact` 时可将所有对外公布的输入 Schema 控制在 13,312 字节以内 | {{mcp Compact input schema profile}} |
| `REA_MCP_MAX_RESPONSE_BYTES` | 单次响应体积上限，至少为 10,485,760，在启动时读取 | {{mcp Tool results}} |
| `REA_WABT_BIN_DIRECTORY` | 存放 WABT 1.0.42 的 `wasm-validate`、`wasm-objdump` 与 `wasm2wat` 的绝对路径目录 | rea docs/wasm-artifacts.md, Offline WebAssembly artifacts |
| `HOME` 与 `CLAUDE_CONFIG_DIR` | 仅在 setup 运行时设为私有工作目录，使 setup 只发现并修改复制出来的测试配置文件 | {{install Limit REA to one project or agent profile}} |

采集套件还从每个 rea 进程的环境变量中移除了 `PWD` 和 `JAVA_TOOL_OPTIONS`（[采集说明](manuals/reverse-engineering-101/capture/README.md)），以确保记录中的路径和 Java 启动参数在不同次运行之间保持完全一致。

采集套件没有设置 `REA_KUNA_COMMAND`（由用户提供的 `kuna` 可执行文件绝对路径）。未设置时，Kuna 提供方会报告 `not_configured`（[第 2.3 节](#s-rea-capabilities)）。

Sources: 本节参考来源：capture/out/00-commands.txt, 02-capabilities.json, 13-evidence-import-rea-6.5.0.json, 18-setup-claude-jsonc.json, 18-setup-claude-duplicate.json, 10-mcp-session.txt, 10-mcp-02-tools-list.json, 10-mcp-04-binary-session.json, 04-inspect-binary-layout.json, 16-inspect-wasm-artifact.json, 10-mcp-24-inspect-wasm-artifact.json, 00-versions.txt; capture/README.md; rea docs/cli.md (Native analysis, Choose a provider, Import, export and compare Evidence, Output and exit status), docs/installation.md (Limit REA to one project or agent profile), docs/kuna-provider.md, docs/mcp-contracts.md (Compact input schema profile, Tool results), docs/wasm-artifacts.md (Offline WebAssembly artifacts); rea at 27dc42d: src/cliCommandNames.ts, src/config/environment.ts, src/config/providerStartupTimeout.ts, src/contracts/toolEffects.ts, src/contracts/wasm/wasmToolContracts.ts
