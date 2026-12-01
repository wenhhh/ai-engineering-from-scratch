---
id: rlhf-dpo
title: RLHF、DPO 与偏好对齐
code: RD
subtitle: 对比奖励模型加 PPO 与 DPO 家族：损失函数、beta 与 KL 设置及故障修复。
hue: 20
sources: phases/09-reinforcement-learning/09-reward-modeling-rlhf, phases/10-llms-from-scratch/07-rlhf, phases/10-llms-from-scratch/08-dpo, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family, phases/19-capstone-projects/40-dpo-from-scratch
source_hash: 72f1a1b5224c3ea9
---

## RLHF 与 DPO 对比
type: comparison
from: phases/10-llms-from-scratch/08-dpo/docs/en.md

| 维度 | RLHF (PPO) | DPO |
|---|---|---|
| 需训练模型数 | 3 个：SFT、奖励模型、策略 | 1 个：仅策略模型 |
| 训练循环数 | 3 轮：SFT、RM、PPO | 2 轮：SFT、DPO |
| 核心超参数 | lr、KL 系数、裁剪比、RM lr、轮次 | lr、beta、轮次 |
| 奖励模型 | 独立显式训练 | 隐含于模型输出概率比 |
| 优化算法 | PPO，复杂且易不稳定 | 监督形式目标，训练稳定 |
| 驻留内存模型数 | PPO 期间 3 到 4 个 | 2 个：当前策略与参考策略 |
| 算力开销 | 三套训练循环 | 约为 RLHF 的三分之一 |
| 数据形式 | 持续采集新评分的在线循环 | 固定离线偏好数据集 |

## 选型指南
type: tips
from: phases/10-llms-from-scratch/08-dpo/docs/en.md, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/docs/en.md, phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md

- **DPO**: 5,000-20,000 条偏好对、算力受限或需频繁做数据集消融实验。
- **RLHF**: 超大规模训练、多目标奖励或带在线标注的迭代对齐。
- **SimPO**: 存在明显长度偏置时选用，同时省去参考模型显存。
- **KTO**: 仅有不成对的“好 / 坏”二元反馈标签时选用。
- **ORPO**: 希望从基座模型单阶段完成对齐，无需单独 SFT 检查点。
- **BPO**: 日志显示 DPO 过程中优胜回答的对数概率持续退化时选用。
- **IPO**: 偏好强度差异极大且 DPO 损失容易饱和过拟合时选用。

## RLHF 流水线
type: architecture
from: phases/10-llms-from-scratch/07-rlhf/docs/en.md, phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md

```arch
node | sft | 1,1 | SFT 模型 | 阶段 1 | model
node | pairs | 1,2 | 偏好对数据 | 提示、优胜、落选 | store
node | policy | 2,1 | 策略模型 | 从 SFT 初始化 | model
node | rm | 2,2 | 奖励模型 | 标量头、Bradley-Terry | model
node | ref | 3,1 | 参考模型 | 冻结 SFT 副本 | model
node | ppo | 3,2 | PPO 更新 | 奖励减 beta KL | process
edge | sft | policy | 初始化
edge | sft | ref | 冻结
edge | pairs | rm | 训练
edge | policy | rm | 回复
edge | rm | ppo | 奖励
edge | ref | ppo | KL 惩罚
edge | ppo | policy | 更新
```

## 单轮 DPO 流程（综合项目）
type: flow
from: phases/19-capstone-projects/40-dpo-from-scratch/code/main.py, phases/19-capstone-projects/40-dpo-from-scratch/docs/en.md

1. **Reference**: 在 `torch.no_grad()` 下提前算好并缓存优胜与落选回答的参考对数概率。
2. **Policy**: `sequence_log_prob` 仅累加补全部分对数概率，提示词元不计入。
3. **Margin**: `diff_w - diff_l`，即优胜对数概率比减去落选对数概率比。
4. **Loss**: 对每个三元组计算 `-F.logsigmoid(beta * margin)`。
5. **Step**: 在 Adam 优化器上依次执行 `opt.zero_grad()`、`loss.backward()`、`opt.step()`。
6. **Check**: 若边界间隔未上升或损失未下降，`run_demo` 返回退出码 1。

## DPO 损失与冻结参考模型
type: annotated-code
lang: python
from: phases/19-capstone-projects/40-dpo-from-scratch/code/main.py

```python
diff_w = logp_w_pol - logp_w_ref            # 优胜样本对数概率比
diff_l = logp_l_pol - logp_l_ref            # 落选样本对数概率比
margin = diff_w - diff_l                    # 隐式奖励差除以 beta
z = beta * margin
loss = -F.logsigmoid(z)                     # 数值稳定的 -log sigmoid
policy.load_state_dict(reference.state_dict())  # 从完全相同权重起步
for p in reference.parameters():
    p.requires_grad = False                 # 参考模型全程冻结不更新
target = 1.0 / (2.0 * beta) if beta > 0 else 0.0
loss = (margin - target) ** 2               # IPO 平方回归变体
```

## 奖励模型与 KL 惩罚奖励（简化演示）
type: annotated-code
lang: python
from: phases/09-reinforcement-learning/09-reward-modeling-rlhf/code/main.py

```python
p = sigmoid(r_pos - r_neg)                  # Bradley-Terry 胜出概率
grad_scale = 1 - p
w[t] += lr * grad_scale * c                 # 提升优胜词权重、压低落选词
kl_term = kl(probs_new, probs_ref)
reward = rm_score - beta * kl_term          # 带 KL 惩罚的总奖励
advs = [(r - mean_r) / sd_r for r in rewards]  # 组内归一化优势值
ratio = math.exp(logp - log_pi_old)
clipped = (adv > 0 and ratio > 1 + eps) or (adv < 0 and ratio < 1 - eps)
```

