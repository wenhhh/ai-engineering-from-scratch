# 带所属节的字符串与恢复的函数起始地址

第 5 阶段，共 6 阶段。本阶段实现第 [40](../../../../../phases/13-tools-and-protocols/40-linking-loading-and-stripped-binaries/docs/en.md) 课中的函数起始地址恢复方法，并按该课的方式对照未剥离构建的符号表进行评分。

## 本阶段构建内容

你需要在 `discovery` 模块中编写三个函数：

- `extract_strings(data, section_list, segment_list=(), min_length=4)` 查找可打印 ASCII 与 UTF-16LE 字符串序列，并标出各自所在的节和段。
- `function_starts(data)` 返回五种独立方法找到的起始地址。
- `score_starts(found, truth)` 将其中一种方法与真值进行对比评分。

## 为什么重要

不带节名称的 `strings` 会把 `__cstring` 中的格式字符串、`__LINKEDIT` 中的符号名以及机器码里的随机字节序列混在一起。在每个字符串旁附上所属节后，就能区分哪些字符串是程序打印的，哪些是加载器读取的。

在 strip 之后，反汇编器必须自行判断函数从哪里开始。每种方法看到的只是真实情况的一部分，而且每种方法都有已知的失效方式。将这些方法对照一份已知答案的构建进行评分，你会得到两个数字：精确率（precision，报告的起始地址中有多少是真的）与召回率（recall，真实起始地址中有多少被报告出来）。

| 方法 | 来源 | 失效场景 |
|---|---|---|
| 符号（symbols） | 代码节内已定义的函数符号 | strip 移除了符号 |
| 函数起始表（function starts table） | `LC_FUNCTION_STARTS` ULEB128 增量 | 该格式没有此类表 |
| 序言（prologues） | arm64 上的 `sub sp, sp, #imm` 或 `stp x29, x30, [sp, #-n]!`；x86-64 上的 `push rbp; mov rbp, rsp` 或 `endbr64` | 编译器未生成栈帧，例如 `-O2` 下的叶函数 |
| 调用目标（call targets） | 代码节内的 arm64 `bl` 与 x86-64 `e8` 目标地址 | 没有任何地方调用该函数，例如 `main` |
| 入口点（entry） | `e_entry`、`AddressOfEntryPoint`、`LC_MAIN` | 只有一个函数是程序入口 |

## 推演一个具体案例

已剥离的 arm64 构建的 `LC_FUNCTION_STARTS` 指向 `__LINKEDIT` 中的以下字节：

```text
e8 0b  d8 02  88 02  20  28  24  00
```

每个值都是一个 ULEB128 增量。第一个增量以 `__TEXT` 地址 `0x100000000` 为起点：

| 字节 | 增量 | 起始地址 |
|---|---|---|
| `e8 0b` | `0x5e8` | `0x1000005e8` |
| `d8 02` | `0x158` | `0x100000740` |
| `88 02` | `0x108` | `0x100000848` |
| `20` | `0x20` | `0x100000868` |
| `28` | `0x28` | `0x100000890` |
| `24` | `0x24` | `0x1000008b4` |
| `00` | 结束 | |

未剥离构建在以上地址处正好有六个函数符号：`_main`、`_tally_sum`、`_tally_scale`、`_tally_bucket`、`_tally_name`、`_tally_checksum`。精确率 1.0，召回率 1.0。`_banner` 位于 `__TEXT,__const`，其中不存放指令，因此不是函数起始地址。

调用目标。位于 `0x100000628` 的字是 `46 00 00 94`，读取为 `0x94000046`。高六位 `100101` 表示 `bl`。低 26 位为 70，乘以 4 得 `0x118`，因此目标地址为 `0x100000740`，即 `_tally_sum` 的起始地址。指向 `__stubs`（`printf`、`puts`）的 `bl` 指令会被剔除，因为桩函数不是本程序自身的函数。最终剩余五个目标。由于没有代码调用 `main`，召回率为 5/6 = 0.8333。

序言。`main` 的第一个字是 `ff 83 01 d1`，即 `0xd10183ff`，它满足 `(word & 0xff0003ff) == 0xd10003ff`：`sub sp, sp, #0x60`。`-O2` 下的五个 tally 函数都是没有栈帧的叶函数，因此扫描在 6 个函数中只找到 1 个，召回率为 0.1667；而在 `-O0` 下它能找到 6 个中的全部 6 个。在 x86-64 ELF 目标文件上，`push rbp; mov rbp, rsp` 在 `-O0` 下找到 5/5，在 `-O2` 下找到 0/5。

