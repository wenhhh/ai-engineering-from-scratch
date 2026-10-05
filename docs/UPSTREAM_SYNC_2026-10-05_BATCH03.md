# 增量汉化：2026-10-05，第 3 批

> 最新进度：MCPA 第 00 至 33 课的课程层已登记，下一项转入评估题；请先阅读[第 6 批报告](UPSTREAM_SYNC_2026-10-06_BATCH06.md)。本文保留为历史记录。

> 最新进度见[第 5 批报告](UPSTREAM_SYNC_2026-10-06_BATCH05.md)：MCPA 00—26 已登记，下一课为 27；下文保留为历史记录。

> 当前接续已到第 4 批：MCPA 00—20 课已登记，下一课为 21，另有一项已标注的上游答案键勘误。请先阅读[第 4 批报告](UPSTREAM_SYNC_2026-10-05_BATCH04.md)与同步清单；下文为历史记录。

## 当前状态

从中文提交 `70dcae67964885e802cc7bbc82c09ea6c7051ce0` 接续，工作目录为 `/workspace/ai-engineering-from-scratch`，分支为 `translation/zh-cn-full`。固定上游仍为 `c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`，本批没有重新拉取或切换上游快照。

本批新增完成 MCPA 第 09—14 课。累计登记第 00—14 课，共 15 课；剩余第 15—33 课，共 19 课，以及 48 个新增实践项目、4 套评估共 210 道题和清单中的其他材料。自动检查通过不代表全量独立语义或视觉验收完成。

## 本批交付

| 课程 | 主题 | 每个语言版本通过的单元测试 |
|---|---|---|
| 09 | 服务器清单审阅 | 14 |
| 10 | 模型交互流程 | 10 |
| 11 | 工具原语与内容块 | 15 |
| 12 | 资源原语 | 10 |
| 13 | 提示词模板与参数补全 | 12 |
| 14 | 多轮往返请求与信息征询 | 12 |

六课分别完成完整正文、配套参考材料、六道测验、主程序说明及适用展示标签、图表示例和站点实际运行图。合计新增 6 篇正文、6 份参考材料、36 道测验、6 个主程序的说明、6 份图表示例及 6 个实际运行函数的中文内容。

30 个课程文件发生翻译变化；另 6 个课程测试文件与上游逐字节一致，属于原样保留的契约夹具，不计为新增译文。六课按目录分别提交，共享运行图文件仅将对应课程函数纳入各自提交。上一批登记的 54 个文件哈希逐一核对未变化，当前清单累计保存 90 条源文件／译文件 SHA-256 回执。

正文中所有围栏代码保持原文，包括 JSON-RPC 字段、URL、错误码、游标和状态样本。参考材料中说明性 text 伪代码可以中文化，变量及条件语义保留。测验题目顺序、选项顺序、正确答案索引及机器字段保持上游原值；调整了三处中文选项措辞，消除翻译后产生的长度提示，没有更改评分规则或放宽偏差审计。

主程序只改文档字符串和已确认的展示性打印文本。模型选择、路由、资源处理、签名、状态验证与错误返回保持原行为。工具与报文里的英文实例是协议和测试对照材料，不为了消除英文而修改。第 12、14 课模块说明明确标注内存资源模拟与非真实远程部署的边界。

## 新增回归保护

扩展 `site/test_mcpa_chinese_figures.js`，将真实运行函数与参考图的结构测试覆盖从第 03—08 课扩至第 03—14 课。本批新增 12 项，累计 24 项；期望结构摘要来自固定上游，不从当前译文反推。几何、SVG 属性和动画参数均保持一致。

新增 `site/test_mcpa_translation_receipts.js` 的两项回归：完成清单必须对应实际文件哈希，且每课关键文件和参考材料均有回执；第 09—14 课的阶段顺序与答案位置必须匹配固定上游，题面和选项需包含中文。这样后续编辑不能在文件变化后仍静默沿用过时完成记录。

## 本批实际验证

