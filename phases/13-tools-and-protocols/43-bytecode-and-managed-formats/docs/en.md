# 超越原生机器码：Python、JVM、.NET 与 WebAssembly 字节码（Beyond Native Code: Python, JVM, .NET, and WebAssembly Bytecode）

> 字节码文件是程序本身加上编译器附带的笔记，而本课构建的读取器将展示每种容器究竟保留了哪些笔记。

**Type:** Build
**Languages:** Python, TypeScript, Java, C#, WebAssembly 文本格式
**Prerequisites:** 阶段 13 · 32（从零解析 ELF），33（反汇编与控制流）
**Time:** ~150 分钟

## 学习目标（Learning Objectives）

- 根据 PEP 552 读取 16 字节的 `.pyc` 文件头，并在不使用 `marshal` 模块的情况下对四个解释器版本写出的代码对象进行反序列化。
- 依据 JVMS 第 4 章解析 JVM 类文件：常量池、字段、方法、`Code` 属性，以及 `javac -g` 添加的各类调试表。
- 反汇编 `Ledger.class` 中的 JVM 操作码，并在同一份源码的四个构建版本上用 `javap -c` 逐条校验清单。
- 逐节读取 WebAssembly 模块，解码每个函数体，并与 `wasm-objdump -d` 对照验证结果。
- 从 PE 数据目录一路遍历 .NET 程序集的 ECMA-335 元数据，直达 `MethodDef` 表行及每个方法的 CIL 指令，并与 ILSpy 使用的读取库比对。
- 以五种容器中的同一个函数为例，度量每种格式保留了哪些名称、类型与控制流结构，又丢失了哪些信息。

## 问题（The Problem）

你编写并编译了 `ledger.py`，在 `__pycache__` 里找到了 `ledger.cpython-314.pyc`。你让智能体分析文件里有什么。智能体运行了一个反编译器，工具打印出 `Unsupported opcode` 以及一行 `# WARNING: Decompyle incomplete`。于是智能体断定这个文件被混淆了。

文件并没有被混淆。它开头的两个字节是 `2b 0e`，小端序字为 3627——这正是 CPython 3.14 写入的魔数，而那个反编译器的操作码表只更新到 3.13。出问题的是工具已经过时；智能体没有先读文件头，因而分不清两者的区别。

第 33 课展示了原生机器码会丢失什么：参数名称、类型以及变成跳转表的 `switch`。字节码容器丢失得更少，但每种容器丢失的侧重点各不相同。pyc 保留了全部变量名，却不保留任何类型；class 文件保留了类型，但只在你明确要求时才保留局部变量名；Wasm 模块保留了结构化的控制流，但除非附带自定义节，否则会丢弃名称；.NET 程序集在元数据表里保留了参数名，却把局部变量名留给了单独的文件。在弄清容器原本就存了哪些笔记之前，你无法评判任何反编译器的输出质量。

本课用 Python 标准库编写四个读取器。每个读取器都从第一个字节开始读取容器、列出指定函数，并与该格式自带工具在你自己构建的夹具上的输出逐一核对。最后一节把 `ledger` 中的 `grade` 函数在全部五种容器中的形态并排展示。

```figure
re-43-five-containers
```

## pyc 文件头即四个字（The pyc Header Is Four Words）

PEP 552 将文件头定义为四个 32 位字。第一个是魔数（magic number）。第二个是位域（bit field）：第 0 位置位表示文件基于哈希；第 1 位置位表示 `check_source`，即解释器在导入时对源码做哈希并比对。第 0 位清零时，第三、四个字分别存放源码的修改时间（mtime）和源码大小；第 0 位置位时，它们保存源码的 64 位 SipHash。

魔数定义在 `Include/internal/pycore_magic_number.h` 中。自 3.11 起的规则是 Python 3.n 从 2900 + 50n 起算，每个发布周期内每次字节码变更递增 1。实际存储的标记是 16 位魔数后跟 `\r\n`，因此以文本模式打开 pyc 会读出错误的魔数。各版本的最终数值分别为：3.11 为 3495，3.12 为 3531，3.13 为 3571，3.14 为 3627，3.15 为 3666。Python 3.15.0 于 2026-10-09 发布，构建本课夹具的机器尚未安装该版本，因此它的魔数来自头文件而非本机生成的真实文件。

夹具中为每个解释器保存了两份 pyc 文件。`compile_pyc.py` 通过 `py_compile.compile(..., dfile="ledger.py")` 生成它们，使得保存的文件名为 `ledger.py` 而非构建机器的路径。3.14 文件的前 16 个字节如下：

```text
checked-hash   2b 0e 0d 0a  03 00 00 00  c7 16 c7 fc c5 1d 81 01
timestamp      2b 0e 0d 0a  00 00 00 00  8d 60 cf 6a  f1 01 00 00
```

逐字解读时间戳文件头：`03 00 00 00` 或 `00 00 00 00` 是标志字；`8d 60 cf 6a` 即 0x6acf608d = 1791975565，是构建时 `ledger.py` 的修改时间；`f1 01 00 00` 即 497，是源码字节大小。checked-hash 文件则携带标志 3 和八字节哈希值。四个解释器在文件头中的其余字段完全一致，只有魔数字不同：

| 解释器 | 魔数字节 | 魔数值 | 文件字节数 | `grade.co_code` 字节数 | `grade` 指令数 |
|---|---|---|---|---|---|
| 3.11.14 | `a7 0d 0d 0a` | 3495 | 1054 | 80 | 31 |
| 3.12.12 | `cb 0d 0d 0a` | 3531 | 937 | 62 | 26 |
| 3.13.12 | `f3 0d 0d 0a` | 3571 | 943 | 70 | 26 |
| 3.14.6 | `2b 0e 0d 0a` | 3627 | 965 | 96 | 35 |

`code/main.py` 中的 `read_pyc_header()` 返回这些字段，并根据魔数值给出对应版本号。`importlib.util.MAGIC_NUMBER` 给出当前运行解释器的同一组四字节。`python3 code/main.py compare` 会使用 `PATH` 上找到的每个 `python3.11` 至 `python3.15` 编译源码，并把我们读取器读出的文件头与该解释器自身报告的事实并排打印出来。

## Marshal 按字段写出代码对象（Marshal Writes the Code Object Field by Field）

每个夹具文件的第 16 个字节都是 `e3`，即 `0x80 | ord('c')`：代表设置了 `FLAG_REF` 的代码对象（code object）marshal 类型码，提示读取器记住该对象供后续 `r` 反向引用使用。marshal 文档声明该格式有意不公开文档且代码对象跨版本不兼容。这两句话都属实，但该格式本身依然足够小巧可读。`Python/marshal.c` 列出了所有类型码：`N` 表示 None，`i` 表示 32 位整数，`s` 表示字节串，`z` 与 `Z` 表示短 ASCII 字符串，`(` 与 `)` 表示元组，`c` 表示代码对象，`r` 表示反向引用。容器会在读取子元素前先预留自身的引用槽位，因此读取器也必须遵循同样顺序。

