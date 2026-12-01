# procedure_assembly

> procedure_assembly 以单个字符串形式返回某个函数的 Ghidra Listing 反汇编文本，每行一条指令，地址在前且不含机器码字节。

你想看看处理器是如何执行 `grade` 里那个除以十的操作的。C 源码写的是 `score / 10`，但 arm64 代码里根本没有除法指令——读懂其中的缘由是汇编教给我们的第一课。

读完本节后，你可以读懂 `_grade` 的全部 15 条指令，将它们划分成三个基本块，并解释为什么要乘以 `0x66666667`。

## 调用与文本输出 {#s-procedure-assembly-the-call-and-the-text}

```listing
title: 针对 _grade 的 procedure_assembly 调用
source: capture/out/10-mcp-06-procedure-assembly-grade.json
lang: json
note: 请求参数与结果开头。结果是带换行符的单个字符串，第二行之后已省略。
---
"name": "procedure_assembly",
"arguments": {
  "procedure": "_grade"
}
…
"normalized_result": "0x100000518: mov w8, #0x6667\n0x10000051c: movk w8, #0x6666, LSL #16\n…
```

桥接器解析出该过程、无上限地扫描其所有指令、将每条指令渲染为文本，并附上任何无返回调用警告。记录携带一条限制说明：“Assembly is Ghidra Listing text and does not claim textual equivalence with Hopper output.” 这段文本是 Ghidra 的渲染格式，因此寄存器名称、立即数写法和空格排版都遵循 Ghidra，而非 clang 或 `llvm-objdump`。

