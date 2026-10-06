# 上游同步第 15 批：评估、MCP 发现、会议行动项与持久化记忆

固定上游：`c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`。本批日期：2026-10-06。工作分支：`translation/zh-cn-full`。

## 内容交付

| 项目 | 完整文档 | 起始提示 | 实际交互图 | 发生汉化变化的文件 |
|---|---:|---:|---:|---:|
| 本地模型评估执行框架 `local-model-eval-harness` | 6 | 3 | 4 | 18 |
| MCP 工具发现工作台 `mcp-at-scale` | 7 | 0 | 5 | 24 |
| 从会议记录生成行动项 `meeting-notes-to-actions` | 6 | 3 | 4 | 16 |
| 持久化记忆服务器 `memory-server` | 6 | 4 | 4 | 24 |
| 合计 | 25 | 10 | 17 | 82 |

四项目均完成 README、API、所有阶段正文、存在的起始提示、展示元数据、适用代码说明／帮助／HTML 文案和实际图表。共 35 份 Markdown，逐项检查围栏代码、链接、行内标识、标题层级及列表结构均保持。39 份源码的每项展示或说明修改可精确逆转到固定上游；算法、提示词、协议消息、错误、样本和测试断言保留。

邮件式审批选择中的 pending／approved／rejected 仍作为机器值和选项文本，页面提供中文解释；原下载脚本未改写。MCP 工具描述参与词汇检索和字符预算，保持英文；未将译文混进模型输入或序列化计数。记忆修订历史页、会议审阅页及评估表头已译，Confidence 表头保留双语以满足原测试契约。

新增 158 条内容凭据：154 个项目文件及 4 个图表文件；其中只有 82 个实际发生汉化变化。24 份历史录屏／截图／JSON 日志原样保留，不当作新的中文运行记录。此前 875 条内容哈希全部未变；累计 **1033 条内容记录，其中实践项目 816 条**。内容进度为 **22/48，剩余 26 项**。

## 必需测试与真实产物

| 项目 | 上游 | 译版 | 跳过 |
|---|---:|---:|---:|
| `local-model-eval-harness` | 25 通过 | 25 通过 | 0 |
| `mcp-at-scale` | 35 通过 | 35 通过 | 0 |
| `meeting-notes-to-actions` | 36 通过 | 36 通过 | 0 |
| `memory-server` | 32 通过 | 32 通过 | 0 |
| 合计 | 128 | 128 | 0 |

合计 256 次配对参考测试执行。全部使用 solution 模式，certificateEligible=false。可选严格检查会重复执行部分核心测试，这些重复运行不加进验收总数。测试快照中的 120 个非 Markdown 文件与最终版本逐字节一致；稍后增加的图表限制说明只影响文档，另经完整结构检查。

30 种 CLI 情景、两版共 60 次顶层执行，覆盖评分与覆盖率、相同／不同标签比较、CI 阈值、可移植 JSONL、MCP 初始化／通知／列表／调用／错误、OpenAPI 记录参数匹配、显式审批、过期决策、中文文本、无效日期、记忆追加与跨进程恢复、历史导出、修订冲突、命名空间隔离查询及实际回环 HTTP。演示内部的子进程不另算作顶层运行数。

成功的机器标准输出以及导出的 JSON、CSV、JSONL 逐字节一致；HTML 精确逆转登记的展示文案后相同。失败保留两版完整堆栈，比较明确的异常行或末行，未删除堆栈后宣称 stderr 全部相同。过期修订写入失败后，日志字节不变；历史中保留修订版 1 和 2。纯中文查询返回空结果，边界保持可见。

记录器另完成四次实际回环 HTTP POST。两版请求字节一致，预期标签从未进入请求；真实测量的延迟分别保存，不要求其相等。另用注入时钟的独立回调实验检查完整确定性记录一致，不把测试时钟值当作模型性能。

## 学习者流程补验

