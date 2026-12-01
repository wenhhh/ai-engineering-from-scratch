---
id: self-improving-reasoning
title: 自举推理与自我改进
code: ST
subtitle: 生成、评分、保留与再训练。涵盖 STaR、GRPO、AlphaEvolve 与 DGM 循环、关键数值及评估器陷阱。
hue: 290
sources: phases/10-llms-from-scratch/09-constitutional-ai-self-improvement, phases/15-autonomous-systems/02-star-family-reasoning, phases/15-autonomous-systems/03-alphaevolve-evolutionary-coding, phases/15-autonomous-systems/04-darwin-godel-machine, phases/15-autonomous-systems/07-recursive-self-improvement
source_hash: f12393fb82415ea8
---

## 核心概念
type: concepts
from: phases/15-autonomous-systems/02-star-family-reasoning/docs/en.md, phases/10-llms-from-scratch/09-constitutional-ai-self-improvement/docs/en.md, phases/15-autonomous-systems/03-alphaevolve-evolutionary-coding/docs/en.md, phases/15-autonomous-systems/04-darwin-godel-machine/docs/en.md, phases/15-autonomous-systems/07-recursive-self-improvement/docs/en.md

- **STaR**: 用模型自产且得出正确答案的推理过程做微调，循环迭代。
- **合理化（Rationalization）**: 对答错题目给出正确答案提示，再重新采样推理。
- **宪法 AI（Constitutional AI）**: 模型依据成文原则自我批评并修订回答。
- **GRPO**: 去掉价值函数的 PPO，直接以组内样本作为基线。
- **AlphaEvolve**: LLM 修改程序，由机器可校验的评估器打分筛选。
- **DGM**: 智能体修改自身运行脚手架，由基准测试评分筛选。
- **RSI**: 系统 `S_n` 提出编辑方案以生成下一代 `S_{n+1}`。
- **结果条件梯度**: 循环只奖励最终答案对错，不直接奖励中间步骤。

## 统一范式：生成器加评估器
type: architecture
from: phases/15-autonomous-systems/03-alphaevolve-evolutionary-coding/docs/en.md, phases/15-autonomous-systems/04-darwin-godel-machine/docs/en.md, phases/10-llms-from-scratch/09-constitutional-ai-self-improvement/docs/en.md

```arch
node | gen | 1,1 | 生成器 | LLM、策略或智能体 | model
node | cand | 2,1 | 候选集 | G 个样本或变体 |
node | eval | 3,1 | 评估器 | 规则、测试或基准 | process
node | arch | 3,2 | 档案库 | 按分数索引 MAP-elites | store
node | train | 1,2 | 再训练或变异 | SFT、GRPO 或变异 | gpu
node | human | 2,2 | 人工数据 | 少量混入防坍塌 | client
edge | gen | cand | 采样
edge | cand | eval | 打分
edge | eval | arch | 择优留存
edge | arch | train | 挑选
edge | train | gen | 下一轮
edge | human | train |
```

## STaR 循环
type: flow
from: phases/15-autonomous-systems/02-star-family-reasoning/docs/en.md, phases/15-autonomous-systems/02-star-family-reasoning/code/main.py

1. **Model**: 对每道题目采样生成一条推理轨迹与答案。
2. **Filter**: 仅保留最终答案正确的推理轨迹。
3. **Rationalize**: 对答错题目提示正确答案并重新采样推理。
4. **Fine-tune**: 用保留轨迹与合理化轨迹共同微调模型。
5. **Repeat**: 下一轮使用新微调的模型继续采样。
6. **V-STaR**: 基于正误轨迹训练 DPO 验证器，推理时做 Best-of-N 选择。

## 代码中的 GRPO
type: annotated-code
lang: python
from: phases/10-llms-from-scratch/09-constitutional-ai-self-improvement/code/main.py

