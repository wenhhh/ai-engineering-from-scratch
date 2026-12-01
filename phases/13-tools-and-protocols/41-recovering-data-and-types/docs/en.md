# 恢复数据与类型：结构体、数组、C++ 对象与 DWARF（Recovering Data and Types: Structs, Arrays, C++ Objects, and DWARF）

> 反编译器在拥有类型表时会输出 `a->balance`，没有类型表时则输出 `*(int *)(param_1 + 4)`。本课从内存访问指令构建类型表，从 DWARF 5 读取真实类型表，并展示两者在何处达成一致。

**Type:** Build
**Languages:** Python, TypeScript, C, C++, x86-64 汇编
**Prerequisites:** 阶段 13 · 33（反汇编与控制流），阶段 13 · 34（提升为伪代码）
**Time:** ~140 分钟

## 学习目标（Learning Objectives）

- 根据 Intel SDM 寻址规则，将结构体成员访问读作基址寄存器加偏移量，将数组访问读作基址加索引乘步幅。
- 手工对 `struct account` 应用 System V 对齐规则，并解释每一个填充字节的来源。
- 构建一个类型恢复通道，将反汇编清单中的内存访问转化为字段偏移量、位宽、类型种类、步幅与大小，并附带每项结论的证据。
- 编写一个针对可重定位目标文件的 DWARF 5 读取器，解析 `.debug_info`、`.debug_abbrev`、`.debug_str_offsets` 与 `.debug_addr`，并与 `llvm-dwarfdump` 对照验证。
- 将恢复出的布局与 DWARF 布局进行对比，并将每一处差异归类为缺少证据、合并访问或无法证明的类型种类。
- 从重定位记录中读取 Itanium C++ 虚函数表（vtable）、类型信息（typeinfo）及修饰名，并将虚函数调用解析到具体槽位。

## 问题（The Problem）

你在未使用 `-g` 的情况下编译了 `account.c`，并向智能体询问 `bump` 的功能。智能体将该目标文件交给 Ghidra 12.1.4，得到了如下反编译结果：

```c
void bump(long param_1,int param_2)
{
  *(int *)(param_1 + 4) = param_2 + *(int *)(param_1 + 4);
  return;
}
```

使用 `-g` 编译同一份源码后，同一个反编译器给出的结果如下：

```c
int bump(account *a,int by)
{
  a->balance = by + a->balance;
  return a->balance;
}
```

两个目标文件中的机器指令完全相同，区别在于一份类型表。有了类型表，反编译器就知道第一个参数指向一个 32 字节的结构体，其中偏移 4 处是一个名为 `balance` 的 4 字节 `int` 字段。没有类型表时，反编译器只知道有一个 8 字节的值通过 `%rdi` 传入，且 `+4` 处的 4 个字节被读取并写入。

类型表中的一切都有其来源：偏移量 4 来自 `addl 0x4(%rax), %ecx` 的位移字节；位宽 4 来自 `l` 后缀；名称来自 `.debug_info` 中的一个 `DW_TAG_member` 条目。本课同时构建这两半工作：一个从指令所证明事实中进行恢复的分析通道，以及一个解码编译器所记录信息的读取器。两者之间的差距，正是一个类型名称所承载的信息成本。

```figure
re-41-struct-recovery
```

## 成员访问即偏移量（A Member Access Is a Displacement）

Intel SDM 第 1 卷第 3.7.5 节将有效地址定义为 `Offset = Base + (Index * Scale) + Displacement`，其中比例因子（scale）为 1、2、4 或 8，位移（displacement）为 8、16 或 32 位。第 3.7.5.1 节补充了 64 位模式下的形式 `RIP + Displacement`。结构体成员访问使用第一种形式且不带索引：基址寄存器保存对象地址，位移即为成员偏移量。数组访问则加上索引项，而比例因子或额外的乘法指令承载了元素大小。

以 `-O0` 下的 `bump` 为例，`llvm-objdump -d -r` 给出的反汇编清单如下：

```text
       4: 48 89 7d f8                  	movq	%rdi, -0x8(%rbp)
       e: 48 8b 45 f8                  	movq	-0x8(%rbp), %rax
      12: 03 48 04                     	addl	0x4(%rax), %ecx
      15: 89 48 04                     	movl	%ecx, 0x4(%rax)
```

用第 33 课的规则解码 `03 48 04`：`03` 是 `ADD r32, r/m32`。ModRM 字节 `48` 为 `01 001 000`：`mod = 01` 表示带 8 位位移的内存操作数，`reg = 001` 为 `%ecx`，`r/m = 000` 为 `%rax`。位移字节为 `04`。该指令从 `%rax + 4` 读取 4 字节并加到 `%ecx` 中。`llvm-objdump` 打印的 `l` 后缀代表操作数大小，因此该字段宽 4 字节。`%rax` 来自栈帧槽位 `-0x8(%rbp)`，而该槽位接收的是 System V 调用约定下的第一个整型参数 `%rdi`。由此可以得出三个事实：第一个参数是指针，它指向的对象在偏移 4 处有一个 4 字节字段，且 `bump` 会读取并写入该字段。

这些字节里没有写着 `int`、`balance` 或 `struct account`，也没有说明对象有多大。结构体其余 28 个字节对 `bump` 而言是不可见的。

## System V 布局规则（The System V Layout Rules）

x86-64 psABI 第 3.1.2 节为聚合类型给出了三条规则：“结构体和联合体采用其对齐要求最严格成员的对齐方式。每个成员被分配到满足其对齐要求的最小可用偏移量。任何对象的大小始终是其自身对齐值的整数倍。”同一文档的图 3.1 给出了标量类型的大小与对齐要求：`char` 为 1 和 1，`short` 为 2 和 2，`int` 为 4 和 4，`double` 为 8 和 8，任意指针为 8 和 8。

将这些规则应用于 `account.c` 中的结构体：

```c
struct account {
    char kind;
    int balance;
    short code;
    double rate;
    const char *label;
};
```

| 成员 | 大小 | 对齐 | 满足对齐的最小偏移 | 前置填充 |
|---|---|---|---|---|
| `kind` | 1 | 1 | 0 | 0 |
| `balance` | 4 | 4 | 4 | 3（字节 1 至 3） |
| `code` | 2 | 2 | 8 | 0 |
| `rate` | 8 | 8 | 16 | 6（字节 10 至 15） |
| `label` | 8 | 8 | 24 | 0 |

最后一个成员在 32 处结束。最严格的对齐要求是 8，而 32 本身就是 8 的倍数，因此总大小为 32 且没有尾部填充。32 字节中有 9 字节是填充，psABI 指出：“任何填充字节的内容都是未定义的”。

成员排列顺序决定了结构体大小。同样五个成员若按 `double, pointer, int, short, char` 排列，将填充偏移 0、8、16、20、22，并在 23 处结束，向上对齐到 24。`code/main.py` 中的 `sysv_layout()` 应用这三条规则并产出这两种结果。Python 的 `ctypes` 模块通过宿主编译器的约定应用相同规则，`ctypes.sizeof`、`ctypes.alignment` 以及每个字段的 `.offset` 对同一结构体同样给出 32、8 与 `0, 4, 8, 16, 24`。当你在本机编译并运行该 C 程序时，程序本身会打印出第三份一致的结果：

```text
sizeof 32 align 8
kind 0 balance 4 code 8 rate 16 label 24
sum 315 tag -3 projected 318.75 label_length 7
```

本地构建的目标架构是 arm64。Arm AAPCS64 在第 5.10.1 节中规定了相同的聚合类型规则，Apple 的 arm64 文档也保持这五个标量大小不变，因此两个目标平台上的数字完全一致。本课的 x86-64 目标文件使用 `-target x86_64-unknown-linux-gnu` 编译，以便第 33 课的 ELF 读取器和下文的 DWARF 读取器能够处理它们。

