# 如何阅读本手册

> 本手册中的每一段清单均来自 rea 6.7.0 配合 Ghidra 12.1.4 在专用程序上的一次真实录制运行，每一条规则均可追溯至分级来源。

本手册讲解 rea（`rea-agents` 6.7.0 软件包）及 Ghidra 12.1.4 提供方。它顺着一个问题，从你亲手编译的文件出发，一直追踪到一条可供核查的 Evidence 记录。这个问题是：一个函数到底做了什么，以及工具是如何得知的。

## 本手册适合谁 {#s-front-who-this-manual-is-for}

你日常编写 C、Python 或 JavaScript，并使用 Claude、Cursor、Codex、OpenClaw、Hermes 或任何读取 SKILL.md 的编程智能体。你此前从未用反编译器阅读过机器码，希望学会核查智能体就某个已编译程序向你汇报的内容。

读完最后一部分后，你将能够：

- 读取已编译程序的文件头、节、符号与重定位信息，并将虚拟地址映射到文件偏移。
- 在自己构建的程序上配合 Ghidra 提供方运行 rea，并解读其 Evidence 记录中的置信度、权威性、局限性与未知项。
- 定位函数，阅读其汇编与伪代码，追踪交叉引用，并指明反编译器输出在何处并不完整。
- 通过在输入网格上同时运行原函数与重构函数，以及在掩码重定位后逐字节比对，证明重构结果与原函数等价。
- 通过 MCP 由智能体驱动 rea，并维护一份区分“实测观察”与“分析推断”的证据台账。

另有五节阶段课程会比 rea 走得更深：[ELF 解析课](phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch)从零构建文件读取器；[反汇编课](phases/13-tools-and-protocols/33-disassembly-and-control-flow)构建指令解码器与控制流图；[提升课](phases/13-tools-and-protocols/34-lifting-to-pseudocode)构建伪代码提升器；[证据课](phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns)构建证据台账；[等价证明课](phases/13-tools-and-protocols/36-rebuild-and-prove-equal)则证明重构代码与原程序等价。本手册聚焦于 rea 与 Ghidra 本身。

## 本手册的编写方式 {#s-front-how-it-was-made}

本手册锁定了 2026-10-18 发布的 `rea-agents` 6.7.0，对应 tag `rea-agents-6.7.0`（commit `27dc42d10249f0410904a75c0997842eb03b931c`），以及构建于 2026-Sep-21 的 Ghidra 12.1.4 PUBLIC 和 OpenJDK 21.0.12.1。所有事实均于 2026-10-18 完成核验。6.7.0 版本包含了 6.6.0 的改动（6.6.0 仅打了 tag，未发布到 npm）。WebAssembly 提供方、Go 提供方、原始二进制（raw-binary）格式与 `DISCLAIMER.md` 均引入自 6.5.0。本手册仅描述 6.7.0，全部采集记录均已针对该版本重新录制。

事实来自按权威度排序的七类来源。当其中两类来源出现冲突时，以权威更高者为准，并在正文中明确说明。

| 级别 | 来源 | 手册从中采纳的内容 | 来源键 |
|---|---|---|---|
| 1 | 锁定 tag 处的 rea 源码 `27dc42d` | 所有关于 rea 工作机制的论断 | 手册源文件中各节末尾列出的源码文件 |
| 2 | 锁定 tag 处的 rea 文档 | 已记录的行为、限制条件与使用规则 | `readme`、`cli`、`mcp`、`ghidra`、`native`、`install`、`readiness`、`ledgers`、`jsgraph` 或 `design` 加小节标题 |
| 3 | [实测采集记录](manuals/reverse-engineering-101/capture/out) | 每一段清单以及图表中的每一项数值 | 采集文件名 |
| 4 | ELF、Mach-O、x86-64 与 AArch64 规范 | 文件格式、指令编码与调用约定 | `spec` 加章节号 |
| 5 | 程序分析学术论文 | 反汇编、控制流结构化、类型恢复与反编译器评测 | `paper` 加论文标题 |
| 6 | 法律条文与法院判例 | 程序分析与互操作相关法律 | `law` 加引注 |
| 7 | 工具发布说明 | Ghidra 及其他工具的版本与特性 | 发布版本及其日期 |

