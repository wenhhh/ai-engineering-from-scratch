# 生产环境模型监控:数据漂移与概念漂移(监控生产中的模型 数据漂移和概念漂移)

> 部署的模型失败时往往不会抛出任何报道错误. 当真实世界逐渐偏离训练数据时,它仍然会经常返回分数,只有完善监控才能及时暴露这一差距.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 09 课（模型评估）、第 16 课（异常检测）与第 19 课（机器学习系统设计）
**Time:** ~110 分钟

## 学习目标 (学习目标)

- 在四个层次上选择监控信号:系统健康,输入特征,模型预测和业务结果
- 根据联合分布中发生变化的因子,区分协变量漂移 (Covariate Drift) 、先验漂移 (Preor Drift) 和概念漂移 (Concept Drift)
- 从零实现群体稳定性指标 (PSI) 双样本 科尔摩戈罗夫-斯米尔诺夫统计量以及卡方检查
- 与固定参考窗口和滑动当前窗口相比,并解释窗口大小如何权衡噪音和响应延迟
- 设计一套结合效应量,多重检查校正与连续触发规则的告警策略,抑制误报
- 判断哪些类型需要重新训练哪些类型需要先收集新标签哪些类型不需要立即操作

## 问题问题问题

一个支付风控模型以95%的准确率上线.两个月后,一次营销活动带来了更高的客户单价app新用户;四个月后,欺诈分子改变了作案方法,原本安全交易开始频繁变成拒绝付款 ((收费) .

在此期间,模型服务对每次请求都回应了HTTP 200,请求延迟正常,日志也没有任何错误.

软件监控只检查服务没有响应;模型监控则检查答案是否仍然准确;输入数据是否像训练时的数据. 本课程将从零构建到第二项工作的统计指标;滑窗和告警策略.

## 概念:概念

### 监控什么

监控应覆盖四个层次.前三层能够提供早期预警;只有第四层直接衡量模型是否还准确,但它往往是最晚的.

| 层次 | 监控信号 | 何时可用 | 它回答的问题 |
|---|---|---|---|
| 系统健康（System health） | p50 与 p99 延迟、错误率、吞吐量、内存 | 实时 | 服务正常应答吗？ |
| 输入（Inputs） | 各特征分布、缺失值率、数据模式（Schema）、新出现类别 | 实时 | 线上数据还像训练数据吗？ |
| 预测（Predictions） | 分数分布、正类预测率、默认兜底输出占比 | 实时 | 模型的输出行为和之前一致吗？ |
| 结果（Outcomes） | 准确率、精确率、校准度、业务指标 | 标签延迟到达之后 | 模型预测得还准吗？ |

输入监控是本课程的核心,因为它在真正标签到来之前就能发挥作用.

### 三种漂移 (三种漂移)

输入`x`与标签`y`联合分布可以以两种等价分解形式写成:

```math
P(x, y) = P(x) \cdot P(y \mid x) = P(y) \cdot P(x \mid y)
```

每种变化的因素都不同:

| 漂移类型 | 发生变化的部分 | 保持不变的部分 | 支付风控示例 | 哪个监控能看到 |
|---|---|---|---|---|
| 协变量漂移（Covariate drift） | `P(x)` | `P(y \| x)` | 更多客单价更高的 App 用户涌入 | 输入监控 |
| 先验漂移（Prior drift） | `P(y)` | `P(x \| y)` | 攻击期间欺诈率翻倍，但欺诈订单长相没变 | 预测与结果监控 |
| 概念漂移（Concept drift） | `P(y \| x)` | 可保持不变 | 同样金额的订单如今对应不同的欺诈风险 | 仅结果监控可见 |

甘玛等等`P(y | x)`变化称为真实概念漂移,而只改变`P(x)`没有改变`P(y | x)`变化称为虚拟漂移──它们的综述也按时间形态将漂移分为突发型、渐增型、缓变型以及周期重现型──

协变量漂移不一定会伤害模型表现.只要模型已经学会好.`P(y | x)`面对新输入,它仍然可以判断正确;但如果流量涌入训练数据稀缺地区或接近决策边界的地区,准确率可能会下降.

### 延迟标签

实际结果往往在预测发出后很久才能收回,具体延迟取决于业务场景:

| 业务问题 | 标签何时到达 |
|---|---|
| 广告点击 | 数秒内 |
| 未来 30 天流失 | 30 天后 |
| 银行卡欺诈 | 收到拒付通知时，通常在数周之后 |
| 贷款违约 | 数月甚至数年 |

在标签到达前的空白期里,你只在输入和预测中,没有真实的结果.请先监控输入和预测,等标签回流后再连接起来,并仅在已获得标签的样本上计算结果指标. 本课程演示设定了500条事件的标签延迟,因此结果监控器看到的永远是500条前的窗口.

### 参考窗口与当前窗口

每次漂移检查都对比两个样本:

- **参考窗口（Reference window）。**通常是训练数据,或者经过人工核试验的稳定生产期数据.
- **当前窗口（Current window）。**过去的事件,例如最近的事件`N`条事件或最近`T`时间的数据.

滑窗每次向前移动小于窗口长度的步长,因此相邻窗口会重叠;滚窗口(倒窗口) 每次直接向前进整个窗口长度――窗口大小是一种权衡:太小的窗口反应快,但容易把随机噪声当漂移;太大的窗口很稳定,但发现真正变化太晚――

周期性 (周期性) 会穿越天真窗口切分. 许多产品的周一流量与周六流量自然不同.

### 群体稳定性指标 (PSI)

首先将参考样本分成几个盒子,通常根据参考样本的10个盒子,每盒子占参考样本的10%),再统计当前样本落入每盒子的比例,最后对每个盒子要求:

