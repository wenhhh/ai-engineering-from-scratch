---
id: alignment-training
title: 对齐训练：指令微调、DPO 家族与 RLAIF
code: AI
subtitle: 选型并调优 RLHF、DPO、IPO、KTO、SimPO、ORPO、BPO 与宪法 AI；涵盖损失函数、默认超参与常见故障。
hue: 290
sources: phases/18-ethics-safety-alignment/01-instruction-following-alignment-signal, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family, phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif, phases/10-llms-from-scratch/07-rlhf, phases/10-llms-from-scratch/08-dpo
source_hash: b33624a738ac882d
---

## RLHF、RLAIF 与 DPO 对比
type: comparison
span: 2
from: phases/10-llms-from-scratch/08-dpo/docs/en.md, phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif/docs/en.md, phases/18-ethics-safety-alignment/01-instruction-following-alignment-signal/docs/en.md, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/docs/en.md

| 对比维度 | RLHF (PPO) | RLAIF (CAI) | DPO |
|---|---|---|---|
| 偏好信号来源 | 人工标注员对回答排序 | 反馈模型对照原则打分 | 人工或 AI 偏好对 |
| 奖励模型 | 必需（需单独训练） | 基于 AI 偏好数据训练 | 隐含在模型概率比中 |
| 优化算法 | PPO（复杂且易不稳定） | 针对奖励模型运行 PPO | 有监督优化（训练稳定） |
| 需训练模型数 | 3 个（SFT + 奖励 + 策略） | 与 RLHF 相同 | 1 个（仅训练策略模型） |
| 显存驻留模型 | 3-4 个 | 与 RLHF 相同 | 2 个（当前策略 + 参考模型） |
| 关键超参数 | 学习率、KL 系数、裁剪比、RM 学习率、3 轮次 | 与 RLHF 相同 | 学习率、beta、训练轮次 |
| 在线反馈循环 | 支持，可基于新评分重训 RM | 支持，采用多轮迭代循环 | 不支持，基于固定偏好对数据集 |
| 主要失效模式 | 奖励黑客（Reward hacking） | 仍存在古德哈特效应，谄媚有所缓解 | 过度优化参考策略概率比 |

## DPO 家族损失函数对比
type: comparison
span: 2
from: phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/docs/en.md, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/code/main.py, phases/10-llms-from-scratch/08-dpo/docs/en.md

| 对比维度 | IPO | KTO | SimPO | ORPO |
|---|---|---|---|---|
| 训练数据 | 成对偏好数据 | 非成对的好/坏二元标签 | 成对偏好数据 | 成对偏好数据 |
| 参考策略 | 需要 | 需要 | 不需要 | 不需要 |
| 解决 DPO 痛点 | 无界奖励间隔 | 依赖成对数据 | 回答长度偏置 | 需独立 SFT 阶段 |
| 损失函数形式 | 均方误差，目标间隔 1/(2 beta) | 前景理论与损失厌恶 | 长度归一化对数概率加间隔 gamma | NLL 加上 lambda 倍优势比损失 |
| 精简实现函数 | `train_dpo(pairs, variant="ipo")` | `train_kto(labels)` | `train_simpo(pairs)` | `train_orpo(pairs)` |
| 精简代码默认参 | `beta: float = 0.1` | `beta: float = 0.1` | `beta: float = 1.5`, `gamma: float = 0.5` | `lam: float = 0.1` |

## 各方法适用场景
type: tips
from: phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/docs/en.md, phases/10-llms-from-scratch/08-dpo/docs/en.md, phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif/docs/en.md

- DPO: 拥有 5,000-20,000 组偏好对或算力受限时首选，仅需约 RLHF 三分之一算力。
- SimPO: 当 DPO 训练中出现明显的回答长度偏置时选用。
- KTO: 当手头只有非成对的点赞/点踩二元反馈数据时选用。
- ORPO: 希望从基座模型出发单阶段完成 SFT 与对齐时选用。
- BPO: 当 DPO 日志显示胜出回答的对数概率持续下降时选用。
- IPO: 当偏好强度差异悬殊且常规 DPO 很快饱和时选用。
- RLHF: 当“更好”涉及多维度权衡，或需在在线闭环中持续标注新样本时选用。
- RLAIF: 当需要用遵循显式安全原则的模型替代人工标注员时选用。

## InstructGPT 训练流水线
type: architecture
from: phases/18-ethics-safety-alignment/01-instruction-following-alignment-signal/docs/en.md, phases/10-llms-from-scratch/07-rlhf/docs/en.md

