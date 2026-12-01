# 程序剖析：从零编写 ELF 读取器（Program Anatomy: An ELF Reader From Scratch）

> 编译后的程序是一组相互指向的表格。自己动手编写读取器，才能得到逐字节可核验的输出。

**Type:** Build
**Languages:** Python（标准库）、TypeScript、C（仅夹具）
**Prerequisites:** 阶段 0 · 01（开发环境，需安装 clang）、Python 3.10 或更高版本、十六进制算术
**Time:** 约 120 分钟

## 学习目标（Learning Objectives）

- 陈述本系列所有目标的授权规则，以及 17 U.S.C. 1201(f) 的四项限制条件。
- 使用 `struct.unpack` 读取 ELF 文件头、节头表（Section Header Table）以及两个字符串表。
- 按照 gABI 和 x86-64 psABI 中的名称解码 `.symtab` 条目与 `.rela` 重定位记录。
- 返回指定函数的精确字节序列，并将文件中的每一个偏移量映射到其所属结构。
- 读取程序头表（Program Header Table），并通过 `PT_LOAD` 将虚拟地址映射为文件偏移量。
- 读取 Mach-O 目标文件的加载命令（Load Commands），并指出每一条所对应的 ELF 概念。

## 开始之前：授权与法律（Before You Start: Authorization and the Law）

第 32 至 36 课中的所有分析目标，都是你自己编写并编译的程序。源码位于 `code/fixtures/ledger.c`，包含四个简短的 C 函数。你拥有源码、编译器命令以及生成的目标文件。其中没有需要阅读的许可证，没有需要绕过的保护机制，也不涉及打开任何第三方代码。本系列课程从不涉及软件保护、许可证校验或非你所有的程序。

制定这条规则，是因为法律将反汇编视为复制行为。在 *Sega Enterprises Ltd. v. Accolade, Inc.*，977 F.2d 1510（第九巡回上诉法院，1992 年）一案中，法院裁定反汇编过程中产生的中间副本属于《版权法》意义上的复制品。随后法院进一步裁定：“当反汇编是获取受版权保护计算机程序中所包含的思想和功能要素的唯一途径，且寻求此种获取具有合法理由时，反汇编作为法律问题构成对受版权保护作品的合理使用。”

第二个判例是 *Sony Computer Entertainment, Inc. v. Connectix Corp.*，203 F.3d 596（第九巡回上诉法院，2000 年）。Connectix 在开发模拟器期间复制了 PlayStation BIOS，法院同样裁定这些副本构成合理使用。两个判例都保护研究过程，但都不保护在最终产品中包含复制代码。

两部成文法规定了具体界限。17 U.S.C. 1201(f) 允许“合法获得计算机程序副本使用权”的人规避访问控制，但“唯一目的必须是识别和分析为实现独立开发的计算机程序与其他程序互操作性所必需的程序要素”。这里叠加了四项限制：合法副本、互操作目的、相关要素并非“已可轻易获取”，且分析行为本身不构成侵权。第 1201(f) 条仅是反规避规则的例外；关于复制是否合法，仍需适用合理使用原则。

在欧盟，第 2009/24/EC 号指令第 5(3) 条规范对程序的研究。拥有副本使用权的人可以“观察、研究或测试程序的运行，以确定构成程序任何要素基础的思想和原则”。该权利适用于加载、显示、运行、传输或存储程序的过程。

第 6 条允许在未经权利人授权的情况下进行反编译，前提是“为获取实现独立开发的计算机程序与其他程序互操作性所必需的信息而言不可或缺”。其条件与 1201(f) 一致：由被许可人实施、信息此前无法轻易获取，且行为限于必要部分。第 6(2) 条禁止将结果用于其他目的，或用于表达上实质性相似的程序。第 8 条规定与第 6 条或第 5(3) 条相抵触的合同条款无效。

| 来源 | 允许的行为 | 限制条件 |
|---|---|---|
| 17 U.S.C. 1201(f) | 为分析程序而规避访问控制 | 合法副本、互操作目的、信息非已可轻易获取、不构成侵权 |
| 指令 2009/24/EC 第 5(3) 条 | 观察、研究并测试正在运行的程序 | 拥有副本使用权、行为处于正常加载与运行范围内 |
| 指令 2009/24/EC 第 6 条 | 反编译 | 被许可人、互操作目的、信息非已可轻易获取、限于必要部分 |
| *Sega v. Accolade* | 作为合理使用的反汇编 | 获取思想与功能要素的唯一途径、具有合法理由 |
| *Sony v. Connectix* | 逆向工程期间的中间副本 | 最终产品不构成侵权 |

以上说明整理自成文法与法院判例，不构成法律意见。当未来的分析目标不属于你时，务必在打开文件前取得书面授权，并将授权文件与证据一并保存。完整引注与欧盟法院（CJEU）判例见《逆向工程 101（Reverse Engineering 101）》手册第 2.1 节。

## 问题（The Problem）

你编译了 `ledger.c`，并对目标文件运行了 `llvm-objdump -t`。输出显示 `percent_change` 位于值 `0000000000000000`、大小为 `0000000000000010`。在这个 1,768 字节的文件中，哪 16 个字节属于该函数？列表还显示在偏移 `0x36` 处存在 `R_X86_64_PC32 .rodata+0x10`，而文件中该位置的 4 个字节全为零。链接之后它们会变成什么值？既然跳转/数值表从 `0x14` 开始，为什么加数（Addend）却是 `0x10`？

rea 使用 `inspect_binary_layout` 回答布局问题，但该工具仅在配备 pwntools 4.15.0（通过 `REA_PWNTOOLS_PYTHON` 配置）的 Linux x64 环境下可用，在当前 Mac 上并不存在。`address_to_file_offset` 需要 Ghidra 会话以及 SHA-256 匹配的完整原始文件字节副本。`inspect_artifact` 仅按路径和内容哈希列出容器内容，从不打开目标文件内部的表格。因此，你用约 950 行无外部依赖的 Python 代码和 `struct.unpack` 亲自编写读取器。测试将每一张解析出的表格与事先捕获至夹具中的 `llvm-objdump` 文本逐项比对。

```figure
elf-byte-map
```

