# 2026-10-06 增量汉化，第 7 批：MCPA 四套评估

> 最新接续已转到[第 8 批报告](UPSTREAM_SYNC_2026-10-06_BATCH08.md)：MCPA 配套资料完成，本批已重新运行全部 34 课实验；下一项为 agent-budget-planner。以下保留第 7 批历史记录。

## 当前状态

工作目录 `/workspace/ai-engineering-from-scratch`，分支 `translation/zh-cn-full`。从 `a1c196c4efb9cf84777768353c1497eb17f10de7` 接续，固定上游仍为 `c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`。本批没有重新抓取或合并移动中的上游分支。

MCPA 第 00 至 33 课共 34 课的既有汉化保持不动。本批完成四套原创评估的中文题干、840 个选项位置及 210 份解析，评估待办清零。这里的完成仍限于课程与评估数据层，MCPA 配套资料及 48 个新增实践项目等尚未完成。

## 本批交付

| 文件 | 中文内容 | 题数 |
|---|---|---|
| `certifications/mcpa/assessments/mcpa-f/diagnostic.json` | 基础诊断测评 | 30 |
| `certifications/mcpa/assessments/mcpa-f/mock-01.json` | 运行场景模拟卷 | 60 |
| `certifications/mcpa/assessments/mcpa-f/mock-02.json` | 报文分析模拟卷 | 60 |
| `certifications/mcpa/assessments/mcpa-f/mock-03.json` | 设计与安全取舍模拟卷 | 60 |

四套评估的 id、版本、时限、题目 id、题序、单选／多选类型、正确选项索引及参考路径全部保留。每题原有四个选项逐一对应，没有通过换序来改变答案分布。对 55 处中文选项作措辞审校，消除翻译后产生的长度提示；没有修改答案长度检测阈值。

同步处理 `certifications/mcpa/tracks/mcpa-f.json` 中的 5 个领域名称、18 个目标、17 项深入学习的标签与说明，以及 4 个评估标题。所有目标都保留完整英文原句后缀，并在 210 题和路线之间同步关联；路径、权重、顺序及其他机器值未变。部分考试展示枚举仍在待办范围，因此该路线记录标为局部翻译完成。

评估标题必须同时更新路线清单，因为阅读器的远程获取回退会以路线元数据覆盖题库顶层字段。只翻译题库标题，会在这条路径上被旧英文覆盖。本批验证了这项合并关系，以及实际构建数据中的全部题目和领域。

## 新增回归与审计

`scripts/audit_chinese_translation.py` 现按明确限定的 Claude／MCPA 目录识别评估，并读取同一项目对应的路线。它检查原文目标完整性、领域和目标顺序、权重、题库归属及当前路线中恰好一次的声明；没有为其他目录、id、答案、类型或参考字段增加翻译豁免。

新增 `scripts/test_mcpa_assessment_translation.py`，14 项测试覆盖正确双语关联，以及错误领域、删改英文原句、题序变化、答案变化、时间与版本变化、错误目录、重复／缺少清单声明、畸形输入等拒绝路径，同时确认 Claude 的既有命名空间仍然独立。

新增 `site/test_mcpa_assessments_contract.js` 与固定上游回归夹具 `site/fixtures/mcpa-assessment-contracts.json`。夹具从本批开始时已核实的固定上游原文生成并保留，存放机器契约摘要、答案向量及报文示例摘要，供后续测试使用。它不来自当前译文的答案推断，也不是网站构建缓存。

18 项 Node 回归验证文件记录、目标关联、题干和选项的中文内容、25 处逐字保留的括号内报文示例，以及原阅读器的实际纯评分函数。每题枚举全部 16 种选项子集，共 3,360 个不同题目／选项组合；原版与译版的得分和领域结果一致，倒序选择也不改变结果。还检查满分、空白、部分作答、旧版本及 id 所对应的草稿结构兼容性。

测试仅读取并运行阅读器现有纯函数，`site/certifications.js` 没有修改。它不访问用户真实 localStorage，也不代替浏览器端完整点击和恢复流程验收。

## 实际验证

