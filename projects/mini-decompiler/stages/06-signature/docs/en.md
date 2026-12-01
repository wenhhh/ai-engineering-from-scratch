# 恢复函数签名与类型

第 6 阶段，共 8 阶段。本阶段应用[调用约定与栈帧](../../../../../phases/13-tools-and-protocols/38-calling-conventions-and-stack-frames/docs/en.md)中的“System V：两条独立寄存器序列与红区”一节、[提升为伪代码](../../../../../phases/13-tools-and-protocols/34-lifting-to-pseudocode/docs/en.md)中的“第 4 阶段：从调用约定恢复参数”与“第 7 阶段：从使用恢复类型”两节，以及[恢复数据与类型](../../../../../phases/13-tools-and-protocols/41-recovering-data-and-types/docs/en.md)。

## 你将构建什么

你将为优化后的 SSA 函数构建签名恢复逻辑：

1. **参数。** System V psABI 将前六个 INTEGER 参数依次放在 `%rdi`、`%rsi`、`%rdx`、`%rcx`、`%r8` 与 `%r9` 中。在版本号 0 处读取某个寄存器意味着写入前读取。其中编号最高的参数寄存器决定了参数总数，因此即便只读取了 `%rsi`，函数仍有两个参数。写入前读取其他寄存器则记为未定义读取，恢复器会报告它但不会将其列为参数。
2. **变量网（Web）。** 一条 phi 及其来源属于同一个 C 变量。使用并查集将它们合并，每个变量网获得一个名称：参数用 `param_N`，栈槽用 `local_8`，寄存器值用 `eax_1`。
3. **类型。** 变量网中最宽的定义决定类型是 `int` 还是 `long`。作为带缩放因子元素访问基址的变量网成为对应元素的指针。作为常量偏移访问基址的变量网成为结构体指针，每个偏移对应一个字段。指针类型沿复写与 phi 传播。
4. **有符号性。** 算术移位、有符号除法、有符号比较和符号扩展表明有符号；逻辑移位与无符号除法表明无符号。孤立的无符号比较是 `switch` 的范围检查惯用法，不会使该值变为无符号类型。
5. **返回类型。** 由每个返回点处 `%rax` 中值的位宽决定。若没有任何路径写入 `%rax`，则返回类型为 `void`，且将该猜测记入未知项。

每项决策都附带支持它的指令证据。

## 为什么重要

机器码本身没有类型。参数个数出错会改变第 8 阶段驱动程序的调用方式；位宽出错会截断 `long`；有符号性出错会在负数输入下反转比较结果。上述每一种错误都会生成能够编译通过但算错答案的 C 代码，因此每个类型推断都必须指向具体证据。

## 推演一个具体案例

第 5 阶段之后的 `-O1` 版 `record`：

```text
block 0xa0 -> exit
  ecx_2 = rdi_0->field_0 + 1
  store32(rdi_0) = ecx_2
  eax_2 = esi_0 + rdi_0->field_4
  store32(rdi_0 + 4) = eax_2
  return eax_2 / ecx_2
```

版本 0 读取：`rdi_0` 与 `esi_0`。编号最高的参数寄存器为 `%rsi`，因此有两个参数。`rdi` 以 64 位读取，`esi` 以 32 位读取。

`rdi_0` 是 `field_0` 与 `field_4`（两者均为 32 位宽）的基址。`rdi_0` 所在的变量网成为带 0x0 与 0x4 字段的 `struct record_param_1 *`。返回值位宽为 32 位。签名报告如下：

```json
{
  "declaration": "int record(struct record_param_1 *param_1, int param_2)",
  "params": [
    {"name": "param_1", "register": "rdi", "width": 64, "ctype": "struct record_param_1 *", "signedness": "pointer",
     "evidence": ["%rdi is read before any write", "accessed through constant offsets 0x0, 0x4"]},
    {"name": "param_2", "register": "rsi", "width": 32, "ctype": "int", "signedness": "none",
     "evidence": ["%esi is read before any write"]}
  ],
  "structs": {"record_param_1": {"0x0": 32, "0x4": 32}},
  "evidence": ["2 argument register(s) read before write", "return value width 32 from the value in %rax at every return",
               "signed instructions: 0xae cltd; 0xaf idivl %ecx"]
}
```

