# 链接、加载与剥离符号的二进制文件：PLT、GOT、导入表、修正链与函数识别（Linking, Loading, and Stripped Binaries: PLT, GOT, Imports, Fixups, and Function Identification）

> 链接后的程序会调用它自身并未包含的函数。本课在三种可执行格式中读取链接器为此写入的元数据表，沿着一次调用一路追踪到加载器填写入的槽位，并在符号名称被剥离后重新找回构建产物中的所有函数。

**Type:** Build
**Languages:** Python、TypeScript、C、x86-64 与 arm64 汇编
**Prerequisites:** 阶段 13 · 32（从零构建 ELF 解析器）、33（反汇编与控制流）、38（调用约定）
**Time:** 约 160 分钟

## 学习目标（Learning Objectives）

- 根据重定位记录与符号表，判断链接器将如何处理它：原地写入固定距离、生成带 GOT 槽位的 PLT 条目，还是保留为动态重定位。
- 读取位置无关 ELF 可执行文件的动态节（Dynamic section）、PLT 与 GOT，并用 psABI 公式追踪一次调用经过它们的完整路径。
- 读取 COFF 目标文件（20 字节文件头、40 字节节条目、18 字节符号、10 字节重定位）以及 PE32+ 映像的导入表、导出表与基址重定位目录。
- 逐字解码 Mach-O 链式修正（Chained fixup）链表，并与 `dyld_info` 输出逐字核对。
- 说明 `strip` 在每种格式中移除了什么、保留了什么，并实际运行被剥离符号的程序以证明其仍可正常工作。
- 使用 `LC_FUNCTION_STARTS`、序言扫描与调用目标恢复被剥离 arm64 构建产物的函数起始位置，对照未剥离版本的符号表为每种方法评分，并用 FLIRT 风格的签名命名各函数。

## 问题（The Problem）

你将 `main.c` 链接到 `libledger.dylib`，并问智能体 `main` 在 `0x1000005a0` 处调用了哪个函数。智能体反汇编该指令读到 `bl 0x100000694`。该地址处存放着十二个字节：`adrp x16`、`ldr x16, [x16, #0x38]`、`br x16`。智能体顺着加载追到 `0x100004038`，读出八字节 `00 00 00 00 00 00 10 80`，然后报告说程序通过一个损坏的指针跳进了内核地址空间。

接着你对同一程序的静态链接版本执行剥离（strip），并询问它有多少个函数。智能体运行 `nm`，只看到一个名字 `__mh_execute_header`，于是回答：一个。

这两个答案都把磁盘文件直接当成了运行中的进程。`0x100004038` 处的字并不是野指针，而是一条链式修正项（Chained fixup）：第 63 位表示绑定（Bind），12 位指示下一条修正项的偏移，低位指明要绑定哪个导入符号。在 `main` 运行前，dyld 会将该字替换为 `_puts` 的真实地址。而被剥离的静态文件虽然丢失了符号表，却保留了 `LC_FUNCTION_STARTS`——它仅用九个字节就列出了全部五个函数起始位置。

本课用纯 Python 标准库构建五个解析器：一个读取我们自编译目标文件的 COFF 解析器与读取导入、导出和基址重定位目录的 PE32+ 解析器；一个读取加载命令、桩代码（Stub）、间接符号表、链式修正链表与导出前缀树（Exports trie）且与 `dyld_info` 逐字核对的 Mach-O 解析器；一个读取动态节、PLT 与 GOT 的 ELF 解析器，外加一个预测对象文件经 PIE 链接后会生成什么结构的链接规划器；一个结合四种方法并各自评分的无符号函数查找器；以及一个带有重定位通配字节和尾部 CRC16 校验的 FLIRT 风格签名生成器。

本机只能实际链接 Mach-O：arm64 可执行文件与动态库均已完成链接、剥离并实际运行验证。ELF 与 COFF 目标文件由本机的 `clang -target` 编译而成，但本机未安装 ELF 或 PE 链接器，因此这两个格式的已链接映像是由 fixtures 目录下的两个 Python 脚本严格依据规范逐字节生成的。`llvm-objdump` 和解析库探针都可以读取它们；它们并未实际运行，正文在关键处均有说明。

```figure
re-40-call-through-three-formats
```

## 链接编辑器如何处理重定位（What the Link Editor Does With a Relocation）

第 32 课读取了重定位记录，第 33 课将 `S + A - P` 应用于一条 `lea` 指令。一条重定位记录指定了修改位置 `P`、重定位类型、符号 `S` 与加数 `A`。x86-64 psABI 表 4.9 为每种类型给出一条公式，其中 `L` 为符号 PLT 条目的位置，`G` 为其 GOT 偏移，`GOT` 为 GOT 地址，`B` 为映像的加载基址。三种处理结果足以覆盖我们的目标文件。

链接编辑器将算出的值直接写入字段，然后消除该记录。针对输入目标中已定义符号的 `R_X86_64_PC32` 就属于此类：无论映像最终加载到哪个地址，同一映像内两个字节之间的相对距离永远不变。

链接编辑器生成一个 PLT 条目和一个 GOT 槽位。针对未定义外部函数的 `R_X86_64_PLT32` 属于此类。调用指令得到 `L + A - P`，即到 PLT 条目的距离；PLT 条目再经由 GOT 槽位跳转；`.rela.plt` 中的一条 `R_X86_64_JUMP_SLOT` 记录则通知动态链接器在运行时填充该槽位。

链接编辑器为加载器保留一条动态重定位记录。`R_X86_64_64` 是 8 字节绝对地址，而位置无关可执行文件（PIE）在加载前并不知道自身基址。该记录在 `.rela.dyn` 中变为公式为 `B + A` 的 `R_X86_64_RELATIVE`。

`main-x86_64-O1.o` 包含 18 条记录：`.text` 中 14 条、`.data.rel.ro` 中 2 条、`.rodata` 中 2 条。`code/main.py` 中的 `plan_dynamic_link()` 将这三条规则联合应用于它与 `ledger-x86_64-O1.o`：

| 记录 | 数量 | 决策 | 原因 |
|---|---|---|---|
| 指向 `.rodata`、`.L.str`、`fns`、`.rodata` 中表的 `R_X86_64_PC32` | 16 | 原地回填 | 目标符号已在输入文件中定义 |
| 指向 `percent_change`、`grade`、`total`、`grade_label` 的 `R_X86_64_PLT32` | 4 | 直接调用，无 PLT | 定义在 `ledger-x86_64-O1.o` 中，链接器将 PLT32 降级为 PC32 |
| 指向 `puts`（两次）和 `printf`（两次）的 `R_X86_64_PLT32` | 4 | PLT 条目加 GOT 槽位 | 未定义符号，由共享库提供 |
| `fns[]` 中指向 `grade` 的 `R_X86_64_64` | 2 | `R_X86_64_RELATIVE` | PIE 中的 8 字节绝对地址字段 |

两个导入符号会产生 48 字节的 `.plt`（PLT0 加两个 16 字节条目）、40 字节的 `.got.plt`（三个保留槽位加两个函数槽位）以及 48 字节的 `.rela.plt`。两条相对重定位会产生 48 字节的 `.rela.dyn`。这些数字全部是从规范直接推演到我们的记录得到的。手工构造的 `tiny-dyn-x86_64` 针对同样的两个导入实现了该规划的 PLT 部分，其节大小与规划完全一致。

自 binutils 2.31（H.J. Lu，2018-02-13）与 LLVM 7.0.0（D43383，2018-02-20）起，编译器对所有函数调用——无论目标是否已定义——都会生成 `PLT32`，最终决定权在链接编辑器手中。因此目标文件中的 `PLT32` 只表示“这是一次调用”，并不意味着最终一定会有 PLT 条目。其他构建中还会出现另外两类重定位：`R_X86_64_GOTPCRELX` 与 `R_X86_64_REX_GOTPCRELX`（`G + GOT + A - P`）请求不经过 PLT 的 GOT 槽位，常见于 `-fno-plt`，当符号为局部符号时链接器可将其松弛为直接的 `lea` 或 `call`（psABI 附录 B）；`R_X86_64_32` 与 `R_X86_64_32S` 无法在 PIE 中容纳 64 位地址，会导致链接失败。这两种情况在我们的两个目标文件中都未出现。

## 动态节、PLT 与 GOT（The Dynamic Section, the PLT, and the GOT）

gABI 第 5 章规定，参与动态链接的可执行文件包含一个 `PT_INTERP` 程序头（必须位于所有可加载段之前）以及一个覆盖 `.dynamic` 节的 `PT_DYNAMIC` 程序头。该节是由带符号标签与数值构成的 `Elf64_Dyn` 对数组，并以 `DT_NULL` 结尾。

`tiny-dyn-x86_64` 是由 `build_tiny_dyn_elf.py` 依据 gABI 与 psABI 生成的 5,184 字节文件。它的动态节位于 `0x1000`，包含十二对条目：

