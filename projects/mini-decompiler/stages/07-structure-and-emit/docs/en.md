# 将图结构化并生成 C 代码

第 7 阶段，共 8 阶段。本阶段应用[提升为伪代码](../../../../../phases/13-tools-and-protocols/34-lifting-to-pseudocode/docs/en.md)中的“第 8 阶段：从控制流图结构化”一节，以及[编译器惯用法与优化](../../../../../phases/13-tools-and-protocols/39-compiler-idioms-and-optimization/docs/en.md)中的旋转循环与值表部分。

## 你将构建什么

你将构建流水线的最后两步以及整条反编译流水线本身。

结构化器按照 Cifuentes 的方法从入口遍历控制流图并匹配控制流模式：

- 循环首部（被回边指向的基本块）：当首部本身持有退出分支时生成 `while (cond) { ... }`，否则生成 `do { ... } while (cond);`。`do` 循环的条件取自回跳至首部的锁存块（latch）。
- 二路分支在其直接后支配者处闭合。若汇合点就是两个后继之一，则该分支为单个 `if`；若两条分支均以返回结束，则较小的分支成为提前返回的 `if`；否则为 `if-else`。
- 跳转表变为每个索引对应一个 `case`、按目标分组的 `switch`，而边界检查分支成为其 `default`。
- 第二次被到达的基本块生成 `goto block_<address>;`，并记录 goto 数量。

代码生成器依据优先级表将 IR 表达式打印为 C 代码，在函数顶部声明所有非参数变量网，并在函数之前打印结构体与常量表定义。`decompile` 将第 3 至第 7 阶段组合用于单个函数，并列出所有未知项。`decompile_all` 按地址顺序运行，而 `translation_unit` 写出完整的 C 源码文件。

## 为什么重要

本阶段的输出就是第 8 阶段的输入。它必须是编译器能够接受的 C 代码，并且必须标明哪些地方依赖了猜测。goto 数量衡量了结构化模式解释了图中多少结构；在两个优化级别的所有夹具上，这一数量均为零。

## 推演一个具体案例

`-O0` 下的 `band` 带有第 3 阶段恢复的跳转表。入口块 0x50 以 `ja 0xae` 结尾。跳转目标后继是 default 块；直落后继 0x64 仅包含 switch，且 0x50 是其唯一前驱，因此该分支变为 switch，跳转边变为 `default`。整个 switch 的汇合点是 0xb5，即 0x50 的直接后支配者。

```c
int band(int param_1)
{
  long local_10;
  int local_4;

  local_10 = (unsigned long)(unsigned int)param_1;
  switch (local_10) {
  case 0:
    local_4 = 5;
    break;
  ...
  case 5:
    local_4 = 35;
    break;
  default:
    local_4 = -1;
    break;
  }
  return local_4;
}
```

在 `-O1` 下没有跳转表。值表读取表现为 `lookup_0[...]`，而 0x58 处的分支在其跳转目标后继 0x66 汇合，因此结果是一个带取反条件的单分支 `if`：

```c
static const int lookup_0[6] = {5, 8, 12, 20, 20, 35};

int band(int param_1)
{
  int eax_1;

  eax_1 = -1;
  if ((unsigned int)param_1 <= 5) {
    eax_1 = lookup_0[(unsigned long)(unsigned int)param_1];
  }
  return eax_1;
}
```

强制转换 `(unsigned int)param_1` 精确保留了 `ja` 的无符号比较语义：-1 会落出范围，与原程序完全一致。表长 6 来自 `.rodata` 中下一个被代码引用的偏移量或节末尾；由于这是启发式推断，`unknowns` 会予以说明。

`-O1` 下的 `fold` 展示了另外两种结构。入口分支在退出块汇合，且 `0x93` 分支仅为一个基本块，因此生成 `if (param_2 <= 0) { return 0; }`。位于 0x80 的循环从其锁存块退出，因此生成 `do-while`：

```c
  do {
    eax_1 = (esi_1 << 5) - esi_1 + param_1[rdx_1];
    rdx_1 = rdx_1 + 1;
    esi_1 = eax_1;
  } while ((unsigned long)(unsigned int)param_2 != rdx_1);
```

