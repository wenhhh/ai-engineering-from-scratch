# 上游同步与增量汉化：2026-10-05，第 1 批

> 最新进度：MCPA 第 00 至 33 课的课程层已登记，下一项转入评估题；请先阅读[第 6 批报告](UPSTREAM_SYNC_2026-10-06_BATCH06.md)。本文保留为历史记录。

> 最新进度见[第 5 批报告](UPSTREAM_SYNC_2026-10-06_BATCH05.md)：MCPA 00—26 已登记，下一课为 27；下文保留为历史记录。

> 当前接续已到第 4 批：MCPA 00—20 课已登记，下一课为 21，另有一项已标注的上游答案键勘误。请先阅读[第 4 批报告](UPSTREAM_SYNC_2026-10-05_BATCH04.md)与同步清单；下文为历史记录。

> 最新接续已推进到第 3 批：MCPA 第 00—14 课已登记，下一课为 15。请先阅读[第 3 批报告](UPSTREAM_SYNC_2026-10-05_BATCH03.md)和同步清单；下文保留本报告所属批次的历史记录。

> 最新接续已推进到第 2 批：MCPA 第 00—08 课已登记，下一课为 09。请先阅读[第 2 批报告](UPSTREAM_SYNC_2026-10-05_BATCH02.md)及同步清单；下文为第 1 批历史记录。

## 当前状态

已在本地完成上游合并与本批汉化。新增内容的完整汉化尚未完成；待办以 `i18n/zh-upstream-sync.json` 为准。旧记录中的“全量”只对应当时的固定快照，不能覆盖本轮新引入的英文内容。

- 上游：`rohitg00/ai-engineering-from-scratch`，`origin/main`。
- 原中文提交：`ad9a8765`；原上游基线：`d18b8fe5a913c46011a3b06cb6ebd6a924414fd3`。
- 本轮上游基线：`c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`，提交日期 2026-10-04。
- 合入 47 次上游提交，涉及 2,179 个文件：新增 2,023 个，修改 156 个。
- 备份分支：`backup/zh-cn-before-sync-20261005`。
- 隔离工作分支：`translation/sync-upstream-20261005`；中文主分支：`translation/zh-cn-full`。
- 未推送 GitHub、未部署网站、未使用真实付费 API，也未下载模型权重。

## 本批交付

105 个合并冲突已全部处理。旧课程的 24 个文件采用精确链接或机器标识更新；另外 37 份正文或技能说明保留既有译文并补译 68 处变化。同步内容包括量化工具迁移、推测解码配置与兼容性纠正、模型与数据集引用修订，以及函数调用防护、检查点加载和路径隔离的上游修复。

三份既有测验按最新上游合并，正确索引与上游一致；三张既有课程 SVG 更新说明文字。首页横幅及四个交付物图标采用上游重新设计的几何结构并保留中文标签。站点、审计器和维护文档兼容新增认证项目，中文非隶属声明及源码中的界面别名仍受检查。

新增 MCPA 课程完成本批首轮汉化：

| 课程 | 范围 |
|---|---|
| 00：考试大纲与学习策略 | 完整正文、速查表、6 道测验、模块说明、终端展示标签、图表示例及实际交互图 |
| 01：阅读 MCP 规范 | 完整正文、规范阅读指南、6 道测验、模块说明、终端展示标签、图表示例及实际交互图 |
| 02：MCP 解决的集成问题 | 完整正文、范围简报、6 道测验、模块说明、终端展示标签、图表示例及实际交互图 |

算法、协议值、测试夹具及必要的技术名称保持上游原值。三课主程序的非展示 AST 与上游一致。源文件与译文件的 SHA-256 回执已写入同步清单；文件通过结构检查仍需独立语义和视觉审校。

正文继续使用既有路径 `docs/en.md`。阅读器默认显示中文；选择英文时，仅读取本轮固定上游提交，不读取浮动 `main`。中文界面使用同次本地构建的词典，不依赖上游机器翻译分支。尚未补译的 MCPA 正文明确显示待汉化提示，项目区也标明增量范围。

## 实际验证

| 检查 | 结果 |
|---|---|
| 站点构建 | 通过 |
| Node 站点、路由与本轮新增回归 | 190 项通过 |
| Python 项目测试，排除未完成的书籍模块 | 89 项通过 |
| 新增三课单元测试 | 38 项通过：14 + 14 + 10 |
| 新增三课 MCP 报文检查 | 3 课，0 项问题 |
| 函数调用与路径隔离安全回归 | 35 项通过：9 + 26 |
| 主课结构审计 | 523 课，0 项问题 |
| 认证结构审计 | 67 课、12 份评估、505 道评估题，0 项问题 |
| 新课正文、测验与交付物翻译结构检查 | 9 个文件，0 项结构问题、0 个残留英文行告警文件 |

当前容器的 `/tmp` 带 `noexec`，会导致 Git 忽略测试钩子。因此发布失败保护测试使用仓库 `.git/zh-sync-20261005/test-tmp` 中的可执行临时目录，断言没有放宽；这些测试只操作临时本地裸仓库，不推送真实 GitHub。

书籍测试未完成，当前缺少 Pandoc；PDF/EPUB 未重建。当前 Python 缺少 torch、numpy，因此未执行全量训练与 GPU 课程。没有完整浏览器视觉验收，不能以文本审计或 Node 测试代替图表所有状态的视觉检查。

上游原样导入的少量 Markdown 双空格硬换行和文件末尾空行可能触发 `git diff --check` 的历史差异告警，本轮未通过清洗来改变这些材料。生成的 `site/data.js` 和 `site/sponsors.html` 在本地保留构建结果；人工重建差异没有纳入源文件提交。

## 明确待办与下一处

1. MCPA 第 03—33 课，共 31 课；逐课完成正文、交付物、测验、适用源码说明及实际交互图。
2. 本次新增的 48 个实践项目及其分阶段材料。
3. MCPA 的 4 套评估，以及 README、入门指南、导师技能、研究材料和学习路线中的剩余自然语言字段。

下一处：`certifications/mcpa/lessons/03-json-rpc-and-meta/docs/en.md`。不要重做已经登记的前三课，也不要将当前清单中的待办标记为已完成。

继续同步时，以同步清单的 `upstreamCommit` 为新比较基线；先读取未提交改动，再抓取上游，保留已有译文。不得直接使用上游版本覆盖中文目录，也不使用上游 `translations` 分支作为本分支正文。

## 复跑命令

从仓库根目录执行：

```bash
node site/build.js
node --test site/test_*.js scripts/test_*.js
python3 scripts/audit_lessons.py
python3 scripts/audit_certifications.py
python3 scripts/audit_chinese_translation.py --base c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca --prefix certifications/mcpa/lessons/00-mcp-exam-strategy
```

课程测试在相应课程目录执行 `python3 -m unittest discover code/tests`；报文检查从仓库根目录执行 `python3 scripts/check_mcpa_wire.py <课程目录>`。完整的当前执行日志保存在本机 `.git/zh-sync-20261005/`，该目录未提交。

## 本轮源码提交

- `189b2d8f54f0`：merge: sync upstream main through c02ca08d
- `25067c79f575`：feat(mcpa/00): translate exam strategy into Chinese
- `47df22fa4472`：feat(mcpa/01): translate specification reading into Chinese
- `e95371e25c23`：feat(mcpa/02): translate MCP integration concepts into Chinese