| 标签 | 编号 | 值 | 含义 |
|---|---|---|---|
| `DT_NEEDED` | 1 | `libc.so.6` | 字符串表偏移 `0xb`，指定需加载的共享库 |
| `DT_HASH` | 4 | `0x1a0` | SysV 符号哈希表 |
| `DT_STRTAB` | 5 | `0x188` | `.dynstr` |
| `DT_SYMTAB` | 6 | `0x140` | `.dynsym`，每条 24 字节 |
| `DT_STRSZ` | 10 | `0x15` | 21 字节字符串数据 |
| `DT_SYMENT` | 11 | `0x18` | 24 |
| `DT_PLTGOT` | 3 | `0x10c0` | `.got.plt` |
| `DT_PLTRELSZ` | 2 | `0x30` | 两条 24 字节记录 |
| `DT_PLTREL` | 20 | 7 | 重定位记录类型为 `DT_RELA` |
| `DT_JMPREL` | 23 | `0x1b8` | `.rela.plt` |
| `DT_FLAGS_1` | `0x6ffffffb` | `0x08000000` | `DF_1_PIE`，GNU 扩展标签 |
| `DT_NULL` | 0 | 0 | 结束标记 |

gABI 解释了为何要单独分出 `DT_JMPREL`：它“存放仅与过程链接表（PLT）关联的重定位条目地址。将这些重定位条目分离出来，使动态链接器在启用延迟绑定（Lazy binding）时能在进程初始化阶段忽略它们。”若在 `DT_FLAGS` 中设置 `DF_BIND_NOW`、在 `DT_FLAGS_1` 中设置 `DF_1_NOW`，或在环境变量中设置 `LD_BIND_NOW`，就会关闭延迟绑定，迫使动态链接器在启动时全部解析。

### PLT0 与 puts 的条目（PLT0 and the entry for puts）

psABI 第 5.2 节的图 5.2 给出了这两种形态。下面是我们文件中的实际字节：

```text
     1f0: ff 35 d2 0e 00 00    pushq  0xed2(%rip)      # 0x10c8 = GOT+8
     1f6: ff 25 d4 0e 00 00    jmpq   *0xed4(%rip)     # 0x10d0 = GOT+16
     1fc: 0f 1f 40 00          nopl   (%rax)

     200: ff 25 d2 0e 00 00    jmpq   *0xed2(%rip)     # 0x10d8 = GOT+24, the slot for puts
     206: 68 00 00 00 00       pushq  $0x0             # index 0 into DT_JMPREL
     20b: e9 e0 ff ff ff       jmp    0x1f0            # PLT0
```

亲手算一遍偏移。RIP 相对位移总是相对于下一条指令：`0x1f6 + 0xed2 = 0x10c8`（`.got.plt + 8`）；`0x1fc + 0xed4 = 0x10d0`（`.got.plt + 16`）；`0x206 + 0xed2 = 0x10d8`（第四个槽位）；`0x210 - 0x20 = 0x1f0`（PLT0）。每个条目占 16 字节，因此 `exit` 的条目始于 `0x210`，压入 `$0x1` 并读取 `0x10e0`。

GOT 保留前三个槽位。psABI 5.2 规定：0 号槽位存放 `_DYNAMIC` 的地址，“全局偏移表中的 1 号和 2 号条目也作为保留条目”。我们的 `.got.plt` 依次为 `0x1000, 0, 0, 0x206, 0x216`。glibc 加载文件时，会将 1 号槽位填为自身的 `struct link_map`，将 2 号槽位填为 `_dl_runtime_resolve`。3 号槽位在磁盘文件中存放 `0x206`，即 `puts@plt` 内部那条 `pushq` 指令的地址。按 psABI 原话，该槽位“最初……保存着紧随其后的 pushq 指令的地址”。

于是第一次调用执行 `call 0x200`：`jmpq *0x10d8` 跳到 `pushq $0`，再 `jmp 0x1f0` 压入 GOT+8 并经 GOT+16 进入解析器；解析器读取 `DT_JMPREL` 的第 0 条记录 `R_X86_64_JUMP_SLOT puts`，在 `libc.so.6` 中查找到 `puts` 的地址写入 `0x10d8`，最后跳转过去。第二次调用执行 `call`，`jmpq *0x10d8` 直接命中目标。正如 Drepper 所言，“除第一次调用外，其余每次调用的开销‘仅仅’是一次间接跳转”。psABI 关于 `%r11` 的脚注解释了第 38 课中的一个寄存器选型：它是暂存寄存器，使得“PLT 中的代码无需保存任何寄存器”。

`.text` 中的调用点位于 `0x227`，字节为 `e8 d4 ff ff ff`，`0x22c - 0x2c = 0x200`。`llvm-objdump` 对其打印 `callq 0x200 <puts@plt>`，并通过 `.rela.plt` 记录命名该条目——`plt_entries()` 也用完全相同的方式为其命名。

### 这个文件缺少什么（What the file does not have）

该文件没有 `PT_GNU_RELRO`。Jakub Jelinek 于 2004 年 1 月 6 日在 binutils 邮件列表上提出了 RELRO：把仅在重定位期间写入的节移到可写段的开头，以便动态链接器在完成重定位后通过 `mprotect` 将其设为只读。GNU ld 的默认链接脚本将 `.init_array`、`.fini_array`、`.data.rel.ro`、`.dynamic` 和 `.got` 放入其中，但只包含 `.got.plt` 的前三个保留槽位（24 字节），因为其余槽位需要延迟写入——这就是部分 RELRO（Partial RELRO）。加上 `-z now` 会设置 `DF_BIND_NOW` 并把整个 `.got.plt` 都移入保护范围，即完全 RELRO（Full RELRO），因为启动之后不会再写入任何槽位。glibc 的 `_dl_protect_relro` 会对页对齐范围调用 `mprotect(start, end - start, PROT_READ)`。编译选项 `-fno-plt` 则在编译器侧更进一步：所有调用直接通过 `jmpq *name@GOTPCREL(%rip)` 发起，无法延迟绑定，GCC 手册称此时“所有外部符号均在加载时解析”。

该文件也没有符号版本节。实际针对 `libc.so.6` 链接时，会生成 `.gnu.version`（每个 `.dynsym` 条目对应一个 `Elfxx_Half`）与 `.gnu.version_r`（每个依赖库对应一个 `Verneed`，每个版本名对应 `Vernaux` 记录）。`printf@GLIBC_2.2.5` 的含义是：`printf` 在 `.gnu.version` 中的条目存有一个索引，而在 `vn_file` 为 "libc.so.6" 的 `Verneed` 下，`vna_other` 等于该索引的 `Vernaux` 记录具有 `vna_name` "GLIBC_2.2.5"。索引 0 表示局部符号，1 表示全局符号，第 15 位（`VERSYM_HIDDEN`，`0x8000`）用于对链接编辑器隐藏某个版本。

文件中的哈希表是一个含 1 个桶和 3 条链的 SysV `DT_HASH`（24 字节）。动态链接器需要 `DT_HASH` 或 `DT_GNU_HASH` 才能在文件中查找符号。由于该文件不导出任何符号且未在本机运行，glibc 是否接受单桶哈希表尚未实际验证。

### .dynsym、.symtab 与 strip（.dynsym, .symtab, and strip）

gABI 将 `.dynsym` 和 `.dynstr` 设为可分配（Allocated）节，而将 `.symtab` 和 `.strtab` 设为不可分配节。动态链接器只读取前者，从不读取后者。Drepper 指出：“普通符号表在运行时并不使用，因此没有必要将其从二进制文件中剥离。它对性能没有任何影响。”

GNU `strip --strip-all` 会移除 `.symtab`、`.strtab`、`.debug_*` 与 `.comment`。所有可分配节均会保留：`.interp`、`.dynsym`、`.dynstr`、`.gnu.hash`、`.gnu.version*`、`.rela.dyn`、`.rela.plt`、`.plt`、`.text`、`.rodata`、`.eh_frame`、`.init_array`、`.dynamic`、`.got`、`.got.plt`、`.data`、`.bss` 与备注节。除非额外加上 `--strip-section-headers`（binutils 2.41）或运行 `llvm-strip --strip-sections`，否则节头表也会保留。`--strip-debug` 会保留符号；`--only-keep-debug` 则把调试信息单独写入 `--add-gnu-debuglink` 在被剥离文件中指向的调试文件（在 `.gnu_debuglink` 中附带 CRC32），而 `ld --build-id` 写入的 `.note.gnu.build-id` 能让调试器将两者精确配对。

## COFF 目标文件（The COFF Object）

使用 `clang -target x86_64-pc-windows-msvc -O1 -fno-asynchronous-unwind-tables -c` 编译生成了 `main-x86_64.obj` 与 `ledger-x86_64.obj`。PE 格式规范定义了 COFF 目标文件结构：20 字节文件头、无可选头、40 字节节表条目、18 字节符号表记录，以及按节存放的 10 字节重定位记录。

