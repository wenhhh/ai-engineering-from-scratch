# 读取 ELF 可重定位目标文件

第 1 阶段，共 8 阶段。开始前先阅读[项目先修要求](../../../README.md)。本阶段综合应用[程序剖析：从零实现 ELF 读取器](../../../../../phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md)与[反汇编与控制流](../../../../../phases/13-tools-and-protocols/33-disassembly-and-control-flow/docs/en.md)中的重定位部分。

## 你将构建什么

你将构建所有后续阶段都要依赖的加载器。它接收一个 ELF64 小端 x86-64 可重定位目标文件（`ET_REL`）的字节序列，并返回：

- 所有节头，包含各自的节名与字节内容；
- 符号表，包含名称、值、大小、类型、绑定属性与所属节名；
- 每条 RELA 记录，按其修补的节分组并按偏移量排序；
- 逐个函数的信息：函数字节、内部重定位记录以及紧随其后的对齐填充字节。

此外，它还负责将重定位记录解析为链接之后指向的目标位置。

## 为什么重要

可重定位目标文件是 `clang -c` 的输出。由于链接器尚未运行，凡是引用另一节的地址都只是一个全零字节字段外加一条 RELA 记录。`band` 的跳转表、`-O1` 下的查找表以及对其他函数的每次调用，都只能通过这些记录看到。如果加载器丢弃了它们，第 3 阶段就找不到跳转表，第 7 阶段就无法命名查找表，第 8 阶段也会去比较本应由链接器改写的字节。

函数符号给出起始地址与大小。前一个函数结束到下一个函数开始之间的字节是对齐填充。第 3 阶段会用线性扫描解码这些填充字节，以演示线性扫描与递归下降产生分歧的位置，因此加载器需要将其单独报告。

## 推演一个具体案例

自己构建夹具，或直接使用已提交的目标文件。目标文件的编译命令为：

```bash
clang -target x86_64-unknown-linux-gnu -O1 -fno-asynchronous-unwind-tables -c samples.c -o samples-x86_64-O1.o
```

`samples-x86_64-O1.o` 的文件头以 `7f 45 4c 46 02 01` 开头：魔数、`ELFCLASS64`（2）以及小端序（1）。在偏移 16 处，`e_type` 为 1（`ET_REL`），`e_machine` 为 62（`EM_X86_64`）。节头表位于 `e_shoff`，每个表项占 64 字节，前五个节的名称分别是空节、`.strtab`、`.text`、`.rela.text` 与 `.rodata`。`.text` 节总长为 0xb2 字节。

按地址排序的五个函数符号及其大小如下：

| 名称 | 值 | 大小 | 下一函数起点 | 填充字节数 |
|---|---|---|---|---|
| `tenths_and_fifths` | 0x0 | 0x23 | 0x30 | 13 |
| `thirds` | 0x30 | 0x1a | 0x50 | 6 |
| `band` | 0x50 | 0x17 | 0x70 | 9 |
| `fold` | 0x70 | 0x26 | 0xa0 | 10 |
| `record` | 0xa0 | 0x12 | 0xb2 | 0 |

`band` 包含一条重定位记录。`.rela.text` 中的记录满足 `r_offset` 为 0x5f、类型为 2（`R_X86_64_PC32`）、符号为 `.rodata` 节符号、加数（addend）为 -4。在函数内部，其偏移为 0x5f - 0x50 = 0xf。

该字段属于指令 `leaq (%rip), %rcx`，后者起始于 0x5c、结束于 0x63。psABI 规定链接器在 PC 相对字段中写入 S + A - P，其中 S 为符号值，A 为加数，P 为字段地址。处理器会把该字段值加到下一条指令的地址上。于是操作数最终到达：

```text
S + A - P + end = 0 + (-4) - 0x5f + 0x63 = 0
```

该表从 `.rodata+0x0` 开始。其前八个字节为 `05 00 00 00 08 00 00 00`：即 `band` 中 `switch` 语句的取值 5 与 8。

在 `-O0` 下，`.rodata` 本身包含六条重定位记录，对应跳转表的每一项。每一条都是针对 `.text` 的 PC 相对记录；以表基址作为 end 解析后，其目标分别为 0x78、0x81、0x8a、0x93、0x9c 与 0xa5。这些正是 `band` 的六个 case 基本块。

