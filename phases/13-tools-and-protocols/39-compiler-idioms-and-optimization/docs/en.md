# 编译器惯用模式：优化对代码做了什么，以及如何还原读懂（Compiler Idioms: What Optimization Does to Your Code and How to Read It Back）

> 优化编译器会用代价更低的指令形态替换源码结构。每种形态背后都有精确的数学或规则推导，本课将构建能够逆向执行推导并对照源码加以核验的识别器。

**Type:** Build
**Languages:** Python、TypeScript、C、x86-64 汇编、AArch64 汇编
**Prerequisites:** 阶段 13 · 33（反汇编与控制流）、阶段 13 · 34（提升为伪代码）、阶段 13 · 38（调用约定）
**Time:** 约 150 分钟

## 学习目标（Learning Objectives）

- 依据 Granlund-Montgomery 误差界推导任意常量除法的魔数与移位量，并从 clang 生成的常量还原出除数。
- 说出 LLVM 降级 `switch` 语句的五种方式，并从目标文件中读出条目数量、表位置与各分支取值。
- 将向量化循环拆解为通道数（Lanes）、累加器数量、每次迭代处理元素数、迭代次数掩码、归约与余数循环。
- 识别尾调用、内联被调用函数、无分支选择，以及被替换为 `memset` 或 `memcpy` 的循环。
- 在 x86-64 与 AArch64 的 `-O0` 至 `-O3` 构建上，为每个惯用模式报告其证据指令与解码后的源码形式。
- 将识别结果与 Ghidra、angr、radare2、rizin 和 lldb 对同一段字节的输出进行对比。

## 问题（The Problem）

你以 `-O2` 编译了 `idioms.c`，然后问智能体 `div7u` 做了什么。智能体读到 `imulq $0x24924925, %rax, %rax`，回答说该函数乘以 613566757、右移并相加。它说的每一个字都对，但这个函数真正计算的是 `x / 7`。

同一个目标文件中还藏着：一个有七个分支却完全没有跳转指令的 `switch`、一个有五个分支的跳转表 `switch`、一个只有两个分支的 `sete` 加 `cmovne`，以及一个遍历 `n` 个整数的循环——它在两个 `xmm` 寄存器中每次迭代处理八个整数，再用第二个循环收尾剩余元素。而在 `-O0` 下，同一份源码生成的却是 `divl`、七个条目的跳转表，以及单个标量循环。到了 `-O1`，七分支的 `switch` 变成了数值查找表，而向量循环尚未出现。

这些形态就是编译器惯用模式（Idiom）。编译器依据源码中可见的规则生成每种形态，而每种形态也都能反向解码回对应的源码结构。这种解码本质上是算术推导，而算术推导是可以校验的。第 34 课已经证明了其中之一——乘以 `0x66666667`。本课将为所有常见模式构建识别器，在我们自己编译的 18 个构建产物上运行它，并对照 C 源码核验全部 373 条报告。

```figure
re-39-idioms-by-level
```

## 惯用模式是带有推导来源的形态（An Idiom Is a Shape With a Derivation）

惯用模式是编译器针对某一种源码结构生成的一段指令序列。三个特征使其可被识别：它具有固定形态；操作数中携带可由推导预测的常量；它的形态与程序员手写代码截然不同。

`code/main.py` 中的识别器直接处理 `llvm-objdump -d -r` 的文本输出——第 33 课已经确立了它作为指令边界基准的地位。识别器将每个函数解析为包含地址、字节、助记符、操作数及紧随其后的重定位行的指令列表；它读取目标文件只为做两件事：读取存放数值表的 `.rodata` 字节，以及读取链接前存放跳转表目标的 `.rela.rodata` 条目。

每条识别结果都是一条 `Idiom` 记录，包含 `kind`、解码后的 `source` 形式、`evidence` 地址列表、`detail` 字典以及 `verified` 标志。该标志源自 C 源码。`parse_source()` 读取 `idioms.c`，定位每个函数，并提取 `/` 和 `%` 后的除数、`*` 后的乘数、`switch` 的分支及其值、`? :` 条件运算符、`for` 循环以及被调用函数。当除数出现在该函数的除法列表中时，除法模式即通过核验；当表项与分支值在差一个常数因子的范围内一致时，查找表通过核验；当源码中存在对应调用时，尾调用通过核验。演示报告末尾带有一个 `unverified` 列表，测试套件断言在全部 18 个构建上该列表为空。

解码需要变量名称。识别器在每个函数的基本块上按清单顺序运行一个小型符号求值器，按照第 38 课的 System V 与 AAPCS64 调用约定为参数寄存器赋上源码参数名。栈槽位按其操作数文本跟踪，使 `-O0` 代码也能穿透溢出读写还原语义。在每个基本块入口处合并前驱状态，若前驱之间存在分歧，先前惯用模式赋予的名称优先于常量保留。正因如此，`digest` 中的 `cmovll %edx, %eax` 才能还原为 `sum % 10 < 5 ? sum % 10 : 5`：循环模式将累加器命名为 `sum`，除法模式将其商命名为 `sum / 10`，取模模式将其结果命名为 `sum % 10`。源码写的是 `rem > 5 ? 5 : rem`，两个表达式都取 `rem` 与 5 中的较小值，并在 `rem == 5` 时一致。

## 常量除法（Division by a Constant）

Granlund 与 Montgomery 在论文《Division by Invariant Integers using Multiplication》（PLDI 1994）中用乘法加移位替换 `n / d`。选取移位量 `s` 与乘数 `m = ceil(2^s / d)`。只要误差 `e = m * d - 2^s` 足够小，对范围内所有 `n` 都有 `floor(n * m / 2^s)` 等于 `floor(n / d)`。对于无符号 32 位 `n`，误差界为 `e <= 2^(s - 32)`；对于满足 `|n| < 2^31` 的有符号 `n`，误差界为 `e <= 2^(s - 31)`，且由于向下取整对负商方向相反，在 `n` 为负时需加 1 做符号修正。

`main.py` 中的 `magic_numbers(d, bits, signed)` 从 32 起向上搜索 `s`，返回第一组满足误差界的配对。这一搜索能精确复现 clang 在夹具中生成的每一个常量。

### 手算无符号除以 10（Unsigned 10 by hand）

`2^35 / 10 = 3435973836.8`，向上取整为 `3435973837 = 0xCCCCCCCD`。误差为 `0xCCCCCCCD * 10 - 2^35 = 2`，在 `s = 35` 时的界为 `2^3 = 8`。若取 `s = 34`，误差为 6 而界只有 4，因此 35 是最小合法移位量。用 `n = 123` 验算：`123 * 3435973837 = 422624781951`，`422624781951 >> 35 = 12`。

clang 在 x86-64 `-O2` 下为 `div10u` 生成的正是这段指令：

```text
       0: 89 f9                        	movl	%edi, %ecx
       2: b8 cd cc cc cc               	movl	$0xcccccccd, %eax
       7: 48 0f af c1                  	imulq	%rcx, %rax
       b: 48 c1 e8 23                  	shrq	$0x23, %rax
```