`code/main.py` 中的 `CoffObject` 读取全部四部分。文件头显示机器类型为 `0x8664`、10 个节、37 条符号记录、`SizeOfOptionalHeader` 为 0。节表命名了 `.text`、`.data`、`.bss`、六个名为 `.rdata` 的节，以及 `/16`。以 `/` 开头的节名是字符串表中的十进制偏移（字符串表以自身的 4 字节长度开头），`/16` 解析为 `.llvm_addrsig`，与 `llvm-objdump -h` 打印的名称一致。

这 37 条记录包含辅助符号记录（Auxiliary records）。存储类别为 3 的节符号紧跟着一条辅助记录，保存节长度、重定位计数、校验和与 COMDAT 选择策略。其中五个 `.rdata` 节的选择策略为 2（“any”），各自在 MSVC 修饰名下保存一个字符串字面量——`??_C@_04JDDJEAHN@even?$AA@` 即字符串 "even"，链接编辑器会去重保留一份。最后一条记录是 `.file`，其辅助记录为 "main.c"。`llvm-objdump -t` 将它们打印为 `[ 0]`、`AUX scnlen ...`、`[ 2]` 等，并跳过辅助记录的索引；测试套件将我们的索引与名称二元组与该文本逐一核对。

重定位记录包括 `.text` 中的 14 条 `IMAGE_REL_AMD64_REL32` 与 `.rdata` 中的 4 条 `IMAGE_REL_AMD64_ADDR64`。`REL32` 是“相对于重定位字段后一字节的 32 位相对地址”——这正是把 `-4` 内置进字段里的 `R_X86_64_PC32`：ELF 记录因为带有显式加数字段而在记录里写 `-4`，COFF 记录没有加数字段。`ledger-x86_64.obj` 在 `0x36`、`0x84` 和 `0x93` 处各有三条 `REL32`，而第 32 课的 `ledger-x86_64-O1.o` 也在完全相同的三个偏移处带有三条 `R_X86_64_PC32`。机器码相同，两种格式唯一的区别在于那个 4 写在哪里。`ADDR64` 则是 8 字节绝对地址（存放字符串指针的 `labels` 表），在最终 PE 映像中会成为基址重定位，就像 `R_X86_64_64` 变成 `R_X86_64_RELATIVE` 一样。

| | ELF `Elf64_Rela` | COFF 重定位 | Mach-O `relocation_info` |
|---|---|---|---|
| 记录大小 | 24 字节 | 10 字节 | 8 字节 |
| 字段构成 | 偏移、`r_info` 中的类型与符号、加数 | 偏移、符号索引、类型 | 地址，后接 32 位字（symbolnum:24、pcrel:1、length:2、extern:1、type:4） |
| 加数 | 显式字段 | 无，直接存于指令字段内 | 无，或在前一条记录放置 `ARM64_RELOC_ADDEND` |
| 对 `puts` 的调用 | `R_X86_64_PLT32 puts-0x4` | `IMAGE_REL_AMD64_REL32 puts` | `ARM64_RELOC_BRANCH26 _puts` |

## PE 映像：导入、导出与基址重定位（The PE Image: Imports, Exports, and Base Relocations）

`tiny-x86_64.exe` 是由 `build_tiny_pe.py` 生成的 2,560 字节文件。它的任务与微型 ELF 相同：调用来自 `msvcrt.dll` 的 `puts` 和 `exit`。它同时还导出了一个符号并携带一条基址重定位，因此本课所需的三个数据目录全部齐备。`pefile` 2024.8.26 与 `llvm-objdump -p` 都读取了它，两份捕获结果均已作为夹具保存。

依次遍历文件头。MS-DOS 存根以 `MZ` 开头，并在 `0x3c` 处存放 `e_lfanew` 值 `0x40`。`0x40` 处为签名 `PE\0\0`。随后是 COFF 文件头：机器类型 `0x8664`、4 个节、`SizeOfOptionalHeader` 为 240、特征标志 `0x22`（可执行映像、支持大地址）。可选头以 `Magic` 字段 `0x20b` 开头，表示 PE32+。`AddressOfEntryPoint` 为 `0x1000`，`ImageBase` 为 `0x140000000`，`SectionAlignment` 为 `0x1000`，`FileAlignment` 为 `0x200`，`SizeOfImage` 为 `0x5000`，`Subsystem` 为 3（控制台）。`DllCharacteristics` 为 `0x8160`，解码为 `HIGH_ENTROPY_VA 0x0020`、`DYNAMIC_BASE 0x0040`、`NX_COMPAT 0x0100` 和 `TERMINAL_SERVER_AWARE 0x8000`。紧随其后的是 16 个由 RVA 和大小构成的数据目录，其中 4 个非空：导出表位于 `0x2080`（大小 `0x4d`）、导入表位于 `0x2000`（大小 `0x28`）、基址重定位位于 `0x4000`（大小 `0xc`）、IAT 位于 `0x2040`（大小 `0x18`）。

映像中的地址都是 RVA（相对加载基址的偏移）。节表将它们映射为文件偏移：`.text` 的 RVA `0x1000` 位于文件 `0x200`，`.rdata` 的 `0x2000` 位于 `0x400`，`.data` 的 `0x3000` 位于 `0x600`，`.reloc` 的 `0x4000` 位于 `0x800`。`PeImage.rva_to_offset()` 实现的就是这张映射表。

### 导入目录（The import directory）

RVA `0x2000` 处是一组以全零描述符结尾的 20 字节导入描述符数组。我们的文件有一项：导入查找表（Import Lookup Table）`0x2028`、时间戳 0、转发链 0、名称 `0x2068`、导入地址表（IAT）`0x2040`。名称 RVA 指向 "msvcrt.dll"。查找表由以零结尾的 64 位条目组成：第 63 位置 1 表示按序号导入（序号在低 16 位）；第 63 位清零则第 30 至 0 位是一个提示/名称（Hint/Name）条目的 RVA——包含一个 16 位提示（“导出名称指针表中的提示索引”），紧接着 ASCII 名称。我们的两个条目是 `0x2058`（提示 0，"puts"）与 `0x2060`（提示 0，"exit"）。

规范指出，IAT“在映像尚未绑定之前与导入查找表的内容完全相同”。我们位于 `0x2040` 的 IAT 存有完全相同的两个 RVA，测试套件核验 `0x2028` 处的 24 字节等于 `0x2040` 处的 24 字节。“在绑定过程中，导入地址表中的条目会被覆盖为所导入符号的 32 位（PE32）或 64 位（PE32+）地址。”Windows 加载器会在入口点运行前完成这一替换。PE 中没有延迟绑定，也没有桩代码，代码直接通过槽位调用：

```text
    100b: ff 15 2f 10 00 00    call qword ptr [rip + 0x102f]   # 0x1011 + 0x102f = 0x2040, the IAT slot of puts
    1013: ff 15 2f 10 00 00    call qword ptr [rip + 0x102f]   # 0x1019 + 0x102f = 0x2048, the IAT slot of exit
```

`FF /2` 是间接近调用。两条指令拥有完全相同的机器码字节，因为后一条比前一条靠后 8 字节，同时读取的槽位也靠后 8 字节。`iat_calls()` 扫描代码节寻找 `ff 15`，将指令偏移加 6 再加位移量，即可从导入目录查出对应的函数名。

### 导出目录（The export directory）

RVA `0x2080` 处是 40 字节的导出目录表：标志、时间戳、版本、指向 "tiny-x86_64.exe" 的名称 RVA、序号基数 1、1 个地址表条目、1 个名称指针。其后跟着三张表：`0x20a8` 处的导出地址表存有 1 个 RVA（`0x1000`）；`0x20ac` 处的导出名称指针表存有 1 个指向字符串 "tiny_entry" 的 RVA；`0x20b0` 处的导出序号表存有 1 个 16 位无偏置索引（0）。第 `k` 个名称映射到地址表条目 `ordinals[k]`，其导出序号为 `ordinals[k] + ordinal base`。规范还补充了一条本例未用到的规则：若某个地址条目指向导出节内部，它实际上是类似 `MYDLL.expfunc` 的转发器（Forwarder）字符串，且名称指针表“按字典序排列以支持二分查找”。

### 基址重定位（Base relocations）

`.reloc` 由多个重定位块组成。每个块以页 RVA 与块大小开头，随后是 16 位条目（高 4 位为类型，低 12 位为页内偏移）。我们的唯一一个块为：页 `0x3000`、大小 12、条目 `0xa000`（类型 10 即 `IMAGE_REL_BASED_DIR64`，偏移 0），外加一个类型 0（`IMAGE_REL_BASED_ABSOLUTE`）的填充条目。RVA `0x3000` 处的八字节保存着 `0x1400020d0`，即默认映像基址加上字符串 "linked by hand" 的 RVA。若加载器将映像放到其他基址，就会把基址差值加到该字段上。规范指出：“映像文件不包含 COFF 重定位……映像以 .reloc 节中基址重定位的形式包含重定位信息（除非映像带有 IMAGE_FILE_RELOCS_STRIPPED 属性）。”现代 link.exe 默认开启 `/DYNAMICBASE`，因此映像普遍带有 `.reloc` 与 `DYNAMIC_BASE`。