## 手工读取结构体的其余部分（Read the Rest of the Struct by Hand）

`bump` 只看到了一个字段。`account.c` 中的另外四个函数看到了其余部分，且每个函数都展示了一种不同的指令形式。以下所有地址均来自 `account-x86_64-O0-g.objdump.txt`。

`sum_balances` 对该结构体数组进行索引：

```text
      51: 48 8b 45 f8                  	movq	-0x8(%rbp), %rax
      55: 48 63 4d ec                  	movslq	-0x14(%rbp), %rcx
      59: 48 c1 e1 05                  	shlq	$0x5, %rcx
      5d: 48 01 c8                     	addq	%rcx, %rax
      60: 8b 40 04                     	movl	0x4(%rax), %eax
```

`%rax` 是 `list`，`%rcx` 是符号扩展为 64 位的 `i`，而 `shlq $0x5` 将其乘以 32。执行 `addq` 后，`%rax` 为 `list + 32 * i`，随后的加载指令读取元素 `i` 偏移 4 处的 4 个字节。这个移位次数是该目标文件中结构体大小唯一一次作为数字出现。包含这些指令的循环从 `0x49` 运行到 `0x72` 处的 `jmp 0x49`。

`tag` 读取两个较窄的字段：

```text
      8c: 0f be 00                     	movsbl	(%rax), %eax
      98: 0f bf 48 08                  	movswl	0x8(%rax), %ecx
```

`movsbl` 读取偏移 0 处的 1 个字节并进行符号扩展，因此偏移 0 处的字段是一个有符号 1 字节整数。`movswl` 读取偏移 8 处的 2 个字节并进行符号扩展，因此偏移 8 处的字段是一个有符号 2 字节整数。在 `-O1` 下，第一处访问变为 `cmpb $0x6c, (%rdi)`，这依然能证明偏移 0 处宽 1 字节，但无法说明其符号性。

`projected` 读取一个浮点数：

```text
      cc: f2 0f 2a 40 04               	cvtsi2sdl	0x4(%rax), %xmm0
      d5: f2 0f 59 40 10               	mulsd	0x10(%rax), %xmm0
```

`cvtsi2sdl` 将内存中的一个有符号 32 位整数转换为双精度浮点数，这进一步印证了偏移 4 处保存的是有符号 4 字节整数。`mulsd` 乘以来自内存的双精度浮点数，因此偏移 16 处保存的是一个 8 字节浮点值。

`label_length` 读取一个指针，然后解引用它：

```text
      f3: 48 8b 40 18                  	movq	0x18(%rax), %rax
      f7: 48 63 4d f4                  	movslq	-0xc(%rbp), %rcx
      fb: 80 3c 08 00                  	cmpb	$0x0, (%rax,%rcx)
```

`movq` 读取偏移 24 处的 8 个字节。单看这条指令，它可能是 8 字节整数，也可能是指针。但 `cmpb` 将加载出的值用作内存操作数的基址。被当作地址使用的值就是指针。`cmpb` 从该地址加索引 `%rcx` 处读取 1 字节，而在 `-O1` 下该指针会在循环内部通过 `leaq 0x1(%rcx), %rcx` 递增，因此所指向的元素间隔为 1 字节。

把这五个函数合起来，该结构体为 `{ i8 at 0, i32 at 4, i16 at 8, f64 at 16, pointer at 24 }`，步幅为 32。字节 1 至 3 和 10 至 15 的空隙正好与 psABI 规则预测的填充字节吻合。指令没有告诉我们的是：成员名称、label 是 `const char *`、偏移 0 处有符号字节的声明类型在源码中拼写为 `char`，以及这五个函数接收的是同一个类型。最后一条结论来自 `main`，它将同一个栈帧对象传给了这五个函数。在 `-O0` 下，调用点清楚地暴露了这一点：`leaq -0x70(%rbp), %rdi`，随后在 `callq bump` 之前执行 `addq $0x20, %rdi`，在 `callq tag` 之前执行 `addq $0x40, %rdi`。偏移量 0、`0x20` 和 `0x40` 正是同一个数组的三个元素，而填充它的 `0x60` 字节 `memcpy` 恰好是 96 字节，即三个大小为 32 的元素。

## 分析通道（The Pass）

`code/main.py` 中的 `trace_function()` 按地址顺序遍历单个函数的指令，并维护一个小型抽象状态。保存值的容器（holder）可以是 64 位寄存器，也可以是诸如 `-0x8(%rbp)` 的栈帧槽位。每个容器保存三种值之一：`Pointer` 由基根（root）、常量偏移量与一组步幅（strides）构成，其中步幅记录曾被加上过某个未知倍数的字节数；`Index` 是未知数值的整数，且为某一比例因子的倍数；其余一切视作未知（nothing）。

初始状态为：六个 System V 参数寄存器分别持有 `Pointer("param0", 0)` 到 `Pointer("param5", 0)`。随后每条指令应用一条规则：

- 64 位寄存器与栈帧槽位之间的 `movq` 会复制该值。向寄存器写入 32 位或更窄的值会将其变为比例因子为 1 的 `Index`。
- 基址为指针的 `leaq` 会生成一个加上了该位移的新指针；若带有索引寄存器，还会将 `scale * index_scale` 加入步幅集合。基址为 `%rbp` 或 `%rsp` 的 `leaq` 会命名一个栈帧对象，这正是 `main` 传递 `rows` 的方式。
- 对 `Index` 执行 `shlq $n` 会将其比例因子乘以 `2^n`，`imulq $k` 则乘以 `k`。
- 指针与索引相加的 `addq` 会保留该指针，并将索引的比例因子加入步幅集合。对指针执行 `addq $k` 会移动其偏移量，同时被记录为该寄存器的一次增量操作。
- 函数调用会使所有调用者保存寄存器（caller-saved register）变为未知，同时把持有指针的参数寄存器记录为一个调用点（call site）。
- 任何基址寄存器持有指针的内存操作数，都会成为一条带有指针基根与偏移量、助记符对应的位宽与种类以及存储标志的 `Access` 记录。

位宽与种类完全来自助记符本身。`access_width()` 将 `b`、`w`、`l`、`q` 后缀分别映射为 1、2、4、8 字节；将 `movsbl` 与 `movswl` 映射为有符号窄加载；将 `movzbl` 映射为无符号加载；将 `sd` 与 `ss` 标量 SSE 指令映射为 8 字节与 4 字节浮点数；将 `cvtsi2sdl` 映射为有符号 4 字节整数源；将 16 字节的 `movaps` 族指令映射为向量。`leaq` 与各种 `nop` 形式不算作内存访问。

```python
if memory.base in FRAME_REGISTERS:
    return Pointer(f"frame({memory.base}{format_signed(memory.displacement) if memory.displacement else ''})", 0)
base = env.get(memory.base)
if not isinstance(base, Pointer):
    return Unknown
strides = set(base.strides)
if memory.index is not None:
    index_value = env.get(memory.index)
    strides.add((index_value.scale if isinstance(index_value, Index) else 1) * memory.scale)
return Pointer(base.root, base.offset + memory.displacement, frozenset(strides), base.origin)
```

通过指针加载 8 字节会产生一个新指针，其基根以来源字段命名，例如 `param0->0x18`。当该值后续被用作内存基址，或通过 `leaq` 递增时，它所来自的字段就会被标记为已证明的指针。正是这条规则，将偏移 24 处从“8 字节”转变为“指针”。

### 四种步幅证据（Four Kinds of Stride Evidence）

`infer_layout()` 合并所有见证函数的内存访问记录，并从四个来源收集步幅，同时记录产生它的指令。

