# 重建并证明等价：差分测试、字节比对与证据闭环（Rebuild and Prove Equal: Differential Tests, Byte Comparison, and the Evidence Loop）

> 通过你自己的测试只能证明在这些测试上一致；真正的等价需要一个覆盖所有边界与陷阱的输入网格，以及掩码屏蔽重定位字段后完全匹配的字节。

**Type:** Build
**Languages:** Python、C、TypeScript
**Prerequisites:** 阶段 13 · 34（提升为伪代码）、阶段 13 · 35（证据、置信度与未知项）
**Time:** 约 110 分钟

## 学习目标（Learning Objectives）

- 根据指令列表编写重建实现，并注明所依据的证据记录 ID。
- 构建针对每类风险各设用例的输入网格：零值守卫、负数、截断除法、32 位溢出以及除法陷阱。
- 在同一程序中同时运行原函数与重建函数并记录每个单元格，包括触发陷阱的情况。
- 使用原始编译参数重编译重建代码，在屏蔽重定位字段后比对函数字节。
- 读取重定位指向的常量数据并逐项比对，使错误的字面量无法蒙混过关。
- 用精简的标准输入输出（stdio）客户端驱动 rea 的 MCP 服务器，并连同证据 ID 记录每一步。
- 铸造一条失效封闭（Fail-closed）的证明记录，其 ID 为所含断言与证据链接的哈希。

## 问题（The Problem）

你向 rea 请求夹具 `ledger-x86_64-O1.o` 中 `percent_change` 的函数档案。Ghidra 12.1.4 返回了伪代码，智能体据此写出了下面这段 C 代码：

```c
int percent_change(int before, int after) {
    if (before == 0) return 0;
    return (int)(((long)after - before) * 100 / before);
}
```

四项测试通过：`(100, 150)` 得 50，`(200, 100)` 得 -50，`(0, 5)` 得 0，`(50, 100)` 得 100。智能体还把 `grade` 重建为针对 90、80、70 和 60 的四个 `if` 语句。另外六项测试也通过了，报告于是写上了“verified”。

然而那份报告没有回答以下任何一个问题：

- 当 `(after - before) * 100` 无法装入 32 位整数时，原函数返回什么？
- 当分数为 110 时，原函数返回什么？
- 重建代码编译后是否会生成与原函数完全相同的 16 个字节？
- 即使两个已编译函数拥有相同字节，它们的重定位是否指向相同的常量？
- 重建代码依据哪一条证据记录编写而成，智能体读的是指令列表还是伪代码？
- 在没有 C 编译器的宿主机上，这份证明应该处于什么状态？

本课中的所有目标依然是我们自己编写并编译的程序。第 32 课确立的范围与法律规则保持不变。

```figure
re-36-prove-equal
```

## 证据记录说了什么（What the Evidence Says）

`code/main.py` 中的智能体循环通过 stdio 向 rea 6.5.0 发起了六次调用，录制的运行记录保存在 `code/fixtures/runs/agent-run.json`。服务器在响应 `initialize` 时返回了协议版本 `2025-11-25`。其中三次调用返回了 Evidence 记录：

| 步骤 | 工具 | 耗时 | 证据 ID |
|---|---|---|---|
| 2 | `analyze_function percent_change` | 6.31 秒 | `ev_e88b10dc0c6400e51bb6f7fdc3eaea8d2c97cc02463f0db3e6afeefc273197cd` |
| 3 | `analyze_function grade` | 0.02 秒 | `ev_67b6d3f992eaf49a2e16de084b6ebfdd9884e8c5c7f75e175b7bb20f4f748ce1` |
| 4 | `read_bytes 0x1000b4, 20` | 0.00 秒 | `ev_c26146cfedf4c1ee146d8ff00cfa9a5d3f5335bdd9c97ccf4e1af5f6ea3ed6bc` |

第一次调用承担了 Ghidra 导入与自动分析的冷启动耗时。每条记录都带有 `confidence: "observed"`、`authority: "shipped-artifact"` 以及目标文件的 SHA-256 `9a4a8082ba5e285a732552981a6935e0c5255725664f380e37c44ebfb04d803f`。Ghidra 将可重定位目标文件的 `.text` 加载到 `0x100000`，因此 `percent_change` 位于 `0x100000`，`grade` 位于 `0x100010`。

那个 `long` 正是来自 `percent_change` 的伪代码：

```c
undefined1  [16] percent_change(int param_1,int param_2,ulong param_3)
{
  long lVar1;
  undefined1 auVar3 [16];
  if (param_1 != 0) {
    lVar1 = (long)((param_2 - param_1) * 100);
    auVar3._0_8_ = lVar1 / (long)param_1 & 0xffffffff;
    auVar3._8_8_ = lVar1 % (long)param_1 & 0xffffffff;
    return auVar3;
  }
  ...
}
```

反编译器看到 `cltd` 和 `idivl` 同时写了 `edx` 与 `eax`，于是建模出一个 16 字节返回值和 64 位除法。然而同一条记录中的汇编列表却直白得多：

```
0x100000: TEST EDI, EDI
0x100002: JZ 0x0010000d
0x100004: SUB ESI, EDI
0x100006: IMUL EAX, ESI, 0x64
0x100009: CDQ
0x10000a: IDIV EDI
0x10000c: RET
0x10000d: XOR EAX, EAX
0x10000f: RET
```

