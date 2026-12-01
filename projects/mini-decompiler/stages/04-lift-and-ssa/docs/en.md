# 提升为中间表示并构建 SSA

第 4 阶段，共 8 阶段。本阶段应用[提升为伪代码](../../../../../phases/13-tools-and-protocols/34-lifting-to-pseudocode/docs/en.md)中的“第 3 阶段：提升为小型 IR”与“第 5 阶段：SSA，每个定义唯一命名”两节，以及[调用约定与栈帧](../../../../../phases/13-tools-and-protocols/38-calling-conventions-and-stack-frames/docs/en.md)中的帧指针序言部分。

## 你将构建什么

你将构建两部分内容。

提升器将每条已解码指令转换为 IR 语句。IR 包含赋值、存储、条件分支、无条件跳转、通过已恢复跳转表的多路分支以及返回语句。IR 表达式包括常量、带位宽的变量、二元运算、类型转换、内存加载、标志位记录以及节地址。寄存器会转化为以其 64 位寄存器族命名的变量（写 `eax` 即以位宽 32 写入 `rax`）。标志位寄存器作为一个名为 `flags` 的普通变量处理。栈帧管理指令（`push`、`pop`、`mov %rsp, %rbp`、栈调整）不产生语句，位于 `%rbp` 常量偏移处的槽位会变为诸如 `local_8` 的局部变量。

SSA 构建器为每个定义赋予独立版本号。它在每个变量定义点的迭代支配边界处放置 phi 语句，沿支配树重命名所有使用位置，并在读取位置位宽与所读定义位宽不一致时插入类型转换。

## 为什么重要

x86-64 指令往往一次完成多个操作。`subl %edi, %esi` 会同时写入 `%esi` 与六个标志位，随后的 `jle` 则读取其中两个标志位。如果提升器把标志位写成普通变量，第 5 阶段就能看出跟在 `testl %esi, %esi` 后面的 `jle` 等价于 `esi <= 0`，而死代码消除就能删掉所有不被任何分支读取的标志位写入。

SSA 让之后的每个问题都变成局部问题。“这次使用读取的是哪个值？”只有一个答案，即带有该版本号的唯一定义。来自两条路径的值表现为一条 phi 语句，而 phi 会清楚列出哪个前驱提供哪个版本。

## 推演一个具体案例

`-O1` 下的 `fold` 包含五个基本块。转换为 SSA 之前，提升后的循环块 0x80 如下：

```text
block 0x80 -> 0x80, 0x92
  eax = eax << 5
  flags = cmp(eax, esi)
  eax = eax - esi
  flags = add(eax, load32(rdi + rdx * 4))
  eax = eax + load32(rdi + rdx * 4)
  flags = inc(rdx, 1)
  rdx = rdx + 1
  esi = eax
  flags = cmp(rcx, rdx)
  if jne(flags) goto 0x80 else goto 0x92
```

循环内定义的变量有 `eax`、`rdx`、`esi` 和 `flags`。由于回边来自 0x80 自身，循环首部 0x80 位于其自身的支配边界中。因此 `insert_phis` 会在 0x80 放置四条 phi，每个变量一条。`ecx` 仅在支配边界为空的 0x74 中定义，因此它没有 phi。

重命名过程按 0x70、0x74、0x80、然后 0x92 与 0x93 的顺序遍历支配树：

```text
block 0x74 -> 0x80
  ecx_1 = esi_0
  edx_1 = 0
  esi_1 = 0
  eax_1 = esi_1
block 0x80 -> 0x80, 0x92
  esi_2 = phi(0x74: esi_1, 0x80: esi_3)
  rdx_2 = phi(0x74: edx_1, 0x80: rdx_3)
  eax_2 = phi(0x74: eax_1, 0x80: eax_5)
  flags_2 = phi(0x74: flags_1, 0x80: flags_6)
  ...
  flags_6 = cmp(zext64(ecx_1), rdx_3)
```

