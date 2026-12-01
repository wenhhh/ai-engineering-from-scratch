# 符号、字符串表与名称还原

第 3 阶段，共 6 阶段。本阶段读取第 [32](../../../../../phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md) 课的 ELF 符号记录，以及第 [40](../../../../../phases/13-tools-and-protocols/40-linking-loading-and-stripped-binaries/docs/en.md) 课的 COFF 与 Mach-O 符号表。C++ 符号名称相关内容源自第 [41](../../../../../phases/13-tools-and-protocols/41-recovering-data-and-types/docs/en.md) 课。

## 本阶段构建内容

你需要在 `symbols` 模块中编写三个函数：

- `read_cstring(data, offset, end=None)` 读取一个以 NUL 结尾的名称，若在 `end` 之前没有终止符则拒绝。
- `demangle(name)` 将受支持的 Itanium C++ 修饰名转换为源码形式，否则返回 `None`。
- `symbols(data)` 以统一结构返回文件中的每一个符号。

## 为什么重要

符号是审阅者最先查看的名称：构建产物定义了哪些函数、从外部依赖了哪些函数，以及 strip 移除了什么。三种格式都将名称存储为指向字符串表的偏移量。指向表外的名称偏移量是损坏文件中最常见的异常。如果读取器不作检查，就会打印出属于其他表的文本。

三种记录的布局如下：

| 格式 | 记录格式 | 大小 | 字段 |
|---|---|---|---|
| ELF `Elf64_Sym` | `<IBBHQQ` | 24 | 名称偏移、info（高 4 位绑定属性、低 4 位类型）、other、节索引、值、大小 |
| COFF 符号 | `<8sIhHBB` | 18 | 短名称或 `0` 加字符串表偏移、值、有符号节编号、类型、存储类别、辅助记录数 |
| Mach-O `nlist_64` | `<IBBHQ` | 16 | 字符串偏移、`n_type`、`n_sect`、`n_desc`、值 |

## 推演一个具体案例

ELF。tally 目标文件的 `.symtab` 从偏移量 488 开始。第 9 项为：

```text
59 00 00 00 12 00 02 00 00 00 00 00 00 00 00 00 92 00 00 00 00 00 00 00
```

在 `.strtab`（偏移量 1064）中的名称偏移 `0x59` 对应 `tally_sum`。Info `0x12` 表示绑定属性 1（`"global"`）和类型 2（`"func"`）。节索引 2 为 `.text`。值为 0，大小为 `0x92`（146）。`llvm-objdump -t` 打印结果为 `0000000000000000 g F .text 0000000000000092 tally_sum`。

COFF。COFF 目标文件的第 28 条记录为 `00 00 00 00 6c 00 00 00 a0 00 00 00 01 00 20 00 02 00`。前四个字节为零，因此名称位于紧随 36 条记录之后的字符串表偏移量 `0x6c` 处：`tally_scale`。值为 `0xa0`，第 1 节（`.text`），类型 `0x20`（函数），存储类别 2（外部，即 `"global"`），无辅助记录。诸如 `.text` 这样的节符号会带有一条辅助记录。读取时跳过它，但要保留每条记录的原始索引，因为第 4 阶段的重定位也会将辅助记录计入索引。

Mach-O。可执行文件的第 9 项为 `62 00 00 00 0f 01 00 00 40 07 00 00 01 00 00 00`。`n_type` 为 `0x0f`，即 `N_SECT 0x0e` 加上 `N_EXT 0x01`：已定义、全局符号。`n_sect` 为 1 表示 `__text`，其中存放指令，因此类型为 `"func"`。值为 `0x100000740`。第 14 项是 `_puts`，其 `n_type` 为 1（未定义、外部），`n_desc` 为 `0x0100`。`n_desc` 的第 8 至 15 位保存库序号 1，即第一条 `LC_LOAD_DYLIB`。

C++。`names.cpp` 编译后生成 `_ZN5tally5resetEPNS_7CounterE`。按如下步骤解析：

1. `_Z` 表示编码开始。`N ... E` 是嵌套名称：`5tally`、`5reset`。将 `tally` 记录为替换项 `S_`。函数名的最后一部分不记入替换表。
2. 随后是参数列表。`P` 表示指向下一个类型的指针。
3. `N S_ 7Counter E` 是嵌套名称。`S_` 展开为 `tally`，再接 `Counter`。将 `tally::Counter` 记录为 `S0_`。
4. 指针类型 `tally::Counter*` 记为 `S1_`。

结果：`tally::reset(tally::Counter*)`，与 `c++filt` 打印的文本完全相同。

```figure
pj-binary-inspector-3
```

