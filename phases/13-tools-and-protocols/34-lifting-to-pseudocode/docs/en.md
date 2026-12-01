# 提升为伪代码：从零实现 IR、SSA 与结构化（Lifting to Pseudocode: IR, SSA, and Structuring From Scratch）

> 反编译器输出是一份隐藏了推导过程的断言。当你亲手写出这套推导，输出中的每一行都会变得可核验。

**Type:** Build
**Languages:** Python、C
**Prerequisites:** 阶段 13 · 32（从零编写 ELF 读取器）、阶段 13 · 33（反汇编与控制流）
**Time:** 约 150 分钟

## 学习目标（Learning Objectives）

- 将已解码的 x86-64 指令提升为包含显式标志位、加载、存储、分支、调用和返回的精简中间表示（IR）。
- 将栈帧槽位转换为局部变量，并将 System V 参数寄存器转换为函数形参。
- 使用支配边界（Dominance Frontiers）上的 phi 函数构建最小静态单赋值（SSA）形式，随后执行替换、化简与死代码消除。
- 借助后支配节点（Post-dominators）与回边，从控制流图中还原 `if`、带 `else` 的 `if`、`while` 与 `do while` 结构。
- 解释乘以 `0x66666667` 如何等价于除以 10，并证明该恒等式。
- 逐行对照阅读 Ghidra 对同一批函数的伪代码，指出每处差异背后的具体指令或猜测。

## 问题（The Problem）

你向 rea 请求 `ledger-x86_64-O1.o` 中 `percent_change` 的伪代码。Ghidra 12.1.4 大约十秒后给出如下结果：

```c
undefined1  [16] percent_change(int param_1,int param_2,ulong param_3)

{
  long lVar1;
  undefined1 auVar2 [16];
  undefined1 auVar3 [16];
  
  if (param_1 != 0) {
    lVar1 = (long)((param_2 - param_1) * 100);
    auVar3._0_8_ = lVar1 / (long)param_1 & 0xffffffff;
    auVar3._8_8_ = lVar1 % (long)param_1 & 0xffffffff;
    return auVar3;
  }
  auVar2._8_8_ = 0;
  auVar2._0_8_ = param_3;
  return auVar2 << 0x40;
}
```

源码只有四行：接收两个 `int` 参数，返回一个 `int`。Ghidra 却报告了一个 16 字节的返回值，以及源码中根本不存在的第三个参数。十六个字节的机器码完全正确，Ghidra 也准确解码了每一条指令；但函数签名是猜出来的，而这段文本里没有任何标记表明它是猜测。

rea 通过 `procedure_pseudo_code` 返回这段文本，并在记录中附带一条限制：“Pseudocode is Ghidra decompiler output, not original source and not text-equivalent to Hopper output”（伪代码是 Ghidra 反编译器输出，既非原始源码，也不与 Hopper 输出文本等价）。`compare_functions` 工具按文本行对伪代码做 diff；它自己的维度说明写道“Assembly is opaque provider text”（汇编是不透明的提供方文本），且重定位归一化不可用。rea 无法深入伪代码文本内部，只读文本的智能体也一样。

rea 的 DX-Ball 证据记录展现了代价所在：反编译器的第一版结果是调用 `__ftol()` 的 `FUN_00406400(void)`，而指令视图明明显示了一个栈输入和一条 x87 浮点表达式。智能体之所以继续追查，仅仅是因为两个视图互相矛盾。

本课把反编译器隐藏起来的推导过程亲手搭建出来。你从第 33 课解码出的 56 条指令出发，将它们提升为 IR、重命名为 SSA、执行化简与控制流结构化，然后把你生成的伪代码与 Ghidra 对 `percent_change`、`grade` 和 `total` 的输出并列对比，逐项解释每一处差异。测试会用 clang 编译你的输出，并在输入网格上与原始源码并行运行比对。

```figure
lifting-stages-percent-change
```

## 夹具与参照基准（The Fixture and the Oracle）

`code/fixtures/ledger.c` 是本部分课程共用的夹具源码：

```c
int percent_change(int before, int after) {
    if (before == 0) return 0;
    return (after - before) * 100 / before;
}

int grade(int score) {
    switch (score / 10) {
    case 10:
    case 9: return 4;
    case 8: return 3;
    case 7: return 2;
    case 6: return 1;
    default: return 0;
    }
}

int total(const int *values, int count) {
    int sum = 0;
    for (int i = 0; i < count; i++) sum += values[i];
    return sum;
}
```

`grade_label` 也在该源码和目标文件中，演示程序同样会提升它；而测试重点覆盖上面这三个函数。

目标文件使用 `clang -target x86_64-unknown-linux-gnu -O1 -fno-asynchronous-unwind-tables -c ledger.c` 构建，旁边还放着供栈槽位一节使用的 `-O0` 目标文件。`code/fixtures/README.md` 列出了两条构建命令、每个目标文件的 SHA-256，以及生成 Ghidra 夹具的 rea 命令。在固定的工具链版本上，构建产物逐字节可复现。

解码器的参照基准是 `llvm-objdump -d -r`。两个目标文件的输出文本已提交为 `ledger-x86_64-O1.objdump.txt` 和 `ledger-x86_64-O0.objdump.txt`。测试解析这些文件并按地址、字节和 AT&T 文本比对每条指令——覆盖 `-O1` 下的全部 56 条指令和 `-O0` 下的每一条指令。若固定路径下安装了 `llvm-objdump`，第二项测试还会实时运行它再比对一次。

参照工具打印出的 `percent_change` 如下：

```text
0000000000000000 <percent_change>:
       0: 85 ff                        	testl	%edi, %edi
       2: 74 09                        	je	0xd <percent_change+0xd>
       4: 29 fe                        	subl	%edi, %esi
       6: 6b c6 64                     	imull	$0x64, %esi, %eax
       9: 99                           	cltd
       a: f7 ff                        	idivl	%edi
       c: c3                           	retq
       d: 31 c0                        	xorl	%eax, %eax
       f: c3                           	retq
```

## 阶段 1：从字节到指令（Stage 1: Bytes to Instructions）

第 33 课构建了完整解码器；本课保留了一个精简副本以便独立运行。该副本恰好覆盖 clang 为 `-O0` 与 `-O1` 下的 `ledger.c` 生成的全部操作码，遇到除此之外的字节则抛出带地址与操作码字节的 `DecodeError`。

解码器遵循 Intel SDM 第 2 卷第 2.1 节的字节顺序：先是前缀，然后是操作码，接着是 ModR/M、SIB、位移，最后是立即数。第 2.2.1 节补充了 `0x40` 到 `0x4F` 的单字节 REX 前缀，它必须紧靠操作码。REX.W 选择 64 位操作数，REX.R 扩展 `reg` 字段，REX.X 扩展 SIB 变址，REX.B 扩展 `r/m` 或 SIB 基址。第 2.1.3 节定义了 ModR/M 的三个字段 `mod`、`reg`、`r/m` 与 SIB 的三个字段 `scale`、`index`、`base`。在 64 位模式下，`mod = 00` 且 `r/m = 101` 表示相对于下一条指令的 32 位位移（第 2.2.1.6 节）。

