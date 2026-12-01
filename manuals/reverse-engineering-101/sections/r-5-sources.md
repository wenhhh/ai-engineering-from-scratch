# 来源说明

> 一份锁定版本的源码树、对应的文档页面、一次实测采集，以及按权威度排序的规范、论文与法规。

本手册锁定的版本是 2026-10-18 发布在 npm 上的 `rea-agents` 6.7.0，其 tag `rea-agents-6.7.0` 指向 `github.com/morluto/rea` 的 commit `27dc42d10249f0410904a75c0997842eb03b931c`。所配提供方为 Ghidra 12.1.4 与 OpenJDK 21.0.12.1。所有事实均于 2026-10-18 对照该 commit 的只读检出核验，各节末尾列出的源文件即该仓库中的路径。

## 按权威排序的来源 {#s-ref-sources-the-ranked-sources}

当两类来源出现冲突时，以权威更高者为准，并在正文中明确指出。

| 级别 | 来源 | 用途 | 来源键 |
|---|---|---|---|
| 1 | 位于 `27dc42d` 的 rea 源码 | 所有关于 rea 工作机制的论断 | 具体文件名 |
| 2 | 位于 `27dc42d` 的 rea 文档 | 已记录的行为、限制条件与负责任使用规则 | `{{mcp ...}}`、`{{cli ...}}`、`{{install ...}}` 及下文其余键 |
| 3 | [实测采集](manuals/reverse-engineering-101/capture/out)，录制于 2026-10-18 | 每段清单与图表中的每一项数值 | 具体采集文件名 |
| 4 | 格式与架构规范 | ELF、Mach-O、x86-64、AArch64 与调用约定 | `{{spec ...}}` |
| 5 | 程序分析与反编译器评测论文 | 反汇编、提升、类型恢复以及 2026 年实测数据 | `{{paper ...}}` 与外部链接 |
| 6 | 法律条文与法院判例 | 程序分析与互操作相关法律 | `{{law ...}}` |
| 7 | 工具发布说明 | Ghidra 及其他工具的版本与特性 | 具体文件 |

所有来源键均声明为不附带本地副本，因为本仓库未复制任何第三方源文件。撰写本手册时所有事实均已对照锁定 tag 核验，而该 tag 本身不会发生变化。

## rea 文档 {#s-ref-sources-the-rea-documentation}

每个引文键对应 `rea-agents-6.7.0` tag 处 rea 仓库中的一个文档页面。该仓库采用 MIT 许可证，版权归 2026 morluto 所有。

| 键 | rea 仓库中的路径 |
|---|---|
| `readme` | `README.md` |
| `cli` | `docs/cli.md` |
| `mcp` | `docs/mcp-contracts.md` |
| `ghidra` | `docs/ghidra-provider.md` |
| `native` | `docs/native-investigation.md` |
| `install` | `docs/installation.md` |
| `readiness` | `docs/reconstruction-readiness.md` |
| `ledgers` | `docs/reconstruction-obligation-ledgers.md` |
| `jsgraph` | `docs/javascript-application-graph.md` |
| `design` | `docs/tool-design.md` |

`DISCLAIMER.md` 位于该 tag 的根目录。[第 2.1 节](#s-the-readme-use-rule-and-the-law) 对其作了解读。

## 采集记录 {#s-ref-sources-the-capture}

[采集套件](manuals/reverse-engineering-101/capture)在一台 Apple silicon Mac 上驱动 rea 6.7.0 及其 MCP 服务端，并将 69 个文件写入[输出目录](manuals/reverse-engineering-101/capture/out)。宿主机运行 macOS 26.2、Node 22.22.0、来自 Homebrew 的 Ghidra 12.1.4、OpenJDK 21.0.12.1、Apple clang 17.0.0，以及由 `inspect-wasm-artifact` 调用的 WABT 1.0.42（[采集环境](manuals/reverse-engineering-101/capture/out/00-versions.txt)）。分析目标是[专门为本手册编写的固件程序](manuals/reverse-engineering-101/capture/fixtures)，[固件清单](manuals/reverse-engineering-101/capture/out/00-fixtures.txt)记录了每个程序的 SHA-256 哈希。

`python3 capture/run.py --check` 会将整套输出重新录制到临时目录中并与保存集合比对。比对过程会对时间戳、耗时、ID 与临时路径进行掩码，69 个文件全部一致。Evidence ID 属于内容哈希，在比对时不作掩码。两份证明文件并非 rea 的输出：它们保存的是采集套件借助宿主机 clang 在 `ledger-x86_64-O1.o` 上运行[第 36 课](phases/13-tools-and-protocols/36-rebuild-and-prove-equal)两项等价证明的结果。

## 外部文献 {#s-ref-sources-outside-sources}

第 7 部分与第 8 部分引用了两项附有 URL 的外部研究：第一项是 Liu、Raff 与 Micinski 的《When LLM Decompilers Recompile More and Preserve Less》（arXiv 2609.05370，2026）；第二项是 Santos-Grueiro 的《When Binaries Talk Back》（arXiv 2607.12507，2026）。第 7 部分还引用了两份架构规范：《Intel 64 and IA-32 Architectures Software Developer's Manual, Volume 2》以及《Arm Architecture Reference Manual for A-profile》（DDI 0487）。

Sources: 本节参考来源：manual.json (pin, sources, quoteSources, capture); rea LICENSE; capture/README.md; capture/out/00-versions.txt, 00-fixtures.txt
