---
id: math-for-ml
title: 机器学习数学基础
code: MM
subtitle: 梯度、概率、信息论、优化器、矩阵分解与浮点数安全。基于 NumPy、SciPy 与 PyTorch。
hue: 260
sources: phases/01-math-foundations/02-vectors-matrices-operations, phases/01-math-foundations/04-calculus-for-ml, phases/01-math-foundations/05-chain-rule-and-autodiff, phases/01-math-foundations/06-probability-and-distributions, phases/01-math-foundations/07-bayes-theorem, phases/01-math-foundations/08-optimization, phases/01-math-foundations/09-information-theory, phases/01-math-foundations/10-dimensionality-reduction, phases/01-math-foundations/11-singular-value-decomposition, phases/01-math-foundations/12-tensor-operations, phases/01-math-foundations/13-numerical-stability, phases/01-math-foundations/14-norms-and-distances, phases/01-math-foundations/16-sampling-methods, phases/01-math-foundations/17-linear-systems
source_hash: 9cf5b9af88d8d2f2
---

## 计算图：前向传播与反向传播
type: architecture
from: phases/01-math-foundations/05-chain-rule-and-autodiff/docs/en.md

```arch
node | x1 | 1,1 | x1 = 2 | dy/dx1 = 3
node | x2 | 1,2 | x2 = 3 | dy/dx2 = 2
node | mul | 2,1 | 乘法 | a = 6
node | b | 2,2 | b = 1 | dy/db = 1
node | add | 3,1 | 加法 | c = 7
node | relu | 4,1 | relu | y = 7
node | seed | 4,2 | 起点 | dy/dy = 1
edge | x1 | mul |
edge | x2 | mul |
edge | mul | add | a
edge | b | add |
edge | add | relu | c
edge | relu | seed | 反向传播
```

## 核心公式
type: concepts
from: phases/01-math-foundations/05-chain-rule-and-autodiff/docs/en.md, phases/01-math-foundations/07-bayes-theorem/docs/en.md, phases/01-math-foundations/09-information-theory/docs/en.md, phases/01-math-foundations/13-numerical-stability/docs/en.md, phases/01-math-foundations/14-norms-and-distances/docs/en.md, phases/01-math-foundations/11-singular-value-decomposition/docs/en.md

- **链式法则**: $\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$
- **贝叶斯定理**: $P(A \mid B) = \frac{P(B \mid A) \cdot P(A)}{P(B)}$
- **信息熵**: $H(P) = -\sum_{x} p(x) \log(p(x))$
- **交叉熵**: $H(P, Q) = -\sum_{x} p(x) \log(q(x))$
- **KL 散度**: $D_{KL}(P \,\|\, Q) = H(P, Q) - H(P)$。不具有对称性。
- **Log-sum-exp**: $\log \sum_i e^{x_i} = \max(x) + \log \sum_i e^{x_i - \max(x)}$
- **余弦相似度**: $\frac{a \cdot b}{\lVert a \rVert_2 \, \lVert b \rVert_2}$，取值范围为 -1 到 +1
- **SVD 分解**: $A = U \Sigma V^T$。秩 $k$ 近似：$A_k = U_k \Sigma_k V_k^T$

## 更新规则
type: concepts
from: phases/01-math-foundations/08-optimization/docs/en.md, phases/01-math-foundations/04-calculus-for-ml/docs/en.md, phases/01-math-foundations/16-sampling-methods/docs/en.md

- **梯度下降**: $w = w - \text{lr} \cdot \text{gradient}$
- **动量法**: $v = \beta v + \text{gradient}$，随后更新 $w = w - \text{lr} \cdot v$
- **Adam 矩估计**: $m = \beta_1 m + (1 - \beta_1) g$，$v = \beta_2 v + (1 - \beta_2) g^2$
- **偏差修正**: $\hat{m} = m / (1 - \beta_1^t)$，$\hat{v} = v / (1 - \beta_2^t)$
- **Adam 更新步**: $w = w - \text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)$
- **余弦退火调度**: $\text{lr}_{\min} + 0.5 (\text{lr}_{\max} - \text{lr}_{\min})(1 + \cos(\pi t / T))$
- **牛顿法步进**: $w_{\text{new}} = w_{\text{old}} - H^{-1} \cdot \text{gradient}$
- **温度缩放**: $p_i = e^{z_i / T} / \sum_j e^{z_j / T}$

## NumPy 常用任务
type: task-table
from: phases/01-math-foundations/02-vectors-matrices-operations/docs/en.md, phases/01-math-foundations/11-singular-value-decomposition/docs/en.md, phases/01-math-foundations/17-linear-systems/docs/en.md, phases/01-math-foundations/14-norms-and-distances/docs/en.md, phases/01-math-foundations/12-tensor-operations/docs/en.md