| 操作码字节 | 形式 | 夹具示例 |
|---|---|---|
| `01 29 31 39 85 89` | `op Ev, Gv` | `29 fe` `subl %edi, %esi` |
| `03 2b 3b 8b 8d` | `op Gv, Ev` | `03 04 97` `addl (%rdi,%rdx,4), %eax` |
| `63`（带 REX.W） | `movsxd Gv, Ev` | `48 63 c7` `movslq %edi, %rax` |
| `69` 与 `6b` | `imul Gv, Ev, imm` | `48 69 c0 67 66 66 66` |
| `83 /0 /5 /7` | `add sub cmp Ev, imm8` | `83 c1 fa` `addl $-0x6, %ecx` |
| `c1 /5 /7` | `shr sar Ev, imm8` | `48 c1 f9 22` `sarq $0x22, %rcx` |
| `f7 /7` | `idiv Ev` | `f7 ff` `idivl %edi` |
| `ff /0 /4` | `inc Ev`、`jmp Ev` | `48 ff c2` `incq %rdx` |
| `70` 至 `7f`、`eb`、`e8` | `jcc rel8`、`jmp rel8`、`call rel32` | `74 09` `je 0xd` |
| `99`、`c3`、`90`、`0f 1f` | `cltd`、`retq`、`nop` | `66 0f 1f 44 00 00` `nopw (%rax,%rax)` |

`grade+0x23` 处的 `leaq (%rip), %rcx` 共 7 字节且位移为零。目标文件在位移字段偏移 `0x36` 处带有一条重定位 `R_X86_64_PC32.rodata+0x10`。提升器会在阶段 3 解析它。

## 阶段 2：基本块与支配节点（Stage 2: Blocks and Dominators）

基本块是只有一个入口（顶部）和一个出口（底部）的语句序列。这是 Allen（1970）给出的定义，也是每篇反编译论文沿用的概念。`build_blocks()` 收集首领：函数入口、函数内部的每个跳转目标，以及跳转或返回指令之后的每个地址。每个基本块根据最后一条指令确定后继：条件跳转有两个后继，`jmp` 有一个后继，`ret` 没有后继，以普通指令结尾的块顺延至下一个首领。

`-O1` 下的 `total` 有五个基本块：

| 基本块 | 指令 | 后继 |
|---|---|---|
| `0x40` | `testl %esi, %esi` 接 `jle 0x5c` | `0x5c`、`0x44` |
| `0x44` | `movl %esi, %ecx`、`xorl %edx, %edx`、`xorl %eax, %eax`、`nopw` | `0x50` |
| `0x50` | `addl (%rdi,%rdx,4), %eax`、`incq %rdx`、`cmpq %rdx, %rcx`、`jne 0x50` | `0x50`、`0x5b` |
| `0x5b` | `retq` | 退出 |
| `0x5c` | `xorl %eax, %eax` 接 `retq` | 退出 |

`immediate_dominators()` 采用 Cooper、Harvey 与 Kennedy（2001）的迭代算法：按逆后序遍历基本块，并对已处理前驱的支配集求交，直到不再变化。在这种规模的图上只需两轮即可收敛。对于 `total`，它得出 `0x44` 支配 `0x50`，且 `0x50` 通过回边支配其自身——这正是阶段 8 识别循环的依据。

同一个函数还会再运行两次：`dominance_frontiers()` 在阶段 5 将其用于 SSA 构造；`post_dominators()` 在附带虚拟出口节点的反向图上运行它，用于在阶段 8 查找控制流汇合点。

## 阶段 3：提升为精简 IR（Stage 3: Lifting to a Small IR）

本课的 IR 包含六种语句：`Assign`、`Store`、`Branch`、`Jump`、`IndirectJump` 和 `Return`。表达式包括常量、变量、带位宽的二元运算、类型转换（`sext`、`zext`、`trunc`）以及内存加载。此外还有五种仅用于后续化简消去的中间形态：`Flags`、`Cond`、`Concat`、`SignFill` 和 `Symbolic`。

寄存器统一以 64 位家族命名。向 `%eax` 写入是对位宽 32 的 `rax` 执行 `Assign`，读取 `%eax` 则是按位宽 32 读取 `rax`。在 64 位模式下，32 位写入会对高 32 位零扩展至整个寄存器，因此后续对同一值的 64 位读取即构成 `zext`。提升器在本地并不知道到达定值（Reaching Definition），所以只记下读取位宽，留待阶段 5 的 SSA 插入转换。

| 指令 | IR 语句 |
|---|---|
| `subl %edi, %esi` | `flags = cmp(esi, edi)`，随后 `esi = esi - edi` |
| `testl %edi, %edi` | `flags = test(edi, edi)` |
| `je 0xd` | `if je(flags) goto 0xd else goto 0x4` |
| `xorl %eax, %eax` | `eax = 0` |
| `cltd` | `edx = signfill(eax)` |
| `idivl %edi` | `dividend = edx:eax`、`eax = dividend / edi`、`edx = dividend % edi` |
| `movslq %edi, %rax` | `rax = sext64(edi)` |
| `sarq $0x22, %rcx` | `rcx = rcx >>s 34` |
| `shrq $0x3f, %rax` | `rax = rax >>u 63` |
| `addl (%rdi,%rdx,4), %eax` | `flags = add(eax, load32(rdi + rdx * 4))`，随后 `eax = eax + load32(rdi + rdx * 4)` |
| `leaq (%rip), %rcx`（带重定位） | `rcx = &.rodata+0x14` |
| `pushq %rbp`、`movq %rsp, %rbp`、`subq $0x10, %rsp`、`popq %rbp` | 无输出，属于栈帧维护开销 |
| `retq` | `return rax` |

### 标志位作为一个变量（Flags are a variable）

每条修改条件码的指令都写入同一个名为 `flags` 的变量，每条条件跳转都读取它。`cmp a, b` 写入 `cmp(a, b)`，`test a, b` 写入 `test(a, b)`，`sub` 也在副作用中写入相同的 `cmp` 形式。`jcc` 变为 `Branch(Cond(cc, flags), target, fallthrough)`。当两者在阶段 6 相遇时，条件码决定具体的比较运算符：

| 条件码 | 在 `cmp(a, b)` 之后 | 在 `test(a, a)` 之后 |
|---|---|---|
| `je` | `a == b` | `a == 0` |
| `jne` | `a != b` | `a != 0` |
| `jl`、`jge`、`jle`、`jg` | 有符号 `<`、`>=`、`<=`、`>` | 与 0 做有符号比较 |
| `jb`、`jae`、`jbe`、`ja` | 无符号 `<`、`>=`、`<=`、`>` | 与 0 做无符号比较 |

`xorl %eax, %eax` 直接被提升为 `eax = 0`。它设置的标志位虽然被记为 `add` 风格标志，但夹具中没有任何跳转读取它。`xor` 惯用模式在 `grade` 中尤为关键，Ghidra 正是在这里丢失了简明表达。

### cltd 与 idiv（cltd and idiv）

