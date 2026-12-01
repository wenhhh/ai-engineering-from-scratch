---
id: text-workflow-desks
title: 文本工作流审批台项目集
code: TW
subtitle: 邮件分诊、提取行动项、通俗改写、反馈聚类与生成变更日志。所有输出均须先经人工审阅。
hue: 200
sources: projects/inbox-triage-desk, projects/meeting-notes-to-actions, projects/plain-language-rewrite-desk, projects/feedback-theme-board, projects/changelog-writer-from-git
source_hash: 9a0e9b97988adf97
---

## 各审批台的输入与产物
type: concepts
from: projects/inbox-triage-desk/README.md, projects/meeting-notes-to-actions/README.md, projects/plain-language-rewrite-desk/README.md, projects/feedback-theme-board/README.md, projects/changelog-writer-from-git/README.md

- **收件箱分诊台**: 输入 .eml 文件夹；输出 `index.html`、`triage.json` 与未发送的 `.eml` 草稿。
- **会议纪要转行动项**: 输入 `notes.txt`；输出 `actions.json`、`actions.html` 与仅含已批准项的 `approved.csv`。
- **通俗语言改写台**: 输入散文 JSON；输出已接受的 Markdown 与 `revision-decisions.json`。
- **反馈主题看板**: 输入 JSONL 反馈与主题清单；输出证据看板与工单草稿。
- **Git 变更日志生成器**: 输入 Git 提交区间；输出 `release.md` 与 `release.json` 回执。
- **运行环境**: 收件箱与会议项目用 Python 3.10；改写与反馈项目用 Node 22.18；变更日志用 Go 1.22。

## 运行各个工作台
type: command-table
span: 2
from: projects/inbox-triage-desk/README.md, projects/meeting-notes-to-actions/README.md, projects/plain-language-rewrite-desk/README.md, projects/feedback-theme-board/README.md, projects/changelog-writer-from-git/README.md

| 命令 | 作用 |
|---|---|
| `python3 scripts/project_test.py <project> --init <workspace>` | 创建工作区，初始第 1 阶段测试默认失败 |
| `python3 scripts/project_test.py <project> --all --solution --strict` | 校验参考实现全部阶段 |
| `python3 main.py --input ./fixtures --out ./inbox-output` | 构建收件箱审阅台 |
| `python3 cli.py samples/notes.txt --today 2026-09-29 --output actions.json --html actions.html --csv approved.csv` | 提取建议行动项，仅导出已批准行 |
| `node cli.ts sample.json output` | 对比改写版本并生成 `output/report.html` |
| `node cli.ts sample.jsonl themes.json output` | 将反馈聚拢归入各主题 |
| `go run .` | 从双提交示例夹具生成变更日志 |

## 收件箱工作台流水线
type: architecture
from: projects/inbox-triage-desk/solution/main.py, projects/inbox-triage-desk/README.md

```arch
node | eml | 1,1 | .eml 目录 | 单封上限 1 MB | store
node | parse | 2,1 | parse_message | 纯文本正文与 Message-ID | process
node | group | 3,1 | group_threads | References 与 In-Reply-To | process
node | tri | 4,1 | triage | 短语规则加证据 | process
node | draft | 4,2 | build_draft | X-Unsent 回复草稿 | process
node | desk | 3,2 | index.html | 按优先级排序 | client
node | json | 2,2 | triage.json | 会话串与条目 | store
edge | eml | parse |
edge | parse | group |
edge | group | tri |
edge | tri | draft |
edge | draft | desk |
edge | desk | json |
```

## 会议纪要审阅闭环
type: flow
from: projects/meeting-notes-to-actions/solution, projects/meeting-notes-to-actions/API.md, projects/meeting-notes-to-actions/README.md

