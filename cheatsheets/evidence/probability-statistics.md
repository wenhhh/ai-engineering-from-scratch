# Evidence: cheatsheets/probability-statistics.md

缩写: P = phases/01-math-foundations. L06 = P/06-probability-and-distributions, L07 = P/07-bayes-theorem, L15 = P/15-statistics-for-ml, L16 = P/16-sampling-methods, L22 = P/22-stochastic-processes. d = docs/en.md. L06/c = code/probability.py, L07/c = code/bayes.py, L15/c = code/statistics.py, L16/c = code/sampling.py.

## 从 Logits 到采样词元 (architecture, 6 nodes, 5 edges)
- Logits 每词元一个分数: L16/d:244
- 温度缩放将 logits 除以 T: L16/d:247, L16/d:544-546
- Softmax 先减去最大值: L16/d:538-542
- Top-k 保留 k 项并重归一化: L16/d:272-277
- Top-p 取累计和 >= p 的最小集合: L16/d:288, 571
- 调用 sample_from_probs 采样: L16/c:216, L16/d:547
- 先 Top-k 再 Top-p: L16/d:310

## 贝叶斯 A/B 测试流程 (flow, 6 steps)
1. 双方先验均设为 Beta(1, 1): L07/d:413, 356
2. A 为 1000 中 50，B 为 1000 中 65: L07/d:414
3. beta_update(alpha, beta_param, successes, failures): L07/c:213-214
4. Beta(51, 951) 均值 0.051，Beta(66, 936) 均值 0.066: L07/d:416-417
5. 各采 100,000 样本统计 B > A 占比: L07/d:423-425
6. 高于 0.95 上线 B，低于 0.05 保留 A，否则继续采样: L07/d:428

## 代码中的核心任务 (task-table, 8 rows)
- bayes(prior=0.0001, likelihood=0.99, false_positive_rate=0.01): L07/d:210
- sequential_bayes(prior, likelihood, false_positive_rate, num_tests): L07/c:11
- NaiveBayes(smoothing=1.0) 与 classifier.train(train_docs, train_labels): L07/d:221, 281
- cross_entropy_loss(logits, target_index): L06/c:104
- bootstrap_statistic(data, stat_func, n_bootstrap=5000, ci=95): L15/c:298
- two_sample_ttest 使用 welch_df 与 paired_ttest: L15/c:227-236
- cohens_d(data1, data2) 与 interpret_cohens_d(d): L15/c:343, 356
- bonferroni_correction(p_values, alpha=0.05): L15/c:367

## 从零实现采样方法 (annotated-code, 8 lines)
- sample_exponential_inverse_cdf(lam) 计算 -log(u) / lam: L16/d:455-457
- rejection_sample(target_pdf, proposal_sample, proposal_pdf, M) 接受率 1/M: L16/d:120, 465
- importance_sampling_estimate(f, target_pdf, proposal_pdf, proposal_sample, n): L16/d:478
- temperature_sample(logits, temperature): L16/d:544-547
- top_k_sample(logits, k): L16/d:555
- top_p_sample(logits, p) 累计和 >= p 时截断: L16/d:563-572
- reparam_sample(mu, sigma) 返回 mu + sigma * epsilon: L16/d:583-585
- gumbel_softmax_sample(log_probs, temperature) 软独热样本: L16/c:336, L16/d:376

## 科学计算库调用 (annotated-code, 10 lines)
- stats.norm(loc=0, scale=1)、normal.rvs(size=10000)、normal.cdf(1.96): L06/d:426-429
- normal.ppf(0.975) 逆累积分布函数: L16/d:626
- scipy.special.softmax: L06/d:432-433
- np.random.default_rng(42) 与 rng.choice(len(logits), p=probs): L16/d:618, 632
- distribution = distribution @ P 幂法迭代 100 步: L22/d:360-361, 366
- np.linalg.eigvals(P)、spectral_gap 与混合时间 1/spectral_gap: L22/d:381-385