[第 4.6 节](#s-analyze-function-and-pseudocode)的函数档案将同样的内容保存为字符串数组，阅读起来更加清晰：

```listing
title: _grade 的十五条指令
source: capture/out/06-function-grade.json
lang: json
note: 档案中的完整 assembly 数组。
---
"assembly": [
  "0x100000518: mov w8, #0x6667",
  "0x10000051c: movk w8, #0x6666, LSL #16",
  "0x100000520: smull x8, w0, w8",
  "0x100000524: lsr x9, x8, #0x3f",
  "0x100000528: asr x8, x8, #0x22",
  "0x10000052c: add w8, w8, w9",
  "0x100000530: sub w8, w8, #0x6",
  "0x100000534: cmp w8, #0x4",
  "0x100000538: b.hi 0x10000054c",
  "0x10000053c: adrp x9, 0x100000000",
  "0x100000540: add x9, x9, #0x7d0",
  "0x100000544: ldr w0, [x9, w8, UXTW #0x2]",
  "0x100000548: ret",
  "0x10000054c: mov w0, #0x0",
  "0x100000550: ret"
],
```

## 阅读这十五条指令 {#s-procedure-assembly-reading-the-fifteen-instructions}

参数 `score` 通过 `w0`（`x0` 的低 32 位）传入，返回值同样放在 `w0` 中离开。我们可以分四组阅读这段代码。

前两行构造了一个常量：`mov w8, #0x6667` 设置低 16 位，`movk w8, #0x6666, LSL #16` 插入高 16 位，于是 `w8` 变为 `0x66666667`。

接下来四行在没有除法指令的情况下完成除以 10。`smull x8, w0, w8` 将两个 32 位有符号数相乘得到 64 位乘积。`asr x8, x8, #0x22` 将乘积算术右移 34 位，而 `lsr x9, x8, #0x3f` 取出其符号位。`add w8, w8, w9` 加上符号位，从而修正负数分数的舍入方向。最终结果正是遵循 C 向零截断规则的 `score / 10`。[第 34 课](phases/13-tools-and-protocols/34-lifting-to-pseudocode)证明了乘以 `0x66666667` 再右移 34 位对任意 32 位 `int` 都能给出精确商。

随后的三行实现 switch 分支。`sub w8, w8, #0x6` 把 6 到 10 的分支值映射为 0 到 4 的索引。`cmp w8, #0x4` 与 `b.hi 0x10000054c` 将任何大于 4 的值送往默认分支。由于比较是无符号的，负数分数算出的负索引同样会被送往默认分支。一条无符号比较跳转指令同时处理了 `default` 标签与所有小于 6 的分支。

最后六行是两条返回路径。`adrp x9, 0x100000000` 和 `add x9, x9, #0x7d0` 算出地址 `0x1000007d0`，也就是[第 3.2 节](#s-inspect-binary-layout-and-the-load-image)中的 `__TEXT,__const` 起点。`ldr w0, [x9, w8, UXTW #0x2]` 从该基址加上四倍索引的位置加载一个 32 位字。文件偏移 2000 处的 20 个字节按小端序 32 位字读出正是 `1, 2, 3, 4, 4`，于是这次加载直接返回对应等级。默认路径则是 `mov w0, #0x0` 后跟 `ret`。

```figure
id: fig-4-4
kind: state
title: _grade 的三个基本块
claim: Ghidra 的 basic_blocks 在唯一的条件分支处将十五条指令切分成三个块，而两个叶块都以 ret 结束且没有后继。
caption: 从顶部基本块开始阅读。箭头表示第一个基本块的两个后继，每个叶块的 successors 列表均为空。取自 capture/out/06-function-grade.json。
```

**Basic block（基本块）：** 只有一个顶部入口和一个底部出口的一段连续指令；控制流只能从第一条指令进入，也只能在最后一条指令之后离开。档案的 `basic_blocks` 为 `_grade` 列出了三个基本块：`0x100000518` 到 `0x10000053c`（后继为 `0x10000053c` 与 `0x10000054c`），以及两个没有后继的叶块。[第 33 课](phases/13-tools-and-protocols/33-disassembly-and-control-flow)从原始字节出发编写了解码器与基本块切分器，得出了完全一致的划分。

## x86-64 上的同一函数 {#s-procedure-assembly-the-same-function-on-x86-64}

```listing
title: x86-64 目标文件中的 grade
source: capture/out/06-function-grade-x86_64-O1.json
lang: json
note: x86-64 档案中的完整 assembly 数组。Ghidra 使用带大写助记符的 Intel 语法渲染 x86。
---
"assembly": [
  "0x100010: MOVSXD RAX, EDI",
  "0x100013: IMUL RAX, RAX, 0x66666667",
  "0x10001a: MOV RCX, RAX",
  "0x10001d: SAR RCX, 0x22",
  "0x100021: SHR RAX, 0x3f",
  "0x100025: ADD ECX, EAX",
  "0x100027: ADD ECX, -0x6",
  "0x10002a: XOR EAX, EAX",
  "0x10002c: CMP ECX, 0x4",
  "0x10002f: JA 0x0010003d",
  "0x100031: MOV EAX, ECX",
  "0x100033: LEA RCX, [0x1000b4]",
  "0x10003a: MOV EAX, dword ptr [RCX + RAX*0x4]",
  "0x10003d: RET"
],
```

十四条指令，形态完全一致。乘法浓缩为一条指令 `IMUL RAX, RAX, 0x66666667`，两次移位依然是 34 和 63。`XOR EAX, EAX` 在比较之前就先把默认返回值清零，因此默认路径无需额外的基本块，整个函数只有一个 `RET`。值表位于 `0x1000b4`，即 `.rodata` 加 `0x14`。反汇编清单将其直接显示为常数地址，是因为 Ghidra 在加载目标文件时已经应用了重定位。[第 4.6 节](#s-analyze-function-and-pseudocode)还会回到这行 `XOR`，因为反编译器用一种掩盖了“零”的写法来表达它。

## 无返回警告的去向 {#s-procedure-assembly-where-the-no-return-warnings-go}

对于 `_grade`，`raw_result.limitations` 是空的。当函数调用了被 Ghidra 标记为“永不返回”的函数时，扫描可能会在那里提前截断，该列表就会记下相应的调用点。在 macOS 和 Linux 上，rea 会在导入后运行一个修复脚本，清除六个常见库函数名上错误的无返回标记，因此你在这里读到的函数体都是已经修复过的。文档说明了未清除的标记会造成什么后果：被 Ghidra 推断为无返回的调用，可能会在它后面的字节之前就提前结束函数体 {{ghidra §Admitted function-analysis semantics}}。

```takeaways
- 分组阅读汇编指令：常量构造、算术运算、比较与跳转、返回路径。
- 把“减法后的无符号比较”视为同时拒绝负数的边界检查。
- 识别 `adrp` 与 `add` 配对指向的表，并到对应的文件偏移读取其中的字节。
- 在信任函数体大小前，先检查 `raw_result.limitations` 中是否有终结调用警告。
```

Sources: 本节来源：capture/out/10-mcp-06-procedure-assembly-grade.json, capture/out/06-function-grade.json, capture/out/06-function-grade-x86_64-O1.json, capture/out/04-inspect-macho.json, capture/fixtures/ledger-arm64-O1, capture/fixtures/ledger.c; rea 6.7.0 at 27dc42d: bridge/ghidra/ReaGhidraBridge.java, src/ghidra/GhidraProviderCapabilities.ts; rea docs/ghidra-provider.md
