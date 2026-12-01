# Evidence: cheatsheets/delegation-feedback.md

缩写: L44 = phases/14-agent-engineering/44-plan-from-evidence, L45 = phases/14-agent-engineering/45-delegate-with-isolation, L46 = phases/14-agent-engineering/46-turn-feedback-into-system, L54 = phases/14-agent-engineering/54-build-the-feedback-ratchet, WH = projects/workflow-hooks. d = docs/en.md, c = code/main.py.

## 规划、委派与集成 (architecture, 7 nodes, 7 edges)
- 已批准计划: L45/d:53. 按依赖划分波次: L44/d:89, L45/d:14
- API 工作单元独占路径: L45/d:53. 排他性路径: L45/d:36
- 文档工作单元独占路径: L45/d:54. 排他性路径: L45/d:36
- API 单元证明与交接: L45/d:55
- 文档单元证明与交接: L45/d:56
- 只读集成评审: L45/d:57
- 全量验证门禁: L45/d:59. 跨单元联合门禁: L45/d:69

## 棘轮闭环 (flow, 6 steps)
1. 观测具体信号: L54/d:24
2. 关联至结果、约束或假设: L54/d:25
3. 找出拥有根因的最早系统层: L54/d:26
4. 单一负责人的有界改动: L54/d:27, 58
5. 验证复发概率降低: L54/d:28
6. 复盘控制是否保留、修订或退役: L54/d:29, 155

## 每个工作项的五项承诺 (concepts, 7)
- Identifier: L44/d:31
- Change: L44/d:32
- Evidence: L44/d:33
- Dependencies: L44/d:34
- Proof: L44/d:35
- Wave，所有依赖已完成的就绪项: L44/c:56-60, L44/d:49
- 契约先行，实现与文档等待契约落定: L44/d:39, 49, 98

## 委派并行与保持串行的取舍 (comparison, 4 rows)
- 涉及文件: 不相交文件与契约 vs 同一批文件: L45/d:22, 26
- 关键决策: 独立未知数 vs 同一未决决策: L45/d:21, 26
- 运行环境: 独立 worktree 或沙箱: L45/d:45. 同一可变环境: L45/d:26
- 实验案例: api 与 docs 单元路径不相交: L45/c:74-75. docs 单元占用 app/ 导致计划阻塞: L45/d:92

## 三层隔离机制 (concepts, 5)
- Filesystem: L45/d:45
- Ownership: L45/d:46
- State: L45/d:47
- 两个干净的 worktree 仍可能产出冲突设计: L45/d:49
- 集成者核验证明输出、按依赖合入并跑全量门禁: L45/d:67-69

## 将反馈信号路由到对应系统层 (concepts, 8)
- 结果错误、回归、误报路由至评测或测试: L46/d:29, L54/d:35
- 上下文缺失、重复劳动、过时事实路由至上下文来源: L54/d:36
- 越界或不安全动作路由至作用域或权限策略: L46/d:30, L54/d:37
- 超时、重试风暴路由至运行时控制: L54/d:38
- 重复初始化或命令失误路由至自动化或工具: L46/d:31
- 输出格式错误路由至规范示例加校验器: L46/d:32
- 产品分歧路由至人工决策记录或梳理后待办: L46/d:34, L54/d:39
- priority = severity * frequency，severity 为 1 至 5: L54/c:48-51

## 课程核心函数 (task-table, 8)
- validate(items): L44/c:22
- execution_waves(items): L44/c:46
- plan_document(items) ready 或 blocked: L44/c:67-70
- paths_overlap(left, right) 父路径检查: L45/c:22-25
- delegation_plan(units): L45/c:57
- promote(correction): L46/c:62
- ratchet(corrections) 按指纹去重: L46/c:85-92
- backlog(signals) 按优先级排序: L54/c:77-79

## Workflow Hooks 命令行接口 (command-table, 8)
- project_test.py --init: WH/README.md:14
- --stage --path: WH/README.md:15
- --all --solution --strict: WH/README.md:41
- cli.ts capture store corrections.jsonl: WH/README.md:30, WH/solution/cli.ts:24-48
- cli.ts inspect，含 approval_digest: WH/README.md:31, WH/solution/cli.ts:61-64
- 使用当前精确摘要执行 approve: WH/solution/cli.ts:49-53, WH/stages/03-policy/docs/en.md:17
- emit additional_context: WH/solution/cli.ts:54-60
- retire 停止输出并保留证据: WH/solution/cli.ts:49-53, WH/stages/03-policy/docs/en.md:17

## 代码中的规则生命周期 (annotated-code, 9 lines)
- ingest 规范化 scope，折叠规则空白: WH/solution/main.ts:31-46
- consolidate 按 scope 与规则文本分组: WH/solution/main.ts:47-59
- sessions 去重计数: WH/solution/main.ts:80, WH/stages/02-consolidate/docs/en.md:5
- transition approve，minimumSessions = 2: WH/solution/main.ts:84-94
- 已退役规则不可批准: WH/solution/main.ts:90-91
- hook 匹配 scope 或 global 的已批准规则: WH/solution/main.ts:96-108
- ruleDigest 计算 scope、text、evidence 的 sha256: WH/solution/cli.ts:6-15
- save 先写临时文件再 fs.rename: WH/solution/main.ts:115-123
- load 遇到 ENOENT 返回 []: WH/solution/main.ts:144

## 默认值与限制 (defaults, 8)
- minimumSessions 2: WH/solution/main.ts:87
- c.rule.length 500，"too large": WH/solution/main.ts:37-38
- c.source.length 2000，"too large": WH/solution/main.ts:37-38
- store version 1，"invalid store": WH/solution/main.ts:119, 131-132
- mode 0o600: WH/solution/main.ts:121
- recurrence < 1 跳过: L46/c:88-89
- 指纹取 hexdigest()[:12]: L46/c:72
- severity range(1, 6)，frequency 为正: L54/c:48

## 报错与处理方式 (troubleshooting, 8)
- has no repository evidence: L44/c:31
- has no proof command: L44/c:33
- dependency cycle among: L44/c:59. 隐藏产品分歧: L44/d:113
- overlap at 与 conflicts: L45/c:28-35. 文档单元占用 app/: L45/d:92
- insufficient independent sessions: WH/solution/main.ts:92-93
- exact current rule digest required: WH/solution/cli.ts:51, 新增来源会改变摘要: WH/stages/03-policy/docs/en.md:17
- credential-like content: WH/solution/main.ts:39-40, 采集前脱敏: WH/stages/01-corrections/docs/en.md:5
- conflicting correction id: WH/solution/main.ts:53-55, WH/stages/02-consolidate/docs/en.md:27

## 常见问答 (qa, 5)
- 证据必须能够改变计划: L44/d:53, 60
- 集成者大幅重写意味着任务拆解有误: L45/d:73
- 重复钩子触发不构成独立证据: WH/stages/02-consolidate/docs/en.md:5, 17
- 仅在复现频次或后果充分时晋升规则: L46/d:67
- 人类拥有公开行为决定权，智能体负责有界工作: L45/d:77

## 实用建议 (tips, 5)
- 区分根因与症状，"The agent edited README": L46/d:71
- 聚焦测试强于文字叮嘱: L46/d:36
- 明确负责人、验证方式与退役条件: L54/d:58-63
- 退役需凭证据而非年代久远: L54/d:76
- 保留 API_KEY 原始大小写: WH/README.md:5