`0x23` 即 35。`movl %edi, %ecx` 将 32 位参数零扩展为 64 位，这正是无符号除法的标志。识别器从馈入双操作数 `imulq` 的 `movl $imm` 中读出乘数、读出移位量，再调用 `divisor_from_magic(0xCCCCCCCD, 35)`。该函数尝试 `2^35 // m = 10` 与 11，并接受 10，因为 `magic_numbers(10)` 反过来会给出完全相同的乘数和移位量。

在 AArch64 上，同一函数为 `mov w8, #0xcccd; movk w8, #0xcccc, lsl #16; umull x8, w0, w8; lsr x0, x8, #35`。常量分两个 16 位半字加载，乘法使用 `umull`，移位以十进制表示。识别器拼合两个半字，同样报告除数 10。

### 手算带加法修正的无符号除以 7（Unsigned 7 by hand, with the add fix-up）

`2^35 / 7 = 4908534052.57`，向上取整为 `4908534053 = 0x124924925`，需要 33 位。误差为 3 而界为 8，因此移位量是 35，且没有更小的移位可行。32 位乘法放不下 33 位乘数，于是编译器先乘以低 32 位 `0x24924925`，再通过固定序列把被除数补加回来：

```text
      32: 48 69 c0 25 49 92 24         	imulq	$0x24924925, %rax, %rax
      39: 48 c1 e8 20                  	shrq	$0x20, %rax
      3d: 29 c7                        	subl	%eax, %edi
      3f: d1 ef                        	shrl	%edi
      41: 01 f8                        	addl	%edi, %eax
      43: c1 e8 02                     	shrl	$0x2, %eax
```

将其读作 `t = (n * 0x24924925) >> 32`，随后 `q = (((n - t) >> 1) + t) >> 2`。总移位量为 `32 + 1 + 2 = 35`。取 `n = 100`：`t = 14`，`(100 - 14) >> 1 = 43`，`43 + 14 = 57`，`57 >> 2 = 14`。识别器检测到 32 位移位之后的 `sub`、`shr`、`add`、`shr` 尾部，将 `2^32` 加回乘数，从而还原出 7。`evaluate_division()` 按该精确序列求值，测试套件则在 32 位边界值上将其与 `n // 7` 逐一核对。AArch64 版本为 `sub w9, w0, w8; add w8, w8, w9, lsr #1; lsr w0, w8, #2`，因为带移位加法只需一条指令，整体还少了一条指令。

### 手算有符号除以 3（Signed 3 by hand）

`2^32 / 3 = 1431655765.33`，向上取整 `1431655766 = 0x55555556`，误差为 2，而 `s = 32` 时的有符号界为 `2^1 = 2`。界限贴边成立，因此移位量是 32，clang 使用 `shrq $0x20`。取 `n = -7`：乘积为 `-10021590362`，算术右移 32 位得 `-3`，符号位为 1 触发修正加 1，结果得 `-2`，恰好是 C 语言中 `-7 / 3` 的结果。有符号夹具 `div10s` 与 `div3s` 都通过复制一份乘积执行 `shrq $0x3f` 后再 `addl` 来完成符号修正。

### 常量本身并不代表什么（What the constants are not）

仅有乘数本身无法唯一确定除数。`0x66666667` 配移位 34 是除以 10；同一个乘数配移位 33 则是除以 5，正如第 34 课所示。因此识别器总是将乘数与总移位量成对使用，并用 `clangMatchesAlgorithm` 字段记录该对数值是否与算法搜索结果一致。2 的幂次从不使用乘法：`magic_numbers()` 会拒绝它们，因为编译器改为生成带符号偏置的移位，下一节的 `mod8s` 就展示了这种形态。

### 惯用模式出自指令选择器（The idiom belongs to the instruction selector）

在 `-O0` 下，`div10u` 是 `movl $0xa, %ecx; xorl %edx, %edx; divl %ecx`，`div10s` 是 `cltd; idivl %ecx`。但就在同一个目标文件中，`digest` 用 `imulq $0x66666667` 将循环总和除以 10。一个编译标志解释了这一差异。夹具 `idioms-x86_64-nofastisel-O0.o` 使用 `-O0 -mllvm -fast-isel=false` 构建，其中所有除法都变成了魔数乘法，包括 `div10u` 的 `movl $0xcccccccd, %ecx; imulq %rcx, %rax; shrq $0x23`。硬件除法是快速指令选择器（FastISel）在 `-O0` 下的选择，而魔数乘法是 SelectionDAG 的降级结果，由 LLVM 的 `UnsignedDivisionByConstantInfo` 与 `SignedDivisionByConstantInfo` 生成。`digest` 中包含除法的基本块里恰好还有一条 `switch`，导致该块被移交给了 SelectionDAG。识别器同时支持这两种形式——`hardware idivl` 与 `magic multiply`——交互图也展示了这一混合的 `-O0` 函数。

## 紧随商之后的取模（Modulo Follows the Quotient）

`x % d` 等于 `x - (x / d) * d`。编译器先用上述惯用模式算出商，再乘回除数并相减。在 x86-64 上，乘回 10 的写法是 `addl %ecx, %ecx; leal (%rcx,%rcx,4), %ecx`，即 `2 * q * 5`。在 AArch64 上则只需一条指令 `msub w0, w8, w9, w0`，以 `w9 = 10` 计算 `w0 - w8 * w9`。识别器沿着复制指令追踪商寄存器，在 `add`、`lea`、`shl` 与 `imul` 中累计乘回因子，当后续 `sub` 所减因子的值等于除数时确认取模模式。

当同一个商还同时馈入另一个表达式时，两个惯用模式都会保留在报告中。在 `-O1` 下，编译器在 `digest` 中只计算一次 `sum / 10`，同时用于 `switch` 索引和取模计算。在 x86-64 上甚至把商与符号修正组合了两次：`leal (%rax,%rsi), %edi` 用于取模，`addl %esi, %eax` 用于 switch。识别器会同时报告一次除法和一次取模，并将该商标记为共享。如果在这里漏掉除法记录，就会导致 `switch` 索引无法看懂。

有符号数对 2 的幂次取模有自己的形态，因为它根本不会先求商：

```text
      92: 8d 48 07                     	leal	0x7(%rax), %ecx
      95: 85 ff                        	testl	%edi, %edi
      97: 0f 49 cf                     	cmovnsl	%edi, %ecx
      9a: 83 e1 f8                     	andl	$-0x8, %ecx
      9d: 29 c8                        	subl	%ecx, %eax
```

当 `x` 为负数时，代码在掩码之前先加偏置 7，使截断按 C 语言要求向零舍入。掩码后的值是将 `x` 向零舍入到 8 的倍数，再相减就得到 `x % 8`。AArch64 则写作 `negs w8, w0; and w9, w0, #0x7; and w8, w8, #0x7; csneg w0, w9, w8, mi`：同时对 `x` 与 `-x` 取掩码，再按符号选择并取反。Ghidra 将对应规则命名为 `RuleSignMod2nOpt`，简述为“转换 INT_SREM 形式：`(V + (sign >> (64-n)) & (2^n-1)) - (sign >> (64-n)) => V s% 2^n`”。

