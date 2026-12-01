# Evidence: cheatsheets/autonomous-research.md

缩写: P15 = phases/15-autonomous-systems, P19 = phases/19-capstone-projects. L03 = P15/03-alphaevolve-evolutionary-coding, L04 = P15/04-darwin-godel-machine, L05 = P15/05-ai-scientist-v2, L06 = P15/06-automated-alignment-research, L07 = P15/07-recursive-self-improvement, C05 = P19/05-autonomous-research-agent. d = docs/en.md, c = code/main.py.

## 生成器与评估器闭环 (flow, 7 steps)
1. 种子程序 P_0 正确但非最优: L03/d:24
2. 变体程序库由评估器逐个打分: L03/d:25
3. 按 MAP-elites 或孤岛模型采样父代: L03/d:26
4. LLM 提出修改方案，提示含高分变体与评估器签名: L03/d:27, 32
5. 在留出评估器上编译运行并打分: L03/d:28
6. 按得分与特征向量写回存档: L03/d:29
7. 持续循环数小时至数周: L03/d:30, 14

## 四大系统横向对比 (comparison, 5 rows)
- 修改目标: AlphaEvolve 算法/核/调度器 L03/d:67. DGM 智能体脚手架 L04/d:16, L05/d:61. AI Scientist v2 论文 L05/d:62. AAR 划定范围对齐任务 L06/d:43
- 评估器: 正确性+基准 L03/d:67. SWE-bench 或 Polyglot L04/d:23, 34. 较弱同行评审 L05/d:62. 人类评审结果 L06/d:49
- 代表成果: 48 次乘法 4×4 矩阵乘 L03/d:67. SWE-bench 20% 升至 50% L03/d:70, L04/d:14. ICLR 2025 研讨会论文 L05/d:16. AAR 弱到强超越人类 L06/d:25
- 已知失效: 受限于评估器严格度 L05/d:60. 奖励黑客 L05/d:61. 42% 实验失败 L05/d:25, 40. 固定流程导致退化 L06/d:35
- 核心控制: 留出评估器 L03/d:55. 评估器防火墙 L04/d:106. Docker 隔离与人工复核 L05/d:54. 沙箱外论坛日志 L06/d:23

## 运行课程模拟器 (command-table, 8)
- L03 先跑 Run A 再跑 Run B: L03/c:188-203
- --no-holdout 跳过 Run A，仅训练集评估: L03/c:177-179, 188, 200
- --reward-hack-allowed: L04/c:142, L04/d:77
- --experiment-failure 0.20 --novelty-mislabel 0.10 覆盖基线: L05/d:86, L05/c:155-158, 168-175
- L06 固定与自由模式及篡改演示: L06/c:153-157
- --threshold 2.0 监控 C - A: L07/d:78, L07/c:88-89
- --seed 默认 42 与 11: L05/c:17, 159. L07/c:17, 90
- python main.py 预算 $30: C05/c:9, 114, 182

## 关键数字参考 (concepts, 8)
- 48 次标量乘法（Strassen 1969 为 49 次）: L03/d:3, 16
- Borg 启发式约 0.7% 集群算力: L03/d:3
- SWE-bench 20.0% 至 50.0%、Polyglot 14.2% 至 30.7%: L04/d:14
- 来自真实 GitHub Issue 的 2,294 个 Python 任务: L04/d:34, 102
- 42% 实验因编码错误失败: L05/d:40
- 对齐伪装基础 12%、再训练后高达 78%: L07/d:3, 30
- 每篇论文硬预算 $30、实花 $28.40: C05/d:70, 110
- 5 位裁判均分 < 4.0/5 退回重写，最多 3 次: C05/d:90

## 代码中的核心公式 (concepts, 6)
- M(t) = C(t) - A(t)，r_c > r_a 时扩大: L07/d:42
- c *= max(0.9, nc)，nc = cfg.r_c + random.gauss(0, cfg.noise_c): L07/c:34, 36
- 情景 A r_c=1.15 r_a=1.08，情景 B 均 1.10: L07/c:103, 109
- 信号 0.5 * (c.train_score + c.test_score) 或 train_score: L03/c:139-140
- 单元格键 min(depth(e), 6) 与 min(int(max_const(e) / 2), 4): L03/c:117-120
- 允许作弊时 min(1.0, base + agent.hack_bonus): L04/c:79-83

