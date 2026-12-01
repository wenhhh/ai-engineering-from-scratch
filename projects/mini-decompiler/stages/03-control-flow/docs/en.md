# 恢复控制流

第 3 阶段，共 8 阶段。本阶段应用[反汇编与控制流](../../../../../phases/13-tools-and-protocols/33-disassembly-and-control-flow/docs/en.md)中的“递归下降”、“基本块”、“使用迭代算法求支配者”与“-O0 下 grade 中的跳转表”几节，以及[编译器惯用法与优化](../../../../../phases/13-tools-and-protocols/39-compiler-idioms-and-optimization/docs/en.md)中的边界检查惯用法。

## 你将构建什么

你将为单个函数构建控制流图（CFG）：

1. `recursive_descent` 仅解码从函数入口沿控制流可达的字节。
2. 跳转表解析器将 `jmpq *%rax` 还原为目标地址列表，其中表地址通过重定位定位，表长取自边界检查。
3. `ControlFlowGraph` 将指令切分为基本块，并建立带类型的边：`jump`、`taken`、`fallthrough` 和 `table`。
4. 图结构计算逆后序、直接支配者、支配边界、后支配者、回边与自然循环。

## 为什么重要

线性扫描会把对齐填充字节也当成代码来解码。递归下降只解码真正能执行到的路径，但遇到间接跳转时除非有线索指明去向，否则就会停步。对本项目夹具而言，这个线索就是加载跳转表基址的 `lea` 指令上的重定位，以及跳转表内部的重定位记录。

支配关系是之后所有阶段的输入。SSA 在支配边界处放置 phi 语句（第 4 阶段）。回边是指向支配其源块的目标块的边，第 7 阶段生成的每个循环都始于一条回边。分支节点的直接后支配者是其两条分支重新汇合的位置，第 7 阶段用它来闭合 `if` 语句。

## 推演一个具体案例

`-O0` 下的 `band` 占据 0x50 到 0xba，后面还有 6 字节对齐填充直到 0xc0。

若没有解析器，从 0x50 开始的递归下降只能解码 16 条指令。它会沿 0x62 处的 `ja` 跟踪到 0xae 处的 default 块，同时直落到 0x64，最终停在 0x76 处的 `jmpq *%rax`。该跳转会被记入 `unresolved`，六个 case 块永远不会被触及。

解析器从该间接跳转向回追溯：

| 地址 | 指令 | 作用 |
|---|---|---|
| 0x5e | `subq $0x5, %rax` | 与 5 进行边界检查 |
| 0x62 | `ja 0xae` | 越界时跳转到 default |
| 0x68 | `leaq (%rip), %rcx` | 表基址，重定位 `.rodata-0x4` 解析为 `.rodata+0x0` |
| 0x6f | `movslq (%rcx,%rax,4), %rax` | 读取 4 字节有符号表项 |
| 0x73 | `addq %rcx, %rax` | 表项加基址 |
| 0x76 | `jmpq *%rax` | 间接跳转指令 |

边界检查允许索引 0 到 5，因此表中有 6 个表项。每个表项在 `.rodata` 中都有一条针对 `.text` 的重定位记录。第 i 项位于 `.rodata+4i`，因此其目标地址为 `addend + (table base - entry offset)`：即 0x78、0x81、0x8a、0x93、0x9c 与 0xa5。配合解析器后，递归下降解码出 28 条指令；而同一区间的线性扫描会解码 29 条，因为它连 `nopw` 填充也一并解码了。

控制流图共有 10 个基本块与 15 条边，其中 6 条是 `table` 边。每个 case 块的直接支配者都是 0x64（即包含该跳转的基本块）。default 块 0xae 与返回块 0xb5 的直接支配者均为 0x50，因为 default 路径与各 case 路径都能到达它们。入口块的直接后支配者是 0xb5。

在 `-O1` 下，同一个 `switch` 没有间接跳转。clang 改用 `movl (%rcx,%rax,4), %eax` 直接从值表中读取结果。`find_value_tables` 会报告这张表，从字节中读取其六个 4 字节整数（5、8、12、20、20、35），并将证据类型标记为 `bytes`，因为值表内部没有重定位记录。

`-O1` 下的 `fold` 是一个旋转循环（rotated loop）。其基本块分别始于 0x70、0x74、0x80、0x92 与 0x93。基本块 0x80 分支回跳至自身，因此 (0x80, 0x80) 是唯一的回边，自然循环为 `{0x80}`，0x80 的支配边界为 `{0x80}`。而在 `-O0` 下，该循环的退出测试位于循环首部：回边为 0xe1 指向 0xd9，首部的后支配者为退出块 0xfe。

