# 导入、导出、重定位与链式修正

第 4 阶段，共 6 阶段。本阶段实现第 [40](../../../../../phases/13-tools-and-protocols/40-linking-loading-and-stripped-binaries/docs/en.md) 课中的链接表：重定位记录、PE 导入表与导出表目录、Mach-O 链式修正以及导出 trie 树。重定位字段源自第 [32](../../../../../phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md) 课。

## 本阶段构建内容

你需要在 `linkage` 模块中编写五个函数：

- `uleb128(data, offset)` 解码一个无符号 LEB128 值。
- `relocations(data)` 列出 ELF、COFF 与 Mach-O 重定位记录以及 PE 基址重定位。
- `imports(data)` 列出文件从外部依赖的符号以及接收各地址的槽位。
- `exports(data)` 列出文件向外提供的符号。
- `chained_fixups(data)` 解码已链接 Mach-O 文件的每一个修正字。

## 为什么重要

目标文件中调用指令或指针所在处的字节通常为零，重定位记录说明了链接编辑器会在那里写入什么。在已链接的映像中，加载器会在程序运行前填充导入槽位。在现代 macOS 上，修正信息就保存在指针槽位自身之中，以链式 64 位字的形式存放。如果反汇编器直接读取这些槽位而不解码，就会报告一个指向根本不存在地址的指针。第 40 课正是从这个典型错误讲起的。

各格式的记录布局如下：

| 格式 | 记录格式 | 字段 |
|---|---|---|
| ELF `Elf64_Rela` | `<QQq`，24 字节 | 偏移量、`r_info`（高 32 位为符号索引，低 32 位为类型）、addend |
| COFF 重定位 | `<IIH`，10 字节 | 偏移量、原始符号索引、类型。无 addend 字段。 |
| Mach-O `relocation_info` | `<iI`，8 字节 | 地址，随后是 symbolnum:24、pcrel:1、length:2、extern:1、type:4 |
| PE 基址重定位块 | `<II` 后接 `<H` 条目 | 页 RVA、块大小，随后是类型（高 4 位）与页内偏移（低 12 位） |

## 推演一个具体案例

ELF。tally 目标文件的第一条 `.rela.text` 记录偏移量为 `0x15`，`r_info` 为 `0x0000000a00000002`（符号索引 10，类型 2），addend 为 -4。类型 2 是 `R_X86_64_PC32`，符号 10 是 `tally_counter`。`llvm-objdump -r` 打印结果为 `0000000000000015 R_X86_64_PC32 tally_counter-0x4`。

PE 导入表。小型 PE 映像的导入目录位于 RVA `0x2000`，`.rdata` 节将其映射到文件偏移 `0x400`。20 字节描述符为：查找表 `0x2028`、时间戳 0、前向引用 0、名称 `0x2096`、地址表 `0x2048`。名称 RVA 指向 `kernel32.dll`。查找表包含三个 64 位条目和一个零条目。每项的第 63 位均为 0，因此每项都是提示（hint）与名称的 RVA：hint 0 `GetStdHandle`、hint 1 `WriteConsoleA`、hint 2 `ExitProcess`。第 *i* 个导入的槽位为 `ImageBase + 0x2048 + 8 * i`：`0x140002048`、`0x140002050`、`0x140002058`。

Mach-O 链式修正。`LC_DYLD_CHAINED_FIXUPS` 指向 `__LINKEDIT` 中的 152 字节。文件头包含七个 32 位字段：

```text
00 00 00 00  20 00 00 00  50 00 00 00  60 00 00 00  04 00 00 00  01 00 00 00  00 00 00 00
version 0    starts 32    imports 80   symbols 96   count 4      format 1     names 0
```

在偏移量 32 处，`seg_count` 为 5，每个段对应一个起始偏移。只有第 2 段（`__DATA_CONST`）具有起始偏移 24。在 32 + 24 处，`dyld_chained_starts_in_segment` 读取结果为：大小 24、页大小 `0x4000`、指针格式 6（`DYLD_CHAINED_PTR_64_OFFSET`）、段偏移 `0x4000`、页数 1、页起始位置 0。