| 种类 | 来源 | 体现它的构建 |
|---|---|---|
| `scale` | 比例因子大于 1 的 `Index` 传给指针，来自 `shlq $0x5` 或 `imulq` | `-O0`，位于 `0x59` 的 `shlq $0x5, %rcx` |
| `loop-step` | 包含该访问的循环内对基址或索引寄存器的 64 位增量 | `-O1`，位于 `0x24` 的 `addq $0x20, %rdx` |
| `offset-delta` | 同一循环内通过同一基址寄存器、间隔恒定的等宽访问 | `-O2`，间隔 32 字节的八次加载 |
| `call-site` | 同一个栈帧对象传给各见证函数时的偏移量 | `-O0`，`main` 传入 `rows`、`rows+0x20`、`rows+0x40` |

循环被定义为向后跳转的 `jmp` 或条件分支，只有当循环范围同时包含增量指令与访问指令时，该增量才会被计入。这条规则排除了 `-O0` 中用于递增 `i` 的 `addl $0x1, %eax`，因为它既是一条 32 位加法，而且访问也并未经过 `%eax`。最终步幅是所有已发现数值的最大公约数。只要步幅至少不小于最后一个字段的结束位置，结构体大小就等于该步幅。

### -O2 下的向量化循环（The Vectorised Loop at -O2）

在 `-O2` 下，clang 对 `sum_balances` 进行了向量化。从 `0x50` 到 `0xaa` 的循环体每次迭代读取八个元素：

```text
      3b: 48 8d 87 e4 00 00 00         	leaq	0xe4(%rdi), %rax
      50: 66 0f 6e 50 80               	movd	-0x80(%rax), %xmm2
      55: 66 0f 6e 98 60 ff ff ff      	movd	-0xa0(%rax), %xmm3
      61: 66 0f 6e 90 40 ff ff ff      	movd	-0xc0(%rax), %xmm2
      69: 66 0f 6e a0 20 ff ff ff      	movd	-0xe0(%rax), %xmm4
      7d: 66 0f 6e 10                  	movd	(%rax), %xmm2
      81: 66 0f 6e 58 e0               	movd	-0x20(%rax), %xmm3
      8a: 66 0f 6e 50 c0               	movd	-0x40(%rax), %xmm2
      8f: 66 0f 6e 60 a0               	movd	-0x60(%rax), %xmm4
      a0: 48 05 00 01 00 00            	addq	$0x100, %rax
      aa: 75 a4                        	jne	0x50 <sum_balances+0x40>
```

`%rax` 从 `list + 0xe4` 开始。这八个位移将加载位置放在相对于 `list` 的偏移 `0x04, 0x24, 0x44, 0x64, 0x84, 0xa4, 0xc4, 0xe4` 处，即 `4, 36, 68, 100, 132, 164, 196, 228`。每次增量为 `0x100`，也就是 256。如果一个分析通道见偏移就记字段，它会报出八个字段以及一个至少 232 字节的结构体。反汇编清单没错，但结论错了。

`fold_unrolled()` 应用一条规则：在同一个循环内，取出通过同一基址寄存器的所有等宽访问。它们的偏移彼此相隔 `d`（此处为 32）。如果循环步长为 `k * d`，且恰好存在 `k` 个互异的偏移，那么该循环被展开了 `k` 次，每次访问实际上都是偏移 `(offset - lowest) mod d` 处的同一个元素访问。此处 `256 = 8 * 32` 且共有八个偏移，因此全部八次加载折叠回偏移 4，步幅证据同时记录下 `offset-delta 32`、`unrolled 32` 和 `loop-step 256`。位于 `0xe0` 的标量收尾循环通过 `shlq $0x5, %rdx` 增加了 `scale 32`，通过 `addq $0x20, %rdx` 增加了 `loop-step 32`。全部五个数值的最大公约数是 32。

交互图表中提供了一个关闭折叠的按钮。关闭后，`-O2` 构建会显示出字节 32 之后的七个字段，且无法确定大小。这正是只看位移而忽视循环上下文的读取器会看到的图景。

## 从字节读取 DWARF 5（DWARF 5 From the Bytes）

带 `-g` 编译的 `account.c` 目标文件包含八个调试节。`.debug_info` 为 493 字节，`.debug_abbrev` 为 179 字节，`.debug_str` 为 230 字节，`.debug_str_offsets` 为 124 字节，`.debug_addr` 为 112 字节，`.debug_line` 为 312 字节，`.debug_line_str` 为 12 字节，`.debug_frame` 为 264 字节。DWARF 5 标准的引言部分将 `.debug_str_offsets`、`.debug_addr` 和 `.debug_line_str` 列为第 5 版新增的节。`code/main.py` 中的读取器需要前五个节。

### 编译单元头（The Unit Header）

DWARF 5 标准第 7.5.1.1 节给出了完整的编译单元头字段：`unit_length`、`version`、`unit_type`、`address_size` 和 `debug_abbrev_offset`。`.debug_info` 的前十二个字节如下：

```text
e9 01 00 00   unit_length = 0x1e9 = 489
05 00         version = 5
01            unit_type = DW_UT_compile
08            address_size = 8
00 00 00 00   debug_abbrev_offset = 0
```

`unit_type` 字节是第 5 版新增的，标准在同一节中对此做了说明。长度统计的是其自身之后的字节数，因此下一个单元将从 `4 + 489 = 493`（即本节末尾）开始。`llvm-dwarfdump --debug-info` 在其 `Compile Unit:` 行上打印完全相同的五个值，第一个测试会解析该行并与之比对。

### 缩写表（Abbreviations）

第 2.1 节指出，每个调试信息条目（DIE）“由一个标识标签和一系列属性组成”。条目自身仅存储一个缩写编号（abbreviation code）。该编号在 `.debug_abbrev`（第 7.5.3 节）中选中一条声明，说明标签名称、后续是否有子条目，并列出每个属性及其形式（form）。该目标文件共有 14 条声明，其中两条与本节最相关：

```text
[12] DW_TAG_structure_type  DW_CHILDREN_yes
     DW_AT_name              DW_FORM_strx1
     DW_AT_byte_size         DW_FORM_data1
     DW_AT_decl_file         DW_FORM_data1
     DW_AT_decl_line         DW_FORM_data1
[13] DW_TAG_member           DW_CHILDREN_no
     DW_AT_name              DW_FORM_strx1
     DW_AT_type              DW_FORM_ref4
     DW_AT_decl_file         DW_FORM_data1
     DW_AT_decl_line         DW_FORM_data1
     DW_AT_data_member_location  DW_FORM_data1
```

`parse_abbreviations()` 依次读取 ULEB128 编码的编号、ULEB128 编码的标签、一个子条目标志字节，然后不断读取属性与形式对，直到遇到 `0, 0` 结束。第 7.5.6 节给出了各种形式的编码：`data1` 为 1 字节，`ref4` 为相对于当前编译单元的 4 字节偏移量，`strx1` 为进入字符串偏移表的 1 字节索引，`sec_offset` 与 `data4` 为 4 字节，`addrx` 为进入地址表的 ULEB128 索引，`exprloc` 为一个 ULEB128 长度后跟对应字节数，而 `flag_present` 不占用任何字节。

### 手工解码 balance 成员（Decode the balance Member by Hand）

`account` 的结构体条目从偏移 `0x195` 开始，字节为 `0c 15 20 00 03`。缩写编号为 12，即结构体。`DW_AT_name` 是字符串索引 `0x15`，`DW_AT_byte_size` 是 `0x20` = 32，`DW_AT_decl_file` 为 0，`DW_AT_decl_line` 为 3，正是源码中 `struct account {` 所在的行号。

第二个成员条目从 `0x1a3` 开始，字节为 `0d 10 88 01 00 00 00 05 04`：

1. `0d` 是缩写编号 13，即一个成员。
2. `10` 是 `strx1` 形式的 `DW_AT_name`：字符串索引 16。
3. `88 01 00 00` 是 `ref4` 形式的 `DW_AT_type`：相对于单元起点的偏移 `0x188`，即名为 `int` 的 `DW_TAG_base_type` 条目。
4. `00` 是 `DW_AT_decl_file`，`05` 是 `DW_AT_decl_line`：即 `account.c` 的第 5 行。
5. `04` 是 `DW_AT_data_member_location`：偏移量 4。

