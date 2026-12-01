# 采集中遇到的错误

> 采集中出现了三个错误信封、两个不可用状态码、一次配置拒绝以及两份被拒绝的结论；rea 的每一项错误都遵循相同的五个字段结构。

采集套件记录了三次失败调用，并将每次响应完整保存下来。这三次均来自 rea 自身的错误投影（error projection），其中两次出自 CLI，一次出自 MCP 服务端。另有一些文件记录了并非错误信封的状态码，包括未安装的提供方、需要人工干预的配置计划，以及没有得出结论的对比结果。本节汇总了所有这些情况及其共同遵循的 Schema。

## 三个错误信封 {#s-ref-errors-the-three-error-envelopes}

在 macOS 上对 Mach-O 文件运行 `inspect-binary-layout` 时，CLI 将错误信封打印到标准输出并以状态码 1 退出：

```listing
title: CLI 返回的 capability_unavailable 错误
source: capture/out/04-inspect-binary-layout.json
lang: json
note: 未做任何删节。退出状态码 1 记录在[命令记录](manuals/reverse-engineering-101/capture/out/00-commands.txt)中。
---
{
  "code": "capability_unavailable",
  "category": "unsupported_provider",
  "message": "The initial real-verified pwntools artifact profile supports Linux x64 only.",
  "retryable": false,
  "remediation": {
    "action": "The initial real-verified pwntools artifact profile supports Linux x64 only."
  },
  "details": {
    "provider_id": "pwntools-elf",
    "operation": "inspect_binary_layout",
    "reason": "The initial real-verified pwntools artifact profile supports Linux x64 only."
  }
}
```

在 MCP 通道上，同样的错误投影以文本形式传输。失败的 `tools/call` 会返回 `isError: true`，并在 `content[0].text` 中以 JSON 字符串承载 `{ "error":... }` 对象，且不带 `structuredContent`，因为对外公布的输出 Schema 仅描述成功响应 {{mcp Tool results}}。采集套件将该文本解码为 `decoded_text` 并附在原始响应旁：

```listing
title: 查询不存在的过程时返回 invalid_request
source: capture/out/10-mcp-13-analyze-function-missing.json
lang: json
note: 请求与原始响应已省略，details.diagnostics 中的大部分字段也已省略。原始响应中以单个 JSON 字符串保存同一对象；被省略的诊断信息包含 Ghidra 运行 ID、桥接端点、启动输出以及远端失败消息。
---
  "decoded_text": {
    "error": {
      "code": "invalid_request",
      "category": "invalid_input",
      "message": "Analysis input is invalid. Check the arguments and try again.",
      "retryable": true,
      "remediation": {
        "action": "Correct the listed arguments and retry."
      },
      "details": {
        "operation": "analyze_function",
        "issues": [
          {
            "path": [],
            "reason": "invalid_value",
            "message": "Unknown Ghidra procedure name or address: _nothing"
          }
        ],
        "diagnostics": {
          …
          "configured_jvm_max_heap": "2G",
          …
          "output_incomplete": false,
          …
          "failure_output": {
            …
            "complete": true
          },
          …
          "remote_code": "not_found",
          …
```

桥接层抛出了 `not_found` 错误，并将具体原因放在 `issues[0].message` 中；rea 随后把远端的 `not_found` 映射为错误码为 `invalid_request` 的 `AnalysisInputError`。服务端日志将这次失败记录了两次，一次在桥接层，一次在服务端层，日志级别均为 40（[采集记录](manuals/reverse-engineering-101/capture/out/10-mcp-server.log)）。

借助诊断信息（diagnostics），你可以判断 Ghidra 一侧是否能解释失败原因。`configured_jvm_max_heap` 表示 rea 分配给 JVM 的堆内存，当既未设置 `GHIDRA_HEADLESS_MAXMEM` 也未设置 `GHIDRA_MAXMEM` 时为 `2G`。`failure_output` 保存失败请求期间 Ghidra 写入的标准输出和标准错误（此处为空），`complete: true` 表示没有丢失任何输出；`output_incomplete: false` 则对整个进程输出作出同样声明。若输出为空且附带远端错误码，说明问题出在你的输入参数，而非分析引擎。