```math
\text{PSI} = \sum_{\text{bins}} (\text{current\_share} - \text{reference\_share}) \cdot \ln\left(\frac{\text{current\_share}}{\text{reference\_share}}\right)
```

如果一个分盒占比为0,对数会趋于无穷大,因此需要把每个占比切割到极小正值 (例如0.0001) ⋅PSI 具有对称性,它恰恰等于从当前分布到参考分布的 KL 散度加上从参考分布到当前分布的 KL 散度.

工程实践中常按固定经验区间解读PSI:低于0.1 视为稳定,0.1 到0.25 视为中等偏移,高于0.25 视为显著偏移.但请把这些区间作为经验约定,而不是严格的假设检查.PSI随着箱数增加而变大,也随着样本量变小而波动.在我们的演示中,没有漂移的500条事件窗口测试的PSI大约在0.01 到0.04 之间.

### 科尔摩戈罗夫-斯米尔诺夫 统计量

双样本 KS 统计量`D`是两条经验累积分布函数 (ECDF) 之间最大垂直距离:

```math
D = \max_x \left\lvert F_{\text{reference}}(x) - F_{\text{current}}(x) \right\rvert
```

两个完全相同的样本`D`为0,完全不重叠的样本`D`为 1,且它不需要预分箱.`n * m / (n + m)`对于对应的科尔摩戈尔夫分布了.

如果每个窗口有百万条事件,只有0.02 个标准差的移动就会被判定为显著.`D`实际上,只有当D和p值双双越值时才触发告警.

### 针对类型特征的卡方检查

对于支付道类别特征,构建一张两行 (参考窗口,当前窗口) ,每个类别占列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列列

```math
\begin{aligned}
\text{expected}[r][c] &= \text{row\_total}[r] \cdot \text{column\_total}[c] / \text{grand\_total} \\
\text{chi2} &= \sum_{\text{cells}} (\text{observed} - \text{expected})^2 / \text{expected}
\end{aligned}
```

对于`k`个类,该检查有`k - 1`个自由度――如果某类只在当前窗口出现,它将贡献极大的卡方项,从而使检查敏捕捉到新类的出现――克雷默的V是对应的效应量:在只有两行联网表上,它等于`chi2 / grand_total`平方根.

### 告警值与报错控制

尽管没有发生任何变化,`alpha`概率的误报率――监控系统往往同时运行几十次检查:如果每小时以`alpha = 0.05`检查50个特征,即便系统风平浪静,每天也会产生约60次误报不用长时间,值班人员就会完全无视警报

警方的信息有真正的价值:

1. **做多重检验校正。**博弗罗尼 校正把总显著性水平`alpha`均分给每项检查. 本课程演示在两个检查上设定了家庭.`alpha`为0.01,因此单项检查值为0.005──
2. **要求满足效应量门槛。**只有当PSI,`D`现在,我们要去看看.
3. **要求持续性。**连续`k`个窗户都出现漂移才发告警报`k = 2`
4. **把预警和告警分开。**警方才通知到人 (警方) 警告