`w_complex_object()` 按固定顺序写出代码对象。在 3.11 至 3.15 中，顺序依次为 32 位整数形式的 `argcount`、`posonlyargcount`、`kwonlyargcount`、`stacksize`、`flags`，接着是对象形式的 `code`、`consts`、`names`、`localsplusnames`、`localspluskinds`、`filename`、`name`、`qualname`，然后是 `firstlineno`，最后是 `linetable` 与 `exceptiontable`。从第 17 字节开始手工解码 3.14 文件的模块代码对象：

```text
00 00 00 00   argcount 0
00 00 00 00   posonlyargcount 0
00 00 00 00   kwonlyargcount 0
01 00 00 00   stacksize 1
00 00 00 00   flags 0
f3 22 00 00 00   type 's' with FLAG_REF, 34 bytes of co_code follow
80 00  52 06  74 00  52 01  17 00  74 01 ...
```

代码字节每条指令占两字节：`80 00` 是 `RESUME 0`，`52 06` 是 `LOAD_CONST 6`，`74 00` 是 `STORE_NAME 0`，`17 00` 是 `MAKE_FUNCTION`。夹具中的 3.14 清单打印了完全相同的五条模块级语句。在 `code` 之后是常量元组（其中包含四个嵌套的代码对象），再之后是 `names`：`('LABELS', 'percent_change', 'grade', 'total', 'grade_label')`。

`code/main.py` 中的 `Unmarshaller` 同时支持这种布局以及 3.9 和 3.10 使用的旧布局——在旧布局中 `nlocals`、`varnames`、`freevars` 和 `cellvars` 是各自独立的字段。它构造的 `CodeObject` 拥有与真实对象完全一致的属性名。`varnames` 会根据 `localspluskinds` 中的 `CO_FAST_LOCAL` 标志位过滤 `localsplusnames`。对于全部四个文件中的 `grade`，它都返回 `('score', 'bucket')`、`firstlineno` 为 10 以及非空的 `linetable`。测试 `test_unmarshaller_agrees_with_the_running_interpreter` 在当前运行解释器写入的文件上将其所有字段与 `marshal.loads()` 逐一比对。另外三个版本的文件只有我们的代码能读取，当前解释器下的 `marshal` 无法读取它们。

## 四个解释器，四种 grade 字节码（Four Interpreters, Four Bytecodes for grade）

dis 模块文档在每个版本上都挂着同一条警告：字节码是 CPython 的实现细节，不保证在版本间保持稳定。夹具文件清楚地展示了这对区区十一行 Python 代码意味着什么。我们为每个解释器采集了 `python3.1N -m dis ledger.py`。

在 3.11 中，`grade` 的开头如下：

```text
 11           2 LOAD_FAST                0 (score)
              4 LOAD_CONST               1 (10)
              6 BINARY_OP                2 (//)
             10 STORE_FAST               1 (bucket)
 12          12 LOAD_FAST                1 (bucket)
             14 LOAD_CONST               2 (9)
             16 COMPARE_OP               5 (>=)
             22 POP_JUMP_FORWARD_IF_FALSE     2 (to 28)
```

`BINARY_OP` 位于偏移 6，而下一条指令位于 10。两者之间的两个字节是来自 PEP 659 特化自适应解释器（specializing adaptive interpreter）的内联缓存条目。`COMPARE_OP` 位于 16 且下一条在 22，因此它占用两个缓存条目。除非传入 `show_caches=True`，否则缓存条目默认隐藏。3.12 用 `RETURN_CONST` 替换了 `LOAD_CONST` 加 `RETURN_VALUE`，将跳转重命名为 `POP_JUMP_IF_FALSE`，并将 `grade` 从 80 字节缩减到 62 字节。3.13 改用 `L1` 至 `L4` 标签代替偏移量，并为命令行提供了显示缓存的 `-C` 与显示偏移的 `-O`。3.14 再次移除了 `RETURN_CONST`，新增了 `LOAD_SMALL_INT` 与 `LOAD_FAST_BORROW`，并在每条条件跳转后插入 `NOT_TAKEN`：

```text
 12         20       LOAD_FAST_BORROW         1 (bucket)
            22       LOAD_SMALL_INT           9
            24       COMPARE_OP             188 (bool(>=))
            26       CACHE                    0 (counter: 0)
            28       POP_JUMP_IF_FALSE        3 (to L1)
            30       CACHE                    0 (counter: 0)
            32       NOT_TAKEN
```

带 `-C -O` 的清单显示 `grade` 内部共有 13 个 `CACHE` 条目：五个在 `BINARY_OP` 之后，每个 `COMPARE_OP` 之后各一个，每个 `POP_JUMP_IF_FALSE` 之后各一个。自适应夹具展示了这些缓存的用途：调用 200 次之后，`dis.dis(grade, adaptive=True)` 在原本普通清单打印 `RESUME` 和 `COMPARE_OP` 的位置打印出 `RESUME_CHECK` 和 `COMPARE_OP_INT`，而 `total` 中出现了 `FOR_ITER_LIST`、`BINARY_OP_ADD_INT` 与 `JUMP_BACKWARD_NO_JIT`。这些特化形式存在于同一份内存 `co_code` 字节中；pyc 文件里绝不会包含它们，因为特化是在运行时内存里发生的。

这正是反编译器存在版本上限的原因。uncompyle6 3.9.3 声明支持 Python 1.0 到 3.8 的字节码；decompyle3 3.9.3 读取 3.7 和 3.8；支撑这两者的跨版本反汇编器 xdis 6.3.0 最高读取到 3.13；pycdc 在其构建文件中操作码表只写到 `python_3_13.cpp`，遇到未知操作码就会打印 `Unsupported opcode` 并标记输出不完整；PyLingual 宣称支持自 3.6 以来的所有已发布版本，并借助 3.8 至 3.15 的解释器重新编译并核验自身输出。面对一个 3.14 文件，前三个工具会拒绝或失败，只有后两者适用。选择工具之前，先读魔数。

## Class 文件自带一份字典（The Class File Keeps a Dictionary of Itself）

