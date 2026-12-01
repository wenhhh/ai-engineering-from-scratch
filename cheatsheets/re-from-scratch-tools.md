---
id: re-from-scratch-tools
title: 从零实现二进制分析工具
code: BA
subtitle: 解析 ELF 与 Mach-O，解码 x86-64，构建 CFG，提升为 C 并验证。仅用 Python 标准库。
hue: 28
sources: phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch, phases/13-tools-and-protocols/33-disassembly-and-control-flow, phases/13-tools-and-protocols/34-lifting-to-pseudocode, projects/binary-inspector, projects/mini-decompiler
source_hash: 41d66339fce016da
---

## 从字节到受检 C 代码
type: architecture
from: phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md, phases/13-tools-and-protocols/33-disassembly-and-control-flow/docs/en.md, phases/13-tools-and-protocols/34-lifting-to-pseudocode/docs/en.md, projects/mini-decompiler/README.md

```arch
node | obj | 1,1 | 目标文件 | clang 编译的 ledger.c | store
node | elf | 2,1 | ELF 读取器 | 节、符号、rela | process
node | dec | 3,1 | 解码器 | REX、ModRM、SIB | process
node | cfg | 4,1 | CFG | 基本块、支配者 | process
node | ir | 4,2 | 提升器 | IR、标志位变量 | process
node | ssa | 3,2 | SSA | phi 与重命名 | process
node | opt | 2,2 | 化简器 | 替换与死代码消除 | process
node | c | 1,2 | 结构化 | if、while、do while | model
edge | obj | elf | 字节流
edge | elf | dec | 函数字节
edge | dec | cfg | 指令序列
edge | cfg | ir |
edge | ir | ssa |
edge | ssa | opt |
edge | opt | c | C 文本
```

