# 二进制差异对比与符号执行：匹配函数与求解输入（Binary Diffing and Symbolic Execution: Matching Functions and Solving for Inputs）

> 两个函数之间的匹配是由某个签名及其质量等级给出的一项断言，而求解出的输入只是某条路径条件的一个模型；本课同时实现这两者，并与 radiff2、Ghidra、angr 和 z3 对照验证。

**Type:** Build
**Languages:** Python, C, x86-64 汇编, Java（一个 Ghidra 脚本）
**Prerequisites:** 阶段 13 · 33（反汇编与控制流），34（提升为伪代码），36（重建并证明等价）
**Time:** ~150 分钟

## 学习目标（Learning Objectives）

- 从目标文件及其反汇编清单构建五种函数签名：精确字节、屏蔽重定位字段后的字节、助记符序列、控制流图形状与符号名称。
- 按照 BinDiff 风格运行分阶段贪心匹配器——只有签名在两侧都唯一时才建立匹配——并记录每组匹配背后的阶段与质量等级。
- 复现两份字节完全相同的函数在已加载镜像上未能通过字节关联器、而在屏蔽后通过的情形，并用重定位算术解释那四个发生变化的字节。
- 从 Levenshtein 距离复现 radiff2 的相似度比率，并解释为什么其中一个比率只有在仅对比 radare2 实际到达的 82 个字节时才会出现。
- 在小型中间表示（IR）上枚举函数的执行路径、为每条路径携带路径条件，并用有界搜索为每个叶子节点求解输入集合。
- 在带有符号边界的循环上度量路径爆炸，并与 angr 10.0.3 和 z3 5.1.0 对比路径数、等价类及具体模型。

## 问题（The Problem）

你在 `-O2` 下重新构建了 `ledger.c`，并让智能体检查相比 `-O1` 构建有哪些改动。智能体运行了差异工具后报告 `grade` 被修改了，因为它在两个已加载程序中的字节不一样。随后它把所有预算都花在解释一个根本不存在的改动上。其实在两份目标文件中，`grade` 的 46 个字节完全一模一样；差异工具比较的是重定位之后的镜像，而 `.rodata` 在 `-O2` 程序中向后移动了 0x70 字节，导致 `grade` 里的一条位移跟着增大了 0x70。

当天下午，你又问哪个分数会让 `grade` 返回 4。智能体读完伪代码后回答“90”。这只是其中一个答案：该函数对从 90 到 109 的每个分数都返回 4，而问题没有给出范围限定，于是智能体只在你需要一个集合时给了一个样本。

两个失误源于同一个缺口：一次匹配和一个求得的输入，各自都是建立在特定方法之上的断言。本课用 Python 标准库实现这两种方法，并将生产级工具放在一旁对照运行。当工具与代码结论一致时，你拥有两条独立推导；当两者分歧时，你就得到了一个值得深究的地址、字节或边界。

```figure
re-44-matches-and-paths
```

## 函数签名即带质量等级的断言（A Function Signature Is a Claim With a Quality）

Flake 在 2004 年将二进制差异对比定义为在两个相似可执行文件的函数集合之间构造同构映射；Dullien 与 Rolles 在 2005 年将其扩展到基本块和指令级别。BinDiff 的概念页面描述了由此演化出的策略：为两侧的每个函数计算一个属性；在每一侧都只出现一次的值构成匹配；出现多次的值存在歧义，留待在对应等价类内用下一个属性继续细分；没有对应项的值保持未匹配。每轮之后，新匹配函数的调用方与被调方又构成较小的集合，使下一个属性更容易唯一化，流程如此循环。

每种匹配算法都带有质量评级。该页面将原始函数字节哈希匹配和名称哈希匹配评为极佳（very good），将控制流图 MD 索引与素数乘积签名匹配（每个助记符对应一个小素数，对整函数求积）评为良好（good），将字符串引用评为中等（medium），而将循环计数或地址序列评为较差（poor）。一次匹配的置信度是产出该匹配的各算法质量的平均值，再经由 Sigmoid 函数加权。函数相似度则由约 25% 匹配的控制流图边、15% 匹配的基本块、10% 匹配的指令以及 50% 控制流图 MD 索引差异组成，再乘以置信度。

本课保留了其中的五个属性以及最重要的一条原则：要么两侧唯一，要么不匹配。课程略去了 MD 索引——因为概念页面只提到了名字而未给出公式——改用简单的度序列（degree sequence）替代。质量标签则保留下来，因为一次匹配的可靠性最多只能与产出它的最弱事实相当。

## 单条函数记录的五种签名（Five Signatures From One Function Record）

差异对比器从每个目标文件读取两份资料：ELF 提供字节、符号大小与 `.rela.*` 重定位记录；`llvm-objdump -d` 清单提供指令边界与助记符，且第 33 课已证明其解码器在这些目标文件的每条指令上与清单一致。`function_record()` 会核对清单上每条指令的字节是否与目标文件该地址处的字节相等，不等则报错。陈旧的清单意味着夹具已经失效。

以 `ledger-x86_64-O1.o` 中的 `grade` 为例。符号表指出其偏移为 0x10、大小为 46，因此该记录覆盖 0x10 到 0x3e，排除了用来对齐下一个函数的两字节 `nop`。

精确字节（exact-bytes）签名是这 46 个字节的 SHA-256。屏蔽字节（masked-bytes）签名则先将所有重定位字段清零。此处只有一个重定位字段：偏移 0x36 处宽 4 字节的 `R_X86_64_PC32 .rodata+0x10`，即 0x33 处 `leaq (%rip), %rcx` 的位移字段。在 RELA 目标文件中，这四个字节原本就存着零，因此两种签名在本课所有目标文件的所有函数上都一致。屏蔽机制的意义将在下一节显现。

助记符签名对这 14 个助记符的序列计算哈希：

```text
movslq imulq movq sarq shrq addl addl xorl cmpl ja movl leaq movl retq
```

控制流图形状签名来自第 33 课的基本块与带类型边，仅限从入口可达的块。`-O1` 下的 `grade` 有三个块和三条边：块 0x10 以 `ja 0x3d` 结尾，带一条跳转边和一条顺序边；块 0x31 顺序进入 0x3d；0x3d 返回。度序列按排序顺序列出每个块的（入度, 出度），因此签名为 `3b 3e [0/2,1/1,2/0]`。对于 `-O0` 下的 `grade`，记录完全按照第 33 课的方式通过五条 `.rela.rodata` 条目解析间接跳转，得到八个块和十一条边（包含四条 `table` 边）。