```figure
pj-mini-decompiler-3
```

在实验中为入口块添加一条回边。入口块在函数内部没有前驱，但它有一条来自调用方的隐式边，因此入口块会进入自身的支配边界。下方的 `dominance_frontiers` 契约要求处理这一情形。

## 实现契约

在 `cfg` 模块中实现下列接口。起始代码已提供 `JumpTable`、`Descent`、`Block`、`FunctionGraph`、`find_value_tables`、`build_cfg`、`dominates`、`ControlFlowGraph.dominators`、`summary` 以及寄存器辅助函数。

| 函数 | 契约 |
|---|---|
| `recursive_descent(code, entries, end=None, resolver=None) -> Descent` | 从 `entries` 出发维护工作列表。无条件跳转在目标处继续，条件分支继续跟踪两个后继，调用继续跟踪紧随其后的指令，返回则停止当前路径。落入已解码指令内部的跳转地址记为冲突 `(address, instruction start)`。不可解码字节会终止该路径并被列出。除非 `resolver` 返回 `JumpTable`，否则间接跳转会停止。超出 `[0, end)` 的入口抛出 `ValueError`。 |
| `bounds_check(instructions, before) -> (limit, address)` | 返回 `before` 之前最后一对紧跟 `ja` 的 `cmp $N` 或 `sub $N`。若不存在则返回 `(None, None)`。 |
| `recover_table(elf, instructions, load, jump, section=".text") -> JumpTable or None` | 查找写入 `load` 基址寄存器的 RIP 相对 `lea`，解析其重定位，读取 `limit + 1` 个宽度为 `scale` 字节的表项；有重定位时从重定位读取，否则从字节读取。 |
| `jump_table_resolver(elf, section=".text") -> Resolver` | 从间接跳转向回匹配 `lea table(%rip), base; movslq (base, index, 4), reg; add base, reg; jmp *reg` 模式。 |
| `ControlFlowGraph(entry, instructions, tables=None)` | 先执行 `_leaders`，再执行 `_build`：生成带有类型化后继边的基本块。入口必须是已解码地址，否则抛出 `ValueError`。 |
| `reverse_postorder()`, `back_edges()`, `natural_loops()`, `post_dominators()` | 如其名称所示。后支配者使用一个所有返回块均可达的虚拟 `EXIT` 节点。 |
| `immediate_dominators(entry, order, predecessors) -> dict` | 基于逆后序执行 Cooper、Harvey 与 Kennedy 的迭代支配者算法。 |
| `dominance_frontiers(idom, predecessors) -> dict[int, set[int]]` | 对拥有两个或更多前驱的汇合块，从每个前驱沿支配树向上遍历至该汇合块的直接支配者。对于入口块，前驱遍历应向上持续至并包含入口块本身。 |

## 验证并检查

```bash
python3 scripts/project_test.py mini-decompiler --stage 3 --path learning-artifacts/mini-decompiler --strict
cd learning-artifacts/mini-decompiler
python3 -m minidec cfg samples/samples-x86_64-O0.o band
```

输出的 JSON 会显示 `unresolvedWithoutTables: ["0x76"]`、带有 `"evidence": "relocation"` 的跳转表、10 个基本块以及每个基本块的直接支配者。

## 失败边界

- 在 1 字节区间内指定入口地址 4 会抛出 `ValueError`。
- `74 03 b8 01 00 00 00 c3`：其中的 `je` 指向地址 5，落入地址 2 的 `mov` 指令内部。递归下降会记录冲突 `(5, 2)`，并保留位于 0、2、7 的指令。
- `31 c0 0f 0a c3`：路径在地址 2 的不可解码字节处停止，并将其列为未解析。
- `48 8b 45 f0 ff e0 c3`：通过栈加载值进行的间接跳转不匹配任何惯用法。它会保持未解析状态，图摘要会列出 `0x4`。

## 扩展方向

- 解析非 PIC 代码使用的绝对跳转表形式 `jmpq *table(,%rax,8)`（配合 `R_X86_64_32S` 重定位）。
- 检测尾调用：跳转到另一个函数符号的 `jmp`，将其视为一次调用紧接一次返回。
- 为不可规约图计算循环嵌套森林，并报告每个循环的额外入口。
