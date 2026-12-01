# 反汇编与控制流：从字节到可核验的图（Disassembly and Control Flow: From Bytes to a Graph You Can Check）

> 反汇编列表是对“哪些字节构成指令”的断言，而本课将构建用来检验这一断言的解码器与控制流图。

**Type:** Build
**Languages:** Python、TypeScript、C、x86-64 汇编
**Prerequisites:** 阶段 13 · 32（从零编写 ELF 读取器）
**Time:** 约 150 分钟

## 学习目标（Learning Objectives）

- 依据 Intel SDM 第 2 卷第 2 章的规则，解码 ledger 夹具中的 x86-64 指令子集。
- 针对每个夹具构建产物的每一条指令，用 `llvm-objdump -d` 证明解码器完全一致。
- 对同一段字节分别运行线性扫描（Linear Sweep）和递归下降（Recursive Descent），并解释各自在何处出错。
- 将指令切分为基本块（Basic Blocks），并构建带有边类型标记的控制流图（CFG）。
- 使用 Cooper、Harvey 与 Kennedy 的迭代算法计算直接支配节点（Immediate Dominators），并从回边（Back Edges）识别循环。
- 通过指向跳转表的重定位条目恢复间接跳转的目标地址。

## 问题（The Problem）

你在 `-O0` 下编译了 `ledger.c`，然后询问智能体 `grade` 的作用。智能体调用反汇编器并阅读列表后回答：该函数以未知目标的 `jmpq *%rax` 结尾，随后写出了一段只有单个 `return 0` 的伪代码。

你自己用 `llvm-objdump -d` 打开同一个目标文件，却看到跳转指令后面还有四个分别存储 4、3、2 和 1 的代码块。它们一直都在列表里。只是列表中没有任何信息说明执行流如何到达那里，于是工具就把它们当成了死代码。

反汇编列表只回答一个问题：哪些字节构成哪一条指令。它并不说明哪些指令会执行、以什么顺序执行，或者从哪里进入。要回答这些问题，还需要另外三种结构：控制流可达的字节、基本块以及基本块之间的边。

rea 6.5.0 本身没有内置反汇编器。要做深度分析，它的 README 要求你接入 Ghidra、Hopper 或 IDA；要做离线检查，rea 也可以调用你自行安装的 GNU objdump 或 Rizin。它的调用图在未解析目标处就会止步：“Callers/callees 仅包含已解析的函数……无目标的计算流保持未知（unknown）。”本课亲手构建产生这些事实的底层部件，使你在工具给出报告时能够自己判断其可信度。

```figure
re-33-sweep-vs-descent
```

## 指令格式遵循逐字段规则（The Instruction Format Has One Rule Per Field）

Intel SDM 第 2 卷图 2-1 给出了每条指令的字节顺序：首先是可选前缀，接着是一到三个操作码字节，然后是可选的 ModRM 字节和可选的 SIB 字节，之后是 0、1、2 或 4 字节的位移（Displacement），最后是 0、1、2 或 4 字节的立即数（Immediate）。整条指令最长不超过 15 字节（SDM 2.3.11）。AMD APM 第 3 卷第 1 章 1.1 至 1.7 节用更少篇幅描述了同一套格式，是很好的交叉核对参考。

每个字段都决定下一个字段的含义。因此，解码器就是一条由小决策组成的链条，而每一个决策背后都对应着手册中的一句话。

### 前缀分为四组（Prefixes come in four groups）

SDM 2.1.1 列出了传统前缀（Legacy Prefixes）。第 1 组包含 `F0` 锁前缀以及重复前缀 `F2` 和 `F3`；第 2 组包含六个段覆盖前缀（`2E` 为 `%cs`）和分支提示；第 3 组是操作数大小覆盖前缀 `66`；第 4 组是地址大小覆盖前缀 `67`。

手册规定每组最多使用一个前缀，但编译器在实际输出时会放出更多。`ledger-x86_64-O0.o` 偏移 `0xf2` 处的对齐填充是 `66 66 66 66 66 2e 0f 1f 84 00 00 00 00 00`，连续出现了五个 `66`。`llvm-objdump` 将其打印为 `nopw %cs:(%rax,%rax)`，你编写的解码器也一样。解码器会收集看到的每一个前缀字节，稍后再判断哪些起作用。

`66` 还有第二种角色。对于 SSE 指令，它是用来选择操作码的强制前缀，因此 `66 0f ef c0` 是 `pxor %xmm0, %xmm0`，而不是什么 16 位指令；`F3 0f 6f` 则是 `movdqu`。解码器会先查“强制前缀 + 第二操作码字节”的组合，只有查不到对应表项时，才把 `66` 当作 16 位操作数前缀。

### REX 补充四位且必须紧邻操作码（REX adds four bits and must sit next to the opcode）

SDM 2.2.1 将 REX 定义为 `40` 到 `4F` 之间的单字节，格式为 `0100WRXB`。`W` 选择 64 位操作数；`R` 扩展 ModRM 的 reg 字段；`X` 扩展 SIB 的 index 字段；`B` 扩展 ModRM 的 r/m 字段、SIB 的 base 字段或操作码字节中的寄存器号（表 2-4）。REX 必须紧挨着操作码或转义字节之前，任何后面还跟着传统前缀的 REX 都会被忽略。

在 `48 89 e5` 中，字节 `48` 是 `W` 置位的 REX，操作码 `89` 是 `MOV r/m, r`，ModRM `e5` 选择将 `%rsp` 放入 `%rbp`。去掉 REX 字节后，相同的后续字节就是 `movl %esp, %ebp`。

REX 还会改变单字节寄存器的名称。只要存在任意 REX 前缀，编码 4 至 7 选择的就是 `%spl`、`%bpl`、`%sil` 和 `%dil`，而不是 `%ah`、`%ch`、`%dh` 和 `%bh`。解码器为此维护两张寄存器名表。

### 操作码分布在两张映射表中（Opcodes live in two maps）

