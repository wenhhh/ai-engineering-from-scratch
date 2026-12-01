# 节、段、权限与熵

第 2 阶段，共 6 阶段。本阶段使用第 [32](../../../../../phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md) 课的节头表，以及第 [40](../../../../../phases/13-tools-and-protocols/40-linking-loading-and-stripped-binaries/docs/en.md) 课中三种格式的段表与节表。

## 本阶段构建内容

你需要在 `layout` 模块中编写五个函数：

- `shannon_entropy(data)` 返回每字节比特数，四舍五入到 4 位小数。
- `sections(data)` 列出每个节，并附带权限字符串及其字节的熵。
- `segments(data)` 列出 ELF 程序头与 Mach-O 段。
- `section_at_offset(section_list, offset)` 与 `section_at_address(section_list, address)` 查找文件偏移量或虚拟地址所属的节，供第 4、5 和 6 阶段使用。

## 为什么重要

节（section）告诉你链接编辑器生成了什么，段（segment）告诉你加载器以何种权限映射了什么。一个同时具有可写和可执行权限的节，或者熵值接近 8 的数据节，都是审阅者在发布前必须看到的事实。熵衡量字节值分布的均匀程度：当全部 256 个值等概率出现时，最大值为每字节 8 比特；全零填充则为 0。在测试夹具中，代码节的熵在 5.5 到 5.9 之间，字符串节在 4.0 到 4.7 之间，段间填充为 0.0，而压缩或加密数据会接近 8。

每种格式将权限存储在不同的位置：

| 格式 | 位置 | 标志位 |
|---|---|---|
| ELF 节 | `sh_flags` | `SHF_WRITE 0x1`、`SHF_ALLOC 0x2`、`SHF_EXECINSTR 0x4` |
| ELF 段 | `p_flags` | `PF_X 0x1`、`PF_W 0x2`、`PF_R 0x4` |
| COFF 与 PE 节 | `Characteristics` | `MEM_EXECUTE 0x20000000`、`MEM_READ 0x40000000`、`MEM_WRITE 0x80000000` |
| Mach-O 段 | `initprot`、`maxprot` | `VM_PROT_READ 1`、`VM_PROT_WRITE 2`、`VM_PROT_EXECUTE 4` |

不带 `SHF_ALLOC` 的 ELF 节不会被加载，因此其权限字符串为 `"---"`。Mach-O 节自身没有权限位，而是继承同名段的 `initprot`。在 Mach-O 目标文件中，唯一的段名称为空，此时使用指令属性（`0x80000400`）判定 `"r-x"`，其余节则使用 `MACHO_SEGMENT_PERMS` 表。

## 推演一个具体案例

tally 目标文件的 ELF 格式在 `e_shoff` 1320 处有 13 个 64 字节的节头。第 2 项是 `.text`。它的 `sh_flags` 为 `0x6`，表示设置了 `SHF_ALLOC` 和 `SHF_EXECINSTR`，清除了 `SHF_WRITE`，因此权限为 `"r-x"`。其 `sh_offset` 为 64，`sh_size` 为 `0x13c`（316）。第 5 项是 `.bss`，类型为 `SHT_NOBITS`（8）。它的大小为 4，但在文件中不占字节，因此 `file_size` 为 0，熵为 0.0。

现在计算 15 字节字符串 `tally report v3` 的熵。统计每个字节值：

| 字节 | 计数 | p | p log2(1/p) |
|---|---|---|---|
| `t`、`l`、`r`、空格 | 各 2 次 | 2/15 | 各 0.3876 |
| `a`、`y`、`e`、`p`、`o`、`v`、`3` | 各 1 次 | 1/15 | 各 0.2605 |

总和为 4 × 0.3876 + 7 × 0.2605 = 3.3736 比特/字节。字节串 `aabb` 的熵恰好为 1.0，而 0 到 255 共 256 个值各出现一次时熵恰好为 8.0。

在 arm64 可执行文件中，`__TEXT,__text` 为 768 字节、熵为 5.8595，`__TEXT,__cstring` 的熵为 4.6413，`__DATA,__common` 为零填充且 `file_size` 为 0。`__PAGEZERO` 段映射 4 GiB，不占文件字节，权限为 `"---"`。

```figure
pj-binary-inspector-2
```

拖动滑块设置某个区域包含多少种不同字节值，以及最常见字节出现的频率。实验会根据你选择的标志位计算熵和权限字符串。

## 实现契约

