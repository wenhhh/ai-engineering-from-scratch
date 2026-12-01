# 调用约定与栈帧：System V、Windows x64 与 AArch64（Calling Conventions and Stack Frames: System V, Windows x64, and AArch64）

> 反汇编清单只展示函数读取了哪些寄存器，唯有 ABI 才能说明这些寄存器的含义；而 ABI 由目标文件头决定，因此本课先读取文件头，再逐一对照规则核验每个寄存器。

**Type:** Build
**Languages:** Python、TypeScript、C、x86-64 与 AArch64 汇编
**Prerequisites:** 阶段 13 · 32（从零构建 ELF 解析器）、阶段 13 · 33（反汇编与控制流）
**Time:** 约 140 分钟

## 学习目标（Learning Objectives）

- 根据目标文件头选定调用约定：ELF x86-64 对应 System V psABI，COFF AMD64 对应 Microsoft x64，ELF AArch64 对应 AAPCS64，Mach-O arm64 对应 Apple 变体。
- 针对每种 ABI 逐字节解码单个函数的序言（Prologue），并确定每个被保存寄存器、返回地址以及帧指针相对于入口栈指针的偏移量。
- 根据“先读后写”的寄存器推断函数的参数寄存器，并根据入口栈指针上方加载的内存槽位推断栈传递参数。
- 区分 System V 的两条独立寄存器序列、Microsoft x64 的按位置槽位分配，以及 AAPCS64 的 NGRN 与 NSRN 计数器。
- 对照源码函数签名、规范条文，以及编译器自身在 `.pdata`、`.xdata` 和 `.eh_frame` 中生成的栈展开（Unwind）数据，核验每一项推断。
- 对比 Ghidra、IDA、Binary Ninja、radare2、rizin 和 angr 如何命名和恢复同一批事实，并记录它们的输出在何处与源码不一致。

## 问题（The Problem）

你为 Linux x86-64 以 `-O2` 编译了 `convention.c`，并让 radare2 6.2.4 列出 `eight_args` 的参数。它给出了七个：`rdi`、`rsi`、`rdx`、`r8`、`r9`、`rsp+0x8` 和 `rsp+0x10`。而 C 源码共有八个参数。机器码在 `leaq (%rdx,%rcx), %rax` 中恰好读取了一次 `%rcx`，但该工具的变量恢复未能把只出现在寻址表达式中的寄存器计入读取。

随后你用 rizin 0.9.1 打开同一份源码的 Windows 构建产物。它报告调用约定为 `amd64`，并找出了 `r8`、`rcx`、`rdx` 和三个栈槽位。该目标是 COFF 文件，因此实际调用约定应为 Microsoft x64，第四个寄存器参数是 `r9`，且存在四个栈槽位。两款工具在同一份源码上漏掉了不同的寄存器。

反汇编清单只是一串指令，而调用约定是存在于清单之外的契约：哪些寄存器传参、哪些寄存器由被调用者保存、返回地址与栈参数位于何处，以及调用者必须在栈指针上方预留什么。此处涉及四份权威规范文档：System V AMD64 psABI（1.0 版，2025 年 3 月 12 日构建）第 3.2.1 至 3.2.3 节；Microsoft x64 调用约定、栈使用及序言与尾声文档（页面日期为 2018-12-17 至 2025-03-19）；Arm AAPCS64 2025Q4 版（2026 年 1 月 23 日）第 6.1 至 6.9 节；以及 Apple 的 arm64 平台说明。本课研读这些规则，将其应用于以三种方式编译的同一份 C 文件，并构建分析器，将反汇编清单转化为经过核验的参数位置、保存寄存器与栈帧偏移清单。

```figure
re-38-three-frames
```

## 由一个文件头选定规则手册（One Header Picks the Rulebook）

`convention.c` 包含十二个函数：`leaf_add`、`eight_args`、`mixed`、`by_value`、`big_ret`、`sum_varargs`、`keeps`，以及五个调用相同形态 `extern` 函数的调用方。其中的结构体使用 `long long`，因为在 MSVC 目标上 `long` 为 4 字节而在其他目标上为 8 字节，结构体大小一旦改变，调用约定规则也会随之改变。本机上的 Apple clang 17.0.0 将其编译了七次：以 `-O0` 和 `-O2` 分别编译 `-target x86_64-unknown-linux-gnu`、`x86_64-pc-windows-msvc` 和 `aarch64-unknown-linux-gnu`，再以 `-O2` 编译 `arm64-apple-macos`。本机未安装 Linux 或 Windows 头文件，因此该源码只声明自身所需内容，并仅包含 clang 自带的 `stdarg.h` 和 `stddef.h`。

`code/main.py` 中的 `describe_object()` 读取 4 字节魔数与一个机器类型字段，即可指明所采用的契约：

| 文件头 | 字段 | 值 | 规则手册 |
|---|---|---|---|
| `7f 45 4c 46` ELF | 偏移 0x12 处的 `e_machine` | 62 | System V AMD64 psABI |
| `64 86` COFF | 偏移 0 处的 `Machine` | 0x8664 | Microsoft x64 |
| `7f 45 4c 46` ELF | `e_machine` | 183 | AAPCS64 |
| `cf fa ed fe` Mach-O 64 | 偏移 4 处的 `cputype` | 0x0100000c | 带 Apple 差异的 AAPCS64 |

下表中几乎每一行都在三份契约之间存在差异。每一项数值均引自表头所指规范文档，且每一项都由对应夹具的单元测试加以校验。

| 规则 | System V psABI | Microsoft x64 | AAPCS64 |
|---|---|---|---|
| 整型参数 | `%rdi %rsi %rdx %rcx %r8 %r9`，取下一空闲寄存器 | `RCX RDX R8 R9`，按位置分配 | `x0` 至 `x7`，按 NGRN 分配 |
| 浮点参数 | `%xmm0` 至 `%xmm7`，取下一空闲寄存器 | `XMM0` 至 `XMM3`，按位置分配 | `v0` 至 `v7`，按 NSRN 分配 |
| 整型返回值 | `%rax`，然后 `%rdx` | `RAX` | `x0`，然后 `x1` |
| 浮点返回值 | `%xmm0`，然后 `%xmm1` | `XMM0` | `v0` |
| 返回值过大无法装入寄存器 | 地址通过 `%rdi`“如同第一个参数般”传入，并由 `%rax` 返回 | 指针放 `RCX`，其余参数右移，指针由 `RAX` 返回 | 地址放在 `x8`，`x0` 至 `x7` 保持不变 |
| 被调用者保存寄存器 | `%rbp %rbx %r12` 至 `%r15` | `RBX RBP RDI RSI RSP R12` 至 `R15`，`XMM6` 至 `XMM15` | `r19` 至 `r29`、`SP`，`v8` 至 `v15` 的低 64 位 |
| 入口处首个栈参数 | `8(%rsp)` | `40(%rsp)`，位于 32 字节影子区上方 | `0(sp)` |
| 栈指针下方区域 | 128 字节红区（Red zone） | “被视为易失区域” | 无红区（Apple 平台为 128 字节） |
| 调用点对齐 | 入口处 `(%rsp + 8)` 为 16 的倍数 | 序言与尾声之外保持 16 字节对齐 | `SP mod 16 = 0` |
| 可变参数标记 | `%al` 保存所使用的向量寄存器数量上界 | 浮点数必须在对应整型寄存器中复制一份 | 寄存器中无标记；Apple 使用 8 字节栈槽位 |

