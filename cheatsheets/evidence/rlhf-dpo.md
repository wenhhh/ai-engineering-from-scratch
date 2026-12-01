# Evidence: cheatsheets/rlhf-dpo.md

缩写: RM9 = phases/09-reinforcement-learning/09-reward-modeling-rlhf, L07 = phases/10-llms-from-scratch/07-rlhf, L08 = phases/10-llms-from-scratch/08-dpo, FAM = phases/18-ethics-safety-alignment/03-direct-preference-optimization-family, CAP = phases/19-capstone-projects/40-dpo-from-scratch. d = docs/en.md, c = code/main.py.

## RLHF 与 DPO 对比（comparison，8 行）
- 需训练模型数 3 对 1: L08/d:123
- 训练循环数 3 对 2: L08/d:124
- 超参数对比: L08/d:125
- 奖励模型独立训练对隐式概率比: L08/d:126
- PPO 复杂不稳定对监督稳定: L08/d:127, L08/d:129
- 内存驻留 3-4 个模型对 2 个模型: L08/d:128, L08/d:131
- DPO 算力约为三分之一: L08/d:137
- RLHF 在线循环对 DPO 固定数据集: L08/d:147

## 选型指南（tips，7 项）
- DPO 适合 5,000-20,000 对、算力有限与快速迭代: L08/d:135-139
- RLHF 适合大规模、复杂奖励与在线迭代对齐: L08/d:143-147
- 长度偏置显著用 SimPO（FAM/d:117），且省去参考模型: L08/d:157
- 无配对二元反馈用 KTO: FAM/d:118
- 单阶段无需单独 SFT 检查点用 ORPO: FAM/d:103, FAM/d:119
- 优胜对数概率退化用 BPO: FAM/d:120
- 偏好强度差异大且 DPO 饱和用 IPO: FAM/d:121

## RLHF 流水线（architecture，6 个节点）
- SFT 模型阶段 1: L07/d:37, L07/d:45-47
- 偏好对（prompt、winner、loser）与人类标注员: L07/d:51-52, L07/d:79
- 策略由 SFT 初始化: L07/d:57, RM9/d:40
- 奖励模型接标量头并用 Bradley-Terry 训练: L07/d:75, L07/d:81, RM9/d:36
- 冻结的 SFT 参考模型: L07/d:58, RM9/d:40
- 奖励减 beta KL 的 PPO 更新: L07/d:61-63, L07/d:122

## 单轮 DPO 流程（flow，6 步）
1. torch.no_grad() 下一次性存下参考对数概率: CAP/c:462-470
2. sequence_log_prob 仅累加补全对数概率，提示位置无贡献: CAP/c:195-233, CAP/d:150, CAP/c:481-482
3. margin = diff_w - diff_l: CAP/c:250-252
4. loss = -F.logsigmoid(z) 且 z = beta * margin: CAP/c:253-255
5. Adam 优化器执行 opt.zero_grad()、loss.backward()、opt.step(): CAP/c:461, CAP/c:484-486
6. margin 不升或 loss 不降时 run_demo 返回 1: CAP/c:552-558

## DPO 损失与冻结参考模型（annotated-code，10 行）
- diff_w、diff_l、margin、z、loss 实现: CAP/c:250-255
- policy.load_state_dict(reference.state_dict()): CAP/c:372
- requires_grad = False 冻结循环: CAP/c:374-375
- IPO target 与平方损失: CAP/c:277-278

## 奖励模型与 KL 惩罚奖励（annotated-code，8 行）
- p = sigmoid(r_pos - r_neg) 与 grad_scale = 1 - p: RM9/c:41-42
- w[t] += lr * grad_scale * c: RM9/c:44
- kl_term 与 reward = rm_score - beta * kl_term: RM9/c:104-105
- 归一化优势值 advs: RM9/c:110-113
- ratio 与 clipped 条件判断: RM9/c:118-119

## 代码中的任务（task-table，8 项）
- train_rm(n_pairs=500, lr=0.1): RM9/c:34
- rlhf_loop(w, updates=300, beta=0.1, ...): RM9/c:90
- PPOConfig(... init_kl_coef=0.05, target_kl=6.0, adap_kl_ctrl=True): RM9/d:150-151
- dpo_train(..., num_epochs=5, lr=5e-6, beta=0.1): L08/c:141-147
- betas=[0.01, 0.1, 0.3, 1.0]: L08/c:457
- sequence_log_prob(policy, prompt, chosen): CAP/c:481
- python3 code/main.py 六种损失对比演示: FAM/c:10
- sys.exit(run_demo()): CAP/c:560-561

## 损失函数（concepts，6 项）
- RM Bradley-Terry 损失: RM9/d:30-32
- 隐式奖励且 Z(x) 相消: L08/d:50, L08/d:64, FAM/d:34-37
- DPO 损失: L08/d:69, FAM/d:46-49
- IPO 目标 1/(2 beta) 且有界: FAM/d:63, FAM/d:66
- SimPO 长度归一化加间隔 gamma 无参考模型: FAM/d:80-90
- 梯度符号 -beta (1 - sigma(z)): CAP/d:95-98

## 默认值（defaults，8 项）
- RLHF beta 0.01-0.05: RM9/d:45
- InstructGPT beta 0.02、lr=1.5e-5、4 轮 PPO: L07/d:113
- PPO 裁剪 epsilon 0.2: L07/d:136
- TRL init_kl_coef 0.05 与 target_kl=6.0: RM9/d:150-151
- DPO beta 0.1，黄金区间 0.1 到 0.3: L08/d:289, L08/d:507
- DPO lr 5e-6、5 个轮次: L08/d:340
- DPOConfig beta 0.2、lr 1e-3、30 轮: CAP/c:357-359
- warmup_epochs 8 与参考模型预训练: CAP/c:361

## 故障排查（troubleshooting，8 项）
- 奖励涨但人工评测平，早停、升 beta、扩数据: RM9/d:166
- 长度作弊，用长度归一化奖励（RM9/d:167）或 SimPO: FAM/d:90
- KL 超约 5-10（RM9/d:116）与自适应 beta: RM9/d:169
- beta 过大导致策略几乎不变: RM9/d:169
- 优胜回答退化现象（Degraded Chosen Response）用 BPO: FAM/d:55, FAM/d:107
- 无界差距用 IPO 封顶 1/(2 beta): FAM/d:54, FAM/d:66
- 奖励模型至少应不小于策略模型: RM9/d:168
- 约 30% 噪声标注，一致率过滤与 BT 温度: RM9/d:170

## 常见问题（qa，5 项）
- 成对排序与绝对打分对比: L07/d:89
- KL 让策略停留在 RM 数据流形附近: RM9/d:48
- 末位词元看到完整序列: L07/d:268
- 每个偏好对 4 次前向传播: L08/d:273
- DAA 仍会出现过度优化: FAM/d:111-113