单字节操作码是最常见的情况。`0F` 转义进入双字节操作码表，`0F 38` 或 `0F 3A` 转义进入三字节表，而本课夹具从未使用三字节表（SDM 2.1.2）。有些操作码会把 ModRM 的 reg 字段借用为额外的三位操作码，手册中记作 `/digit`。例如 `83 /7` 是带 8 位立即数的 `cmp`，`83 /5` 是 `sub`，`FF /4` 是间接跳转 `jmp`。

`code/main.py` 中的解码器覆盖四个夹具目标文件中出现的全部操作码及其邻近形式：八种算术形式、`mov`、`lea`、`movslq`、`movzbl`、`imul`、移位指令、`test` 与 `idiv`，以及 `push`、`pop`、`call`、`ret`、十六条条件跳转、多字节 `nop` 和五条 SSE2 操作码。遇到任何其他操作码时，直接抛出携带地址和原因的 `DecodeError`。会猜测的解码器比直接报错停下的解码器更危险。

### ModRM 与 SIB 选择操作数（ModRM and SIB select the operands）

SDM 2.1.3 将 ModRM 拆为 `mod`（第 7:6 位）、`reg`（5:3）和 `r/m`（2:0）。`mod = 11` 表示 r/m 是寄存器；`mod = 00`、`01` 和 `10` 分别表示无位移、8 位位移或 32 位位移的内存操作数。`r/m = 100` 表示后面紧跟一个 SIB 字节。SIB 拆为 `scale`（7:6）、`index`（5:3）和 `base`（2:0），且 index 为 `100` 表示无变址寄存器。

表 2-2 中有两行特殊情况在 64 位模式下尤为重要：`mod = 00` 且 `r/m = 101` 表示的不是 `(%rbp)`，而是相对于下一条指令的 32 位位移（SDM 2.2.1.6）；`mod = 00` 且 SIB 的 base 为 `101` 则表示无基址寄存器的 32 位位移。

以 `-O0` 下 `grade` 中的 `8d 44 08 fa` 为例。操作码 `8D` 是 `lea`。ModRM `44` 即 `01 000 100`：带 8 位位移、reg 为 `%eax`，且后跟 SIB。SIB `08` 即 `00 001 000`：比例因子 1、变址 `%rcx`、基址 `%rax`。位移字节 `fa` 为 -6。AT&T 汇编文本为 `leal -0x6(%rax,%rcx), %eax`，用于计算 `score / 10 - 6`，即 switch 索引。

### 位移字段正是链接器写入的位置（The displacement is where the link editor writes）

`48 8d 0d 00 00 00 00` 解码为 `leaq (%rip), %rcx`。末尾四个零字节是 RIP 相对操作数的位移字段。在可重定位目标文件中，它们只是占位符。`.rela.text` 在偏移 `0x69` 处的条目写着 `R_X86_64_PC32.rodata-0x4`。psABI（表 4.9）将 `R_X86_64_PC32` 定义为 `S + A - P`：符号地址加上加数减去待修补字段地址。

处理器会把该字段的值加到下一条指令的地址上，因此最终目标为 `S + A + (end - P)`。对于这条 `lea`，位移字段占据最后四个字节，于是 `end - P` 等于 4，目标就是 `.rodata + (-4) + 4 =.rodata + 0x0`。加数 -4 预先抵消了这 4 个字节的距离。夹具中的每一条 RIP 相对操作数都在加数中携带了这个 -4，所以 `-O1` 下 `lea` 指令上的 `.rodata+0x10` 实际上指向 `.rodata+0x14`。

解码器会记录位移字段在每条指令内部的偏移量。`resolve_reference()` 拿着该偏移量去重定位表中查找，然后报告链接后操作数将指向的位置。正是这一个函数，把 `leaq (%rip), %rcx` 变成了“位于 `.rodata+0x0` 的表”。

### 立即数至多 32 位，仅有一个例外（Immediates are 32 bits at most, with one exception）

SDM 2.2.1.5 规定，在 64 位模式下立即数至多为 32 位且作符号扩展。唯一的例外是 `MOV r64, imm64`（带 `REX.W` 的 `B8+r`），AT&T 语法称之为 `movabsq`。解码器对算术指令中的 8 位立即数按有符号读取（`83 c1 fa` 为 `addl $-0x6, %ecx`），对移位计数和洗牌选择器按无符号读取（`pshufd $0xee`），这种区分与 `llvm-objdump` 的打印完全一致。

近跳转、近调用、`push` 和 `pop` 默认采用 64 位操作数，并忽略 `66` 前缀（SDM 2.2.1.7）。因此解码器直接将它们命名为 `pushq`、`popq`、`callq` 和 `retq`，而不读取操作数大小前缀。

## 手工解码一条指令（Decode One Instruction by Hand）

在信任代码之前，先在纸上手动解码 `grade` 中的 `48 69 c0 67 66 66 66`：

1. `48` 落在 `40` 到 `4F` 之间，是 `W = 1` 的 REX 前缀，操作数大小为 64 位。
2. `69` 是 `IMUL r, r/m, imm32`。
3. `c0` 是 ModRM `11 000 000`：寄存器形式，reg 为 `%rax`，r/m 为 `%rax`。
4. 随后四个字节是小端序立即数：`0x66666667`。
5. AT&T 顺序依次为立即数、源寄存器、目的寄存器：`imulq $0x66666667, %rax, %rax`。

共七个字节，`llvm-objdump` 打印出的文本完全相同。这个常数是编译器用来通过乘法加后续 `sarq $0x22`（右移 34 位）实现除以 10 的倒数因子。第 34 课会再次遇到这对指令，并把它们提升回 `score / 10`。

解码器在 `Decoder.decode()`、`_State.modrm()` 与 `_State.finish()` 中执行这五个步骤。按此顺序阅读源码，并将每个分支对应到其文档字符串中注明的 SDM 章节。

## 线性扫描（Linear Sweep）

Schwarz、Debray 和 Andrews 在“Disassembly of Executable Code Revisited”（WCRE 2002）第 3.1 节描述了线性扫描方法：从代码节的第一个字节开始，解码一条指令，接着在紧随其后的字节继续解码，直到节末尾。`objdump` 和 `llvm-objdump` 都是这样工作的。