在 `-O0` 下，AArch64 将取模写成 `sdiv w9, w8, w10; mul w9, w9, w10; subs w0, w8, w9`。识别器同样接受该形态并报告为 `hardware sdiv + mul + subs`。

## 降级 switch 的五种方式（Five Ways to Lower a switch）

LLVM 在两个位置决定 `switch` 的形态。`SimplifyCFG::simplifySwitchLookup` 在 `-O1` 及以上运行，当分支数至少为 3、所有分支都产出常量且目标支持构造查找表时，将 switch 转为数值表，其表类型包括 `SingleValueKind`、`LinearMapKind`、`BitMapKind` 和 `ArrayKind`；`-O0` 流水线从不运行该遍。其余的 switch 进入指令选择阶段的 `SwitchLowering::findJumpTables`：当分支簇至少包含 `min-jump-table-entries`（默认为 4）个条目且足够稠密（`NumCases * 100 >= Range * MinDensity`，普通函数 `jump-table-density` 为 10，`-Os` 下为 40）时生成跳转表。剩下的情况则由 `splitWorkItem` 选择枢轴（Pivot），降级为针对分支常量的二分查找树。夹具中为每种结果都准备了一个代表函数。

| 函数 | 源码 | `-O0` x86-64 | `-O2` x86-64 | `-O2` AArch64 |
|---|---|---|---|---|
| `linear_switch` | 分支 0 至 6 返回 10 至 70 | 跳转表，7 个条目 | 线性映射 `10*k + 10`，默认 -1 | `madd` 与 `csinv` |
| `table_switch` | 分支 0 至 6 返回 10 至 60 后接 71 | 跳转表，7 个条目 | 位于 `.rodata+0x28` 的查找表 | 位于 `.rodata+0x0` 的查找表 |
| `call_switch` | 分支 0 至 4 调用五个函数指针之一 | 跳转表，5 个条目 | 跳转表，5 个条目 | 比较树，枢轴 1 |
| `sparse_switch` | 分支 1、100、10000、1000000、100000000 | 比较链 | 比较树，枢轴 9999 | 比较树，枢轴 9999 |
| `two_cases` | 分支 3 和 4 返回 7 和 9 | 比较链 | 选择链 `k != 3 ? (k == 4)*9 : 7` | 两条 `csel` |

### 从目标文件读取查找表（The lookup table, read from the object）

`-O2` 下的 `table_switch`：

```text
      d0: b8 ff ff ff ff               	movl	$0xffffffff, %eax
      d5: 83 ff 06                     	cmpl	$0x6, %edi
      d8: 77 0c                        	ja	0xe6 <table_switch+0x16>
      da: 89 f8                        	movl	%edi, %eax
      dc: 48 8d 0d 00 00 00 00         	leaq	(%rip), %rcx
		00000000000000df:  R_X86_64_PC32	.rodata+0x24
      e3: 8b 04 81                     	movl	(%rcx,%rax,4), %eax
      e6: c3                           	retq
```

边界检查 `cmpl $6; ja` 表示有 7 个有效条目。重定位加数 `0x24` 加上 RIP 相对寻址字段的 4 字节，将表定位于 `.rodata+0x28`——这正是第 33 课推导的规则。该处字节为 `0a 00 00 00 14 00 00 00 ...`，因此表项是 `[10, 20, 30, 40, 50, 60, 71]`，与源码分支值完全一致。汇编器在 `.s` 文件中将该表命名为 `.Lswitch.table.table_switch`，并带有注释 `@switch.table.table_switch`；在目标文件中只剩下重定位与字节数据。由于没有间接跳转，控制流图只有三个基本块。

AArch64 形式通过 `adrp x8` 与 `add x8, x8, #0x0` 拼出表地址（两条指令各自携带一条指向 `.rodata` 的重定位），再用 `ldr w0, [x8, w0, uxtw #2]` 加载。识别器从 `add` 的重定位中读取加数。

### 根本没有表的线性映射（The linear map, with no table at all）

`linear_switch` 对 0 至 6 的 `k` 返回 `10 * (k + 1)`。`simplifySwitchLookup` 检测到这一仿射关系后直接生成算术指令：

```text
      b0: 83 ff 07                     	cmpl	$0x7, %edi
      b3: 8d 04 bf                     	leal	(%rdi,%rdi,4), %eax
      b6: 8d 4c 00 0a                  	leal	0xa(%rax,%rax), %ecx
      ba: b8 ff ff ff ff               	movl	$0xffffffff, %eax
      bf: 0f 42 c1                     	cmovbl	%ecx, %eax
```

求值器将 `leal (%rdi,%rdi,4)` 读作 `5*k`，将 `leal 0xa(%rax,%rax)` 读作 `10*k + 10`，将 `cmpl $7` 后的 `cmovb` 读作 `k < 7 ? 10*k + 10 : -1`。识别器随后逐一验证每个源码分支是否满足该公式，并将该模式标记为已核验。AArch64 则用 `madd w8, w0, w8, w9` 与 `csinv w0, w8, wzr, lo` 算出相同表达式，其中配合 `wzr` 的 `csinv` 在默认路径上产生 `-1`。

### 从重定位读取的跳转表（The jump table, read from relocations）

`-O2` 下的 `call_switch` 就是第 33 课在 `-O0` 的 `grade` 中恢复的形态：`cmpl $4; ja`、指向 `.rodata-0x4` 的 `leaq`、加载 4 字节表项的 `movslq`、`addq` 以及 `jmpq *%rax`。五个条目是 `.rela.rodata` 中的重定位记录，按 `target = addend - 4k` 计算得到 `0x10c, 0x107, 0x10e, 0x110, 0x109`，指向五个各自通过函数指针尾跳转的不同基本块。`dispatch` 夹具将其扩展到 16 个分支：x86-64 上为 16 条重定位条目；AArch64 上则是一张由 16 个单字节构成的压缩表，通过 `ldrb w11, [x9, x8]` 读取、用 `add x10, x10, x11, lsl #2` 乘以 4 缩放，并以首个分支块的 `adr` 作为基址。识别器从字节表中解码出 `[0x24, 0x74, 0x54, ...]` 并报告 `compressed: true`。

### 四个优化级别下的同一个 switch（The same switch at four levels）

`digest` 中包含一个针对 `sum / 10` 的 switch，分支 6 至 10 分别取值 1、2、4、8、8，之后再把结果乘以 16。在 x86-64 上，它在 `-O0` 下是跳转表，在 `-O1` 下变成条目为 `[16, 32, 64, 128, 128]` 的查找表，到了 `-O2` 和 `-O3` 又变回跳转表，其四个分支块分别存入 `0x10`、`0x20`、`0x40`、`0x80`。从 `-O1` 起，乘以 16 被折进了各个分支；而在 `-O0` 下分支只存入 1、2、4、8，乘法留在 switch 之后。对于 `-O1` 的查找表，识别器将其表项与源码分支值比对，发现恒定比例后报告 `foldedFactor: 16`。在 AArch64 上，`-O2` 形式是一棵枢轴在 8 的比较树，对 6、7、8 做相等判断，并用 `sub w9, w9, #9; cmp w9, #2; b.hs` 两条指令覆盖分支 9 和 10 的范围测试，识别器据此报告 `rangeTests: [[9, 10]]`。