| 任务 | 代码 |
|---|---|
| 全连接层 | `np.maximum(0, weights @ inputs + bias)` |
| 求解方阵线性方程组 | `np.linalg.solve(A, b)` |
| 最小二乘解 | `np.linalg.lstsq(X, y, rcond=None)[0]` |
| 经济型（Thin）SVD | `U, S, Vt = np.linalg.svd(A, full_matrices=False)` |
| 秩 k 低秩近似 | `U[:, :k] @ np.diag(S[:k]) @ Vt[:k, :]` |
| 伪逆求解 | `np.linalg.pinv(A) @ b` |
| 按行计算范数 | `np.linalg.norm(X, axis=1, keepdims=True)` |
| 批量矩阵乘法 | `np.einsum("bij,bjk->bik", batch_A, batch_B)` |

## PyTorch 与 SciPy 常用任务
type: task-table
from: phases/01-math-foundations/08-optimization/docs/en.md, phases/01-math-foundations/13-numerical-stability/docs/en.md, phases/01-math-foundations/16-sampling-methods/docs/en.md, phases/01-math-foundations/10-dimensionality-reduction/docs/en.md

| 任务 | 代码 |
|---|---|
| Transformer 专用 AdamW | `torch.optim.AdamW(model.parameters(), lr=0.001, weight_decay=0.01)` |
| 余弦学习率调度 | `torch.optim.lr_scheduler.CosineAnnealingLR(adam, T_max=100)` |
| 按范数裁剪梯度 | `torch.nn.utils.clip_grad_norm_()` |
| 校验反向传播数值梯度 | `torch.autograd.gradcheck()` |
| 数值稳定的 log-softmax | `torch.nn.functional.log_softmax()` |
| 标准正态 N(0, 1) 分位数 | `stats.norm(loc=0, scale=1).ppf(0.975)` |
| PCA 降维至 2D | `SklearnPCA(n_components=2).fit_transform(X)` |
| t-SNE 降维至 2D | `TSNE(n_components=2, perplexity=30, random_state=42)` |

## 几行代码实现自动求导
type: annotated-code
lang: python
from: phases/01-math-foundations/05-chain-rule-and-autodiff/docs/en.md

```python
x = torch.tensor(2.0, requires_grad=True)  # 记录作用在 x 上的运算
y = x ** 2 + 3 * x + 1                     # 构建动态计算图
y.backward()                               # 执行反向模式求导
print(x.grad)                              # 7.0 = 2*x + 3
def __mul__(self, other):
    out = Value(self.data * other.data, (self, other), '*')
    def _backward():
        self.grad += other.data * out.grad  # 局部梯度乘以上游梯度
        other.grad += self.data * out.grad  # += 累加该节点被多处引用的梯度
    out._backward = _backward
    return out
self.grad = 1.0                            # 播下梯度起点 dy/dy = 1
for v in reversed(topo):                   # 按拓扑逆序从输出回传到输入
    v._backward()                          # 在每个节点处应用链式法则
```

## 数值稳定的 Softmax 与交叉熵
type: annotated-code
lang: python
from: phases/01-math-foundations/13-numerical-stability/docs/en.md

```python
def softmax_stable(logits):
    max_logit = max(logits)                           # 先减去最大值防止指数上溢
    exps = [math.exp(z - max_logit) for z in logits]  # 最大项恒为 1
    total = sum(exps)
    return [e / total for e in exps]
def cross_entropy_stable(true_class, logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    log_sum_exp = math.log(sum(math.exp(s) for s in shifted))
    log_prob = shifted[true_class] - log_sum_exp     # 始终留在对数空间计算
    return -log_prob
```

## 基于 SVD 的 PCA 流程
type: flow
from: phases/01-math-foundations/10-dimensionality-reduction/docs/en.md, phases/01-math-foundations/11-singular-value-decomposition/docs/en.md

1. **Center**: 对每个特征维减去其均值完成中心化。
2. **Covariance**: 中心化矩阵 X 的协方差矩阵为 $C = \frac{1}{n-1} X^T X$。
3. **Decompose**: 直接对数据矩阵调用 `np.linalg.svd(A)`，避免对 $A^T A$ 做特征分解。
4. **Components**: 右奇异向量 V 即为主成分方向。
5. **Variance**: 第 i 个主成分解释的方差为 $\sigma_i^2 / (n-1)$。
6. **Choose k**: 保留累计解释方差达到 90% 到 95% 的前 k 个成分。
7. **Project**: 保留前 k 个主方向并将其余方向丢弃。

