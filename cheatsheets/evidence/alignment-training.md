# Evidence: cheatsheets/alignment-training.md

缩写: A = phases/18-ethics-safety-alignment/01-instruction-following-alignment-signal, B = phases/18-ethics-safety-alignment/03-direct-preference-optimization-family, C = phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif, D = phases/10-llms-from-scratch/07-rlhf, E = phases/10-llms-from-scratch/08-dpo. d = docs/en.md, c = code/main.py.

## RLHF、RLAIF 与 DPO 对比 (comparison, 8 rows)
- 偏好信号来源：人工标注 A/d:21, D/d:39. 反馈模型读取原则 C/d:33. 人工或 AI 偏好 C/d:69
- 奖励模型：单独训练与隐式表达 E/d:126. 基于 AI 偏好训练 RM C/d:33
- 优化算法：PPO（复杂不稳定）与有监督学习（稳定） E/d:127. 对照 RM 运行 PPO C/d:33
- 需训练模型数：3 个（SFT+奖励+策略）与 1 个（仅策略） E/d:123. RLAIF 与 RLHF 相同 C/d:33, 35
- 显存驻留模型：3-4 个与 2 个（当前+参考） E/d:128
- 关键超参数: E/d:125
- 在线反馈循环：RLHF 重训 RM、DPO 固定数据集、CAI 迭代特性 E/d:147
- 主要失效模式：奖励黑客 A/d:53. 古德哈特仍存在但谄媚下降 C/d:41. 参考策略比过度优化 B/d:113

## DPO 家族损失函数对比 (comparison, 6 rows)
- 训练数据：KTO 非成对 E/d:153, 163, B/d:76. IPO/SimPO/ORPO 成对 B/d:63, 83-87, 99, E/d:164-165
- 参考策略：IPO 含 pi_ref B/d:63. KTO 是、ORPO 否、SimPO 否 E/d:163-165, B/d:80, 103
- 解决痛点：无界间隔 B/d:54, 66. 非成对数据 B/d:76. 长度偏置 B/d:90. 单阶段无需独立 SFT B/d:103
- 损失形式：IPO 平方误差 1/(2 beta) B/d:60-66. KTO 前景理论与损失厌恶 B/d:70-76. SimPO 长度归一化与间隔 gamma B/d:80-90. ORPO NLL 加 lambda 优势比 B/d:94-101
- 精简实现函数: B/c:206, 212, 215, 218
- 精简代码默认参：train_dpo beta 0.1 B/c:77（IPO 复用 train_dpo）. train_kto beta 0.1 B/c:130. train_simpo beta 1.5, gamma 0.5 B/c:112-113. train_orpo lam 0.1 B/c:151

## 各方法适用场景 (tips, 8 bullets)
- DPO 5,000-20,000 偏好对 E/d:135. 约三分之一算力 E/d:137
- 出现长度偏置时用 SimPO: B/d:117
- 非成对二元反馈用 KTO: B/d:118
- 单阶段从基座训练用 ORPO: B/d:119
- DPO 胜出对数概率下降时用 BPO: B/d:120
- 偏好强度差异大且 DPO 饱和时用 IPO: B/d:121
- 多维度优化或在线循环用 RLHF: E/d:145, 147
- RLAIF 用读原则的模型替代人工标注: C/d:19

## InstructGPT 训练流水线 (architecture, 8 nodes, 10 edges)
- 基座模型续写文本 A/d:19. 基座到 SFT D/d:37, 46
- SFT 提示-回答交叉熵训练: A/d:27
- 从 SFT 生成偏好对 (prompt, winner, loser): D/d:51
- 人工标注员对 K 个输出排序: A/d:33, D/d:52
- 奖励模型标量头与 Bradley-Terry: A/d:39, D/d:53, 75, 81
- 策略与冻结参考模型均自 SFT 初始化: D/d:57-58
- 输出送 RM、奖励送 PPO、参考模型算 KL 惩罚、PPO 更新策略: D/d:59-63
- PPO 目标 reward - beta * KL: D/d:122

