# open_binary 与无头桥接器

> open_binary 将一个目标绑定到一个提供器而无需导入 Ghidra，而首次由 Ghidra 支持的调用才会承担无头导入、自动分析与私有套接字的开销。

你的智能体通过 MCP 在不到两秒内打开了 `ledger-arm64-O1`，随后却在 `list_procedures` 上等待了好几秒。这并非异常。打开目标的调用并没有把文件导入 Ghidra；真正执行导入的是第一个问题，而此后的每一个问题都在毫秒级返回。

读完本节后，你可以读懂会话的服务端日志，说出首次查询启动的进程名称，并能预判哪些调用会耗时较长。

## open_binary {#s-open-binary-and-the-headless-bridge-open-binary}

```listing
title: open_binary 的请求与响应
source: capture/out/10-mcp-03-open-binary-O1.json
lang: json
note: 请求与结果。结果的文本副本已被捕获套件省略。
---
"method": "tools/call",
"params": {
  "name": "open_binary",
  "arguments": {
    "path": "$CAPTURE/fixtures/ledger-arm64-O1",
    "provider_id": "ghidra"
  }
}
…
"structuredContent": {
  "result": {
    "path": "$CAPTURE/fixtures/ledger-arm64-O1",
    "format": "mach-o",
    "kind": "executable",
    "sha256": "01b5d08b…",
    "architecture": "arm64"
  }
}
```

处理程序用路径和提供器 ID 调用 `session.open`，随后返回五个字段：`path`、`format`、`kind`、`sha256` 和 `architecture`。为了填充这些字段，rea 会读取魔数字节：ELF 为 `7f 45 4c 46`，DOS 与 PE 为 `MZ`，Mach-O 为四种魔数之一；并以 64 KiB 分块计算整个文件的哈希。没有文件头的文件需要显式指定 `format`。使用 `format: "raw-binary"` 时还必须给出 `architecture` 和 `entry_point`，返回结果也会附带 `entry_point`。rea 在此处会拒绝 WebAssembly 模块，并引导改用 `inspect_wasm_artifact`。对于其他所有目标，rea 会选中你请求的提供器，由 `binary_session` 记录该绑定。

选择过程会等待提供器的就绪检查完成。在捕获所用 Mac 上，服务端日志显示第一次 `open_binary` 耗时约 1.6 秒，第二次耗时约 0.4 秒。设计文档允许这种等待：就绪检查可以等待它所负责的命令完成。6.5.0 版本完成同样两次调用分别耗时 36 毫秒和 1 毫秒。无论哪个版本，都不会在这一步导入目标文件。

```listing
title: binary_session 报告的绑定状态
source: capture/out/10-mcp-04-binary-session.json
lang: json
note: 仅保留提供器绑定与服务器标识。能力列表、候选者与工具可用性列表已省略。
---
"open": true,
…
"analysis_provider_binding": {
  "provider": {
    "id": "ghidra",
    "name": "Ghidra",
    "version": "12.1.4"
  },
  "selection_source": "request",
  "analysis_profile": {
    …
    "digest": "3fc72c9b…"
  }
},
…
"server_identity": {
  "package": {
    "name": "rea-agents",
    "version": "6.7.0",
    …
  },
  …
  "sdk": {
    "server": "2.3.1",
    …
  },
  "negotiated_protocol_version": "2025-06-18",
  …
```

`selection_source: "request"` 表示智能体主动选择了 Ghidra。此处的配置文件摘要与该目标后续每一条 Ghidra 记录所携带的完全相同。文档用一句话说明了打开调用的边界：

```rule
label: open_binary 不做的事
source: mcp §Ghidra first-query deadlines and recovery
---
`open_binary` 负责选定目标并绑定提供器，但并不证明 Ghidra 已完成对该目标的导入。
```

## 首次由 Ghidra 支持的调用 {#s-open-binary-and-the-headless-bridge-the-first-ghidra-backed-call}

```listing
title: 会话索引中的六次调用
source: capture/out/10-mcp-session.txt
lang: text
note: 索引的第 03 至 08 行。括号中的耗时由捕获客户端在每次调用外围测量，每次运行都会变化，此处已省略。
---
03  tools/call open_binary              ok     -> 10-mcp-03-open-binary-O1.json  (…)
04  tools/call binary_session           ok     -> 10-mcp-04-binary-session.json  (…)
05  tools/call list_procedures          ok     -> 10-mcp-05-list-procedures.json  (…)
06  tools/call procedure_assembly       ok     -> 10-mcp-06-procedure-assembly-grade.json  (…)
07  tools/call xrefs                    ok     -> 10-mcp-07-xrefs-grade.json  (…)
08  tools/call list_strings             ok     -> 10-mcp-08-list-strings.json  (…)
```