JVMS Java SE 25 第 4.1 节将布局定义为单一结构：`magic`、`minor_version`、`major_version`、`constant_pool_count`、常量池、`access_flags`、`this_class`、`super_class`、接口列表、字段列表、方法列表和属性列表。魔数是 `0xCAFEBABE`。Java SE 25 虚拟机接受主版本号 45 到 69，而次版本号为 65535 标记启用了预览特性的文件。`Ledger-g.class` 的前十个字节是 `ca fe ba be 00 00 00 41 00 5e`：主版本号 65 对应 Java 21，`0x5e` = 94 是常量池计数。使用 javac 25.0.2 从同一源码编译出的 `Ledger-jdk25.class` 以 `ca fe ba be 00 00 00 45` 开头：主版本号 69。

常量池是 class 文件存放自身字典的地方。`-g` 构建中的条目 `#13` 是一个 `Methodref`，指向类 `#8` 与名称和类型描述符 `#14`。顺着索引追踪会得到 `Ledger.grade:(I)I`，这正是 `javap -v` 在 `//` 后面打印的内容。描述符 `(I)I` 表示一个 `int` 参数和 `int` 返回值。`total` 上的 `([I)I` 说明参数是 `int` 数组。代码触及的每个方法、字段和类都有这样一条记录，第 4.10 节定义的校验器会拒绝指令与这些记录不一致的文件。`code/main.py` 中的 `ClassFile` 类读取表 4.4 中的全部 17 种常量标签，并按规范将 `Long` 或 `Double` 计为两个槽位。遇到未知标签或在最后一个属性之后仍有多余字节时，它会抛出异常。

属性可以挂载在类、每个字段、每个方法以及 `Code` 属性自身之上。JVMS 规定虚拟机必须忽略它不认识的属性，这正是调试表可以随时增删而不影响方法体的原因。javac 手册说明：`-g` 生成包括局部变量在内的所有调试信息，默认模式仅生成行号与源文件名，`-g:none` 则什么都不生成。三份构建量化了这一差异：

| 构建 | 字节数 | 常量池计数 | `LineNumberTable` | `LocalVariableTable` | `SourceFile` | `grade` 字节码长度 |
|---|---|---|---|---|---|---|
| `javac -g` | 1832 | 94 | 7 个方法 | 6 个方法 | 是 | 50 |
| `javac` | 1581 | 82 | 7 个方法 | 无 | 是 | 50 |
| `javac -g:none` | 1404 | 79 | 无 | 无 | 否 | 50 |

三个文件中 `grade` 的 50 字节指令完全一模一样，测试也对此做了校验。`-g` 为 `grade` 额外增加的是一条 `LocalVariableTable` 行：起始 0、长度 50、槽位 0、名称 `score`、描述符 `I`。没有它时，反编译器只看得到类型为 `int` 的槽位 0，只能自己编造变量名。`StackMapTable` 在每次构建中都会保留，因为字节码校验器需要它；`BootstrapMethods` 属性也会保留，因为 `main` 通过 `invokedynamic` 拼接字符串。

## 手工解码 tableswitch（Decode tableswitch by Hand）

JVMS 第 6 章将每条指令定义为一字节操作码及该操作码指定的操作数。分支偏移量是相对于分支操作码自身地址的 16 位有符号数——这与 x86-64 不同，后者是相对于下一条指令的地址。`tableswitch` 和 `lookupswitch` 开头带有 0 到 3 个填充字节，以确保其 32 位操作数从 4 的倍数地址开始。

`Ledger-g.class` 中 `grade` 从 pc 4 开始的字节如下：

```text
aa                 tableswitch at pc 4
00 00 00           padding to pc 8
00 00 00 2c        default: 4 + 44 = 48
00 00 00 06        low 6
00 00 00 0a        high 10
00 00 00 2a        case 6:  4 + 42 = 46
00 00 00 28        case 7:  4 + 40 = 44
00 00 00 26        case 8:  4 + 38 = 42
00 00 00 24        case 9:  4 + 36 = 40
00 00 00 24        case 10: 4 + 36 = 40
```

区区三十六个字节、一条指令，就装下了整个 `switch (score / 10)` 以及共享跳转目标的 case 9 和 10。第 33 课中同一个 `switch` 的原生构建需要边界检查、`lea`、`movslq`、`add`、一次间接跳转以及另一个节里的五条重定位记录。而在这里，所有目标都直接写在指令里，它们同属一体的事实也一目了然。

`disassemble_jvm()` 覆盖全部 202 个已定义操作码及其操作数宽度，遵循对齐填充规则，并按 `javap` 的风格渲染操作数。`compare_with_javap()` 解析预先采集的 `javap -c -p` 文本（包括多行 `tableswitch` 块），逐条检查每条指令的偏移、助记符与操作数。全部四个构建在 108 条指令上达到 108 条完全一致。测试 `test_branch_offsets_are_relative_to_the_branch_instruction` 专门核对 pc 1 处的 `ifne` 落到 6、pc 13 处的 `if_icmpge` 落到 33，以及 pc 30 处的 `goto` 跳回 10。

为本套课程从源码编译的 radare2 6.2.4 也能读取同一文件。`rabin2 -I` 报告 `arch java`、`lang java 21`、`linenum true` 与 `lsyms true`，这是它对版本号和两张调试表的读取结果。`pd 14 @ sym.Ledger.grade` 会打印出带五个目标箭头的 `tableswitch`。但它同时会在这个文件上打印 `Unable to parse code attribute: 2`——这是工具自身指出的限制，也是应将 `javap` 保留为参照标准的原因。与 Python 相比，这一格式的反编译器已相当成熟。CFR 0.152 采用 MIT 许可证；Procyon 0.6.0 与 Vineflower 1.12.0 采用 Apache-2.0，其中 Vineflower 是支持 Java 21 的 Fernflower 分支；Fernflower 本身位于 IntelliJ Community 仓库内；JADX 1.5.6 覆盖 Android DEX 格式；JD-GUI 则停更于 2019 年。Harrand、Soto-Valero、Monperrus 和 Baudry 在 2020 年评测了其中的八款工具：表现最好的工具对 84% 的类生成了语法正确的输出，对 78% 的类生成了语义等价的输出；而他们的元反编译器（meta-decompiler）成功恢复了 37.6% 任何单一工具都无法处理的类。类型、名称和经过校验的操作数栈让该格式易于反编译，但并不能保证任何单一反编译器完美无缺。

## Wasm 模块即节列表（A Wasm Module Is a List of Sections）

核心规范将模块定义为前导字节 `00 61 73 6d 01 00 00 00`（即字符串 `\0asm` 和版本号 1）后接一系列节（section）。每个节包含一个 1 字节的 id、LEB128 编码的 `u32` 大小以及具体内容。id 1 到 13 是已知节，每种最多出现一次且必须按序排列。id 0 是带名称的自定义节，可出现在任意位置。所有整数均采用 LEB128 编码，因此 `e4 00` 表示 100，`80 08` 表示 1024。`wasm-objdump -h` 在 `ledger.wasm` 上列出了七个节，而 `WasmModule` 找出了完全相同的七个节与载荷偏移量：