| 检查 | 结果 |
|---|---|
| 站点构建 | 通过 |
| Node 站点、路由、图表与翻译回执回归 | 216 项通过，0 失败、0 跳过 |
| Python 项目回归，排除书籍模块 | 95 项通过 |
| 六课原版单元测试 | 73 项通过 |
| 六课中文版单元测试 | 73 项通过 |
| 原版／中文版主示例 | 共 12 次运行，全部退出 0 |
| 六课非展示执行 AST | 与固定上游相同 |
| 六份完整场景报文 | 原版／译版按相同 JSON 序列化后逐字节一致 |
| 六课 MCP 报文检查 | 全部通过 |
| 新增正文、参考材料、测验严格翻译结构检查 | 18 个文件，0 结构问题、0 正文残留英文行告警文件 |
| 主课结构审计 | 523 课，0 项问题 |
| 认证结构审计 | 67 课、12 份评估、505 道评估题，0 项问题 |
| Git 空白检查 | 通过 |

Python 项目测试采用 `.git/zh-sync-20261005-batch03/test-tmp` 作为可执行临时目录，避免当前 `/tmp` 的 noexec 属性让 Git 忽略测试钩子。发布失败保护测试仅操作临时本地仓库，不推送真实 GitHub。

图表回归执行真实函数，但使用测试 DOM，并未启动浏览器。它不证明中文标签在所有屏幕尺寸或动画时刻均不裁切，也不代替逐页可读性检查。原版／译版行为相同同样不代表教学实现具备生产安全保证。

本批未重建 PDF/EPUB，未执行全量训练或 GPU 课程，未做真实远程服务器互操作。规范与考试相关内容沿用固定英文快照，没有在本批逐条联网核验当前事实。没有下载模型、调用真实付费 API、推送 GitHub 或部署网站。

## 保存位置与源码提交

完成状态、逐文件 SHA-256、六课行为对照摘要和图表结构摘要保存在 `i18n/zh-upstream-sync.json`。原始运行日志、固定原版副本和可逆文本修改记录保存在本机 `.git/zh-sync-20261005-batch03/`，Git 内部目录未提交。

进入本批时的四份未提交生成差异已保存到 `.git/zh-sync-20261005-batch03/preexisting.patch`。重建后继续保留 `site/data.js`、`site/sponsors.html`、`site/certifications.html` 和 `site/lesson.html` 的生成差异，未将这些生成部分纳入人工源码提交。

本批课程及回归代码提交如下；本报告及完成清单的记录提交单独保存：

- `821d999272ee`：feat(mcpa/09): translate server manifest review into Chinese
- `69b16ffdf7b9`：feat(mcpa/10): translate model interaction flow into Chinese
- `5fb9ce938803`：feat(mcpa/11): translate tools and content blocks into Chinese
- `52d908c0c95c`：feat(mcpa/12): translate resource primitives into Chinese
- `186708e300f5`：feat(mcpa/13): translate prompts and completion into Chinese
- `07e8e28546ef`：feat(mcpa/14): translate MRTR and elicitation into Chinese
- `646e245b3631`：test(i18n): cover MCPA 09-14 figures and translation receipts

## 下一处与复跑

下一课为 `certifications/mcpa/lessons/15-deprecated-client-features`。继续按每课完整阅读原文、正文、交付物、测验、适用源码和实际运行图的顺序推进。不要重译已登记课程，不要仅修改参考图而遗漏站点运行函数。

```bash
node site/build.js
node --test site/test_*.js scripts/test_*.js
python3 scripts/audit_lessons.py
python3 scripts/audit_certifications.py
python3 scripts/audit_chinese_translation.py --base c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca --prefix certifications/mcpa/lessons/09-reading-server-manifests --strict
```

课程测试在对应课程目录执行 `python3 -m unittest discover code/tests`。MCP 报文检查从仓库根目录执行 `python3 scripts/check_mcpa_wire.py <课程目录>`。本机 `validate_project.py` 与 `verify_lessons.py` 保存了本批完整执行口径；第 1、2 批及更早检查点的数字均为历史记录，不冒充本批重新执行。