`cltd` 用 `%eax` 的符号位填满 `%edx`。`idivl %edi` 把 64 位寄存器对 `%edx:%eax` 除以 `%edi`，商放入 `%eax`，余数放入 `%edx`。提升器先将该寄存器对写入名为 `dividend` 的临时变量，使求余语句读取的是旧 `%eax` 而非刚刚写入的新商。在 SSA 中，高半部分体现为低半部分的 `signfill`。化简器随后将这对寄存器归约为低半部分，除法就变成了 32 位 `/`。

### -O0 下的栈槽位（Stack slots at -O0）

在 `-O0` 下，clang 把每个局部变量都保存在栈帧中。`percent_change` 先把 `%edi` 存到 `-0x8(%rbp)`、把 `%esi` 存到 `-0xc(%rbp)`，之后每次使用都从栈上读回。提升器会识别 `pushq %rbp` 紧接 `movq %rsp, %rbp` 的序言；在此之后，凡是以 `%rbp` 为基址、无变址且带位移的内存操作数，都会转换成名为 `local_<hex>` 的变量，例如 `-0x8(%rbp)` 变为 `local_8`，`-0xc(%rbp)` 变为 `local_c`。

栈帧指令本身不产生 IR，对 `%rsp` 执行的 `subq` 和 `addq` 也是如此。其他内存操作数则保留为 `Load` 或 `Store`。

### 重定位（Relocations）

`grade` 中的 `leaq (%rip), %rcx` 在文件里的位移字段全零。偏移 `0x36` 处的重定位为 `R_X86_64_PC32.rodata+0x10`。链接器将向该字段写入 `S + A - P`，其中 `S` 是 `.rodata` 地址，`A` 是加数 `0x10`，`P` 是字段地址。随后指令运行时计算 `next_ip + disp = (P + 4) + S + A - P = S + A + 4`。

提升器无需链接器就能算出相同的地址：目标偏移等于加数加上从字段到指令末尾的距离，即 `0x10 + 4 = 0x14`。IR 中记为 `rcx = &.rodata+0x14`，该处的表保存着五个 `int` 值 `1, 2, 3, 4, 4`。

## 阶段 4：从调用约定恢复参数（Stage 4: Parameters From the Calling Convention）

System V AMD64 psABI 第 3.2.3 节规定，INTEGER 类参数依次通过 `%rdi`、`%rsi`、`%rdx`、`%rcx`、`%r8`、`%r9` 传递，返回值通过 `%rax` 以及随后的 `%rdx` 返回。第 3.2.1 节规定 `%rbp`、`%rbx` 以及 `%r12` 至 `%r15` 归调用方保存（Callee-saved），其余寄存器均归被调用方使用。

`collect_params()` 只遵循一条规则：任何在函数内首次写入之前就被读取的参数寄存器，都是函数形参；其中序号最高的寄存器决定了参数个数——即使函数只读了 `%rsi` 而从未读过 `%rdi`，它仍然有两个参数。`percent_change` 读取 `%edi` 和 `%esi`，因此有 `param_1` 与 `param_2`；`grade` 只读取 `%edi`；`total` 读取作为 64 位基址的 `%rdi` 与作为 32 位计数的 `%esi`。

现在 Ghidra 多出来的 `param_3` 有了解释。`idivl` 会写 `%rdx`，而 psABI 允许在 `%rax:%rdx` 中返回 128 位 INTEGER 值；但在单个目标文件中没有调用方来指明返回值究竟有多宽，于是 Ghidra 把两个寄存器都保留在了返回值里。

在返回零的分支上，`xorl %eax, %eax` 只写了 `%eax`。Ghidra 于是把该路径上未改动的 `%rdx` 当成函数的一个输入，从而生成了 `param_3`。指令是完全正确的；签名则是对指令未明确部分所作的猜测。

## 阶段 5：SSA——每次定值对应唯一名称（Stage 5: SSA, One Name per Definition）

提升之后，`grade` 会向 `rax` 写入四次、向 `rcx` 写入三次。Cytron、Ferrante、Rosen、Wegman 和 Zadeck（1991）定义了静态单赋值（SSA）形式：每个变量恰好只被赋值一次，控制流汇合点处的 phi 函数负责在到达该点的多个定值之间做出选择。其构造分为两步：第 5.1 节利用支配边界放置 phi 函数，第 5.2 节通过遍历支配树对每次定值与使用重命名。`insert_phis()` 与 `rename()` 正对应这两节。

`total` 的 SSA 列表展示了构造结果：

```text
block 0x44 -> 0x50
  ecx_1 = esi_0
  edx_1 = 0
  eax_1 = 0
block 0x50 -> 0x50, 0x5b
  eax_2 = phi(0x44: eax_1, 0x50: eax_3)
  rdx_2 = phi(0x44: edx_1, 0x50: rdx_3)
  flags_2 = phi(0x44: flags_1, 0x50: flags_5)
  flags_3 = add(eax_2, load32(rdi_0 + rdx_2 * 4))
  eax_3 = eax_2 + load32(rdi_0 + rdx_2 * 4)
  flags_4 = inc(rdx_2, 1)
  rdx_3 = rdx_2 + 1
  flags_5 = cmp(zext64(ecx_1), rdx_3)
  if jne(flags_5) goto 0x50 else goto 0x5b
```

寄存器的 0 号版本代表它在函数入口处的值，`esi_0` 和 `rdi_0` 即为参数。循环头 `0x50` 有两个前驱——准备块 0x44 和它自身——因此凡是在循环内有定值的变量都会在那里得到一个 phi。`flags_2` 这个 phi 一生成就是死的：最小 SSA 会因为 `flags` 在两个前驱中都有定值而放置它，随后阶段 6 会因无人读取而将其删除。

重命名步骤还会修正位宽。`edx_1 = 0` 是 32 位定值而 `rdx_3 = rdx_2 + 1` 是 64 位，于是 phi 节点 `rdx_2` 取较宽的 64 位。`cmpq %rdx, %rcx` 对 `%rcx` 的读取是 64 位，而其定值 `ecx_1 = esi_0` 是 32 位，因此该次使用变为 `zext64(ecx_1)`。最终伪代码中的每一处类型转换都源自这一条规则。

“精简版（lite）”体现在退出 SSA 的方式上。`coalesce_webs()` 把每个 phi 与其全部实参合并为一个称为网（Web）的变量并赋予统一名称。这对于编译器为这些函数生成的形态行之有效，但在遇到同一汇合点处两个 phi 互相交换数值的并行拷贝（Parallel Copy）时会失效，本课并未处理那种情况；Cytron 第 7 节描述了基于图着色的通用退出方式。

## 阶段 6：化简、替换与死代码消除（Stage 6: Simplify, Substitute, Remove Dead Code）

`optimize()` 反复运行三趟优化直到固定不动点。化简器按自底向上的方式应用以下重写规则：

| 重写前 | 重写后 |
|---|---|
| `Cond(je, cmp(a, b))` | `a == b`，其余九种条件码同理 |
| `Cond(jle, test(a, a))` | `a <= 0` |
| `x + (-6)` | `x - 6` |
| `trunc32(zext64(x))`（当 `x` 为 32 位时） | `x` |
| 64 位操作数上的 `trunc32(a + b)` | `trunc32(a) + trunc32(b)` |
| `(signfill(x): x) / d` | 32 位宽度的 `x / d` |
| `load32(base + idx * 4)` | `base[idx]` |
| `trunc32(p >>s 34) + trunc32(p >>u 63)`（其中 `p = sext64(x) * 0x66666667`） | `x / 10` |

