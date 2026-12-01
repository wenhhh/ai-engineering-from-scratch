# xrefs 与跳转表

> xrefs 列出所有引用某个地址的源地址，而指向 _grade 的唯一一条引用正好揭示了优化器对 switch 及其调用方做了什么。

`main` 调用 `grade_label`，`grade_label` 调用 `grade`。但当你向 `xrefs` 查询谁引用了位于 `0x100000518` 的 `_grade` 时，却只得到一个地址 `0x10000811a`——而且它根本不在任何函数内部。这个答案是完全正确的，它还揭示了关于这次构建的两件事。

读完本节后，你可以读懂 `xrefs` 结果，并在函数档案中查出每条引用的类型。你还可以从 `grade` 的两个构建版本中区分跳转表（jump table）与值表（value table）。

## 调用本身 {#s-xrefs-and-the-jump-table-the-call}

```listing
title: 针对 _grade 入口地址的 xrefs 查询
source: capture/out/10-mcp-07-xrefs-grade.json
lang: json
note: 请求参数、结果以及七条限制说明中的两条。
---
"name": "xrefs",
"arguments": {
  "address": "0x100000518"
}
…
"normalized_result": [
  "0x10000811a"
],
…
"limitations": [
  …
  "The direct address list projects exact Ghidra references to one address but does not expose their kinds; procedure_references and analyze_function preserve available kind metadata.",
  "Synthetic Ghidra entry-point references without actionable memory sources are omitted.",
  …
],
```

桥接器向 Ghidra 的 `ReferenceManager` 查询所有指向该地址的引用。它会跳过合成的入口点引用，收集去重后的源地址并排序。该结果只包含地址；函数档案中的 `incoming_references` 切片才会保留每条引用的类型——调用（call）、跳转（jump）或数据（data）。

## 0x10000811a 处是什么 {#s-xrefs-and-the-jump-table-what-is-at-0x10000811a}

