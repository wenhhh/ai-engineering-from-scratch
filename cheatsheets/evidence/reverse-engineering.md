# Evidence: cheatsheets/reverse-engineering.md

缩写: M = manuals/reverse-engineering-101, S1 = manuals/reverse-engineering-101/sections, CR = manuals/reverse-engineering-101/capture.

## rea 与 Ghidra 的边界分工（architecture，5 个节点，4 条边）
- rea CLI，每次调用一问: S1/1-1-rea-providers-and-evidence.md:21
- rea MCP 服务器，207 个工具与 6 个提示: S1/1-1-rea-providers-and-evidence.md:21
- BinarySession，单个活动目标: S1/1-1-rea-providers-and-evidence.md:21
- rea-artifact-graph，无需 Ghidra: S1/1-1-rea-providers-and-evidence.md:67
- GhidraProvider，analyzeHeadless 与套接字: S1/1-1-rea-providers-and-evidence.md:17, 57

## 单次产物检查步骤（flow，4 步）
1. Caller 运行 rea inspect-artifact: S1/1-1-rea-providers-and-evidence.md:37, S1/3-1-inspect-artifact.md:17
2. 计算哈希并根据魔数识别格式: S1/1-1-rea-providers-and-evidence.md:65
3. 清单设置 integrity_policy 为 fail: S1/3-1-inspect-artifact.md:50
4. 无需 Java 一秒内返回结果: S1/1-1-rea-providers-and-evidence.md:67

## 单个二进制的全流程分析（annotated-code，5 行）
- rea doctor --provider ghidra 逐项检查: S1/r-1-commands-and-tools.md:13
- rea inspect-artifact <path> 生成产物图: S1/r-1-commands-and-tools.md:15
- rea analyze <path> --provider ghidra 输出段与计数: S1/r-1-commands-and-tools.md:18
- rea function <path> <name> --provider ghidra 返回过程档案: S1/r-1-commands-and-tools.md:19
- rea decompile <path> <name> --provider ghidra 返回伪代码: S1/r-1-commands-and-tools.md:20

## 操作 Evidence 证据包（task-table，5 行）
- rea inspect-evidence-bundle 不含载荷列出每条记录: S1/r-1-commands-and-tools.md:22
- rea evidence-export <bundle> <out> 按键排序写出: S1/r-1-commands-and-tools.md:23
- rea evidence-import <bundle> 校验全部记录 ID 与清单: S1/r-1-commands-and-tools.md:24
- rea compare <left> <right> 对比记录成员: S1/r-1-commands-and-tools.md:25
- rea address-to-file-offset <path> <address> --provider ghidra: S1/r-1-commands-and-tools.md:21

## 向 rea 发起单次查询（task-table，4 行）
- rea doctor --provider ghidra 搭配 filter-output: S1/1-1-rea-providers-and-evidence.md:31
- rea capabilities --format json: S1/1-1-rea-providers-and-evidence.md:34
- rea inspect-artifact fixtures/ledger-arm64-O1: S1/1-1-rea-providers-and-evidence.md:37
- 在 macOS 执行 rea inspect-macho: S1/1-1-rea-providers-and-evidence.md:67

## 命令与环境变量（command-table，4 行）
- rea function 调用 analyze_function: S1/1-1-rea-providers-and-evidence.md:21
- rea decompile 调用 procedure_pseudo_code: S1/1-1-rea-providers-and-evidence.md:21
- rea analyze 调用 binary_overview: S1/1-1-rea-providers-and-evidence.md:21
- GHIDRA_INSTALL_DIR 与 Homebrew 路径: CR/README.md:27

## 固定版本与限制（defaults，5 行）
- rea 6.7.0: M/README.md:27
- Ghidra 12.1.4: M/README.md:28
- JDK OpenJDK 21.0.12.1: M/README.md:29
- 单次 Ghidra 调用 7 to 9 s: S1/1-1-rea-providers-and-evidence.md:61
- integrity_policy fail: S1/3-1-inspect-artifact.md:50

## 故障排查（troubleshooting，3 行）
- rea doctor 失败，缺少固定版本工具: S1/r-1-commands-and-tools.md:13, CR/README.md:11
- 首次调用 Ghidra 耗时 7 to 9 s，新建项目导入: S1/1-1-rea-providers-and-evidence.md:61
- macOS 上 inspect-binary-layout 返回 capability_unavailable，改用 inspect-macho: S1/r-1-commands-and-tools.md:16-17

## 常见问题（qa，3 项）
- inspect-artifact 是否需要 Ghidra: S1/1-1-rea-providers-and-evidence.md:67
- 哪个命令返回伪代码: S1/1-1-rea-providers-and-evidence.md:21
- 对新文件的首次调用: S1/3-1-inspect-artifact.md:17

## 实用技巧（tips，3 项）
- Evidence 记录配合 Ghidra 原始清单: S1/1-1-rea-providers-and-evidence.md:74
- 单问用 CLI、多轮会话用 MCP: S1/1-1-rea-providers-and-evidence.md:75
- 首次 7 to 9 s，随后毫秒级响应: S1/1-1-rea-providers-and-evidence.md:77