演示程序直观展示了第2条规则的作用:其中一个正常窗口的卡方 p 值低于 0.0009 ((低于单项)`alpha`),但它的Cramér的V 不足 0.1,于是策略只记录一条预警,没有发出警报.

### 重训练触发条件

工程中常见的重训触发器有三个种:

- **定时触发（Schedule）。**每周或每月一次重训. 实现简单,但会在数据变化时运行,
- **漂移触发（Drift）。**当关键特征的输入漂移持续超过值时触发重训.
- **性能触发（Performance）。**结果指标下降, 结果指标下降, 结果指标下降, 结果指标下降, 结果指标下降,

究竟要采取什么行动,取决于发生的流动:

| 漂移类型 | 有效应对方式 |
|---|---|
| 协变量漂移，准确率稳定 | 通常无需动作，继续盯紧结果指标即可 |
| 协变量漂移到样本稀疏区域 | 用包含这些新区域的近期数据重新训练 |
| 先验漂移 | 重新校准模型输出概率，或调整决策阈值 |
| 概念漂移 | 必须先收集新标签。拿旧标签重训只会把过时概念再学一遍 |

重新训练完成后,请在最近有标签数据上验证新模型,按系统设计一课中的影子与金丝雀阶段逐步发布,然后重新设置参考窗口为新的训练数据.

```figure
mlprod-drift-psi
```

## 动手实现(建立它)

`code/main.py`中的代码仅使用Python 标准库.

### 第1步:分位数分箱与PSI

分箱边界取参考样本的十分位数,用`bisect_right`查找每个数值落入的盒子.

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

### 第2步:KS 统计量与p 值

同时扫描两个已排列的样本:每遇到一个不同的取值,先跨越它在两个样本中的所有重复项,再比较两个累积分布函数的差异.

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

采用科尔摩戈尔夫 分布的级别数量展开`2 * sum((-1)^(k-1) * exp(-2 k^2 lambda^2))`在其中`lambda = sqrt(n * m / (n + m)) * D`,我知道.

### 第3步:卡方检验

`chi2_sf`通过正则化上不完全马函数计算卡方生存函数:小自变量用数级展开,大自变量用连分式展开.`chi_square_test`构建两行列联表、计算卡方统计量,并返回与克拉梅尔的V的p 值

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

### 第四步:滑动窗口与漂移监控器

`SlidingWindow`用`deque`维护最近`size`条事件;`DriftMonitor`预算好参考分箱边界与类别计数,其`check`方法为每个数值特征返回PSI,`D`与KS p 值,并为每个类型特征返回卡方检测结果.

### 第五步:告警策略

警方策略将每个指标集合定为状态级别,并针对每个信号统计连续处于漂移状态的窗口数量:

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

`update`在连续窗口的数量达标时返回`ALERT`警方发射后,第一次恢复正常的窗口上回来.`resolved`,我知道.

### 第六步:注入漂移的数据流

合成数据流包含9000条支付事件,每条记录带有`amount`,我知道.`channel`欺诈和欺诈`label`共分为四段:

| 事件区间 | 金额（Amount） | 渠道占比（app, store, web） | 标签分界线 | 变化类型 |
|---|---|---|---|---|
| 0 到 2999 | 均值 100，标准差 20 | 35%、15%、50% | 120 | 参考基准期 |
| 3000 到 4999 | 均值 118，标准差 24 | 60%、10%、30% | 120 | 协变量漂移 |
| 5000 到 6499 | 均值 100，标准差 20 | 35%、15%、50% | 120 | 恢复正常 |
| 6500 到 8999 | 均值 100，标准差 20 | 35%、15%、50% | 105 | 概念漂移 |

模型是适合在前2000条事件上`amount`值规则──窗口容量为500条事件、步长为250条,标签延迟500条事件才到来──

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

按三段来解读这个输出:

- **协变量漂移。**漂移从第3000条开始,`amount`警方在3500时触发;由于标签规则未改变,准确率仍然稳定在0.89到0.95之间.
- **恢复正常。**第5000条起输入分布恢复正常,两条警报都在5500时自动解除.
- **概念漂移。**第6500条 发生概念漂移,由于输入特征本身没有变化,所有输入监控都保持沉默;准确率从0.946 跌至0.76 0.79 ⋅准确率告警在7500 时触发,变化发生后1000 条事件,其中500 条正是标签延迟造成的.

## 实际应用 (使用它)

**scipy。** `scipy.stats`实现了上述两项检查,统计量与我们的手写代码一致.