每一个操作都是 32 位宽度。`IMUL EAX, ESI, 0x64` 在 32 位下相乘并保留低半部；`CDQ` 将 `eax` 符号扩展至 `edx`；`IDIV EDI` 将该 64 位寄存器对除以 32 位除数。严格遵循指令列表的重建代码应当在 `int` 宽度下计算 `100 * (after - before) / before`。

`grade` 记录呈现出同样的规律。伪代码给出了一个表访问 `*(uint *)(&DAT_001000b4 + (ulong)uVar2 * 4)` 以及由 `0x66666667` 拼出的晦涩默认表达式。而指令列表清楚展示了除以 10 的步骤：`IMUL RAX, RAX, 0x66666667`、`SAR RCX, 0x22`、`SHR RAX, 0x3f`、`ADD ECX, EAX`。接着 `ADD ECX, -0x6`、`CMP ECX, 0x4` 与 `JA` 只放行十位数 6 到 10。比较之前的 `XOR EAX, EAX` 正是默认值 0。最后 `LEA RCX, [0x1000b4]` 与 `MOV EAX, dword ptr [RCX + RAX*0x4]` 从包含五个 4 字节表项的表格读取结果。

第 4 步读取了这 20 个字节：`01000000 02000000 03000000 04000000 04000000`。表格对应十位数 6、7、8、9、10 的值 `1, 2, 3, 4, 4`。这正是 `ledger.c` 中的 `switch`，其中 `case 10` 与 `case 9` 共用值 4。

rea 自己的两份证据页面都是从指令列表以及对常量的 `read_bytes` 出发的：DX-Ball 最初的伪代码是无栈输入的 `FUN_00406400(void)`，全靠指令视图才得以纠正。因此，务必先读指令列表、引用证据记录 ID，然后再写 C 代码。

## 编写候选实现（Write the Candidates）

`code/fixtures/candidates/` 文件夹存放着八个重建候选实现，每个文件一个函数。其中四个严格遵循指令列表或能编译出完全相同的机器码；另外四个则看似合理实则有错，或者存在能被某条手写测试抓出的缺陷。

| 文件 | 源码核心 | 行为说明 |
|---|---|---|
| `percent_change_mul_first.c` | `100 * (after - before) / before` | 指令列表在 C 中的忠实还原 |
| `percent_change_split.c` | `(after * 100 - before * 100) / before` | 文本不同，但经 clang 折叠后生成相同字节 |
| `percent_change_wide.c` | `(int)(((long)after - before) * 100 / before)` | 沿用伪代码的 `long`，先做除法再回绕截断 |
| `percent_change_div_first.c` | `(after - before) / before * 100` | 先做除法，导致舍入结果不同 |
| `grade_switch.c` | 带五个分支的 `switch (score / 10)` | 原始源码 |
| `grade_table.c` | `unsigned slot = score / 10 - 6; slot < 5 ? points[slot] : 0` | 指令列表在 C 中的忠实还原 |
| `grade_thresholds.c` | `if (score >= 90) return 4; ...` | 最高分段缺少上界检查 |
| `grade_case10_wrong.c` | `case 10: return 3;` | 表格中有一个条目出错 |

每个文件都使用夹具命令 `clang -target x86_64-unknown-linux-gnu -O1 -fno-asynchronous-unwind-tables -c` 编译。编译好的目标文件也已提交在源码旁边，以便在没有 clang 的宿主机上也能运行测试。

## 第一条腿：执行与对比（Leg One: Execute and Compare）

McKeeman（1998）对差分测试（Differential Testing）的定义要求向“两个或更多可比系统”输入“机械生成的测试用例”，并将不同的结果、挂起或崩溃视为潜在缺陷。他一针见血地指出了难点所在：“测试中最棘手的问题是如何评判一次测试的结果。”在这里，原函数本身就是参照基准。我们无需预先知道所谓正确答案，只需要确认原函数与重建函数在覆盖所有风险的输入网格上没有任何分歧。

### 设计输入网格（Design the grid）

`code/main.py` 中的 `input_grid()` 构造了 92 个测试单元格。对于 `percent_change`，它取十个 `before` 值与七个 `after` 值的笛卡尔积：

```
before: 0, 1, -1, 3, -3, 7, 100, -100, 2147483647, -2147483648
after:  0, 5, -5, 105, 536870911, 2147483647, -2147483648
```

对于 `grade`，它选取 22 个分数：每个分段边界的两侧、负数、0、110 以及两个 `int` 极值。`classify()` 为每个单元格打上风险类别标签：溢出（Overflow）32 个、负数（Negative）17 个、边界（Boundary）14 个、普通（Plain）12 个、零值守卫（Zero guard）7 个、负数截断（Negative truncation）5 个、舍入（Rounding）2 个、超出 switch 范围（Beyond the switch）2 个，以及陷阱（Trap）1 个。

