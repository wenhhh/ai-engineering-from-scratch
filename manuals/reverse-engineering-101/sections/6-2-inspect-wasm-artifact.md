# inspect-wasm-artifact 与 WABT 提供方

> rea 6.7.0 会对模块的私有副本运行三个 WABT 1.0.42 程序，并返回一条包含分段、带类型接口以及解码 WAT 的已观测 Evidence 记录。

你手工编写了与 `ledger.c` 具有相同四个函数的 `capture/fixtures/wasm/ledger.wat`，并使用 `wat2wasm` 将其汇编为 `ledger.wasm`。随后你要求 rea 6.7.0 在 CLI 和 MCP 上检查该模块，两个入口点返回了完全相同的 Evidence 记录。学完本节后，你将能配置 WABT 提供方、读懂该记录，并准确说出这条记录不能证明什么。

## 环境配置 {#s-inspect-wasm-artifact-setup}

WebAssembly 不属于原生目标。对其调用 `open_binary` 会返回 `target_unavailable` 及约束 `wasm_requires_static_inspection`，错误信息还会指明应当改用 `inspect_wasm_artifact`。该工具需要你自行安装三个 WABT 程序：将 `REA_WABT_BIN_DIRECTORY` 设置为包含 `wasm-validate`、`wasm-objdump` 和 `wasm2wat` 的绝对路径目录。只有当该环境变量为绝对路径时工具才可用，且 `binary_session` 会报告其可用状态。

```listing
title: 版本记录中的 WABT 部分
source: capture/out/00-versions.txt
lang: text
note: 第四个程序 wat2wasm 用于构建测试样本，rea 不会运行它。
---
REA_WABT_BIN_DIRECTORY=/opt/homebrew/bin
$ /opt/homebrew/bin/wasm-validate --version
1.0.42
[exit 0]
$ /opt/homebrew/bin/wasm-objdump --version
1.0.42
[exit 0]
$ /opt/homebrew/bin/wasm2wat --version
1.0.42
[exit 0]
```

## 命令与记录 {#s-inspect-wasm-artifact-the-command-and-the-record}

CLI 命令是 `rea inspect-wasm-artifact PATH`。在捕获中，它耗时约两秒并以退出码 0 结束，输出了一条 Evidence 记录。

```listing
title: CLI 调用命令
source: capture/out/00-commands.txt
lang: text
note: 省略了耗时，因为每次录制的用时都会变化。
---
$ rea inspect-wasm-artifact fixtures/wasm/ledger.wasm --format json
[exit 0] (… s) -> 16-inspect-wasm-artifact.json
```

```listing
title: inspect_wasm_artifact 记录的头部
source: capture/out/16-inspect-wasm-artifact.json
lang: json
note: id 与摘要均截取至前八个字符，紧随其后的是 normalized_result。
---
{
  "evidence_id": "ev_3a09e4b0…",
  "subject": {
    "name": "ledger.wasm",
    "digest": {
      "sha256": "699f6ff7…"
    },
    "local_path": "$CAPTURE/fixtures/wasm/ledger.wasm",
    "format": "file",
    "architecture": null
  },
  "provider": {
    "id": "wabt-artifact",
    "name": "REA WABT artifact adapter",
    "version": "wabt@1.0.42"
  },
  "analysis_profile": null,
  "predicate_type": "rea.analysis",
  "operation": "inspect_wasm_artifact",
  "parameters": {
    "path": "$CAPTURE/fixtures/wasm/ledger.wasm",
    "glue_paths": [],
    "candidate_paths": []
  },
```

目标对象的格式为 `file`，架构为 `null`，因为此处不适用任何原生格式。提供方版本标明了 WABT 发行版。该记录为 `observed`，权威性为 `shipped-artifact`，因为磁盘上的字节就是分析来源。两个空数组是可选输入：`glue_paths` 用于指定包含 `.wasm` 字符串字面量的 JavaScript 文件，rea 会将其链接到候选模块；`candidate_paths` 则指定这些候选模块的路径。

## rea 实际运行了什么 {#s-inspect-wasm-artifact-what-rea-ran}

rea 会将模块以只读 `module.wasm` 的形式复制到私有工作区中，随后运行 `REA_WABT_BIN_DIRECTORY` 指定目录下的三个程序。每个程序都必须准确输出 `1.0.42` 作为版本号，只要有一个不符，rea 就不会运行它。`tool_profile` 记录了实际运行的命令详情。

```listing
title: 工具配置中的第一条命令
source: capture/out/16-inspect-wasm-artifact.json
lang: json
note: 省略了源码提交、摘要以及 wasm-objdump 和 wasm2wat 的条目（它们分别使用 -h -x 和 --enable-all 参数）。
---
"tool_profile": {
  "source": "https://github.com/WebAssembly/wabt",
  "release": "1.0.42",
  …
  "commands": [
    {
      "tool": "wasm-validate",
      "path": "/opt/homebrew/Cellar/wabt/1.0.42_1/bin/wasm-validate",
      "sha256": "99a52c78…",
      "version_banner": "1.0.42\n",
      "arguments": [
        "--enable-all",
        "module.wasm"
      ]
    },
    …
  ],
  "timeout_ms": 30000,
  "output_budget_bytes": 33554432
},
```