```listing
title: 服务端日志中的同一批调用
source: capture/out/10-mcp-server.log
lang: jsonl
note: rea mcp 标准错误输出的前五行。durationMs 在服务器内部测量。time 与 durationMs 每次运行都会变化，此处已省略。
---
{"level":30,"time":…,"application":"rea","mode":"mcp","layer":"server","tool":"open_binary","durationMs":…,"status":"ok","msg":"MCP tool execution completed"}
{"level":30,"time":…,"application":"rea","mode":"mcp","layer":"server","tool":"list_procedures","durationMs":…,"status":"ok","msg":"MCP tool execution completed"}
{"level":30,"time":…,"application":"rea","mode":"mcp","layer":"server","tool":"procedure_assembly","durationMs":…,"status":"ok","msg":"MCP tool execution completed"}
{"level":30,"time":…,"application":"rea","mode":"mcp","layer":"server","tool":"xrefs","durationMs":…,"status":"ok","msg":"MCP tool execution completed"}
{"level":30,"time":…,"application":"rea","mode":"mcp","layer":"server","tool":"list_strings","durationMs":…,"status":"ok","msg":"MCP tool execution completed"}
```

捕获套件的 README 记录了这一规律：`open_binary` 之后的首次 Ghidra 调用耗时 5 到 7 秒，而在同一目标上的每一次后续调用耗时均不到 100 毫秒。差别就在于 Ghidra 的启动过程。`GhidraClient.callTool` 在将任何请求入队前都会等待 `start()` 完成，因此首次调用需要承担 `#startWithin` 中的整套流程：

1. 在会话根目录下创建一个名为 `rea-ghidra-` 加随机后缀的私有运行时根目录。
2. 分配通信端点——在 macOS 和 Linux 上为一个 Unix 套接字。
3. 将目标文件复制到该目录下并命名为 `target-01b5d08b08fb.bin`，边复制边计算哈希，若摘要不匹配则拒绝继续。
4. 生成一个 32 字节的随机令牌（token）和一次运行 ID（run id）。
5. 写入 `session.json`，其中包含 `transport`、`endpoint_path`、`token`、`run_id`、`target_sha256`、`provider_version` 和 `profile_digest`。
6. 启动 Java，并等待桥接器接受连接。

**Headless import（无头导入）：** 不打开图形界面窗口的 Ghidra 运行方式，将单个文件导入工程并运行默认分析器。在 macOS 和 Linux 上，rea 不会直接运行 `analyzeHeadless` Shell 脚本，而是向 Ghidra 的 `LaunchSupport.jar` 查询环境变量和 JVM 参数，然后亲自启动 `java`。除非设置了 `GHIDRA_HEADLESS_MAXMEM` 或 `GHIDRA_MAXMEM`，否则堆内存默认为 `-Xmx2G`。命令会附加 `-Djava.awt.headless=true`，并指定主类为 `ghidra.Ghidra` 搭配 `ghidra.app.util.headless.AnalyzeHeadless`。

安装文档解释了直接启动 Java 的原因：在 Apple 平台上，Shell 包装脚本会对所有权检查隐藏真实的进程环境；若保留包装脚本，rea 就无法在启动阶段安全地取消整个进程组 {{install §Ghidra}}。

无头模式参数按固定顺序传入：

- 工程根目录与工程名称 `rea-project`
- `-import` 及复制后的目标文件路径
- `-readOnly` 与 `-deleteProject`
- 指向运行时根目录的 `-log` 和 `-scriptlog`，以及指向桥接脚本目录的 `-scriptPath`
- `-postScript ReaGhidraNoReturnFix.java`
- `-postScript ReaGhidraBridge.java` 及其参数 `session.json` 路径（位于最后）

某些目标与设置需要附加更多参数：原始二进制、DOS 文件或语言覆盖会增加加载器与处理器参数；种子或禁用的分析器会增加前置脚本。本手册中的夹具均不需要这些额外参数。

```figure
id: fig-4-1
kind: sequence
title: 通过 MCP 执行一次打开与三次查询
claim: 打开调用在完成就绪检查后即刻返回且不做导入，首个查询会等待数秒以完成无头导入，而随后的查询在 100 毫秒内完成。
caption: 时间自上而下流逝。实线箭头表示调用，虚线箭头表示回复。紫色泳道分别是 rea 的 Ghidra 客户端与 analyzeHeadless 内部的 Java 桥接器，耗时范围出自套件说明。取自 capture/out/10-mcp-server.log 与 10-mcp-session.txt。
```

