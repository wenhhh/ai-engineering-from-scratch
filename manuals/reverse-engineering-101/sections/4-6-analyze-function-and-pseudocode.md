# analyze_function 与伪代码

> analyze_function 返回包含十六个切片的单份函数档案，其中的伪代码只是反编译器的解读结果，你必须对照同一记录里的汇编与字节来加以核验。

你查询了 `percent_change`，得到的却是一个返回 `ulong` 且测试了两次 `iVar2 != 0` 的函数。而源码明明返回 `int` 且只测试了一次。同一记录里的指令本身是准确的，围绕指令生成的文本则是对这些指令的一种解读。学会将这两者区分开来，正是本节的目的。

读完本节后，你可以读懂函数档案的全部十六个切片，标出哪些伪代码行直接来自指令、哪些只是反编译器的猜测，还能读懂针对不存在名称的报错。

## 函数档案 {#s-analyze-function-and-pseudocode-the-dossier}

`rea function` 是 `analyze_function` 的 CLI 名称。针对 `_grade` 的那次 CLI 运行与同一会话中的 MCP 调用生成了完全相同的 `evidence_id`：`ev_41e8ca1c` 后接 56 位十六进制数字。该 ID 是记录语义内容的哈希，文件路径与显示名称均未参与计算。[第 5.1 节](#s-the-evidence-record)会逐一阅读整条记录的每个字段，本节则专注于包含十六个切片的 `normalized_result`。

```listing
title: _grade 的伪代码、基本块与签名信息
source: capture/out/06-function-grade.json
lang: json
note: 截取自 normalized_result。procedure、assembly、引用与值流切片已省略，native_api 的参数条目也已省略。
---
"pseudocode": "\nundefined4 _grade(int param_1)\n\n{\n  uint uVar1;\n  \n  uVar1 = param_1 / 10 - 6;\n  if (uVar1 < 5) {\n    return *(undefined4 *)(&DAT_1000007d0 + (ulong)uVar1 * 4);\n  }\n  return 0;\n}\n\n",
…
"basic_blocks": [
  {
    "start": "0x100000518",
    "end": "0x10000053c",
    "successors": [
      "0x10000053c",
      "0x10000054c"
    ]
  },
  …
],
"native_api": {
  "available": true,
  "provenance": "ghidra-high-function",
  "signature_source": "default",
  "calling_convention": "__cdecl",
  …
      "data_type": "undefined4",
      "size_bytes": 4,
      "storage": "w0:4",
      "confidence": "low",
  …
  "jump_tables": [],
  "pseudocode": {
    "classification": "decompiler-generated-non-source",
    "compilable": false
  },
  …
  "limitations": [
    "Types and calling conventions are Ghidra decompiler observations, not source declarations.",
    "Register variables, compiler-generated blocks, and pointer arithmetic remain decompiler artifacts.",
    "Pseudocode is neither original source nor guaranteed to compile."
  ]
},
```

伪代码以单个 JSON 字符串存储，解码后如下：

```c
undefined4 _grade(int param_1)

{
  uint uVar1;
  
  uVar1 = param_1 / 10 - 6;
  if (uVar1 < 5) {
    return *(undefined4 *)(&DAT_1000007d0 + (ulong)uVar1 * 4);
  }
  return 0;
}
```

| 切片 | 在 `_grade` 中的值 | 所保存的内容 |
|---|---|---|
| `procedure` | 入口 `0x100000518`，函数体 60 字节 | [第 4.2 节](#s-list-procedures-and-function-bodies)中的函数标识与函数体 |
| `pseudocode` | 单个字符串 | 反编译器文本 |
| `assembly` | 15 行 | [第 4.3 节](#s-procedure-assembly)中的 Listing 文本 |
| `comments` | 空 | 入口地址处的数据库注释 |
| `callers`, `callees` | 空，空 | 仅限已解析的函数 |
| `incoming_references`, `outgoing_references` | 1, 2 | 带类型的边，见[第 4.4 节](#s-xrefs-and-the-jump-table) |
| `unresolved_calls` | 空 | 目标过程未知的调用点 |
| `referenced_strings`, `referenced_names` | 空，2 | `LAB_10000054c`, `DAT_1000007d0` |
| `basic_blocks` | 3 | 起始地址、半开结束地址、后继块 |
| `native_api` | `__cdecl`，`signature_source` 为 default | 类型、存储位置、置信度、`jump_tables` |
| `native_value_flow` | 14 个操作，12 条 def-use 边 | High P-Code，`truncated: false` |
| `facet_availability` | 八个切片，全部 `available: true` | 每个切片是否已被观察到 |
| `limitations` | 4 | 切片自身的限制说明 |

**Dossier（函数档案）：** rea 为单个函数的组合分析记录所起的名字。桥接器从五个 Ghidra 数据源组装它：FunctionManager、Listing、ReferenceManager、BasicBlockModel 与反编译器，记录级限制说明列出了全部五个来源。该记录本身带有十条限制说明，结果层再附四条，`native_api` 附三条，`native_value_flow` 附五条。请通读它们一遍——它们用 rea 自己的语言概括了本节将用实例展示的一切。

签名信息是最先应当查看的部分。`signature_source` 为 `default`，意味着没有任何分析器或用户设定过函数原型，因此每个参数与返回值都带有 `confidence: "low"`。只有当来源为 `analysis` 时，桥接器才会给出 `medium`。`native_api.pseudocode.compilable` 为 `false`，而 `native_api` 的第三条限制说明则直接硬编码在 Java 源码之中。

```figure
id: fig-4-8
kind: structure
title: _grade 函数档案的十六个切片
claim: 一份记录同时保存了单个函数的标识、文本、边、基本块、签名信息与值流，且每一部分都附带自身的边界限制。
caption: 自上而下阅读。左列是切片名称，中列是它在 _grade 中的值，右列说明该切片保存的内容。取自 capture/out/06-function-grade.json。
```

## procedure_pseudo_code：仅返回文本 {#s-analyze-function-and-pseudocode-procedure-pseudo-code-the-text-alone}

`rea decompile` 是 `procedure_pseudo_code` 的 CLI 名称。它只返回反编译文本，不附带其他切片。

```listing
title: _total 的伪代码
source: capture/out/07-decompile-total.json
lang: json
note: 截取至操作名、文本开头以及七条反编译器限制说明中的两条。
---
"operation": "procedure_pseudo_code",
"parameters": {
  "procedure": "_total"
},
"raw_result": {
  "value": "\nint _total(int *param_1,uint param_2)\n\n{\n  int iVar1;\n  ulong uVar2;\n  \n  if (0 < (int)param_2) {\n…
  "limitations": []
},
…
"limitations": [
  …
  "Pseudocode is Ghidra decompiler output, not original source and not text-equivalent to Hopper output.",
  "External functions and functions without an analyzable body return null; other decompiler failures remain explicit.",
  …
],
```

```c
int _total(int *param_1,uint param_2)

{
  int iVar1;
  ulong uVar2;
  
  if (0 < (int)param_2) {
    iVar1 = 0;
    uVar2 = (ulong)param_2;
    do {
      iVar1 = *param_1 + iVar1;
      uVar2 = uVar2 - 1;
      param_1 = param_1 + 1;
    } while (uVar2 != 0);
    return iVar1;
  }
  return 0;
}
```

桥接器为每个程序打开一个 `DecompInterface`，启用 C 输出、语法树与跳转加载且不设指令数限制。每次调用为 `decompileFunction(function, 0, monitor)`（无超时），外部函数或无函数体的函数会返回 `null`。返回的文本正是结果对象的 `getC()` 输出。

`_total` 的可读性很好。带有 `uVar2 - 1` 的 `do` 循环对应汇编中 `subs x9, x9, #0x1` 与 `b.ne` 构成的旋转循环（rotated loop）。指针类型 `int *param_1` 来自加载指令 `ldr w10, [x0], #0x4`。唯一的存疑之处是 `uint param_2`：源码写的是 `int count`，而机器指令先对 `w1` 做了一次有符号比较，随后在 `x9` 中做无符号递减计数，因此两种类型都说得通，Ghidra 只是选了其中一种。

## 文本何处不完整或有误 {#s-analyze-function-and-pseudocode-where-the-text-is-incomplete-or-wrong}

**Decompiler artifact（反编译伪迹）：** 反编译器为了表达机器码而不得不写出的伪代码行，但源码中并没有对应的语句。`native_api` 的限制说明列出了三类：寄存器变量、编译器生成的块以及指针算术。捕获中的三条记录展示了文本与指令之间的三种典型差距。

```listing
title: _percent_change 的伪代码与指令
source: capture/out/10-mcp-09-analyze-function-percent-change-O1.json
lang: json
note: 档案中的 pseudocode 字符串与完整的 assembly 数组。
---
"pseudocode": "\nulong _percent_change(ulong param_1,int param_2)\n\n{\n  uint uVar1;\n  int iVar2;\n  \n  iVar2 = (int)param_1;\n  if (iVar2 != 0) {\n    uVar1 = 0;\n    if (iVar2 != 0) {\n      uVar1 = ((param_2 - iVar2) * 100) / iVar2;\n    }\n    param_1 = (ulong)uVar1;\n  }\n  return param_1;\n}\n\n",
"assembly": [
  "0x100000500: cbz w0, 0x100000514",
  "0x100000504: sub w8, w1, w0",
  "0x100000508: mov w9, #0x64",
  "0x10000050c: mul w8, w8, w9",
  "0x100000510: sdiv w0, w8, w0",
  "0x100000514: ret"
],
```

一共六条指令。当 `before` 为零时，`cbz w0, 0x100000514` 直接跳转到 `ret`，此时 `w0` 为零并作为返回值返回；另一条路径计算 `(w1 - w0) * 100` 并用 `sdiv w0, w8, w0` 做除法。两条路径都只在 `w0` 中返回 32 位值。

但伪代码却声称该函数返回八字节的 `ulong`，且返回整个 `x0` 寄存器 `param_1`。ABI 与源码明明写的都是四字节。文本里没有任何标记提示这一差异，而记录字段中有：`return_type.data_type` 为 `ulong`，`confidence` 为 `low`，`signature_source` 为 `default`。至于第二个 `if (iVar2 != 0)`，它重复了一项指令层面只执行过一次的测试；它既不改变任何值，也不存在于机器指令中。

```figure
id: fig-4-9
kind: comparison
title: 手写源码与反编译结果的 percent_change 对比
claim: 四行源码变成了十四行伪代码，而标出的三处仅在描述寄存器本身。
caption: 先读源码，再读伪代码。玫瑰红标注依次指出了返回值位宽、重复的判零检查以及对整个寄存器的返回。取自 capture/fixtures/ledger.c 与 capture/out/10-mcp-09-analyze-function-percent-change-O1.json。
```

`_grade` 展示了第二种差距。反编译文本将查找表保留为 `*(undefined4 *)(&DAT_1000007d0 + (ulong)uVar1 * 4)`。地址是对的，元素大小也是对的，但那五个数值并不在文本里。[第 3.3 节](#s-address-to-file-offset)将 `0x1000007d0` 换算为文件偏移 2000，那里的 20 个字节才是 `1, 2, 3, 4, 4`。返回值类型是 `undefined4`，即含义未知的四字节。文本是不完整的，需要你用原始字节把它补全。

x86-64 构建的 `grade` 展示了第三种差距。其伪代码中用于设置默认返回值的那一行写成了：`uVar1 = -(param_1 >> 0x1f) ^ (uint)((ulong)((long)param_1 * 0x66666667) >> 0x3f);`。

```listing
title: x86-64 上的 grade，以表达式形式出现的默认值
source: capture/out/07-decompile-grade-x86_64-O1.json
lang: json
note: 伪代码字符串的开头，在写出默认值的那一行之后截断。
---
"value": "\nuint grade(int param_1)\n\n{\n  uint uVar1;\n  uint uVar2;\n  \n  uVar2 = param_1 / 10 - 6;\n  uVar1 = -(param_1 >> 0x1f) ^ (uint)((ulong)((long)param_1 * 0x66666667) >> 0x3f);\n…
```

这行代码背后的指令是[第 4.3 节](#s-procedure-assembly)中位于 `0x10002a` 的 `XOR EAX, EAX`。寄存器里的值明明就是零，但 Ghidra 把它写成了 `param_1` 的符号位与乘积的符号位做异或。这两个只是同一个符号位的不同写法，而反编译器没能将它们化简抵消。对于任何 `int` 它求值都等于 0，所以这行文本在数学上并不算错；但轻信文本的读者可能会误以为默认值取决于输入分数，那就大错特错了。

[第 34 课](phases/13-tools-and-protocols/34-lifting-to-pseudocode)把这段文本编译出来，并在一组输入网格上对照源码做了测试，随后还将自研提升器（lifter）的输出与 Ghidra 并排对比，逐一解释了 `percent_change`、`grade` 和 `total` 中的每一处差异。

从这三个案例可以总结出一条简短的规则：汇编切片是直接观察结果，而伪代码则是对一种衍生解读的文本记录。在转述伪代码中的任何结论之前，先对照存储位置核实类型、对照文件字节核实常量、对照基本块核实分支。

## 不存在的函数名 {#s-analyze-function-and-pseudocode-a-name-that-does-not-exist}

```listing
title: 对不存在的过程调用 analyze_function
source: capture/out/10-mcp-13-analyze-function-missing.json
lang: json
note: 请求参数、错误标志及解码后的错误对象。text 内容是单行形式的同一段 JSON。details 中的 `diagnostics` 对象已省略，其中包含运行 ID、临时路径、进程 ID、Ghidra 输出以及 `remote_code: "not_found"`。
---
"name": "analyze_function",
"arguments": {
  "procedure": "_nothing"
}
…
"isError": true
…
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
      …
    }
  }
}
```

桥接器先尝试把 `_nothing` 当作符号名，再尝试当作地址，最终以 `not_found` 失败。错误对象中的 `diagnostics` 显示了桥接器传回的远程错误码 `not_found`。客户端将远程错误码 `invalid_request`、`not_found` 和 `ambiguous` 统一映射为 `AnalysisInputError`，该错误又投影为错误码 `invalid_request`。在 MCP 中，错误作为文本连同 `isError: true` 返回给客户端，且没有结果对象。服务端日志展示了耗时花在了哪里：

```listing
title: 服务端日志中的失败调用
source: capture/out/10-mcp-server.log
lang: jsonl
note: 第 10 行和第 11 行。第一行来自桥接层，第二行来自服务层。time 与 durationMs 每次运行都会变化，此处已省略。
---
{"level":40,"time":…,"application":"rea","mode":"mcp","layer":"ghidra-bridge","method":"analyze_function","status":"error","msg":"Ghidra bridge request completed"}
{"level":40,"time":…,"application":"rea","mode":"mcp","layer":"server","tool":"analyze_function","durationMs":…,"status":"error","msg":"MCP tool execution completed"}
```

这次查找只是通过套接字向 Ghidra 发起的一次往返，总共只花了几毫秒。`retryable` 为 `true`：按[第 4.2 节](#s-list-procedures-and-function-bodies)修正名称后再次调用即可。会话仍然保持打开，Ghidra 工程也依然处于已导入状态。

## 如何阅读函数档案 {#s-analyze-function-and-pseudocode-what-to-do-with-a-dossier}

按这个顺序阅读十六个切片：先看 `procedure` 确定函数体范围，再看 `assembly` 了解处理器究竟执行了什么；接着看 `basic_blocks` 掌握控制流形状，看引用切片梳理边，最后再看 `pseudocode`。[第 5.5 节](#s-compare-and-compare-functions)对比来自两个不同构建的同一个函数档案，[第 7.2 节](#s-a-proof-harness-outside-rea)则展示了用来检验重建代码是否与原程序等价的测试套件。

想亲眼看看每行伪代码是如何一步步推导出来的，可以运行[反编译器内部机制](https://aiengineeringfromscratch.com/inside-a-decompiler)交互演示。它分九个工位把 x86-64 夹具目标文件中的 `percent_change` 从文件头一路反编译到伪代码。页面上展示的指令、中间表示与伪代码与第 34 课里的课程提升器打印出的结果一致。把构建切换为 `-O0`，就能看到栈槽变成局部变量；把符号关掉，就能看到函数名变成未知符号。

```takeaways
- 在信任伪代码里的任何类型之前，先检查 `signature_source` 与参数的 `confidence`。
- 对照汇编指令和文件字节，核实伪代码文本里的每一个常量和查表地址。
- 将 `compilable: false` 视为伪代码文本的固有属性，不要把它当作缺陷上报。
- 遇到未知名称时，预期会收到 `retryable: true` 的 `invalid_request`，修正名称后重试即可。
```

Sources: 本节来源：capture/out/06-function-grade.json, capture/out/10-mcp-10-analyze-function-grade-O1.json, capture/out/07-decompile-total.json, capture/out/07-decompile-grade-x86_64-O1.json, capture/out/10-mcp-09-analyze-function-percent-change-O1.json, capture/out/10-mcp-11-analyze-function-total-O1.json, capture/out/10-mcp-12-analyze-function-grade-label-O1.json, capture/out/10-mcp-13-analyze-function-missing.json, capture/out/10-mcp-server.log, capture/fixtures/ledger.c, capture/fixtures/ledger-arm64-O1; rea 6.7.0 at 27dc42d: src/cliCommandNames.ts, src/domain/evidence.ts, src/ghidra/GhidraProviderCapabilities.ts, src/ghidra/GhidraProviderClient.ts, src/domain/analysisErrorProjection.ts, src/server/toolResult.ts, bridge/ghidra/ReaGhidraBridge.java; the Inside a Decompiler machine: scripts/decompiler-machine/fixture.mjs, scripts/decompiler-machine/model.mjs