资源限制为：输入上限 8 MiB、单个程序超时 30 秒、合并输出上限 32 MiB。

rea 会在每个程序运行前后校验模块副本的摘要，并在命令执行后再次校验每个程序本身的摘要。摘要可以标识程序对应的字节，但不能证明程序是由谁发布的。

## 分段信息 {#s-inspect-wasm-artifact-sections}

`sections` 数组保存了全部七个分段，并附带各自的字节范围和条目数量。

```listing
title: ledger.wasm 的七个分段
source: capture/out/16-inspect-wasm-artifact.json
lang: json
note: 省略了 Function、Memory、Export 和 Code 条目，它们分别起始于 41、48、53 和 113。
---
"artifact": {
  "path": "$CAPTURE/fixtures/wasm/ledger.wasm",
  "sha256": "699f6ff7…",
  "bytes": 290
},
"validation": "valid",
"sections": [
  {
    "kind": "Type",
    "start": 10,
    "end": 26,
    "bytes": 16,
    "description": "count: 3"
  },
  {
    "kind": "Import",
    "start": 28,
    "end": 39,
    "bytes": 11,
    "description": "count: 1"
  },
  …
  {
    "kind": "Data",
    "start": 273,
    "end": 290,
    "bytes": 17,
    "description": "count: 1"
  }
],
```

整个文件共 290 字节，开头是 8 字节的魔数（magic）与版本号。每个分段都以 1 字节 id 和长度开头，随后是载荷数据，因此 Type 分段的载荷起始于偏移 `0x0a`，即十进制的 10。数据段（Data）在地址 1024 处存放了五个等级标签，每个标签间隔 2 字节。

## 带类型接口 {#s-inspect-wasm-artifact-the-typed-interface}

记录将导入与导出保存了两遍：`imports` 和 `exports` 数组保留了原始的 WAT 文本形式，而 `interface` 条目则为每一项补充了方向、索引以及解析后的函数签名。

```listing
title: 两个 interface 条目
source: capture/out/16-inspect-wasm-artifact.json
lang: json
note: 省略了内存导出和其余三个函数导出。
---
"interface": {
  "state": "complete",
  "entries": [
    {
      "direction": "import",
      "module": "env",
      "name": "log",
      "kind": "func",
      "index": 0,
      "signature": {
        "kind": "func",
        "params": [
          "i32"
        ],
        "results": []
      },
      "wat_form": "(import \"env\" \"log\" (func (;0;) (type 0)))",
      "issue": null
    },
    …
    {
      "direction": "export",
      "module": null,
      "name": "percent_change",
      "kind": "func",
      "index": 1,
      "signature": {
        "kind": "func",
        "params": [
          "i32",
          "i32"
        ],
        "results": [
          "i32"
        ]
      },
      "wat_form": "(export \"percent_change\" (func 1))",
      "issue": null
    },
    …
```

`percent_change` 接收两个 `i32` 参数并返回一个相同类型的值，与对应的 C 函数形态一致。导入函数 `env.log` 占用了函数索引 0，因此模块自身的四个函数编号依次为 1 到 4。另一个工具 `compare_wasm_interfaces` 可以读取两条此类记录，将每个导入与导出报告为新增、移除、变更或未变；它既不读取磁盘文件，也不运行任何 WABT 程序。

## WAT 文本 {#s-inspect-wasm-artifact-the-wat}

`wat` 字段保存了 `wasm2wat` 打印出的文本、其 SHA-256 `37eab56a…` 以及表示形式 `decoded-wat`。`percent_change` 的函数体就是栈机形式的 C 函数：先检测第一个参数是否为零，为零则压入 0，否则依次执行减法、乘以 100 与有符号除法。

```listing
title: 文本形式下的 percent_change
source: capture/out/16-inspect-wasm-artifact.json
lang: text
note: 节选自 normalized_result.wat.text，省略了其余三个函数体。
---
  (func (;1;) (type 1) (param i32 i32) (result i32)
    local.get 0
    i32.eqz
    if (result i32)  ;; label = @1
      i32.const 0
    else
      local.get 1
      local.get 0
      i32.sub
      i32.const 100
      i32.mul
      local.get 0
      i32.div_s
    end)
```

文本形式中有两处细节与第 4 部分遥相呼应：`grade` 的函数体是一个拥有十二个目标的 `br_table`，正是 clang 为 `ledger-x86_64-O1.o` 中的同一个 `switch` 生成的跳转表在 WebAssembly 中的对应形式；`grade_label` 的函数体先调用函数 2，再调用函数 0（即导入的 `env.log`），随后将等级乘以 2 并加上 1024——即每个标签占 2 字节的数据段基址。你无需反编译器就能直接从 WAT 读懂这些逻辑，因为该模块既没有剥离符号，也没有重定位项。

## 局限说明 {#s-inspect-wasm-artifact-limitations}

