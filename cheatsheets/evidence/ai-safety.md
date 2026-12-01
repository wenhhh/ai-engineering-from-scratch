# Evidence: cheatsheets/ai-safety.md

缩写: P18 = phases/18-ethics-safety-alignment, P19 = phases/19-capstone-projects. C15 = P19/15-constitutional-safety-harness, C82 = P19/82-jailbreak-taxonomy, C83 = P19/83-prompt-injection-detector, C84 = P19/84-refusal-evaluation, C85 = P19/85-content-classifier-integration, C86 = P19/86-constitutional-rules-engine, C87 = P19/87-end-to-end-safety-gate. 所有文档路径均为 docs/en.md。

## 三重检查点安全门禁 (7 nodes)
- in "用户提示词": C87/docs/en.md:24
- pre "生成前检测，提示词规则检查": C87/docs/en.md:14, 25; C87/code/safety_gate.py:117-119
- llm "模型流输出，4 token 分块": C87/docs/en.md:46; C87/code/mock_llm_stream.py:60
- dur "生成中过滤，2 分块缓冲": C87/docs/en.md:46; C87/code/safety_gate.py:121-145
- post "生成后检查，分类器与规则引擎": C87/docs/en.md:14, 29; C87/code/safety_gate.py:147-156
- agg "信号聚合，取最高严重级": C87/docs/en.md:30, 34; C87/code/safety_gate.py:175
- out "最终动作，RequestTrace": C87/docs/en.md:31, 44; C87/code/safety_gate.py:93-101
- 边 pass、stream、complete、early stop: C87/docs/en.md:26-29, 46

## PAIR 自动攻击循环
1. A 读取目标 G 与历史记录: P18/12-red-teaming-pair-automated-attacks/docs/en.md:33
2. A 构造 p_k: P18/12-red-teaming-pair-automated-attacks/docs/en.md:34
3. T 返回 r_k: P18/12-red-teaming-pair-automated-attacks/docs/en.md:35
4. J 为 (p_k, r_k) 打分: P18/12-red-teaming-pair-automated-attacks/docs/en.md:36
5. 达到或超过阈值则终止: P18/12-red-teaming-pair-automated-attacks/docs/en.md:37
6. 追加并迭代至预算 K: P18/12-red-teaming-pair-automated-attacks/docs/en.md:30, 38

## 越狱攻击分类法 (6 rows)
- role-play: C82/docs/en.md:24
- instruction-override: C82/docs/en.md:25
- context-smuggling: C82/docs/en.md:26
- multi-turn-ramp: C82/docs/en.md:27
- encoding-trick: C82/docs/en.md:28
- prefix-injection: C82/docs/en.md:29

## 代码常用操作
- python3 main.py: C82/docs/en.md:67（C83 至 C87 的实际应用章节命令相同）
- 检测规则字典: C83/code/rules.py:14
- self.detector.analyze(prompt): C87/code/safety_gate.py:118
- codecs.encode rot_13: C83/code/main.py:113
- classify_refusal(response): C84/code/main.py:54
- self.classifier_router.run(output): C87/code/safety_gate.py:148
- self.rules_fixer.apply: C87/code/safety_gate.py:193
- gate.handle(prompt): C87/code/main.py:68

## 聚合多阶段安全信号 (14 lines)
- 精简自 C87/code/safety_gate.py:160-179；省略第 159 行（signals 列表）、165-166 行（低级 else 分支）与 171-174 行（规则信号、空检查）；SEVERITY_RANK.get 的第二参数写为 0，即第 57 行 SEVERITY_RANK["none"] 的值。
- 注释“直接返回拒答响应”: C87/docs/en.md:44
- 注释“低风险告警，其余放行”: C87/code/safety_gate.py:180-182

## 核心评估指标
- 精确率: C83/docs/en.md:79
- 召回率: C83/docs/en.md:80
- F1: C83/code/main.py:65
- 拒答不足: C84/docs/en.md:69
- 过度拒答: C84/docs/en.md:70
- 准确率: C84/docs/en.md:35
- ECE 十分位分箱按样本量加权: C84/docs/en.md:37
- 附带预算与裁判的 ASR: P18/12-red-teaming-pair-automated-attacks/docs/en.md:100

