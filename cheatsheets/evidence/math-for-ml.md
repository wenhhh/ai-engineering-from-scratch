# Evidence: cheatsheets/math-for-ml.md

缩写: P01 = phases/01-math-foundations. 除非该行另有说明，否则所有路径均为 docs/en.md。

## 架构 - 计算图：前向传播与反向传播
- x1 "x1 = 2", "dy/dx1 = 3": P01/05-chain-rule-and-autodiff/docs/en.md:68, 83
- x2 "x2 = 3", "dy/dx2 = 2": P01/05-chain-rule-and-autodiff/docs/en.md:69, 84
- mul "乘法", "a = 6": P01/05-chain-rule-and-autodiff/docs/en.md:68, 70
- b "b = 1", "dy/db = 1": P01/05-chain-rule-and-autodiff/docs/en.md:71, 82
- add "加法", "c = 7": P01/05-chain-rule-and-autodiff/docs/en.md:70, 72
- relu "relu", "y = 7": P01/05-chain-rule-and-autodiff/docs/en.md:72-73
- seed "起点", "dy/dy = 1": P01/05-chain-rule-and-autodiff/docs/en.md:80, 106
- 边 a, c: P01/05-chain-rule-and-autodiff/docs/en.md:70, 72. 边 "反向传播": P01/05-chain-rule-and-autodiff/docs/en.md:76-87 (反向传播计算图)

## 核心公式
- 链式法则: P01/05-chain-rule-and-autodiff/docs/en.md:34
- 贝叶斯定理: P01/07-bayes-theorem/docs/en.md:49
- 信息熵: P01/09-information-theory/docs/en.md:54
- 交叉熵: P01/09-information-theory/docs/en.md:73
- KL = H(P, Q) - H(P)，不对称: P01/09-information-theory/docs/en.md:92-93, 99
- Log-sum-exp: P01/13-numerical-stability/docs/en.md:145 (exp 写作 e^)
- 余弦相似度，-1 到 +1: P01/14-norms-and-distances/docs/en.md:142, 145
- SVD 与秩 k 近似: P01/11-singular-value-decomposition/docs/en.md:52, 144

## 更新规则
- 梯度下降: P01/08-optimization/docs/en.md:42
- 动量法: P01/08-optimization/docs/en.md:99-100
- Adam 矩估计: P01/08-optimization/docs/en.md:134-135 (梯度记作 g)
- 偏差修正: P01/08-optimization/docs/en.md:136-137
- Adam 更新步: P01/08-optimization/docs/en.md:138
- 余弦退火调度: P01/08-optimization/docs/en.md:156
- 牛顿法步进: P01/04-calculus-for-ml/docs/en.md:240
- 温度缩放: P01/16-sampling-methods/docs/en.md:247

## NumPy 常用任务
- 全连接层: P01/02-vectors-matrices-operations/docs/en.md:293
- np.linalg.solve(A, b): P01/17-linear-systems/docs/en.md:565
- np.linalg.lstsq(X, y, rcond=None)[0]: P01/17-linear-systems/docs/en.md:532
- 经济型 SVD: P01/11-singular-value-decomposition/docs/en.md:426, 439
- 秩 k 近似: P01/11-singular-value-decomposition/docs/en.md:440
- np.linalg.pinv(A) @ b: P01/11-singular-value-decomposition/docs/en.md:485
- 按行范数: P01/14-norms-and-distances/docs/en.md:457
- 批量 einsum: P01/12-tensor-operations/docs/en.md:232

## PyTorch 与 SciPy 常用任务
- AdamW，"for transformers": P01/08-optimization/docs/en.md:331, 340
- CosineAnnealingLR: P01/08-optimization/docs/en.md:333
- clip_grad_norm_: P01/13-numerical-stability/docs/en.md:334
- gradcheck: P01/13-numerical-stability/docs/en.md:267
- log_softmax: P01/13-numerical-stability/docs/en.md:387
- stats.norm(...).ppf(0.975): P01/16-sampling-methods/docs/en.md:624-626 (两行合并)
- SklearnPCA(n_components=2).fit_transform: P01/10-dimensionality-reduction/docs/en.md:288-289 (两行合并)
- TSNE(n_components=2, perplexity=30, random_state=42): P01/10-dimensionality-reduction/docs/en.md:297