每一类都针对一个特定机制。零值守卫验证 `TEST EDI, EDI` 分支；负数验证截断除法——C 与 `idiv` 向零取整，所以 `-9 / 10` 为 0 而 `-10 / 10` 为 -1；舍入验证乘法先于除法执行，所以 `(105 - 100) * 100 / 100` 为 5 而非 0；溢出让 `(after - before) * 100` 超出 32 位；唯一一个陷阱单元格则让回绕后的乘积恰好等于 `INT_MIN` 且 `before` 等于 -1。

Yang、Chen、Eide 和 Regehr 构建 Csmith 时专门避免生成未定义行为（Undefined Behaviour），因为在未定义行为上的差异只是噪音而非缺陷报告。有符号溢出在 C 中确实是未定义行为，但这里的参照基准是一个具有确定行为的已编译目标文件，因此溢出单元格也在验证范围内。关键在于分清哪些测试单元格依据语言标准，哪些依据已编译字节。

### 测试驱动与陷阱捕获（The driver and the trap）

`code/driver.c` 从标准输入逐行读取单元格，并打印输入值、原函数结果和重建结果。`build_harness()` 使用 `-Dpercent_change=cand_percent_change -Dgrade=cand_grade` 编译候选代码，使两个版本以不同符号名链接进同一个可执行程序。在 x86-64 Linux 宿主机上，原函数直接链接自夹具目标文件；在其他宿主机上，则改为原生编译 `ledger.c` 并在报告中记下 `original_kind: fixture-source`。

驱动程序通过 `sigsetjmp` 与 `siglongjmp` 安装了 `SIGFPE` 信号处理函数。当 `before = -1` 且 `after = 536870911` 时，差值为 536870912，32 位乘积回绕为 -2147483648。在 x86-64 上，以该被除数和除数 -1 执行 `idiv` 会触发除法错误异常，因为商无法装入 32 位有符号整数（Intel SDM 第 2 卷，IDIV）。信号处理函数将其捕获并记录为 `trap`。

而在 AArch64 上，`sdiv` 对相同操作数不会触发陷阱，而是直接返回 -2147483648。我们在 arm64 Mac 上的运行如实记录了这一结果。可见参照输出依赖于运行架构，报告必须写明运行所在架构。

### 第一条腿结果（Results）

`prove_behaviour(PLAUSIBLE)` 编译了 `long` 重建版本和阈值重建版本。十个常规手写用例全部通过，但在输入网格上有 28 个单元格失败：

| 函数 | 输入 | 风险类别 | 原函数 | 重建函数 |
|---|---|---|---|---|
| `percent_change` | 3, 2147483647 | overflow | -133 | -1431655899 |
| `percent_change` | 100, 2147483647 | overflow | -101 | 2147483547 |
| `percent_change` | 2147483647, 5 | overflow | 0 | -99 |
| `grade` | 110 | beyond the switch | 0 | 4 |
| `grade` | 2147483647 | beyond the switch | 0 | 4 |

全部 26 个 `percent_change` 失败项都属于 `|before| > 1` 的溢出单元格。当 `before` 为 1 或 -1 时，64 位商在截断回 32 位后恰巧与回绕值一致，因此那些单元格只是碰巧通过。阈值版 `grade` 失败是因为原版 switch 对十位大于等于 11 的输入没有对应分支，而 `110 / 10` 等于 11。

`prove_behaviour(EQUAL)` 编译了 `percent_change_mul_first.c` 和 `grade_switch.c`，92 个单元格全部一致。至于 `percent_change_div_first.c`，它在四个常规手写用例里就会失败两个，这也是唯一能被手写测试抓出的错误。

`oracle_disagreements()` 还检验另一件事：`percent_change_model()` 与 `grade_model()` 是指令列表的 Python 语义模型，内置了模拟 32 位乘法的 `wrap32()` 和模拟架构除法规则的 `idiv32()`。报告将模型输出与实测原函数输出在每个单元格上逐一比对，零分歧说明模型与二进制在所有单元格上完全一致。模型属于推导（derived）证据，实际运行属于实证（observed）证据，报告将两者分别保存在不同字段中。

## 第二条腿：重编译与字节比对（Leg Two: Recompile and Compare）

在网格上行为一致只是第一条腿；第二条腿要检验使用相同编译器和参数重新编译后，重建代码是否生成相同的机器码字节。DX-Ball 项目曾为辅助函数报告“63 字节匹配”，TH04 项目曾报告 2,139 字节匹配，各自使用的都是对应年代的编译器。rea 本身做不到这一点，它的 `compare_functions` 只是按行比对提供方文本，并附带局限性说明：“Assembly is opaque provider text; relocation normalization is unavailable.”。

### 读取目标文件（Read the object）

`code/main.py` 中的 `ElfObject` 用 `struct.unpack_from` 解析 ELF64 可重定位目标文件。它先校验魔数、64 位类别、小端序、`e_machine` 为 62 与 `e_type` 为 1，随后读取节头表、字符串表、`.symtab` 与所有 `.rela` 节。在夹具中，`percent_change` 位于 `.text` 偏移 0 处、长 16 字节，`grade` 位于 `0x10` 处、长 46 字节，`total` 位于 `0x40` 处、长 31 字节，`grade_label` 位于 `0x60` 处、长 63 字节。

