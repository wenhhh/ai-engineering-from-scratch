# 时间序列基础 (时间系列基础)

> 过去的表现确实能预测未来的结果,前提是先检查平稳性.

**Type:** Build
**Language:**字符串
**Prerequisites:** 第 2 阶段，第 01–09 课
**Time:** 约 90 分钟

## 学习目标 (学习目标)

- 将时间序列 (时间序列) 分成趋势,季节性和残差分量,并检查平稳性 (稳定性)
- 实现滞后特征 (Lag Features) 和滚动统计量 (Rolling Statistics),将时间序列转换为监督学习问题
- 构建前向验证 (Walk-Forward Validation) 框架,防止未来数据泄露进训练
- 解释随机训练/测试分分为什么不适用于时间序列,并展示它与正确时间分区之间的性能差距

## 问题问题问题

你有时间排序的数据:每天销售量,每小时温度,每分钟 CPU 使用率,每周股价.

你拿出标准机器学习工具:随机划分训练和测试集,交叉验证,输入特征矩阵,输出预测.

时间序列打破了标准机器学习依赖假设. 样本并不独立,今天的温度依赖于昨天;随机分开让未来的信息泄露到过去;回测中看似优秀的特征在生产中失效,因为它们依赖于随时间变化的模式.

随机交叉验证准确率为95%的模型,在正确的时间评估下可能只有55%的差异不是技术细节,而是模型仅在纸面上有效,而且在生产中真正有效.

本课程介绍基础知识:时间数据有什么不同,如何诚实评估模型,以及如何将时间序列转化为标准机器学习模型的可用特征.

## 核心概念 (概念)

### 时间序列有什么不同?

标准机器学习假设独立同分布:每个样本都独立于其他样本,从同一分布抽取.

- **不独立。**今天的股价取决于昨天,今周的销售额与上周相关.
- **不同分布。**随着时间的变化,12月的销售情况与3月的销售情况不同.

这些偏离不是小事,会改变构建的特征,模型评估方式以及哪些算法有效.

```mermaid
flowchart LR
    subgraph IID["标准机器学习（独立同分布）"]
        direction TB
        S1[样本 1] ~~~ S2[样本 2]
        S2 ~~~ S3[样本 3]
    end
    subgraph TS["时间序列（非独立同分布）"]
        direction LR
        T1[t=1] --> T2[t=2]
        T2 --> T3[t=3]
        T3 --> T4[t=4]
    end

    style S1 fill:#dfd
    style S2 fill:#dfd
    style S3 fill:#dfd
    style T1 fill:#ffd
    style T2 fill:#ffd
    style T3 fill:#ffd
    style T4 fill:#ffd
```

在标准机器学习中,样本可以互换,打乱序列不会改变任何东西.

### 时间序列的组成 (时间序列的组成部分)

每条时间序列由以下部分组合组成:

```mermaid
flowchart TD
    A[观测时间序列] --> B[趋势]
    A --> C[季节性]
    A --> D[残差 / 噪声]

    B --> E[长期方向：上升、下降、持平]
    C --> F[重复模式：每天、每周、每年]
    D --> G[去除趋势和季节性后的随机变化]
```

- **趋势（Trend）：**长期方向,例如营收每年增长10%,全球气温上升.
- **季节性（Seasonality）：**按固定间隔重复模式,例如零售额在12月增长,空调量在7月达到峰值.
- **残差（Residual）：**除了趋势和季节性后剩余部分. 如果差距看起来像白噪声,说明分解了捕获信号.

### 平稳性 (稳定性)

如果时间序列的统计性质,包括平均值,方差和自相关性,不随时间变化,就称之为平稳.

**为何重要：**在1月数据训练模型中,所学到的平均值与2月实际呈现的平均值不同,因此会出现系统性错误.

**如何检查：**按窗户计算滚动平均值和滚动标准差. 如果它们漂移,序列就不平稳.

**如何修复：**差分(差异化) ・不建模原始值,而是建模相邻值的变化:

```math
\text{diff}[t] = \text{value}[t] - \text{value}[t-1]
```

如果一次差分不能使序列平稳,就再一次做,即二阶差分.

**示例：**

原始序列:[100, 102, 106, 112, 120]
一阶差分:[2, 4, 6, 8](仍有上升趋势)
二阶差分:[2,2,2](恒定,即平稳)

序列有二次趋势,一阶差分将其变成线性趋势,二阶差分使其变平.

