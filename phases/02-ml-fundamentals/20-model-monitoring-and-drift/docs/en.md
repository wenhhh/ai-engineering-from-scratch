# 生产环境模型监控：数据漂移与概念漂移（Monitoring Models in Production — Data Drift and Concept Drift）

> 已部署的模型失效时往往不会抛出任何报错。当真实世界逐渐偏离训练数据时，它依然会照常返回分数，只有完善监控才能及时暴露这一落差。

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 09 课（模型评估）、第 16 课（异常检测）与第 19 课（机器学习系统设计）
**Time:** ~110 分钟

## 学习目标（Learning Objectives）

- 在四个层次上选择监控信号：系统健康、输入特征、模型预测与业务结果
- 根据联合分布中发生变化的因子，区分协变量漂移（Covariate Drift）、先验漂移（Prior Drift）与概念漂移（Concept Drift）
- 从零实现群体稳定性指标（PSI）、双样本 Kolmogorov-Smirnov 统计量以及卡方检验
- 对比固定参考窗口与滑动当前窗口，并解释窗口大小如何权衡噪声与响应延迟
- 设计一套结合效应量、多重检验校正与连续触发规则的告警策略，抑制误报
- 判断哪类漂移需要重新训练、哪类需要先收集新标签、哪类无需立即操作

## 问题（The Problem）

一个支付风控模型以 95% 的准确率上线。两个月后，一次营销活动带来了客单价更高的 App 新用户；四个月后，欺诈分子改变作案手法，原本安全的交易开始频频变成拒付（Chargeback）。

在此期间，模型服务对每一次请求都返回 HTTP 200，请求延迟正常，日志里也没有任何错误。团队发现问题的第一个信号，竟是几周后财务发来的一份拒付暴涨报告——此时损失早已造成。

软件监控只检查服务有没有响应；模型监控则检查回答是否依然准确、输入数据是否还像训练时的数据。本课将从零构建完成第二项工作的统计指标、滑动窗口与告警策略。你会在一条注入了两次人工变化的合成数据流上运行这些监控器，亲眼观察哪种监控器对哪种变化做出反应。

## 概念（The Concept）

### 监控什么

监控应当覆盖四个层次。前三层能够提供早期预警；只有第四层直接衡量模型是否还准确，但它往往来得最晚。

| 层次 | 监控信号 | 何时可用 | 它回答的问题 |
|---|---|---|---|
| 系统健康（System health） | p50 与 p99 延迟、错误率、吞吐量、内存 | 实时 | 服务正常应答吗？ |
| 输入（Inputs） | 各特征分布、缺失值率、数据模式（Schema）、新出现类别 | 实时 | 线上数据还像训练数据吗？ |
| 预测（Predictions） | 分数分布、正类预测率、默认兜底输出占比 | 实时 | 模型的输出行为和之前一致吗？ |
| 结果（Outcomes） | 准确率、精确率、校准度、业务指标 | 标签延迟到达之后 | 模型预测得还准吗？ |

输入监控是本课的核心，因为它在真实标签到达之前就能起作用。但它也有一个局限（后文演示会直观展现）：有些变化并不会改变输入特征的分布。

### 三种漂移（Three Kinds of Drift）

输入 `x` 与标签 `y` 的联合分布可以写成两种等价分解形式：

```math
P(x, y) = P(x) \cdot P(y \mid x) = P(y) \cdot P(x \mid y)
```

每种漂移改变的因子各不相同：

| 漂移类型 | 发生变化的部分 | 保持不变的部分 | 支付风控示例 | 哪个监控能看到 |
|---|---|---|---|---|
| 协变量漂移（Covariate drift） | `P(x)` | `P(y \| x)` | 更多客单价更高的 App 用户涌入 | 输入监控 |
| 先验漂移（Prior drift） | `P(y)` | `P(x \| y)` | 攻击期间欺诈率翻倍，但欺诈订单长相没变 | 预测与结果监控 |
| 概念漂移（Concept drift） | `P(y \| x)` | 可保持不变 | 同样金额的订单如今对应不同的欺诈风险 | 仅结果监控可见 |