PE 映像本身没有可供剥离的符号表。文件头的 `PointerToSymbolTable`“对于映像应当为零，因为 COFF 调试信息已被废弃”，符号名称存放在独立的 PDB 中。每个映像中都会保留的是导入目录、导出目录，以及针对 64 位代码的 `.pdata`——其 `RUNTIME_FUNCTION` 条目记录了所有分配了栈空间或调用了其他函数的函数起止范围；叶函数则不会出现在其中。

## Mach-O 映像：加载命令、桩代码与间接符号表（The Mach-O Image: Load Commands, Stubs, and the Indirect Symbol Table）

`ledger_main` 是链接好的 arm64 可执行文件。`otool -h` 打印出 19 条加载命令与标志 `0x00200085`，这是 `MH_NOUNDEFS 0x1`、`MH_DYLDLINK 0x4`、`MH_TWOLEVEL 0x80` 与 `MH_PIE 0x200000` 之和。这 19 条命令分别是：四条 `LC_SEGMENT_64`（`__PAGEZERO`、`__TEXT`、`__DATA_CONST`、`__LINKEDIT`）、两条 `LC_LOAD_DYLIB`（先是 `@rpath/libledger.dylib`，接着是 `/usr/lib/libSystem.B.dylib`），以及各一条 `LC_DYLD_CHAINED_FIXUPS`、`LC_DYLD_EXPORTS_TRIE`、`LC_SYMTAB`、`LC_DYSYMTAB`、`LC_LOAD_DYLINKER`、`LC_UUID`、`LC_BUILD_VERSION`、`LC_SOURCE_VERSION`、`LC_MAIN`、`LC_RPATH`、`LC_FUNCTION_STARTS`、`LC_DATA_IN_CODE` 和 `LC_CODE_SIGNATURE`。`MachoFile.command_names()` 按相同顺序返回相同的列表，与 `otool -l` 完全一致。

`__TEXT` 始于 `0x100000000`。`__text` 位于 `0x100000558`，长 256 字节，其中只有 `main` 而没有别的函数，因为其余四个 ledger 函数都在动态库中。`__stubs` 位于 `0x100000658`，长 84 字节，包含七个 12 字节的桩。`__DATA_CONST` 始于 `0x100004000`，内含 64 字节的 `__got`（八个类型为 `S_NON_LAZY_SYMBOL_POINTERS` 的指针槽位）与 32 字节的 `__const`（存放 `main.c` 中的 `fns[]` 与 `names[]` 数组）。

### 手工解码一个桩（One stub, by hand）

`_puts` 的桩位于 `0x100000694`：

```text
    30 00 00 90    adrp x16, 0x100004000
    10 1e 40 f9    ldr  x16, [x16, #0x38]
    00 02 1f d6    br   x16
```

`0x90000030` 是 `adrp`。低 5 位 16 指定该寄存器；位 30 至 29 的 `immlo` 为 0，位 23 至 5 的 `immhi` 为 1；页偏移为 `immhi << 2 | immlo = 4` 页（每页 4,096 字节），因此目标页为指令所在页 `0x100000000` 加上 `0x4000`。`0xf9401e10` 是按 8 缩放的无符号 12 位偏移 `ldr`：位 21 至 10 为 7，乘以 8 得 `0x38`，因此从 `0x100004038` 加载。`0xd61f0200` 是 `br x16`。ld64 源码中的 arm64 桩 `StubAtom` 正是这三条指令。

哪个名称对应哪个槽位由间接符号表决定。`LC_DYSYMTAB` 指向 15 个符号表索引。桩节在 `reserved1` 中指明其索引段从何处开始，在 `reserved2` 中指明每个桩的大小（12）；指针节则使用 `reserved1` 与每槽位 8 字节的步长。`__stubs` 始于索引 0，`__got` 始于索引 7，因此 5 号桩映射到符号表第 10 项 `_puts`，而 `__got` 的 7 号槽位也映射到同一项。`otool -Iv` 会打印这两段映射，`indirect_table()` 精确复现了每一行。

### 二级命名空间（Two-level namespace）

`nm -m` 打印出 `(undefined) external _puts (from libSystem)` 与 `(undefined) external _grade (from libledger)`。所属库信息直接保存在符号记录中。`nlist.h` 将 `GET_LIBRARY_ORDINAL(n_desc)` 定义为 `n_desc` 的第 15 至 8 位：1 代表第一条 `LC_LOAD_DYLIB`，2 代表第二条，`0xfe` 代表动态查找，`0xff` 代表主可执行文件。`ld(1)` 手册写道：“在默认开启 -two_levelnamespace 时，链接器只会在命令行指定的动态库中查找符号，并记录符号是在哪个动态库中找到的。”`nm_lines()` 根据 `n_type`、`n_sect`、`n_desc` 与 `n_value` 渲染全部十二条记录，测试套件逐行对比其输出与捕获的 `nm -m`。若加上 `-Wl,-flat_namespace` 重新链接并用 `otool -h` 查看，就会发现 `MH_TWOLEVEL` 标志位消失了。

## 逐字节解析链式修正（Chained Fixups, Byte for Byte）

`LC_DYLD_CHAINED_FIXUPS` 是一条 `linkedit_data_command`：`dataoff 0x8000`、`datasize 208`。这 208 个字节遵循 `fixup-chains.h`。

头部是七个 32 位字段：`fixups_version 0`、`starts_offset 32`、`imports_offset 80`、`symbols_offset 112`、`imports_count 8`、`imports_format 1`（`DYLD_CHAINED_IMPORT`）、`symbols_format 0`（未压缩）。`llvm-objdump --macho --chained-fixups` 打印这七个数值，测试套件对它们逐一比对。

偏移 32 处是 `dyld_chained_starts_in_image`：`seg_count 4` 加四个偏移（每段一个，无修正的段为 0）。只有 `__DATA_CONST` 非零。它的 `dyld_chained_starts_in_segment` 内容为：`size 24`、`page_size 0x4000`、`pointer_format 6`（`DYLD_CHAINED_PTR_64_OFFSET`，“目标是虚拟内存偏移”）、`segment_offset 0x4000`、`max_valid_pointer 0`、`page_count 1`，以及一个为 0 的 `page_start`。若值为 `DYLD_CHAINED_PTR_START_NONE`（`0xffff`），则表示该页没有修正项。

链表从文件偏移 `0x4000 + 0` 开始。每个 64 位字同时编码两件事：在此写入什么，以及下一个字在哪里。

```text
  dyld_chained_ptr_64_bind    ordinal:24  addend:8  reserved:19  next:12  bind:1 = 1
  dyld_chained_ptr_64_rebase  target:36   high8:8   reserved:7   next:12  bind:1 = 0
```

读取第一个字 `0x8010000000000000`：第 63 位置 1，属于绑定（Bind）；位 62 至 51 的 `next` 为 `0x002`，以 4 字节为单位，因此下一条修正位于 8 字节之后；序号为 0。读取 `0x4058` 处的第十二个字 `0x00000000000006db`：第 63 位清零，属于重定基址（Rebase）；`next` 为 0，链表到此结束；目标 `0x6db` 是虚拟内存偏移，加上映像基址 `0x100000000` 即为 `__cstring` 中的字符串 "odd"（`0x1000006db`）。它前面的那个字 `0x00100000000006d6` 则把 `names[0]` 重定基址到 "even"。

整条链表共访问十二个字：`__got` 中序号 0 至 7 的八次绑定、`__const` 中序号为 0 的两次绑定（`fns[]` 的两项都指向 `_grade`），以及 `names[]` 的两次重定基址。`chained_fixups()` 返回每个字的文件偏移与原始字值，测试套件将这十二对 `(offset, raw)` 与 `dyld_info -fixup_chain_details` 逐一核对——后者对第一项打印 `raw: 0x8010000000000000 bind: (next: 002, bindOrdinal: 0x000000)`。

偏移 80 处的导入表包含八个 32 位条目：`lib_ordinal:8`、`weak_import:1`、`name_offset:23`，名称表位于偏移 112。序号 0 至 3 是来自库 1 的 `_grade`、`_grade_label`、`_percent_change`、`_total`；序号 4 至 7 是来自库 2 的 `___stack_chk_fail`、`___stack_chk_guard`、`_printf`、`_puts`。`fixup_rows()` 将两张表联结成 `dyld_info -fixups` 打印的文本行，例如 `__DATA_CONST __got 0x100004038 bind libSystem/_puts`，测试套件核对全部十二行。

因此 `0x100004038` 处那个看似“损坏的指针”其实是 7 号导入。dyld 在加载时遍历一次这条链表，并把 `_puts` 的地址写入该槽位。Apple 在 WWDC22 演讲中这样概括：“在 DATA 中的 64 位指针位置里，一部分比特位存放到下一条修正位置的偏移，其中还打包了一位用来区分该修正是 bind 还是 rebase。”Xcode 13 将此格式设为部署目标 macOS 12 或 iOS 15 的默认格式，Xcode 13.3 将其扩展到 macOS 11 和 iOS 13.4。该格式不再支持延迟绑定，所有槽位在 `main` 运行前均已绑定完成。

