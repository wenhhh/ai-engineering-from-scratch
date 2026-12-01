# list_procedures 与函数体

> list_procedures 返回 Ghidra 定义的每一个函数（包括内部函数与外部函数，且明确区分跳转桩），而函数档案中的 body 字段告诉你每个函数实际占有多少字节。

你只写了四个函数和一个 `main`。Ghidra 却列出了 13 个过程，其中四个的地址形如 `EXTERNAL:0x1`，而你叫 `main` 的函数在这里名为 `entry`。这些现象在文件中都有确切原因，而过程清单正是弄清它们的地方。

读完本节后，你可以解释清楚全部 13 个过程的来源，并将跳转桩（thunk）与其外部目标区分开来。你还可以将函数体读作包含右端点的闭区间地址范围。

## 过程清单 {#s-list-procedures-and-function-bodies-the-inventory}

```listing
title: 十三个过程中的五个
source: capture/out/10-mcp-05-list-procedures.json
lang: json
note: 截取自 normalized_result：一个外部函数、两个内部函数与一个跳转桩。其余九个条目结构相同。
---
"normalized_result": [
  {
    "address": "EXTERNAL:0x1",
    "value": "/usr/lib/libSystem.B.dylib::___stack_chk_fail",
    "procedure": {
      "external": true,
      "thunk": false,
      "thunk_target": null
    }
  },
  …
  {
    "address": "0x100000518",
    "value": "_grade",
    "procedure": {
      "external": false,
      "thunk": false,
      "thunk_target": null
    }
  },
  …
  {
    "address": "0x1000005d0",
    "value": "entry",
    "procedure": {
      "external": false,
      "thunk": false,
      "thunk_target": null
    }
  },
  {
    "address": "0x100000740",
    "value": "___stack_chk_fail",
    "procedure": {
      "external": false,
      "thunk": true,
      "thunk_target": "EXTERNAL:0x1"
    }
  },
  …
],
```

桥接器为每个程序构建一次该列表，遍历 Ghidra 的两个迭代器——内部函数与外部函数——并按入口地址去重。对于每个函数，它记录 `external`、`thunk` 以及当 Ghidra 解析出目标时的 `thunk_target`。该值（value）是带限定符的符号名，这正是外部条目会携带动态库路径的原因。该记录的限制说明阐明了规则：“External functions and local thunks are distinct; procedure metadata identifies both and preserves a thunk target when Ghidra resolves one.”

| 地址 | 名称 | 类别 | 来源 |
|---|---|---|---|
| `EXTERNAL:0x1` 至 `EXTERNAL:0x4` | `___stack_chk_fail`, `_atoi`, `_fwrite`, `_printf` | 外部函数 | 第 3.2 节中六个 `libSystem` 导入里的四个 |
| `0x100000500` | `_percent_change` | 内部函数，24 字节 | `ledger.c` |
| `0x100000518` | `_grade` | 内部函数，60 字节 | `ledger.c` |
| `0x100000554` | `_total` | 内部函数，52 字节 | `ledger.c` |
| `0x100000588` | `_grade_label` | 内部函数，72 字节 | `ledger.c` |
| `0x1000005d0` | `entry` | 内部函数，368 字节 | `ledger-main.c` 中的 `main`，由 `LC_MAIN` 指定 |
| `0x100000740` 至 `0x100000764` | 同上述四个名称 | 跳转桩，每个 12 字节 | `__stubs` 节，共 48 字节 |