前向替换（Forward Substitution）将只有唯一一次使用的定值直接内联到使用点，但需满足三条前提：使用点位于同一基本块内；使用点是普通语句而非 phi；若定值中包含内存加载，则定值与使用点之间不得间隔任何存储或函数调用。常量与节地址可以替换到任何非 phi 位置，因为 phi 参数必须保持变量形式以维护变量网。

死代码消除会删除目标变量无任何使用且表达式不含函数调用的赋值或 phi。三趟的顺序至关重要。在 `percent_change` 中，余数 `edx_2 = dividend_1 % edi_0` 是死代码，因此最先被删去；这使得 `edx_1 = signfill(eax_1)` 只剩一处使用，于是被替换进 `dividend_1 = edx_1:eax_1`。

接着配对规则把 `signfill(eax_1):eax_1` 归约为 `eax_1`，除法变为 `eax_1 / edi_0`。随后 `eax_1 = esi_1 * 100` 和 `esi_1 = esi_0 - edi_0` 各只剩唯一一次使用，相继被折叠进 return 语句。`flags` 的定值也已替换进分支条件并随之消失。四条机器指令最终化简为一行代码：

```c
return (param_2 - param_1) * 100 / param_1;
```

### 乘以 0x66666667 的技巧（The 0x66666667 multiply）

`grade` 需要将分数除以 10，而 clang 没有生成 `idiv`，而是依次生成了 `imulq $0x66666667, %rax, %rax`、在副本上执行的 `sarq $0x22, %rcx`、`shrq $0x3f, %rax`，然后把两者相加。Granlund 与 Montgomery 在《Division by Invariant Integers using Multiplication》（PLDI 1994）中系统阐述了这种方法：编译器选定一个乘数 `m` 与右移位数 `s`，使得对范围内的所有 `x`，`(x * m) >> s` 等于 `x / d`。

此处 `m = 0x66666667 = 1717986919`，`s = 34`。算术验证完全成立：`2^34 / 10 = 1717986918.4`，向上取整为 `1717986919`，误差为 `m * 10 - 2^34 = 6`。为使该恒等式对所有 32 位有符号整数 `x` 成立，误差乘以 `2^31` 必须严格小于 `2^34`，即误差至多为 8。6 不超过 8，因此对所有非负 `int`，`(x * m) >> 34` 精确等于 `floor(x / 10)`。

对于负数 `x`，向下取整向负无穷舍入，而 C 语言整数除法向零截断。`shrq $0x3f` 提取乘积的符号位——当且仅当 `x` 为负时该位为 1，加上它即可把向负无穷的舍入修正为向零截断。

`magic_divisor(m, s)` 用来检验候选参数对：它先计算 `2^s` 整除 `m` 得到的 `d`，并依次测试 `d` 和 `d + 1`；仅当 `m` 等于 `2^s / d` 的上取整且误差界成立时才接受该 `d`。同一乘数配合 `s = 33` 会得出 `d = 5`，这同样正确，因为 `0x66666667` 也是 `2^33 / 5` 的上取整。测试套件在包含 `int` 上下界在内的 2,406 个输入上将该恒等式与 `c_div(x, 10)` 进行了逐一核对。

开启除法识别时，`grade` 输出 `ecx_1 = param_1 / 10 - 6;`；关闭识别时，演示程序打印原始算术形式：

```c
rax_1 = (long)param_1 * 0x66666667;
ecx_1 = (int)(rax_1 >> 34) + (int)((unsigned long)rax_1 >> 63) - 6;
```

两种形式都能通过编译，且在所有输入上计算结果完全一致。保留这一切换开关十分必要：当你阅读自己尚未研究透彻的编译器产物时，原始形式才是最诚实的表达。

## 阶段 7：从用法推导类型（Stage 7: Types From Use）

机器码只有位宽，没有高级类型。`infer_types()` 将三类证据转化为 C 类型：定值全为 32 位的变量网类型为 `int`，64 位的为 `long`；作为元素步长 4 字节的 `base[idx]` 基址的变量网类型为 `int *`，且指针类型会沿着拷贝和 phi 传播，因此在 `-O0` 下 `local_8 = param_1` 会使两者都成为 `int *`；返回值类型则由 `return` 语句中表达式的位宽决定。

由此得到 `total` 的签名为 `int total(int *param_1, int param_2)`，而 Ghidra 输出的是 `int total(long param_1,uint param_2)`。两者都与机器指令自洽：我们的提升器把按 4 缩放的内存加载当作指针证据，Ghidra 则保留寄存器位宽并将访存写成 `*(int *)(param_1 + uVar2 * 4)`。两者都看不到 `const` 限定符，也无法区分 `int *` 与 `unsigned *`。

Lee、Avgerinos 和 Brumley（TIE，NDSS 2011）将类型恢复建模为格（Lattice）上的约束求解，结果是一个上下界区间而非单一猜测。Noonan、Loginov 和 Cok（Retypd，PLDI 2016）进一步引入了多态与递归，并基于编译器留下的惯用模式在 `const` 指针标注上取得了 98% 的召回率。本课采用这一研究脉络中最轻量的两条规则，并明确标出它们无法确定的类型信息。

无符号算术保留在具体表达式中，而不是强加在变量类型上。跟在 `cmpl $0x4, %ecx` 之后的 `ja` 打印为 `(unsigned int)ecx_1 > 4`，`shrq` 打印为 `(unsigned long)rax_1 >> 63`。变量本身保持有符号类型，使读者既能看清寄存器的常规类型，又能准确看见指令在何处按无符号语义解释它。

## 阶段 8：从控制流图恢复结构（Stage 8: Structuring From the Graph）

Cifuentes（1994）第 6 章通过模式匹配将图中的区域归约到高级语言结构：先识别循环（6.6.1），再识别二路条件分支（6.6.2），最后识别多路分支（6.6.3）。Yakdan、Eschweiler、Gerhards-Padilla 和 Smith（NDSS 2015）则走另一条路线：推导出每个节点执行的精确条件并据此构造程序结构，不依赖固定图模式。他们的动因来自一项实测：某样本上 Hex-Rays 在 49,514 行输出中产生了 1,571 条 `goto`（每 32 行一条），而他们的结构化算法在 1,530 个 coreutils 函数上一条 goto 都没有生成。

`structure()` 是前一种路线的精简实现，只需要阶段 2 的两项图属性：以 `Branch` 结尾的基本块的直接后支配节点是该条件分支的汇合点；回边是指向支配其源节点之基本块的边，自然循环则是所有不经循环头即可到达回边源节点的基本块集合。

对于汇合点为 `j` 的 `Branch`：