### 它替代了哪种旧布局（The layout it replaced）

`ledger_main_nochain` 是加上 `-Wl,-no_fixup_chains` 链接出的同一程序。它改用 `LC_DYLD_INFO_ONLY`，携带四张字节编码表：rebase 8 字节、bind 72 字节、lazy bind 120 字节、export 64 字节。它还多了三个链式文件所没有的节：`__TEXT,__stub_helper`（108 字节）、仅 16 字节存放 `___stack_chk_guard` 与 `dyld_stub_binder` 的 `__got`，以及 `__DATA,__la_symbol_ptr`（56 字节，七个槽位）。`dyld_info -fixups` 列出七条 `lazy-bind` 记录以及七条将每个延迟槽位指向 `__stub_helper` 中各自跳板的 rebase 记录。跳板压入索引并跳往 `dyld_stub_binder`，后者解析符号名并写入槽位。这正是上一节 ELF 的 PLT 与 GOT 在 Mach-O 中的对应形态：`__la_symbol_ptr` 相当于 `.got.plt`，`__stub_helper` 相当于 PLT0 加 `pushq $index`，而 `dyld_stub_binder` 相当于 `_dl_runtime_resolve`。`code/main.py` 报告该文件的偏移与各节，但不解码绑定操作码——实践实验会要求你完成这部分解码。

### 导出前缀树（The exports trie）

`LC_DYLD_EXPORTS_TRIE` 是一棵前缀树。每个节点包含一个 uleb128 终止大小（若非零，则紧跟 uleb128 标志与 uleb128 偏移），接着是一字节的子节点计数，对每个子节点有一条字符串边与一个 uleb128 子节点偏移。`exports_trie()` 遍历该树：在 `libledger.dylib` 上返回 `_percent_change 0x410`、`_grade 0x428`、`_total 0x464`、`_grade_label 0x498`，正是 `dyld_info -exports` 打印的四个偏移；在主可执行文件上则返回 `__mh_execute_header`、`_fns` 和 `_main`。

## strip 留下了什么（What strip Leaves）

Apple 的 `strip(1)` 手册指出，对动态链接可执行文件不带选项运行时，其行为等同于 `-u -r`：保留未定义符号以及被动态引用的符号。`-x` 移除局部符号，`-N` 移除整个符号表与字符串表。“对于动态共享库，最高剥离级别通常是 -x”，因为“只有全局符号会被动态链接过程使用”。

在我们的夹具上实测结果如下。`strip ledger_main` 将 `LC_SYMTAB` 从 12 条缩减为 10 条，移除了 `_main`、`_fns` 和 `_names`。八个未定义导入符号得以保留，因为 dyld 需要它们的名字进行绑定；`__mh_execute_header` 因其带有 `REFERENCED_DYNAMICALLY` 标志而保留。第十条记录是一个类型为 `N_OPT`、名称为 `radr://5614542` 的 stab 调试条目，Apple 工具会写入它以确保符号表不为空，`nm` 不会打印它。被剥离的程序运行输出与原程序完全相同的三行文本并退出码为 0，而 `LC_FUNCTION_STARTS` 仍保留了一个起始位置 `main`。

不带选项运行 `strip libledger.dylib` 甚至比手册常说的 `-x` 剥离得更彻底：`LC_SYMTAB` 变为 0 条记录，`nm` 直接输出 "no symbols"。但导出前缀树依然在相同偏移处列出全部四个函数，因为 dyld 是通过前缀树而非 `LC_SYMTAB` 绑定符号的，且 `LC_FUNCTION_STARTS` 依然保留四个起始位置。实验 C 会用一份新的 `main.c` 链接这个被剥离的动态库，证明链接编辑器同样依靠导出前缀树工作。

| 项目 | `--strip-all` 后的 ELF | PE 映像 | `strip` 后的 Mach-O |
|---|---|---|---|
| 静态符号表 | 消失 | 映像中从不存在 | 局部与已定义符号消失，未定义导入保留 |
| 加载器绑定的名称 | 保留 `.dynsym` 与 `.dynstr` | 保留导入目录 | 导入留在 `LC_SYMTAB` 与链式导入表中 |
| 导出名称 | 保留 `.dynsym` | 保留导出目录 | 保留导出前缀树 |
| 函数起始位置 | 保留 `.eh_frame` FDE（除非编译时禁用展开表） | 非叶函数保留 `.pdata` | 保留 `LC_FUNCTION_STARTS` |
| 调试信息 | `.debug_*` 消失 | 位于 PDB，不在映像中 | 位于 dSYM，不在映像中 |
| 节头或加载命令头 | 保留（除非使用 `--strip-section-headers`） | 保留 | 保留 |

## 在没有符号时寻找函数（Finding Functions Without Symbols）

`static-arm64-O2` 将 `main-arm64-O2.o` 与 `ledger-arm64-O2.o` 静态链接成一个在 `__text` 中包含五个函数的可执行文件。未剥离版本上的 `nm -n` 是真值基准：`_main` 在 `0x100000500`（244 字节）、`_percent_change` 在 `0x1000005f4`（24 字节）、`_grade` 在 `0x10000060c`（60 字节）、`_total` 在 `0x100000648`（248 字节）、`_grade_label` 在 `0x100000740`（72 字节）。`static-arm64-O2.stripped` 在 `__text` 内没有任何 `N_SECT` 符号。`FunctionFinder` 在其上运行四种方法，并由 `score()` 将每组结果与真值比对。

### LC_FUNCTION_STARTS

该命令指向 `__LINKEDIT` 中的九个字节：`80 0a f4 01 18 3c f8 01 00`。其格式为 uleb128 增量序列，首项相对于 `__TEXT` 基址：`80 0a` 为 `0x500`，故第一个起点为 `0x100000500`；`f4 01` 为 `0xf4`，得 `0x1000005f4`；`18` 得 `0x10000060c`；`3c` 得 `0x100000648`；`f8 01` 得 `0x100000740`；`00` 结束列表。在 `-O0` 与 `-O2` 下均达到 5/5 召回且零误报。链接编辑器为栈展开器与崩溃报告器写入这张表，`strip` 不会碰它。Ghidra 的 "Mach-O Function Starts" 分析器读取它，`dyld_info -function_starts` 打印它，LIEF 也以 `function_starts` 属性暴露它。

### 序言扫描（Prologue scans）

Ghidra 的 AARCH64 函数起始模式以 `fd 7b bf a9`（即 `stp x29, x30, [sp, #-0x10]!`）开头。但在我们的文件上，它在两个优化级别均只找到 0/5：clang 先发射 `sub sp, sp, #N`，再用正偏移发射 `stp x29, x30, [sp, #M]`，根本不会出现前索引形式。改用匹配 `sub sp, sp, #imm` 的掩码 `(word & 0xff0003ff) == 0xd10003ff`，在每个函数都建立栈帧的 `-O0` 下能找到 5/5，但在 `-O2` 下只能找到 1/5——因为 `percent_change`、`grade`、`total` 和 `grade_label` 都是完全没有栈帧的叶函数（`percent_change` 以 `cbz w0, ...` 开头）。序言扫描只能找到编译器选择发射的序言，而第 38 课已经展示了编译器有多频繁地省略序言。

由于程序很小，上述两种扫描都没有产生误报。但像 x86-64 上 `push rbp` 对应的单字节模式 `55` 会频繁命中其他指令内部，正因如此，Ghidra 的 x86-64 模式文件会将 `55 48 89 e5` 等后置模式与前一个函数结尾必须出现的 `ret` 或 `nop` 等前置模式配对使用。

### 调用目标（Call targets）

`__text` 中的每一条 `bl` 指令都指向一个函数起始位置，因为编译器在编译 C 代码时不会生成跳入函数体中部的 `bl`。其编码为 `0x94000000` 加 26 位有符号字偏移。`0x1000005a0` 处的 `bl` 字节为 `3d 00 00 94`：`0x3d` 即 61，乘以 4 得 `0xf4`，因此目标是 `0x100000694`——在 `ledger_main` 中即为 `_puts` 的桩。在静态构建中，`call_targets()` 收集所有落在 `__text` 内的目标、剔除落在 `__stubs` 中的桩，并加上 `LC_MAIN` 入口点（因为没有任何代码调用 `main`），最终在两个优化级别均找齐 5/5。Nucleus（Andriesse、Slowinska、Bos，2017）正是基于这一思想构建编译器生成代码的函数检测，而 Andriesse 等人于 2016 年实测表明，确定函数边界正是反汇编中最困难的环节，甚至比确定指令边界更难。

## FLIRT 风格的签名（A FLIRT-Shaped Signature）