在八个全新且仅由本批创建的临时学习者工作区执行初始化、首阶段预期失败、添加检查注释和重复初始化：本批四项目，以及上批的 harness-bench、inbox-triage-desk、json-schema-output-guard、llm-gateway-with-fallbacks。全部保留修改，均未授予完成资格。

这些检查没有修改用户已有作业。首阶段未实现会提前失败，报告记录实际执行的测试数量，不能把一次编译后 panic 记为整套测试全部执行。上批四个 learner-workspace-roundtrip 缺口已移动到 completedProjectValidation，并保留原缺口记录和本次证据链接。

## 全站回归与依赖边界

全站构建、项目严格构建通过。Node 466 项回归通过；Python 209 项通过，不含书籍模块。新增 37 项图表与页面测试、14 项内容及证据回归。主课结构审计 523 课、认证结构审计 67 课和 12 套评估均零问题；git diff --check 通过。本批未改动上批已提交的四处 Markdown 硬换行记录。

实际 Python 为 3.11.2，Node 为 v24.21.0；Rust 使用既有隔离工具链的 aarch64-unknown-linux-musl 目标，经真实子进程完成向量评分。测试只改变子进程 PATH／TMPDIR，没有系统安装或全局 shell 配置修改。

mcp-at-scale 与 memory-server 的可选官方客户端因缺少 python:mcp，严格可选模式退出 1。必需标准库路线通过不等于可选客户端验证通过，也不代表所有当前 MCP 特性兼容。两项目保持其声明的 2025-06-18／2025-11-25 工具子集。此前 Strands 和 LangChain 可选 SDK 缺口继续保留。

## 仍需关注的实现与图表限制

MCP 图可显示 50 类资源／250 工具估算值，但实际候选生成只覆盖六类资源；clusters 查询在图中为空，在 Python 完整目录中返回五个工具。简化图的结构定义也不同，不能用其字符数冒充真实预算。本批保留原算法，五份阶段正文与图注都有可见说明，并加入可复现回归。

记忆分词只支持英文字符与数字，纯中文查询没有非零分数；命名空间仅作分组，共享令牌没有逐命名空间授权。日志只支持单写入进程，不能证明断电持久性或跨进程事务。来源定位信息没有与外部文件重新核实。

会议审批下载脚本在轻量 DOM 夹具中实际运行，保留已选批准／拒绝及禁用的不完整项，同时验证恶意 HTML 片段被转义。这不代替真实浏览器排版、文件下载交互或全部动画状态验收。没有新中文录屏、电子书构建、全量训练、外部模型、真实账户操作、邮件发送、任务发布、原生桌面操作、GitHub 推送或网站部署。

## 保存与接续

[完整执行证据](validation/2026-10-06-batch15.json)包含八份原始参考报告及日志、60 次 CLI 标准流及导出文本、八份学习者检查、两份可选失败记录，以及记录器的实际／受控时钟结果；全部有对应摘要与回归检查。核心内容清单为 i18n/zh-upstream-sync.json；本机过程脚本与日志在 .git/zh-sync-20261006-batch15/。

一次组合提交调用被执行层拦截，经只读核对确认未执行。再次执行原有、带相同保护检查的提交脚本后成功，没有改写安全检查、覆盖保护或用户权限。四个项目分别提交，测试和执行证据单独提交。本报告及总清单另作检查点提交。
- `0d2262ab` feat(project): translate local-model-eval-harness into Chinese
- `10096879` feat(project): translate mcp-at-scale into Chinese
- `29e0f57f` feat(project): translate meeting-notes-to-actions into Chinese
- `31385fd9` feat(project): translate memory-server into Chinese
- `4fd7511f` test(i18n): preserve batch15 contracts and runtime evidence

源码提交不包括四份预期生成差异：site/data.js、site/sponsors.html、site/certifications.html、site/lesson.html。旧隔离报告 worktree 的已暂存删除未触碰。

下一批四项：multi-agent-code-review-panel、postmortem-writer、pr-review-reporter、prompt-regression-tester。入口 `projects/multi-agent-code-review-panel/README.md`。继续按四项目一批，先检查主分支、暂存区和哈希，不重译已登记内容。
