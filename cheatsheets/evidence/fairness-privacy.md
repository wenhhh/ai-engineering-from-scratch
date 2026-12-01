# Evidence: cheatsheets/fairness-privacy.md

缩写: P18 = phases/18-ethics-safety-alignment. L20 = P18/20-bias-representational-harm, L21 = P18/21-fairness-criteria-group-individual-counterfactual, L22 = P18/22-differential-privacy-for-llms. d = docs/en.md, c = code/main.py.

## 三大公平性家族对比 (comparison, 5 rows)
- 核心规则：群体比率相等、相似个体相似决策、反事实属性变化决策不变: L21/d:3, 33, 39
- 理论来源：人口统计均等/均等几率/CUAE；Dwork 等 2012；Kusner 等 2017: L21/d:25-27, 33, 39
- 前置条件：群体标签 P(Y=1 | A=a)、度量 d、因果 DAG: L21/d:25, 35, 41
- 形式化检验：比率相等、Lipschitz 常数 L、反事实修改: L21/d:25-27, 33, 39
- 主要短板：基础率不等时三准则不可兼得、d 的定义是政策问题、受限于 DAG 合理性: L21/d:29, 35, 41

## 各准则适用场景 (tips, 6)
- 人口统计均等要求接受率相等: L21/d:25
- 均等几率要求 TPR 与 FPR 相等: L21/d:26
- 条件使用准确率均等要求预测价值相等: L21/d:27
- 个体公平性需要针对任务的相似性度量 d: L21/d:33-35
- 反事实公平性需要因果 DAG: L21/d:39-41
- 回溯反事实规避法律对干预受保护属性的限制: L21/d:49-51

## 核心公式 (concepts, 7)
- 人口统计均等: L21/d:25
- 均等几率: L21/d:26
- 条件使用准确率均等: L21/d:27
- 个体公平性 Lipschitz 条件: L21/d:33
- (ε, δ)-DP 定义: L22/d:25-29
- WEAT s(w, X, Y): L20/c:8, 50-53
- WEAT 效应量 mean_a(s) - mean_b(s): L20/c:9, 54-56

## DP-SGD 训练步骤 (flow, 6 steps)
1. 抽取小批量: L22/d:36
2. 计算单样本梯度: L22/d:37
3. 裁剪至阈值 C: L22/d:38
4. 求和并加标准差为 σ·C 的高斯噪声: L22/d:39
5. 用加噪总和更新参数: L22/d:40
6. 使用 Moments Accountant 或 Rényi DP 会计: L22/d:42

## 偏见的测量位置 (architecture, 5 nodes, 4 edges)
- 基于嵌入向量，RLHF 前嵌入上的 WEAT 度量表征: L20/d:32
- 基于输出概率，刻板印象补全的对数似然捕获部分行为偏见: L20/d:33
- 基于生成文本，简历打分、推荐信撰写与对话: L20/d:34
- 表征性伤害，刻板印象与群体抹除: L20/d:25
- 分配性伤害，实质结果不平等: L20/d:26
- 评测需要同时度量两类伤害: L20/d:28

## 玩具 WEAT 探针 (annotated-code, 8 lines)
- A、B、X、Y 词表: L20/c:77-80
- 科技/职业与照护/家庭轴: L20/c:31, 35
- pre = weat_score(A, B, X, Y) 正值含义: L20/c:82-84
- EMB = debias(EMB): L20/c:86
- gender_dir 与第 1 轴减第 0 轴: L20/c:60, 62
- post = weat_score 下降但未归零: L20/c:87, 92-93

## 群体指标与 DP 重加权 (annotated-code, 8 lines)
- gen(1000) 与 gen(500): L21/c:106-107
- 基础率 0.3 与 0.6: L21/c:24, 29
- train 默认 steps 200，lr 0.1: L21/c:37
- predict 返回 (pred, y, a): L21/c:56-62
- demographic_parity rate0, rate1: L21/c:65-68
- equalized_odds TPR, FPR: L21/c:71-77
- conditional_use PPV, NPV: L21/c:80-86
- 权重 2.0 与 0.5，使用 sample_weights 训练: L21/c:114-122

## 玩具 DP-SGD 实现 (annotated-code, 8 lines)
- clip(grad_w, C) 缩放到范数 C: L22/c:32-36, 49
- 裁剪 grad_b: L22/c:50
- 噪声标准差 sigma * C: L22/c:51-53
- b -= lr * (grad_b + noise_b): L22/c:55
- sigma 扫描 (0.0, 0.5, 1.0, 2.0, 4.0): L22/c:87
- dp_sgd 调用与准确率: L22/c:88-89
- analytical_epsilon 调用: L22/c:90

## 玩具代码默认值 (defaults, 7)
- C 为 1.0: L22/c:84
- analytical_epsilon 默认 delta 1e-5: L22/c:69, 85
- epochs 10，500 条训练行: L22/c:81, 83
- lr 0.05: L22/c:88
- sigma 0.0 为标准 SGD，无穷大 epsilon: L22/c:87, 94
- epsilon 在 [1, 10] 为示意区间非推荐默认值: L22/c:96, L22/d:42
- train steps: int = 200, lr: float = 0.1: L21/c:37

## 故障排查 (troubleshooting, 6)
- WEAT 未归零，去偏削弱而不消除，需概率与生成文本指标: L20/c:92-96
- 表征无偏但分配有偏，需同时度量两者: L20/d:28
- 单轴评测遗漏 (gender, race) 交叉偏见: L20/d:38
- 基础率不等下 DP 重加权损害 EO 与 CUAE，属政策选择: L21/c:127-132
- 金丝雀低估泄露，需关注最易被提取的数据: L22/d:52-55
- 置信度分数泄露，禁止暴露或做截断量化: L22/d:68-70

## 调用玩具代码 (task-table, 8)
- weat_score(identity_a, identity_b, ...): L20/c:48
- debias(emb): L20/c:59
- train(data, steps=200, lr=0.1, sample_weights=None): L21/c:37
- demographic_parity(preds): L21/c:65
- equalized_odds(preds): L21/c:71
- clip(g, C): L22/c:32
- dp_sgd(data, epochs, lr, sigma, C): L22/c:39
- analytical_epsilon(sigma, steps, delta=1e-5): L22/c:69

## 常见问题 (qa, 5)
- 基础率不等时群体准则不可兼得，Chouldechova / KMR 2017: L21/d:29, 97
- 回溯反事实基于实际特征推理: L21/d:51, 96
- MIA 与数据提取度量对象不同: L22/d:55
- LoRA + DP-SGD 仅保护适配器，基座固定: L22/d:46
- WinoIdentity 不确定性改变下游分配: L20/d:40
