# 逆向工程全景：发展历史、工具家族与反编译器构造（The Reverse Engineering Landscape: History, Tool Families, and How a Decompiler Is Built）

> 五款工具读取同一个目标文件，却给出四个地址、三种基本块数量，以及同一条 switch 语句的两种解释——本课将构建一套对比测试框架，看清各自究竟为何如此。

**Type:** Build
**Languages:** Python、TypeScript、C、x86-64 汇编、Java（1 个 Ghidra 脚本）
**Prerequisites:** 阶段 13 · 32（从零构建 ELF 解析器）、阶段 13 · 33（反汇编与控制流）、阶段 13 · 34（提升为伪代码）
**Time:** 约 150 分钟

## 学习目标（Learning Objectives）

- 将该领域的主要工具置于 1973 至 2026 年的带日期时间线上，并指出每个工具所属的家族。
- 说出反编译器的八个阶段，以及 Ghidra、Binary Ninja、Hex-Rays、radare2、rizin 和 angr 在每个阶段使用的术语。
- 将同一条指令分别提升（Lift）为 ESIL、RzIL、P-code 和 VEX，并解释哪些形式会即时写入标志位，哪些形式保存延迟计算块（Thunk）。
- 将五款工具给出的地址归约到同一个 `.text` 偏移量，并在单个函数上验证该归约。
- 构建一套对比测试框架，读取捕获的工具输出，报告各工具在指令起始位置、基本块、边以及函数起始位置上的一致性。
- 根据捕获的证据，指出每款工具在何处凭空构造代码、遗漏代码，或在间接跳转处停滞。

## 问题（The Problem）

你让智能体总结三款逆向工程工具对 `ledger-x86_64-O1.o` 中 `grade` 函数的分析结果。智能体分别运行三款工具并读取三份反汇编清单，报告该函数在一个工具中位于 `0x08000050`，在另一个工具中位于 `0x400010`，在第三个工具中位于 `0x100010`，从而得出结论：各工具对函数所在位置存在分歧。

实际上工具们达成了一致。该文件是可重定位目标文件（Relocatable object），本身没有加载地址，因此每个工具各自选定了一个基址。减去每个工具分配给 `.text` 节的地址后，所有结果都是 `0x10`。智能体直接比较了原始地址，因为没有任何机制告诉它这些地址在各工具中的含义。

随后，同一名智能体读取 `-O0` 构建版本中的 `grade`，报告四款工具分别给出了 3、8、8 和 9 个基本块。这四个数字都真实存在：一款工具停在了 `jmp rax`；两款工具通过重定位表解析出了跳转表；另一款工具则在跳转指令处拆分了基本块以放置标签。没有背后原因的基本块数量，只是一个缺乏依据的数字。

在信任任何这类数字之前，本课为你提供所需的全景图。第 32 至 36 课已经构建了一个解码器、一个提升器（Lifter）、一份证据记录和一次重建验证。本专题的后半部分将它们与业界常用工具并列对比。为此，你需要了解该领域的历史、工具所属的家族、每个反编译器都运行的流水线，以及一套在你自己编译的目标文件上对比各工具输出的测试框架。

```figure
re-37-field-map
```

## 带日期的五十三年演进（Fifty-Three Years in Dated Steps）

逆向工程领域的历史比绝大多数现存工具都要悠久。下文每个日期在“延伸阅读”中均有原始出处。

### 1973 至 1991 年：先有调试器，后有反汇编器（1973 to 1991: debuggers first, then disassemblers）

最早的反编译学位论文诞生于 1973 年。斯坦福大学的 Hollander 与普渡大学的 Housel 各自完成了相关论文，如今主要通过文献引用为人所知。那一时期的实用工具主要是调试器。Maranzano 和 Bourne 于 1977 年在贝尔实验室撰写了 `adb` 教程，该调试器于 1979 年随 UNIX V7 发布。Tim Paterson 编写的 `DEBUG`（内置 8086 反汇编器）于 1981 年 8 月随 PC-DOS 1.00 发布。Richard Stallman 的 GDB 于 1986 年开始分发。SoftICE 于 1987 年将内核级调试器带到了 DOS 平台。

批处理反汇编器紧随其后。V Communications 于 1988 年推出的 Sourcer 能对 DOS 程序进行多遍扫描，并生成带注释的清单。GNU binutils 于 1988 年以未编号快照形式起步，其中 `objdump` 带有 1990 年的版权声明。Ilfak Guilfanov 于 1991 年 1 月写下 IDA 的第一行代码，并于 1991 年 5 月 20 日以共享软件形式发布了 IDA 0.1。

### 1991 至 2009 年：交互式反汇编器与首批反编译器（1991 to 2009: interactive disassemblers and the first decompilers）

Cristina Cifuentes 于 1994 年 7 月在昆士兰科技大学（QUT）完成了博士论文《Reverse Compilation Techniques》。她的反编译器 `dcc` 将 i80286 DOS 程序转换为 C 代码，而她与 Gough 在 1995 年合著的论文确立了此后所有反编译器沿用的阶段划分。随后，REC 于 1997 年发布，Boomerang 于 2002 年发布——后者是首个采用 BSD 许可证的开源反编译器。

IDA 于 1996 年在 DataRescue 成为商业产品，1999 年加入插件 SDK，并随后移交至 2005 年成立的 Hex-Rays 公司。Hex-Rays Decompiler 1.0 于 2007 年 9 月 17 日发布。同年，Mike Van Emmerik 提交了论文《Static Single Assignment for Decompilation》，将静态单赋值（SSA）确立为反编译器数据流分析的核心。Halvar Flake 于 2004 年发表的《Structural Comparison of Executable Objects》开创了二进制比对（Diffing）家族，BinDiff 于 2004 年 8 月正式发售。

radare 于 2006 年 2 月作为一个支持 64 位偏移量的取证十六进制编辑器起步；其基于 LGPL-3.0 的模块化重写版本 radare2 于 2009 年 3 月 7 日发布首个版本。

### 2009 至 2019 年：分析框架与中间表示（2009 to 2019: frameworks and intermediate representations）

LLDB 于 2010 年 6 月 8 日作为 LLVM 子项目公布。采用 BIL 中间语言的二进制分析平台 BAP 于 CAV 2011 亮相。Google 于 2011 年 3 月 1 日收购了 BinDiff 的开发商 zynamics。Hopper 于 2011 年底左右上架 Mac App Store。Matt Godbolt 于 2012 年创办 Compiler Explorer，让 C++ 程序员能直观看到编译器生成的汇编代码。

angr 于 2013 年 8 月写下第一行代码。Phoenix 论文（Schwartz、Lee、Woo、Brumley，USENIX Security 2013）在 8,676 个函数上仅用 40 条 `goto` 语句实现了保持语义的结构化重构。DREAM（Yakdan 等人，NDSS 2015）通过不依赖特定模式的结构化算法消除了 `goto` 语句。Vector 35 成立于 2015 年 1 月 14 日，Binary Ninja 于 2016 年 7 月 23 日带着其 Low Level IL 与 Python API 正式发售。angr 于 2015 年公开发布，并在 2016 年 8 月的 DARPA 网络大挑战（Cyber Grand Challenge）中获得第三名。BinDiff 于 2016 年 3 月转为免费。Cutter 1.0 于 2017 年 12 月为 radare2 提供了 Qt 图形界面。2018 年，Guilfanov 在 Recon 上发表《Decompiler internals: microcode》，首次公开介绍了 Hex-Rays 的中间表示（IR）。

### 2019 至 2026 年：开源反编译器与研究转向（2019 to 2026: open decompilers and the research turn）