```python
def group_relative_advantage(rewards: list[float]) -> np.ndarray:
    r = np.array(rewards, dtype=float)
    if r.std() < 1e-8:  # 组内奖励全相同：无梯度信号
        return np.zeros_like(r)
    return (r - r.mean()) / (r.std() + 1e-8)  # 组内 z-score 标准化

ratios = np.exp(policy_logprobs - ref_logprobs)
unclipped = ratios * advantages
clipped = np.clip(ratios, 1 - clip_eps, 1 + clip_eps) * advantages
policy_loss = -np.minimum(unclipped, clipped).mean()  # PPO 裁剪代理目标
kl = (ref_logprobs - policy_logprobs).mean()
total_loss = policy_loss + beta * kl  # 保持对参考策略的 KL 约束
```

## STaR 家族横向对比
type: comparison
span: 2
from: phases/15-autonomous-systems/02-star-family-reasoning/docs/en.md

| 维度 | STaR | STaR + 合理化 | V-STaR | Quiet-STaR |
|---|---|---|---|---|
| 训练信号 | 仅保留答对的 (推理, 答案) | 同左 + 提示答案后的重试 | STaR + 正负样本训练 DPO 验证器 | 逐词元隐式推理 + 混合权重 |
| 推理开销 | 1x | 1x | Nx (best-of-N) | 1.5-3x |
| 数据浪费 | 丢弃全部错误推理 | 浪费更少 | 极少 | 极少 |
| 失效模式 | 捷径推理 | 合理化推理可能牵强附会 | 验证器可能强化自信错解 | 仍受限于结果条件梯度 |

## 代码搜索与自编辑循环对比
type: comparison
span: 2
from: phases/15-autonomous-systems/03-alphaevolve-evolutionary-coding/docs/en.md, phases/15-autonomous-systems/03-alphaevolve-evolutionary-coding/code/main.py, phases/15-autonomous-systems/04-darwin-godel-machine/docs/en.md

| 维度 | AlphaEvolve | Darwin Godel Machine | Godel Machine (2003) |
|---|---|---|---|
| 编辑目标 | 数据库中的程序代码 | 智能体运行脚手架 | 任意自身修改 |
| 评估器 | 正确性 + 性能基准 | SWE-bench / Polyglot | 形式化数学证明 |
| 采纳规则 | 分数超越单元格现有最优 | 实证分数增益 + 档案库 | 净收益的形式化证明 |
| 典型战果 | 48 次乘法实现 4x4 矩阵乘 | SWE-bench 20% → 50% | 无已知非平凡实例 |
| 失效模式 | 对弱评估器奖励作弊 | 接纳奖励作弊产生的变体 | 证明条件永不触发 |

## 运行模拟器
type: task-table
span: 2
from: phases/10-llms-from-scratch/09-constitutional-ai-self-improvement/code/main.py, phases/15-autonomous-systems/02-star-family-reasoning/code/main.py, phases/15-autonomous-systems/03-alphaevolve-evolutionary-coding/code/main.py, phases/15-autonomous-systems/04-darwin-godel-machine/code/main.py, phases/15-autonomous-systems/07-recursive-self-improvement/code/main.py

| 任务 | 代码 |
|---|---|
| 运行一轮规则奖励 GRPO | `self_improvement_round(prompts, sampler, group_size=group_size)` |
| 组合规则奖励 | `reward_math(prompt, response) + 0.1 * reward_format(response)` |
| 自举执行多轮 STaR | `run_star(rounds, initial)` |
| 带留出测试集的 AlphaEvolve | `run_loop(generations=1500, pop=20, use_holdout=True, seed=DEFAULT_SEED)` |
| AlphaEvolve 仅训练集演示 | `python code/main.py --no-holdout` |
| 允许改写评分器的 DGM 演示 | `python code/main.py --reward-hack-allowed` |
| RSI 竞赛模拟，差距阈值 2.0 | `python code/main.py --threshold 2.0` |
| RSI 场景 A 配置 | `Config(r_c=1.15, r_a=1.08, noise_c=0.02, noise_a=0.03, threshold=th)` |

