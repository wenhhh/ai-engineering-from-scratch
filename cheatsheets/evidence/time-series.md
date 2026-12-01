# Evidence: cheatsheets/time-series.md

缩写: L15 = phases/02-ml-fundamentals/15-time-series, L22 = phases/01-math-foundations/22-stochastic-processes, L16 = phases/02-ml-fundamentals/16-anomaly-detection. d = docs/en.md. TS = L15/code/time_series.py, ST = L22/code/stochastic.py.

## 从原始序列到可信预测 (architecture, 8 nodes, 7 edges)
- 原始序列先绘图观察: L15/d:418
- 平稳性检查，滚动均值与标准差: L15/d:90, TS:36-58
- 差分至多两轮: L15/d:92-98
- 滞后特征取 t-1 及更早: L15/d:123, 145
- walk_forward_split 确保训练早于测试: L15/d:262-273, TS:89
- 模型 Ridge、SimpleAR、ARIMA: L15/d:280, 344, 354
- 基线持续预测与季节朴素: L15/d:408-414
- 评分指标 MAE、RMSE、MAPE: L15/d:389-391

## 前向步进验证 (flow, 6 steps)
1. 在截止 t 的数据上训练: L15/d:181
2. 预测 t+1 或 t+1 至 t+k: L15/d:182
3. 向前滑动窗口: L15/d:183
4. 重复并保证测试晚于训练: L15/d:184-186
5. 扩展窗口适合旧数据仍有效: L15/d:188
6. 滑动窗口适合旧数据过时: L15/d:188

## 代码中的任务函数 (task-table, 8)
- difference(series, order=1): TS:29
- check_stationarity(series, window=50) 返回滚动统计与 is_stationary: TS:36, 57
- autocorrelation(series, max_lag=20): TS:60
- make_lag_features(series, n_lags): TS:75
- walk_forward_split(n_samples, n_splits=5, min_train=50): TS:89
- SimpleAR(n_lags=5) 与 fit_series(series): TS:106-107, 122
- forecast(last_values, n_steps) 递归预测: TS:126-140
- mape(y_true, y_pred) 屏蔽零值: TS:151-153

## 生产库实现方式 (annotated-code, 11 lines)
- make_lag_features(series, n_lags=10) 配 walk_forward_split 与 Ridge(alpha=1.0): L15/d:341-346
- ARIMA(train_series, order=(5, 1, 2))、model.fit()、forecast(steps=30): L15/d:354-356
- TimeSeriesSplit(n_splits=5): L15/d:368
- cross_val_score 配 cv=TimeSeriesSplit(n_splits=5): L15/d:381

## 核心概念定义 (concepts, 8)
- 趋势、季节性、残差与白噪声: L15/d:80-82
- 平稳性定义: L15/d:86, 446
- 差分公式: L15/d:94-96
- ACF 与截取至可忽略滞后: L15/d:112, 117
- PACF 定义: L15/d:449
- ARIMA(p, d, q): L15/d:194-198
- MAE、RMSE、MAPE: L15/d:389-391
- 目标对齐陷阱: L15/d:145

## 预测方法选型 (command-table, 7)
- 滞后特征 + ML 外部特征与梯度提升起步: L15/d:206, 212
- ARIMA 单变量短期与 SARIMA: L15/d:207
- 指数平滑与 Holt-Winters: L15/d:208
- 神经网络适合长序列与多序列: L15/d:210
- 递归预测 1–5 步: L15/d:218, 224
- 直接预测适合长视距: L15/d:220, 224
- 多输出一次预测全视距: L15/d:222

## 默认值与关键数字 (defaults, 8)
- window 50: TS:36
- 均值漂移 0.5 倍标准差: TS:55, L15/d:317
- 方差比 2.0: TS:55, L15/d:317
- ADF p 值 0.05: L15/d:108
- max_lag 20: TS:60
- n_splits 5、min_train=50: TS:89
- 滚动窗口 7 and 14: L15/d:396
- lag 7 与可选 14: L15/d:143

## 常见错误与修复 (troubleshooting, 8)
- 随机切分 MSE 偏低因未来泄漏: TS:284-285, L15/d:230
- 误用未来特征需审计时间对齐: L15/d:231
- 留出完整季节周期: L15/d:232, 422
- 量纲变化改用百分比变化: L15/d:233
- 滞后过多用 ACF 筛选: L15/d:234
- 线性模型需平稳，先差分: L15/d:235, 420
- 输给季节朴素基线属实现缺陷: L15/d:414
- 误差上升需用近期数据重训: L15/d:424

## 代码中的随机过程 (annotated-code, 9 lines)
- random_walk_1d(n_steps, seed=None) 与 sqrt(n): ST:4, L22/d:43
- MarkovChain(P, state_names=names) 行和为 1: ST:143, L22/d:80
- mc.stationary_distribution() 左特征向量: ST:145, L22/d:297
- mc.simulate(start_state=0, n_steps=100000, seed=42): ST:150
- langevin_dynamics(grad_U, x0, dt, temperature, n_steps): ST:65, L22/d:448
- metropolis_hastings（proposal_std=2.0, n_samples=100000, seed=42）: ST:207-213
- samples[10000:, 0] 预热期丢弃: ST:215, L22/d:215

## 随机游走与马尔可夫链 (concepts, 8)
- 均值 0、标准差 sqrt(n)、10000 步约 100: L22/d:41-51
- 马尔可夫性质: L22/d:68
- pi P = pi 与 [0.55, 0.18, 0.27]: L22/d:92-94
- 不可约与非周期: L22/d:116-118
- 谱隙 0.2 约 5 步混合: L22/d:124, 388
- 布朗运动步进公式: L22/d:152-154
- 朗之万更新公式: L22/d:162-164
- MH min(1, a) 约 23% 接受率: L22/d:205, 218

## 时序中的异常检测 (tips, 5)
- 上下文异常（夏冬 90 度）需时间特征: L16/d:34, 37
- 集体异常（连续五十次失败登录）需序列方法: L16/d:35, 37
- 滚动统计、比率与距上次事件间隔: L16/d:402
- 30 天滚动需缓存 30 天历史: L16/d:426
- 监控得分分布防阈值过时: L16/d:399, 427

## 常见问答 (qa, 6)
- 样本不独立，随机切分泄漏未来: L15/d:23, 149
- 至多两轮差分: L15/d:98
- 月度数据 ACF lag 12 现年度周期: L15/d:116, 143
- 树模型处理趋势，线性模型需平稳性: L15/d:235
- 对数空间预测再指数还原: L15/d:428
- 基线顺序：末值、季节朴素、移动平均: L15/d:410-412