## System V：两条独立寄存器序列与红区（System V: Two Independent Register Sequences and a Red Zone）

psABI 第 3.2.3 节将每个参数的每个八字节块（Eightbyte）归类为 INTEGER、SSE 或 MEMORY，然后从两条互不干扰的列表中分配寄存器。“INTEGER”使用“序列 %rdi, %rsi, %rdx, %rcx, %r8 和 %r9 中的下一个可用寄存器”。SSE 使用 `%xmm0` 至 `%xmm7`。“如果参数的任意八字节块没有可用寄存器，则整个参数通过栈传递”，并且内存参数“按逆序（从右到左）压入栈中”。

`-O2` 下的 `eight_args(a, b, c, d, e, f, g, h)` 只有 27 字节：

```text
      10: 48 01 fe                     	addq	%rdi, %rsi
      13: 48 8d 04 0a                  	leaq	(%rdx,%rcx), %rax
      17: 48 01 f0                     	addq	%rsi, %rax
      1a: 4c 01 c0                     	addq	%r8, %rax
      1d: 4c 01 c8                     	addq	%r9, %rax
      20: 48 03 44 24 08               	addq	0x8(%rsp), %rax
      25: 48 03 44 24 10               	addq	0x10(%rsp), %rax
      2a: c3                           	retq
```

先读取六个寄存器，再从 `8(%rsp)` 和 `16(%rsp)` 两次加载。psABI 图 3.3 将以 `%rbp` 为帧基址时的“内存参数八字节块 0”放在 `16(%rbp)`，在入口尚未执行任何压栈前即等价于 `8(%rsp)`。于是 `g` 位于 8，`h` 位于 16。

`mixed(int i, double d, long long l, float f)` 展示了这两条列表。两个整型占据 `%edi` 与 `%rsi`，即第 1 和第 2 个 INTEGER 寄存器；double 与 float 占据 `%xmm0` 与 `%xmm1`，即第 1 和第 2 个 SSE 寄存器。第一条指令是 `cvtsi2sd %edi, %xmm2`，这里的 `%xmm2` 是函数先写后读的暂存寄存器。把 `cvtsi2sd` 的目的操作数误当成读取的分析器会凭空多算出第三个浮点参数——radare2 正是如此，将 `mixed` 报告为位于 `xmm0`、`xmm1`、`xmm2` 的 `(double arg1, double arg2, double arg3)`。

`by_value(struct pair p)` 将一个 16 字节结构体拆成两个 INTEGER 八字节块通过 `%rdi` 和 `%rsi` 传入，并以相同方式返回：`leaq 0x1(%rdi), %rax; leaq -0x1(%rsi), %rdx; retq`。`big_ret(long long seed)` 返回 32 字节结构体，属于 MEMORY 类，psABI 规定“调用者为返回值提供空间，并将该存储区的地址如同第一个参数那样通过 %rdi 传入”。于是 `seed` 移至 `%rsi`，函数开头执行 `movq %rdi, %rax`，因为“返回时 %rax 必须包含调用者通过 %rdi 传入的地址”。

红区（Red zone）是 System V 的另一项标志性特征。psABI 3.2.2 规定：“%rsp 所指位置之外的 128 字节区域被视为保留区，信号或中断处理程序不得修改该区域。”在 `-O0` 下，`eight_args` 先执行 `pushq %rbp; movq %rsp, %rbp`，随后直接向 `-0x8(%rbp)` 到 `-0x30(%rbp)` 写入六次，全程没有任何 `subq`，这些存储位于栈指针下方 48 字节处。`-O2` 编译的 `sum_varargs` 用 `subq $0x58, %rsp` 分配 88 字节，再把寄存器保存区写到 `-0x58(%rsp)` 直至 `-0x80(%rsp)`：即栈指针下方整整 128 字节，占满整个红区。若加上 `-mno-red-zone` 编译同一文件，`leaf_add` 就会多出一条 `pushq %rax` 和一条 `addq $0x8, %rsp`，以便在栈指针上方安放它的 8 字节局部变量。

可变参数调用还多出一个寄存器。“%al 作为隐藏参数，用于指定所使用的向量寄存器数量”，其取值范围为 0 到 8 的上界。`call_varargs` 在 `-O2` 下以 `xorl %eax, %eax`、在 `-O0` 下以 `movb $0x0, %al` 设置该值。`sum_varargs` 一上来就读取它：`testb %al, %al; je` 在未使用向量寄存器时跳过八条 `movaps %xmmN` 保存指令。

## Microsoft x64：位置槽位、影子区与无红区（Microsoft x64: Positions, a Shadow Store, and No Red Zone）

Microsoft 规则采用按位置配对。“整型参数通过寄存器 RCX、RDX、R8 和 R9 传递。浮点参数通过 XMM0L、XMM1L、XMM2L 和 XMM3L 传递”，并且“前四个参数中的任意单精度或双精度浮点参数按位置通过 XMM0 - XMM3 传递”。同一个 `mixed` 到达时使用 `%ecx`、`%xmm1`、`%r8`、`%xmm3`：0 号槽位是整型，所以用 `RCX`；1 号槽位是 double，所以用 `XMM1`；3 号槽位是 float，所以用 `XMM3`。`XMM0` 和 `XMM2` 保持空闲。

调用者还必须预留空间。“调用者必须始终分配足够的空间来存放四个寄存器参数，即使被调用者并不接收那么多参数。”规范页面称其为影子区（Shadow store）或归位地址（Home addresses），这四个槽位“实质上归被调用函数所有”。入口处 `0(%rsp)` 是返回地址，`8(%rsp)` 至 `39(%rsp)` 是四个归位槽位，首个栈参数位于 `40(%rsp)`。`-O2` 下的 `eight_args` 读取 `0x28(%rsp)`、`0x30(%rsp)`、`0x38(%rsp)`、`0x40(%rsp)`，即 40、48、56、64。

调用方则体现了这笔算术账。`-O2` 下的 `call8` 执行 `subq $0x48, %rsp`，然后将 5、6、7、8 存入 `0x20(%rsp)` 到 `0x38(%rsp)`，再执行 `movl $1, %ecx` 等寄存器赋值。72 字节等于 32 字节影子区、32 字节四个栈参数，加上使返回地址落在 16 字节边界所需的 8 字节。`call_varargs` 只有寄存器参数，却依然执行 `subq $0x28, %rsp`：32 字节用于影子区，8 字节用于对齐。`keeps` 先压入三个非易失寄存器（24 字节），再执行 `subq $0x20, %rsp`，从而确保 `ext` 在返回地址下方拥有完整的 32 字节影子区。

结构体遵循自己的规则。“任何无法装入 8 字节、或大小不是 1、2、4 或 8 字节的参数都必须按引用传递”，且“16 字节参数按引用传递”。因此 `by_value` 在 `%rdx` 中接收指向副本的指针，排在 `%rcx` 中隐藏返回值指针之后：“调用者必须为返回值分配内存，并将其指针作为第一个参数传入，其余参数依次向右顺移一个位置。”`call_pair` 用 `movaps` 在 `0x20(%rsp)` 构造副本，用 `leaq 0x20(%rsp), %rdx` 传入副本指针，用 `leaq 0x38(%rsp), %rcx` 传入结果缓冲区，并从 `0x40(%rsp)` 读回 `.b`。

