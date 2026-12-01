# 识别格式并解析文件头

第 1 阶段，共 6 阶段。先阅读[项目 README](../../../README.md)。本阶段应用第 [32](../../../../../phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md) 课的 ELF 文件头读取器，并结合第 [40](../../../../../phases/13-tools-and-protocols/40-linking-loading-and-stripped-binaries/docs/en.md) 课的表格加入 COFF、PE32+ 与 Mach-O 支持。

## 本阶段构建内容

你需要在 `formats` 模块中编写三个函数：

- `detect_format(data)` 读取前几个字节，返回 `"elf64"`、`"coff"`、`"pe"` 或 `"macho64"`。
- `parse_header(data)` 对全部四种格式返回统一的字典结构。
- `load_commands(data)` 按文件顺序返回 Mach-O 加载命令。

后续每个阶段都会先调用 `parse_header`。如果文件头解析有误，后面的所有节、符号和修正项都会随之出错。

## 为什么重要

文件扩展名并不能确定二进制文件的格式。clang 生成的 `.o` 文件既可能是 ELF 也可能是 Mach-O。`.obj` 文件是 COFF 目标文件，完全没有魔数。检查器必须根据字节本身作出判断，并且必须拒绝无法正确读取的文件。如果工具靠猜测继续执行，就会打印出看似正确实则错误的表格。

本项目的四种格式均为小端序。提供的辅助函数 `unpack(fmt, data, offset)` 使用 `struct.unpack_from` 读取单条记录，并在记录越出文件末尾时抛出 `FormatError`。对每次读取都使用该函数，这样截断的文件总能以指明偏移量的错误消息失败。

## 推演一个具体案例

已剥离的 arm64 构建的前 32 个字节如下：

```text
cf fa ed fe 0c 00 00 01 00 00 00 00 02 00 00 00
12 00 00 00 a8 05 00 00 85 00 20 00 00 00 00 00
```

按八个小端序 32 位字段（`<IiiIIIII`）读取它们：

| 字段 | 字节 | 值 | 含义 |
|---|---|---|---|
| magic | `cf fa ed fe` | `0xfeedfacf` | Mach-O 64，小端序 |
| cputype | `0c 00 00 01` | `0x0100000c` | arm64（带 64 位标志的 `CPU_TYPE_ARM`） |
| filetype | `02 00 00 00` | 2 | `MH_EXECUTE`，因此 kind 为 `"executable"` |
| ncmds | `12 00 00 00` | 18 | 后续共有 18 条加载命令 |
| sizeofcmds | `a8 05 00 00` | 1448 | 共占用第 32 至 1480 字节 |
| flags | `85 00 20 00` | `0x00200085` | `MH_NOUNDEFS`、`MH_DYLDLINK`、`MH_TWOLEVEL`、`MH_PIE` |

加载命令从偏移量 32 开始。每条都以 `cmd` 和 `cmdsize` 开头。第一条是 `LC_SEGMENT_64`（`0x19`），下一条从 32 加上其 `cmdsize` 处开始。这 18 条中有一条是 `LC_MAIN`（`0x80000028`），其 `entryoff` 为 `0x5e8`。`__TEXT` 段起始于虚拟地址 `0x100000000`，因此入口点为 `0x1000005e8`，即未剥离构建中 `_main` 的地址。

其余格式遵循相同模式：

- ELF：`7f 45 4c 46`，随后 `EI_CLASS` 为 2（64 位）且 `EI_DATA` 为 1（小端序）。`e_type` 为 1 表示可重定位文件。`e_machine` 为 62（`0x3e`）表示 x86-64。tally 目标文件的 `e_shnum` 为 13、`e_shstrndx` 为 1。
- COFF 目标文件：无魔数。字节 `64 86` 表示机器类型 `0x8664`，随后的 `0a 00` 表示 10 个节。`SizeOfOptionalHeader` 为 0，这正是它作为目标文件的标志。
- PE 映像：偏移量 0 处为 `MZ`，`0x3c` 处的 `e_lfanew` 为 `0x40`，且 `0x40` 处为 `PE\0\0`。可选头从 `0x58` 开始，魔数为 `0x20b`（PE32+）。`AddressOfEntryPoint` 为 `0x1000`，加上 `ImageBase` `0x140000000` 得到入口点 `0x140001000`。

```figure
pj-binary-inspector-1
```

在交互实验中选择一种格式并修改字段。实验会执行与 `detect_format` 相同的判定逻辑，并显示哪一项检查最先失败。

## 实现契约

`detect_format(data: bytes) -> str`

