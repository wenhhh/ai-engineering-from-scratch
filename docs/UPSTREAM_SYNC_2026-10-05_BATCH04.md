# 增量汉化：2026-10-05，第 4 批

> 最新进度：MCPA 第 00 至 33 课的课程层已登记，下一项转入评估题；请先阅读[第 6 批报告](UPSTREAM_SYNC_2026-10-06_BATCH06.md)。本文保留为历史记录。

> 最新进度见[第 5 批报告](UPSTREAM_SYNC_2026-10-06_BATCH05.md)：MCPA 00—26 已登记，下一课为 27；下文保留为历史记录。

## 当前状态

从中文提交 `71ff8d9fc822ab2bada2f8574f21d65d5e47b5e9` 接续，在 `/workspace/ai-engineering-from-scratch` 的 `translation/zh-cn-full` 分支完成 MCPA 第 15—20 课本批汉化。英文上游固定为 `c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`，未重新抓取或切换上游快照，原第 00—14 课的 90 条文件回执全部复核一致。

累计登记第 00—20 课，共 21 课和 126 条文件哈希回执。剩余第 21—33 课，共 13 课，另有 48 个新增实践项目、4 套评估共 210 道题及清单中的其他材料。完成登记表示本批译文范围已落盘及相关检查已执行，不代表全量独立语义或视觉验收。

## 本批交付

| 课程 | 主题 | 原版及中文版各自通过的单元测试 |
|---|---|---|
| 15 | 已弃用客户端功能 | 13 |
| 16 | 通知、订阅与取消 | 12 |
| 17 | 工具调用生命周期 | 13 |
| 18 | 错误处理 | 16 |
| 19 | 传输与 HTTP 请求头 | 13 |
| 20 | 缓存与分页 | 12 |

六课各完成完整正文、配套参考材料、六道测验、主程序说明和适用展示文案，以及图表示例和网站实际运行的图函数。合计 6 篇正文、6 份参考材料、36 道测验、6 个主程序的文档字符串／注释／展示文字、6 份图表示例和 6 个实际运行图函数。每个课程目录有 5 个译文变更文件，6 份原有课程测试保持字节不变。

所有正文围栏代码与固定英文原文逐块相同，URL、协议字段、机器枚举、测验选项顺序及答案索引保留。代码修改限定为文档字符串、注释和打印文字，六课去除这些展示差异后的 AST 相同，场景报文经相同 JSON 序列化后逐字节一致。

第 17 课代码说明明确了 base64 状态编码没有提供签名或加密、轮询预算没有提供实际墙钟超时等教学边界；第 19、20 课也说明了内存模拟及假时钟／样本身份的边界。这些说明没有把教学示例改写为生产实现。

## 必须保留的上游勘误

第 17 课 `quiz.json` 第三题（数组索引 2）询问缺少 publish_release 必需参数时在哪个阶段失败。固定上游的 `correct` 为 3，指向第四项“validate 阶段、JSON-RPC -32602”，但原始解析、正文和 `test_validation_failure_lands_as_is_error_at_execute_stage` 均支持第二项“execute 阶段、complete 且 isError true”。

本轮保留上游答案索引与选项顺序，没有通过改写选项含义来掩盖矛盾。题面已经标注“上游答案键存在勘误”，解析明确说明应选第二项、当前自动判分不能作为正误依据。状态登记在 `i18n/zh-upstream-sync.json` 的 `knownUpstreamIssues`，并新增回归测试保证这个告知不会被静默移除。**该答案键本身仍未修正，不能把题库结构审计通过当作它已正确。**

另有两处原文差异通过明确译注保留：第 18 课参考材料将解析失败概括为省略 id，但其正文与运行测试使用 id: null；第 20 课原文建议从头重新遍历以获取完整列表，译注说明重新分页本身不会建立原子快照保证。

## 实际验证