```figure
pj-mini-decompiler-1
```

在实验控件中修改加数、字段偏移量和指令长度。目标位置会随字段到指令末尾的距离同量移动，这也正是 `relocation_target` 在缺少该末尾位置时拒绝解析 PC 相对记录的原因。

## 实现契约

在 `elf` 模块中实现下列接口。起始代码已保留 dataclass、常量、`_cstring`、`_slice`、`section`、`has_section`、`functions`、`relocation_at` 与 `symbolize`。

| 函数 | 契约 |
|---|---|
| `ElfObject(data: bytes)` | 除非数据同时满足 ELF 魔数、`ELFCLASS64`、小端编码、`EM_X86_64`、`ET_REL` 且 `e_shentsize` 为 64，否则抛出 `ElfError`。读取全部节头；`SHT_NOBITS` 没有字节内容。依据 `e_shstrndx` 为节命名，随后设置 `self.symbols` 与 `self.relocations`。任何超出文件边界的表均应抛出 `ElfError`。 |
| `ElfObject._read_symbols() -> list[Symbol]` | 读取每个 `SHT_SYMTAB` 中所有 24 字节的 `Elf64_Sym`，通过 `sh_link` 指向的字符串表命名。类型为 `st_info & 0xf`，绑定属性为 `st_info >> 4`。 |
| `ElfObject._read_relocations() -> dict[str, list[Relocation]]` | 读取每个 `SHT_RELA` 中所有 24 字节的 `Elf64_Rela`，按 `sh_info` 对应节的名称分组并按偏移排序。符号索引越界时抛出 `ElfError`。 |
| `ElfObject.function_extent(name, section=".text") -> (start, end, padding_end)` | 依据函数符号计算：`start` 为符号值，`end` 为 `start + size`，`padding_end` 为下一个函数起点或节大小。未知名称抛出 `ElfError`。 |
| `ElfObject.function(name, section=".text") -> FunctionBytes` | 返回 `[start, end)` 区间内的字节及该区间内的重定位记录（偏移量改为相对于 `start`）。 |
| `relocation_target(relocation, field_end=None) -> Target` | 绝对重定位：`S + A`。PC 相对重定位（`R_X86_64_PC32`、`R_X86_64_PLT32`）：`S + A + (field_end - P)`。PC 相对记录未提供 `field_end` 时抛出 `ValueError`。节符号的 S = 0。 |

CLI 脚手架已随附。完成本阶段后加载器即可运行，完成第 2 阶段后 `disasm` 命令也将开始工作。

## 验证并检查

从仓库根目录初始化一次工作区：

```bash
python3 scripts/project_test.py mini-decompiler --init learning-artifacts/mini-decompiler
python3 scripts/project_test.py mini-decompiler --stage 1 --path learning-artifacts/mini-decompiler --strict
```

全新工作区会以 `not implemented yet: Stage 1: implement ElfObject.__init__` 失败。测试会校验节顺序、上文符号表、`band` 的重定位、`-O0` 下的跳转表目标、留出目标文件以及下述失败用例。

## 失败边界

- 以 `MZ` 开头或仅包含前四个魔数字节的输入会抛出 `ElfError`。
- 32 位类别、大端序数据、其他机器架构或可执行文件（`ET_EXEC`）会抛出 `ElfError` 并指出失败字段。
- 在第 200 字节处截断的文件或 `e_shoff` 越界的文件会抛出 `ElfError`，而不会读取垃圾数据。
- 引用超出符号表末尾的 0xffff 号符号的 RELA 记录会抛出 `ElfError`。
- `relocation_at(".text", 0x60)` 返回 `None`，因为 0x60 位于重定位字段内部而非起始位置。

## 扩展方向

- 读取带有 `SHN_COMMON` 与 `SHN_ABS` 的 `.symtab` 表项，并将其报告为未知节。
- 支持 `R_X86_64_GOTPCREL`，并记录其目标是仅在链接后才存在的 GOT 槽位。
- 通过程序头表与动态符号表读取 `ET_DYN` 共享目标文件。
