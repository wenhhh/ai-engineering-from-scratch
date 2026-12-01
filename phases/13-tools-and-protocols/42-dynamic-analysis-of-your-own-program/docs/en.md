# 对自己程序的动态分析：调试器、执行轨迹与验证静态结论（Dynamic Analysis of Your Own Program: Debuggers, Traces, and Confirming Static Claims）

> 一次断点命中只是对某个构建的某一次运行所做的观察。本课构建一套测试框架，将这些观察结果转化为对静态课程所做断言的已确认（confirmed）、已证伪（refuted）或未观察到（not-observed）判定。

**Type:** Build
**Languages:** Python, TypeScript, C, arm64 汇编, lldb 命令语言
**Prerequisites:** 阶段 13 · 33（反汇编与控制流），阶段 13 · 35（证据、置信度与未知项）
**Time:** ~130 分钟

## 学习目标（Learning Objectives）

- 解释调试器在 Linux（`ptrace`）与 macOS（Mach 任务端口与异常端口）上需要操作系统提供哪些能力，以及为什么沙箱化的 Shell 无法启动被调试进程。
- 按符号名和按反汇编清单地址设置软件断点、设置硬件观察点，并读取处理器对这两者施加的限制。
- 从 Python 以批处理模式驱动 lldb，通过停止钩子在每次暂停时记录寄存器、内存与栈帧变量，并将交互记录重新解析为时间线。
- 对照该时间线核查来自第 32、33、34 和 41 课的静态断言：参数寄存器、结构体字段偏移量、条件分支实际走过的边以及实际发生的调用。
- 在 `-O2` 构建上运行相同的计划，解读已解析但从未命中的断点，并说明它证明了什么、又没有证明什么。
- 保存并加载核心转储文件（core file），并指出栈样式的核心转储遗漏了哪些内容。
- 对照映射 gdb 与 lldb 的命令集，并将 `strace`、`ltrace`、`bpftrace`、`dtrace` 与 `rr` 归入各自所属的操作系统及其版本与许可证。
- 说明允许 lldb 调试你自己构建二进制文件的 macOS 代码签名事实，以及调试器拒绝附加的两个条件。

## 问题（The Problem）

第 41 课从 DWARF 读取了 `struct account`，并指出 `balance` 位于偏移 4。第 33 课构建了 `classify` 的控制流图，并指出当余额为负时第一个分支会进入 `return -1` 基本块。第 32 课指出前两个参数通过 `x0` 和 `x1` 传入。这些论断中的每一条都是从字节推导出来的，没有任何一条经过实际运行的观察。

接着，一个智能体读取同一个程序并报告“main 调用了 `bump`、`classify` 和 `sum_balances`”。符号表里确实列出了这三个函数，所以这句话看起来很稳妥。你在 `-O2` 下构建该程序，在每个函数上设置断点，然后运行它。进程打印出四行输出并退出，每个断点都报告 `hit count = 0`。

智能体对源码的判断并没有错，它错在没有针对被询问的那一份构建下结论。编译器内联了这三次调用，并将 `sum_balances(rows, 3)` 折叠为常量 315。对于这台机器上的这个二进制文件，唯一能确认这一点的方式就是在调试器下运行它并亲自观察。

本课构建一个负责执行这种观察的测试框架。它编译 `account.c`，读取反汇编清单，规划一次 lldb 会话，运行会话，并根据各次暂停所展示的事实为每条静态断言评级。评级有三种结果：`confirmed` 表示某次暂停证明该断言在本次运行中为真；`refuted` 表示某次暂停证明其为假；`not-observed` 表示没有任何暂停能够检验它，且记录会说明原因。第 35 课随后将每条判定保存为一条权威级别为 `controlled-replay` 的 `observed` 记录。

```figure
re-42-run-timeline
```

## 调试器即三项系统服务与一张表（A Debugger Is Three System Services and a Table）

调试器会对一个代码并不属于它自己的进程执行四件事：暂停进程、读写其寄存器、读写其内存，以及在进程再次暂停时得到通知。内核将这些能力分别作为系统服务提供，而不同操作系统的服务机制各不相同。

在 Linux 上，这项服务是 `ptrace(2)`。手册页说明它“为某进程（追踪器）提供了观察和控制另一进程执行的方式”。`PTRACE_TRACEME` 允许子进程声明将由父进程追踪自己，`PTRACE_ATTACH` 附加到一个无亲缘关系的进程，`PTRACE_PEEKDATA` 读取“被追踪进程内存中地址 addr 处的一个字”，`PTRACE_GETREGS` 读取寄存器，`PTRACE_SINGLESTEP` 执行单条指令。Yama 安全模块会限制附加权限：`/proc/sys/kernel/yama/ptrace_scope` 取默认值 1 时要求“目标进程必须是调用者的后代”，2 表示只有管理员可以附加，3 表示任何人都不得附加。

在 macOS 上，`ptrace` 是一个规模更小的接口。Apple 手册列出了 `PT_TRACE_ME`、`PT_ATTACHEXC`、`PT_STEP`、`PT_CONTINUE` 和 `PT_KILL`，并说明在使用 `PT_ATTACHEXC` 时“来自子进程的信号会作为 Mach 异常发送给父进程”。内存与寄存器读写完全不走 `ptrace`。lldb 的 `debugserver` 会调用 `task_for_pid()` 获取进程的 Mach 任务端口，然后调用 `task_set_exception_ports()` 以便让断点以异常消息的形式抵达。系统守护进程 `taskgated` 决定谁有权限调用 `task_for_pid`。

在本课保存的一份输出记录中，可以看到这一设计带来的代价。当前会话的 Shell 运行在 Seatbelt 沙箱之下。同一份在沙箱外能产生十一次暂停的计划，在沙箱内会输出如下结果：

```text
(lldb) run
error: process exited with status -1 (attach failed ((os/kern) invalid address))
```

进程被创建了出来，随后却无法被调试器接管。该错误反映的是调试器的权限边界，与程序本身无关。测试框架将其记录为一次启动失败，包含零次暂停且不产生任何判定。

“一张表”指的是断点表。调试器记住自己在哪个地址替换了哪条指令的字节，以便在继续执行时把原指令放回，同时统计每个位置的命中次数。`breakpoint list` 打印这张表，测试框架会在每次运行结束时读取它。

## 断点：替换一个字节或一个字（Breakpoints: One Byte or One Word Replaced）

软件断点是一条会让处理器陷入异常的指令，被覆盖写入到你想停下来的那条指令开头的字节上。在 x86-64 上，它是单字节操作码 `CC` 的 `INT3`，Intel 手册将其描述为“用于调用调试异常处理程序”。在 arm64 上，它是一条四字节指令 `BRK #imm16`，其异常“使用 EC 值 0x3C 将异常记录在 ESR_ELx 中”。Arm 手册补充说，首选返回地址就是 `BRK` 指令自身所在地址，这也是为什么暂停时报告的是被替换指令的地址，而不是下一条指令的地址。

lldb 可以按函数名、按文件与行号或按地址设置断点。按函数名设置时，它会跳过函数序言（prologue）：

```text
(lldb) breakpoint set -n bump
Breakpoint 1: where = account-O0`bump + 12 at account.c:13:19, address = 0x00000001000004bc
```

`bump + 12` 是第四条指令。它前面的三条是 `sub sp, sp, #0x10`、`str x0, [sp, #0x8]` 和 `str w1, [sp, #0x4]`，即 DWARF 行号表归因到函数起始行的栈帧建立代码。停在那里时，`x0` 和 `x1` 仍然保存着参数，因为序言只是把它们复制到了栈上。

按地址设置时，lldb 需要知道该地址属于哪个模块。在进程尚未启动前直接执行 `breakpoint set -a 0x100000504` 只是一个没有节信息支撑的加载地址，在最初的测试里，它在整个运行过程中都保持 `unresolved` 且 `hit count = 0`。测试框架使用的形式明确指定了模块：