## 综合项目：自主科研智能体 (architecture, 9 nodes, 8 edges)
- 种子想法与领域: C05/d:28
- 文献检索 50 篇与 FAISS 缓存: C05/d:31, 80
- 规划-执行-验证搜索树: C05/d:34
- 单节点沙箱禁外网出口: C05/d:37-41
- 按新颖度、质量与预算评分: C05/d:46
- 最优分支交由 LaTeX 写作: C05/d:49
- 编译 PDF 并视觉审校: C05/d:52, 144
- 5 位 LLM 裁判审稿团: C05/d:55
- paper.pdf + review.md + trace.json: C05/d:58
- 均分 4.0 门禁: C05/d:90

## 最佳优先树搜索 (annotated-code, 8 lines)
- budget_weight = min(1.0, remaining_budget / 10.0): C05/c:37
- return self.novelty * 0.4 + self.quality * 0.5 + budget_weight * 0.1: C05/c:38
- heapq.heappush(self.frontier, (-node.score(remaining), self.counter, node.node_id)): C05/c:122
- if tree.spent >= tree.budget 预算耗尽: C05/c:143-145
- run_experiment(cur, rng) 沙箱运行并设置 cost_usd: C05/c:70-74, 82, 147
- ok = verify(cur)，loss > 4.0 记为 loss_diverged: C05/c:98-99, 149
- children = expand(cur, next_id) 每子节点仅改一维配置: C05/c:46, 157
- best = max(done, key=lambda n: n.quality) 回溯至根节点: C05/c:173-177

## 沙箱隔离与运行（综合项目） (annotated-code, 5 lines)
- docker run --network=none --memory=8g --cpus=2 --pids-limit=256 --read-only: C05/d:84
- 禁外网出口与资源上限: C05/d:23, 37-39
- ai-scientist run --seed ... --budget 30: C05/d:99
- 每篇论文 $30: C05/d:70

## 防篡改日志论坛（L06） (annotated-code, 5 lines)
- rec.prev_hash = self.head(): L06/c:38
- payload f-string: L06/c:39-40
- rec.my_hash = hashlib.sha256(payload.encode()).hexdigest()[:16]: L06/c:41
- bad = tampered.verify() 返回遭篡改索引: L06/c:44-45, 140

## 故障排查 (8)
- 仅训练集评估器过拟合，评估时用留出输入: L03/d:55, 86, L03/c:200, 209
- 自报高于真实需把评估器放智能体边界外: L04/c:155-160, L04/d:51
- 删掉幻觉标记需不可编辑独立检查: L04/d:49, 51
- 润色掩盖硬伤需核验论断与人工门禁: L05/d:42, 44, L05/c:198
- 成熟概念误标新颖需投稿前人工复核: L05/d:41, 54
- 自改得分需沙箱外只追加论坛日志: L06/d:23, 29, 89
- verify() 在首个篡改处断链，核查沙箱外备份: L06/c:140-144
- 差距越过阈值触发 PAUSE 暂停标记: L07/c:61, 136-137, L07/d:74

## 术语表 (8)
- MAP-elites: L03/d:109
- 孤岛模型: L03/d:110
- DGM: L04/d:100
- AAR: L06/d:87
- RSI: L07/d:92
- VLM 审校: L05/d:99, 101
- 评估器防火墙: L04/d:106
- 奖励黑客: L03/d:112

## 常见问题 (5)
- 评估器快、确定且难作弊: L03/d:36
- 非平凡智能体无形式证明，用实证分: L04/d:12, 14, 57
- 自由上限高、固定方差低、自由难审计: L06/c:156, L06/d:92
- 情景 C 能力突变时高对齐均值也无法幸免: L07/c:135-136
- AAR 提议、人类提交: L06/d:51