## 默认值与参考数值
type: defaults
from: phases/01-math-foundations/08-optimization/docs/en.md, phases/01-math-foundations/13-numerical-stability/docs/en.md, phases/01-math-foundations/16-sampling-methods/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| Adam 学习率 | 0.001 | 大多数问题的推荐起步值 |
| Adam beta2 | 0.999 | 其中 beta1 默认为 0.9 |
| Adam epsilon | 1e-8 | 防止分母除以零 |
| SGD 动量学习率 | 0.01 | 常搭配动量系数 0.9 |
| 梯度检验步长 h | 1e-5 | 常见范围为 1e-5 至 1e-7 |
| Transformer max_norm | 1.0 | 强化学习常用 0.5，简单网络可用 5.0 |
| 动态损失缩放初始值 | 65536 | 遇到 inf 减半，连续 N 步正常后翻倍 |
| Top-p | 0.9 | 通用场景常配合温度 0.7 |

## 故障排查
type: troubleshooting
from: phases/01-math-foundations/13-numerical-stability/docs/en.md, phases/01-math-foundations/17-linear-systems/docs/en.md, phases/01-math-foundations/07-bayes-theorem/docs/en.md, phases/01-math-foundations/08-optimization/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 训练几轮后损失变为 NaN | Softmax 数值上溢或学习率过高 | 改用稳定 Softmax、降低学习率并裁剪梯度 |
| 损失卡在 log(num_classes) 不动 | 模型输出接近均匀分布 | 检查标签对应关系、损失函数及死 ReLU |
| 使用 float16 时准确率低 1% 到 3% | 梯度下溢归零 | 启用动态损失缩放或改用 bfloat16 |
| 部分层梯度范数为 0.0 | ReLU 神经元死亡或 float16 下溢 | 换用 LeakyReLU / GELU 并启用梯度缩放 |
| 不同 GPU 上结果略有差异 | 浮点加法不满足结合律 | 调用 `torch.use_deterministic_algorithms(True)` |
| `0.1 + 0.2 == 0.3` 返回 False | 0.1 无法用二进制精确表示 | 改用 `math.isclose()` 或容差判断 |
| 输入微调导致方程解剧烈跳变 | 矩阵条件数（Condition number）过大 | 加入正则项 $\lambda I$ 或剔除共线特征 |
| 遇到一个未登录词导致朴素贝叶斯概率归零 | 极大似然估计给出零概率 | 使用拉普拉斯平滑（所有计数加 1） |

## 常见问题
type: qa
from: phases/01-math-foundations/05-chain-rule-and-autodiff/docs/en.md, phases/01-math-foundations/09-information-theory/docs/en.md, phases/01-math-foundations/13-numerical-stability/docs/en.md, phases/01-math-foundations/11-singular-value-decomposition/docs/en.md, phases/01-math-foundations/16-sampling-methods/docs/en.md

- **为什么深度学习采用反向模式微分？** 因为参数多而标量损失只有一个，一次反向传播就能算出全部参数的梯度。
- **为什么分类训练常用交叉熵损失？** 最小化交叉熵等价于最大化训练数据的对数似然。
- **为什么训练优先选用 bfloat16？** 它拥有与 float32 相同的指数动态范围，数值超过 65,504 也不会上溢。
- **为什么做 SVD 而不直接求 A.T @ A 的特征向量？** 计算 $A^T A$ 会把矩阵的条件数平方，显著放大数值误差。
- **为什么需要重参数化技巧？** 将采样写为 $z = \mu + \sigma \epsilon$，才能让梯度顺畅回传给 $\mu$ 和 $\sigma$。

## 实用建议
type: tips
from: phases/01-math-foundations/02-vectors-matrices-operations/docs/en.md, phases/01-math-foundations/13-numerical-stability/docs/en.md, phases/01-math-foundations/07-bayes-theorem/docs/en.md, phases/01-math-foundations/09-information-theory/docs/en.md, phases/01-math-foundations/08-optimization/docs/en.md

- 时刻核对张量形状：`(m x n) @ (n x p) = (m x p)`。
- 对大量小概率连乘时改为对数概率求和，避免下溢。
- 切勿用 `==` 直接比较浮点数是否相等。
- 每当手写新的网络层或损失函数时，务必做一次梯度校验。
- 困惑度（Perplexity）等于以自然对数（nat）为单位的交叉熵的指数。
- 在梯度检验中，相对误差低于 1e-5 通常即可视为通过。