```python
def linear_sweep(code: bytes, start: int = 0, end: int | None = None) -> SweepResult:
    position = start
    while position < end:
        try:
            instruction = decode(code[:end], position)
        except DecodeError:
            undecodable.append((position, code[position]))
            position += 1
            continue
        instructions.append(instruction)
        position = instruction.end
```

该方法有一个典型失效模式，见论文图 1：数据字节会被当成指令解码，从而导致解码器在接下来一段字节内错失真正的指令边界。在 x86 上，解码器通常会在几个字节内重新同步，这使得错误极其隐蔽。只有碰上非法操作码时才会被察觉，因此论文得出结论：这类算法会“静默失败（fail silently）”。

同时，线性扫描也是本课的参照基准（Oracle）。解码器必须与 `llvm-objdump -d` 在每个夹具的每一条指令上完全一致，而 `llvm-objdump` 本身就是线性扫描。捕获文本保存在 `code/fixtures/*.objdump.txt` 中。测试把每一行解析为地址、字节和文本，去掉 `#` 后的注释再比较。四个目标文件分别包含 86、56、84 和 11 条指令，共 237 条，解码器全部匹配。

## 递归下降（Recursive Descent）

同一篇论文的第 3.2 节将第二种方法称为递归遍历（Recursive Traversal）。从已知入口点出发解码，直到遇到控制转移指令。遇到无条件直接跳转时，转向目标地址继续；遇到条件分支时，同时沿分支目标和下一条指令继续；遇到函数调用时，由于被调函数会返回，因此从调用点之后继续；遇到返回指令则停止。维护一个已访问地址集合以保证遍历终止。

```python
if instruction.flow == "branch":
    worklist.append(instruction.target)
    address = instruction.end
elif instruction.flow == "indirect-jump":
    table = resolver(instruction, instructions) if resolver else None
    if table is None:
        unresolved.append(instruction)
        break
```

它的失效模式恰好相反。间接跳转的字节本身并不包含目标地址，遍历在那里停下，所有仅通过该跳转可达的基本块都会处于未知状态。论文图 2 还指出了第二种风险：通过重定位推导出的目标集合可能指向另一条指令的中间。`main.py` 中的递归下降会把这种情况记录为冲突并停止该路径，使重叠现象显式暴露，而不是静默地对同一批字节解码两次。

Andriesse 等人测量了 9 个反汇编器在 981 个编译器生成二进制文件上的表现（USENIX Security 2016）。研究发现，真实编译器输出中的内联数据与重叠代码比文献以往假设的更罕见，真正的难点原语在于函数边界恢复。请记住这两项结论：下一节演示的数据陷阱在编译器产物中很少见，但 `grade` 中的间接跳转却十分普遍。

## 扫描出错而下降正确的夹具（A Fixture Where the Sweep Is Wrong and the Descent Is Right）

`code/fixtures/sweep-trap.s` 是一段 24 字节的手写汇编，在函数体内部嵌入了一张 4 字节的数据表。函数通过 `movzbl (%rcx,%rax), %eax` 读取该表并跳过它。

```asm
lookup:
        movslq  %edi, %rax
        leaq    .Ltable(%rip), %rcx
        movzbl  (%rcx,%rax), %eax
        jmp     .Ldone
.Ltable:
        .byte   0x31, 0xc0, 0x90, 0x48
.Ldone:
        addl    $1, %eax
        retq
```

使用 `clang -target x86_64-unknown-linux-gnu -c sweep-trap.s` 编译它。这四个表字节是刻意挑选的，以便能被解码成看似合理的指令：`31 c0` 是 `xorl %eax, %eax`，`90` 是 `nop`，`48` 是 REX 前缀，于是线性扫描把它和后面真正 `addl $1, %eax` 的三个字节拼在了一起，打印出 `addq $0x1, %rax`。捕获的 `llvm-objdump` 输出正是如此：

```text
       e: eb 04                        	jmp	0x14 <lookup+0x14>
      10: 31 c0                        	xorl	%eax, %eax
      12: 90                           	nop
      13: 48 83 c0 01                  	addq	$0x1, %rax
      17: c3                           	retq
```

这段列表表面上毫无破绽：每个字节都被成功解码，每个助记符都是真实指令，末尾也出现了 `retq`。但列表在三个方面完全错误：`0xe` 处的跳转目标是 `0x14`，而列表中没有任何指令从 `0x14` 开始；`0x14` 处实际运行的指令是 32 位 `addl`，列表却在前一个字节显示成 64 位 `addq`；那四个数据表字节还被当成了代码。

从 `lookup` 符号开始的递归下降解码出 6 条指令，跟随跳转来到 `0x14`，并报告 `addl $0x1, %eax`。它既不会认领那 4 个表字节，也不会认领 `plus_one` 之前的 8 个填充字节。`main.py` 中的 `trap_report()` 打印对比结果：

```json
"linearSweep": {
  "instructions": 9,
  "atJumpTarget": {"starts": "0x13", "text": "addq\t$0x1, %rax", "startsAtTarget": false},
  "claimedDataBytes": 4,
  "claimedPaddingBytes": 8
},
"recursiveDescent": {
  "instructions": 6,
  "atJumpTarget": "addl\t$0x1, %eax",
  "claimedDataBytes": 0,
  "claimedPaddingBytes": 0
}
```

测试 `test_sweep_and_objdump_share_the_same_mistake` 断言 `llvm-objdump` 确实在 `0x13` 处打印出了 `addq $0x1, %rax`。参照工具本身就是线性扫描，因此也会继承线性扫描的盲区。与参照工具一致证明解码器本身正确，而递归下降则检验哪些指令会真正运行。

## 基本块（Basic Blocks）

Allen 在《Control Flow Analysis》（1970）中定义了基本块：它是只能从第一条指令进入、只能从最后一条指令离开的指令序列。Yakdan 等人在《No More Gotos》（NDSS 2015）第 II.A.2 节中将其重新表述为适用于反编译的形式，并以首节点作为函数入口。