在交互实验中输入一个修饰名，它会展示每个词法单元、随解析增长的替换表以及还原结果。

## 实现契约

`read_cstring(data: bytes, offset: int, end: int | None = None) -> str`：当 `offset` 超出 `[0, end)` 范围或在 `end` 之前没有 NUL 字节时抛出 `FormatError`。使用替换模式解码 UTF-8。

`demangle(name) -> str | None`。受支持的子集：

- `_Z` 与 Mach-O 形式的 `__Z`。
- 普通名称与嵌套名称（`N ... E`）、const 成员函数（`NK`）、构造函数 `C1` `C2` `C3` 与析构函数 `D1` `D2` `D3`，以及表示 `std::` 的 `St`。
- 内置类型 `v b c a h s t i j l m x y f d e w z`，以及 `P`、`R`、`O`、`K`（指针、引用、右值引用、const）。`K` 作为后缀输出：`char const*`。
- 替换项 `S_`、`S0_`、`S1_` 等，序号采用 36 进制数字。
- 仅含单个参数 `v` 的函数输出 `()`。
- 对于未修饰的名称、非字符串输入，以及超出子集的内容（例如模板 `I ... E` 或未定义的替换项）返回 `None`。绝不抛出异常。

`symbols(data: bytes) -> list[dict]`，每个符号对应一个字典：

```python
{"index": int, "name": str, "demangled": str | None, "value": int, "size": int | None,
 "kind": "func" | "object" | "section" | "file" | "notype" | ..., "binding": "local" | "global" | "weak",
 "section": str | None, "defined": bool, "table": "symtab" | "dynsym" | "coff" | "nlist"}
```

- ELF：读取每个 `SYMTAB` 和 `DYNSYM` 节，跳过条目 0，并从 `sh_link` 获取字符串表。节索引 0 为未定义（`None`），`0xfff1` 为 `"*ABS*"`，`0xfff2` 为 `"*COMMON*"`。未命名的节符号使用其所在节的名称。
- COFF：节编号大于 0 时对应节名，-1 为 `"*ABS*"`，-2 为 `"*DEBUG*"`，外部符号节编号为 0 且值非零时为 `"*COMMON*"`。存储类别 103 为 `"file"`。名称与节本身相同且带有一条辅助记录的静态符号为 `"section"`。类型 `0x20` 为 `"func"`。PE 映像没有符号表，因此返回 `[]`。
- Mach-O：跳过调试条目（`n_type & 0xe0`）。`N_SECT` 对应节名，`N_ABS` 为 `"*ABS*"`，值非零的未定义外部符号为 `"*COMMON*"`。为未定义符号添加 `library_ordinal`（`n_desc` 的第 8 至 15 位）。
- `defined` 为 `section is not None`。

## 验证并检查

```bash
python3 scripts/project_test.py binary-inspector --stage 3 --path learning-artifacts/binary-inspector --strict
```

测试会将名称、值、大小、绑定属性和所属节同 `llvm-objdump -t` 与 `nm -m` 进行比较，并将还原名称同 `c++filt` 进行比较。

## 探查失效边界

- 将 ELF 条目 1 的名称偏移设为 `0x7ffffff0`。`symbols` 必须抛出错误，而不能返回空名称。
- 对比未剥离与已剥离的 arm64 构建。strip 保留了五条记录：四条 dyld 绑定所需的未定义导入，以及被动态引用的 `__mh_execute_header`。已剥离的 dylib 则不保留任何记录。
- 尝试 `_Z1fS_`。此时替换表中尚无条目，因此名称还原器必须返回 `None`。
- 诸如 `??_C@_03IMLOALHE@low?$AA@` 的 MSVC 修饰名采用另一套方案，名称还原器对其返回 `None`。

## 扩展练习

- 添加模板实参（`I ... E`）与模板形参（`T_`）。
- 读取 ELF 的 `.gnu.version` 表，并为 `.dynsym` 名称附加 `@GLIBC_2.2.5` 形式的版本号。
- 打印 COFF 的辅助节记录：长度、重定位计数、校验和与 COMDAT 选择方式。

## 参考资料

- [System V gABI，符号表](https://www.sco.com/developers/gabi/latest/ch4.symtab.html)
- [Microsoft PE 格式，COFF 符号表](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format#coff-symbol-table)
- [Apple mach-o/nlist.h](https://github.com/apple-oss-distributions/xnu/blob/main/EXTERNAL_HEADERS/mach-o/nlist.h)
- [Itanium C++ ABI 名称修饰规范](https://itanium-cxx-abi.github.io/cxx-abi/abi.html#mangling)