这条记录具备[第 5 部分](#s-the-evidence-record)所描述的一切要素：`evidence_id`、`confidence`、`authority` 以及五条 `limitations`。该记录并不会对函数执行反编译，它只提供 WAT 文本，而阅读并理解这段文本则是你的工作。

```listing
title: 该记录的五条局限说明
source: capture/out/16-inspect-wasm-artifact.json
lang: json
note: 未做任何删节。
---
"limitations": [
  "WAT is a decoded representation, not original source or proof of runtime behavior. Custom annotations may retain payloads, but WAT does not establish original binary layout or round-trip byte identity. Original bytes and objdump output remain authoritative.",
  "Imports and exports retain exact top-level WABT WAT forms. Names remain escaped producer text; unescaped objdump display names are not parsed as unambiguous identifiers.",
  "JavaScript references are AST-observed static literals only. Candidate matches are associations, not proven data flow, URL-to-file identity or runtime loading. Computed references and aliases are not resolved.",
  "No target execution or implicit fetch. WABT tools are trusted caller-supplied executables; SHA-256 identifies their bytes, not publisher authenticity. No OS memory sandbox is claimed.",
  "Each subprocess has a 30-second deadline and 32 MiB combined output budget. Oversized output fails instead of producing truncated success."
],
```

第一条局限说明点明，WAT 是一种解码后的表示形式：它既不展示原始源码，也不证明运行时行为。该记录仅对原始字节与工具输出具有 `observed` 置信度。`runtime_execution` 和 `network_fetch` 字段的值均为 `not-performed`，因为 rea 从不执行该模块。

## 通过 MCP 调用 {#s-inspect-wasm-artifact-over-mcp}

通过 MCP 调用时，对应工具是 `inspect_wasm_artifact`，同样接收 `path` 参数。会话第 24 步在 404 毫秒后返回 `ok`。响应是一个工具结果，其 `structuredContent` 就是完全相同的 Evidence 记录，连 id `ev_3a09e4b0…` 也一模一样，而其 `_meta` 则带有[第 8.1 节](#s-the-rea-mcp-server)介绍的非受信任内容标记。

```listing
title: MCP 返回结果的头部
source: capture/out/10-mcp-24-inspect-wasm-artifact.json
lang: json
note: 省略了文本副本和记录的其余部分。
---
"result": {
  "_meta": {
    "provenance": {
      "untrusted_content": true,
      "source": "analysis_target"
    }
  },
  …
  "structuredContent": {
    "evidence_id": "ev_3a09e4b0…",
```

会话会保留这条记录，因此 `export_evidence_bundle` 会将其与其他记录一并写入证据包。对于大型模块，首次调用请传入 `detail: "summary"`：rea 仍会保留完整记录，但只返回计数、校验结果和 WAT 身份标识而不回传 WAT 正文，随后你可以使用 `inspect_analysis_view` 分页读取完整记录。

## 与 wabt 的交叉验证 {#s-inspect-wasm-artifact-a-cross-check-with-wabt}

捕获过程还脱离 rea 单独对模块运行了 `wasm-objdump -h -x`，结果保存在 `16-wabt.txt` 中。其中的分段表与记录内 `headers` 文本具有完全相同的七行：Type 起始于 `0x0000000a`，Data 结束于 `0x00000122`（即 290），偏移量与 `sections` 完全吻合。[图 6.2](#fig-6-2) 绘制了从两个入口点通往同一条记录的路径。

```figure
id: fig-6-2
kind: flow
title: 在 ledger.wasm 上运行 inspect_wasm_artifact
claim: rea 复制模块副本，运行三个经过版本校验的 WABT 程序，并返回一条由 CLI 与 MCP 共享的已观测记录。
caption: 从上到下阅读。实线箭头代表调用，虚线箭头代表 rea 解析的程序输出。灰色方框代表 rea 外部的 WABT 程序。数据取自 capture/out/16-inspect-wasm-artifact.json 和 10-mcp-24-inspect-wasm-artifact.json。
```

```takeaways
- 调用该工具前，先将 `REA_WABT_BIN_DIRECTORY` 设为包含 WABT 1.0.42 的绝对路径目录。
- 运行 `rea inspect-wasm-artifact PATH --format json`，或通过 MCP 调用 `inspect_wasm_artifact`。
- 依次阅读 `sections`、`interface`，然后查看 `wat.text` 中的单个函数体。
- 基于 WAT 汇报任何结论前，先阅读这五条局限说明。
```

Sources: 本节参考来源：src/cliCommandNames.ts, src/contracts/wasm/wasmToolContracts.ts, src/wasm/WabtArtifactProvider.ts, src/wasm/WabtRelease.ts, src/server/createServer.ts, src/application/BinaryTargetResolver.ts at rea-agents-6.7.0 (27dc42d); rea docs/wasm-artifacts.md (Offline WebAssembly artifacts, Compare core-module interfaces); capture/fixtures/wasm/ledger.wat, capture/fixtures/ledger.c; capture/out/16-inspect-wasm-artifact.json, 10-mcp-24-inspect-wasm-artifact.json, 10-mcp-session.txt, 16-wabt.txt, 00-commands.txt, 00-fixtures.txt, 00-versions.txt