| 节 | 载荷范围 | 计数 | 在 ledger 中保存的内容 |
|---|---|---|---|
| Type | 10 至 26 | 3 | `(i32) -> nil`, `(i32, i32) -> i32`, `(i32) -> i32` |
| Import | 28 至 39 | 1 | 类型为 0 的 `env.log` |
| Function | 41 至 46 | 4 | 每个已定义函数的类型索引 |
| Memory | 48 至 51 | 1 | 1 页内存，无上限 |
| Export | 53 至 110 | 5 | `memory` 以及四个函数名 |
| Code | 113 至 271 | 4 | 长度分别为 23、63、44 和 23 字节的函数体 |
| Data | 273 至 290 | 1 | 位于偏移 1024 处的 `F\0D\0C\0B\0A\0` |

将 Function 节与 Code 节拆分，是为了让浏览器在文件尚未完全下载完毕时就能开始流式编译。每条 Code 项包含大小、局部变量声明向量以及表达式指令。对于 `grade`，局部变量向量为 `01 7f`：一组、一个 `i32`。这就是 `bucket`，保留了类型但没有名称。

控制流在结构上就是严格受限的。规范规定分支只能跳转到包裹它的外层 `block`、`loop` 或 `if` 结构。标签按嵌套深度编号。`br_table` 根据操作数索引标签列表完成间接分支。解码文件偏移 `0xa3` 处 `grade` 的 switch：

```text
0e                  br_table
0b                  11 labels follow
04 04 04 04 04 04   buckets 0 to 5: label 4, the outermost block, returns 0
03 02 01 00         buckets 6, 7, 8, 9: labels 3, 2, 1, 0
00                  bucket 10: label 0, shared with 9
04                  default label 4
```

每个标签都代表一个深度。标签 0 是最内层的 `block`，紧接其 `end` 之后的代码是 `i32.const 4` 后跟跳出结果块的 `br 4`。br_table 前的六个 `block` 指令、表中的十一个标签以及其后的五条 `br` 指令共同构成了整个 `switch`，而校验器会拒绝任何跳出结构边界的分支。`disassemble_wasm()` 跟踪嵌套深度使输出缩进与 `wasm-objdump` 一致，覆盖从 `unreachable` 到 `i64.extend32_s` 的全部单字节操作码，并在两份构建上与采集的 `wasm-objdump -d` 在 77 条指令中达到 77 条完全一致。

名称是普通模块唯一会丢弃的东西。`wasm-objdump` 之所以仍能打印出 `<grade>`，是因为 Export 节将该字符串映射到了函数索引 2，我们的读取器也做了同样处理。在这个 290 字节的文件中，没有任何地方存在局部变量名。使用 `wat2wasm --debug-names` 会添加一个名为 `name` 的自定义节，内含模块名、函数名和局部变量名三个子节，文件体积增至 425 字节。读取器此时可以在函数 2 中找到 `{0: 'score', 1: 'bucket'}`，在函数 3 中找到 `{0: 'values', 1: 'count', 2: 'sum', 3: 'i'}`。`wasm-strip` 会再次移除该节。WebAssembly 工具约定仓库还描述了另外两种载体：可以把 DWARF 作为 `.debug_*` 自定义节嵌入模块；也可以通过 `sourceMappingURL` 自定义节指向一份列号代表二进制字节偏移的 source map。

2026 年间相关工具链也发生过变动。2026-09-15 发布的 wabt 1.0.42 移除了 `wasm-decompile`，本机上的 Homebrew 构建恰好包含其余十一个工具。wasm-tools 1.261.0 提供 `print`、`objdump` 和 `demangle`。Binaryen version_133 提供 `wasm-dis`。radare2 6.2.4 也能读取该模块：其 `rabin2 -I` 报告 `arch wasm`；它把 `grade` 符号起点标在局部变量向量开始的 `0x8e`，而 `wasm-objdump` 则标在函数大小字段开始的 `0x8b`；它的清单使用旧助记符 `get_local`、`set_local` 以及打印出标签计数的 `brtable 11 4 4 ...`。三款工具看到的字节完全一致而助记符拼写不同，因此做比对时必须写明参照文本是由哪款工具采集的。本课调研期间，Ghidra 的处理器目录中尚未收录 WebAssembly 处理器模块，因而未完整读取其反编译输出；第三方 ghidra-wasm-plugin v2.4.0 面向 Ghidra 12.0。规范本身也是一份持续演进的文档：W3C 的 `wasm-core-2` 页面是日期为 2026 年 10 月 13 日的候选推荐草案，摘要中描述的已是 3.0 版本，编辑草案也带有相同日期。

## ECMA-335 元数据即程序自身的数据库（ECMA-335 Metadata Is the Program's Own Database）

.NET 程序集是一个 PE 文件。`LedgerNet.dll` 以 `MZ` 开头，拥有 `.text`、`.rsrc` 和 `.reloc` 三个节，并由于编译器发射的是平台无关代码而声明机器类型为 `0x14c`。可选头中的数据目录 14（CLR 运行时头）指向 RVA `0x2008`。ECMA-335 第 II.25.3.3 节定义了此处的 72 个字节：

```text
48 00 00 00   Cb 72
02 00 05 00   MajorRuntimeVersion 2, MinorRuntimeVersion 5
78 21 00 00   MetaData RVA 0x2178
84 07 00 00   MetaData size 1924
01 00 00 00   Flags: COMIMAGE_FLAGS_ILONLY
05 00 00 06   EntryPointToken 0x06000005, MethodDef row 5, which is Main
```

位于 RVA `0x2178` 的元数据根以签名 `42 53 4a 42`（即 `BSJB`）开头，接着是版本 1.1 和字符串 `v4.0.30319`。其后跟着五个流头（stream headers）：偏移 `0x6c` 处的 `#~`，以及 `#Strings`、`#US`、`#GUID` 和 `#Blob`。II.24.2 规定每种流最多出现一次。`#~` 流以一个 `HeapSizes` 字节开头——这里为 0，表示所有字符串、GUID 与 blob 索引均为 2 字节宽——紧接着是一个 64 位 `Valid` 掩码，标明存在的表。这里置位了十四个比特：

