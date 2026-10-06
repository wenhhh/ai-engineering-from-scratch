# 2026-10-06 增量汉化，第 6 批：MCPA 课程层收尾

> 最新接续已到[第 7 批](UPSTREAM_SYNC_2026-10-06_BATCH07.md)：四套评估共 210 题已汉化，下一项为 MCPA README；下文保留为第 6 批历史记录。

## 当前状态

工作目录 `/workspace/ai-engineering-from-scratch`，分支 `translation/zh-cn-full`。从 `7b2df420e86ba688350e1ecfd988929ab01cde67` 接续，固定上游仍为 `c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca`，没有切换快照或重做同步。

本批完成第 27 至 33 课，累计 MCPA 第 00 至 33 课共 34 课已登记，`pendingMCPALessons` 为空。这里的完成范围仅为课程层：4 套评估共 210 道题、48 个新增实践项目、项目 README、入门资料、导师技能、研究材料和路线自然语言字段等仍在待办清单中。

下一处为 `certifications/mcpa/assessments/mcpa-f/diagnostic.json`。新的 `latestBatch.nextLesson` 为 null，`nextWorkItem` 指向该评估文件，不能再用空数组的第一个元素猜测下一课。

## 本批交付

| 课号 | 主题 | 每个原版／译版实际通过的单元测试 |
|---|---|---|
| 27 | 审计与可观测性 | 16 |
| 28 | 角色与采用路径 | 13 |
| 29 | 实际用例选择 | 15 |
| 30 | 扩展框架 | 12 |
| 31 | MCP Apps | 18 |
| 32 | 注册目录、网关与 SDK 等级 | 16 |
| 33 | 综合实训与准备清单 | 19 |

七课分别完成完整正文、配套参考材料、六道课内测验、主程序说明和适用展示文字、图表示例及站点真实运行函数。合计 7 篇正文、7 份参考材料、42 道题、7 个主程序和 14 个示例／运行图表实现；35 个课程文件改变，7 个课程测试文件与原版逐字节一致。每个课程目录及其对应共享运行图函数独立提交。

此前 162 条文件记录逐条校验保持不变，本批新增 42 条，累计 204 条源文件／译文件 SHA-256。课内题目顺序、四个选项位置、correct 索引、阶段值及其他机器字段均保持上游。对五道题及后续两处选项作等义措辞复核，避免翻译后长度成为明显答题提示，题目偏差审计规则未放宽。

全部正文围栏示例与固定上游逐块一致。主程序仅修改文档字符串和直接展示文本；修改可逆转为原始字节，剔除说明文字和展示常量后的执行 AST 也独立比较一致。程序结果、返回错误、要求引用、协议字段及枚举均保留原值。

## 图表与站点状态

已同步七份 `figure.snippet.js` 和 `site/figures-mcpa-certifications.js` 对应七个真实运行函数。可逆文本替换记录位于本批 Git 内部日志目录。新增 14 项图表回归，当前此测试文件共 62 项，期望的几何和动画摘要来自固定上游，未从翻译后的结果倒推期望。

新增一项空待办回归，提取并执行课程阅读器实际的 pending 判断表达式：34 个完成课程不显示“尚未汉化”提示；构造一个未完成课程时中文页面仍显示提示，而显式英文不显示。测试同时检查评估和项目待办仍存在，防止把课程层完成误当作全库完成。没有修改页面判定逻辑或删除原有未完成提示。

## 实际验证

| 检查 | 结果 |
|---|---|
| 站点构建 | 成功 |
| Node 项目回归 | 256 项通过，零失败、零跳过 |
| Python 项目回归，不含书籍模块 | 95 项通过 |
| 七课上游版本单元测试 | 109 项通过 |
| 七课中文版本单元测试 | 109 项通过 |
| 原版／译版主示例 | 合计 14 次退出 0 |
| 七课执行 AST 与可逆修改检查 | 通过 |
| 五课自然确定性完整报文比较 | 逐字节一致 |
| 第 27、33 课受控输入完整报文比较 | 固定随机输入和时钟后逐字节一致 |
| 七课 MCP 报文检查 | 全部通过 |
| 正文、参考材料和测验严格翻译结构审计 | 21 个文件，零结构问题、零原文英文行告警文件 |
| 主课程结构审计 | 523 课，零问题 |
| 认证结构审计 | 67 课、12 份评估、505 道评估题，零机器诊断 |
| Git 空白检查 | 通过 |