两个编译选项会移动这些阈值。`-fno-jump-tables` 在 x86-64 上将 `table_switch`、`call_switch` 以及 `digest` 的 switch 都变成比较树，其中七分支函数采用枢轴 2 和 4。在 AArch64 上，`-mllvm -min-jump-table-entries=4` 依然让 `call_switch` 保持为比较树，说明在该目标上条目数并非决定五分支间接调用 switch 形态的唯一输入——夹具 `idioms-arm64-jt4-O2.o` 记录了这次编译。

GCC 将这两种决策放在 `tree-switch-conversion.cc` 中，涉及 `jump_table_cluster`、`bit_test_cluster`、`switch_decision_tree` 和 `switch_conversion` 类。它的 `-ftree-switch-conversion` 在 `-O2` 开启，`-fjump-tables` 与 `-fbit-tests` 在 `-O1` 开启，跳转表阈值取决于机器默认值 `case-values-threshold`。本机未安装 GCC，这些名称引自 GCC 源码与手册，可用 Compiler Explorer 实际验证。

## 循环：向量化、展开或库调用替换（Loops: Vectorized, Unrolled, or Replaced）

LLVM 的循环向量化器在 `-O2`、`-O3` 和 `-Os` 下开启，在 `-O0` 和 `-O1` 下关闭——这一策略可追溯至 2014 年 1 月的 LLVM 3.4。`-O2` 下的 `sum_n` 展示了这一形态的所有组成部分：

```text
     1f6: 83 fe 07                     	cmpl	$0x7, %esi
     1f9: 77 09                        	ja	0x204 <sum_n+0x14>
     206: 81 e2 f8 ff ff 7f            	andl	$0x7ffffff8, %edx
     230: f3 0f 6f 14 37               	movdqu	(%rdi,%rsi), %xmm2
     235: 66 0f fe c2                  	paddd	%xmm2, %xmm0
     239: f3 0f 6f 54 37 10            	movdqu	0x10(%rdi,%rsi), %xmm2
     23f: 66 0f fe ca                  	paddd	%xmm2, %xmm1
     243: 48 83 c6 20                  	addq	$0x20, %rsi
     24a: 75 e4                        	jne	0x230 <sum_n+0x40>
     24c: 66 0f fe c8                  	paddd	%xmm0, %xmm1
     250: 66 0f 70 c1 ee               	pshufd	$0xee, %xmm1, %xmm0
     262: 66 0f 7e c8                  	movd	%xmm1, %eax
     270: 03 04 97                     	addl	(%rdi,%rdx,4), %eax
     279: 75 f5                        	jne	0x270 <sum_n+0x80>
```

守卫 `cmpl $7; ja` 将不足 8 次的迭代转入标量循环；掩码 `andl $0x7ffffff8` 将迭代次数向下舍入到 8 的倍数。循环体每次迭代加载 32 字节到两个 `xmm` 累加器中，每个容纳四条 32 位通道，即向量化因子为 4、交错因子为 2。循环结束后，通过 `paddd`、两次 `pshufd`、另两次 `paddd` 和 `movd` 将八条通道归约为单个整数。位于 `0x270` 的循环则是处理最后 0 到 7 个元素的标量余数循环。识别器通过回边找到循环，发现 SIMD 寄存器，从 `paddd` 读出通道数，统计独立累加器数量，用步长 `0x20` 除以 4，最后报告 `4 lanes x 2 accumulators = 8 elements per iteration`，并附上掩码、守卫、归约与余数循环字段。AArch64 则使用 `ldp q2, q3`、两条 `add v.4s`、`addv s0, v0.4s` 与 `fmov w8, s0` 实现相同模式。

固定迭代次数会消除循环本身。`sum4` 只有一条 `movdqu`、归约和 `movd`，没有回边。`poly8` 因为每次迭代都依赖上一轮的累加器而无法向量化，于是编译器将其展开 8 次：基于 `%rdi` 在偏移 0 至 `0x1c` 处连续加载八次，每次加载后左移 5 位再相减以计算 `acc * 31`。识别器统计同一基址上连续偏移的加载次数，报告 `loop unrolled by 8, no back edge`。在 AArch64 上，同样的八次加载以四对 `ldp` 指令出现。

若用 `-fno-vectorize -fno-slp-vectorize` 关闭向量化，`sum_n` 会变成展开 8 次的标量循环，包含八条 `addl k(%rdi,%rdx,4), %eax` 与 `addq $8`，外加一个余数循环；`sum4` 则变成四条加法。识别器为前者报告 `unrolled loop`（`copies: 8` 且 `indexStep: 8`），为后者报告 `copies: 4`。

第 33 课在 `-O2` 的 `total` 中发现了两条回边，当时将它们称作两个循环。本课为它们正式命名：它们分别是同一条源码循环的向量化主体与标量余数循环。只有当回边的目标能够再次到达该回边时，才构成真正的循环。`is_loop()` 会专门核查这一点，因为 AArch64 上 `digest` 存在跳向共享默认块的向后分支，它们并不是循环，而识别器的初版曾误把它们计作向量循环。

### 变成库调用的循环（Loops that become library calls）

从 `-O1` 开始，`LoopIdiomRecognize` 会将向每个字节写入零的循环替换为 `memset` 调用。`-O2` 下的 `fill` 是 `testl %esi, %esi; jle; movl %esi, %edx; xorl %esi, %esi; jmp memset@PLT`。该调用是一条携带 `R_X86_64_PLT32 memset-0x4` 重定位的尾跳转，函数自身的 `retq` 只留在空输入路径上。识别器报告 `store loop recognized as memset(...)`，并对照源码循环核验——因为源码中从未出现 `memset`。

`copy16` 以常量 16 调用 `memcpy`，x86 后端在每 `memcpy` 不超过 8 次存储的阈值内将其内联展开为 `movups (%rsi), %xmm0; movups %xmm0, (%rdi)`；在 `-O0` 下同一调用则是两对 8 字节 `movq`。加上 `-fno-builtin` 后，该调用保持为 `jmp memcpy@PLT`（配 `movl $0x10, %edx`），而 `fill` 保留循环结构并随后被向量化为每次迭代两条 16 字节 `movups` 存储。识别器在该构建上报告 `vectorized store loop: 2 x 16-byte stores = 32 bytes per iteration`。

## 消失或变为跳转的调用（Calls That Disappear or Become Jumps）

`tail_caller` 返回 `tail_target(x + 1)`。在 `-O0` 下它是 `addl $0x1, %edi; callq tail_target@PLT; addq $0x10, %rsp; popq %rbp; retq`；在 `-O2` 下则只剩 `incl %edi; jmp tail_target@PLT`。调用方栈帧消失，被调用方直接返回给调用方的调用方。在 AArch64 上，这条跳转是携带 `R_AARCH64_JUMP26` 的 `b tail_target`。识别器将携带调用重定位的 `jmp` 或 `b` 识别为尾调用；第 33 课的递归下降也必须将其视为函数出口，因为目标位于函数外部。