| 检查 | 本批结果 |
|---|---|
| 站点构建 | 通过 |
| Node 站点与回归测试 | 229 项通过，0 失败、0 跳过 |
| Python 项目回归，排除书籍模块 | 95 项通过 |
| 六课原版单元测试 | 79 项通过 |
| 六课中文版单元测试 | 79 项通过 |
| 原版与中文版主示例 | 合计 12 次运行成功 |
| 场景报文对照 | 6 份逐字节相同 |
| MCP 报文检查 | 6 课全部通过 |
| 严格翻译结构检查 | 18 个文件，0 项结构问题、0 个正文残留英文行告警文件 |
| 图表结构与动画属性回归 | 新增 12 项，当前累计 36 项均通过 |
| 上游答案勘误告知回归 | 新增 1 项，通过 |
| 主课结构审计 | 523 课，0 项问题 |
| 认证结构与答案分布审计 | 67 课、12 份评估、505 道评估题，0 项机器诊断；另有上述已人工确认的答案键勘误 |
| 本批 Git 空白检查 | 通过 |

所有数字来自本批实际运行日志，不复用历史测试结果。Git 钩子相关测试使用 `.git/zh-sync-20261005-batch04/test-tmp` 作为 TMPDIR，避免 `/tmp` 的 noexec 属性；测试只使用临时本地仓库，不推送真实远端。

仍未完成浏览器视觉、窄屏可读性、所有动画时刻验收，也没有重建 PDF/EPUB、运行全量训练或真实服务器互操作。固定原文涉及的外部协议和考试事实未在本批逐项联网更新。图形结构与测试通过不代表代码已经具备生产安全性，也不证明所有题目语义正确。

## 提交与恢复证据

- `34cc853794cc`：feat(mcpa/15): translate deprecated client features into Chinese
- `8ac07ed9d8ce`：feat(mcpa/16): translate notifications and subscriptions
- `158d7fe7b104`：feat(mcpa/17): translate invocation lifecycle with erratum notice
- `77942ea05957`：feat(mcpa/18): translate error handling into Chinese
- `1c1b2c243178`：feat(mcpa/19): translate transports and HTTP headers
- `a67a27012b77`：feat(mcpa/20): translate caching and pagination into Chinese
- `2a40d2d98a73`：test(i18n): cover MCPA 15-20 and disclose upstream erratum

每个课程提交仅包含自己的课程目录和对应共享运行图函数；测试改动单独提交。本报告、同步清单和交接入口另存一个状态提交。

本机原始英文对照、逐项修改回执、测试日志及本批初始构建差异位于 `.git/zh-sync-20261005-batch04/`，Git 内部目录没有提交。源文件／译文件 SHA-256、运行对照及勘误记录保存在 `i18n/zh-upstream-sync.json`。

进入本批时已有的四份构建差异已保存为 `preexisting/worktree.patch`。最终仍保留 `site/data.js`、`site/sponsors.html`、`site/certifications.html`、`site/lesson.html` 的本地构建差异，不纳入源码提交。没有推送 GitHub、部署网站、调用付费 API 或下载模型权重。

## 下一处

`certifications/mcpa/lessons/21-long-running-work-and-tasks`。

接续前先核对 Git 状态及同步清单，保留已有译文和第 17 课的勘误告知。继续逐课处理正文、输出材料、测验、源码说明和实际运行图；不要仅翻译图表示例而漏掉站点函数。

```bash
node site/build.js
node --test site/test_*.js scripts/test_*.js
python3 scripts/audit_lessons.py
python3 scripts/audit_certifications.py
python3 scripts/audit_chinese_translation.py --base c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca --prefix certifications/mcpa/lessons/15-deprecated-client-features --strict
```

课程测试在相应课程目录运行 `python3 -m unittest discover code/tests`，报文检查从仓库根目录运行 `python3 scripts/check_mcpa_wire.py <课程目录>`。第 1—3 批报告继续保留为历史记录，当前范围及限制以本报告与同步清单为准。