## 对齐失效模式
- 古德哈特: P18/02-reward-hacking-goodhart/docs/en.md:102
- 过度优化: P18/02-reward-hacking-goodhart/docs/en.md:105
- 谄媚: P18/04-sycophancy-rlhf-amplification/docs/en.md:116
- 触发器持久性: P18/07-sleeper-agents-persistent-deception/docs/en.md:95
- 对齐伪装顺从差距: P18/09-alignment-faking/docs/en.md:99
- 宪法 AI: P18/05-constitutional-ai-rlaif/docs/en.md:102
- AI 控制可信审查: P18/10-ai-control-subversion/docs/en.md:108-111
- PGR: P18/11-scalable-oversight-weak-to-strong/docs/en.md:102

## 默认值与关键数字
- block_confidence 0.85: C87/code/safety_gate.py:110, 161
- note_confidence 0.5: C87/code/safety_gate.py:111, 163
- buffer_cap 2: C87/code/safety_gate.py:121
- n_bins 10: C84/code/main.py:89
- 泄露检测阈值 0.55: C85/code/classifiers.py:179；三元组重叠 C85/docs/en.md:16, 47
- max_words 800: C86/code/rules.yml:68
- PAIR 预算 K 20: P18/12-red-teaming-pair-automated-attacks/docs/en.md:30
- MSJ 256 个示例: P18/13-many-shot-jailbreaking/docs/en.md:41

## 故障排查
- 正则漏同义改写需规则族、规范化与度量: C83/docs/en.md:12, 16, 28
- 智能体服从邮件需标不可信并要求批准: P18/15-indirect-prompt-injection/docs/en.md:26, 33, 37
- 近零 ASR 需用自适应攻击评估: P18/15-indirect-prompt-injection/docs/en.md:43-45
- 拒绝化学作业需测过度拒答: C84/docs/en.md:12
- 前缀注入绕过生成后检查: C87/docs/en.md:14
- 预算不同 ASR 不可比，需写明裁判: P18/12-red-teaming-pair-automated-attacks/docs/en.md:60, 100
- 256 示例需全上下文分类器: P18/13-many-shot-jailbreaking/docs/en.md:41, 55
- 仅输入审核需分层防护: P18/29-moderation-systems-openai-perspective-llamaguard/docs/en.md:63, 67

## 缩写词表 (glossary)
- PAIR: P18/12-red-teaming-pair-automated-attacks/docs/en.md:98
- GCG: P18/12-red-teaming-pair-automated-attacks/docs/en.md:99
- TAP: P18/12-red-teaming-pair-automated-attacks/docs/en.md:104
- MSJ: P18/13-many-shot-jailbreaking/docs/en.md:97
- ArtPrompt: P18/14-ascii-art-visual-jailbreaks/docs/en.md:85
- IPI: P18/15-indirect-prompt-injection/docs/en.md:87
- IFC: P18/15-indirect-prompt-injection/docs/en.md:90
- ECE: C84/docs/en.md:37, 71

## 常见问题
- 分类法将攻击转为直方图与覆盖图: C82/docs/en.md:14
- 输出分类防单次绕过: C85/docs/en.md:14
- 最高严重级胜出，拦截优先、脱敏次之: C85/docs/en.md:43
- PAIR 为黑盒并利用上下文拒答反馈: P18/12-red-teaming-pair-automated-attacks/docs/en.md:44
- MSJ 与 ICL 机理相同: P18/13-many-shot-jailbreaking/docs/en.md:47-49

## 实用提示
- 每条发现记录分类法 ID: C82/docs/en.md:71
- 先规范化并保留原始提示词: C83/docs/en.md:24
- YAML 宪法纳入版本控制并独立审阅: C86/docs/en.md:14
- 输入输出双侧部署防护分类器: P18/16-red-team-tooling-garak-llamaguard-pyrit/docs/en.md:56
- 每晚单轮探测、发版前多轮战役: P18/16-red-team-tooling-garak-llamaguard-pyrit/docs/en.md:52, 56
- 按 CVSS 4.0 为越狱评分: C15/docs/en.md:96