1. **parse_notes**: 带行号读取 `ACTION owner | due | task` 格式行。
2. **proposals**: 将 `NAME will TASK by YYYY-MM-DD` 句式收作待确认建议。
3. **validate_action**: 负责人或截止日期为 `"?"` 时标为 `needs_owner` 或 `needs_date`。
4. **deduplicate**: 对负责人、日期与任务做大小写折叠去重并合并来源行号。
5. **inbox**: 用 SHA-256 为每条行动项生成 16 位十六进制 ID。
6. **Reviewer**: 审阅者选择待定、批准或拒绝，并下载 `decisions.json`。
7. **Rerun**: 传入 `--decisions decisions.json` 后仅导出已批准且信息完整的行动项。

## 从 Git 区间生成变更日志
type: annotated-code
lang: bash
from: projects/changelog-writer-from-git/README.md, projects/changelog-writer-from-git/solution/main.go, projects/changelog-writer-from-git/solution/integration.go

```bash
cd projects/changelog-writer-from-git/solution
go run . --repo <path> --from <rev> --to HEAD    # 不可变提交区间
go run . --input <file>                          # NUL 分隔的导出流
git log --format=%H%x00%s%x00%b%x00 FROM..TO     # 导出格式要求
go run . --output release.md --receipt release.json  # 输出可复用产物
```

## 项目核心函数
type: task-table
from: projects/inbox-triage-desk/solution/main.py, projects/meeting-notes-to-actions/API.md, projects/plain-language-rewrite-desk/README.md, projects/feedback-theme-board/solution/main.ts, projects/changelog-writer-from-git/solution

| 任务 | 代码 |
|---|---|
| 分类单封邮件 | `triage(message, rules)` |
| 生成未发送回复草稿 | `build_draft(message: dict, decision: dict)` |
| 发布最终行动项清单 | `publish(actions, today)` |
| 度量段落可读性指标 | `measures(text:string)` |
| 导出已接受的改写文本 | `exportRevisions(comparisons,value?)` |
| 匹配反馈中的短语跨度 | `findEvidence(row: Feedback, phrase: string)` |
| 构建反馈主题看板 | `buildBoard(rows: Feedback[], themes: Theme[])` |
| 渲染版本发布说明 | `Release(label string, commits []Commit, max int)` |

## 基线规则与可选模型对比
type: comparison
from: projects/inbox-triage-desk/README.md, projects/meeting-notes-to-actions/API.md, projects/plain-language-rewrite-desk/README.md, projects/feedback-theme-board/README.md, projects/feedback-theme-board/solution/cli.ts

| 维度 | 收件箱 | 会议纪要 | 通俗改写 | 反馈看板 |
|---|---|---|---|---|
| 基线方案 | 显式短语规则 | ACTION 行规则 | 短语替换表 | 关键词短语 |
| 模型选项 | `--provider-url` | 无 | 已记录的模型建议 | `--suggest` |
| 模型产物 | `model-proposals.json` | 无 | 作者修订建议 | `themes.proposed.json` |
| 审阅门禁 | 每封草稿均须审阅 | 显式确认裁决 | 作者逐条采纳 | 使用前须人工审阅 |
| 严禁越权 | 绝不代发邮件 | 绝不自动派单 | 绝不宣称语义等价 | 绝不自动写入工单系统 |

## 默认值与上限限制
type: defaults
from: projects/changelog-writer-from-git/solution/main.go, projects/inbox-triage-desk/solution/main.py, projects/feedback-theme-board/solution/main.ts, projects/feedback-theme-board/solution/cli.ts, projects/plain-language-rewrite-desk/solution/main.ts

| 设置项 | 默认值 | 说明 |
|---|---|---|
| 标签参数 | v0.2.0 | 发布版本标题 |
| 结束修订参数 | HEAD | 含端点的提交区间终点 |
| 单次发布最大提交数 | 1000 | 超出即报预算超限错误 |
| 收件箱 `--model` | local-model | 仅用于可选模型提供方 |
| 单封邮件体积上限 | 1 MB | 单个 `.eml` 文件限制 |
| 反馈输入体积上限 | 2 MB | 最多 10000 条记录 |
| 模型归纳反馈样本数 | 50 | `--suggest` 采样记录数 |
| 长词判定长度 | 8 | 超过 8 个字母计为长词 |