## 代码中的任务
type: task-table
from: phases/09-reinforcement-learning/09-reward-modeling-rlhf/code/main.py, phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md, phases/10-llms-from-scratch/08-dpo/code/main.py, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/code/main.py, phases/19-capstone-projects/40-dpo-from-scratch/code/main.py

| 任务 | 代码 |
|---|---|
| 训练 Bradley-Terry 奖励模型 | `train_rm(n_pairs=500, lr=0.1)` |
| 简化 PPO-RLHF 循环 | `rlhf_loop(w, updates=300, beta=0.1)` |
| TRL 自适应 KL PPO 配置 | `PPOConfig(init_kl_coef=0.05, target_kl=6.0)` |
| 第 10.08 课 DPO 训练 | `dpo_train(..., lr=5e-6, beta=0.1)` |
| 扫描不同 beta | `betas=[0.01, 0.1, 0.3, 1.0]` |
| 计算回复序列对数概率 | `sequence_log_prob(policy, prompt, chosen)` |
| 对比六种对齐损失 | `python3 code/main.py` |
| 端到端综合项目验收 | `sys.exit(run_demo())` |

## 损失函数
type: concepts
from: phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md, phases/10-llms-from-scratch/08-dpo/docs/en.md, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/docs/en.md, phases/19-capstone-projects/40-dpo-from-scratch/docs/en.md

- **RM 损失**: $-\log \sigma(R_\phi(x, y_+) - R_\phi(x, y_-))$，即 Bradley-Terry 成对逻辑斯蒂损失。
- **隐式奖励**: $r = \beta \log \frac{\pi^*(y \mid x)}{\pi_{\text{ref}}(y \mid x)} + \beta \log Z(x)$，做差时配分函数 $Z(x)$ 相消。
- **DPO**: $-\log \sigma(\beta (\log \frac{\pi(y_w)}{\pi_{\text{ref}}(y_w)} - \log \frac{\pi(y_l)}{\pi_{\text{ref}}(y_l)}))$
- **IPO**: 对数概率比差值与 $\frac{1}{2\beta}$ 的平方误差，使间隔保持有界。
- **SimPO**: 长度归一化目标 $\frac{\beta}{|y|} \log \pi(y \mid x)$ 加间隔 $\gamma$，无需参考模型。
- **梯度方向**: $\partial L / \partial \log \pi_\theta(y_w) = -\beta (1 - \sigma(z))$，稳定推高优胜概率。

## 默认值
type: defaults
from: phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md, phases/10-llms-from-scratch/07-rlhf/docs/en.md, phases/10-llms-from-scratch/08-dpo/docs/en.md, phases/19-capstone-projects/40-dpo-from-scratch/code/main.py

| 参数 | 默认值 | 说明 |
|---|---|---|
| RLHF KL β | 0.01-0.05 | 常见经验取值区间 |
| InstructGPT KL β | 0.02 | `lr=1.5e-5`，4 轮 PPO |
| PPO 裁剪 ε | 0.2 | 概率比裁剪到 $1 \pm \epsilon$ |
| TRL `init_kl_coef` | 0.05 | 配合 `target_kl=6.0` |
| 第 10.08 课 DPO β | 0.1 | 黄金区间为 0.1 到 0.3 |
| 第 10.08 课 DPO lr | 5e-6 | 训练 5 个轮次 |
| 综合项目 `DPOConfig` beta | 0.2 | lr 1e-3，训练 30 轮 |
| 综合项目 `warmup_epochs` | 8 | 先对参考模型预训练 |

## 故障排查
type: troubleshooting
from: phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md, phases/10-llms-from-scratch/07-rlhf/docs/en.md, phases/10-llms-from-scratch/08-dpo/docs/en.md, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/docs/en.md

| 现象 | 原因 | 修复方式 |
|---|---|---|
| 奖励持续攀升但人工评测停滞 | 奖励模型遭奖励作弊 | 提前停止、增大 β、扩充 RM 数据 |
| 模型生成回复越来越长 | 奖励模型偏爱长文本 | 使用长度归一化奖励，或改用 SimPO |
| 平均 KL 超过 ~5-10 | 策略严重偏离 SFT 分布 | 启用瞄准固定 KL 的自适应 β |
| 策略几乎毫无变化 | β 设得过高 | 调小 β 放宽约束 |
| DPO 中优胜样本对数概率下跌 | 优胜回复退化现象 | 改用对优胜项施加惩罚保护的 BPO |
| DPO 隐式差距无限发散 | 隐式奖励差距没有上界 | 改用将差距限制在 1/(2 beta) 的 IPO |
| 奖励模型打分不可靠 | 奖励模型容量小于策略模型 | 确保奖励模型至少不小于策略模型 |
| 约 30% 标注噪声 | 人类偏好本身存在歧义 | 采用一致率过滤数据与 BT 温度缩放 |

## 常见问题
type: qa
from: phases/10-llms-from-scratch/07-rlhf/docs/en.md, phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md, phases/10-llms-from-scratch/08-dpo/docs/en.md, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/docs/en.md

- **为何用成对比较而非绝对打分?** 人类对两个回答做相对排序很准，但单独打绝对分数极不稳定。
- **为何加入 KL 惩罚项?** 让策略停留在奖励模型训练过的数据分布附近，防止过拟合。
- **为何奖励模型通常读取最后一个词元?** 因果注意力掩码使最后一个位置能聚合整条序列信息。
- **每组 DPO 偏好对需要几次前向传播?** 4 次：两个模型各对两个回答跑一次。
- **直接对齐算法能完全避免过度优化吗?** 不能。它们只是把过度优化对象转移到了参考比率上。
