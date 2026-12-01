# 化简并折叠惯用法

第 5 阶段，共 8 阶段。本阶段应用[提升为伪代码](../../../../../phases/13-tools-and-protocols/34-lifting-to-pseudocode/docs/en.md)中的“第 6 阶段：化简、替换、消除死代码”一节，以及[编译器惯用法与优化](../../../../../phases/13-tools-and-protocols/39-compiler-idioms-and-optimization/docs/en.md)中的常量除法部分。

## 你将构建什么

你将构建把 SSA 语句转换为人类可读表达式的优化遍（pass）：

- 一个自底向上的化简器：将基于标志位的分支转换为比较表达式、折叠常量、移除 `+ 0` 与 `* 1`、折叠嵌套类型转换、将带缩放因子的加载转换为元素访问 `base[index]`、将偏移加载转换为结构体字段访问 `base->field_4`；
- 复写传播与常量传播；
- 死代码消除；
- 合并在每条边上携带相同值的 phi 语句；
- 不跨越存储指令或调用指令移动加载指令的单次使用替换；
- 识别有符号常量除法的惯用法。

`optimize` 会反复执行这些遍，直到没有任何一遍产生变化为止。

## 为什么重要

经过第 4 阶段后，`-O1` 下的 `tenths_and_fifths` 包含 14 条乘法、移位和标志位写入语句，而它的源码其实只有一行。本阶段的优化遍负责还原那一行，并且每一步都可以校验：任何改变函数求值的优化遍都会导致第 8 阶段的差分测试失败。

常量除法惯用法是最容易把折叠写错的场景。一个与正确值接近的乘数在小输入下也能算出正确商，但大输入就会出错。只有当算术关系严格证明正确时，才允许执行折叠。

## 推演一个具体案例

在 `-O1` 下，clang 将 `value / 10 + value / 5` 编译为：

```text
movslq  %edi, %rax
imulq   $0x66666667, %rax, %rax
movq    %rax, %rcx
sarq    $0x22, %rcx        shift 34
movq    %rax, %rdx
shrq    $0x3f, %rdx        sign bit of the product
addl    %edx, %ecx         quotient for 10
sarq    $0x21, %rax        shift 33
addl    %edx, %eax         quotient for 5
addl    %ecx, %eax
```

其形式为 `((long)x * m >> s) + sign bit`。为恢复除数，`magic_divisor(m, s)` 会尝试 d = floor(2^s / m) 与 d + 1，并保留满足 m 为 2^s / d 上取整且误差足够小的 d（Granlund 与 Montgomery，1994）：

| m | s | d | m * d - 2^s | 误差上界 2^s / 2^31 | 是否折叠 |
|---|---|---|---|---|---|
| 0x66666667 | 34 | 10 | 6 | 8 | 是 |
| 0x66666667 | 33 | 5 | 3 | 4 | 是 |
| 0x55555556 | 32 | 3 | 2 | 2 | 是 |
| 0x66666668 | 34 | 无 | | | 否 |

手工验证一个输入。取 x = -7、d = 10，乘积为 -7 * 1717986919 = -12025908433。算术右移 34 位向负无穷取整得到 -1，乘积符号位为 1，相加得 0，与 C 语言中 -7 / 10 的结果一致。在执行折叠前，`division_identity_holds` 会在包含 `INT_MIN`、`INT_MAX` 以及 -40 到 40 的样本上重复这一验证。

转换为 SSA 后，两个共享值分别为 `rax_2 = rax_1 * 0x66666667` 与 `rdx_2 = rax_2 >>u 63`。化简器发现 `trunc32(rcx_2) + trunc32(rdx_2)`（其中 `rcx_2 = rax_2 >>s 34`），沿两侧追溯到同一个乘积，并将该和式替换为 `edi_0 / 10`。随后死代码消除删去乘积、移位与所有标志位写入，因为再无指令读取它们。函数最终精简为一条语句：

```text
return edi_0 / 10 + edi_0 / 5
```

`thirds` 使用 `shrq $0x20` 求商。结果被截断为 32 位，而恰好右移 32 位时，逻辑右移的低 32 位与算术右移的低 32 位相同。因此该优化遍仅在移位量为 32 时才接受逻辑右移。