Hex-Rays 文档这样描述 FLIRT：一条模式是“函数的前 32 字节，其中所有可变字节（Variant bytes）均被标记”；可变字节源自修正项与外部引用；模式组织成一棵树，并在模式之外“从第 33 字节开始到第一个可变字节为止计算 CRC16”并保存该长度。如果两个函数拥有相同的模式和 CRC，则利用两者不同的某个尾部字节（Tail byte）加以区分，若仍相同则比对它们引用的名称；实在无法区分的碰撞则“交由人类智慧解决”。长度不足 4 字节且无外部引用的函数会被排除，同时“签名文件不包含原库中的任何字节，仅保留函数名称”。

`signatures_from_object()` 基于 `ledger-arm64-O2.o` 与 `main-arm64-O2.o` 构造这套签名，正如 FLAIR 从库的目标文件生成签名一样。每条 `relocation_info` 记录覆盖一个 4 字节字，这些字节就被标记为可变。rizin 解析器文档记载的 `.pat` 行格式依次为：模式、CRC 长度、CRC16、函数长度、`:0000` 加函数名，以及每个引用名称对应的 `^offset name`：

```text
A00000342800004B890C8052087D091B000DC01AC0035FD6 00 0000 0018 :0000 _percent_change
E8CC8C52C8CCAC72087C289B09FD7FD308FD62930801090B081900511F110071 04 9AAF 003C :0000 _grade ^0000 l_switch.table.grade ^0001 l_switch.table.grade
E8CC8C52C8CCAC72087C289B09FD7FD308FD62930801090B081900511F110071 04 9AAF 0048 :0000 _grade_label ^0000 l_switch.table.grade_label ^0001 l_switch.table.grade_label ^0002 _labels ^0003 _labels
```

`_percent_change` 总长 24 字节，因此整个函数都在模式内，CRC 长度为 0。`_grade` 长 60 字节，其第一条重定位在字节 36 处，因此 CRC 覆盖 4 个字节。这里使用的 CRC16 是公开 `.pat` 解析器采用的算法：多项式 `0x8408`、初值 `0xffff`、按位取反后交换高低两字节；它对 ASCII 字符串 "123456789" 的结果是 `0x6e90`，测试套件已锁定这一检验值。

`match_signatures()` 在剥离二进制的每个函数起始位置逐一尝试每条签名，先匹配模式，再匹配 CRC。在 `-O0` 下五个函数全部直接命名，没有任何碰撞。在 `-O2` 下上述两行发生了碰撞：`grade_label` 内联了 `grade`，使得两个函数共享前 36 字节以及全部 4 个 CRC 字节，两条签名在 `0x10000060c` 和 `0x100000740` 两处同时命中。尾部字节将它们区分开：第 44 字节在 `_grade` 中是 `20`，在 `_grade_label` 中是 `28`（对应 `ldr w0, [x9, w8, uxtw #2]` 与 `ldr x8, [x9, w8, uxtw #3]`），且两者长度分别是 60 与 72。报告记录了两处碰撞及做出裁决的字节，最终在两个优化级别都正确命名了 5/5。

单元测试 `test_object_bytes_equal_linked_bytes_outside_relocated_words` 验证了这一前提：目标文件中每个非可变字节都与链接后可执行文件中对应偏移的字节完全相同，链接器只修改了带重定位的字。`_total` 没有任何重定位，也就没有任何可变字节。

### 各工具如何实现同一思路（What the tools do with the same idea）

IDA Pro 9.4 按处理器随附 FLIRT 签名与生成工具 `sigmake`；IDA Free 仅限非商用的 x86 与 x86-64。Lumina 是以函数 MD5 为键存储元数据的服务器，会跳过不足 32 字节的函数。Ghidra 12.1.4（Apache-2.0）提供 Function ID：对助记符与寻址模式计算“对链接改动稳健”的完整哈希，外加纳入常量操作数的特定哈希，按匹配指令数计分并以调用者/被调用者函数作为决胜条件；其随附库只覆盖 Visual Studio 运行库，需要从自有二进制填充自己的数据库。Binary Ninja 6.0 Krypton（商业软件，含免费版）采用 WARP（Apache-2.0）：函数 GUID 是对各基本块 GUID 计算的 UUIDv5，每个块 GUID 则是将“所有可重定位指令”归零并剔除 NOP 后对块字节计算的 UUIDv5，同时将主调、被调及相邻函数作为约束。BinDiff 8（Apache-2.0）按固定步骤顺序在两个二进制间匹配函数，从哈希匹配、流图 MD 索引一直到调用序列匹配，并依据匹配的边、块、指令与流图 MD 索引计算相似度权重。Diaphora 3.4.3（AGPL-3.0，仅限 IDA）引入小素数乘积（Small primes product），将每个助记符映射为一个素数，函数即其乘积，形成与顺序无关的多重集指纹。radare2 6.2.4（LGPL-3.0）拥有 zignatures（`zg`、`z/`、`zb`）并能用 `zfs` 读取 FLIRT `.sig` 文件；rizin 0.9.1（LGPL-3.0）则可用 `Fc` 从已打开二进制创建 `.pat` 或 `.sig` 并用 `Fs` 应用。

IDA 与 Binary Ninja 为闭源工具，此处仅依据文档描述；本机未安装 radare2 与 rizin，其命令引自官方手册与源码。在这些夹具上实际运行的工具包括 Apple 命令行工具中的 `clang`、`ld`、`llvm-objdump`、`otool`、`nm`、`strip` 和 `dyld_info`，以及通过探针调用的 LIEF 1.0.0、pyelftools 0.33 与 pefile 2024.8.26。LIEF 读取了本课的全部格式（包括自 0.17.0 起支持的 COFF 目标文件），并在 `ledger_main` 上准确报告十次绑定与两次重定基址——与十二条修正项完全一致。pyelftools 仅读取了 ELF 文件。pefile 对 `main-x86_64.obj` 抛出 `PEFormatError: 'DOS Header magic not found.'` 而拒绝读取，但正常读取了微型 PE 映像。

## 动手实现（Build It）

运行演示：

```bash
cd phases/13-tools-and-protocols/40-linking-loading-and-stripped-binaries
python3 code/main.py
npx tsx code/main.ts
```

输出是一份包含五部分的 JSON 报告。`elf` 包含两个目标文件的重定位计数、链接规划，以及 `tiny-dyn-x86_64` 的动态节、PLT 与 GOT；`coff` 包含两个目标文件的节、重定位、函数与未定义名称；`pe` 包含 `tiny-x86_64.exe` 的头、目录、导入、导出、基址重定位与 IAT 调用；`macho` 包含 `ledger_main` 的桩、链式修正、修正行与导出，以及 `ledger_main_nochain` 的旧版布局、动态库与两份剥离对比报告；`identification` 则包含 `-O0` 与 `-O2` 下的真值、四种带评分的方法，以及带碰撞记录的签名匹配。

预期结构：

```json
{
  "elf": {"linkPlan": {"pltSymbols": ["puts", "printf"], "sizes": {".plt": 48, ".got.plt": 40, ".rela.plt": 48, ".rela.dyn": 48}, "...": "..."}, "tiny-dyn-x86_64": {"...": "..."}},
  "coff": {"main-x86_64.obj": {"...": "..."}},
  "pe": {"imports": [{"dll": "msvcrt.dll", "iat": "0x2040", "...": "..."}], "...": "..."},
  "macho": {"ledger_main": {"flags": "0x200085", "fixupRows": ["__DATA_CONST __got 0x100004000 bind libledger/_grade", "..."], "...": "..."}, "strip": {"...": "..."}},
  "identification": {"O2": {"methods": {"functionStarts": {"recall": "5/5"}, "prologueSub": {"recall": "1/5"}, "...": "..."}, "correctNames": 5}}
}
```

按以下顺序阅读 `code/main.py`：

1. `ElfFile` 读取文件头、节、两张符号表与重定位；`dynamic_entries()`、`jump_slots()`、`plt_entries()` 与 `plt0()` 解析已链接映像。
2. `plan_dynamic_link()` 将表 4.9 与第 5.2 节的规则应用于可重定位目标文件的重定位记录。
3. `CoffObject` 读取文件头、节表、带辅助记录的 18 字节符号，以及 10 字节重定位。
4. `PeImage` 读取 MS-DOS 存根、PE 签名、可选头、数据目录、节，以及导入、导出和基址重定位目录，`iat_calls()` 解码 `ff 15`。
5. `MachoFile` 读取加载命令、段、`nlist` 记录、间接符号表、桩、链式修正、导出前缀树与目标文件重定位。
6. `FunctionFinder` 运行四种起始位置查找器，由 `score()` 对照真值打分。
7. `signatures_from_object()` 与 `match_signatures()` 构建并应用 FLIRT 风格的签名。
8. 各个 `parse_*` 函数解析测试套件用于对比的捕获工具文本。

更多子命令：`python3 code/main.py elf FILE`、`coff FILE`、`pe FILE` 与 `macho FILE` 打印单份报告；`python3 code/main.py plan OBJECT...` 为任意一组 ELF 目标文件生成链接规划；`python3 code/main.py functions STRIPPED UNSTRIPPED OBJECT...` 在你自己的另一组构建产物上为查找器与签名打分。