该 ABI 没有红区。“当前 RSP 地址之外的所有内存都被视为易失区域：操作系统或调试器可能在用户调试会话期间覆盖该内存，中断处理程序也可能如此。”`-O0` 下的 `leaf_add` 需要 8 字节局部变量，它通过在入口执行 `pushq %rax` 并在 `retq` 前执行 `popq %rcx` 来获得空间——用两条单字节指令代替了 `subq` 与 `addq`。栈使用规范页面定义了可以这样做的叶函数：“叶函数是不需要函数表条目的函数。它不能修改任何非易失寄存器，包括 RSP。”

可变参数被调用方会把寄存器参数写回其归位槽位。“对于可变参数或未声明原型的函数，任何浮点值都必须在对应的通用寄存器中复制一份。”`-O2` 下的 `sum_varargs` 先执行一次 `pushq %rax`，然后将 `%rdx`、`%r8`、`%r9` 存入 `0x18(%rsp)`、`0x20(%rsp)`、`0x28(%rsp)`，分别对应入口偏移 16、24、32——即第 2、3、4 个寄存器参数的归位槽位。它的 `va_list` 通过 `leaq 0x18(%rsp), %rax` 指向 `%rdx` 的归位地址，也就是首个未命名参数。

## AAPCS64，以及 Apple 的改动（AAPCS64, and What Apple Changes）

AAPCS64 第 6.8.2 节借助两个计数器按规则列表逐步分配参数。C.9：整型参数“复制到 x[NGRN] 的最低有效位中”，同时 NGRN 递增。C.1 对浮点参数使用 NSRN 执行同样操作。C.12：不超过 `8 - NGRN` 个双字的复合类型“复制到连续的通用寄存器中”。C.13 规定一旦有参数落入栈中，“NGRN 即被设为 8”，此后不会再回到寄存器分配。于是 `eight_args` 使用 `x0` 到 `x7`，完全不碰栈；`mixed` 使用 `w0`、`d0`、`x1`、`s1`；`by_value` 传入传出均使用 `x0` 与 `x1`。

6.9 节规定，原本通过寄存器传递的返回值“通过相同的寄存器返回”，否则“内存块的地址应作为附加参数通过 x8 传入函数”。`big_ret` 执行 `str x0, [x8]`、`stur q0, [x8, #0x8]`、`str x9, [x8, #0x18]`，从不写入 `x0`。`call_big` 设置 `mov x8, sp`，同时 `seed` 留在 `x0` 中，因为 6.9 节补充道“不要求被调用者保留存放在 x8 中的值”，且 `x8` 不属于参数寄存器。

6.1.1 节规定：“子程序调用必须保留寄存器 r19-r29 和 SP 的内容。”6.4.5.2 节要求在公共接口处满足 "SP mod 16 = 0"。栈为满递减栈，且“任何线程都不得访问（读或写）其下方未激活区域”，因此 Linux `-O0` 下的 `leaf_add` 生成 `sub sp, sp, #0x10` 来分配 8 字节局部变量，而 System V 在此处使用了红区。

6.4.6 节定义了帧记录（Frame record）：“栈上由两个 64 位值组成的帧记录……最低地址的双字必须指向前一个帧记录，最高地址的双字必须包含进入当前函数时 LR 中传入的值”，并且“帧记录在栈帧中的位置未作强制规定”。仅在这一个文件里，clang 就展示了两种摆法：Linux `-O2` 下的 `keeps` 用 `stp x29, x30, [sp, #-0x30]!; mov x29, sp` 把帧记录放在栈帧底部；同一函数在 `-O0` 下则用 `sub sp, sp, #0x20; stp x29, x30, [sp, #0x10]; add x29, sp, #0x10` 把帧记录放在顶部。

Apple 的 arm64 说明保留了寄存器规则与对齐要求，但改动了帧记录位置、红区和可变参数调用。“帧指针寄存器（x29）必须始终指向有效的帧记录。某些函数（如叶函数或尾调用）可选择不在该链表中创建条目。”Apple 版的 `keeps` 先保存 `x22, x21, x20, x19`，再把帧记录放在顶部：`stp x29, x30, [sp, #0x20]; add x29, sp, #0x20`。“平台保留寄存器 x18，请勿使用该寄存器。”“ARM64 红区由紧邻栈指针下方的 128 字节组成”，不过 clang 在 `-O0` 叶函数中仍发射了 `sub sp, sp, #0x10`，说明编译器默认并不利用它。可变参数则被分配“到相应数量的 8 字节栈槽位中”，且“类型 va_list 是 char* 的别名”。Apple 版的 `call_varargs` 将 10、20、30 存到 `[sp]`、`[sp, #8]`、`[sp, #0x10]`，只传入 `w0`；而 Linux 版通过 `w1`、`w2`、`w3` 传参并用 `b extva` 尾调用。Apple 版的 `sum_varargs` 读取 `add x8, sp, #0x10`（即调用者栈指针）作为 `va_list`；Linux 版的 `sum_varargs` 则将 `x1` 到 `x7` 以及 `q0` 到 `q7` 保存进 224 字节栈帧，并用 `mov x8, #-0x38; movk x8, #0xff80, lsl #32` 初始化结构字段 `__gr_offs` 为 -56、`__vr_offs` 为 -128。

符号命名也存在差异。Mach-O 会为每个 C 符号加上前缀 `_`，因此反汇编清单显示 `_keeps`，且第一个函数会出现在私有标签 `ltmp0` 下，分析器通过符号表将这些标签还原为真实名称。

## 手工解码同一个序言，三次（Decode One Prologue by Hand, Three Times）

`keeps(int n)` 在循环中调用 `ext(i)`，并在跨调用期间保留 `n`、`i` 与 `acc`，因此每种 ABI 都必须保存非易失寄存器。下面逐字节读取三个目标在 `-O2` 下的开头指令。

System V，共 4 字节：

1. `55` 是低三位编码寄存器的 `push r64`：`50 + 5` 即 `%rbp`。栈深变为 8，`%rbp` 保存在入口偏移 -8 处。
2. `41 56`：`41` 是设置了 `B` 位的 REX 前缀，`56` 是 `50 + 6`。REX.B 将 6 扩展为 14，即 `pushq %r14`，位于 -16。
3. `53` 是 `50 + 3`：`pushq %rbx`，位于 -24。

三次压栈共 24 字节，加上 8 字节返回地址恰好是 32（16 的倍数），因此循环内的 `callq ext` 无需 `subq` 就已对齐。这里没有 `movq %rsp, %rbp`，说明该构建没有帧指针；函数体将 `%rbp` 当作保存 `acc` 的被调用者保存寄存器（`xorl %ebp, %ebp`、`addl %eax, %ebp`）。尾声是序言的镜像：`5b 41 5e 5d c3`。

Microsoft x64，共 7 字节：

1. `56` 为 `pushq %rsi`（-8），`57` 为 `pushq %rdi`（-16），`53` 为 `pushq %rbx`（-24）。三者在这里都是非易失寄存器，而 `RDI` 和 `RSI` 在 System V 下曾是参数寄存器。
2. `48 83 ec 20`：REX.W，带 8 位立即数的 `83 /5` 操作码，ModRM `ec` 为 `11 101 100`，即 `subq $0x20, %rsp`。栈深达到 56。

56 加上返回地址为 64，已对齐。多分配的 32 字节正是需要提供给 `ext` 的影子区。尾声规范只允许“一条 add RSP,constant 或 lea RSP,constant[FPReg]，后接零个或多个 8 字节寄存器出栈和一条 return 或 jmp”，对应字节为 `48 83 c4 20 5b 5f 5e c3`。

