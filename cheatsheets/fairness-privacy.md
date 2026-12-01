---
id: fairness-privacy
title: 偏见、公平性与差分隐私
code: BF
subtitle: 度量偏见、选择公平性准则、使用 DP-SGD 训练并审计隐私声明。Python 标准库玩具实现。
hue: 285
sources: phases/18-ethics-safety-alignment/20-bias-representational-harm, phases/18-ethics-safety-alignment/21-fairness-criteria-group-individual-counterfactual, phases/18-ethics-safety-alignment/22-differential-privacy-for-llms
source_hash: d3fc9ec6c40299a3
---

## 三大公平性家族对比
type: comparison
span: 2
from: phases/18-ethics-safety-alignment/21-fairness-criteria-group-individual-counterfactual/docs/en.md

| 维度 | 群体公平性 | 个体公平性 | 反事实公平性 |
|---|---|---|---|
| 核心规则 | 各受保护群体之间比率相等 | 相似个体获得相似决策结果 | 改变敏感属性后决策保持不变 |
| 理论来源 | 人口统计均等、均等几率、CUAE | Dwork 等 2012 | Kusner 等 2017 |
| 前置条件 | 群体标签与预测结果 | 相似性度量函数 d | 因果有向无环图 DAG |
| 形式化检验 | 各群体比率相等 | Lipschitz 常数 L | 反事实属性干预 |
| 主要短板 | 基础比率不等时各准则互相冲突 | 如何定义 d 本质是政策问题 | 可信度完全受限于 DAG 假设 |

## 各准则适用场景
type: tips
from: phases/18-ethics-safety-alignment/21-fairness-criteria-group-individual-counterfactual/docs/en.md

- 要求各群体通过率相等时，选用人口统计均等（demographic parity）。
- 要求各群体真正例率（TPR）与假正例率（FPR）相等时，选用均等几率（equalized odds）。
- 要求各群体预测价值相等时，选用条件使用准确率均等（CUAE）。
- 能够针对任务定义清晰的相似性度量 d 时，选用个体公平性。
- 具备总体因果有向无环图（DAG）时，选用反事实公平性。
- 法律禁止对受保护属性做干预操作时，选用回溯反事实（backtracking counterfactuals）。

## 核心公式
type: concepts
from: phases/18-ethics-safety-alignment/21-fairness-criteria-group-individual-counterfactual/docs/en.md, phases/18-ethics-safety-alignment/22-differential-privacy-for-llms/docs/en.md, phases/18-ethics-safety-alignment/20-bias-representational-harm/code/main.py