**正式检验：**增广迪基富勒检验 (Augmented Dickey-Fuller,ADF) 是检验平稳性的标准统计方法──原假设为序列不平稳──p值低于0.05时,可以拒绝原假设并判断为平稳──我们从零实现ADF,因为它需要渐近分布表;代码中的滚动统计方法提供了实用视觉检查──

### 自相关(自动相关性)

自相关衡量时间$t$的价值与时间$t-k$过去$k$步的值,相关程度有多大――自相关函数(自相关函数,ACF) 绘制每一个滞后$k$应对相关性

**ACF 告诉你：**
- 序列记忆有多长时间. 如果ACF在5后滞后降至零,5步前的值就不再相关.
- 如果月度数据的ACF在12个滞后的地区出现峰值,则表明有年度季节性.
- 应创建多少滞后特征――使用直到ACF可以忽略的滞后.

**偏自相关函数（Partial Autocorrelation Function，PACF）**否则,如果今天与前3天相关,但两者都与昨天相关,那么,后来的3个PACF为零,而ACF不是为零.

### 滞后特征:将时间序列转为监督学习

标准机器学习需要特征矩阵 X 和目标 y,而时间序列只提供一列数值――两者之间的桥梁就是滞后特征――

以序列 [10, 12, 14, 13, 15] 创建滞后 1 和滞后 2 特征:

| lag_2 | lag_1 | target |
|-------|-------|--------|
| 10    | 12    | 14     |
| 12    | 14    | 13     |
| 14    | 13    | 15     |

现在你得到了一个标准回归问题. 任何机器学习模型,如线性回归,随着森林或梯度升级,都能从滞后预测目标.

其他功能:
- **滚动统计量：**最近的 k 个值的平均值,标准差,最小值,最大值
- **日历特征（Calendar Features）：**星期几月份,这是假期,是周末.
- **差分值：**相对上一步的变化
- **扩展统计量（Expanding Statistics）：**累计平均值,累计和
- **比率特征（Ratio Features）：**当前值/滚动平均值,衡量偏向近期平均水平程度
- **交互特征（Interaction Features）：**_1 * 周的日,表示周对变动量的影响

**用多少个滞后？**看自相关函数. 如果ACF到滞后10是显著的,至少使用10个滞后.如果有季节性,就包含滞后7,也可能包含14个.

**目标对齐陷阱。**创建滞后时,目标必须是$t$时刻的值,所有特征只能使用$t-1$或更早的数据.$t$时刻的值作为特征,你就得到了一个完美的预测器,以及一个完全无用的模型.

### 前向验证 (步行前行验证)

这就是本课程最重要的概念. 标准的交叉验证随着样本分配到训练和测试中,将泄露未来信息.

```mermaid
flowchart TD
    subgraph WRONG["随机划分（错误）"]
        direction LR
        W1[1 月] --> W2[3 月]
        W2 --> W3[2 月]
        W3 --> W4[5 月]
        W4 --> W5[4 月]
        style W1 fill:#fdd
        style W3 fill:#fdd
        style W5 fill:#fdd
        style W2 fill:#dfd
        style W4 fill:#dfd
    end

    subgraph RIGHT["前向验证（正确）"]
        direction LR
        R1["训练：1–3 月"] --> R2["测试：4 月"]
        R3["训练：1–4 月"] --> R4["测试：5 月"]
        R5["训练：1–5 月"] --> R6["测试：6 月"]
        style R1 fill:#dfd
        style R2 fill:#fdd
        style R3 fill:#dfd
        style R4 fill:#fdd
        style R5 fill:#dfd
        style R6 fill:#fdd
    end
```

前向验证流程:
1. 使用截至时间$t$的数据训练
2. 预测时间$t+1$多步预测则预测 $t+1$到了$t+k$
3. 将窗口向前移动
4. 重复 其他

每次测试折扣只包含了所有训练后数据,没有未来泄露,因此能诚实估计模型部署后的表现.

**扩展窗口（Expanding Window）**使用所有历史数据训练,窗口不断增长;**滑动窗口（Sliding Window）**使用固定长度的训练窗口,窗口向前移动.认为旧数据仍然相关,使用扩展窗口;世界已变化.旧数据有害时使用滑动窗口.

### 们的直觉

亚里马是经典时间序列模型,包含三部分:

- **自回归（Autoregressive，AR）：**根据过去值预测──AR(p) 使用最近 $p$个值.
- **单整（Integrated，I）：**通过差分实现平稳.$d$接下来差分.
- **移动平均（Moving Average，MA）：**根据过去预测误差预测──MA(q) 使用最近 $q$个错误.