## 常见报错与修复
type: troubleshooting
from: projects/inbox-triage-desk/solution/main.py, projects/inbox-triage-desk/README.md, projects/meeting-notes-to-actions/solution/cli.py, projects/meeting-notes-to-actions/API.md, projects/plain-language-rewrite-desk/solution/main.ts, projects/feedback-theme-board/solution/main.ts, projects/changelog-writer-from-git/solution, projects/changelog-writer-from-git/README.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| `"Conflicting duplicate Message-ID"` | 两个邮件文件共用同一 ID | 仅保留该邮件的一份副本 |
| 分类结果为 `uncertain` | 规则互相冲突或无一命中 | 调整 `--rules` 中的短语规则 |
| 正文状态为 `no-plain-body` | 纯 HTML 格式邮件 | 转交人工直接审阅 |
| `"unknown or stale action ids"` | 源笔记行内容已发生变动 | 重新生成收件箱并再次审阅 |
| `"cannot approve missing owner or due date"` | 负责人或日期仍为 `"?"` | 在源笔记中补全缺失字段 |
| `"Resolve factual issues before accepting"` | 数字或受保护专有名词被改动 | 先修正改写建议中的事实偏差 |
| `"Provide 1 to 30 themes"` | 主题列表为空或超出 30 个 | 将主题数量保持在 1 至 30 之间 |
| `"changelog: budget exceeded"` | 提交区间超过 1000 个提交 | 缩小 `--from` 与 `--to` 范围 |

## 代码中的核心规则
type: concepts
from: projects/inbox-triage-desk/solution/main.py, projects/plain-language-rewrite-desk/solution/main.ts, projects/feedback-theme-board/solution/main.ts, projects/changelog-writer-from-git/solution

- **分诊优先级**: action 为 0，uncertain 为 1，information 为 2。
- **行动请求短语**: 匹配 `please`、`can you`、`could you`、`confirm`。
- **简化改写规则**: `"in order to"` 改为 `"to"`，`"utilize"` 改为 `"use"`，`"prior to"` 改为 `"before"`。
- **去重键**: 相同来源且 NFKC 小写归一化文本相同只计一次。
- **主题排序**: 按不同来源数量降序排列，相同时按 `id` 升序。
- **变更分组**: 依次为 Breaking changes、Features、Fixes、Other。
- **破坏性变更**: 提交含 `BREAKING CHANGE:` 页脚或在类型后带 `!`。
- **回退提交**: 识别 `"This reverts commit"` 后附 40 位十六进制哈希。

## 常见问答
type: qa
from: projects/inbox-triage-desk/README.md, projects/meeting-notes-to-actions/API.md, projects/plain-language-rewrite-desk/README.md, projects/feedback-theme-board/README.md, projects/changelog-writer-from-git/README.md

- **收件箱工作台会自动发送邮件吗？** 不会，它从不连接任何真实邮箱服务器。
- **会议纪要里什么内容会保留为未分配？** 不符合上述两种固定语法的口头建议。
- **改写检查能证明事实无误吗？** 不能，它们只是词法护栏，仍需作者核对语义。
- **主题来源计数能衡量真实市场需求吗？** 不能，标签统计不代表已核实的真实用户或市场规模。
- **变更日志支持哪种提交哈希？** 目前支持 SHA-1 提交 ID；SHA-256 仓库需另行扩展。

## 实践提示
type: tips
from: projects/inbox-triage-desk/README.md, projects/meeting-notes-to-actions/README.md, projects/feedback-theme-board/README.md, projects/changelog-writer-from-git/README.md

- 执行导出前，先写下你期望得到的结果清单。
- 把原始输入与输出产物并排保存，方便他人复现验证。
- 集成自动化前，先人工核对 JSON 回执并用一条新输入实测。
- 远程模型提供方必须使用 HTTPS；仅回环本地地址允许 HTTP。
- 读完核心阶段源码后再研读 `integration.go`。