名称签名就是符号名。符号存在时它是最强的事实，经过符号剥离（stripped）后则为空。

还有一个额外字段供后文的补丁对比案例使用。当函数存在指向 `.rodata` 的 `lea` 重定位、边界检查与带索引加载时，`referenced_table()` 会像第 36 课那样读取查找表：`ja` 之前的 `cmpl $0x4` 给出五个表项，加载指令 `movl (%rcx,%rax,4), %eax` 给出每项 4 字节。对于 `-O1` 下的 `grade`，位于 `.rodata+0x14` 的表读作 `1, 2, 3, 4, 4`。

## 贪心匹配器（The Greedy Matcher）

`match_functions()` 按顺序依次运行各个阶段。在每个阶段中，它把两侧尚未匹配的函数按该阶段的签名分组，并接纳所有在左右两侧都恰好只有一个函数的签名。每条匹配记录下产出阶段、阶段质量、同样达成一致的其他签名列表，以及相似度比率。

```python
for stage in order:
    for signature, candidates in left_groups.items():
        partners = right_groups.get(signature, [])
        if len(candidates) != 1 or len(partners) != 1:
            continue
        a, b = candidates[0], partners[0]
        agreeing = [s.id for s in STAGES if a.signatures()[s.id] == b.signatures()[s.id]]
        matches.append(Match(a, b, stage, agreeing, radare2_ratio(a.raw, b.raw), data_equal))
```

课程默认顺序先跑四个结构阶段，最后才跑名称阶段，这样就能检验结构阶段的表现并由名称在事后评分。对于 `-O1` 对比 `-O2`：

| 函数 | 匹配阶段 | 一致的签名 | 相似度 |
|---|---|---|---|
| `percent_change` | 精确字节 | 全部五项 | 1.000 |
| `grade` | 精确字节 | 全部五项 | 1.000 |
| `total` | 名称 | 仅名称 | 0.171 |
| `grade_label` | 精确字节 | 全部五项 | 1.000 |

`total` 从 31 字节、13 条指令暴增到 140 字节、41 条指令，因为 clang 用 SSE2 向量化了循环并保留了一个标量收尾循环。它的形状从五块五边变成了十块十三边。没有任何结构签名幸存，唯有符号名将两者联系在一起。

对 `-O0` 对比 `-O1` 运行同一顺序会产生一处错误匹配：

| -O0 函数 | -O1 匹配对象 | 匹配阶段 | 名称是否一致 |
|---|---|---|---|
| `percent_change` | `grade_label` | 控制流图形状 | 否 |
| `grade` | `grade` | 名称 | 是 |
| `total` | `total` | 名称 | 是 |
| `grade_label` | 未匹配 | | |

`-O0` 下的 `percent_change` 是一个四块菱形：入口按 `before == 0` 分支，两条分支臂，随后汇合返回，度序列为 `0/2, 1/1, 1/1, 2/0`。`-O1` 下的 `grade_label` 内联了 `grade`，在边界检查周围恰好形成了完全相同的菱形。该形状在两侧都唯一，于是规则接纳了它。“中等”质量标签正是在发出警告，而随后运行的名称阶段直接推翻了它。这处错误匹配还占用了右侧的 `grade_label`，导致真正的 `percent_change` 与 `grade_label` 双双未能匹配。

当真实名称存在时，BinDiff 顺序会将名称匹配放在第二阶段运行，代码中的 `BINDIFF_ORDER` 也采用了同样顺序。在该顺序下，全部四个 `-O0` 函数都按名称正确匹配到了各自 `-O1` 版本，这正是下文 Ghidra 报告的结果。本课在演示中保留了两种顺序，让这种误匹配直观可见：四个节点的控制流图形状，正是所有在返回前汇合的 `if` 与 `else` 所共有的形状。

## 字节相同，操作数已重定位（Identical Bytes, Relocated Operand）

Ghidra 在导入目标文件时会应用重定位，因此它的字节关联器比对的是已加载镜像——这正是第 36 课屏蔽重定位字段的原因。`load_image()` 复现了这一导入过程：按节头顺序遍历所有需分配内存的节，按各自 `sh_addralign` 对齐后从 0x100000 起依次排布；然后应用每条记录：对 `R_X86_64_PC32` 与 `R_X86_64_PLT32` 写入有符号 32 位值 `S + A - P`，对 `R_X86_64_64` 写入 64 位值 `S + A`。

两个程序中所有节的起始地址都与 Ghidra 12.1.4 完全一致，测试套件将它与采集的 Version Tracking 输出逐一核对：

| 节 | `-O1` 程序 | `-O2` 程序 |
|---|---|---|
| `.text` | 0x100000，159 字节 | 0x100000，271 字节 |
| `.rodata` | 0x1000a0 | 0x100110 |
| `.rodata.str1.1` | 0x1000f0 | 0x100160 |

`-O2` 下的 `.text` 长了 112 字节（源于 `total` 的膨胀），因此 `.rodata` 向后推移了 0x70 字节。两个程序中 `grade` 都位于 0x100010。其 0x33 处的 `leaq` 指令位移字段在 0x36，指令结束于 0x3a。重定位加数 0x10 加上常规的 4 字节修正，使查找表落在 `.rodata+0x14`。

在 `-O1` 镜像中：`0x1000a0 + 0x14 - 0x10003a = 0x7a = 122`。在 `-O2` 镜像中：`0x100110 + 0x14 - 0x10003a = 0xea = 234`。字段字节在第一份镜像里是 `7a 00 00 00`，在另一份里是 `ea 00 00 00`。46 个字节中仅 1 个字节不同，Levenshtein 比率为 0.978，精确字节阶段因而失败；屏蔽字节阶段将该字段清零后顺利通过。`grade_label` 移动的偏移量恰好等于它所引用表移动的 0x70，因此它的位移保持不变，在两种视图下都能通过精确字节匹配。