修正链从 `__DATA_CONST` 的文件偏移（`0x4000`）加上第 0 页再加 0 处开始。依次读取每个 64 位字：

| 偏移量 | 原始值 | 第 63 位 | next（第 51 至 62 位） | 解码结果 |
|---|---|---|---|---|
| `0x4000` | `0x8010000000000000` | 1，bind | 2（8 字节） | 序号 0 |
| `0x4018` | `0x8010000000000003` | 1，bind | 2 | 序号 3 |
| `0x4020` | `0x001000000000098d` | 0，rebase | 2 | 目标 `0x98d` + `0x100000000` |
| `0x4038` | `0x000000000000099a` | 0，rebase | 0，结束 | 目标 `0x10000099a` |

偏移量 80 处的导入表包含 32 位条目：库序号（8 位）、weak（1 位）、名称偏移（23 位）。第 3 项为 `0x5c01`：序号 1、非 weak、名称偏移 46，而偏移 96 + 46 处存放 `_puts`。库序号 1 对应第一条 `LC_LOAD_DYLIB`，即 `/usr/lib/libSystem.B.dylib`。因此 `0x100004018` 处的槽位接收 `_puts` 的地址，与 `dyld_info -fixups` 的打印输出完全一致。

该 dylib 的导出 trie 以 `00 01 5f 74 61 6c 6c 79 5f 00 53` 开头：终端大小为 0、1 个子节点、边为 `_tally_`、子节点位于偏移量 `0x53`。每个终端节点保存 ULEB128 标志和相对于映像基址的 ULEB128 偏移量。`_tally_sum` 位于 `0x4a8`。strip 会移除 dylib 中的 `LC_SYMTAB` 记录，但会保留这棵 trie 树，因为 dyld 通过它进行绑定。

```figure
pj-binary-inspector-4
```

在交互实验中输入一个 64 位修正字。实验会将其拆分为位字段、判断是 bind 还是 rebase，并计算下一个偏移量和目标地址。

## 实现契约

`uleb128(data: bytes, offset: int) -> tuple[int, int]`：返回解码值和紧随其后的偏移量。如果在遇到第 7 位为 0 的字节前数据已结束，或超过 10 个字节仍未结束，则抛出 `FormatError`。

`relocations(data: bytes) -> list[dict]`，每条为 `{"section", "offset", "type", "symbol", "addend"}`：

- ELF：读取每个 `RELA`（24 字节，带显式 addend）和 `REL`（16 字节，addend 为 `None`）节。`section` 为 `sh_info`（即被修补的节）的名称。符号来自 `sh_link` 指向的表。类型名称为 `R_X86_64_` 或 `R_AARCH64_` 加上所提供表中的名称，或直接为数字。
- COFF：按表顺序读取每个节的记录，类型为 `IMAGE_REL_AMD64_` 加上名称，addend 为 `None`。符号索引需计入辅助记录。
- PE：读取来自 `basereloc` 目录的基址重定位。跳过类型 0（填充）。`offset` 为 RVA，`symbol` 为 `None`，类型 10 对应 `IMAGE_REL_BASED_DIR64`。
- Mach-O：读取每个节的记录。`ARM64_RELOC_ADDEND` 记录（类型 10）为下一条记录携带一个有符号 24 位 addend，本身不列入输出列表。当 `extern` 为 0 时，`symbolnum` 是从 1 开始计数的节编号。
- 当记录引用了不存在的符号或节时抛出 `FormatError`。

`imports(data: bytes) -> list[dict]`，每条为 `{"name", "library", "slots", "hint", "ordinal"}`：

- PE：每个查找表条目对应一行。第 63 位置位表示按序号导入（`name` 为 `"#n"`）。`slots` 保存 IAT 槽位的绝对地址。
- 带链式修正的 Mach-O：每个链式导入对应一行，`ordinal` 为其索引，`slots` 列出使用它的所有 bind 地址。
- 其他情况：来自第 3 阶段的未定义全局符号，每个名称出现一次，`slots` 为空。Mach-O 行从 `library_ordinal` 获取 `library`。

