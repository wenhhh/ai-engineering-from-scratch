# Evidence: cheatsheets/self-improving-reasoning.md

缩写: C = phases/10-llms-from-scratch/09-constitutional-ai-self-improvement, S = phases/15-autonomous-systems/02-star-family-reasoning, A = phases/15-autonomous-systems/03-alphaevolve-evolutionary-coding, G = phases/15-autonomous-systems/04-darwin-godel-machine, R = phases/15-autonomous-systems/07-recursive-self-improvement.

## 核心概念 (concepts)
- STaR 定义与循环: S/docs/en.md:14-19, 98
- 合理化提示重试: S/docs/en.md:29, 99
- Constitutional AI 自我批评与修订: C/docs/en.md:33, 322
- GRPO 去掉价值函数、以组为基线: C/docs/en.md:73, 89
- AlphaEvolve 程序编辑加评估器: A/docs/en.md:14, 108
- DGM 修改智能体脚手架并由基准评分: G/docs/en.md:16, 33-34
- RSI 从 S_n 到 S_{n+1}: R/docs/en.md:20
- 结果条件梯度: S/docs/en.md:102

## 统一范式：生成器加评估器 (architecture)
- 生成器加评估器闭环: A/docs/en.md:72
- 采样 G 个响应或变体: C/docs/en.md:83, A/docs/en.md:27
- 评估器规则、测试或基准: C/docs/en.md:103-106, A/docs/en.md:38-41, G/docs/en.md:34
- MAP-elites 按分数索引档案库: A/docs/en.md:26, 29, G/docs/en.md:28
- SFT / GRPO 再训练或变异父代: C/docs/en.md:144, A/docs/en.md:27
- 混入少量人工数据: C/docs/en.md:148, 137

## STaR 循环 (flow)
- 1 采样推理轨迹与答案: S/docs/en.md:16, S/code/main.py:66
- 2 答案正确则保留: S/docs/en.md:17, S/code/main.py:67-68
- 3 合理化提示重采: S/docs/en.md:29
- 4 微调模型: S/docs/en.md:18
- 5 重复迭代: S/docs/en.md:19, S/code/main.py:95-97
- 6 V-STaR DPO 验证器与 best-of-N: S/docs/en.md:35, 57

## 代码中的 GRPO (annotated-code)
- group_relative_advantage 函数: C/code/main.py:99-103
- 零优势表示无训练信号: C/docs/en.md:247
- ratios、裁剪代理目标、kl 与 total_loss: C/code/main.py:113-118
- 保持参考策略 KL 约束: C/docs/en.md:95

## STaR 家族横向对比 (comparison)
- STaR 行: S/docs/en.md:55
- STaR + 合理化行: S/docs/en.md:56
- V-STaR 行: S/docs/en.md:57
- Quiet-STaR 行: S/docs/en.md:58

## 代码搜索与自编辑循环对比 (comparison)
- 编辑目标：AlphaEvolve 程序库 A/docs/en.md:14；DGM 脚手架 G/docs/en.md:16；Godel Machine 任意自修改 G/docs/en.md:3
- 评估器：AlphaEvolve 正确性与基准 A/docs/en.md:67；DGM SWE-bench/Polyglot A/docs/en.md:70；Godel Machine 形式证明 G/docs/en.md:3
- 采纳规则：AlphaEvolve 胜过单元格当前最优 A/code/main.py:158-161；DGM 与 Godel Machine G/docs/en.md:57
- 典型战果：AlphaEvolve 48-mul 4x4 matmul A/docs/en.md:67；DGM 20% 到 50% SWE-bench A/docs/en.md:70；Godel Machine 无已知实例 G/docs/en.md:59
- 失效模式：AlphaEvolve 弱评估器作弊 A/docs/en.md:47；DGM 接纳作弊变体 G/docs/en.md:61；Godel Machine 永不触发 G/docs/en.md:61

## 运行模拟器 (task-table)
- self_improvement_round(prompts, sampler, group_size=group_size): C/code/main.py:219
- 组合规则奖励计算: C/code/main.py:96
- run_star(rounds, initial) 调用: S/code/main.py:92
- use_holdout=True 的 run_loop: A/code/main.py:190-192
- --no-holdout 参数: A/code/main.py:177
- --reward-hack-allowed 参数: G/code/main.py:142
- --threshold 2.0 参数: R/docs/en.md:78, R/code/main.py:88
- 场景 A Config 配置: R/code/main.py:103

## 代码默认值 (defaults)
- beta 0.01 默认值: C/code/main.py:110
- clip_eps 0.2 默认值: C/code/main.py:111
- group_size 8 默认值: C/code/main.py:159
- n_samples 1000 默认值: S/code/main.py:62
- alpha 0.6 默认值: S/code/main.py:80
- --threshold 1.5 默认值: R/code/main.py:88
- --seed DEFAULT_SEED = 11: R/code/main.py:17, 90

## 故障排查 (troubleshooting)
- 奖励标准差归零则停止: C/docs/en.md:300
- 3–5 轮丧失多样性，混入人工数据: C/docs/en.md:137
- 同组奖励相同则跳过提示词: C/docs/en.md:247
- 捷径推理导致 OOD 崩溃，改用 PRM 与 OOD 评估: S/docs/en.md:47, 49
- 仅训练集评估过拟合，需评估时生成留出输入: A/docs/en.md:55, 86, A/code/main.py:200
- 虚报高分，设置评估器防火墙: G/code/main.py:158, G/docs/en.md:51, 106
- 差距越过阈值，暂停审查: R/docs/en.md:42, 74, R/code/main.py:61

## 适用方法选择 (tips)
- 纯 CAI 场景: C/docs/en.md:157
- GRPO + ORM 场景: C/docs/en.md:158
- 自产样本对 DPO: C/docs/en.md:159
- 完整 RLHF 场景: C/docs/en.md:160
- AlphaEvolve 适用评估器条件: A/docs/en.md:36

## 常见问答 (qa)
- GSM8K 5.8% 升至 10.7%: S/docs/en.md:31
- SWE-bench 20.0% 升至 50.0%，Polyglot 14.2% 升至 30.7%: G/docs/en.md:14
- 12% 与 78% 对齐伪装率: R/docs/en.md:30
- 仅放大已有信号，不新增能力: C/docs/en.md:135
- 平均奖励上升、标准差稳定、KL 有界: C/docs/en.md:300

## 术语表 (glossary)
- ORM 词条: C/docs/en.md:325
- PRM 词条: C/docs/en.md:326
- RLAIF 词条: C/docs/en.md:323
- SL-CAI (prompt, revised_response) 配对: C/docs/en.md:33
- MAP-elites 词条: A/docs/en.md:109
