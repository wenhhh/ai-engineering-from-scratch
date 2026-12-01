---
id: reverse-engineering
title: 基于 rea 的逆向工程
code: RE
subtitle: rea 6.7.0 与 Ghidra 12.1.4：分析二进制文件、读取 Evidence 记录并对比证据包。
hue: 200
sources: manuals/reverse-engineering-101, phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch, phases/13-tools-and-protocols/33-disassembly-and-control-flow, phases/13-tools-and-protocols/34-lifting-to-pseudocode, phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns, phases/13-tools-and-protocols/36-rebuild-and-prove-equal, phases/13-tools-and-protocols/37-the-reverse-engineering-landscape, phases/13-tools-and-protocols/38-calling-conventions-and-stack-frames, phases/13-tools-and-protocols/39-compiler-idioms-and-optimization, phases/13-tools-and-protocols/40-linking-loading-and-stripped-binaries, phases/13-tools-and-protocols/41-recovering-data-and-types, phases/13-tools-and-protocols/42-dynamic-analysis-of-your-own-program, phases/13-tools-and-protocols/43-bytecode-and-managed-formats, phases/13-tools-and-protocols/44-binary-diffing-and-symbolic-execution, phases/13-tools-and-protocols/45-ai-assisted-reverse-engineering
source_hash: 65dedcb05fc8fd0b
---

## rea 与 Ghidra 的边界分工
type: architecture
from: manuals/reverse-engineering-101/sections/1-1-rea-providers-and-evidence.md

```arch
node | cli | 1,1 | rea CLI | 每次调用一问 | client
node | mcp | 2,1 | rea MCP 服务器 | 207 个工具、6 个提示 | client
node | session | 3,1 | BinarySession | 单个活动目标 | process
node | art | 1,2 | rea-artifact-graph | 无需启动 Ghidra | process
node | prov | 2,2 | GhidraProvider | analyzeHeadless 与套接字 | process
edge | cli | session | 单次提问
edge | mcp | session | 单次会话
edge | session | prov | 绑定 Ghidra
edge | session | art | 产物检查
```

## 单次产物检查步骤
type: flow
from: manuals/reverse-engineering-101/sections/1-1-rea-providers-and-evidence.md, manuals/reverse-engineering-101/sections/3-1-inspect-artifact.md

1. **Caller**: 执行 `rea inspect-artifact fixtures/ledger-arm64-O1 --format json`，此时不启动 Ghidra。
2. **rea-artifact-graph**: 用 SHA-256 哈希文件，并根据魔数识别二进制格式。
3. **Manifest**: 输出单个节点与一条出现记录，且 `integrity_policy` 设为 `fail`。
4. **Answer**: 不到一秒即返回 Evidence 记录，全程无需启动 Java。

## 单个二进制的全流程分析
type: annotated-code
lang: bash
from: manuals/reverse-engineering-101/sections/r-1-commands-and-tools.md

```bash
rea doctor --provider ghidra                        # 检查提供者与环境是否健康
rea inspect-artifact <path>                         # 生成文件产物图，无需 Ghidra
rea analyze <path> --provider ghidra                # 输出段、过程与字符串计数
rea function <path> <name> --provider ghidra        # 获取单个过程的完整档案
rea decompile <path> <name> --provider ghidra       # 输出单个过程的反编译伪代码
```

## 操作 Evidence 证据包
type: task-table
from: manuals/reverse-engineering-101/sections/r-1-commands-and-tools.md

| 任务 | 代码 |
|---|---|
| 不含载荷列出包内全部记录 | `rea inspect-evidence-bundle '{"path":"<bundle>", "detail": "summary"}'` |
| 按键排序写出规范化副本 | `rea evidence-export <bundle> <out>` |
| 校验包内每条记录 ID 与清单 | `rea evidence-import <bundle>` |
| 按记录成员关系对比两个证据包 | `rea compare <left> <right>` |
| 将虚拟地址映射为文件偏移 | `rea address-to-file-offset <path> <address> --provider ghidra` |