```arch
node | base | 1,1 | 基座模型 | 文本续写 | model
node | sft | 2,1 | SFT 模型 | 交叉熵监督 | model
node | prefs | 3,1 | 偏好对数据 | 提示、胜出、落败 | store
node | rm | 4,1 | 奖励模型 | 标量头 Bradley-Terry | model
node | ref | 1,2 | 参考模型 | 冻结 SFT 参数 | model
node | pol | 2,2 | 策略模型 | 待优化模型 | model
node | ppo | 3,2 | PPO 更新 | reward - beta * KL | process
node | lab | 4,2 | 人工标注员 | 对 K 个输出排序 | client
edge | base | sft | SFT
edge | sft | prefs | 生成
edge | lab | prefs | 排序
edge | prefs | rm | 训练
edge | sft | ref | 冻结
edge | sft | pol | 初始化
edge | pol | rm | 回答
edge | rm | ppo | 奖励
edge | ref | ppo | KL 惩罚
edge | ppo | pol | 更新
```

## 宪法 AI（Constitutional AI）流水线
type: flow
from: phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif/docs/en.md

1. **SFT 模型**: 有用但尚不安全，对红队提示词生成初始回答。
2. **批判模型**: 读取随机抽取的原则，对该回答提出批评意见。
3. **修订步骤**: 按批评修订回答，修订后的回答作为 SFT 训练目标。
4. **反馈模型**: 对照抽样原则为成对候选输出排序。
5. **奖励模型**: 基于 AI 生成的偏好数据训练奖励模型。
6. **PPO**: 与 InstructGPT 相同，对照奖励模型优化策略。
7. **宪法分类器**: 对输出做门禁把关；v1 计算开销 23.7%，v2 降至约 1%。

## 核心损失公式
type: concepts
from: phases/18-ethics-safety-alignment/01-instruction-following-alignment-signal/docs/en.md, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/docs/en.md, phases/10-llms-from-scratch/07-rlhf/docs/en.md, phases/10-llms-from-scratch/08-dpo/docs/en.md

- **Bradley-Terry RM**: $L_{\text{RM}} = -\log \sigma(r(x, y_w) - r(x, y_l))$
- **RLHF 目标**: $\mathbb{E}[r(x, y)] - \beta \, \mathrm{KL}(\pi \,\|\, \pi_{\text{SFT}})$
- **PPO-ptx**: $J(\pi) + \gamma \, \mathbb{E}_{x \sim D_{\text{pretrain}}}[\log \pi(x)]$
- **隐式奖励**: $\beta \log \frac{\pi(y \mid x)}{\pi_{\text{ref}}(y \mid x)}$
- **DPO**: $-\log \sigma(\beta (\log \frac{\pi(y_w)}{\pi_{\text{ref}}(y_w)} - \log \frac{\pi(y_l)}{\pi_{\text{ref}}(y_l)}))$
- **IPO**: （对数比差值 $- \frac{1}{2\beta}$）的平方，将奖励间隔限制在有界范围。
- **SimPO**: $-\log \sigma(\frac{\beta}{|y_w|} \log \pi(y_w) - \frac{\beta}{|y_l|} \log \pi(y_l) - \gamma)$
- **ORPO**: $L_{\text{NLL}}(y_w) + \lambda L_{\text{OR}}$，无需参考策略模型。

## 代码中的两种成对损失
type: annotated-code
lang: python
from: phases/10-llms-from-scratch/07-rlhf/code/main.py, phases/10-llms-from-scratch/08-dpo/code/main.py

```python
def bradley_terry_loss(reward_preferred, reward_rejected):
    diff = reward_preferred - reward_rejected        # 奖励模型打分差值
    loss = -np.log(sigmoid(diff) + 1e-8)             # 第 2 阶段 RM 损失

def dpo_loss(policy_logprob_preferred, policy_logprob_rejected,
             ref_logprob_preferred, ref_logprob_rejected, beta=0.1):
    preferred_ratio = policy_logprob_preferred - ref_logprob_preferred
    rejected_ratio = policy_logprob_rejected - ref_logprob_rejected
    logit = beta * (preferred_ratio - rejected_ratio)  # 传入 4 个对数概率
    loss = -np.log(sigmoid(logit) + 1e-8)            # 无需显式奖励模型
    preferred_reward = beta * preferred_ratio        # 隐式奖励
    rejected_reward = beta * rejected_ratio
    "reward_margin": float(preferred_reward - rejected_reward)  # 应随训练拉大
```

## 精简流水线常用调用
type: task-table
from: phases/18-ethics-safety-alignment/01-instruction-following-alignment-signal/code/main.py, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/code/main.py, phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif/code/main.py, phases/10-llms-from-scratch/07-rlhf/code/main.py, phases/10-llms-from-scratch/08-dpo/code/main.py