`percent_change` 的 16 个字节是 `85 ff 74 09 29 fe 6b c6 64 99 f7 ff c3 31 c0 c3`，内部没有任何重定位。`grade` 包含一条重定位：函数内偏移 `0x26`，类型 `R_X86_64_PC32`，符号 `.rodata`，加数 `0x10`。它属于偏移 `0x23` 处那条 7 字节 `leaq` 指令的后四个字节（即位移字段）。

### 屏蔽字段，再比对记录（Mask, then compare the records）

在 RELA 目标文件中，加数保存在重定位记录里，指令字段的四个字节全为零。候选文件 `grade_switch.o` 的该字段同样全零，因此哪怕两条重定位指向截然不同的位置，纯字节比对也会直接通过。`mask_relocations()` 在比对前将两边重定位字段全部清零，使同一套逻辑同样适用于 REL 目标文件以及直接把加数编码进指令字段的 Mach-O。

随后 `prove_bytes()` 按偏移量、类型与目标节比对重定位记录。原函数记录为 `.rodata+0x10`，候选函数记录为 `.rodata-0x4`。加数之所以不同，是因为候选目标文件前面没有 `labels.rel` 这张表。加数不同只是数据布局偏移不同，并不意味着函数逻辑不同。

### 读取重定位指向的常量（Read the constants the relocation points at）

对于位于指令末尾的 PC 相对字段，CPU 会加上下一条指令的地址，因此目标地址是符号地址加加数再加 4。原函数对应 `.rodata+0x14`，候选函数对应 `.rodata+0x0`。`read_table()` 在该处读取五个 4 字节表项，两边读出的都是 `1, 2, 3, 4, 4`。

条目数 5 来自指令列表：`CMP ECX, 0x4` 配合 `JA` 允许索引 0 到 4，而 `[RCX + RAX*0x4]` 每次按 4 字节读取。`code/main.py` 中的 `CLAIMS` 为 `grade` 记录了这种表结构，为 `percent_change` 记录了零条重定位。

这一步源自 TH08 项目记录过的一个真实缺陷：其早期比对工具“把目标地址回放进指令的重定位字段后直接比对指令字节，却没有检查该地址处的浮点字面量数据，导致源码 `0.0` 在比对目标 `128.0` 时也可能显示完全一致”。修复该缺陷后，他们重新审计了 1,548 处浮点字面量引用并纠正了另外 12 处错误。`grade_case10_wrong.c` 就是这一缺陷在本课中的复现：它的 46 个代码字节与原函数完全相同，重定位记录形态完全相同，唯有查出的表是 `1, 2, 3, 4, 3`。只有常量核对步骤能抓出它。

### 第二条腿结果（Results）

| 候选实现 | 字节长度 | 掩码后字节 | 重定位记录 | 指向常量表 | 状态 |
|---|---|---|---|---|---|
| `percent_change_mul_first` | 16 对 16 | 一致 | 无 | 无 | pass |
| `percent_change_split` | 16 对 16 | 一致 | 无 | 无 | pass |
| `percent_change_wide` | 16 对 26 | 长度不同 | 无 | 无 | fail |
| `percent_change_div_first` | 16 对 18 | 长度不同 | 无 | 无 | fail |
| `grade_switch` | 46 对 46 | 一致 | 形态一致 | 两边均为 `1,2,3,4,4` | pass |
| `grade_table` | 46 对 46 | 一致 | 形态一致 | 两边均为 `1,2,3,4,4` | pass |
| `grade_thresholds` | 46 对 39 | 长度不同 | 1 对 0 | 无 | fail |
| `grade_case10_wrong` | 46 对 46 | 一致 | 形态一致 | `1,2,3,4,4` 对 `1,2,3,4,3` | fail |

有两个结果值得再多看一眼。`percent_change_split.c` 源码文本不同，生成的机器码却逐字节一致——因为 clang 将有符号溢出视为未定义行为，把 `after * 100 - before * 100` 折叠成了单次乘法。`grade_table.c` 也达到了逐字节一致，说明编译器从数组索引写法和 `switch` 写法推导出了同一张值表。字节匹配证明了“这版编译器在这些参数下从该候选源码生成了相同代码”，但并不证明该候选就是原始源码文本。

大小一致只是诊断信息，绝非验收标准。rea 的证据页面曾记录过一个 1,825 字节的候选产物，长度分毫不差，内部却有 467 个字节不同。`wide` 版本之所以变成 26 字节，是因为 `movslq`、`imulq`、`cqto` 和 `idivq` 替换了 32 位指令。其实在编译之前，指令列表就已经把位宽告诉我们了。

## 围绕 rea 构建智能体循环（The Agent Loop Over rea）

rea 的 65 个 MCP 工具中没有对应 CLI 命令的不少，其中就包括 `verify_reconstruction`。`code/main.py` 中的 `McpStdioClient` 是连接它们的最小客户端：它启动 `npx -y rea-agents@6.5.0 mcp`，每次向标准输入写入一行 JSON-RPC 请求，并在独立线程上从标准输出逐行读取 JSON 对象。客户端依次发送协议版本为 `2025-11-25` 的 `initialize`、`notifications/initialized` 以及 `tools/call`。每次调用的默认超时为 330 秒，与 rea 允许 Ghidra 冷启动的时限一致。

`agent_loop()` 发起这六次调用并记录每一步：

