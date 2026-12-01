# 解码 x86-64 子集

第 2 阶段，共 8 阶段。本阶段应用[反汇编与控制流](../../../../../phases/13-tools-and-protocols/33-disassembly-and-control-flow/docs/en.md)中的“指令格式对每个字段各有一条规则”与“线性扫描”两节。

## 你将构建什么

你将为 clang 针对 `-O0` 和 `-O1` 夹具所发出的 x86-64 指令子集构建解码器。`decode(code, address)` 读取一条指令并返回 `Instruction`，其中包含指令字节、归一化操作名、操作数、操作数位宽、控制流类别及分支目标，同时记录位移量字段与立即数字段在指令中的起始偏移。`linear_sweep` 按地址顺序解码一段字节区间，并列出每一个无法解码的字节。

解码器会对照反汇编清单进行检验。对于四个已提交目标文件中的每一条指令，你的地址、字节与 AT&T 文本都必须与捕获清单完全一致。

## 为什么重要

所有后续阶段都完全信赖解码器。错误的操作数位宽会把 32 位值变成 64 位值，从而导致重编译出的 C 代码与原程序出现差异。错误的字段偏移会让第 3 阶段漏掉保存跳转表基址的那条 `lea` 指令上的重定位。

反汇编清单为你提供了一个毫无主观判断空间的基准真值。你不是去猜自己的解码看起来对不对，而是直接进行逐条比对。

## 指令子集

| 分组 | 编码 |
|---|---|
| 前缀 | `66`、`67`、`f2`、`f3`、`f0`、段覆盖前缀 `2e 36 3e 26 64 65`，随后至多一个 REX 字节 `40` 至 `4f` |
| ALU | `01 09 11 19 21 29 31 39 85 89`（Ev, Gv）、`03 0b 13 1b 23 2b 33 3b 8b`（Gv, Ev）、累加器形式、指令组 `81 83` |
| 数据传输 | `88 8a`、`8d` lea、`b8`+r mov、`c7 /0`、`63` movslq、`0f b6 b7 be bf` movzx 与 movsx |
| 算术运算 | `69 6b 0f af` imul、`c1 d1` 移位、`f7` test/not/neg/mul/imul/div/idiv、`99` cltd、`ff /0 /1` |
| 控制流 | `70`-`7f`、`0f 80`-`8f`、`e8`、`e9`、`eb`、`ff /2 /4`、`c3`、`0f 90`-`9f` setcc、`0f 40`-`4f` cmovcc |
| 其他 | `90`、`0f 1f` 多字节 nop、`cc`、`0f 0b`、`50`-`5f` push 与 pop |

超出上述范围的任何字节都会抛出 `DecodeError`，并附带地址与操作码字节。

## 推演一个具体案例

在 `-O1` 下 `tenths_and_fifths` 的地址 0x3 处，字节序列为 `48 69 c0 67 66 66 66`。

| 偏移 | 字节 | 字段 | 含义 |
|---|---|---|---|
| 0 | `48` | REX | W=1，因此操作数大小为 64 位 |
| 1 | `69` | 操作码 | `imul Gv, Ev, Iz`：三操作数，32 位立即数 |
| 2 | `c0` | ModRM | mod=3（寄存器形式）、reg=0（`rax`）、rm=0（`rax`） |
| 3 至 6 | `67 66 66 66` | 立即数 | 0x66666667，符号扩展至 64 位 |

解码结果为 `imulq $0x66666667, %rax, %rax`，长度 7，位宽 64，`immediate_offset` 为 3。若去掉 `48`，相同字节会解码为 32 位操作数大小的 `imull`。两种形式算出的数值不同，而且第 5 阶段只在 64 位乘积中识别除法惯用法。

`-O0` 下的内存操作数示例：位于 0x6f 的 `48 63 04 81` 解码为 `movslq (%rcx,%rax,4), %rax`。ModRM `04` 的 mod=0 且 rm=4，因此后跟一个 SIB 字节。SIB `81` 的比例因子为 1 << 2 = 4、索引寄存器 0（`rax`）、基址寄存器 1（`rcx`）。