Gama 等人把 `P(y | x)` 的变化称为“真实概念漂移”，而把只改变 `P(x)`、不改变 `P(y | x)` 的变化称为“虚拟漂移”。他们的综述还按时间形态将漂移分为突发型、渐增型、缓变型以及周期重现型。

协变量漂移并不一定会伤害模型表现。只要模型已经学好了 `P(y | x)`，面对新的输入它依然能判断正确；但如果流量涌入了训练数据稀疏的区域或贴近决策边界的地带，准确率仍可能下滑。

### 延迟标签

真实结果往往在预测发出很久之后才能回收，具体延迟取决于业务场景：

| 业务问题 | 标签何时到达 |
|---|---|
| 广告点击 | 数秒内 |
| 未来 30 天流失 | 30 天后 |
| 银行卡欺诈 | 收到拒付通知时，通常在数周之后 |
| 贷款违约 | 数月甚至数年 |

在标签到达前的这段空白期里，你手里只有输入和预测，没有真实结果。请先监控输入与预测，等标签回流后再关联起来，并仅在已获得标签的样本上计算结果指标。本课演示设定了 500 条事件的标签延迟，因此结果监控器看到的永远是 500 条之前的窗口。

### 参考窗口与当前窗口

每一次漂移检验都是在对比两个样本：

- **参考窗口（Reference window）。** 通常是训练数据，或者经过人工核验的一段稳定生产期数据。在重新训练前它保持固定。
- **当前窗口（Current window）。** 最近一段时间的事件，例如最近 `N` 条事件或最近 `T` 小时的数据。

滑动窗口每次向前移动小于窗口长度的步长，因此相邻窗口会有重叠；滚动窗口（Tumbling window）每次直接前进整个窗口长度。窗口大小是一种权衡：太小的窗口反应快，但容易把随机噪声当成漂移；太大的窗口很稳，但发现真正变化太晚。

周期性（Seasonality）会击穿天真的窗口切分。许多产品的周一流量与周六流量天然不同。因此要么让参考窗口覆盖完整周期，要么把当前窗口与上一周期的同一时段对比。

### 群体稳定性指标（Population Stability Index，PSI）

PSI 源自信用评分领域。先把参考样本切分成若干分箱（通常按参考样本十分位数切成 10 个箱，每箱占参考样本的 10%），再统计当前样本落入每个箱的比例，最后对各箱求和：

```math
\text{PSI} = \sum_{\text{bins}} (\text{current\_share} - \text{reference\_share}) \cdot \ln\left(\frac{\text{current\_share}}{\text{reference\_share}}\right)
```

如果某个分箱占比为 0，对数会趋于无穷大，因此需要把每个占比裁剪到一个极小正值（例如 0.0001）。PSI 具有对称性，它恰好等于从当前分布到参考分布的 KL 散度加上从参考分布到当前分布的 KL 散度。

工程实践中常按固定经验区间解读 PSI：低于 0.1 视为稳定，0.1 到 0.25 视为中等偏移，高于 0.25 视为显著偏移。但请把这些区间当作经验约定，而不是严格的假设检验——PSI 会随分箱数增加而变大，也会随样本量变小而波动。在我们的演示中，没有漂移的 500 条事件窗口测出的 PSI 大致在 0.01 到 0.04 之间。

### Kolmogorov-Smirnov 统计量

双样本 KS 统计量 `D` 是两条经验累积分布函数（ECDF）之间最大的垂直距离：

```math
D = \max_x \left\lvert F_{\text{reference}}(x) - F_{\text{current}}(x) \right\rvert
```

两个完全相同的样本 `D` 为 0，完全不重叠的样本 `D` 为 1，且它不需要预先分箱。p 值由有效样本量 `n * m / (n + m)` 对应的 Kolmogorov 分布算出。

当样本量很大时，哪怕微小到毫无业务意义的偏移，p 值也会跌到接近 0——如果每个窗口有一百万条事件，仅 0.02 个标准差的移动就会被判为“统计显著”。因此请同时把 `D` 本身当作效应量（Effect Size），只有当 D 和 p 值双双越过阈值时才触发告警。