## 实际应用（Use It）

按以下顺序在你自己编译的程序上使用这些解析器：

1. 先读文件头并明确格式与文件类型：可重定位目标、可执行文件还是共享库。解析器会拒绝未知结构，而这种拒绝本身就是重要信号。
2. 列出导入表及其提供方：`DT_NEEDED` 与 `.dynsym`、PE 导入目录，或链式导入表与 `LC_LOAD_DYLIB`。凡是指向该列表中名称的调用都会跨越映像边界。
3. 手工追踪一次调用直达其槽位。写下调用点字节、桩或 PLT 字节、槽位地址、文件中的原始字，以及加载器运行时写入的内容。如果文件中的字看起来像乱码，在称其为垃圾数据前先按修正项格式解码。
4. 对比符号表与导出表和函数起始表。加载器所需的名称会经受住 `strip`，仅调试器所需的名称则不会。指出消失的名称原本属于哪一类。
5. 在被剥离符号的构建产物上运行所有可用的查找器，并在仍持有未剥离孪生文件时对照评分。优先使用链接器写入的表（`LC_FUNCTION_STARTS`、`.pdata` 或 `.eh_frame`）而非字节模式，并用调用目标补全缺口。
6. 从你自己的目标文件生成签名并匹配。记录每一次碰撞以及拆解它的字节。两个签名共同认领的名称在尾部字节或引用名称作出裁决前仍属于未知。

请随文件一并保存捕获的工具文本。工具链升级时重新捕获，因为清单变了，夹具也就变了。

## 交互实验（Interactive Lab）

### 实验 A：手工追踪 PLT（Lab A: the PLT by hand）

在 `code` 目录中启动 Python：

```bash
cd phases/13-tools-and-protocols/40-linking-loading-and-stripped-binaries/code
python3 -q
```

运行：

```python
from main import *
elf = load_elf("tiny-dyn-x86_64")
[(e.tag_name, e.text) for e in elf.dynamic_entries()]
elf.plt0()
[(e.symbol, hex(e.address), hex(e.slot), hex(e.slot_initial)) for e in elf.plt_entries()]
[hex(w) for w in elf.got_plt_words()]
```

在每次调用前，先根据上文给出的字节自己算出答案。随后将 `build_tiny_dyn_elf.py` 中的 `IMPORTS` 改为三个名称并重新生成，在读取之前先预测 `.plt`、`.got.plt` 与 `.rela.plt` 的新大小。

### 实验 B：一条链式修正（Lab B: one chained fixup）

```python
exe = load_macho("ledger_main")
stub = next(s for s in exe.stubs() if s.symbol == "_puts")
stub.lines()
raw = int.from_bytes(exe.read(stub.slot, 8), "little")
hex(raw), raw >> 63, (raw >> 51) & 0xfff, raw & 0xffffff
[(i.index, i.name, i.library) for i in exe.chained_fixups()["imports"]]
```

先在纸上解码该绑定字：绑定标志位、以 4 字节为单位的 `next` 字段、导入序号。随后读取 8 字节之后的字，确认它就是下一条修正项。最后读取 `0x100004058` 处链表末尾的字，并解释为什么它的 `next` 为零。

### 实验 C：剥离与重链接（Lab C: strip and relink）

在 fixtures 目录中，针对完全剥离的动态库重新链接一个新程序：

```bash
cd phases/13-tools-and-protocols/40-linking-loading-and-stripped-binaries/code/fixtures
clang -target arm64-apple-macos -O1 main.c -L. -lledger.stripped -Wl,-rpath,@executable_path -o /tmp/relinked
nm /tmp/relinked | grep ' U '
dyld_info -exports libledger.stripped.dylib
```

尽管该动态库的 `LC_SYMTAB` 为空，链接依然成功，因为链接编辑器读取的是导出前缀树。接着运行 `python3 ../main.py macho libledger.stripped.dylib`，对比 `symtab`、`exports` 和 `functionStarts`。随后改用 `-N` 剥离静态构建版本，观察 `dyld_info -function_starts` 依然打印出了什么。

### 实验 D：签名碰撞（Lab D: the collision）

```python
from main import *
stripped = load_macho("static-arm64-O2.stripped")
sigs = signatures_from_object(load_macho("ledger-arm64-O2.o"))
[s.pat_line() for s in sigs]
starts = FunctionFinder(stripped).function_starts()
match_signatures(sigs, stripped, starts)
```

阅读两条碰撞记录。随后从 `ledger-arm64-O0.o` 生成签名并匹配 `static-arm64-O0.stripped`，从 `.pat` 行解释为什么 `-O0` 下没有发生碰撞。接着把 `PATTERN_LENGTH` 缩短到 16，数一数有多少个函数发生碰撞。

## 实践实验（Practice Lab）

解码旧版绑定表，并补齐 PE 函数查找器。

要求：

- 将 `ledger_main_nochain` 中 `LC_DYLD_INFO_ONLY` 的 rebase、bind 与 lazy bind 操作码流解码为包含段、节、地址、类型与目标的行记录，使其与捕获的 `dyld_info -fixups` 文本中的 21 行完全一致。
- 向 `build_tiny_dyn_elf.py` 添加 `PT_GNU_RELRO` 程序头以及带 `DF_BIND_NOW` 的 `DT_FLAGS`，将 `.got.plt` 移入受保护范围，并让 `llvm-objdump -p` 显示出新程序头。在 fixtures README 中说明这复现了完全 RELRO 的哪一部分，而哪一部分只能由 glibc 在运行时执行。
- 为 PE32+ 映像编写 `.pdata` 解析器以及利用 `RUNTIME_FUNCTION` 起始地址的函数查找器。不使用 `-fno-asynchronous-unwind-tables` 运行 `clang -target x86_64-pc-windows-msvc -c` 编译一个目标文件，读取其 `.pdata` 重定位，并指出其中哪些函数是该表省略掉的叶函数。
- 为每个新增解析器编写对照捕获工具文本的测试。

完成标准是：`python3 code/main.py macho ledger_main_nochain` 打印出与 `dyld_info` 完全相同的 21 条修正行，微型 ELF 带有 `llvm-objdump` 可列出的 `PT_GNU_RELRO`，且 `.pdata` 查找器能命名其覆盖的函数并列出其遗漏的叶函数。

## 交付物（Lesson Artifact）

本课包含 `outputs/skill-linking-loading-and-stripped-binaries.md`。你可以用它将自行编译的程序转化为带有提供方的导入列表、一次追踪至加载器填充槽位的完整调用路径、`strip` 移除与保留内容的对照记录，以及在被剥离构建中带评分的函数起始位置与名称恢复报告。它要求以未剥离的孪生文件作为真值基准、每项主张都有捕获工具输出支撑，并记录每一次签名碰撞。

## 验证结果（Verify It）

运行演示与确定性测试套件：

```bash
cd phases/13-tools-and-protocols/40-linking-loading-and-stripped-binaries
python3 code/main.py
npx tsx code/main.ts
python3 code/tests/test_main.py
```

验证应证明：

- `tiny-dyn-x86_64` 的动态节逐标签匹配 `llvm-objdump -p`，且 `DT_FLAGS_1` 带有 `DF_1_PIE`
- 两条 `R_X86_64_JUMP_SLOT` 记录匹配 `llvm-objdump -R` 并指向 `puts` 与 `exit`
- PLT0 压入 GOT+8 并经 GOT+16 跳转，每个条目读取自身槽位并压入索引，且每个槽位在文件中存放各自 `pushq` 的地址
- 微型 ELF 的节与程序头匹配 `llvm-objdump -h -p`
- 两个 ELF 目标文件的重定位记录匹配 `llvm-objdump -r`
- 链接规划找出 2 个 PLT 符号、4 次直接调用、2 条相对重定位，以及微型映像的各节大小
- COFF 节表、含辅助记录的 37 条符号记录以及重定位匹配 `llvm-objdump -h -t -r`，且 `/16` 解析为 `.llvm_addrsig`
- `ledger` 的三条 COFF `REL32` 记录位于与三条 ELF `PC32` 相同的三个偏移处
- PE 文件头、`DllCharacteristics` 与数据目录匹配 `llvm-objdump -p`
- 导入目录、提示/名称条目与 IAT 匹配 `llvm-objdump` 与 `pefile`，且绑定前 IAT 与查找表相等
- 导出目录与 `DIR64` 基址重定位正确解码，且重定位指针指向字符串 "linked by hand"
- RVA `0x100b` 处的 `ff 15` 解析为 `puts` 的 IAT 槽位
- Mach-O 标志、19 个加载命令名称以及两个依赖库匹配 `otool`
- 七个桩解码至八个 `__got` 槽位，且间接符号表匹配 `otool -Iv`
- 链式修正头匹配 `llvm-objdump --macho --chained-fixups`
- 链表遍历复现 `dyld_info -fixup_chain_details` 的全部十二个原始字
- 修正行与导入表匹配 `dyld_info -fixups` 与 `-imports`
- 动态库及其剥离副本的导出前缀树匹配 `dyld_info -exports`
- 主可执行文件及其剥离副本的 `nm_lines()` 等于 `nm -m`
- `strip` 移除了 `_main`、`_fns` 与 `_names`，保留九个名称和一条 `radr://5614542` stab 记录，且剥离后程序输出完全不变
- 旧版布局包含 `LC_DYLD_INFO_ONLY`、七个延迟指针，以及指向 `__stub_helper` 的重定基址
- arm64 目标文件重定位匹配 `llvm-objdump -r`
- `LC_FUNCTION_STARTS` 在两个优化级别均恢复 5/5，且等于 `nm` 与 `dyld_info -function_starts`
- `sub sp` 扫描在 `-O0` 下找到 5/5、在 `-O2` 下找到 1/5，而 `stp` 帧扫描未找到任何函数
- `bl` 目标加上 `LC_MAIN` 入口恢复 5/5
- 签名在两个级别都正确命名全部五个函数，并记录由第 44 字节拆解的 `grade` 碰撞
- "123456789" 的 CRC16 为 `0x6e90`，且 `main` 中 GOT 加载指令对下的八个字节标记为可变
- 除可变字节外，每个目标文件字节都等于链接后映像中的对应字节
- 演示输出与交互图数据报告相同的地址，且站点模块在 ES5 中嵌入相同数据

