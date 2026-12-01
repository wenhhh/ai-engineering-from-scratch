# 项目扩展本地验证（上游历史记录）

以下记录上游于 2026-10-09 在 macOS arm64（Python 3.12.14、Node 25.6.1、Go 1.26.0 与 Rust 1.95.0）进行的本地验证结果，仅为历史翻译记录，不代表本次汉化同步的实测结果。下文所述全部输入均为编写的夹具或独立本地测试输入，无需模型凭据。

[2026-09-29 验证快照](validation/2026-09-29.md)保留了更早期的目录、可选 SDK 与集成验证证据。那些历史检查与下文当前结果各自独立。

## 范围与结果

起始目录包含 48 个可构建项目和 52 项规划。本次扩展实现了其中 26 项规划（恰好占一半），并新增了“敏感文本脱敏门禁”与“数据集契约门禁”。调整后的目录共包含 **76 个可构建项目和 26 项规划，总计 102 项**。

- 完整严格模式核心评分器通过全部 76 个项目和 308 个阶段，共 2,049 项测试且无跳过。随后的术语表布局回归测试新增了 1 项测试；其定向 25 项测试运行全部通过。当前覆盖率为 **2,050 项通过测试**，其中包括 **112 个新增阶段中的 668 项测试**。
- 全部 28 个新增项目均通过了文档指定的 CLI/演示命令、独立自备输入场景及导出产物消费端校验。全新第 1 阶段学习者起始代码均按预期失败。原有的 48 个标准演示也在隔离副本及对应夹具中成功退出。
- 全部 112 个新增阶段机制图均已挂载到构建后的课程站点中，并在修改输入时更新计算输出。
- 在 23 个生成浏览器界面的新增项目中，均已通过本地服务启动并在 1280×800 与 390×844 分辨率、浅色与深色主题下完成检查；其交互控件与适用下载功能均已验证。其余 5 个项目生成 CLI/JSON 交付物，已直接执行并由消费端读取验证。
- 项目数据、完成证明、图表运行时与既有图表测试通过：共 62 项测试。项目文案测试通过：共 3 项测试。严格项目构建、课程构建、课程审计、认证审计与 README 数量检查均已通过。

每个项目都在其 `media/` 目录下包含录制的初始化/评分与输出 GIF、PNG 封面图以及录制凭据。浏览器输出录屏采集自生成的界面；纯 CLI 项目则采集命令输出。终端录屏中与机器相关的仓库路径和 Python 路径已做归一化处理，录制的测试结果和耗时均予保留。

## 人工场景验证

两个额外新增项目为“数据集契约门禁”与“敏感文本脱敏门禁”。其余每一行均对应完成一项既有路线图规划。下表测试总数统计最近一次通过的阶段测试运行。