2019 年 3 月 5 日，美国国家安全局（NSA）在 RSA 大会上以 Apache-2.0 协议发布了 Ghidra 9.0，一个月后在 GitHub 上开放了完整源码。angr 8.19.2.4 同年加入了初步的反编译器。Binary Ninja 2.0 于 2020 年 5 月 20 日发布其 High Level IL 反编译器。Rizin 于 2020 年 12 月 8 日宣布从 radare2 分叉，Cutter 团队也随之迁往 Rizin。IDA Freeware 7.6 于 2021 年 5 月增加了云端 x64 反编译器。

BinDiff 8 于 2023 年 9 月 25 日以 Apache-2.0 协议开源。SAILR（Basque 等人，USENIX Security 2024）成为 angr 的默认结构化器，并指出只应消除多余的 `goto` 语句，因为 Linux 6.1 源码本身就包含 3,754 处 goto。Binary Ninja 4.0 于 2024 年 2 月新增免费版（Free edition），IDA 9.0 则新增用于无头运行（Headless）的 `idalib`。基于学习型反编译器的研究论文从 SLaDe（2023）到 LLM4Decompile（2024）、DecompileBench（2025），一直延续到 2026 年的两项研究——分别探讨智能体辅助的可读性优化，以及能提高重编译率却降低语义保真度的反编译器问题。

本课实际运行的版本为截至 2026 年 10 月 14 日的当前版本：Ghidra 12.1.4（2026 年 9 月 21 日）、radare2 6.2.4（2026 年 10 月 5 日）、rizin 0.9.1（2026 年 6 月 29 日）和 angr 10.0.3（2026 年 10 月 10 日）。Binary Ninja 6.0 "Krypton"（2026 年 9 月 3 日）与 IDA 9.4（2026 年 7 月 13 日）是当前的闭源商业工具，本课未直接运行这两款工具。

## 工具家族（The Tool Families）

工具按其产出内容划分家族。同一个程序往往会让多个家族产生重叠，而大部分混淆正是从这些重叠处开始的。

### 反汇编器（Disassemblers）

线性扫描（Linear sweep）从代码节的第一个字节解码到最后一个字节。GNU `objdump -d` 和 `llvm-objdump -d` 都采用这种方式，且两者都不构建控制流图。GNU `objdump` 将符号视为指令边界并在符号之间扫描。binutils 2.47（2026 年 7 月 26 日）采用 GPL-3.0-or-later 协议；LLVM 23.1.3 采用带 LLVM 例外条款的 Apache-2.0 协议。Apple 命令行工具随附的 `llvm-objdump` 标识为 "Apple LLVM version 17.0.0"，本课捕获的正是该版本。

交互式反汇编器从已知入口点开始运行递归下降（Recursive descent），结合启发式方法搜索函数起始位置，并维护数据库。IDA Pro（处理器模块、自动分析队列、FLIRT 签名）、Ghidra（`Disassembler` 加 Auto Analysis 分析器）、Binary Ninja（先递归下降，再对未知区域线性扫描）、Hopper、radare2 与 rizin（`aa`、`aaa`、`af`，以 Cutter 和 iaito 作为图形界面）都属于这一家族。Andriesse 等人（USENIX Security 2016）在编译器生成的二进制文件上评测了其中九款工具：指令识别准确率接近 100%，而最困难的原语是函数起始位置识别，漏报率高达 20% 以上。

### 反编译器（Decompilers）

商业反编译器包括：Hex-Rays Decompiler（支持从 x86 到 RISC-V 的十二个目标架构家族）、Binary Ninja 的 HLIL 及其 Pseudo C 渲染，以及 Hopper 的伪代码视图。开源反编译器包括：Ghidra 反编译器（基于 Apache-2.0 的 C++ 引擎，r2ghidra 与 rz-ghidra 将其作为插件复用，pypcode 则复用其提升器）、angr 基于 AIL 与 SAILR 结构化器的反编译器（BSD-2-Clause）、JavaScript 编写的 r2dec 与 jsdec，以及作为历史先驱的 Boomerang 和 `dcc`。radare2 还内置了 `pdc`，即“类 C 语法的伪反汇编输出”；而 rizin 没有内置反编译器，在 rizin 0.9.1 中不存在 `pdc` 命令，`pdg` 则需要安装 rz-ghidra 插件。

### 调试器（Debuggers）

调试器包括带 GEF 和 pwndbg 前端的 GDB（1986）、LLDB（2010）、支持时间旅行调试（Time Travel Debugging）的 WinDbg（2017）、OllyDbg（2014 年停止更新）、x64dbg（GPL-3.0，2014）、带 Python 连接器的 Ghidra Debugger、Binary Ninja 调试器，以及 radare2 和 rizin 的内置调试器。第 42 课将在你自己的构建产物上使用其中两款调试器。

### 二进制分析框架（Binary analysis frameworks）

Andriesse 列举的框架包括 angr（VEX IR、符号执行、`CFGFast` 与 `CFGEmulated`、反编译器）、BAP（BIL、OCaml）、Dyninst、Jakstab 和 ByteWeight。Ghidra 可通过 PyGhidra 作为库调用，Binary Ninja 可通过 `import binaryninja` 调用，IDA 则通过 `idalib` 调用。

### 格式与引擎库（Format and engine libraries）

LIEF 1.0.0（2026 年 7 月 12 日，Apache-2.0）可解析 ELF、PE、Mach-O、COFF 及 Android 格式。CLE（“CLE Loads Everything”）是 angr 的加载器。Capstone 5.0.9（2026 年 5 月 28 日，BSD-3-Clause）负责解码，Keystone 0.9.2（GPL-2.0）负责汇编，Unicorn 2.1.4（GPL-2.0）负责模拟执行。radare2 6.2.4 内置 Capstone 5，而 rizin 0.9.1 同时集成了 Capstone、Zydis 与 tree-sitter。

### 二进制比对工具与编译器侧查看器（Diffing tools and compiler-side viewers）

这一类包括 BinDiff 8（Apache-2.0）及其用于 IDA Pro、Binary Ninja 和 Ghidra 的 BinExport 12 插件，作为 IDA 插件的 Diaphora 3.4.3（2026 年 10 月 11 日，AGPL-3.0），以及 `radiff2` 和 `rz-diff`。Compiler Explorer（BSD-2-Clause）展示编译器为一段源码生成的汇编，恰好与列表中其他工具处于相反方向。第 44 课将深入使用比对家族工具。

### 版本、许可证与本课实测范围（Versions, licences, and what this lesson ran）

| 工具 | 2026-10-14 记录版本 | 许可证 | 无头入口 | 本课是否实测 |
|---|---|---|---|---|
| Ghidra | 12.1.4 | Apache-2.0 | `analyzeHeadless`, `pyghidra.start()` | 是，全部四个目标文件 |
| radare2 | 6.2.4 | LGPL-3.0 | `r2 -qc '<cmds>' file`, `rabin2` | 是 |
| rizin | 0.9.1 | LGPL-3.0 | `rizin -qc '<cmds>' file`, `rz-bin` | 是 |
| angr | 10.0.3 | BSD-2-Clause | `angr.Project`（Python） | 是 |
| llvm-objdump | Apple LLVM 17.0.0 | Apache-2.0（含 LLVM 例外） | `llvm-objdump -d -r` | 是 |
| Binary Ninja | 6.0 "Krypton" | 商业软件；免费版限非商用 | 需 Commercial、Ultimate 或无头许可证的 `binaryninja.load()` | 否，仅依据文档 |
| IDA Pro | 9.4 | 商业订阅；IDA Free 限非商用 x86 与 x86-64 | `idat`, `ida -A -S`, `idalib` | 否，仅依据文档 |
| Hopper | 6.6.0 | 商业软件，买断制 | 无公开无头接口 | 否，仅依据文档 |
| Cutter | 2.5.0 | GPL-3.0 | 基于 rizin 的图形界面 | 否 |

