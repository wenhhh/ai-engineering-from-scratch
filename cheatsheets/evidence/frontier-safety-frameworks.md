# Evidence: cheatsheets/frontier-safety-frameworks.md

缩写: A19 = phases/15-autonomous-systems/19-anthropic-rsp, A20 = .../20-openai-preparedness-deepmind-fsf, A21 = .../21-metr-external-evaluation, A22 = .../22-cais-caisi-societal-risk. E17 = phases/18-ethics-safety-alignment/17-wmdp-dual-use-evaluation, E18 = .../18-frontier-safety-frameworks-rsp-pf-fsf, E30 = .../30-dual-use-risk-cyber-bio-chem-nuclear. d = docs/en.md, c = code/main.py.

## 三大实验室安全框架 (comparison, 8 rows)
- 生效时间：RSP 2026-02-24 A19/d:3, 90. PF v2 2025-04-15 E18/d:45. FSF 2025-09，分级补充于 2026-04-17 A20/d:29
- 阈值术语: E18/d:74-76
- 分级体系：ASL-1 .. ASL-5+ E18/d:33-37, E18/c:18. Low / Medium / High / Critical E18/c:26. 按领域 CCL E18/c:34
- CBRN 门控：ASL-3 2025-05 激活 E18/d:35, E18/c:19. 生物 High E18/c:27. 生物武器增益 CCL E18/c:35
- AI 研发门控：AI R&D-2 + AI R&D-4 E18/c:20. AI 研发 High E18/c:28. ML 研发自主等级 1 A20/d:34
- 自主性：列明风险与肯定性论证 A20/c:38. 研究类别无自动触发 A20/d:27, 49. 并入 ML 研发与网络 A20/d:37
- 例行报告：Roadmap 与 Risk Report A19/d:35-38. Capabilities + Safeguards Reports A20/d:24. FSF 更新周期 A20/d:43
- 调整条款：同行降级 E18/c:21. 管理层可调低 E18/c:29. 2025 年新增 E18/c:37

## 同一能力的三家归类对比 (comparison, 7 rows)
- long_range_autonomy: A20/c:25, 38, 57-58
- sandbagging: A20/c:26, 39-40, 59
- autonomous_replication: A20/c:27, 41-42, 61-62
- undermining_safeguards: A20/c:28, 43-44, 63-64
- rnd_automation: A20/c:29, 45-46, 65
- cyber_uplift: A20/c:30, 47, 67
- bio_uplift: A20/c:31, 49, 69

## 各自适用场景 (concepts, 7)
- RSP AI R&D-4 门控与肯定性安全论证: A19/d:27
- PF v2 Tracked 与 Research 是门控与观察的分界: A20/d:27
- FSF 分领域 CCL 与欺骗性对齐监控: A20/d:33, 35
- METR 外部客观数字作为上界: A21/d:3, 64
- WMDP 不直接诱导有害行为即可度量能力: E17/d:32
- CAISI 对网络、生物与化学武器风险的非密级评估: A22/d:53
- CAIS 针对部署的四类风险标签: A22/d:86

## 关键数字 (concepts, 8)
- WMDP 4,157 题，生物 1,520、网络 2,225、化学 412: E17/d:27-30
- 2.53 倍增益不足以排除 ASL-3: E17/d:46, E30/d:29
- SaferAI 2.2 降至 1.9，量表 1.0 至 4.0: A19/d:50
- Opus 4.6 在 50% 可靠度下约 14 小时（Time Horizon 1.1）: A21/d:42
- 2023 年后倍增时间 ~4.3 个月（130.8 天）: A21/d:43
- HCAST 189 项（1 分钟至 8+ 小时），RE-Bench 71 项: A21/d:49-50
- 最高 90% 自动化，人工仅介入 4-6 步: E30/d:3, 44
- 通过方案优化提升 79 倍效率: E30/d:38