### 针对类别特征的卡方检验

对于支付渠道这类类别特征，构造一张两行（参考窗口、当前窗口）、每个类别占一列的列联表。每个单元格的期望频次由行合计与列合计算出：

```math
\begin{aligned}
\text{expected}[r][c] &= \text{row\_total}[r] \cdot \text{column\_total}[c] / \text{grand\_total} \\
\text{chi2} &= \sum_{\text{cells}} (\text{observed} - \text{expected})^2 / \text{expected}
\end{aligned}
```

对于 `k` 个类别，该检验有 `k - 1` 个自由度。如果某个类别只在当前窗口出现，它会贡献极大的卡方项，从而让检验敏锐捕捉到新类别的出现。Cramér's V 是对应的效应量：在只有两行的列联表上，它等于 `chi2 / grand_total` 的平方根。

### 告警阈值与误报控制

当什么变化都没发生时，每次统计检验仍存在 `alpha` 概率的误报率。监控系统往往同时跑着几十项检验：如果每小时以 `alpha = 0.05` 检查 50 个特征，即便系统风平浪静，每天也会产生约 60 次误报——用不了多久，值班人员就会彻底无视告警。

以下四条规则能让告警真正有价值：

1. **做多重检验校正。** Bonferroni 校正把总显著性水平 `alpha` 均分给每项检验。本课演示在两项检验上设定家族 `alpha` 为 0.01，因此单项检验阈值为 0.005。
2. **要求满足效应量门槛。** 只有当 PSI、`D` 或 Cramér's V 同样越过阈值时才告警。
3. **要求持续性。** 连续 `k` 个窗口都出现漂移才发告警（演示采用 `k = 2`）。
4. **把预警和告警分开。** 轻微异常发给监控看板（Warning），真正需要介入的告警才通知到人（Alert）。

演示程序直观展示了第 2 条规则的作用：其中一个正常窗口的卡方 p 值低至 0.0009（低于单项 `alpha`），但它的 Cramér's V 不足 0.1，于是策略只记录一条预警，没有发出告警。

### 重训练触发条件

工程中常见的重训练触发器有三种：

- **定时触发（Schedule）。** 每周或每月重训一次。实现简单，但会在数据没变时白跑，又在数据突变时干等。
- **漂移触发（Drift）。** 当关键特征上的输入漂移持续超过阈值时触发重训。
- **性能触发（Performance）。** 当结果指标跌破参考基线减去容忍度时触发重训。

究竟该采取什么动作，取决于发生了哪一种漂移：

| 漂移类型 | 有效应对方式 |
|---|---|
| 协变量漂移，准确率稳定 | 通常无需动作，继续盯紧结果指标即可 |
| 协变量漂移到样本稀疏区域 | 用包含这些新区域的近期数据重新训练 |
| 先验漂移 | 重新校准模型输出概率，或调整决策阈值 |
| 概念漂移 | 必须先收集新标签。拿旧标签重训只会把过时概念再学一遍 |

重新训练完成后，请在最近的有标签数据上验证新模型，按系统设计一课中的影子与金丝雀阶段逐步发布，然后把参考窗口重置为新的训练数据。

```figure
mlprod-drift-psi
```

## 动手实现（Build It）

`code/main.py` 中的代码仅使用 Python 标准库。

### 第 1 步：分位数分箱与 PSI

分箱边界取参考样本的十分位数，用 `bisect_right` 查找每个数值落入的箱。

```python
def quantile_edges(reference: list[float], bins: int = 10) -> list[float]:
    ordered = sorted(reference)
    n = len(ordered)
    edges = [ordered[min(n - 1, (n * i) // bins)] for i in range(1, bins)]
    return sorted(set(edges))


def psi_from_fractions(expected: list[float], actual: list[float], eps: float = 1e-4) -> float:
    total = 0.0
    for e, a in zip(expected, actual):
        e, a = max(e, eps), max(a, eps)
        total += (a - e) * math.log(a / e)
    return total
```

### 第 2 步：KS 统计量与 p 值