| 项目 | 语言 | 测试数 | 本地场景与消费端证据 |
|---|---|---:|---|
| [API 教程运行器（API Tutorial Runner）](api-tutorial-runner/) | TypeScript | 24 | 对包含通过/失败/跳过的真实回环 HTTP 运行请求，在浏览器中接受一处修正后，用修正的自备教程重放并使全部三步通过。 |
| [书签阅读路径整理器（Bookmark Path Organizer）](bookmark-path-organizer/) | TypeScript | 24 | 导入独立嵌套书签；在浏览器中调整阅读路径顺序，保存阅读进度并在新的 CLI 运行中读取该 JSON。 |
| [目录记录关联器（Catalog Record Linker）](catalog-record-linker/) | Python | 20 | 解决标题/年份冲突，保留一条未匹配记录，并将三行对照映射表消费为两个保留来源的实体。 |
| [图表分镜构建器（Chart Storyboard Builder）](chart-storyboard-builder/) | Python | 20 | 保留缺失月份与负值；将 SVG 作为 XML 解析并依据导出规范复现两张图表。移动端图表在滚动区域内保持标签清晰可读。 |
| [社区学习路径查找器（Community Learning Path Finder）](community-learning-path-finder/) | Python | 20 | 在预算内选出满足先修条件的路线，暴露缺失的先修项，并重新导入完成状态以减少剩余用时。 |
| [配置差异解释器（Configuration Drift Explainer）](configuration-drift-explainer/) | Go | 21 | 通过 CLI 运行分层配置，消费漂移报告并校验优先级、缺失值与脱敏导出内容。 |
| [CSV 修复工作台（CSV Repair Workbench）](csv-repair-workbench/) | Python | 20 | 归一化独立标签，审阅一个歧义日期，解析清理后的 CSV，并在第二张表上重放导出的修复配方。 |
| [数据库迁移演练器（Database Migration Rehearsal）](database-migration-rehearsal/) | Python | 20 | 验证源数据库保持逐字节不变；可逆索引变更通过检查，而行数相同但内容损坏的变更按预期失败。 |
| [数据集契约门禁（Dataset Contract Gate）](dataset-contract-gate/) | Python | 27 | 提供包含整数字段布尔值与重复 ID 的独立数据行。CLI 退出码为 1；独立消费端读出 1 条通过记录和 3 条隔离记录。 |
| [决策取舍分析器（Decision Tradeoff Explorer）](decision-tradeoff-explorer/) | TypeScript | 28 | 在浏览器中调整权重，导出选定方案并消费其 JSON。极端有限权重与原型链同名准则 ID 均具备回归测试覆盖。 |
| [图解阅读助手（Diagram Reading Companion）](diagram-reading-companion/) | TypeScript | 25 | 遍历 SVG 节点，编辑一条解释，批准排序并重新导入浏览器导出文件。已检查自备输入 SVG 控件名冲突。 |
| [下载目录整理台（Download Folder Sort Desk）](download-folder-sort-desk/) | Python | 21 | 为嵌套的大小写冲突文件名分配唯一目标路径。重复字节保持显式标识；修改源字节后使旧审批失效。 |
| [实地笔记地图构建器（Field Notes Map Builder）](field-notes-map-builder/) | TypeScript | 24 | 依据距离证据对跨越国际日期变更线的独立坐标分组；在浏览器中审阅分组并消费 GeoJSON 且不丢失观测记录。 |
| [术语悬浮卡片发布器（Glossary Hovercard Publisher）](glossary-hovercard-publisher/) | TypeScript | 25 | 发布独立术语表，打开内联定义控件并解析导出的术语表 JSON。内联注解保持有效的段落与强调结构。 |
| [冗余请求实验室（Hedged Request Lab）](hedged-request-lab/) | Go | 21 | 针对真实回环端点运行基线与延迟重复 GET 请求；独立消费延迟与服务端工作凭据，包括取消后的工作量。 |
| [基础设施计划解释器（Infrastructure Plan Explainer）](infrastructure-plan-explainer/) | Python | 20 | 解析嵌套模块与实例引用，保留未知端点，并验证导出结果中不包含密钥与原始变量。 |
| [Kubernetes 事件分镜（Kubernetes Event Storyboard）](kubernetes-event-storyboard/) | Go, TypeScript | 27 | 按 UID 关联自编的 Event 与工作负载快照，保留修订版不确定性，在浏览器中筛选 Warning 事件并消费脱敏上下文 JSON。 |
| [日志减量实验室（Log Volume Reduction Lab）](log-volume-reduction-lab/) | Rust, Python | 29 | 在提供的日志上运行编译后的 Rust 精简器并在 Python 中消费其输出；核查保留的错误证据与字节/计数统计。 |
| [通俗表达改写台（Plain Language Rewrite Desk）](plain-language-rewrite-desk/) | TypeScript | 24 | 在浏览器中接受一项改写建议并保留另一段原文；重新导入决策并在保留已记录事实的情况下消费 Markdown。 |
| [重试风暴实验室（Retry Storm Lab）](retry-storm-lab/) | Go, TypeScript | 26 | 运行确定性重放与真实回环 HTTP。共享重试预算将 20 个客户端限制在总计 32 次调用内；不同 CLI 策略揭示了恢复率与负载的权衡。 |
| [敏感文本脱敏门禁（Sensitive Text Redaction Gate）](sensitive-text-redaction-gate/) | Python | 30 | 使用包含邮箱、带标点 IPv4、字面量与 Unicode 的独立 JSONL。共移除 3 个片段；JSONL 与凭据消费端均在 HTML 中未发现原文匹配。 |
| [服务责任人导航器（Service Ownership Navigator）](service-ownership-navigator/) | TypeScript | 24 | 查询独立路径，呈现责任归属冲突证据，筛选浏览器目录并解析下载的交接包。 |
| [签名 Webhook 收件箱（Signed Webhook Inbox）](signed-webhook-inbox/) | Go | 26 | 使用独立 Python HMAC 发送端请求接收器，重启接收进程，验证重复与冲突投递行为并消费一条重放凭据。标准演示亦两次通过。 |
| [流式回答恢复器（Streaming Answer Recovery）](streaming-answer-recovery/) | TypeScript, Go | 32 | 通过四个已接受事件将中断的浏览器流从 Caf 恢复为 Café，在 Node 中重放下载的轨迹并验证显式取消。 |
| [字幕本地化工作台（Subtitle Localization Desk）](subtitle-localization-desk/) | Python | 22 | 在审批前拦截 WebVTT，应用已审阅译文并往返校验字幕编号/时间戳/样式设置。仅含空白字符的字幕块注入会被拒绝。 |
| [界面字符串本地化工作台（UI String Localization Workbench）](ui-string-localization-workbench/) | TypeScript | 24 | 修改预览变量，批准一条有效建议，拒绝一处占位符不匹配，并将浏览器导出文件重新导入单键语言目录。 |
| [词汇自动补全编辑器（Vocabulary Autocomplete Pad）](vocabulary-autocomplete-pad/) | TypeScript | 24 | 在真实浏览器中采纳一条补全建议，导出模型并在另一份 CLI 输入中复用。独立文本验证了词元与历史行为。 |
| [活动材料规划器（Workshop Materials Planner）](workshop-materials-planner/) | Python | 20 | 验证英寸到厘米的换算与 23.80 cm 的短缺量；保留一条未知换算。浏览器中的参会人数修改导出后已由 CLI 消费。 |