第 5.7.6 节指出，成员条目“可以拥有 DW_AT_data_member_location 属性或 DW_AT_data_bit_offset 属性”，并且当它是整数常量时，“表示从包含它的实体起点算起的字节偏移量”。这个字节与 `addl 0x4(%rax), %ecx` 中的位移完全一致，`compare_layouts()` 正是负责将这两者并排对比的函数。

### 字符串与地址需经由两张表（Strings and Addresses Go Through Two Tables）

字符串索引 16 并不是直接进入 `.debug_str` 的偏移量。读取器从单元条目中取出 `DW_AT_str_offsets_base`（这里为 8），然后读取 `.debug_str_offsets` 中 `8 + 4 * 16` 处的 4 字节条目。该条目保存的才是 `"balance"` 在 `.debug_str` 中的偏移量。同样的间接寻址也适用于地址。`sum_balances` 的条目以字节 `07 07` 开头：缩写编号 7（子程序），接着是 `addrx` 索引为 7 的 `DW_AT_low_pc`。`.debug_addr` 中 `8 + 8 * 7` 处的 8 字节条目为 `0x30`，即该函数在 `.text` 中的地址。这张表的前六个条目分别是六个字符串字面量的地址。

在可重定位目标文件中，这两张表在磁盘上都不保存最终值。`.debug_str_offsets` 中的每个条目在文件中都是零，而 `.rela.debug_str_offsets` 中保存着 29 条指向 `.debug_str` 的 `R_X86_64_32` 重定位记录，真正的偏移量放在加数（addend）中。`.debug_addr` 带有 13 条指向 `.text` 和 `.rodata.str1.1` 的 `R_X86_64_64` 重定位记录。`.debug_info` 自身也有四条重定位记录：缩写偏移量、指向 `.debug_str_offsets+0x8` 的 `DW_AT_str_offsets_base`、`DW_AT_stmt_list` 以及指向 `.debug_addr+0x8` 的 `DW_AT_addr_base`。`ElfObject.relocated()` 在读取器解析某个节之前，先对 32 位和 64 位重定位类型应用 `S + A`。在目标文件中节符号的值为 0，因此字段会直接写入加数。`llvm-dwarfdump` 执行同样的解析流程，这也是为什么它的输出能展示出全部已解析的名称与地址。

### 类型、函数与位置（Types, Functions, and Locations）

`DwarfInfo.type_name()` 沿着 `DW_AT_type` 引用链追踪。`label` 成员指向一个 `DW_TAG_pointer_type`，它又指向一个 `DW_TAG_const_type`，再指向 `char` 基本类型，因此组合出的名称为 `const char *`。`type_size()` 对基本类型和结构体返回 `DW_AT_byte_size`，对指针返回 8，对数组返回元素数量乘以元素大小。`type_kind()` 将基本类型的 `DW_AT_encoding` 归约为带符号的 `int` 或 `float`，将指针类型归约为 `pointer`，这就是对比所用的词汇表。

`DwarfInfo.functions()` 读取六个 `DW_TAG_subprogram` 条目。`bump` 的地址范围从 `0x0` 到 `0x21`，即 `DW_AT_low_pc` 加上 `DW_AT_high_pc` 的长度。它的栈帧基址为 `DW_OP_reg6 RBP`，其参数 `a` 的位置表达式为 `91 78`：带 SLEB128 值 `0x78`（即 -8）的 `DW_OP_fbreg`。这就是反汇编清单在地址 `0x4` 处把 `%rdi` 存入的栈帧槽位 `-0x8(%rbp)`。调试信息与机器指令从两侧共同描述了同一个槽位。

## 对比两种布局（Compare the Two Layouts）

`compare_layouts()` 遍历 DWARF 成员，并在相同偏移处寻找推断出的字段。没有对应字段的成员标记为 `no-evidence`；大小不同的字段标记为 `size-mismatch`；字段本身存在但从未被解引用过的指针成员标记为 `pointer-unproven`；种类不一致（例如指令使用整数运算而 DWARF 为浮点）标记为 `kind-mismatch`；起始于某个成员内部或填充区间内的推断字段标记为 `unexpected`。总大小的对比则是将步幅与 `DW_AT_byte_size` 进行比较。

运行 `python3 code/main.py` 得到的三种构建结果如下：

| 构建 | 经由第一个参数的访问次数 | 字段数 | 步幅证据 | 匹配成员数 | 大小 |
|---|---|---|---|---|---|
| `-O0` | 11 | 5 | `scale 32`, `call-site 32`, `call-site 64` | 5 / 5 | 32，匹配 |
| `-O1` | 9 | 5 | `loop-step 32` | 5 / 5 | 32，匹配 |
| `-O2` | 17 | 折叠后 5 个，折叠前 12 个 | `offset-delta 32`, `unrolled 32`, `loop-step 256`, `scale 32`, `loop-step 32` | 5 / 5 | 32，匹配 |

在每次构建中，推断出的空隙均为字节 1 至 3 与 10 至 15，这恰好就是 DWARF 布局中的填充字节。每个推断出的字段都位于其自身大小的整数倍偏移上，符合 psABI 规则的要求，`natural_alignment_ok()` 会记录这一点。

如果逐个把函数加入分析，图像会发生变化。仅分析 `bump` 时，布局只有偏移 4 处的一个字段，总大小未知，下界为 8。`sum_balances` 补充了步幅。`tag` 补充了偏移 0 和 8。`projected` 补充了 16 处的浮点数。`label_length` 补充了 24 处的指针并证明它是指针。`main` 在 `-O0` 下补充了调用点信息，而在 `-O1` 和 `-O2` 下没有任何补充，因为编译器内联了每一次调用。交互图表会按这一顺序逐步演示每种构建。

仍有三类信息无法触及：指令里没有成员名称；指令里没有 `const` 限定符；`label` 所指类型从字符串循环里的 `leaq 0x1(%rcx), %rcx` 只能看出“元素间隔 1 字节”，这与 `char`、`unsigned char` 和 `_Bool` 都相容。在 `-O1` 下，偏移 0 处字节的符号性也是未知的，因为 `cmpb $0x6c, (%rdi)` 只比较而不做扩展。分析通道在此报出 `int8`，而在 `-O0` 下因存在带符号扩展的 `movsbl` 而报出 `i8`。这些正是第 35 课记录为未知项的事实。

## C++ 对象（C++ Objects）

`shapes.cpp` 定义了带有虚析构函数、纯虚函数 `area()` 和虚函数 `name()` 的 `Shape`，以及继承自 `Shape` 并增加了两个 `int` 成员的 `Rect`。Itanium C++ ABI 规定了 clang 在 x86-64 Linux 上如何布局这些对象。

### 修饰名（Mangled Names）

该 ABI 第 5.1.2 节规定：“通过在名称编码前加上 `_Z` 来对名称进行修饰。”该目标文件中有 19 个此类符号。`_ZNK4Rect4areaEv` 可读作：`_Z` 前缀，`N` 表示嵌套名称，`K` 表示 const 成员函数，`4Rect` 与 `4area` 是带长度前缀的源码名称，`E` 结束嵌套名称，`v` 表示空参数列表。`llvm-cxxfilt` 会将其打印为 `Rect::area() const`。`_Z8describeRK5Shapei` 为 `describe(Shape const&, int)`：`R` 是引用，`K` 是 const，`5Shape` 是类名，`i` 是 `int`。第 5.1.4 节中的特殊名称包括虚函数表 `_ZTV`、类型信息 `_ZTI` 以及类型信息名称字符串 `_ZTS`。构造函数与析构函数分别使用 `C1`、`C2`、`D0`、`D1` 和 `D2`，因此 `_ZN4RectD0Ev` 与 `_ZN4RectD2Ev` 都会打印为 `Rect::~Rect()`：删除析构函数与基类对象析构函数共用同一源码名称。