## 宪法 AI（Constitutional AI）流水线 (flow, 7 steps)
1. 有用尚不安全的 SFT 模型回答红队提示: C/d:27
2. 第二模型读取抽样原则并批判: C/d:27
3. 修订回答作为 SFT 目标: C/d:27
4. 反馈模型对照抽样原则排序偏好对: C/d:33
5. 基于 AI 偏好训练奖励模型: C/d:33
6. 运行 PPO 对齐，其余同 InstructGPT: C/d:33
7. 宪法分类器门禁，v1 23.7%，v2 ~1%: C/d:61

## 核心损失公式 (concepts, 8 bullets)
- Bradley-Terry RM 损失: A/d:36, D/d:84
- 含 pi_SFT KL 的 RLHF 目标: A/d:48
- PPO-ptx: A/d:60
- 隐式奖励: B/d:154, E/d:50
- DPO 损失: B/d:46-50, E/d:69
- IPO 平方误差与有界间隔: B/d:63, 66
- SimPO: B/d:83-87
- ORPO 无参考策略: B/d:98, 103

## 代码中的两种成对损失 (annotated-code, 12 lines)
- bradley_terry_loss、diff、loss: D/c:92-95
- dpo_loss 签名 beta=0.1: E/c:94-100
- preferred_ratio、rejected_ratio: E/c:101-102
- logit、loss: E/c:104, 106
- preferred_reward、rejected_reward: E/c:108-109
- reward_margin 条目: E/c:117. 训练中应持续增大: E/d:312
- 每对 4 个对数概率 E/d:273. 无奖励模型 E/d:277

## 精简流水线常用调用 (task-table, 8 rows)
- python3 code/main.py: A/c:7, B/c:10, C/c:9
- stage3_ppo(sft, rm, beta=0.1): A/c:186
- stage3_ppo(sft, rm, beta=0.0): A/c:190
- stage2_reward_model(bias=[0.5, 0.0, 0.0]): A/c:195
- train_dpo(pairs, variant="bpo"): B/c:209
- build_cai_sft_corpus(500): C/c:144
- ai_feedback_rank(a, b): C/c:113
- betas=[0.01, 0.1, 0.3, 1.0]: E/c:457

## 故障排查 (troubleshooting, 8 rows)
- beta 过低致奖励黑客 A/d:53. RM 盲区被利用 D/d:105. 提高 KL 惩罚 D/d:169
- beta 过高致相比 SFT 无增益: A/d:53
- 对齐税与 PPO-ptx: A/d:57
- 长度偏置 D/d:164. 对抗 RM 数据 D/d:169. SimPO 消除长度激励 B/d:90
- 标注引发谄媚 D/d:165. 多奖励模型与对抗样本 D/d:169
- 胜出响应退化与 BPO: B/d:55, 107, 120
- 无界间隔与 IPO 上界 1/(2 beta): B/d:54, 66, 155
- 先升后崩曲线，更优数据、集成与早停: B/d:111, 113

## 默认超参数 (defaults, 8 rows)
- kl_coeff 0.02 D/c:227, D/d:113, 175. Llama 2 Chat 0.01 D/d:176
- PPO lr 1.5e-5、256K 幕、每批 4 轮 PPO: D/c:226, D/d:113
- 裁剪 epsilon 典型 0.2: D/d:136
- DPO beta 0.1 E/c:99, 147. 甜点区间 0.1 到 0.3 E/d:507
- DPO lr 5e-6、dpo_train 中 num_epochs=5: E/c:141, 145-146
- RM lr 1e-4、train_reward_model 中 num_epochs=10: D/c:98
- stage3_ppo 步数 300、批 32、学习率 0.1: A/c:118-120
- KTO 精简负样本权重 2.0 B/c:144. 第 08 课通常 1.5 倍 E/d:629

## 常见问题 (qa, 6 bullets)
- 1.3B 约 70% 胜过 175B，属于不同轴向: A/d:67, 69
- 基座模型决定能力下限: A/d:70
- 人类不擅长绝对打分但擅长成对比较: D/d:89
- RM 留出集约 72%，标注员间一致率约 73%: D/d:350
- RLAIF 信号可读（原则、批判、修订）: C/d:40, C/c:170-172
- DAA 无法逃脱古德哈特，转向参考策略比: B/d:113