## 生产故障模式（Production Failure Modes）

| 故障 | 薄弱工具的说法 | 分析器必须证明的事实 |
|---|---|---|
| `bl` 或 `call` 落入桩代码 | “调用 0x694 处的未命名函数” | 桩代码字节、其加载的槽位，以及该槽位绑定的导入符号 |
| 直接从文件读取 GOT 字 | “指向损坏指针 0x8010000000000007” | 第 63 位为绑定，`next` 为 2，序号 7 是来自库 2 的 `_puts` |
| 目标文件中出现 `PLT32` | “每次调用都走 PLT” | 输入中已定义的符号会归约为直接距离，只有未定义符号才建 PLT |
| 把部分 RELRO 误当成完全 RELRO | “GOT 是只读的” | 若无 `-z now`，前三个保留槽位之外的 `.got.plt` 槽位仍在 `PT_GNU_RELRO` 之外 |
| 对比 COFF `REL32` 与 ELF `PC32` | “Windows 构建的重定位位置不同” | 偏移完全相同，只是 `-4` 分别存在 ELF 加数与 COFF 指令字段里 |
| 在加载前读取 IAT | “导入表指向字符串” | 绑定前 IAT 与查找表相同，那些字符串实际上是提示/名称条目 |
| 面对剥离后的动态库 | “没有符号，什么都没导出” | 导出前缀树与 `LC_FUNCTION_STARTS` 列出了每一个函数 |
| 对剥离后的可执行文件跑 `nm` | “只有一个函数” | `LC_FUNCTION_STARTS` 仅用九字节就列出了五个起始位置 |
| 在 `-O2` 下做序言扫描 | “只有一个函数” | 四个叶函数没有栈帧，需要靠调用目标与起始位置表找回 |
| 两个函数共享前 36 字节 | “grade_label 就是 grade” | 第 44 字节的尾部差异以及 60 与 72 的长度区分了这场碰撞 |
| 引用另一台机器构建的工具数字 | 直接照抄本文中的数字 | 必须从你自己的夹具重新捕获每份清单 |

## 运维规则（Operational Rule）

将每一次外部调用从调用点一路追踪到加载器填充的槽位，并在将该槽位里的字节当成地址之前先按格式规范解码。只有在记录完加载器仍需依赖的信息之后再执行剥离。优先从链接器写入的元数据表恢复函数起始位置，再辅以字节扫描；对照带符号的孪生文件为每种查找器打分，并记下每一次签名碰撞及拆分它的字节。

## 延伸阅读（Further Reading）

- [System V gABI 第 5 章：程序加载与动态链接](https://www.sco.com/developers/gabi/latest/ch5.dynamic.html)
- [System V AMD64 ABI 处理器补充规范：第 5.2 节与表 4.9](https://gitlab.com/x86-psABIs/x86-64-ABI)
- [Drepper，《How To Write Shared Libraries》第 4.1.2 版](https://akkadia.org/drepper/dsohowto.pdf)
- [Drepper，《ELF Symbol Versioning》](https://akkadia.org/drepper/symbol-versioning)
- [Jelinek，《Little hardening DSOs/executables against exploits》，binutils 邮件列表（2004-01-06）](https://www.sourceware.org/ml/binutils/2004-01/msg00070.html)
- [Taylor，《Linker relro》（2008）](https://www.airs.com/blog/archives/189)
- [binutils 提交 bd7ab16b：为调用使用 PLT32（2018-02-13）](https://gnu.googlesource.com/binutils-gdb/+/bd7ab16b4537788ad53521c45469a1bdae84ad4a) 与 [LLVM D43383](https://reviews.llvm.org/D43383)
- [GNU Binutils：strip 手册](https://sourceware.org/binutils/docs/binutils/strip.html) 与 [llvm-objcopy 命令指南](https://llvm.org/docs/CommandGuide/llvm-objcopy.html)
- [Microsoft，PE 格式规范](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format)
- [CALL 指令参考：FF /2](https://www.felixcloutier.com/x86/call)
- [Apple，mach-o/loader.h](https://github.com/apple-oss-distributions/xnu/blob/main/EXTERNAL_HEADERS/mach-o/loader.h) 与 [mach-o/nlist.h](https://github.com/apple-oss-distributions/xnu/blob/main/EXTERNAL_HEADERS/mach-o/nlist.h)
- [Apple dyld，mach-o/fixup-chains.h](https://github.com/apple-oss-distributions/dyld/blob/main/include/mach-o/fixup-chains.h)
- [Apple ld64，stub_arm64.hpp](https://github.com/apple-oss-distributions/ld64/blob/main/src/ld/passes/stubs/stub_arm64.hpp)
- [Xcode 13 发行说明：链式修正](https://developer.apple.com/documentation/xcode-release-notes/xcode-13-release-notes) 与 [WWDC22 第 110362 场《Link fast: Improve build and launch times》](https://developer.apple.com/videos/play/wwdc2022/110362/)
- [strip(1) 手册](https://keith.github.io/xcode-man-pages/strip.1.html)、[ld(1) 手册](https://keith.github.io/xcode-man-pages/ld.1.html) 与 [dyld(1) 手册](https://keith.github.io/xcode-man-pages/dyld.1.html)
- [Hex-Rays，《IDA F.L.I.R.T. Technology: In-Depth》](https://docs.hex-rays.com/core/flirt/concepts/ida-f.l.i.r.t.-technology-in-depth) 与 [Lumina 概览](https://docs.hex-rays.com/add-ons/lumina/overview)
- [Ghidra Function ID 帮助文档](https://github.com/NationalSecurityAgency/ghidra/blob/master/Ghidra/Features/FunctionID/src/main/help/help/topics/FunctionID/FunctionID.html) 与 [AARCH64 函数起始模式](https://github.com/NationalSecurityAgency/ghidra/blob/master/Ghidra/Processors/AARCH64/data/patterns/AARCH64_LE_patterns.xml)
- [Vector 35，WARP 项目](https://github.com/Vector35/warp) 与 [Binary Ninja WARP 指南](https://docs.binary.ninja/guide/warp.html)
- [BinDiff 官方手册](https://www.zynamics.com/bindiff/manual/) 与 [BinDiff 源码](https://github.com/google/bindiff)
- [Diaphora 项目仓库](https://github.com/joxeankoret/diaphora)
- [rizin pat.c（.pat 解析器）](https://github.com/rizinorg/rizin/blob/dev/librz/sign/pat.c)、[radare2 flirt.c](https://github.com/radareorg/radare2/blob/master/libr/anal/flirt.c) 与 [radare2 手册：Zignatures](https://book.rada.re/signatures/zignatures.html)
- [Andriesse 等人，《An In-Depth Analysis of Disassembly on Full-Scale x86/x64 Binaries》（USENIX Security 2016）](https://www.usenix.org/conference/usenixsecurity16/technical-sessions/presentation/andriesse) 与 [Andriesse、Slowinska、Bos，《Compiler-Agnostic Function Detection in Binaries》（EuroS&P 2017）](https://danielandriesse.com/papers/eurosp-2017.pdf)
- [Bao 等人，ByteWeight（USENIX Security 2014）](https://www.usenix.org/conference/usenixsecurity14/technical-sessions/presentation/bao) 与 [Shin、Song、Moazzezi，《Recognizing Functions in Binaries with Neural Networks》（USENIX Security 2015）](https://www.usenix.org/conference/usenixsecurity15/technical-sessions/presentation/shin)
- [LIEF 更新日志](https://lief.re/doc/latest/changelog.html)、[pyelftools](https://github.com/eliben/pyelftools) 与 [pefile](https://github.com/erocarrera/pefile)
