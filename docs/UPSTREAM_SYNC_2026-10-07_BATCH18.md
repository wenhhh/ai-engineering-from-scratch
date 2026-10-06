# 上游同步第 18 批：有界执行、沙箱选择与技能检索

固定上游 `c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`。本批任务日期 2026-10-07。进入 RDC 时实际分支已在第17批保存点 `93623c95a5aa4ba3163ce3b825b0e794360ff933`，因此未重复第17批内容。原始设备时钟与任务日期分开记录于证据，未改写时间。

## 内容交付

| 项目 | 完整文档 | 起始提示 | 实际交互图 | 汉化变更文件 |
|---|---:|---:|---:|---:|
| Rust 流式智能体执行器 `rust-agent-shell` | 5 | 3 | 4 | 13 |
| 沙箱策略规划器 `sandbox-ladder` | 5 | 0 | 4 | 13 |
| 自改进技能循环 `self-improving-skill-loop` | 5 | 0 | 4 | 17 |
| 语义笔记检索 `semantic-notes-search` | 5 | 3 | 4 | 14 |
| 合计 | 20 | 6 | 16 | 57 |

全文翻译26份Markdown，代码块、链接、行内标识和结构均保持。四份元数据只修改人读字段；23份源码仅修改说明、注释及相应帮助，全部可精确逆转到固定上游。16个实际图表的计算表达式、控件键和输入样例没有变化。

示例Markdown属于检索/读取输入，文件名及正文保留，包括café.md。Rust命令、事件、错误，沙箱配置与Docker参数，技能规则、审批摘要和生成的SKILL.md行为指令都保留原值。导出的SKILL.md是供代理读取的候选指令，翻译说明不改其行为模板。24份历史GIF/PNG/JSON原样保留，不作为新中文录屏。

新增登记126条内容记录：122个项目文件和4个图表文件，其中57个实际发生汉化变化。此前1352条哈希全部未变；累计 **1478条内容记录，其中实践项目1261条**。内容进度 **34/48，剩余14项**。文件记录包含保留的程序、测试和媒体，不能全计为新增译文。

## 实际验证

| 项目 | 固定上游测试 | 最终译版测试 | 跳过 |
|---|---:|---:|---:|
| rust-agent-shell | 32通过 | 32通过 | 0 |
| sandbox-ladder | 20通过 | 20通过 | 0 |
| self-improving-skill-loop | 25通过 | 25通过 | 0 |
| semantic-notes-search | 27通过 | 27通过 | 0 |
| 合计 | 104 | 104 | 0 |

208次最终配对参考测试执行，全部为solution模式、certificateEligible=false。测试快照中的92个非Markdown项目文件与最终对应文件一致。使用已有仓库隔离Rust工具链及显式musl目标，不修改全局安装；Python为3.11.2、Node为24.21.0。

32情景两版共64次CLI执行，覆盖原生Rust读取、搜索、符号链接/父目录越界、预算终止与每个输入ID的凭据；沙箱能力选择、不足预算和Docker命令预览；技能内容/分组泄漏、重复支持、数据集审计消费、摘要批准与旧文件保留、草稿导出；笔记别名、组合重音、中文完整词项/局部查询、符号链接和大小限制。

机器标准输出和全部导出JSON、JSONL、规则与SKILL草稿文件逐字节一致。失败的完整stderr分别保留；如果堆栈路径或行号不同，仅比较明确末行异常，不宣称其全字节相同。所有演示输入哈希未变。技能晋升只写入本批临时目录：错误摘要不改旧文件，正确摘要保存.previous；未安装、启用或修改用户技能。

另编译两份Rust原生二进制，直接输入read、pwd extra、quit，观察两次rejected和一次ok；两版完整输出相同。该两次探针不叠加到64次CLI数量。

四个新建学习者检查工作区验证未实现代码按预期失败，并在加上测试注释后确认重复初始化保留修改。实际首阶段执行数为6、5、6、8；不把提前失败解释为完整实现通过，也没有触碰用户作业。

全站构建、项目严格构建、**588项Node和251项Python回归**通过；新增39项图表/行为回归及13项契约/证据回归。主课523课、认证67课审计零问题，git diff --check退出0。Python统计明确不包含书籍模块。

[完整执行凭据](validation/2026-10-07-batch18.json)保存原始阶段报告、日志、64次标准流及完整导出内容、工作区检查和原生探针。临时构建产物不入库。

## 明示的限制与修正

Rust原生循环逐行刷新，但Python适配器用capture_output收集完成结果，不提供同样的逐行UI输出。not-executed表示未收到响应，不证明动作从未发生。应用层路径约束不等于操作系统沙箱，未测试恶意替换竞态。

未发现Docker可执行文件，因此本批只验证策略选择与命令预览，未运行容器、网络隔离或微型虚拟机探针。图中的“观察”开关完全是手动输入，不作为实际隔离证据；此缺口已加入pendingProjectValidation。

技能划分按内容和分组连通分量隔离，当前实现再按内容指纹选分区，不是旧正文开头所写的逐ID哈希，已在同页解释。隔离也不自动删除分区内部的重复记录，propose仍逐记录计数；两个不同ID的重复消息可达到min_support=2，实际CLI与回归均复现。原算法未改。

Rust图对缺参/多参的解析、技能图的lowercase与Python casefold、笔记图的未规范化别名键，都与完整实现有差异；正文及图注已说明。连续中文可以作为一个词项，局部中文查询可能无结果，不宣称提供中文分词或任意语义改述。

既有全站测试以精确标签Query terms定位检索指标。首次全套检查因翻译该标签失败，随后保留原标签并补中文说明，未修改原测试；最终全套回归通过。所有先前上游勘误、SDK缺口、Python3.12环境组合等历史记录保留。

## 未执行与后续

未执行真实浏览器排版/全部动画状态验收、中文新录屏、电子书构建、全量训练、网络或外部模型调用、SDK安装验证、微型虚拟机或生产隔离证明，也没有远端推送或部署。

下批四项：skill-installer、skill-router、skill-scanner、skill-validator。接续入口 `projects/skill-installer/README.md`。只处理已授权仓库，不安装这些练习生成的技能到用户环境。旧report-worktree的暂存删除维持原状。

本批源码和证据提交如下，检查点文档自身另提交：

- `c10bd943` feat(project): translate rust-agent-shell into Chinese
- `e255a7ca` feat(project): translate sandbox-ladder into Chinese
- `4f790b30` feat(project): translate self-improving-skill-loop into Chinese
- `9833e2db` feat(project): translate semantic-notes-search into Chinese
- `7be57932` test(i18n): preserve batch18 execution and translation contracts

仅保留site/data.js、site/sponsors.html、site/certifications.html、site/lesson.html四份预期构建差异，不纳入源码提交。
