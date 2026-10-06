# 2026-10-06 增量汉化，第 12 批：四个实践项目

> 后续已完成第 13 批。当前范围与下一项以[第 13 批报告](UPSTREAM_SYNC_2026-10-06_BATCH13.md)及同步清单为准；下文保留第 12 批历史记录。

## 保存点与范围

目录 `/workspace/ai-engineering-from-scratch`，分支 `translation/zh-cn-full`。本批从 `261d8988593b0650f5d0620ad6bab6b33116e958` 接续，固定上游为 `c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`，未重新抓取或切换原文快照。

用户要求后续每批处理四个实践项目，已记录 `practiceProjectsPerBatch: 4`。本批登记四项内容汉化，累计完成 10 项主体文字与交互图，剩余 38 项。这里的内容完成与运行验证分开记录；缺少工具链的项目没有被标成运行通过。

下一批四项：doc-qa-with-citations、document-extraction-desk、durable-agent-jobs、feedback-theme-board。入口为 `projects/doc-qa-with-citations/README.md`。

## 实际交付

| 项目 | 内容 | 运行范围 |
|---|---|---|
| CSV 问答工作台 | README、四阶段正文与起始提示、展示元数据、HTML 报告和 CLI 帮助、四个实际交互图 | Python 离线核心和本地 HTTP 模型接线测试 |
| 数据集划分审计器 | README、API、四阶段正文与三份起始提示、展示元数据、CLI 与 HTML 文案、四个异步交互图 | Python 离线审计及真实 Web Crypto 哈希 |
| 桌面控制后端 | README、API、四阶段正文与三份起始提示、展示元数据、源码说明、四个交互图 | 未安装 rustc，仅源结构与 JavaScript 图表检查 |
| 分布式评估协调器 | README、API、四阶段正文、展示元数据、参考／起始 CLI 帮助、四个交互图 | 未安装 Go，仅源结构与 JavaScript 图表检查 |

共 23 篇主文档和 10 份起始提示（33 份 Markdown）、4 个清单、9 个代码／帮助文件以及 4 份含 16 个交互图的脚本，合计 50 个项目相关文件发生汉化变化。不存在的 API 文件没有被补造。

命令、代码块、链接、图标识、函数签名、默认输入、状态、错误、样本及阶段测试保留原契约。CSV 阶段摘要中的函数签名与桌面项目的 API 概念保持原文。原有数据集图表测试仅调整了两处预期显示标签，其余源码可精确逆转到固定上游。

## 数据与验证边界

CSV 的离线问句语法仍为原有英文形式，例如 count rows 和 sum units by region，汉化没有增加中文问题解析。其 JSON 凭据、SQL、模型提示与模型请求结构保持一致。新增译注指出：CLI 读入文本可能先规范化换行，实际指纹是将读取后的文本重新编码为 UTF-8 后计算，不能等同于磁盘原始字节的独立校验。

数据集图表保留原始 Unicode 映射表、示例文本和生成的记录。每次计算都等待异步 SHA-256 完成，再比较完整凭据；没有把尚未完成的 Promise 当作空对象通过测试。现有测试继续与本机 Python 的规范化、casefold、分组和审计实现交叉比较。没有通过修改样本或隐藏字段来取得一致性。

桌面与评估项目在 README 中明确记录本批缺少 Rust／Go 工具链。没有编译 Rust/Go，没有执行原生截图、鼠标键盘操作、PPM 演示生成、工作进程启动或进程崩溃恢复。JavaScript 演示的前后结果相同不能代替这些运行验证。此前 Git 更新日志的 Go 缺口及 Strands 可选 SDK 缺口继续保留。

四个项目的 24 份历史 GIF、PNG、JSON 记录原样保留，页面标注“上游原始录屏”。记录日期、测试数、命令和输出没有改成当前结果。中文新录屏、共享界面与浏览器视觉验收仍待处理。

## 本批验证结果