Binary Ninja 免费版仅支持反编译 x86、x86-64、ARMv7 与 AArch64，且不提供 API。IDA Free 不含 IDAPython、SDK 与 `idalib`，且反编译器运行在云端。本课中关于这两款工具的所有描述均来自其官方文档与发行说明，图中也将其标记为未实测。

## 逐阶段拆解反编译器流水线（The Decompiler Pipeline, Stage by Stage）

Cifuentes 于 1994 年将反编译划分为七个阶段：词法语法分析、语义分析、中间代码生成、控制流图生成、数据流分析、控制流分析与代码生成。她进一步将其分成依赖机器的前端、与机器和语言无关的中端，以及依赖目标语言的后端。此后的每款反编译器都保留了这一结构，只是对各部分重新命名。下表列出了本课采用的八个阶段以及各工具的对应名称；交互图展示了同一张表，并支持按工具列筛选查看。

| 阶段 | Ghidra | Binary Ninja | Hex-Rays / IDA | radare2 | rizin | angr |
|---|---|---|---|---|---|---|
| 加载器 | `ElfLoader`, `MachoLoader`, `PeLoader`; `.ldefs` 选择语言 | `BinaryView`, `BinaryViewType` | 加载器模块（`LDSC`） | RBin (`rabin2`) | RzBin (`rz-bin`) | CLE (`cle.Loader`, `main_object`) |
| 反汇编 | `Disassembler`; 编译为 `.sla` 的 SLEIGH `.slaspec`; 分析器 "Disassemble Entry Points", "Function Start Search" | 架构插件; 先递归下降，再线性扫描 | 处理器模块 (`ana.cpp`, `emu.cpp`, `out.cpp`); 自动分析队列; FLIRT | RArch 插件输出 `RAnalOp`; `aa`, `aaa`, `af` | RzAnalysis 插件; `aa`, `aaa`, `af` | Capstone 基本块; `CFGFast` 函数起始搜索 |
| CFG 恢复 | "Generate Basic Blocks and the CFG"; `BlockGraph`; "Decompiler Switch Analysis" | `Function`, `BasicBlock`; "Control Flow Graph (CFG) Analysis" 阶段 | `mbl_graph_t`，在 `MMAT_LOCOPT` 阶段就绪 | `afb`, `agf`, `aab` | `afb`, `agf`, `aab` (Nucleus) | `CFGFast`, `CFGEmulated`; `kb.functions`; IRSB |
| 提升 | "Generate Raw P-code"; 位于 `ram`, `register`, `const`, `unique` 空间的 Varnode | Lifted IL, LLIL, Mapped MLIL, MLIL | microcode (`minsn_t`, `mop_t`); `MMAT_GENERATED` | ESIL (`asm.esil`, `ae`) | RzIL (`aoi`, `aez`) | VEX (`pyvex.lift`, IRSB)，随后转为 AIL |
| SSA | `Heritage`, `ActionHeritage`; `MULTIEQUAL`, `INDIRECT` | LLIL SSA, MLIL SSA, HLIL SSA; `HLIL_VAR_PHI` | 无具名 SSA; 在 `MMAT_GLBOPT1` 至 `3` 进行使用-定义数据流分析 | 无; ESIL 面向模拟执行 | 无; RzIL 面向模拟执行 | `_stage_transform_to_ssa_level0` 与 `level1`; `SeqNodeDephication` |
| 数据流与类型 | `ActionDeadCode`, `ActionInferTypes`, `Rule` 规则池; 来自 `.cspec` 的原型 | MLIL 常量传播、变量与类型分析; `analyzeReturns` | "Transform microcode"; `MMAT_CALLS`, `MMAT_GLBOPT`, `MMAT_LVARS`; TIL | `afv`, `afc`, `aaft`; ESIL 模拟执行 | `afv`, `afc`, `aft` | `CallingConventionAnalysis`, `VariableRecoveryFast`, `Typehoon` |
| 结构化 | `CollapseStructure`; `BlockIf`, `BlockWhileDo`, `BlockSwitch`, `BlockGoto` | `HLIL_IF`, `HLIL_WHILE`, `HLIL_SWITCH`; 位于 `root` 的 AST | "Generate ctree"; 结构分析; goto 区域 | `pdc`; `pdd` (r2dec); `pdg` (r2ghidra) | `pdg` (rz-ghidra); jsdec | `RegionIdentifier`; 带 `SAILRStructurer` 的 `RecursiveStructurer` |
| 代码生成 | "Emit Final C Tokens"; `PrintC`, `ActionNameVars`, `ActionSetCasts` | HLIL 渲染; Pseudo C, Pseudo Rust, Pseudo Python | "Beautify ctree; Print ctree"; `cfunc_t` | `pdc`, `pdd`, `pdg` 文本输出 | `pdg` 文本输出 | `CStructuredCodeGenerator`; `codegen.text` |

### 加载器（Loader）

加载器负责解析容器格式、映射各节（Section）并读取符号与重定位表。在可重定位目标文件中尚未分配地址，因此加载器会自行选定一个基址。radare2 和 rizin 将文件映射到 `0x08000000`，由于 `.text` 位于文件偏移 `0x40`，该节就落在了 `0x08000040`。CLE 将 `.text` 放在 `0x400000`。Ghidra 的 `ElfLoader` 将其放在 `0x100000`。而 `llvm-objdump` 只打印节内偏移，完全不使用基址。

加载器在重定位处理上也各有差异。Ghidra 在导入时处理重定位，CLE 也会应用它们。radare2 在打开目标文件时会打印一条提示，说明重定位尚未应用，而设置 `bin.relocs.apply=true` 可以改变这一行为。加载器如何对待重定位，直接决定了后续每个阶段能看到什么——你将在下文的 `-O0` 跳转表案例中看到这种影响。

### 反汇编（Disassembly）

第 33 课已经手工实现了线性扫描与递归下降两种方法。上表中除 `llvm-objdump` 之外的所有工具都会先执行递归下降，再叠加函数起始位置搜索。Binary Ninja 的文档按顺序列出了这些阶段：Recursive Descent（递归下降）、Call Target Analysis（调用目标分析）、CFG Analysis（称为“对未知区域的线性反汇编”）以及 Tail Call Analysis（尾调用分析）。Ghidra 按优先级依次运行分析器，其中 "Disassemble Entry Points" 与 "Function Start Search" 排在靠前位置。IDA 维护多条按优先级排列的自动分析队列，并用 FLIRT 签名识别库代码。angr 的 `CFGFast` 文档记录了函数起始位置的四个来源：符号表、序言（Prologue）扫描、调用目标，以及对剩余字节的完整扫描。正是最后一个来源导致 angr 会在对齐填充（Padding）字节上凭空构造出函数。

### CFG 恢复（CFG recovery）

各工具切分基本块的方式与第 33 课一致，只有一处差异需要实际测量。angr 会在 `call` 指令处结束一个基本块，因为它的 IRSB 是单入口、多出口的基本块，而调用被视为出口之一。Ghidra、radare2 和 rizin 则会穿过调用指令继续延伸基本块。在 `-O0` 的 `grade_label` 函数中（该函数内部调用 `grade`），angr 报告 2 个基本块，而其余三款工具均报告 1 个。两者看到的机器指令完全相同。

### 提升（Lifting）