## 文件即相互指向的表格（The File Is Tables That Point at Tables）

System V gABI 第 4 章图 4-1 绘制了同一文件的两种视图。链接视图（Linking View）包含 ELF 文件头、可选的程序头表、若干节（Sections）以及必需的节头表。执行视图（Execution View）包含 ELF 文件头、必需的程序头表、若干段（Segments）以及可选的节头表。gABI 写下了一句统领整个读取器设计的话：“只有 ELF 文件头在文件中具有固定位置。”其他所有结构都必须通过保存在另一结构中的偏移量来定位。

gABI 同时规定了标量类型，并指出“ELF 不使用位域（bit-fields）”。`Elf64_Addr` 与 `Elf64_Off` 为 8 字节，`Elf64_Half` 为 2 字节，`Elf64_Word` 为 4 字节，`Elf64_Xword` 为 8 字节。x86-64 psABI 第 4.1.1 节要求 `ELFCLASS64`、`ELFDATA2LSB`、`e_machine` 为 `EM_X86_64`（62），且 `e_flags` 为 0。小端字节序加上固定宽度，意味着只需一个带 `<` 前缀的 `struct.unpack` 调用即可一次读出每条记录。

`ledger-x86_64-O1.o` 的前 64 个字节如下：

```text
00000000: 7f45 4c46 0201 0100 0000 0000 0000 0000  .ELF............
00000010: 0100 3e00 0100 0000 0000 0000 0000 0000  ..>.............
00000020: 0000 0000 0000 0000 2804 0000 0000 0000  ........(.......
00000030: 0000 0000 4000 0000 0000 4000 0b00 0100  ....@.....@.....
```

对照 gABI“ELF Header”页面来读这段字节。`e_ident` 是前 16 个字节：`7f 45 4c 46`（魔数）、类别 2（64 位）、数据编码 1（小端序）、版本 1、OS ABI 0（System V）以及填充字节。

接着，`e_type` 为 `0x0001`，表示 `ET_REL`（可重定位目标文件）。`e_machine` 为 `0x003e`，即 62（`EM_X86_64`）。`e_entry` 为零，因为可重定位目标文件没有入口点。`e_phoff` 为零，因为它没有程序头。`e_shoff` 为 `0x428`，即节头表的文件偏移量。最后一行包含 `e_ehsize`（`0x40`）、`e_phentsize`（0）、`e_phnum`（0）、`e_shentsize`（`0x40`）、`e_shnum`（`0x0b`，共 11 个节头）以及 `e_shstrndx`（`0x0001`）。

读取器用一次调用就解包这一整段：

```python
fields = struct.unpack_from("<HHIQQQIHHHHHH", data, 16)
```

格式字符串直接按从左到右的顺序对应 gABI 图示：两个半字、一个字、三个 8 字节值、一个字以及六个半字。如果文件的魔数、类别或字节序不符，或者 `e_shentsize`、`e_phentsize` 不等于 64 和 56，读取器就会直接拒绝。错误的表项宽度会导致后续所有偏移量全部错位，因此这项检查必须放在最前面。

## 节头表与两张字符串表（Section Headers and Two String Tables）

每个节头是一个 64 字节的 `Elf64_Shdr`（gABI 图 4-8）：`sh_name`、`sh_type`、`sh_flags`、`sh_addr`、`sh_offset`、`sh_size`、`sh_link`、`sh_info`、`sh_addralign` 与 `sh_entsize`。解包格式字符串为 `<IIQQQQIIQQ`。`sh_name` 是索引为 `e_shstrndx` 的节中的字节偏移量，名称以第一个零字节结束。在这个目标文件中，`e_shstrndx` 为 1，而 clang 将该节命名为 `.strtab`，因此同一张表同时保存了节名和符号名。

读取器打印 -O1 目标文件的 11 个节头：

```text
Idx Name             Type         Flags   Offset     Size       Addr Link Info Align
  0                  NULL                    0x0      0x0        0x0    0    0     0
  1 .strtab          STRTAB                0x368     0xbe        0x0    0    0     1
  2 .text            PROGBITS     AX        0x40     0x9f        0x0    0    0    16
  3 .rela.text       RELA         I        0x2a8     0x48        0x0   10    2     8
  4 .rodata          PROGBITS     A         0xe0     0x50        0x0    0    0     8
  5 .rela.rodata     RELA         I        0x2f0     0x78        0x0   10    4     8
  6 .rodata.str1.1   PROGBITS     AMS      0x130      0xa        0x0    0    0     1
  7 .comment         PROGBITS     MS       0x13a     0x2f        0x0    0    0     1
  8 .note.GNU-stack  PROGBITS              0x169      0x0        0x0    0    0     1
  9 .llvm_addrsig    LLVM_ADDRSIG E        0x368      0x0        0x0   10    0     1
 10 .symtab          SYMTAB                0x170    0x138        0x0    1    9     8
```

索引 0 是保留的空节头。`.text` 紧跟在 ELF 文件头之后，位于文件偏移 `0x40`，包含 159 字节代码，标志为 `A`（在内存中分配）和 `X`（可执行）。`.rodata` 包含 80 字节只读数据。`.rodata.str1.1` 包含五个标签字符串 `F\0D\0C\0B\0A\0`，共 10 字节，标志为 `M`（可合并）和 `S`（字符串）。

`.comment` 保存 47 字节的编译器标识 `\0Apple clang version 17.0.0 (clang-1700.6.3.2)\0`。`.llvm_addrsig` 的类型为 `0x6fff4c03`，落在 gABI 保留的操作系统专用范围 `SHT_LOOS` 到 `SHT_HIOS` 内，其名称来自 LLVM 的 `ELF.h`。它的标志 `E` 即 `SHF_EXCLUDE`，链接器会将其丢弃。

`sh_link` 和 `sh_info` 两列是表与表之间的指针。`.rela.text` 的 `sh_info` 为 2、`sh_link` 为 10：它修补第 2 节，并从第 10 节获取符号。`.symtab` 的 `sh_link` 为 1（存放符号名的字符串表），`sh_info` 为 9（第一个非局部符号的索引）。由于可重定位目标文件尚未分配虚拟地址，每一行的 `sh_addr` 都是 0，具体地址由链接器在后续分配。

