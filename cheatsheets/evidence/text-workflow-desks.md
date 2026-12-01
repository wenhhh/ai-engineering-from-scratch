# Evidence: cheatsheets/text-workflow-desks.md

缩写: IT = projects/inbox-triage-desk, MN = projects/meeting-notes-to-actions, PL = projects/plain-language-rewrite-desk, FB = projects/feedback-theme-board, CW = projects/changelog-writer-from-git. s = solution.

## 各审批台的输入与产物 (concepts, 6)
- 收件箱：输入 .eml，输出 HTML 工作台、triage.json 与未发送 .eml 草稿: IT/README.md:5
- 会议纪要：notes.txt 转为 actions.json、actions.html、approved.csv: MN/README.md:33
- 通俗改写：已接受 Markdown、HTML 对比与 revision-decisions.json: PL/README.md:5, 示例输入 PL/README.md:13
- 反馈看板：证据看板、JSON 摘要与 Markdown 草稿: FB/README.md:3-5, FB/README.md:13
- 变更日志：Git 区间生成 release.md 与 release.json: CW/README.md:3, 33
- 运行时版本 Python 3.10、Node 22.18、Go 1.22: IT/README.md:9, MN/README.md:5, PL/README.md:9, CW/README.md:9

## 运行各个工作台 (command-table, 7)
- --init 创建工作区，第 1 阶段失败: IT/README.md:18, 23, PL/README.md:21, 26
- --all --solution --strict 校验: IT/README.md:20, MN/README.md:31
- python3 main.py --input ./fixtures --out ./inbox-output: IT/README.md:29
- cli.py samples/notes.txt --today 2026-09-29 ...: MN/README.md:33, 三条建议零批准 MN/README.md:38
- node cli.ts sample.json output 生成 output/report.html: PL/README.md:13, 16
- node cli.ts sample.jsonl themes.json output: FB/README.md:13
- go run . 双提交示例夹具: CW/README.md:30, 33

## 收件箱工作台流水线 (architecture, 7 nodes)
- .eml 目录，单封 1 MB 上限: IT/s/main.py:17, 22-23
- parse_message 提取纯文本正文与 Message-ID: IT/s/main.py:21, 28-41
- group_threads 按 References 与 In-Reply-To 分组: IT/s/main.py:42-45, 56-82
- triage 基于短语规则与证据: IT/s/main.py:86-135
- build_draft 生成带 X-Unsent 草稿: IT/s/main.py:138, 168
- index.html 按优先级排序: IT/s/main.py:289-290, 311
- triage.json 记录线程与条目: IT/s/main.py:292-298

## 会议纪要审阅闭环 (flow, 7)
1. 带行号解析 ACTION 行: MN/s/main.py:10-18
2. NAME will TASK by YYYY-MM-DD 建议: MN/s/cli.py:14-31, MN/API.md:7
3. "?" 标记 needs_owner 与 needs_date: MN/s/main.py:42-45
4. 大小写折叠去重并合并行号: MN/s/main.py:57-61
5. id 取 sha256 hexdigest()[:16]: MN/s/cli.py:40-45
6. 待定/批准/拒绝裁决与 decisions.json: MN/API.md:5, MN/README.md:38
7. --decisions 仅导出已批准完整项: MN/README.md:38

## 从 Git 区间生成变更日志 (annotated-code, 5 lines)
- 切换到 solution 目录: CW/README.md:29
- --repo PATH --from REV --to REV 参数: CW/README.md:33, 默认 HEAD CW/s/main.go:15
- --input FILE 接收 NUL 分隔导出: CW/README.md:33, CW/s/main.go:16
- git log --format=%H%x00%s%x00%b%x00 FROM..TO 格式: CW/README.md:33
- --output release.md --receipt release.json: CW/README.md:33