**Thunk（跳转桩）：** 唯一职责就是将控制权转交给另一个函数的小函数。这四个跳转桩位于[第 3.2 节](#s-inspect-binary-layout-and-the-load-image)中 `0x100000740` 处 48 字节的 `__stubs` 节内，每个都是 12 字节的桩代码，负责跳向真正的 `libSystem` 函数。Ghidra 在其 `EXTERNAL` 块（即[第 3.4 节](#s-analyze-overview)的最后一个段）中为真正的外部函数各建了一个条目。另外两个非函数导入 `___stack_chk_guard` 和 `___stderrp` 因为是数据，不会出现在这里。

`entry` 就是 `_main`。`inspect-macho` 在 `0x1000005d0` 处导出了 `_main`，而 `LC_MAIN` 以 `entryoff` 1488 指向该处。Ghidra 将入口点命名为 `entry`，同时在同一地址保留 `_main` 作为第二符号。文档指出，函数入口处的次级符号（例如导出的 `_main` 标签）同样可以作为选择器使用 {{native §Exact CLI selectors}}，因此 `rea function fixtures/ledger-arm64-O1 _main` 也能正常工作。

```figure
id: fig-4-3
kind: structure
title: ledger-arm64-O1 的十三个过程
claim: 五个内部函数严丝合缝地填满了 __text 的 576 字节，四个跳转桩填满了 __stubs，四个外部函数则位于 Ghidra 创建的虚拟块中。
caption: 按地址自上而下阅读。灰色行位于文件之外，绿色行是 __text 中的代码，紫色行是 Ghidra 解析出的跳转桩。取自 capture/out/10-mcp-05-list-procedures.json 与五份函数档案。
```

## 函数体 {#s-list-procedures-and-function-bodies-function-bodies}

过程清单本身不包含函数大小。函数的大小位于其 `analyze_function` 档案的 `procedure.body` 中，[第 4.6 节](#s-analyze-function-and-pseudocode)会阅读该记录的其余部分。

```listing
title: _grade 档案中的 procedure 区块
source: capture/out/06-function-grade.json
lang: json
note: 截取自 normalized_result。伪代码及后续所有切片均已省略。
---
"procedure": {
  "address": "0x100000518",
  "name": "_grade",
  "classification": {
    "external": false,
    "thunk": false,
    "thunk_target": null,
    "provenance": "ghidra-function-manager"
  },
  "body": {
    "available": true,
    "provenance": "ghidra-function-body-address-set",
    "ranges": [
      {
        "start": "0x100000518",
        "end": "0x100000553"
      }
    ],
    "total_bytes": 60,
    "span_bytes": 60,
    "non_contiguous": false,
    "contains_entry": true
  },
  "signature": "undefined _grade()",
  "locals": []
},
```

**Function body（函数体）：** Ghidra 划归给单个函数的地址集合，以包含右端点的闭区间范围报告。`_grade` 拥有 `0x100000518` 到 `0x100000553` 的 60 字节，紧接着 `_total` 从 `0x100000554` 开始。配置文件将这一契约命名为 `function_body_evidence: "complete-inclusive-ranges-v1"`。同一条记录中的另外三个字段则采用半开右端点：`binary_overview` 的段、函数档案的 `basic_blocks` 以及 `list_segments` 的内存块。在给结束地址加一之前，务必先看清字段名。

五个内部函数体的大小相加：24 + 60 + 52 + 72 + 368 正好等于 576，即 `__text` 节的大小。代码节中没有任何字节同时属于两个函数，也没有任何字节无人认领。五个函数的 `span_bytes` 都等于 `total_bytes`，且 `non_contiguous` 均为 false。当二者不等时，说明函数体中间存在空隙，空隙里的字节并不属于该函数——研究笔记就记录过一个 16 位示例，其 503 字节的函数体跨度达到了 517 字节。

## 选择一个过程 {#s-list-procedures-and-function-bodies-selecting-a-procedure}

每个函数级操作都接收一个 `procedure` 字符串，解析规则如下：

```rule
label: 名称优先于地址
source: native §Exact CLI selectors
---
当选择器精确匹配数据库中的某个符号名时，该名称优先于裸十六进制地址。
```

带有 `0x` 前缀或地址空间前缀的字符串会被当作地址处理；其他任何字符串都会先作为符号名查找。匹配到多个函数的名称会以 `ambiguous` 失败并列出所有候选入口地址；匹配不到任何函数的名称则会以 `not_found` 失败，在[第 4.6 节](#s-analyze-function-and-pseudocode)中你将看到它被映射为 MCP 错误 `invalid_request`。

```takeaways
- 在对比两个构建之前，先把过程按内部函数、跳转桩和外部函数分类计数。
- 用 `__stubs` 节的大小除以跳转桩数量，即可得出单个桩代码的大小。
- 将所有内部函数体的 `total_bytes` 相加，并与代码节总大小核对。
- 把 `body.ranges` 中的 `end` 视为闭区间右端点，而把其他所有 `end` 视为半开右端点。
```

Sources: 本节来源：capture/out/10-mcp-05-list-procedures.json, capture/out/06-function-grade.json, capture/out/10-mcp-09-analyze-function-percent-change-O1.json, capture/out/10-mcp-11-analyze-function-total-O1.json, capture/out/10-mcp-12-analyze-function-grade-label-O1.json, capture/out/04-inspect-macho.json; rea 6.7.0 at 27dc42d: bridge/ghidra/ReaGhidraBridge.java, src/ghidra/GhidraProviderCapabilities.ts; rea docs/native-investigation.md
