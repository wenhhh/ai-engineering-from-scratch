# analyze 与 binary_overview 记录

> rea analyze 是 binary_overview 的 CLI 名称，它返回一条衍生记录，逐个构建统计 Ghidra 识别出的段、过程和已定义字符串数量。

你手头有同一组四个函数的两个构建产物：arm64 可执行文件 `ledger-arm64-O1` 和 x86-64 目标文件 `ledger-x86_64-O1.o`。在逐个阅读函数之前，你希望每个构建都能有一份总览画面，说明它有多大以及 Ghidra 对它做了怎样的划分。`rea analyze` 就是那份总览。

读完本节后，你可以对两个构建运行 `rea analyze`，读懂其中的十二个段与十个段，并能解释为什么一个构建有 13 个过程而另一个只有 4 个。

## 一个 CLI 动词，一个组合操作 {#s-analyze-overview-one-cli-verb-one-composed-operation}

`analyze` 和 `inspect` 都是 MCP 操作 `binary_overview` 的别名。搭配 Ghidra 时，该操作向桥接器提出一个问题 `read_binary_inventory_summary`，从而在单次回复中拿回所有段与两项计数。如果提供器不支持该问题，则会退回到旧路径：同时调用 `list_segments`、`list_procedures` 和 `list_strings`。无论哪条路径，结果都是带长度的段列表以及那两项计数。输出模式包含六个字段：`document`、`image_base`、`segments`、`segment_count`、`procedure_count` 和 `string_count`。每个段还可以携带 `image_base` 和 `address_space`。

```listing
title: 两条概览命令
source: capture/out/00-commands.txt
lang: text
note: 摘自命令索引的四行。每次调用都会把目标导入一个新的无头工程，耗时 7 到 9 秒。具体耗时每次运行都会变化，此处已省略。
---
$ rea analyze fixtures/ledger-arm64-O1 --provider ghidra --format json
[exit 0] (…) -> 05-analyze-arm64-O1.json
$ rea analyze fixtures/ledger-x86_64-O1.o --provider ghidra --format json
[exit 0] (…) -> 05-analyze-x86_64-O1.json
```

**Composed operation（组合操作）：** 由其他操作拼装出结果的 rea 操作。它的 Evidence 记录将提供器记为 `rea-workflow`，把 Ghidra 的配置文件放在 `upstream_analysis_profile` 中，且 `confidence: "derived"`。它的第一条限制说明是 “Derived by an REA composed workflow.”。紧随其后的是来自 Ghidra 的限制说明，每条都以引擎、版本及生成它的操作名开头，例如 `Ghidra (ghidra 12.1.4) read_binary_inventory_summary:`。配置参数 `source_limitations: "provider-operation-caveats-v1"` 命名了这条规则。而像 `list_procedures` 这样的原子操作，其置信度则是 `observed`。

```listing
title: 组合记录的提供器区块
source: capture/out/05-analyze-arm64-O1.json
lang: json
note: 仅保留提供器、分析配置文件开头以及两个工作流参数。其余配置参数在本手册的每一条 Ghidra 记录中都相同。
---
"provider": {
  "id": "rea-workflow",
  "name": "REA composed investigation workflow",
  "version": "1"
},
"analysis_profile": {
  …
  "parameters": {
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
        "import_mode": "ephemeral-source-immutable",
        …
      },
      …
    },
    "source_limitations": "provider-operation-caveats-v1",
    "workflow_revision": 4
  },
  …
},
```

## arm64 可执行文件 {#s-analyze-overview-the-arm64-executable}