对于 `fold`，循环条件 `flags_6 = cmp(zext64(ecx_1), rdx_3)` 配合 `jne`，在复写传播把 `ecx_1` 替换为 `esi_0` 后变为 `zext64(esi_0) != rdx_3`。四条循环 phi 中有两条在每条边上携带相同的值（`eax_2` 与 `esi_2`），因此其中一条被合并到另一条，最终保留两条 phi。

```figure
pj-mini-decompiler-5
```

在实验中将除数设为 10、移位量设为 33。此时乘数为 0x33333334，误差为 8，达到上界 4 的两倍，因此该遍必须保留原始乘法。

## 实现契约

在 `passes` 模块中实现下列接口。起始代码已提供 `c_div`、`truncate`、`OptimizeReport`、`place_of`、`definition_order`、`count_uses`、`has_call`、`contains_load`、`stmt_has_side_effect` 与 `simplify_function`。

| 函数 | 契约 |
|---|---|
| `magic_divisor(multiplier, shift) -> int or None` | 求除数 d > 1，使乘数为 ceil(2^shift / d) 且 `multiplier * d - 2^shift <= 2^shift >> 31`。移位量不在 32 到 63 之间或乘数非正时返回 `None`。 |
| `division_identity_holds(multiplier, shift, divisor, samples=None) -> bool` | 在每个样本上按 64 位回绕求值该惯用法，并与 `c_div` 比较。 |
| `make_simplifier(defs, recognize_division, report=None, order=None)` | 返回供 `rewrite` 使用的函数，应用“你将构建什么”中所列规则。每次成功折叠除法仅向 `report.divisions` 记录一次。 |
| `remove_dead_code(fn, uses) -> int` | 删除目标变量无任何使用的赋值或 phi，但包含函数调用的赋值除外。 |
| `propagate_copies(fn) -> int` | 替换对 `x = y`（同位宽）和 `x = constant` 的使用，但绝不替换 phi 来源内部。 |
| `substitute_once(fn, uses) -> bool` | 将同一个基本块内仅使用一次的定义内联到其使用处。包含内存加载的值不得跨越存储指令或调用指令移动。 |
| `merge_congruent_phis(fn) -> int` | 同一基本块内若两条 phi 在每条边上取值相等且位宽相同，则用较早的 phi 替换较晚的 phi。 |
| `optimize(fn, recognize_division=True, rounds=400) -> OptimizeReport` | 先执行化简，再按死代码消除、复写传播、phi 合并与单次替换的顺序运行，只要有改动就重新开始新一轮。 |

## 验证并检查

```bash
python3 scripts/project_test.py mini-decompiler --stage 5 --path learning-artifacts/mini-decompiler --strict
cd learning-artifacts/mini-decompiler
python3 -m minidec decompile samples/samples-x86_64-O1.o --function tenths_and_fifths --ir
python3 -m minidec decompile samples/samples-x86_64-O1.o --function tenths_and_fifths --ir --no-division-idioms
```

第一条命令在优化后 IR 中打印 `return edi_0 / 10 + edi_0 / 5`。第二条则保留 `0x66666667`、`>>s 34` 与 `>>u 63`。

## 失败边界

- `magic_divisor(0x66666667, 31)` 返回 `None`：小于 32 的移位量不可能来自此惯用法。
- `magic_divisor(0x66666668, 34)` 返回 `None`：比正确乘数大 1 无法通过上取整校验。
- `division_identity_holds(0x66666667, 34, 11)` 返回 false。
- 在 `record` 中，对 `m->reads` 的加载位于对 `m->reads` 的存储之前。单次替换必须将 `ecx_2 = rdi_0->field_0 + 1` 保留在 `store32(rdi_0) = ecx_2` 之上，否则生成的 C 代码会读到新值。

## 扩展方向

- 识别无符号除法（使用 `mul` 与 `shr` 且无符号位修正），以及 clang 在乘数放不进 32 位时发出的编码形式。
- 在除法折叠之后将 `x - (x / d) * d` 识别为 `x % d`。
- 增加全局值编号（GVN），并对比每个夹具函数在启用前后的语句数量。