`shannon_entropy(data: bytes) -> float`：输入为空时返回 0.0。否则 H = 对所有字节值求 p × log2(1/p) 之和，其中 p = count / length，并用 `round(value, 4)` 四舍五入。

`sections(data: bytes) -> list[dict]`，每个节对应一个字典，且严格包含以下键：

| 键 | ELF | COFF 目标文件 | PE 映像 | Mach-O |
|---|---|---|---|---|
| `index` | 节头索引（跳过索引 0） | 从 1 开始 | 从 1 开始 | 跨所有段从 1 开始 |
| `name` | 来自 `.shstrtab` | 8 字节名称，或 `/n` 指向字符串表 | 同左 | `sectname` |
| `segment` | `None` | `None` | `None` | `segname` |
| `type` | `ELF_SECTION_TYPES` 名称 | `"code"`、`"initialized"`、`"uninitialized"`、`"other"` | 同左 | `MACHO_SECTION_TYPES` 名称 |
| `addr` | `sh_addr` | 0 | `ImageBase + VirtualAddress` | `addr` |
| `offset` | `sh_offset` | `PointerToRawData`，无文件字节时为 0 | 同左 | `offset`，零填充节为 0 |
| `size` | `sh_size` | `SizeOfRawData` | `VirtualSize` | `size` |
| `file_size` | `NOBITS` 为 0，否则为 `sh_size` | 未初始化数据为 0 | `min(SizeOfRawData, VirtualSize)` | 零填充类型为 0 |
| `perms` | 来自 `sh_flags` | 来自 `Characteristics` | 同左 | 来自所属段 |
| `code` | `SHF_EXECINSTR` | `CNT_CODE 0x20` 或 `MEM_EXECUTE` | 同左 | 指令属性 |
| `entropy` | 对 `data[offset:offset + file_size]` 计算 | 同左 | 同左 | 同左 |

当节的文件字节越出文件末尾时抛出 `FormatError`。当 Mach-O 的 `LC_SEGMENT_64` 空间不足以容纳其 `nsects` 个 80 字节条目时，也抛出错误。

`segments(data: bytes) -> list[dict]` 返回 `{"name", "addr", "size", "offset", "file_size", "perms", "max_perms", "entropy"}`。ELF 名称来自 `ELF_SEGMENT_TYPES` 且 `max_perms` 为 `None`。Mach-O 使用 `segname`、`vmsize`、`initprot` 和 `maxprot`。可重定位 ELF、COFF 目标文件和 PE 映像返回 `[]`，因为 PE 映像直接映射各个节。

`section_at_offset(section_list, offset)` 返回文件范围包含该偏移量且 `file_size` 最小的节，若无则返回 `None`。`section_at_address(section_list, address)` 返回 `[addr, addr + size)` 包含该地址的第一个节，若无则返回 `None`。

## 验证并检查

```bash
python3 scripts/project_test.py binary-inspector --stage 2 --path learning-artifacts/binary-inspector --strict
```

测试会将名称、大小与偏移量同相同文件的 `llvm-objdump -h` 和 `otool -l` 输出对比，并检查上述熵值。

## 探查失效边界

- 将 `.text` 的 `sh_offset` 设为接近文件末尾的值。`sections` 必须在对截断切片计算熵之前抛出错误。
- 将 Mach-O `__PAGEZERO` 命令的 `nsects` 增大到 40。该命令本身只有 72 字节，因此节条目会与下一条命令重叠。
- 对比 `.bss` 与 `__common`。若工具对零填充节按 `size` 读取字节，就会算出属于其他区域的字节熵。
- 观察 `__DATA_CONST`。它在文件中的 `initprot` 为 `"rw-"`。`SG_READ_ONLY` 标志告诉 dyld 在应用第 4 阶段的修正后将其设为只读。

## 扩展练习

- 标记所有同时具备可写和可执行权限的区域。
- 为代码节添加长度为 256 字节的滑动窗口熵曲线。
- 读取 ELF 的 `GNU_RELRO` 程序头，并报告它覆盖了哪些节。

## 参考资料

- [System V gABI，节](https://www.sco.com/developers/gabi/latest/ch4.sheader.html)与[程序头](https://www.sco.com/developers/gabi/latest/ch5.pheader.html)
- [Microsoft PE 格式，节标志](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format#section-flags)
- [Apple mach-o/loader.h](https://github.com/apple-oss-distributions/xnu/blob/main/EXTERNAL_HEADERS/mach-o/loader.h)
- [Shannon, "A Mathematical Theory of Communication", 1948](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)