```python
from scipy import stats

result = stats.ks_2samp(reference_amounts, current_amounts)
print(result.statistic, result.pvalue)

table = [[1000, 700, 300], [140, 290, 70]]
chi2 = stats.chi2_contingency(table)
print(chi2.statistic, chi2.pvalue, chi2.dof)
```

我们在随机样本上将`ks_statistic`和 `chi_square_test`与skp 1.18.1进行了单项核查:KS统计量,卡方统计量和卡方p值均在浮点精度内完全合适;对200组随机样本上,KS p值与skp的差异最大占其价值的18%,最大差异在极小的p值区域中出现.

这种差异来自于不同的计算方法:我们的代码使用了近乎科尔摩戈尔夫分布;而当两个样本不超过10,000个元素时,`ks_2samp`默认采用精确计算方法,其渐近模式也会使用整体有效样本量套用有限样本分布.`chi2_contingency`默认会应用 连续性校正,因此统计量也会有所不同.

**开源监控库。**多款开源工具将这些统计检查连接到报告和看板包装在一起:

- **Evidently**按列自动挑选漂移检测方法:当参考集不超过1000行时,数值列使用KS检测、类别列使用卡方检测;更大数据集则默认使用Wasserstein 距离与值为0.1的Jensen-Shannon 散度,同时支持选用PSI──
- **NannyML**能在标签到达前预测模型表现.它的基于信任的性能估计.CBPE) 依赖于经过良好的校准的预测概率.NannyML 文档明确指出,CBPE 适用于协变量偏移,但无法应对概念漂移.
- **TensorFlow Data Validation**类型特征采用L-无限距离,数值特征采用近似的詹森-尚农散度;它还支持对训练数据和线上服务数据进行比较.

本课程的零实现揭示了这些工具的底层究竟是什么,而成熟的工具在此基础上补充了存储,定时调节,可视化板以及更多的检测方法.

对于大语言模型应用,基础设施阶段[LLM 可观测性课](../../../17-infrastructure-and-production/13-llm-observability/docs/en.md)讲述了链路追踪和评估工具,但本课程关于输入输出分布监测的核心思想也适用.

## 交付物品(运输它)

本课交付物为`outputs/skill-drift-monitoring.md`,该技能可用于新上线模型规划监控系统,也可在漂移警报触发时按步骤分诊:排查是哪一层触发,证据指向哪一类漂移,以及应选择继续观察,重新校准,补充标签或重新训练.

## 练习(练习)

1. 分别将窗口大小改为200和2000条事件重跑数据流,记录第3000条前的误预警次数以及警报触发延迟.
2. 设置`n_tests=1`,我知道.`patience=1`与`min_cramers_v=0`据统计,在5000至6500间正常区间,
3. 增长率为0.01的变化特征,观察PSI和KS 哪个信号更早报警.
4. 在相同的10位分箱实现了詹森-农距离,并在每个窗口与PSI相比.
5. 增加了一个针对模型的正确预测率监测器,并解释为什么它仍然保持沉默在概念漂移期间.

## 核心术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Gama 等，A Survey on Concept Drift Adaptation (ACM Computing Surveys, 2014)](https://research.tue.nl/en/publications/a-survey-on-concept-drift-adaptation)实际漂移与虚拟漂移、漂移形态及适应方法综述
- [Rabanser、Günnemann 与 Lipton，Failing Loudly: An Empirical Study of Methods for Detecting Dataset Shift (NeurIPS 2019)](https://arxiv.org/abs/1810.11953)数据集偏移检测的双样本检验实证研究
- [Lu 等，Learning under Concept Drift: A Review (2020)](https://arxiv.org/abs/2004.05785)概念漂移的检测、理解与自适应方法综述
- [Yurdakul，Statistical Properties of Population Stability Index (Western Michigan University, 2018)](https://scholarworks.wmich.edu/dissertations/3208/)分析数据:随样本量和分箱数量的变化统计性
- [scipy.stats.ks_2samp 文档](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ks_2samp.html)双样本 KS检查的精确法与渐近的值计算说明
- [Evidently：数据漂移检测原理](https://docs.evidentlyai.com/metrics/explainer_drift)根据列类型和数据规模自动选择默认检查方法的规则
- [NannyML：性能预估](https://nannyml.readthedocs.io/en/stable/how_it_works/performance_estimation.html)CBPE 算法原理及其适用前提