```json
{
  "step": 2,
  "tool": "analyze_function",
  "arguments": {"procedure": "percent_change"},
  "seconds": 6.31,
  "is_error": false,
  "evidence_id": "ev_e88b10dc0c6400e51bb6f7fdc3eaea8d2c97cc02463f0db3e6afeefc273197cd",
  "confidence": "observed",
  "authority": "shipped-artifact",
  "limitations": ["Resolved reference metadata identifies computed, indirect, external, call, jump, and data edges; unresolved targetless flows remain unknown, and function classifications distinguish thunks and externals.", "..."],
  "result_sha256": "..."
}
```

完整的 Evidence 记录也按各自 ID 保存在同一文件中，重建所依据的伪代码与指令列表均为夹具的一部分。`table_address()` 从 `grade` 指令列表中找到 `LEA` 操作数并喂给 `read_bytes`。`open_binary`、`get_evidence_bundle` 与 `close_binary` 不返回 Evidence 记录，因此证据 ID 记为 null。

当环境中存在 `npx` 且 `GHIDRA_INSTALL_DIR` 指向有效目录时，`run_agent(live=True)` 会实时驱动 rea；否则回放夹具并在标准错误输出中作出说明。测试更进一步：`code/tests/fake_rea_server.py` 是一个替身服务器，按相同工具名和参数对每次 `tools/call` 返回录制好的记录。每次运行测试时，客户端与循环都在与它交互，无需安装 rea、Ghidra 或 Java。

### rea 校验器能说什么、不能说什么（What rea's verifier can and cannot say）

rea 的 `verify_reconstruction` 接收指向比对 Evidence 的断言列表，并为每条断言返回 pass、fail 或 unknown。它附带的固定局限性写着：“Pass means every declared claim passed; it does not establish global implementation equivalence.”。关于函数的结构断言比对来自 `compare_functions` 的提供方文本；关于行为的断言比对来自 `compare_process_captures` 的两条进程捕获记录；当源记录的调用覆盖不完整时，关于调用关系的断言就变成 `unknown`。rea 内部既不编译重建函数，也不在你的输入网格上运行它——本课的两条腿正是 rea 留给你的工作。

rea 的义务账本期待一条包含 `predicate_type: "rea.reconstruction-proof"`、`operation: "verify_reconstruction_obligations"`、`confidence: "observed"` 且 `normalized_result.passed === true` 的证明记录。没有任何公开 rea 工具直接输出它，而是由 `code/main.py` 中的 `build_proof()` 铸造：

```json
{
  "predicate_type": "rea.reconstruction-proof",
  "operation": "verify_reconstruction_obligations",
  "confidence": "observed",
  "authority": "controlled-replay",
  "normalized_result": {
    "passed": true,
    "status": "pass",
    "claims": [
      {"claim_id": "percent_change.behaviour", "kind": "behavioral", "status": "pass", "evidence_ids": ["ev_e88b10dc..."]},
      {"claim_id": "grade.behaviour", "kind": "behavioral", "status": "pass", "evidence_ids": ["ev_67b6d3f9..."]},
      {"claim_id": "percent_change.bytes", "kind": "structural-function", "status": "pass", "evidence_ids": ["ev_e88b10dc..."]},
      {"claim_id": "grade.bytes", "kind": "structural-function", "status": "pass", "evidence_ids": ["ev_67b6d3f9..."]},
      {"claim_id": "grade.referenced-constants", "kind": "structural-function", "status": "pass", "evidence_ids": ["ev_67b6d3f9..."]}
    ]
  },
  "evidence_links": ["ev_e88b10dc...", "ev_67b6d3f9..."],
  "evidence_id": "ev_..."
}
```

它的 ID 是 `ev_` 加上去掉 ID 后按排序键紧凑序列化 JSON 的 SHA-256。`aggregate()` 采用失效封闭策略：`fail` 优先，其次是 `unknown`，空断言列表同样返回 `unknown`。在没有 C 编译器的宿主机上，即使两条字节断言均通过，由于两条行为断言为 `unknown`，最终记录状态依然是 `unknown`。`authority` 为 `controlled-replay`，因为该证明源于我们自己的测试桩运行，而非仅仅读自目标文件。

## 研究论文的实证发现（What the Research Says）

Liu、Raff 和 Micinski 在 2026 年测试了九种配置下的八套反编译系统。即使在通过基准自带全部测试的候选代码中，面对模糊测试输入时仍然有整体 4.9%、单一系统最高 13% 的样本出现行为分歧。在 300 个 GitHub 库函数和 287 个与 CVE 相关的函数上，最强的 LLM 精炼模型将 Ghidra 的编译通过率从 75% 提高到了 90%，而同一批函数的行为匹配率却从 74% 降到了 62%。他们定位到的原因是：模型捏造的字段、类型、被调函数与守卫条件替换掉了传统反编译器原本保留的显式未知项。

我们的 `percent_change_wide.c` 正是一个捏造出来的类型：伪代码给出了 `long`，重建代码保留了它，结果顺利通过编译、通过十项常规测试，却在 26 个溢出单元格上失败。阈值版 grade 则是一个捏造出来的守卫条件。按只看重编译并通过基准断言的 LLM4Decompile 指标，这两个错误实现都会算作成功；在 HumanEval-Decompile 上，Ghidra 自己的伪 C 代码通过了 20.12% 的断言。

