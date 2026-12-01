# Evidence: cheatsheets/re-from-scratch-tools.md

缩写: P13 = phases/13-tools-and-protocols. D32 = P13/32-program-anatomy-elf-from-scratch/docs/en.md, M32 = P13/32-program-anatomy-elf-from-scratch/code/main.py, D33 = P13/33-disassembly-and-control-flow/docs/en.md, D34 = P13/34-lifting-to-pseudocode/docs/en.md. BI = projects/binary-inspector, MD = projects/mini-decompiler.

## 从字节到受检 C 代码（architecture）
- clang 编译 ledger.c 生成目标文件: D32:21, D32:219, D32:306
- ELF 读取器解析节、符号、rela: D32:292-300
- 解码器处理 REX、ModRM、SIB: D33:47-67, D33:380-381
- CFG 构建基本块与支配者: D33:186-268, D33:385
- 提升器生成 IR 与标志位变量: D34:145, D34:165-167
- SSA 插入 phi 与重命名: D34:206
- 化简器做替换与死代码消除: D34:235, D34:248
- 结构化恢复 if、while、do while: D34:291-303
- 边传递字节流到 ELF 读取器与函数字节到解码器（D32:304），阶段顺序: D34:448-456, MD/README.md:72-79

## 运行课程代码（command-table）
- 第 32 课 python3 code/main.py: D32:277-280
- 带文件路径运行自动识别 ELF 或 Mach-O: D32:288
- 第 33 课 python3 code/main.py 生成统一 JSON 报告: D33:349-352
- disasm FILE.o 带重定位目标的反汇编清单: D33:388
- cfg FILE.o FUNCTION 单函数控制流分析: D33:388
- 第 34 课 python3 code/main.py 并排输出 IR、SSA、Ghidra: D34:431-434
- python3 -m unittest discover -s code/tests -v: D32:394, D34:547
- python3 code/tests/test_main.py: D33:485

## ELF64 记录格式（task-table）
- 偏移 16 处的 "<HHIQQQIHHHHHH": D32:75, D32:326
- Elf64_Shdr 64 字节 <IIQQQQIIQQ: D32:82
- Elf64_Sym 24 字节 <IBBHQQ: D32:131
- Elf64_Rela 24 字节 <QQq: D32:164
- Elf64_Phdr 56 字节 <IIQQQQQQ: D32:199
- ELF64_R_SYM(i) 为 i >> 32: D32:164
- ELF64_R_TYPE(i) 为 i & 0xffffffff: D32:164
- nlist_64 占 16 字节且无大小字段: D32:249, D32:251

## 地址算术（concepts）
- sh_offset + st_value - sh_addr，长度 st_size: D32:152
- R_X86_64_PC32 为 S + A - P: D32:164, D33:71
- R_X86_64_64 为 S + A，R_X86_64_PLT32 为 L + A - P: D32:164
- lea 上的 .rodata+0x10 实指 .rodata+0x14: D33:73
- p_offset + (address - p_vaddr): D32:211
- Mach-O 符号大小由同节下一符号地址差得出: D32:251, D32:425
- 0x66666667 右移 34 位，误差 6 至多为 8: D34:262

## 在 Python 中读取目标文件（annotated-code）
- 导入 ElfFile、MachOFile、FIXTURES: D32:323, D32:359
- ElfFile.from_path(FIXTURES / "ledger-x86_64-O1.o"): M32:876
- e_shoff 0x428 (1064) 与 11 个节头: D32:70, D32:328, D32:331
- function_span 返回 0x40 处 16 字节: M32:377, D32:403
- function_bytes 返回 85 ff 74 09: M32:389, D32:160, D32:283
- relocations_for(".text") 返回 3 条记录: D32:304, D32:266
- file_offset_map 含 3 处对齐空隙: M32:407, D32:125
- tiny ElfFile.from_path(FIXTURES / "tiny-x86_64"): M32:878
- address_to_file_offset(0x4000b0) 经 PT_LOAD 映射为 0xb0: M32:393, M32:887, D32:208
- MachOFile.from_path 与 function_span("_percent_change") 在 648 占 24 字节: D32:360-366

## 线性扫描与递归下降：-O0 下 `grade` 对比（comparison）
- 指令数 34, 25, 33: D33:307-309
- 基本块数 9, 3, 8: D33:307-309
- 边数 7, 2, 11: D33:307-309
- 各方法失败点与未解 jmpq *%rax: D33:307-309
- 适用场景：对齐真值（D33:117）、判定执行字节（D33:184）、完整 CFG: D33:309, D33:398

## 分析新目标文件（flow）
1. 先与 llvm-objdump 做真值对比: D33:394
2. 从各函数符号出发递归下降并查看 unresolved: D33:395
3. 为每个未解跳转匹配跳转表模式与重定位: D33:396
4. 仅线性扫描覆盖的字节属填充或数据: D33:397
5. 用恢复表构建 CFG，回边即循环: D33:398

## 指令到 IR 映射（command-table）
- testl %edi, %edi: D34:152
- je 0xd: D34:153
- xorl %eax, %eax: D34:154
- cltd: D34:155
- movslq %edi, %rax: D34:157
- sarq $0x22, %rcx: D34:158
- pushq %rbp 与栈帧指令无 IR 输出: D34:162
- retq 返回 rax: D34:163

## 常见故障与修复（troubleshooting）
- percent_change 位于 0，误将 st_value 当偏移: D32:416
- grade 为 48 字节，误算入填充 66 90: D32:417
- 跳转表始于 0x10，未处理 RIP 加数: D32:421
- 数据表上解出看似合理指令: D33:517
- jmp rax 与死块: D33:519
- 多出第 3 参数，idivl 写入 %rdx: D34:575, D34:198-202

## 两个实战项目对比（comparison）
- 构建目标: BI/README.md:3, MD/README.md:3
- 输入格式: BI/README.md:5, MD/README.md:60
- 输出产物: BI/README.md:5, MD/README.md:41
- 运行方式: BI/README.md:27, BI/API.md:77, MD/README.md:24, MD/README.md:38
- 校验机制: BI/README.md:5, MD/README.md:3
- 退出码规则: BI/API.md:81, MD/README.md:41

## 项目命令（command-table）
- --init 且 Stage 1 故意失败: BI/README.md:15-18, MD/README.md:11-14
- --all --path --strict 累计评分器: BI/README.md:25, MD/README.md:21
- inspect 配 --truth 与 --html: BI/README.md:27, BI/API.md:77
- diff 配 --json 查看节体积增长: BI/README.md:28, BI/API.md:85
- decompile --ir --no-division-idioms: MD/solution/minidec/cli.py:102, MD/solution/minidec/cli.py:104
- verify --source --opt O1 --out: MD/README.md:38, MD/solution/minidec/cli.py:109-111

## 常见问题（qa）
- 真值工具同样使用线性扫描: D33:117, D33:184
- 回边目标支配源块: D33:268
- 循环头包含回边时识别为 do while: D34:303
- -O1 下 grade 各分支只返回常量: D32:195
- 行为网格通过仅覆盖单主机声明网格: MD/README.md:62
