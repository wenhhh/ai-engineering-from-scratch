# Evidence: cheatsheets/information-numerics.md

缩写: P1 = phases/01-math-foundations. L09 = P1/09-information-theory, L10 = P1/10-dimensionality-reduction, L13 = P1/13-numerical-stability, L14 = P1/14-norms-and-distances. d = docs/en.md. c09 = L09/code/information_theory.py, c10 = L10/code/dim_reduction.py, c13 = L13/code/numerical.py, c14 = L14/code/distances.py.

## 信息论公式 (concepts)
- 惊奇度 -log p，比特与奈特单位: L09/d:33-37
- 熵公式，均匀硬币 1 比特，99% 硬币 0.08 比特: L09/d:53-62
- 交叉熵公式与独热标签形式: L09/d:72-82
- KL = H(P,Q) - H(P)，非对称: L09/d:90-99
- 互信息，独立时为零: L09/d:105-112
- 条件熵，决策树将其最小化: L09/d:120-121, 134
- 困惑度 e^H，困惑度 50 对应 50 个等概率词: L09/d:277-284
- 标签平滑公式，0.1 与 4 类得 0.925: L09/d:217-223
- 1 奈特 = 1.4427 比特，PyTorch 与 TensorFlow 用奈特: L09/d:271

## 稳定损失计算路径 (architecture)
- Logits 原始分 z: L13/d:173
- 减去最大值 c = max(x): L13/d:142-145, 162
- Log-sum-exp 最大项 exp(0) = 1: L13/d:148
- log_softmax_stable 即 z - lse: c13:28-31
- 交叉熵即真类对数概率取反: c13:39-41, L09/d:81
- KL 散度 = CE 减去熵: L09/d:93
- 困惑度 = 平均交叉熵的指数: L09/d:275, c09:69-71

## 稳定 Softmax、LSE 与交叉熵 (annotated-code)
- logsumexp_stable 实现行: c13:23-25
- log_softmax_stable 实现行: c13:28-31
- cross_entropy_stable 实现行: c13:39-41
- 最大指数归零，避免上溢: L13/d:148

## 代码中的任务 (task-table)
- entropy(probs, base=2): c09:13
- kl_divergence(p, q, base=2): c09:30
- perplexity(avg_cross_entropy, base="e"): c09:69
- softmax_stable(logits): c13:12
- numerical_gradient(f, x, h=1e-5): c13:66
- check_gradient(analytical, numerical, ...): c13:77
- clip_by_norm(gradients, max_norm): c13:94
- welford_variance(values): c13:141

## 浮点数格式与数值极限 (defaults)
- float64 1.8e308，11 位指数，~15-16 位数字: L13/d:44
- float32 3.4028235e+38，8 位指数，~7-8 位数字: L13/d:45, 111
- float32 最小正规数 1.175e-38，非正规 1.401e-45: L13/d:112-113
- exp(89.0) = inf，exp(88.7) 可表示: L13/d:121-122
- exp(-104) = 0.0: L13/d:124
- float16 最大 65,504，低于 ~6e-8 下溢: L13/d:46, 282
- bfloat16 3.4e38，8 位指数 7 位尾数: L13/d:47, 300
- 机器精度 1.19e-7，1.0 + e != 1.0: L13/d:600

## 带损失缩放的混合精度训练 (flow)
1. float32 主权重副本: L13/d:274
2. float16 前向计算: L13/d:275
3. float32 计算损失防止溢出: L13/d:276
4. 损失乘以 1024: L13/d:287
5. float16 反向传播，梯度放大 1024 倍: L13/d:277, 288-289
6. 更新前将梯度除以 1024: L13/d:290
7. 更新 float32 主权重: L13/d:279
8. 动态缩放，65536 起步，遇 inf 减半，正常 N 步后翻倍: L13/d:294

## 数值稳定性故障排查 (troubleshooting)
- 训练几轮后损失变 NaN: L13/d:365-367
- 损失卡在 log(num_classes): L13/d:369-371
- 验证准确率低 1-3%: L13/d:373-375
- 梯度范数 0.0: L13/d:377-379
- 不同 GPU 结果不同，用 torch.use_deterministic_algorithms(True): L13/d:381-383
- exp() 返回 inf，用 torch.nn.functional.log_softmax(): L13/d:385-387
- 切 float16 后发散，6e-8 与 65,504 边界: L13/d:389-391
- 大均值方差抵消误差，用 Welford 或中心化: L13/d:99, 103, c13:141

## 常用超参旋钮与阈值 (defaults)
- h = 1e-5，典型 1e-5 到 1e-7: L13/d:253
- 相对误差 < 1e-7 理想，> 1e-3 异常: L13/d:262-264
- max_norm 1.0（Transformer）、0.5（RL）、5.0（简单网络）: L13/d:336
- LayerNorm epsilon 1e-5 防除零: L13/d:359
- epsilon 1e-8，log(x + 1e-8): L13/d:235-236
- t-SNE perplexity 5-50，课程用 30: L10/d:102, 297
- UMAP n_neighbors 15，min_dist 0.1: L10/d:308
- 累计方差 0.95，90-95% 阈值: L10/d:83, 89

## 距离度量选型 (command-table)
- cosine_similarity 文本与嵌入: c14:44, L14/d:157-163, 355
- dot_product 推荐与流行度: c14:40, L14/d:182, 364
- l2_distance 像素与同尺度数据: c14:27, L14/d:80-84, 356
- l1_distance 稀疏高维稳健: c14:23, L14/d:53-54, 357
- linf_distance 最坏单维偏差: c14:36, L14/d:133, 366
- mahalanobis_distance(x, y, cov_matrix) 离群点与相关性: c14:57, L14/d:224-225, 360
- jaccard_similarity(set_a, set_b) 集合与 IoU: c14:98, L14/d:251, 255
- edit_distance(s1, s2) 插入、删除、替换: c14:110, L14/d:259

## 降维核心概念 (concepts)
- 1000 维时距离比 ~1.02: L10/d:34-38
- PCA 步骤与 np.linalg.eigh: L10/d:52-56, c10:18-20
- 方差解释率公式: L10/d:185
- 选取 k：90-95% 阈值、拐点、下游扫描: L10/d:89-91
- 重构误差 = 丢弃特征值之和，用于异常检测: L10/d:176, 193
- t-SNE 局部邻域、随机、O(n^2)，簇间距无意义: L10/d:99-104
- UMAP 更快且保留全局结构: L10/d:108-110
- 核 PCA 用 RBF 分离同心圆: L10/d:135, 161

## 常见问题 (qa)
- 减去最大值后 exp(0) = 1，和至少为 1: L13/d:148
- bfloat16 大范围通常免损失缩放: L13/d:303, 308
- 交叉熵 = NLL，真实分布熵为常数: L09/d:97, 257
- KL 不对称且不满足三角不等式: L14/d:298-304
- 无重叠时 Wasserstein 仍有梯度: L14/d:331
- L1 菱形顶点产生稀疏性: L14/d:406
- 中心差分误差 O(h^2)，前向差分 O(h): L13/d:251

## 实用技巧 (tips)
- 不用 ==，改用 math.isclose(): L13/d:81
- 前向后用 math.isfinite(x) 查 nan/inf: L13/d:229, 239
- exp(clamp(x, -80, 80)): L13/d:234
- torch.nn.utils.clip_grad_norm_() 保持方向: L13/d:334
- 新层或损失用 torch.autograd.gradcheck(): L13/d:267
- L2 归一化嵌入下余弦与点积等价: L14/d:197