DecompileBench 评测了来自 130 个真实程序的 23,400 个函数，发现 LLM 方法在可读性评分更高的同时，功能正确率比工业反编译器低 52.2%。

该领域使用的三类等价证明正是你可以亲手搭建的三条路径：Phoenix 与 DREAM 重编译输出并运行原程序的测试套件；McKeeman 与 Csmith 在保持输入处于已定义行为内的前提下运行自动生成输入并比对；Ramos 与 Engler 用有界符号执行检查两个 C 函数，从而在有界输入规模内证明所有已探索路径的等价性。本课构建了前两种；当测试网格太小不足以信赖时，第 35 课证据账本的练习实验就对应第三种。

## 动手构建（Build It）

运行仅依赖标准库的测试框架：

```bash
cd phases/13-tools-and-protocols/36-rebuild-and-prove-equal
python3 code/main.py
npx tsx code/main.ts
```

如果 PATH 中有 clang，演示程序会编译两对候选实现并各自运行 92 个单元格，重编译八个候选实现，回放智能体运行记录，最后铸造证明记录。如果没有 clang，则直接读取已提交目标文件，并将行为断言报告为 `unknown`。

arm64 Mac 上的预期输出结构如下：

```json
{
  "host": "aarch64 Darwin",
  "originalKind": "fixture-source",
  "gridCells": 92,
  "plausible": {"naivePassed": true, "gridMismatches": 28, "oracleDisagreements": 0},
  "equal": {"naivePassed": true, "gridMismatches": 0, "oracleDisagreements": 0},
  "legTwo": {
    "percent_change_mul_first": {"status": "pass", "reasons": []},
    "percent_change_wide": {"status": "fail", "reasons": ["size 16 vs 26 bytes"]},
    "grade_case10_wrong": {"status": "fail", "reasons": ["referenced constants differ: [1, 2, 3, 4, 4] vs [1, 2, 3, 4, 3]"]}
  },
  "agentRun": {"mode": "replayed fixture", "server": {"name": "rea", "version": "6.5.0", "protocolVersion": "2025-11-25"}},
  "proof": {"status": "pass", "evidence_id": "ev_..."}
}
```

按以下顺序阅读 `code/main.py`：

1. `wrap32()`、`c_div()`、`idiv32()` 以及两个 `*_model()` 函数实现指令列表的整数语义。
2. `input_grid()` 与 `classify()` 构造并标记全部 92 个测试单元格。
3. `build_harness()` 与 `execute()` 将原函数、重命名后的候选函数和 `driver.c` 编译进同一程序并运行所有单元格。
4. `prove_behaviour()` 返回包含分歧单元格与模型不一致项的第一条腿报告。
5. `ElfObject` 读取文件头、符号与 `.rela` 记录，`mask_relocations()` 与 `read_table()` 为字节比对做好准备。
6. `prove_bytes()` 返回包含函数大小、掩码范围、重定位形态和常量表的第二条腿报告。
7. `McpStdioClient` 与 `agent_loop()` 驱动 rea 并记录每一步。
8. `build_proof()` 与 `aggregate()` 铸造失效封闭的证明记录。

## 实际应用（Use It）

要证明一个新函数的重建版本等价，请重复以下步骤：

1. 为该函数获取 `analyze_function` 并记录其证据 ID。先读指令列表，再看伪代码。
2. 严格按照指令列表展示的操作位宽编写候选代码，保持原函数名不变。
3. 列出指令列表中的每一处乘法、加法、减法和除法，并构造能让每一个中间运算在对应位宽下回绕溢出的网格输入。
4. 补齐指令列表中每个比较常量的两侧边界值。对 `grade` 而言，即减法之后的 6 与 4。
5. 补齐所有可能在目标架构上触发陷阱的除数，并记录执行该网格的宿主架构。
6. 运行两条腿的验证，先看失败原因再看总状态。
7. 将证明记录保存在候选文件旁，使读者可以通过其中的 `evidence_links` 追溯断言所依赖的全部记录。

每当升级编译器后，务必重新运行两条腿验证。字节匹配只是对“特定编译器配合特定参数”作出的断言。

## 交互实验（Interactive Lab）

### 实验 A：语义模型与实际运行

进入 `code` 目录并打开 Python：

```bash
cd phases/13-tools-and-protocols/36-rebuild-and-prove-equal/code
python3 -q
```

运行以下代码：

```python
from main import *
percent_change_model(3, INT_MAX)
percent_change_model(-1, 536870911, "x86_64")
percent_change_model(-1, 536870911, "aarch64")
report = prove_behaviour(PLAUSIBLE)
report.naive_passed, len(report.mismatches), report.mismatches[0]
```

第一次调用返回 -133，即回绕后乘积除以 3 的结果；第二次返回 `'trap'`，第三次返回 -2147483648。报告显示十项常规测试通过，28 个网格单元格失败。再确认 `report.oracle_disagreements` 为空列表。

### 实验 B：读取目标文件