该地址位于 `__LINKEDIT` 段内，该段起始于 `0x100008000`，映射到文件偏移 32768。差值 `0x11a` 是 282，因此该字节位于文件偏移 33050。[第 3.2 节](#s-inspect-binary-layout-and-the-load-image)列出 `LC_FUNCTION_STARTS` 从偏移 33048 开始、长度为 8 字节。这条引用正是指向了函数起始表。

**Function starts（函数起始表）：** 一张由无符号 LEB128 增量组成的表，每个函数占一项，供 dyld 与调试器在剥离符号后的映像中定位函数入口。夹具中的这八个字节是 `80 0a 18 3c 34 48 00 00`。第一个增量为 `0x500`，加上基址得到 `0x100000500` 即 `_percent_change`。偏移 33050 处的第二项是 `0x18`，累加得到 `0x100000518` 即 `_grade`。接着 `0x3c` 给出 `_total`，`0x34` 给出 `_grade_label`，`0x48` 给出 `entry`。Ghidra 的 Mach-O 加载器会将表中的每一项标记为指向对应函数的数据引用，档案中记录的正是这一点。

```listing
title: _grade 的唯一一条入向引用
source: capture/out/06-function-grade.json
lang: json
note: 截取自 incoming_references。target_procedure 区块与第 4.2 节的 procedure 区块重复，此处已省略。
---
"incoming_references": [
  {
    "source_address": "0x10000811a",
    "target_address": "0x100000518",
    "source_procedure": null,
    …
    "kind": {
      "available": true,
      "provenance": "ghidra-reference-manager",
      "type": "DATA",
      "flow": false,
      "call": false,
      "jump": false,
      "data": true,
      …
    }
  }
],
```

`source_procedure` 为 `null`，因为没有任何函数拥有这张表。引用类型为 `DATA`，且 `call` 为 false。可见代码中没有任何地方调用 `_grade`。对比 `_grade_label`，它的档案列出了两条入向引用：一条是来自 `entry` 内部 `0x1000006ec` 的 `UNCONDITIONAL_CALL`，另一条是来自同一张表第四项 `0x10000811c` 的 `DATA` 引用。

```listing
title: _grade_label 的两条入向引用
source: capture/out/10-mcp-12-analyze-function-grade-label-O1.json
lang: json
note: 仅保留 incoming_references 中的地址与引用类型。
---
"source_address": "0x1000006ec",
"target_address": "0x100000588",
…
"type": "UNCONDITIONAL_CALL",
…
"source_address": "0x10000811c",
"target_address": "0x100000588",
"source_procedure": null,
…
"type": "DATA",
```

源码中的那次调用——`grade_label` 调用 `grade`——已经消失了。在 `-O1` 优化级别下，clang 将 `grade` 内联进了 `grade_label`。[第 4.3 节](#s-procedure-assembly)里的整套乘法和比较指令序列，在 `_grade_label` 的 `0x100000588` 到 `0x1000005a4` 处又重复出现了一遍。`_grade` 自身的档案从另一侧印证了这一点：`callers` 为空列表，而 `relationship_coverage.status` 为 `complete`。Ghidra 返回了所有已解析的调用引用，而其中没有任何一条指向 `_grade`。`_grade` 之所以仍然作为独立函数存在，是因为它是导出符号；唯一引用它的，只是链接器写下的一张元数据表。

```figure
id: fig-4-6
kind: tree
title: 指向四个 ledger 函数的全部引用
claim: entry 调用了四个函数中的三个，函数起始表引用了全部四个，而没有任何代码调用 _grade，因为它的函数体已被内联。
caption: 按每行横向阅读。左侧绿色方框是 entry 内部的调用点，紫色方框是函数本身，右侧绿色方框是 LC_FUNCTION_STARTS 中的条目。取自四份 analyze_function 档案与 capture/fixtures/ledger-arm64-O1。
```

## 不存在的跳转表 {#s-xrefs-and-the-jump-table-the-jump-table-that-is-not-there}

捕获中的所有函数档案在 `native_api` 切片下都是 `"jump_tables": []`，配置文件将此契约命名为 `jump_table_evidence: "typed-case-default-blocks-v1"`。如果 Ghidra 发现了跳转表，就会填入这个字段；它什么都没填，是因为在 `-O1` 下两个编译器都没有为 `grade` 中的 switch 语句生成跳转表。它们都把五个分支转化成了一张存放五个返回值的数据表和一次边界检查。

| 构建 | 跳转方式 | 查找表 | `grade` 中的基本块数 |
|---|---|---|---|
| `ledger-x86_64-O0.o`，第 33 课夹具 | `jmpq *%rax` | `.rodata+0x0`，五个 `R_X86_64_PC32` 重定位，目标 `0x91`, `0x88`, `0x7f`, `0x76`, `0x76` | 含跳转表时 8 个，不含时 3 个 |
| `ledger-x86_64-O1.o`，本次捕获 | 无，单条 `JA` | `DAT_001000b4`，`.rodata+0x14`，数值 `1, 2, 3, 4, 4` | 3 |
| `ledger-arm64-O1`，本次捕获 | 无，单条 `b.hi` | `__TEXT,__const` 中的 `0x1000007d0`，数值 `1, 2, 3, 4, 4` | 3 |

**Jump table（跳转表）：** 一张存放代码地址的表，由间接跳转指令按索引查表，从而让一条指令跳转到多个基本块之一。**Value table（值表）：** 一张存放数据的表，由加载指令按索引查表，从而让一条指令直接返回多个值之一。前者改变控制流图，后者只改变一次内存加载。在 `-O0` 下，x86-64 目标文件拥有的是前者，且在目标文件中那五个表项本身是全零字节，配合 `.rela.rodata` 中的五条重定位记录；在 `-O1` 下，两个构建使用的都是后者。

`_grade` 的 `outgoing_references` 列出了档案确实看到的两条边：一条是从 `0x100000538` 跳向 `0x10000054c` 的 `CONDITIONAL_JUMP`，另一条是从 `0x100000544` 读向 `0x1000007d0` 的 `DATA` 读取。`referenced_names` 切片将这两个目标分别标记为 `LAB_10000054c` 和 `DAT_1000007d0`。而[第 4.6 节](#s-analyze-function-and-pseudocode)中的反编译器只保留了后者的字节地址，从不列出那五个具体数值。

```figure
id: fig-4-5
kind: comparison
title: -O0 的跳转表与 -O1 的值表对比
claim: 在 -O0 下，一条经由五个重定位表项的间接跳转会到达五个分支基本块；在 -O1 下，从五个数值中做一次加载就取代了所有这些块。
caption: 按每列自上而下阅读。左列来自第 33 课夹具 ledger-x86_64-O0.o，右列来自 arm64 函数档案。绿色方框是文件中的数据，紫色方框是 Ghidra 所见结果。取自 phases/13-tools-and-protocols/33-disassembly-and-control-flow/code/fixtures 与 capture/out/06-function-grade.json。
```

[第 33 课](phases/13-tools-and-protocols/33-disassembly-and-control-flow)用重定位公式 `S + A - P` 恢复了 `-O0` 的跳转表，并对比了有跳转表与无跳转表时的控制流图：8 个基本块、11 条边，对比 3 个基本块、1 条未解析跳转。

当 Ghidra 无法解析跳转表时，各个分支基本块就会从 `callers`、`callees` 和 `basic_blocks` 中消失。档案的限制说明明确指出，未解析的计算控制流不会被表示为边。`unresolved_calls` 切片仅列出目标过程未知的调用点；而通过跳转表进行的未解析间接跳转不是函数调用，因此不会出现在该切片中。空的 `jump_tables` 列表并不能证明函数里没有 switch。请像本节这样，亲自查看跳转指令和表中的字节。

```takeaways
- 在把 `xrefs` 返回的地址称为调用者之前，先将它解析到所属的段和加载命令。
- 利用函数档案中的 `incoming_references` 判断一条引用究竟是调用还是数据引用。
- 当导出函数的 `callers: []` 为空时，应警惕函数已被内联，并去检查原本调用方的函数体。
- 根据字节实际表现命名结构：跳转表改变控制流图，值表只改变一次数据加载。
```

Sources: 本节来源：capture/out/10-mcp-07-xrefs-grade.json, capture/out/06-function-grade.json, capture/out/10-mcp-12-analyze-function-grade-label-O1.json, capture/out/10-mcp-09-analyze-function-percent-change-O1.json, capture/out/10-mcp-11-analyze-function-total-O1.json, capture/out/06-function-grade-x86_64-O1.json, capture/out/04-inspect-macho.json, capture/fixtures/ledger-arm64-O1; phases/13-tools-and-protocols/33-disassembly-and-control-flow/code/fixtures/ledger-x86_64-O0.objdump.txt; rea 6.7.0 at 27dc42d: bridge/ghidra/ReaGhidraBridge.java, src/ghidra/GhidraProviderCapabilities.ts
