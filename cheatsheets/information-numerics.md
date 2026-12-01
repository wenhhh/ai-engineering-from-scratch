---
id: information-numerics
title: 信息论与数值稳定性
code: IT
subtitle: 信息熵、交叉熵与 KL 散度、稳定 Softmax 与 Log-Sum-Exp、浮点格式、PCA 降维与距离度量选型。
hue: 280
sources: phases/01-math-foundations/09-information-theory, phases/01-math-foundations/10-dimensionality-reduction, phases/01-math-foundations/13-numerical-stability, phases/01-math-foundations/14-norms-and-distances
source_hash: 3c2b22dc50393089
---

## 信息论公式
type: concepts
from: phases/01-math-foundations/09-information-theory/docs/en.md

- **惊奇度**: $I(x) = -\log p(x)$。底为 2 时单位为比特（bits），底为 e 时为奈特（nats）。
- **信息熵**: $H(P) = -\sum_x p(x) \log p(x)$。均匀硬币为 1 比特，99% 偏向硬币为 0.08 比特。
- **交叉熵**: $H(P,Q) = -\sum_x p(x) \log q(x)$。独热标签下退化为 $-\log q(\text{真实类别})$。
- **KL 散度**: $D_{KL}(P \Vert Q) = H(P,Q) - H(P)$，不具有对称性。
- **互信息**: $I(X;Y) = H(X) + H(Y) - H(X,Y)$，相互独立时为 0。
- **条件熵**: $H(Y \mid X) = H(X,Y) - H(X)$，决策树分裂正是将其最小化。
- **困惑度**: $e^{H(P,Q)}$（以奈特计）；困惑度 50 等价于从 50 个词中均匀盲猜。
- **标签平滑**: $(1-\epsilon)\,\text{硬标签} + \epsilon / K$；4 分类取 0.1 时真类目标为 0.925。
- **单位换算**: 1 奈特等于 1.4427 比特；PyTorch 与 TensorFlow 均采用奈特。

## 稳定损失计算路径
type: architecture
from: phases/01-math-foundations/13-numerical-stability/docs/en.md, phases/01-math-foundations/13-numerical-stability/code/numerical.py, phases/01-math-foundations/09-information-theory/docs/en.md

```arch
node | logits | 1,1 | Logits | 原始未归一化分 z
node | max | 2,1 | 减去最大值 | c = max(x)
node | lse | 3,1 | Log-sum-exp | 最大项为 exp(0) = 1
node | lsm | 4,1 | log_softmax_stable | z 减去 lse
node | ce | 4,2 | 交叉熵 | 取负的真类对数概率
node | kl | 3,2 | KL 散度 | 交叉熵减去信息熵
node | ppl | 2,2 | 困惑度 | 平均交叉熵取指数
edge | logits | max |
edge | max | lse | 平移后
edge | lse | lsm |
edge | lsm | ce | 对数概率
edge | ce | kl |
edge | ce | ppl |
```

## 稳定 Softmax、LSE 与交叉熵
type: annotated-code
lang: python
from: phases/01-math-foundations/13-numerical-stability/code/numerical.py

```python
def logsumexp_stable(values):
    c = max(values)                                # 最大指数变为 0，防止上溢
    return c + math.log(sum(math.exp(v - c) for v in values))

def log_softmax_stable(logits):
    c = max(logits)
    lse = c + math.log(sum(math.exp(z - c) for z in logits))
    return [z - lse for z in logits]               # 直接得到对数概率，无溢出风险

def cross_entropy_stable(true_class, logits):
    log_probs = log_softmax_stable(logits)
    return -log_probs[true_class]                  # 永不调用 log(0)
```

## 代码中的任务
type: task-table
from: phases/01-math-foundations/09-information-theory/code/information_theory.py, phases/01-math-foundations/13-numerical-stability/code/numerical.py

