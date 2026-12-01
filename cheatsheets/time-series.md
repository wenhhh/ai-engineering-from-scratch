---
id: time-series
title: 时间序列基础
code: TS
subtitle: 检验平稳性、构建滞后特征、执行前向步进验证并击败朴素基线；涵盖随机游走与马尔可夫链。
hue: 170
sources: phases/02-ml-fundamentals/15-time-series, phases/01-math-foundations/22-stochastic-processes, phases/02-ml-fundamentals/16-anomaly-detection
source_hash: 9e6f6bc8c914da18
---

## 从原始序列到可信预测
type: architecture
from: phases/02-ml-fundamentals/15-time-series/docs/en.md, phases/02-ml-fundamentals/15-time-series/code/time_series.py

```arch
node | raw | 1,1 | 原始序列 | 先绘图观察
node | stat | 2,1 | 平稳性检查 | 滚动均值与方差
node | diff | 3,1 | 差分 | 至多两轮
node | lags | 4,1 | 滞后特征 | t-1 及更早时刻
node | wf | 4,2 | walk_forward_split | 训练早于测试
node | model | 3,2 | 预测模型 | Ridge/SimpleAR/ARIMA
node | base | 2,2 | 基线对比 | 持续/季节朴素
node | score | 1,2 | 评分指标 | MAE, RMSE, MAPE
edge | raw | stat |
edge | stat | diff | 漂移
edge | diff | lags |
edge | lags | wf |
edge | wf | model | 折叠
edge | model | base | 必须超越
edge | base | score |
```

## 前向步进验证
type: flow
from: phases/02-ml-fundamentals/15-time-series/docs/en.md

1. **Train**: 在截止时刻 `t` 的历史数据上拟合模型。
2. **Predict**: 预测 `t+1`，或多步预测 `t+1` 至 `t+k`。
3. **Slide**: 将验证窗口沿时间轴向前推进。
4. **Repeat**: 确保每个测试折严格晚于其全部训练数据。
5. **Expanding window**: 训练集不断扩大，适合旧数据依然有效的平稳世界。
6. **Sliding window**: 固定窗口大小，适合环境不断变化、陈旧数据有害的场景。

## 代码中的任务函数
type: task-table
from: phases/02-ml-fundamentals/15-time-series/code/time_series.py

| 任务 | 代码 |
|---|---|
| 差分消除趋势 | `difference(series, order=1)` |
| 滚动统计与平稳性判定 | `check_stationarity(series, window=50)` |
| 计算滞后自相关（ACF） | `autocorrelation(series, max_lag=20)` |
| 将序列转为特征矩阵 X 与 y | `make_lag_features(series, n_lags)` |
| 按时间顺序划分验证折 | `walk_forward_split(n_samples, n_splits=5, min_train=50)` |
| 基于滞后特征拟合自回归 | `SimpleAR(n_lags=5).fit_series(series)` |
| 递归多步前瞻预测 | `forecast(last_values, n_steps)` |
| 计算跳过零值的百分比误差 | `mape(y_true, y_pred)` |

## 生产库实现方式
type: annotated-code
lang: python
from: phases/02-ml-fundamentals/15-time-series/docs/en.md

```python
X, y = make_lag_features(series, n_lags=10)
for train_idx, test_idx in walk_forward_split(len(X)):
    model = Ridge(alpha=1.0)
    model.fit(X[train_idx], y[train_idx])
    predictions = model.predict(X[test_idx])
model = ARIMA(train_series, order=(5, 1, 2))      # 依次对应 p, d, q
fitted = model.fit()
forecast = fitted.forecast(steps=30)            # 向未来预测 30 步
tscv = TimeSeriesSplit(n_splits=5)                # scikit-learn 前向交叉验证
scores = cross_val_score(model, X, y, cv=TimeSeriesSplit(n_splits=5))
```

## 核心概念定义
type: concepts
from: phases/02-ml-fundamentals/15-time-series/docs/en.md

- **序列分解**: 由趋势、季节性与残差构成；残差呈白噪声说明分解到位。
- **平稳性（Stationary）**: 均值、方差与自相关结构不随时间推移发生漂移。
- **差分（Differencing）**: $\text{diff}[t] = \text{value}[t] - \text{value}[t-1]$。
- **ACF**: 序列与自身滞后副本的相关性，只取到相关性可忽略的滞后阶数。
- **PACF**: 剔除更短滞后阶的间接影响后，滞后 k 阶的偏自相关。
- **ARIMA(p, d, q)**: p 个历史观测值、d 轮差分、q 个历史预测误差项。
- **MAE / RMSE / MAPE**: 平均绝对误差、均方根误差、平均绝对百分比误差。
- **目标对齐**: 预测目标在 t 时刻，所有输入特征只能使用 `t-1` 及更早信息。

## 预测方法选型
type: command-table
from: phases/02-ml-fundamentals/15-time-series/docs/en.md

| 方法 | 适用场景 |
|---|---|
| 滞后特征 + 机器学习 | 外部协变量丰富时，推荐从梯度提升树起步 |
| ARIMA | 单变量短期预测；存在周期时改用 SARIMA |
| 指数平滑 | 用 Holt-Winters 建模简单趋势与季节性 |
| 神经网络 | 长序列以及跨多条相关序列联合建模 |
| 递归预测（Recursive） | 将预测值回喂自身，适合 1–5 步短期预测 |
| 直接预测（Direct） | 每个预测步长训练一个模型，适合长视距预测 |
| 多输出预测（Multi-output） | 单个模型一次性输出未来全部步长 |