| 任务 | 代码 |
|---|---|
| 运行单课示例 | `python3 code/main.py` |
| 运行标准精简 RLHF | `stage3_ppo(sft, rm, beta=0.1)` |
| 演示奖励黑客现象 | `stage3_ppo(sft, rm, beta=0.0)` |
| 注入奖励模型偏置缺陷 | `stage2_reward_model(bias=[0.5, 0.0, 0.0])` |
| 训练 DPO、IPO 或 BPO | `train_dpo(pairs, variant="bpo")` |
| 构建 CAI SFT 语料 | `build_cai_sft_corpus(500)` |
| 用 AI 标注员排序偏好对 | `ai_feedback_rank(a, b)` |
| 扫描不同 DPO beta 值 | `betas=[0.01, 0.1, 0.3, 1.0]` |

## 故障排查
type: troubleshooting
from: phases/18-ethics-safety-alignment/01-instruction-following-alignment-signal/docs/en.md, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/docs/en.md, phases/10-llms-from-scratch/07-rlhf/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 奖励分数飙升但输出文本退化 | beta 过低，奖励模型盲区被钻空子 | 提高 KL 惩罚系数 |
| 相比 SFT 没有任何提升 | beta 过高限制了策略更新 | 调低 beta 值 |
| RLHF 后通用能力基准下滑 | 对齐税（Alignment tax） | 改用 PPO-ptx 混入预训练梯度 |
| 输出回答越写越长 | 奖励模型偏爱长文本 | 补充对抗性 RM 数据，或改用 SimPO |
| 模型对用户的错误前提一味附和 | 标注员偏爱顺从回答引发谄媚 | 使用多奖励模型集成与对抗样本 |
| DPO 中胜出回答的对数概率下降 | 胜出响应退化（Degraded Chosen） | 切换至 BPO |
| DPO 奖励间隔无限发散 | 隐式奖励间隔没有上界 | 改用 IPO，将间隔封顶于 1/(2 beta) |
| 真实黄金奖励先升后崩 | 直接对齐算法（DAA）同样会过度优化 | 提升数据质量、集成策略与早停 |

## 默认超参数
type: defaults
span: 1
from: phases/10-llms-from-scratch/07-rlhf/docs/en.md, phases/10-llms-from-scratch/07-rlhf/code/main.py, phases/10-llms-from-scratch/08-dpo/docs/en.md, phases/10-llms-from-scratch/08-dpo/code/main.py, phases/18-ethics-safety-alignment/01-instruction-following-alignment-signal/code/main.py, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| PPO `kl_coeff` | 0.02 | InstructGPT 设定；Llama 2 Chat 用 0.01 |
| PPO `lr` | 1.5e-5 | InstructGPT：256K 幕，每批 4 轮 PPO |
| PPO 裁剪 epsilon | 0.2 | 常规经验默认值 |
| DPO `beta` | 0.1 | 甜点区间为 0.1 至 0.3 |
| DPO `lr` | 5e-6 | `dpo_train` 中 `num_epochs=5` |
| RM `lr` | 1e-4 | `train_reward_model` 中 `num_epochs=10` |
| 精简 `stage3_ppo` | `steps: int = 300` | `batch: int = 32`、`lr: float = 0.1` |
| KTO 损失厌恶权重 | 2.0 | 精简代码负样本权重；第 08 课通常为 1.5 倍 |

## 常见问题
type: qa
from: phases/18-ethics-safety-alignment/01-instruction-following-alignment-signal/docs/en.md, phases/10-llms-from-scratch/07-rlhf/docs/en.md, phases/10-llms-from-scratch/08-dpo/docs/en.md, phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif/docs/en.md, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/docs/en.md

- **为什么 1.3B InstructGPT 能在人工偏好上击败 175B GPT-3？** 标注员约 70% 的情况更偏好它；对齐度与模型能力属于不同维度。
- **RLHF 能给模型注入新事实吗？** 不能，基座模型决定了知识与能力的下限。
- **为什么采用成对偏好标注而非绝对打分？** 人类非常擅长比较两个回答孰优孰劣，却很难给出一致的绝对分数。
- **奖励模型准确率达到多少算合格？** 在保留测试对上约 72%；人类标注员之间的一致率也约为 73%。
- **RLAIF 只是更省钱的 RLHF 吗？** 不是，它的监督信号可读可审：你可以直接查看原则、批判与修订过程。
- **直接对齐算法（DAA）能彻底逃脱古德哈特定律吗？** 不能，过度优化只是转移到了对参考策略概率比的追逐上。