基本块的构建是对按地址排序后的已解码指令进行两遍扫描。第一遍收集首领（Leaders）：函数入口、分支或跳转目标、跳转表目标，以及任何控制转移指令之后的紧邻指令。第二遍在每个首领处以及地址序列出现空洞时开启一个新的基本块。

```python
for instruction in self.instructions:
    if instruction.address in leaders or current is None or current.end != instruction.address:
        current = Block(instruction.address, [])
        self.blocks[instruction.address] = current
    current.instructions.append(instruction)
```

边（Edges）由每个基本块的最后一条指令决定。返回指令没有后继；无条件跳转有一个后继，标记为 `jump`；条件分支有两个后继，标记为 `taken` 和 `fallthrough`；以普通指令结束的基本块会顺延至下一个首领（常见于下一条指令恰好是分支目标）；间接跳转的后继为跳转表目标，标记为 `table`，若表未解析则无后继并将该块记入 `unresolved`。

同一次扫描还能得到另外两项事实。从入口无法到达的基本块属于不可达块（Unreachable），对 `-O0` 下的 `grade` 做线性扫描就会产生五个这样的块。起始地址落在另一种方法某条指令内部的块，则是上一节陷阱展示的重叠情况。

## total 的控制流图（The Control-Flow Graph of total）

`-O1` 下的 `total` 共 31 字节、13 条指令：

```text
      40: 85 f6                        	testl	%esi, %esi
      42: 7e 18                        	jle	0x5c <total+0x1c>
      44: 89 f1                        	movl	%esi, %ecx
      46: 31 d2                        	xorl	%edx, %edx
      48: 31 c0                        	xorl	%eax, %eax
      4a: 66 0f 1f 44 00 00            	nopw	(%rax,%rax)
      50: 03 04 97                     	addl	(%rdi,%rdx,4), %eax
      53: 48 ff c2                     	incq	%rdx
      56: 48 39 d1                     	cmpq	%rdx, %rcx
      59: 75 f5                        	jne	0x50 <total+0x10>
      5b: c3                           	retq
      5c: 31 c0                        	xorl	%eax, %eax
      5e: c3                           	retq
```

首领地址分别为 `0x40`（入口）、`0x44`（`jle` 之后）、`0x50`（`jne` 目标）、`0x5b`（`jne` 之后）和 `0x5c`（`jle` 目标）。共五个基本块、五条边：

| 起点 | 终点 | 类型 | 原因 |
|---|---|---|---|
| `0x40` | `0x44` | fallthrough | `jle` 未跳转，计数为正 |
| `0x40` | `0x5c` | taken | 计数小于等于零，返回 0 |
| `0x44` | `0x50` | fallthrough | `nopw` 是块内的对齐填充，执行流直接穿过去 |
| `0x50` | `0x50` | taken | `jne 0x50`，循环回边 |
| `0x50` | `0x5b` | fallthrough | 退出循环，返回累加和 |

`0x4a` 处的 6 字节 `nopw` 是对齐填充，使循环头 `0x50` 落在 16 字节边界上。它是可达的，因此属于基本块 `0x44`。最后一条 `retq` 之后位于 `0x5f` 的 1 字节 `nop` 也是填充，且不可达；对函数做线性扫描会为它多切出第六个块，并被 `unreachable()` 列出。

在 `-O2` 下，同一个函数变为 140 字节，包含两个循环：`0x80` 处的 SSE2 主体用 `paddd` 每次累加八个值，标量收尾循环则运行在 `0xc0`。CFG 中出现两条回边 `0x80 -> 0x80` 和 `0xc0 -> 0xc0`，测试套件对两条边均做了验证。

## 用迭代算法求支配节点（Dominators With the Iterative Algorithm）

如果从入口到基本块 `b` 的每一条路径都必须经过基本块 `d`，那么 `d` 支配（Dominates）`b`。离 `b` 最近的支配节点就是 `b` 的直接支配节点（Immediate Dominator），即 `b` 的最近支配节点。这个概念由 Prosser（1959）提出并经 Allen（1970）发展，也是第 34 课正确还原 `if` 与 `while` 结构所需的基础。

Cooper、Harvey 和 Kennedy 撰写了《A Simple, Fast Dominance Algorithm》（2001）。他们论证在节点数少于约一千个的图上，采用紧凑表示并按逆后序（Reverse Postorder）运行的数据流迭代算法优于 Lengauer-Tarjan（1979）。论文开宗明义指出其目的“并非提出一个新算法”，而是证明简单算法在实际中同样能胜出，并且更适合作为教学工具。单个函数的 CFG 节点数几乎从不会超过一千。

```python
def intersect(first: int, second: int) -> int:
    while first != second:
        while number[first] > number[second]:
            first = idom[first]
        while number[second] > number[first]:
            second = idom[second]
    return first

changed = True
while changed:
    changed = False
    for start in order[1:]:
        processed = [p for p in self.predecessors(start) if p in idom]
        candidate = processed[0]
        for other in processed[1:]:
            candidate = intersect(other, candidate)
        if idom.get(start) != candidate:
            idom[start] = candidate
            changed = True
```

`number` 记录每个基本块在逆后序中的位置，入口块编号为 0。`intersect` 让两个指针沿当前支配树向上走，直到交汇。原论文用后序编号和 `<` 比较；这里的代码使用逆后序编号，所以比较符号是 `>`，其余部分与论文伪代码完全一致。

对于 `-O1` 下的 `total`，结果是 `idom(0x44) = 0x40`、`idom(0x50) = 0x44`、`idom(0x5b) = 0x50` 以及 `idom(0x5c) = 0x40`。边 `0x50 -> 0x50` 的目标节点支配其源节点，因此是一条回边，而回边标志着一个循环（Allen 1970）。`back_edges()` 会返回该边。测试 `test_dominators_on_a_hand_built_diamond_with_a_loop` 在一段带汇合点的 16 字节序列上运行同一段代码，使 `intersect` 能够处理包含两个前驱的情况。

