# 2026-10-06 增量汉化，第 8 批：MCPA 配套资料

> 已接续第 9 批：两个实践项目主体文字已完成，下一项为 browser-agent。当前范围见[第 9 批报告](UPSTREAM_SYNC_2026-10-06_BATCH09.md)；本文保留第 8 批历史状态。

## 状态与边界

目录：`/workspace/ai-engineering-from-scratch`。分支：`translation/zh-cn-full`。
本批从 `22165bfb9533b5144e0ce9d1313c7db4abffec80` 接续；固定上游仍为 `c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`，没有重新抓取或切换原文版本。

MCPA 34 课与四套评估共 210 题的既有文件均未改变。本批新增八份配套文件的译文，保留此前全部 209 条文件记录，累计 217 条内容文件哈希记录。全库汉化尚未完成：48 个新增项目、部分认证目录展示文案及维护脚本仍有待办。

下一项：`projects/agent-budget-planner/README.md`。同时先读该项目的 `project.json` 与 `API.md`，再确认阶段材料、源码、测试及媒体中哪些文本可译，不能把程序字段、示例输入或验收证据当作普通自然语言直接替换。

## 本批交付

| 文件 | 完成内容 |
|---|---|
| `certifications/mcpa/README.md` | 项目说明、学习方式、大纲、独立性声明，以及对应实际中文标题的 34 课索引 |
| `certifications/mcpa/GETTING_STARTED.md` | 入门流程、无代码模式、完整实验命令、测评规则、本地预览和发布边界 |
| `skills/mcpa-certification/SKILL.md` | 全部导师流程、中文学习进度模板、引导式实践、精确集合计分和会话接续 |
| `.claude/skills/mcpa-certification/SKILL.md` | 与通用技能逐字节一致的镜像入口 |
| 两个 `mcpa-certification/agents/openai.yaml` | 中文显示名、简介和启动提示；技能标识及 YAML 键不变 |
| `certifications/mcpa/research/mcp-2026-07-28-brief.md` | 17 节协议简报、消息表、扩展、安全规则和来源冲突处理 |
| `certifications/mcpa/research/source-verification-ledger.md` | 考试来源、原检索日期、领域权重、时长差异及未公开信息 |

README 的 Mermaid 仅翻译标签，节点和边保持一致。入门指南中的自然语言学习提示、目录说明及导师进度模板已翻译；所有可执行命令和协议 JSON 逐字保留。进度模板保留机器字段、状态标记、表格列数与章节顺序。启动器没有添加工具权限或运行参数。

安装与克隆示例仍指向上游，正文已说明其可能获取英文内容，并要求中文分支优先读取本地文件。没有执行安装命令，也没有声称本地译文已发布到上游网站。

## 来源与教学限制

保留上游的 2026-09-24 核验日期。考试页面 90 分钟与发布公告 120 分钟的历史差异仍可见；题数与及格分数仍标记为未公开。来源冲突表中三项“未明确规定”没有改成唯一结论。本批没有重新联网核实这些事实。

导师明确保留不覆盖学习者状态、归档前获得确认、不覆盖参考作品、不编造 API 实现、未实跑不标为验证成功、不提前透露测评答案、多选精确集合计分、不给通过保证和不进入电子书流水线等限制。追加了中文分支的来源日期、已知勘误与教学验证边界说明。静态回归不能证明模型在真实对话中每次都遵守这些要求；本批没有代用户创建学习进度或学习成果。

第 17 课第三题的上游答案键冲突未修正，仍保留原题对应关系与可见勘误提示。程序行为、题库内容、原有路线元数据和先修图均未借本批翻译修改。

## 实际验证

| 检查 | 本批结果 |
|---|---|
| 站点构建 | 成功 |
| Node 项目回归 | 274 项通过，无失败或跳过 |
| Python 项目回归，不含书籍模块 | 121 项通过，包含新增 12 项配套资料回归 |
| 全部 MCPA 主程序 | 34 次离线运行全部退出 0 |
| 全部 MCPA 课内单元测试 | 34 课合计 456 项通过 |
| 全量 MCPA 报文检查 | 通过 |
| 六份 Markdown 严格翻译检查 | 零结构问题、零未译英文正文行告警 |
| 源结构对照 | 命令、协议 JSON、链接、内联代码、文档结构、进度字段和 Mermaid 拓扑一致 |
| 入口一致性 | 两份技能一致，两份启动器一致 |
| 课程结构审计 | 523 节主课、67 节认证课，零问题 |
| 既有内容文件 | 原 209 条文件记录全部一致 |
| Git 空白检查 | 通过 |

新增回归包含故意修改命令、协议值、链接、状态、图节点及逐条删除导师约束的反例。这些反例必须失败，没有降低既有题库或课程审计阈值。结构期望由固定上游生成，不能从当前译文反向生成来“证明”自己。

没有浏览器逐页排版、窄屏和全部动画状态验收；未执行电子书构建、全量训练、真实网络协议互操作或生产安全检查。没有新增运行时依赖、模型下载、付费 API 请求、GitHub 推送或网站部署。

## 文件记录与提交

清单：`i18n/zh-upstream-sync.json`。源结构期望：`site/fixtures/mcpa-support-contracts.json`。原始输出、首次快照和回放脚本保存在 `.git/zh-sync-20261006-batch08/`；Git 内部目录未纳入提交。

内容与回归提交如下，本报告的记录提交另行保存：

- `4c8d63e0f518`：docs(mcpa): translate learner guides and lesson index
- `d718507077da`：docs(mcpa): translate portable tutor and launcher metadata
- `bb0cc1516d4e`：docs(mcpa): translate protocol brief and source ledger
- `aa9691493719`：test(i18n): protect MCPA tutor and support document contracts

原有四份构建差异继续留在工作区：`site/data.js`、`site/sponsors.html`、`site/certifications.html`、`site/lesson.html`。构建会刷新它们，但它们没有混入源码提交。入场补丁保存在 `.git/zh-sync-20261006-batch08/preexisting.patch`。

## 接续与复跑

下批进入 `agent-budget-planner`。保持项目和阶段原有结构，先检查字段的消费方，再翻译 README、API 说明、可展示元数据与阶段资料。项目执行、学习者证据及参考解答必须继续区分；不要把参考解答运行结果当作用户完成项目的证据。

```bash
node site/build.js
node --test site/test_*.js scripts/test_*.js
python3 -m unittest discover -s scripts -p test_mcpa_support_translation.py -v
python3 scripts/audit_lessons.py
python3 scripts/audit_certifications.py
python3 scripts/check_mcpa_wire.py
```

完整项目与 34 课运行命令、退出码和测试数保存在本批验证日志；不能把历史批次的通过数字当成本次未执行检查的结果。