| 表名 | Id | 行数 | 行大小 | 各行描述的内容 |
|---|---|---|---|---|
| Module | 0x00 | 1 | 10 | 模块名称及其 GUID |
| TypeRef | 0x01 | 21 | 6 | `System.Object`、`System.Console` 及另外 19 个类型 |
| TypeDef | 0x02 | 4 | 14 | `<Module>`、`Ledger` 及两个编译器辅助类 |
| Field | 0x04 | 2 | 6 | `Labels` 与一个静态数组初始化器 |
| MethodDef | 0x06 | 6 | 14 | 五个方法及 `.cctor` |
| Param | 0x08 | 5 | 6 | `before`、`after`、`score`、`values`、`score` |
| MemberRef | 0x0a | 16 | 6 | 12 个特性构造函数以及 `Main` 调用的 4 个方法 |
| CustomAttribute | 0x0c | 12 | 6 | 编译器与 SDK 添加的特性 |
| StandAloneSig | 0x11 | 3 | 2 | 三条局部变量签名 |
| Assembly, AssemblyRef, ClassLayout, FieldRva, NestedClass | | 1, 2, 1, 1, 1 | | 程序集身份、引用与布局 |

行大小并不单独存储在文件中。II.22 给出了每一列的种类，而 II.24.2.6 给出了计算规则：堆索引宽度由 `HeapSizes` 决定为 2 字节或 4 字节；简单表索引在目标表行数少于 65536 时为 2 字节；可指向 n 张表、带 b 个标签位的编码索引，只要所有目标表行数都少于 2^(16-b) 就为 2 字节。`CliAssembly` 根据这些规则与行数计算出 14 张表的行大小。夹具中的 System.Reflection.Metadata 转储报告了完全相同的行大小与表偏移量，测试正是以此验证计算结果。

III.1.9 定义了令牌（token）：高字节是表号，低三字节是 1 起始的行号。`0x06000002` 即 `MethodDef` 第 2 行。该行记录了 RVA `0x2060`、名称 `Grade` 以及签名 blob `00 01 08 08`：默认调用约定、1 个参数、返回 `int32`、参数 `int32`。其 `ParamList` 指向 `Param` 表第 3 行，名称为 `score`。正因为有 Param 表，ILSpy 才能从已剥离调试信息的发布构建中打印出 `Grade(int score)`。在 RVA `0x2060` 处，方法体以胖格式头（fat header）开头：

```text
13 30         flags 0x13: fat, init locals; size 3 dwords
02 00         MaxStack 2
2d 00 00 00   CodeSize 45
01 00 00 11   LocalVarSigTok 0x11000001
```

`StandAloneSig` 第 1 行保存着 `07 01 08`：`LOCAL_SIG`、1 个局部变量、`int32`。局部变量有类型而无名称。ECMA-335 将局部变量名保存在第 V 部分的调试交换格式中，.NET SDK 会把它们写入 PDB 文件。本夹具在构建时将 `DebugType` 设为 none，因此没有任何表或文件携带名称 `bucket`。相比之下，`PercentChange` 使用瘦格式头（tiny header）：其首字节 `3a` 为 `0x0e << 2 | 2`，表示无局部变量的 14 字节方法体，默认栈深度为 8。

`Grade` 的 45 字节代码依据第 III 部分操作码表解码。`switch` 是操作码 `0x45`，后跟一个 `u32` 计数以及相应数量的 `int32` 偏移量，这些偏移量相对于该跳表之后的下一条指令计算：

```text
IL_0000: 02           ldarg.0
IL_0001: 1f 0a        ldc.i4.s 10
IL_0003: 5b           div
IL_0004: 0a           stloc.0
IL_0005: 06           ldloc.0
IL_0006: 1c           ldc.i4.6
IL_0007: 59           sub
IL_0008: 45 05 00 00 00 08 00 00 00 06 00 00 00 04 00 00 00 02 00 00 00 02 00 00 00
                      switch (IL_0029, IL_0027, IL_0025, IL_0023, IL_0023)
IL_0021: 2b 08        br.s IL_002b
IL_0023: 1a 2a        ldc.i4.4, ret
```

编译器在 `switch` 之前先减去了 6，因此 case 6 对应第一个目标。`disassemble_cil()` 通过元数据表与堆渲染令牌：`ldsfld Labels`、`call Grade`、`call System.Console::WriteLine`，以及来自 `#US` 堆的 `ldstr ' '`。以上全部内容的参照标准是 `MetaDump`——夹具中一个基于 `System.Reflection.Metadata`（ILSpy 内部使用的库）编写的简短 C# 程序。它打印每张表的行数、行大小与偏移量，以及每个方法的 RVA、签名、参数名和 IL 字节，外加 `System.Reflection.Emit.OpCodes` 的 226 个字段。`compare_with_metadump()` 在 246 项检查上达到 246 项全数一致。运行时表包含 218 个操作码外加 8 个 `prefix` 占位符；本课的操作码表有 219 个条目，因为它还收录了 Emit 表中从未包含的、源自 III.2.2 的 `no.` 指令。

面向该格式的工具包括：ILSpy 11.0（MIT，2026-08-12 发布）通过 Avalonia 桌面构建运行在 macOS 上；`ilspycmd` 11.1.0.9782 使用 `-il` 打印 IL 并用 `-m 0x06000002` 按令牌选择方法；dnSpyEx 6.6.0 延续了 dnSpy 但仅支持 Windows；IL 反汇编器 `ildasm` 作为 NuGet 包分发而非内置在 SDK 中；radare2 6.2.4 也能读取元数据：`rabin2 -I` 报告 `arch cil` 和 `class PE32`，`is` 列出 `Ledger.Grade(int:score):int`，其参数名与两个类型正是取自 Param 与签名表，只是当前构建未附带 CIL 反汇编器。本夹具使用构建机上安装的 .NET SDK 8.0.205 编译；自 2025-11-11 起 .NET 10 已成为当前版本，其写出的 ECMA-335 结构完全相同。

## 每种容器保留了什么（What Each Container Keeps）

把五种容器里的 `grade` 放进同一张表。每一行均来自在夹具上运行读取器的 `python3 code/main.py keeps`：

| 容器 | 函数体字节数 | 函数名 | 参数名 | 参数与返回类型 | 局部变量名 | 行号 | 控制流 |
|---|---|---|---|---|---|---|---|
| ELF 目标文件，clang -O0 | 118 | 位于 `.symtab` 的 `grade` | 无 | 无 | 无 | 无，不含 `.debug_*` 节 | 5 条跳转及 1 条经重定位表的间接跳转 |
| CPython 3.14 pyc | 96 | `co_qualname` | `score` | 无 | `bucket` | `co_linetable`，首行 10 | 4 组比较与 `POP_JUMP_IF_FALSE` 对 |
| JVM class，`javac -g` | 50 | 常量池 | `LocalVariableTable` 中的 `score` | `(I)I` | 除参数外无其他局部名 | `LineNumberTable`，6 行 | 1 条 `tableswitch` |
| WebAssembly | 63 | Export 节 | 仅当存在 name 节时保留 | `(i32) -> i32` | 仅当存在 name 节时保留 | 无 | 6 个嵌套块、1 条 `br_table`、4 条 `br` |
| .NET 程序集 | 45 | `MethodDef` | `Param` 表中的 `score` | `static int32(int32)` | 无，仅 `StandAloneSig` 存类型 | 无 PDB 时缺失 | 1 条 `switch`、1 条 `br.s` |