gABI 的两条规则让读取器能够绘制出完整的文件映射图：各节“连续且互不重叠”，而文件“可以包含非活动空间（inactive space）”。读取器按偏移量对所有结构排序，并填补其中的空隙：

```text
     0x0 +64    header   ELF header
    0x40 +159   section  .text
    0xdf +1     gap      inactive space
    0xe0 +80    section  .rodata
   0x130 +10    section  .rodata.str1.1
   0x13a +47    section  .comment
   0x169 +7     gap      inactive space
   0x170 +312   section  .symtab
   0x2a8 +72    section  .rela.text
   0x2f0 +120   section  .rela.rodata
   0x368 +190   section  .strtab
   0x426 +2     gap      inactive space
   0x428 +704   table    section header table
```

三处空隙合计 10 字节，全部来自对齐填充。`.rodata` 的 `sh_addralign` 为 8，因此从 `0xe0` 而非 `0xdf` 开始。`.symtab` 对齐要求为 8，所以在 `.comment` 之后有 7 个未使用字节。节头表自身也按 8 字节对齐。

类型为 `SHT_NOBITS` 的节在文件中不占任何字节，因此文件映射图会跳过它们。当前这个目标文件中没有此类节；但在已链接程序中的 `.bss` 属于这一类型，如果读取器盲信其 `sh_size`，就会读到文件末尾之外。

## 符号：绑定、类型、所属节、值与大小（Symbols: Binding, Type, Section, Value, Size）

每个 `Elf64_Sym` 占 24 字节（gABI 图 4-18）：`st_name`、`st_info`、`st_other`、`st_shndx`、`st_value`、`st_size`，格式为 `<IBBHQQ`。`st_info` 打包了两个字段：高 4 位是绑定属性（Binding），低 4 位是类型（Type）。gABI 定义绑定值为 `STB_LOCAL`（0）、`STB_GLOBAL`（1）、`STB_WEAK`（2），类型为 `STT_NOTYPE`（0）、`STT_OBJECT`（1）、`STT_FUNC`（2）、`STT_SECTION`（3）、`STT_FILE`（4）。`st_other` 的低两位保存可见性，这里全部为 `STV_DEFAULT`（0）。

```text
Idx            Value   Size Bind   Type    Section          Name
  0              0x0      0 LOCAL  NOTYPE  *UND*
  1              0x0      0 LOCAL  FILE    *ABS*            ledger.c
  2              0x0     20 LOCAL  OBJECT  .rodata          labels.rel
  3              0x0      0 LOCAL  SECTION .rodata          .rodata
  4              0x2      2 LOCAL  OBJECT  .rodata.str1.1   .L.str.1
  5              0x4      2 LOCAL  OBJECT  .rodata.str1.1   .L.str.2
  6              0x6      2 LOCAL  OBJECT  .rodata.str1.1   .L.str.3
  7              0x8      2 LOCAL  OBJECT  .rodata.str1.1   .L.str.4
  8              0x0      0 LOCAL  SECTION .rodata.str1.1   .rodata.str1.1
  9              0x0     16 GLOBAL FUNC    .text            percent_change
 10             0x10     46 GLOBAL FUNC    .text            grade
 11             0x40     31 GLOBAL FUNC    .text            total
 12             0x60     63 GLOBAL FUNC    .text            grade_label
```

索引 0 是保留的未定义符号。`st_shndx` 指明定义该符号的节，有三个保留索引值：`SHN_UNDEF`（0）、表示文件名的 `SHN_ABS`（`0xfff1`）以及 `SHN_COMMON`（`0xfff2`）。节符号本身名称为空，因此 `llvm-objdump` 会为它们打印所属节的名称，我们的读取器也采用相同做法。gABI 规定“所有具有 STB_LOCAL 绑定的符号必须排在弱符号和全局符号之前”，这正对应前九行，也正是 `.symtab` 在 `sh_info` 中记录 9 的原因。

在可重定位目标文件中，由于 `sh_addr` 为零，`st_value` 表示符号在所属节内部的偏移量。因此函数的文件偏移量等于 `sh_offset + st_value - sh_addr`，长度等于 `st_size`：

```python
section = elf.sections[symbol.st_shndx]
file_offset = section.sh_offset + (symbol.st_value - section.sh_addr)
code = elf.data[file_offset : file_offset + symbol.st_size]
```

对于 `percent_change`，这就是 `0x40 + 0`，对应的 16 个字节是 `85 ff 74 09 29 fe 6b c6 64 99 f7 ff c3 31 c0 c3`。大小与起始地址同样关键。`grade` 在 `.text` 偏移 `0x3e` 处结束。紧随其后的两个字节 `66 90` 是编译器插入的 `nop`，用于让 `total` 从 16 字节对齐边界 `0x40` 开始。这两个字节不属于任何符号。第 33 课将使用 `st_size` 作为反汇编器的停止条件，第 36 课则会在比对重编译产物前将这类填充字节掩码屏蔽。

## 重定位：零字节的真正含义（Relocations: What the Zero Bytes Mean）

每个 `Elf64_Rela` 占 24 字节（gABI 图 4-23）：`r_offset`、`r_info` 以及有符号的 `r_addend`，格式为 `<QQq`。gABI 用两个宏拆分 `r_info`：`ELF64_R_SYM(i)` 为 `i >> 32`，`ELF64_R_TYPE(i)` 为 `i & 0xffffffff`。在可重定位文件中，`r_offset` 是重定位表 `sh_info` 所指节内的偏移量。类型名称与计算公式来自 x86-64 psABI 表 4.9，其中 `S` 为符号值，`A` 为加数，`P` 为待修补位置，`L` 为 PLT 表项。`R_X86_64_64` 为 `S + A`，`R_X86_64_PC32` 为 `S + A - P`，`R_X86_64_PLT32` 为 `L + A - P`。

-O1 目标文件共有八条重定位记录：

```text
  .rela.text       0x36 R_X86_64_PC32          .rodata+0x10
  .rela.text       0x84 R_X86_64_PC32          .rodata+0x24
  .rela.text       0x93 R_X86_64_PC32          .rodata-0x4
  .rela.rodata      0x0 R_X86_64_PC32          .rodata.str1.1
  .rela.rodata      0x4 R_X86_64_PC32          .L.str.1+0x4
  .rela.rodata      0x8 R_X86_64_PC32          .L.str.2+0x8
  .rela.rodata      0xc R_X86_64_PC32          .L.str.3+0xc
  .rela.rodata     0x10 R_X86_64_PC32          .L.str.4+0x10
```