第 27、33 课的原版输出包含随机值，直接运行两遍并不应得到相同字节。仅在独立比较子进程中替换随机源和时钟，原版与译版接受同样输入，比较仍包含所有字段；自然运行的单元测试、主示例和报文检查均保留源码实际随机行为。其余五课采用自然确定性夹具。测试实现、日志、摘要和对照模式都已记录。

Python 项目测试使用本批 `.git/zh-sync-20261006-batch06/test-tmp` 作为 TMPDIR，避免系统 `/tmp` 的 noexec 属性影响临时 Git 钩子测试。该验证不推送真实远端。

## 内容与安全边界

第 27 课和综合实训补充可见译注：单独可写的哈希链可检测局部修改，但无法自行证明整体历史未被重算或尾部未被截断，可信检查点须独立保护。第 31 课 Python 只生成加载和 CSP 计划，没有真实浏览器、不同源代理或 postMessage 校验。第 32 课使用预置所有者映射和调用方字符串，没有真实身份认证，缓存还未实施 TTL 到期。第 33 课任务和审计在内存中，HMAC 用公开演示密钥，调用路径到期时钟固定为 0，HTTP 只模拟部分受众校验。

这些行为未借翻译修改；译注避免将教学简化当作生产能力。源码中英文返回值、危险指令示例和示例密钥作为固定测试数据保留，没有对真实服务执行这些操作。第 27 课审计脱敏也不等于所有演示报文都已脱敏，其 wire_log 仍有原始示例内容。

已知第 17 课第三题的上游答案索引错误继续显式告知，未改答案键；它仍不能依赖当前自动判分判断知识正误。保持现有勘误回归和元数据，未将全课程完成描述为零语义缺陷。

本批按固定源文翻译，没有重新联网逐条核实协议、治理、SDK 或目录状态。图表测试仅覆盖 DOM/SVG 几何和动画属性，未完成浏览器像素、窄屏与全部动画时刻验收；没有重建电子书、执行全量训练、部署真实服务器或进行生产安全验证。

## 保存与提交

进入本批时已有 `site/data.js`、`site/sponsors.html`、`site/certifications.html`、`site/lesson.html` 四份构建差异，原始补丁保存为 `.git/zh-sync-20261006-batch06/start.patch`。重建后保留这些生成差异，没有混入本批源码提交。

课程和测试提交如下，本报告与完成状态由另一个检查点提交保存：

- `99c92c649367`：feat(mcpa/27): translate auditability and observability
- `43114710154f`：feat(mcpa/28): translate roles and adoption into Chinese
- `ca184f5021ec`：feat(mcpa/29): translate operational use cases into Chinese
- `c68b6dc3edcd`：feat(mcpa/30): translate the extensions framework into Chinese
- `b31b65a4ddb8`：feat(mcpa/31): translate MCP Apps into Chinese
- `ae7bf614423e`：feat(mcpa/32): translate registry and gateway guidance
- `b88b8441e1ed`：feat(mcpa/33): translate capstone readiness into Chinese
- `af469383aeac`：test(i18n): cover final MCPA lessons and empty lesson backlog

没有 GitHub 推送或线上部署，没有付费 API 调用、权重下载或新增运行时依赖。

## 继续工作

课程层已经收尾，后续从 `certifications/mcpa/assessments/mcpa-f/diagnostic.json` 开始处理评估题。先读评估模式、题目和 references 指向的课程，保持单选／多选类型、题目 ID、目标、选项位置和答案索引；遇到源题错误应独立记载勘误，不能为通过结构检查编造知识结论。

验证入口：

```bash
node site/build.js
node --test site/test_*.js scripts/test_*.js
python3 scripts/audit_lessons.py
python3 scripts/audit_certifications.py
python3 scripts/check_mcpa_wire.py certifications/mcpa/lessons/33-mcpa-capstone-readiness
python3 scripts/audit_chinese_translation.py --base c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca --prefix certifications/mcpa/lessons/33-mcpa-capstone-readiness --strict
```

逐课单元测试在该课目录运行 `python3 -m unittest discover code/tests`。完整本批对照位于 `.git/zh-sync-20261006-batch06/verify_lessons.py`，原始日志在同目录；持久的路径、哈希、验证边界和接续项以 `i18n/zh-upstream-sync.json` 为准。