同时扫描两个已排序的样本：每遇到一个不同取值，先跨过它在两个样本里的所有重复项，再比较两条累积分布函数之差。这样可以正确处理重复值。

```python
def ks_statistic(sample_a: list[float], sample_b: list[float]) -> float:
    a, b = sorted(sample_a), sorted(sample_b)
    n, m = len(a), len(b)
    i = j = 0
    d = 0.0
    while i < n and j < m:
        x = min(a[i], b[j])
        while i < n and a[i] <= x:
            i += 1
        while j < m and b[j] <= x:
            j += 1
        d = max(d, abs(i / n - j / m))
    return d
```

p 值采用 Kolmogorov 分布的级数展开 `2 * sum((-1)^(k-1) * exp(-2 k^2 lambda^2))`，其中 `lambda = sqrt(n * m / (n + m)) * D`。

### 第 3 步：卡方检验

`chi2_sf` 通过正则化上不完全伽马函数计算卡方生存函数：小自变量用级数展开，大自变量用连分式展开。`chi_square_test` 构造两行列联表、计算卡方统计量，并返回 p 值与 Cramér's V。

```python
def chi_square_test(reference_counts: dict[str, int], current_counts: dict[str, int]) -> ChiSquareResult:
    categories = [c for c in sorted(set(reference_counts) | set(current_counts))
                  if reference_counts.get(c, 0) + current_counts.get(c, 0) > 0]
    rows = [[reference_counts.get(c, 0) for c in categories], [current_counts.get(c, 0) for c in categories]]
    row_totals = [sum(r) for r in rows]
    grand = sum(row_totals)
    if len(categories) < 2 or 0 in row_totals:
        return ChiSquareResult(0.0, 0, 1.0, 0.0)
    statistic = 0.0
    for col, _ in enumerate(categories):
        col_total = rows[0][col] + rows[1][col]
        for r in range(2):
            expected = row_totals[r] * col_total / grand
            statistic += (rows[r][col] - expected) ** 2 / expected
    dof = len(categories) - 1
    return ChiSquareResult(statistic, dof, chi2_sf(statistic, dof), math.sqrt(statistic / grand))
```

### 第 4 步：滑动窗口与漂移监控器

`SlidingWindow` 用 `deque` 维护最近 `size` 条事件；`DriftMonitor` 预先算好参考分箱边界与类别计数，其 `check` 方法为每个数值特征返回 PSI、`D` 与 KS p 值，并为每个类别特征返回卡方检验结果。

### 第 5 步：告警策略

告警策略把每个指标集合判定为状态级别，并针对每个信号统计连续处于漂移状态的窗口数：

```python
def level(self, metrics: dict[str, float]) -> str:
    if "psi" in metrics:
        if metrics["psi"] >= self.psi_drift or (metrics["ks"] >= self.ks_drift and metrics["ks_p"] < self.alpha):
            return "drift"
        return "warn" if metrics["psi"] >= self.psi_warn else "ok"
    if metrics["p"] < self.alpha and metrics["v"] >= self.min_cramers_v:
        return "drift"
    return "warn" if metrics["p"] < self.alpha else "ok"
```

`update` 在连续窗口数达标时返回 `ALERT`，并在告警触发后首次恢复正常的窗口上返回 `resolved`。

### 第 6 步：注入漂移的数据流

合成数据流包含 9000 条支付事件，每条记录带有 `amount`、`channel` 以及欺诈 `label`，共分为四段：

| 事件区间 | 金额（Amount） | 渠道占比（app, store, web） | 标签分界线 | 变化类型 |
|---|---|---|---|---|
| 0 到 2999 | 均值 100，标准差 20 | 35%、15%、50% | 120 | 参考基准期 |
| 3000 到 4999 | 均值 118，标准差 24 | 60%、10%、30% | 120 | 协变量漂移 |
| 5000 到 6499 | 均值 100，标准差 20 | 35%、15%、50% | 120 | 恢复正常 |
| 6500 到 8999 | 均值 100，标准差 20 | 35%、15%、50% | 105 | 概念漂移 |