## -O0 下 grade 中的跳转表（The Jump Table in grade at -O0）

在 `-O0` 下，clang 把 `grade` 中的 `switch` 编译成位置无关跳转表的惯用模式：

```text
      5d: 83 e8 04                     	subl	$0x4, %eax
      60: 77 38                        	ja	0x9a <grade+0x6a>
      62: 48 8b 45 f0                  	movq	-0x10(%rbp), %rax
      66: 48 8d 0d 00 00 00 00         	leaq	(%rip), %rcx
		0000000000000069:  R_X86_64_PC32	.rodata-0x4
      6d: 48 63 04 81                  	movslq	(%rcx,%rax,4), %rax
      71: 48 01 c8                     	addq	%rcx, %rax
      74: ff e0                        	jmpq	*%rax
```

这段指令对应四个事实：`subl $0x4` 接 `ja` 是边界检查——大于 4 的索引跳转到 `0x9a` 处的默认分支，说明表共有 5 个条目；带有重定位的 `leaq` 将表基址存入 `%rcx`，上一节已算出该地址为 `.rodata+0x0`；`movslq` 读取按 4 缩放的有符号 32 位条目；`addq` 加上表基址，可见每个表项保存的是从表起始处到对应 case 块的距离。

在目标文件中，这张表的每个字节都还是零，真正目标只存在于 `.rela.rodata` 的重定位记录中：

```text
RELOCATION RECORDS FOR [.rodata]:
OFFSET           TYPE                     VALUE
0000000000000000 R_X86_64_PC32            .text+0x91
0000000000000004 R_X86_64_PC32            .text+0x8c
0000000000000008 R_X86_64_PC32            .text+0x87
000000000000000c R_X86_64_PC32            .text+0x82
0000000000000010 R_X86_64_PC32            .text+0x86
```

对位于偏移 `4k` 的第 `k` 项应用 `S + A - P`：存储值为 `.text + A - (.rodata + 4k)`，而运行时代码又加回 `.rodata + 0`，于是目标恰好等于 `.text + A - 4k`。第 0 项为 `0x91 - 0 = 0x91`，第 1 项为 `0x8c - 4 = 0x88`，第 2 项为 `0x87 - 8 = 0x7f`，第 3 和第 4 项分别为 `0x82 - 12 = 0x76` 和 `0x86 - 16 = 0x76`。`score / 10` 为 6、7、8、9、10 时分别跳转到存储 1、2、3、4、4 的基本块，逐行对应 C 源码，包括 9 和 10 共用同一分支的逻辑。

`recover_table()` 执行上述算术推导。`jump_table_resolver()` 从 `jmpq` 反向匹配这一惯用模式：找出生成该寄存器的 `addq`、加载它的 `movslq`、提供基址的 `leaq` 以及做边界检查的 `ja`。随后递归下降将四个去重后的目标压入工作队列并继续遍历。对于已链接的可执行文件，表中已写入最终数值而无重定位记录，同一个函数便直接读取有符号 32 位表项并加上表地址，并用 `evidence` 标明目标是通过哪种途径恢复的。

在 `-O0` 下运行 `python3 code/main.py cfg code/fixtures/ledger-x86_64-O0.o grade` 得到的 `grade` 统计如下：

| 方法 | 指令数 | 基本块数 | 边数 | 字节数 | 存在的问题 |
|---|---|---|---|---|---|
| 线性扫描 | 34 | 9 | 7 | 118 代码 + 10 填充 | 5 个不可达块、无边连入四个 case 块、填充字节被解码为 `nopw` |
| 递归下降 | 25 | 3 | 2 | 82 代码 | 36 字节代码未到达、`0x74` 处 `jmpq *%rax` 未解析 |
| 带跳转表恢复的下降 | 33 | 8 | 11 | 118 代码 | 无问题 |

恢复跳转表后，支配树也完整了：每个 case 块的 `idom` 都是包含跳转指令的 `0x62`，而 `0xa1` 的 `idom` 是入口 `0x30`，因为从 `0x9a` 出发的默认分支可以不经过 `0x62` 直接到达 `0xa1`。

## 优化器在 -O1 下对 grade 做了什么（What the Optimizer Did to grade at -O1）

常有人把 `grade` 描述成一个编译成跳转表的 switch，但字节呈现的事实更加具体。在 `-O1` 和 `-O2` 下，`grade` 中根本没有任何间接跳转：

```text
      2c: 83 f9 04                     	cmpl	$0x4, %ecx
      2f: 77 0c                        	ja	0x3d <grade+0x2d>
      31: 89 c8                        	movl	%ecx, %eax
      33: 48 8d 0d 00 00 00 00         	leaq	(%rip), %rcx
		0000000000000036:  R_X86_64_PC32	.rodata+0x10
      3a: 8b 04 81                     	movl	(%rcx,%rax,4), %eax
      3d: c3                           	retq
```

重定位加数 `0x10` 加上固定的 4，把表定位于 `.rodata+0x14`。加载指令是一条普通的 `movl`，该位置处的字节为 `01 00 00 00 02 00 00 00 03 00 00 00 04 00 00 00 04 00 00 00`。编译器把五个 case 分支直接替换成一张包含五个返回值的值表。这里同样有重定位、有表、有边界检查，但控制流只有三个基本块、三条边和一条条件分支。`find_value_tables()` 将其报告为 `value-table`，条目为 `[1, 2, 3, 4, 4]`，`evidence: "bytes"`。

`-O2` 下的 `grade_label` 更进一步。原本包含五个字符串指针的 `labels` 数组变成了 `.rodata+0x0` 处的一张五个 32 位偏移量的表。每个表项带有一条指向字符串节的 `R_X86_64_PC32` 重定位，函数在加载表项后加上表基址。`recover_table()` 读取这五条重定位记录，返回 `.rodata.str1.1` 中的偏移 `0, 2, 4, 6, 8`，分别对应 `F`、`D`、`C`、`B` 和 `A`。恢复跳转表与恢复相对数据表用的是完全相同的算术，因为两者在已知偏移处都遵循 `S + A - P`。