```listing
title: ledger-arm64-O1 的 binary_overview
source: capture/out/05-analyze-arm64-O1.json
lang: json
note: 仅保留结果主体。十二个段条目中的九个与九条限制中的八条已省略。
---
"normalized_result": {
  "document": "target-01b5d08b08fb.bin",
  "image_base": "0x100000000",
  "segments": [
    {
      "name": "__TEXT",
      "start": "0x100000000",
      "end": "0x100000500",
      "length": 1280,
      "image_base": "0x100000000",
      "address_space": "ram"
    },
    {
      "name": "__text",
      "start": "0x100000500",
      "end": "0x100000740",
      "length": 576,
      "image_base": "0x100000000",
      "address_space": "ram"
    },
    …
    {
      "name": "EXTERNAL",
      "start": "0x10000c000",
      "end": "0x10000c200",
      "length": 512,
      "image_base": "0x100000000",
      "address_space": "ram"
    }
  ],
  "segment_count": 12,
  "procedure_count": 13,
  "string_count": 39
},
"confidence": "derived",
"authority": "shipped-artifact",
"environment": null,
"limitations": [
  "Derived by an REA composed workflow.",
  …
],
```

`document` 不是你传入的文件名，而是 `target-01b5d08b08fb.bin`——rea 在其运行时根目录下创建的私有副本。命名规则是 `target-` 加上 SHA-256 的前十二位十六进制数字。[第 4.1 节](#s-open-binary-and-the-headless-bridge)展示了这个副本是如何生成的。

这里的十二个段是 Ghidra 的内存块（memory blocks），与[第 3.2 节](#s-inspect-binary-layout-and-the-load-image)中的四条 `LC_SEGMENT_64` 命令不同。Ghidra 把 `__TEXT` 拆成了 1280 字节的文件头区间及其五个节；把 `__DATA_CONST` 拆成了 `__got`、`__const` 以及它们之后剩余的 16296 字节；又把 `__LINKEDIT` 拆成了已使用的 1104 字节和对齐到下一页的填充区。

区间的结束地址是半开右端点：`__text` 从 `0x100000500` 到 `0x100000740`，而下一个块恰好从 `0x100000740` 开始。最后一个块 `EXTERNAL` 根本不在文件中。它是 Ghidra 为导入函数创建的虚拟块，[第 4.2 节](#s-list-procedures-and-function-bodies)会展示居住在其中的四个导入函数。

13 个过程包括：`ledger.c` 中的四个函数、`LC_MAIN` 指向的 `entry` 函数、四个跳转桩（thunk）以及四个外部函数。跳转桩位于 `__stubs`，外部函数位于 `EXTERNAL`。39 个字符串则是 Ghidra 定义为字符串数据的全部内容，[第 4.5 节](#s-list-strings)会逐一指明它们的位置。

## x86-64 可重定位目标文件 {#s-analyze-overview-the-x86-64-relocatable-object}

```listing
title: ledger-x86_64-O1.o 的 binary_overview
source: capture/out/05-analyze-x86_64-O1.json
lang: json
note: 仅保留结果主体。.comment、.rela.rodata、.rela.text、.strtab、.symtab 与 _elfHeader 条目已省略。
---
"normalized_result": {
  "document": "target-9a4a8082ba5e.o",
  "image_base": "0x100000",
  "segments": [
    {
      "name": ".text",
      "start": "0x100000",
      "end": "0x10009f",
      "length": 159,
      "image_base": "0x100000",
      "address_space": "ram"
    },
    {
      "name": ".rodata",
      "start": "0x1000a0",
      "end": "0x1000f0",
      "length": 80,
      "image_base": "0x100000",
      "address_space": "ram"
    },
    {
      "name": ".rodata.str1.1",
      "start": "0x1000f0",
      "end": "0x1000fa",
      "length": 10,
      "image_base": "0x100000",
      "address_space": "ram"
    },
    …
    {
      "name": "_elfSectionHeaders",
      "start": "_elfSectionHeaders:0x0",
      "end": "_elfSectionHeaders:0x2c0",
      "length": 704,
      "image_base": "0x100000",
      "address_space": "_elfSectionHeaders"
    }
  ],
  "segment_count": 10,
  "procedure_count": 4,
  "string_count": 20
},
```

这个目标文件包含三个已加载的内存块和七个其他块。`.text` 保存四个函数的 159 字节代码。`.rodata` 占 80 字节，在 `0x1000b4` 处存放 `grade` 的值表，并存放 `grade_label` 的偏移表。`.rodata.str1.1` 占 10 字节，存放五个标签 `F`、`D`、`C`、`B`、`A` 及其各自的结束符。

其余七个块位于各自独立的地址空间中。记录在 `address_space` 中标出空间名称，并把地址写成 `.comment:0x0` 或 `_elfSectionHeaders:0x0`。这种写法来自每条 Ghidra 记录都携带的限制规则：“Default-space addresses use lowercase 0x-prefixed hexadecimal; other address spaces use <percent-encoded-space>:0x<hex>.”

过程数量是 4 个，而不是 13 个。目标文件没有 `main`、没有桩代码，也没有导入，因此没有任何外部条目可列。`_elfSectionHeaders` 的 704 字节是 11 个各占 64 字节的节头，正是[第 32 课](phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch)首先解析的那张表。

| | `ledger-arm64-O1` | `ledger-x86_64-O1.o` |
|---|---|---|
| `document` | `target-01b5d08b08fb.bin` | `target-9a4a8082ba5e.o` |
| `target_format`, `architecture` | `mach-o`, `arm64` | `elf`, `x86_64` |
| `segment_count` | 12 | 10 |
| 代码块 | `__text`，576 字节 | `.text`，159 字节 |
| `procedure_count` | 13 | 4 |
| `string_count` | 39 | 20 |
| 配置 `digest` | `3fc72c9b` 及后 56 位数字 | `769518a8` 及后 56 位数字 |

```figure
id: fig-3-5
kind: comparison
title: 两份概览并排对比
claim: 同样的四个函数在链接后的可执行文件中产生 13 个过程，而在可重定位目标文件中只有 4 个，因为桩代码、外部函数与入口点仅在链接后才存在。
caption: 按每列自上而下阅读。绿色方框标出 Ghidra 文档名，列表给出每个内存块及其长度，紫色方框标出记录的置信度。取自 capture/out/05-analyze-arm64-O1.json 与 05-analyze-x86_64-O1.json。
```

## 概览未说明的内容 {#s-analyze-overview-what-the-overview-does-not-say}

概览记录不包含函数大小，也不包含入口点。它会报告映像基址：可执行文件为 `0x100000000`，目标文件为 `0x100000`。对于目标文件，这个基址只是 Ghidra 自行选择的摆放位置。

计数本身也有边界，记录对此做了明确声明：“Counts use the complete defined-string inventory and the same local/external function inventory as list_strings and list_procedures. They do not establish discovery of undefined strings or unidentified functions.” 13 个过程只是 Ghidra 识别出来的数量；Ghidra 未能识别为函数的代码不会出现在计数中。

要获取函数大小，请查看[第 4.2 节](#s-list-procedures-and-function-bodies)中每个函数的 `body`；要查看入口点，请看[第 3.2 节](#s-inspect-binary-layout-and-the-load-image)的 `LC_MAIN`。两份配置摘要之所以不同（`3fc72c9b` 对 `769518a8`），是因为 `target_format` 和 `architecture` 本身就是配置参数的一部分。[第 5.3 节](#s-snapshots-and-the-answer-cache)会说明缓存答案仅在整份摘要完全匹配时才会重放。

```takeaways
- 对每个构建运行一次 `rea analyze`，并将 `document` 名称连同记录一起保存。
- 将 Ghidra 内存块与加载命令和 ELF 节分开统计。
- 只在已链接的可执行文件中期待看到跳转桩、外部函数和 `entry`。
- 把 `confidence: "derived"` 读作一个信号：这条记录背后站着三条原子记录。
```

Sources: 本节来源：capture/out/00-commands.txt, capture/out/05-analyze-arm64-O1.json, capture/out/05-analyze-x86_64-O1.json; rea 6.7.0 at 27dc42d: src/cliCommandNames.ts, src/application/InvestigationProviders.ts, src/application/EnhancedTools.ts, src/application/WorkflowEvidence.ts, src/contracts/toolOutputSchemaGroups.ts, src/contracts/toolOutputSchemaPrimitives.ts, src/ghidra/GhidraTargetSnapshot.ts, src/ghidra/GhidraInventoryValues.ts, bridge/ghidra/ReaGhidraBridge.java