```text
(lldb) breakpoint set -a 0x100000504 -s account-O0
Breakpoint 4: address = 0x0000000100000504
```

加上 `-s` 后，这个数字就是 `account-O0` 内部的文件地址，lldb 会加上加载滑动偏移（load slide），运行结束后该位置就会显示为 `resolved, hit count = 2`。第 33 课的反汇编清单给出的正是文件地址，因此这种形式将静态清单与动态暂停连接了起来。

### 手工解码分支指令（Decode the branch by hand）

`-O0` 下 `classify` 的第一条条件分支位于 `0x1000004f0`，指令字为 `36f800a8`，`llvm-objdump` 将其打印为 `tbz w8, #0x1f, 0x100000504`。按 Arm A64 的 `TBZ` 编码规则解码：

1. 第 31 位是 `b5`，即测试位号的高位，这里为 0。
2. 第 30 至 25 位是 `011011`，表示测试并分支指令组。第 24 位为 0，选择 `TBZ` 而非 `TBNZ`。
3. 第 23 至 19 位是 `b40`，即位号的低五位：`11111` = 31。结合 `b5` = 0，被测试的是第 31 位，也就是 32 位值的符号位。
4. 第 18 至 5 位是 `imm14`：`00000000000101` = 5。分支偏移为 `imm14 * 4` = 20 = `0x14`，因此跳转目标为 `0x1000004f0 + 0x14 = 0x100000504`。
5. 第 4 至 0 位是 `Rt`：`01000` = 8，因此寄存器为 `w8`。

`w8` 在前一条指令中被 `ldr w8, [x8, #0x4]` 加载，即偏移 4 处的 `a->balance`。`TBZ` 在该位为零时跳转。符号位清零时跳转成立，即 `balance >= 0`。源码写的是 `if (a->balance < 0) return -1;`，所以编译器反转了条件：跳转边跳过 `return -1` 基本块，而 `0x1000004f4` 处的顺序执行边（fall-through）进入该块。因此测试框架携带的静态断言是一条带谓词的边断言：当 `a->balance >= 0` 时走跳转边，否则走顺序边。第二条分支的提升方式相同：`subs w8, w8, #0xc8` 计算 `balance - 200`，而 `b.le 0x100000524` 在结果小于等于零（即 `balance <= 200`）时跳转。

## 观察点基于硬件且数量有限（Watchpoints Are Hardware and Few）

观察点（watchpoint）会在某块地址的内存被访问时暂停进程。它不能靠替换指令实现，因为任何位置的任何指令都可能访问该内存。因此处理器提供了一小组地址比较器。在 x86-64 上，它们是调试寄存器：`DR0` 到 `DR3` 保存“最多 4 个断点的地址”，而 `DR7` 启用每个断点并设置其触发条件（执行、写入或读写）及长度（1、2、4 或 8 字节）。在 arm64 上，对应的寄存器对是保存“用于观察点匹配的数据虚拟地址”的 `DBGWVR<n>_EL1` 和负责控制的 `DBGWCR<n>_EL1`，Arm 手册说明“一个实现可以包含 2 至 64 个观察点”。

lldb 会报告它实际获配的数量：

```text
(lldb) watchpoint set variable a->balance
Watchpoint created: Watchpoint 1: addr = 0x16fdfe00c size = 4 state = enabled type = m
(lldb) watchpoint list
Number of supported hardware watchpoints: 4
```

在这台机器上是 4 个。被监视的地址 `0x16fdfe00c` 就是 `x0 + 4`：`bump` 暂停时的结构体指针加上 DWARF 中 `balance` 的偏移量。`size = 4` 对应 `int`。`type = m` 表示修改（modify）。当槽位用尽时，lldb 会拒绝设置下一个观察点；此外，未对齐或大小非 2 的幂次的内存区域可能会占用两个槽位，因此实际可设置的观察点数量可能少于四个。

数据观察点在内存访问完成之后触发。Intel 手册指出“写内存的指令会在触发数据断点调试异常之前，先用新数据覆盖原数据”，因此 lldb 会在自身缓存中保留旧值，以便同时打印新旧两个值：

```text
Watchpoint 1 hit:
old value: 250
new value: 255
* thread #1, queue = 'com.apple.main-thread', stop reason = watchpoint 1
    frame #0: 0x00000001000004d0 account-O0`bump(a=0x000000016fdfe008, by=5) at account.c:14:12