- 若 `j` 即为跳转目标，输出 `if (!cond) { fallthrough region }` 并在 `j` 处继续。
- 若 `j` 即为顺延分支，输出 `if (cond) { target region }` 并在 `j` 处继续。
- 若 `j` 为函数出口，说明两条分支都会直接返回：将较短的一支写成 `if (cond) {... }`，另一支紧接其后且不加 `else`。这正是 `percent_change` 和 `total` 中的提前返回模式。
- 否则输出 `if (cond) { target } else { fallthrough }`，并在 `j` 处继续。这对应 `-O0` 下的 `percent_change`，两条分支分别向 `local_4` 赋值后在尾声汇合。

对于循环头：

- 若循环头以 `Branch` 结尾且其中一个后继在循环外，输出 `while (cond) { body }`。`-O0` 下的 `total` 正是这种结构：循环头比较 `local_14` 与 `local_c`，并在 `jge` 时跳出。
- 若循环头同时就是带有回边的块，或由锁存块（Latch）负责退出，则输出 `do { body } while (cond);`。`-O1` 下的 `total` 正是这种结构：基本块 `0x50` 累加、递增、比较并跳回自身。

`IndirectJump` 终止一个没有已知后继的基本块。`-O0` 下的 `grade` 包含一个真正的跳转表——通过 `.rodata+0x0` 处的五个相对偏移执行 `jmpq *%rax`，第 33 课已经解析了它的全部目标。这里的提升器则会打印一条说明，指出 `0x76`、`0x7f`、`0x88`、`0x91` 四个仅通过间接跳转可达的块未被提升。练习实验会补上这里的 `switch` 恢复。

### -O1 对 switch 做了什么（What -O1 did to the switch）

在 `-O1` 下，clang 没有为 `grade` 保留跳转表，而是先计算 `score / 10 - 6`，将结果按无符号数与 4 比较，再从 `.rodata+0x14` 处的五个 `int` 组成的表中加载返回值。一条无符号比较同时覆盖了 `score / 10 < 6` 和 `score / 10 > 10` 两种越界情况——因为负数在无符号视角下是一个极大值，同样无法通过比较。

表中依次存放着商 6 至 10 对应的返回值 `1, 2, 3, 4, 4`。原本带五条 `return` 的 `switch` 变成了一个 `if` 加上一次数组读取。提升器如实输出这种结构，并以该表在节内的偏移量将其命名为 `lookup_14`。

表的长度依靠启发式规则确定。`table_values()` 从表起始处向后读取，直到遇到任意 `.text` 重定位所引用的下一个 `.rodata` 偏移量，或直到节末尾。在这个目标文件中，下一个被引用的偏移是 `0x28`（`grade_label` 的表），因此 `lookup_14` 有 `(0x28 - 0x14) / 4 = 5` 个表项，恰好与无符号比较上界 4 一致。Ghidra 同样不知道表的静态长度，因此只写出 `*(uint *)(&DAT_001000b4 + (ulong)uVar2 * 4)` 这样的字节地址加偏移形式，把那五个值留给读者自行查阅。

## 与 Ghidra 并列对比（Side by Side With Ghidra）

演示程序将每对结果并列打印。Ghidra 文本来自 `code/fixtures/ghidra/*.json`，即 rea 于 2026-10-14 返回的 Evidence 记录，运行命令为 `npx -y rea-agents@6.5.0 decompile ledger-x86_64-O1.o <function> --provider ghidra --format json`。每条记录都带有 `confidence: observed` 和 `authority: shipped-artifact`。Ghidra 输出的文本本身是观测事实，而文本内部的断言则是推导产物，只是记录本身并没有标出哪些部分属于猜测。

### percent_change（percent_change）

```text
lifter                                         | ghidra
-----------------------------------------------+-----------------------------------------------
int percent_change(int param_1, int param_2)   | undefined1  [16] percent_change(int param_1,int param_2,ulong param_3)
{                                              | {
  if (param_1 == 0) {                          |   long lVar1;
    return 0;                                  |   undefined1 auVar2 [16];
  }                                            |   undefined1 auVar3 [16];
  return (param_2 - param_1) * 100 / param_1;  |   if (param_1 != 0) {
}                                              |     lVar1 = (long)((param_2 - param_1) * 100);
                                               |     auVar3._0_8_ = lVar1 / (long)param_1 & 0xffffffff;
                                               |     auVar3._8_8_ = lVar1 % (long)param_1 & 0xffffffff;
                                               |     return auVar3;
                                               |   }
                                               |   auVar2._8_8_ = 0;
                                               |   auVar2._0_8_ = param_3;
                                               |   return auVar2 << 0x40;
                                               | }
```

| 差异项 | 指令依据或猜测 |
|---|---|
| 返回类型 `undefined1 [16]` 对 `int` | 猜测。`idivl` 写了 `%rax` 和 `%rdx`，而无调用方确定返回宽度，于是两个寄存器均被保留。 |
| 多出的 `param_3` | 由上一条引发的猜测。返回零的路径只写了 `%eax`，导致 `%rdx` 被当成输入读取。 |
| `lVar1 / (long)param_1 & 0xffffffff` 对 `/ param_1` | 指令依据。`cltd` 加 `idivl` 是对符号扩展的 32 位值做 64 位除法再截断回 32 位。两份文本都在描述同一件事，我们的提升器用 `signfill` 规则做了归约。 |
| 保留了 `lVar1 % (long)param_1` | 同样源自返回类型猜测。`%rdx` 中的余数在我们的分析中是死代码，在 Ghidra 中却是活的。 |
| `if (param_1 != 0)` 把零分支放在后面 | 指令顺序。`je 0xd` 跳转到返回零的分支。Ghidra 把计算分支放前面，我们把更短的分支放前面，两者都正确。 |
| `return auVar2 << 0x40` | 猜测。一个低半部为 `param_3` 并左移进高半部的 16 字节值，是反编译器用来表达“设 `%rax = 0` 且 `%rdx` 未知”的写法。 |

`code/fixtures/ghidra/ledger-x86_64-O1.ghidra-repaired.c` 中的修复版本只修改了这一个函数，测试套件会在 81 组输入对上将它与源码比对。

### grade（grade）

```text
lifter                                         | ghidra
-----------------------------------------------+-----------------------------------------------
static const int lookup_14[5] = {1, 2, 3, 4, 4}; | uint grade(int param_1)
int grade(int param_1)                         | {
{                                              |   uint uVar1;
  int eax_1;                                   |   uint uVar2;
  int ecx_1;                                   |   
                                               |   uVar2 = param_1 / 10 - 6;
  ecx_1 = param_1 / 10 - 6;                    |   uVar1 = -(param_1 >> 0x1f) ^ (uint)((ulong)((long)param_1 * 0x66666667) >> 0x3f);
  eax_1 = 0;                                   |   if (uVar2 < 5) {
  if ((unsigned int)ecx_1 <= 4) {              |     uVar1 = *(uint *)(&DAT_001000b4 + (ulong)uVar2 * 4);
    eax_1 = lookup_14[(unsigned long)(unsigned int)ecx_1]; |   }
  }                                            |   return uVar1;
  return eax_1;                                | }
}                                              |
```