`param_2` 的有符号性为 `none`：没有任何指令以有符号或无符号语义直接操作它，因此默认取 `int`，第 7 阶段会将其列为未知项。

另外三个夹具函数的结果：

| 函数 | 声明 | 决定性证据 |
|---|---|---|
| `fold` | `int fold(int *param_1, int param_2)` | `(rdi, rdx, 4)` 是按 4 字节缩放的访问；`param_2` 上的 `jle` 为有符号比较 |
| `band` | `int band(int param_1)` | 只有 `cmp $5` 与 `ja` 触及它：范围检查惯用法 `unsigned-compare` |
| 关闭除法折叠时的 `tenths_and_fifths` | `int tenths_and_fifths(int param_1)` | `movslq` 与 `sarq` 表明有符号 |

```figure
pj-mini-decompiler-6
```

在实验中清除 `%rdi` 但保留 `%rsi`。参数数量仍为两个，因为 psABI 按位置分配寄存器。将 `%esi` 的证据改为 `cmp then ja`：类型保持 `int`，有符号性变为 `unsigned-compare`。

## 实现契约

在 `types` 模块中实现下列接口。起始代码已提供 `Param`、`Signature`、`ctype`、`utype`、`declaration` 与 `live_keys`。

| 函数 | 契约 |
|---|---|
| `collect_params(fn)` | 将 `fn.params` 设为直到版本 0 读取到的最高参数寄存器为止的列表，根据 `fn.def_width` 设置 `fn.param_widths`，并将除 `flags` 与 `rax` 之外的其他版本 0 读取存入 `fn.undefined_reads`。 |
| `coalesce_webs(fn)` | 将每条 phi 与其来源合并。为每个 SSA 键设置 `fn.web_names`，并根据最宽成员将 `fn.web_types` 设为 `int` 或 `long`。 |
| `signedness_by_web(fn) -> dict[str, set[str]]` | 返回每个变量网标签对应的证据类别集合：`signed`、`unsigned-arithmetic`、`unsigned-compare`。 |
| `signedness_label(kinds) -> str` | 返回 `none`、`signed`、`unsigned`、`unsigned-compare` 或 `mixed`。同时包含 `signed` 与其他类别时为 `mixed`；含任何 `unsigned-arithmetic` 且不含 `signed` 时为 `unsigned`。 |
| `infer_types(fn)` | 推导元素指针、带 `fn.structs` 的结构体指针、`unsigned` 变量网的无符号类型，以及 `fn.return_type`。 |
| `recover_signature(fn) -> Signature` | 按顺序执行以上四个步骤，并构建包含参数证据与指令证据的 `Signature`。 |

## 验证并检查

```bash
python3 scripts/project_test.py mini-decompiler --stage 6 --path learning-artifacts/mini-decompiler --strict
cd learning-artifacts/mini-decompiler
python3 -m minidec decompile samples/samples-x86_64-O1.o --function record --json
```

`--json` 输出包含带证据的签名报告。其上方的 C 代码文本需要完成第 7 阶段。

## 失败边界

- 只读取 `%esi` 的函数仍有两个参数，其中 `param_1` 未使用。
- 在写入前读取 `%r10` 的函数不会为其分配参数。`r10` 会进入 `undefinedReads`，其变量网命名为 `undefined_r10`。
- 返回时未写入 `%rax` 的函数返回类型为 `void`，并附带“调用方可能与之矛盾”的未知项。
- 同时被 `sarl` 与 `shrl` 触及的值标记为 `mixed`。类型保持有符号，并在第 7 阶段为无符号使用处插入类型转换。

## 扩展方向

- 从返回地址之上的栈槽读取第七个及更多栈传参数，并从 `%xmm0` 至 `%xmm7` 读取浮点参数。
- 合并接收同一指针的两个函数的结构体布局，并报告同一偏移处的位宽冲突。
- 识别通过 `%rax` 与 `%rdx` 返回的结构体，以及通过 `%rdi` 隐藏指针返回的大型结构体。
