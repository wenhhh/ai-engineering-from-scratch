# 证明输出

第 8 阶段，共 8 阶段。本阶段应用[重新编译并证明等价](../../../../../phases/13-tools-and-protocols/36-rebuild-and-prove-equal/docs/en.md)中的“第一条腿：执行与对比”与“第二条腿：重编译与对比”两节，以及[二进制分析中的证据、置信度与未知项](../../../../../phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns/docs/en.md)中的报告规范。

## 你将构建什么

你将构建 `verify` 命令，把反编译文本转化为带有证据支撑的论断。它包含两条验证分支和一份报告。

**字节分支（Bytes leg）。** 使用夹具编译参数（`-target x86_64-unknown-linux-gnu -O1 -fno-asynchronous-unwind-tables -c`）重新编译 `decompiled.c`。对每个函数，分别从原目标文件与候选目标文件中切出对应字节，将两者的全部重定位字段清零后比较；接着按偏移量、类型与目标节比较重定位记录，并比较每条 PC 相对重定位在数据节中指向的字数据。屏蔽后字节相同但查表内容不同仍判定为存在差异。

**行为分支（Behaviour leg）。** 编译原始源码、将所有函数重命名为 `cand_<name>` 的候选代码，以及生成的 C 差分驱动。向驱动逐行输入网格测试单元；驱动在相同内存副本上分别调用两个版本，打印双方返回值及调用后的内存状态，并在发生除法陷阱时打印 `trap`。只要任意一格的两侧输出行不一致，即记为不匹配。

**报告。** `report.json` 按函数列出签名、附带按类别统计单元数的行为状态、附带原因的字节状态，以及来自第 7 阶段的全部未知项和所有未运行的分支。总状态遵循故障封闭（fail-closed）原则。

## 为什么重要

可读的 C 代码本身什么都证明不了。一份看起来很像样的反编译输出，可能把有符号比较写成了无符号比较，却依然能正常编译。行为分支会实际运行它。哪怕在几个普通输入下运行正确，在 `INT_MIN` 上仍可能出错，因此测试网格会刻意跨越边界值。字节分支提出更严格的问题：同一编译器配合同一组参数是否会产出完全相同的函数？当答案为“是”时，这份 C 代码就是该函数在该优化级别下的等价源码。

## 输入网格

每个参数获得一组取值，各参数集合做笛卡尔积，总测试单元上限为 400：

| 参数 | 取值 |
|---|---|
| int，且函数不含指针参数 | 0、1、-1、2、7、10、-10、100、`INT_MAX`、`INT_MIN` |
| int，且函数同时含指针参数 | 0、1、3、8、-1、100（计数保持在 4096 字缓冲区内） |
| 每个比较常量 c | 自动加入 c - 1、c 与 c + 1 |
| 指针 | 五组 8 字模式：全零、递增、正负混合、极值、全 -1 |

每个测试单元会被标记为 `limit`、`compare-edge`、`zero`、`negative` 或 `plain`，以便报告展示网格覆盖范围。

## 推演一个具体案例

在已提交的 `-O1` 目标文件及其源码上运行命令：

```bash
python3 -m minidec verify samples/samples-x86_64-O1.o --source samples/samples.c --opt O1 --out verify-O1
```

| 函数 | 单元数 | 行为分支 | 字节分支 | 原因 |
|---|---|---|---|---|
| `tenths_and_fifths` | 10 | pass | pass | |
| `thirds` | 100 | pass | pass | |
| `band` | 13 | pass | pass | |
| `fold` | 30 | pass | differs | 大小 38 vs 40 字节 |
| `record` | 30 | pass | pass | |

`band` 有 13 个单元：10 个基础值加上由比较常量 5 衍生的 4、5 和 6，这三个单元标记为 `compare-edge`。其屏蔽重定位后的字节完全相等，且重定位均指向 `.rodata+0x0`，两侧存放的都是 `[5, 8, 12, 20, 20, 35]`。

`fold` 通过全部 30 个行为单元，但重编译出的循环长了 2 字节。反编译生成的循环将 `long` 计数器与零扩展后的计数比较，而原始源码使用的是 `int` 索引，clang 为此生成了不同的指令序列。于是总状态为 `behaviour-only`：程序在测试网格上计算结果一致，但机器字节不同。

`-O1` 下 `band` 的屏蔽步骤：函数总长 0x17 字节，唯一重定位位于偏移 0xf、宽度为 4，因此比较前会将两份副本的 0xf 至 0x12 字节清零。

若将同一源码的一个表值改为 21（case 4 返回 21）来制作候选目标文件，其屏蔽后字节与重定位形状都完全相同，唯有常量检查发现 `[5, 8, 12, 20, 21, 35]`，因此状态为 `differs`，原因为 "referenced constants differ"。