我们逐项拆解第一条。偏移 `0x36` 落在 `grade`（跨越 `0x10` 至 `0x3e`）内部。位于 `0x33` 的指令是 `48 8d 0d 00 00 00 00`，即一条采用 RIP 相对寻址的 `lea` 指令，其 4 字节位移字段正好位于 `0x36`。处理器执行时会将该位移加到下一条指令的地址 `0x3a` 上。

编译器希望最终目标指向 `.rodata + 0x14`，那里存放着五个 32 位整数 `1, 2, 3, 4, 4` 构成的表格。因此写入字段的值必须是 `(.rodata + 0x14) - 0x3a`。公式 `S + A - P` 在 `P = 0x36` 时给出 `.rodata + A - 0x36`。令两者相等，得到 `A = 0x14 - 4 = 0x10`。加数之所以少 4，正是因为要扣掉从位移字段起始处到指令末尾的 4 个字节。

这张表就是 clang 在 -O1 下编译 `grade` 中 `switch` 语句的产物。代码先用乘以 `0x66666667` 再右移两次的方式计算 `score / 10`，减去 6，与 4 比较，然后查表。-O1 的 ELF 目标文件没有为这张表保留符号；引用仅表现为节符号 `.rodata` 加一个加数，只有同一份源码的 arm64 编译产物将它命名为 `l_switch.table.grade`。第二条记录位于 `grade_label` 的 `0x84` 处，指向 `.rodata + 0x28` 处的第二张 8 字节表格。第三条位于 `0x93`，指向 `.rodata + 0x0`，即 `labels.rel` 的起始处。

`.rela.rodata` 中的五条记录用来填充 `labels.rel`。每条表项位于偏移 `4i` 且获得加数 `4i`，因此 `S + A - P` 恰好化简为字符串地址减去表基址。`grade_label` 用 `movslq` 读出表项，再加上表基址，便得到字符串指针。第一条记录使用节符号 `.rodata.str1.1` 且加数为 0，因为字符串 `F` 正好位于该节的第一个字节；其余四条分别使用 `.L.str.1` 到 `.L.str.4`，即编译器为 `D`、`C`、`B`、`A` 生成的局部标签。

同一份源码在三个优化级别下会编译出三种不同的表格。无需反汇编器，读取器就能直接看出差异：

| 构建选项 | `labels` 所在位置 | `grade` 的选择方式 | `grade_label` 如何调用 `grade` |
|---|---|---|---|
| -O0 | 位于 `.data`，五个 8 字节指针，五条 `R_X86_64_64` 记录 | 位于 `.rodata` 的跳转表：五条指向 `.text` 的 `R_X86_64_PC32` 记录 | 通过带 `R_X86_64_PLT32 grade-0x4` 的 call 指令调用 |
| -O1 | 位于 `.rodata`，作为 `labels.rel`，五个 32 位相对偏移表项 | 位于 `.rodata+0x14` 的值表，一条 `R_X86_64_PC32` 记录 | 内联，无调用 |
| -O2 | 与 -O1 相同 | 与 -O1 相同 | 内联，`total` 膨胀至 140 字节 |

在 -O0 下，`switch` 是一个真正的跳转表，五个表项分别指向 `.text` 中的 `+0x91`、`+0x8c`、`+0x87`、`+0x82` 与 `+0x86`。调用 `grade` 的指令也带有同样的 `-0x4` 加数，原因与 `lea` 完全一致。而在 -O1 下，优化器发现每个分支都直接返回常量，于是将跳转表替换成了结果值表。第 33 课会同时解码这两种形态。

## 程序头：加载器的视角（Program Headers: The Loader's View）

可重定位目标文件没有程序头，因此 `e_phnum` 为 0。可执行文件或共享库则必须包含程序头，加载器也只读取程序头。每个 `Elf64_Phdr` 占 56 字节（gABI 图 5-1）：`p_type`、`p_flags`、`p_offset`、`p_vaddr`、`p_paddr`、`p_filesz`、`p_memsz`、`p_align`，格式为 `<IIQQQQQQ`。gABI 为 `PT_LOAD` 表项规定了三条规则：必须按 `p_vaddr` 升序排列；`p_memsz` 大于 `p_filesz` 的部分用零填充；`p_vaddr` 与 `p_offset` 对 `p_align` 同余。

本系列所有目标都是你亲手构建的程序，而当前 Mac 上的链接器无法从 `ledger.o` 生成 Linux 可执行文件。因此测试夹具 `tiny-x86_64` 由 `code/fixtures/build_tiny_elf.py` 生成，它使用 `struct.pack` 写出 736 字节。文件包含 ELF 文件头、两个程序头、36 字节的 `_start`、3 字节的 `.rodata`、一个符号表和六个节头。`_start` 向文件描述符 1 写入 `ok\n`，并以状态码 42 退出。在 Linux x86-64 上它可以实际运行；在这里，它用作程序头解析路径的夹具。

```text
Program headers:
  PT_LOAD          r-x offset=0x0 vaddr=0x400000 filesz=0x2e0 memsz=0x2e0 align=0x1000
  PT_GNU_STACK     rw- offset=0x0 vaddr=0x0 filesz=0x0 memsz=0x0 align=0x10

entry 0x4000b0 is file offset 0xb0 through PT_LOAD
```

唯一的 `PT_LOAD` 段将整个 736 字节的文件映射到 `0x400000`。读取器查找包含目标虚拟地址的 `PT_LOAD`，并通过 `p_offset + (address - p_vaddr)` 将地址转换为文件偏移量。对入口点而言，这就是 `0 + (0x4000b0 - 0x400000) = 0xb0`，即 `.text` 的起始位置。