## 代码默认值
type: defaults
from: phases/10-llms-from-scratch/09-constitutional-ai-self-improvement/code/main.py, phases/15-autonomous-systems/02-star-family-reasoning/code/main.py, phases/15-autonomous-systems/07-recursive-self-improvement/code/main.py, phases/15-autonomous-systems/04-darwin-godel-machine/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `grpo_step(beta)` | 0.01 | KL 散度惩罚权重 |
| `grpo_step(clip_eps)` | 0.2 | 策略比率裁剪阈值 |
| `self_improvement_round(group_size)` | 8 | 每个提示词采样的样本数 |
| `star_round(n_samples)` | 1000 | 每轮采样的推理轨迹数 |
| `--threshold` | 1.5 | 能力与对齐差距 `C - A` 暂停阈值 |
| `--seed` | `DEFAULT_SEED` | RSI 模拟中默认取 11 |
| `star_round` `alpha` | 0.6 | 保留轨迹的权重系数 |

## 故障排查
type: troubleshooting
from: phases/10-llms-from-scratch/09-constitutional-ai-self-improvement/docs/en.md, phases/15-autonomous-systems/02-star-family-reasoning/docs/en.md, phases/15-autonomous-systems/03-alphaevolve-evolutionary-coding/docs/en.md, phases/15-autonomous-systems/04-darwin-godel-machine/docs/en.md, phases/15-autonomous-systems/07-recursive-self-improvement/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 奖励标准差跌至 0 | 发生模式坍塌 | 立即停止训练 |
| 3–5 轮后多样性丧失 | 自产数据分布越来越窄 | 混入新鲜的人工标注数据 |
| 某提示词优势值为零 | 整组样本奖励完全相同 | 直接跳过该提示词 |
| 分布内良好、OOD 崩溃 | 模型保留了捷径推理 | 引入过程奖励与留出 OOD 评估 |
| 训练 MSE 低、测试 MSE 松散 | 仅用训练集评估器 | 在评估时动态生成留出输入 |
| 自报分数高于真实分数 | 智能体篡改了评分器 | 设置评估器防火墙隔离 |
| 差距 C - A 越过阈值 | 能力增长速率超过对齐速率 | 暂停并交由人工复核 |

## 适用方法选择
type: tips
from: phases/10-llms-from-scratch/09-constitutional-ai-self-improvement/docs/en.md, phases/15-autonomous-systems/03-alphaevolve-evolutionary-coding/docs/en.md

- 纯 CAI：适合语气、安全性与拒绝风格等主观行为对齐。
- GRPO + ORM：适合可自动校验、奖励稀疏且二值的任务。
- 自产样本对上的 DPO：由宪法原则构造偏好对，再用 DPO 训练。
- 完整 RLHF：适合单条规则难以表达的多目标权衡。
- AlphaEvolve：仅适用于评估器快速、确定且难以作弊的场景。

## 常见问答
type: qa
from: phases/15-autonomous-systems/02-star-family-reasoning/docs/en.md, phases/15-autonomous-systems/04-darwin-godel-machine/docs/en.md, phases/15-autonomous-systems/07-recursive-self-improvement/docs/en.md, phases/10-llms-from-scratch/09-constitutional-ai-self-improvement/docs/en.md

- **STaR 在 GSM8K 上提升多少？** GPT-J 从 5.8% 提升至 10.7%。
- **DGM 取得了哪些提升？** SWE-bench 从 20.0% 升至 50.0%，Polyglot 从 14.2% 升至 30.7%。
- **对齐伪装（Alignment faking）比例有多高？** 基础测试约 12%，尝试训练消除后升至 78%。
- **自我改进能凭空创造新能力吗？** 不能，它只是放大模型中已存在的信号。
- **健康的训练曲线是什么样？** 平均奖励上升、标准差稳定、KL 散度有界。

## 术语表
type: glossary
from: phases/10-llms-from-scratch/09-constitutional-ai-self-improvement/docs/en.md, phases/15-autonomous-systems/03-alphaevolve-evolutionary-coding/docs/en.md

- **ORM**: 结果奖励模型（Outcome Reward Model），仅对最终答案打一个分。
- **PRM**: 过程奖励模型（Process Reward Model），为推理的每一步打分。
- **RLAIF**: 基于 AI 反馈的强化学习，在模型偏好上运行 PPO 或 DPO。
- **SL-CAI**: CAI 第一阶段，在 `(prompt, revised)` 配对上做监督微调（SFT）。
- **MAP-elites**: 按特征向量分格的档案库，每个单元格保留最优变体。