`code/main.py` 中的 `Demangler` 覆盖了这一子集，以及第 5.1.5.2 节的内建类型码和第 5.1.10 节的 `S_` 替换规则。测试会在全部 19 个名称上运行它，并与预先采集的 `llvm-cxxfilt --no-strip-underscore` 输出进行比对。在 macOS 上该标志至关重要，因为工具默认会剥离一个前导下划线，从而无法识别 `Z8describe...`。

### 从重定位记录读取虚函数表（The Vtable From Its Relocations）

ABI 第 2.5.2 节按顺序列出了虚函数表的组成部分：虚调用偏移量（virtual call offsets）、虚基类偏移量（virtual base offsets）、到对象顶部的偏移量（offset to top）、typeinfo 指针，以及随后的各虚函数指针。对象虚指针（vptr）所保存的地址点（address point），即第一个函数指针的地址（第 2.6.2 节）。`Rect` 没有虚基类，因此它的表只包含到顶部偏移量、typeinfo 和函数指针。

符号 `_ZTV4Rect` 占 0x30 字节，即六个 8 字节槽位。在目标文件中，这些字节全为零，实际内容保存在 `.rela.data.rel.ro._ZTV4Rect` 中：

```text
0000000000000008 R_X86_64_64              _ZTI4Rect
0000000000000010 R_X86_64_64              _ZN4RectD2Ev
0000000000000018 R_X86_64_64              _ZN4RectD0Ev
0000000000000020 R_X86_64_64              _ZNK4Rect4areaEv
0000000000000028 R_X86_64_64              _ZNK4Rect4nameEv
```

槽位 0 保存到顶部偏移量，值为 0 且不需要重定位。槽位 1 是 typeinfo。地址点位于 `+16` 处。从地址点起，槽位 0 是完整对象析构函数，槽位 1 是删除析构函数，槽位 2 是 `area`，槽位 3 是 `name`。`read_vtable()` 读取符号大小、其范围内的重定位记录以及偏移 0 处的零值。`Shape` 的表结构相同，只是槽位 2 中放的是 `__cxa_pure_virtual`，即调用纯虚函数时会到达的运行时函数。

### 运行时类型信息（RTTI）

第 2.9.4 节将 `std::type_info` 描述为一个 vptr 后接指向修饰类型名的指针，并列出了它的派生类。`_ZTI4Rect` 拥有三条重定位记录：`_ZTVN10__cxxabiv120__si_class_type_infoE+0x10`、`_ZTS4Rect` 和 `_ZTI5Shape`。第一条是 `__si_class_type_info` 的虚函数表——ABI 用该类表示在偏移 0 处仅有一个公有非虚基类的类型，其中的 `+0x10` 正是该虚函数表的地址点。第二条指向字符串 `4Rect`，即修饰后的类型名，而 `type_info` 上的 `name()` 返回的正是这个字符串。第三条是基类信息。`_ZTI5Shape` 使用 `__class_type_info`，没有基类指针。`read_typeinfo()` 返回这三项事实。

### 虚函数调用（The Virtual Call）

`-O0` 下的 `describe` 发起了一次虚函数调用：

```text
       f: 48 8b 7d f8                  	movq	-0x8(%rbp), %rdi
      13: 48 8b 07                     	movq	(%rdi), %rax
      16: ff 50 10                     	callq	*0x10(%rax)
```

第一条 `movq` 加载对象指针。第二条读取对象偏移 0 处的 8 个字节，这就是 vptr，因为 ABI 会将它放在带虚函数类的最开头。`callq` 跳转到 vptr 之后偏移 `0x10` 处，`0x10 / 8` 即为槽位 2。`find_virtual_calls()` 匹配该模式并报告两个候选目标：来自 `_ZTV4Rect` 的 `Rect::area() const` 和来自 `_ZTV5Shape` 的 `__cxa_pure_virtual`。具体运行哪一个取决于传入的对象，这正是间接调用的本质。

DWARF 记录了相同的槽位号。两个类中 `area` 的 `DW_TAG_subprogram` 条目都带有 `DW_AT_vtable_elem_location (DW_OP_constu 0x2)`，`name` 带有槽位 3，而析构函数带有槽位 0。`Rect` 是一个 16 字节的 `DW_TAG_structure_type`，在偏移 0 处有一个代表 `Shape` 的 `DW_TAG_inheritance` 条目，并在偏移 8 和 12 处拥有成员 `w` 和 `h`。`Shape` 为 8 字节，含有一个人工合成成员 `_vptr$Shape`。两条独立的推导路径——重定位表与调试条目——都为 `area` 给出了槽位 2。

在 `-O1` 下，该目标文件完全没有虚函数表。`main` 在局部栈上构造了 `Rect`，因此编译器在编译期解析了 `r.name()` 和 `describe(r, 2)` 并将其内联。没有任何地方取虚函数表的地址，于是虚函数表未被发射。`describe` 中仍包含 `movq (%rdi), %rax` 和 `callq *0x10(%rax)`，因为它的参数可以是任意 `Shape`。单个目标文件缺少虚函数表只是该编译单元的事实，测试 `test_the_optimised_object_keeps_the_call_pattern_but_drops_the_vtables` 正是用来检验这两方面的。

Microsoft ABI 在上述每一项细节上都截然不同。修饰名以 `?` 开头并编码调用约定，例如以 C++ `__cdecl` 编译 `void test(void)` 会得到 `?test@@ZAXXZ`。RTTI 定位器作为 `_RTTICompleteObjectLocator` 位于 `vfptr[-1]`，vftable 的符号前缀为 `??_7`，定位器为 `??_R4`。微软自家文档也指出“不同编译器厂商之间没有统一的 C++ 命名标准”。本课的夹具文件仅使用 Itanium ABI。

## 各类工具如何呈现恢复出的类型（How the Tools Present Recovered Types）

下表中所有给出运行输出的行均在本机实测并保存在 `code/fixtures/tools/` 中。未在本机安装的工具行则依据其官方文档描述并如实注明。

| 工具 | 版本与许可证 | 类型存储位置 | 在本课夹具上的表现 |
|---|---|---|---|
| Ghidra | 12.1.4，2026-09-21，Apache-2.0 | Data Type Manager，包含内建、用户定义与派生类型；`.gdt` 归档；程序用到的类型会复制到其中 | 带 DWARF：`/DWARF/account.c/account size=32 align=8` 以及 `a->balance = by + a->balance;`。不带 DWARF：`*(int *)(param_1 + 4)` 与 `long param_1`、`tag(char *param_1)` 以及 `*(char **)(param_1 + 0x18)` |
| IDA Pro | 9.4，2026-07-13，商业软件；IDA Free 为非商业版且云端反编译器仅支持 x86 | Local Types 窗口、`.til` 类型库，将 DWARF 与 PDB 导入到 `dwarf` 或 `pdb` 文件夹 | 未安装，仅依据文档 |
| Binary Ninja | 6.0，2026-09-03，商业软件，提供 Free 版本 | 类型编辑、头文件导入导出、类型归档、来自 DWARF 和 PDB 的调试信息、类型库、平台类型 | 未安装，仅依据文档 |
| radare2 | 6.2.4，2026-10-05，LGPLv3 | `ts`、`tsc`、`afvd` | 启用 `bin.dbginfo=true` 时，在可重定位目标文件上运行 `ts` 和 `tsc account` 无输出；`pdf` 显示 `mov dword [rax + 4], ecx` 并附带 DWARF 源码行号注释 |
| rizin | 0.9.1，2026-06-29，LGPL 核心 | `ts`、`tsc`、`afvd` | `tsc account` 从 DWARF 打印出 `struct account { char kind; int balance; short code; double rate; const char *label; };`；不带 `-g` 的构建仅列出其自带的头文件类型 |
| lldb | lldb-1703.0.236.21 | `image lookup -t` | 从 ELF 目标文件打印 `byte-size = 32` 以及完整的 `compiler_type` 文本 |
| gdb | 本机未安装 | `ptype /o` 打印“结构体中字段的偏移与大小”并标出空洞 | 仅依据文档 |
| pyelftools | 0.33，公有领域 | 遍历 `.debug_info` 的 Python API | 一个 43 行脚本打印出相同的五个成员以及 `unit version 5` |
| llvm-dwarfdump | Apple LLVM 17.0.0 | `--debug-info`、`--debug-abbrev`、`--debug-str-offsets` | 所有读取器测试的参照标准（oracle） |