版本号 0 表示函数入口处的值：`esi_0` 是第二个参数，`rdi_0` 是第一个参数。这里体现了两个位宽事实：`ecx_1` 是 32 位定义，而 `cmp(rcx, rdx)` 读取 64 位，因此该使用变为 `zext64(ecx_1)`——写入 32 位寄存器会清零高 32 位。`rdx` 的 phi 兼具 32 位来源（`edx_1 = 0`）与 64 位来源（`rdx_3`），因此该 phi 被拓宽为 64 位。

`-O0` 下同一循环将值保存在栈槽中。`movl %edi, -0x8(%rbp)` 提升为 `local_8 = rdi`，循环首部 0xd9 则获得 `local_10` 与 `local_14` 的 phi。

```figure
pj-mini-decompiler-4
```

在实验中于不同基本块之间移动 `x` 的定义位置。仅在单条分支中定义会在汇合点生成 phi。当存在指向入口的回边时，入口会获得一条 phi，且其第一个来源为入口值 `x_0`。

## 实现契约

实现下列函数。起始代码已提供 IR dataclass、`LiftContext`、`children`、`rebuild`、`rewrite`、`iter_nodes`、`variables`、`stmt_exprs`、`map_stmt`、`IrPrinter` 与 `to_ssa`。

| 函数 | 契约 |
|---|---|
| `lift_instruction(insn, ctx) -> list` | 将单条指令转换为 IR 语句列表。`sub` 与 `cmp` 写入 `Flags("cmp", destination, source)`；`test` 写入 `Flags("test", ...)`；`xor r, r` 与 `sub r, r` 写入常量 0。`cltd` 写入 `rdx = signfill(rax)`；`idivl` 写入 `dividend = rdx:rax`，随后写入商与余数。带重定位的 RIP 相对操作数表示为 `Symbolic(section, offset)`。调用语句结合已知签名变为 `rax = call name(args)`。无匹配规则的指令抛出带地址的 `LiftError`。有符号性证据记入 `ctx.signedness`。 |
| `lift_function(elf, graph, signatures=None) -> Function` | 按地址顺序提升每个可达基本块。不可达基本块与未解析跳转记入 `notes`。将控制流图中的支配者复制到 `fn.idom`。 |
| `insert_phis(fn) -> int` | 在每个变量定义点的迭代支配边界处放置 phi。位于入口块的 phi 还需接收以 `EXIT` 为键的 `Var(name, 0, 0)`。返回放置的 phi 数量。 |
| `rename(fn)` | 沿支配树为每个变量维护一个版本栈；版本 0 表示入口值。将每个定义位宽记录到 `fn.def_width`，把每条 phi 拓宽至其最宽来源位宽，并在使用位宽与定义位宽不同时以 `zext` 或 `trunc` 包装该使用。 |
| `check_single_assignment(fn) -> list[str]` | 返回被定义了不止一次的 `name_version` 键。返回空列表说明函数已处于 SSA 形式。 |

IR 语句是可变的，按对象身份比较；表达式是不可变（frozen）的，按值比较。

## 验证并检查

```bash
python3 scripts/project_test.py mini-decompiler --stage 4 --path learning-artifacts/mini-decompiler --strict
cd learning-artifacts/mini-decompiler
python3 -m minidec decompile samples/samples-x86_64-O1.o --function fold --ir
```

`--ir` 输出会打印 SSA 之前的 IR 与 SSA 形式。输出末尾的反编译 C 代码需要完成第 5 至第 7 阶段。

## 失败边界

- `cmovg`（`0f 4f c1`）可以解码，但提升器对其没有规则，会抛出包含 0x40 的 `LiftError`。
- 在任何写入前对寄存器的使用记为版本 0，第 6 阶段据此判断它是否为参数。
- 同时接收 32 位和 64 位版本的 phi 会被拓宽；若将其留在 32 位，生成的 C 代码中就会截断循环索引。
- 以入口为首部的循环需要将入口值作为 phi 来源；否则首次迭代会读取未定义版本。

## 扩展方向

- 将 `setcc` 与 `cmovcc` 提升为条件表达式，并在包含三元运算符的夹具上测试。
- 将 flags 变量拆分为六个独立标志位，并展示哪些分支仅读取 ZF。
- 用剪枝 SSA（pruned SSA）替代最小 phi 放置：当变量在汇合点不活跃时跳过放置 phi。