`twice_sum` 调用 `leaf_add`。在 `-O0` 下能看到 `callq leaf_add@PLT`；从 `-O1` 起，`leaf_add` 的函数体 `leal (%rdi,%rsi), %eax` 直接嵌入 `twice_sum` 内部，调用指令消失。在 `-O0` 下 clang 为每个函数标上 `optnone` 与 `noinline`，只运行 always-inliner。识别器从源码得知 `twice_sum` 调用了 `leaf_add`，在找不到对它的调用或尾跳转时，便在调用方中搜寻被调用方的函数体形态——去掉目的操作数后比对助记符与源操作数，从而让 AArch64 调用方中的 `add w8, w1, w0` 匹配被调用方中的 `add w0, w1, w0`。一处匹配即为证据。

`dispatch` 结合了两者：一张 16 条目的跳转表，每个分支都是 `movl %esi, %edi; jmp fN@PLT`。识别器报告 1 个 switch 与 16 个尾调用，全部对照源码中的 16 次调用完成核验。

## 变成数据传送的分支（Branches That Became Data Moves）

`clamp_max` 是 `movl %esi, %eax; cmpl %esi, %edi; cmovgl %edi, %eax`。求值器将 `%edi` 命名为 `a`、将 `%esi` 命名为 `b`，记录比较条件，并将 `cmovg` 解读为与源码文本一致的 `a > b ? a : b`。`abs_int` 是 `movl %edi, %eax; negl %eax; cmovsl %edi, %eax`，解码为 `-x < 0 ? x : -x`；AArch64 则写作 `cmp w0, #0; cneg w0, w0, mi`，解码为 `x < 0 ? -x : x`。`is_pos` 是 `xorl %eax, %eax; testl %edi, %edi; setg %al`，解码为 `(x > 0)`。这些变换在 GCC 术语中叫 `-fif-conversion`，在 LLVM 中叫 `cmov` 选择。LLVM 的 `X86CmovConversion` 遍在认为有利可图时还会把 `cmov` 改回分支，这也是同一份源码在不同循环里可能呈现不同形态的原因。

在 `-O0` 下这些形态都不存在：`clamp_max` 会编译成一次比较、一条 `jle`、向同一槽位的两次存储以及一次加载。识别器在 `-O0` 下不报告无分支选择，从 `-O1` 起开始报告 `branchless select`，这正是交互图呈现的事实之一。

`mul9` 只是一条 `leal (%rdi,%rdi,8), %eax`，识别器因其源码存在乘以 9 而报告 `strength reduction`（强度削减）`x * 9`。只有当源码确实带有对应因子时它才报告强度削减；用于缩放表索引的 `lea` 不会被当成乘法。

## 形似惯用模式的两种加固特性（Two Hardening Features That Look Like Idioms）

栈保护（Stack protector）是一项编译器特性，它留下的代码形态很容易被智能体误读为业务逻辑。用 `-fstack-protector-strong` 为 x86-64 Linux 编译 `canary.c` 会得到：

```text
       7: 64 48 8b 04 25 28 00 00 00   	movq	%fs:0x28, %rax
      10: 48 89 44 24 40               	movq	%rax, 0x40(%rsp)
      26: 64 48 8b 0c 25 28 00 00 00   	movq	%fs:0x28, %rcx
      2f: 48 3b 4c 24 40               	cmpq	0x40(%rsp), %rcx
      34: 75 05                        	jne	0x3b <with_canary+0x3b>
      3b: e8 00 00 00 00               	callq	0x40 <plain_leaf>
		000000000000003c:  R_X86_64_PLT32	__stack_chk_fail-0x4
```

`%fs:0x28` 是 glibc `tcbhead_t` 中偏移 40 字节处的 `stack_guard`，LLVM 的 `getIRStackGuard` 为 glibc、bionic 与 Fuchsia 指定了这个槽位。序言把保护值复制到缓冲区上方，尾声进行比较，失败路径调用 `__stack_chk_fail`。在 AArch64 Linux 上，保护值通过 GOT 经由 `adrp` 与 `ldr` 从全局符号 `__stack_chk_guard` 加载，失败路径调用 `bl __stack_chk_fail`。识别器报告保护值来源、槽位、比较指令与失败调用。没有数组的 `plain_leaf` 在 `strong` 模式下没有金丝雀值，因为 strong 仅保护包含数组、`alloca` 或取地址局部变量的函数。研究笔记还记录了 MSVC `/GS` 的形态——一个与 `%rsp` 异或混淆并由 `__security_check_cookie` 校验的 Cookie；本机未安装 MSVC 链接器，因此该形态仅依据编译器的汇编输出描述。

`-fcf-protection=full` 会在每个函数开头插入 `endbr64`（字节 `f3 0f 1e fa`）。在支持控制流强制技术（CET）的处理器上，它是间接分支的着陆垫（Landing pad），在其他处理器上则等价于 `nop`。正因如此，Ghidra 的 x86-64 函数起始模式专门包含了带 `endbr64` 前缀的 `push rbp; mov rbp, rsp` 变体。识别器将其报告为 `cet landing pad`，防止将函数开头的这四个特殊字节误判为数据。

## 反编译器折叠了哪些模式（What the Decompilers Fold）

第 37 课提到的每款反编译器都会以重写规则的形式运行部分推导。Ghidra 反编译器在 `ruleaction.cc` 中命名了这些规则：`RuleDivOpt` 的说明是“将 INT_MULT 与移位形式转换为 INT_DIV 或 INT_SDIV”，匹配 `sub( (zext(V)*c), d) >> e => V / (2^n/(c-1)) where n = d*8 + e` 及其使用 `sext` 和 `s>>` 的有符号变体；`RuleModOpt` 负责“化简优化 INT_REM 与 INT_SREM 的表达式”；`RuleDivTermAdd` 处理加法修正；`RuleSignDiv2` 将 `(V + -1*(V s>> 31)) s>> 1` 化为 `V s/ 2`；`RulePositiveDiv` 将符号位已知为非负的有符号除法转为无符号除法。第 37 课捕获了 Ghidra 12.1.4 对第 33 课 `-O1` 版 `grade` 的输出，结果显示 `uVar2 = param_1 / 10 - 6;`——除法已被成功折叠。

无需 Java 环境即可观察这些规则的输入。虚拟环境中的 pypcode 4.0.1 使用与 Ghidra 相同的 SLEIGH 规范进行提升，`code/fixtures/idioms-x86_64-O2.lifts.json` 保存了 `div10s` 的原始 P-code：七条指令共 112 条记录，其中 7 条是每条指令开头的 `IMARK` 标记，期间可见 `unique[95a00:8] = sext(0x66666667)` 之后的 `RAX = RAX * unique[95a00:8]`、`RCX = RCX >> unique[d1a00:4]` 以及 `RAX = RAX s>> unique[c5c00:4]`。其中 `shrq` 展开为 41 条操作，`sarq` 展开为 40 条，绝大多数都在计算标志位。`RuleDivOpt` 正是在这段流中匹配乘法与两次移位，随后死代码消除删去未被读取的标志位。