Binary Ninja 将提升定义为“从较低层级的语言翻译为被视为更高层级的中间语言”。不同 IR 的设计目标各不相同。P-code 和 VEX 专为分析与反编译而设计；ESIL 和 RzIL 则面向模拟执行，因此都没有 SSA 阶段。Hex-Rays 的 microcode 起初是包含 72 个操作码的类 RISC 代码，随后经历从 `MMAT_GENERATED` 到 `MMAT_LVARS` 的成熟度演进。Binary Ninja 先提升为 Lifted IL，接着在 LLIL 中将标志位折叠进条件表达式，并在 MLIL 中“将寄存器与内存访问转换为变量”。下一节将把其中四种 IR 并排展示在同一条指令上。

### SSA

Van Emmerik 的博士论文列出了 SSA 为反编译器带来的收益：表达式传播、不依赖 ABI 假设的参数与返回值识别、寄存器保存分析、转化为稀疏数据流问题的类型分析，以及间接跳转与调用分析。Ghidra 将其 SSA 构建过程称为 `Heritage`，并新增了两个只存在于图中的操作：`MULTIEQUAL`（对应 phi 节点）与 `INDIRECT`（表示副作用）。Binary Ninja 在每一层 IL 上都提供 SSA 形式。angr 在 `Clinic` 中包含两个 SSA 阶段。Hex-Rays 没有显式命名的 SSA 形式，而是在全局优化遍中执行使用-定义（use-def）数据流分析。ESIL 和 RzIL 则完全没有 SSA。

### 数据流与类型（Data flow and types）

Ghidra 的主化简循环会反复运行 "Eliminate Dead Code"（死代码消除）、"Propagate Local Types"（局部类型传播）和 "Perform Term Rewriting"（项重写），直到不再发生变化，其中重写工作由一组 `Rule` 对象池完成。Hex-Rays 会变换 microcode，在 `MMAT_CALLS` 阶段检测调用参数，并在 `MMAT_LVARS` 阶段分配局部变量。angr 运行 `CallingConventionAnalysis`、`VariableRecoveryFast` 以及实现了 Noonan、Loginov 和 Cok 多态类型推断算法的 `Typehoon`。第 41 课将专门讨论这一阶段。

### 结构化（Structuring）

Ghidra 的 `CollapseStructure` 搜索与已知结构匹配的子图，将其折叠为单个节点，在遇到卡住的情况时移除一条边并标记为非结构化。Hex-Rays 将 CFG 归约为 `if`、`while`、`do` 和 `switch`，其余部分保留为 goto 区域。angr 识别单入口单出口区域，默认使用 `SAILRStructurer` 进行结构化，也提供 `PhoenixStructurer` 和 `DreamStructurer` 作为替代方案。第 34 课已经手写过一个结构化器。

### 代码生成（Emission）

Ghidra 在 `ActionNameVars` 和 `ActionSetCasts` 之后，通过带 Oppen 美化打印器的 `PrintC` 输出 C 词法单元。Hex-Rays 对 ctree 进行美化并打印。Binary Ninja 将 HLIL 渲染为 Pseudo C、Pseudo Rust 或 Pseudo Python。angr 返回 `codegen.text`。radare2 则打印 `pdc`、`pdd` 或 `pdg`。

## 四种 IR 中的同一条指令（One Instruction in Four IRs）

以 `48 83 ec 10`（即 `subq $0x10, %rsp`）为例，先用第 33 课的规则在纸上手动解码：

1. `48` 是带 `W = 1` 的 REX 前缀，表示操作数为 64 位。
2. `83` 是带 8 位立即数的第 1 组算术操作码，ModRM 的 reg 字段决定具体运算。
3. `ec` 是 ModRM 字节 `11 101 100`。`mod = 11` 为寄存器寻址模式；`reg = 101` 即 `/5`，对应 `sub`；`r/m = 100` 对应 `%rsp`。
4. `10` 是立即数 16。

四个提升器都收到了这四个字节。夹具文件中保存了精确命令和完整输出文本。

来自 radare2 6.2.4 的 ESIL 是一条由逗号分隔的 30 个词元的字符串：

```text
16,0x8000000000000000,-,!,16,rsp,-=,63,$o,^,of,:=,63,$s,sf,:=,$z,zf,:=,$p,pf,:=,64,$b,cf,:=,4,$b,af,:=
```

它本质上是一个栈机。`16,rsp,-=` 原地完成减法。随后每个标志位都通过内部操作符显式写入：`$o` 表示溢出，`$s` 表示符号，`$z` 表示零，`$p` 表示奇偶，`$b` 表示借位。

来自 rizin 0.9.1 的 RzIL 是一条包含 14 个 `set` 副作用的 S 表达式：

```text
(seq (set op1 (var rsp)) (set op2 (bv 64 0x10)) (set sub (- (var op1) (var op2))) (set rsp (var sub))
     (set _result (var sub)) (set pf (! (lsb (let _val (cast 8 false (var _result)) ...))))
     (set zf (is_zero (var _result))) (set sf (msb (var _result))) ... (set cf (|| ...)) (set of (|| ...)) (set af (|| ...)))
```

每个标志位都是位向量上的布尔表达式。仅奇偶标志位就嵌套了四层 `let`。

通过 pypcode 4.0.1 调用 SLEIGH 规范 `x86:LE:64:default` 得到的 P-code 在 `IMARK` 之后共有九条操作：

```text
CF = RSP < 0x10
OF = sborrow(RSP, 0x10)
RSP = RSP - 0x10
SF = RSP s< 0x0
ZF = RSP == 0x0
unique[58300:8] = RSP & 0xff
unique[58400:1] = popcount(unique[58300:8])
unique[58500:1] = unique[58400:1] & 0x1
PF = unique[58500:1] == 0x0
```

它是带 `unique` 临时空间的寄存器传输表示。标志位在指令处即时（Eagerly）计算，且 `CF` 与 `OF` 在减法覆盖 `RSP` 之前就已完成计算。

来自 pyvex 10.0.3 的 VEX 在 `IMark` 之后共有七条语句：

```text
t2 = GET:I64(offset=48)
t0 = Sub64(t2,0x0000000000000010)
PUT(offset=144) = 0x0000000000000008
PUT(offset=152) = t2
PUT(offset=160) = 0x0000000000000010
PUT(offset=168) = 0x0000000000000000
PUT(offset=48) = t0
```

其中没有出现任何标志位。VEX 按客户机状态（Guest state）中的偏移量命名寄存器，偏移 48 即 `rsp`。偏移 144 至 168 分别对应 `cc_op`、`cc_dep1`、`cc_dep2` 和 `cc_ndep`。提升器只保存操作码 8（即 64 位减法）以及两个操作数。后续读取标志位的分支指令再根据这个延迟计算块（Thunk）求值。这就是为什么在测试框架报告中 `pcode.writesFlags` 为真而 `vex.computesFlags` 为假，也是 VEX 在四者中最短的原因。

将同样的四个提升器作用于 `-O1` 版 `grade` 的第一条指令 `48 63 c7`（`movslq %edi, %rax`），会得到 5 个 ESIL 词元（`32,edi,~,rax,=`）、1 个 RzIL `set`、1 条 P-code 操作（`RAX = sext(EDI)`）以及 4 条 VEX 语句。由于该指令不影响标志位，没有任何提升器写入标志位。通过无头脚本捕获的 Ghidra 自身清单将同一操作打印为 `(register, 0x0, 8) INT_SEXT (register, 0x38, 4)`：寄存器偏移 0 是 `RAX`，偏移 `0x38` 是 `RDI`，位宽分别是 8 字节和 4 字节。

