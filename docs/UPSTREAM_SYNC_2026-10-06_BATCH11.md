# 2026-10-06 增量汉化，第 11 批：Git 更新日志与 Strands 云端智能体

> 后续已完成每批四项的第 12 批。当前进度和下一批以[第 12 批报告](UPSTREAM_SYNC_2026-10-06_BATCH12.md)及同步清单为准；下文为第 11 批历史记录。

## 状态和接续位置

目录 `/workspace/ai-engineering-from-scratch`，分支 `translation/zh-cn-full`。从 `2bd539cc6675f5f884d27d465f03056c0f1706a2` 接续，固定上游为 `c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`。本批没有重新抓取或切换原文快照。

新增 changelog-writer-from-git 和 cloud-agent-with-aws-strands 的主体文档、展示元数据、适用代码文案及实际交互图。累计六个实践项目已登记内容汉化，项目正文待办从 44 项降至 42 项。登记汉化不代表全部运行验证完成：本批 Git 项目缺少 Go，Strands 项目缺少可选 SDK，两者分别写入 `pendingProjectValidation`。

下一项为 `projects/csv-sql-question-workbench/README.md`。先读该项目 README、清单、阶段、实现与测试，再处理可展示文字。当前两项运行缺口、六项目中文新录屏及共享界面仍单独保留，不能随下一项推进而消失。

## 本批完成内容

| 项目 | 范围 |
|---|---|
| Git 更新日志生成器 | README、四阶段正文、清单展示字段、Go CLI 参数帮助、迁移与回退审阅文案、四个实际运行图 |
| AWS Strands 云端智能体 | README、API 说明、四阶段正文、清单展示字段、参考及起始代码的模块说明、可选演示的展示提示、四个实际运行图 |

共 11 篇完整 Markdown 文档、两个项目清单、15 个含展示文字或文档字符串的代码文件、两份共含八个交互图的脚本，共 30 个项目相关文件发生汉化变化。没有为 Go 项目新增并不存在的 API 文件，也没有填完学习者起始实现。

Go 的 Breaking changes、Features、Fixes、Other 属于分组和输出契约，保留这些名称。只替换帮助和审阅文案的字符串，四阶段核心算法与类型文件不变。Python 实现中除文档字符串和独立演示提示外，不修改可执行行为；十个实现／起始模块移除文档字符串后 AST 与上游一致。Strands 的模型系统提示、固定依赖版本、操作名和错误值均保留。

可执行围栏、命令、引用路径、输入样本、阶段顺序、runner 设置、可选依赖要求与测试断言保持原值。Git 元数据中的 concepts 是展示短语，契约检查仅对这个具名项目扩展了允许翻译范围；Strands 的原始概念词元继续保留为关联数据，没有扩大为任意字符串豁免。

## 运行验证的明确缺口

本机为 Python 3.11.2、Node 24.21.0，未发现 Go、AWS CLI 或 Strands SDK。本批未安装任何依赖，也未使用账号凭据。

Git 项目的严格参考评分实际返回退出码 1，四阶段均为 skip、零测试。初始化和再次初始化可以验证文件复制及修改保护，但第一阶段的运行检查仍因缺少 Go 跳过，不能将其计为“起始实现按预期测试失败”。未执行 Go 编译、Go CLI 或真实 Git 仓库读取。Go 文档中的 1.22+、Python 3.12+ 要求保留，不能用本机 Python 3.11 的通用检查冒充满足该环境组合。

Strands 离线核心实际通过 30 项测试。可选 SDK 模式实际执行了严格失败路径：核心测试仍运行，依赖缺失的 SDK runner 标为 skip，命令退出 1，可选五项真实 SDK 测试均未执行。没有导入模拟替身伪装真实 SDK，没有调用 AWS、Bedrock 或其他外部模型。

首次核心测试的一个子进程案例因 `/tmp` 禁止执行而失败。将 TMPDIR 指向本批的专用可执行临时目录后，原始测试全部通过，没有修改测试或执行算法。该案例运行的是测试创建的本地 aws 参数记录脚本，不是真实 AWS CLI。

## 上游问题与可见说明

原 Strands 交互图的范围检查与缓存计数存在不一致：默认参数仅改为 scope=true，显示 provider 调用数 0、保留结果 0，却仍显示 2 次缓存命中。真正的 run 函数在范围校验失败后不会调用 provider。本批保留图算法，同时在四份阶段正文和四处图注加入可见警告，并用回归测试复现该问题。登记 ID 为 `cloud-agent-figure-out-of-scope-cache-hits`，状态未关闭。