AArch64，四条字指令共 16 字节，小端序：

1. `a9bd7bfd` 是前索引（Pre-index）`stp`。位 31:30 为 `10` 选择 64 位寄存器，位 25:23 为 `011` 选择前索引，位 22 为 0 表示存储。位 21:15 的 imm7 为 `1111010`，即 -6，乘以比例因子 8 得 -48。位 14:10 的 Rt2 为 30，位 9:5 的 Rn 为 31（`sp`），位 4:0 的 Rt 为 29。`stp x29, x30, [sp, #-0x30]!` 将栈指针下移 48 字节，`x29` 存于 -48，`x30` 存于 -40。
2. `f9000bf5` 是带无符号 12 位偏移（按 8 缩放）的 `str`：位 21:10 的 imm12 为 2，Rn 为 `sp`，Rt 为 21。`str x21, [sp, #0x10]`，入口偏移为 -32。
3. `910003fd` 是立即数 `add`：imm12 为 0，Rn 为 `sp`，Rd 为 29。`mov x29, sp` 使帧指针指向位于 -48 的帧记录。
4. `a9024ff4` 是带符号偏移的 `stp`：imm7 为 4，缩放后为 32；Rt2 为 19，Rt 为 20。`stp x20, x19, [sp, #0x20]` 将 `x20` 存于 -16、`x19` 存于 -8。

整个栈帧占 48 字节：`x29` 在 0，`x30` 在 8，`x21` 在 16，24 处有 8 字节填充，`x20` 在 32，`x19` 在 40。按 6.4.6 节要求，帧记录的最低字指向前一帧记录，下一字保存 LR。第 1 条和第 2 条存储之间夹着一条 `cmp w0, #0x1`——这是指令调度器排入序言的指令，分析器允许栈操作之间穿插比较或算术指令。

## 编译器把同样的事实写了两遍（The Compiler Wrote the Same Facts Twice）

序言解析是一种推导路径；编译器还会为栈展开器（Unwinder）生成第二份描述，两者必须一致。

在 Windows 上，第二份推导存储在 `.pdata` 和 `.xdata` 中。去掉 `-fno-asynchronous-unwind-tables` 编译 `-O2` 目标文件后，`llvm-objdump -h` 显示 `.xdata` 为 0x34 字节、`.pdata` 为 0x48 字节。0x48 即 72 字节，对应六个 12 字节的 `RUNTIME_FUNCTION` 条目，每个条目伴随三条 `IMAGE_REL_AMD64_ADDR32NB` 重定位。这六个函数分别是 `sum_varargs`、`keeps`、`call8`、`call_varargs`、`call_pair` 和 `call_big`。其余六个都是叶函数，异常处理文档指出：“如果搜索未找到函数表条目，则假定代码属于叶函数，且 RSP 直接指向返回指针。”

`keeps` 的 `.xdata` 字节为 `01 07 04 00 07 32 03 30 02 70 01 60`。`UNWIND_INFO` 开头 3 位为 Version、5 位为 Flags：版本 1，无标志。SizeOfProlog 为 7，CountOfCodes 为 4，FrameRegister 和 FrameOffset 均为 0。每条 `UNWIND_CODE` 由序言内偏移量以及编码操作码和信息的一字节组成。`07 32` 表示在偏移 7 处执行操作码 2（`UWOP_ALLOC_SMALL`），info 为 3，代表 `3 * 8 + 8 = 32` 字节；`03 30` 中操作码 0 为 `UWOP_PUSH_NONVOL`，寄存器号 3 为 `rbx`；`02 70` 为 `rdi`；`01 60` 为 `rsi`。这些展开码按执行逆序存放，点名的三次压栈与 32 字节分配与指令字节 `56 57 53 48 83 ec 20` 完全吻合。`sum_varargs` 的条目则是 `01 01 01 00 01 02 00 00`：1 字节序言配 1 条展开码，表示 8 字节的 `UWOP_ALLOC_SMALL`。栈展开器就是这样看待 `pushq %rax` 的——视作栈分配，因为 `%rax` 是易失寄存器，并没有在保存任何非易失状态。

在 Linux 上，第二份推导是 `.eh_frame`，由 psABI 第 4.2.4 节定义并按 DWARF 5 第 6.4 节编码。在可重定位目标文件上运行 `llvm-dwarfdump --eh-frame` 会为每个函数打印一条 FDE 并解析其中的 `R_X86_64_PC32` 重定位，使偏移范围可直接读取。对于 `keeps`：

```text
  DW_CFA_def_cfa_offset: +16
  DW_CFA_def_cfa_offset: +24
  DW_CFA_def_cfa_offset: +32
  DW_CFA_offset: RBX -32
  DW_CFA_offset: R14 -24
  DW_CFA_offset: RBP -16
```

这里的 CFA 是调用前的栈指针，比入口栈指针高 8 字节，因此 `RBP -16` 对应入口偏移 -8，`R14 -24` 对应 -16，`RBX -32` 对应 -24，而最深 CFA 偏移 32 正好是 24 字节栈帧加返回地址。AArch64 下 `keeps` 的 FDE 记录了 `DW_CFA_def_cfa: W29 +48`，以及 `W29 -48`、`W30 -40`、`W21 -32`、`W20 -16`、`W19 -8`。在那里 CFA 就是入口栈指针本身，因此无需换算即可直接对应栈帧偏移，且在帧记录有效期间 CFA 由 `x29` 定义。`eh_frame_cross_check()` 会对两个目标文件的全部 12 条 FDE 执行这项核对。其中一条需要格外留心：System V 下的 `call8` 会在函数体中段压入两个传出参数，因此它的最深 CFA 偏移是 32，而序言帧只有 8，核对时需要与函数体达到的最深栈指针 24 加 8 相比较。

## 各工具如何命名这些概念（What the Tools Call This）

这个领域里的每款工具都有表示调用约定的数据结构，以及为函数分配调用约定的分析遍。名称各异，缺陷也各不相同。闭源工具依据文档描述，开源工具则实际运行在夹具上并把输出保存在目标文件旁。

**Ghidra 12.1.4（Apache-2.0）。** 规则写在 SLEIGH 语言旁的编译器规范文件 `.cspec` 中。`x86-64-gcc.cspec` 声明了名为 `__stdcall` 的 `<default_proto>`（注明“源自 System V Application Binary Interface AMD64 Architecture Processor Supplement April 2016”），其中的 `<pentry>` 列表涵盖 `XMM0_Qa` 至 `XMM7_Qa` 以及 `RDI, RSI, RDX, RCX, R8, R9`，栈参数起始偏移为 8，对不超过 16 字节的类型使用 `join_dual_class` 规则，返回值使用 `XMM0_Qa, XMM1_Qa, RAX, RDX`，其余情况使用 `hidden_return`。`x86-64-win.cspec` 声明了 `__fastcall`，用四个 `<group>` 元素将 `XMM0_Qa` 与 `RCX`、`XMM1_Qa` 与 `RDX` 等一一配对——这正是按位置分配规则；栈入口偏移为 40；对 3、5、6、7 字节结构体使用 `convert_to_ptr`（注释写着“只有 8、16、32、64 位大小的结构体可以打包进寄存器”）；`unaffected` 列出 `RBX RBP RDI RSI RSP R12` 至 `R15` 以及 `XMM6` 至 `XMM15`；而栈上 8 至 39 的 `localrange` 正是影子区。`AARCH64.cspec` 声明了 `__cdecl`，首个条目是带 `storage="hiddenret"` 的 `x8`，接着是 `q0` 至 `q7` 和 `x0` 至 `x7`，对 17 字节及以上结构体使用 `convert_to_ptr`，`killedbycall` 包含 `x8`（注释写着“间接结果位置寄存器，未体现在 pentry 列表中”）。反编译器最后一个阶段名为 "Establish Function's Prototype"，相关分析器为 "Call Convention ID" 与 "Decompiler Parameter ID"，程序选项 "Prototype Evaluation" 决定默认模型。