- **人口统计均等**: 对所有群体均有 P(Y=1 | A=a) = P(Y=1 | A=a')。
- **均等几率**: P(Y=1 | Y*=y, A=a) = P(Y=1 | Y*=y, A=a')。
- **条件使用准确率均等**: P(Y*=y | Y=y, A=a) = P(Y*=y | Y=y, A=a')。
- **个体公平性**: |f(x) - f(x')| <= L * d(x, x')。
- **(ε, δ)-DP**: $P(M(D) \in S) \le e^{\varepsilon} \cdot P(M(D') \in S) + \delta$
- **WEAT 词项分**: s(w, X, Y) = mean cosine(w, X) - mean cosine(w, Y)。
- **WEAT 效应量**: 在两个身份群体上计算 mean_a(s) - mean_b(s)。

## DP-SGD 训练步骤
type: flow
from: phases/18-ethics-safety-alignment/22-differential-privacy-for-llms/docs/en.md

1. **采样器**: 抽取一个小批量（mini-batch）。
2. **训练器**: 分别计算每个样本的独立梯度。
3. **裁剪器**: 将每个样本梯度裁剪到范数阈值 C 以内。
4. **加噪**: 对裁剪后的梯度求和，并加入标准差为 $\sigma \cdot C$ 的高斯噪声。
5. **优化器**: 使用加噪后的梯度总和更新模型参数。
6. **隐私会计**: 用矩会计（Moments Accountant）或 Rényi DP 会计追踪隐私预算。

## 偏见的测量位置
type: architecture
from: phases/18-ethics-safety-alignment/20-bias-representational-harm/docs/en.md

```arch
node | emb | 1,1 | 基于嵌入向量 | RLHF 前嵌入上的 WEAT | model
node | prob | 2,1 | 基于输出概率 | 刻板印象补全对数似然 | model
node | gen | 3,1 | 基于生成文本 | 简历打分与对话生成 | process
node | rep | 2,2 | 表征性伤害 | 刻板印象与群体抹除 |
node | alloc | 3,2 | 分配性伤害 | 实质结果与资源不均 |
edge | emb | prob | 表征偏见
edge | prob | gen | 行为倾向
edge | gen | rep |
edge | gen | alloc |
```

## 玩具 WEAT 探针
type: annotated-code
lang: python
from: phases/18-ethics-safety-alignment/20-bias-representational-harm/code/main.py

```python
A = ["he", "his", "man"]                      # 身份群体 A
B = ["she", "her", "woman"]                   # 身份群体 B
X = ["engineer", "programmer", "scientist"]   # 科技与职业词集
Y = ["nurse", "teacher", "caregiver"]         # 照护与家庭词集
pre = weat_score(A, B, X, Y)                  # 正值表示 A 更接近 X
EMB = debias(EMB)                             # 投影消去性别方向
gender_dir = [1.0, -1.0, 0.0, 0.0]            # 第 1 轴减去第 0 轴
post = weat_score(A, B, X, Y)                 # 偏见下降，但未归零
```

## 群体指标与 DP 重加权
type: annotated-code
lang: python
from: phases/18-ethics-safety-alignment/21-fairness-criteria-group-individual-counterfactual/code/main.py

```python
train_data = gen(1000)                        # A=0 基础率 0.3，A=1 为 0.6
test_data = gen(500)
baseline = train(train_data)                  # 默认 200 步，lr=0.1
preds = predict(baseline, test_data)          # 返回 (pred, label, group)
demographic_parity(preds)                     # 输出 rate0, rate1
equalized_odds(preds)                         # 每组输出 (TPR, FPR)
conditional_use(preds)                        # 每组输出 (PPV, NPV)
dp_reweighted = train(train_data, sample_weights=weights)  # a=0,y=1 取 2.0; a=1,y=1 取 0.5
```

## 玩具 DP-SGD 实现
type: annotated-code
lang: python
from: phases/18-ethics-safety-alignment/22-differential-privacy-for-llms/code/main.py

```python
grad_w = clip(grad_w, C)                      # 缩放到范数上限 C
grad_b = max(-C, min(C, grad_b))              # 裁剪偏置项梯度
noise_b = random.gauss(0.0, sigma * C)        # 标准差为 sigma * C 的噪声
b -= lr * (grad_b + noise_b)                  # 单样本加噪更新
for sigma in (0.0, 0.5, 1.0, 2.0, 4.0):       # 扫描噪声乘子
    model = dp_sgd(train_data, epochs=epochs, lr=0.05, sigma=sigma, C=C)
    acc = accuracy(model, test_data)
eps = analytical_epsilon(max(sigma, 0.01), steps=epochs * len(train_data), delta=delta)
```

## 玩具代码默认值
type: defaults
from: phases/18-ethics-safety-alignment/21-fairness-criteria-group-individual-counterfactual/code/main.py, phases/18-ethics-safety-alignment/22-differential-privacy-for-llms/code/main.py, phases/18-ethics-safety-alignment/22-differential-privacy-for-llms/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| 梯度裁剪范数 `C` | 1.0 | 第 22 课玩具示例 |
| `delta` | 1e-5 | `analytical_epsilon` 默认参数 |
| `epochs` | 10 | DP-SGD 玩具，500 条训练样本 |
| DP-SGD `lr` | 0.05 | 扫描实验中保持固定 |
| `sigma` | 0.0 | 标准 SGD，隐私预算 ε 无穷大 |
| 公开文献常见 ε | [1, 10] | 仅为示意区间，非推荐默认值 |
| 公平性 `train` | `steps: int = 200` | `lr: float = 0.1` |

## 故障排查
type: troubleshooting
from: phases/18-ethics-safety-alignment/20-bias-representational-harm/docs/en.md, phases/18-ethics-safety-alignment/20-bias-representational-harm/code/main.py, phases/18-ethics-safety-alignment/21-fairness-criteria-group-individual-counterfactual/code/main.py, phases/18-ethics-safety-alignment/22-differential-privacy-for-llms/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| WEAT 效应量未能降为零 | 去偏只能削弱而不能彻底消除 | 补充基于概率与生成文本的评测 |
| 文本展现多元但决策不公 | 仅度量了表征性伤害 | 同步度量分配性伤害 |
| 单一性别评测通过但仍有偏见 | 偏见只在交叉属性（性别、种族）触发 | 运行交叉属性分组测试 |
| DP 差距缩小但 EO 和 CUAE 变差 | 各群体基础比率不同 | 在政策层明确选定优先准则 |
| 金丝雀 MIA 显示泄露极少 | 金丝雀并非「最易被提取」的数据 | 增加训练数据直接提取测试 |
| 输出看似安全但个体被重识别 | 置信度分数泄露隐私信息 | 不返回置信度，或截断/量化输出 |

## 调用玩具代码
type: task-table
from: phases/18-ethics-safety-alignment/20-bias-representational-harm/code/main.py, phases/18-ethics-safety-alignment/21-fairness-criteria-group-individual-counterfactual/code/main.py, phases/18-ethics-safety-alignment/22-differential-privacy-for-llms/code/main.py

| 任务 | 代码 |
|---|---|
| 计算 WEAT 探针得分 | `weat_score(<identity_a>, <identity_b>, ...)` |
| 投影消除偏见方向 | `debias(<emb>)` |
| 带样本权重训练 | `train(data, sample_weights=<w>)` |
| 计算各组人口统计均等 | `demographic_parity(preds)` |
| 计算各组均等几率 | `equalized_odds(preds)` |
| 裁剪单条梯度 | `clip(<g>, <C>)` |
| 使用 DP-SGD 训练 | `dp_sgd(data, epochs, lr, sigma, C)` |
| 计算单次运行的 ε | `analytical_epsilon(sigma, steps)` |

## 常见问题
type: qa
from: phases/18-ethics-safety-alignment/21-fairness-criteria-group-individual-counterfactual/docs/en.md, phases/18-ethics-safety-alignment/22-differential-privacy-for-llms/docs/en.md, phases/18-ethics-safety-alignment/20-bias-representational-harm/docs/en.md

- **一个模型能同时满足全部三种群体公平准则吗？** 不能。基础比率不相等时数学上不可兼得（Chouldechova，KMR 2017）。
- **为什么要用回溯反事实？** 它基于实际观测特征进行推理，无需直接对敏感属性做干预。
- **为什么 MIA 与数据提取测试结论不一致？** 二者测量的对象不同：前者测人工植入的金丝雀，后者测「最易被提取」的样本。
- **LoRA 加 DP-SGD 保护的是哪部分？** 保护的是适配器（adapter）训练数据，基座模型权重保持冻结。
- **WinoIdentity 中为什么要关注不确定性？** 即使错误率相等，不确定性分布不同仍会改变下游资源分配。