`recovered` 列表是函数起始表、调用目标与入口点三者的并集。它排除了序言，因为在这里只有序言模式匹配可能会误中函数体内部的字节。

```figure
pj-binary-inspector-5
```

在交互实验中，选择一种构建和要组合的方法，并添加假正例。实验会根据同样的六个地址计算真正例、精确率与召回率。

## 实现契约

`extract_strings(data, section_list, segment_list=(), min_length=4) -> list[dict]`

- 当 `min_length` 小于 1 时抛出 `ValueError`。
- ASCII：字节范围 `0x20` 到 `0x7e` 以及制表符组成的序列，长度至少为 `min_length`。文件末尾处的序列也计入。
- UTF-16LE：可打印字节后紧跟 `0x00` 组成的序列，长度至少为 `min_length` 个字符。
- 每一项为 `{"offset", "text", "encoding", "section", "segment"}`，按偏移量排序。`section` 来自 `section_at_offset`。`segment` 为该节所属的段，或文件范围包含该偏移量的段，若无则为 `None`。

`function_starts(data) -> dict` 在以下键中返回已排序且去重的整数列表：

- `symbols`：所属节为代码节且值位于该节内部、已定义的 `"func"` 符号的值。在可重定位文件中为节内偏移量。
- `function_starts_table`：解码后的 `LC_FUNCTION_STARTS`，其他格式返回 `[]`。
- `prologues`：仅在代码节内匹配的序言模式。arm64 按 4 字节步长扫描。
- `call_targets`：可重定位文件返回 `[]`，因为其中的调用位移仍为零；其他情况返回位于代码节内的调用目标。
- `entry`：`[header["entry"]]` 或 `[]`。
- `recovered`：`function_starts_table`、`call_targets` 与 `entry` 的并集。

代码节满足 `code` 为真、在文件中占有字节，且名称不属于 `__stubs`、`__auth_stubs`、`__stub_helper`、`.plt` 和 `.plt.sec`。

`score_starts(found, truth) -> dict` 返回 `{"found", "truth", "true_positives", "false_positives", "missed", "precision", "recall"}`。按去重后的地址计数。`false_positives` 和 `missed` 为已排序列表。当未找到任何地址时精确率为 0.0；当真值为空时召回率为 1.0。两者均四舍五入到 4 位小数。

## 验证并检查

```bash
python3 scripts/project_test.py binary-inspector --stage 5 --path learning-artifacts/binary-inspector --strict
```

测试中的函数起始地址对照未剥离构建的 `nm -n` 与已剥离构建的 `dyld_info -function_starts`。

## 探查失效边界

- 将 `0xd10083ff` 写入 `main` 的中间位置。序言扫描会在该地址报告一个假正例，其精确率降至 0.5。评分直观展示了该方法的代价。
- 将相同的字写入 `__TEXT,__const`。扫描必须忽略它，因为该节不包含指令。
- 将 `LC_FUNCTION_STARTS` 截断为单字节 `0x80`。ULEB128 读取器必须抛出错误。
- 列出已剥离可执行文件在 `__LINKEDIT` 中的字符串。`LC_DYLD_EXPORTS_TRIE` 的 160 个字节里仍残留着 `hecksum`、`ounter`、`cale`、`bucket`、`main` 和 `tally_` 等边。strip 改写了根节点使只有 `__mh_execute_header` 可达，但将旧节点留在了原地。字符串扫描会找到它们，而第 4 阶段的 trie 读取器不会，因为没有任何可达节点指向它们。

## 扩展练习

- 按照第 40 课的方式添加一个类似 FLIRT 的签名。掩盖目标文件中每个函数的重定位字节，然后在每个恢复的起始地址处进行匹配。
- 将已链接 PE 映像的 `.pdata` 节作为另一种方法：每个 `RUNTIME_FUNCTION` 条目都指明了一个函数起始地址。
- 将相邻起始地址之间的间隔作为每个函数大小的上界并报告。

## 参考资料

- [Apple ld64 与 dyld，mach-o/loader.h 中的 LC_FUNCTION_STARTS](https://github.com/apple-oss-distributions/xnu/blob/main/EXTERNAL_HEADERS/mach-o/loader.h)
- [Arm A64 指令集：BL、SUB (immediate)、STP](https://developer.arm.com/documentation/ddi0602/latest/)
- [Andriesse, Slowinska, Bos, "Compiler-Agnostic Function Detection in Binaries", EuroS&P 2017](https://danielandriesse.com/papers/eurosp-2017.pdf)
- [Ghidra AARCH64 函数起始模式](https://github.com/NationalSecurityAgency/ghidra/blob/master/Ghidra/Processors/AARCH64/data/patterns/AARCH64_LE_patterns.xml)
