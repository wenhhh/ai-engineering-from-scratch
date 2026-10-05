# 增量汉化：2026-10-05，第 2 批

> 最新进度：MCPA 第 00 至 33 课的课程层已登记，下一项转入评估题；请先阅读[第 6 批报告](UPSTREAM_SYNC_2026-10-06_BATCH06.md)。本文保留为历史记录。

> 最新进度见[第 5 批报告](UPSTREAM_SYNC_2026-10-06_BATCH05.md)：MCPA 00—26 已登记，下一课为 27；下文保留为历史记录。

> 当前接续已到第 4 批：MCPA 00—20 课已登记，下一课为 21，另有一项已标注的上游答案键勘误。请先阅读[第 4 批报告](UPSTREAM_SYNC_2026-10-05_BATCH04.md)与同步清单；下文为历史记录。

> 最新接续已推进到第 3 批：MCPA 第 00—14 课已登记，下一课为 15。请先阅读[第 3 批报告](UPSTREAM_SYNC_2026-10-05_BATCH03.md)和同步清单；下文保留本报告所属批次的历史记录。

## 当前状态

本批基于中文提交 `07c3b4344f0c7ce8bddae1658499203e5ab73ec8` 接续，固定上游仍为 `c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`。没有重新切换上游快照。工作目录为 `/workspace/ai-engineering-from-scratch`，分支为 `translation/zh-cn-full`。

新增完成 MCPA 第 03—08 课；累计已登记第 00—08 课，共 9 课。尚余第 09—33 课，共 25 课，以及 48 个新增实践项目、4 套评估共 210 道题和清单中的其他材料。本批不代表全量汉化验收完成。

## 本批交付

| 课程 | 主题 | 每个语言版本实际通过的单元测试 |
|---|---|---|
| 03 | JSON-RPC 消息封套 | 12 |
| 04 | MCP 的无状态核心 | 9 |
| 05 | 协议时代与兼容性 | 10 |
| 06 | 宿主、客户端与服务器 | 10 |
| 07 | 发现与能力协商 | 11 |
| 08 | 工具模式与结构化内容 | 12 |

六课各完成完整正文、配套参考材料、六道测验、主程序说明与适用展示标签、图表示例，以及站点中实际运行的对应图表函数。合计新增 6 篇正文、6 份参考材料、36 道测验、6 个主程序的说明、6 份图表示例和 6 个实际运行图函数。30 个课程文件发生翻译变化；另 6 个课程测试文件与上游保持字节一致，属于保留夹具，不计为新增译文。

每课单独提交，并将该课对应的共享运行图函数一并纳入提交，未把其他课程目录混入同一个课程提交。已有第 00—02 课的 18 条文件哈希回执逐一核对无变化；当前清单累计登记 54 条课程文件回执。

所有正文围栏代码与上游逐块完全相同。测验选项顺序、答案索引及机器字段保持不变。对少量选项作中文措辞审校，消除了翻译后产生的长度提示；没有放宽题目偏差检查器。

第 04 课在模块和类说明中明确标注：本例用进程内对象及字典模拟共享存储，未实现真实持久化。报文、错误字符串、状态枚举和测试断言保留原值，没有借翻译重写协议实现。

## 审计器和图表回归

修复 `scripts/audit_chinese_translation.py` 对 `$ref ... #/$defs/Sku` 的数学公式误识别。新增检查继续保护普通 JSON Schema 关键字，并为真正的行内公式、显示公式和代码片段保留严格比较。新增 6 项回归覆盖误报修复和错误修改的拒绝路径，未采用跳过整课的方式消除告警。

新增 `site/test_mcpa_chinese_figures.js`，对六个真实运行函数和六份图表示例共执行 12 项回归。期望的 SVG 结构和动画属性摘要来自固定上游，中文版本必须与之相同。检查还要求实际挂载内容包含中文。测试不加载浏览器，因此不证明长标签不裁切、移动端可读性或所有动画时刻视觉正确。

## 本批实际验证