## 向 rea 发起单次查询
type: task-table
from: manuals/reverse-engineering-101/sections/1-1-rea-providers-and-evidence.md

| 任务 | 代码 |
|---|---|
| 检查 Ghidra 与运行环境 | `rea doctor --provider ghidra --format json --filter-output healthy,environment_healthy,scope,scope_checks` |
| 列出可用能力清单 | `rea capabilities --format json` |
| 检查二进制产物信息 | `rea inspect-artifact fixtures/ledger-arm64-O1 --format json` |
| 在 macOS 上检查 Mach-O 布局 | `rea inspect-macho` |

## 命令与环境变量
type: command-table
from: manuals/reverse-engineering-101/sections/1-1-rea-providers-and-evidence.md, manuals/reverse-engineering-101/capture/README.md

| 命令 | 作用 |
|---|---|
| `rea function` | 调用 `analyze_function` 返回单过程详细档案 |
| `rea decompile` | 调用 `procedure_pseudo_code` 返回伪代码 |
| `rea analyze` | 调用 `binary_overview` 概览整个二进制文件 |
| `GHIDRA_INSTALL_DIR` | 指定 Ghidra 安装目录，未设时回退 Homebrew 路径 |

## 固定版本与限制
type: defaults
from: manuals/reverse-engineering-101/README.md, manuals/reverse-engineering-101/capture/README.md, manuals/reverse-engineering-101/sections/1-1-rea-providers-and-evidence.md, manuals/reverse-engineering-101/sections/3-1-inspect-artifact.md

| 参数 | 默认值 | 说明 |
|---|---|---|
| rea | 6.7.0 | `rea-agents` 软件包版本 |
| Ghidra | 12.1.4 | PUBLIC 发行版 |
| JDK | OpenJDK 21.0.12.1 | 通过 `JAVA_HOME` 或 Homebrew 路径定位 |
| 单次冷启动 Ghidra 调用 | 7 to 9 s | 需将目标导入新建项目 |
| `integrity_policy` | fail | `inspect-artifact` 的完整性策略参数 |

## 故障排查
type: troubleshooting
from: manuals/reverse-engineering-101/sections/r-1-commands-and-tools.md, manuals/reverse-engineering-101/sections/1-1-rea-providers-and-evidence.md

| 现象 | 原因 | 修复方式 |
|---|---|---|
| `rea doctor` 某项检查失败 | 缺少固定的 rea 6.7.0、Ghidra 12.1.4 或 JDK 21 | 安装指定版本后重新运行 `rea doctor` |
| 首次调用 Ghidra 耗时 7 至 9 秒 | Ghidra 正在将文件导入全新项目 | 保持单个 MCP 会话常驻开启 |
| `inspect-binary-layout` 返回 `capability_unavailable` | 该能力依赖 pwntools 配置，仅支持 Linux x64 | 改在 Linux x64 运行，或 macOS 改用 `rea inspect-macho` |

## 常见问题
type: qa
from: manuals/reverse-engineering-101/sections/1-1-rea-providers-and-evidence.md, manuals/reverse-engineering-101/sections/3-1-inspect-artifact.md

- **`inspect-artifact` 需要 Ghidra 吗?** 不需要。全程不启动 Java，不到一秒即可返回。
- **哪个命令获取单个函数的伪代码?** `rea decompile`，底层调用 `procedure_pseudo_code`。
- **拿到新文件第一步运行什么?** 先跑 `rea inspect-artifact`，无需加载分析引擎。

## 实用技巧
type: tips
from: manuals/reverse-engineering-101/sections/1-1-rea-providers-and-evidence.md

- 向 rea 请求 Evidence 记录；若有疑问直接查看 Ghidra 原始反汇编清单。
- 单次提问用 CLI，多轮连续分析用 MCP 服务器以复用会话。
- 对同一文件首次询问 Ghidra 预计耗时 7 至 9 秒，此后响应仅需毫秒级。
