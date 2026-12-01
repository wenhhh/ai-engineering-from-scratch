# list_strings

> list_strings 返回 Ghidra 定义为 Data 的每一个字符串，其中既包含加载器元数据和符号片段，也会遗漏任何未被 Ghidra 定义的文本。

你原本期待看到五个等级标签和三个格式化字符串，但 `list_strings` 却返回了 39 项，其中包括 `/usr/lib/dyld`、`_label`、`_` 甚至一个空字符串。每一项都是文件中真实存在的一段字节。对于“Ghidra 已定义的内容”，这份清单是完整的——但也仅限于此。

读完本节后，你可以把这 39 个字符串一一归位到各自的加载命令中，并能准确说出空搜索结果能证明什么、不能证明什么。

## 调用本身 {#s-list-strings-the-call}

```listing
title: list_strings 及其三个条目
source: capture/out/10-mcp-08-list-strings.json
lang: json
note: 请求参数、从 39 项中截取的三个条目，以及七条限制说明中的两条字符串相关限制。
---
"name": "list_strings",
"arguments": {}
…
{
  "address": "0x100000770",
  "value": "F",
  "string": {
    "encoding": "US-ASCII",
    "termination": "present_or_not_required",
    "byte_length": 2
  }
},
…
{
  "address": "0x1000007cf",
  "value": "",
  "string": {
    "encoding": "US-ASCII",
    "termination": "present_or_not_required",
    "byte_length": 1
  }
},
…
{
  "address": "0x1000080c7",
  "value": "_label",
  "string": {
    "encoding": "US-ASCII",
    "termination": "present_or_not_required",
    "byte_length": 7
  }
},
…
"limitations": [
  …
  "Only Ghidra-defined string Data is observed; packed or undefined string bytes may be absent. Completeness applies to that inventory, and an empty search does not establish that text is absent from the artifact. If an address is known, use read_bytes and xrefs to inspect bytes and references.",
  "Charset is reported, while a non-missing terminator cannot distinguish a present terminator from a fixed or Pascal layout.",
  …
],
```

桥接器遍历程序中所有已定义的数据项，并保留具有字符串值的条目。对每一项，它记录字符集、是否缺失必需的结束符，以及字节长度。每一项都是 Ghidra 的加载器或分析器创建的 `Data` 对象；如果一段可打印字节没有任何分析器将其标记为 `Data`，它就不会出现在列表中。第一条限制在 rea 中写死，文档也给出了同样的规则：

```rule
label: 空结果能证明什么
source: ghidra §Admitted inventory semantics
---
打包或未定义的字面量（包括 Rust 字符串）可能会遗漏在清单之外。空结果并不能证明该文本不在文件中。
```

`termination` 有两个取值。`missing` 表示某字符串类型需要空字节结束符但却没有。`present_or_not_required` 涵盖其余所有情况，因为 Ghidra 无法区分“确实存在结束符”和“采用无需结束符的定长/Pascal 布局”。`byte_length` 会把结束符计算在内：`F` 占 2 字节。

## 分布在六处位置的三十九个字符串 {#s-list-strings-thirty-nine-strings-in-six-places}