| 差异项 | 指令依据或猜测 |
|---|---|
| 两边均有 `param_1 / 10 - 6` | 指令依据。两边都识别出了 `0x66666667` 除法惯用模式。 |
| `uVar1 = -(param_1 >> 0x1f) ^ (uint)(... >> 0x3f)` 对 `eax_1 = 0` | `grade+0x1a` 处的指令 `xorl %eax, %eax`。该寄存器值恒为零。Ghidra 把 `xor` 写成了 `param_1` 符号与乘积符号位（同一个位的两种写法）的异或且未能化简抵消。尽管对所有 `int` 结果恒为 0（测试在 141 个分数上验证了这一点），轻信文本的读者会误以为默认值取决于输入分数。 |
| `uVar2 < 5` 对 `(unsigned int)ecx_1 <= 4` | 指令 `cmpl $0x4, %ecx` 接 `ja`。同一比较条件；Ghidra 把 `uVar2` 声明为 `uint`，我们在使用处作强制转换。 |
| `*(uint *)(&DAT_001000b4 + (ulong)uVar2 * 4)` 对 `lookup_14[...]` | 指令加纯重定位。Ghidra 把 `.rodata` 加载在 `0x001000a0`，因此 `0x001000b4` 就是 `.rodata + 0x14`。它应用了重定位但只保留字节地址；我们命名了该表并读出了其中五个值。 |
| 返回类型 `uint` 对 `int` | 两边都是猜测。机器指令只限定了 32 位宽度。 |

### total（total）

```text
lifter                                         | ghidra
-----------------------------------------------+-----------------------------------------------
int total(int *param_1, int param_2)           | int total(long param_1,uint param_2)
{                                              | {
  int eax_1;                                   |   int iVar1;
  int ecx_1;                                   |   ulong uVar2;
  long rdx_1;                                  |   
                                               |   if (0 < (int)param_2) {
  if (param_2 <= 0) {                          |     uVar2 = 0;
    return 0;                                  |     iVar1 = 0;
  }                                            |     do {
  ecx_1 = param_2;                             |       iVar1 = iVar1 + *(int *)(param_1 + uVar2 * 4);
  rdx_1 = 0;                                   |       uVar2 = uVar2 + 1;
  eax_1 = 0;                                   |     } while (param_2 != uVar2);
  do {                                         |     return iVar1;
    eax_1 = eax_1 + param_1[rdx_1];            |   }
    rdx_1 = rdx_1 + 1;                         |   return 0;
  } while ((unsigned long)(unsigned int)ecx_1 != rdx_1); | }
  return eax_1;                                |
}                                              |
```

| 差异项 | 指令依据或猜测 |
|---|---|
| `int *param_1` 对 `long param_1` | 我方根据 `addl (%rdi,%rdx,4), %eax` 作出的推断。Ghidra 仅保留寄存器位宽。 |
| `uint param_2` 与 `(int)param_2` 对 `int param_2` | Ghidra 选用无符号类型是因为 `cmpq %rdx, %rcx` 比较零扩展后的计数；我们保留 `int` 并在比较处转型。 |
| 两边均为 `do { } while` | 指令 `jne 0x50` 从基本块跳回自身。编译器对循环做了旋转（Loop Rotation）；`-O0` 目标文件仍保留为 `while`。 |
| 保留 `ecx_1 = param_2` 对 `param_2 != uVar2` | 我们的前向替换仅限单个基本块内部。拷贝 `movl %esi, %ecx` 位于准备块，比较位于循环块，因此保留了变量；Ghidra 跨块传播了它。 |
| `(unsigned long)(unsigned int)ecx_1` | 指令依据。`movl %esi, %ecx` 会做零扩展，而 64 位比较读取整个寄存器。 |

行为比对测试原封不动地编译 Ghidra 为 `grade` 和 `total` 生成的文本（仅补充两行 `typedef` 和依据 `.rodata+0x14` 处的 20 字节定义的 `DAT_001000b4`），两个函数在全部输入网格上均与源码输出一致。

## 关于阅读伪代码的研究结论（What the Research Says About Reading Pseudocode）

LLM4Decompile（EMNLP 2024）测得单独使用 Ghidra 在 HumanEval-Decompile 上的可重新执行率（Re-executability）仅为 20.12%——大约每五个函数中只有一个能重新编译并通过基准自带断言。用他们的 6.7B 模型对 Ghidra 输出做精炼后，这一比例升至 52.74%。而 DecompileBench（Findings of ACL 2025）在来自 130 个程序的 23,400 个函数上评测了 6 款工业反编译器与 6 种 LLM 方法，发现 LLM 输出虽然更易读，但功能正确率反而低了 52.2%。

Liu、Raff 和 Micinski（arXiv 2609.05370，2026 年 9 月）解释了这一落差。他们使用了 300 个 GitHub 库函数和 287 个与 CVE 相关的函数：最强的精炼模型把 Ghidra 的编译通过率从 75% 提高到了 90%，同时行为匹配率却从 74% 跌至 62%。通过基准全部测试的候选实现在模糊测试输入上仍然会出现分歧——在八个系统上整体发生率为 4.9%，最高一个系统达到 13%；甚至有高达十分之一的已披露漏洞从精炼后的代码中消失了。

他们追踪到的根因很简单：模型捏造出的字段、类型、被调函数和守卫条件，悄然替换掉了反编译器原本留在文本里的显式未知项。

这正是我们的提升器选择打印 `(unsigned long)(unsigned int)ecx_1` 而不去美化变量名的原因；也是它对未解析跳转输出注释而不是猜一个 `switch`、用 `lookup_14` 命名表而不是编造一个语义标签的原因。每一行输出在 `code/main.py` 里都有据可查。Ghidra 的 `undefined1 [16]` 虽然丑陋，却足够诚实；而精炼模型给出的漂亮 `int percent_change(int, int)` 只是碰巧蒙对，到了下一个函数就会给出一个同样漂亮却完全错误的签名。

## 动手构建（Build It）

运行演示程序：

```bash
cd phases/13-tools-and-protocols/34-lifting-to-pseudocode
python3 code/main.py
```

演示程序会解码 `-O1` 目标文件中的全部四个函数，并与已提交的 `llvm-objdump` 文本逐条比对。对于 `percent_change`、`grade` 与 `total`，它会依次打印进入 SSA 前的 IR、带有 phi 函数的 SSA 列表，以及与 Ghidra 文本并列对比的伪代码。接着还会打印关闭除法识别时的 `grade`、`-O0` 版本的 `percent_change`、`total` 与 `grade_label`，以及如下摘要：

```json
{
  "functions": ["grade", "grade_label", "percent_change", "total"],
  "instructions": 56,
  "blocks": {"percent_change": 3, "grade": 3, "total": 5, "grade_label": 4},
  "phis": {"percent_change": 0, "grade": 1, "total": 2, "grade_label": 1},
  "objdumpDifferences": 0
}
```

按以下顺序阅读 `code/main.py`：