## 默认值与关键数字
type: defaults
from: phases/02-ml-fundamentals/15-time-series/docs/en.md, phases/02-ml-fundamentals/15-time-series/code/time_series.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `check_stationarity` 窗口 | 50 | 滚动统计窗口大小 |
| 均值漂移上限 | 0.5 | 前半段与后半段均值差占标准差的倍数 |
| 方差比上限 | 2.0 | 超过该比值判定为非平稳 |
| ADF 检验 p 值 | 0.05 | 低于此值拒绝非平稳原假设 |
| `max_lag` | 20 | 自相关函数的默认最大滞后阶 |
| `n_splits`, `min_train` | 5 | 首个测试折前至少有 `min_train=50` 行 |
| 常用滚动窗口 | 7 天和 14 天 | 按天统计均值、标准差与极值 |
| 周季节性滞后 | 滞后 7 | 必要时同时加入 lag 14 |

## 常见错误与修复
type: troubleshooting
from: phases/02-ml-fundamentals/15-time-series/docs/en.md, phases/02-ml-fundamentals/15-time-series/code/time_series.py

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 随机划分 MSE 明显更低 | 未来信息泄漏进训练集 | 改用前向步进或按时间严格切分 |
| 回测指标好到近乎完美 | 不小心引入了 t 时刻特征 | 逐列审计特征的时间对齐边界 |
| 完全抓不到季节波动 | 测试集跨度短于一个完整周期 | 至少留出一个完整季节周期作测试 |
| 营收翻倍后模型预测滞后 | 序列绝对量纲发生变化 | 改对百分比变化率或对数差分建模 |
| 加入大量滞后项后过拟合 | 误以为“历史越长越好” | 依据 ACF 截尾点挑选滞后阶数 |
| 线性模型预测持续发散漂移 | 未先消除趋势项 | 先做差分平稳化，再送入线性模型 |
| 效果还不如季节朴素基线 | 存在泄漏、评估出错或序列纯粹随机 | 先查代码缺陷，不要盲目调超参 |
| 上线一段时间后误差攀升 | 外部世界分布发生漂移 | 定期在最新滚动数据上重新训练 |

## 代码中的随机过程
type: annotated-code
lang: python
from: phases/01-math-foundations/22-stochastic-processes/code/stochastic.py, phases/01-math-foundations/22-stochastic-processes/docs/en.md

```python
positions = random_walk_1d(n_steps, seed=None)    # 标准差按 sqrt(n) 增长
mc = MarkovChain(P, state_names=names)            # 转移矩阵 P 每行之和为 1
pi = mc.stationary_distribution()                 # 对应特征值 1 的左特征向量
states = mc.simulate(start_state=0, n_steps=100000, seed=42)
traj = langevin_dynamics(grad_U, x0, dt, temperature, n_steps)
samples, acc_rate = metropolis_hastings(
    target_log_prob=bimodal_log_prob,
    proposal_std=2.0, x0=np.array([0.0]), n_samples=100000, seed=42)
samples_flat = samples[10000:, 0]                 # 丢弃预热期（burn-in）样本
```

## 随机游走与马尔可夫链
type: concepts
from: phases/01-math-foundations/22-stochastic-processes/docs/en.md

- **随机游走**: 均值为 0，标准差为 $\sqrt{n}$；走 10,000 步标准差约为 100。
- **马尔可夫性**: 下一状态的转移概率仅取决于当前所在状态。
- **平稳分布**: 满足 $\pi P = \pi$；天气链示例平稳分布为 `[0.55, 0.18, 0.27]`。
- **收敛条件**: 要求马尔可夫链既不可约（Irreducible）又非周期（Aperiodic）。
- **谱隙（Spectral gap）**: 等于 1 减去第二大特征值；谱隙为 0.2 时约 5 步混合。
- **布朗运动步进**: $B(t + dt) = B(t) + \sqrt{dt} \, z$。
- **朗之万动力学**: $x_{t+1} = x_t - dt \, \nabla U(x_t) + \sqrt{2 T \, dt} \, z_t$。
- **Metropolis-Hastings**: 以 $\min(1, a)$ 接受候选样本，目标接受率约为 23%。

## 时序中的异常检测
type: tips
from: phases/02-ml-fundamentals/16-anomaly-detection/docs/en.md

- 90 度在夏天正常而冬天异常，上下文异常必须引入时间特征。
- 连续 50 次登录失败属于攻击，集体异常必须采用序列感知方法。
- 构造滚动统计量、同比/环比比率以及距上次事件间隔等特征。
- 30 天滚动统计特征意味着线上打分时也必须缓存最近 30 天历史。
- 持续追踪异常得分分布，固定不变的阈值很快会过时失效。

## 常见问答
type: qa
from: phases/02-ml-fundamentals/15-time-series/docs/en.md

- **为什么不能用随机 k 折交叉验证？** 时序样本并非独立同分布，随机切分会把未来泄漏进训练。
- **通常需要做几轮差分？** 绝大多数真实业务序列至多只需一到两轮差分。
- **应该选多少个滞后阶？** 看 ACF 图；月度数据在 lag 12 出现尖峰说明存在年度季节性。
- **树模型也需要先做差分吗？** 树模型能直接拟合部分趋势，但线性模型必须先平稳化。
- **遇到长尾偏态的营收序列怎么办？** 转到对数空间预测，最后再做指数还原。
- **应该先对比哪个基线？** 依次比对末值延续（Persistence）、季节朴素与移动平均。