这正是 rea 的 `address_to_file_offset` 背后的计算。对于 Ghidra 目标，该工具返回 `{address, file_offset}`；Hopper 提供方还会返回 `provider_file_offset` 与 `image_base_file_offset`。该工具需要完整且原始的文件副本，且其 SHA-256 必须与目标一致。rea 的 `inspect_binary_layout` 文档还补充了一句值得牢记的话：“链接地址不是运行时地址（A linked address is not a runtime address）”。位置无关可执行文件（PIE）加载在内核选择的基址上，文件偏移量才是唯一稳定的坐标。

程序头也能解释为什么被剥离（Stripped）节头的可执行文件依然能够运行。链接器可以完全删除节头表，使 `e_shoff` 变成 0。此时遍历节的工具什么也看不到，但加载器本来就从不查看节头。

## Mach-O 中的相同思想（The Same Ideas in Mach-O）

Apple 并未发布 Mach-O 的文字规范；XNU 源码中的头文件就是规范：`EXTERNAL_HEADERS/mach-o/loader.h`、`nlist.h` 和 `reloc.h`。夹具 `ledger-arm64-O1.o` 由同一份 `ledger.c` 使用 `clang -target arm64-apple-macos -O1 -fno-asynchronous-unwind-tables -c` 编译生成。

`mach_header_64` 占 32 字节：`magic`、`cputype`、`cpusubtype`、`filetype`、`ncmds`、`sizeofcmds`、`flags`、`reserved`。魔数为 `0xfeedfacf`，即 `MH_MAGIC_64`。`cputype` 为 `0x0100000c`，即 `CPU_TYPE_ARM64`。`filetype` 为 1，即 `MH_OBJECT`。`ncmds` 为 5，`sizeofcmds` 为 616：加载命令紧接在文件头之后占 616 字节，每条命令均以 `{cmd, cmdsize}` 开头。标志位 `0x2000` 为 `MH_SUBSECTIONS_VIA_SYMBOLS`。

```text
Load commands:
  0 LC_SEGMENT_64                cmdsize=472 at 0x20
  1 LC_BUILD_VERSION             cmdsize=24 at 0x1f8
  2 LC_LINKER_OPTIMIZATION_HINT  cmdsize=16 at 0x210
  3 LC_SYMTAB                    cmdsize=24 at 0x220
  4 LC_DYSYMTAB                  cmdsize=80 at 0x238
```

`LC_SEGMENT_64`（0x19）是 Mach-O 对 ELF 两类表的统一方案。其中的 `segment_command_64` 包含 `segname`、`vmaddr`、`vmsize`、`fileoff`、`filesize`、`maxprot`、`initprot`、`nsects` 与 `flags`。紧随其后的是同一命令内的 `nsects` 条 `section_64` 记录，每条 80 字节。`loader.h` 中关于 `MH_OBJECT` 的注释指出，所有节“位于一个无名段中，且段内无额外填充”。夹具正符合这一点：一个名称为空的段，`fileoff` 为 648，`filesize` 为 456，包含五个节。

```text
  Idx Section                    Addr   Size Offset Reloff Nreloc Type
    1 __TEXT,__text               0x0   0xd0    648   1104      6 S_REGULAR
    2 __DATA,__const             0xd0   0x28    856   1152      5 S_REGULAR
    3 __TEXT,__cstring           0xf8    0xa    896      0      0 S_CSTRING_LITERALS
    4 __TEXT,__const            0x108   0x40    912      0      0 S_REGULAR
    5 __LD,__compact_unwind     0x148   0x80    976   1192      4 S_REGULAR
```

每个节都在 `segname` 中标明所属段名，因此两个同样名为 `__const` 的节不会混淆：一个是 `__DATA,__const`，另一个是 `__TEXT,__const`。重定位信息通过每个节的 `reloff` 与 `nreloc` 分别挂载，而 ELF 则是为每个目标节单独建立一个 `.rela.X` 节。

每条 `relocation_info` 占 8 字节。前 4 字节为有符号的 `r_address`，随后是一个 32 位字段，按位打包了 `r_symbolnum`（24 位）、`r_pcrel`（1 位）、`r_length`（2 位）、`r_extern`（1 位）和 `r_type`（4 位）。`__text` 的六条记录是三对 `ARM64_RELOC_PAGE21` 和 `ARM64_RELOC_PAGEOFF12`，每次查表引用对应一对。在 arm64 上，一条 `adrp` 加一条 `add` 完成 x86-64 中一条 `lea` 的工作，因此每次引用需要两条记录。`__DATA,__const` 的五条记录均为 `r_length` 为 3 的 `ARM64_RELOC_UNSIGNED`，各自修补一个 8 字节绝对指针。

在 -O1 下，arm64 构建将 `labels` 保留为普通指针数组，而 x86-64 构建则将其编译成了相对偏移表。

`LC_SYMTAB`（0x2）记录了 `symoff` 为 1240、`nsyms` 为 17、`stroff` 为 1512、`strsize` 为 176，而 1512 加上 176 正好等于文件总大小 1688。每条 `nlist_64` 占 16 字节：`n_strx`、`n_type`、`n_sect`、`n_desc`、`n_value`。`n_type` 是位域；当 `N_TYPE`（掩码 `0x0e`）等于 `N_SECT`（`0xe`）时，表示符号定义在以 1 为起始序号的 `n_sect` 所指节中；`N_EXT`（`0x01`）标记外部符号。

`nlist_64` 没有大小字段。要获取 `_percent_change` 的 24 个字节，读取器需要取同一节中下一个符号 `_grade` 的地址 `0x18`。由于这里 C 符号带有前导下划线 `_`，函数名为 `_percent_change`。

`LC_DYSYMTAB`（0xb）记录了与 ELF `sh_info` 相同的局部符号优先规则：`ilocalsym` 0、`nlocalsym` 13、`iextdefsym` 13、`nextdefsym` 4。`LC_BUILD_VERSION`（0x32）以打包的 `XXXX.YY.ZZ` 整数记录了 `platform` 1（macOS）、`minos` 26.0 与 `sdk` 26.2。正是这条命令决定了 arm64 夹具必须直接以字节文件提交——在装有其他 SDK 版本的 Mac 上重新编译会得到不同的字节。

读取器的 `compare_formats` 将这两个文件并列对比：