```python
obj = ElfObject(ORIGINAL_OBJECT)
grade = obj.function("grade")
grade.size, grade.data[0x26:0x2a].hex(), grade.relocations
read_table(obj, grade.relocations[0], 5, 4)
```

重定位字段字节为 `00000000`，重定位指向加数为 `0x10` 的 `.rodata`，表格读出 `[1, 2, 3, 4, 4]`。

### 实验 C：破坏一个常量

```python
report = prove_bytes("grade", CANDIDATES / "grade_case10_wrong.o")
report.masked_equal, report.relocations_match, report.tables_equal, report.reasons()
```

此时字节一致、重定位记录一致，唯有常量表不一致。接着编辑 `grade_case10_wrong.c` 让 `case 10` 重新返回 4，用夹具命令重新编译它，观察状态变为 `pass`。

### 实验 D：驱动 rea

在安装了 rea 6.5.0 和 Ghidra 12.1.4 的机器上运行：

```bash
GHIDRA_INSTALL_DIR=/opt/homebrew/Cellar/ghidra/12.1.4/libexec \
JAVA_HOME=/opt/homebrew/opt/openjdk@21 \
python3 code/main.py --live
GHIDRA_INSTALL_DIR=/opt/homebrew/Cellar/ghidra/12.1.4/libexec \
JAVA_HOME=/opt/homebrew/opt/openjdk@21 \
npx tsx code/main.ts --live
```

首次 `analyze_function` 会耗费数秒让 Ghidra 导入目标文件。将新生成的证据 ID 与仓库中已提交的运行记录比较：在相同分析配置文件下，相同字节会产生完全相同的 ID，因为 ID 是排除文件路径的内容哈希。

## 练习实验（Practice Lab）

将两条验证腿扩展到同一目标文件中的 `total` 与 `grade_label`。

具体要求：

- 对于 `total`，输入是一个数组和元素计数。构造计数为 0、负数计数、单元素数组以及在 32 位下发生累加回绕的测试单元格。
- 对于 `grade_label`，该函数内联调用了 `grade` 并读取 `labels.rel`——一张包含五个相对字符串偏移量（在 `.rela.rodata` 中各自带有重定位）的表。
- 为 `grade_label` 在 `CLAIMS` 中添加一条声明，注明两条重定位记录和一张五项 4 字节表，并比对这些表项所指向的字符串。
- 记录模型与实际运行之间存在的所有分歧单元格（如有），并依据指令列表逐一解释。
- 为证明记录补充每个函数对应两条腿的断言，并保持聚合逻辑失效封闭。

成功标准是证明记录列出全部四个函数、每条断言都带有证据 ID，且当任意标签字符串不同时 `grade_label` 必然判定失败。

## 评分实验（Graded Lab）

关于本课夹具的五个问题。用你构建的代码求出每个答案，然后填入 `code/lab_answers.json`。数值请写成 JSON 数字或诸如 `"0x40"` 的十六进制字符串，列表写成 JSON 数组。

1. `t1`：x86_64 架构下 percent_change_model(3, 105) 的返回值。
2. `t2`：x86_64 架构下 percent_change_model(0, 5) 的返回值。
3. `t3`：grade_model(100) 的返回值。
4. `t4`：input_grid() 中的测试单元格总数。
5. `t5`：x86_64 模型触发陷阱的网格单元格数量。

检查你的答案：

```bash
cd phases/13-tools-and-protocols/36-rebuild-and-prove-equal
python3 code/lab.py
npx tsx code/lab.ts
```

评分脚本会基于已提交夹具运行 `code/main.py` 计算每个预期值，为每项任务打印 `PASS`、`FAIL` 或 `TODO` 及总分，且仅在五题全部通过时以退出码 0 结束。`python3 code/lab.py my-answers.json` 可检查指定答案文件。`code/tests/test_lab.py` 验证检查器能够接受正确答案并拒绝错误答案。

### 观察运行效果（See it run）

