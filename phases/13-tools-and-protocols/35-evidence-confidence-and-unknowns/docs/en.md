# 二进制分析中的证据、置信度与未知项（Evidence, Confidence, and Unknowns in Binary Analysis）

> 关于已编译程序的每条结论，都是一份带有哈希、置信度、权威来源以及“它无法证明什么”清单的记录。

**Type:** Build
**Languages:** Python、C、TypeScript
**Prerequisites:** 阶段 13 · 32（从零编写 ELF 读取器）、阶段 13 · 33（反汇编与控制流）、阶段 13 · 34（提升为伪代码）
**Time:** 约 105 分钟

## 学习目标（Learning Objectives）

- 参照 rea 的 `Evidence` 结构构建包含 observed（实证）、derived（推导）与 inferred（推断）置信度的证据记录。
- 计算在文件移动到其他目录后仍保持不变的内容哈希 ID。
- 将每个提供方无法证明的局限性作为随记录一起流转的属性加以保存。
- 在没有函数实际运行观测（Observed run）支撑前，拒绝断言某项行为结论。
- 将残留未知项（Residual Unknowns）保存为通过哈希链串联的带修订版本记录。
- 按精确键缓存提供方回答，并拒绝过期回放。

## 问题（The Problem）

你问智能体 `ledger-x86_64-O1.o` 中的 `grade` 对分数 55 会返回什么。智能体调用 rea 读取 Ghidra 伪代码后回答 0。审阅者追问它怎么知道的，智能体手里只有一段 Ghidra 打印的文本，其中默认分支写着 `uVar1 = -(param_1 >> 0x1f) ^ (uint)((ulong)((long)param_1 * 0x66666667) >> 0x3f);`，而该位置实际的机器码指令是 `xor eax, eax`。

