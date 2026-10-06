# 2026-10-06 增量汉化，第 9 批：预算规划器与追踪调试器

> 后续已完成第 10 批浏览器与日历项目。当前进度和下一项以[第 10 批报告](UPSTREAM_SYNC_2026-10-06_BATCH10.md)及同步清单为准；下文保留第 9 批历史记录。

## 当前状态

工作目录 `/workspace/ai-engineering-from-scratch`，分支 `translation/zh-cn-full`。从 `6a9f244955bdb8dbf8bc601460781e04fb3c2ca2` 接续，固定上游仍为 `c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`，本批没有重新抓取或切换上游版本。

本批完成 `agent-budget-planner` 和 `agent-trace-debugger` 的主体文字及交互图。项目正文待办从 48 项降为 46 项；两个项目的历史英文录屏及记录保留，中文新录屏单独登记在 `pendingProjectMedia`，不能把它们算作已汉化媒体。

此前 34 节 MCPA 课、210 道评估题及配套材料的 217 条文件记录均未改变。本批新增 77 条项目文件记录，累计 294 条；新增记录中 27 个文件发生汉化改动，12 个历史录屏文件原样保留，其余为保留的代码、样本、测试及配置契约。没有将全部记录数量表述为译文数量。

## 本批交付

| 项目 | 阶段 | 完成内容 |
|---|---|---|
| 智能体预算规划器 | 整数估算、额度预留、凭据结算、费用与截止时间调度 | README、API、四篇阶段正文、三份继续实现提示、项目展示元数据、适用代码说明与四个实际运行图 |
| 智能体追踪调试器 | JSONL 解析、父子关系、区间与自身耗时、HTML 时间线 | README、API、四篇阶段正文、四份继续实现提示、项目展示元数据、参考 HTML 展示文案与四个实际运行图 |

合计 12 篇完整 README/API/阶段文档和 7 份起始提示，共 19 份 Markdown。两个 `project.json` 只修改明确的展示字段。项目和阶段 ID、语言及状态枚举、作者、运行命令、输入路径、时限、测试设置、图表标识与机器接口保持不变。两项目的共八个计算图共修改 228 处字符串字面量；所有插值表达式及其余源码可精确逆转到固定上游。

预算核心实现、追踪分析算法、样本、错误字符串和项目阶段测试保持原契约。追踪 HTML 中补充中文标题与指标释义，保留英文测试锚点和数据数值。已有预算图测试只更新四处展示标签期望，未删除测试用例或放宽数值及拒绝条件。

## 边界与原始证据

预算使用调用方提供的整数凭据，不构成服务商真实计费。回放和执行路径的证据不同；凭据缺失不能当成零费用，已经开始的同步回调不能被截止时间强行中断，账本仍是单进程内存实现。

追踪工具的 JSONL 核心契约与有限 OTLP JSON 适配器分开说明：通过 `--format otlp` 转换后仍进入同一跨度校验流程，不提供完整采集器或 protobuf 接收端。输入使用教学样本，跨机器时钟与词元归属由使用方保证。

原有两组 `media/run.*` 和 `media/output.*` 共 12 文件逐字节不变。项目字幕与 README 明示其为上游原始英文记录，没有翻译旧日志、刷新记录时间或把旧图片当作本批运行结果。新的命令行输出保存在本批 Git 内部工作目录，仅作为本轮验证证据。

`project.json` 的展示文字变化会改变 `manifestHash`。既有评分凭据仍按原哈希校验，需要用户在实际工作区重新运行评分器后取得新记录；本批没有修改任何旧学习凭据以绕过校验，也没有代用户完成项目或生成完成证书。

第 17 课第三题的上游答案键勘误仍保留，未在本批处理。

## 实际验证