来自 rea README、`DISCLAIMER.md` 与文档的引文均已对照 tag `rea-agents-6.7.0` 的原始页面核验。法规、规范与论文引文均出自官方文本。仓库内未复制任何第三方源文件。

## 采集套件 {#s-front-the-capture-kit}

[采集套件](manuals/reverse-engineering-101/capture)会配合 Ghidra 提供方驱动真实的 `rea` 命令行与 MCP 服务端，将返回结果写入[输出目录](manuals/reverse-engineering-101/capture/out)，且仅使用 Python 标准库。`python3 capture/run.py` 会录制全部输出；`python3 capture/run.py --check` 则在临时目录中重新录制一遍，并对每次运行都会变化的值进行掩码后，再与已录制的集合比对。

由于目标系统需要 Ghidra、JDK 与 Node，该采集套件无法在仓库 CI 中运行。若环境中缺少 rea 6.7.0、Ghidra 12.1.4 或 JDK 21，`--check` 会打印 `skipped` 及原因并以退出码 0 结束。全部采集文件均在一台机器上录制完成：

| 项目 | 值 |
|---|---|
| 宿主机 | Apple silicon 笔记本，macOS 26.2，build 25C56，arm64 |
| rea | 来自 npx 缓存的 `rea-agents` 6.7.0，Node 22.22.0 |
| Ghidra | 来自 Homebrew 的 12.1.4 PUBLIC，`GHIDRA_INSTALL_DIR=/opt/homebrew/Cellar/ghidra/12.1.4/libexec` |
| JDK | 来自 Homebrew 的 OpenJDK 21.0.12.1，`JAVA_HOME=/opt/homebrew/opt/openjdk@21` |
| clang | Apple clang 17.0.0，目标平台 `arm64-apple-darwin25.2.0` |
| 录制日期 | 2026-10-18 |

采集套件将每次单次运行命令连同其退出状态和耗时记录在 `00-commands.txt` 中，将一次包含 25 轮交互的 MCP 会话记录在 `10-mcp-*.json` 中，并保存了两份证据包（Evidence bundle）。完整运行一轮耗时约 125 秒，其中每条需要启动 Ghidra 的单次命令耗时 7 到 9 秒。在录制宿主机上连续运行两次得到完全一致的记录（[采集说明](manuals/reverse-engineering-101/capture/README.md)）。每个测试固件都是为本手册专门编写的程序，`00-fixtures.txt` 列出了它们的哈希值。

## 约定 {#s-front-conventions}

在所有命令中，`rea` 均指代 6.7.0 版本的命令行工具。采集套件通过 npx 缓存以 `node .../node_modules/rea-agents/scripts/rea.mjs` 启动它，`rea mcp` 则指同一软件包提供的 MCP 服务端。

`$CAPTURE` 表示采集目录，`$OUT` 表示 `capture/out/`，`$WORK` 表示套件的工作目录，`$HOME` 表示用户主目录。每次运行都会变化的字段以 `<hash>`、`<ts>` 等占位记号表示。地址统一采用小写 `0x` 十六进制格式，与 rea 的输出一致。带前导 `_` 的 `_percent_change` 是 Mach-O 符号，不带下划线的 `percent_change` 则是 C 函数名和 ELF 符号。

每一节都在手册源码中记录了它的来源，供审计工具核查每条引文与每个数字；正文中不直接展示来源路径，而是由参考部分的来源节统一列出。清单从采集文件中原样截取代码与输出行，其中的 `…` 表示一处删节，具体删节内容会在说明（note）中说明。

网页版中的图表带有动画效果，点击“Replay”按钮可以重播步骤；打印版和开启减少动态效果模式时则会展示最终帧。

## 首次运行 {#s-front-a-first-run}