Ghidra 在无 DWARF 时的输出体现了同样的两条规则：它的反编译器为 `tag` 的参数赋予了 `char *`，因为该函数通过指针比较 1 个字节；为 `0x18` 处的字段赋予了 `char **`，因为 `label_length` 解引用了加载的值并逐字节比较。这正是本课分析通道所应用的两条规则：位宽来自指令，指针来自解引用。Ghidra 的反编译器文档指出，p-code varnode“未必关联有数据类型”，反编译器“最终会通过传播指派正式的数据类型”。“Infer constant pointers”选项则把同一传播规则推广到了常量上。Ghidra 12.1 在反编译器中新增了位域（bitfield）恢复，但本课夹具未涉及位域。

故事的另一半是手工补全类型表。Ghidra 的 Data Type Manager、IDA 的 Local Types、Binary Ninja 的类型归档以及 rizin 的 `td`，都允许你根据恢复出的布局录入结构体，然后看反编译器重新渲染输出。分析通道会告诉你应该录入什么，以及哪些字段仍属于猜测。

rea 6.5.0 配合其 Ghidra 提供方会以一条记录返回反编译器文本。Ghidra 行中的所有结论都适用于它，而这条记录虽然带着类型名称，却不附带得出它们的证据。对同一份反汇编清单运行 `python3 code/main.py infer`，就能补齐这些证据。

## 类型推断研究（Type Inference Research）

本课的分析通道只覆盖了类型推断系统中“约束生成”的那一半，且仅限于从单一参数可达的单个结构体。学术界在这一方向上走得更远。

- TIE（Lee、Avgerinos、Brumley，NDSS 2011）将类型重建形式化为二进制中间表示上的约束生成与求解，度量了保守性与精确度，并在 87 个 coreutils 程序上与商业反编译器进行了对比。
- Retypd（Noonan、Loginov、Cok，PLDI 2016）引入了子类型、多态与递归类型，报告称在指针 `const` 修饰符重建上取得了 98% 的召回率。GrammaTech 名下提供了其开源实现。
- OSPREY（Zhang 等，IEEE S&P 2021）将每个内存位置视为随机变量，推断最可能的类型。
- DIRTY（Chen 等，USENIX Security 2022）和 ReSym（Xie 等，CCS 2024）利用学习到的模型对反编译器输出做后处理，其中 ReSym 在完整结构体布局上报告了 72.9% 的精确率。
- RecStruct（Chen 等，USENIX Security 2026）不依赖反编译器，通过流不敏感符号执行与跨栈槽位的并查集恢复嵌套结构体。

栈上结构体正是本课通道首先略过的对象。在 `-O1` 下，`main` 将 `rows` 保存在栈上，内联后的代码读取 `0x24(%rsp)`、`0x40(%rsp)`、`0x48(%rsp)`、`0x30(%rsp)` 和 `0x38(%rsp)`。这些偏移量对 32 取模后分别是 4、0、8、16 和 24：正是同一个结构体，只是没有可用于播种的参数寄存器。实践实验会要求你把它恢复出来。

## 动手实现（Build It）

运行演示：

```bash
cd phases/13-tools-and-protocols/41-recovering-data-and-types
python3 code/main.py
npx tsx code/main.ts
```

输出是一份包含五个部分的 JSON 报告。`dwarf` 保存 `-O0` 目标文件的单元头、结构体与函数信息；`oracles` 保存 psABI 规则布局、`ctypes` 布局、DWARF 布局、本地运行结果及一个 `agree` 标志；`builds` 保存三个构建目标文件各自的访问记录、推断布局与对比结果；`cxx` 保存反修饰名称、两张虚函数表、两条 typeinfo 记录、虚函数调用及 DWARF 槽位；`tools` 列出已采集的工具输出。

预期输出结构如下：

```json
{
  "dwarf": {"unit": {"unitLength": 489, "version": 5, "unitType": "DW_UT_compile", "addressSize": 8, "abbrevOffset": 0}, "...": "..."},
  "oracles": {"agree": true, "psabiRules": {"size": 32, "align": 8, "...": "..."}, "...": "..."},
  "builds": {
    "O0": {"layout": {"stride": 32, "size": 32, "gaps": [1, 2, 3, 10, 11, 12, 13, 14, 15], "...": "..."}, "comparison": {"matches": 5, "members": 5, "...": "..."}},
    "O1": {"...": "..."},
    "O2": {"...": "..."}
  },
  "cxx": {"virtualCalls": [{"slot": 2, "candidates": {"Shape": "__cxa_pure_virtual", "Rect": "_ZNK4Rect4areaEv"}, "...": "..."}], "...": "..."}
}
```

按以下顺序阅读 `code/main.py`：

1. `ElfObject` 读取节、符号与重定位记录，`relocated()` 对调试节应用 `S + A`。
2. `parse_abbreviations()` 与 `DwarfInfo._parse_unit()` 读取单元头、缩写表与条目，然后经由两张表解析 `strx` 和 `addrx`。
3. `DwarfInfo.struct_layouts()` 与 `functions()` 将条目转化为 `StructLayout` 与 `FunctionInfo` 记录，配合 `type_name()`、`type_size()` 和 `type_kind()` 完成类型构建。
4. `parse_listing()`、`parse_memory()` 与 `access_width()` 解析 `llvm-objdump` 文本。
5. `trace_function()` 是抽象状态机，`fold_unrolled()` 与 `infer_layout()` 将访问记录转换为布局。
6. `compare_layouts()` 生成对比状态行，而 `sysv_layout()` 与 `ctypes_layout()` 提供另外两个参照标准。
7. `Demangler`、`read_vtable()`、`read_typeinfo()` 与 `find_virtual_calls()` 处理 C++ 目标文件。

另外还提供四条子命令：`python3 code/main.py dwarf FILE.o` 打印任意 DWARF 5 可重定位目标文件的结构体与函数；`python3 code/main.py infer LISTING.txt [FILE.o]` 在清单上运行分析通道，并在提供目标文件时与其 DWARF 进行比对；`python3 code/main.py demangle NAME...` 和 `python3 code/main.py vtable FILE.o` 覆盖 C++ 部分。

## 实际应用（Use It）

面对一个你自己构建的新目标文件时：

1. 采集该目标文件的 `llvm-objdump -d -r` 输出并保存在目标文件旁，分析通道直接读取这份文本。
2. 对清单运行 `python3 code/main.py infer`。首先查看 witnesses 行：它列出了所有将第一个参数用作内存基址的函数。如果缺少某个函数，说明其参数从未到达内存操作数，或者经过了一条本通道尚未跟踪的路径。
3. 逐个检查字段及其访问计数。只有一次访问意味着只有一个见证。将仅有一个见证的字段标记为推断得出（inferred）。
4. 查看步幅证据。`call-site` 或 `scale` 条目证据很强。若只有一条 `loop-step` 而无其他种类证据则较弱，因为展开后的循环会报告多个元素的步长。如果出现了 `unrolled`，务必手工核对折叠结果。
5. 若存在 `-g` 构建，运行对比并检查所有非 `match` 的行。`no-evidence` 行指出未被任何函数触及的成员；`unexpected` 行指出通道未能安放的访问。
6. 将布局作为结构体录入你的工具类型管理器，并记下哪些字段、名称和种类仍属于猜测。

