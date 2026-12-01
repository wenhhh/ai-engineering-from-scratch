# 超越 compare_functions 的证明测试框架

> compare_functions 只对 Ghidra 文本做逐行 diff，因此要证明重构函数等价，必须借助在输入网格上运行双侧代码并在掩码屏蔽重定位后比对字节的测试框架。

你根据[第 4.6 节](#s-analyze-function-and-pseudocode)的伪代码重构了 `percent_change`，保留了反编译器给出的 `long` 类型，而且十个手写测试全部通过。[第 7.1 节](#s-verify-reconstruction)表明，rea 只能告诉你两段 Ghidra 文本是否一致；要证明你的重建物与原版等价，必须由你自己运行的测试框架给出结论。[第 36 课](phases/13-tools-and-protocols/36-rebuild-and-prove-equal)仅使用 Python 标准库就构建了这样一个框架。

捕获工具在 `ledger-x86_64-O1.o` 上运行了这套框架，并在 `17-` 前缀下记录了四个输出文件。学完本节后，你将能把框架的两条验证腿运行在自己的重构代码上，读懂不匹配行和字节对比报告，并指出每次失败对应的风险类别或重定位项。

## compare_functions 能看见什么 {#s-a-proof-harness-outside-rea-what-compare-functions-can-see}

`compare_functions` 在八个维度上比对两条 `analyze_function` 记录：`identity`、`pseudocode`、`assembly`、`comments`、`calls`、`references`、`strings_names` 和 `cfg`（见[对比捕获](manuals/reverse-engineering-101/capture/out/10-mcp-20-compare-functions-percent-change.json)）。其中的伪代码和汇编维度只是对两个字符串执行有界限的行级 diff；当 diff 耗时超过 100 毫秒或编辑距离超过 10,000 次时，状态即变为 `unknown`。汇编维度还固定携带两条局限说明：

```listing
title: percent_change 对比中的 assembly 维度
source: capture/out/10-mcp-20-compare-functions-percent-change.json
lang: json
note: 八个维度对象之一。计数值为提供方文本的字符数，摘要与文本差异详情已省略。
---
              "dimension": "assembly",
              "left_count": 161,
              "right_count": 161,
              "evidence_links": [
                "ev_b492c85e…",
                "ev_142cc943…"
              ],
              "limitations": [
                "Exact provider text is compared without address or generated-name normalization; layout-only differences do not establish a behavior change.",
                "Assembly is opaque provider text; relocation normalization is unavailable."
              ],
              "status": "unchanged",
```

对于 `total`，同一次对比在五个维度上报告了 `changed`（见[total 对比捕获](manuals/reverse-engineering-101/capture/out/10-mcp-21-compare-functions-total.json)）：伪代码从 300 个字符膨胀到 2,904 个字符，汇编从 336 个字符增长到 1,866 个字符。这两条记录来自以 `-O1` 和 `-O2` 编译的同一行源码。由此可见，文本对比在正反两个方向上都无法说明行为等价性：相同的函数可能输出完全不同的文本，而错误的函数也可能输出一模一样的文本。

rea 6.7.0 既不提供编译器重放，也不提供感知重定位的字节对比。下面这两条验证腿正是 rea 留给你自己完成的部分。

## 第一条腿：执行与对比 {#s-a-proof-harness-outside-rea-leg-one-execute-and-compare}

**输入网格（Input grid）:** 测试框架同时喂给原版函数和重构函数的输入单元列表，其中每一类输入单元对应汇编清单暴露出的一类边界风险。该课程的 `input_grid()` 为 `percent_change` 组合了十个 `before` 值与七个 `after` 值的全部配对，并为 `grade` 选取了 22 个分数，总计 92 个测试单元。每个单元都有一个风险类别，用来说明它为何存在。

```listing
title: 按风险类别划分的 92 个测试单元
source: capture/out/17-harness-grid.json
lang: json
note: 省略了具体输入值以及十个朴素用例。
---
{
  "cells": 92,
  "classes": {
    "overflow": 32,
    "negative": 17,
    "boundary": 14,
    "plain": 12,
    "zero guard": 7,
    "negative truncation": 5,
    "beyond the switch": 2,
    "rounding": 2,
    "trap": 1
  },
  …
}
```

零保护（zero guard）单元走过 `before == 0` 分支；负数（negative）单元检验除法是否向零截断，因此 `-9 / 10` 为 0 而 `-10 / 10` 为 -1；舍入（rounding）单元检验乘法是否先于除法执行；溢出（overflow）单元使 `(after - before) * 100` 超出 32 位范围；唯一的一个陷阱（trap）单元则让回绕后的乘积恰好等于 `INT_MIN` 且 `before` 等于 -1。

对于 `grade`，边界（boundary）单元紧密分布在 60、70、80、90 和 100 的两侧；两个超出开关范围（beyond the switch）单元分别是 110 和 `INT_MAX`。

测试框架利用课程中的 `driver.c`，将 `ledger.c` 与每个函数的一个候选实现编译进同一个可执行文件。候选实现通过 `-Dpercent_change=cand_percent_change -Dgrade=cand_grade` 重命名，使两个版本能以不同符号链接在一起。驱动器每行读入一个测试单元，打印两边的结果，并将 `SIGFPE` 信号捕获为值 `trap`。

由于捕获发生在 Mac 上，ELF 目标文件无法直接运行，因此那里的参考基准（oracle）是用宿主机的 clang 在 `-O1` 下原生编译的 `ledger.c`，报告中通过 `original_kind: fixture-source` 标明了这一点。捕获运行了两组候选配对。第一组是看似合理的实现：`percent_change_wide.c`（保留了伪代码里的 `long`）搭配 `grade_thresholds.c`（对 90、80、70 和 60 写四个 `if` 判断）：

```c
int percent_change(int before, int after) {
    if (before == 0) return 0;
    return (int)(((long)after - before) * 100 / before);
}
```

```listing
title: 看似合理的候选配对在输入网格上的表现
source: capture/out/17-harness-execute-plausible.json
lang: json
note: 28 条不匹配行中省略了 26 条，并省略了全部 92 条结果行。
---
  "candidates": {
    "percent_change": "phases/13-tools-and-protocols/36-rebuild-and-prove-equal/code/fixtures/candidates/percent_change_wide.c",
    "grade": "phases/13-tools-and-protocols/36-rebuild-and-prove-equal/code/fixtures/candidates/grade_thresholds.c"
  },
  "original": "fixtures/ledger.c compiled with the host clang at -O1",
  "original_kind": "fixture-source",
  "host": "aarch64 Darwin",
  "arch": "aarch64",
  "naive_passed": true,
  "cells": 92,
  "mismatches": [
    {
      "function": "percent_change",
      "args": [
        3,
        2147483647
      ],
      "kind": "overflow",
      "original": -133,
      "candidate": -1431655899,
      "match": false
    },
    …
    {
      "function": "grade",
      "args": [
        110
      ],
      "kind": "beyond the switch",
      "original": 0,
      "candidate": 4,
      "match": false
    },
    …
  ],
```

十个朴素用例全部通过，但 92 个单元中有 28 个失败。`percent_change` 的 26 次失败全部是 `|before| > 1` 时的溢出单元：原版将乘积截断回 32 位后再做除法，而使用 `long` 的重建物则直接对未截断的 64 位乘积做除法；当 `before` 等于 1 或 -1 时两者碰巧一致，因为 64 位商截断回 32 位后恰好等于回绕值。`grade` 的两次失败分别是 110 和 `INT_MAX`：原版的 switch 对十位数为 11 及以上的情况没有分支因而返回 0，而阈值写法的重建物却返回了 4。

真正等价的配对是 `percent_change_mul_first.c`（即 `100 * (after - before) / before`）搭配 `grade_switch.c`（原始源码）。它在全部 92 个单元上完全一致，且汇编清单模型与实测原版没有任何分歧（见[等价对比捕获](manuals/reverse-engineering-101/capture/out/17-harness-execute-equal.json)）。该文件中有这样一行值得单独审视：

```listing
title: arm64 宿主机上的 trap 单元
source: capture/out/17-harness-execute-equal.json
lang: json
note: 92 行结果中的一行。
---
    {
      "function": "percent_change",
      "args": [
        -1,
        536870911
      ],
      "kind": "trap",
      "original": -2147483648,
      "candidate": -2147483648,
      "match": true
    },
```

两者差值为 536870912，32 位乘积回绕为 -2147483648，而除数为 -1。在 x86-64 上，`IDIV` 会触发除法错误异常，因为商无法装入 32 位整数 {{spec Intel SDM Vol. 2, IDIV}}；而在 AArch64 上，`SDIV` 不会产生陷阱，而是直接返回 -2147483648 {{spec Arm DDI 0487, SDIV}}。报告随这一行记录了 `"arch": "aarch64"`；若在 Linux x86-64 宿主机上运行同一个网格，记录的值就会是字符串 `trap`。由于参考基准本身依赖于架构，每份等价证明都必须写明运行它的宿主机架构。

## 第二条腿：重编译与字节对比 {#s-a-proof-harness-outside-rea-leg-two-recompile-and-compare-bytes}

**重定位掩码（Relocation masking）:** 在比对字节前，先将两个函数体中每个重定位字段对应的字节清零。紧随其后的两步是：按偏移、类型和目标分段比对重定位记录，然后读取每条重定位所指向的字节数据。课程中的 `ElfObject` 使用 `struct.unpack_from` 解析 ELF64 目标文件，并由 `mask_relocations()`、`prove_bytes()` 和 `read_table()` 完成这三步。缺少第一步，朴素字节比对会误拒跳转表位于不同偏移处的正确重建物；缺少第三步，则会误放行表内常量写错的重建物。

```listing
title: 原始目标文件中的 grade 函数
source: capture/out/17-harness-bytes.json
lang: json
note: 四个函数条目之一，start 为其在 .text 段内的偏移。
---
      "grade": {
        "section": ".text",
        "start": 16,
        "size": 46,
        "bytes": "4863c74869c0676666664889c148c1f92248c1e83f01c183c1fa31c083f904770c89c8488d0d000000008b0481c3",
        "relocations": [
          {
            "offset": 38,
            "type": "R_X86_64_PC32",
            "symbol": ".rodata",
            "addend": 16
          }
        ]
      },
```

`grade` 长 46 字节，在偏移 38 处有一条 `R_X86_64_PC32` 重定位项，对应加载表地址的 `lea` 指令位移字段。在 RELA 格式目标文件中，加数（addend）存放在重定位记录里，指令自身的四个字段字节全为零——上面的十六进制串在 `8b0481c3` 之前正是 `00000000`。目标为 `.rodata+0x10`，由于该字段位于指令末尾，CPU 在相对寻址时会加上 4，因此表实际起始于 `.rodata+0x14`。每个候选实现都使用测试样本的标准命令 `clang -target x86_64-unknown-linux-gnu -O1 -fno-asynchronous-unwind-tables -c` 编译，并与该条目比对。

```listing
title: 一个错误的常量通过了掩码后的字节比对
source: capture/out/17-harness-bytes.json
lang: json
note: 八个候选条目之一。省略了源码路径、差异偏移、掩码区间和两张表，reasons 行直接打印出了两张表的内容。
---
      "candidate": "grade_case10_wrong",
      …
      "original_size": 46,
      "candidate_size": 46,
      "masked_equal": true,
      …
      "relocations_match": true,
      "relocations": [
        {
          "offset": 38,
          "type": "R_X86_64_PC32",
          "original_target": ".rodata+0x10",
          "candidate_target": ".rodata-0x4",
          "same_shape": true
        }
      ],
      …
      "status": "fail",
      "reasons": [
        "referenced constants differ: [1, 2, 3, 4, 4] vs [1, 2, 3, 4, 3]"
      ]
```

`grade_case10_wrong.c` 对 `case 10` 返回了 3。它在掩码屏蔽后的 46 个代码字节与原版完全相等，且唯一的一条重定位也拥有相同的偏移、类型与目标分段；唯一的区别仅在于五个表项值。

每个 `grade` 候选实现的加数都不相同（`+0x10` 对比 `-0x4`），因为原始目标文件在 `.rodata` 的开关表之前还存放了 `grade_label` 的 `labels` 表，而候选目标文件中没有这张表。加数不同仅仅意味着偏移不同，因此测试框架比对重定位记录的形态，随后顺着重定位去读取实际表内容。两个正确的重建物读出的表都是 `1, 2, 3, 4, 4`。

| 候选实现 | 源码文本 | 大小 | 掩码后字节 | 重定位记录 | 数据表 | 状态 |
|---|---|---|---|---|---|---|
| `percent_change_mul_first` | `100 * (after - before) / before` | 16 与 16 | 相等 | 无 | 无 | pass |
| `percent_change_split` | `(after * 100 - before * 100) / before` | 16 与 16 | 相等 | 无 | 无 | pass |
| `percent_change_wide` | 伪代码里的 `long` | 16 与 26 | 大小不同 | 无 | 无 | fail |
| `percent_change_div_first` | `(after - before) / before * 100` | 16 与 18 | 大小不同 | 无 | 无 | fail |
| `grade_switch` | 原始 `switch` | 46 与 46 | 相等 | 形态一致 | 两侧均为 `1, 2, 3, 4, 4` | pass |
| `grade_table` | 带边界检查的 `points[slot]` | 46 与 46 | 相等 | 形态一致 | 两侧均为 `1, 2, 3, 4, 4` | pass |
| `grade_thresholds` | 四个 `if` 语句 | 46 与 39 | 大小不同 | 1 对比 0 | 无 | fail |
| `grade_case10_wrong` | `case 10: return 3;` | 46 与 46 | 相等 | 形态一致 | `1, 2, 3, 4, 4` 对比 `1, 2, 3, 4, 3` | fail |

表格中有两行揭示了字节匹配的真实含义。`percent_change_split.c` 的源码文本不同，但生成的机器码字节完全相同，因为 clang 将有符号溢出视为未定义行为，从而把两次乘法合并成了一次。`grade_table.c` 通过数组下标访问到了与原版 `switch` 同一张跳转表。字节匹配证明的是“该编译器在这些编译标志下为该候选代码生成了相同的机器码”，而不能证明候选代码与原始源码文本逐字一致。

大小只是一个诊断指标，绝非验收标准。`percent_change_wide` 膨胀到 26 字节，是因为 `movslq`、`imulq`、`cqto` 和 `idivq` 取代了 32 位指令——早在编译之前，汇编清单就已经暴露了这些指令位宽。

```figure
id: fig-7-2
kind: flow
title: 一项证明的两条验证腿
claim: 第一条腿在 92 个输入单元上运行原版与候选实现，第二条腿比对 46 字节掩码代码、一条重定位记录和五个表项。
caption: 每列从上到下阅读。灰色方框代表在 rea 外部运行的测试框架与编译器，绿色方框代表测试样本字节。青色表示检查通过，玫瑰红色表示检查失败。数据取自 capture/out/17-harness-execute-plausible.json、17-harness-execute-equal.json 和 17-harness-bytes.json。
```

```figure
id: fig-7-3
kind: decision
title: 八个候选实现各自止步于哪一关
claim: 三个候选实现止步于大小检查，一个通过了所有字节检查却在指向的数据表上失败，四个抵达通过。
caption: 从上到下阅读。每个灰色方框代表第二条腿中的一项检查。其右侧的虚线玫瑰红色方框是在该步失败的候选实现及报告打印的原因；底部的青色方框则通过了全部检查。数据取自 capture/out/17-harness-bytes.json。
```

## 2026 年实测研究的启示 {#s-a-proof-harness-outside-rea-what-the-2026-measurements-add}

网格中测出的风险并非这个测试样本所独有。Liu、Raff 与 Micinski 在 2026 年测评了八个反编译系统的九种配置（见 [arXiv 2609.05370](https://arxiv.org/abs/2609.05370)）。通过了基准测试所有预设用例的候选代码，在模糊测试输入上依然发生了分歧——总体发生率为 4.9%，最高的一个系统达到 13%。测试集包含 300 个库函数和 287 个存在已披露漏洞的函数；在漏洞函数上，最强的精炼模型将 Ghidra 的可编译率从 75% 提高到 90%，而行为匹配率却从 74% 跌至 62%。

作者将原因归结为模型臆造的字段、类型、被调用函数和守卫条件，它们掩盖了反编译器原本留下的可见未知项。`percent_change_wide.c` 就是臆造的类型，`grade_thresholds.c` 则是臆造的守卫条件。两者都能编译，都能通过十个朴素用例，因此在那些仅靠重编译并运行自带断言的基准测试中都会算作“可重新执行”。论文作者提出按函数合成驱动器并参照参考实现开展模糊测试——这正是第一条腿配合生成式输入网格的做法。

课程还为常量校验补充了第三个真实来源。rea 证据页面记述过一个重构项目：该项目在比对指令字节时直接信任了重定位目标，结果源码字面量 `0.0` 居然在与目标字面量 `128.0` 比对时蒙混过关，直到项目组审计了 1,548 条浮点引用才发现问题。`grade_case10_wrong.c` 就是本手册为这一缺陷构建的复现样例，而 `read_table()` 正是对应的审计步骤。

```takeaways
- 按照汇编清单揭示的位宽编写重建物，然后在能使每个中间结果溢出的网格上运行它。
- 用原始编译标志编译候选实现，仅在掩码屏蔽重定位字段后再比对字节。
- 读取每条重定位指向的字节内容，因为写错的常量也能通过掩码字节比对。
- 每份证明都要同时记录宿主机架构与编译器版本，因为陷阱单元和生成字节都依赖于两者。
```

Sources: 本节参考来源：capture/out/17-harness-grid.json, 17-harness-execute-plausible.json, 17-harness-execute-equal.json, 17-harness-bytes.json, 17-harness.txt, 10-mcp-20-compare-functions-percent-change.json, 10-mcp-21-compare-functions-total.json, 00-versions.txt; capture/README.md; phases/13-tools-and-protocols/36-rebuild-and-prove-equal/code/main.py, driver.c, fixtures/candidates/; rea at rea-agents-6.7.0 (27dc42d): src/domain/functionComparisonDimensions.ts (Liu, Raff, Micinski, arXiv 2609.05370, 2026); Intel 64 and IA-32 Architectures Software Developer's Manual, Volume 2, IDIV; Arm Architecture Reference Manual for A-profile, DDI 0487, SDIV