Ghidra 报告了完全相同的分界。在 `-O1` 对比 `-O2` 时，Exact Function Bytes Match 找到了 `percent_change` 和 `grade_label`；Exact Function Instructions Match 找到了这两个再加上 `grade`；Exact Function Mnemonics Match 找到了同样的三个。指令关联器屏蔽了操作数，从而覆盖了位移变化。本课的镜像视图在精确字节阶段恰好匹配 Ghidra 字节关联器找到的那两个函数，在屏蔽字节阶段恰好匹配指令关联器找到的那三个函数。测试套件断言了这两组集合相等。

rea 6.5.0 的 `compare_functions` 对提供方文本做逐行 diff，在汇编维度上附带了“不支持重定位归一化”的局限说明。本课的加载器与屏蔽机制正补足了这种归一化。

## radiff2 究竟度量了什么（What radiff2 Measures）

radare2 6.2.4 自带 `radiff2`。使用 `-AC` 参数时，它会分析两个文件并为每个函数打印一行：左侧大小与地址、MATCH 或 UNMATCH、相似度比率，以及右侧大小与地址。从我们目标文件采集到的行如下：

| 对比组 | `percent_change` | `grade` | `total` | `grade_label` |
|---|---|---|---|---|
| `-O0` 对比 `-O1` | UNMATCH 0.130435 | UNMATCH 0.426829 | UNMATCH 0.106061 | UNMATCH 0.269841 |
| `-O1` 对比 `-O2` | MATCH 1.000000 | MATCH 1.000000 | UNMATCH 0.171429 | MATCH 1.000000 |
| `-O1` 对比 `-O1` | MATCH 1.000000 | MATCH 1.000000 | MATCH 1.000000 | MATCH 1.000000 |

radare2 源码中的比率公式是 `1 - distance / max(len_a, len_b)`，其中 distance 是两个函数指纹之间的 Levenshtein 距离，而指纹则是按地址顺序拼接起来的函数基本块字节。匹配阈值为 0.7。`code/main.py` 中的 `radare2_ratio()` 对原始函数字节应用相同公式，精确到小数点后六位复现了 0.130435、0.106061、0.269841 和 0.171429。

但它没有复现 `-O0` 下 `grade` 的 0.426829。按该函数全部 118 个字节计算，比率是 0.296610。radare2 在大小列打印的也是 `118`，可它的指纹却更短：由于未应用重定位，它无法解析跳转表，因此其分析只到达入口块、以 `jmpq *%rax` 结尾的块、默认分支以及返回块——共 82 字节，正是第 33 课纯递归下降法触及的那 82 字节。这 82 字节与 `-O1` 下 46 字节的 Levenshtein 距离为 47，而 `1 - 47/82 = 0.426829`。加上 `-e bin.relocs.apply=true` 后，radare2 找到全部 118 字节并打印出 0.288136——这正好等于本课在已重定位镜像上的比率，因为镜像中四个位移字节不同于目标文件里的全零字段。只有比较同一批字节时两款工具才会一致，而“大小”那一列并不会告诉你真正参与计算的是哪些字节。

`-O` 选项将指纹限制为操作码字节并将操作数清零。`-O0` 对比 `-O1` 的比率随之升至 0.239130、0.512195、0.303030 和 0.523810，`-O1` 对比 `-O2` 下的 `total` 升至 0.192857。全文件距离同样存在：`-s`（Myers 算法）报告两份目标文件相似度 0.956、距离 162；`-ss`（Levenshtein 算法）报告 0.927 与 137。这些数字把文件头、符号表和重定位节都算了进去，不能说明函数本身的差异。

## Ghidra 版本跟踪关联器（Ghidra Version Tracking Correlators）

Ghidra 的版本跟踪（Version Tracking）工具通过一系列关联器将源程序匹配到目标程序。函数关联器包括 Exact Function Bytes Match、Exact Function Instructions Match（屏蔽操作数）、Exact Function Mnemonics Match 以及 Duplicate Function Instructions Match（1:N 与 N:M）。数据关联器包括 Exact、Duplicate 与 Similar Data Match。符号关联器按精确名称、重复名称或相似名称匹配。引用关联器利用已接受的匹配去发现更多匹配。目标程序中必须已定义函数，默认最小函数长度为 10 字节。Auto Version Tracking 依次运行 Exact Symbol Name、Exact Data、Exact Function Bytes、Exact Function Instructions、Exact Function Mnemonics、Duplicate Function Instructions，再运行引用关联器，并为已接受项创建隐含匹配。Ghidra 11.2 新增了 BSim 关联器。

本课以无头模式（headless）采集了这些关联器的输出。`capture_ghidra_vt.sh` 将三个目标文件导入项目并运行 `ListVersionTrackingMatches.java`——一个继承 `AbstractGhidraVersionTrackingScript` 的短脚本，按路径打开源与目标程序，按 Auto Version Tracking 顺序运行六个非引用关联器，并逐行打印块、函数、关联器与匹配结果。本节的所有数字均出自这两份文本文件。

| 关联器 | `-O0` 到 `-O1` | `-O1` 到 `-O2` |
|---|---|---|
| Exact Symbol Name Match | 4 个函数 | 4 个函数，5 个数据项（`labels.rel`、`.L.str.1` 至 `.L.str.4`） |
| Exact Data Match | 0 | 0 |
| Exact Function Bytes Match | 0 | 2（`percent_change`、`grade_label`） |
| Exact Function Instructions Match | 0 | 3（新增 `grade`） |
| Exact Function Mnemonics Match | 0 | 3 |
| Duplicate Function Instructions Match | 0 | 0 |

`-O0` 到 `-O1` 之间每个函数都变了，因此只有名称能匹配上，这与本课匹配器在 BinDiff 顺序下给出的结果完全一致。每条匹配都打印了相似度 1.000 和置信度 10.000。帮助页面将精确关联器描述为相似度 1.0、置信度 1.0，因此打印出的置信度标度是本课记录在案但暂不强行下结论的开放问题。

Tools 菜单下的 Program Differences 是另一回事。它针对具有相同地址空间的两个程序，在同等地址上比对字节、标签、代码单元、引用、注释和函数。它是一种按地址对齐的 diff，只要代码移动了位置就一概无法匹配。

## Diaphora 与 Binary Ninja：基于官方文档（Diaphora and Binary Ninja, From Their Documentation）