| 检查 | 本批实际结果 |
|---|---|
| 全站构建 | 通过 |
| 项目严格构建 | 48 个 ready 项目、52 个 planned 项目，通过静态构建契约 |
| Node 回归 | 290 项通过，包含新增 16 项图表对照，无失败或跳过 |
| Python 项目回归，不含书籍模块 | 130 项通过，包含新增 9 项项目契约回归 |
| 预算规划器参考阶段测试 | 汉化前后各 27 项通过，四阶段全部执行 |
| 追踪调试器参考阶段测试 | 汉化前后各 30 项通过，四阶段全部执行 |
| 两项目新起始工作区 | 各自首阶段真实测试失败，未伪造通过；再次初始化保留已有修改 |
| 参考实现证书资格 | 两项目均为 solution 模式，certificateEligible 为 false |
| 原版／译版普通命令行运行 | 回放、实际预算执行、JSONL 对照、OTLP 转换，合计 8 次全部成功 |
| 输出对照 | 预算回放和两种追踪 JSON 完整一致；HTML 逆转登记标签后完整一致 |
| 预算执行输出 | 实际执行的计时单独保留，其余完整字段一致；独立进程固定测试时钟后全对象一致，源码计时未修改 |
| Markdown 严格结构检查 | 19 份文件，零结构问题、零未译原文行告警 |
| 主课程与认证结构审计 | 523 节主课、67 节认证课、12 套评估，零机器诊断 |
| 先前内容文件 | 217 条原记录全部保持一致 |
| Git 空白检查 | 通过 |

图表对照执行真实计算函数，比较控件、默认值、预设、边界值、非法输入、证据对象、数值、状态和连接标识。原文通过登记的文字编辑逆转还原并检查固定 SHA-256；没有另写一个算法假装原版。回归还覆盖命令、ID、顺序、模式、状态、路径、超时、图标识和代码被篡改后的拒绝情况。

本批未执行浏览器逐页排版、窄屏和各动画时刻的视觉验收，未制作新的中文 GIF/PNG，未运行所有 48 项目的参考实现，也未执行电子书构建、全量训练或真实生产网络集成。没有新增运行时依赖、付费 API 调用、模型下载、GitHub 推送或网站部署。测试不代替独立语义校对或安全审计。

## 文件与提交

当前清单为 `i18n/zh-upstream-sync.json`。固定源契约及可逆编辑记录为 `site/fixtures/projects-zh-batch09.json`。原始文件快照、初始工作区补丁、实际运行报告及输出位于 `.git/zh-sync-20261006-batch09/`，Git 内部目录未提交。

内容与回归提交：

- `bae4900982a1`：feat(project): translate agent-budget-planner into Chinese
- `f72999305fc1`：feat(project): translate agent-trace-debugger into Chinese
- `8e0e6c2cba8d`：test(i18n): protect project interfaces and calculator evidence

本报告及同步清单另作记录提交。四份预期构建差异仍保留在工作区：`site/data.js`、`site/sponsors.html`、`site/certifications.html`、`site/lesson.html`。`site/projects-data.js` 与 `site/project-content/` 为忽略的构建输出，均未纳入源码提交。

## 下一项与复跑

下一项：`projects/browser-agent/README.md`。先读该项目 `project.json`、`API.md`、全部阶段和真正消费它们的代码。特别区分离线观测样本、模拟截图与真实浏览器能力；不要把现有小 PNG 文件或通过的离线测试误报为真实浏览器验收。继续保留原有测试、学习者导入路径及参考实现／学习作业边界。

```bash
node site/build.js
node site/build-projects.js --strict
node --test site/test_*.js scripts/test_*.js
python3 -m unittest discover -s scripts -p test_project_translation.py -v
python3 scripts/project_test.py agent-budget-planner --all --solution --strict
python3 scripts/project_test.py agent-trace-debugger --all --solution --strict
python3 scripts/audit_lessons.py
python3 scripts/audit_certifications.py
```

完整 Python 项目回归明确排除 `test_book_rendering`，并使用本批 `test-tmp` 作为可执行临时目录。运行记录的测试数来自本轮，不挪用历史批次的数字。