你的 `PATH` 或 `JAVA_HOME` 中需要准备 rea 6.7.0、Ghidra 12.1.4 和 JDK 21。安装完成后，本次运行过程完全不涉及网络访问。导出两个环境变量，然后运行自检命令：

```bash
export GHIDRA_INSTALL_DIR=/opt/homebrew/Cellar/ghidra/12.1.4/libexec
export JAVA_HOME=/opt/homebrew/opt/openjdk@21
rea doctor --provider ghidra --format json
```

在录制用的 Mac 上，报告开头如下：

```listing
title: Ghidra 作用域下的 doctor 诊断结论
source: capture/out/01-doctor-ghidra.json
lang: json
note: 仅保留两个健康状态结论与作用域对象。其余九项检查已省略，第 2.2 节将逐一解读。
---
{
  "healthy": true,
  "environment_healthy": false,
  "scope": {
    "mode": "explicit",
    "clients": [],
    "providers": [
      "ghidra"
    ],
    "skill": false,
    "target": null
  },
…
```

接着编译测试固件。将 `capture/fixtures/ledger.c` 和 `ledger-main.c` 复制到一个临时工作目录中并编译：

```bash
clang -O1 -o ledger-arm64-O1 ledger.c ledger-main.c
rea function ledger-arm64-O1 _percent_change --provider ghidra --format json
```

不同的 clang 会编译出不同的机器字节，从而产生不同的 SHA-256 与 `evidence_id`，因此你本地输出的这些字段会与采集记录有所不同。采集套件录制的运行过程如下：

```listing
title: 第一个分析问题
source: capture/out/00-commands.txt
lang: text
note: 耗时已省略，因为每次录制都会略微变化，通常在 7 到 9 秒之间。
---
$ rea function fixtures/ledger-arm64-O1 _percent_change --provider ghidra --format json
[exit 0] (… s) -> 06-function-percent-change.json
```

打开 `capture/out/06-function-percent-change.json`，对照你自己的输出阅读。[第 1.2 节](#s-rea-function-end-to-end) 将逐字段解读这份记录。

## 各部分编排 {#s-front-how-the-parts-are-ordered}

第 1 部分用一页讲清 rea。第 2 部分讲解分析授权与安装配置。第 3 至第 5 部分拆解一次完整调查：文件本身、Ghidra 提供方以及 Evidence 记录。第 6 部分覆盖 JavaScript 与 WebAssembly。第 7 部分在 rea 之外证明重构函数与原函数等价。第 8 部分演示由智能体驱动 rea，而参考部分收录了所有速查表：

```parts
```

## 图表配色说明 {#s-front-colour-in-figures}

每种色调在所有图表中都保持唯一且固定的含义：

```palette
```

[图 0.1](#fig-0-1) 借用录制 MCP 会话中的真实交互，演示本手册使用的八种箭头样式。

```figure
id: fig-0-1
kind: sequence
title: 如何阅读本手册中的时序图
claim: 八种箭头样式各自标示一种交互类型，除模型调用外，其余每个标签都来自录制会话中的真实名称或消息。
caption: 按编号行从箭尾读向箭头，标签下方的注释标明了箭头样式。第 1 至第 8 行来自 MCP 会话采集记录与服务端日志；第 9 行是采集套件未记录的模型调用。
```

第 9 行中的模型调用属于智能体，[第 8 部分](#p-8) 将为它绘制独立的生命线。

Sources: 本节参考来源：manual.json; rea LICENSE, DISCLAIMER.md; capture/README.md; capture/run.py; capture/fixtures/ledger.c, ledger-main.c; capture/out/00-commands.txt, 00-fixtures.txt, 00-versions.txt, 01-doctor-ghidra.json, 06-function-percent-change.json, 10-mcp-03-open-binary-O1.json, 10-mcp-09-analyze-function-percent-change-O1.json, 10-mcp-13-analyze-function-missing.json, 10-mcp-14-export-evidence-bundle-O1.json, 10-mcp-server.log, 10-mcp-session.txt