来自 `grade` 边界检查的 `83 f9 04`（`cmpl $0x4, %ecx`）则产生 30 个 ESIL 词元、13 个 RzIL `set` 副作用、10 条 P-code 操作，以及 7 条 VEX 语句（其中 `cc_op` 为 7，即 32 位减法），且没有任何部分写入 `%ecx`。你在 VEX 中会遇到的两种减法宽度编码分别是：7 代表 32 位，8 代表 64 位——你构建的翻译器正包含这张对照表。

## 同一个函数的四个地址基址（Four Address Bases for One Function）

在对比任何内容之前，测试框架必须先对齐各工具对函数位置的理解。请先对 `ledger-x86_64-O1.o` 中的 `grade` 手算一遍。

| 工具 | `.text` 的地址 | `grade` 的地址 | 偏移量 |
|---|---|---|---|
| `llvm-objdump` | `0x0` | `0x10` | `0x10 - 0x0 = 0x10` |
| radare2, rizin | `0x08000040` | `0x08000050` | `0x08000050 - 0x08000040 = 0x10` |
| angr | `0x400000` | `0x400010` | `0x400010 - 0x400000 = 0x10` |
| Ghidra | `0x100000` | `0x100010` | `0x100010 - 0x100000 = 0x10` |

符号表表明 `grade` 位于 `.text + 0x10`，长度为 46 字节。减去各自的基址后，所有工具的结论完全一致。测试框架会从每份捕获结果中读取基址：radare2 和 rizin 中来自 `iSj`，angr 捕获来自 `.text` 节条目，Ghidra 捕获来自 `.text` 内存块，而线性扫描取 0。单元测试 `test_every_tool_places_grade_at_offset_0x10_from_its_own_base` 将这一事实固化为断言。

## 工具在何处一致、在何处分歧（Where the Tools Agree and Where They Split）

`code/main.py` 中的测试框架读取捕获文件，归约所有地址并进行比较。以下就是它报告的数值，测试套件对每一项都做了断言。

### 一致情形：-O1 编译的 ledger（The agreement case: ledger at -O1）

四个函数，线性扫描共有 56 条指令，其中 54 条位于符号范围内，2 条位于填充区。每个工具在每个函数中报告的指令起始位置完全相同：分别为 9、14、13 和 18 条。四个图构建器分别报告 3、3、5、4 个基本块以及 2、3、5、4 条边，且在 radare2、rizin、angr 和 Ghidra 之间，边集合两两完全一致。其中 `total` 的 5 个基本块和 5 条边正是第 33 课手绘出的图形。

唯一的差异出现在填充区。函数之间的 3 个填充字节（`grade` 之后的 `66 90` 以及 `total` 之后的 `90`）会被没有停止理由的线性扫描解码，也会被 angr 解码——angr 在此创建了两个没有对应符号的函数 `sub_40003e` 和 `sub_40005f`。radare2、rizin 和 Ghidra 均未认领这些字节。

### 向量化情形：-O2 编译的 ledger（The vectorised case: ledger at -O2）

在四款图构建器中，`total` 均为 41 条指令、10 个基本块和 13 条边。来自第 33 课的 SSE2 循环与标量余数循环在各工具中切分方式完全相同。angr 再次在填充字节上额外添加了两个函数。

### 跳转表：-O0 编译的 grade（The jump table: grade at -O0）

工具在这里产生分歧，而分歧本身正是本课的核心。

| 工具 | 基本块 | 边 | 捕获记录说明 |
|---|---|---|---|
| radare2 | 3 | 2 | 位于 `0x62` 的基本块没有后继；`0x76` 到 `0x9a` 的字节从未到达；缺失 8 个指令起始位置 |
| rizin | 8 | 11 | 位于 `0x62` 的基本块带有包含 5 个分支、4 个不同目标的 `switch_op` |
| angr | 8 | 7 | 各分支基本块存在，但 `0x62` 处的转移指向一个无法解析的目标节点 |
| Ghidra | 9 | 12 | 位于 `0x74` 的 `switchD` 标签拆分了基本块；四条 `COMPUTED_JUMP` 控制流分别指向 `0x76`, `0x7f`, `0x88`, `0x91` |

只要能到达指令，四款工具解码出的 33 条指令完全相同。radare2 停在 `jmp rax`，留下 36 字节未被认领，测试框架将这段范围标记为遗漏代码。rizin 和 Ghidra 找到了第 33 课从 `.rela.rodata` 五条重定位记录中读出的四个不同目标。angr 在 `grade` 中列出了各个分支块，但跳转块到它们之间仍缺少边；其捕获记录表明 `0x62` 处的转移指向一个不可解析的目标节点，而反编译器则打印出了计算型 `goto`。在相同的控制流下，Ghidra 比 rizin 多出 1 个基本块和 1 条边，因为其 switch 分析在 `jmp rax` 上放置了一个标签，而它的基本块模型会在标签处开启新基本块。

第 33 课手绘的控制流图有 8 个基本块和 11 条边，rizin 与之分毫不差。关键在于看清：9 和 11、7 和 2 并不是对“发现了多少代码”的四次不同测量，而是对“工具沿着一条间接跳转追踪了多远，以及它在何处选择切分基本块”的四种回答。

### 代码中的数据：sweep-trap（Data in code: sweep-trap）

`lookup` 共 24 字节，其中 `0x10` 处嵌入了 4 字节的表数据 `31 c0 90 48`。线性扫描在这段范围内报告了 8 个指令起始位置。测试框架列出了它与多数工具的差异：在 `0x10`、`0x12` 和 `0x13` 处多出了起始位置，同时遗漏了 `0x14` 处的起始位置——这正是第 33 课中那条被提前了一个字节吞并的 `addq $0x1, %rax`。radare2、rizin 和 Ghidra 均报告 6 个起始位置、2 个基本块、1 条边，并将 `0x10` 至 `0x14` 留作未认领。angr 为 `lookup` 报告了同样的 2 个基本块和 1 条边，但随后在表字节上凭空构造了 `sub_400010`：一个位于 4 字节块中的 2 条指令片段，在 `0x14` 处结束（那里恰好是 `lookup` 第二个基本块的起点），致使 `0x13` 处的 REX 字节不属于任何指令。测试框架对该目标文件的最后一项结论是：没有任何图构建器解码 `0x10` 至 `0x14`，因此这些位于函数内部的字节属于数据。

### 按工具统计的构造与遗漏（Invented and missed, by tool）

在全部四个目标文件上，测试框架点名了 angr 凭空构造的 9 个无符号函数——全部位于填充区或陷阱表数据上；点名了 radare2 遗漏的 1 段范围——`-O0` 下 `grade` 的 36 字节分支代码；点名了线性扫描解码但没有任何图构建器视为代码的 9 段范围——8 处填充间隙加上陷阱表。没有任何工具漏掉哪怕一个真实函数。

## 三款反编译器对 grade 的输出（Three Decompilers on grade）

被捕获的工具中有三款为 `-O1` 编译的 `grade` 输出了类 C 文本。其原始代码是带五个分支的 `switch (score / 10)`，编译器将其降级为边界检查和返回值查找表。

Ghidra 12.1.4：

```c
uint grade(int param_1)
{
  uint uVar1;
  uint uVar2;

  uVar2 = param_1 / 10 - 6;
  uVar1 = -(param_1 >> 0x1f) ^ (uint)((ulong)((long)param_1 * 0x66666667) >> 0x3f);
  if (uVar2 < 5) {
    uVar1 = *(uint *)(&DAT_001000b4 + (ulong)uVar2 * 4);
  }
  return uVar1;
}
```

angr 10.0.3：