## Java 侧的桥接器 {#s-open-binary-and-the-headless-bridge-the-bridge-on-the-java-side}

`ReaGhidraBridge.java` 是在导入和分析器执行完毕后运行的 Ghidra 脚本。它的 `run()` 方法会读取 `session.json` 并立即将其删除，接着检查是否已成功导入程序。它会校验 Ghidra 版本是否等于 `provider_version`，并以恒定时间比较程序自身的 SHA-256 与 `target_sha256`。随后它结束脚本事务、初始化反编译器并开始提供服务。在 Unix 套接字上，它会绑定路径、将权限设为 `rw-------`，并接受单个客户端连接。

每次请求是一行 JSON：`{ id, token, method, params }`。每次回复是 `{ id, ok: true, result }` 或 `{ id, ok: false, error: { code, message } }`，rea 使用严格模式校验响应。`list_procedures` 是在握手 `ping` 之后通过该套接字发送的第 2 号请求，Java 侧只用了几毫秒；前面消耗的数秒全都花在导入与分析器运行上。

```figure
id: fig-4-2
kind: tree
title: 单次会话的私有运行时根目录
claim: 每次会话拥有一个独立目录，内含临时工程、带哈希的目标副本、描述符、套接字与日志，并在 close_binary 时被删除。
caption: 自顶向下阅读。每一项列出了文件或目录名称以及写入它的组件。结构取自 rea 6.7.0 的 src/ghidra/GhidraLauncher.ts 与 src/ghidra/GhidraClient.ts，文档名称取自 capture/out/05-analyze-arm64-O1.json。
```

## 超时期限与关闭会话 {#s-open-binary-and-the-headless-bridge-deadlines-and-the-close}

rea 为启动流程预留 330,000 ms，可通过 `REA_GHIDRA_STARTUP_TIMEOUT_MS` 调整。在捕获所用 Mac 上，启动耗时 5 到 7 秒，真正需要留意的是客户端的超时限制。固定版本的客户端 SDK 2.3.1 默认只等待 60,000 ms，因此它可能会在 REA 自己的启动期限到达之前就主动取消请求 {{mcp §Ghidra first-query deadlines and recovery}}。

文档记录的冷启动耗时在 Linux 夹具上约为 64 秒，在 Windows 上约为 163 秒。请根据你自己在目标机器上实测的首次运行耗时来设置客户端超时期限。

`close_binary` 在日志中只需不到一秒。客户端向桥接器发送 `shutdown`（限时 10 秒），桥接器释放反编译器，`-deleteProject` 删除临时工程。随后在 `ledger-arm64-O2` 上执行的下一次 `open_binary` 耗时约 0.4 秒，但它的首次 `analyze_function` 依然耗时数秒，因为每个新的提供器会话都会把目标重新导入一个新的临时工程 {{mcp §Ghidra first-query deadlines and recovery}}。

```takeaways
- 预期 `open_binary` 之后的第一次 Ghidra 调用耗时数秒，其余调用耗时数毫秒。
- 根据你本机实测的冷启动时间来设置 MCP 客户端超时期限。
- 在调用 `close_binary` 之前提出你所有的问题，因为关闭后工程即被删除。
- 阅读服务端日志中的 `durationMs`，将 rea 的开销与 Ghidra 的开销区分开来。
```

Sources: 本节来源：capture/out/10-mcp-03-open-binary-O1.json, capture/out/10-mcp-04-binary-session.json, capture/out/10-mcp-session.txt, capture/out/10-mcp-server.log, capture/out/05-analyze-arm64-O1.json, capture/README.md; rea 6.7.0 at 27dc42d: src/server/registerSessionTools.ts, src/contracts/sessionLifecycleInputs.ts, src/domain/binaryTarget.ts, src/application/BinaryTargetResolver.ts, src/ghidra/GhidraClient.ts, src/ghidra/GhidraTransport.ts, src/ghidra/GhidraTargetSnapshot.ts, src/ghidra/GhidraLauncher.ts, src/ghidra/GhidraJavaLaunch.ts, src/ghidra/GhidraClientWire.ts, src/ghidra/protocol.ts, src/config/providerStartupTimeout.ts, src/application/binary/AnalysisProviderRegistry.ts, bridge/ghidra/ReaGhidraBridge.java; rea docs/mcp-contracts.md, rea docs/installation.md, rea docs/tool-design.md; the 6.5.0 recording of capture/out/10-mcp-server.log in commit 99d70723c of this repository