```

暂停发生在 `0x1000004d0`，即 `0x1000004cc` 处 `str w8, [x9, #0x4]` 的下一条指令。解析输出前有一个细节值得了解：紧接在 `watchpoint set` 之后，lldb 会打印一次旧值为空而 `new value: 250` 的 `Watchpoint 1 hit:`。那是初始读取，测试框架会忽略没有旧值的命中。

## 单步、停止钩子与批处理模式（Stepping, Stop Hooks, and Batch Mode）

lldb 的命令语法是 `<noun> <verb> [-options] [arguments]`。单步动词包括 `thread step-in`（`s`）、`thread step-over`（`n`）、`thread step-inst`（`si`）、`thread step-inst-over`（`ni`）与 `thread step-out`（`finish`）。`thread until 12` 运行到指定行。`thread return <expr>` 带着返回值提前返回。本测试框架不做单步调试，而是在规划好的地址停下来，让停止钩子（stop hook）完成信息读取：

```text
target stop-hook add -o "register read x0 x1 pc" -o "memory read -s4 -fx -c24 $x0" -o "frame variable -P 1"
```

`-o` 可以重复使用，这些命令会在每次暂停时按顺序执行。`register read` 指定读取两个参数寄存器和程序计数器。`memory read -s4 -fx -c24 $x0` 从 `x0` 所指地址起以十六进制打印 24 个 4 字节字，即 96 字节、三行 `struct account`。`frame variable -P 1` 打印参数和局部变量并将指针展开一层，从而展示出 `a` 的五个字段。

批处理模式是 `lldb -b`。手册说明 `--batch` 会执行来自 `-s`、`-S`、`-o` 和 `-O` 的命令然后退出，并且如果某条命令“因信号或崩溃而停止，调试器会返回到交互提示符”。测试框架把执行计划写入文件并通过 `-s` 传入。有一项设置十分关键：`settings set interpreter.stop-command-source-on-error false`。没有它，进程退出后的第一条 `continue` 就会中止整个命令文件，`breakpoint list` 将永远无法运行。开启它之后，lldb 会打印 `error: Process must be launched.` 并继续往下执行。

输出格式的两个特点决定了应如何编写解析器。第一，钩子输出是在钩子运行时立即打印的，而包含 `frame #0` 行的 `Process N stopped` 信息块打印在它之后。因此解析器把寄存器、内存与变量行收集到一个待挂载区块中，并把它附着到随后遇到的下一条 `frame #0` 行上。程序计数器位于 `dyld` 的 `_dyld_start` 处的区块是程序正式运行前的入口暂停，没有任何 `frame #0` 会认领它。第二，带有 `--auto-continue` 的断点根本不会报告暂停，停止钩子也不会为它运行。测试框架的第一版曾使用自动继续，结果一条记录也没抓到。因此最终计划改用普通断点加上固定预算的 `continue` 命令。

## 来自反汇编清单的执行计划（The Plan Comes From the Listing）

`Plan.commands()` 根据将要运行二进制文件的 `llvm-objdump -d` 文本生成命令文件。对于 `account-O0`：

```text
breakpoint set -n bump
breakpoint set -n classify
breakpoint set -n sum_balances
breakpoint set -a 0x100000504 -s account-O0
breakpoint set -a 0x1000004f4 -s account-O0
breakpoint set -a 0x100000524 -s account-O0
breakpoint set -a 0x100000514 -s account-O0
target stop-hook add -o "register read x0 x1 pc" -o "memory read -s4 -fx -c24 $x0" -o "frame variable -P 1"
run
watchpoint set variable a->balance
watchpoint list
continue
...
breakpoint list
watchpoint list -v
```

三个按名称设置的断点是函数入口。四个按地址设置的断点是 `Listing.conditional_branches()` 在 `classify` 中找到的每条条件分支的跳转目标与顺序执行地址：`0x1000004f0` 处的 `tbz` 和 `0x100000510` 处的 `b.le`。观察点在第一次暂停时设置，计划预期该暂停位于 `bump`。后面跟着十六条 `continue` 命令，多于任何一次运行所需，多余的命令在进程退出后只会无害失败。这个预算并不是关于程序的先验知识，而是一个安全上限。

`claims_for()` 基于相同的输入构建断言列表：

| 编号 | 种类 | 断言 | 来源 |
|---|---|---|---|
| `arg-registers` | argument-register | 每次入口调用时，前几个参数分别通过 `x0` 和 `x1` 传入 | 第 32 课与 AAPCS64 |
| `field-offsets` | field-offset | `struct account` 为 32 字节，`kind` 在 0、`balance` 在 4、`code` 在 8、`rate` 在 16、`label` 在 24 | 第 41 课与 DWARF 转储 |
| `branch-1` | branch-taken | `0x1000004f0` 处的 `tbz` 在 `a->balance >= 0` 时跳转至 `0x100000504`，否则顺序执行至 `0x1000004f4` | 第 33 课边与第 34 课提升 |
| `branch-2` | branch-taken | `0x100000510` 处的 `b.le` 在 `a->balance <= 200` 时跳转至 `0x100000524`，否则顺序执行至 `0x100000514` | 第 33 课边与第 34 课提升 |
| `calls` | call-edge | `main` 调用 `bump` 一次、`classify` 三次、`sum_balances` 一次 | 源码文本与 `nm` |
| `store-once` | store | `bump` 向 `a->balance` 写入一次，新值为旧值加 `by` | 第 34 课伪代码 |
| `stride` | struct-stride | `list[i].balance` 位于 `list + 32*i + 4` | 第 41 课与 psABI 聚合规则 |
| `output` | behaviour | 程序打印 `class 0 1 -1` 与 `sum 315` | 源码算术逻辑 |

字段偏移量来自 `struct_layout()`，它从 dSYM 转储中读取带有 `DW_AT_byte_size (0x20)` 的 `DW_TAG_structure_type` 以及带各自 `DW_AT_data_member_location` 的五个 `DW_TAG_member` 条目。执行计划从不硬编码数字 4，而是读取它。

## -O0 下的运行：十一次暂停（The Run at -O0: Eleven Stops）

第一次暂停命中 `bump` 断点。钩子在暂停信息块之前打印了以下内容：

```text
      x0 = 0x000000016fdfe008
      x1 = 0x0000000000000005
      pc = 0x00000001000004bc  account-O0`bump + 12 at account.c:13:19
0x16fdfe008: 0x00000073 0x000000fa 0x00000009 0x00000000
0x16fdfe018: 0x00000000 0x3ff40000 0x00000719 0x00000001
0x16fdfe028: 0x0000006c 0xffffffd8 0x00000003 0x00000000
0x16fdfe038: 0x00000000 0x40000000 0x00000721 0x00000001
(account *) a = 0x000000016fdfe008 {
  kind = 's'
  balance = 250
  code = 9
  rate = 1.25
  label = 0x0000000100000719 "savings"
}
(int) by = 5
```

对照 DWARF 偏移量读取第一行的八个字：偏移 0 处的第 0 个字是 `0x73`（即 `'s'`，`kind` 字节，后跟三个填充字节）；偏移 4 处的第 1 个字是 `0xfa` = 250（`balance`）；偏移 8 处的第 2 个字是 `0x9`（`code`，低半字为 `short`，高半字为两字节填充）；偏移 12 处的第 3 个字是 8 字节对齐 `double` 前的填充；偏移 16 处的第 4 和第 5 个字是 `0x3ff4000000000000`，即 1.25 的 IEEE-754 编码；偏移 24 处的第 6 和第 7 个字是 `0x100000719`，即指向 `__TEXT` 段的 `label` 指针。再往后 32 字节的八个字以 `0x6c` = `'l'` 和 `0xffffffd8` = -40 开头，正是第三行 `loan`。每个数值都与 `frame variable` 一致，因此 `_check_layout()` 在此次暂停将 `field-offsets` 记为 `confirmed`，并在 `x0` 持有结构体指针的全部十一次暂停中重复这一确认。

`x0` 等于 `a` 且 `x1` 等于 `by`，因此 `arg-registers` 在此入口被确认。测试框架只比较已声明的参数。在 `classify` 的几次暂停中，`x1` 依然显示 `0x5`，那是 `bump` 留下的残余值，而 `classify` 只有一个参数，所以不会拿它作比较。未用于存放参数的寄存器只是噪声，第 32 课的断言并不涉及它。

第二次暂停来自观察点：旧值 250，新值 255，`by` = 5。整个运行期间仅命中一次，因此 `store-once` 获得确认。随后是 `classify` 的三次调用激活，每次包含一次入口暂停和一到两次边暂停：

| 暂停序号 | 地址 | 暂停原因 | 检验内容 |
|---|---|---|---|
| 2 | `0x1000004e8` | breakpoint 2.1 | 入口，`a->balance` = 100，`x0` = `a` |
| 3 | `0x100000504` | breakpoint 4.1 | `tbz` 跳转，100 >= 0，`branch-1` 确认 |
| 4 | `0x100000524` | breakpoint 6.1 | `b.le` 跳转，100 <= 200，`branch-2` 确认 |
| 5 | `0x1000004e8` | breakpoint 2.1 | 入口，`a->balance` = 255 |
| 6 | `0x100000504` | breakpoint 4.1 | `tbz` 跳转，255 >= 0 |
| 7 | `0x100000514` | breakpoint 7.1 | `b.le` 顺序执行，255 > 200 |
| 8 | `0x1000004e8` | breakpoint 2.1 | 入口，`a->balance` = -40 |
| 9 | `0x1000004f4` | breakpoint 5.1 | `tbz` 顺序执行，-40 < 0 |
| 10 | `0x100000544` | breakpoint 3.1 | `sum_balances` 入口，`x1` = 3 |

`_check_branches()` 将暂停分组为各次函数激活，在入口读取余额，并对每次边暂停计算提升后的谓词所预测的后继地址。五次边暂停全部一致：`branch-1` 确认三次，`branch-2` 确认两次。第 5 次暂停显示余额为 255，正是观察点捕获到被写入的值。整个运行属于同一个程序，各项证据环环相扣。

在第 10 次暂停时，钩子从 `list` 读取了 24 个字。`_check_stride()` 取出第 1、第 9 和第 17 个字，即偏移 4、36 和 68 处的值：100、255 和 -40。它将每个值与 `classify` 在同一地址看到的余额核对，求和得到 315，并将总和与程序打印的 `sum 315` 行比对。随后进程以状态码 0 退出，`breakpoint list` 显示三个函数名断点的命中计数为 1、3、1，四个边断点的命中计数为 2、1、1、1。全部八条断言最终均为 `confirmed`，背后共有 25 条证据记录，其中 23 条绑定到具体暂停，2 条绑定到已完成的运行。

## -O2 下的运行：零次暂停（The Run at -O2: Zero Stops）

同一份源码在 `-O2` 下变成了另一个程序。`main` 的 `llvm-objdump -d` 清单中有四条 `bl` 指令，全部指向 `printf`。原本的函数调用被替换成了 `mov w8, #-0x1`、`mov w8, #0x1`、通过 `xzr` 传零以及 `mov w8, #0x13b`（即 315）。编译器在编译期算出了所有结果。`nm` 中依然列出了 `_bump`、`_classify` 和 `_sum_balances`，因为它们是外部函数，必须保留非内联副本供其他目标文件调用。dSYM 中有四个函数的 `DW_TAG_subprogram` 条目，但 `DW_TAG_inlined_subroutine` 条目数为零，因此连调试信息都没有记录这次内联。

该构建的执行计划包含三个按名称设置的断点，没有边断点。`-O2` 下的 `classify` 只有六条指令：`ldr`、`cmp`、`cset`、`cmp`、`csinv`、`ret`，内部没有任何条件分支。`-O0` 清单中的边断言在这个二进制文件里没有对应地址，测试框架不会跨构建强行沿用。关于某条边的断言只属于拥有那条边的那份构建。

运行输出如下：

```text
(lldb) breakpoint set -n bump
Breakpoint 1: where = account-O2`bump at account.c:13:16, address = 0x0000000100000460
(lldb) run
sizeof 32 align 8
offsets 0 4 8 16 24
class 0 1 -1
sum 315
Process 48444 exited with status = 0 (0x00000000)
(lldb) watchpoint set variable a->balance
error: Command requires a process which is currently stopped.
(lldb) breakpoint list
1: name = 'bump', locations = 1, resolved = 1, hit count = 0
```

每个断点都成功解析。地址存在，符号存在，lldb 也在那里写入了 `BRK` 指令。命中计数为零的原因是取指流程从未到达过那些地址。各条断言的判定如下：

| 断言 | 判定 | 记录 |
|---|---|---|
| `calls` | refuted | 完整运行并以状态 0 退出后，入口暂停次数为 bump 0、classify 0、sum_balances 0 |
| `output` | confirmed | 输出的四行内容与退出状态 0 |
| `arg-registers` | not-observed | 没有任何暂停检验它，命中计数全为 0 |
| `field-offsets` | not-observed | 没有任何暂停检验它 |
| `store-once` | not-observed | 未在 bump 暂停，因此从未设置观察点 |
| `stride` | not-observed | 未在 sum_balances 暂停 |

必须精确表述证伪的含义。原断言声称“在这个程序中 `main` 调用了这三个函数”。对于这份构建和这次运行而言它没有调用，而且测试框架专门确认了运行已完整结束——如果在退出前就统计到零命中，那只能说明运行尚未走到调用点。原断言并未声称这些函数是死代码，这次运行也没有证明它们是死代码：它们依然被导出，其他目标文件完全可以调用它们。另外四条断言既没有被确认也没有被证伪。在该构建中结构体的 `balance` 依然位于偏移 4，`-O2` 的 DWARF 也证明了这一点，但本次运行中没有任何暂停去读取内存来展示它。`not-observed` 保留了这一区分，第 35 课也会让该未知项保持开放，直到某次运行真正观察到它为止。

## 核心转储（Core Dumps）

核心转储文件（core file）是将进程的内存与寄存器写入磁盘的结果，使调试器能够在程序结束后读取已停止程序的状态。Apple 的 `core(5)` 手册说明：“少数导致进程异常终止的信号还会将进程的内存中状态记录写入磁盘”，保存为 `/cores/core.pid`，“前提是终止的进程对该目录拥有写权限且该目录存在”。在这台机器上，`sysctl` 报告 `kern.coredump: 1` 与 `kern.corefile: /cores/core.%P`，`/cores` 目录存在且权限为 `drwxrwxr-t root admin`，而 Shell 的 `ulimit -c` 为 0。在用 `ulimit -c unlimited`（或系统级 `launchctl limit core unlimited`）提高限制之前，内核不会写出任何核心文件。

lldb 可以按需直接生成核心转储而无需等待崩溃。在 `bump` 断点处执行：

```text
(lldb) process save-core --style stack account-O0-stack.core
Saving 49152 bytes of data for memory region at 0x16fdf4000

Modified-memory or stack-memory only corefile created.  This corefile may 
not show library/framework/app binaries on a different system, or when 
those binaries have been updated/modified. Copies are not included
in this corefile.  Use --style full to include all process memory.
```

生成的文件大小为 53,248 字节。加载它时需要把原二进制文件放在旁边：

```text
(lldb) target create "./account-O0" --core "account-O0-stack.core"
(lldb) bt
* thread #1, stop reason = ESR_EC_BRK_AARCH64 (fault address: 0x0)
  * frame #0: 0x00000001000004bc account-O0`bump(a=0x000000016fdfe008, by=5) at account.c:13:19
    frame #1: 0x0000000100000640 account-O0`main at account.c:40:5
    frame #2: 0x000000019a949d54 dyld`start + 7184
(lldb) frame variable *a
(account) *a = (kind = 's', balance = 250, code = 9, rate = 1.25, label = "")
(lldb) frame variable a->label
(const char *) a->label = 0x0000000100000719 ""
```

调用栈回溯与整数字段完好无损，因为它们位于核心转储所保存的栈内存中。`label` 打印为空字符串，但指针值完好。指针 `0x100000719` 是正确的，它指向的字节是可执行文件 `__TEXT` 段中的字面量 `"savings"`，而栈样式的核心转储不包含该段。指针本身是观察到的事实，字符串内容则不可用，lldb 不会凭空编造它。`--style full` 会包含所有进程内存；在研究机器上，这个 34 KB 程序的完整核心转储达到了 2.1 GB，因为进程映射了系统共享缓存。暂停原因显示 `ESR_EC_BRK_AARCH64`：核心转储记录了断点触发的 `BRK` 异常。

在 Linux 上，内核根据 `/proc/sys/kernel/core_pattern` 写出核心转储，该模板中 `%p` 表示 PID、`%e` 表示命令名、`%s` 表示信号、`%t` 表示时间，若以 `|` 开头则将转储通过管道传给外部程序。基于 systemd 的发行版用这条管道连接 `systemd-coredump`，并由 `coredumpctl list`、`info`、`dump` 和 `debug` 检索存储的结果。`gdb prog core` 与 `lldb -c core prog` 都能打开生成的文件。

## gdb 与 lldb 并排对照（gdb and lldb Side by Side）

两个调试器用不同的指令词完成相同的任务。测试框架中的 `COMMAND_MAP` 包含 35 行映射，可通过 `python3 code/main.py commands` 打印。本课用到的命令如下：

| 任务 | gdb | lldb | lldb 别名 |
|---|---|---|---|
| 在函数处断下 | `break bump` | `breakpoint set -n bump` | `b bump` |
| 在某模块的地址处断下 | `break *0x1000004f0` | `breakpoint set -a 0x1000004f0 -s account-O0` | |
| 每次暂停时运行命令 | `define hook-stop` ... `end` | `target stop-hook add -o '...'` | |
| 列出断点及其命中计数 | `info breakpoints` | `breakpoint list` | `br l` |
| 监视变量写入 | `watch a->balance` | `watchpoint set variable a->balance` | `wa s v a->balance` |
| 列出观察点 | `info watchpoints` | `watchpoint list -v` | `wa l -v` |
| 读取单个寄存器 | `p $x0` | `register read x0` | |
| 按字读取内存 | `x/8xw 0x16fdfe008` | `memory read -s4 -fx -c8 0x16fdfe008` | `x -s4 -fx -c8 0x16fdfe008` |
| 显示参数 | `info args` | `frame variable --no-locals` | |
| 单步执行一条指令 | `stepi` | `thread step-inst` | `si` |
| 运行直至函数返回 | `finish` | `thread step-out` | `finish` |
| 写出核心转储文件 | `gcore core` | `process save-core --style stack core` | |
| 打开核心转储文件 | `gdb account-O0 core` | `lldb -c core account-O0` | |

lldb 的 `p` 是 `dwim-print` 的别名，它对普通变量走 `frame variable` 路径，对其他表达式则回退到 `expression`。`v` 则是 `frame variable`。在测试框架中应优先使用 `frame variable`：它只读取 DWARF 位置信息，绝不在被调试进程中执行代码。

截至 2026-10-14 的版本与许可证情况：lldb 沿用 LLVM 版本号，当前 llvm.org 发布版为 2026-10-06 的 LLVM 23.1.3，采用带 LLVM 例外条款的 Apache License 2.0；Homebrew 将其作为独立公式 `lldb` 分发。本机上的 Command Line Tools 自带 `lldb-1703.0.236.21`（Apple 自有编号），内嵌 Python 3.9.6，且 Apple 的 lldb 已预先签名可用于调试。GDB 18.1 于 2026-09-25 发布，采用 GPL-3.0-or-later，其发行说明列出了 Windows、`.gdb_index`、AArch64 `FPMR` 与 Python `gdb.Corefile` 的变更，但没有 Darwin 条目。截至 18.1 版本，GDB 仍不支持原生调试 Apple silicon 进程：一组包含 15 个补丁的“Initial AArch64-Darwin support”系列曾于 2025 年 10 月提交，2026 年 2 月有维护者列出了先解决版权转让与 BFD 补丁再合入的路径。Homebrew 的 `gdb` 公式虽然提供 arm64 bottle，但其构建使用了伪造的 `--target=x86_64-apple-darwin20`，新增该 bottle 的 PR 明确写道“无法通过 GDB 调试 aarch64-darwin 二进制文件”。此外，任何非 Apple 的调试器在 macOS 上都需要自签名证书和 `com.apple.security.cs.debugger` 授权，否则 `task_for_pid` 会以“(os/kern) failure (0x5)”失败。在本课程中，gdb 属于 Linux 环境——Debian 稳定版为 arm64 提供 gdb 16.3，且 `rr` 也运行在那里。

## 追踪：程序向内核请求了什么（Tracing: What the Program Asked the Kernel For）

调试器展示程序在暂停时的状态；追踪器（tracer）则在不长时间暂停程序的前提下记录其对系统产生的影响。相关工具因操作系统而异。

| 工具 | 操作系统 | 版本 | 许可证 | 记录内容 |
|---|---|---|---|---|
| `strace` | Linux | 7.2，2026-08-18 | LGPL-2.1-or-later | 系统调用及其参数与返回值 |
| `ltrace` | Linux | 0.7.3 为最后压缩包，Debian 收录 git 快照 | GPL-2.0 | 动态库调用 |
| `bpftrace` | Linux | v0.27.0，2026-09-10 | Apache-2.0 | 通过 eBPF 挂载的内核与用户态探针 |
| `dtrace` 与 `dtruss` | macOS | macOS 26.2 中的 `Sun D 1.19` | CDDL，源自 Sun OpenSolaris | D 探针；`dtruss` 打印系统调用 |

`dtruss` 手册指出“由于底层使用 DTrace，只有具备 root 权限的用户才能运行此命令”。Apple 的 `dtrace(1)` 补充说明“在默认系统完整性保护（SIP）设置下，不允许 D 程序访问内核地址值或内核内存内容”，且 SIP 下不允许执行破坏性操作。本课没有在这台机器上运行 `sudo dtruss ./account-O0`，因为测试框架在无 root 权限下运行，本课也将其记录为未验证项。追踪与调试框架回答的是不同的问题：“这次运行是否为每行 `printf` 发起了一次 `write`”是追踪问题，“`x1` 在 `bump` 处是否等于 5”是调试器问题。两者都是针对单次运行的。

## 录制与回放（Record and Replay）

`rr` 只录制一次运行，随后即可在 gdb 下确定性地反复回放，并支持反向执行：在你关心的值上设置观察点，执行 `reverse-cont` 就能倒退回写入它的那条指令。该项目将其核心能力描述为“将故障录制一次，然后随心所欲地确定性调试这份录制文件无数次”。当前发布版是 2025-02-13 的 5.9.0，采用 MIT 许可证并含一段 BSD-2-Clause 代码。它仅支持 Linux，并且需要硬件性能计数器来统计分支，因此可在 Intel Nehalem 及更新处理器、特定 AMD Zen 核心以及 Linux 下的“特定 AArch64 微架构（例如 ARM Neoverse N1 或 Apple Silicon M 系列）”上运行。在虚拟机内部，性能计数器必须被虚拟化，而项目维基明确写着“Mac 上的任何其他虚拟化方案也不支持”，因此本机上的 Docker 和 Colima 均无法运行它。Pernosco 是建立在 rr 录制之上的商业调试服务。

gdb 本身自带一套软件录制器。`record full` 记录“进程执行的日志”，默认上限为 200,000 条指令；`record btrace` 利用 Intel 分支追踪且“不记录数据”。两者在 lldb 中均不可用。在这台 macOS 机器上，测试框架保存的交互记录就是录制物：相同的计划作用在相同的二进制文件上，会以完全相同的顺序产生相同的暂停，夹具测试正将该顺序固定下来。

## 单次运行能证明什么（What One Run Proves）

单次运行只证明一个输入在某一份构建上的表现。C 标准将未定义行为定义为“使用不可移植或错误的程序构造或错误数据时产生的行为，本标准对此不施加任何要求”，因此发生有符号 `int` 溢出的程序在 `-O0` 和 `-O2` 下完全可能合法地打印出不同结果。第 36 课在 `percent_change` 的溢出测试单元中遇到过这种情况。UBSan 能把这个问题转化为一次暂停：`-fsanitize=signed-integer-overflow -fsanitize-trap=undefined` 会让溢出“执行一条陷阱指令”，从而带着明确原因落入 lldb 暂停中。

经过优化的代码还会移动你想监视的数据。GDB 手册说明“优化器已经重排了你的代码；调试器展示给你的是实际存在的内容”，并且被优化消除的变量是“GDB 永远看不到的”。GDB 会将此类值打印为 `<optimized out>`，其源码将其与 `<unavailable>` 区分开来：optimized out 表示“在程序中实际不存在”，而 unavailable 表示“在程序中（机器层面）存在，但 GDB 没有办法访问到它”。当程序计数器位于变量 DWARF 位置列表的所有范围之外时，lldb 会打印 `<variable not available>`。对位于寄存器中的局部变量设置观察点永远不会触发，因为寄存器不是内存。上文的 `-O2` 运行展示了极端情况：整个函数都被折叠消失了，一个从未成功设置的观察点保持沉默什么也证明不了。

因此测试框架只写三种判定记录，绝不写第四种：某次暂停检验了断言并吻合，记为 `confirmed`；某次暂停检验了断言并冲突，记为 `refuted`；没有任何暂停能够检验的断言，记为 `not-observed` 并附带原因，断点命中计数也是原因的一部分。第 35 课的账本将前两种作为权威级别为 `controlled-replay` 的 `observed` 记录接收，而将第三种保留为开放的未知项。

## 在 macOS 上只调试你自己的构建（Debugging Only Your Own Builds on macOS）

在 Apple silicon 上，链接器会为你自动签名。Apple 的 `ld(1)` 手册针对 `-adhoc_codesign` 写明：“Apple Silicon 二进制文件的默认行为是进行临时（ad-hoc）代码签名。”在夹具文件上执行 `codesign -dvvv account-O0` 会打印：

```text
Format=Mach-O thin (arm64)
CodeDirectory v=20400 size=387 flags=0x20002(adhoc,linker-signed) hashes=9+0 location=embedded
Signature=adhoc
TeamIdentifier=not set
```

`0x20002` 是 `CS_ADHOC`（`0x2`）加上 `CS_LINKER_SIGNED`（`0x20000`），即 Apple 代码签名头文件中的“由链接器自动签名”。执行 `codesign -d --entitlements -` 在可执行文件名之后不会打印任何内容：该二进制文件没有任何授权（entitlements）。尽管 `DevToolsSecurity -status` 报告“Developer mode is currently disabled”且系统完整性保护（SIP）已启用，lldb 依然成功启动了它、命中了所有断点、设置了硬件观察点并写出了核心转储。

有两项授权分别控制“谁能调试谁”，它们各自站在对立的两端。`com.apple.security.cs.debugger` 用于调试器：“一个布尔值，指示该应用是否为调试器并可附加到其他进程或获取任务端口”。Apple 的 `debugserver` 携带了其私有形式，对 Command Line Tools 中的副本运行 `codesign -d --entitlements -` 会列出 `com.apple.private.cs.debugger`、`com.apple.private.set-exception-port`、`com.apple.private.thread-set-state` 和 `com.apple.private.logging.diagnostic`。`com.apple.security.get-task-allow` 则用于被调试目标。Xcode 会将其注入调试构建并在导出时剥离，公证（notarization）则会拒绝仍带有该项的二进制文件。Apple 工程师明确陈述了拒绝附加的规则：当目标启用了强化运行时（hardened runtime）且没有 `get-task-allow` 时，获取任务端口将被拒绝。普通的 `clang` 构建既未启用强化运行时，也不满足上述拒绝条件。如果你曾用 `codesign --options runtime` 签名过夹具，在调试前请先用 `codesign -s - -f --entitlements get-task-allow.plist` 重新签名。

最后补充三条实务事实。第一，在一次登录会话中首次调试时，你可能会看到“Developer Tools Access needs to take control of another process for debugging to continue”弹窗；对 `admin` 或 `_developer` 组成员执行 `sudo DevToolsSecurity -enable` 可省去后续的额外密码提示。第二，调试你自己的代码不需要关闭 SIP。Apple 指出“你不需要禁用 SIP 即可从 Xcode 运行和调试应用”，SIP 中唯一触及调试的组件只有通过 `csrutil enable --without debug` 放宽的那部分，而那针对的是他人拥有的进程。第三，本会话中的 Seatbelt 沙箱完全屏蔽了 `task_for_pid`，夹具 `sandbox-O0.lldb.txt` 展示了其结果。无法启动运行属于环境事实，测试框架会如实将其报告为一则环境事实。

本课的所有内容仅适用于你自己编译的程序。只有在进程所有者明确允许的前提下，同样的命令才能附加到另一个进程，本课不会教授任何绕过该机制的方法。

## 动手实现（Build It）

运行演示：

```bash
cd phases/13-tools-and-protocols/42-dynamic-analysis-of-your-own-program
python3 code/main.py
npx tsx code/main.ts
```

输出是一份基于已保存交互记录的 JSON 报告。针对每个构建，它列出了断点的解析状态与命中计数、硬件观察点数量、每次暂停的寄存器与参数、退出状态、程序标准输出、lldb 打印的错误，以及每条断言的判定与背后的证据记录。报告还补充了核心转储往返检查、Python API 结果、沙箱失败记录以及本机缺失的外部工具列表。

预期输出结构如下：

```json
{
  "program": "account.c",
  "variants": {
    "O0": {
      "binary": "account-O0",
      "breakpoints": {"1": {"spec": "name=bump", "address": "0x1000004bc", "resolved": true, "hits": 1}, "...": "..."},
      "hardwareWatchpoints": 4,
      "watchpoints": {"1": {"address": "0x16fdfe00c", "size": 4, "type": "m", "hits": [[250, 255]], "hitCount": 1}},
      "stops": [{"index": 0, "pc": "0x1000004bc", "function": "bump", "kind": "entry", "registers": {"x0": "0x16fdfe008", "x1": "0x5"}, "...": "..."}],
      "exitStatus": 0,
      "claims": [{"id": "arg-registers", "verdict": "confirmed", "confirmed": 5, "refuted": 0, "not-observed": 0, "...": "..."}],
      "evidence": [{"claim": "arg-registers", "verdict": "confirmed", "stop": 0, "observation": "bump: x0 = 0x16fdfe008 and a = 0x000000016fdfe008, x1 = 0x5 and by = 5"}]
    },
    "O2": {"stops": [], "claims": [{"id": "calls", "verdict": "refuted", "...": "..."}], "...": "..."}
  },
  "core": {"savedAt": {"function": "bump", "pc": "0x1000004bc"}, "labelString": "", "...": "..."},
  "types": {"python": "3.9.6", "size": 32, "...": "..."},
  "sandbox": {"stops": 0, "errors": ["process exited with status -1 (attach failed ((os/kern) invalid address))"]},
  "absentTools": ["bpftrace", "gdb", "llvm-objdump", "ltrace", "rr", "strace"]
}
```

按以下顺序阅读 `code/main.py`：

1. `Listing` 将 `llvm-objdump -d` 文本解析为函数与指令，`Function.conditional_branches()` 找出分支及其目标和顺序执行地址。
2. `struct_layout()` 从 `llvm-dwarfdump` 文本读取结构体与成员条目。
3. `lift_condition()` 将单条条件分支转化为谓词，即针对 `tbz`、`cbz` 与比较分支形式的第 34 课步骤。
4. `Plan.commands()` 根据清单写出 lldb 命令文件，`Plan.lldb_command()` 构造批处理调用命令。
5. `parse_transcript()` 按顺序遍历输出并构建包含寄存器、内存、变量与观察点值的 `Stop` 记录，外加断点表与退出状态。
6. `claims_for()` 声明八条断言，`evaluate()` 使用各 `_check_*` 函数逐次暂停进行评级。
7. `rollup()` 将记录归并成每条断言一个最终判定，其中 refuted 优先于 confirmed。
8. `capture()` 与 `capture_extras()` 用来生成夹具文件，而当 `clang` 与 `lldb` 可运行时，`live()` 会在全新构建上重跑整个闭环。

另外还提供四条子命令：`python3 code/main.py plan O0` 打印某构建的命令文件；`python3 code/main.py commands` 打印 gdb 与 lldb 对照表；`python3 code/main.py tools` 报告 `PATH` 上存在哪些外部工具；`python3 code/main.py live O0` 将 `account.c` 编译到临时目录、从新鲜生成的清单规划断点、运行 lldb 并根据该次运行为断言评级。在沙箱内部，它会报告 lldb 无法启动进程及具体错误，并以退出码 1 结束。

## 实际应用（Use It）

按以下顺序在你自己的程序上使用该测试框架：

1. 使用 `-g` 和你将要发布的优化级别构建程序。将二进制文件、其 dSYM 或 DWARF 以及 `llvm-objdump -d` 文本保存在一起。
2. 在运行前写好断言。每条断言都应指明函数、寄存器或地址或偏移量、预期值或边，以及它来自哪一课或哪份文档。看到暂停结果后才补写的断言只是在描述暂停，没有检验任何东西。
3. 从清单生成计划并通读一遍。其中的每个地址都必须能追溯到清单中的某一行。如果某个断点找不到对应行，删掉它。
4. 在批处理模式下运行一次，并连同头部里的命令行与调试器版本一并保存交互记录。交互记录就是原始证据，判定是从中推导出来的，任何人都应能据此重新推导一遍。
5. 进行评级。在查看确认项之前，先阅读每一条 `not-observed` 记录及其原因。这些原因会告诉你哪些断言需要另一个输入、另一份构建或另一个断点。
6. 用同一批断言运行优化后的构建。遇到编译器内联时，预期会出现已解析但命中为零的断点，并让这些断言保持开放。
7. 将已确认与已证伪的记录作为权威级别为 `controlled-replay` 的 `observed` 记录送入第 35 课账本，每次暂停一条记录。将未观察到的断言连同断点命中计数一并保留为未知项。

## 交互实验（Interactive Lab）

### 实验 A：手工解读一次暂停（Lab A: read a stop by hand）

在 `code` 目录中启动 Python：

```bash
cd phases/13-tools-and-protocols/42-dynamic-analysis-of-your-own-program/code
python3 -q
```

运行以下代码：

```python
from main import *
t = load_transcript("session-O0.lldb.txt")
s = t.stops[0]
hex(s.pc), s.function, s.reason, s.registers
[hex(w) for w in s.memory[:8]]
s.struct_pointer().fields
```

运行第二行前，先写下你预期哪个字保存 250、哪两个字保存 1.25。然后运行 `struct.unpack("<d", struct.pack("<II", s.memory[4], s.memory[5]))` 并比对结果。接着查看 `t.stops[1].watch_hit` 与 `t.stops[1].pc`，并在 `account-O0.objdump.txt` 中找到该地址：它正好位于存储指令之后。

### 实验 B：分支及其后继（Lab B: the branch and its successor）

```python
plan = make_plan("O0")
plan.branches()
classify = plan.listing.function("classify")
[lift_condition(classify, b, "a->balance")[0] for b in plan.branches()]
[(hex(s.pc), s.struct_pointer().field_int("balance")) for s in t.stops_in("classify")]
```

将每次边暂停匹配到对应的入口暂停，并在查看证据前自行判断谓词预测的后继地址。随后运行 `[e.to_dict() for e in evaluate(plan, t, struct_layout(open("fixtures/account-O0.dwarfdump.txt").read(), "account")) if e.claim.startswith("branch")]` 并核对。

### 实验 C：从未停下来的运行（Lab C: the run that never stopped）

```python
o2 = load_transcript("session-O2.lldb.txt")
len(o2.stops), o2.exit_status, o2.hits()
o2.errors[:3]
make_plan("O2").branches()
rollup(evaluate(make_plan("O2"), o2, struct_layout(open("fixtures/account-O2.dwarfdump.txt").read(), "account")))
```

用自己的话解释每一条 `not-observed`，然后打开 `account-O2.objdump.txt`，在 `main` 中找出替换掉函数调用的那四个常量。接着用 `count_tags()` 统计 `account-O2.dwarfdump.txt` 中 `DW_TAG_inlined_subroutine` 的数量。

### 实验 D：破坏证据（Lab D: break the evidence）

```python
text = open("fixtures/session-O0.lldb.txt").read().replace("x1 = 0x0000000000000005", "x1 = 0x0000000000000006", 1)
broken = parse_transcript(text)
[e.to_dict() for e in evaluate(plan, broken, struct_layout(open("fixtures/account-O0.dwarfdump.txt").read(), "account")) if e.claim == "arg-registers"][:2]
```

只篡改一个寄存器的值，第一条 `arg-registers` 记录就会变成 `refuted`，连同整体归并判定一起变为证伪，而其余四条入口记录仍保持 `confirmed`。随后删掉观察点暂停前的 `old value: 250` 行，观察 `store-once` 跌落为 `not-observed`。一个无法被测出失败的评分器根本没有在评分。

如果你的 Shell 中 lldb 可以启动进程，最后运行 `python3 main.py live O0` 和 `python3 main.py live O2`。栈地址会与夹具不同，但判定结果应当完全一致。

## 实践实验（Practice Lab）

为测试框架扩展一条关于 `sum_balances` 中循环的断言。

要求：

- 用 `conditional_branches()` 在 `-O0` 清单中找到 `sum_balances` 的循环回边，并在循环头部添加断点。
- 添加一条断言：当 `count` = 3 时循环头执行 `count + 1` 次（即第 33 课的回边迭代次数加上退出测试那一次）。
- 扩展停止钩子或计划，使钩子在每次停在循环头时读取循环计数器的栈槽位，并编写一个 `_check_loop()` 来记录计数器值序列。
- 在能够启动 lldb 的机器上用 `python3 main.py capture O0` 重新采集交互记录，并重跑测试套件。在提交的命令文件更新匹配新计划之前，计划测试会失败——这正是该测试的意义所在。
- 添加一个测试：修改交互记录中的一个计数器值，并断言该项判定变为 `refuted`。

完成标准是：报告按顺序展示循环头暂停及其计数器值，且 `-O2` 运行将该新断言保持为 `not-observed`，原因是循环已被向量化或折叠消除。

## 课程交付物（Lesson Artifact）

本课包含 `outputs/skill-dynamic-analysis-of-your-own-program.md`。用它将你自己构建的程序、其反汇编清单以及一组静态断言转化为一份已保存的调试器交互记录和逐条断言的判定，附带产出每条判定的暂停记录以及每条保持 not-observed 断言的原因。它适用于 Claude、Cursor、Codex、OpenClaw、Hermes 或任何读取 SKILL.md 的智能体。

## 验证方法（Verify It）

运行演示与确定性测试套件：

```bash
cd phases/13-tools-and-protocols/42-dynamic-analysis-of-your-own-program
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover -s code/tests -v
```

测试套件无需 lldb 即可运行，它会读取预先采集并保存在 `code/fixtures/` 中的交互记录。验证应当证明：

- 清单解析器能找出四个函数及其地址范围，以及 `-O0` 下 `classify` 的两条带目标与顺序地址的条件分支
- `tbz w8, #0x1f` 提升为 `a->balance >= 0`，而 `subs` 加 `b.le` 提升为 `a->balance <= 200`
- `-O0` 下的 `main` 调用 `bump`、`classify` 三次及 `sum_balances`，而 `-O2` 下的 `main` 只调用 `printf`
- x86-64 的 `j<cc>` 助记符为条件分支，而 `jmp` 与 `callq` 不是
- DWARF 转储给出了 32 字节结构体，其成员位于 0、4、8、16 和 24
- `-O2` 的 DWARF 包含四个子程序与零个内联子例程条目，且 `nm` 仍列出那三个函数
- 生成的计划与两个构建已提交的命令文件一致，且交互记录头部记载了运行它的 lldb 命令
- `-O0` 交互记录包含在预期函数中的十一次暂停、退出状态 0 与四行程序输出
- 钩子输出附着到紧随其后的暂停上，且包含 `x1` = 5、从 `x0` 起始的内存以及标签字符串
- 断点表携带解析状态与命中计数 1, 3, 1, 2, 1, 1, 1
- 观察点位于 `x0 + 4`、类型为 modify、宽 4 字节，命中一次且旧值 250、新值 255，并报告支持四个硬件槽位
- `-O2` 交互记录包含零次暂停、三个已解析但零命中的断点、无观察点，且每条未使用的 `continue` 产生一条错误
- 沙箱化启动在任何暂停发生前即因 attach 错误而失败
- 核心转储往返保留了调用栈回溯与 `balance` = 250，丢失了 `label` 背后的字符串
- Python API 无需启动进程即可读取五个字段、大小 32 以及函数地址范围
- 手工编写的 x86-64 交互记录可正确解析出 `rdi`、`rsi` 与 `rip`
- `-O0` 下全部断言均获确认，对应记录数分别为 5、11、3、2、1、1、1、1
- 分支证据指明了数值、条件与边
- 字段偏移证据通过 DWARF 布局解码了内存字
- 存储与步幅证据携带了新旧值以及三行账户余额
- `-O2` 运行证伪了调用边断言，并使其余断言保持为未观察到
- 篡改的寄存器值会被证伪，删除观察点命中会变成未观察到，且归并时证伪优先
- 命令映射表每一行都包含 gdb 与 lldb 两种形式，硬件表列出了四个 x86 调试寄存器
- 演示会在缺少外部工具时列出它们而非报错失败，且实时模式会按名称报告缺失的工具
- 交互图表数据源自两次会话，且站点模块嵌入了完全相同的数据

## 生产环境故障模式（Production Failure Modes）

| 故障 | 弱报告的说法 | 测试框架必须证明的事实 |
|---|---|---|
| 已解析断点零命中 | “函数会运行”或“函数是死代码” | 带退出状态与命中计数的完整运行，且只对调用边给出 `refuted` 判定 |
| 在错误的暂停读取寄存器 | “`classify` 内部 `x1` = 5” | 仅在入口暂停处比较已声明的参数 |
| 无偏移量地读取结构体 | 一列十六进制字 | 每个字映射到 `DW_AT_data_member_location` 并与 `frame variable` 比对 |
| 仅凭助记符给分支评级 | “`tbz` 表示负数时跳转” | 来自指令编码的提升谓词，以及在后继地址处的暂停 |
| 对寄存器驻留变量设观察点 | “没有发生写入” | 观察点确实设在了内存地址上并命中，否则记录为 `not-observed` |
| 带自动继续的断点 | 一份没有暂停的干净记录 | 普通断点、停止钩子与有限的 continue 预算 |
| 未指定模块的地址断点 | `unresolved, hit count = 0` | 使用 `-s MODULE` 使清单地址解析为加载地址 |
| 首条命令出错导致批处理中止 | 末尾没有 `breakpoint list` | 设置 `interpreter.stop-command-source-on-error false` |
| 把栈样式核心转储当完整内存 | 把 `label = ""` 报作程序真实值 | 核心转储样式、指针值以及它指向的内存段 |
| 沙箱化的 Shell | “lldb 坏了” | 将 `attach failed ((os/kern) invalid address)` 记录为环境事实 |
| 无 `get-task-allow` 的强化目标 | “macOS 禁止调试” | Apple 规则中的两个条件，以及重新签名你自己的二进制文件 |
| 评级后丢弃交互记录 | 没有原始出处的判定 | 保留交互记录文件、其命令行以及调试器版本 |

## 操作准则（Operational Rule）

根据反汇编清单规划暂停点，在批处理模式下运行一次，保留完整交互记录，并在每个能检验断言的暂停点逐一评级静态断言。仅在存在暂停支撑时写出 confirmed 或 refuted，写出 not-observed 时附带命中计数与原因，绝不让“断点已解析”冒充“代码已运行”。只调试你自己构建的程序。

## 延伸阅读（Further Reading）

- [LLDB 教程：命令语法、断点、观察点与停止钩子](https://lldb.llvm.org/use/tutorial.html)
- [lldb(1) 手册页：--batch、--one-line、--source、--core](https://lldb.llvm.org/man/lldb.html)
- [GDB 到 LLDB 命令对照表](https://lldb.llvm.org/use/map.html)
- [LLDB Python 参考：SBTarget、SBFrame、SBValue 与嵌入式解释器](https://lldb.llvm.org/use/python-reference.html)
- [LLDB 注意事项：lldb 链接的 Python 构建](https://lldb.llvm.org/resources/caveats.html)
- [LLVM 23.1.3 发布说明](https://github.com/llvm/llvm-project/releases/tag/llvmorg-23.1.3)
- [GDB 18.1 发布公告，2026-09-25](https://sourceware.org/pipermail/gdb-announce/2026/000150.html)
- [GDB 手册：进程录制与回放（Process Record and Replay）](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Process-Record-and-Replay.html)
- [GDB 手册：调试优化后的代码（Debugging Optimized Code）](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Optimized-Code.html)
- [GDB 维基：Darwin 上的权限与调试器代码签名](https://sourceware.org/gdb/wiki/PermissionsDarwin)
- [gdb-patches：AArch64-Darwin 初始支持补丁系列，2025 年 10 月](https://sourceware.org/pipermail/gdb-patches/2025-October/222196.html)
- [Homebrew gdb 公式新增 arm64 bottle 的拉取请求](https://github.com/Homebrew/homebrew-core/pull/209753)
- [ptrace(2)，Linux 手册页](https://man7.org/linux/man-pages/man2/ptrace.2.html)
- [lldb debugserver MachTask.mm：task_for_pid 与 task_set_exception_ports](https://github.com/llvm/llvm-project/blob/main/lldb/tools/debugserver/source/MacOSX/MachTask.mm)
- [Intel SDM 第 2 卷：INT n、INTO、INT3、INT1](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- [Intel SDM 第 3 卷：调试寄存器 DR0 至 DR7（调试、分支剖析、TSC 与资源监控特性）](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- [Arm A64 指令集：BRK（断点指令）](https://developer.arm.com/documentation/ddi0602/latest/Base-Instructions/BRK--Breakpoint-instruction-)
- [Arm A64 指令集：TBZ（测试位并在为零时分支）](https://developer.arm.com/documentation/ddi0602/latest/Base-Instructions/TBZ--Test-bit-and-branch-if-zero-)
- [Arm 架构参考手册，D2.9 观察点异常](https://developer.arm.com/documentation/ddi0487/latest/)
- [Apple ld(1)：-adhoc_codesign](https://keith.github.io/xcode-man-pages/ld.1.html)
- [Apple ld64 LinkEdit.hpp：CS_LINKER_SIGNED](https://github.com/apple-oss-distributions/ld64/blob/59a99ab60399c5e6c49e6945a9e1049c42b71135/src/ld/LinkEdit.hpp)
- [Apple：调试工具授权 com.apple.security.cs.debugger](https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.security.cs.debugger)
- [Apple：强化运行时（Hardened Runtime）](https://developer.apple.com/documentation/security/hardened-runtime)
- [Apple：解决常见公证问题与 get-task-allow 授权](https://developer.apple.com/documentation/security/resolving-common-notarization-issues)
- [Apple：禁用与启用系统完整性保护（SIP）](https://developer.apple.com/documentation/security/disabling-and-enabling-system-integrity-protection)
- [Apple 开发者论坛：debugserver 可能无法获取强化进程的任务端口](https://developer.apple.com/forums/thread/127544)
- [Apple DevToolsSecurity(8)](https://keith.github.io/xcode-man-pages/DevToolsSecurity.8.html)
- [Apple core(5)](https://keith.github.io/xcode-man-pages/core.5.html)
- [Apple 技术说明 TN2124：Mac OS X 调试技巧与核心转储](https://developer.apple.com/library/archive/technotes/tn2124/_index.html)
- [lldb `process save-core` 帮助文本](https://github.com/llvm/llvm-project/pull/143126)
- [core(5)，Linux 手册页](https://man7.org/linux/man-pages/man5/core.5.html)
- [coredumpctl(1)](https://man7.org/linux/man-pages/man1/coredumpctl.1.html)
- [Apple dtrace(1)](https://keith.github.io/xcode-man-pages/dtrace.1.html)
- [Apple dtruss(1m)](https://keith.github.io/xcode-man-pages/dtruss.1m.html)
- [strace 发布页面](https://github.com/strace/strace/releases)
- [ltrace 官方网站](https://ltrace.org/)
- [bpftrace 更新日志（CHANGELOG）](https://github.com/bpftrace/bpftrace/blob/master/CHANGELOG.md)
- [rr 项目主页](https://rr-project.org/)
- [rr 5.9.0 发布说明](https://github.com/rr-debugger/rr/releases/tag/5.9.0)
- [rr 维基：构建与安装中的硬件和虚拟机要求](https://github.com/rr-debugger/rr/wiki/Building-And-Installing)
- [Clang UndefinedBehaviorSanitizer 文档](https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html)
- [ISO/IEC 9899:2024 工作草案 N3220，第 3.5 条未定义行为](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n3220.pdf)
- [DWARF 调试信息格式第 5 版](https://dwarfstd.org/doc/DWARF5.pdf)
- [Arm 64 位架构过程调用标准（AAPCS64）](https://github.com/ARM-software/abi-aa/blob/main/aapcs64/aapcs64.rst)
- [System V 应用程序二进制接口：AMD64 架构处理器增补规范](https://gitlab.com/x86-psABIs/x86-64-ABI)