这两种构建带来的启示是：要如实命名字节展示出来的结构。跳转表改变控制流图，值表只改变数据加载。把两者统称为“那个 switch”，会掩盖第 34 课必须准确重构的差异。

## rea 与 Ghidra 在此处提供的能力（What rea and Ghidra Give You Here）

rea 6.5.0 配合 Ghidra 12.1.4 提供方，通过 `procedure_assembly` 将函数的列表文本作为单个字符串返回。`inspect_native_instruction` 返回单条指令的字节、长度、解码文本、操作数词元、带类型引用和控制流类型，其中返回指令是基于 p-code 判定的。`xrefs` 返回来自 Ghidra `ReferenceManager.getReferencesTo` 的有序去重源地址列表。`analyze_function` 返回函数的 CFG 与 `body`。`procedure_info` 以闭区间形式给出函数体范围，并警告：“间隙与共享尾部绝不得视作函数自有字节”。

这些结果本质上都是 Ghidra 的递归下降及其分析器计算后序列化得到的产物。rea 分析配置文件固定了 `instruction_flow_evidence`、`function_references` 与 `jump_table_evidence` 的契约版本，因此结果会标明产生它的规则。它唯一做不到的是展示中间推导过程：当 Ghidra 找不到跳转表时，控制流就变成“unknown”，而那些 case 块也不会出现在调用方、被调方和 CFG 中。

现在你已经掌握了推导方法。在同一个目标文件上运行 `python3 code/main.py cfg`，将基本块起点、边数与恢复出的表格和提供方返回的结果逐项比较。两者一致时，你就拥有了两条相互独立的推导；两者分歧时，你就锁定了一个值得深究的具体地址——这正是第 35 课将其记为未知项（Unknown）的对象。

补充一句关于解码器安全性的说明：Capstone 6.0.0-Alpha10（2026-07-21）修复了 CVE-2026-55893 与 CVE-2026-55894 下的越界读写漏洞，5.0.9（2026-05-28）也向后移植了相关 CVE 修复。解码器读取的是外部字节，因此 `main.py` 中的 15 字节上限、`_Cursor.byte()` 中的截断检查以及对未知操作码拒绝猜测的机制，正是保护程序不被异常输入击穿的防线。

## 动手构建（Build It）

运行演示程序：

```bash
cd phases/13-tools-and-protocols/33-disassembly-and-control-flow
python3 code/main.py
npx tsx code/main.ts
```

输出是一份完整的 JSON 报告。对每个夹具目标文件，它给出与参照基准的一致情况；对每个函数，它给出三种方法下的指令数、基本块数和边数，同时列出不可达块、未解析的间接跳转、回边、直接支配节点以及发现的各类表；最后附上数据陷阱的对比结果。

预期输出结构如下：

```json
{
  "fixtures": {
    "ledger-x86_64-O0.o": {
      "oracle": "86/86 instructions agree with llvm-objdump",
      "functions": {
        "grade": {
          "range": "0x30-0xa6",
          "paddingBytes": 10,
          "linearSweep": {"instructions": 34, "blocks": 9, "edges": 7, "unreachableBlocks": ["0x76", "0x7f", "0x88", "0x91", "0xa6"], "...": "..."},
          "recursiveDescent": {"instructions": 25, "blocks": 3, "edges": 2, "unresolvedIndirectJumps": ["0x74"], "...": "..."},
          "recursiveDescentWithTables": {"instructions": 33, "blocks": 8, "edges": 11, "...": "..."},
          "tables": [{"kind": "jump-table", "table": ".rodata+0x0", "count": 5, "entries": ["0x91", "0x88", "0x7f", "0x76", "0x76"], "evidence": "relocation", "...": "..."}]
        }
      }
    }
  },
  "sweepTrap": {"...": "..."}
}
```

按以下顺序阅读 `code/main.py`：

1. `ElfObject` 读取节头、符号与 `.rela.*` 条目，`symbolize()` 用与 `llvm-objdump` 相同的方式命名地址。
2. `Decoder.decode()` 读取前缀与 REX，随后分派至单字节或双字节操作码表。
3. `_State.modrm()` 读取 ModRM、SIB 和位移，并记录位移字段的偏移量。
4. `resolve_reference()` 对位移或立即数字段上的重定位应用 `S + A - P`。
5. `linear_sweep()` 与 `recursive_descent()` 实现两种反汇编方法，并分别记录各自的失效点。
6. `recover_table()` 与 `jump_table_resolver()` 通过重定位或字节恢复表格。
7. `ControlFlowGraph` 构建首领、基本块和带类型边，`dominators()` 实现迭代支配算法。
8. `analyze_function()` 对单个函数运行全部方法，`compare_with_oracle()` 核验解码器。

另外还有两个子命令：`python3 code/main.py disasm FILE.o` 打印反汇编列表并在有重定位的指令后附上目标；`python3 code/main.py cfg FILE.o FUNCTION` 打印单个函数的控制流分析。

## 实际应用（Use It）

拿到新的目标文件时，按以下顺序使用这三种方法：

1. 首先运行参照比对。连普通指令都与 `llvm-objdump` 不一致的解码器存在缺陷，后续所有结构都会继承这一错误。
2. 从每个函数符号出发运行递归下降并查看 `unresolved`。其中每一项都是你尚未掌握目标的间接跳转或间接调用。
3. 对每个未解析的跳转，寻找跳转表惯用模式以及指向该表的重定位记录。如果模式不匹配，记下跳转之前的字节和观察结果——这条笔记就是第 35 课里的第一条未知项。
4. 逐字节对比线性扫描与递归下降的结果。仅被线性扫描认领的字节属于填充或数据；两者均未认领的字节则不可达，或属于尚未发现的函数。
5. 基于恢复跳转表后的递归下降结果构建 CFG，并读取回边。每条回边都对应第 34 课要还原为 `while` 或 `for` 的循环。

