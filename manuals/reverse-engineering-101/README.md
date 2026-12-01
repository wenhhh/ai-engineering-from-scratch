# 逆向工程 101（Reverse Engineering 101）

以 rea（`rea-agents` 6.7.0 软件包）配合 Ghidra 12.1.4 提供方为主线，从首次运行 `rea doctor` 讲起，一直到构建一个通过 MCP 维护证据台账的智能体。网页版位于 [aiengineeringfromscratch.com/manual-reverse-engineering-101.html](https://aiengineeringfromscratch.com/manual-reverse-engineering-101.html)，课程每次发布时均附带 PDF 版本 `aiefs-manual-reverse-engineering-101.pdf`。

## 内容概览

- 共 8 个部分 26 节，外加 6 节参考内容。第 1 部分用一页讲清 rea，第 2 部分讲解分析授权与安装配置，第 3 至第 5 部分分别剖析工件本身、Ghidra 提供方和 Evidence 记录，第 6 部分覆盖 JavaScript 与 WASM，第 7 部分证明重构函数与原函数等价，第 8 部分演示由智能体驱动 rea。
- 包含一张封面插图以及图表索引中列出的全部图表，均使用 figure kit 根据采集文件绘制。网页版支持动画播放，打印版则展示最终帧。
- `capture/` 目录内含一套仅使用 Python 标准库的采集套件。它会运行真实的 `rea` 命令行工具及其搭配 Ghidra 的 MCP 服务端，并将返回结果写入 `capture/out/`。
- 清单截取自 `capture/out/`，规范引文对照锁定 tag 处的 rea README 与文档核验。
- 为本手册专门编写了四个测试固件（fixture）程序：含四个函数的 `ledger.c`、`ledger-main.c`、一个由六个文件构成的 JavaScript 应用，以及一个 WebAssembly 文本模块。固件中还包含一份由 rea 6.5.0 生成的证据包，以及两份用于 `rea setup` 的小型 Claude Code 配置文件。

## 目录与文件

| 路径 | 内容 |
|---|---|
| `manual.json` | 清单文件：版本锁定、部分划分、配色表、来源列表、封面插图 |
| `front.md`, `sections/` | 正文内容，每节一个文件 |
| `figures/src/` | 图表源码，构建为 `figures/*.svg` |
| `capture/` | 采集套件、测试固件以及保存在 `capture/out/` 中的录制输出 |
| `examples/` | `mcp-registration.json`，即第 8.1 节列出的 MCP 注册配置 |

## 版本锁定

| 项目 | 值 |
|---|---|
| rea | `rea-agents` 6.7.0，发布于 2026-10-18，tag `rea-agents-6.7.0`，commit `27dc42d10249f0410904a75c0997842eb03b931c` |
| Ghidra | 12.1.4 PUBLIC，构建于 2026-Sep-21 |
| JDK | OpenJDK 21.0.12.1 |
| 验证日期 | 2026-10-18 |

6.7.0 版本包含了 6.6.0 的改动（6.6.0 仅打了 tag，未发布到 npm）。WebAssembly 与 Go 提供方、原始二进制（raw-binary）格式以及 `DISCLAIMER.md` 均在 6.5.0 引入。本手册中的所有论断均面向 6.7.0，全部采集记录也已使用 6.7.0 重新录制。

## 录制宿主机环境

本采集套件在一台运行 macOS 26.2（Apple silicon）的 Mac 上录制，具体版本如下：

| 项目 | 版本 |
|---|---|
| rea | 来自 npx 缓存的 `rea-agents` 6.7.0，Node 22.22.0 |
| Ghidra | 来自 Homebrew 的 12.1.4，`GHIDRA_INSTALL_DIR=/opt/homebrew/Cellar/ghidra/12.1.4/libexec` |
| JDK | 来自 Homebrew 的 OpenJDK 21.0.12.1，`JAVA_HOME=/opt/homebrew/opt/openjdk@21` |
| clang | Apple clang 17.0.0 |
| WABT | 来自 Homebrew 的 1.0.42。`inspect-wasm-artifact` 通过 `REA_WABT_BIN_DIRECTORY` 调用其工具。 |

## 运行采集套件

```bash
cd manuals/reverse-engineering-101
python3 capture/run.py --check
```

检查脚本会重新录制一份输出到临时目录中，然后对时间戳、耗时、运行 ID、临时路径与进程 ID 进行掩码，再逐一与 `capture/out/` 比对。若本机缺少 rea 6.7.0、Ghidra 12.1.4 或 JDK 21，检查脚本会打印 `skipped` 及原因并以退出码 0 结束。在录制宿主机上完整运行一次约需 125 秒，`capture/README.md` 列出了写入的每个文件以及所做的每一处截取。

运行 `python3 capture/run.py` 可重新录制全部输出文件，运行 `python3 capture/run.py --build-fixtures` 可重新编译测试固件二进制文件。更换 clang 会生成不同的可执行文件与目标文件，进而改变 `capture/out/` 中的所有 SHA-256、`evidence_id` 与证据包摘要，因此重新编译后需要重新录制。

## 构建与检查

在仓库根目录执行：

```bash
node manuals/_shared/figkit.js build manuals/reverse-engineering-101
node site/build-manuals.js
node scripts/audit_manuals.js --manual reverse-engineering-101
```

在装有 rea、Ghidra 与 JDK 的宿主机上，审计脚本会执行完整的采集核验，耗时约两分钟；设置 `AIEFS_CAPTURE_SKIP=1` 可跳过该核验。审计必须报告 `TOTAL 0`。编写契约参见 [manuals/AUTHORING.md](../AUTHORING.md)。