## 运行课程代码
type: command-table
from: phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md, phases/13-tools-and-protocols/33-disassembly-and-control-flow/docs/en.md, phases/13-tools-and-protocols/34-lifting-to-pseudocode/docs/en.md

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` (32) | 输出文件头、节、符号、重定位与偏移映射 |
| `python3 code/main.py <object>` (32) | 读取单个目标文件，自动识别 ELF 或 Mach-O |
| `python3 code/main.py` (33) | 为全部样例生成统一 JSON 报告 |
| `python3 code/main.py disasm <object>` | 输出附带重定位目标的反汇编清单 |
| `python3 code/main.py cfg <object> <function>` | 分析单个函数的控制流图 |
| `python3 code/main.py` (34) | 并排展示 IR、SSA、伪代码与 Ghidra 文本 |
| `python3 -m unittest discover -s code/tests -v` | 运行第 32 课与第 34 课测试套件 |
| `python3 code/tests/test_main.py` | 运行第 33 课测试套件 |

## ELF64 记录格式
type: task-table
from: phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md

| 任务 | 代码 |
|---|---|
| `e_ident` 之后偏移 16 的文件头 | `"<HHIQQQIHHHHHH"` |
| 64 字节节头表项 | `<IIQQQQIIQQ` |
| 24 字节符号表项 | `<IBBHQQ` |
| 24 字节 Rela 重定位项 | `<QQq` |
| 56 字节程序头表项 | `<IIQQQQQQ` |
| `r_info` 中的符号索引 | `ELF64_R_SYM(i)` 为 `i >> 32` |
| `r_info` 中的重定位类型 | `ELF64_R_TYPE(i)` 为 `i & 0xffffffff` |
| 16 字节 Mach-O 符号 | `nlist_64` 不含大小字段 |

## 地址算术
type: concepts
from: phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md, phases/13-tools-and-protocols/33-disassembly-and-control-flow/docs/en.md, phases/13-tools-and-protocols/34-lifting-to-pseudocode/docs/en.md

- **函数字节**: 文件偏移为 `sh_offset + st_value - sh_addr`，长度为 `st_size`。
- **R_X86_64_PC32**: 链接器向该字段写入 `S + A - P`。
- **R_X86_64_64**: 值为 `S + A`；**R_X86_64_PLT32**: 值为 `L + A - P`。
- **RIP 相对目标**: 加数再加 4；`lea` 上的 `.rodata+0x10` 实际指向 `.rodata+0x14`。
- **PT_LOAD**: 文件偏移为 `p_offset + (address - p_vaddr)`。
- **Mach-O 符号大小**: 同节中下一符号地址减去当前符号地址。
- **除以 10 优化**: `0x66666667` 右移 34 位，误差 6 至多为 8。

## 在 Python 中读取目标文件
type: annotated-code
lang: python
from: phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md, phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/code/main.py

```python
from main import ElfFile, MachOFile, FIXTURES
elf = ElfFile.from_path(FIXTURES / "ledger-x86_64-O1.o")
elf.header.e_shoff, elf.header.e_shnum      # 0x428 与 11 个节头
elf.function_span("percent_change")         # 位于 0x40 的 16 字节区间
elf.function_bytes("percent_change")        # 85 ff 74 09 ...
elf.relocations_for(".text")                # 3 条 R_X86_64_PC32 记录
elf.file_offset_map()                       # 3 处对齐空隙
tiny = ElfFile.from_path(FIXTURES / "tiny-x86_64")
tiny.address_to_file_offset(0x4000b0)       # 经 PT_LOAD 映射到 0xb0
macho = MachOFile.from_path(FIXTURES / "ledger-arm64-O1.o")
macho.function_span("_percent_change")      # 位于 648 的 24 字节区间
```

## 线性扫描与递归下降：-O0 下 `grade` 对比
type: comparison
from: phases/13-tools-and-protocols/33-disassembly-and-control-flow/docs/en.md

| 指标 | 线性扫描 | 递归下降 | 带跳转表递归下降 |
|---|---|---|---|
| 指令数 | 34 | 25 | 33 |
| 基本块数 | 9 | 3 | 8 |
| 边数 | 7 | 2 | 11 |
| 失败点 | 把数据解码成代码 | 卡在 `jmpq *%rax` | 无漏解 |
| 适用场景 | 与真值工具对齐 | 判定实际执行字节 | 构建完整 CFG |

## 分析新目标文件
type: flow
from: phases/13-tools-and-protocols/33-disassembly-and-control-flow/docs/en.md

1. **Oracle**: 先将解码器输出与 `llvm-objdump -d` 逐行比对。
2. **Descent**: 从每个函数符号出发遍历，并读取 `unresolved` 列表。
3. **Tables**: 为每个间接跳转匹配跳转表模式及其重定位记录。
4. **Bytes**: 仅被线性扫描覆盖的字节属于填充或数据。
5. **CFG**: 用恢复的跳转表重建控制流图，每条回边对应一个循环。

## 指令到 IR 映射
type: command-table
from: phases/13-tools-and-protocols/34-lifting-to-pseudocode/docs/en.md

| 指令 | 对应 IR |
|---|---|
| `testl %edi, %edi` | `flags = test(edi, edi)` |
| `je 0xd` | `if je(flags) goto 0xd else goto 0x4` |
| `xorl %eax, %eax` | `eax = 0` |
| `cltd` | `edx = signfill(eax)` |
| `movslq %edi, %rax` | `rax = sext64(edi)` |
| `sarq $0x22, %rcx` | `rcx = rcx >>s 34` |
| `pushq %rbp` 与栈帧指令 | 无输出，仅属栈帧维护 |
| `retq` | `return rax` |

## 常见故障与修复
type: troubleshooting
span: 2
from: phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md, phases/13-tools-and-protocols/33-disassembly-and-control-flow/docs/en.md, phases/13-tools-and-protocols/34-lifting-to-pseudocode/docs/en.md

| 现象 | 原因 | 修复方式 |
|---|---|---|
| “`percent_change` 位于 0” | 直接把 `st_value` 当作文件偏移 | 改用 `sh_offset + st_value - sh_addr`（此处为 `0x40`） |
| “`grade` 占 48 字节” | 把末尾填充 `66 90` 算成函数代码 | `st_size` 为 46，填充字节不属于任何符号 |
| “跳转表始于 `0x10`” | 把重定位加数直接当目标偏移 | 在指令末尾偏移基础上加 4 字节，即 `0x14` |
| 数据表上解出看似合理的指令 | 线性扫描把数据当成代码解码 | 从符号开始的递归下降不会认领数据字节 |
| `jmp rax` 伴随大量死块 | 间接跳转未解析对应跳转表 | 从 `.rela.rodata` 与边界检查读取目标表 |
| 反编译器多出一个第 3 参数 | `idivl` 写 `%rdx` 且返回位宽靠猜 | 仅当参数寄存器先读后写时才判定为参数 |

## 两个实战项目对比
type: comparison
span: 2
from: projects/binary-inspector/README.md, projects/binary-inspector/API.md, projects/mini-decompiler/README.md

| 维度 | binary-inspector | mini-decompiler |
|---|---|---|
| 构建目标 | ELF、PE/COFF 与 Mach-O 静态分析器 | 面向 x86-64 子集的反编译器 |
| 输入 | ELF64、COFF、PE32+ 映像、Mach-O 64 | clang 编译的 ELF64 `ET_REL` 目标文件 |
| 输出 | JSON 报告、HTML 字节图、构建差异 | 结构化 C 代码与 `report.json` |
| 运行 | `python3 cli.py inspect <file> --json report.json` | `python3 -m minidec verify <object> --source <source>` |
| 校验 | 按精确率与召回率评估函数起始识别 | 掩码字节对比与行为网格测试 |
| 退出码 | 非法文件输出 `error: <message>` 并退出 2 | `pass` 或 `behaviour-only` 退出 0，否则 1 |

## 项目命令
type: command-table
span: 2
from: projects/binary-inspector/README.md, projects/binary-inspector/API.md, projects/mini-decompiler/README.md, projects/mini-decompiler/solution/minidec/cli.py

| 命令 | 作用 |
|---|---|
| `python3 scripts/project_test.py <project> --init learning-artifacts/<project>` | 创建练习工作区；Stage 1 故意预设失败 |
| `python3 scripts/project_test.py <project> --all --path learning-artifacts/<project> --strict` | 运行累计阶段评分器 |
| `python3 cli.py inspect <stripped> --truth <unstripped> --html report.html` | 对照未裁剪构建评估函数起始识别率 |
| `python3 cli.py diff <old> <new> --json diff.json` | 对比节体积增长、迁移符号与导入变化 |
| `python3 -m minidec decompile <object> --ir --no-division-idioms` | 输出 IR 与 SSA，保留魔数乘法原样 |
| `python3 -m minidec verify <object> --source <source> --opt O1 --out <dir>` | 重编译、比对字节并运行行为网格 |

## 常见问题
type: qa
from: phases/13-tools-and-protocols/33-disassembly-and-control-flow/docs/en.md, phases/13-tools-and-protocols/34-lifting-to-pseudocode/docs/en.md, phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md, projects/mini-decompiler/README.md

- **为何真值工具在陷阱字节处也和线性扫描一致?** `llvm-objdump` 本身也是线性扫描反汇编器。
- **何时一条边属于回边?** 当目标基本块支配源基本块时，它标识一个循环。
- **为何 -O1 下的 `total` 会被识别成 `do while`?** 因为循环头本身也是包含回边的那个基本块。
- **为何 -O1 下的 `grade` 没有跳转表?** 每个分支都只返回常量，编译器改用了查值表。
- **行为网格通过就能证明语义等价吗?** 不能。它只覆盖当前主机上声明的测试网格。