这张表解释了你平时在反编译器里看到的结果。第 34 课曾将 `int total(const int *, int)` 与 Ghidra 从原生代码推断出的 `int total(long param_1, uint param_2)` 做对比，原因就是原生代码不保留上述任何一列。pyc 保留所有名称而不保留类型，且控制流由每个版本都会微调形状的跳转构成，因此 Python 反编译器会按版本失效，却能不费吹灰之力恢复名称。class 文件保留类型和已校验的栈，开启 `-g` 时保留名称，并用单条指令表达 `switch`。Wasm 模块从构造上就保留了控制结构，因此 `wasm2wat` 是无损往返转换，唯一缺失的只是名称。.NET 程序集保留了最完整的描述（因为元数据表本身就是规范的一部分），但局部变量名称仍需要 PDB 文件。

这张表告诉你反编译器手上有哪些原料，以及它输出的每一项究竟是“抄录存储事实”还是“推断猜测”。ILSpy 输出中的参数名属于抄录；除非附带了 PDB，否则同一份输出里的局部变量名属于推断。第 35 课将这种区别记录为每条断言的权威级别。

## 动手实现（Build It）

运行演示：

```bash
cd phases/13-tools-and-protocols/43-bytecode-and-managed-formats
python3 code/main.py
npx tsx code/main.ts
```

输出是一份汇总 JSON 报告。对每个 pyc 文件，它给出两份文件头、文件与 `grade` 字节大小、从采集清单提取的指令数与操作码列表，以及当前运行解释器能否读取它。对每个 class 构建，它给出版本号、字节大小、调试表计数以及与 `javap` 的一致度。对每个 Wasm 构建，它给出节列表、类型、函数、name 节内容以及与 `wasm-objdump` 的一致度。对 .NET 程序集，它给出 CLI 头、流、各表行数、方法以及与 System.Reflection.Metadata 的一致度。报告最后列出 keeps 对比表及 `PATH` 上发现的解释器。

按以下顺序阅读 `code/main.py`：

1. `Reader` 维护游标和各种整数位宽；`uleb()` 与 `sleb()` 是 Wasm 和 .NET blob 堆所需的 LEB128 读取器。
2. `read_pyc_header()`、`Unmarshaller` 与 `PycFile` 负责读取 pyc；`parse_dis_text()` 解析预先采集的 `dis` 清单，从而在跨版本比对时无需同时安装四个版本的解释器。
3. `ClassFile` 读取 class 文件，`disassemble_jvm()` 解码其字节码；`parse_javap_code()` 与 `compare_with_javap()` 负责参照标准校验。
4. `WasmModule` 读取各节，`disassemble_wasm()` 连同嵌套深度一起解码表达式；`compare_with_wasm_objdump()` 负责参照标准校验。
5. `CliAssembly` 遍历 PE、CLI 头、元数据根、流与元数据表；`TABLE_SCHEMAS` 和 `CODED_INDEXES` 将 II.22 与 II.24.2.6 编码为数据；`disassemble_cil()` 解码方法体并由 `compare_with_metadump()` 核对。
6. `NativeObject` 读取足以列出函数符号的 ELF 信息并接入第 33 课的反汇编文本；`what_each_keeps()` 与 `figure_data()` 构建最终对比。

另外还有五条子命令：`python3 code/main.py pyc FILE`、`class FILE`、`wasm FILE` 与 `dll FILE` 会打印你传入任意文件的结构及每个函数的清单；`python3 code/main.py compare` 使用 `PATH` 上的每个解释器编译 `ledger.py` 并打印各自写出结果。

## 实际应用（Use It）

按以下顺序在你自己构建的容器上使用这些读取器：

1. 读取开头几个字节并指明格式。前两字节后接 `0d 0a` 是 pyc，`ca fe ba be` 是 class 文件，`00 61 73 6d` 是 Wasm 模块，`4d 5a` 且数据目录 14 非空则是 .NET 程序集。
2. 读取文件头并记下它所指明的生产者版本：pyc 看魔数，class 看主版本号，程序集看运行时与元数据版本字符串。
3. 在运行任何反编译器之前，先核对它是否支持该版本号。记下工具的版本上限及对应文档出处。
4. 在同一份文件上分别运行本读取器和该格式自带工具，并逐行比对。任何不一致要么是读取器的缺陷，要么是工具行为发生了变化——在把清单当作证据前必须先查明原因。
5. 为你关注的函数填写 keeps 表。将每项事实标为保留或丢失，并写明它来自哪张表、哪个属性或哪个节。
6. 只有完成以上步骤后，再去阅读反编译器输出，并将输出中的每个名称和类型分别标注为“抄录自保留事实”或“推断猜测”。

始终把参照文本文件和容器保存在一起。每当解释器、JDK、SDK 或 wabt 版本更新时，请用 `build_fixtures.sh` 重新构建并采集，因为清单变了就意味着夹具已经改变。

## 交互实验（Interactive Lab）

### 实验 A：先读文件头，再读代码对象（Lab A: read the header, then the code object）

在 `code` 目录中启动 Python：

```bash
cd phases/13-tools-and-protocols/43-bytecode-and-managed-formats/code
python3 -q
```

运行以下代码：

```python
from main import *
pyc = load_pyc("ledger.cpython-311.pyc")
pyc.header.to_dict()
pyc.module.names
pyc.functions()["grade"].varnames
len(pyc.functions()["grade"].code)
```

首次调用前先写下你预期的魔数值。然后加载 `ledger.cpython-314.pyc` 并对比两者的 `code` 长度。接着尝试在当前解释器下对 3.11 文件执行 `import marshal; marshal.loads(pyc.data[16:])` 并阅读报错信息。

### 实验 B：常量池引用链（Lab B: the constant pool chain）

```python
cls = load_class("Ledger-g.class")
cls.constant(13)
cls.constant(14)
cls.describe_constant(13)
[row["text"] for row in jvm_listing(cls, "grade")]
```

调用 `describe_constant` 前，先手工沿 `#13` 追踪到 `#8` 与 `#14`，再追踪到对应的 `Utf8` 条目。然后加载 `Ledger-gnone.class`，并对两个类文件都调用 `cls.method("grade").attribute_names()`：你会看到 `Code` 字节数组完全相同，而属性却大相径庭。

### 实验 C：嵌套深度与标签（Lab C: depth and labels）

```python
module = load_wasm("ledger.wasm")
[(row["depth"], row["text"]) for row in wasm_listing(module, "grade")]
module.function_name(2)
load_wasm("ledger-names.wasm").names["locals"][2]
```