| 概念 | ELF，`ledger-x86_64-O1.o` | Mach-O，`ledger-arm64-O1.o` |
|---|---|---|
| 文件标识 | `e_ident` `7f 45 4c 46`，64 位类，LSB 数据 | `magic` `0xfeedfacf` |
| 目标架构 | `e_machine` 62，`EM_X86_64` | `cputype` `0x100000c`，`CPU_TYPE_ARM64` |
| 文件类型 | `e_type` 1，`ET_REL` | `filetype` 1，`MH_OBJECT` |
| 表所在位置 | `e_shoff` `0x428`，11 个节头 | 5 条加载命令，位于文件头后 616 字节 |
| 代码区 | `.text` 位于 `0x40`，大小 `0x9f`，标志 `AX` | `__TEXT,__text` 位于 648，大小 `0xd0`，位于无名段中 |
| 符号名称 | `.symtab`（第 10 节），名称通过 `sh_link` 1 查 `.strtab` | `LC_SYMTAB` `symoff` 1240、`nsyms` 17，名称在 `stroff` 1512 |
| 符号大小 | `st_size`：`percent_change` 为 16 字节 | 无大小字段：下一符号地址减当前地址，24 字节 |
| 重定位 | `.rela.text`，3 条记录，`R_X86_64_PC32` | `__text` `reloff` 1104，6 条记录，`PAGE21` 与 `PAGEOFF12` |
| 函数字节 | `percent_change`：位于 `0x40` 的 16 字节 | `_percent_change`：位于 `0x288` 的 24 字节 |

rea 通过 `inspect_macho` 读取 Mach-O，它会借助 `xcrun` 调用 `otool -h -l`、`nm -gjU`、`dyld_info -imports -exports` 以及 `dwarfdump --uuid`。你自己的读取器无需任何外部工具，却能读出与 `otool -l` 完全相同的 `symoff` 和 `stroff`。rea 的 `open_binary` 工具通过魔数字节识别 ELF、MZ、PE 以及单架构或通用（Universal）Mach-O，并自行读取偏移 18 处的 `e_machine`。这正是你在这里写出的前 20 个字节逻辑。对于没有文件头的裸二进制文件，需要提供 `format: raw-binary`、架构与入口地址。Ghidra 提供方会拒绝通用二进制文件并要求先拆出单架构切片；你的读取器在遇到 `0xcafebabe` 时也会做同样的拒绝处理。

## 动手构建（Build It）

运行仅依赖标准库的读取器：

```bash
cd phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch
python3 code/main.py
npx tsx code/main.ts
```

演示程序会读取 `ledger-x86_64-O1.o`，并打印其文件头、节、符号、重定位记录与文件偏移映射表。随后打印四个函数的字节串，读取 `ledger-arm64-O1.o`，并打印格式对比表。最后输出 `tiny-x86_64` 的程序头。预期输出片段如下：

```text
percent_change: 16 bytes at file offset 0x40: 85 ff 74 09 29 fe 6b c6 64 99 f7 ff c3 31 c0 c3
grade: 46 bytes at file offset 0x50: 48 63 c7 48 69 c0 67 66 66 66 ...
entry 0x4000b0 is file offset 0xb0 through PT_LOAD
```

传入路径参数即可检查单个文件：`python3 code/main.py code/fixtures/ledger-x86_64-O0.o`。读取器会根据前四个字节自动选择 ELF 或 Mach-O 解析路径。

按以下顺序阅读 `code/main.py`：

1. `ElfFile._read_header()` 检查魔数、类别、字节序与表项大小，然后解包文件头。
2. `ElfFile._read_sections()` 与 `read_cstring()` 读取节头表，并通过 `e_shstrndx` 解析节名。
3. `ElfFile._read_symbols()` 拆分 `st_info`、通过 `sh_link` 解析名称，并保持保留节索引可读。
4. `ElfFile._read_relocations()` 遍历每个 `SHT_RELA` 节、拆分 `r_info`，并按表 4.9 命名重定位类型。
5. `ElfFile.function_span()` 与 `function_bytes()` 将符号转为文件范围并取出对应字节。
6. `ElfFile.file_offset_map()` 按偏移量排序所有结构并填充非活动空间。
7. `ElfFile._read_program_headers()` 与 `address_to_file_offset()` 处理可执行文件。
8. `MachOFile` 读取文件头、加载命令、带分节的 `LC_SEGMENT_64`、`LC_SYMTAB`、`LC_BUILD_VERSION` 以及按节存放的重定位信息。
9. `compare_formats()` 将两个文件中对应相同概念的读取值并列输出。

## 实际应用（Use It）

在后续课程中，将本课的 `code` 目录加入 `sys.path` 后即可通过 `from main import ElfFile` 导入读取器。第 33 课调用它的 `function_bytes` 和 `relocations_for(".text")`；第 35 课将其输出记录为实证（observed）证据；第 36 课则向它查询字节比对前需要屏蔽的重定位偏移量。

使用相同的 `clang -target x86_64-unknown-linux-gnu -c` 命令把你自己的 C 源码编译为目标文件，并用读取器分析它。仅当 x86-64 psABI 表 4.9 列出某一重定位名称时才添加该名称；仅当 gABI 或生成工具链给出文档时才添加节类型。当读取器遇到规范中未命名的数值时，应以十六进制打印该数值，而不是凭空猜测。

## 交互实验（Interactive Lab）

### 实验 A：手动解包文件头

进入 `code` 目录并打开 Python：

```bash
cd phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/code
python3 -q
```

运行以下代码：

```python
import struct
from main import ElfFile, FIXTURES
data = (FIXTURES / "ledger-x86_64-O1.o").read_bytes()
data[:4], data[4], data[5]
struct.unpack_from("<HHIQQQIHHHHHH", data, 16)
elf = ElfFile(data)
elf.header.e_shoff, elf.header.e_shnum, elf.sections[elf.header.e_shstrndx].name
```

返回的元组显示 `e_type` 为 1、`e_machine` 为 62、`e_shoff` 为 1064（即 `0x428`）。最后一行表明第 1 节 `.strtab` 保存了所有节名。

### 实验 B：switch 语句背后的值表