在将记录读入会话之前，CLI 拒绝了一个由 rea 6.5.0 写出的证据包：

```listing
title: 旧版证据包触发 evidence_integrity_mismatch
source: capture/out/13-evidence-import-rea-6.5.0.json
lang: json
note: 仅截取信封头部。remediation 字段重复了 message 内容，details 字段已省略。
---
{
  "error": "Analysis failed",
  "code": "evidence_integrity_mismatch",
  "category": "integrity_mismatch",
  "message": "Evidence bundle does not match the bundle schema at records.3.evidence_id: Evidence semantic identifier does not match its record. Supply an unmodified bundle written by export_evidence_bundle or rea evidence-export.",
  "retryable": false,
…
```

这个证据包并未被篡改，只是 ID 计算规则发生了变化：现在即使 `relationship_coverage` 为 `null`，也必须纳入哈希计算。记录 0 到 2 是带有 coverage 对象的 `analyze_function` 档案；记录 3 是一条带有 `null` 覆盖率的 `list_procedures` 记录，因此它的 ID 第一个校验失败（[R.2](#s-ref-evidence-fields)）。CLI 随后以状态码 1 退出。已保存的旧版 Evidence 不会自动迁移，请使用当前运行的版本重新生成。

如果调用服务端根本没有的工具，请求甚至不会进入 rea 的错误投影。MCP SDK 会直接回复 JSON-RPC 错误 `-32602` 与消息 `Tool <name> not found`，而不返回工具结果。6.7.0 采集中未包含此类调用。

拼错 CLI 命令时会触发解析器错误信封 `COMMAND_NOT_FOUND`，其中带有一个给出最接近命令建议的 `cta` 对象。`analysisErrorProjectionSchema` 并未定义这两类返回。因此，读取 rea 错误的脚本在读取 `category` 之前，应先为拼写错误或缺失命令准备好分支处理。6.7.0 采集中同样未包含此类调用。

## 非错误状态码 {#s-ref-errors-codes-that-are-not-errors}

`rea capabilities` 会为每个提供方列出一个 `availability` 对象。采集宿主机上有三个提供方未安装，它们通过状态码说明原因，而不会导致整条命令失败：

```listing
title: 两个不可用的提供方
source: capture/out/02-capabilities.json
lang: json
note: 展示 hopper 与 ida 的可用性对象。各自后方的诊断字段已省略，kuna 对象也已省略（它的状态码与 ida 相同）。
---
      "availability": {
        "status": "unavailable",
        "code": "executable_missing",
        "reason": "Hopper launcher is missing or not executable: /Applications/Hopper Disassembler.app/Contents/MacOS/hopper",
…
      "availability": {
        "status": "unavailable",
        "code": "not_configured",
        "reason": "Set REA_IDA_MCP_CONFIG to an upstream IDA MCP JSON registration; see docs/ida-provider.md.",
```

对带有注释的 Claude Code 配置文件执行 `rea setup` 时，命令返回 `status: "needs_human"` 并以状态码 1 退出（[采集记录](manuals/reverse-engineering-101/capture/out/18-setup-claude-jsonc.json)、[第 8.1 节](#s-the-rea-mcp-server)）。它未规划任何修改动作，并将注册状态报告为 `invalid`。这属于 setup 结果而非错误信封，因此脚本应当读取 `status` 和 `remediation`，而不是 `code`。

采集中还有两项结果在拒绝得出结论的同时以状态码 0 退出。`rea compare` 对比两个证据包时返回 `status: "unknown"`，并附带十条未决记录（[采集记录](manuals/reverse-engineering-101/capture/out/14-compare-bundles.json)、[第 5.5 节](#s-compare-and-compare-functions)）——因为没有任何记录同时属于两个证据包，且证据包本身不携带完备性标记。`verify_reconstruction` 返回 `status: "fail"` 并附带两条失败的验证声明（[采集记录](manuals/reverse-engineering-101/capture/out/10-mcp-22-verify-reconstruction.json)、[第 7.1 节](#s-verify-reconstruction)）。两者都不是错误信封，而是表明“问题尚无定论”或“声明不成立”的业务结果。若脚本把非零退出码当作唯一的失败信号，就会漏判这两种情况。

## 所有 rea 错误的统一结构 {#s-ref-errors-the-shape-every-rea-error-has}

| 字段 | 含义 |
| --- | --- |
| `code` | 判别字段，取值见下文列出的 20 个错误码 |
| `category` | 十种分类之一：`invalid_input`、`unsupported_provider`、`unsupported_target`、`integrity_mismatch`、`truncated`、`cancelled`、`timeout`、`resource_constraint`、`unavailable`、`execution_failure` |
| `message` | 面向人类读者的一句平实说明，已剥离提供方名称与内部原因 |
| `retryable` | 对 `artifact_changed`、`invalid_request`、`provider_timeout`、`cancelled`、`revision_conflict` 与 `provider_unavailable` 为 true；对提供方标记为可重试的 `capability_unavailable` 为 true；对标记为可重试或未作标记但与容量相关的 `resource_constraint` 也为 true |
| `remediation.action` | 说明下一步该如何处理的一句话 |
| `details` | 可选字段：通用错误码下为自由 JSON；`artifact_integrity_mismatch` 下为固定包含 `logical_path`、`declared_sha256`、`calculated_sha256` 与 `unpacked` 的对象 |

这 20 个错误码分别是：`invalid_request`、`access_denied`、`artifact_changed`、`unreadable_output`、`capability_unavailable`、`unsupported_target`、`provider_unavailable`、`provider_timeout`、`resource_constraint`、`cancelled`、`artifact_integrity_mismatch`、`artifact_operation_failed`、`evidence_integrity_mismatch`、`truncated`、`process_capture_failed`、`cleanup_incomplete`、`revision_conflict`、`configuration_invalid`、`target_unavailable` 和 `execution_failure`。每个内部错误类都一一对应一个错误码：`AnalysisInputError` 映射到 `invalid_request`，`AnalysisCapabilityUnavailableError` 映射到 `capability_unavailable`，`AnalysisTimeoutError` 映射到 `provider_timeout`，`ConfigurationError` 映射到 `configuration_invalid`，`NoBinaryOpenError` 映射到 `target_unavailable`，`ProviderAdapterError` 映射到 `execution_failure`。如果某次失败后的清理流程留下了未释放的托管资源，无论底层错误码原本是什么，对外都会统一改为 `cleanup_incomplete`，并在 `details` 中列出残留资源。rea 文档还将同一套联合类型发布为 JSON Schema `error-contract.schema.json`。

针对 Ghidra 提供方，有两个错误码值得特别留意。当由 Ghidra 支持的首次调用超过[第 8.1 节](#s-the-rea-mcp-server)所述的启动超时上限时，就会返回 `provider_timeout`。而在调用 `open_binary` 之前调用任何提供方工具都会返回 `target_unavailable`，并提示 "No app is open. Ask the user which app to investigate, then call open_binary with its local path."。采集中未触发这两种错误，因为套件设置了较长的客户端超时并提前打开了目标程序。

Sources: 本节参考来源：capture/out/04-inspect-binary-layout.json, 10-mcp-13-analyze-function-missing.json, 13-evidence-import-rea-6.5.0.json, 18-setup-claude-jsonc.json, 02-capabilities.json, 14-compare-bundles.json, 10-mcp-22-verify-reconstruction.json, 10-mcp-server.log, 00-commands.txt; rea docs/mcp-contracts.md (Tool results); rea at 27dc42d: src/contracts/errorSchemas.ts, src/domain/analysisErrorProjection.ts, src/domain/analysisErrorPresentation.ts, src/domain/configurationErrors.ts, src/ghidra/GhidraProviderClient.ts, src/ghidra/GhidraDiagnostics.ts, src/ghidra/GhidraClient.ts, src/ghidra/GhidraJavaLaunch.ts, src/domain/evidence.ts, bridge/ghidra/ReaGhidraBridge.java, docs/user-visible-errors.csv, docs/error-contract.schema.json