Diaphora 是一款 IDA Pro 插件，首发于 2015 年，截至 2026-08-18 最新版本为 3.4.2。自 2.0 起采用 AGPL-3.0 协议，依赖 IDAPython，因此可运行于 IDA Home 或 IDA Pro，不支持 IDA Free。它将每个数据库导出到 SQLite，并将启发式规则作为 SQL 查询执行。每条启发式规则包含名称、类别（Best、Partial 或 Unreliable）、比率类型以及可选标志（如 SAME_CPU 或 SLOW）。当前源码中的规则名称读起来就像本课阶段的扩展版：Bytes hash、Same address and mnemonics、Same cleaned assembly、Mnemonics small-primes-product、Same nodes, edges, loops and strongly connected components、Topological sort hash，以及依赖 Hex-Rays 反编译器的伪代码模糊哈希。其发行说明记录了调优历程：慢速启发式规则仅在函数数量少于约 2,000 时运行，且“Same graph”被降级到了不可靠（unreliable）类别——这一调整正是本课中那个四块菱形在大规模样本下的真实写照。

2026-09-03 发布的 Binary Ninja 6.0 将 Binary Similarity 作为带有提供方和解析器的框架引入。它内置了作为结构提供方的 BinDiff，以及可容忍可重定位操作数的精确函数匹配工具 WARP；其用户指南说明，当函数仅在可重定位指令上不同而其余一致时使用 WARP，当函数在重编译后仍保持结构相关时使用 BinDiff。该特性仅限 Ultimate 版本。本机无法通过包管理器安装 Binary Ninja，也未实际运行，因此本段完全依据其官方文档撰写。

BinDiff 本身已于 2023-09-25 基于 Apache-2.0 开源，最新版本为 v8。它需要反汇编器和 BinExport 插件，后者支持 IDA Pro 9.4 及以上、Binary Ninja 和 Ghidra。学习者的免费路径是 Ghidra 加上 BinExport 再加上 BinDiff 命令行工具。本课未运行它，并将在实践实验中请你亲自操作。

## 相同代码，不同常量（Same Code, Different Constant）

第 36 课保留了一份 `grade` 的候选重建版本，其查找表最后一项为 3，而原版是 4。`grade_case10_wrong.o` 拥有与 `-O1` 下 `grade` 完全相同的 46 个代码字节。匹配器在精确字节阶段将它们配对，且全部五项签名一致。而引用表检查通过两条重定位分别读出了 `1, 2, 3, 4, 4` 和 `1, 2, 3, 4, 3`，从而报告 `dataEqual: false`。左侧其余三个 `-O1` 函数保持未匹配，因为候选目标文件只包含一个函数。

这就是补丁分析的典型形态。只看到字节的函数差异对比器会报告没有任何变化。Ghidra 的 Exact Data Match 与 BinDiff 的字符串引用匹配正是为此而生。本课的做法很精炼：对每一对匹配的函数，依据边界检查的计数和加载指令的位宽，比较两方重定位指向的数据字节。

## 符号执行：路径、条件与求解器（Symbolic Execution: Paths, Conditions, Solvers）

King 在 1976 年提出了符号执行（symbolic execution）。输入变成符号；每条语句更新符号存储；每个分支向当前路径追加一条路径条件，而求解器判定该路径是否可行，并产出遵循该路径的具体输入。带分支的函数变成一棵路径树，每个叶子节点就是一个附带路径条件的返回语句。

Baldoni、Coppa、D'Elia、Demetrescu 与 Finocchi 在 2018 年对该领域进行了综述。其第 5 节将路径爆炸（path explosion）列为核心开销：执行器在每条分支处都可能分叉，导致状态数随分支数呈指数增长，而循环上界若依赖符号输入，就会产生无穷多条路径。他们列出的缓解策略包括：在分支处即刻求解以剪枝不可达路径、函数与循环摘要、状态合并以及欠近似（under-approximation）。混合符号执行（concolic execution）同时具体地与符号化地运行程序，记录具体运行沿途的条件，对其中一条取反，再向求解器请求下一个输入；文中点名的代表系统包括 DART（2005）、CUTE（2005）与 SAGE（2008）。

KLEE（Cadar、Dunbar、Engler，OSDI 2008）是一个运行在 LLVM 位码之上的符号虚拟机，因此它的输入是 `clang -emit-llvm` 产物而非原生二进制。它自带 POSIX 环境模型和回放库。在 89 个 GNU coreutils 程序上，它达到了 84.5% 的行覆盖率（开发者自带测试为 67.7%）并发现了 56 个严重漏洞。KLEE 3.2 于 2025-12-23 基于 NCSA 许可证发布，推荐使用 LLVM 16。

angr 直接工作在二进制文件上。`angr.Project` 包含加载目标文件并应用重定位的 CLE 加载器、将基本块提升为 VEX IR（`block.vex`，也可选 pypcode）的提升器，以及状态工厂。`SimState` 保存寄存器、内存和求解器。`SimulationManager` 推进名为 `active`、`deadended`、`found`、`avoided` 和 `errored` 的状态集合，`explore(find=..., avoid=...)` 对此做了封装。每一步中各引擎按顺序执行：failure、syscall、hook、处理具体数据的 unicorn，以及作为兜底的 VEX。claripy 是构建在 Z3 之上的求解器前端，在 angr 10.0 中它是一个内嵌的 Rust 实现，通过 `from angr import claripy` 导入。angr 10.0.3 上传于 2026-10-10，采用 BSD-2-Clause 协议，需要 Python 3.12 或更高版本。Z3 5.1.0 于 2026-08-16 基于 MIT 协议发布，是 angr、Triton 以及 KLEE 可选后端共同依赖的底层求解器。

## 基于第 34 课 IR 的微型执行器（A Tiny Executor Over the Lesson 34 IR）

`code/main.py` 中的执行器使用一个小型 IR，包含第 34 课的语句形态：`Assign`、`Branch`、`Jump`、`Return`，加上第 34 课实践实验要求的 `Switch` 终结符。表达式包括 `Const`、`Var`、带位宽的 `Bin`、`Cast`、从具名具体表读取的 `Load`，以及 `Not`。四个夹具函数已手工提升到第 34 课化简后的抽象层级——其中 `0x66666667` 乘法已经变成 `score / 10`——并且每个 IR 基本块都列出了它所来源的指令地址。`check_ir_against_listing()` 断言这些地址恰好覆盖函数反汇编清单一次。

`-O0` 下 `grade` 的 IR 如下：

