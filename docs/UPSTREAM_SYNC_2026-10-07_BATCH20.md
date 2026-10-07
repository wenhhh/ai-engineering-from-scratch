# 增量汉化第 20 批：五个实践项目

任务日期：2026-10-07。固定上游：`c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`。进入时主分支为 `translation/zh-cn-full`，提交 `be83605bb1215991b0a711916001a6e04a72cdff`，只存在四份预期构建差异。设备原始 UTC 时钟保留在执行证据中。

## 批量与完成范围

用户本轮明确改为每批五个实践项目。此要求已写入同步清单，后续按五项接续。此前每批四项的历史记录不改写。

| 项目 | 完整文档 | 起始提示 | 实际图表 | 变更文件 |
|---|---:|---:|---:|---:|
| 基于来源证据的学习教练 `source-grounded-study-coach` | 5 | 4 | 4 | 14 |
| 使用 Google ADK 的支持智能体 `support-agent-with-google-adk` | 5 | 0 | 4 | 21 |
| 微型编程智能体 `tiny-coding-agent` | 5 | 3 | 4 | 15 |
| 词元计数与成本计量器 `token-counter-and-cost-meter` | 5 | 0 | 4 | 22 |
| 工具调用防火墙 `tool-call-firewall` | 5 | 0 | 4 | 20 |
| 合计 | 25 | 7 | 20 | 92 |

32 份 Markdown 逐段完整翻译，所有原围栏代码、链接、接口及机器字段通过结构契约检查。50 份源码的适用说明、HTML或浏览器展示文案完成汉化；底层算法、正则、测试断言、模型提示、知识指引和机器错误状态保持原值。

学习页面的原测试依赖 Check and record my answer、Download attempts JSON 和 Accepted，已保留精确英文并添加中文解释，没有修改测试适配新文案。报告及页面处理真实用户输入时继续转义 HTML，JSON 和答题日志仍按原契约输出。

新增登记 167 条项目文件记录：项目目录 162 条，加五个图表模块。实际变更 92 个文件；33 份上游历史 GIF/PNG/JSON 媒体原样保留，不能计作新的中文录屏。原 1623 条内容哈希均未变，累计 **1790 条**，其中实践项目文件 **1573 条**。实践项目内容已登记 **43/48，剩余 5 项**；这不是全站视觉或独立语义验收完成声明。

## 实际执行

| 项目 | 固定上游测试 | 中文版测试 | 跳过 |
|---|---:|---:|---:|
| source-grounded-study-coach | 30 通过 | 30 通过 | 0 |
| support-agent-with-google-adk | 25 通过 | 25 通过 | 0 |
| tiny-coding-agent | 31 通过 | 31 通过 | 0 |
| token-counter-and-cost-meter | 20 通过 | 20 通过 | 0 |
| tool-call-firewall | 23 通过 | 23 通过 | 0 |
| 合计 | 129 | 129 | 0 |

共 258 次必需阶段测试执行，全部 solution 模式，certificateEligible=false。Node v24.21.0、Python 3.11.2；Rust 使用此前核验过的隔离 Linux ARM64 musl 工具链，来源见 `docs/runtime-verification/2026-10-06.json`。本轮没有安装软件或改变系统／用户全局配置。

另外执行 40 种情景、两版共 **80 次主 CLI**：题卡来源与Unicode、重复事件、错误日期、权限拒绝、脱敏、真实补丁与测试循环、零测试／跳过测试拒绝、费用溢出／超支、审批缺失／重放、路径穿越、符号链接和超大载荷均覆盖。

机器输出完整对照：隔离工作目录和快照前缀作明确替换；微型编程智能体中真实 unittest 耗时仅按指定摘要行的数字字段对齐。未删除状态、计数、费用或审批字段。原始标准流与错误堆栈完整保留；堆栈路径或行号不同的错误比较最终异常内容，不宣称所有 stderr 字节相同。HTML 仅逆转已登记的展示文案与数字标签后比较，全部产物匹配。

微型编程智能体确实在新建测试副本中执行 test、patch、test，原先两项断言失败，修复后两项测试通过。费用样本保留实际 spent=570；超出估算或总额度仍记录真实费用，没有截断制造通过。防火墙只在本批临时目录写入，成功写入后观察到审批已消费、重放被拒绝，拒绝路径和外部哨兵文件均未被改写。