`exports(data: bytes) -> list[dict]`，每条为 `{"name", "address", "ordinal", "forwarder"}`：

- PE：读取导出目录。名称 *k* 映射到地址条目 `ordinals[k]`，导出的序号为该索引加上 ordinal base。指向导出目录内部的地址为转发器（forwarder）字符串。
- 带有非空 `LC_DYLD_EXPORTS_TRIE` 的 Mach-O：读取该 trie 并按名称排序，address = `__TEXT` 基址 + 偏移量。
- 其他情况：已定义的全局和弱符号，排除 section、file、`*ABS*` 和 `*DEBUG*` 条目。若文件包含 `.dynsym`，则仅使用 .dynsym。

`chained_fixups(data: bytes) -> dict` 返回 `{"header", "imports", "fixups"}`。对于不含 `LC_DYLD_CHAINED_FIXUPS` 的文件，返回 `{"header": None, "imports": [], "fixups": []}`。

- `header`：`{"version", "imports_count", "imports_format", "pointer_formats"}`。
- `imports`：`{"index", "name", "library", "weak", "addend"}`。支持导入格式 1、2 和 3。库序号 `0`、`-1` 和 `-2` 分别对应 `"self"`、`"main-executable"` 和 `"flat-lookup"`。
- `fixups`：`{"offset", "address", "section", "raw", "next", "kind"}`，对于 bind 额外包含 `ordinal`、`name`、`library`、`addend`，对于 rebase 则包含 `target`。支持指针格式 2 和 6。格式 6 会将 `__TEXT` 基址加到 target 上。
- 遇到非零版本、压缩名称、不受支持的格式或多起点页面时抛出 `FormatError`。对于越出导入表范围的 bind 序号，以及离开当前页面的修正链，也抛出错误。

## 验证并检查

```bash
python3 scripts/project_test.py binary-inspector --stage 4 --path learning-artifacts/binary-inspector --strict
```

测试会将输出同 `llvm-objdump -r`、`llvm-objdump -p` 以及 `dyld_info -fixups -exports` 对比，并输入损坏的修正链、trie 树和重定位记录。

## 探查失效边界

- 将第一个修正字的 `next` 字段设为 `0xfff`。下一个字将位于其后 `0x3ffc` 字节处，超出当前页面。若不检查页面边界，读取器会跟随指针读入无关数据。
- 在只有 4 个导入的情况下将 bind 序号设为 50。解码器必须抛出错误，而不能从表外打印一个名称。
- 将 trie 子节点指回偏移量 0。没有已访问集合（visited set）的读取器会陷入死循环。
- 观察位于 `0x102` 的 `bucket_names` 的 COFF 重定位，以及同一位置的 ELF 记录。ELF 记录携带 addend -4，而 COFF 类型 `REL32` 已将 -4 内置其中。

## 扩展练习

- 为使用 `-no_fixup_chains` 链接的文件解码 `LC_DYLD_INFO_ONLY` 绑定操作码。
- 读取 ELF 的 `.dynamic` 节，并列出共享对象依赖的 `DT_NEEDED` 库。
- 读取 PE 的延迟加载导入目录。

## 参考资料

- [System V gABI，重定位](https://www.sco.com/developers/gabi/latest/ch4.reloc.html)与 [AMD64 psABI](https://gitlab.com/x86-psABIs/x86-64-ABI)
- [Microsoft PE 格式：COFF 重定位、.idata 与 .edata 节、基址重定位](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format)
- [Apple dyld，mach-o/fixup-chains.h](https://github.com/apple-oss-distributions/dyld/blob/main/include/mach-o/fixup-chains.h)
- [Apple mach-o/loader.h，导出 trie](https://github.com/apple-oss-distributions/xnu/blob/main/EXTERNAL_HEADERS/mach-o/loader.h)
- [DWARF 5 第 7.6 节，LEB128](https://dwarfstd.org/doc/DWARF5.pdf)