始终把三个参照标准放在手边。一旦对于你亲手写出的布局，规则、`ctypes` 和 DWARF 三者之间出现分歧，就说明你遇到了紧缩结构体（packed struct）、位域，或是采用不同 ABI 规则的目标平台。

## 交互实验（Interactive Lab）

### 实验 A：解码成员条目（Lab A: decode the member entry）

在 `code` 目录中启动 Python：

```bash
cd phases/13-tools-and-protocols/41-recovering-data-and-types/code
python3 -q
```

运行以下代码：

```python
from main import *
elf = load_object("account-x86_64-O0-g.o")
dwarf = DwarfInfo(elf)
dwarf.header()
elf.section(".debug_info").data[0x1a3:0x1ac].hex(" ")
dwarf.dies[0x1a3].attributes
dwarf.type_name(dwarf.type_of(dwarf.dies[0x1a3]))
```

先参照缩写 13 在纸上解码这九个字节，再去查看字典结果。随后读取未重定位的原始节 `elf.section(".debug_str_offsets").data[8:16].hex()` 和重定位后的节 `elf.relocated(".debug_str_offsets")[8:16].hex()`，并解释两者的差异。

### 实验 B：追踪单个函数（Lab B: trace one function）

```python
listing = load_listing("account-x86_64-O0-g.objdump.txt")
trace = trace_function("label_length", listing["label_length"])
[(hex(a.address), a.root, a.offset, a.width, a.kind) for a in trace.accesses]
trace.pointer_uses
trace_function("sum_balances", listing["sum_balances"]).loops
```

运行前先写下哪一条访问证明偏移 24 是指针。随后在 `-O1` 清单上运行同样的代码，并在 `trace.increments` 中找到 `leaq 0x1(%rcx), %rcx`。

### 实验 C：折叠向量化循环（Lab C: fold the vectorised loop）

```python
o2 = load_listing("account-x86_64-O2-g.objdump.txt")
trace = trace_function("sum_balances", o2["sum_balances"])
sorted({a.offset for a in trace.accesses})
folded, evidence = fold_unrolled(trace, trace.accesses)
sorted({a.offset for a in folded}), [(e.kind, e.value, e.text) for e in evidence]
```

然后运行 `analyze_build("O2", fold=False)["comparison"]` 并数出其中的 `unexpected` 行数。修改折叠规则，要求循环步长必须恰好为 `k * d` 且 `k` 至少为 2，确认仅有一次访问且步长为 32 的 `-O1` 循环不会被改动。

### 实验 D：虚函数表与修饰名（Lab D: the vtable and the names）

```python
shapes = load_object("shapes-x86_64-O0-g.o")
read_vtable(shapes, "_ZTV4Rect")
read_typeinfo(shapes, "_ZTI4Rect")
demangle("_ZNK4Rect4areaEv"), demangle("_Z8describeRK5Shapei")
find_virtual_calls(load_listing("shapes-x86_64-O0-g.objdump.txt"), [read_vtable(shapes, "_ZTV5Shape"), read_vtable(shapes, "_ZTV4Rect")])
```

先在纸上根据 `callq *0x10(%rax)` 计算出槽位号，再与 `DwarfInfo(shapes).struct("Rect").virtual_methods` 核对。接着加载 `shapes-x86_64-O1-g.o` 并尝试对其调用 `read_vtable`，阅读抛出的 `ElfError` 并解释为何该符号缺失。

## 实践实验（Practice Lab）

在 `-O1` 下的 `main` 中恢复栈上结构体。

要求：

- 扩展 `trace_function()`，使一段栈帧槽位区域可以作为基根。用将 96 字节 `rows` 初始化器从 `.data.rel.ro` 写入 `0x0(%rsp)` 至 `0x5f(%rsp)` 的 `movaps` 存储指令为其播种。
- 将内联访问 `0x24(%rsp)`、`0x40(%rsp)`、`0x48(%rsp)`、`0x30(%rsp)` 和 `0x38(%rsp)` 归因到该基根，并报告它们对候选步幅取模后的偏移量。
- 从位于 `0x120` 至 `0x12c` 的循环推导出步幅 32——在该循环中 `%r14` 从 4 开始每次递增 `0x20` 直至 `0x64`——并说明循环上界 `0x64` 正是三个元素加上字段偏移量。
- 将结果与 DWARF 布局对比，达成五个成员全部匹配，并记录哪些类型种类仍未得到证明。
- 添加一个测试：当把栈帧基根错误归因给参数时，该测试应当失败。

完成标准是：对 `-O1` 清单运行 `python3 code/main.py infer` 会列出带有栈帧基根的 `main` 作为见证函数，且仅凭 `main` 即可在对比中得到五个全部匹配的结果。

## 课程交付物（Lesson Artifact）

本课包含 `outputs/skill-recovering-data-and-types.md`。用它将反汇编清单和可选的调试构建转化为逐字段附带证据的结构体布局、附带来源的步幅、与 DWARF 的对比报告以及仍未知项的清单。它要求输出访问记录表、步幅证据、折叠检查结果、调试存在时的 DWARF 参照结果，以及对指令无法提供的名称与限定符的声明。

## 验证方法（Verify It）

运行演示与确定性测试套件：

```bash
cd phases/13-tools-and-protocols/41-recovering-data-and-types
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover -s code/tests -v
```

验证应当证明：

- 编译单元头、14 条缩写声明以及五个成员偏移量与 `llvm-dwarfdump` 一致
- 名称经由重定位后的 `.debug_str_offsets` 表获取，且编译单元的 `str_offsets_base` 和 `addr_base` 为 8
- 六个函数携带转储中所示的地址范围、`DW_OP_reg6 RBP` 与 `DW_OP_fbreg` 位置信息，且其低地址等于清单中的函数起始地址
- 缺少 `.debug_info` 的目标文件会抛出异常，且 LEB128 解码器能将 `0x78` 正确解码为 -8
- `pyelftools` 和 `lldb` 打印的布局与本课读取器一致
- psABI 规则、`ctypes`、DWARF 以及本地运行均给出偏移量 `0, 4, 8, 16, 24` 与大小 32，且重排后的结构体为 24 字节
- 清单解析器在 `bump` 中读取 13 条指令，将 `R_X86_64_PLT32 bump-0x4` 附着到 `0x194` 处的调用，并识别出 `0x72` 处的向后跳转
- 从 AT&T 汇编文本与助记符中解码内存操作数、位宽、类型种类与符号性
- `-O0` 下的 `bump` 从栈帧槽位读回指针，并在偏移 4 处执行三次访问
- 步幅在 `-O0` 下来自 `shlq $0x5`，在 `-O1` 下来自 `addq $0x20, %rdx`，在 `-O2` 下来自按步长 256 折叠后的八次加载
- `label_length` 通过解引用证明了偏移 24 处的指针
- `main` 在 `-O0` 下按偏移 0、`0x20` 和 `0x40` 传递同一个栈帧对象，而在 `-O1` 下除 `printf` 外不调用任何函数
- 所有构建都在大小 32 上匹配五个成员中的全部五个，且空隙与 DWARF 填充一致
- 关闭折叠后，`-O2` 构建会报出字节 32 之后的七个字段且无大小
- 反修饰器能复现全部 19 条 `llvm-cxxfilt` 字符串
- 两张虚函数表、两条 typeinfo 记录以及 `0x16` 处的虚函数调用均解析到槽位 2，且与 DWARF 一致
- `-O1` 的 C++ 目标文件保留了调用模式，但没有虚函数表
- Ghidra、rizin 和 radare2 的采集输出在有 DWARF 时展示结构体，在无 DWARF 时展示原始偏移量
- 交互式图表嵌入了与分析结果完全一致的数据

