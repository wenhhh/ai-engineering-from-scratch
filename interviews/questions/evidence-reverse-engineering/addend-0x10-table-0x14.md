---
id: addend-0x10-table-0x14
title: 返回表位于 0x14 而重定位加数写着 0x10
card: evidence-reverse-engineering
kind: code-reading
level: 2
roles: [applied-ai-engineer, agentic-ai-engineer]
rounds: [coding, screen]
tags: [reverse-engineering, elf, relocation, symbol-table, file-offset]
minutes: 8
lessons: [phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch, phases/13-tools-and-protocols/33-disassembly-and-control-flow]
manuals: []
practice: []
cheatsheet: [re-from-scratch-tools]
related: []
updated: 2026-11-03
---

在一个 ELF 可重定位目标文件中，待测符号 `grade` 具有 `st_value 0x10`、`st_size 46`、位于 `.text` 节；`.text` 具有 `sh_offset 0x40` 和 `sh_addr 0`。重定位表在偏移 `0x36` 处有一条类型为 `R_X86_64_PC32`、目标符号为 `.rodata`、加数（addend）为 `0x10` 的记录，而位于 `0x33` 的指令是 `leaq (%rip), %rcx`，其最后四个字节为零。请回答三个问题：`grade` 对应文件中的哪些字节、这四个零字节会变成什么、以及为什么返回值表从 `.rodata+0x14` 开始而加数却是 `0x10`。

## Short answer

目标函数符号在二进制文件中的文件偏移量计算公式为 `sh_offset + st_value - sh_addr`，在此即为 `0x40 + 0x10`，因此 `grade` 对应文件偏移 `0x50` 处的 46 个字节，而单独的 `st_value` 只是节内偏移，并非文件位置。这四个零字节是 RIP 相对寻址操作数的位移字段，链接编辑器会向其中写入 `S + A - P`，即符号值加上加数再减去该字段自身地址。处理器在执行时会将该位移加到下一条指令的地址 `0x3a` 上，该地址正好位于字段之后四个字节处，因此最终目标是 `.rodata + 0x10 + 4 = .rodata + 0x14`；加数中扣除了从位移字段到指令末尾之间的那四个字节。

## Full answer

### 指向其他表的表结构

整个文件中只有 ELF 文件头位于固定位置。其余每个结构都需要通过另一张表里存放的偏移来定位：`e_shoff` 指向节头表，`sh_offset` 指向某个节的原始字节，`st_value` 是 `st_shndx` 所指节内的偏移，而目标文件中的 `sh_addr` 为零。长度与起始地址同样关键：`grade` 结束于 `.text` 偏移 `0x3e`，紧随其后的两个字节 `66 90` 是编译器为让下一个函数对齐到 16 字节边界而插入的 `nop`。它们不属于任何符号，反汇编器会在 `st_size` 处停止，字节比对也会将它们屏蔽。

### 三种重定位结果

| 类型 | 公式 | 链接编辑器的处理 |
|---|---|---|
| 指向已定义符号的 `R_X86_64_PC32` | `S + A - P` | 写入相对距离并消除该记录 |
| 指向未定义函数的 `R_X86_64_PLT32` | `L + A - P` | 若符号仍可被抢占则生成 PLT 表项与 GOT 槽位；若链接时绑定该符号则直接写入距离 |
| 位置无关镜像中的 `R_X86_64_64` | `S + A` | 为加载器保留一条相对重定位记录 |

测试夹具中的每一个 RIP 相对寻址操作数都存在同样的四字节补偿：调用 `grade` 的指令出于同样原因也带有 `grade-0x4`。`.rodata+0x14` 处的五个字读取结果为 `1, 2, 3, 4, 4`，这正是编译器在 `-O1` 下把 `switch` 语句转换成返回值查找表的方式。

### -O0 下的跳转表使用同样的算术逻辑

在未优化的目标文件中，跳转表本身的每个字节全为零，各个目标仅以五条记录的形式存在于 `.rela.rodata` 中。将 `S + A - P` 应用于偏移 `4k` 处的表项 `k`：存储值为 `.text + A - (.rodata + 4k)`，生成的代码在读取后会把 `.rodata` 基址加回来，因此最终目标为 `.text + A - 4k`。第 0 项为 `0x91`，第 1 项为 `0x8c - 4 = 0x88`，第 2 项为 `0x7f`，第 3 项和第 4 项均为 `0x76`（即共享分支）。

### 当节头表被剥离之后

链接器可以移除节头表并将 `e_shoff` 置零，此时按节遍历的工具什么也看不到。但加载器从不查看节头表：`PT_LOAD` 程序头通过 `p_offset + (address - p_vaddr)` 将虚拟地址映射到文件偏移。链接后的虚拟地址也不是运行时地址，因为位置无关可执行文件（PIE）会加载到内核选定的基址上，只有文件偏移才是稳定不变的坐标。

## Follow-ups

- **Level 2:** 紧跟在 `grade` 后面的那两个字节是什么，它们属于谁？ Expected: 用于对齐填充的 `nop` 指令，不属于任何符号；`st_size` 是反汇编的停止条件。
- **Level 3:** 在 `-O0` 目标文件中跳转表字节全为零，目标地址存在哪里？ Expected: 存在五条重定位记录中；目标等于加数减去 `4k`，而代码执行时会加回跳转表基址。
- **Level 3:** 可执行文件的节头表已被剥离，如何找到某个虚拟地址背后的文件字节？ Expected: 通过 `PT_LOAD` 程序头，计算 `p_offset + (address - p_vaddr)`。
- **Level 4:** 反编译器在某个绝对地址下将该表显示为 `DAT_` 名称，如何与 `.rodata+0x14` 对应起来？ Expected: 反编译器将该目标文件加载到了它自己选择的基址并应用了重定位；减去它分配给 `.rodata` 的基址，得到的偏移正是 `0x14`。

## Wrong answers

- "`grade` 位于文件偏移 `0x10` 处。" 那只是 `.text` 节内的 `st_value`；计算文件偏移必须加上 `sh_offset`。
- "表从 `0x10` 开始，因为加数写的就是 0x10。" 加数补偿了字段到指令结尾之间的四个字节；真正目标偏移是 `0x14`。
- "这条指令就是 `lea 0(%rip)`。" 零字节只是留给链接编辑器填充的占位符；真正的操作数由重定位记录指定。

## Taught in

[ELF 读取器课程](../../../phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/)手工推导了文件偏移与加数补偿，而[反汇编课程](../../../phases/13-tools-and-protocols/33-disassembly-and-control-flow/)将同一公式应用到了跳转表分析中。