[反编译器内部原理（Inside a Decompiler）](https://aiengineeringfromscratch.com/inside-a-decompiler)演示机以生成伪代码收尾并将其归类为“推断（inferred）”：演示页面本身并未证明它等价。本课正是把这条推断变成可核验证明的最后一步。

## 输出技能（Output Skill）

本课产出 `outputs/skill-rebuild-and-prove-equal.md`。用它将函数证据与候选重建代码转化为两条腿的完整证明及证明记录。该技能要求先读指令列表再看伪代码、构造覆盖全部风险类别的网格、结合重定位掩码与常量表检查，并执行失效封闭的聚合判定。

## 验证（Verify It）

运行演示程序和测试套件：

```bash
cd phases/13-tools-and-protocols/36-rebuild-and-prove-equal
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover -s code/tests -v
```

这 35 项测试验证以下内容：

- `c_div()` 向零截断，且 `wrap32()` 遵循二进制补码回绕
- 模型在 `(3, INT_MAX)` 上给出 -133，在陷阱单元格上于 x86-64 返回 `trap`、于 AArch64 返回 -2147483648
- 网格包含 92 个单元格并覆盖每个风险类别，而常规手写用例避开了全部困难类别
- ELF 读取器在记录的偏移和大小处找到全部四个函数
- `percent_change` 为 16 字节且无重定位，`grade` 在 `0x26` 处有一条 `R_X86_64_PC32`
- 重定位字段字节全为零，在该 RELA 目标文件上掩码操作不改变其余字节
- 全部八个已提交候选实现均得出预期状态及对应原因
- `grade_case10_wrong` 通过掩码字节比对，仅在常量核对环节失败
- 已录制的第一条腿运行结果显示十项常规测试通过、28 处网格分歧以及零处模型不一致
- 在存在编译器时，两对候选实现重新编译并运行后得出完全相同的结果
- 智能体运行按顺序通过 SHA-256 定位已提交目标文件，且每个 Evidence 步骤均带有 `ev_` ID
- `read_bytes` 记录与 ELF 读取器读取出的常量表完全一致
- 客户端驱动替身服务器并记录下与真实运行完全相同的证据 ID
- 来自服务器的错误结果也会如实进入运行记录
- `aggregate()` 失效封闭，且证明 ID 能从其自身内容精确重算

## 生产故障模式（Production Failure Modes）

| 故障现象 | 薄弱报告给出的说法 | 验证框架必须证明的事实 |
|---|---|---|
| 重建代码沿用反编译器的 `long` | “十项测试全部通过” | 26 个溢出单元格的结果与原函数不同 |
| 用阈值判断替代 switch | “所有分数段测试均通过” | 原函数对 110 及以上分数返回 0 |
| 先除后乘 | “公式在代数上等价” | 舍入单元格结果不同，连常规用例也会失败 |
| 跳过陷阱单元格 | “运行过程零崩溃” | x86-64 触发 `#DE`，AArch64 返回 `INT_MIN`，报告标明宿主架构 |
| 不做掩码直接字节比对 | “字节完全一致” | 重定位记录指向不同的节内偏移 |
| 掩码后不核对指向的常量 | “掩码后字节一致” | `1,2,3,4,3` 与 `1,2,3,4,4` 并不一致 |
| 将字节长度相等当作验收 | “长度相同” | 相同长度内部存在不同的指令字节 |
| 更换编译器或编译参数 | “字节不同，重建有误” | 连同一份源码都会编出不同字节，此时字节比对无效 |
| 把模型输出当成实证观测 | “模型与之一致” | 实际运行才是观测，模型属于推导，任何分歧必须列出 |
| 断言缺少证据 ID | “已验证通过” | 每条断言必须链接其覆盖函数的 `ev_` 记录 |
| CI 宿主机缺少编译器 | “全部通过” | 行为断言为 `unknown`，聚合总状态必须为 `unknown` |
| 把伪代码当成原始源码 | “反编译器写的是 long” | 指令列表明确显示 `IMUL EAX`、`CDQ` 与 `IDIV EDI` |

## 操作规则（Operational Rule）

依据指令列表编写重建实现，并写明所依据的证据记录名称。使用能令每个中间运算回绕、能跨过每个比较常量的网格，将它与原函数同台运行比对。使用完全相同的参数重新编译，屏蔽重定位字段、核对重定位记录，并读取它们所指向的常量数据。每条断言都要附上证据 ID，让未经核验的断言老实保持未知（unknown）。

## 延伸阅读（Further Reading）

- [McKeeman，《Differential Testing for Software》（Digital Technical Journal 10(1), 1998）](https://www.cs.tufts.edu/comp/150FP/archive/bill-mckeeman/DifferentailTesting.pdf)
- [Yang、Chen、Eide、Regehr，《Finding and Understanding Bugs in C Compilers》（PLDI 2011）](https://doi.org/10.1145/1993498.1993532)
- [Ramos、Engler，《Practical, Low-Effort Equivalence Verification of Real Code》（CAV 2011）](https://doi.org/10.1007/978-3-642-22110-1_55)
- [Schwartz、Lee、Woo、Brumley，《Native x86 Decompilation Using Semantics-Preserving Structural Analysis》（USENIX Security 2013）](https://www.usenix.org/conference/usenixsecurity13/technical-sessions/presentation/schwartz)
- [Liu、Raff、Micinski，《When LLM Decompilers Recompile More and Preserve Less》（arXiv 2609.05370, 2026）](https://arxiv.org/abs/2609.05370)
- [Gao 等，《DecompileBench》（Findings of ACL 2025）](https://aclanthology.org/2025.findings-acl.1194/)
- [Tan 等，《LLM4Decompile》（arXiv 2403.05286, 2024）](https://arxiv.org/abs/2403.05286)
- [System V gABI 第 4 章：重定位（Relocation）](https://www.sco.com/developers/gabi/latest/ch4.reloc.html)
- [x86-64 psABI 仓库：重定位类型（relocation types）](https://gitlab.com/x86-psABIs/x86-64-ABI)
- [Intel 64 和 IA-32 架构软件开发人员手册，第 2 卷：IDIV](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- [Arm 架构参考手册（A-profile），DDI 0487：SDIV](https://developer.arm.com/documentation/ddi0487/latest)
- [rea 6.5.0 MCP 契约](https://github.com/morluto/rea/blob/rea-agents-6.5.0/docs/mcp-contracts.md)
- [rea 6.5.0 重建义务账本](https://github.com/morluto/rea/blob/rea-agents-6.5.0/docs/reconstruction-obligation-ledgers.md)