RIP 相对操作数示例：位于 0x5c 的 `48 8d 0d 00 00 00 00` 解码为 `leaq (%rip), %rcx`。ModRM `0d` 的 mod=0 且 rm=5，在 64 位模式下表示 RIP 加上 32 位位移量。位移量字段始于偏移 3，因此其绝对地址为 0x5f，这正是第 1 阶段重定位记录中的 `r_offset`。

分支指令示例：位于 0x58 的 `77 0c` 是带 8 位位移量 12 的 `ja` 指令。跳转目标为指令末尾加上 12：0x5a + 0xc = 0x66。

```figure
pj-mini-decompiler-2
```

在实验中输入其他字节（例如 `48 63 04 81` 或 `66 0f 1f 44 00 00`），先阅读字段表，再编写对应的解码分支。

## 实现契约

在 `decoder` 模块中实现下列接口。起始代码已提供操作数类、`Instruction` dataclass、AT&T 渲染器、`_Cursor`、`_State` 辅助方法（`operand_size`、`register`、`immediate`、`displacement`、`finish`、`relative`）、`parse_objdump`、`compare_with_objdump` 与 `disassemble`。

| 函数 | 契约 |
|---|---|
| `decode(code: bytes, address: int) -> Instruction` | `address` 是 `code` 的索引。先读取传统前缀，再读取至多一个 REX 字节，最后读取操作码；`0f` 选择双字节映射表。地址超出 `code` 范围时抛出 `DecodeError`。 |
| `_State.modrm(reg_width, rm_width) -> (Reg, Reg or Mem, int)` | 读取 ModRM，并在内存形式下接着读取 SIB 与位移量。REX.R 扩展 reg，REX.X 扩展 index，REX.B 扩展 rm 或 base。mod 0 且 rm 5 表示 RIP 相对寻址。SIB index 为 4 表示无索引；SIB base 为 5 且 mod 为 0 表示无基址且带 32 位位移量。 |
| `_one_byte(state, opcode) -> Instruction` | 子集表中的单字节操作码。 |
| `_two_byte(state, opcode) -> Instruction` | 子集表中的 `0f` 双字节操作码。 |
| `linear_sweep(code, start=0, end=None) -> SweepResult` | 从 `start` 到 `end` 解码。遇到 `DecodeError` 时在 `undecodable` 中记录 `(address, byte)`，并从下一个字节继续。 |

操作数顺序遵循 AT&T 规范：源操作数在前，目的操作数在后。`Instruction.flow` 取值为 `next`、`branch`、`jump`、`call`、`return`、`indirect-jump` 或 `indirect-call`。立即数按有符号处理，但 `mov` 和移位计数在清单中按无符号打印。

## 验证并检查

```bash
python3 scripts/project_test.py mini-decompiler --stage 2 --path learning-artifacts/mini-decompiler --strict
cd learning-artifacts/mini-decompiler
python3 -m minidec disasm samples/samples-x86_64-O1.o --oracle samples/samples-x86_64-O1.objdump.txt
```

起始代码已将夹具目标文件与反汇编清单复制到 `samples`。你也可以传入自己编译的目标文件及用 `llvm-objdump -d -r` 捕获的清单。命令会打印每条指令及其后的重定位目标，并报告 `oracle: 56/56 instructions agree with llvm-objdump`。`-O0` 目标文件含 102 条指令，两份留出目标文件分别含 76 条与 38 条指令。

## 失败边界

- 在地址 1 处解码 `90 0f 0a` 会抛出 `DecodeError`，错误原因中会指出 `0f 0a`。
- 解码 `48 69 c0 67 66` 会在立即数中间截断处停止并抛错，不会越界读取。
- 15 个 `66` 前缀加一个 `90` 共 16 字节，超出 15 字节架构指令长度上限，会抛出异常。
- 对 `31 c0 0f 0a c3` 执行线性扫描，会得到 `xorl %eax, %eax`、地址 2 和 3 处的两个不可解码字节，以及 `retq`。

## 扩展方向

- 使用 `f2` 前缀与 XMM 寄存器增加 `movsd` 和 `cvtsi2sd` 支持，并将基准清单核对扩展到包含 `double` 的夹具。
- 增加 VEX 前缀（`c4`、`c5`）支持，并解码你自己编译循环中的一条 AVX 指令。
- 使 `linear_sweep` 在遇到解码错误后于下一个函数符号处重启，并统计可多恢复多少条指令。