```text
0x30: local_8 = score; local_10 = score / 10 - 6; if (local_10 >u 4) goto 0x9a else 0x62
0x62: switch local_10 -> 0x91, 0x88, 0x7f, 0x76, 0x76
0x76: local_4 = 4; goto 0xa1        0x7f: local_4 = 3; goto 0xa1
0x88: local_4 = 2; goto 0xa1        0x91: local_4 = 1; goto 0xa1
0x9a: local_4 = 0                    0xa1: return local_4
```

switch 的跳转目标来自 `jump_table_targets()`，复用第 33 课的重定位算术，因此 IR 直接从夹具读取真实目标。

`execute()` 维护一个路径状态工作列表。每个状态包含当前基本块、已走过的基本块轨迹、路径条件列表，以及将变量映射到基于输入的表达式的环境。`Assign` 将环境代换进源表达式并存入结果。`Branch` 先代换条件表达式，然后两次询问求解器：一次附加该条件，一次附加其否定。求解器判定不可满足的一侧直接丢弃，这就是前文综述所描述的急切剪枝（eager pruning）。`Switch` 按目标地址将表项分组，为每个不同的目标分叉一次并附上各表项相等条件的析取——这也是 angr 处理符号跳转目标的方式。`Return` 代换返回值并结束该叶子路径。轨迹长度超过步数上限的路径会被标记为截断（truncated）并停止。

手工走一遍通往 `return 4` 的路径。入口赋值 `local_10 = score / 10 - 6`。在这条路径上分支条件 `local_10 >u 4` 为假，因此条件列表记录 `!(score / 10 - 6 >u 4)`。switch 表项 3 和 4 都指向 0x76，因此前往 0x76 的分叉追加 `score / 10 - 6 == 3 || score / 10 - 6 == 4`。基本块 0x76 赋值 `local_4 = 4` 并跳转至 0xa1，返回语句代换后得到 `4`。该叶子节点即由上述路径条件与返回值构成。

求解器 `BoundedSearch` 为每个输入保存有限域，枚举各输入域的笛卡尔积，并严格按 C 语义求值每条约束：32 位回绕、向零截断除法、有符号与无符号比较，以及算术或逻辑移位。除零或越界表索引会使该赋值无法满足约束。对于 -200 到 1200 范围内的 `score`，求解 `grade` 的五条路径耗费了 44,460 次求值与几毫秒时间。为每个叶子节点求解输入集合得到：

| 叶子节点 | 返回值 | 路径条件 | 域内的分数 |
|---|---|---|---|
| 0x76 | 4 | `!(q >u 4) && (q == 3 \|\| q == 4)` | 90 至 109，共 20 个输入 |
| 0x7f | 3 | `!(q >u 4) && q == 2` | 80 至 89，共 10 个输入 |
| 0x88 | 2 | `!(q >u 4) && q == 1` | 70 至 79，共 10 个输入 |
| 0x91 | 1 | `!(q >u 4) && q == 0` | 60 至 69，共 10 个输入 |
| 0x9a | 0 | `q >u 4` | 1,351 个输入，域内其余全部数值 |

`q` 代表 `score / 10 - 6`。在 `-O1` 下的 `grade` 也会得出相同的等价类，只是那里 IR 只有两条路径：查表路径返回 `lookup_14[q]`，默认路径返回 0；问题随之转化为对返回值的约束，因为已经没有独立 case 基本块可供到达。表 `lookup_14` 直接从目标文件 `.rodata` 的 0x14 处读取。

搜索界限就是该方法的适用边界。有界搜索在定义域内是完备的，在定义域外则保持沉默。在 -200 到 1200 之间，60 到 109 中没有任何分数返回 0，110 及以上也没有任何分数返回非零值。z3 则能在全部 2^32 个分数上证明这两点，下一节将展示两种方法如何给出不同的见证模型。

## 度量路径爆炸（Path Explosion Measured）

`-O1` 下的 `total` 就是第 33 课的循环：先测试 `count`，循环体累加 `values[rdx]` 并递增 `rdx`，当 `rdx != rcx` 时通过 `jne` 跳回循环体。在 IR 中，`rcx` 是 `zext64(count)`，`rdx` 从 0 开始。每次经过回边都在 `rdx != count` 上分叉（其中 `rdx` 为常量），因此对应 `count = c` 的路径会运行循环体 `c` 次然后退出。将 `count` 限制在 0 到 2 时，执行器找出 3 条路径；限制在 0 到 4 时找出 5 条；限制在 0 到 8 时找出 9 条。每条路径都返回其迭代次数的三角和：(0, 0)、(1, 1)、(2, 3) 直到 (8, 36)。angr 在全部三个优化级别上都报告了 3、5 和 9 个 deadended 状态以及相同的九组计数与总和对——包括 `-O2`，因为它的向量化循环至少需要 count 为 8 才进入，所以在这个范围内不会改变路径数。

若不设上界，执行器永远不会停机，因为每一个迭代次数都是一条可行的路径。本课设置每条路径最多 24 个基本块的上限，在 `count` 最高为 64 时运行，结果返回 22 条路径、截断 2 条，另外 65 条中的 41 条甚至尚未开始。报告会给出这三个数字。求解开销同样急剧增长：上界为 2 时需 33 次求值，上界为 4 时需 115 次，上界为 8 时需 531 次，而受截断上限控制的运行消耗了 6,900 次。

## angr 与 z3 回答同一组问题（angr and z3 on the Same Questions）

`capture_angr.py` 在三个目标文件上运行了 angr 10.0.3。CLE 通过 ELF 后端把每个可重定位目标文件加载到 0x400000，为 `-O0` 应用 13 条重定位（为其余两个应用 8 条），并解析出四个符号。对于带一个 64 位符号参数的 `grade`，`run()` 在 `-O0` 下以 5 个 deadended 状态结束，在 `-O1` 与 `-O2` 下以 2 个结束，分别耗时 0.475、0.408 和 0.318 秒。向每个 deadended 状态追加 `eax == v` 并向求解器查询有符号最小值与最大值，在所有优化级别上都为 `v` 从 1 到 4 给出 60–69、70–79、80–89、90–109，为 0 给出 -2147483648 到 2147483647。两项交叉检查均为不可满足（unsat）。