在 `-O0` 下，总状态同样为 `behaviour-only`：`band` 大小不同（106 vs 114 字节），因为生成的 switch 使用了原源码中没有的 `long` 索引变量；`record` 相差 8 字节，因为生成的 C 代码没有在栈上保存参数副本，而 `-O0` 原目标文件保存了。

```figure
pj-mini-decompiler-8
```

在实验中添加一个指针参数，观察标量参数取值如何从 10 个缩减为 6 个、总单元数乘以 5。取消勾选 `clang on PATH` 复选框：两条验证分支都会变成 `unknown`，总状态也随之变成未知。

## 实现契约

在 `verify` 模块中实现下列接口。起始代码已提供常量、`fixture_flags`、`find_clang`、`host_description`、`read_referenced`、`ByteComparison`、`Cell`、`driver_source`、`Harness`、`build_harness`、`parse_result`、`run_cells` 与 `BehaviourReport`。

| 函数 | 契约 |
|---|---|
| `recompile(source, opt, out) -> Path` | 使用 `fixture_flags(opt)` 运行 clang。缺少 clang 或编译失败时抛出包含编译器输出文本的 `VerifyError`。 |
| `mask_relocations(data, relocations) -> (bytes, ranges)` | 在每个重定位偏移处将 `width` 个字节清零；返回屏蔽后的字节以及 `(offset, width)` 区间列表。 |
| `compare_function_bytes(original, candidate, name, tables=None) -> ByteComparison` | 执行屏蔽字节比较、重定位形状比较与引用常量比较。候选目标文件中缺失的函数记为 `unknown`，绝不记为 pass。 |
| `classify(args, constants) -> str` | 按输入网格章节的优先级顺序返回单元标签。 |
| `input_grid(signature, constants=None, limit=400) -> list[Cell]` | 按上文取值集合生成笛卡尔积，且不含重复单元。 |
| `differential_test(original_source, candidate_source, decompiled, opt, workdir)` | 构建测试驱动并运行每个函数的输入网格。 |
| `aggregate(behaviour, bytes_status) -> str` | 若任一行为失败则返回 `fail`；若无函数或任一分支为 unknown 则返回 `unknown`；若所有字节均通过则返回 `pass`；否则返回 `behaviour-only`。 |
| `evidence_report(...) -> dict` | 生成包含各项论断适用边界的 JSON 报告。 |
| `verify(object_path, source_path=None, opt="O1", out_dir=None, functions=None, recognize_division=True) -> dict` | 反编译、写出 `decompiled.c`、重编译并比较字节、在源码和 clang 均存在时运行网格测试，并写出 `report.json`。 |

CLI `verify` 命令对 `pass` 与 `behaviour-only` 返回退出码 0，对 `fail` 与 `unknown` 返回 1，因此 CI 任务可以将其用作门禁。

## 验证并检查

```bash
python3 scripts/project_test.py mini-decompiler --all --path learning-artifacts/mini-decompiler --strict
cd learning-artifacts/mini-decompiler
python3 -m minidec verify samples/samples-x86_64-O1.o --source samples/samples.c --opt O1 --out verify-O1
python3 -m minidec verify your-object.o --source your-source.c --opt O1 --out verify-yours
```

若 `PATH` 中没有 clang，重编译与差分测试会跳过并给出原因 "clang is not on PATH: the recompile leg cannot run; the committed-object legs still ran"。跳过的测试会阻碍取得完成证明，因此请安装 clang 以完成本项目。屏蔽、网格、驱动、聚合与已提交目标文件测试在所有宿主机上均可运行。

## 失败边界

- `int f(int a) { return a +; }` 会使 `recompile` 抛出以 "recompile failed" 开头的 `VerifyError`。
- 当候选的 `fold` 使用 `long` 累加器时，其大小为 45 字节而原函数为 38 字节，原因为 "size 38 vs 45 bytes"。
- 将 `band` 与不含 `band` 的目标文件比较时返回 `unknown`，且原因中带有函数名。
- 未提供源码运行 `verify` 时，每个函数的行为分支均写入 `unknown`，unknowns 中包含 "was not compared"，即使字节比较全部通过，总状态仍为 `unknown`。
- `fixture_flags("O9")` 抛出 `ValueError`。

## 论断边界

行为分支会在当前宿主机上编译原始源码与候选代码。在 arm64 宿主机上，它比较的是 C 源码的行为，并未直接执行已提交的 x86-64 目标文件。通过行为分支只覆盖该宿主机上的输入网格，不能证明对全部输入等价。字节分支仅针对特定编译器版本与一组特定编译参数成立。指针参数以 `void *` 传入驱动，这符合 psABI，因为 psABI 将所有指针都通过 INTEGER 寄存器传递。

## 扩展方向

- 在 x86-64 模拟器下直接运行已提交的 x86-64 目标文件，使行为分支也覆盖原始机器码。
- 增加由目标文件哈希播种的随机测试分支，并将随机种子写入报告以便复现不匹配用例。
- 编写一个精简器，将不匹配的测试单元缩小到仍能复现差异的最小输入。