1. `read_object()` 读取 ELF64 可重定位目标文件的节头、符号表与 `.rela` 节。
2. `decode_one()` 与 `render_att()` 解码单条指令并按 `llvm-objdump` 格式输出。
3. `build_blocks()`、`immediate_dominators()` 与 `dominance_frontiers()` 构建图论事实。
4. `lift_insn()` 将单条指令提升为 IR 语句并解析重定位。
5. `insert_phis()` 与 `rename()` 构建 SSA 并插入位宽转换。
6. `make_simplifier()`、`substitute_once()` 与 `remove_dead_code()` 在 `optimize()` 中循环执行。
7. `collect_params()`、`coalesce_webs()` 与 `infer_types()` 为变量网命名并推导类型。
8. `structure()` 配合 `post_dominators()` 和 `natural_loops()` 生成 C 函数体。
9. `lift_function()` 串联上述阶段，`lift_all()` 结合被调函数签名提升整个目标文件。

## 实际应用（Use It）

要从自己的目标文件中提升函数，请使用 `clang -target x86_64-unknown-linux-gnu -c` 编译后调用 `lift_all(read_object(path))`。当解码器抛出 `DecodeError` 时，从报错信息读出操作码字节并在 SDM 操作码表中查明含义，然后在文件顶部的表中增补一条记录。当提升器在某条助记符上抛出异常时，向 `lift_insn()` 添加一条规则。当结构化阶段生成了 `goto` 时，用 `IrPrinter` 打印控制流图，确定缺少哪条形态规则。每次扩充都很小，且都能由现有测试用 `llvm-objdump` 或 clang 立即验证。

当环境中装有 Ghidra 时，对同一个函数运行 rea 并把两份文本并排对照。在轻信任何一方的文本之前，先填完差异对照表：背后有指令支撑的差异是表达风格选择，背后没有指令支撑的差异则是猜测，而任何一方都有可能作出猜测。

## 交互实验（Interactive Lab）

### 实验 A：跟踪单个函数走完五个阶段

进入 `code` 目录并打开 Python：

```bash
cd phases/13-tools-and-protocols/34-lifting-to-pseudocode/code
python3 -q
```

运行以下代码：

```python
from main import *
obj = read_object(FIXTURES / "ledger-x86_64-O1.o")
lifted = lift_function(obj, "percent_change")
for insn in lifted.decoded: print(f"0x{insn.address:x}: {insn.raw.hex(' ')}  {insn.att()}")
print(lifted.ir_text)
print(lifted.ssa_text)
print(lifted.pseudocode)
```

追踪 `%esi` 如何从 `subl %edi, %esi` 变为 `esi_1 = esi_0 - edi_0`，最终化简为 `(param_2 - param_1)`。字节 `fe` 是这条 `subl` 的 ModR/M，其中 `mod = 11`、`reg = edi`、`r/m = esi`。

### 实验 B：除法惯用模式

```python
print(lift_function(obj, "grade", recognize_division=False).pseudocode)
print(magic_divisor(0x66666667, 34), magic_divisor(0x66666667, 33), magic_divisor(0x66666667, 31))
```

第一行打印原始乘法与移位表达式，第二行打印 `10 5 None`。试推导出为什么同一个乘数右移少一位时除以 5，以及为什么右移 31 位会违反误差上界。

### 实验 C：用新目标文件触发解码器停止

在 `-O2` 下编译夹具并尝试提升它：

```bash
clang -target x86_64-unknown-linux-gnu -O2 -fno-asynchronous-unwind-tables -c fixtures/ledger.c -o "$TMPDIR/ledger-O2.o"
python3 -c 'from main import *; from pathlib import Path; import os; lift_all(read_object(Path(os.environ["TMPDIR"]) / "ledger-O2.o"))'
```

解码器会在 `0x56` 处停止，提示 `opcode 81 is outside the fixture subset`。操作码 `81` 是带 32 位立即数的第 1 组算术指令，对应 clang 在 `total` 向量化循环中生成的 `andl $0x7ffffff8, %edx`。把它加到 `decode_one()` 中 `0x83` 旁边后重新运行，记下接下来停在哪一个操作码上。子集就这样每次增加一条并对照 `llvm-objdump` 逐步扩展。

### 实验 D：Ghidra 在 grade 中的默认值表达式

```python
print(ghidra_pseudocode("grade"))
for score in (-25, 0, 59, 60, 100, 115):
    sign = -(score >> 31)
    product_sign = ((score * 0x66666667) & ((1 << 64) - 1)) >> 63
    print(score, sign ^ product_sign)
```

每一行都打印 0。Ghidra 的 `uVar1` 表达式虽然在数值上等价却极难阅读，而底层指令 `xorl %eax, %eax` 用两个字节就直白地给出了答案。

## 练习实验（Practice Lab）

为 `-O0` 下的 `grade` 补全 `switch` 结构恢复。

具体要求：

- 读取 `ledger-x86_64-O0.o` 中 `.rela.rodata` 的五条 `R_X86_64_PC32.text+offset` 重定位记录，从 `.rodata+0x0` 处的表算出五个 case 目标地址。
- 在 IR 中新增 `Switch` 终结语句，记录索引表达式、目标列表以及取自查表前 `ja` 指令的默认分支。
- 为 switch 基本块赋予对应每个目标的后继边，使支配节点、后支配节点和 SSA 能够正常运作。
- 输出 `switch (local_10) { case 0:... }`，为每个目标生成一条 `case`，并在汇合点之后输出共享尾声。
- 对任何无法确定边界的间接跳转，继续保留说明注释。
- 使用 clang 编译结果，并在测试中沿分数网格与原始源码比对输出。

成功标准是 `-O0` 下的 `grade` 与 `-O1` 下的 `grade` 在整个分数网格上输出完全一致，且生成一个 `switch` 而无任何 `goto`。

## 评分实验（Graded Lab）

关于本课夹具的五个问题。用你构建的代码求出每个答案，然后填入 `code/lab_answers.json`。数值请写成 JSON 数字或诸如 `"0x40"` 的十六进制字符串，列表写成 JSON 数组。

1. `t1`：调用约定为 -O1 下的 percent_change 确定的参数个数。
2. `t2`：-O1 下 total 的 SSA 形式中包含的 phi 函数个数。
3. `t3`：magic_divisor 为 0x66666667 与右移 34 求得的除数。
4. `t4`：-O1 下 percent_change 伪代码的最后一条语句，写成单行文本。
5. `t5`：-O1 下 total 的 param_1 所恢复出的 C 类型。

检查你的答案：

```bash
cd phases/13-tools-and-protocols/34-lifting-to-pseudocode
python3 code/lab.py
```

评分脚本会基于已提交夹具运行 `code/main.py` 计算每个预期值，为每项任务打印 `PASS`、`FAIL` 或 `TODO` 及总分，且仅在五题全部通过时以退出码 0 结束。`python3 code/lab.py my-answers.json` 可检查指定答案文件。`code/tests/test_lab.py` 验证检查器能够接受正确答案并拒绝错误答案。

### 观察运行效果（See it run）