将这 39 个地址排序，它们正好落入六个连续区间。每个区间都对应[第 3.2 节](#s-inspect-binary-layout-and-the-load-image)中的某条加载命令。

| 位置 | 地址范围 | 数量 | 示例 |
|---|---|---|---|
| 文件头中的加载命令字符串 | `0x100000404`, `0x100000490` | 2 | `/usr/lib/dyld`, `/usr/lib/libSystem.B.dylib` |
| `__TEXT,__cstring`，文件偏移 1904 | `0x100000770` 至 `0x1000007cf` | 10 | `F`, `D`, `C`, `B`, `A`, `usage: ledger <before> <after> [score...]\n`, `change %d%%\n`, `total %d\n`, `score %d grade %s\n`，以及一个空字符串 |
| `LC_DYLD_CHAINED_FIXUPS` 导入名，文件偏移 32768 | `0x100008069` 至 `0x1000080a7` | 6 | `___stack_chk_fail`, `_atoi`, `_printf` |
| `LC_DYLD_EXPORTS_TRIE` 边标签，文件偏移 32944 | `0x1000080b2` 至 `0x100008111` | 7 | `_`, `_label`, `grade`, `main`, `percent_change`, `total` |
| `LC_SYMTAB` 字符串表，文件偏移 33304 | `0x10000821a` 至 `0x1000082a5` | 13 | `__mh_execute_header`, `_grade_label`, `_labels` |
| `LC_CODE_SIGNATURE` 标识符，文件偏移 33456 | `0x10000831c` | 1 | `ledger-arm64-O1` |

`__cstring` 中的十项才是程序自身的文本。该节大小为 95 字节，而[第 3.4 节](#s-analyze-overview)中 Ghidra 为其划分的内存块却是 96 字节，一直延伸到 `0x1000007d0` 处 `__const` 的起点。位于 `0x1000007cf` 的多余字节是对齐填充字节，Ghidra 将它定义成了长度为 1 的空字符串。这个条目真实存在且无害，在几乎所有已链接映像中你都会见到此类填充字节。

导出前缀树（export trie）保存着导出名称的前缀公共部分，每条边只存放一次共享片段。因此 Ghidra 的字符串数据里出现的是七个片段——`_`、`_label`、`_mh_execute_header`、`grade`、`main`、`percent_change` 和 `total`——而不是六个完整的导出名。`LC_SYMTAB` 的字符串表则保存着十三个完整名称，与 `nsyms` 为 13 相吻合。最后一个字符串是代码签名的标识符，即链接器嵌入的输出文件名；这正是捕获套件提醒“改用不同输出文件名会改变字节内容”的原因。

```figure
id: fig-4-7
kind: structure
title: 按加载命令划分的 ledger-arm64-O1 的 39 个字符串
claim: 39 个字符串中只有 10 个是程序自身的文本，其余 29 个是加载器和链接器存放在文件中的名称与路径。
caption: 按地址自上而下阅读。每一行标明加载命令、地址范围、数量及一个示例。取自 capture/out/10-mcp-08-list-strings.json 与 04-inspect-macho.json。
```

## 函数引用的字符串 {#s-list-strings-strings-a-function-refers-to}

`_grade_label` 的函数档案有一个 `referenced_strings` 切片，里面只包含一项：来自 `0x1000005c8` 处加载指令的 `0x100000770` 处的 `F`。该函数实际上并不是直接加载 `F`；它从位于 `0x100004030` 的 `_labels` 加载指针——那是 `__DATA_CONST` 中 40 字节长的 `__const` 区域，存放着分别指向五个标签的五个指针。Ghidra 追踪了第一个指针并记下了它指向的字符串，同时在 `referenced_names` 切片中于同一条指令下列出了 `_labels` 和 `s_F_100000770`。请把被引用字符串理解为该函数可以触达的字符串之一，而不是唯一使用的字符串。

在 x86-64 目标文件中，同样的五个标签位于[第 3.4 节](#s-analyze-overview)提到的 10 字节 `.rodata.str1.1` 内存块中，总 `string_count` 为 20。[第 32 课](phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch)解读了存放其余十个字符串的 ELF 字符串表。

## 清单无法证明的内容 {#s-list-strings-what-the-inventory-cannot-prove}

局限性就藏在规则的第一个词里：`defined`（已定义）。有三类文本不会成为 `Data`：编译器可以把短字符串打包进结构体；分析器可能跳过没有结束符的字符串；程序也可以在运行时动态构造字符串。这份清单里不会出现它们中的任何一种。

捕获目标不包含上述三种情况，因此这 39 项已经涵盖整个文件。但面对非你自己构建的目标时，请将“未查到的字符串”视为未知状态。一旦掌握了某个地址，就可以按照限制说明的建议，用 `read_bytes` 读取字节并用 `xrefs` 查看是谁在使用它们。[第 5.2 节](#s-residual-unknowns-and-coverage)会展示 rea 如何记录这种未知项。

```takeaways
- 在阅读字符串值之前，先按地址排序并把每段连续区间映射回对应的加载命令。
- 在任何已链接映像中，都要预期看到符号名、库路径、前缀树片段和对齐填充字节。
- 将搜索不到的字符串视为未知状态，当你知道某个地址时就改用 `read_bytes`。
- 把 `referenced_strings` 理解为函数经由某个加载点能够触达的文本，而不要认为函数只用了这几个。
```

Sources: 本节来源：capture/out/10-mcp-08-list-strings.json, capture/out/04-inspect-macho.json, capture/out/05-analyze-arm64-O1.json, capture/out/10-mcp-12-analyze-function-grade-label-O1.json, capture/fixtures/ledger-arm64-O1, capture/README.md; rea 6.7.0 at 27dc42d: bridge/ghidra/ReaGhidraBridge.java, src/ghidra/GhidraProviderCapabilities.ts; rea docs/ghidra-provider.md