```python
rodata = elf.section_bytes(elf.section(".rodata"))
[int.from_bytes(rodata[i : i + 4], "little") for i in range(0x14, 0x28, 4)]
[int.from_bytes(rodata[i : i + 8], "little") for i in range(0x28, 0x50, 8)]
[r for r in elf.relocations_for(".text") if r.symbol == ".rodata"]
```

两张表读出的结果都是 `1, 2, 3, 4, 4`。对照 `ledger.c` 验算：`grade(65)` 计算 `65 / 10 - 6 = 0`，读取第 0 项得到 1，即 `case 6` 的返回值；`grade(100)` 读取第 4 项得到 4，即 `case 10` 与 `case 9` 共用的返回值。

### 实验 C：同一份源码的三种构建

```python
for level in ("O0", "O1", "O2"):
    obj = ElfFile.from_path(FIXTURES / f"ledger-x86_64-{level}.o")
    print(level, [s.name for s in obj.sections if s.name in (".data", ".rodata")])
    print(level, sorted({r.type_name for r in obj.relocations}))
    print(level, {s.name: s.st_size for s in obj.symbols if s.type == "FUNC"})
```

-O0 目标文件包含 `.data` 节和三种重定位类型；-O1 和 -O2 目标文件没有 `.data` 节，且只有一种重定位类型。`total` 的大小在 -O0 下为 66 字节，在 -O1 下为 31 字节，在 -O2 下为 140 字节。

### 实验 D：Mach-O 中的同一函数

```python
from main import MachOFile
macho = MachOFile.from_path(FIXTURES / "ledger-arm64-O1.o")
[(c.name, c.cmdsize) for c in macho.load_commands]
macho.function_span("_percent_change")
macho.function_bytes("_percent_change")[:4].hex()
```

函数跨度为文件偏移 648 处的 24 个字节。前四个字节是 `a0000034`，即指令 `0x340000a0` 的小端序编码，`llvm-objdump -d` 将其打印为 `cbz w0, 0x14`。这就是 `before == 0` 的条件判断，对应 x86-64 构建中的 `85 ff 74 09`。

## 练习实验（Practice Lab）

将读取器扩展到已链接程序。在 Linux x86-64 机器上构建 `clang -O1 -shared -fPIC code/fixtures/ledger.c -o libledger.so`，再自行添加一个 `main` 函数构建 `clang -O1 code/fixtures/ledger.c -o ledger_main`，随后在两者上运行读取器。

具体要求：

- 使用相同的 `Elf64_Sym` 布局读取 `.dynsym`，因为 `SHT_DYNSYM` 值为 11 且记录格式不变。
- 将 `.dynamic` 读取为由 `d_tag` 和 `d_val` 组成的 `Elf64_Dyn` 记录，并依据 gABI“Dynamic Section”页面命名 `DT_NEEDED`、`DT_STRTAB`、`DT_SYMTAB`、`DT_RELA` 和 `DT_JMPREL`。
- 将 `st_shndx` 为 `SHN_UNDEF` 的未定义符号列为导入项，将 `.rela.plt` 中的 `R_X86_64_JUMP_SLOT` 记录列为到达这些符号的调用点。
- 按照 gABI“目标文件的一个段包含一个或多个节”的规则，将每个 `PT_LOAD` 段映射到它所包含的节。
- 使用 `address_to_file_offset` 证明共享库中每个已定义函数的字节与 `function_bytes` 返回的字节完全一致。
- 将两个文件的 `llvm-objdump -h -t -r -p` 与 `llvm-objdump -T` 输出捕获至 `code/fixtures/`，并在测试中与读取器结果比对。

当导入列表、段映射以及每个函数的字节范围都与捕获的工具输出一致，且测试期间无需运行外部工具时，即视为完成。

## 评分实验（Graded Lab）

关于本课夹具的五个问题。用你构建的代码求出每个答案，然后填入 `code/lab_answers.json`。数值请写成 JSON 数字或诸如 `"0x40"` 的十六进制字符串，列表写成 JSON 数组。

1. `t1`：ledger-x86_64-O1.o 的 e_shoff，以数字表示。
2. `t2`：ledger-x86_64-O1.o 中 percent_change 的 st_size。
3. `t3`：ledger-x86_64-O1.o 中 .text 节的文件偏移量，以十六进制表示。
4. `t4`：ledger-x86_64-O0.o 中的重定位类型名称列表，按字母排序，写成列表。
5. `t5`：ledger-x86_64-O1.o 中 .rodata+0x14 处的五个 int 值，写成列表。

检查你的答案：

```bash
cd phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch
python3 code/lab.py
npx tsx code/lab.ts
```

评分脚本会基于已提交夹具运行 `code/main.py` 计算每个预期值，为每项任务打印 `PASS`、`FAIL` 或 `TODO` 及总分，且仅在五题全部通过时以退出码 0 结束。`python3 code/lab.py my-answers.json` 可检查指定答案文件。`code/tests/test_lab.py` 验证检查器能够接受正确答案并拒绝错误答案。

### 观察运行效果（See it run）