五个新建学习者检查工作区分别执行7、5、5、5、5项预期失败测试，并确认再次初始化保留修改。未检查或改写用户已有作业，未发放完成资格。

## 交互与额外集成

两版实际导出的练习页面脚本在DOM夹具中运行：空答案及过去日期被拒绝，正确答题后到期日推进，重复记录修改同一新增事件，下载保留历史及实际输入。下载JSON可交给同一调度器复算。该验证不是浏览器像素、可读性或布局验收。

另执行四次真实回环HTTP请求，两版各一次有效题卡建议及一次伪造引文拒绝；请求来源与返回结构一致，没有外部模型或真实账户调用。另编译并执行两份原生Rust探针，验证审计已满时不执行dispatch、文件与审批均不变，以及u64乘法溢出被拒绝。

[完整执行证据](validation/2026-10-07-batch20.json)已保存全部阶段报告与日志、80次CLI的原始标准流和导出文本、工作区测试、页面脚本和回环记录、Rust探针及源文件摘要。原始脚本与阶段日志另在 `.git/zh-sync-20261007-batch20/`。

## 构建、回归与告警

全站构建与项目严格构建退出0。674项Node及279项Python回归通过，Python统计明确排除书籍模块。新增47项图表／交互／边界回归及15项翻译／执行证据回归。主课结构审计523课、认证结构审计67课均退出0。

源差异的 `git diff --check` 退出2，报告四处Stage元信息行的双空格Markdown硬换行；固定原文对应行同样使用该格式。严格Markdown结构比较通过。四项空白告警已保存在执行证据，未将此项审计宣称为零告警；后续提交后的工作区空白检查范围不同，不能抹去这条历史结果。

## 未完成与已说明的边界

Google ADK未安装，严格可选模式退出1。核心必需测试通过不等于真实Workflow/LlmAgent验证通过；human转人工路径在导入SDK前返回，也不能证明SDK存在。此项已追加至pendingProjectValidation，之前Strands、LangChain、MCP SDK、Python3.12运行组合及Docker探针缺口原样保留。

图表局限均紧邻正文和图注：ADK图采用ASCII词边界与UTF-16长度，实际Python采用Unicode；中文invoice在图中路由billing，Python返回human，已用测试复现。防火墙图在审计已满时仍可能显示可授权和used=true，但实际原生流程没有调用dispatch。两项登记为未修正的上游图表／实现差异。词元图的JavaScript Number不替代Rust整数溢出校验；学习教练第四图使用固定到期队列，不等于完整答题回放；微型编程图不运行文件或测试。

其他源码边界保留可见说明：学习题卡的HTTP适配器未明确禁止重定向，且完整读取后才做长度检查；词元账本被预算阻止的条目不校验其实际用量；防火墙先消费审批再写入，写入失败不恢复审批，非原子写入及并发路径替换问题仍存在。没有以汉化名义改动这些算法。

没有外部模型调用、真实账户访问、邮件发送、真实技能安装或启用、原生桌面操作、全量训练、电子书重建、中文新录屏、真实浏览器视觉、GitHub推送或部署。

## 提交与下一项

以下为项目和测试证据提交；记录文件另行提交：

- `52a8571e` feat(project): translate source-grounded-study-coach into Chinese
- `44872b4b` feat(project): translate support-agent-with-google-adk into Chinese
- `f4ef2ebf` feat(project): translate tiny-coding-agent into Chinese
- `d8ab212c` feat(project): translate token-counter-and-cost-meter into Chinese
- `0742c63c` feat(project): translate tool-call-firewall into Chinese
- `cd9af851` test(i18n): protect batch20 execution and five-project contracts

下一批五项：typed-workflow-agent-with-mastra、visual-evidence-library、voice-note-transcriber-pipeline、web-change-brief、workflow-hooks。入口 `projects/typed-workflow-agent-with-mastra/README.md`。这五项处理后仍需单独处理共享界面、运行环境组合、可选依赖、媒体与视觉、独立语义及已登记问题，不能仅按内容队列清零宣称全面验收。

工作区仅保留site/data.js、site/certifications.html、site/lesson.html和site/sponsors.html四份预期生成差异，不纳入源码提交。旧隔离报告worktree保持原样。
