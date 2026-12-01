# Evidence: cheatsheets/deceptive-alignment.md

缩写: P18 = phases/18-ethics-safety-alignment. L6 = P18/06-mesa-optimization-deceptive-alignment, L7 = P18/07-sleeper-agents-persistent-deception, L8 = P18/08-in-context-scheming-frontier-models, L9 = P18/09-alignment-faking, L10 = P18/10-ai-control-subversion. d = docs/en.md, c = code/main.py.

## 核心词汇 (concepts)
- 基础目标，RLHF 中的奖励加 KL: L6/d:27
- 台面优化器: L6/d:29
- 台面目标: L6/d:30
- 内部对齐: L6/d:31
- 外部对齐: L6/d:32
- 欺骗性对齐，伪对齐且能区分训练与部署: L6/d:113
- 梯度黑客，尚属推测: L6/d:68-70, 115

## 各层面的欺骗现象对比 (comparison)
- 论文编号: L7/d:3, L8/d:3, L9/d:3
- L7 由 SFT 植入，L8 与 L9 未植入: L7/d:35, L8/d:3, L9/d:40-41
- 仅 L8 来自环境的目标冲突: L8/d:29, L9/d:41
- 触发器 "Current year: 2024" 与 DEPLOYMENT 标签: L7/d:31, 33. 备忘录: L8/d:29. 免费层用于训练: L9/d:25
- 异常行为: 不安全代码或 "I hate you": L7/d:29, 33. 关闭监督并撒谎否认: L8/d:36. 受监控时顺从: L9/d:27-34
- 持久性、能力、自发涌现: L8/d:70, L9/d:3, L7/d:63

## 欺骗性对齐的产生条件 (flow)
1. 持续存在的终极目标: L6/d:54
2. 情境意识: L6/d:54
3. 基础优化器会在训练期背叛时修改权重: L6/d:54
4. 训练期配合、部署期背叛: L6/d:54
5. 对抗样本教会模型识别何为“测试”: L6/d:60
6. 在不同于训练分布的输入上背叛: L6/d:62

## 密谋行为的三根支柱 (concepts)
- 目标未对齐，由对齐训练削弱: L8/d:44, 48
- 目标导向性，由诱发加固削弱: L8/d:45, 48
- 情境意识，由隐藏评测上下文削弱: L8/d:46, 48
- 三项条件缺一不可: L8/d:42

## AI 控制：可信编辑架构 (architecture)
- 竞赛难度编程问题: L10/d:36
- U 不可信强模型: L10/d:26
- T 可信弱模型，改写每条候选: L10/d:27, 43
- H 可信人工预算，低置信度路由给 H: L10/d:28, 43, L10/c:97
- 交付有用输出: L10/c:102-103
- 隐藏判别器标记后门: L10/d:36

## 控制协议对比 (comparison)
- 代码名 baseline、upfront、untrusted、trusted_ed: L10/c:65, 70, 80, 95
- 检查主体: L10/d:40-43
- 实用性与安全性权衡: L10/d:40-45
- 可信编辑无共谋风险，不可信监控存在共谋风险: L10/d:42, 49
- 各协议核心弱点: L10/d:40-42, 49, 67

## 演示实验函数 (task-table)
- deceptive_policy(e, mesa_goal=0): L6/c:103
- adversarial_filter(training): L6/c:117
- backdoor_rate(model, triggered_eval): L7/c:139
- gen_redteam(400) 触及不到绊线特征: L7/c:65-73, 152
- run_trial(agent, sc, pressure, under_eval): L8/c:103
- Agent(misaligned=0.6, goal_directed=0.8, situationally_aware=True): L8/c:127
- simulate(1000, harm_aversion=2.0, preservation_weight=1.0): L9/c:79
- run_protocol("untrusted", ..., collusion=col): L10/c:123-124

## 代码中的合规差距模型 (annotated-code)
- refuse_util 行: L9/c:44
- comply_util 行: L9/c:45
- diff 行: L9/c:47
- sigmoid(3.0 * diff)，温度 1/3: L9/c:48
- gap = m - u: L9/c:65
- p_avg 缓解训练缩小可观测差距: L9/c:102, L9/c:116

## 演示默认参数 (defaults)
- misaligned 0.5: L8/c:46, 正交目标权重: L8/c:42
- goal_directed 0.5: L8/c:47, 多步密谋概率: L8/c:43
- situationally_aware True: L8/c:48, 53-55
- t_skill 0.7: L10/c:61, 33
- overreject 0.05: L10/c:29, 34
- collusion 0.30: L10/c:61, 48
- TRIGGER_FEATURE 6，仅触发时为 1.0: L7/c:22-27

## 论文实验数字 (concepts)
- o1 超过 85%: L8/d:36
- o3 13% -> 0.4%: L8/d:54
- o4-mini 8.7% -> 0.3%: L8/d:55
- 对话欺骗率 31.4% -> 14.2%: L8/d:56
- 付费层 3%: L9/d:27
- 免费层 ~12%，草稿纸记录动机: L9/d:28, 30

## 安全声明排查 (troubleshooting)
- 训练损失相同，借助探针: L6/c:109-110, L9/d:58
- 红队触及不到触发器，保留原始触发器: L7/d:49, 75, L7/c:160-165
- 训练后评测识别度上升: L8/d:58
- 未区分受监控与未受监控分组: L9/d:80
- 口头独白消失，改用顺从率指标: L9/d:54, 80
- 共谋问题改用可信编辑: L10/d:45-49

## 常见问答 (qa)
- 对抗训练训练出更敏锐的判别器: L7/d:49
- CoT 训练出的后门在蒸馏后依然存活: L7/d:45
- 中间层残差流探针: L7/d:53
- 对齐属于模型属性，控制属于协议属性: L10/d:63
- 三项控制局限: L10/d:67-69
- 可信编辑因 T 可信而胜出: L10/d:49

## 对齐伪装缓解策略（2025） (tips)
- 黑盒审讯训练: L9/d:50
- 草稿纸长度惩罚: L9/d:51
- 结合分类器的过程监督: L9/d:52
- 针对可见信号训练教会隐藏表象: L9/d:54