## 项目核心函数 (task-table, 8)
- triage(message, rules): IT/s/main.py:86
- build_draft(message: dict, decision: dict): IT/s/main.py:138
- publish(actions, today): MN/API.md:15
- measures(text:string): PL/README.md:37
- exportRevisions(comparisons,value?): PL/README.md:38
- findEvidence(row: Feedback, phrase: string): FB/s/main.ts:39
- buildBoard(rows: Feedback[], themes: Theme[]): FB/s/main.ts:51
- Release(label string, commits []Commit, max int): CW/s/stage4.go:9

## 基线规则与可选模型对比 (comparison, 5 rows)
- 基线方案: IT/README.md:47, MN/API.md:7, PL/README.md:48, FB/README.md:45
- 模型选项: IT/README.md:49, PL/README.md:48, FB/s/cli.ts:41, 47
- 模型输出: IT/README.md:49, PL/README.md:48, FB/s/cli.ts:49
- 审阅门禁: IT/README.md:49, MN/README.md:3, PL/README.md:48, FB/README.md:45
- 严禁越权行为: IT/README.md:47, MN/API.md:7, PL/README.md:48, FB/README.md:45

## 默认值与上限限制 (defaults, 8)
- 标签默认 v0.2.0: CW/s/main.go:17
- 结束版本默认 HEAD: CW/s/main.go:15
- 1000 提交上限与 budget exceeded: CW/s/main.go:42, CW/s/stage4.go:13-14, CW/s/types.go:6
- --model 默认 local-model: IT/s/main.py:327
- 单封邮件上限 1 MB: IT/s/main.py:17, 23
- 2 MB 与最多 10000 条反馈: FB/s/main.ts:10, 20
- --suggest 采样 50 条: FB/s/cli.ts:10
- longWords 判定 x.length > 8: PL/s/main.ts:99

## 常见报错与修复 (troubleshooting, 8)
- Conflicting duplicate Message-ID 冲突: IT/s/main.py:59-61
- 规则冲突或无匹配致 uncertain，改 --rules: IT/s/main.py:116-126, 325
- no-plain-body 纯 HTML 交人工审阅: IT/s/main.py:52, IT/README.md:5
- unknown or stale action ids 需重生成: MN/s/cli.py:47-49, MN/API.md:5
- cannot approve missing owner or due date: MN/s/cli.py:54-55
- Resolve factual issues before accepting 校验: PL/s/main.ts:167-168, PL/s/main.ts:119-130
- Provide 1 to 30 themes 校验: FB/s/main.ts:26
- changelog: 前缀与 budget exceeded: CW/s/main.go:57, CW/s/types.go:6, 区间参数 CW/README.md:33

## 代码中的核心规则 (concepts, 8)
- 优先级 action 0、uncertain 1、information 2: IT/s/main.py:130
- 行动请求短语列表: IT/s/main.py:91
- 简化改写 in order to、utilize、prior to: PL/s/main.ts:66-69
- 去重键来源加 NFKC 小写文本: FB/s/main.ts:58-59
- 主题按 distinctSources 后接 id 排序: FB/s/main.ts:72
- 变更分组 Breaking changes、Features、Fixes、Other: CW/s/stage4.go:22, CW/s/stage3.go:12-19
- BREAKING CHANGE: 页脚或 ! 标记: CW/s/integration.go:52, CW/s/stage2.go:9, 21
- This reverts commit 配 40 位十六进制: CW/s/integration.go:63

## 常见问答 (qa, 5)
- 从不连接邮箱或代发邮件: IT/README.md:47
- 非结构化建议保持未分配: MN/API.md:7
- 仅作词法护栏，作者审阅语义: PL/README.md:48
- 标签数不代表已核实用户或市场规模: FB/README.md:45
- 支持 SHA-1，SHA-256 需扩展: CW/README.md:33

## 实践提示 (tips, 5)
- 导出前先写下预期结果: IT/README.md:55
- 输入与输出并排留存: MN/README.md:40
- 检查 JSON 回执并用新输入试跑: FB/README.md:47
- 远程用 HTTPS，回环用 HTTP: IT/README.md:49
- 核心阶段后阅读 integration.go: CW/README.md:35