请将参照文本文件与目标文件一起保存。升级编译器版本时务必重新捕获参照文本，因为反汇编列表变了，夹具本身也就变了。

## 交互实验（Interactive Lab）

### 实验 A：先纸上解码，再上机验证

进入 `code` 目录并打开 Python：

```bash
cd phases/13-tools-and-protocols/33-disassembly-and-control-flow/code
python3 -q
```

运行以下代码：

```python
from main import *
decode(bytes.fromhex("48 8d 0d 00 00 00 00"), 0).text
decode(bytes.fromhex("8d 44 08 fa"), 0).text
decode(bytes.fromhex("66 66 66 66 66 2e 0f 1f 84 00 00 00 00 00"), 0).length
```

每次调用前先写下你的预期结果。接着去掉第一条指令开头的 `48`，观察操作数大小的变化。再尝试 `decode(bytes.fromhex("0f 0a"), 0)`，查看抛出的 `DecodeError`。

### 实验 B：lea 上的重定位

```python
elf = load_fixture("ledger-x86_64-O0.o")
code = elf.section(".text").data
lea = decode(code, 0x66)
lea.displacement_offset
resolve_reference(elf, lea)
```

解析出的引用为 `.rodata+0x0`。把地址改成 `grade_label` 中的 `0x116`，查看指向 `.data` 的引用。然后解码 `0x10e` 处的 `callq` 并解析它：其立即数字段携带 `R_X86_64_PLT32 grade-0x4`，解析后的目标为 `0x30`，即 `grade`。

### 实验 C：观察两种方法的分歧

```python
trap = load_fixture("sweep-trap.o")
text = trap.section(".text").data
[i.text for i in linear_sweep(text, 0, 0x20).instructions]
[i.text for i in recursive_descent(text, [0], 0x20).sorted_instructions()]
```

统计各自列表中的指令数量，并找出起始于 `0x13` 的指令。接着将 `sweep-trap.s` 中表里的最后一个字节从 `0x48` 改为 `0xe8`，重新编译并再次运行两者：此时线性扫描会把 `addl` 和 `retq` 一起吞进一条指向节外地址的 `callq`，函数看起来就像完全没有返回一样。

### 实验 D：手算支配节点

```python
analysis = analyze_function(load_fixture("ledger-x86_64-O1.o"), "total")
analysis.cfg.edges
analysis.cfg.reverse_postorder()
analysis.cfg.dominators()
analysis.cfg.back_edges()
```

先在纸上画出五个基本块并算出支配关系，再对照输出。然后对 `-O0` 下的 `grade` 运行同样的四行代码，并解释为什么 `idom(0xa1)` 是 `0x30` 而不是 `0x62`。

## 练习实验（Practice Lab）

向夹具中添加一个间接调用点，并扩展当前分析器。

具体要求：

- 编写一个 C 函数，从一个小型数组中选出函数指针并通过它进行调用。在 `-O0` 和 `-O1` 下分别编译，并将目标文件连同 `llvm-objdump` 文本一并提交。
- 让解码器在两个目标文件上均与参照文本完全一致；仅当夹具指令确实需要时才新增操作码。
- 扩展 `recursive_descent()`，使间接调用在 `calls` 中以 `None` 作为目标记录该调用点，并从调用点之后继续。
- 编写一个解析器，通过重定位读取函数指针数组，并报告所有可能的被调函数。
- 将可能的被调函数集合以 `indirectCalls` 字段加入函数报告，并为每个目标标明证据类型。
- 编写一项测试：当解析器返回非函数符号的目标时，测试必须失败。

成功标准是 `python3 code/main.py cfg` 能列出每一个可能被调用的函数及证明它的重定位记录，且所有目标文件的参照比对依然全部通过。

## 评分实验（Graded Lab）

关于本课夹具的五个问题。用你构建的代码求出每个答案，然后填入 `code/lab_answers.json`。数值请写成 JSON 数字或诸如 `"0x40"` 的十六进制字符串，列表写成 JSON 数组。

1. `t1`：递归下降在 -O1 下为 grade 解码出的指令数量。
2. `t2`：-O1 下 total 的基本块数量。
3. `t3`：-O1 下 total 的循环头地址，以十六进制表示。
4. `t4`：在 sweep-trap.o 中，线性扫描所解码的覆盖 0x14 的指令的起始地址，以十六进制表示。
5. `t5`：-O0 下 grade 跳转表中的表项数量。

检查你的答案：

```bash
cd phases/13-tools-and-protocols/33-disassembly-and-control-flow
python3 code/lab.py
npx tsx code/lab.ts
```

评分脚本会基于已提交夹具运行 `code/main.py` 计算每个预期值，为每项任务打印 `PASS`、`FAIL` 或 `TODO` 及总分，且仅在五题全部通过时以退出码 0 结束。`python3 code/lab.py my-answers.json` 可检查指定答案文件。`code/tests/test_lab.py` 验证检查器能够接受正确答案并拒绝错误答案。

### 观察运行效果（See it run）