## 生产环境故障模式（Production Failure Modes）

| 故障 | 弱工具报告的结果 | 分析必须证明的结论 |
|---|---|---|
| 展开的循环 | 相隔 32 字节的八个字段及 232 字节的结构体 | 循环步长 256 等于偏移差 32 的 8 倍，因此只是偏移 4 处的一个字段 |
| 从单次增量读取步幅 | 从 `addq $0x100` 得出 `sizeof` 为 256 | 取所有步幅来源的最大公约数，结合标量尾部循环的 `addq $0x20` |
| 将 8 字节字段直接判为指针 | 偏移 24 处为 `void *` | 必须有后续访问将加载值用作基址，否则种类保持为 `int64` |
| 将指针误判为整数 | 偏移 24 处为 `long` | `0xfb` 处的解引用，记录为指针证据 |
| 窄字节比较 | 带符号的 `char` | `cmpb` 不携带符号信息；只有 `movsbl` 或 `movzbl` 才携带 |
| 假定五个函数共用同一类型 | 没有任何别名证据的单个结构体 | `main` 中传递同一个栈帧对象的调用点，或分析师的显式断言 |
| 按索引直接读取 `.debug_str` | 来自可重定位目标文件的乱码名称 | 使用 `str_offsets_base` 加上重定位后的 `.debug_str_offsets` 条目 |
| 将地址索引当作数值读取 | 每个函数的 `low_pc` 都是 0 | 经由重定位后的 `.debug_addr` 表解析 `addrx` |
| DWARF 4 目标文件 | 错误解析单元头的读取器 | 检查第二个头字段的版本号；第 4 版没有 `unit_type` 字节 |
| 缺失虚函数表 | “该类没有虚函数” | `-O1` 目标文件内联了所有调用；`-O0` 目标文件包含该表及其重定位记录 |
| 从错误的基址读取虚表槽位 | 偏差两位的槽位编号 | 地址点位于符号起始处之后 16 字节，排在到顶部偏移量和 typeinfo 之后 |
| 前导下划线被剥离的修饰名 | `Z8describeRK5Shapei` 原样遗留 | 在 macOS 上传入 `--no-strip-underscore`，或让反修饰器检查 `_Z` |
| 直接套用某个工具猜测的结构体类型 | 把 `char *param_1` 当成确定字段类型 | 将位宽与解引用写为证据，把名称标为猜测 |

## 操作准则（Operational Rule）

从访问指令恢复字段，从循环恢复步幅，并为每条结论附上对应的指令证据。在信任超过步幅的偏移量之前，先折叠展开循环。通过缩写表和重定位后的表读取 DWARF，绝不直接拿索引去读字符串节。逐字段对比，并将每个缺少证据的成员、未证明的指针和字段名称记为未知。在 C++ 对象中，从重定位记录读取虚函数表，从调用指令读取槽位，再用 DWARF 验证你读出的槽位。

## 延伸阅读（Further Reading）

- [System V 应用程序二进制接口：AMD64 架构处理器增补规范，第 3.1.2 节（数据表示）](https://gitlab.com/x86-psABIs/x86-64-ABI)
- [Arm 64 位架构过程调用标准（AAPCS64），第 5.10 节（复合类型）](https://github.com/ARM-software/abi-aa/blob/main/aapcs64/aapcs64.rst)
- [为 Apple 平台编写 ARM64 代码](https://developer.apple.com/documentation/xcode/writing-arm64-code-for-apple-platforms)
- [Intel 64 与 IA-32 架构软件开发人员手册第 1 卷，第 3.7.5 节（指定偏移量）](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- [DWARF 调试信息格式第 5 版，第 2.1、5.7.6、7.5.1.1、7.5.3、7.5.6 节](https://dwarfstd.org/doc/DWARF5.pdf)
- [Itanium C++ ABI，第 2.5 节（虚函数表布局）、2.9 节（运行时类型信息）、5.1 节（外部名称）](https://itanium-cxx-abi.github.io/cxx-abi/abi.html)
- [Microsoft Learn：修饰名（Decorated names）](https://learn.microsoft.com/en-us/cpp/build/reference/decorated-names?view=msvc-170) 与 [名称修饰（Name Decoration）](https://learn.microsoft.com/en-us/cpp/error-messages/tool-errors/name-decoration?view=msvc-170)
- [llvm-dwarfdump 命令指南](https://llvm.org/docs/CommandGuide/llvm-dwarfdump.html) 与 [llvm-cxxfilt 命令指南](https://llvm.org/docs/CommandGuide/llvm-cxxfilt.html)
- [Python ctypes：结构体布局、sizeof 与对齐](https://docs.python.org/3/library/ctypes.html)
- [Ghidra 数据类型管理器（Data Type Manager）](https://github.com/NationalSecurityAgency/ghidra/blob/master/Ghidra/Features/Base/src/main/help/help/topics/DataTypeManagerPlugin/data_type_manager_description.htm)、[反编译器概念（Decompiler Concepts）](https://github.com/NationalSecurityAgency/ghidra/blob/master/Ghidra/Features/Decompiler/src/main/help/help/topics/DecompilePlugin/DecompilerConcepts.html)、[反编译器选项（Decompiler Options）](https://github.com/NationalSecurityAgency/ghidra/blob/master/Ghidra/Features/Decompiler/src/main/help/help/topics/DecompilePlugin/DecompilerOptions.html) 与 [Ghidra 12.1.4 发布说明](https://github.com/NationalSecurityAgency/ghidra/releases/tag/Ghidra_12.1.4_build)
- [IDA 9.1 用户指南：Types](https://docs.hex-rays.com/9.1/user-guide/types)、[IDA 9.4 发布公告](https://hex-rays.com/blog/ida-9.4-release-a-new-dyld-shared-cache-swift-analysis-new-teams-add-on-and-more-) 与 [IDA Free](https://hex-rays.com/ida-free)
- [Binary Ninja 用户指南：Types](https://docs.binary.ninja/guide/types/) 与 [Binary Ninja 6.0 Krypton](https://binary.ninja/2026/09/03/binary-ninja-6.0-krypton.html)
- [radare2 6.2.4 发布说明](https://github.com/radareorg/radare2/releases/tag/6.2.4) 与 [rizin v0.9.1 发布说明](https://github.com/rizinorg/rizin/releases/tag/v0.9.1)
- [GDB 手册：检查符号表，ptype /o](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Symbols.html)
- [PyPI 上的 pyelftools](https://pypi.org/project/pyelftools/)
- [Lee、Avgerinos、Brumley，《TIE：二进制程序中基于原则的类型逆向工程》（NDSS 2011）](https://www.ndss-symposium.org/ndss2011/tie-principled-reverse-engineering-of-types-in-binary-programs/)
- [Noonan、Loginov、Cok，《面向机器码的多态类型推断》（PLDI 2016）](https://arxiv.org/abs/1603.05495) 与 [retypd 仓库](https://github.com/GrammaTech/retypd)
- [Zhang 等，《OSPREY：基于概率分析的去符号二进制变量与数据结构恢复》（IEEE S&P 2021）](https://ieeexplore.ieee.org/document/9519451/)
- [Chen 等，《利用学习到的变量名称与类型增强反编译器输出》（USENIX Security 2022）](https://www.usenix.org/conference/usenixsecurity22/presentation/chen-qibin)
- [Xie 等，《ReSym：借助大语言模型从去符号二进制中恢复变量与数据结构符号》（CCS 2024）](https://dl.acm.org/doi/10.1145/3658644.3670340)
- [Chen 等，《RecStruct》（USENIX Security 2026）](https://www.usenix.org/conference/usenixsecurity26/presentation/chen-yuxin)