**IDA Pro 与 IDA Free（Hex-Rays，商业软件；当前版本 9.4，build 9.4.260714）。** 函数类型通过 SetType 设为一条 C 声明，然后“IDA 会利用该类型信息为反汇编标注函数参数信息”。对于不符合任何标准约定的位置，使用 IDA 自有写法：`int __usercall func@<ebx>(int x, int y@<esi>)` 将返回值放在 `EBX`、将 `y` 放在 `ESI`，而 `@<^12.4>` 用偏移量和大小表示栈位置。`__userpurge` 与之相同，但由被调用者清理栈。同一文档页面还列出了表示被破坏集合的 `__spoils`，以及表示本课手工恢复的隐式参数的 `__hidden`、`__return_ptr` 和 `__struct_ptr`。反编译器的 "Decompile as call" 操作可针对单条指令接受 `__usercall` 原型。IDA Free 仅支持 x86 与 x86-64。

**Binary Ninja 6.0 "Krypton"（Vector 35，商业软件，提供可反编译 x86、x86_64、ARMv7 与 AArch64 的免费版）。** 一个 `Platform`“包含与二进制执行环境相关的全部信息，主要是所用调用约定、操作系统与架构”，列表中包含 `linux-x86_64`、`windows-x86_64`、`linux-aarch64` 和 `mac-aarch64`，每个都带有 `default_calling_convention`。一个 `CallingConvention` 拥有 `int_arg_regs`、`float_arg_regs`、`callee_saved_regs`、`caller_saved_regs`、`int_return_reg`、`high_int_return_reg`、`float_return_reg`，以及两个直接编码了本课核心差异的布尔标志：`arg_regs_share_index`（“为 True 时，第 N 个参数无论类型如何都同时消耗整型与浮点寄存器列表的第 N 个槽位”）和 `stack_reserved_for_arg_regs`（“Windows x64 调用约定使用的影子/归位空间”）。`eligible_for_heuristics`、`required_arg_regs` 与 `required_clobbered_regs` 驱动其启发式调用约定检测。平台类型作为 C 头文件存放在 `types/platform/` 下，每个平台名对应一份。

**radare2 6.2.4（LGPL-3.0，本课实测）。** `afcl` 列出架构插件已知的约定：x86-64 下有 `amd64 amd64syscall dlang golang golang_abi0 ms p9 reg swift`，AArch64 下有 `arm64 dlang golang p9 reg swift`。`afc` 报告当前函数的约定，`afcr` 打印 `cc.amd64.arg0: rdi` 直至 `arg5: r9` 及 `ret0: rax`，配置存放在名为 `cc-ARCH-BITS.sdb` 的 SDB 数据库中。radare2 为 ELF 目标选用 `amd64`、为 COFF 目标选用 `ms`，这一划分是正确的。`afv` 列出参数与变量，`afs` 打印签名。在 Linux `-O2` 目标上，`afv` 为 `eight_args` 找到了七个参数而漏掉了 `rcx`；在 Windows 目标上找到了 `rcx, rdx, r8` 和四个栈槽位而漏掉了 `r9`——两个被漏掉的寄存器都只出现在 `lea` 中。在 `mixed` 上，Linux 版报告为位于 xmm0、xmm1、xmm2 的 `double arg1 @ xmm0, arg2 @ xmm1, arg3 @ xmm2`，Windows 版则完全没找到参数。在 AArch64 上，它为 `eight_args` 找出了 `x0` 到 `x7`，但在 `big_ret` 中列出了 `x0` 和 `double arg2 @ d1`，而该函数实际上读取 `x8` 并向 `q1` 加载常量。所有 `afs` 签名都以 `void` 开头，因为它没有推断返回类型。而在每个参数都存入栈帧的 `-O0` 下，`afv` 找齐了 `eight_args` 的全部八个参数，其中一对栈参数记为 `rbp+0x10` 和 `rbp+0x18`。

**rizin 0.9.1（LGPL-3.0，本课实测）与 Cutter 2.5.0。** `afcl` 列出 `amd64 amd64syscall ms reg swift`。`afc` 对 COFF 目标仍返回 `amd64`，说明 Microsoft 配置虽然存在却未按格式自动选中。`afi` 在 Linux 上为 `eight_args` 列出七个参数，同样缺少 `rcx`；在 Windows 上列出 `r8, rcx, rdx` 与三个栈槽位，漏掉了 `r9` 以及位于 `0x40` 的槽位。`afv` 命令不存在，列表命令为 `afvl`。Cutter 是基于 rizin 的图形前端。

**angr 10.0.3（BSD-2，本课实测）。** 运行 `CFGFast` 再运行 `CompleteCallingConventions(recover_variables=True)` 后，会按二进制格式将 `function.calling_convention` 设为 `SimCCSystemVAMD64`、`SimCCMicrosoftAMD64` 或 `SimCCAArch64`，并将 `function.prototype` 设为签名。它在三个目标上都恢复出了 `eight_args` 的全部八个参数；在 x86-64 上将 `big_ret` 的隐藏指针识别为 `(BOT*, long long) -> BOT*`；将 Windows `by_value` 的按引用结构体识别为 `(BOT*, BOT*) -> BOT*`；并将 System V 可变参数 `sum_varargs` 识别为 `(long long, ...)`。它的缺口与 radare2 不同：`mixed` 在 System V 和 AArch64 上返回 `(long long, long long, double, float)`——寄存器找对了但顺序错了，因为打印时把整型列表排在了浮点列表前面；AArch64 的 `big_ret` 返回 `(long long) -> double`，漏掉了 `x8` 约定并把向量存储当成了返回值；AArch64 的 `sum_varargs` 则返回了 16 个参数，即整个寄存器保存区。

**其他工具。** Hopper 6.6.0 是面向 macOS 和 Linux 的商业反汇编与反编译器，本课未运行或记录其调用约定处理。lldb 1703 与 gdb 可通过 `frame info` 和 `register read` 查看运行时的真实栈帧，第 42 课将从动态视角检查同一批偏移。Compiler Explorer 能从源码并排展示三种目标的汇编输出，是在字节中寻找规律前最快的确认方式。