根据ACF/PACF 分析或自动搜索$p$,我知道.$d$,我知道.$q$,我知道.

我们从零实现ARIMA,因为它需要超越课程范围的数值优化.

### 各种方法的适用场景(何时使用什么)

| 方法 | 最适合 | 处理季节性 | 处理外部特征 |
|----------|---------|-------------------|------------------------|
| 滞后特征 + 机器学习 | 外部特征很多的表格数据 | 配合日历特征 | 是 |
| ARIMA | 单条单变量序列、短期预测 | SARIMA 变体 | 否，ARIMAX 有限支持 |
| 指数平滑（Exponential Smoothing） | 简单趋势加季节性 | 是，Holt-Winters | 否 |
| Prophet | 业务预测、节假日 | 是，傅里叶项（Fourier Terms） | 有限 |
| 神经网络（LSTM、Transformer） | 长序列、多条序列 | 学习得到 | 是 |

对于大多数实际问题来说,滞后特征加级升级是最强的起点.

### 预测跨度与策略 (预测视野和战略)

单步预测预测未来一步,多步预测预测未来多步――有三种策略:

**递归式（Recursive / Iterated）：**预测下一步,再将预测作为下一步输入――简单,但差异会积累,因为每次预测都使用上一次预测,错误逐步叠加――

**直接式（Direct）：**为每一个预测跨度单独训练模型――模型-1 预测 $t+1$模型5 预测$t+5$△没有错误累积,但每个模型的训练样本更少,模型之间也不分享信息.

**多输出（Multi-Output）：**训练一个同时输出所有跨度模型――跨度之间共享信息,但模型必须支持多输出,或需要自定义损失函数――

对于大多数实际问题,短跨度 (短跨度) 首先是递归式,而长跨度则是直接式.

### 时间序列的常见错误 (常见错误)

| 错误 | 原因 | 修复方法 |
|---------|---------------|-----------|
| 随机训练/测试划分 | 沿用标准机器学习习惯 | 使用前向验证或时间划分 |
| 使用未来特征 | 误将 $t$ 时刻的特征纳入 | 审查每个特征的时间对齐 |
| 对季节性过拟合 | 模型记住日历模式 | 在测试集中留出完整季节周期 |
| 忽略尺度变化 | 营收翻倍但模式不变 | 建模百分比变化而非绝对值 |
| 滞后特征过多 | “历史越多越好” | 使用 ACF 确定相关滞后 |
| 不做差分 | “模型会自己学会” | 树模型处理趋势，线性模型需要平稳性 |

```figure
f3-series-decompose
```

## 动手实现(建立它)

`code/time_series.py`中的代码从零实现核心构件.

### 滞后特征生成器 (Lag Feature Creator)

```python
def make_lag_features(series, n_lags):
    n = len(series)
    X = np.full((n, n_lags), np.nan)
    for lag in range(1, n_lags + 1):
        X[lag:, lag - 1] = series[:-lag]
    valid = ~np.isnan(X).any(axis=1)
    return X[valid], series[valid]
```

它将一个维序列转换为特征矩阵,每行至最近.`n_lags`个值为特征,当前值为目标.

### 前向交叉验证 (步行前进验证)

```python
def walk_forward_split(n_samples, n_splits=5, min_train=50):
    assert min_train < n_samples, "min_train must be less than n_samples"
    step = max(1, (n_samples - min_train) // n_splits)
    for i in range(n_splits):
        train_end = min_train + i * step
        test_end = min(train_end + step, n_samples)
        if train_end >= n_samples:
            break
        yield slice(0, train_end), slice(train_end, test_end)
```

每次分分,确保训练数据严格比测试数据早,训练窗口逐渐扩大.

### 简单自归模型 (简单自归模型)

纯AR模型就是对滞后特征进行线性回归:

```python
class SimpleAR:
    def __init__(self, n_lags=5):
        self.n_lags = n_lags
        self.weights = None
        self.bias = None

    def fit(self, series):
        X, y = make_lag_features(series, self.n_lags)
        # Solve via normal equations
        X_b = np.column_stack([np.ones(len(X)), X])
        theta = np.linalg.lstsq(X_b, y, rcond=None)[0]
        self.bias = theta[0]
        self.weights = theta[1:]
        return self
```

概念上与第02课的线性归还完全相同,只是应用于相同变量的时间滞后版本.

### 平稳性检查 (稳定性检查)

代码计算滚动统计,从视觉和数值两方面评估平稳性:

```python
def check_stationarity(series, window=50):
    rolling_mean = np.array([
        series[max(0, i - window):i].mean()
        for i in range(1, len(series) + 1)
    ])
    rolling_std = np.array([
        series[max(0, i - window):i].std()
        for i in range(1, len(series) + 1)
    ])
    return rolling_mean, rolling_std
```

如果滚动平均值漂移或滚动标准差变化,序列就不平稳.

代码也通过比较序列前半段和后半段来检查平稳性. 如果平均值差距超过半个标准差距,或方差差距超过2倍,则序列将被标记为不平稳.

### 自相关(自动相关性)

```python
def autocorrelation(series, max_lag=20):
    n = len(series)
    mean = series.mean()
    var = series.var()
    acf = np.zeros(max_lag + 1)
    for k in range(max_lag + 1):
        cov = np.mean((series[:n-k] - mean) * (series[k:] - mean))
        acf[k] = cov / var if var > 0 else 0
    return acf
```

## 实际应用 (使用它)

使用商机时,可直接交给任意归归器:

```python
from sklearn.linear_model import Ridge
from sklearn.ensemble import GradientBoostingRegressor

X, y = make_lag_features(series, n_lags=10)

for train_idx, test_idx in walk_forward_split(len(X)):
    model = Ridge(alpha=1.0)
    model.fit(X[train_idx], y[train_idx])
    predictions = model.predict(X[test_idx])
```

亚里马使用统计模型:

```python
from statsmodels.tsa.arima.model import ARIMA

model = ARIMA(train_series, order=(5, 1, 2))
fitted = model.fit()
forecast = fitted.forecast(steps=30)
```

`time_series.py`中的代码展示两种方法,并通过前向验证比较.

### 时间序列划分(sklearn时间序列分)

提供实现前向验证的`TimeSeriesSplit`其他:

```python
from sklearn.model_selection import TimeSeriesSplit

tscv = TimeSeriesSplit(n_splits=5)
for train_index, test_index in tscv.split(X):
    X_train, X_test = X[train_index], X[test_index]
    y_train, y_test = y[train_index], y[test_index]
    model.fit(X_train, y_train)
    score = model.score(X_test, y_test)
```

它们是我们从零开始实现的价值.`walk_forward_split`交叉验证框架中,可以与`cross_val_score`配合:

```python
from sklearn.model_selection import cross_val_score

scores = cross_val_score(model, X, y, cv=TimeSeriesSplit(n_splits=5))
print(f"Mean score: {scores.mean():.4f} +/- {scores.std():.4f}")
```

### 评估指标 (评估指标)

时间序列预测使用回归指标,但必须结合时间背景:

- **平均绝对误差（Mean Absolute Error，MAE）：**$\lvert y_{\text{true}} - y_{\text{pred}} \rvert$平均值: 简单根据原始单位解释,例如预测平均相差 3.2 度
- **均方根误差（Root Mean Squared Error，RMSE）：**平均差差的平方根,比MAE更重地惩罚大差距――大差距比许多小误差更糟糕时使用――
- **平均绝对百分比误差（Mean Absolute Percentage Error，MAPE）：**错误/真实值是*100的平均值.
- **朴素基线比较（Naive Baseline Comparison）：**始终与简单基线相比. 季节性简单基线预测一个周期前的值,例如昨天或上周. 如果模型无法克服它,就有问题.

### 滚动特征(滚动特征)

代码演示除滞后特征外添加滚动统计数据:7天和14天窗口内的平均值,标准差,最小值,最大值.它们提供近期趋势和波动信息,仅靠滞后特征无法捕获这些信息.

例如,滚动平均值上升提示上升趋势;滚动标准差增大提示波动增加──这种模式是可以学习的树模型──线性模型无法学习──

## 交付成果(发送它)

本课产出:
- `outputs/prompt-time-series-advisor.md`:用于界定时间序列问题的提示词
- `code/time_series.py`后期特征,前向验证,AR模型和平稳定检查

### 必须超越的基线(你必须击败的基本线)

构建任何模型之前,先建立基线:

1. **最后值，持续性预测（Last Value / Persistence）。**预测明天和今天一样. 对许多序列来说,
2. **季节性朴素预测（Seasonal Naive）。**预测今天与上周或去年同一个天一样. 如果模型无法克服它,就没有学到季节性之外的有用模式.
3. **移动平均（Moving Average）。**预测最近的 k 个值的平均值――能平滑噪音,但无法捕捉突变――