## 核心公式 (concepts, 8 bullets)
- 贝叶斯定理与归一化项: L07/d:49, 64
- Var(X) = E[X^2] - (E[X])^2 与 n-1 样本方差: L06/d:164, L15/d:78-83
- 带温度的 Softmax 公式: L16/d:247
- 拉普拉斯平滑公式: L07/d:143-146
- Beta(a + s, b + f) 共轭更新: L07/d:362-367
- 重要性权重与估计量: L16/d:140-143
- MH 接受率 min(1, a) 与对称提议比 p(x')/p(x): L22/d:204-208
- 朗之万更新公式: L22/d:163

## 常用概率分布 (command-table, 8 rows)
- 伯努利均值 p、方差 p(1-p): L06/d:101-107
- 类别分布之和为 1、Softmax 输出: L06/d:111-115
- 泊松均值与方差均为 lambda: L06/d:140-145
- 均匀分布 E[U] = 0.5、Var(U) = 1/12 作为所有采样起点: L16/d:45, 53-54
- 正态分布 68%、95%、99.7% 规则: L06/d:134-137
- Beta 均值 a/(a+b) 作为伯努利共轭先验: L07/d:346, 353
- 指数分布 x = -ln(u) / lambda: L16/d:95-98
- 布朗运动均值 0 方差 t: L22/d:60

## 统计检验选型 (command-table, 8 rows)
- 单样本 t 检验自由度 n - 1: L15/d:208-213
- Welch t 检验不假设方差相等: L15/d:217-223
- 配对 t 检验针对差值 d_i 对比 mu_0 = 0: L15/d:226-233
- 卡方检验对比观测与期望频次: L15/d:237-240
- Mann-Whitney U 检验: L15/d:401
- Wilcoxon 符号秩检验适合 5 折或 10 折: L15/d:402, 424
- Spearman 等级相关对离群点稳健: L15/d:107-127, 403
- 自助法取第 2.5 与 97.5 百分位数: L15/d:358, 368

## 关键数值与默认参数 (defaults, 8 rows)
- 显著性水平 alpha 0.05: L15/d:182
- 95% 区间 z = 1.96: L15/d:193-195
- n_bootstrap=5000，课程范围 B = 1000 至 10000: L15/c:298, L15/d:349
- n >= 30，偏态数据需 n >= 100: L15/d:435-436
- Cohen's d 0.2、0.5、0.8 分档: L15/d:306-308
- 最优 MH 接受率 0.234: L16/d:216
- 典型 k = 40: L16/d:281
- 温度 0.7 加 top-p 0.9: L16/d:306

## 故障排查 (troubleshooting, 8 rows)
- exp(102) 上溢需先减最大值: L06/d:251-260
- 约 30 项后下溢改用对数相加: L06/d:211-221
- 未登录词零概率需拉普拉斯平滑: L07/d:140-146
- 99% 检测遇罕见病后验仅 0.98%: L07/d:72-90
- 20 项检验 0.64 假阳性概率需 Bonferroni 校正: L15/d:316-332
- n = 1,000,000 时 0.03% 提升也显著，需附效应量: L15/d:289-299, 312
- 提议步长调优至约 23% 接受率: L16/d:215, L22/d:218
- 自归一化重要性采样权重: L16/d:148-151

## 常见问题 (qa, 6 bullets)
- p 值不是 H0 为真的概率: L15/d:177, 180
- 95% CI 频率派解释: L15/d:197-199
- 重参数化技巧: L16/d:314-335
- Top-p 自适应候选集大小: L16/d:284, 303
- 谱隙 0.2 约 5 步、0.01 约 100 步: L22/d:388
- 高斯先验对应 L2，拉普拉斯先验对应 L1: L07/d:188

## 实用提示 (tips, 6 bullets)
- 使用同一测试集与相同折划分对比: L15/d:259-260, 276
- 同时报告 p 值与效应量: L15/d:312
- 蒙特卡洛误差阶 O(1 / sqrt(N)): L16/d:165, 168
- 丢弃 burn-in 并运行多条链: L22/d:215-217
- 随机游走距离按 sqrt(n) 增长: L22/d:41-43
- 事实问答与确定性任务使用 T = 0.0 贪心解码: L16/d:259, 307