| 检查 | 本批实际结果 |
|---|---|
| 网站构建 | 成功 |
| Node 全项目回归 | 274 项通过，0 失败、0 跳过 |
| Python 项目回归，明确排除 `test_book_rendering` | 109 项通过 |
| 新增 MCPA 目标关联回归 | 14 项，已包含在 Python 总数中 |
| 新增评估契约与评分回归 | 18 项，已包含在 Node 总数中 |
| 逐题全部选项子集评分对照 | 210 × 16 = 3,360 组一致 |
| 上游报文示例 | 25 处内容逐字保留 |
| 严格翻译检查 | 4 套评估及 1 份路线，0 项结构问题 |
| 主课结构审计 | 523 课，0 项问题 |
| 认证结构审计 | 67 课、12 份评估、505 道评估题，0 项问题 |
| 生成的浏览器认证数据 | 210 题、18 个目标和标题与源码一致 |
| Git 空白检查 | 通过 |

原有 204 条课程文件 SHA-256 记录全部核对一致；新增 4 条评估记录和 1 条局部路线记录，共 209 条被登记的内容文件记录。课程主程序、课内题库、运行图表及此前勘误提示没有修改。

首轮全项目回归有一项失败：上一批的进度测试硬编码“4 套评估仍未翻译”。已将其改为对照磁盘上的四套实际文件，检查完成与待办清单无重无漏，以及两边题数分别相等；48 个项目和其他材料仍须保持待办。评分规则与审计阈值没有因此降低。首轮日志保存在 `before-coverage-update-node-tests.log` 与对应 JSON 中，最后一轮通过结果单独记录。

Python 项目测试使用本批 `.git/.../test-tmp` 作为可执行临时目录，避免环境 `/tmp` 的 noexec 属性让 Git 测试钩子被忽略。相关测试只操作临时本地仓库，不推送真实远端。

## 内容边界与勘误

第 17 课第三题的上游答案键冲突仍未关闭，原有可见提示和回归测试均保留。本批没有改动任何题目的评分键。

诊断卷 `mcpa-f-diag-015` 的解释增加了明确译注：断流不能证明操作未执行，重新发起前仍需检查幂等性、去重及副作用。同组模拟卷本来就分别讨论幂等调用重试与破坏性调用结果未知；本次补充不改变选项或答案位置。

本批翻译的是固定上游文本，没有逐条联网复核官方考试、协议治理或 SDK 等级事实。机械评分一致、报文示例未变和结构检查通过，都不能单独证明上游内容或译文的全部语义正确。独立专业校对、浏览器视觉、真实用户草稿、全部设备排版和真实服务器互操作仍有保留范围。

没有新增运行依赖，没有电子书重建、全量训练、模型权重下载或真实付费 API 调用。没有 GitHub 推送或线上部署。

## 本地提交与接续

四套卷的中文题目各自提交；跨题库的目标关联、清单和回归检查在之后一次原子提交中同步更新，避免一部分题目指向旧目标、另一部分指向新目标。内容提交如下，本报告自身的接续提交另行保存：

- `fa059d172ed3`：feat(mcpa): translate the 30-question diagnostic assessment
- `37b20c4e08cf`：feat(mcpa): translate mock exam 1 operational scenarios
- `1c79172c3668`：feat(mcpa): translate mock exam 2 wire-level questions
- `942501aacf97`：feat(mcpa): translate mock exam 3 design and safety decisions
- `cf78de80a285`：feat(i18n): link MCPA objectives and verify assessment contracts

详细完成记录位于 `i18n/zh-upstream-sync.json`。本机操作记录、原文快照与验证日志位于 `.git/zh-sync-20261006-batch07/`，Git 内部日志目录不纳入提交。

进入本批时已有 `site/data.js`、`site/sponsors.html`、`site/certifications.html`、`site/lesson.html` 四项构建差异，原始补丁已保存。重建后的这些生成差异继续留在工作区，未混入源码提交。

下一项：`certifications/mcpa/README.md`，随后是入门指南、导师技能、研究材料及其余路线展示字段。48 个新增实践项目和维护脚本说明仍在原待办清单中，不能因评估清零便宣布全库汉化完成。

```bash
node site/build.js
node --test site/test_*.js scripts/test_*.js
python3 -m unittest discover -s scripts -p test_mcpa_assessment_translation.py
python3 scripts/audit_lessons.py
python3 scripts/audit_certifications.py
python3 scripts/audit_chinese_translation.py --base c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca --prefix certifications/mcpa/assessments/mcpa-f/ --strict
python3 scripts/audit_chinese_translation.py --base c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca --prefix certifications/mcpa/tracks/mcpa-f.json --strict
```