- 少于 4 个字节：抛出 `FormatError`。
- `\x7fELF`：要求 `EI_CLASS` 为 2 且 `EI_DATA` 为 1，否则抛出包含 "ELF64" 或 "little-endian" 的 `FormatError`。返回 `"elf64"`。
- `MZ`：在 `0x3c` 处读取 `e_lfanew`，并要求该位置为 `PE\0\0`。返回 `"pe"`。
- 按小端序字读取为 `0xfeedfacf`：返回 `"macho64"`。若为 `0xfeedface`（"32-bit"）或 `ca fe ba be`（"universal"）则抛出错误。
- 否则，若前 20 个字节可解析为一个 COFF 文件头，且机器类型在 `COFF_MACHINES` 中、`SizeOfOptionalHeader` 为 0 且节数量在 1 到 96 之间，则返回 `"coff"`。
- 其他情况：抛出 `FormatError("unknown format: ...")`。

`parse_header(data: bytes) -> dict` 返回：

```python
{
    "format": "elf64" | "coff" | "pe" | "macho64",
    "arch": "x86_64" | "arm64" | ...,
    "bits": 64,
    "endian": "little",
    "kind": "relocatable" | "executable" | "shared" | ...,
    "entry": int | None,
    "fields": {...},
}
```

后续阶段和测试会读取以下必需的 `fields` 键：

- ELF：`e_type`、`e_machine`、`e_flags`、`e_phoff`、`e_phnum`、`e_shoff`、`e_shnum`、`e_shstrndx`。当文件头表越出文件末尾时抛出错误。若条目大小不是 64（节）或 56（程序头），或者 `e_shstrndx` 不小于 `e_shnum`，也抛出错误。可重定位文件的 `entry` 为 `None`。
- COFF 与 PE：`machine`、`number_of_sections`、`time_date_stamp`、`pointer_to_symbol_table`、`number_of_symbols`、`size_of_optional_header`、`characteristics` 以及 `section_table`（第一个节条目的文件偏移量）。
- PE 额外包含 `magic`、`entry_rva`、`image_base`、`section_alignment`、`file_alignment`、`size_of_image`、`size_of_headers`、`subsystem`、`dll_characteristics`、`dll_flags`（来自 `DLL_CHARACTERISTICS` 的名称）以及 `data_directories`（从 `PE_DIRECTORIES` 中的名称映射到非零条目的 `{"rva", "size"}` 字典）。拒绝魔数 `0x10b`（PE32）。当 characteristics 第 `0x2000` 位（DLL）置位时，`kind` 为 `"shared"`。
- Mach-O：`cputype`、`filetype`、`ncmds`、`sizeofcmds`、`flags`、`flag_names` 以及 `load_commands`（名称列表）。

`load_commands(data: bytes) -> list[dict]` 为每条命令返回 `{"cmd", "name", "offset", "size"}`。名称取自 `LOAD_COMMANDS`，未知值则表示为 `LC_0x...`。当 `sizeofcmds` 越出文件范围，或者某条命令的 `cmdsize` 小于 8、不是 8 的倍数或越出 `sizeofcmds` 时抛出错误。

## 验证并检查

在仓库根目录执行一次初始化，然后进行评分：

```bash
python3 scripts/project_test.py binary-inspector --init learning-artifacts/binary-inspector
python3 scripts/project_test.py binary-inspector --stage 1 --path learning-artifacts/binary-inspector --strict
```

全新工作区会因 `not implemented yet: stage 1: implement parse_header` 失败。测试会检查全部四种格式、按 `otool -l` 顺序排列的 18 条 Mach-O 加载命令、`llvm-objdump -p` 打印的 PE 字段、五种被拒绝的变体以及保留测试程序。

## 探查失效边界

- 将 ELF 的 `e_shoff` 设为接近文件末尾的值。`parse_header` 必须在读取任何节之前抛出错误。
- 将 Mach-O 文件第一条命令的 `cmdsize` 设为 0。若不检查大小，循环将永远读取同一条命令。
- 将 `e_lfanew` 设为超出 PE 文件末尾的值。`unpack` 的边界检查必须指明该偏移量。
- 传入一份 C 源码文件。最后的 COFF 检查必须拒绝它，因为其中的机器字段不匹配。

## 扩展练习

- 通过读取 32 位字段布局支持 ELF32 与 PE32，同时保持输出结构一致。
- 读取通用 Mach-O 中的单个切片：fat 文件头列出了每种架构的偏移量与大小。
- 将 `LC_BUILD_VERSION` 解码为平台与最低系统版本。

## 参考资料

- [System V gABI，ELF 文件头](https://www.sco.com/developers/gabi/latest/ch4.eheader.html)
- [Microsoft PE 格式文档](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format)
- [Apple mach-o/loader.h](https://github.com/apple-oss-distributions/xnu/blob/main/EXTERNAL_HEADERS/mach-o/loader.h)
- [Python struct 模块](https://docs.python.org/3/library/struct.html)