## 复现检查

在仓库根目录且已安装文档指定语言工具链的环境下运行：

```bash
python3 scripts/project_test.py --all --solution --strict --report project-results.json
node --test site/test_projects_data.js site/test_project_certificates.js site/test_project_figure_runtime.js site/test_dataset_project_figures.js site/test_budget_project_figures.js
node --test site/test_project_copy.js
node site/build.js
node site/build-projects.js --strict
python3 scripts/audit_lessons.py
python3 scripts/audit_certifications.py
python3 scripts/check_readme_counts.py
```

各项目 README 提供了自备输入命令与输出文件名。浏览器检查需通过 localhost 托管生成的 HTML。HTTP/SSE/Webhook 夹具需要监听本地回环地址的权限。根目录评分器默认不启用可选框架对照，除非显式指定。

## 限制

上述检查验证的是本地核心行为，不能证明 Windows 兼容性、远端 CI 状态、在线模型服务商行为、真实 Kubernetes 集群集成或生产环境容量。耗时结果仅针对受控本地夹具。Webhook 签名与数据集契约格式均为显式编写的教学契约，不宣称兼容特定服务商或行业规范。脱敏器仅覆盖文档记录的模式与字面量。

参考解答报告不具备获取学习者完成证明的资格。本地验证与公开部署相互独立：合并前请检查 PR 门禁与预览效果。
