# 2026-10-06 增量汉化，第 10 批：浏览器智能体与日历专注规划器

> 后续第 11 批已完成 Git 更新日志与 Strands 项目的内容汉化，但 Go 和可选 SDK 运行验证仍有缺口。当前进度以[第 11 批报告](UPSTREAM_SYNC_2026-10-06_BATCH11.md)及同步清单为准；下文保留第 10 批记录。

## 当前状态

目录 `/workspace/ai-engineering-from-scratch`，分支 `translation/zh-cn-full`。从 `94e36beef91ccb6b9b51ce005f27489f97c6da91` 接续，固定上游仍为 `c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`；本批未重新抓取或切换上游快照。

本批完成 browser-agent 和 calendar-focus-planner 的主体文字、适用展示层与交互图。累计 4 个实践项目已登记，剩余 44 个项目待处理。MCPA 的 34 课、四套评估共 210 题及此前配套资料均未修改，第 17 课已知答案键勘误继续保留。

下一项：`projects/changelog-writer-from-git/README.md`。继续先读完整 README、清单、API（如有）、阶段正文、实现、测试及图表消费方，不把原始录屏或程序输入当作可任意翻译的文案。

## 交付内容

| 项目 | 本批内容 |
|---|---|
| 浏览器智能体 | README、API 说明、四个阶段正文与起始提示、展示型元数据、参考实现与像素检查器说明、三处同步的本地测试页面展示文字、四个实际交互图 |
| 日历专注规划器 | README、四个阶段正文与起始提示、展示型元数据、HTML 计划展示文字、四个实际交互图 |

共 11 篇完整正文／接口文档、8 份起始提示、2 个清单、6 个源码或 HTML 展示文件，以及 2 份包含 8 个交互图的实际脚本，合计 29 个项目相关文件发生汉化变化。未为原项目没有的 API 文件捏造接口文档。

可执行命令、协议和文件格式示例、路径、图标识、函数签名、枚举、输入样本、阶段测试、PNG 原始像素及历史录屏均保留。两个项目的元数据只修改展示字段；日历的先修项目使用对象形式，因此契约检查新增只放行 title、继续保护 path 和所有其他键的处理。日历阶段 summary 是函数签名，继续原样保留。

浏览器页面的 Full name、Email address 和 Save request 属于精确匹配契约，保留英文；页面标题、说明和状态提示已译。日历 HTML 只更换固定展示文字，任务标题仍来自实际输入，JSON 和 ICS 内容不随界面语言改变。程序错误字符串仍保留，便于机器消费和与原始测试对照。

## 教学边界与媒体

浏览器程序的 maxSteps 限制观察次数，不保证所有异步 observe/act 调用在统一时限内返回；回环 URL 限制不等于完整隔离。截图像素检验只针对教学页面，不能作为通用视觉理解。本批环境未检测到 gstack、BROWSE_BIN 或 Chromium 可执行程序，未执行真实浏览器模式，也未安装替代依赖。

日历工具规划 UTC 09:00–17:00，只生成本地导入建议，未读取或修改用户账号日历。README 中补充说明：实际 CLI 没有现成的外部服务适配器，选项应以随附源码为准。

两项目的 12 份历史 GIF／PNG／JSON 记录保持原始字节，目录中的演示标题和说明明确标为“上游原始录屏”。没有改写旧日志中的英文、时间、命令和测试数，也没有将其冒充本轮运行记录。新中文录屏、共享界面和浏览器视觉验收继续列在待办。

## 本批实际验证

| 检查 | 结果 |
|---|---|
| 全站构建、项目严格构建 | 均通过 |
| Node 全项目回归 | 308 项通过，无失败或跳过 |
| Python 项目回归，不含书籍模块 | 140 项通过 |
| 浏览器项目原版与译版阶段测试 | 每版 32 项通过 |
| 日历项目原版与译版阶段测试 | 每版 26 项通过 |
| 原版／译版命令行执行 | 14 次，所有退出码符合预期 |
| 浏览器成功、已填姓名、截图损坏、错误来源、步骤耗尽 | 五种场景的完整运行记录及标准输出逐字节一致 |
| 日历标准样本和含中文、换行及 HTML 字符输入 | JSON、ICS 及标准输出逐字节一致；HTML 逆转固定展示文字后完全一致 |
| ICS 折行与 HTML 转义 | 测试样本各行不超过 75 字节，恶意标签按文本展示 |
| 新工作区检查 | 两项目第一阶段如期失败，确实运行测试，均无证书资格 |
| 重复初始化 | 两个测试工作区中的修改均保留 |
| 参考解答证据 | mode 保持 solution，certificateEligible 为 false |
| 严格 Markdown 翻译检查 | 19 份文件，零结构问题和未译英文正文行告警 |
| 新增结构和交互图回归 | 10 项 Python、18 项 Node，均包含在上方总数中 |
| 课程结构审计 | 523 节主课、67 节认证课，零问题 |
| 本地生成的项目页数据 | 中文标题和八份阶段正文与源码一致 |
| Git 空白检查 | 通过 |

运行对照在同一个本批专用路径依次装入两个版本，避免路径差异，无须删字段或规范化路径来取得一致性。截图损坏与阻止场景预期退出码为 2，不能混计为正常成功；它们的失败记录和缺少视觉指标的行为都得到检查。新的中文任务输入纯为验证构造，不来自用户日历。

所有代码和交互图展示修改均可逆转到固定上游的准确源字节。回归还检查了先修路径、命令、阶段顺序、匹配标签、函数名被修改时不能通过。参考解答通过不能视为学习者完成作业。

## 文件记录与提交

原有 294 条内容文件记录全部未变，新增 83 条后累计 377 条。其中包括 42 个未改动的程序、测试和输入文件，以及 12 份历史媒体；记录总数不等于译文数量。

权威清单为 `i18n/zh-upstream-sync.json`，本批源结构及修改映射保存在 `site/fixtures/projects-zh-batch10.json`。完整基线、原始输出和新验证交付物位于 `.git/zh-sync-20261006-batch10/`。Git 内部目录未提交。

内容与回归提交如下，本报告自身另行提交：

- `f9aa8ac05f85`：feat(project): translate browser-agent into Chinese
- `16f573e6f588`：feat(project): translate calendar-focus-planner into Chinese
- `b60bb8084f39`：test(i18n): protect browser and calendar translation contracts

未推送 GitHub，未部署网站，未运行电子书构建、全量训练、真实外部 API 或日历修改。工作区原有 `site/data.js`、`site/sponsors.html`、`site/certifications.html`、`site/lesson.html` 四份构建差异继续保留，未混入源码提交。入场补丁为 `.git/zh-sync-20261006-batch10/preexisting.patch`。

修改 project.json 会改变清单哈希，旧评分凭据应重新运行评分器生成，不能重写旧凭据跳过校验。

## 复跑

```bash
node site/build.js
node site/build-projects.js --strict
node --test site/test_*.js scripts/test_*.js
python3 -m unittest discover -s scripts -p test_project_translation_batch10.py -v
python3 scripts/project_test.py browser-agent --all --solution --strict
python3 scripts/project_test.py calendar-focus-planner --all --solution --strict
python3 scripts/audit_lessons.py
python3 scripts/audit_certifications.py
```

Python 全项目回归明确排除 test_book_rendering，并使用本批目录中的可执行临时目录。真实浏览器验证和逐页排版、窄屏、动画时刻检查仍待执行；不能把本批的离线回归数字当成这些范围的通过证据。