```c
extern unsigned int g_4000b4[4];

unsigned int grade(int a0)
{
    unsigned int v1;  // ecx
    unsigned int v2;  // eax

    v1 = (unsigned int)((long long)(a0 * 1717986919) >> 0x22) + (unsigned int)(a0 * 1717986919 >> 63) - 6;
    v2 = 0;
    if (v1 <= 4)
        v2 = g_4000b4[v1];
    return v2;
}
```

radare2 6.2.4，`pdc`：

```c
void sym.grade (int64_t arg1) {
    rax = edi
    rax = rax * 0x66666667
    rcx = rax
    rcx >>= 0x22
    rax >>>= 0x3f
    ecx += eax
    ecx += 0xfffffffa
    eax = 0
    v = ecx - 4
    if (((unsigned) v) <= 0) {
        eax = ecx
        rcx = rip
        eax = dword [rcx + rax*4]
    }
    return
}
```

对照流水线来读这三份输出。Ghidra 的项重写将乘以 `0x66666667` 并右移 34 位的操作折叠回了 `param_1 / 10`，这正是第 34 课讲过的编译器惯用模式。angr 提升了同一段字节，却把算术保留成了 `a0 * 1717986919 >> 0x22`。radare2 的 `pdc` 是 ESIL 模拟加上伪语法：只有寄存器名，没有变量和类型，边界检查被打印成无符号减法后的 `<= 0`。Ghidra 通过 `DAT_001000b4` 为查表加载标注了类型；angr 声明了 `g_4000b4[4]`，即 4 个元素，而源码中实际有 5 个。Ghidra 和 angr 都没有恢复出各个分支枚举，因为在 `-O1` 下字节码中已经不存在 switch 结构了。而在保留了跳转表的 `-O0` 下，Ghidra 打印出带 6 到 10 及默认分支的 `switch(param_1 / 10)`，angr 则打印出一个计算型 `goto`。

rizin 没有自带反编译器，捕获记录显示其中不存在 `pdc`。Binary Ninja 的 HLIL 与 Hex-Rays 的 ctree 则是本课未能捕获的另外两份输出。

## 动手实现（Build It）

运行演示：

```bash
cd phases/13-tools-and-protocols/37-the-reverse-engineering-landscape
python3 code/main.py
npx tsx code/main.ts
```

输出为一份 JSON 报告。开头是捕获时记录的工具版本以及你本机当前存在的工具（它们可能全部缺席）。随后针对四个目标文件分别给出：符号范围、填充间隙、各工具使用的基址、各工具发现或构造的函数起始位置，以及每个函数的指令起始一致情况、基本块数、边数和各工具缺失的边。最后给出按工具统计的字节账目、工具自带备注、纯句子形式的发现列表，以及 IR 部分：翻译器为三条指令生成的输出，并排对比捕获的提升文本中测得的计数。

预期结构：

```json
{
  "captureTools": {"llvm-objdump": "Apple LLVM version 17.0.0", "radare2": "radare2 6.2.4 ...", "rizin": "rizin 0.9.1 ...", "angr": "10.0.3", "ghidra": "12.1.4"},
  "localTools": {"radare2": "absent", "...": "..."},
  "fixtures": {
    "ledger-x86_64-O0.o": {
      "bases": {"llvm-objdump": "0x0", "radare2": "0x8000040", "angr": "0x400000", "ghidra": "0x100000", "...": "..."},
      "functions": {"grade": {"blocks": {"radare2": 3, "rizin": 8, "angr": 8, "ghidra": 9}, "edges": {"radare2": 2, "rizin": 11, "angr": 7, "ghidra": 12}, "...": "..."}},
      "findings": ["radare2 never reaches bytes 0x76-0x9a inside grade that the other graph builders decode", "..."]
    }
  },
  "ir": {"translator": [{"text": "subq $0x10, %rsp", "flags": {"pcodeLike": "eager", "vexLike": "thunk"}, "...": "..."}], "observed": {"...": "..."}}
}
```

按以下顺序阅读 `code/main.py`：

1. `read_text_symbols()` 读取节头与 `.text` 中的 `STT_FUNC` 符号。符号表是测试框架唯一依赖的真值基准，`TextSection.gaps()` 据此推导出填充区。
2. `parse_objdump()`、`parse_r2_family()`、`parse_angr()` 和 `parse_ghidra()` 各自将一份捕获输出转换为 `ToolView`：包含基址、以偏移量到长度表示的指令集合，以及每个函数的 `FunctionView`（含基本块、边及反编译文本）。每个解析器只认识一种工具的术语。
3. `majority()` 与 `ranges()` 是每次比较都会用到的两个辅助函数。
4. `function_report()` 先对照图构建器的多数派集合比较指令起始位置，再比较基本块数，最后比较边集合，并列出每款工具缺失的内容。
5. `byte_report()` 将每个字节归类为符号内代码、填充字节、未认领字节、凭空构造字节或遗漏字节，并点名没有任何图构建器解码的符号内字节。
6. `findings()` 将上述结果整理成句，`compare()` 为每个目标文件组装完整报告。
7. `decode_small()`、`to_pcode_like()` 和 `to_vex_like()` 构成翻译器：覆盖三种寄存器形式编码，分别输出即时风格与延迟计算风格。
8. `observed_ir()` 统计捕获到的提升结果，`figure_data()` 则组装时间线、阶段对照表以及交互图展示的证据数据。

另外还有三个子命令：`python3 code/main.py compare FIXTURE.o` 打印单个目标文件的报告；`python3 code/main.py ir 4883ec10` 打印单条指令的两种 IR 翻译形式；`python3 code/main.py figure-data` 打印嵌入交互图的数据。

捕获文件由 `code/fixtures/capture_tools.py` 一次性生成，每条命令和版本号都记录在 `captures.json` 中。测试框架与单元测试本身从不启动外部工具。如果你的机器上装有这些工具，可运行捕获脚本刷新文件，并阅读 fixtures 目录下的 README 了解所需环境。

## 实际应用（Use It）

按以下顺序在新目标文件上使用该测试框架：

1. 自行编译目标文件并保留编译命令。在打开任何逆向工具之前先读取符号表，明确函数数量与填充区位置。
2. 在无头模式下一次性捕获每个工具的输出。将原始输出与精确命令保存在目标文件旁。无法复读对照的分歧不能算作结论。
3. 核对基址。挑选一个函数，确认减去各工具的 `.text` 地址后，所有工具给出的偏移量完全一致。若有工具不一致，立即停下来查明该工具究竟加载了什么。
4. 先比较指令起始位置。如果图构建器在此处就产生分歧，后续对比反映的是解码差异而非分析差异。
5. 比较基本块与边，在评价数字前先阅读工具自身的备注。`switch_op`、`COMPUTED_JUMP` 或无法解析的目标节点往往能解释绝大多数差异。
6. 对字节进行账目核算。工具认领的填充区字节体现的是启发式策略；工具留下的符号字节体现的是分析路径中止；没有任何图构建器认领的符号内字节则是数据。
7. 明确列出你没有运行过哪些工具。基于文档的描述同样有价值，但与实际捕获属于不同性质的证据。

## 交互实验（Interactive Lab）

### 实验 A：一个函数，四个基址（Lab A: one function, four bases）

在 `code` 目录中启动 Python：

```bash
cd phases/13-tools-and-protocols/37-the-reverse-engineering-landscape/code
python3 -q
```

运行：

```python
from main import *
views = load_views("ledger-x86_64-O1.o")
{tool: hex(view.base) for tool, view in views.items()}
{tool: hex(view.functions["grade"].start + view.base) for tool, view in views.items()}
```