| 检查 | 结果 |
|---|---|
| 站点构建 | 通过 |
| Node 站点、路由和图表回归 | 202 项通过，无失败、跳过 |
| Python 项目回归，明确排除书籍模块 | 95 项通过 |
| 六课原版单元测试 | 64 项通过 |
| 六课中文版单元测试 | 64 项通过 |
| 原版和中文版主示例 | 合计 12 次运行，全部退出 0 |
| 六课非展示 AST | 与固定上游一致 |
| 六份完整场景报文 | 原版与译版逐字节一致 |
| 六课 MCP 报文检查 | 全部通过 |
| 新增正文、参考材料与测验的严格翻译结构检查 | 18 个文件，0 项结构问题，0 个正文英文行告警文件 |
| 主课结构审计 | 523 课，0 项问题 |
| 认证结构审计 | 67 课、12 份评估、505 道评估题，0 项问题 |
| 本批 Git 空白检查 | 通过 |

实际运行环境为 Python 3.11.2、Node 24.21.0。Python 项目测试使用 `.git/zh-sync-20261005-batch02/test-tmp` 作为可执行临时目录，避免 `/tmp` 的 noexec 属性让 Git 忽略测试钩子。相关测试仅创建临时本地仓库，不推送真实 GitHub。

本批没有执行全量训练、GPU 课程、PDF/EPUB 构建、真实服务器互操作或浏览器视觉验收。外部规范及考试事实沿用固定原文，未在本批逐条联网重新核实。自动验证结果不能取代独立语义校对或生产安全证明。

## 文件与提交

逐文件原文／译文 SHA-256、六课行为对照、运行图结构摘要及剩余范围保存在 `i18n/zh-upstream-sync.json`。本机原始日志和可重放修改记录保存在 `.git/zh-sync-20261005-batch02/`，没有提交 Git 内部目录。

进入本批时仅有 `site/data.js` 与 `site/sponsors.html` 两项未提交构建差异，原始补丁已保存于 `.git/zh-sync-20261005-batch02/preexisting/worktree.patch`。重建后保留 `site/data.js`、`site/sponsors.html`、`site/certifications.html` 和 `site/lesson.html` 的构建差异，未将这些生成部分纳入源码提交。

本批课程与校验代码提交如下，本报告自身的记录提交另行保存：

- `b4236c151994`：feat(mcpa/03): translate JSON-RPC envelopes into Chinese
- `54233be4b667`：feat(mcpa/04): translate stateless request models into Chinese
- `0f741f98e169`：feat(mcpa/05): translate protocol compatibility into Chinese
- `fb2f3bb1d807`：feat(mcpa/06): translate host and server topology into Chinese
- `ca094d05e040`：feat(mcpa/07): translate discovery and capabilities into Chinese
- `ec60aacc0423`：feat(mcpa/08): translate tool schema contracts into Chinese
- `0c15ab488ab0`：fix(i18n): preserve schema dollar keys and figure geometry

没有推送 GitHub，没有部署网站，没有调用付费 API，也没有下载模型权重。

## 下一处与复跑

下一课：`certifications/mcpa/lessons/09-reading-server-manifests`。保持逐课处理，先读完整原文及消费方，再翻译正文、参考材料、题目、适用源码和实际运行图。不能仅修改 `figure.snippet.js` 而遗漏站点运行函数。

```bash
node site/build.js
node --test site/test_*.js scripts/test_*.js
python3 scripts/audit_lessons.py
python3 scripts/audit_certifications.py
python3 -m unittest discover -s scripts -p test_translation_schema_math.py
python3 scripts/audit_chinese_translation.py --base c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca --prefix certifications/mcpa/lessons/03-json-rpc-and-meta --strict
```

课程测试在对应课程目录运行 `python3 -m unittest discover code/tests`，报文检查从仓库根目录运行 `python3 scripts/check_mcpa_wire.py <课程目录>`。其他完整项目回归命令及输出见本批日志；第 1 批和旧检查点的数字保留为历史记录，不能冒充本批实跑。