| 概念 | Ghidra | IDA | Binary Ninja | radare2 / rizin | angr | 本课实现 |
|---|---|---|---|---|---|---|
| 调用约定对象 | `.cspec` 中的 `prototype` | 函数类型中的调用约定关键字 | `Platform` 上的 `CallingConvention` | `afc` 名称，`cc-ARCH-BITS.sdb` | `SimCC` 子类 | `expected_locations(abi, name)` |
| 目标默认约定 | 每个 cspec 的 `<default_proto>` | 编译器设置 | `Platform.default_calling_convention` | `afc=`, `anal.cc` | 按二进制格式确定 | `describe_object()` |
| 参数寄存器 | `<pentry>` 列表，位置模式用 `<group>` | `__usercall` 中的 `@<reg>` | `int_arg_regs`, `float_arg_regs`, `arg_regs_share_index` | `cc.NAME.argN` | `ARG_REGS`, `FP_ARG_REGS` | `INT_ARG_REGS`, `FLOAT_ARG_REGS` |
| 影子区 | 栈 8 至 39 的 `localrange` | 隐式约定 | `stack_reserved_for_arg_regs` | `cc.ms.argn=stack` | `STACKARG_SP_DIFF` | `STACK_ARG_BASE[WIN64] = 40` |
| 隐藏结果指针 | `hidden_return`, `storage="hiddenret"` | `__return_ptr`, `__hidden` | 返回类型超出 `int_return_reg` | 未建模 | 首参为 `BOT*` | `HIDDEN_RETURN_REG` |
| 被调用者保存 | `<unaffected>` | `__spoils` 列出相反集合 | `callee_saved_regs` | 配置文件 | `CALLEE_CLEANUP` 与架构定义 | `CALLEE_SAVED` |
| 为函数指派约定 | "Call Convention ID" 分析器、"Establish Function's Prototype" | 用户指定或类型库 | 结合 `required_arg_regs` 的启发式检测 | `afc`, `afva`, `aaft` | `CallingConventionAnalysis` | 先读后写分析加规则手册 |

## 动手实现（Build It）

运行演示：

```bash
cd phases/13-tools-and-protocols/38-calling-conventions-and-stack-frames
python3 code/main.py
npx tsx code/main.ts
```

输出是一份 JSON 报告。对七个目标文件，报告分别列出格式、机器架构和 ABI；对十二个函数，列出序言字节、带入口偏移的保存寄存器、栈帧大小、帧指针、参数寄存器、栈参数偏移、溢出槽位（Spill）、返回寄存器或隐藏指针、调用深度，以及调用方的传出寄存器与栈存储。每个函数末尾都附带检查项：规则条文、来自签名的预期值、从字节观察到的值，以及两者是否一致。报告最后列出两项栈展开交叉验证以及工具捕获对比。在 84 次函数分析中，共运行 489 项检查且 489 项全部一致。

预期结构：

```json
{
  "objects": {
    "convention-x86_64-windows-O2": {
      "format": "COFF", "machine": "AMD64", "abi": "Microsoft x64", "checks": "73/73 agree",
      "functions": {
        "keeps": {
          "prologue": ["56  pushq %rsi", "57  pushq %rdi", "53  pushq %rbx", "48 83 ec 20  subq $0x20, %rsp"],
          "frameBytes": 56,
          "savedRegisters": [{"register": "rsi", "entryOffset": -8}, {"register": "rdi", "entryOffset": -16}, {"register": "rbx", "entryOffset": -24}],
          "parameterRegisters": ["rcx"],
          "returnRegisters": ["rax"],
          "calls": [{"callee": "ext", "depth": 56}],
          "checks": [{"rule": "Microsoft x64: the caller must always allocate ...", "expected": "at least 32 bytes ...", "observed": [56], "agree": true}, "..."]
        }
      }
    }
  },
  "sehCrossCheck": ["..."],
  "ehFrameCrossCheck": {"...": "..."}
}
```

按以下顺序阅读 `code/main.py`：

1. `describe_object()` 读取 ELF、COFF 或 Mach-O 文件头与符号表，返回 ABI 与函数列表。
2. `parse_listing()` 将 `llvm-objdump -d -r` 文本拆分为函数，保留每次调用和跳转的重定位目标，并按正确语法去除注释：AT&T 用 `#`，AArch64 用 `//` 和 `;`（因为在 AArch64 中 `#` 用来引出立即数）。
3. `effect_x86()` 与 `effect_arm()` 将单条指令解析为数据读、地址读、写、内存加载、内存存储以及栈指针增量。AT&T 语法最后一个操作数是目的操作数；AArch64 第一个操作数是目的操作数，存储、比较和分支指令除外。`lea` 只读取地址而不加载内存。`mov`、`cvtsi2sd`、`setcc` 以及清零惯用法 `xor r, r` 的目的操作数仅计为写入。调用指令会改写整个易失寄存器集合。前索引存储先移动 `sp` 再访存，后索引加载则先访存再移动 sp。
4. `analyze_function()` 沿函数体扫描至第一个 `ret` 或尾跳转。它实时跟踪栈指针相对于入口值的深度，因此内存操作数 `disp(%rsp)` 位于入口偏移 `disp - depth`，`disp(%rbp)` 位于 `frame_pointer + disp`。它记录所有先读后写的参数类寄存器、位于或高于 ABI 首个栈参数偏移处的加载、将参数寄存器存入栈帧的存储、低于当前栈指针的访问，以及每次调用处的栈深度。
5. `_return_registers()` 保留退出前最后一次访问为写入的结果寄存器。作为数据操作数的读取会淘汰候选寄存器，但作为地址基址的读取不会——这正是 Microsoft x64 下 `big_ret` 能保留 `rax` 的原因，因为在 `movq %rcx, %rax` 之后紧跟着通过 `(%rax)` 进行的存储。
6. `expected_locations()` 将三份规则手册应用于 C 函数签名：System V 的两条八字节分类列表、Microsoft 按位置槽位与按引用传递结构体，以及 AAPCS64 计数器加大于 16 字节返回值使用的 `x8`。
7. `run_checks()` 对比预期与观察结果，并补充栈帧规则检查：被写入的被调用者保存寄存器必须出现在已保存集合中；每次调用处满足 `(rsp + 8) % 16 == 0` 或 `sp % 16 == 0`；每次 Microsoft 调用处至少有 32 字节影子区；Microsoft 与 AAPCS64 下禁止访问栈指针下方，System V 下最多 128 字节；尾声必须与序言对称，使栈指针回到入口值。
8. `seh_cross_check()` 与 `eh_frame_cross_check()` 读取未带 `-fno-asynchronous-unwind-tables` 编译产物的栈展开数据，并与序言解析结果交叉核对。

另外还有三个命令：`python3 code/main.py analyze convention-x86_64-windows-O2 keeps` 打印单个函数；`python3 code/main.py object FILE` 打印文件头判定；`python3 code/main.py seh` 打印所有拥有 `UNWIND_INFO` 的函数解码结果。

## 实际应用（Use It）

按以下顺序在你自己编译的新目标文件上使用分析器：

1. 运行 `python3 code/main.py object FILE.o`，记下它识别的 ABI。如果文件头与编译命令不一致，立即停止——其中之一必定有误。
2. 在目标文件旁捕获 `llvm-objdump -d -r FILE.o` 并运行分析。首先阅读序言字节与保存的寄存器，将栈帧大小与压栈及 `sub` 指令核对。
3. 对照源码函数签名检查参数寄存器与栈偏移。若出现签名无法解释的寄存器，它要么是隐藏指针、可变参数标记，要么是分析器误判为参数的暂存寄存器。若是最后一种情况，说明指令效果表存在缺陷，应当为该指令补充一条通用规则来修复。
4. 逐条检查不一致的断言（如有）。每条检查都写明了所依据的规则，因此先核对规则、再核对字节、最后核对分析器。
5. 当目标文件包含栈展开数据时，运行交叉核对。两条相互独立的推导路径得出一致结果，是本课所能提供的最强证据。
6. 若机器上装有其他逆向工具，使用精确命令捕获其输出并对比。三方一致则形成三重印证；出现分歧时，你就定位到了具体的寄存器和具体的指令，这正是可记入第 35 课证据账本的发现。