在运行第二行之前，先手写出四个原始地址并与本课表格核对。随后把 `grade` 替换为 `grade_label`，手动算出它在 Ghidra 中的地址。

### 实验 B：从四个视角看跳转表（Lab B: the jump table from four sides）

```python
report = compare("ledger-x86_64-O0.o")
report["functions"]["grade"]["blocks"]
report["functions"]["grade"]["edgesMissingPerTool"]["radare2"]
report["notes"]["rizin"]
report["notes"]["ghidra"]
report["bytes"]["radare2"]["misses"]
```

数出 radare2 缺失的边，并将每一条对应到第 33 课 `-O0` 清单中的具体行。接着阅读 Ghidra 备注，在 Ghidra 捕获文件里找出 `switchD` 标签。

### 实验 C：即时标志位与延迟计算块（Lab C: eager flags against a thunk）

```python
translate("48 83 ec 10")["pcodeLike"]
translate("48 83 ec 10")["vexLike"]
translate("83 f9 04")["vexLike"]
{row["name"]: (row["pcode"]["ops"], row["vex"]["statements"]) for row in observed_ir()["instructions"]}
```

找出两份输出中的 `cc_op` 常量，解释为什么一个是 8 而另一个是 7。再尝试执行 `translate("48 01 c8")`，阅读返回的 `TranslateError`。

### 实验 D：五款工具下的陷阱（Lab D: the trap under five tools）

```python
report = compare("sweep-trap.o")
report["functions"]["lookup"]["instructionStarts"]
report["bytes"]["dataInsideSymbols"]
report["functionStarts"]["angr"]
```

先按线性扫描的方式在纸上解码 `31 c0 90 48 83 c0 01`，再按 `jmp` 之后递归下降的方式解码一遍。将两份清单与测试框架报告的多出与缺失起始位置一一对应。

## 实践实验（Practice Lab）

添加第五份工具捕获，并扩展测试框架。

要求：

- 任选一款本课未捕获、且能在你本机运行的工具：GNU `objdump`、结合 Capstone 的 LIEF、手工导出的 Binary Ninja Free 会话，或使用不同分析器组合的 Ghidra。在全部四个目标文件上捕获其输出，并将精确命令与版本号记入 `captures.json`。
- 编写一个解析器，将捕获输出转换为包含工具基址、指令集合、函数，以及（若工具支持）基本块与边的 `ToolView`。
- 将该工具加入 `TOOLS`，若其能构建控制流图则同时加入 `DESCENT_TOOLS`。运行演示程序，查看多数派集合发生了哪些变化。
- 编写一个断言该工具在 `ledger-x86_64-O1.o` 上基本块数量的测试，以及一个断言其如何处理陷阱表的测试。
- 为本课补充一段说明，用该工具自己的术语阐述它如何称呼加载器、反汇编器与 CFG。

完成标准是：`python3 code/main.py` 在 `captureTools` 中报告新工具，`ledger-x86_64-O1.o` 中的每个函数仍保持 `allDescentToolsAgree` 为真，且 `sweep-trap.o` 的发现列表清楚说明新工具如何处理 `0x10` 至 `0x14` 字节。

## 交付物（Lesson Artifact）

本课包含 `outputs/skill-the-reverse-engineering-landscape.md`。你可以用它对你自己编译的一个目标文件运行多款工具，将所有地址归约到同一基址，并按函数报告各工具在指令起始位置、基本块与边上何处一致，以及每款工具凭空构造或遗漏了哪些字节。它要求捕获结果附带记录的命令与版本、直接从文件读取符号表，并明确声明哪些工具仅依据文档进行描述。

## 验证结果（Verify It）

运行演示与确定性测试套件：

```bash
cd phases/13-tools-and-protocols/37-the-reverse-engineering-landscape
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover -s code/tests -v
```

验证应证明：

- ELF 解析器在 `ledger-x86_64-O1.o` 中找到 4 个函数符号（大小分别为 16、46、31、63）及 2 处填充间隙
- 线性扫描捕获在四个目标文件上分别包含 86、56、84 和 11 条指令
- radare2 与 rizin 在 `ledger-x86_64-O1.o` 上报告相同的指令、基本块与边，且仅 radare2 拥有 `pdc` 文本
- angr 将无符号的 `sub_40003e` 与 `sub_40005f` 标记为函数
- Ghidra 为 `total` 生成的基本块与第 33 课的 5 个基本块一致，且其调用流不计入图边
- 减去各自基址后，所有工具都将 `grade` 放在偏移 `0x10` 处
- 在 `ledger-x86_64-O1.o` 的每个函数中，所有工具对每个指令起始位置达成一致
- 四款图构建器在该文件上分别报告 3、3、5、4 个基本块与 2、3、5、4 条边，且边集合完全一致
- `-O2` 下每款图构建器中 `total` 均有 10 个基本块和 13 条边
- `-O0` 下 `grade` 在 radare2、rizin、angr 和 Ghidra 中分别有 3、8、8、9 个基本块及 2、11、7、12 条边，原因见各工具备注
- `-O0` 下 `grade_label` 在除 angr 之外的所有工具中均为 1 个基本块，而 angr 在调用处切分基本块
- angr 在每处填充间隙及陷阱表上各构造了 1 个函数，其他工具未构造也未遗漏任何函数
- 在陷阱表上，线性扫描多出 `0x10`、`0x12`、`0x13` 起始位置并丢失 `0x14`，而所有图构建器均不解码 `0x10` 至 `0x14`
- 发现列表点明了 radare2 遗漏的范围以及 angr 构造的每一个函数
- 清单为全部 21 个捕获文件记录了版本号与命令
- 三款工具反编译了 `grade`，且仅 Ghidra 折叠了除法惯用模式
- 翻译器在一种风格中即时写入 CF、OF、SF、ZF、PF，在另一种风格中写入 `cc_op` 延迟计算块；对 `cmp` 不写入寄存器，对 `movslq` 不写入标志位
- 翻译器拒绝内存操作数形式、其他操作码、多余 REX 位以及错误长度
- 翻译器的 `cc_op` 编号 8 与 7 与捕获的 VEX 输出一致
- 捕获的提升结果对三条指令分别给出 9、1、10 条 P-code 操作与 7、4、7 条 VEX 语句
- 时间线按顺序从 1973 年延续至 2026 年，流水线表格包含八个阶段与六款工具且每个单元格均有术语，两款闭源工具均标注为未运行
- 交互图嵌入的数据与测试框架生成的数据一致

## 生产故障模式（Production Failure Modes）

| 故障 | 薄弱报告的说法 | 测试框架必须证明的事实 |
|---|---|---|
| 混用不同工具的原始地址 | “各工具对 grade 的位置存在分歧” | 减去各工具基址后偏移量一致，并在单个函数上验证 |
| 把基本块数量当作发现代码量 | “Ghidra 发现的代码最多” | 指令起始位置相同，多出的基本块源于标签拆分 |
| 将单一工具奉为权威基准 | “objdump 表明表字节也是指令” | 线性扫描按字节顺序解码；三款图构建器均未认领这些字节 |
| 把填充函数计入新发现 | “angr 多发现了七个函数” | 每个额外函数都位于填充间隙或数据区，且均无符号 |
| 将中止的路径报为死代码 | “四个分支基本块不可达” | 某工具在 36 字节处中止未达，另外三款工具均成功到达 |
| 不看备注直接比较边数量 | “rizin 与 Ghidra 在 grade 上不一致” | 四处计算跳转目标完全一致，差异仅在于标签处多出一次拆分 |
| 把反编译算术当成源码逻辑 | “该函数乘以 1717986919” | 第 34 课的除法惯用模式，一款工具已折叠而另一款未折叠 |
| 把未实测的闭源工具写得像已运行 | “Binary Ninja 报告五个基本块” | 图表与表格均明确将其标记为仅依据文档 |
| 捕获结果缺少命令记录 | “我们运行了 radare2” | 清单为每个文件记录版本号、命令与日期 |
| 把无标志位的 IR 误读为有损提升 | “VEX 丢弃了标志位” | 信息保存在 `cc_op`、`cc_dep1`、`cc_dep2` 延迟计算块中，在分支处求值 |

