---
id: probability-statistics
title: 机器学习概率论与数理统计
code: PS
subtitle: 概率分布、贝叶斯推断、假设检验、自助法、Logits 采样与马尔可夫链，附从零实现 Python 与 SciPy 代码。
hue: 160
sources: phases/01-math-foundations/06-probability-and-distributions, phases/01-math-foundations/07-bayes-theorem, phases/01-math-foundations/15-statistics-for-ml, phases/01-math-foundations/16-sampling-methods, phases/01-math-foundations/22-stochastic-processes
source_hash: 2b0d4081c272ad27
---

## 从 Logits 到采样词元
type: architecture
from: phases/01-math-foundations/16-sampling-methods/docs/en.md, phases/01-math-foundations/16-sampling-methods/code/sampling.py

```arch
node | logits | 1,1 | Logits | 每词元一个分数
node | temp | 2,1 | 温度缩放 | 除以 T
node | soft | 3,1 | Softmax | 先减去最大值
node | topk | 1,2 | Top-k | 保留 k 个并重归一化
node | topp | 2,2 | Top-p | 累计和 >= p 最小集
node | pick | 3,2 | 采样 | sample_from_probs
edge | logits | temp |
edge | temp | soft |
edge | soft | topk | 概率
edge | topk | topp | 再过滤
edge | topp | pick |
```

## 贝叶斯 A/B 测试流程
type: flow
from: phases/01-math-foundations/07-bayes-theorem/docs/en.md, phases/01-math-foundations/07-bayes-theorem/code/bayes.py

1. **先验分布**: 将两个变体均初始化为均匀先验 Beta(1, 1)。
2. **观测数据**: A 在 1000 次展示中获得 50 次点击，B 获得 65 次点击。
3. **后验更新**: 调用 `beta_update(alpha, beta_param, successes, failures)` 累加计数。
4. **后验分布**: A 为 Beta(51, 951)（均值 0.051），B 为 Beta(66, 936)（均值 0.066）。
5. **蒙特卡洛模拟**: 从两者各自抽取 100,000 个样本，统计 B 胜出 A 的比例 P(B > A)。
6. **决策上线**: 高于 0.95 上线 B，低于 0.05 保留 A，否则继续收集数据。

## 代码中的核心任务
type: task-table
span: 2
from: phases/01-math-foundations/07-bayes-theorem/docs/en.md, phases/01-math-foundations/07-bayes-theorem/code/bayes.py, phases/01-math-foundations/15-statistics-for-ml/code/statistics.py, phases/01-math-foundations/06-probability-and-distributions/code/probability.py

| 任务 | 代码 |
|---|---|
| 单次检测计算后验概率 | `bayes(prior=0.0001, likelihood=0.99, false_positive_rate=0.01)` |
| 重复多次检测更新后验 | `sequential_bayes(prior, likelihood, false_positive_rate, num_tests)` |
| 带加一平滑的垃圾邮件过滤器 | `NaiveBayes(smoothing=1.0)`, then `classifier.train(train_docs, train_labels)` |
| 从 logits 计算交叉熵损失 | `cross_entropy_loss(logits, target_index)` |
| 计算自助法置信区间 | `bootstrap_statistic(data, stat_func, n_bootstrap=5000, ci=95)` |
| Welch t 检验与配对 t 检验 | `two_sample_ttest(data1, data2)`, `paired_ttest(data1, data2)` |
| 计算效应量及等级解释 | `cohens_d(data1, data2)`, then `interpret_cohens_d(d)` |
| 多重假设检验 Bonferroni 校正 | `bonferroni_correction(p_values, alpha=0.05)` |

## 从零实现采样方法
type: annotated-code
lang: python
from: phases/01-math-foundations/16-sampling-methods/docs/en.md, phases/01-math-foundations/16-sampling-methods/code/sampling.py

```python
x = sample_exponential_inverse_cdf(lam)  # 逆变换公式 -log(u) / lam
x = rejection_sample(target_pdf, proposal_sample, proposal_pdf, M)  # 接受率为 1/M
est = importance_sampling_estimate(f, target_pdf, proposal_pdf, proposal_sample, n)
idx = temperature_sample(logits, temperature)  # 先计算 z / T，再做 softmax
idx = top_k_sample(logits, k)  # 仅保留最大的 k 个 logits
idx = top_p_sample(logits, p)  # 累计概率达到 >= p 时截断
z = reparam_sample(mu, sigma)  # 重参数化 mu + sigma * epsilon
y = gumbel_softmax_sample(log_probs, temperature)  # 可微软独热向量
```