我们在 `-O2` 目标文件上实际运行了 angr 10.0.3，`idioms-x86_64-O2.angr.json` 保存了它对 20 个函数的反编译输出。它折叠了无符号除法：`div10u` 输出为 `return a0 / 10;`。它没有折叠有符号除法：`div10s` 输出为 `v1 = a0 * 1717986919; return ((long long)(v1) >> 0x22) + (v1 >> 63);`，`mod10s` 输出为 `a0 - (...) * 2 * 5`。对于 `div7u`，它打印 `(a0 / 7 + ((a0 * 6 / 7 & 0xffffffff) >> 1 & 0xffffffff) & 0xffffffff) >> 2`，修正项仍然以算术形式存在。它把 `mul9` 折叠为 `a0 * 9`，`linear_switch` 折叠为 `(a0 < 7 ? a0 * 10 + 10 : 0xffffffff)`，`clamp_max` 折叠为 `((int)a1 < (int)a0 ? a0 : a1)`，`is_pos` 折叠为 `a0 > 0`，`fill` 折叠为 `return memset(a0, 0, a1);`。它将 `table_switch` 打印为不带数值的指针加载 `*(int *)(4 * a0 + 4195400)`，将 `sum_n` 打印为 `_mm_add_epi32` 与 `_mm_shuffle_epi32` 内联函数，并将 `tail_caller` 打印为丢失了参数的 `tail_target(); return;`。在 `digest` 中，跳转表变成了展开表算术的 `goto *((void *)(...))`。

我们还在同一目标文件上运行了研究缓存中源码编译的 radare2 6.2.4 与 rizin 0.9.1。radare2 的 `pdc` 将 `div10s` 打印为未折叠的寄存器级伪 C 代码 `rax = rax * 0x66666667; rcx >>>= 0x3f; rax >>= 0x22; eax += ecx`，并将 `table_switch` 打印为在 `lea` 上带 `RELOC 32 .rodata` 注释的 `eax = dword [rcx + rax*4]`。rizin 没有内置反编译器，其 `aoi` 将 `imul` 打印为计算 128 位乘积的 RzIL。lldb-1703.0.236.21 加载该 ELF 目标文件后，`disassemble -n div10s` 打印出与 `llvm-objdump` 完全相同的七条指令，因为两者底层共用 LLVM 反汇编器。Capstone 5.0.7 解码相同字节并报告 `ret` 和 `mode64` 等指令组，但它只是解码器，解码器输出中绝不会出现惯用模式。本课未运行 IDA Pro 与 Binary Ninja；两者文档描述了发生此类重写的阶段（microcode 优化及 MLIL 到 HLIL 遍），本课不对它们各自折叠哪些模式作断言。

Compiler Explorer 是正向前推的利器。粘贴 `idioms.c`，挑选 "x86-64 clang 18.1.0" 或 "ARM64 GCC 14.2.0" 等编译器条目并设置编译选项即可。该服务列出约 1,050 个 C 编译器条目并提供 API：`GET /api/compilers/c` 返回编译器标识符列表，`POST /api/compiler/<id>/compile` 以 JSON 返回汇编输出。Matt Godbolt 在 2019 年 ACM Queue 文章中正是借助该工具剖析了除法、人口计数、条件链与求和模式。对于本机无法生成的 GCC 输出，请用它查看，并对照 GCC 12 的跳转表阈值和 `-O2` 向量化默认行为与夹具中的 clang 输出。

## 动手实现（Build It）

运行演示：

```bash
cd phases/13-tools-and-protocols/39-compiler-idioms-and-optimization
python3 code/main.py
npx tsx code/main.ts
```

输出为一份 JSON 报告。对于全部 18 个构建产物，报告逐函数列出识别出的惯用模式，包含种类、解码后的源码形式、证据地址、核验状态以及详细字段。报告末尾附带各构建的种类矩阵、两种架构下 `-O2` 与 `-O3` 的对比，以及 `unverified` 列表。

预期结构：

```json
{
  "builds": {
    "idioms-x86_64-O2": {
      "arch": "x86_64", "level": "O2", "flags": "x86_64",
      "functions": {
        "div7u": [{"kind": "division", "source": "x / 7", "evidence": ["0x30", "0x32", "0x39", "0x3d", "0x3f", "0x41", "0x43"], "verified": true, "form": "magic multiply with add fix-up", "magic": "0x24924925", "effectiveMagic": "0x124924925", "shift": 35, "...": "..."}],
        "table_switch": [{"kind": "switch", "source": "switch (k) as lookup table", "table": ".rodata+0x28", "entries": 7, "values": [10, 20, 30, 40, 50, 60, 71], "...": "..."}],
        "sum_n": [{"kind": "vector loop", "lanes": 4, "accumulators": 2, "elementsPerIteration": 8, "...": "..."}]
      }
    }
  },
  "kindMatrix": {"idioms-x86_64-O2": {"division": 5, "modulo": 3, "switch": 6, "vector loop": 3, "...": "..."}},
  "sameCodeAtO2AndO3": {"x86_64": {"identical": true}, "arm64": {"identical": false, "differences": ["..."]}},
  "unverified": []
}
```

按以下顺序阅读 `code/main.py`：

1. `parse_listing()` 将两种架构的 `llvm-objdump -d -r` 文本解析为函数、指令及关联的重定位条目。
2. `ElfFile` 读取节、符号与 `.rela.*` 条目，`words()` 读取表项数据。
3. `magic_numbers()`、`divisor_from_magic()` 与 `evaluate_division()` 分别实现 Granlund-Montgomery 公式的正向推导、逆向还原与指令序列求值。
4. `parse_source()` 从 C 文件中提取核验所需的源码结构。
5. `Evaluator` 是按基本块运行的符号求值遍，负责为寄存器与栈槽位命名。
6. `find_divisions()` 与 `find_modulos()` 匹配乘法、移位、修正、乘回以及 2 的幂次等形态。
7. `find_switches()` 识别跳转表、查找表、线性映射、选择链、比较树和比较链。
8. `find_vector_loops()`、`find_unrolled_loops()`、`find_tail_calls()`、`find_inlined_calls()`、`find_selects()`、`find_memory_builtins()`、`find_stack_protector()`、`find_cet()` 与 `find_strength_reduction()` 覆盖其余模式。
9. `analyze_function()` 按顺序执行上述识别器，并将每个模式赋出的结果名称传入下一遍求值器。

另外还有三个命令：`python3 code/main.py scan FILE.objdump.txt [FUNCTION]` 在单个清单上运行识别器（会在同目录寻找对应的目标文件与 C 源码）；`python3 code/main.py magic DIVISOR [signed]` 打印乘数、移位、误差及边界值恒等式验证结果；`python3 code/main.py figure-data` 打印嵌入交互图的数据。

## 实际应用（Use It）

按以下顺序在你自己编译的新目标文件上使用识别器：