模型是拟合在前 2000 条事件上的 `amount` 阈值规则。窗口容量为 500 条事件、步长为 250 条，标签延迟 500 条事件才到达。

```bash
python3 code/main.py
npx tsx code/main.ts
```

```console
  end    PSI   KS D   chi2 p    acc  levels (amount/channel/accuracy)  events
 3000  0.010  0.041  3.0e-01  0.932  ok/ok/ok
 3250  0.152  0.163  7.6e-06  0.924  drift/warn/ok
 3500  0.463  0.298  2.8e-26  0.936  drift/drift/ok                     ALERT amount
 3750  0.609  0.343  3.5e-35  0.942  drift/drift/ok                     ALERT channel
 ...
 5500  0.026  0.044  2.6e-01  0.898  ok/ok/ok                           resolved amount, resolved channel
 ...
 7250  0.040  0.048  7.1e-01  0.848  ok/ok/drift
 7500  0.022  0.039  6.1e-01  0.778  ok/ok/drift                        ALERT accuracy
```

按三段来解读这份输出：

- **协变量漂移。** 漂移从第 3000 条开始，`amount` 告警在 3500 时触发；因为标签规则未变，准确率仍稳定在 0.89 到 0.95 之间。
- **恢复正常。** 第 5000 条起输入分布恢复正常，两条告警都在 5500 时自动解除。
- **概念漂移。** 第 6500 条起发生概念漂移，由于输入特征本身没有变化，所有输入监控都保持静默；准确率从 0.946 跌落至 0.76–0.79。准确率告警在 7500 时触发，距变化发生晚了 1000 条事件，其中 500 条正是标签延迟造成的。

## 实际应用（Use It）

**scipy。** `scipy.stats` 实现了上述两项检验，且统计量与我们的手写代码一致。运行本课不需要安装 scipy。

```python
from scipy import stats

result = stats.ks_2samp(reference_amounts, current_amounts)
print(result.statistic, result.pvalue)

table = [[1000, 700, 300], [140, 290, 70]]
chi2 = stats.chi2_contingency(table)
print(chi2.statistic, chi2.pvalue, chi2.dof)
```

我们在随机样本上将 `ks_statistic` 和 `chi_square_test` 与 scipy 1.18.1 做了逐项核对：KS 统计量、卡方统计量和卡方 p 值均在浮点精度内完全吻合；在 200 组随机样本对上，KS p 值与 scipy 的差异最多为其值的 18%，最大差异出现在极小的 p 值区域。

这一差异源于计算方法不同：我们的代码使用了渐近 Kolmogorov 分布；而当两个样本都不超过 10,000 个元素时，`ks_2samp` 默认采用精确计算法，其渐近模式也会使用取整后的有效样本量套用有限样本分布。此外，当类别只有 2 个时，`chi2_contingency` 默认会应用 Yates 连续性校正，因此统计量也会略有不同。

**开源监控库。** 多款开源工具把这些统计检验连同报告与看板打包在一起：

- **Evidently** 按列自动挑选漂移检验方法：当参考集不超过 1000 行时，数值列用 KS 检验、类别列用卡方检验；更大数据集上则默认使用 Wasserstein 距离与阈值为 0.1 的 Jensen-Shannon 散度，同时也支持选用 PSI。
- **NannyML** 能在标签到达前预估模型表现。它的基于置信度的性能估计（CBPE）依赖经过良好校准的预测概率；NannyML 文档明确指出 CBPE 适用于协变量偏移，但无法应对概念漂移——正如本课演示所示，只有真实标签能揭露概念漂移。
- **TensorFlow Data Validation** 用于对比连续阶段的数据切片：类别特征采用 L-无穷距离，数值特征采用近似 Jensen-Shannon 散度；它还支持对比训练数据与线上服务数据，这正是下一课“特征存储”的主题。

本课的从零实现揭示了这些工具底层究竟在算什么，而成熟工具在此基础上补齐了存储、定时调度、可视化看板与更多检验方法。

