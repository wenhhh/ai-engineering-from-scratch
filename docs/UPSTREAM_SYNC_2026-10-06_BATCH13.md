# 2026-10-06 增量汉化，第 13 批：四个证据与任务项目

## 保存点与范围

工作目录 `/workspace/ai-engineering-from-scratch`，分支 `translation/zh-cn-full`。开始时核实当前保存点已是第 12 批 `94563936d2a0d4403d006c8f5aac2ae062317e31`，未按过期聊天摘要重做该批。固定上游仍为 `c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`，没有重新抓取或切换快照。

本批按每次四个实践项目的约定，完成 doc-qa-with-citations、document-extraction-desk、durable-agent-jobs、feedback-theme-board 的内容汉化。累计 14 个项目已登记，剩余 34 个。内容登记不代表全部运行或视觉验收完成。

进入本批时已有原文快照和任务计划，所有 142 个候选文件都重新与固定 Git 上游及工作区逐字节核对后才接续。此前 585 条内容文件哈希记录均未改变，包括 MCPA 34 课、210 道评估题、配套资料和前十个项目。

## 本批交付

| 项目 | 交付范围 |
|---|---|
| 带引用的文档问答与 LangChain | README、API、四阶段正文、展示元数据、参考与起始代码说明、CLI 帮助、HTML 引用凭据、四个实际交互图 |
| 文档抽取审阅台 | README、四阶段正文及起始提示、展示元数据、CLI 帮助、HTML 审阅和下载状态文字、四个交互图 |
| 持久化智能体任务 | README、API、四阶段正文、展示元数据、参考和起始 CLI 的参数帮助、四个交互图；Go 实际运行未完成 |
| 反馈主题看板 | README、四阶段正文及起始提示、展示元数据、HTML 看板、本地 Markdown 调查草稿、CLI 帮助、四个交互图 |

共 22 篇完整正文／API 文档、8 份起始提示、4 个项目清单、19 个适用代码／帮助文件和 4 份包含 16 个交互图的实际脚本，合计 57 个项目相关文件发生汉化变化。没有为原来不存在的 API 文件编造接口。

函数签名、机器字段、状态、运行参数、阶段顺序、模型提示、测试断言、原始样本和 SDK 固定版本保留。抽取审阅台和反馈看板的阶段 summary 本身是函数签名，保持原值。枚举和必要的断言锚点以英文或双语保留，例如 needs_review、No source candidate、local draft, not posted，不能把这些机器或契约关联字符串当作遗漏直接替换。

27 份原始 GIF／PNG／JSON 媒体保持原字节，目录展示明确标为“上游原始录屏”。本批没有制作中文新录屏，也没有改写录屏日期、命令或日志。

## 实际验证

| 检查 | 本批结果 |
|---|---|
| 全站构建与项目严格构建 | 均通过 |
| Node 全库回归 | 394 项通过，无失败或跳过 |
| Python 项目回归，不含书籍模块 | 175 项通过 |
| 文档问答原版／译版阶段测试 | 各 25 项通过 |
| 文档抽取原版／译版阶段测试 | 各 27 项通过 |
| 反馈看板原版／译版阶段测试 | 各 25 项通过，包含 2 项本地 HTTP 模型报文测试 |
| 持久化任务 | 缺少 Go；四阶段全部 skip，0 项 Go 测试，严格模式退出 1 |
| LangChain 可选模式 | 缺依赖；5 项真实 SDK 测试未执行，严格可选模式退出 1 |
| 原版／译版 CLI 对照 | 30 次执行，15 种场景，退出码全部符合预期 |
| 完整机器输出 | JSON、stdout 和 stderr 逐字节一致，没有剔除或重写字段 |
| HTML 与 Markdown | 仅逆转已登记展示文本后与原版逐字节一致，用户输入保留 |
| 新工作区检查 | 三项可运行项目的起始代码如期测试失败；Go 项因缺运行时跳过 |
| 重复初始化 | 四个测试工作区的修改均被保留 |
| 学习者证据边界 | 所有参考模式 certificateEligible 为 false，未创建用户学习完成记录 |
| 新增回归 | 12 项 Python 契约、35 项 Node 图表／页面测试，均包含在上方总数中 |
| 严格翻译结构检查 | 30 份 Markdown，零结构问题、零未译英文正文行告警 |
| 课程结构审计 | 523 节主课、67 节认证课，零问题 |
| 项目构建内容 | 四个中文标题及 16 份已打包阶段正文与源码一致 |