找出 `br_table` 所在行并读出它的深度。数出它后面的 `end` 行，并将每一行与表中的一个标签编号匹配起来。然后打开 `ledger.wat`，找到标签 3 所指代的 `block $six`。

### 实验 D：从令牌到字节（Lab D: from token to bytes）

```python
asm = load_assembly("LedgerNet.dll")
asm.method("Grade")
body = asm.method_body(asm.method("Grade")["RVA"])
body.fat, body.max_stack, body.code_size, hex(body.local_signature_token)
asm.token_text(0x11000001)
[row["text"] for row in cil_listing(asm, "GradeLabel")]
```

手工根据 `.text` 节头计算 RVA `0x2060` 对应的文件偏移，并与 `asm.rva_to_offset(0x2060)` 比对。接着查询 `asm.row(0x08, 3)`，找出名称 `score` 存放在何处。

## 实践实验（Practice Lab）

为对比表添加第五门源语言，或者为表格添加第六项事实。

要求：

- 用你手头装有编译器的语言（例如将 Kotlin 编译为 class 文件，或将 Rust 编译为 Wasm 模块）编写一个包含循环与局部变量的函数。提交产物和参照清单，并在 `build_fixtures.sh` 中记下确切命令。
- 让对应的读取器在每条指令上与参照工具一致，仅在夹具确实用到时再补充新操作码。
- 在 `what_each_keeps()` 中加入该新容器，并为所有容器增加一项新事实：函数体是否携带异常表或 `try` 区域。
- 将新容器加入 `figure_data()` 并重新生成 `site/figures-re-43.js`。
- 编写一个测试：当读取器报告某项事实被保留、却没有指明存储它的表、属性或节时，测试应当失败。

完成标准是：`python3 code/main.py keeps` 展示出带逐格证据的新行，且所有参照比对测试依然全部一致。

## 课程交付物（Lesson Artifact）

本课包含 `outputs/skill-bytecode-and-managed-formats.md`。用它将字节码容器转化为文件头报告、经过校验的单个函数清单，以及将每项名称、类型和结构标注为保留或丢失的事实表。它要求以该格式自带工具作为参照标准、在调用任何反编译器前先检查版本上限，并说明每项丢失事实本应存储在何处。

## 验证方法（Verify It）

运行演示与确定性测试套件：

```bash
cd phases/13-tools-and-protocols/43-bytecode-and-managed-formats
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover -s code/tests -v
```

验证应当证明：

- 四个 pyc 文件头携带魔数 3495、3531、3571 和 3627、标志 3 与 8 字节哈希；时间戳文件携带标志 0、mtime 1791975565 与大小 497
- 3.11 及之后的所有魔数都落在 `2900 + 50n` 规则为对应版本给出的区间内
- 反序列化器在当前运行解释器写出的文件上，返回与 `marshal.loads()` 相同的名称、常量、代码字节、变量名与行号表
- 四个文件均保留模块名称、`grade` 的 `('score', 'bucket')`、起始行号 10 以及文件名 `ledger.py`
- 四个版本中 `grade.co_code` 分别为 80、62、70 和 96 字节，采集到的清单分别包含 31、26、26 和 35 条指令
- 3.11 清单包含 `POP_JUMP_FORWARD_IF_FALSE`，3.12 与 3.13 包含 `RETURN_CONST`，3.14 包含 `LOAD_SMALL_INT`、`LOAD_FAST_BORROW` 与 `NOT_TAKEN`
- 3.14 的 `-C -O` 清单在 `grade` 中显示 13 个缓存条目（其中五个在 `BINARY_OP` 之后），自适应清单显示 `COMPARE_OP_INT`
- 缺少 `0d 0a` 的文件头、截断的文件头以及主体并非代码对象的文件都会抛出 `FormatError`
- 仅对当前运行解释器写出的 pyc 生成指令清单，并与采集的 `dis` 输出匹配
- class 文件的主版本号为 65 或 69，大小分别为 1581、1832、1404 和 1581，常量池计数为 82、94、79 和 82
- 常量 `#13` 解析为 `Method Ledger.grade:(I)I`，`#47` 解析为 `String F`
- JVM 反汇编器在全部四个构建的 108 条指令上与 `javap -c -p` 108 条全数一致
- pc 4 处的 `tableswitch` 占 36 字节，low 为 6、high 为 10、default 为 48、各分支目标为 46, 44, 42, 40, 40
- 三个调试级别会改变属性数量，同时使 `grade` 的 50 字节代码保持完全一致
- `ifne`、`if_icmpge` 与 `goto` 的目标相对于分支操作码计算
- 错误魔数、尾部多余字节以及未定义操作码会抛出 `FormatError`
- 七个 Wasm 节的载荷偏移量与 `wasm-objdump -h` 打印一致，带名称构建在 293 至 425 字节处新增了 `name` 自定义节
- 类型、`env.log` 导入、五个导出以及偏移 1024 处的数据段与 `ledger.wat` 源码一致
- Wasm 反汇编器在两份构建的 77 条指令上与 `wasm-objdump -d` 77 条全数一致
- `grade` 拥有 6 个嵌套块、位于深度 6 的带标签 `4 4 4 4 4 4 3 2 1 0 0` 且默认 4 的 `br_table`，以及 1 个 `i32` 局部变量
- 没有 name 节时函数名来自导出节，局部变量名仅在存在 name 节时出现
- LEB128 解码下 `e4 00` 为 100、`7f` 为 -1、`80 08` 为 1024，块类型渲染风格与 `wasm-objdump` 一致
- 错误的前导魔数、版本号 2 以及未知操作码会抛出 `FormatError`
- 程序集为机器类型 `0x14c` 的 PE32，CLI 头位于 RVA `0x2008`，运行时 2.5，带 `ILONLY` 标志，入口点为 `0x06000005`
- 元数据版本为 `v4.0.30319`，存在五个流，14 张表的行数与行大小与参照工具报告一致
- .NET 读取器在 246 项检查上与 System.Reflection.Metadata 246 项全数一致
- `Grade` 拥有参数 `score`、签名 `static int32(int32)`、带 `MaxStack` 2 与 45 字节代码的胖格式头，以及 1 个无名称的 `int32` 局部变量
- CIL `switch` 目标、`br.s`、`ldsfld`、`call` 与 `ldstr` 操作数经由元数据表与堆正确解析
- CIL 操作码表覆盖所有运行时操作码并仅补充 `no.`
- keeps 表在四种容器中报告了参数名（原生代码无），并在三种容器中报告了类型
- 演示输出中的每一条参照比对行都显示 n of n
- 交互式图表嵌入了与 `figure_data()` 生成结果完全相同的数据

## 生产环境故障模式（Production Failure Modes）

