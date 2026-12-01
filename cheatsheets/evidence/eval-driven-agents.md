# Evidence: cheatsheets/eval-driven-agents.md

缩写: L30 = phases/14-agent-engineering/30-eval-driven-agent-development, L38 = phases/14-agent-engineering/38-verification-gates, L39 = phases/14-agent-engineering/39-reviewer-agent, PRT = projects/prompt-regression-tester, RJ = projects/report-judge. d = docs/en.md, c = code/main.py.

## 从构建到签核 (architecture, 7 nodes, 6 edges)
- 构建智能体编写变更补丁: L39/d:19, 27
- 交付产物含补丁、范围、规则、反馈: L38/d:31-34
- 验证门控为确定性且不用 LLM 裁判: L38/d:31, 55-57
- verification_report.json 记录 passed 为 true 或 false: L38/d:35-36
- 拒绝完成并交由人工（否分支）: L38/d:38
- 是分支进入只读按细则评分的审阅智能体: L38/d:37, L39/d:3, L39/d:29
- 人工签核审阅 review_report.json: L39/d:30-31

## 三层评测体系 (comparison, 4 rows)
- 示例 SWE-bench Verified、GAIA、BFCL V4: L30/d:25. LLM 裁判、执行验证、轨迹评分: L30/d:28-30. 会话回放与护栏告警: L30/d:33-34
- 用途跨模型对比: L30/d:25. 产品形态: L30/d:27. 生产行为: L30/d:32
- 度量通用能力与产品正确补丁: L30/d:19. 单步成本与延迟: L30/d:35
- 注意事项污染 32.67% 泄露: L30/d:25. 裁判也会幻觉: L30/d:85. 每次生产故障转新用例: L30/d:116

## 评估器-优化器循环 (flow, 5 steps)
1. case.proposer(feedback): L30/c:37
2. case.judge(candidate) 返回 ok 与 reason: L30/c:38, 19
3. reason 成为下一轮 feedback 并迭代: L30/c:41, L30/d:43
4. 超过 max_rounds 后失败: L30/c:42-43
5. 当退化超过 regression_threshold 时 ci_gate 阻断: L30/c:46-54

## 运行课程与实践项目 (command-table, 8 rows)
- python3 code/main.py: L30/d:105, L38/d:83, L39/d:76. 第 38 与 39 课输出 JSON 报告: L38/c:238-243, L39/c:128-135
- VERIFY_DEMO_MODE=1 与 --strict: L38/c:33, 40, 202
- --floor: L38/c:203
- project_test.py --init learning-artifacts/<project>: PRT/README.md:14, RJ/README.md:14
- --stage <n> --path: PRT/README.md:15, RJ/README.md:15
- --all --solution --strict: PRT/README.md:40, RJ/README.md:40
- cli.py cases baseline candidate --out --markdown 与 --allow-configuration-change: PRT/README.md:30, PRT/solution/cli.py:66
- cli.py claims --out --html 与 --research-payload: RJ/README.md:30, RJ/solution/cli.py:96

## 单任务门控示例 (annotated-code, 11 lines)
- Artifacts T-001 字段含 accept、feedback、scope_report、rule_report、coverage_report、head_commit: L38/c:206-216
- 验收命令零退出即完成: L38/d:131
- verify(art, strict=..., coverage_floor=...) 默认下限 0.80: L38/c:143-147, 237, L38/c:26
- 存在 block 项时 passed 为 False: L38/c:158-161, L38/d:53
- record_override(task_id, finding_code, reason, user_id, head_commit): L38/c:174-176
- HMAC 校验 verify_signature(entry): L38/c:194-197, 171

## 审阅智能体评分细则 (concepts, 8)
- 问题契合度: L39/d:40
- 范围纪律: L39/d:41
- 前提假设: L39/d:42
- 验证质量: L39/d:43
- 交接就绪度: L39/d:44
- 每项 0 到 2 分，满分 10 分: L39/d:36, 46
- 7 分及以上为 pass，否则 soft_fail: L39/c:97-100
- 低于 5 分或任一项为 0 则 hard_fail: L39/c:94-96, L39/d:123

