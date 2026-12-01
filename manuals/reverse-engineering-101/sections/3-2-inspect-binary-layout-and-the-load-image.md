# inspect-binary-layout 与加载映像

> 在 macOS 上，inspect-binary-layout 会以 capability_unavailable 拒绝执行；而 inspect-macho 才是无需引擎即可读取段、节、加载命令、导入与导出的工具。

你在捕获所用 Mac 上运行了 `rea inspect-binary-layout fixtures/ledger-x86_64-O1.o --format json`。它以退出码 1 结束，并打印出一段 JSON 错误，而非布局信息。这里没有任何东西损坏。rea 6.7.0 提供了两个无需引擎的布局读取器，而这一个仅在 Linux x64 上运行。

读完本节后，你可以读懂该错误信封并说出其背后的宿主机规则。你还可以从 `inspect-macho` 中读出 `ledger-arm64-O1` 的加载映像：4 个段、17 条加载命令、6 个导入以及 6 个导出。

## 错误信封 {#s-inspect-binary-layout-and-the-load-image-the-error-envelope}

```listing
title: macOS 上的 inspect-binary-layout
source: capture/out/04-inspect-binary-layout.json
lang: json
note: 完整文件。CLI 退出状态为 1。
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

rea 中的每一次失败都采用这种结构：`code`、`category`、`message`、`retryable`、`remediation.action`，以及一个可选的 `details` 对象。此处的提供器是 `pwntools-elf`。只要 `process.platform` 不是 `linux` 或 `process.arch` 不是 `x64`，其解码器甚至在查找 Python 之前就会抛出 `AnalysisCapabilityUnavailableError`。错误消息是同一文件中的一个常量。除非宿主机为 Linux x64 且 `REA_PWNTOOLS_PYTHON` 为绝对路径，否则 MCP 服务器都会将该工具列为不可用。退出状态遵循操作无法完成时的 CLI 规则 {{cli §Output and exit status}}。

捕获套件向该工具传入 ELF 目标文件，是因为 `inspect_binary_layout` 是专为 ELF 编写的。在装有 pwntools 4.15.0 的 Linux x64 宿主机上，它会返回节、段、符号和重定位表。[第 2.3 节](#s-rea-capabilities)展示了每个操作如何在调用前声明其可用性，[参考部分](#s-ref-errors)则列出了捕获过程中出现的每一个错误码。

## inspect-macho 及其运行的工具 {#s-inspect-binary-layout-and-the-load-image-inspect-macho-and-the-tools-it-runs}

`inspect-macho` 是 macOS 下的读取器，来自提供器 `native-macos`（“macOS native inspection utilities”）。它会运行七条宿主机命令，并将每一条都记录在溯源信息（provenance）中。

```listing
title: 一次 inspect-macho 运行的溯源信息
source: capture/out/04-inspect-macho.json
lang: json
note: 仅保留工具名称以及其中三条命令。每条记录还包含可执行文件的 SHA-256、退出码和输出大小。
---
"provenance": [
  {
    "tool": "lipo",
    "command": [
      "/Library/Developer/CommandLineTools/usr/bin/lipo",
      "-detailed_info",
      "$ARTIFACT"
    ],
    …
  },
  {
    "tool": "otool",
    "command": [
      "/Library/Developer/CommandLineTools/usr/bin/llvm-otool",
      "-h",
      "-l",
      "$ARTIFACT"
    ],
    …
  },
  {
    "tool": "nm",
    …
  },
  {
    "tool": "dyld_info",
    "command": [
      "/Library/Developer/CommandLineTools/usr/bin/dyld_info",
      "-imports",
      "$ARTIFACT"
    ],
    …
  },
  {
    "tool": "dyld_info",
    …
  },
  {
    "tool": "dwarfdump",
    …
  },
  {
    "tool": "vtool",
    …
  }
],
```

命令列表在提供器中是固定的。它先运行 `lipo -detailed_info` 发现架构切片；再对每个切片运行 `otool -h -l`、`nm -gjU --no-dyldinfo`、`dyld_info -imports`、`dyld_info -exports` 和 `dwarfdump --uuid`；还会运行 `vtool -show-build` 作为可选补充。整个过程不启动 Java，只需数秒即可完成。当你发现期待的符号名缺失时，务必记住该记录的一条限制说明：“Imports and exports combine dyld_info and nm; stripped or toolchain-hidden symbols may be absent.”

```figure
id: fig-3-2
kind: comparison
title: 捕获所用 Mac 上的两条布局命令
claim: 同一台宿主机因平台限制拒绝了一个布局读取器，却用 17 条加载命令回答了另一个，因为每个读取器都声明了各自的前置条件。
caption: 在每一栏中从左向右阅读。实线箭头表示调用，玫瑰红虚线箭头表示失败，墨色虚线箭头表示应答。取自 capture/out/04-inspect-binary-layout.json 与 04-inspect-macho.json。
```

## 加载映像 {#s-inspect-binary-layout-and-the-load-image-the-load-image}

```listing
title: 文件头信息与入口点
source: capture/out/04-inspect-macho.json
lang: json
note: 从 normalized_result 中截取文件头、入口点与构建元数据。rea 根据 loader.h 命名构建平台与工具代码。
---
"format": "mach-o",
"selected_architecture": {
  "name": "arm64",
  "container_file_offset": 0
},
"endian": "little",
"word_size": 64,
"file_type": "2",
"flags": [
  "0x00200085"
],
"uuid": "59A1CCA5-97D1-3661-99DA-666BC2BB38D7",
"entrypoints": {
  "items": [
    {
      "file_offset": 1488
    }
  ],
  …
},
…
"build_metadata": {
  "items": [
    {
      "platform": "MACOS",
      "minimum_os": "26.0",
      "sdk": "26.2",
      …
```

**Load command（加载命令）：** 紧跟在 Mach-O 文件头之后的列表中的一条记录，包含一个 `cmd` 类型和一个 `cmdsize` 大小。Apple 没有发布文字版格式规范，因此 XNU 源码中的 `loader.h` 头文件就是权威参考。`file_type` 2 表示 `MH_EXECUTE`。标志位 `0x00200085` 是 `MH_NOUNDEFS` 0x1、`MH_DYLDLINK` 0x4、`MH_TWOLEVEL` 0x80 和 `MH_PIE` 0x200000 之和。入口点来自 `LC_MAIN`，其 `entryoff` 为 1488，即 0x5d0。将它加上下面 `__TEXT` 的地址，便得到 `0x1000005d0`，也就是 `_main` 导出符号的地址。

四条 `LC_SEGMENT_64` 命令构成了加载映像。每条 `segment_command_64` 指定一个 `vmaddr`、`vmsize`、`fileoff`、`filesize`、两个保护属性字段以及 `nsects`，其所属的 `section_64` 记录紧随在同一命令内部。

| 段（Segment） | `vmaddr` | `vmsize` | `fileoff` | `filesize` | `initprot` | `nsects` |
|---|---|---|---|---|---|---|
| `__PAGEZERO` | `0x0` | 4294967296 | 0 | 0 | 0 | 0 |
| `__TEXT` | `0x100000000` | 16384 | 0 | 16384 | 5，可读可执行 | 5 |
| `__DATA_CONST` | `0x100004000` | 16384 | 16384 | 16384 | 3，可读可写 | 2 |
| `__LINKEDIT` | `0x100008000` | 16384 | 32768 | 1104 | 1，只读 | 0 |

```listing
title: __TEXT 段及其五个节
source: capture/out/04-inspect-macho.json
lang: json
note: 截取自 segments 集合。每个节的权限、对齐与标志已省略。
---
{
  "name": "__TEXT",
  "vm_address": "0x100000000",
  "vm_size": 16384,
  "file_offset": 0,
  "file_size": 16384,
  …
  "sections": {
    "items": [
      {
        "segment": "__TEXT",
        "name": "__text",
        "address": "0x100000500",
        "size": 576,
        "file_offset": 1280,
        …
      },
      {
        "segment": "__TEXT",
        "name": "__stubs",
        "address": "0x100000740",
        "size": 48,
        "file_offset": 1856,
        …
      },
      {
        "segment": "__TEXT",
        "name": "__cstring",
        "address": "0x100000770",
        "size": 95,
        "file_offset": 1904,
        …
      },
      {
        "segment": "__TEXT",
        "name": "__const",
        "address": "0x1000007d0",
        "size": 64,
        "file_offset": 2000,
        …
      },
      {
        "segment": "__TEXT",
        "name": "__unwind_info",
        "address": "0x100000810",
        "size": 96,
        "file_offset": 2064,
        …
      }
    ],
```

`__PAGEZERO` 保留了地址空间的前 4 GiB 且不占用任何文件字节，从而确保空指针永远不会落入已映射内存。`__TEXT` 起始于 `0x100000000`，映射文件的前 16384 字节。其中的代码节 `__text` 在 `0x100000500` 处存放了 576 字节，[第 4 部分](#s-list-procedures-and-function-bodies)会对这 576 字节中的每一字节做出交代。`__cstring` 存放格式化字符串和五个等级标签，`__const` 存放两张查找表——[跳转表一节](#s-xrefs-and-the-jump-table)会读取它们。

`__LINKEDIT` 段不包含任何节，其他加载命令按文件偏移量指向它内部的位置。

| 命令 | 在文件中的偏移 | 大小 |
|---|---|---|
| `LC_DYLD_CHAINED_FIXUPS` | 32768 | 176 |
| `LC_DYLD_EXPORTS_TRIE` | 32944 | 104 |
| `LC_FUNCTION_STARTS` | 33048 | 8 |
| `LC_SYMTAB`，13 个符号 | `symoff` 33056，`stroff` 33304 | `strsize` 152 |
| `LC_CODE_SIGNATURE` | 33456 | 416 |

最后一条命令结束于 33872，恰好等于文件总大小。在 ELF 中，加载器读取程序头表，链接器读取节头表，这是 ELF 文件头所指向的两张表。而在 Mach-O 中只有一张命令列表，`LC_SEGMENT_64` 把所属的节直接嵌在命令内部。[第 32 课](phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch)根据规范从零构建了这两种格式的读取器，并将每条加载命令与其对应的 ELF 概念一一对齐。

```figure
id: fig-3-3
kind: layers
title: ledger-arm64-O1 的加载映像
claim: 四个段将 33872 字节的文件映射到三段地址范围中，其余所有加载命令都按文件偏移量指向最后一个段。
caption: 按顶部最低地址顺序自上而下阅读。左栏为虚拟地址，右栏为文件偏移量，虚线框不含任何文件字节。取自 capture/out/04-inspect-macho.json。
```

## 导入与导出 {#s-inspect-binary-layout-and-the-load-image-imports-and-exports}

```listing
title: 导出的函数
source: capture/out/04-inspect-macho.json
lang: json
note: 截取自 exports 集合。__mh_execute_header 条目以及 weak 和 reexport 字段已省略。
---
"exports": {
  "items": [
    …
    {
      "name": "_grade",
      "address": "0x100000518",
      …
    },
    {
      "name": "_grade_label",
      "address": "0x100000588",
      …
    },
    {
      "name": "_main",
      "address": "0x1000005d0",
      …
    },
    {
      "name": "_percent_change",
      "address": "0x100000500",
      …
    },
    {
      "name": "_total",
      "address": "0x100000554",
      …
    }
  ],
  "total": null,
  "exhaustive": false,
  "limitations": [
    "Merged nm/dyld_info results may be incomplete for stripped binaries."
  ]
},
```

六个导出：五个函数加上位于 `0x100000000` 的 `__mh_execute_header`。来自 `libSystem` 的六个导入：`___stack_chk_fail`、`___stack_chk_guard`、`___stderrp`、`_atoi`、`_fwrite` 和 `_printf`。

一个依赖项：`/usr/lib/libSystem.B.dylib`。rea 仅将动态库加载命令列为依赖项，动态链接器 `/usr/lib/dyld` 则保留在加载命令的 `LC_LOAD_DYLINKER` 行中。

导入和导出集合都标明了 `exhaustive: false`，因为它们各自合并了两个工具的文本输出。该记录并不承诺列表是完整的，你也不应这样假定。[第 4.2 节](#s-list-procedures-and-function-bodies)会展示 Ghidra 看到的同一批名称，而[下一节](#s-address-to-file-offset)将把 `0x100000518` 换算为文件偏移量。

```takeaways
- 在非 Linux x64 宿主机上调用 `inspect-binary-layout` 时，预期会返回 `capability_unavailable`。
- 重试任何操作之前，先检查 `code`、`category` 和 `details.provider_id`。
- 在 macOS 上运行 `inspect-macho`，并首先查看四条 `LC_SEGMENT_64` 行。
- 在断言某个符号不存在之前，先查看对应集合的 `exhaustive` 字段。
```

Sources: 本节来源：capture/out/00-commands.txt, capture/out/04-inspect-binary-layout.json, capture/out/04-inspect-macho.json; rea 6.7.0 at 27dc42d: src/contracts/errorSchemas.ts, src/native/pwntools/PwntoolsDecoder.ts, src/server/createServer.ts, src/native/NativeMachoInspection.ts, src/native/parsers/otool.ts; rea docs/cli.md