如果你的复杂机器学习模型输给了季节性简单的基线,就会出现错误.

### 实践建议 (实际建议)

1. **从画图开始。**建模前先绘制原始序列,寻找趋势,季节性,离群点和结构突变,行为突然变化.

2. **先差分，再建模。**如果序列有明显的趋势,在创建后滞的特征前差分分类――树模型可以处理趋势,但没有明显的趋势项的线性模型则不能――一旦序列达到平稳就停止差分类:每次做一次差分分类都会增加噪音并丢弃水平位置信息――

3. **至少留出一个完整季节周期。**如果有周季节性,测试集至少覆盖完整一周;如果是月季节性,至少完整一月――否则模型无法评估是否捕捉了季节模式――

4. **在生产环境中监控。**随着世界变化,时间序列模型将逐渐退化――滚动跟踪预测错误,错误开始增加时,使用近期数据重新训练――

5. **警惕状态变化（Regime Changes）。**在疫情前数据上训练的模型无法预测疫情后行为. 作为特征,将已知状态变化的指示变量,或使用能够忘记旧数据的滑动窗口.

6. **对偏斜序列进行对数变换。**收益,价格和计数通常偏向右边. 取对数能稳定方差,将乘法模式转为线性模型可处理的加法模式. 在对数空间预测中,再取指数回原始单位.

## 练习(练习)

1. **平稳性实验。**产生带线性趋势的序列,使用滚动统计检查平稳性,做一阶段差分后再检查.

2. **滞后选择。**对于季节性序列 ((期=7) 计算ACF. 哪些滞后自相关最高?仅使用这些滞后创建特征,而不是连续滞后. 与使用滞后1到7相比,准确率有没有改善?

3. **前向验证与随机划分。**在滞后特征上训练回归 (Ridge Regression),分别使用随机80/20分分和前向验证评估――随机分高估了多少性能?

4. **特征工程。**在滞后特征之外加入滚动平均值 ((window=7) 滚动标准差 ((window=7) 和星期几特征──使用前向验证比较加入前后的准确率──

5. **多步预测。**修改AR模型,使其预测未来5步而不是1步.比较两种策略: (a)预测步骤并用预测作为下一步输入,即递归式; (b) 为每个跨度单独训练模型,即直接式.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 平稳性（Stationarity） | “统计量不随时间变化” | 序列的均值、方差和自相关结构随时间保持恒定 |
| 差分（Differencing） | “相邻值相减” | 计算 $y[t] - y[t-1]$，去除趋势并实现平稳 |
| 自相关（Autocorrelation，ACF） | “序列与自身的相关性” | 时间序列与其滞后副本的相关性，是滞后的函数 |
| 偏自相关（Partial Autocorrelation，PACF） | “只看直接相关” | 去掉所有更短滞后影响后，滞后 $k$ 处的自相关 |
| 滞后特征（Lag Features） | “过去值作为输入” | 使用 $y[t-1], y[t-2], \ldots, y[t-k]$ 作为特征预测 $y[t]$ |
| 前向验证（Walk-Forward Validation） | “尊重时间的交叉验证” | 训练数据在时间上始终先于测试数据的评估 |
| ARIMA | “经典时间序列模型” | 自回归单整移动平均（AutoRegressive Integrated Moving Average）：结合过去值 AR、差分 I 和过去误差 MA |
| 季节性（Seasonality） | “重复的日历模式” | 与每日、每周、每年等日历周期关联的规则、可预测循环 |
| 趋势（Trend） | “长期方向” | 序列水平随时间持续增加或降低 |
| 扩展窗口（Expanding Window） | “使用全部历史” | 训练集随每折增长的前向验证 |
| 滑动窗口（Sliding Window） | “固定长度历史” | 训练集是向前滑动的固定长度窗口的前向验证 |

## 延伸阅读(进一步阅读)

- [Hyndman 与 Athanasopoulos：预测：原理与实践（Forecasting: Principles and Practice，第 3 版）](https://otexts.com/fpp3/)预测教材:最好的免费时间序列
- [scikit-learn 时间序列划分（Time Series Split）](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html)如何学习的前向划分器
- [statsmodels ARIMA 文档](https://www.statsmodels.org/stable/generated/statsmodels.tsa.arima.model.ARIMA.html)带诊断的ARIMA实现
- [Makridakis 等：M5 竞赛（The M5 Competition，2022）](https://www.sciencedirect.com/science/article/pii/S0169207021001874)机器学习与统计方法的比较大规模预测竞赛