| 故障 | 弱工具报告的结果 | 分析必须证明的结论 |
|---|---|---|
| 反编译器版本老于解释器 | `Unsupported opcode`、输出标为不完整，或声称文件被混淆 | 魔数值、它对应哪个发行版，以及该工具文档标明的版本上限 |
| 用错误版本的解释器读 pyc | `marshal.loads` 抛异常或返回乱码 | 我们的反序列化器可从任意 3.9–3.15 文件读出名称、常量和大小，指令清单来自匹配版本的 `dis` |
| 把特化操作码当成文件内容 | 在静态清单里写着 `COMPARE_OP_INT` | pyc 只保存未特化形式，特化是在预热后于内存中发生的 |
| 为默认 javac 构建捏造局部变量名 | 把 `var1`、`var2` 当成源码变量名呈现 | 仅使用 `-g` 时才存在 `LocalVariableTable`，且无论是否带调试表这 50 字节代码完全相同 |
| 分支目标偏移算错指令长度 | JVM 清单的跳转落到指令中间 | 偏移量相对于分支操作码自身，且经过 `javap` 核对 |
| 跳过 switch 的对齐填充 | `tableswitch` 算错默认目标且各分支错位 | 0 到 3 字节填充至 4 字节对齐的 pc，五个分支共占 36 字节 |
| 以为 Wasm 名称已被彻底剥离 | “没有任何符号” | 导出节命名每个导出函数，局部变量才需要 `name` 节，而 `wasm-strip` 只剥离该节 |
| 三个工具，三种助记符拼写 | `get_local` 对比 `local.get`，函数起点 `0x8b` 对比 `0x8e` | 底层字节相同，并在比对中指明采集参照输出的工具 |
| 靠猜测估算元数据表行大小 | 第一张表之后的每一行都读错 | 根据 `HeapSizes`、行数与编码索引宽度计算行大小，与参照工具一致 |
| 期待发布版程序集里有局部变量名 | 把 `V_0` 当作源码变量名呈现 | 局部变量仅在 `StandAloneSig` 存类型，名称只存于 PDB，而 `DebugType` none 未生成 PDB |
| 读取器遇到未知操作码或类型码靠猜 | 编出一个看似合理的助记符 | 抛出附带偏移量的 `FormatError`，且参照比对在出错处立刻停下 |
| 从另一份构建采集参照输出 | 测试在陈旧文本上虚伪通过 | `build_fixtures.sh` 写明每个工具版本并生成 `versions.txt` 和 `sha256.txt` |

## 操作准则（Operational Rule）

先读文件头，指明它对应的生产者版本。用遇到未知内容就会拒绝的读取器解析容器，并在同一份文件上用该格式自带工具核对反汇编清单。随后，针对反编译器输出里的每一个名称与类型，明确说明它是容器原本存下的事实，还是工具自行推断的结果。

## 延伸阅读（Further Reading）

- [PEP 552：确定性 pyc 文件（Deterministic pycs）](https://peps.python.org/pep-0552/)
- [CPython `Include/internal/pycore_magic_number.h`](https://github.com/python/cpython/blob/main/Include/internal/pycore_magic_number.h)
- [Python `marshal` 模块文档](https://docs.python.org/3/library/marshal.html)
- [CPython `Python/marshal.c`](https://github.com/python/cpython/blob/main/Python/marshal.c)
- [Python 3.14 `dis` 模块文档](https://docs.python.org/3.14/library/dis.html)
- [PEP 659：特化自适应解释器（Specializing Adaptive Interpreter）](https://peps.python.org/pep-0659/)
- [PEP 626：面向调试与其他工具的精确行号](https://peps.python.org/pep-0626/)
- [PEP 790：Python 3.15 发布时间表](https://peps.python.org/pep-0790/)
- [PyPI 上的 uncompyle6](https://pypi.org/project/uncompyle6/)、[PyPI 上的 decompyle3](https://pypi.org/project/decompyle3/)、[PyPI 上的 xdis](https://pypi.org/project/xdis/)、[GitHub 上的 pycdc](https://github.com/zrax/pycdc)、[GitHub 上的 PyLingual](https://github.com/syssec-utd/pylingual)
- [Java 虚拟机规范 Java SE 25 第 4 章：class 文件格式](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-4.html)
- [Java 虚拟机规范 Java SE 25 第 6 章：Java 虚拟机指令集](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-6.html)
- [Java SE 25 javac 手册](https://docs.oracle.com/en/java/javase/25/docs/specs/man/javac.html) 与 [javap 手册](https://docs.oracle.com/en/java/javase/25/docs/specs/man/javap.html)
- [CFR](https://www.benf.org/other/cfr/)、[Procyon](https://github.com/mstrobel/procyon)、[Vineflower](https://github.com/Vineflower/vineflower)、[intellij-community 中的 Fernflower](https://github.com/JetBrains/intellij-community/tree/master/plugins/java-decompiler/engine)、[JADX](https://github.com/skylot/jadx)
- [Harrand、Soto-Valero、Monperrus、Baudry，《Java 反编译器多样性及其在元反编译中的应用》（JSS 2020）](https://arxiv.org/abs/2005.11315)
- [ECMA-335 通用语言基础架构第 6 版（2012 年 6 月）](https://ecma-international.org/publications-and-standards/standards/ecma-335/)
- [Microsoft Learn：PE 格式](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format)
- [System.Reflection.Metadata.Ecma335.TableIndex 文档](https://learn.microsoft.com/en-us/dotnet/api/system.reflection.metadata.ecma335.tableindex)
- [GitHub 上的 ILSpy](https://github.com/icsharpcode/ILSpy)、[NuGet 上的 ilspycmd](https://www.nuget.org/packages/ilspycmd)、[GitHub 上的 dnSpyEx](https://github.com/dnSpyEx/dnSpy)
- [WebAssembly 核心规范：二进制格式与模块](https://webassembly.github.io/spec/core/binary/modules.html) 及 [值编码](https://webassembly.github.io/spec/core/binary/values.html)
- [WebAssembly 核心规范：自定义节（name 节）](https://webassembly.github.io/spec/core/appendix/custom.html)
- [WebAssembly tool-conventions：调试信息规范](https://github.com/WebAssembly/tool-conventions/blob/main/Debugging.md)
- [wabt 1.0.42 发布说明](https://github.com/WebAssembly/wabt/releases/tag/1.0.42)、[wasm-tools](https://github.com/bytecodealliance/wasm-tools)、[Binaryen](https://github.com/WebAssembly/binaryen)、[ghidra-wasm-plugin](https://github.com/nneonneo/ghidra-wasm-plugin)
- [GitHub 上的 radare2](https://github.com/radareorg/radare2)，本课采用从源码构建的 6.2.4 版本