[反编译器内部原理（Inside a Decompiler）](https://aiengineeringfromscratch.com/inside-a-decompiler?program=trap&sweep=linear)演示机将本课作为解码台与基本块看板运行。该链接以线性扫描方式打开 `sweep-trap.o`：解码台展示了四个数据字节被解码成代码的过程，并用图钉标出位于 `0x13` 处 `addq` 内部的跳转目标 `0x14`。把解码器切换为递归下降，即可看到跳转如何跳过数据区。

## 课程交付物（Lesson Artifact）

本课包含 `outputs/skill-disassembly-and-control-flow.md`。用它将目标文件和函数名转化为经过核验的反汇编列表、基本块、带类型边、支配关系以及每一处未解析的控制转移。它要求同时具备参照比对、两种反汇编方法、字节归属统计、每张恢复表格的重定位证据，以及对仍未知部分的明确说明。

## 验证（Verify It）

运行演示程序和确定性测试套件：

```bash
cd phases/13-tools-and-protocols/33-disassembly-and-control-flow
python3 code/main.py
npx tsx code/main.ts
python3 code/tests/test_main.py
```

验证需证明：

- 解码器在四个夹具目标文件的全部 237 条指令上与 `llvm-objdump -d` 完全一致
- REX.W 选择 64 位操作数，REX.R 与 REX.B 正确扩展寄存器字段
- ModRM 与 SIB 按 AT&T 语法渲染内存操作数，包括比例因子、变址与有符号位移
- RIP 相对位移记录了其在指令内部的字段偏移量
- 重复的传统前缀与段覆盖前缀的解码结果与参照输出一致
- 强制 `66` 前缀能正确选择 SSE 操作码并保留 32 位寄存器宽度
- 8 位立即数对算术指令作符号扩展，对移位计数作无符号读取
- 超过 15 字节的指令、截断指令以及未知操作码均抛出 `DecodeError`
- `lea` 上的 `R_X86_64_PC32` 解析到对应表，`call` 上的 `R_X86_64_PLT32` 解析到被调函数
- 线性扫描把陷阱表解码成代码，且在跳转目标处没有指令起始
- 递归下降绝不认领表字节或填充字节，并在跳转目标处正确读出 `addl $0x1, %eax`
- `llvm-objdump` 在陷阱夹具上犯与线性扫描相同的错误
- 落入另一条指令内部的入口会被记录为冲突
- 未解析的间接跳转会中止该路径的递归下降并被列入清单
- `-O1` 下的 `total` 具有五个基本块、五条带类型边、一条回边以及预期的直接支配节点
- 手工构建的带循环菱形图得出与算法定义一致的支配关系
- `-O2` 下的 `total` 包含两个循环
- `-O0` 下的 `grade` 从 `.rela.rodata` 恢复出含五个表项的跳转表，目标为 `0x91, 0x88, 0x7f, 0x76, 0x76`
- 不恢复跳转表时，`-O0` 下的 `grade` 仅有三个基本块和一处未解析跳转
- `-O1` 与 `-O2` 下的 `grade` 为值表 `[1, 2, 3, 4, 4]`，不存在间接跳转
- `-O2` 下的 `grade_label` 通过五条重定位记录读取相对字符串表
- 交互图模块内嵌了与本分析器输出完全一致的数据

## 生产故障模式（Production Failure Modes）

| 故障现象 | 薄弱工具给出的错误报告 | 分析必须证明的事实 |
|---|---|---|
| `.text` 内夹杂数据 | 一份每个字节都成功解码的“合理”列表 | 递归下降不认领任何数据字节，且跳转目标恰好是一条指令的起点 |
| 最后一条 return 后的填充字节 | 函数末尾多出一条 `nopw` 指令 | 这些字节从函数入口不可达 |
| 通过表进行间接跳转 | 只有“jmp rax”和四个死代码块 | 从 `lea` 重定位获得表地址，从边界检查获得条目数，从 `.rela.rodata` 获得目标 |
| switch 被优化成值表 | “带有重定位的跳转表” | 从 `.rodata+0x14` 加载的 `movl`，三个基本块，无间接控制转移 |
| 零位移的 call 指令 | `callq 0x113`（指向下一条指令） | `R_X86_64_PLT32 grade-0x4` 解析到 `0x30` |
| 解码器猜测未知操作码 | 看起来像模像样的助记符 | 抛出带地址的 `DecodeError`，线性扫描将该字节记为不可解码 |
| 指令长度超过 15 字节 | 一条超长“指令” | 游标在读取第 16 个字节前抛出异常 |
| 分支跳入某条指令中间 | 两份彼此重叠的反汇编列表 | 生成同时记录两个地址的冲突记录 |
| 循环被报成顺序代码 | 伪代码中没有 `while` | 存在一条目标支配源节点的回边 |
| 从不同编译器捕获参照基准 | 测试在陈旧文本上虚伪地通过 | 夹具 README 明确记下精确编译器版本与构建命令 |

## 操作规则（Operational Rule）

对照参照基准解码，从已知入口追踪控制流，并将每一个字节归类为已认领代码、填充、数据或不可达字节。从可指向的重定位或内存表格中恢复每一个间接目标；其余部分连同地址一起记为未知项。

## 延伸阅读（Further Reading）

- [Intel 64 和 IA-32 架构软件开发人员手册，第 2 卷第 2 章：指令格式](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- [AMD64 架构程序员手册第 3 卷第 1 章：指令编码](https://docs.amd.com/v/u/en-US/24594_3.38_APM_Vol3_PUB)
- [System V ABI，AMD64 架构处理器增补规范，表 4.9：重定位类型](https://gitlab.com/x86-psABIs/x86-64-ABI)
- [Schwarz、Debray、Andrews，《Disassembly of Executable Code Revisited》（WCRE 2002）](https://www2.cs.arizona.edu/~debray/Publications/disasm.pdf)
- [Andriesse 等，《An In-Depth Analysis of Disassembly on Full-Scale x86/x64 Binaries》（USENIX Security 2016）](https://www.usenix.org/conference/usenixsecurity16/technical-sessions/presentation/andriesse)
- [Allen，《Control Flow Analysis》（1970）](https://doi.org/10.1145/800028.808479)
- [Cooper、Harvey、Kennedy，《A Simple, Fast Dominance Algorithm》（2001）](https://www.cs.tufts.edu/~nr/cs257/archive/keith-cooper/dom14.pdf)
- [Lengauer、Tarjan，《A fast algorithm for finding dominators in a flowgraph》（1979）](https://doi.org/10.1145/357062.357071)
- [Capstone 6.0.0-Alpha10 发行说明](https://github.com/capstone-engine/capstone/releases/tag/6.0.0-Alpha10)
- 本课所描述的标签 `3b79af2` 处的 rea 6.5.0 源码：`README.md`、`docs/ghidra-provider.md`、`docs/ghidra-dos.md`、`docs/reverse-engineering-tools.md`、`bridge/ghidra/ReaGhidraBridge.java`、`src/contracts/officialToolContracts.ts`、`src/ghidra/GhidraAnalysisProfile.ts`。