既有 `mcpa-17-q03-upstream-answer-key` 勘误完整保留，仍未修正。因此当前有两项明确登记、未关闭的上游问题，不能将文件哈希一致视为内容毫无错误。

同时说明云端适配器的响应大小是在子进程输出已收集后检查，不能当作网络接收量或内存的硬上限。范围校验不能替代 IAM；本项目的测试结果不构成生产安全认证。

## 本批实际检查

| 检查 | 结果 |
|---|---|
| 全站构建、项目严格构建 | 均通过 |
| Node 站点与项目回归 | 325 项通过，无失败或跳过 |
| Python 项目回归，不含书籍模块 | 151 项通过 |
| Strands 离线参考阶段测试 | 汉化前后各 30 项通过 |
| Git Go 阶段测试 | 未执行；四阶段 skip，严格命令退出 1 |
| Strands 真实 SDK 测试 | 未执行；依赖缺失，严格可选模式退出 1 |
| Strands 普通样本、零步骤、小输出额度、中文记录 | 原版／译版合计八次 CLI 运行，完整 JSON 文件和标准输出逐字节一致 |
| 重试、权限拒绝、范围拒绝、零步骤、过大响应 | 五组本地回调场景，原版／译版结果和调用记录一致 |
| AWS 时间窗口和参数构造 | 三种操作的参数数组逐字节一致，只构造参数，不执行云请求 |
| 图表翻译回归 | 新增 17 项，包含原图缺陷复现；已计入 Node 总数 |
| 文档、代码、媒体契约回归 | 新增 11 项，已计入 Python 总数 |
| Markdown 严格翻译审计 | 11 篇文档，零结构问题和未译英文正文行告警 |
| 课程结构审计 | 523 节主课、67 节认证课，零问题 |
| 生成的项目内容 | 两项目标题及八份阶段正文与源码一致 |
| 已有内容记录 | 原 377 条全部未变 |

回调对照单独记录了五个关键事实：暂时超时后重试成功；权限错误只尝试一次；范围外和零步骤均不调用 provider；输出超限可以先发生调用再不保留结果。没有删字段、替换账单或把异常路径当作正常成功。

Go 字符串修改可逆转为固定上游源字节，非字符串语法和格式占位符保持一致；该静态检查不替代 Go 编译。所有图表修改也可按记录逆转为固定上游源字节，实际计算器对照保留输入默认值、数值、决策字符串和表格证据。

## 原始媒体和文件记录

两个项目共有 15 份原始 GIF、PNG、JSON 记录，其中 Strands 多一组真实 SDK 演示。所有原始媒体保持字节一致；项目页明确标为上游原始录屏，保留原日期、命令和结果，没有伪装成本轮执行记录。中文新录屏尚未制作。

媒体覆盖回归由“每项目固定六个文件”改为与实际媒体文件集合精确匹配，继续拒绝重复、遗漏或额外记录。Strands 的九份原始媒体因此全部受到保护，未减少检查范围。

新增 74 条内容文件记录，累计 451 条。记录包括未修改的算法、测试、数据样本及录屏，数量不等于译文数量。权威清单为 `i18n/zh-upstream-sync.json`；本批结构与修改记录为 `site/fixtures/projects-zh-batch11.json`。完整原始快照、报告与执行日志在 `.git/zh-sync-20261006-batch11/`，Git 内部目录未提交。

内容和测试提交如下，本报告自身另行保存：

- `13e784808299`：feat(project): translate changelog-writer-from-git into Chinese
- `0d8d18cfd126`：feat(project): translate cloud-agent-with-aws-strands into Chinese
- `2b64296c1677`：test(i18n): protect changelog and cloud translation contracts

## 发布与验证边界

没有推送 GitHub、部署网站、重建电子书、执行全量训练或进行浏览器逐页排版及动画视觉验收。修改 project.json 会改变 manifestHash，旧评分凭据应重新运行评分器生成，不能重写旧凭据绕过校验。

原有 `site/data.js`、`site/sponsors.html`、`site/certifications.html`、`site/lesson.html` 四份构建差异继续留在工作区，未纳入源码提交。入场补丁保存为 `.git/zh-sync-20261006-batch11/preexisting.patch`。

## 复跑

```bash
node site/build.js
node site/build-projects.js --strict
node --test site/test_*.js scripts/test_*.js
python3 -m unittest discover -s scripts -p test_project_translation_batch11.py -v
python3 scripts/audit_lessons.py
python3 scripts/audit_certifications.py
```

本批项目回归脚本设置了可执行 TMPDIR，详见日志目录中的 validate_project.py。Go 和 SDK 就绪后应另行运行各自严格阶段评分并更新 pendingProjectValidation；在此之前，不得把通用回归通过写成对应运行时已通过。