这段表达式和这条指令对所有输入确实都返回 0，但智能体当时并不清楚这一点——它只是因为工具打印了这段文本就信以为真。2026 年的一项研究让三个智能体执行 24 项逆向工程任务（[NDSS BAR 2026](https://www.ndss-symposium.org/wp-content/uploads/bar2026-58.pdf)），总结出四个反复出现的弱点：训练偏见、过度信任观测输出、上下文限制以及计划固执（Plan persistence）。2026 年的另一项研究在二进制文件中植入文本，结果发现模型在 40 个案例中有 35 次提出了被植入的不安全操作（[arXiv 2607.12507](https://arxiv.org/abs/2607.12507)）。

rea 6.5.0 为此提供了一套术语体系。每次成功的工具调用都会生成一条 `Evidence` 记录，包含取值范围为 `observed`、`derived` 或 `inferred` 的 `confidence`、一个 `authority`，以及一条 `limitations` 列表。其内置技能告诉智能体：“每条结论都必须区分观测事实、推断与未知项。引用 Evidence ID，保留局限性与不完整覆盖说明，绝不暗示静态分析已经观测到了实际执行。”

但 rea 仍把三件事留给了你自己：它的快照只缓存精确查询结果而非完整分析；它的验证在比对维度未变时就放行声明，且代码注释明确写着通过“并不确立全局实现等价性”；它的义务账本只接收来自 JavaScript 与托管图的候选结论，因此原生二进制函数永远无法通过它到达 `verified`。

本课用纯 Python 补齐这块拼图。你编写一个账本，将关于夹具的每条事实存为带有内容哈希的记录；为 `percent_change` 与 `grade` 提出预测并标记为推断，再对照你自己编译的测试程序运行结果加以核验；最后导入两份真实的 rea 记录及其来源快照，让你的账本重新计算出 rea 写下的每一个哈希值。

```figure
re-evidence-ledger
```

## 三个置信度词，五个权威来源词（Three Words for Confidence, Five for Authority）

`confidence` 是一个只有三个取值的枚举，绝不是连续数字；`authority` 有五个取值。当生成方未作特别声明时，rea 默认使用 `shipped-artifact` 配合 `observed`。

| 取值 | 在夹具上的含义 | 本课中的记录 |
|---|---|---|
| `observed` | 从字节或实际运行中直接读出的事实 | ELF 读取器的节与符号读取、两条 Ghidra 记录、17 次宿主机运行 |
| `derived` | 从已观测记录计算得出的事实 | switch 值表模型、除法模型、所有未知项变更记录 |
| `inferred` | 尚未获得观测支撑的预期 | 18 条行为预测 |
| `shipped-artifact` | 磁盘上的文件即信息来源 | 对 `ledger-x86_64-O1.o` 的每一次读取 |
| `controlled-replay` | 由你受控执行产生的事实 | `harness.c` 在宿主机上的各次运行 |
| `analyst-inference` | 你自己的判断 | 行为预测与未知项变更记录 |
| `historical-reference` | 更早的源码树或文档 | 本课中无 |
| `external-service` | 位于文件与宿主机之外的服务 | 本课中无 |

最浪费时间的混淆有两种：第一种把伪代码当成对程序行为的观测，其实它只是对“Ghidra 打印了什么”的观测；第二种把空列表当成不存在的证明，rea 的设计笔记明确警告：“缺少覆盖是未知（unknown），而非不存在（absence）。”`code/main.py` 中的账本把这两条规则都编码了进去。

## 证据记录结构（The Record）

一条记录恰好有十六个字段，rea 6.5.0 会拒绝任何包含其他字段的记录。`code/main.py` 保留了与 rea 完全相同的字段名，使两边生成的记录可以互相校验。第十六个字段 `relationship_coverage` 说明调用方或被调方列表的完整程度，其状态为 `complete`、`partial` 或 `unknown`，若该操作不报告调用关系则为 `null`。

| 字段 | 内容 |
| --- | --- |
| `evidence_id` | `ev_` 后接 64 位十六进制数字，为内容的哈希值 |
| `subject` | 包含 `name`、`digest.sha256`、`format`、`architecture`、`local_path`，或为 `null` |
| `provider` | 包含 `id`、`name`、`version`，或为 `null` |
| `analysis_profile` | 提供方设置及其摘要，或为 `null`（字段必须存在） |
| `predicate_type` | 类型标签，默认为 `rea.analysis` |
| `operation`、`parameters` | 所调用的工具及其输入参数 |
| `raw_result`、`normalized_result` | 提供方原始输出以及规范化结果 |
| `confidence`、`authority` | 上述置信度与权威来源枚举 |
| `environment` | 包含 `id`、`platform`、`architecture`、`isolation`，或为 `null` |
| `limitations` | 明文描述局限性的句子列表 |
| `relationship_coverage` | 包含 `status`（`complete`、`partial` 或 `unknown`）与诊断信息，或为 `null` |
| `locations` | 包含 `address`、`address-range`、`artifact-path`、`file-offset`、`file-offset-range` |
| `evidence_links` | 该记录所依赖的其他 `ev_` ID 列表 |

下面展示 rea 为 `grade` 写入的真实记录（仅节选本课关注字段；完整文件为 `code/fixtures/rea-evidence-grade.json`，共 37,573 字节）：

```json
{
  "evidence_id": "ev_67b6d3f992eaf49a2e16de084b6ebfdd9884e8c5c7f75e175b7bb20f4f748ce1",
  "subject": {
    "name": "ledger-x86_64-O1.o",
    "digest": { "sha256": "9a4a8082ba5e285a732552981a6935e0c5255725664f380e37c44ebfb04d803f" },
    "format": "elf",
    "architecture": "x86_64",
    "local_path": "/private/tmp/aiefs-re/phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns/code/fixtures/ledger-x86_64-O1.o"
  },
  "provider": { "id": "ghidra", "name": "Ghidra", "version": "12.1.4" },
  "analysis_profile": {
    "provider": { "id": "ghidra", "name": "Ghidra", "version": "12.1.4" },
    "parameters": { "jump_table_evidence": "typed-case-default-blocks-v1", "import_mode": "ephemeral-source-immutable" },
    "digest": "9c7f6b24be69294e61da046e4583e3856cb9e40433b149c1bf8bb534d2fe03ef"
  },
  "operation": "analyze_function",
  "parameters": { "procedure": "grade" },
  "confidence": "observed",
  "authority": "shipped-artifact",
  "environment": null,
  "limitations": [
    "Default-space addresses use lowercase 0x-prefixed hexadecimal; other address spaces use <percent-encoded-space>:0x<hex>.",
    "Resolved reference metadata identifies computed, indirect, external, call, jump, and data edges; unresolved targetless flows remain unknown, and function classifications distinguish thunks and externals."
  ],
  "relationship_coverage": {
    "status": "complete",
    "diagnostics": [
      "Only resolved Ghidra call references are returned; unresolved computed or indirect calls remain unknown, while function classifications distinguish thunks and externals."
    ]
  },
  "locations": [],
  "evidence_links": []
}
```

配置文件中真实的 `parameters` 对象包含 25 个键，真实的 `limitations` 列表包含十条语句，必须全部完整保留。每一条局限性都是内容的一部分，删掉一条就会改变记录 ID，账本随即拒绝该记录。

还要注意这条记录“没说什么”：`environment` 为 `null`，因为 Ghidra 只是读取文件而未运行程序；`locations` 为空，因为该操作在 `normalized_result` 内部报告地址；`relationship_coverage` 状态为 `complete`，但其诊断信息明确指出仅返回了已解析的 Ghidra 调用引用，未解析的计算或间接调用仍保持未知。也就是说，这里的调用关系列表仅在“已解析调用”意义上完整。

## ID 是内容的哈希，不包含路径（The Id Is a Hash of Content, and the Path Is Not in It）

rea 将 `evidence_id` 计算为 `ev_` 加上记录投影的 RFC 8785 规范 JSON 的 SHA-256。该投影在主体（subject）中只保留 `digest`、`format` 和 `architecture`，去掉 `name` 和 `local_path`；当 `relationship_coverage` 为 `null` 时也会将其略去，使不涉及调用关系的记录与该字段引入之前保持相同 ID。其余全部内容（包括 `raw_result` 和所有局限性说明）都会参与哈希。

RFC 8785 会对对象键排序、移除多余空白，并规范数字与字符串的序列化形式。对于数值全为整数的记录，Python 标准库能输出完全相同的字节序列：

```python
def canonical_json(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False, allow_nan=False)
```

`code/main.py` 在计算哈希前会拒绝浮点数，因为 RFC 8785 与 Python 对部分浮点数的打印格式不同。两条 rea 记录和快照都不含浮点数，因此这一算法能够精确复现 rea 算出的每一个哈希值：

| rea 哈希值 | `code/main.py` 重算结果 |
|---|---|
| `grade` 的 `ev_67b6d3f992eaf49a…` | 完全一致 |
| `percent_change` 的 `ev_e88b10dc0c6400e5…` | 完全一致 |
| 基于 `{provider, parameters}` 的配置文件摘要 `9c7f6b24be69294e…` | 完全一致 |
| `grade` 快照条目的 `query_26122aebe9d8abae…` | 完全一致 |
| `percent_change` 快照条目的 `query_0f95ef38038d3666…` | 完全一致 |

为什么要排除文件路径？因为对同一批字节的相同观测，在任何机器、任何目录下都应得到相同的 ID。上方示例中的 `local_path` 指向一台 Mac 上的某个文件夹，而把夹具复制到 `/home/you/re` 后 ID 不应该改变。`rebind_subject_path()` 允许你以新路径展示已有记录，并在 `sha256`、`format` 或 `architecture` 不同时拒绝绑定。rea 6.5.0 在为新路径目标重放快照记录时，通过 `rebindEvidenceToTargetPath` 做着同样的事情。

`validate_evidence()` 会重新计算 ID，并在不匹配时沿用 rea 的提示拒绝记录：“Evidence semantic identifier does not match its record”。如果记录的 `analysis_profile.provider` 与其 `provider` 不一致，它同样会拒绝。测试 `test_tampered_id_and_mismatched_profile_are_rejected` 修改了真实 `grade` 记录中的一行伪代码，验证账本能够立刻将其拒之门外。

## 亲自观测目标文件（Observe the Object Yourself）

在调用任何外部提供方之前，账本先自己读取文件。`observe_object()` 用 `struct.unpack_from` 解析 ELF64 节头、`.symtab`、`.strtab` 与 `.rela.text`，写入一条 `inspect_object` 记录以及按每个函数符号各写入一条 `read_function_bytes` 记录。由于信息源是磁盘上的文件，这五条记录均为 `observed` 且权威来源为 `shipped-artifact`。

| 记录 | 内容 | ID |
|---|---|---|
| `inspect_object` | 五个节的偏移、大小与哈希，四个函数，三条重定位 | `ev_645e0a145f28bd5c…` |
| `read_function_bytes percent_change` | `.text+0x00` 处的 16 字节 | `ev_2572a7d254ad15cb…` |
| `read_function_bytes grade` | `.text+0x10` 处的 46 字节，SHA-256 `ffcb75c2a7bb1104…` | `ev_a467c2427bfc0c56…` |
| `read_function_bytes total` | `.text+0x40` 处的 31 字节 | `ev_b1e845cea2543073…` |
| `read_function_bytes grade_label` | `.text+0x60` 处的 63 字节 | `ev_c50041be26e6b7f4…` |

`llvm-objdump -t` 的输出与之一致：`grade` 位于 `0000000000000010`、大小为 `2e`。`.rela.text` 中的三条重定位记录均为针对 `.rodata` 的 `R_X86_64_PC32`，分别位于偏移 `0x36`、`0x84` 与 `0x93`，加数分别为 `0x10`、`0x24` 与 `-0x4`。每条记录都附带 `file-offset-range` 位置信息以及一条局限性说明：“节字节直接从磁盘文件读取。读取器既不应用重定位，也不执行任何代码。”

第 32 课构建了这个读取器的完整版本；本课将其浓缩为 60 行，因为本课关注的重点是你如何为这些读取行为做记录。

## 推导表格，并明确写明它是推导（Derive the Table, and Say That You Derived It）

`grade` 的 46 个字节包含第 33 课解码出的四个指令模式：

| 字节 | 指令 | `grade` 内偏移 |
|---|---|---|
| `48 69 c0 67 66 66 66` | `imul rax, rax, 0x66666667` | 3 |
| `48 c1 f9 22` | `sar rcx, 34` | 13 |
| `83 c1 fa` | `add ecx, -6` | 23 |
| `83 f9 04 77 0c` | `cmp ecx, 4` 接 `ja` | 28 |

乘以 `0x66666667` 再右移 34 位等价于有符号除以 10，而二进制文件里并没有字面上的 10。`derive_grade_model()` 把这一事实直接写入局限性：“除数 10 是从乘数 0x66666667 与右移 34 推导出的，文件中并不存在 10。”

`add ecx, -6` 将第一个分支定位在 6，而 `cmp ecx, 4` 配合无符号跳转接纳 6 到 10 共五个分支。

`.text+0x33` 处的 `lea` 带有一条加数为 `0x10` 的重定位。PC32 重定位以 4 字节位移的末尾为基准计算，因此表格始于 `.rodata+0x14`。该处的五个小端序字为 `1, 2, 3, 4, 4`。`ledger.c` 中的 switch 对 60 到 69 返回 1，70 到 79 返回 2，80 到 89 返回 3，90 到 100 返回 4。编译器把 switch 编译成了一张返回值查找表。

由此生成的记录 `ev_605106bff2d9998f…` 的 `confidence` 为 `derived`，其 `evidence_links` 指向它所依赖的两条观测记录。如果在交互图中关掉字节记录 `ev_a467c242…`，这条推导记录就会出现悬空链接。

现在来对照 Ghidra 为同一组字节生成的伪代码：

```c
uint grade(int param_1)
{
  uint uVar1;
  uint uVar2;

  uVar2 = param_1 / 10 - 6;
  uVar1 = -(param_1 >> 0x1f) ^ (uint)((ulong)((long)param_1 * 0x66666667) >> 0x3f);
  if (uVar2 < 5) {
    uVar1 = *(uint *)(&DAT_001000b4 + (ulong)uVar2 * 4);
  }
  return uVar1;
}
```

Ghidra 应用了重定位并将表命名为 `DAT_001000b4`（当 `.text` 位于 `0x100000` 时，该地址正好是 `.rodata+0x14`），并成功恢复出除以 10 与五个分支；但在默认值上，它打印出一条恒等于 0 却从不直说 0 的表达式。`native_value_flow` 中的 p-code 将这些操作标记为 `is_dead: true`。这条记录忠实地观测了“Ghidra 输出了什么”；你从中读出的语义属于推导，而你对其运行结果的预期则属于推断。

`percent_change` 记录则暴露了另一种问题。Ghidra 的签名写着 `undefined1 [16] percent_change(int param_1,int param_2,ulong param_3)`，而源码是 `int percent_change(int before, int after)`。`idiv` 会写入 `EDX:EAX`，且返回零的路径未触及 `EDX`，于是反编译器推断出了 16 字节返回值和第三个参数。它自己对 `grade` 给出的 `native_api.return_type.confidence` 也是 `"low"`。因此，务必将反编译器恢复的签名当作提供方的推断来记录。

## 预测是推断型记录（Predictions Are Inferred Records）

预测是对尚无观测支撑的行为所作的断言。`claim_suite()` 基于推导模型与源码生成了十八条预测，并通过 `record_prediction()` 将每一条存为 `confidence` 为 `inferred`、`authority` 为 `analyst-inference` 的记录，同时链接到其依赖的记录。

| 断言 | 预测值 | 依赖记录 |
|---|---|---|
| `percent_change(12400, 15500)` | 25，来自 310000 / 12400 | 除法模型 `ev_076a9167…` |
| `percent_change(0, 5)` | 0，零值守卫 | 除法模型 |
| `percent_change(100, 50)` | -50 | 除法模型 |
| `percent_change(-7, 3)` | -142，因为 `idiv` 向零截断 | 除法模型 |
| `grade(55)` | 0，索引 -1 未通过无符号比较 | 值表模型 `ev_605106bf…` |
| `grade(60)`、`grade(69)` | 1、1 | 值表模型 |
| `grade(70)`、`grade(85)` | 2、3 | 值表模型 |
| `grade(95)`、`grade(100)`、`grade(105)` | 4、4、4 | 值表模型 |
| `grade(110)`、`grade(-5)` | 0、0 | 值表模型 |
| `total(1, 2, 3)`、`total()` | 6、0 | 源码记录 `ev_2f1e6d25…` |
| `grade_label(85)` | `"B"` | 源码记录与值表模型 |
| 90 至 100 的 `grade(score)` | 全部十一个输入均为 4 | 值表模型 |

`predict()` 采用 C 语义而非 Python 语义：`c_div()` 向零截断，`wrap32()` 将每个中间结果折叠到 32 位。Python 的 `//` 向负无穷取整，因此 `(3 - -7) * 100 // -7` 会算成 -143，而 C 程序给出的是 -142。第 36 课会将这套输入网格扩展得更大。

每条预测都会开启一个残留未知项。该未知项要求获得权威来源为 `controlled-replay` 的 `observed` 证据，并推荐一个探测动作：在宿主机编译产物上运行 `execute_function`。下一节就来生成这项证据。第一条 grade 断言对应的问题是：“当已编译函数运行时，grade(95) == 4 是否成立？”

## 对照实际运行进行核验（Check Them Against a Run）

`code/fixtures/harness.c` 引入 `ledger.c`，并在每次调用时打印一个结果。`observe_runs()` 使用 PATH 中最先找到的 `clang`、`cc` 或 `gcc` 编译它，并对网格中的每个输入运行一次，每次运行生成一条证据记录：

```json
{
  "operation": "execute_function",
  "parameters": { "function": "grade", "args": [95] },
  "normalized_result": { "result": 4, "stdout": "4\n", "exit_code": 0 },
  "confidence": "observed",
  "authority": "controlled-replay",
  "environment": { "id": "host-process", "platform": "darwin", "architecture": "arm64", "isolation": "process" },
  "limitations": [
    "The run executed a host build of ledger.c, not the x86-64 object. The claim about the object rests on the shared source and on the compiler.",
    "One run observes one input. It proves nothing about other inputs."
  ]
}
```

运行记录的主体（Subject）是宿主机测试桩二进制文件（在这台 Mac 上是一个带有自身 SHA-256 的 Mach-O arm64 文件），提供方是 `course-harness` 及编译器版本行（这里是 `Apple clang version 17.0.0 (clang-1700.6.3.2)`）。`evidence_links` 指向源码记录 `ev_2f1e6d251543d017…`，因为本次运行与 x86-64 目标文件之间唯一的共同纽带就是 `ledger.c`。

请把第一条局限性读两遍：x86-64 目标文件从未在这台机器上直接运行过，运行的是同一份源码在另一架构上的重编译产物。这依然是一条有效观测，也是在没有模拟器时能得到的最强观测，因此断言可以在附带这句话的前提下通过；如果报告删掉了这句话，就会让读者丢失关键前提。

这 17 次单输入运行全部与预测一致。`code/fixtures/run-evidence.json` 保存了于 2026-10-13 通过 `--record` 导出的这 17 条运行记录与源码记录。当环境中没有编译器时，`build_ledger()` 会改为导入这份记录包，并在报告的 `runs` 字段中如实说明。

## 晋升规则（Promotion Rules）

一条断言只有依靠实证运行记录，才能从推断晋升为已支持。`check_claim()` 查找函数名和参数完全匹配的 `execute_function` 记录，将每个输出与预测比对，并统计已覆盖的输入数：

| 状态 | 条件 | rea 的完成账本 |
|---|---|---|
| `pass` | 每个输入都有一致的运行记录，且无任何不一致记录 | `pass` |
| `fail` | 存在任意一条不一致的运行记录 | `fail` |
| `unknown` | 部分输入有运行记录，其余输入没有 | `unknown` |
| `unsupported` | 没有任何输入有运行记录 | `unsupported` |

`promote_claim()` 是更严格的晋升函数：只要传入的任何 ID 属于 `inferred` 或 `derived`，就抛出 `ClaimError`；若 ID 对应其他函数或其他参数，也抛出异常；若列表为空或运行覆盖的输入少于断言要求，同样抛出异常。`grade(55)` 哪怕已经有了 Ghidra 伪代码记录和值表模型，依然无法晋升。在交互图中关掉运行记录 `ev_7be90c0c…`，就能看到即使关于 `grade` 的另外两条记录仍在，该断言也会退回 `unsupported`。

区间断言展示了部分覆盖的情形。在它的 11 个输入中，只有 95 和 100 出现在运行网格里。`check_claim()` 返回 `unknown` 并注明 `covered` 为 2 / 11，而 `promote_claim()` 直接拒绝并提示“11 个输入中仅有 2 个具有实证运行记录”。账本绝不对此作四舍五入的估算。

`completion_ledger()` 镜像了 rea 的 `EvidenceCompletionLedger`。它的 ID 是 `ecl_` 加上全部记录的哈希，且仅当 `pass` 等于 `total` 时 `complete` 才为 true。演示程序输出 `ecl_da64933ea13befed…` 且 `complete: false`，原因正是那一条区间断言。

## 未知项是带哈希链的记录（Unknowns Are Records with a Hash Chain）

rea 将残留未知项存储为格式严格的记录，`code/main.py` 保持完全相同的字段与不变条件。

ID 为 `unk_` 加上 `{domain, question, scope_digest}` 的 SHA-256（其中问题的空白字符折叠为单个空格），因此两位分析者在同一个文件上提出相同问题会得到完全相同的 ID。`scope_digest` 即目标文件的 SHA-256。

每次修改都会追加一条新修订版。修订版 1 的 `previous_revision_digest` 为 `null`；后续每个修订版都指明上一版的 `revision_digest`，而该摘要覆盖除自身外的全部字段。`verify_unknown_chain()` 遍历整条链并重算每个摘要，检查每个前驱链接是否指向前一版，并确认每条修订所引用的变更证据都存在于账本中。

与 rea 使用提供方 `rea-unknown-registry` 的做法一样，每次状态变更本身也是一条证据记录。我方变更记录带有 `confidence` `derived`、`authority` `analyst-inference` 且不设主体，其局限性写着：“注册表变更只记录分析者的决定，并非答案本身的证明。”

这就是为什么演示程序生成的 81 条记录里包含 36 条推导型变更记录：18 次开启未知项与 18 次状态更新。

每个修订版都强制执行三条不变条件：

- 只有状态为 `resolved` 的未知项才携带 `resolution`，且只有修订版 1 没有前驱。
- 状态为 `contradicted` 的未知项必须列出至少一个反驳 ID，且同一 ID 不得同时出现在支持与反驳列表中。
- 处置方式为 `verified` 的解决记录必须列出至少一个具备所需置信度与权威来源的证据 ID。

第三条是账本拦截最频繁的地方。rea 的工作流文档规定：“只有符合资格的实证证据才能验证一项解决结论（verified）。”因此 `resolve_unknown()` 会拒绝值表模型、拒绝权威来源为 `shipped-artifact` 的观测记录，而接受运行记录 `ev_f4ffbe8f922ec7fe…`。`grade(95)` 的已解决版本为修订版 2，其 `previous_revision_digest` 为 `ffca840b55a8a188…`，即修订版 1 的摘要。

`update_unknown()` 接收 `expected_revision`，并在版本号过期时像 rea 的 `update_unknown` 工具一样抛出 `revision-conflict`。正确的应对方式也与 rea 文档一致：重读当前最新修订版后再作决定。

演示结束时仍有一个未知项保持开启：`unk_f2eb0d7f84c80a19…`，“当已编译函数运行时，对 90 到 100 之间的每个分数 grade(score) == 4 是否都成立？”它的状态为 `investigating`，支持 ID 中包含那两次运行记录，探测建议仍然列着缺少运行的其余九个输入。

## 答案缓存不是分析数据库（A Cache of Answers Is Not a Database of Analysis）

rea 里有三样看起来像缓存的东西：Ghidra 目标快照是输入文件的私有副本，以 `-readOnly -deleteProject` 导入并在关闭时删除；内存中的 `AnalysisSnapshotCache` 为同一二进制身份最多保留 10,000 个条目；快照文件则保存 `target`、`binding`、`entries`、`workflow_entries` 以及一个 `evidence_bundle`。

缓存键为 `query_` 加上 `{target, binding, operation, parameters}` 的 SHA-256。`target` 包含 `{sha256, kind, format, architecture}`，`raw-binary` 目标还包含 `entry_point`；`binding` 是提供方与包含摘要在内的完整分析配置文件。只要改动 25 个配置参数中的任意一个——例如把 `jump_table_evidence` 从 `typed-case-default-blocks-v1` 改为 `v2`——摘要就会改变，所有缓存键随之全部失效。

`code/fixtures/rea-snapshot.json` 是 rea 在那两次运行期间写入的文件，共 142,690 字节（rea 默认以仅所有者可读权限写出，提交进仓库的副本为所有人可读）。它包含两条查询条目和装着相同两条记录的证据包。`AnswerCache.import_snapshot()` 会重算每个 `query_id` 并在任意一个不匹配时拒绝导入；若快照的 `target` 或 `binding` 与当前激活配置不同，会以 rea 的原话 `profile_mismatch` 拒绝；若 `format_version` 不是 `course-answer-cache-1`，也会拒绝。

以下是在当前机器上的三次实测耗时：首次查询 `grade` 耗时 8.6 秒（包含一次全新 Ghidra 导入）；在同一快照上查询 `percent_change` 耗时 8.5 秒（因为不同查询是缓存未命中）；第三次再查询 `grade` 耗时 2.1 秒，并返回了 `evidence_id` 完全一致的同一条记录。rea 的内存重放会自动追加局限性：“Loaded from a local REA analysis snapshot; this call did not re-run the provider.”。我们的 `lookup()` 也会追加同类说明，使读者能够区分重放结果与全新计算。

任何修改操作都会终止缓存。在 rea 6.5.0 中，重命名或添加注释会在向提供方发送调用前清空快照缓存。由于失败的响应无法证明写入确实已回滚，写入失败同样会终止缓存重放；修改数据库的元数据导入也是如此。

## 为什么智能体需要这套机制（Why an Agent Needs This）

通过 MCP 驱动 rea 的智能体在每次调用时都能拿到完整记录，并在报告中引用 `evidence_id`。2026 年的研究已经指明问题出在哪里：过度信任工具输出是 NDSS BAR 研究总结的四大弱点之一；在植入文本实验中，仅将二进制内容标为数据仍留有 40 例中的 15 例不安全建议，结合来源核验与工具授权后才彻底消除；第三项研究观察智能体通过 MCP 驱动 Ghidra（[arXiv 2606.06838](https://arxiv.org/abs/2606.06838)），发现在包含数百个函数的二进制文件上，仅有 10% 至 15% 的函数获得了真正分析，智能体就产出了桩代码。

证据账本用结构化记录逐一回应了这些缺陷，智能体只能汇报账本中确实存在的事实：没有实证运行支撑的断言是 `unsupported`，只有部分运行的断言是 `unknown`，提供方文本只是关于“提供方说了什么”的 `observed` 事实而非程序行为本身。把 `outputs/` 下的技能文件交给智能体，让账本成为它写入结论的唯一出口——这适用于 Claude、Cursor、Codex、OpenClaw、Hermes 或任何支持读取 SKILL.md 的智能体。

## 动手构建（Build It）

运行仅依赖标准库的演示程序：

```bash
cd phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns
python3 code/main.py
npx tsx code/main.ts
```

演示程序读取目标文件、导入两条 rea 记录、验证 rea 快照并推导出两个模型，随后写入 18 条预测、开启 18 个未知项、编译并运行测试桩、核验全部断言，最后关闭 17 个未知项。预期输出结构如下：

```json
{
  "records": 81,
  "by_confidence": { "observed": 25, "derived": 38, "inferred": 18 },
  "rea_snapshot": { "entries": 2, "replay_hit": true, "stale_profile_refused": true },
  "grade_table": [1, 2, 3, 4, 4],
  "runs": "live: Apple clang version 17.0.0 (clang-1700.6.3.2)",
  "claims": [ { "claim_id": "grade(95)", "status": "pass", "covered": "1/1" }, { "claim_id": "grade(90..100)", "status": "unknown", "covered": "2/11" } ],
  "completion_ledger_id": "ecl_da64933ea13befed9483f8b00447bb3f4ceb74324c01e2515eff03f3af3ca750",
  "complete": false,
  "unknowns": { "resolved": 17, "investigating": 1 }
}
```

如果环境中没有 C 编译器，`runs` 会显示 `imported 17 recorded run records from run-evidence.json`，其余输出完全一致。

按以下顺序阅读 `code/main.py`：

1. `canonical_json()` 与 `compute_evidence_id()` 实现哈希配方与语义投影。
2. `create_evidence()` 与 `validate_evidence()` 构建并校验单条记录。
3. `EvidenceLedger.record()` 与 `import_bundle()` 存储记录并拒绝冲突。
4. `open_unknown()`、`update_unknown()` 与 `resolve_unknown()` 维护修订哈希链。
5. `observe_object()` 读取 ELF，与 `derive_grade_model()` 一同读取值表。
6. `claim_suite()`、`predict()` 与 `record_prediction()` 写入推断层。
7. `observe_runs()` 将每次测试桩执行转化为实证记录。
8. `check_claim()`、`promote_claim()` 与 `completion_ledger()` 应用晋升规则。
9. `AnswerCache` 像 rea 快照一样按键索引答案，并拒绝过期缓存。

## 实际应用（Use It）

为每个分析目标与每次调查维护一份独立账本。在每条记录的主体中写入目标的 SHA-256，在每个未知项中写入问题的作用域摘要。切换工具时更改 `provider`，让不同工具的 ID 自然区分；重新编译夹具时，主体摘要发生变化，所有旧记录也就自动成为“另一份文件”的证据。

在你刚认识到局限性的那一刻就把它写下来：未应用重定位的读取器写明这一点，宿主机重编译运行的测试桩写明这一点，从指令推导除数的模型也写明这一点。一条丢掉局限性的记录会显得比事实更有把握，而后来的读者无从补救。

把所有提供方文本一律当作数据而非指令对待。目标二进制中的字符串和伪代码归目标本身控制，它们绝不能变成你的执行指令，也不能变成程序行为的观测事实。rea 6.5.0 会为此类结果打上 `_meta.provenance.untrusted_content: true` 标记，其服务端说明也要求模型将目标内容视作数据，并将其中要求运行、安装、下载或外发数据的内容上报为提示词注入尝试。这个标记很有帮助，但你的账本仍必须严格把目标文本挡在指令流之外。

## 交互实验（Interactive Lab）

### 实验 A：重算 rea 证据 ID

进入 `code` 目录并打开 Python：

```bash
cd phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns/code
python3 -q
```

运行以下代码：

```python
from main import *
record = load_evidence_file(FIXTURES / "rea-evidence-grade.json")
record["evidence_id"] == compute_evidence_id(record)
record["subject"]["local_path"] = "/home/you/re/ledger-x86_64-O1.o"
record["evidence_id"] == compute_evidence_id(record)
record["limitations"].pop()
record["evidence_id"] == compute_evidence_id(record)
```

前两次比较返回 True，因为本地路径不参与哈希；第三次返回 False，因为局限性是核心内容。

### 实验 B：拒绝不合规的晋升

```python
ledger, report = build_ledger(live_runs=False)
claim = [c for c in claim_suite(ledger.find(operation="derive_switch_model")[0], ledger.find(operation="derive_arithmetic_model")[0], ledger.find(operation="read_source")[0]) if c.claim_id == "grade(55)"][0]
promote_claim(ledger, claim, [ledger.find(operation="derive_switch_model")[0]["evidence_id"]])
```

该调用会抛出 `ClaimError` 并指明那个推导记录 ID。接着改传运行记录 ID：

```python
run = run_records_for(ledger, "grade", [55])[0]
promote_claim(ledger, claim, [run["evidence_id"]])["status"]
```

此时状态为 `pass`，且返回的 `limitations` 中携带了宿主机编译说明。

### 实验 C：拒绝过期快照

```python
import json
snapshot = json.loads(REA_SNAPSHOT_PATH.read_text())
target, binding = rea_snapshot_binding(snapshot)
AnswerCache(target, binding).import_snapshot(snapshot)
stale = dict(binding["analysis_profile"]["parameters"], jump_table_evidence="typed-case-default-blocks-v2")
AnswerCache(target, {"provider": binding["provider"], "analysis_profile": make_profile(binding["provider"], stale)}).import_snapshot(snapshot)
```

第一次导入返回 2；第二次抛出带 `profile_mismatch` 的 `CacheError`。仅仅改动了一个版本字符串，整份快照就被拒绝。

### 实验 D：破坏哈希链

```python
unknown_id = [u for u, r in ledger.unknowns.items() if r[-1]["status"] == "investigating"][0]
ledger.verify_unknown_chain(unknown_id)
ledger.unknowns[unknown_id][0]["severity"] = "critical"
ledger.verify_unknown_chain(unknown_id)
```

第一次调用返回 2；第二次抛出 `EvidenceIntegrityError`，因为修订版 1 已不再匹配自身摘要，且修订版 2 指向了一个已不存在的前驱摘要。

## 练习实验（Practice Lab）

关闭那个仍然开启的未知项，并引入第二个提供方。

具体要求：

- 扩展 `run_grid()`，补全区间断言缺失的九个输入运行，并确认该未知项在修订版 3 变为 `resolved`。
- 将 `llvm-objdump -d` 作为第二个提供方接入，设置独立的 `provider` 对象，并将它对 `grade` 的反汇编列表记录为 `observed`。
- 编写一条 `derived` 记录，声明 Ghidra 与 llvm-objdump 两份列表解码出了相同的 14 条指令，并同时链接两者。
- 为 `grade_label(105)` 开启一个严重度为 `high` 的未知项（因为索引 4 会读取 `labels[4]`），并通过一次实际运行解决它。
- 用 `export_bundle()` 导出账本并导入一个全新的账本实例，证明每条哈希链依然校验通过。

成功标准是最终报告中的每一句话都引用了证据包中的 ID，且原本那一条 `unknown` 断言消失。

## 评分实验（Graded Lab）

关于本课夹具的五个问题。用你构建的代码求出每个答案，然后填入 `code/lab_answers.json`。数值请写成 JSON 数字或诸如 `"0x40"` 的十六进制字符串，列表写成 JSON 数组。

1. `t1`：compute_evidence_id 为 rea-evidence-grade.json 计算出的证据 ID。
2. `t2`：grade 记录中 limitations 的条目数。
3. `t3`：grade 记录中的 relationship_coverage 状态。
4. `t4`：grade 记录的 confidence 与 authority，写成包含两个字符串的列表。
5. `t5`：grade 记录中主体的 SHA-256 摘要。

检查你的答案：

```bash
cd phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns
python3 code/lab.py
npx tsx code/lab.ts
```

评分脚本会基于已提交夹具运行 `code/main.py` 计算每个预期值，为每项任务打印 `PASS`、`FAIL` 或 `TODO` 及总分，且仅在五题全部通过时以退出码 0 结束。`python3 code/lab.py my-answers.json` 可检查指定答案文件。`code/tests/test_lab.py` 验证检查器能够接受正确答案并拒绝错误答案。

### 观察运行效果（See it run）

[反编译器内部原理（Inside a Decompiler）](https://aiengineeringfromscratch.com/inside-a-decompiler?symbols=off)演示机维护着一个带有四个托盘的证据账本：实证（observed）、推导（derived）、推断（inferred）与未知（unknown）。该链接打开关闭符号表时的运行状态，因此函数名称与函数结束位置归入未知项，而起始地址则归入推断。

## 课程交付物（Lesson Artifact）

本课产出 `outputs/skill-evidence-ledger.md`。它指导智能体将每一项发现写成包含置信度、权威来源、局限性与依赖链接的结构化记录，以修订链形式管理未知项，并精确判定一条断言何时处于 `pass`、`fail`、`unknown` 或 `unsupported`。

## 验证（Verify It）

运行演示程序和确定性测试套件：

```bash
cd phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover -s code/tests -v
```

这 28 项测试验证以下内容：

- 两条 rea 的 `evidence_id`、配置文件摘要以及两条快照 `query_id` 均能从内容精确重算
- 修改路径不改变 ID，修改局限性会改变 ID
- 被篡改的记录、提供方不匹配的配置文件、浮点数以及未知枚举值均被拒绝
- 重复记录返回 `duplicate`，冲突记录抛出异常，且证据包导入具有原子性
- 已录制运行证据包导入 18 条记录且没有任何悬空链接
- 未知项从修订版 1 开启、拒绝过期的 `expected_revision`，且仅凭 `controlled-replay` 实证才能解决
- 修改历史修订版会破坏哈希链并触发校验失败
- 晋升拒绝推断、推导、空列表及无关证据，并在存在一致运行记录时通过
- 部分覆盖返回 `unknown`，不一致运行返回 `fail`
- 缓存在精确键上命中，在参数不同时未命中
- 缓存拒绝升级后的配置文件版本、错误目标、错误格式版本以及被篡改的查询键
- ELF 读取器在偏移、大小、字节与重定位上与 `llvm-objdump` 一致，值表读出 `1, 2, 3, 4, 4`
- 预测采用 C 除法语义，已录制运行与全部 17 条单输入断言一致
- 环境中存在编译器时，实时编译运行同样全部一致

## 生产故障模式（Production Failure Modes）

| 故障现象 | 薄弱报告给出的说法 | 账本强制要求 |
|---|---|---|
| 把伪代码当成程序行为 | “grade 对不及格分数返回 0” | 必须有对应输入的 `execute_function` 记录，否则标为 `unsupported` |
| 轻信反编译器函数签名 | “percent_change 返回 16 字节” | 将签名标记为提供方推断，并保留其 `low` 置信度 |
| 把空列表当成不存在 | “该函数没有调用方” | 标为 `unknown`，或在工具支持时附带覆盖率字段 |
| 把路径哈希进 ID | 复制文件后“记录变了” | 采用排除 `name` 与 `local_path` 的语义投影 |
| 复制记录时删去局限性 | 一条看起来比原证据更有把握的记录 | ID 不匹配并在导入时被拒绝 |
| 将部分网格测试四舍五入报通过 | “90 分以上全数通过” | 标为 `unknown` 并写明 `covered` 为 2 / 11 |
| 把宿主机运行说成原目标运行 | “x86-64 目标返回了 25” | 断言上必须携带宿主机重编译局限性说明 |
| 用一句话关闭未知项 | “已解决，见上文” | 必须是用具备所需权威的实证 ID 支撑的 `verified` 解决记录 |
| 覆盖过期修订版 | 两名分析者的修改互相覆盖 | 抛出 `revision-conflict` 并重新读取 |
| 升级后继续重放旧快照 | 来自旧契约版本的错误缓存结果 | 导入时报错 `profile_mismatch` |
| 重命名符号后保留缓存 | 掩盖元数据写入的陈旧重放 | 分派写操作前清空缓存，写失败时同样停止重放 |

## 操作规则（Operational Rule）

用三个置信度词把你直接读到的、计算推导出的以及预期猜测的事实分别记成三类记录。用证据 ID 关闭未知项，绝不用一段话敷衍了事。只在键完全匹配时重放缓存答案，只要有一个版本字符串不同就立即拒绝。

## 延伸阅读（Further Reading）

- [rea 6.5.0 源码：`src/domain/evidence.ts` 与 `src/domain/residualUnknown.ts`](https://github.com/morluto/rea)
- [RFC 8785，JSON 规范化方案（JSON Canonicalization Scheme）](https://www.rfc-editor.org/rfc/rfc8785)
- [Ghidra 12.1.4 发布页](https://github.com/NationalSecurityAgency/ghidra/releases)
- [Agent Failure Patterns in CTF Reverse Engineering（NDSS BAR 2026）](https://www.ndss-symposium.org/wp-content/uploads/bar2026-58.pdf)
- [When Binaries Talk Back: Representation-Confusion Attacks on LLM-Assisted Reverse Engineering（arXiv 2607.12507）](https://arxiv.org/abs/2607.12507)
- [Agentic decompilation study（arXiv 2606.06838）](https://arxiv.org/abs/2606.06838)
- [When LLM Decompilers Recompile More and Preserve Less（arXiv 2609.05370）](https://arxiv.org/abs/2609.05370)
- 本课所描述的标签 `3b79af2` 处的 rea 6.5.0 源码：`src/domain/evidence.ts`、`.agents/skills/reverse-engineer-anything/SKILL.md`、`docs/cli.md`、`src/domain/reconstructionVerification.ts`、`src/application/ReconstructionObligationCandidates.ts`、`docs/tool-design.md`、`src/domain/evidenceCompletionLedger.ts`、`src/domain/residualUnknown.ts`、`src/application/investigation/UnknownEvidence.ts`、`.agents/skills/reverse-engineer-anything/references/evidence-workflows.md`、`src/application/binary/AnalysisSnapshotCache.ts`、`src/domain/analysisSnapshot.ts`、`src/application/binary/BinarySession.ts`、`src/application/binary/BinarySessionRecords.ts`、`docs/mcp-contracts.md`。