到达基本块的形式在 `-O0` 下的 `grade` 上先运行 CFGFast（列出第 33 课找到的八个基本块），再对存储 4 的基本块执行 `explore(find=0x400076)`。它在 0.47 秒内找到 1 个状态（另有 3 个仍处于 active），参数最小值为 90、最大值为 109，样本为 91、93、94、97 和 101。

对于 `percent_change`，产生两个分别带约束 `before[31:0] != 0` 与 `before[31:0] == 0` 的 deadended 状态。向非零状态询问 `eax == 50`，在 `-O0` 下得到 `before = 21055744, after = 332315210`，在 `-O1` 下得到 `40566804, 834296877`，在 `-O2` 下得到 `-24484867, 993934694`。在 -16 到 16 范围内的有界搜索回答 `before = -10, after = -15`。对第 34 课清单询问同一问题的 z3 回答 `before = -25092599, after = 305712160`。测试套件用 IR 求值器计算全部五对输入，每一对都得到 50。一个模型证明了输入存在，但它不是唯一输入，三款正确的工具给出了三个不同的解。

`capture_z3.py` 用 32 位位向量配合乘法、两次移位和查找表对 `-O1` 下的 `grade` 清单建模，并提出另外四个问题。清单与源码 `switch` 在某个 32 位分数上是否不同：耗时 0.068 秒判定为 unsat，说明编译后的函数在全部 2^32 个输入上与源码等价。清单与第 36 课的阈值重建版本是否不同：在分数 706346536 处判定为 sat，此时 `score / 10` 为 70634653，switch 落入默认分支返回 0，而阈值版却返回 4。将同一差异限制在 0 到 109：判定为 unsat，这也解释了为什么第 36 课的网格测试抓不到它。对于 `percent_change`，`before == 3` 且结果为 -133 在 `after = 1073741823`（第 36 课的溢出单元）处为 sat，而有界搜索在自己定义域内找到了第二个见证 `after = -1`，此时 `(-1 - 3) * 100 / 3` 毫无溢出地截断为 -133。

## 动手实现（Build It）

运行演示：

```bash
cd phases/13-tools-and-protocols/44-binary-diffing-and-symbolic-execution
python3 code/main.py
```

输出是一份 JSON 报告。`diffs` 包含 `-O0` 对比 `-O1` 以及 `-O1` 对比 `-O2` 的目标文件级与已加载镜像级匹配结果，外加 BinDiff 顺序下的 `-O0` 对比。`toolComparison` 将本课的匹配阶段与 radiff2 判定/比率以及 Ghidra 关联器按函数并列展示。`patch` 是 `grade_case10_wrong.o` 案例。`radare2Ratios` 复现了 radiff2 的数值，`gradeRelocationCase` 展示了段布局与两处位移，而 `symbolic` 保存了路径、等价类及爆炸计数。

按以下顺序阅读 `code/main.py`：

1. `ElfObject` 读取节、符号与 `.rela.*` 记录；`parse_listing()` 解析 `llvm-objdump` 文本。
2. `jump_table_targets()` 与 `build_cfg()` 产出可达基本块与带类型边；`FunctionRecord.signatures()` 构建五种签名。
3. `load_image()` 排布已分配节并应用 `S + A - P` 与 `S + A`。
4. `match_functions()` 是分阶段匹配器；`levenshtein()` 与 `radare2_ratio()` 计算相似度。
5. `parse_radiff2()` 与 `parse_ghidra_vt()` 读取采集到的工具输出用于对比。
6. `evaluate()`、`substitute()` 与 `BoundedSearch` 实现表达式语义与求解器。
7. `execute()` 枚举路径；`solve_returns()` 为每个叶子节点求解输入集。
8. `grade_ir_o0()`、`grade_ir_o1()`、`percent_change_ir_o1()` 与 `total_ir_o1()` 是附带指令地址的手工提升 IR。

另外还有三条子命令：`python3 code/main.py diff A.o B.o` 对旁附清单的两个目标文件执行差异对比，加上 `--image` 则对比已加载镜像；`python3 code/main.py paths grade O0` 打印单个函数的路径与等价类，`paths total 8` 打印带界限的循环路径；`python3 code/main.py figure-data` 打印交互式图表嵌入的数据。

## 实际应用（Use It）

按以下顺序在你自己程序的两份构建上使用差异对比器与符号执行器：

1. 为每个目标文件采集清单，并让 `function_record()` 用字节逐一校验。先修复过时的清单，再做其他事情。
2. 先对比目标文件。查看每条匹配的阶段，在第二个签名达成一致前，把控制流图形状匹配仅当作候选建议。
3. 再对比已加载镜像。从精确字节降级到屏蔽字节的函数说明它相对于所引用的数据发生了位移，而位移算术能指明移动的是哪个节。
4. 对每一对匹配，核对双方引用的数据表。代码相同但常量不同属于被修改的函数。
5. 运行名称阶段并对比。当构建包含符号时，按 BinDiff 顺序运行，只把纯结构顺序的结果用来评估各阶段的表现。
6. 当某款工具报告相似度比率时，先搞清楚参与计算的是哪些字节，再拿去和你的结果比较。
7. 对于你想求解输入的函数，写出每条语句对应一个地址的 IR，对每个符号循环计数器施加界限后运行 `execute()`，再求解每个叶子节点。报告结果时务必附上界限。
8. 条件允许时用 angr 或 z3 运行相同查询并对比等价类边界。单个样本只是众多模型之一。

## 交互实验（Interactive Lab）

### 实验 A：手工计算五种签名（Lab A: five signatures by hand）

在 `code` 目录中启动 Python：

```bash
cd phases/13-tools-and-protocols/44-binary-diffing-and-symbolic-execution/code
python3 -q
```

运行以下代码：

```python
from main import *
grade = {r.name: r for r in fixture_records("ledger-x86_64-O1.o")}["grade"]
grade.raw.hex(" ")
grade.masked_bytes() == grade.raw
grade.mnemonics
grade.cfg_shape()
grade.signatures()
```

打印 `grade.raw` 之前，先写下你预期该函数偏移 0x26 处的四个字节是什么。接着在 `ledger-x86_64-O0.o` 的 `grade` 上运行同样的代码，并数出 `grade.edges` 中的 `table` 边数量。

### 实验 B：观察重定位如何破坏字节哈希（Lab B: watch the relocation break the byte hash）

