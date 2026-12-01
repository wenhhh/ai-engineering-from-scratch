# 二进制检查器（Binary Inspector）

一款静态检查器，用于读取你自行编译的 ELF、PE/COFF 和 Mach-O 文件，并报告其布局、符号名称、链接信息与函数起始地址。

向它输入一个 ELF64 目标文件、COFF 目标文件、PE32+ 映像或 Mach-O 64 文件。它会报告文件格式、架构，以及带有权限和熵值的节与段。它还会报告经过名称还原（demangle）的 C++ 符号、导入、导出、重定位、Mach-O 链式修正、带有所属节的字符串以及函数起始地址。借助同一源码的未剥离（unstripped）构建，它能以精确率和召回率为每种函数起始地址识别方法评分。它最终输出 JSON 报告、带字节分布图的独立 HTML 报告，以及两次构建之间的差异对比。

仅需 Python 3.10 或更高版本及标准库。评分器同样使用 Python。测试夹具已预先构建好，因此仅在你需要重新构建夹具时才需要 clang。

## 范围与规则

本项目中的每一个输入都是你在测试夹具中从源码编译的程序。仅对你自己的构建产物运行本检查器。它只读取文件，绝不执行文件，也不会移除保护、脱壳或分析第三方软件。第 [32](../../phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md) 课说明了适用于本学习路线所有目标的授权规则。

## 构建并运行你自己的版本

在仓库根目录执行一次初始化。全新的起始代码会在第 1 阶段有意失败。

```bash
python3 scripts/project_test.py binary-inspector --init learning-artifacts/binary-inspector
python3 scripts/project_test.py binary-inspector --stage 1 --path learning-artifacts/binary-inspector --strict
```

工作区包含每个阶段对应的一个桩模块、CLI、报告的 JSON Schema 以及测试夹具。实现各个阶段后，对任意文件运行累计评分器和 CLI：

```bash
python3 scripts/project_test.py binary-inspector --all --path learning-artifacts/binary-inspector --strict
cd learning-artifacts/binary-inspector
python3 cli.py inspect fixtures/tally-arm64-O2.stripped --truth fixtures/tally-arm64-O2 --json report.json --html report.html
python3 cli.py diff fixtures/tally-arm64-O0 fixtures/tally-arm64-O2 --json diff.json
python3 cli.py inspect path/to/your-own-build.o
```

CLI 与测试夹具属于随附脚手架，其导入会解析到你的模块。[API 契约](API.md)列出了每个公开函数及其返回值结构。

## 单独检查参考实现

```bash
python3 scripts/project_test.py binary-inspector --all --solution --strict
cd projects/binary-inspector/solution
python3 cli.py inspect fixtures/tally-arm64-O2.stripped --truth fixtures/tally-arm64-O2 --json report.json --html report.html
```

## 观察结果

演示命令读取已剥离的 arm64 可执行文件。strip 移除了所有已定义符号，因此 `symbols` 方法在 6 个函数起始地址中只找到了 0 个。`LC_FUNCTION_STARTS` 仍列出了全部 6 个。直接 `bl` 调用目标找到了 5 个，因为没有函数调用 `main`。序言扫描只找到 1 个，因为在 `-O2` 优化下那五个 tally 函数没有栈帧。来自 `libSystem` 的四个导入出自链式修正，同时附带 dyld 填充的每个槽位地址。

## 测试夹具

夹具目录包含两个 C 文件、一个 C++ 文件、构建脚本以及 Apple clang 17 的输出产物：

| 目标平台 | 文件 |
|---|---|
| x86-64 Linux ELF 目标文件 | `-O0` 和 `-O2` 的 `tally`、`-O2` 的 `main`、`-O2` 的 `names.cpp` |
| x86-64 Windows MSVC COFF 目标文件 | `-O0` 和 `-O2` 的 `tally`、`-O2` 的 `main` |
| arm64 macOS Mach-O | `tally-arm64-O2.o`、`-O0` 和 `-O2` 的可执行文件、`-O2` 可执行文件的剥离副本、一个 dylib 及其剥离副本 |
| PE32+ 映像 | 一个由 Python 脚本逐字段写出小型映像，因为编写本项目的机器上没有安装 Windows 链接器 |

可使用夹具目录中的构建脚本重新构建。该脚本会生成一份新的 SHA-256 校验和列表。已提交的列表记录了测试所描述的那次构建。重新构建 `-O0` 可执行文件时，由于调试映射条目包含目标文件路径，结果可能有所不同。测试会读取已提交的文件。

第二个程序 `meter` 作为保留测试用例。其源码、构建脚本与二进制文件位于工作区之外，仅由测试读取。

## 限制

- 支持小端序 ELF64 与 Mach-O 64、面向 x86-64 与 arm64 机器的 COFF 目标文件，以及 PE32+ 映像。ELF32、PE32、大端序文件及通用（universal）Mach-O 文件会报错失败并指明原因。
- 链式修正支持指针格式 2 和 6。arm64e 格式会报错失败。
- 名称还原器覆盖文档化的 Itanium 子集，对其余名称（包括 MSVC 修饰名）返回 `None`。
- 序言扫描与调用目标扫描覆盖 x86-64 与 arm64。

## 分阶段构建

1. [识别格式并解析文件头](stages/01-headers/docs/en.md)
2. [节、段、权限与熵](stages/02-layout/docs/en.md)
3. [符号、字符串表与名称还原](stages/03-symbols/docs/en.md)
4. [导入、导出、重定位与链式修正](stages/04-linkage/docs/en.md)
5. [带所属节的字符串与恢复的函数起始地址](stages/05-discovery/docs/en.md)
6. [JSON 报告、HTML 字节分布图与构建差异](stages/06-report/docs/en.md)

## 本项目应用的课程

- [32，程序解剖学：从零实现 ELF 读取器](../../phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md)
- [40，链接、加载与剥离符号的二进制文件](../../phases/13-tools-and-protocols/40-linking-loading-and-stripped-binaries/docs/en.md)
- [41，恢复数据与类型](../../phases/13-tools-and-protocols/41-recovering-data-and-types/docs/en.md)

## 一手参考资料

- [System V gABI](https://www.sco.com/developers/gabi/latest/contents.html)
- [Microsoft PE 格式文档](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format)
- [Apple mach-o/loader.h](https://github.com/apple-oss-distributions/xnu/blob/main/EXTERNAL_HEADERS/mach-o/loader.h) 与 [mach-o/fixup-chains.h](https://github.com/apple-oss-distributions/dyld/blob/main/include/mach-o/fixup-chains.h)
- [Itanium C++ ABI 名称修饰规范](https://itanium-cxx-abi.github.io/cxx-abi/abi.html#mangling)