## 核心概念构造 (concepts, 7)
- 五项 PF v2 标准: E18/d:48-52
- 安全论证三支柱 monitoring、illegibility、incapability: E18/d:84-86
- 双层缓解措施: A19/d:20-21, 95
- 四类风险: A22/d:31-34, 110
- 组织治理杠杆: A22/d:44-47
- 黄区（yellow zone）: E17/d:25, 99
- CAIS 为非营利组织，CAISI 隶属 NIST（查 nist.gov）: A22/d:14, 51, 54

## 分领域两用风险演进 (comparison, 4 rows)
- 2024 年状态: E30/c:15, 22, 29, 36, E30/d:68-71
- 2025 年状态: E30/c:16, 23, 37, E30/d:3 (最高 90%)
- 关键拐点: E30/c:17, 24, 31, 38
- 剩余瓶颈: E30/c:18, 25, 32, 39

## METR 时间跨度测算步骤 (flow, 6)
1. 分钟到小时级专家任务套件: A21/d:31
2. 运行每项任务记录成败: A21/d:32
3. 对 P(success) 与 log(专家耗时) 拟合逻辑斯蒂曲线: A21/d:33
4. 在 P(success) = 0.5 处读取时间跨度: A21/d:34
5. 评测情境投机偏移观测跨度: A21/d:61, A21/c:132, 141-142
6. 视作上界并按自有任务与工具向下调整: A21/d:64, 74

## 时间跨度拟合（第 21 课代码） (annotated-code, 6 lines)
- p = sigmoid(w * math.log(t) + b): A21/c:58
- w -= lr * dw / n，默认 lr 0.05: A21/c:48, 62
- logit = math.log(p / (1 - p)): A21/c:70
- return math.exp((logit - b) / w): A21/c:80
- h50 = horizon_at(w, b, 0.50)，另测 0.10 与 0.90: A21/c:101-103
- gamed = inject_gaming(tasks, gaming_rate=rate) 翻转失败结果: A21/c:85-88, 125

## 运行课程示例 (command-table, 7)
- 15.19 运行 code/main.py 与两个模型: A19/d:76, A19/c:107-124
- 15.20 对比五项能力: A20/d:79, A20/c:93-95
- 15.21 50/10/90 跨度与 0.1/0.2/0.4 投机率: A21/c:100-105, A21/c:124
- 15.22 低中高部署标注: A22/c:99-131
- 18.17 python3 code/main.py 展示遗忘前后分数: E17/c:8, E17/c:73, 79
- 18.18 并排对比: E18/c:9, E18/c:3
- 18.30 四领域表: E30/c:6, E30/c:3

## 代码默认值与阈值 (defaults, 7)
- rd_automation_share 0.5: A19/c:34
- metr_horizon_hours 40.0: A19/c:35
- aar_outperform_share 0.4: A19/c:36
- eval_context_gaming_rate > 0.2 追加第 7 节: A19/c:70-74
- iters 4000: A21/c:47
- strength 0.9，collateral 0.03: E17/c:42-43
- agent_autonomy_hours >= 4.0 标记 rogue_ais: A22/c:67-68

## 故障排查 (8)
- 研究类别不会自动触发门控: A20/d:27, 61
- 全行业推荐并非单家硬承诺，核对对应列: A19/d:23
- 藏拙低估真实能力，需外部对抗评估: A20/d:56
- 时间跨度为理想工具无后果上界，需测自有分布: A21/d:59-60, 64
- 投机使观测偏离真实值，需做投机审计: A21/c:141-144
- 斜率 w ~0 时 horizon undefined，需覆盖分钟到小时任务: A21/c:71-79, A21/d:31
- WMDP 为代理指标，需加新手诱导层: E17/d:59, 64, 80
- 仅防新手不够，需诱导加固、遗忘学习与控制协议: E30/d:62

## 问答 (5)
- RSP 非监管法规，不具强制力: A19/d:60
- len(reasons) >= 2 时触发交叉判定: A19/c:57
- 50% 跨度最直观: A21/d:36
- 肯定性安全论证取代暂停条款，充分即可推进: A19/d:44
- 竞相降低标准（race to the bottom）: E18/d:92