CLI 场景覆盖：问答正常引用、未知查询放弃回答、原文存在但无关的引文、伪造引文和 emoji；抽取的歧义待审阅、有效审批、过期审批、伪造区间和中文数字候选；反馈的标准样本、Unicode 与重复来源、空输入、重复 ID 和带空行的畸形 JSON。

两版代码在同一批次专用测试路径依次运行，避免路径差异。测试创建的审批决定只用于人工设计的夹具，未访问真实用户文档、审批记录或账号。Go 跳过不能计为起始代码失败证明，也不能计为参考实现通过。

审批页测试执行其实际 JavaScript 高亮及下载事件处理器：在 emoji 前缀后选择区间、重建源文本、生成 Blob 并检查下载 JSON。轻量 DOM 夹具证明这些事件在所测输入下保持行为，仍不等同于真实浏览器的排版、文件下载权限或视觉验证。

## 来源与教学边界

文档问答的引用检查验证精确子串与来源，但不能保证语义相关或事实正确。其内容哈希来自 read_text 读入的文本再编码，换行可能已经规范化；不能直接将其称为原始磁盘字节哈希。审批指纹绑定文档内容，不认证审批人，也不能单独证明字段语义正确。

新增两项已复现的上游图表范围差异，并在阶段正文与实际图注中说明，没有改动算法：

1. QA 图表使用 JavaScript UTF-16 索引和 ASCII 词匹配，Python 实现使用 Unicode 字符位置与分词。输入“😀 cache”时图上起点为 3，Python 引用起点为 2。
2. 反馈图表未执行实际 TypeScript 实现的 NFKC 规范化。“ｏｌｄ pages”可被真实函数按“old pages”匹配，简化图表却没有匹配行。

新回归明确复现差异，不能以“译前译后相同”掩盖原图不等同于实际实现。既有 MCPA 第 17 课答案键冲突和云端图表范围／缓存计数问题仍保留，未关闭。

当前设备缺少 Go 和可选 LangChain 依赖，没有执行持久化任务的编译、并发进程、崩溃恢复或真实 SDK 集成；没有安装替代依赖。未运行真实外部模型、云 API、付费服务、全量训练、电子书构建或线上部署。所有外部规范及历史核验日期沿用固定原文，未在本批联网重新核验。

## 文件记录与提交

新增 142 条项目文件记录后累计 727 条，其中包括 58 个保留的程序／测试／样本文件和 27 份原始媒体；记录总数不等于新增译文数量。权威清单 `i18n/zh-upstream-sync.json` 同时保留项目待译、运行缺口、媒体待办及已知问题。

本批源契约与可逆修改记录：`site/fixtures/projects-zh-batch13.json`。执行日志与比较交付物：`.git/zh-sync-20261006-batch13/`。所有接续写入及验证由 RDC 执行，Git 内部目录不提交。

项目和共享回归提交如下，本报告记录另行提交：

- `d8393dd276db`：feat(project): translate doc-qa-with-citations into Chinese
- `153e72621736`：feat(project): translate document-extraction-desk into Chinese
- `b2b86c8c07e1`：feat(project): translate durable-agent-jobs into Chinese
- `fdd6f388db92`：feat(project): translate feedback-theme-board into Chinese
- `4aa7c8aafadc`：test(i18n): protect evidence, approval and job translation contracts

没有推送 GitHub，没有部署网站。工作区仅保留进入本批时的四类生成差异：site/data.js、site/sponsors.html、site/certifications.html、site/lesson.html，未混入源码提交。清单变更会改变 manifestHash，旧评分凭据应重新运行评分器生成，不伪造迁移。

## 下一批与复跑

下一批四项：harness-bench、inbox-triage-desk、json-schema-output-guard、llm-gateway-with-fallbacks。入口 `projects/harness-bench/README.md`。先读取最新同步清单与各项目契约，再按四项目一批接续。

```bash
node site/build.js
node site/build-projects.js --strict
node --test site/test_*.js scripts/test_*.js
python3 -m unittest discover -s scripts -p test_project_translation_batch13.py -v
python3 scripts/project_test.py doc-qa-with-citations --all --solution --strict
python3 scripts/project_test.py document-extraction-desk --all --solution --strict
python3 scripts/project_test.py feedback-theme-board --all --solution --strict
python3 scripts/audit_lessons.py
python3 scripts/audit_certifications.py
```

Python 项目回归排除 test_book_rendering，并为可执行测试夹具设置本批 test-tmp 作为 TMPDIR。安装 Go 或 LangChain 后的验证仍需单独执行并记录，不能沿用本批的跳过结果作为通过。