| 任务 | 代码 |
|---|---|
| 计算信息熵（比特） | `entropy(probs, base=2)` |
| 计算 KL 散度 | `kl_divergence(p, q, base=2)` |
| 从平均交叉熵算困惑度 | `perplexity(avg_cross_entropy, base="e")` |
| 数值稳定 Softmax | `softmax_stable(logits)` |
| 数值微分求梯度 | `numerical_gradient(f, x, h=1e-5)` |
| 梯度检验对比反向传播 | `check_gradient(analytical, numerical)` |
| 按范数裁剪梯度 | `clip_by_norm(gradients, max_norm)` |
| 大均值下稳健求方差 | `welford_variance(values)` |

## 浮点数格式与数值极限
type: defaults
from: phases/01-math-foundations/13-numerical-stability/docs/en.md

| 格式指标 | 默认极限值 | 说明 |
|---|---|---|
| float64 最大值 | 1.8e308 | 11 位指数，约 15-16 位有效数字 |
| float32 最大值 | 3.4028235e+38 | 8 位指数，约 7-8 位有效数字 |
| float32 最小正规数 | 1.175e-38 | 非正规数最低可达 1.401e-45 |
| float32 指数上溢 | exp(89.0) | 变为 inf；exp(88.7) 仍可表示 |
| float32 指数下溢 | exp(-104) | 直接下溢为 0.0 |
| float16 最大值 | 65,504 | 小于 ~6e-8 的梯度会归零 |
| bfloat16 最大值 | 3.4e38 | 8 位指数，7 位尾数 |
| float32 机器精度 | 1.19e-7 | 满足 1.0 + e != 1.0 的最小 e |

## 带损失缩放的混合精度训练
type: flow
from: phases/01-math-foundations/13-numerical-stability/docs/en.md

1. **主权重**: 保留一份 float32 精度的主权重副本。
2. **前向传播**: 使用 float16 加速计算。
3. **计算损失**: 转回 float32 计算，避免累加溢出。
4. **放大损失**: 将损失乘以一个缩放因子（例如 1024）。
5. **反向传播**: 在 float16 下计算梯度，所有梯度同比例放大 1024 倍。
6. **反缩放**: 更新权重前将梯度除以 1024 还原。
7. **参数更新**: 将还原后的梯度应用到 float32 主权重上。
8. **动态缩放**: 初始取 65536；遇到 inf 减半，连续 N 步正常后翻倍。

## 数值稳定性故障排查
type: troubleshooting
from: phases/01-math-foundations/13-numerical-stability/docs/en.md, phases/01-math-foundations/13-numerical-stability/code/numerical.py

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 训练几轮后损失变成 NaN | Logits 过大导致 Softmax 上溢 | 改用稳定 Softmax、降学习率、裁剪梯度 |
| 损失卡在 log(num_classes) 不动 | 输出近乎均匀，未学到东西 | 排查标签、损失函数及死亡 ReLU |
| 验证准确率莫名低 1-3% | 混合精度未开启损失缩放 | 启用动态损失缩放或改用 bfloat16 |
| 部分层梯度范数为 0.0 | 死亡 ReLU 或 float16 梯度下溢 | 换用 LeakyReLU/GELU，启用梯度缩放 |
| 不同 GPU 跑出微小差异 | 浮点加法不满足结合律 | 开启 `torch.use_deterministic_algorithms(True)` |
| 损失函数中 `exp()` 返回 inf | 原始 Logits 未减去最大值 | 改用 `torch.nn.functional.log_softmax()` |
| 切到 float16 后训练发散 | 梯度低于 6e-8 或数值超 65,504 | 配合损失缩放使用 AMP，或改用 bfloat16 |
| 大均值数据算出的方差出错 | 浮点数相减导致灾难性抵消 | 使用 `welford_variance` 或先减均值中心化 |

## 常用超参旋钮与阈值
type: defaults
from: phases/01-math-foundations/13-numerical-stability/docs/en.md, phases/01-math-foundations/10-dimensionality-reduction/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| 梯度检验步长 `h` | 1e-5 | 典型区间为 1e-5 到 1e-7 |
| 梯度检验通过阈值 | 1e-7 | 高于 1e-3 说明反向传播实现有误 |
| `max_norm` | 1.0 | Transformer 默认；RL 用 0.5，简单网络用 5.0 |
| LayerNorm `epsilon` | 1e-5 | 防止方差为零时除以零 |
| 对数与除法平滑极小值 | 1e-8 | 写成 `log(x + 1e-8)` |
| t-SNE perplexity | 5–50 | 课程正文示例使用 30 |
| UMAP `n_neighbors` | 15 | 配合 `min_dist` 0.1 |
| PCA 累计方差占比 | 0.95 | 或取 90-95% 方差阈值 |