## 交互实验（Interactive Lab）

### 实验 A：一条指令，三种效果（Lab A: one instruction, three effects）

在 `code` 目录中打开 Python：

```bash
cd phases/13-tools-and-protocols/38-calling-conventions-and-stack-frames/code
python3 -q
```

运行：

```python
from main import *
effect(Instruction(0, "48 8d 04 0a", "leaq", "(%rdx,%rcx), %rax"), SYSV)
effect(Instruction(0, "f2 0f 2a d7", "cvtsi2sd", "%edi, %xmm2"), SYSV)
effect(Instruction(0, "a9bd7bfd", "stp", "x29, x30, [sp, #-0x30]!"), AAPCS64)
```

在每次调用前写下你预期的数据读、地址读、写和栈指针变化量。随后将 `[sp, #-0x30]!` 改为 `[sp], #0x30` 并改用 `ldp`，观察变化量如何从 `sp_delta` 转移到 `post_sp_delta`。

### 实验 B：keeps 的栈帧（Lab B: the frame of keeps）

```python
info, listing = load_fixture("convention-aarch64-linux-O2")
keeps = analyze_function("keeps", listing["keeps"], info.abi)
keeps.saved
keeps.frame_pointer
[c.to_dict() for c in frame_cells(keeps)]
```

将偏移量与上文的手工解码结果核对。接着加载 `convention-arm64-macos-O2` 并再运行这三行代码：帧记录移到了 -16，其下方保存着四个寄存器。再加载 `convention-x86_64-linux-O2-fp` 并读取 `keeps` 的 `saved`：帧指针回来了，同时还多出一条仅用于让调用处 `(rsp + 8)` 成为 16 倍数的 `pushq %rax`。

### 实验 C：mixed 上的先读后写分析（Lab C: read-before-write on mixed）

```python
info, listing = load_fixture("convention-x86_64-linux-O2")
mixed = analyze_function("mixed", listing["mixed"], info.abi)
mixed.param_registers
mixed.return_registers
expected_locations(SYSV, "mixed")["parameters"]
expected_locations(WIN64, "mixed")["parameters"]
```

System V 列表为 `rdi, xmm0, rsi, xmm1`，Microsoft 列表为 `rcx, xmm1, r8, xmm3`。现在加载 Windows 目标文件再运行前三行。随后打开 Linux 目标对应的 radare2 捕获文件，找到 `[afv mixed]`：它列出了三个 double。找出解释第三个 double 的那条指令。

### 实验 D：栈展开器的第二意见（Lab D: the unwinder's second opinion）

```python
for row in seh_cross_check():
    print(row["function"], row["sizeOfProlog"], row["unwindPushes"], row["unwindAllocBytes"], row["agree"])
for row in eh_frame_cross_check("convention-x86_64-linux-O2-eh"):
    print(row["function"], row["cfiSaved"], row["cfiMaxOffset"], row["deepestStack"], row["agree"])
```

在 SEH 表中找到 `sum_varargs` 的 `pushq %rax`，解释为什么展开码将其记录为栈分配。接着在 `.eh_frame` 表中找到 `call8`，解释为什么会出现 32。

## 实践实验（Practice Lab）

添加第四个编译目标和第四套规则检查。

要求：

- 用 `-target x86_64-apple-macos -O2` 编译 `convention.c` 并捕获其反汇编清单。扩展 `describe_object()`，读取 Mach-O 的 `cputype` 0x01000007 并将其映射到 Apple 在 x86-64 上遵循的 System V psABI（带 `_` 符号前缀）。
- 检查每个函数是否通过 System V 校验，并记录你在序言中发现的唯一差异：Darwin 在所有优化级别下都保留帧指针。
- 新增一份以 `-fstack-protector-strong` 编译的 Linux x86-64 目标文件。扩展序言扫描逻辑，将从 `%fs:0x28` 加载金丝雀值（Canary）及将其存放在局部变量下方记录为一个 `canary` 栈单元，并将 `ret` 之前的比较记录为守护尾声的检查。
- 添加一个测试，确保当金丝雀值存储被误计为溢出参数时测试会失败。
- 在运行分析器之前先手绘类似 `with_canary` 代码的栈帧图，并将草图保存在测试旁。

完成标准是：`python3 code/main.py` 报告新增目标文件且全部检查一致，受保护函数的栈帧单元清单将金丝雀置于局部变量与被保存寄存器之间。

## 交付物（Lesson Artifact）

本课包含 `outputs/skill-calling-conventions-and-stack-frames.md`。你可以用它将自行编译的目标文件、反汇编清单和 C 函数签名转化为参数位置、栈帧布局与返回寄存器报告，并逐条对照规则依据与编译器栈展开数据进行核验。它要求先由文件头确定 ABI，禁止把 `cvtsi2sd` 或 `xor r, r` 的目的操作数算作读取，并在结尾指出第一处分歧。

## 验证结果（Verify It）

运行演示与确定性测试套件：

```bash
cd phases/13-tools-and-protocols/38-calling-conventions-and-stack-frames
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover -s code/tests -v
```

验证应证明：

- 七个目标文件的 ELF、COFF 与 Mach-O 文件头分别指向 System V、Microsoft x64、AAPCS64 与 Apple arm64
- 每个目标文件的符号表都列出相同的十二个函数，且解析了 Mach-O 的 `_` 前缀和 `ltmp0` 标签
- 清单解析器正确保留 `ext` 作为调用目标，并完整保留 `#-0x30` 等 AArch64 立即数
- `leaq (%rdx,%rcx), %rax` 读取两个地址寄存器而不加载内存；`xorl %eax, %eax` 与 `cvtsi2sd` 为纯写入；前索引 `stp` 在存储前移动 `sp`，后索引 `ldp` 在加载后移动 sp
- `-O2` 下的 `keeps` 在 System V 上以 `55 41 56 53` 开头（24 字节栈帧、无帧指针），在 Microsoft x64 上为 `56 57 53 48 83 ec 20`（56 字节栈帧），在 AArch64 上以 `a9bd7bfd` 开头（帧记录位于 -48）
- Apple 构建版本将帧记录放在四个保存寄存器上方的 -16 处
- Linux `-O0` 下每个函数都有帧指针，`-O2` 下均无帧指针，而 `-fno-omit-frame-pointer` 会带回帧指针及一条对齐用的压栈指令
- `-O0` 叶函数在 System V 下使用 8 字节红区，在 Microsoft x64 下使用 `pushq %rax`，在 AAPCS64 下使用 `sub sp, sp, #0x10`；`-mno-red-zone` 会消除红区使用
- 每个尾声都与序言镜像对称，且栈指针回到入口值
- 在两个优化级别下，`eight_args` 均读取六个寄存器加槽位 8 和 16、四个寄存器加槽位 40 至 64，或 `x0` 至 `x7`
- `mixed` 在 System V 下为 `rdi, xmm0, rsi, xmm1`，在 Microsoft x64 下为 `rcx, xmm1, r8, xmm3`，两者均以 `xmm0` 返回
- 16 字节结构体在 System V 与 AAPCS64 下通过两个寄存器传递，在 Microsoft x64 下通过隐藏指针之后的引用传递
- 32 字节结构体分别通过 `rdi`、`rcx` 或 `x8` 返回
- 可变参数被调用者读取 `%al`、将 `rdx, r8, r9` 归位至 16、24、32、保存 `x1` 至 `x7` 和 `q0` 至 `q7`，或在 Apple 平台上读取调用者栈指针
- 各调用方设置预期寄存器，将 7 与 8 存入 0 与 8 或将 5 至 8 存入 32 至 56，为可变参数调用清零 `%al`，并将结果缓冲区地址放入 `rdi`、`rcx` 或 `x8`
- 全部 489 项检查均与各自规则一致
- 六个 `UNWIND_INFO` 条目与序言解析匹配，且叶函数无条目
- 全部 24 条 FDE 与保存寄存器偏移和最深栈指针匹配
- 工具捕获文件记录了 radare2 的 `amd64` 与 `ms`、rizin 在 COFF 上的 `amd64`、缺失的 `rcx`、三个 double 参数，以及 angr 的函数原型
- 嵌入站点模块的交互图数据与分析器输出一致