| 检查 | 结果 |
|---|---|
| 全站构建与项目严格构建 | 均通过 |
| Node 全项目回归 | 359 项通过，无失败或跳过 |
| Python 项目回归，不含书籍模块 | 163 项通过 |
| CSV 原版与中文版阶段测试 | 每版 29 项通过，含 2 项本地 HTTP 接线测试 |
| 数据集原版与中文版阶段测试 | 每版 25 项通过 |
| 桌面 Rust 阶段测试 | 四阶段 SKIP，实际 0 项；严格模式退出 1 |
| 分布式评估 Go 阶段测试 | 四阶段 SKIP，实际 0 项；严格模式退出 1 |
| 原版／中文版 CLI 对照 | 26 次，成功与预期失败均得到相应退出码 |
| CLI 机器输出 | 完整 JSON、stdout、stderr 逐字节一致 |
| HTML 报告 | 逆转已登记展示文字后与上游逐字节一致 |
| 四项目工作区初始化 | 重复初始化均保留测试工作区中的修改 |
| 起始代码门禁 | Python 两项确实运行测试并按未实现失败；Rust／Go 两项因缺工具链跳过，未混称为起始代码测试失败 |
| 参考实现证据 | mode 为 solution，certificateEligible 为 false |
| 新增回归 | 34 项 Node、12 项 Python，均包含在上述项目总数中 |
| 既有数据集交互图回归 | 13 项通过，含真实哈希、Unicode 映射、组隔离和空分区验证 |
| 严格文档翻译审计 | 33 份 Markdown，零结构问题与未译英文正文行告警 |
| 课程结构审计 | 523 节主课、67 节认证课，零问题 |
| 本地构建数据 | 四个中文项目标题与 16 篇打包阶段正文均匹配当前源码 |
| Git 空白检查 | 通过 |

CLI 对照覆盖 CSV 聚合、计数、截断、中文与 HTML 字符、大整数标识、写入拒绝和未知问句；数据集覆盖有泄漏输入、失败门禁、无泄漏输入、JSONL、按组划分和重复 ID。门禁失败可以保留报告并以 2 退出，重复 ID 的异常以 1 退出；这些按预期失败的运行不计为正常成功。

对照分别将两个版本装入同一个本批专用执行路径，输出相对文件名保持一致，不需要删除路径或错误字段来比较。所有输入均为上游或本批人工测试数据，不来自用户个人文件。临时目录设在本批目录内，避免 `/tmp` 的 noexec 导致本地测试程序无法执行。

本批没有重新验证外部标准事实，没有执行电子书构建、全量训练、外部模型调用、实际桌面或集群集成。两处既有上游问题（MCPA 第 17 课答案键和 Strands 图表范围／缓存计数）均未改动或关闭。

## 文件记录、提交与发布

原 451 条内容文件记录完全未变，新增 134 条后累计 585 条。新增记录包含 50 个译文／展示变更文件以及 84 个保留的程序、测试、样本和媒体文件；文件记录数量不能全部算作新增译文。

清单：`i18n/zh-upstream-sync.json`。源结构期望及可逆修改：`site/fixtures/projects-zh-batch12.json`。原始输出、基线、快照及新测试交付物保存在 `.git/zh-sync-20261006-batch12/`，Git 内部目录未提交。

四个项目分别提交，公共回归另行提交；以下五次提交不包括本报告自身的记录提交：

- `384a097225ba`：feat(project): translate csv-sql-question-workbench into Chinese
- `9bf95ab61db9`：feat(project): translate dataset-split-auditor into Chinese
- `451445301df6`：feat(project): translate desktop-control into Chinese
- `fc9b6cd6ea94`：feat(project): translate distributed-eval-farm into Chinese
- `a7dc3a41391b`：test(i18n): protect four-project batch and async figure evidence

没有推送 GitHub 或部署网站。原有 `site/data.js`、`site/sponsors.html`、`site/certifications.html`、`site/lesson.html` 四份构建差异继续留在工作区，未混入源码提交。入场补丁为 `.git/zh-sync-20261006-batch12/preexisting.patch`。

project.json 的文字修改会改变清单哈希，旧评分记录需要重新运行评分器生成，不能手改旧凭据绕过检查。未创建用户学习成果或给参考运行签发学习者证书。

## 接续与复跑

下一批继续四项。先读同步清单，再分别读取项目 README、API（如存在）、清单、阶段正文、代码、测试和实际运行图。内容、运行验证与媒体完成状态必须继续分开记录。

```bash
node site/build.js
node site/build-projects.js --strict
node --test site/test_*.js scripts/test_*.js
python3 -m unittest discover -s scripts -p test_project_translation_batch12.py -v
python3 scripts/project_test.py csv-sql-question-workbench --all --solution --strict
python3 scripts/project_test.py dataset-split-auditor --all --solution --strict
python3 scripts/audit_lessons.py
python3 scripts/audit_certifications.py
```

Rust 和 Go 的复跑需先具备对应工具链；本批没有自动安装依赖。浏览器视觉和中文新录屏仍未完成，不能借用当前的结构回归数字宣称验收通过。
