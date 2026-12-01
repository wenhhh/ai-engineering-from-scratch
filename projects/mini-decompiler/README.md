# 迷你反编译器（Mini Decompiler）

面向规定 x86-64 子集的反编译器。它读取你编译的 ELF 可重定位目标文件，将每个函数还原为结构化 C 代码，随后证明输出：重新编译生成的 C 代码、比较屏蔽重定位字段后的字节、在输入网格上并行运行原函数与反编译版本，并生成一份列出所有未知项的证据报告。

核心部分仅使用 Python 标准库。clang 为可选项，用于启用第 8 阶段的重编译与差分验证分支。评分器只检查你选定的工作区，绝不会从参考实现中补全缺失行为。

请仅分析你从源码编译的程序。夹具是为本项目编写的小型 C 函数。

## 构建并运行你自己的版本

从仓库根目录执行一次初始化。全新起始代码在第 1 阶段会按预期失败。

```bash
python3 scripts/project_test.py mini-decompiler --init learning-artifacts/mini-decompiler
python3 scripts/project_test.py mini-decompiler --stage 1 --path learning-artifacts/mini-decompiler --strict
```

逐一实现每个阶段，然后运行累计评分器与配套命令行工具：

```bash
python3 scripts/project_test.py mini-decompiler --all --path learning-artifacts/mini-decompiler --strict
cd learning-artifacts/mini-decompiler
python3 -m minidec decompile samples/samples-x86_64-O1.o
python3 -m minidec verify samples/samples-x86_64-O1.o --source samples/samples.c --opt O1 --out verify-O1
```

命令行入口、IR 打印器、C 代码打印器和测试驱动生成器均已作为脚手架提供。每个阶段的起始模板都会添加该阶段对应的模块及其精确签名与契约，绝不会覆盖前序阶段的文件。

## 用于你自己的目标文件

使用夹具编译参数编译 C 文件，随后执行反编译与验证：

```bash
clang -target x86_64-unknown-linux-gnu -O1 -fno-asynchronous-unwind-tables -c mine.c -o mine.o
python3 -m minidec disasm mine.o
python3 -m minidec cfg mine.o my_function
python3 -m minidec decompile mine.o --json --out mine-decompiled.c
python3 -m minidec verify mine.o --source mine.c --opt O1 --out verify-mine
```

`verify` 会在输出目录写出 `decompiled.c`、`recompiled.o`、`report.json` 及差分测试驱动。当状态为 `pass` 或 `behaviour-only` 时返回退出码 0，当状态为 `fail` 或 `unknown` 时返回 1，因此 CI 任务可以直接将其作为门禁。超出支持子集的函数会抛出异常，并指明具体地址与字节。

## 单独检查参考实现

从仓库根目录运行：

```bash
python3 scripts/project_test.py mini-decompiler --all --solution --strict
cd projects/mini-decompiler/solution
python3 -m minidec decompile ../fixtures/samples-x86_64-O1.o
python3 -m minidec verify ../fixtures/samples-x86_64-O1.o --source ../fixtures/samples.c --opt O1 --out verify-O1
```

## 观察结果

在 `-O1` 优化下，五个夹具函数全部通过行为输入网格测试：总计 183 个测试单元。其中四个函数重编译后的屏蔽字节也完全一致。`fold` 重编译后长了 2 个字节，因此总状态为 `behaviour-only`，报告中会说明哪个验证分支不匹配以及原因。`tenths_and_fifths` 中的两个除法惯用法被折叠为 `param_1 / 10 + param_1 / 5`，而 `band` 的查表数组被恢复为 `lookup_0[6] = {5, 8, 12, 20, 20, 35}`。

## 子集范围及其限制

输入为 clang 针对 `x86_64-unknown-linux-gnu` 编译生成的 ELF64 小端 x86-64 可重定位目标文件（`ET_REL`）。解码器覆盖第 2 阶段列出的整数指令。函数签名遵循 System V psABI，最多支持六个 INTEGER 参数。不支持浮点运算、栈传参、结构体返回值以及通过指针表调用。

行为验证分支只覆盖在当前运行宿主机上声明的输入网格，不能证明在所有输入下都等价。行为分支会在当前宿主机上编译原始源码；字节验证分支仅针对特定编译器版本与一组特定编译参数成立。

## 夹具说明

- 演示夹具：包含五个函数的一份 C 源码、其在 `-O0` 与 `-O1` 下的目标文件，以及捕获的反汇编清单。起始模板会将其复制到 `samples`。
- 留出夹具：另外四个函数及其目标文件与清单。所有推演示例均不使用它们，但每个阶段都会测试它们。
- 字节分支的两个近似错误候选目标文件：一个修改了查表数值，另一个使用了更宽的累加器。

## 阶段列表

1. [读取 ELF 可重定位目标文件](stages/01-elf-loader/docs/en.md)
2. [解码 x86-64 子集](stages/02-decoder/docs/en.md)
3. [恢复控制流](stages/03-control-flow/docs/en.md)
4. [提升为中间表示并构建 SSA](stages/04-lift-and-ssa/docs/en.md)
5. [化简并折叠惯用法](stages/05-optimize/docs/en.md)
6. [恢复函数签名与类型](stages/06-signature/docs/en.md)
7. [将图结构化并生成 C 代码](stages/07-structure-and-emit/docs/en.md)
8. [证明输出](stages/08-verify/docs/en.md)

## 相关课程

- [反汇编与控制流](../../phases/13-tools-and-protocols/33-disassembly-and-control-flow/docs/en.md)
- [提升为伪代码](../../phases/13-tools-and-protocols/34-lifting-to-pseudocode/docs/en.md)
- [重新编译并证明等价](../../phases/13-tools-and-protocols/36-rebuild-and-prove-equal/docs/en.md)
- [调用约定与栈帧](../../phases/13-tools-and-protocols/38-calling-conventions-and-stack-frames/docs/en.md)
- [编译器惯用法与优化](../../phases/13-tools-and-protocols/39-compiler-idioms-and-optimization/docs/en.md)

## 一手参考资料

- [ELF-64 目标文件格式，1.5 版](https://uclibc.org/docs/elf-64-gen.pdf)
- [System V 应用二进制接口，AMD64 架构处理器补充规范](https://gitlab.com/x86-psABIs/x86-64-ABI)
- [Intel 64 与 IA-32 架构软件开发人员手册第 2 卷](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- Cooper、Harvey 与 Kennedy，[一种简单、快速的支配者算法](https://www.cs.tufts.edu/comp/150FP/archive/keith-cooper/dom14.pdf)
- Cytron、Ferrante、Rosen、Wegman 与 Zadeck，Efficiently Computing Static Single Assignment Form and the Control Dependence Graph，ACM TOPLAS 13(4)，1991
- Granlund 与 Montgomery，Division by Invariant Integers using Multiplication，PLDI 1994
- Cifuentes，Reverse Compilation Techniques，博士学位论文，昆士兰科技大学，1994