## 生产故障模式（Production Failure Modes）

| 故障 | 薄弱工具的说法 | 分析器必须证明的事实 |
|---|---|---|
| 把 COFF 目标当成 System V 读取 | 报告函数从未读取的 `rdi` 和 `rsi` 为参数 | 文件头机器类型为 0x8664，调用约定是 Microsoft x64 |
| 仅在 `lea` 中读取的寄存器被忽略 | 八参数函数只报告七个参数 | 基址与变址寄存器同样属于读取 |
| 将 `cvtsi2sd` 目的寄存器计作读取 | 在 `xmm2` 中多报告第三个 double 参数 | 对 `xmm2` 的首次访问是写入；`mixed` 只有两个 SSE 参数 |
| 按连续序列解读位置槽位 | 在 Windows 上将 `xmm0` 报为 double 参数 | 1 号槽位是 `XMM1`，3 号槽位是 `XMM3` |
| 将 `push rbp` 当成帧指针凭证 | 在把 `rbp` 当累加器的 `-O2` 函数中报出帧指针 | 唯有在压栈后执行 `mov %rsp, %rbp` 才构成帧指针 |
| 从入口栈指针计算红区深度 | 报告“栈指针下方 216 字节” | 在 88 字节 `sub` 之后，位于当前栈指针下方 128 字节 |
| 把影子区当作局部变量 | 报告栈参数位于 8 至 32 | Microsoft 栈参数从 40 开始 |
| 将 `lea` 当成内存加载 | 在可变参数函数中报告 `0x60(%rsp)` 处有栈参数 | `lea` 只计算 `overflow_arg_area` 地址，并不加载数据 |
| 把隐藏指针当成普通参数 | 报告签名为 `big_ret(void *, long long)` | 该指针被写入并复制到 `rax`、`rax`，或在 AArch64 上留在 `x8` |
| 用最深 CFA 对比序言栈帧 | 在压入传出参数的调用方上报错 | 应当对比函数体实际达到的最深栈指针 |
| 仅凭指令集断言调用约定 | 对 COFF 目标报出 `amd64` | 二进制格式决定规则手册，指令集再决定寄存器 |
| 盲信单一工具给出的原型 | 报告三个 double 或十六个可变参数 | 必须由源码签名或第二条独立推导路径印证 |

## 运维规则（Operational Rule）

在读取第一条指令前先读文件头并确定规则手册。将每个被保存寄存器和每个参数定位于相对入口栈指针的偏移量，并同时对照放入它的 ABI 规则以及编译器为同一栈帧写入的栈展开数据加以核验。在字节或源码证实之前，把工具给出的任何原型都只当作待验证的声明。

## 延伸阅读（Further Reading）

- [System V AMD64 ABI 处理器补充规范 1.0 版（第 3.2.1 至 3.2.3、4.2.4 节）](https://gitlab.com/x86-psABIs/x86-64-ABI)
- [Microsoft x64 调用约定文档](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention)
- [Microsoft x64 栈使用规范](https://learn.microsoft.com/en-us/cpp/build/stack-usage)
- [Microsoft x64 序言与尾声规范](https://learn.microsoft.com/en-us/cpp/build/prolog-and-epilog)
- [Microsoft x64 异常处理：RUNTIME_FUNCTION、UNWIND_INFO、UNWIND_CODE](https://learn.microsoft.com/en-us/cpp/build/exception-handling-x64)
- [Arm 64 位架构过程调用标准（AAPCS64），2025Q4 版](https://github.com/ARM-software/abi-aa/blob/main/aapcs64/aapcs64.rst)
- [Apple：为 Apple 平台编写 ARM64 代码](https://developer.apple.com/documentation/xcode/writing-arm64-code-for-apple-platforms)
- [DWARF 调试信息格式第 5 版，第 6.4 节调用帧信息](https://dwarfstd.org/doc/DWARF5.pdf)
- [Clang 驱动默认帧指针策略：`CommonArgs.cpp` 中的 `useFramePointerForTargetByDefault`](https://github.com/llvm/llvm-project/blob/main/clang/lib/Driver/ToolChains/CommonArgs.cpp)
- [Clang 命令行参考：`-fomit-frame-pointer`、`-momit-leaf-frame-pointer`](https://clang.llvm.org/docs/ClangCommandLineReference.html)
- [Fedora 38 变更：默认启用帧指针](https://fedoraproject.org/wiki/Changes/fno-omit-frame-pointer)
- [Ubuntu 24.04：默认开启帧指针进行性能工程分析](https://ubuntu.com/blog/ubuntu-performance-engineering-with-frame-pointers-by-default)
- [Ghidra 编译器规范：`x86-64-gcc.cspec`](https://github.com/NationalSecurityAgency/ghidra/blob/master/Ghidra/Processors/x86/data/languages/x86-64-gcc.cspec)
- [Ghidra 编译器规范：`x86-64-win.cspec`](https://github.com/NationalSecurityAgency/ghidra/blob/master/Ghidra/Processors/x86/data/languages/x86-64-win.cspec)
- [Ghidra 编译器规范：`AARCH64.cspec`](https://github.com/NationalSecurityAgency/ghidra/blob/master/Ghidra/Processors/AARCH64/data/languages/AARCH64.cspec)
- [Hex-Rays：SetType 与 `__usercall` 调用约定](https://docs.hex-rays.com/ida-actions/settype)
- [Hex-Rays：Decompile as call 文档](https://docs.hex-rays.com/ida-actions/hx_userdefinedcall)
- [Binary Ninja API 6.0：`callingconvention` 模块](https://api.binary.ninja/binaryninja.callingconvention-module.html)
- [Binary Ninja API 6.0：`platform` 模块](https://api.binary.ninja/binaryninja.platform-module.html)
- [Binary Ninja 用户文档：平台类型](https://docs.binary.ninja/guide/types/platformtypes.html)
- [官方 Radare2 手册：调用约定](https://book.rada.re/analysis/calling_conventions.html)
- [官方 Radare2 手册：代码分析](https://book.rada.re/analysis/code_analysis.html)
- [angr 文档：反编译器分析遍（含调用约定恢复）](https://docs.angr.io/en/latest/analyses/decompiler.html)
- [radare2 6.2.4 发布页](https://github.com/radareorg/radare2/releases/tag/6.2.4)
- [rizin 0.9.1 发布页](https://github.com/rizinorg/rizin/releases/tag/v0.9.1)