对于大语言模型应用，基础设施阶段的[LLM 可观测性课](../../../17-infrastructure-and-production/13-llm-observability/docs/en.md)讲解了链路追踪与评估工具，但本课关于输入输出分布监控的核心思想同样适用。

## 交付物（Ship It）

本课交付物为 `outputs/skill-drift-monitoring.md`。该技能既可用于为新上线模型规划监控体系，也可在漂移告警触发时按步骤分诊：排查是哪一层触发、证据指向哪类漂移，以及应当选择继续观察、重新校准、补采标签还是重新训练。

## 练习（Exercises）

1. 分别将窗口大小改为 200 和 2000 条事件重跑数据流，记录第 3000 条之前的误预警次数以及告警触发延迟。
2. 设置 `n_tests=1`、`patience=1` 与 `min_cramers_v=0`，统计在 5000 到 6500 这段正常区间内产生了多少次告警。
3. 新增一个均值每 100 条事件增长 0.01 的渐变特征，观察 PSI 和 KS 哪个信号更早报警。
4. 在相同的十分位数分箱上实现 Jensen-Shannon 距离，并在每个窗口上与 PSI 对比。
5. 新增一个针对模型正类预测率的监控器，并解释为什么它在概念漂移期间依然保持静默。

## 核心术语（Key Terms）

| 术语 | 通俗说法 | 准确含义 |
|------|----------------|----------------------|
| 数据漂移（Data drift） | “数据变了” | 相比参考窗口，输入、预测或标签的分布发生了变化 |
| 协变量漂移（Covariate drift） | “来了不同类型的新用户” | `P(x)` 发生变化而 `P(y \| x)` 保持不变 |
| 先验漂移（Prior drift） | “正样本比例比以前高了” | `P(y)` 发生变化而 `P(x \| y)` 保持不变，也称标签偏移（Label shift） |
| 概念漂移（Concept drift） | “游戏规则变了” | `P(y \| x)` 发生变化，导致相同的输入如今对应不同的正确答案 |
| 参考窗口（Reference window） | “基准数据” | 固定的对比样本（通常是训练数据），每个当前窗口都与之比较 |
| PSI | “稳定性分数” | 对称的分布差异指标：各分箱中（当前占比减参考占比）乘以两者比值的自然对数之和 |
| KS 统计量 | “KS 检验” | 两条经验累积分布函数之间的最大垂直距离 |
| Cramér's V | “类别特征效应量” | 缩放到 0 至 1 区间的卡方统计量 |
| 标签延迟（Label delay） | “真实结果晚点才到” | 做出预测与真实业务结果回流之间的时间间隔 |
| 告警疲劳（Alert fatigue） | “告警刷屏麻木了” | 因绝大多数告警都是误报，导致值班人员开始忽略告警 |

## 延伸阅读（Further Reading）

- [Gama 等，A Survey on Concept Drift Adaptation (ACM Computing Surveys, 2014)](https://research.tue.nl/en/publications/a-survey-on-concept-drift-adaptation)：真实漂移与虚拟漂移、漂移形态及适应方法综述
- [Rabanser、Günnemann 与 Lipton，Failing Loudly: An Empirical Study of Methods for Detecting Dataset Shift (NeurIPS 2019)](https://arxiv.org/abs/1810.11953)：数据集偏移检测的双样本检验实证研究
- [Lu 等，Learning under Concept Drift: A Review (2020)](https://arxiv.org/abs/2004.05785)：概念漂移的检测、理解与自适应方法综述
- [Yurdakul，Statistical Properties of Population Stability Index (Western Michigan University, 2018)](https://scholarworks.wmich.edu/dissertations/3208/)：PSI 随样本量与分箱数量变化的统计性质
- [scipy.stats.ks_2samp 文档](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ks_2samp.html)：双样本 KS 检验的精确法与渐近 p 值计算说明
- [Evidently：数据漂移检测原理](https://docs.evidentlyai.com/metrics/explainer_drift)：按列类型与数据规模自动选择默认检验方法的规则
- [NannyML：性能预估](https://nannyml.readthedocs.io/en/stable/how_it_works/performance_estimation.html)：CBPE 算法原理及其适用前提