## 运维规则（Operational Rule）

一次性捕获每款工具的输出并记录其命令与版本，将所有地址归约到同一基址，再按“指令起始位置 → 基本块 → 边”的顺序进行比较。将每个字节明确归入已认领代码、填充区、数据或遗漏代码。评价任何计数前先阅读工具自身备注，并说明哪些工具仅来自文档查阅。

## 延伸阅读（Further Reading）

- [Cifuentes，博士论文《Reverse Compilation Techniques》，QUT（1994）](https://eprints.qut.edu.au/36820/)
- [Cifuentes 与 Gough，《Decompilation of Binary Programs》，Software: Practice and Experience（1995）](https://doi.org/10.1002/spe.4380250706)
- [Van Emmerik，博士论文《Static Single Assignment for Decompilation》，昆士兰大学（2007）](https://espace.library.uq.edu.au/view/UQ:158682)
- [Schwartz、Lee、Woo、Brumley，《Native x86 Decompilation Using Semantics-Preserving Structural Analysis and Iterative Control-Flow Structuring》（USENIX Security 2013）](https://www.usenix.org/conference/usenixsecurity13/technical-sessions/presentation/schwartz)
- [Yakdan 等人，《No More Gotos》（NDSS 2015）](https://www.ndss-symposium.org/ndss2015/ndss-2015-programme/no-more-gotos-decompilation-using-pattern-independent-control-flow-structuring-and-semantics/)
- [Basque 等人，《Ahoy SAILR! There is No Need to DREAM of C》（USENIX Security 2024）](https://www.usenix.org/conference/usenixsecurity24/presentation/basque)
- [Andriesse 等人，《An In-Depth Analysis of Disassembly on Full-Scale x86/x64 Binaries》（USENIX Security 2016）](https://www.usenix.org/conference/usenixsecurity16/technical-sessions/presentation/andriesse)
- [Flake，《Structural Comparison of Executable Objects》（DIMVA 2004）](https://dl.gi.de/items/7f573931-cb51-49ef-a12c-0452a9fb0ea4)
- [Maranzano 与 Bourne，《A Tutorial Introduction to ADB》，贝尔实验室（1977）](http://squoze.net/UNIX/v7/files/doc/18_adb.pdf)
- [Stallman 在 KTH 关于 GDB 开始分发的演讲（1986 年 10 月 30 日）](https://www.gnu.org/philosophy/stallman-kth.html)
- [Hex-Rays，《IDA: celebrating 30 years of binary analysis innovation》](https://hex-rays.com/blog/ida-celebrating-30-years-of-binary-analysis-innovation)
- [Guilfanov，《Decompiler internals: microcode》，Recon Brussels 2018（幻灯片）](https://www.recon.cx/2018/brussels/resources/slides/RECON-BRX-2018-Decompiler-internals-microcode.pdf)
- [Hex-Rays，microcode 视图与成熟度层级文档](https://docs.hex-rays.com/core/decompiler/how-tos/microcode-view)
- [Hex-Rays，IDA 9.4 发行说明](https://docs.hex-rays.com/release-notes/9_4)
- [Hex-Rays，IDA Free 介绍页](https://hex-rays.com/ida-free)
- [Ghidra 发布页（12.1.4）](https://github.com/NationalSecurityAgency/ghidra/releases)
- [Ghidra P-code 参考文档](https://github.com/NationalSecurityAgency/ghidra/blob/master/GhidraDocs/languages/html/pcoderef.html)
- [Ghidra 反编译器源码：主工作流与 Action 类](https://github.com/NationalSecurityAgency/ghidra/tree/master/Ghidra/Features/Decompiler/src/decompile/cpp)
- [Ghidra analyzeHeadless README 说明](https://github.com/NationalSecurityAgency/ghidra/blob/master/Ghidra/RuntimeScripts/support/analyzeHeadlessREADME.md)
- [Binary Ninja，BNIL 概览](https://docs.binary.ninja/dev/bnil-overview.html)
- [Binary Ninja，《Architecture Agnostic Function Detection in Binaries》（2017）](https://binary.ninja/2017/11/06/architecture-agnostic-function-detection-in-binaries.html)
- [Binary Ninja，批处理与无头许可证文档](https://docs.binary.ninja/dev/batch.html)
- [Binary Ninja 6.0 "Krypton" 发布公告](https://binary.ninja/2026/09/03/binary-ninja-6.0-krypton.html)
- [Binary Ninja Free 免费版介绍页](https://binary.ninja/free/)
- [radare2 手册：ESIL 章节](https://book.rada.re/emulation/esil.html)
- [radare2 手册：反编译器章节](https://book.rada.re/arch/decompile.html)
- [radare2 发布页（6.2.4）](https://github.com/radareorg/radare2/releases)
- [rizin，RzIL 设计说明](https://github.com/rizinorg/rizin/blob/dev/doc/rzil.md)
- [rizin 发布页（0.9.1）](https://github.com/rizinorg/rizin/releases)
- [Rizin 宣布发布公告（2020 年 12 月 8 日）](https://rizin.re/posts/announcing-rizin/)
- [Cutter 发布页（2.5.0）](https://github.com/rizinorg/cutter/releases)
- [angr 文档：CFG 恢复](https://docs.angr.io/en/latest/analyses/cfg.html)
- [angr 文档：反编译器与分析遍](https://docs.angr.io/en/latest/analyses/decompiler.html)
- [angr 文档：中间表示（VEX）](https://docs.angr.io/en/latest/advanced-topics/ir.html)
- [PyPI 上的 angr（10.0.3）](https://pypi.org/project/angr/)
- [PyPI 上的 pypcode](https://pypi.org/project/pypcode/)
- [llvm-objdump 命令指南](https://llvm.org/docs/CommandGuide/llvm-objdump.html)
- [GNU objdump 使用手册](https://sourceware.org/binutils/docs/binutils/objdump.html)
- [LIEF 官方文档](https://lief.re/doc/stable/index.html)
- [Capstone 发布页](https://github.com/capstone-engine/capstone/releases)
- [BinDiff 发布页（v8 开源版本）](https://github.com/google/bindiff/releases/tag/v8)
- [Diaphora 项目仓库](https://github.com/joxeankoret/diaphora)
- [Hopper Disassembler 下载页](https://www.hopperapp.com/download.html)
- [Compiler Explorer 项目仓库](https://github.com/compiler-explorer/compiler-explorer)
- [LLDB 作为 LLVM 子项目公布公告（2010）](https://blog.llvm.org/2010/06/new-lldb-debugger.html)
- [Boomerang 反编译器主页](https://boomerang.sourceforge.net/)
- [Tan 等人，《LLM4Decompile》（EMNLP 2024）](https://aclanthology.org/2024.emnlp-main.203/)
- [Gao 等人，《DecompileBench》（Findings of ACL 2025）](https://aclanthology.org/2025.findings-acl.1194/)
- [Liu、Raff、Micinski，《When LLM Decompilers Recompile More and Preserve Less》（2026）](https://arxiv.org/abs/2609.05370)