1. 从目标文件捕获 `llvm-objdump -d -r`，并将精确编译命令保存在旁。识别器从清单文件头识别目标架构。
2. 在清单上运行 `scan`，优先查看 `unverified` 条目。每条未核验条目要么是源码解析器遗漏了该结构，要么是识别器误判了形态，两者都值得对照证据地址逐一检查。
3. 对每处除法查看 `algorithm` 字段。当 `clangMatchesAlgorithm` 为真时，编译器选择了满足条件的最小移位；当为假时，说明编译器有你尚未掌握的考量，把常量记下来。
4. 对每处 switch 跨优化级别比较 `lowering` 字段。表变成树或树变成表的位置，标示着你可以从 LLVM 源码中查明的阈值。
5. 对每个循环查看 `elementsPerIteration` 与 `scalarRemainderLoop`，确认第 33 课报告的两条回边实属同一条源码循环。
6. 在同一目标文件上运行一款反编译器，将它的输出文本引述在每个惯用模式旁，并记录它折叠了哪些模式。这份记录就是第 45 课的基准。

## 交互实验（Interactive Lab）

### 实验 A：先推导魔数，再反推它（Lab A: derive a magic number, then find it）

在 `code` 目录中启动 Python：

```bash
cd phases/13-tools-and-protocols/39-compiler-idioms-and-optimization/code
python3 -q
```

运行：

```python
from main import *
magic_numbers(10), magic_numbers(10, signed=True)
magic_numbers(7), magic_numbers(7, signed=True)
divisor_from_magic(0x66666667, 34, signed=True), divisor_from_magic(0x66666667, 33, signed=True)
```

在第一次调用前先在纸上算出 `ceil(2^35 / 10)`。随后在 `idioms.c` 的副本中加入 `unsigned div13(unsigned x) { return x / 13; }`，用 `build_fixtures.sh` 中的命令以 `-O2` 编译，并将清单中的常量与 `magic_numbers(13)` 核对。

### 实验 B：表与树（Lab B: the table and the tree）

```python
listing = load_listing("idioms-x86_64-O2.objdump.txt")
elf = load_elf("idioms-x86_64-O2.o")
sources = load_source("idioms.c")
[i.to_dict() for i in analyze_function(listing, "table_switch", elf, sources)]
[i.to_dict() for i in analyze_function(listing, "sparse_switch", elf, sources)]
elf.words(".rodata", 0x28, 7)
```

在 `table_switch` 的副本中把 `71` 改回 `70` 并重新以 `-O2` 编译，观察查找表如何变成线性映射。接着把其中一个分支值改为 1000，观察它如何继续保持为 `ArrayKind` 查找表。

### 实验 C：三种设置下的循环（Lab C: the loop at three settings）

```python
for name in ("idioms-x86_64-O1", "idioms-x86_64-O2", "idioms-x86_64-novec-O2"):
    print(name, [i.source for i in analyze_function(load_listing(name + ".objdump.txt"), "sum_n", load_elf(name + ".o"), sources)])
```

手绘 `-O2` 下 `sum_n` 的控制流图，标出守卫、掩码、向量主体、归约与余数循环，并与 `detail` 字段核对。

### 实验 D：共享的商（Lab D: the shared quotient）

```python
for name in ("idioms-x86_64-O1", "idioms-arm64-O1"):
    print([(i.kind, i.source, i.detail.get("sharedQuotient")) for i in analyze_function(load_listing(name + ".objdump.txt"), "digest", load_elf(name + ".o"), sources)])
```

阅读 `digest` 的 `-O1` 清单，在 x86-64 上找出把商与符号修正组合起来的两条指令，并解释为什么 AArch64 构建只需要一条。

## 实践实验（Practice Lab）

为夹具添加位运算技巧并扩展识别器。

要求：

- 编写使用 GCC 内建函数及移位/旋转实现的 `popcount`、`ctz` 和 `rotl` 函数，在带与不带 `-mpopcnt -mbmi` 的 `-O2` 下编译，并提交目标文件及清单。
- 识别 `TargetLowering::expandCTPOP` 生成的 `0x55555555`、`0x33333333`、`0x0f0f0f0f`、`0x01010101` 人口计数序列，并以这四个常量作为证据报告为 `popcount`。
- 识别作为 `tzcnt` 或 `bsf` 编码的 `rep bsfl` 与作为循环左移的 `roll %cl`，并将两者解码为对应内建函数。
- 将新种类加入 `parse_source()` 核验逻辑，确保只有当源码调用 `__builtin_popcount` 时 `popcount` 模式才标记为已核验。
- 为每种新模式添加一个从夹具清单读取常量的单元测试。

完成标准是：`python3 code/main.py` 在两个构建上均以 `verified: true` 报告这三种新模式，且测试套件仍报告空的 `unverified` 列表。

## 交付物（Lesson Artifact）

本课包含 `outputs/skill-compiler-idioms-and-optimization.md`。你可以用它将反汇编清单、目标文件与 C 源码转化为经过核验的惯用模式报告，并附带反编译器对比。它要求每条结论都给出证据地址，每处除法给出魔数推导，每处 switch 给出降级类型与条目来源，以及为每个惯用模式引述反编译器的对应输出行。

## 验证结果（Verify It）

运行演示与确定性测试套件：

```bash
cd phases/13-tools-and-protocols/39-compiler-idioms-and-optimization
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover -s code/tests -v
```

验证应证明：

- 清单解析器从 `-O2` 目标文件读取 25 个函数、保留字节，并将 `R_X86_64_PC32 .rodata+0x24` 关联到 `table_switch` 中的 `leaq`
- ELF 解析器从 `.rodata+0x28` 返回 `[10, 20, 30, 40, 50, 60, 71]`，并在 `.rela.rodata` 中返回十条重定位
- `magic_numbers` 分别返回：`0xcccccccd` 配移位 35、`0x66666667` 配 34、`0x124924925` 配 35 及加法形式、`0x55555556` 配 32，以及 `0xaaaaaaab` 配 33
- 对 2 至 64 之间所有非 2 的幂的除数（有符号与无符号），恒等式在 32 位边界值上均成立
- `divisor_from_magic` 从各自配对中还原出 10、5、7 和 3，并拒绝错误配对
- 加法修正序列精确计算 `n // 7`
- 四个 x86-64 除法报告正确的乘数、移位、除数与形式，四个 AArch64 除法正确解码 `mov` 与 `movk`
- `-O0` 使用 `divl` 与 `idivl`，`-O0 -fast-isel=false` 使用乘法，而 `-O0` 下的 `digest` 混合使用两者
- 取模被识别为乘回、`msub`、2 的幂次偏置掩码、`sdiv` 加 `mul` 加 `subs`，以及硬件 `idivl`
- `-O1` 下共享的商同时保留了除法和取模两条记录
- 两种架构在 `-O2` 下均正确分类五种 switch 降级形态，并给出公式、数值、目标、枢轴与选择表达式
- `-O0` 的 switch 在 x86-64 上为跳转表，在 AArch64 上为比较链
- `digest` 的 switch 在 x86-64 上依次为跳转表、折叠因子 16 的查找表、四目标跳转表，在 AArch64 上则是带 9 至 10 范围测试的比较树
- `-fno-jump-tables` 生成比较树；16 分支 `dispatch` 在 x86-64 上从重定位读取目标，在 AArch64 上从压缩字节表读取
- 向量循环报告 4 通道、2 累加器、每次迭代 8 元素、掩码、守卫、归约与余数循环
- 固定迭代次数循环被完全向量化或完全展开，`-fno-vectorize` 则展开 8 次
- `-O1` 无向量化；x86-64 下 `-O2` 与 `-O3` 完全相同，AArch64 下仅在 `call_switch` 处有差异（`-O3` 为 17 条指令而 `-O2` 为 18 条）
- `-fno-builtin` 将存储循环变为向量化存储循环，并使 `memcpy` 保持为调用
- 尾调用、`memset` 替换、内联 16 字节复制以及 `-O0` 两次移动复制均被识别
- 从 `-O1` 起通过函数体形态识别出内联被调用函数
- 选择表达式解码为 `a > b ? a : b`、`-x < 0 ? x : -x`、`(x > 0)` 以及 `sum % 10 < 5 ? sum % 10 : 5`
- 栈保护报告 `%fs:0x28`、槽位与 `__stack_chk_fail`，且 CET 构建的每个函数开头均报告 `endbr64`
- 源码解析器读取函数指针参数、switch 分支、调用与累加器名称
- 每个构建中的每条惯用模式均通过核验，且种类矩阵完全匹配
- 交互图嵌入的数据与分析器输出一致