## 默认值与数值 (defaults, 8)
- max_rounds 3: L30/c:20
- regression_threshold 0.05: L30/c:47, 52
- COVERAGE_FLOOR_DEFAULT 0.80: L38/c:26, 128-130
- COVERAGE_REGRESSION_DELTA 0.01: L38/c:27, 132-136
- release_gate min_pass 1.0，范围 [0,1]: PRT/solution/main.py:84, 90
- release_gate max_regressions 0，整数: PRT/solution/main.py:84, 91-92
- judge_claim threshold 0.8: RJ/solution/support.py:38, 49
- compare samples 2000，seed=7: RJ/solution/compare.py:11

## 提示词回归测试器 (task-table, 8)
- validate_cases(cases) 唯一 ID: PRT/solution/main.py:5-14
- 检查类型 contains、excludes、json: PRT/solution/main.py:23
- score_response(response, checks): PRT/solution/main.py:34
- compare(cases, baseline, candidate): PRT/solution/main.py:61
- 状态 stable_pass、regressed、improved: PRT/solution/main.py:68-74, PRT/stages/03-pair-revisions/docs/en.md:5
- release_gate(report) 放行或阻断: PRT/solution/main.py:84, 99
- case_sha256 对照 case_digest(cases): PRT/solution/cli.py:8, 15
- load_run(raw, cases): PRT/solution/cli.py:14

## 报告裁决器 (task-table, 8)
- parse_claims(text) 按句拆分: RJ/solution/claims.py:11, 16
- support(claim, source): RJ/solution/support.py:11
- judge_claim(claim, evidence): RJ/solution/support.py:38
- 零分原因 negation、number、uncited: RJ/solution/support.py:19, 23, 42
- score_report(text, evidence) 精确率、召回率、覆盖率: RJ/solution/metrics.py:7, 31-33
- 权重 precision 0.5、recall 0.25: RJ/solution/metrics.py:23
- 状态 no_evidence、needs_review: RJ/solution/metrics.py:36-38
- compare(baseline, candidate) 配对自助法: RJ/solution/compare.py:11-21

## 故障排查 (troubleshooting, 8)
- 缺少基线，保存基线记录: L30/d:84
- LLM 裁判缺少依据，接入外部工具验证: L30/d:85
- 评测过拟合，轮换用例: L30/d:86
- 评测波动，固定种子与快照状态: L30/d:87
- refused to start，未设 VERIFY_OVERRIDE_SECRET，用 VERIFY_DEMO_MODE=1: L38/c:32-33, 47-49
- recording does not match cases，修改测试任务后重新录制: PRT/solution/cli.py:15-16, PRT/README.md:50
- model/settings changed; explicitly allow this experiment 与标志位: PRT/solution/cli.py:40-42, PRT/solution/cli.py:66
- order_requires_review 拒绝对等改写，需人工复核: RJ/stages/02-support/docs/en.md:24, 30, 35

## 常见问题 (qa, 5)
- 门控是确定性的，对同产物给出同结果: L38/d:57
- 仅人工可豁免，须附 override_reason 与 overridden_by: L38/d:65
- 职责分离：独立提示词、输入与无写权限: L39/d:50
- 按用例配对对比，均值会掩盖退化: PRT/stages/03-pair-revisions/docs/en.md:5
- 召回率与覆盖率需要真值标签: RJ/stages/03-metrics/docs/en.md:24

## 实用技巧 (tips, 6)
- 评测与代码同行并在每次 PR 运行 CI: L30/d:49-50
- 每条护栏与规则均对应一条用例: L30/d:52-53
- 报告写入 outputs/verification/<task_id>.json: L38/d:61
- --strict 按分支启用，不作全局默认: L38/d:100
- 每次改提示词后运行 10-20 任务校准集: L39/d:91
- 一致率低于 80% 先修改评分细则: L39/d:91

## 门控发现码 (concepts, 5)
- acceptance.missing 阻断: L38/c:87
- acceptance.failed 阻断: L38/c:93-94
- feedback.null_exit 阻断: L38/c:91
- scope.forbidden 阻断，scope.off_scope 警告: L38/c:102, 105
- coverage.below_floor 阻断: L38/c:129. coverage.missing 警告: L38/c:123