[反编译器内部原理（Inside a Decompiler）](https://aiengineeringfromscratch.com/inside-a-decompiler?opt=O0)演示机将本课作为提升压机、类型插针、结构化夹具与打印机运行，展示 `code/main.py` 输出的 IR、SSA 与伪代码。该链接打开 `-O0` 目标文件：三个栈槽位变成局部变量，结构化夹具在 if/else 两侧闭合。

## 交付产物（Artifact）

本课产出 `outputs/skill-lifting-to-pseudocode.md`。用它将单个函数提升为每行都有推导依据的伪代码，并填写与反编译器文本的差异对照表。该交付物要求具备参考反汇编列表、重定位信息、调用约定分析、编译检查、行为比对，以及对每一处差异行的定性结论。

## 验证（Verify It）

运行演示程序和确定性测试套件：

```bash
cd phases/13-tools-and-protocols/34-lifting-to-pseudocode
python3 code/main.py
python3 -m unittest discover -s code/tests -v
```

套件共有 25 项测试，验证内容包括：

- 解码器在两个目标文件的每一条指令上均与已提交 `llvm-objdump` 文本一致，且在安装了实时 `llvm-objdump` 时同样一致
- REX、ModR/M、SIB 以及 `leaq (%rip), %rcx` 的位移字段偏移均按 SDM 描述准确解码
- 超出子集范围的操作码抛出 `DecodeError` 而不是猜测
- ELF 读取器正确列出四个函数与三条 `.text` 重定位记录
- `total` 具有五个基本块、`0x44` 支配 `0x50`，且 `0x50` 是以自身为主体的循环头
- `%rdi` 和 `%rsi` 转为 `param_1` 和 `param_2`，`total` 中的 `param_1` 被推断为 `int *`
- `test` 和 `cmp` 配合 `je`、`jle`、`ja` 与 `jge` 正确转为 `==`、`<=`、无符号 `>` 和 `<`
- SSA 在 `total` 的循环头放置两个活跃的 phi 函数，而在 `percent_change` 中不放置 phi
- `percent_change`、`grade` 与 `total` 的伪代码与预期文本完全一致
- `grade` 在开启除法识别时输出 `param_1 / 10 - 6`，关闭识别时输出原始乘法形式
- `0x66666667` 配合右移 34 除以 10、配合右移 33 除以 5，且恒等式在整个测试网格上成立
- `-O0` 下的栈槽位转为 `local_4`、`local_8`、`local_c`，帧指针从不出现在伪代码中
- `.rodata+0x14` 处的表通过重定位读取出 `1, 2, 3, 4, 4`
- `-O0` 下 `grade` 中的间接跳转连同四个未提升的基本块一并被报告
- Ghidra 夹具中确实包含 16 字节返回值、`param_3`、未化简 `xor` 以及 `long param_1`
- 六个生成单元均能使用 `clang -std=c11 -Wall -Werror` 针对 `x86_64-unknown-linux-gnu` 成功编译
- 提升后的函数、修复后的 Ghidra 文本与原始源码在输入网格上打印完全相同的 232 行结果

## 生产故障模式（Production Failure Modes）

| 故障现象 | 薄弱解读给出的报告 | 推导必须证明的事实 |
|---|---|---|
| 反编译器扩宽返回值 | “返回一个 16 字节结构体” | `idivl` 写入 `%rdx`，且没有调用方固定返回宽度 |
| 反编译器凭空增加参数 | “接收三个实参” | 仅因猜测了返回宽度，导致某寄存器在一条分支上被当作输入读取 |
| 惯用模式未被识别 | “乘以一个魔数常量” | 乘数恰好是 `2^s / d` 的上取整且误差界成立 |
| 识别了惯用模式却丢失 `xor` | “默认值取决于输入” | `xorl %eax, %eax` 写入零，同一比特的两种写法相互抵消 |
| 指针被类型化为整数 | “接收一个 long 参数” | 从该寄存器执行按 4 缩放加载是明确的指针证据 |
| 表的长度未知 | “越过表尾继续读取” | 下一个被引用偏移或节末尾界定长度，且与边界检查一致 |
| 循环形态被误读 | “while 循环” | 循环头没有退出边、锁存块跳回自身，因此应为 `do while` |
| 猜测间接跳转目标 | “带五个分支的 switch” | 目标只能来自 `.rela.rodata`，否则必须报告为未解析 |
| 跨内存存储指令替换 | “单条表达式” | 将内存加载值越过存储或调用指令前移会改变语义 |
| 精炼模型改写伪代码 | “能编译且看起来很整齐” | 编译率上升而行为匹配率下降，捏造的守卫替换了显式未知项 |
| 解码器猜测未知操作码 | “反汇编看起来没问题” | 抛出带地址与字节的 `DecodeError`，随后对照 `llvm-objdump` 增补单条表项 |

## 操作规则（Operational Rule）

把所有伪代码都视为你尚未见过推导过程的断言。用你自己读得懂的提升器从指令重新推导出它，将两份文本并排对照，为每一行差异写下背后的指令依据或猜测说明。只要拿得到源码，就把两者都编译并在同一网格上运行比对。背后没有指令支撑的代码行，不管读起来多干净，终究只是猜测。

## 延伸阅读（Further Reading）

- [Intel SDM 第 2 卷第 2 章：指令格式（Instruction Format）](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- [System V AMD64 psABI 第 3.2 节：函数调用序列（Function Calling Sequence）](https://gitlab.com/x86-psABIs/x86-64-ABI)
- [Cytron 等，《Efficiently Computing Static Single Assignment Form and the Control Dependence Graph》（TOPLAS 1991）](https://doi.org/10.1145/115372.115320)
- [Cooper、Harvey、Kennedy，《A Simple, Fast Dominance Algorithm》（2001）](https://www.cs.tufts.edu/~nr/cs257/archive/keith-cooper/dom14.pdf)
- [Cifuentes，《Reverse Compilation Techniques》（博士论文，QUT 1994）](https://eprints.qut.edu.au/36820/)
- [Yakdan 等，《No More Gotos》（NDSS 2015）](https://www.ndss-symposium.org/ndss2015/ndss-2015-programme/no-more-gotos-decompilation-using-pattern-independent-control-flow-structuring-and-semantics/)
- [Granlund、Montgomery，《Division by Invariant Integers using Multiplication》（PLDI 1994）](https://doi.org/10.1145/178243.178249)
- [Lee、Avgerinos、Brumley，《TIE》（NDSS 2011）](https://www.ndss-symposium.org/ndss2011/tie-principled-reverse-engineering-of-types-in-binary-programs/)
- [Noonan、Loginov、Cok，《Polymorphic Type Inference for Machine Code》（PLDI 2016）](https://arxiv.org/abs/1603.05495)
- [LLM4Decompile（EMNLP 2024）](https://arxiv.org/abs/2403.05286)
- [DecompileBench（Findings of ACL 2025）](https://aclanthology.org/2025.findings-acl.1194/)
- [Liu、Raff、Micinski，《When LLM Decompilers Recompile More and Preserve Less》（2026）](https://arxiv.org/abs/2609.05370)
- [rea 6.5.0 Ghidra 提供方说明](https://github.com/morluto/rea/blob/rea-agents-6.5.0/docs/ghidra-provider.md)
- 本课所描述的标签 `3b79af2` 处的 rea 6.5.0 源码：`src/domain/functionComparisonDimensions.ts`、`website/evidence/dx-ball-sound-pan.md`。