```python
case = grade_relocation_case()
case["layout"]
case["displacements"], case["rodataShift"]
case["objectBytesEqual"], case["imageBytesEqual"], case["maskedImageBytesEqual"]
```

读取 `displacements` 之前先在纸上计算 `0x100110 + 0x14 - 0x10003a`。然后把 `load_image()` 的加载基址改成 0x400000，确认位移值完全不变——因为两个操作数同时移动了相同的偏移。

### 实验 C：误匹配与避免误匹配的顺序（Lab C: the false match and the order that avoids it）

```python
report = diff_fixtures("ledger-x86_64-O1.o", "ledger-x86_64-O2.o")
[(m.left.name, m.right.name, m.stage) for m in report.matches]
report = diff_fixtures("ledger-x86_64-O0.o", "ledger-x86_64-O1.o")
[(m.left.name, m.right.name, m.stage, m.names_agree) for m in report.matches]
report = diff_fixtures("ledger-x86_64-O0.o", "ledger-x86_64-O1.o", stages=BINDIFF_ORDER)
[(m.left.name, m.right.name, m.stage) for m in report.matches]
```

分别打印 `-O0` 下 `records(...)["percent_change"].cfg_shape()` 与 `-O1` 下 `grade_label` 的形状，阅读两者的度序列。随后再写第六个阶段——对排序后的助记符列表计算哈希（使指令顺序不再影响结果）——看看它能否将两者区分开。

### 实验 D：路径与搜索界限（Lab D: paths and the bound）

```python
report = grade_paths("O0")
[(p["trace"], p["condition"], p["returns"]) for p in report["paths"]]
report["returns"]["4"]
total_paths(2), total_paths(4), total_paths(8)
total_paths(64, step_limit=24)["truncated"]
```

将 `SCORE_DOMAIN` 改为 `range(0, 110)` 后重跑 `grade_paths("O0")`。返回 0 的等价类会缩小到 60 个输入，两项交叉检查依然成立。随后把域设为 `range(90, 100)`，观察哪些叶子节点根本找不到任何模型。

## 实践实验（Practice Lab）

在夹具上运行 BinDiff，并与你已有的三组结果对比。

要求：

- 在 Ghidra 12.1.4 中安装 BinExport 扩展并导出三个 ledger 程序。记录 BinExport 的发布标签与 Ghidra 版本号。
- 安装 BinDiff 8 命令行工具，并使用仅相似度（similarity-only）选项生成 `-O0` 对比 `-O1` 以及 `-O1` 对比 `-O2` 的结果。
- 将逐函数的相似度与置信度采集保存到 `code/fixtures/`，并在 `build_fixtures.sh` 中记录确切命令。
- 为 `tool_comparison()` 扩展一列 `bindiff`，并添加一个测试，将 `-O1` 对比 `-O2` 时 BinDiff 匹配的集合与本课屏蔽字节阶段的集合进行比较。
- 写一段说明，指出 BinDiff 对 `grade` 使用了哪种匹配算法，以及它是否对比了已加载镜像。

完成标准是：演示输出为每个函数打印四列工具对比，且新测试能断言一组相等关系或一处有据可查的差异。

## 课程交付物（Lesson Artifact）

本课包含 `outputs/skill-binary-diffing-and-symbolic-execution.md`。用它将两份构建与一个函数转化为分阶段、每条匹配附带质量等级的差异对比报告、对每个未匹配或已修改函数的解释，以及每个叶子节点附带已求得输入集与搜索界限的路径报告。

## 验证方法（Verify It）

运行演示与测试套件：

```bash
cd phases/13-tools-and-protocols/44-binary-diffing-and-symbolic-execution
python3 code/main.py
python3 -m unittest discover -s code/tests -v
```

验证应当证明：

- 符号表给出了四个函数的准确大小：`-O0` 下为 46、118、66、39，`-O1` 下为 16、46、31、63，`-O2` 下为 16、46、140、63
- `-O1` 目标文件的 `.rela.text` 记录与 `llvm-objdump -r` 打印一致
- 清单中每条指令都落在其符号范围内且字节与目标文件相等，篡改任意字节即报错
- `-O1` 下的 `total` 有五个块、五条边与一条自环，且其形状字符串是确定的
- `-O0` 下的 `grade` 从 `.rela.rodata` 恢复出五个跳转表目标，共八个块和十一条边
- 不带跳转表时，`-O0` 下的 `grade` 在四个块中仅能到达 82 字节
- `-O0` 下的 `percent_change` 与 `-O1` 下的 `grade_label` 拥有相同的四块形状
- 在可重定位目标文件上，精确字节哈希与屏蔽字节哈希在每个函数上都一致
- `-O1` 与 `-O2` 在三个函数上字节相同，`-O0` 与 `-O1` 没有任何函数字节相同
- 原版 `grade` 的引用表读作 `1, 2, 3, 4, 4`，候选版读作 `1, 2, 3, 4, 3`
- 加载器在两个程序中把 `.text`、`.rodata` 和 `.rodata.str1.1` 放置到与 Ghidra 相同的地址
- `R_X86_64_PC32` 按 `S + A - P` 写入并得出位移 122，`.data` 中的 `R_X86_64_64` 条目填入字符串地址
- `grade` 字节在目标文件中一致，在镜像中因 0x70 偏移而不同，屏蔽后恢复匹配
- `-O1` 对比 `-O2` 在精确字节阶段匹配三个函数、按名称匹配 `total`；镜像视图在屏蔽字节阶段以 1 - 1/46 的相似度匹配 `grade`
- 课程默认顺序在 `-O0` 对比 `-O1` 上产生一处控制流图形状误匹配，而 BinDiff 顺序按名称匹配全部四个函数
- 补丁候选版本在字节上匹配，在引用数据检查上失败
- Levenshtein 比率精确复现了 0.130435、0.106061、0.269841、0.171429、82 字节上的 0.426829，以及 radiff2 启用重定位后打印的比率
- radiff2 的 MATCH 集合等于精确字节阶段集合，Ghidra 的字节与指令关联器等于镜像视图的精确与屏蔽集合
- Ghidra 在 `-O0` 对比 `-O1` 上仅匹配出名称，每条匹配的相似度为 1.0、置信度为 10.0
- 手工提升的 IR 恰好覆盖每条列出指令一次，且求值器遵循 C 语义
- `grade` 在 `-O0` 下有五条带 switch 条件的路径，在 `-O1` 下有两条产生相同等价类的路径
- 有界等价类 60–69、70–79、80–89、90–109 在所有三个优化级别上均与 angr 和 z3 一致，且 deadended 状态分别为 5 和 2，到达基本块范围为 90–109
- 两项交叉检查在搜索界限内、angr 中和 z3 中都没有模型，且 z3 证明清单与源码 switch 等价
- 来自有界搜索、angr 和 z3 的每一个 `percent_change` 模型求值后都等于请求的目标值
- `total` 给出 3、5、9 条带三角和的路径（与 angr 相同），且步数上限返回 22 条并截断 2 条
- 交互式图表数据携带两种视图、重定位数值以及带输入集的五个叶子节点，且站点模块嵌入了完全相同的数据