## 代码详解：几行代码实现自动求导
- torch.tensor、表达式、y.backward()、print(x.grad) 7.0: P01/05-chain-rule-and-autodiff/docs/en.md:152-155
- “构建计算图”、“反向模式”: P01/05-chain-rule-and-autodiff/docs/en.md:161-162
- __mul__、out = Value(...)、_backward、梯度累加与返回: P01/05-chain-rule-and-autodiff/docs/en.md:203-213 (省略 isinstance 检查行)
- “+= 累加多处引用”: P01/05-chain-rule-and-autodiff/docs/en.md:220
- self.grad = 1.0、reversed(topo)、v._backward(): P01/05-chain-rule-and-autodiff/docs/en.md:236-238; 起点 dy/dy = 1: P01/05-chain-rule-and-autodiff/docs/en.md:241

## 代码详解：数值稳定的 Softmax 与交叉熵
- softmax_stable: P01/13-numerical-stability/docs/en.md:418-422
- “最大项为 1”: P01/13-numerical-stability/docs/en.md:148
- cross_entropy_stable: P01/13-numerical-stability/docs/en.md:459-464
- “留在对数空间”: P01/13-numerical-stability/docs/en.md:103

## 流程：基于 SVD 的 PCA 流程
1. 中心化: P01/10-dimensionality-reduction/docs/en.md:52
2. 协方差 C = X^T X / (n-1): P01/11-singular-value-decomposition/docs/en.md:341
3. np.linalg.svd(A)，避免求 A^T A 的特征分解: P01/11-singular-value-decomposition/docs/en.md:332
4. 右奇异向量 V 即为主成分: P01/11-singular-value-decomposition/docs/en.md:351
5. 解释方差 sigma_i^2 / (n-1): P01/11-singular-value-decomposition/docs/en.md:352
6. 90% 到 95% 累计解释方差: P01/10-dimensionality-reduction/docs/en.md:89
7. 投影保留前 k 个主方向: P01/10-dimensionality-reduction/docs/en.md:56

## 默认值与参考数值
- Adam lr 0.001: P01/08-optimization/docs/en.md:75, 144
- Adam beta2 0.999, beta1 0.9: P01/08-optimization/docs/en.md:144
- Adam epsilon 1e-8: P01/08-optimization/docs/en.md:144
- SGD 动量 lr 0.01, momentum 0.9: P01/08-optimization/docs/en.md:75, 339
- 梯度检验 h 1e-5, 1e-5 至 1e-7: P01/13-numerical-stability/docs/en.md:253
- max_norm 1.0, RL 用 0.5, 简单网络用 5.0: P01/13-numerical-stability/docs/en.md:336
- 动态损失缩放初始 65536，减半与翻倍: P01/13-numerical-stability/docs/en.md:294
- Top-p 0.9 配温度 0.7: P01/16-sampling-methods/docs/en.md:306

## 故障排查
- 损失 NaN: P01/13-numerical-stability/docs/en.md:365-367
- 损失卡在 log(num_classes): P01/13-numerical-stability/docs/en.md:369-371
- 准确率低 1% 到 3%: P01/13-numerical-stability/docs/en.md:373-375
- 梯度范数 0.0: P01/13-numerical-stability/docs/en.md:377-379
- 不同 GPU 结果不同，use_deterministic_algorithms: P01/13-numerical-stability/docs/en.md:381-383
- 0.1 + 0.2 == 0.3, math.isclose(): P01/13-numerical-stability/docs/en.md:56-81
- 条件数问题，加 lambda I、剔除共线特征: P01/17-linear-systems/docs/en.md:315-337, 394
- 朴素贝叶斯零概率，拉普拉斯平滑: P01/07-bayes-theorem/docs/en.md:140-146

## 常见问题
- 反向模式微分: P01/05-chain-rule-and-autodiff/docs/en.md:113
- 交叉熵等价于最大化似然: P01/09-information-theory/docs/en.md:257
- bfloat16 范围与 65,504 上限: P01/13-numerical-stability/docs/en.md:303, 307
- SVD 对比 eig(A.T @ A)，条件数平方: P01/11-singular-value-decomposition/docs/en.md:317, 332
- 重参数化技巧: P01/16-sampling-methods/docs/en.md:329-335

## 实用建议
- (m x n) @ (n x p) = (m x p): P01/02-vectors-matrices-operations/docs/en.md:56
- 对数概率求和: P01/07-bayes-theorem/docs/en.md:255
- 切勿用 == 比较浮点数: P01/13-numerical-stability/docs/en.md:81
- 为新层或新损失函数做梯度校验: P01/13-numerical-stability/docs/en.md:267
- 困惑度等于以 nat 为底交叉熵的指数: P01/09-information-theory/docs/en.md:275-280
- 相对误差低于 1e-5 可接受: P01/13-numerical-stability/docs/en.md:263