## 距离度量选型
type: command-table
from: phases/01-math-foundations/14-norms-and-distances/docs/en.md, phases/01-math-foundations/14-norms-and-distances/code/distances.py

| 函数 | 适用场景 |
|---|---|
| `cosine_similarity(a, b)` | 文本与嵌入向量，忽略向量长度 |
| `dot_product(a, b)` | 推荐系统，模长可用于编码流行度 |
| `l2_distance(a, b)` | 像素与同尺度空间坐标数据 |
| `l1_distance(a, b)` | 稀疏高维特征，对离群点更稳健 |
| `linf_distance(a, b)` | 关心单个维度上的最坏偏差 |
| `mahalanobis_distance(x, y, cov_matrix)` | 存在特征相关性的离群点检测 |
| `jaccard_similarity(set_a, set_b)` | 集合与标签重合度；分割任务中的 IoU |
| `edit_distance(s1, s2)` | 字符串插入、删除与替换编辑距离 |

## 降维核心概念
type: concepts
from: phases/01-math-foundations/10-dimensionality-reduction/docs/en.md, phases/01-math-foundations/10-dimensionality-reduction/code/dim_reduction.py

- **维度灾难**: 在 1000 维空间中，随机样本的最大与最小距离之比仅约 1.02。
- **PCA 步骤**: 去中心化、求协方差、`np.linalg.eigh`、按特征值排序取前 k 个。
- **方差解释率**: 单个特征值除以全部特征值之和。
- **如何选 k**: 保留 90-95% 方差、观察拐点，或在下游任务上扫描评估。
- **重构误差**: 等于被丢弃特征值之和，高重构误差可指示异常样本。
- **t-SNE**: 保留局部邻域，具备随机性且复杂度 $O(n^2)$，簇间距离无意义。
- **UMAP**: 比 t-SNE 更快，且能保留更多全局拓扑结构。
- **核 PCA**: 在核特征空间做主成分分析，RBF 核可分离同心圆数据。

## 常见问题
type: qa
from: phases/01-math-foundations/13-numerical-stability/docs/en.md, phases/01-math-foundations/14-norms-and-distances/docs/en.md, phases/01-math-foundations/09-information-theory/docs/en.md

- **为什么要减去最大值？** 最大项变为 exp(0) = 1，使分母和至少为 1 且永不上溢。
- **为什么训练爱用 bfloat16？** 它保留了 float32 的大动态范围，通常不需要损失缩放。
- **为什么最小化交叉熵？** 真实分布熵 H(P) 为常数，最小化交叉熵等价于极大似然估计。
- **为什么 KL 散度不是严格距离？** 它不对称，且不满足三角不等式。
- **为什么 GAN 偏好 Wasserstein 距离？** 当生成分布与真实分布不重叠时，它仍能提供有效梯度。
- **为什么 L1 正则会产生稀疏权重？** 损失等高线容易在 L1 菱形的顶点处与坐标轴相切。
- **为什么梯度检验用中心差分？** 中心差分截断误差为 $O(h^2)$，而前向差分仅为 $O(h)$。

## 实用技巧
type: tips
from: phases/01-math-foundations/13-numerical-stability/docs/en.md, phases/01-math-foundations/14-norms-and-distances/docs/en.md

- 切勿用 `==` 比较浮点数，改用 `math.isclose()`。
- 调试时每次前向后检查 NaN 与 Inf：`math.isfinite(x)`。
- 送入指数函数前对输入做限幅：`exp(clamp(x, -80, 80))`。
- 使用 `torch.nn.utils.clip_grad_norm_()` 按范数裁剪，它能保持梯度方向不变。
- 新增自定义层或损失函数时，用 `torch.autograd.gradcheck()` 校验梯度。
- 当嵌入向量已做 L2 归一化时，余弦相似度与点积给出完全一致的排序。