## 生产故障模式（Production Failure Modes）

| 故障 | 薄弱工具的说法 | 分析器必须证明的事实 |
|---|---|---|
| 乘以一个大奇数常量 | “乘以 1717986919” | 该常量是某个 `d` 的 `ceil(2^s / d)`，误差满足界限，且移位为最小合法值 |
| 32 位移位后的加法修正 | “五条算术指令” | 乘数宽 33 位，尾部序列属于同一种方法的加法修正形式 |
| 相同乘数对应不同移位 | “同一个除数” | 移位量共同决定除数：34 为 10，33 为 5 |
| 2 的幂次有符号取模 | “加 7、掩码、相减” | 偏置实现向零舍入，最终结果为 `x % 8` |
| 基于 `.rodata` 的变址加载 | “一张跳转表” | 这是数值查找表，条目从“加数 + 4”处的字节直接读取 |
| 仿射算术加一条 `cmov` | “计算 10k + 10” | 这是降级为线性映射的 switch，对照所有源码分支核验 |
| 带顺序分割的比较链 | “一连串 if 语句” | 这是对分支常量的二分查找，且能指明所有枢轴 |
| 跳向默认块的向后分支 | “一个循环” | 目标块以无条件跳转离开该区域，它是共享尾部 |
| 同一个函数里两条回边 | “两个循环” | 属于同一条源码循环：向量主体与标量余数循环 |
| 无 `ret` 的 `jmp memset@PLT` | “该函数没有返回” | 这是通过被调用方返回的尾调用，替换了存储循环 |
| 调用图中缺少某被调用函数 | “从未被调用” | 已被内联：被调用方的函数体形态出现在调用方内部 |
| 读取并比较 `%fs:0x28` | “读取线程局部数据” | 栈保护金丝雀，失败路径通往 `__stack_chk_fail` |
| 函数开头的四个奇怪字节 | “函数前面有数据” | `endbr64`，控制流强制保护（CET）着陆垫 |
| 反编译器显示原始算术 | “该工具出错了” | 工具未应用对应折叠规则；数学推导给出源码形式，引述输出记录该差异 |

## 运维规则（Operational Rule）

匹配形态、逆向运行推导，并写下证明结论的常量。为每个惯用模式报告其证据地址与解码后的源码形式，逐一对照自己编译的源码核验，并引述各反编译器对同一段字节打印的内容。

## 延伸阅读（Further Reading）

- [Granlund、Montgomery，《Division by Invariant Integers using Multiplication》（PLDI 1994）](https://gmplib.org/~tege/divcnst-pldi94.pdf)
- [Warren，《Hacker's Delight》第 2 版，第 10 章：常量整数除法](https://www.informit.com/store/hackers-delight-9780321842688)
- [Lemire、Kaser、Kurz，《Faster Remainder by Direct Computation》（2019）](https://arxiv.org/abs/1902.01961)
- [libdivide：运行时常量除法的纯头文件库](https://github.com/ridiculousfish/libdivide)
- [LLVM `DivisionByConstantInfo.cpp` 源码](https://github.com/llvm/llvm-project/blob/main/llvm/lib/Support/DivisionByConstantInfo.cpp)
- [LLVM `SwitchLoweringUtils.cpp`](https://github.com/llvm/llvm-project/blob/main/llvm/lib/CodeGen/SwitchLoweringUtils.cpp) 与 [`TargetLoweringBase.cpp`](https://github.com/llvm/llvm-project/blob/main/llvm/lib/CodeGen/TargetLoweringBase.cpp)
- [LLVM `SimplifyCFG.cpp` 中的 `simplifySwitchLookup`](https://github.com/llvm/llvm-project/blob/main/llvm/lib/Transforms/Utils/SimplifyCFG.cpp)
- [LLVM 自动向量化文档](https://llvm.org/docs/Vectorizers.html) 与 [LLVM 3.4 发行说明](https://releases.llvm.org/3.4/docs/ReleaseNotes.html)
- [LLVM `LoopIdiomRecognize.cpp` 源码](https://github.com/llvm/llvm-project/blob/main/llvm/lib/Transforms/Scalar/LoopIdiomRecognize.cpp)
- [LLVM `X86CmovConversion.cpp` 源码](https://github.com/llvm/llvm-project/blob/release/20.x/llvm/lib/Target/X86/X86CmovConversion.cpp)
- [LLVM `StackProtector.cpp`](https://github.com/llvm/llvm-project/blob/main/llvm/lib/CodeGen/StackProtector.cpp) 与 [`X86ISelLoweringCall.cpp` 中的 `getIRStackGuard`](https://github.com/llvm/llvm-project/blob/main/llvm/lib/Target/X86/X86ISelLoweringCall.cpp)
- [glibc `sysdeps/x86_64/nptl/tls.h` 中的 `tcbhead_t`](https://sourceware.org/git/?p=glibc.git;a=blob;f=sysdeps/x86_64/nptl/tls.h)
- [GCC `tree-switch-conversion.cc`](https://github.com/gcc-mirror/gcc/blob/master/gcc/tree-switch-conversion.cc)、[GCC 优化选项手册](https://gcc.gnu.org/onlinedocs/gcc/Optimize-Options.html) 与 [GCC 12 发行说明](https://gcc.gnu.org/gcc-12/changes.html)
- [Ghidra 反编译器 `ruleaction.cc` 源码](https://github.com/NationalSecurityAgency/ghidra/blob/master/Ghidra/Features/Decompiler/src/decompile/cpp/ruleaction.cc)
- [angr 反编译器文档](https://docs.angr.io/en/latest/analyses/decompiler.html)
- [radare2 手册：反编译器章节](https://book.rada.re/arch/decompile.html)
- [Compiler Explorer API 文档](https://github.com/compiler-explorer/compiler-explorer/blob/main/docs/API.md)
- [Godbolt，《Optimizations in C++ Compilers: A practical journey》，ACM Queue 17(5)，2019](https://queue.acm.org/detail.cfm?id=3372264)
- [Microsoft，`/GS`（缓冲区安全检查）文档](https://learn.microsoft.com/en-us/cpp/build/reference/gs-buffer-security-check)