`(esi_1 << 5) - esi_1` 即 `esi_1 * 31`：clang 用一次移位和一次减法替代了乘法。

```figure
pj-mini-decompiler-7
```

在实验中改变后支配者，观察分支会转换为哪种结构。然后取消勾选首部退出复选框，查看循环如何从 `while` 变为 `do-while`。

## 实现契约

实现下列接口。起始代码已提供 `negate`、`natural_loops`、`post_dominators`、`Structurer` 辅助方法（`emit`、`terminator`、`body`、`region_size`、`switch_head`、`run`）、`structure`、`Emitter`、`Decompiled` 与 `PRECEDENCE`。

| 函数 | 契约 |
|---|---|
| `Structurer.walk(block_id, stop, depth)` | 生成从 `block_id` 到 `stop` 的区域。已输出过的基本块变为计数的 goto；循环首部转交 `emit_loop`；否则输出基本块体并沿终结指令继续。 |
| `Structurer.emit_branch(block, term, stop, depth)` | 处理上述四种分支形态；当直落块是仅有一个前驱的 switch 首部时，将其结构化为 switch。 |
| `Structurer.emit_switch(block, term, default, join, depth)` | 按索引顺序对具有相同目标的 case 标签分组，每个区域后跟 `break;`，最后输出 `default`。 |
| `Structurer.emit_loop(header, stop, depth)` | 当首部分支离开循环且首部不是自身的锁存块时输出 `while`，否则输出 `do-while`。从第一个退出块继续生成。 |
| `compare_constants(fn) -> list[int]` | 收集比较运算使用到的每个常量。第 8 阶段会将每个常量及其相邻值加入输入网格。 |
| `table_values(elf, section, offset, width) -> list[int]` | 读取从 `offset` 到节中下一个被代码引用的偏移量（或节末尾）之间的有符号整数值。 |
| `struct_definition(name, fields) -> str` | 每个偏移生成一个 `field_<offset>`，每处空隙生成一个 `char pad_<offset>[n]`。 |
| `decompile(elf, name, recognize_division=True, signatures=None) -> Decompiled` | 依次执行控制流图、提升、SSA、优化、签名、结构化与代码生成，然后汇总 unknowns 列表。 |
| `decompile_all(elf, recognize_division=True, functions=None)` | 按地址顺序反编译，并将先前恢复的签名传递给后续调用。 |
| `translation_unit(results) -> str` | 结构体定义与常量表定义各输出一次，随后依次输出每个函数，末尾以换行符结束。 |

## 验证并检查

```bash
python3 scripts/project_test.py mini-decompiler --stage 7 --path learning-artifacts/mini-decompiler --strict
cd learning-artifacts/mini-decompiler
python3 -m minidec decompile samples/samples-x86_64-O1.o
python3 -m minidec decompile samples/samples-x86_64-O0.o --out decompiled-O0.c
python3 -m minidec decompile your-object.o --json
```

最后一行命令接受你用 `clang -target x86_64-unknown-linux-gnu -O1 -fno-asynchronous-unwind-tables -c` 编译的目标文件。超出子集范围的函数会抛出指明地址的解码或提升错误。

## 失败边界

- 不匹配任何模式的区域会输出 `goto block_<address>;`，并向 unknowns 添加 "goto statement(s) remain"。大括号不配对属于缺陷，测试会统计括号数量。
- 未写入 `%rax` 的函数会输出 `return;`，并附带 `void` 属于猜测的未知项。
- 结构体指针会附带“字段名与未访问字段不可见”的未知项。元素指针会附带“`const` 与元素数量不可见”的未知项。
- `--no-division-idioms` 会保留乘法。输出依然能够编译，且仍计算同一函数。

## 扩展方向

- 当循环具有带初值、比较和自增的归纳变量时，生成 `for` 循环。
- 当两个分支共享同一目标时，将短路条件（`a && b`）合并为单个 `if`。
- 通过节点分裂重构不可规约区域而非使用 goto，并对比输出代码大小。