## 科学计算库调用
type: annotated-code
lang: python
from: phases/01-math-foundations/06-probability-and-distributions/docs/en.md, phases/01-math-foundations/16-sampling-methods/docs/en.md, phases/01-math-foundations/22-stochastic-processes/docs/en.md

```python
normal = stats.norm(loc=0, scale=1)
normal.cdf(1.96)  # 计算 P(X < 1.96)
normal.ppf(0.975)  # 逆累积分布函数（分位数）
samples = normal.rvs(size=10000)
probs = softmax(logits)  # 来自 scipy.special
rng = np.random.default_rng(42)
token = rng.choice(len(logits), p=probs)
distribution = distribution @ P  # 幂法迭代，重复 100 次
eigenvalues = np.linalg.eigvals(P)
spectral_gap = 1 - sorted(np.abs(eigenvalues))[-2]  # 混合时间约为 1/gap
```

## 核心公式
type: concepts
from: phases/01-math-foundations/06-probability-and-distributions/docs/en.md, phases/01-math-foundations/07-bayes-theorem/docs/en.md, phases/01-math-foundations/15-statistics-for-ml/docs/en.md, phases/01-math-foundations/16-sampling-methods/docs/en.md, phases/01-math-foundations/22-stochastic-processes/docs/en.md

- **贝叶斯定理**: $P(A \mid B) = \frac{P(B \mid A) \cdot P(A)}{P(B)}$，其中 $P(B)$ 为归一化常数。
- **方差**: $\mathrm{Var}(X) = \mathbb{E}[X^2] - (\mathbb{E}[X])^2$，无偏样本方差除以 $n-1$。
- **带温度的 Softmax**: $p_i = \exp(z_i / T) / \sum_j \exp(z_j / T)$。
- **拉普拉斯平滑**: 每个计数加 1，分母总数加上词表大小。
- **Beta 共轭更新**: 先验 Beta(a, b) 观测到 s 次成功与 f 次失败后变为 Beta(a + s, b + f)。
- **重要性权重**: $w(x) = p(x) / q(x)$，对 $x_i \sim q$ 计算 $f(x_i) \, w(x_i)$ 的均值。
- **Metropolis-Hastings**: 以概率 $\min(1, a)$ 接受；对称提议分布下 $a = p(x') / p(x)$。
- **朗之万动力学**: $x_{t+1} = x_t - dt \, \nabla U(x_t) + \sqrt{2 T \, dt} \, z_t$。

## 常用概率分布
type: command-table
from: phases/01-math-foundations/06-probability-and-distributions/docs/en.md, phases/01-math-foundations/07-bayes-theorem/docs/en.md, phases/01-math-foundations/16-sampling-methods/docs/en.md, phases/01-math-foundations/22-stochastic-processes/docs/en.md

| 分布名称 | 核心特性与用途 |
|---|---|
| 伯努利分布 | 均值 p、方差 p(1-p)，用于二分类建模 |
| 类别分布 | 各类概率之和为 1，对应 Softmax 输出 |
| 泊松分布 | 均值与方差均为 lambda，用于事件计数建模 |
| 均匀分布 Uniform(0, 1) | E[U] = 0.5、Var(U) = 1/12，所有采样器的起点 |
| 正态分布 | 1、2、3 个标准差内分别覆盖 68%、95%、99.7% |
| Beta(a, b) 分布 | 均值 a/(a+b)，伯努利似然的共轭先验 |
| 指数分布 | 逆 CDF 采样公式为 x = -ln(u) / lambda |
| 布朗运动 | B(t) 服从均值为 0、方差为 t 的正态分布 |

## 统计检验选型
type: command-table
from: phases/01-math-foundations/15-statistics-for-ml/docs/en.md

| 检验方法 | 适用场景 |
|---|---|
| 单样本 t 检验 | 样本均值对比已知 mu_0，自由度为 n - 1 |
| Welch t 检验 | 两组独立样本，不假设方差相等 |
| 配对 t 检验 | 两模型在同一交叉验证折上配对，检验差值 d_i 是否为 0 |
| 卡方检验 | 对比观测频次与期望频次 |
| Mann-Whitney U 检验 | 两独立组比较，不要求正态分布假设 |
| Wilcoxon 符号秩检验 | 配对数据非参数检验，适合 5 折或 10 折对比 |
| Spearman 等级相关 | 衡量基于秩次的单调关系，对离群点稳健 |
| 自助法（Bootstrap） | 适用于任意指标，取第 2.5 与 97.5 百分位作 95% CI |

## 关键数值与默认参数
type: defaults
from: phases/01-math-foundations/07-bayes-theorem/docs/en.md, phases/01-math-foundations/15-statistics-for-ml/docs/en.md, phases/01-math-foundations/15-statistics-for-ml/code/statistics.py, phases/01-math-foundations/16-sampling-methods/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| 显著性水平 alpha | 0.05 | 当 p 值低于该阈值时拒绝原假设 H0 |
| 95% 置信区间 z 值 | 1.96 | 区间为 x_bar 加减 z 倍 s / sqrt(n) |
| `n_bootstrap` | 5000 | 课程常用范围为 1000 到 10000 |
| 中心极限定理样本量 | n >= 30 | 偏态分布建议使用 n >= 100 |
| Cohen's d 大效应量 | 0.8 | 0.2 为小效应，0.5 为中等效应 |
| MH 接受率（高斯提议） | 0.234 | 高维空间的最优目标接受率 |
| Top-k 的 `k` | 40 | 文本生成常见默认设置 |
| 温度与核采样组合 | 0.7 + top-p 0.9 | 通用生成推荐组合 |

## 故障排查
type: troubleshooting
from: phases/01-math-foundations/06-probability-and-distributions/docs/en.md, phases/01-math-foundations/07-bayes-theorem/docs/en.md, phases/01-math-foundations/15-statistics-for-ml/docs/en.md, phases/01-math-foundations/16-sampling-methods/docs/en.md, phases/01-math-foundations/22-stochastic-processes/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| softmax 中 exp(102) 上溢 | logits 数值过大 | 计算前先减去最大 logit |
| 整条序列乘积概率变成 0.0 | 连乘约 30 项后发生下溢 | 改在对数空间相加 log 概率 |
| 朴素贝叶斯输出概率为 0 | 未登录词的极大似然计数为 0 | 使用加一拉普拉斯平滑 |
| 99% 准确率的检测实则仅约 1% 患病 | 罕见疾病先验概率极低 | 引入基础患病率并复测验证 |
| 20 个指标中有 1 个显著 | 出现假阳性的概率高达 64% | 使用 Bonferroni 校正：alpha / m |
| 仅提升 0.03% 却得到极小 p 值 | 样本量 n 极其庞大 | 同时报告效应量（如 Cohen's d） |
| MH 马尔可夫链停滞或收敛极慢 | 提议步长过大或过小 | 调整步长使接受率接近 23% |
| 少数样本主导了全部估计值 | 提议分布 q 与目标分布 p 偏离过大 | 改用自归一化重要性采样权重 |

## 常见问题
type: qa
from: phases/01-math-foundations/15-statistics-for-ml/docs/en.md, phases/01-math-foundations/16-sampling-methods/docs/en.md, phases/01-math-foundations/22-stochastic-processes/docs/en.md, phases/01-math-foundations/07-bayes-theorem/docs/en.md

- **p 值等于原假设 H0 为真的概率吗？** 不是。它表示在 H0 成立的前提下观测到当前极端数据的概率。
- **95% 置信区间是什么意思？** 重复抽样实验构建的区间中，有 95% 会包含真实总体均值。
- **为什么要使用重参数化技巧？** 随机采样会阻断梯度，改写为 z = mu + sigma * epsilon 后便可求导。
- **为什么 Top-p 往往优于 Top-k？** Top-p 能根据模型当前的置信度动态调整候选词集合大小。
- **马尔可夫链多久能混合收敛？** 谱隙为 0.2 时约需 5 步，谱隙为 0.01 时约需 100 步。
- **MAP 估计与正则化有何对应关系？** 高斯先验等价于 L2 正则，拉普拉斯先验等价于 L1 正则。

## 实用提示
type: tips
from: phases/01-math-foundations/15-statistics-for-ml/docs/en.md, phases/01-math-foundations/16-sampling-methods/docs/en.md, phases/01-math-foundations/22-stochastic-processes/docs/en.md

- 务必在同一测试集和相同的交叉验证折上对比两个模型。
- 汇报实验结论时，将 p 值与效应量一并报告。
- 在任意维度下，蒙特卡洛估计误差均以 O(1 / sqrt(N)) 速率收敛。
- 丢弃预热期（burn-in）样本，并从不同初值出发运行多条 MCMC 链。
- 随机游走经过 n 步后，距离原点的漂移量级约为 sqrt(n)。
- 事实问答与确定性任务应使用 T = 0.0（贪心解码）。