## 生产环境故障模式（Production Failure Modes）

| 故障 | 弱工具报告的结果 | 分析必须证明的结论 |
|---|---|---|
| 在已加载镜像上直接算字节哈希 | 代码完全相同的两份构建报出“grade 被修改” | 字段偏移、两处位移值以及节移动量；屏蔽后的哈希达成匹配 |
| 在可重定位目标文件上直接信屏蔽哈希 | “屏蔽没有任何影响” | 那些字段原本就是零；真正的变化藏在重定位记录与被引用常量中 |
| 仅凭控制流图形状匹配 | 把不相关函数自信地配对 | 必须有第二个签名一致，否则一旦名称冲突即丢弃该匹配 |
| 在剥离符号的构建上先跑名称后跑结构 | 什么都匹配不上 | 附带质量等级的结构阶段结果，以及未匹配函数列表 |
| 跨工具直接比较相似度比率 | “radiff2 说是 0.43 而本课说是 0.30” | 双方各自把哪些字节计入指纹；无重定位时是 82 字节，应用重定位后是 118 字节 |
| 相同代码，不同常量 | “精确匹配” | 通过重定位与边界检查读取到的数据表 |
| 把单个模型当作唯一输入报告 | “分数是 90” | 90 到 109 的整个等价类及其计数，外加求得它时的搜索界限 |
| 将有界搜索的无解报成全局不可满足 | “没有任何输入能得到 -133” | 仅在搜索界限内不可满足；z3 在界限外找到了 1073741823 |
| 对符号循环不设界限 | 超时挂起 | 循环上界或步数上限，以及已返回、被截断和尚未开始的路径数 |
| 把未运行的闭源工具写得像跑过一样 | 没有任何采集记录的数字 | 附带命令与版本的采集文件，或明确写明仅依据文档 |

## 操作准则（Operational Rule）

每次只基于一个签名匹配，仅接纳两侧都唯一的值，并在匹配记录中保留产出阶段及其质量等级。分别对比目标文件与已加载镜像，并解释每个在两者间变换匹配阶段的函数。在每个分支处借助求解器枚举路径，为每个符号循环设置界限，并连同界限一起报告整个输入集合。没有界限的单一模型只是样本。

## 延伸阅读（Further Reading）

- [BinDiff 概念：匹配策略、算法与质量评级](https://github.com/google/bindiff/blob/main/docs/concepts.md)
- [BinDiff 仓库与 v8 开源发布说明](https://github.com/google/bindiff/releases/tag/v8)
- [BinExport README：IDA Pro、Binary Ninja 与 Ghidra 导出器](https://github.com/google/binexport)
- [Flake《可执行目标文件的结构比较》（DIMVA 2004）与 Dullien、Rolles《基于图的可执行文件比较》（SSTIC 2005），收录于 BinDiff 仓库](https://github.com/google/bindiff/tree/main/docs/papers)
- [Diaphora README 与启发式规则源码](https://github.com/joxeankoret/diaphora)
- [Ghidra 版本跟踪关联器帮助页面](https://github.com/NationalSecurityAgency/ghidra/blob/master/Ghidra/Features/VersionTracking/src/main/help/help/topics/VersionTrackingPlugin/VT_Correlators.html)
- [Ghidra 自动版本跟踪帮助页面](https://www.ghidradocs.com/11.0_PUBLIC/help/VersionTracking/help/topics/VersionTrackingPlugin/VT_AutoVT.html)
- [Ghidra 12.1.4 发布页面](https://github.com/NationalSecurityAgency/ghidra/releases)
- [Binary Ninja 6.0 "Krypton" 发布说明](https://binary.ninja/2026/09/03/binary-ninja-6.0-krypton.html) 与 [二进制相似性用户指南](https://docs.binary.ninja/guide/similarity.html)
- [radare2 手册：radiff2](https://book.rada.re/tools/radiff2/intro.html) 与 [radare2 6.2.4 源码发布](https://github.com/radareorg/radare2/releases/tag/6.2.4)
- [King，《符号执行与程序测试》（CACM 1976）](https://dl.acm.org/doi/10.1145/360248.360252)
- [Baldoni 等，《符号执行技术综述》（ACM Computing Surveys 2018）](https://dl.acm.org/doi/10.1145/3182657)
- [Cadar、Sen，《软件测试中的符号执行：三十年后》（CACM 2013）](https://dl.acm.org/doi/10.1145/2408776.2408795)
- [Cadar、Dunbar、Engler，《KLEE：面向复杂系统程序的无辅助自动高覆盖测试生成》（OSDI 2008）](https://www.usenix.org/legacy/events/osdi08/tech/full_papers/cadar/cadar.pdf) 与 [KLEE 3.2 发布说明](https://github.com/klee/klee/releases/tag/v3.2)
- [Shoshitaishvili 等，《SoK：二进制分析中的攻防技术现状》（IEEE S&P 2016）](https://oaklandsok.github.io/papers/shoshitaishvili2016.pdf)
- [angr 文档：加载、模拟管理器与模拟流水线](https://docs.angr.io/en/latest/core-concepts/toplevel.html) 与 [PyPI 上的 angr 10.0.3](https://pypi.org/project/angr/)
- [Z3 5.1.0 发布说明](https://github.com/Z3Prover/z3/releases/tag/z3-5.1.0)
- [Triton 动态二进制分析库](https://github.com/JonathanSalwan/Triton)
- [System V 应用程序二进制接口：AMD64 架构处理器增补规范，表 4.9 重定位类型](https://gitlab.com/x86-psABIs/x86-64-ABI)