[反编译器内部原理（Inside a Decompiler）](https://aiengineeringfromscratch.com/inside-a-decompiler)演示机将本课作为前两个工位运行。卷轴工位读取包含 `percent_change` 的目标文件头，机柜工位打开 `.text` 节并读取符号。关闭“Symbols”开关即可看出哪些事实是由符号表提供的。

## 课程交付物（Lesson Artifact）

本课产出 `outputs/skill-program-anatomy-elf-from-scratch.md`。可将其用于 Claude、Cursor、Codex、OpenClaw、Hermes 或任何支持读取 SKILL.md 的智能体。该技能能够将用户自行构建的编译产物（目标文件或可执行文件）转化为一份布局报告，给出每个结构、符号与重定位的文件偏移范围，并与捕获的工具输出相互印证。

## 验证（Verify It）

运行演示程序和确定性测试套件：

```bash
cd phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover -s code/tests -v
```

测试套件验证以下内容：

- 三个 x86-64 目标文件和微型可执行文件的每个节索引、名称、大小、地址和类型均与捕获的 `llvm-objdump -h` 文本一致
- 每个符号的值、绑定、类型、所属节、大小和名称均与捕获的 `llvm-objdump -t` 文本一致
- 每条重定位的偏移、类型名称、符号与加数均与捕获的 `llvm-objdump -r` 文本一致，包括 -O0 下的 `R_X86_64_PLT32` 和 `R_X86_64_64`
- `tiny-x86_64` 的两个程序头与捕获的 `llvm-objdump -p` 文本一致，且可重定位目标文件没有程序头
- `percent_change` 是位于文件偏移 `0x40` 处的 16 个预期字节，且每个函数都位于 `.text` 节内
- 文件偏移映射表覆盖每个夹具的每一个字节且互不重叠，并将 -O1 目标文件中的三处对齐空隙放在正确位置
- `tiny-x86_64` 的入口点通过 `PT_LOAD` 映射到文件偏移 `0xb0`，而可重定位目标文件拒绝地址映射
- Mach-O 的文件头、每条加载命令、段、五个节、`LC_SYMTAB` 与 `LC_BUILD_VERSION` 均与捕获的 `--private-headers` 文本一致
- Mach-O 的符号和 15 条重定位记录均与捕获的 `llvm-objdump` 文本一致，且 `_percent_change` 为偏移 648 处的 24 个字节
- 错误魔数、32 位类别、大端序文件、截断表格、通用二进制文件以及 C 源码文件均抛出 `FormatError`
- `build_tiny_elf.py` 逐字节复现已提交的 `tiny-x86_64`
- 交互图模块 `site/figures-re-32.js` 携带 `ledger-x86_64-O1.o` 的精确字节

## 生产故障模式（Production Failure Modes）

| 故障现象 | 薄弱解析给出的错误报告 | 读取器必须证明的事实 |
|---|---|---|
| 将 `st_value` 当作文件偏移量 | “`percent_change` 位于偏移 0” | 偏移量应为 `sh_offset + st_value - sh_addr`，此处为 `0x40` |
| 将填充字节计入代码大小 | “`grade` 长 48 字节” | `st_size` 为 46，其后的 `66 90` 不属于任何符号 |
| 从错误的表读取节名 | 出现乱码或抛出异常 | 由 `e_shstrndx` 指明节名字符串表，此处为第 1 节 |
| 信任 `SHT_NOBITS` 的 `sh_size` | 越过文件末尾读取 | `.bss` 不占文件字节，映射表应跳过它 |
| 把零字节当成指令操作数 | “`lea 0(%rip)`” | `0x36` 处的 `.rela.text` 记录指明目标为 `.rodata+0x10` |
| 把加数当成目标偏移量 | “表从 `0x10` 开始” | 按 `S + A - P` 结合指令末尾地址算得 `0x14` |
| 在剥离节表的可执行文件上遍历节 | “文件里没有代码” | `PT_LOAD` 映射了加载器使用的全部地址 |
| 把链接地址当成运行时地址 | 随机基址下算出错误偏移 | 通过 `PT_LOAD` 算出的文件偏移量才是稳定坐标 |
| 仅凭 `sectname` 查找 Mach-O 节 | 两个 `__const` 节混成一个 | 节的完整标识是 `segname,sectname` |
| 期待 `nlist_64` 中有大小字段 | 抛出异常或读出零字节 | 由同一节中的下一个符号位置界定函数末尾 |
| 把通用二进制文件当成单个 Mach-O | “未知魔数 `0xcafebabe`” | 拒绝处理并提示提供拆分后的单架构切片 |
| 在另一台 Mac 上重新编译 arm64 目标文件 | “夹具发生了变化” | `LC_BUILD_VERSION` 会记录 SDK 版本，应以已提交字节作为夹具 |

## 操作规则（Operational Rule）

先读取可信的文件头，顺着其中保存的偏移量逐层追踪，并用定义该结构的规范名称标出每个字段。将用于比对的工具输出作为夹具提交到仓库，使验证无需依赖外部工具即可运行。遇到规范中未命名的数值时直接打印原始十六进制数。只有能够逐字节核验的读取器，才能作为后续所有课程的地基。

## 延伸阅读（Further Reading）

- [System V gABI 第 4 章：目标文件（Object Files）](https://www.sco.com/developers/gabi/latest/ch4.intro.html)以及 [ELF Header](https://www.sco.com/developers/gabi/latest/ch4.eheader.html)、[Sections](https://www.sco.com/developers/gabi/latest/ch4.sheader.html)、[Symbol Table](https://www.sco.com/developers/gabi/latest/ch4.symtab.html) 和 [Relocation](https://www.sco.com/developers/gabi/latest/ch4.reloc.html) 页面
- [System V gABI 第 5 章：程序头（Program Header）](https://www.sco.com/developers/gabi/latest/ch5.pheader.html)与[动态链接（Dynamic Linking）](https://www.sco.com/developers/gabi/latest/ch5.dynamic.html)
- [System V ABI，AMD64 架构处理器增补规范](https://gitlab.com/x86-psABIs/x86-64-ABI)，表 4.9 重定位类型（Relocation Types）
- [Apple XNU `loader.h`](https://github.com/apple-oss-distributions/xnu/blob/main/EXTERNAL_HEADERS/mach-o/loader.h)、[`nlist.h`](https://github.com/apple-oss-distributions/xnu/blob/main/EXTERNAL_HEADERS/mach-o/nlist.h) 与 [`reloc.h`](https://github.com/apple-oss-distributions/xnu/blob/main/EXTERNAL_HEADERS/mach-o/reloc.h)
- [17 U.S.C. 1201](https://uscode.house.gov/view.xhtml?req=granuleid:USC-prelim-title17-section1201&num=0&edition=prelim) 与[指令 2009/24/EC](https://eur-lex.europa.eu/eli/dir/2009/24/oj/eng)
- [Sega v. Accolade, 977 F.2d 1510](https://law.resource.org/pub/us/case/reporter/F2/977/977.F2d.1510.92-15655.html) 与 [Sony v. Connectix, 203 F.3d 596](https://law.resource.org/pub/us/case/reporter/F3/203/203.F3d.596.99-15852.html)
- [rea 6.5.0 `docs/binary-diagnostics.md`](https://github.com/morluto/rea/blob/rea-agents-6.5.0/docs/binary-diagnostics.md) 与 [`docs/ghidra-provider.md`](https://github.com/morluto/rea/blob/rea-agents-6.5.0/docs/ghidra-provider.md)
