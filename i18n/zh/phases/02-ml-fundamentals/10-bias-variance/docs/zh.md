# 偏差与方差的权衡 (偏差差与差异差)

> 模型差异来自三种来源:偏差,方差或噪音.

**Type:** Learn
**Language:**字符串
**Prerequisites:** 阶段 2 第 01–09 课（机器学习基础、回归、分类、评估）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 推导期望预测差差的偏差方差分解,解释不可约的噪音作用
- 根据训练和测试误差模式,诊断模型是高偏差还是高方差
- 解释正则化技术 (L1、L2、随机失活、早停)
- 实现实验,可视化复杂度逐渐增加的模型中差距方差权衡

## 问题问题问题

你训练了一个模型,它在测试数据上有一些错误.

模型太简单,例如对曲线数据的线性回归,会持续错过真实模式,这是偏差.模型太复杂,例如对15个点适合20次多项式,将完美适合训练数据,但对新数据提供了剧烈变化预测,这是偏差.

模型容量固定时,不能同时最小化二者――减偏差,方差会上升;减偏差,偏差会上升――理解这个权衡是机器学习中最有用的诊断技能:它告诉你应该增加或减少模型复杂性,增加数据或改进特征,增强或减弱正规化――

## 概念:概念

### 偏差:系统性误差

偏差 (偏差) 衡量模型平均预测与真值相差多远远. 从同一分布抽取许多不同的训练集,训练相同模型,再对预测取平均,偏差就是该平均值与真值之差.

高偏差意味着模型太硬了,无法捕捉到真实模式――使用直线合适抛物线,无论数据多少都无法合适曲线,这就是不合适的 (不合适) .

```
高偏差（欠拟合）：
  模型总是给出大致相同的错误预测。
  训练误差：高
  测试误差：高
  两者差距：小
```

### 方差:对训练数据的敏感性

方差 (差) 变量 (差) 测量在不同数据集上训练时,预测变化多少――训练集中的微小变化若导致模型大幅变化,方差就高――

高方差意味着模型适合的是训练数据中的噪音,而不是底层信号.

```
高方差（过拟合）：
  模型完美拟合训练数据，却无法适用于新数据。
  训练误差：低
  测试误差：高
  两者差距：大
```

### 分解: 解解

任何一个点$x$预期预测差距可以精确分为:

```math
\begin{aligned}
& \text{Expected Error} = \text{Bias}^2 + \text{Variance} + \text{Irreducible Noise} \\[6pt]
& \text{where:} \\
& \quad \text{Bias}^2 = (\mathbb{E}[\hat{f}(x)] - f(x))^2 \\
& \quad \text{Variance} = \mathbb{E}[(\hat{f}(x) - \mathbb{E}[\hat{f}(x)])^2] \\
& \quad \text{Noise} = \mathbb{E}[(y - f(x))^2] \quad (\sigma^2)
\end{aligned}
```

- $f(x)$是真实函数
- $\hat{f}(x)$是模型预测
- $\mathbb{E}[\ldots]$是对不同训练集取期望
- $y$是观测标签,即真实函数加噪声

在含噪数据上,任何模型都无法优于$\sigma^2$你的任务是$\text{bias}^2$与差异之间找到合适平衡.

### 模型复杂度与误差 (模型复杂性与错误)

```mermaid
graph LR
    A[简单模型] -->|增加复杂度| B[最佳平衡点]
    B -->|增加复杂度| C[复杂模型]

    style A fill:#f9f,stroke:#333
    style B fill:#9f9,stroke:#333
    style C fill:#f99,stroke:#333
```

经典的U 形曲线:

| 复杂度 | 偏差 | 方差 | 总误差 |
|-----------|------|----------|-------------|
| 过低 | 高 | 低 | 高，欠拟合 |
| 合适 | 中等 | 中等 | 最低 |
| 过高 | 低 | 高 | 高，过拟合 |

### 用正则化控制偏差与方差 (规范化为偏差变量控制)

正则化(规范化) 有意增加偏差,降低偏差,约束模型,使其无法追赶噪音.

- **L2（岭回归，Ridge）：**收缩权重回零,保留所有特征,但减弱影响.
- **L1（Lasso）：**将部分权重压到恰好为零,进行特征选择.
- **随机失活（Dropout）：**训练时随时禁用神经元,迫使模型形成冗余表示──
- **早停（Early Stopping）：**在模型完全适合训练数据前停止训练――

正则化强度 (正则化越强,偏差越高,偏差越低――)

### 双下降:现代视角 (双下降:现代视角)

经典理论认为:越过最佳平衡点后,复杂度总会增加是有害的.但自2019年以来的研究发现意外现象:如果继续增加模型容量,远超插值值.

```mermaid
graph LR
    A[欠拟合区域] --> B[经典最佳平衡点]
    B --> C[插值阈值]
    C --> D[双下降：误差再次下降]

    style A fill:#fdd,stroke:#333
    style B fill:#dfd,stroke:#333
    style C fill:#fdd,stroke:#333
    style D fill:#dfd,stroke:#333
```

这种双下降 (双下降) 现象解释了为什么严重过参数化 (过参数化) 神经网络,即参数远远于训练样本,仍然可以很好地泛化.

关于双下降的关键观察:
- 在线模型,决策树和神经网络中都发生
- 插值区域中,更多数据反而可能有害,即样本维度双下降(样本智能双下降)
- 更多训练轮次也可能引发,即轮次维度双下降
- 基本上可以平滑峰值,但不能消除它.

为什么会这样?在插值值处,模型容量刚好足以适应全部训练点,被迫选择一个穿越每个点的特定解.数据的微小扰动就会导致适应变化,方差在此达到峰值.

| 区域 | 参数数与样本数 | 行为 |
|--------|----------------------|----------|
| 欠参数化（Underparameterized） | $p \ll n$ | 经典权衡适用 |
| 插值阈值 | $p \sim n$ | 方差达峰，测试误差突增 |
| 过参数化（Overparameterized） | $p \gg n$ | 隐式正则化起作用，测试误差下降 |

实际上,在神经网络或大型树集成时,不要停在插值值──要么借助明显正规化远低于值,要么远远超过值──恰好处于值的最糟糕位置──

### 诊断模型 (诊断模型)

```mermaid
flowchart TD
    A[比较训练误差与测试误差] --> B{差距大？}
    B -->|是| C[高方差：过拟合]
    B -->|否| D{两个误差都高？}
    D -->|是| E[高偏差：欠拟合]
    D -->|否| F[拟合良好]

    C --> G[更多数据 / 正则化 / 更简单模型]
    E --> H[更多特征 / 复杂模型 / 减弱正则化]
    F --> I[部署]
```

| 症状 | 诊断 | 修复 |
|---------|-----------|-----|
| 训练误差高，测试误差高 | 偏差 | 更多特征、复杂模型、减弱正则化 |
| 训练误差低，测试误差高 | 方差 | 更多数据、正则化、更简单模型、随机失活 |
| 训练误差低，测试误差低 | 拟合良好 | 交付 |
| 训练误差下降，测试误差上升 | 正在过拟合 | 早停 |

### 实用策略 (实际策略)

**问题是偏差时：**
- 添加多项式或交互特征
- 使用更灵活的模型,如使用树集成替代线性模型
- 降低正则化强度
- 尚未收时延长训练

**问题是方差时：**
- 获取更多训练数据
- 使用自助聚合 (自助聚合) 包装,如随机森林
- 增强正规化,提高率,随着失活的增加
- 标志选择,移除噪音标志
- 用交叉验证及早发现问题

### 集成方法与方差降低 (结方法和变量减少)

集成方法 (集成方法) 是对抗差异最实用的工具.

**自助聚合（Bootstrap Aggregating，Bagging）**在训练数据的不同自助样本上训练多个模型,再对预测进行平均.

数学原因是:对$N$个方差均为$\sigma^2$独立预测取平均,平均值的方差为$\sigma^2 / N$模型并非真正独立,因为它们见到相似的数据,所以降幅不到独立的情况.$1/N$平,但仍然显著.

**提升（Boosting）**通过顺序构建模型降低偏差,每个新模型关注当前集成的错误――梯度提升 (Gradient Boosting) 和AdaBoost是主要的例子――加入模型过多时,提升也过适合,因此需要早点停下来或正则化――

| 方法 | 主要效果 | 偏差变化 | 方差变化 |
|--------|---------------|-------------|-----------------|
| 自助聚合（Bagging） | 降低方差 | 不变 | 降低 |
| 提升（Boosting） | 降低偏差 | 降低 | 可能增加 |
| 堆叠（Stacking） | 二者都降低 | 取决于元学习器 | 取决于基模型 |
| 随机失活（Dropout） | 隐式自助聚合 | 略增 | 降低 |

**实用规则：**基模型差高时,如深树、高次多项式,用自助聚合;基模型差高时,如浅树、简单线性模型,用提升──

### 学习曲线 (学习曲线)

学习曲线绘制训练、验证错误随着训练集的变化,是最实用的诊断工具――与单次训练/测试比较不同,学习曲线展示模型的变化趋势,告诉你更多数据是否有帮助――

```mermaid
flowchart TD
    subgraph HB["高偏差学习曲线"]
        direction LR
        HB1["N 小：两个误差都高"]
        HB2["N 大：两个误差都收敛到高值"]
        HB1 --> HB2
    end

    subgraph HV["高方差学习曲线"]
        direction LR
        HV1["N 小：训练低、测试高，差距大"]
        HV2["N 大：差距缩小，但缓慢"]
        HV1 --> HV2
    end

    subgraph GF["良好拟合学习曲线"]
        direction LR
        GF1["N 小：有一定差距"]
        GF2["N 大：两个误差都收敛到低值"]
        GF1 --> GF2
    end
```

如何解读:

| 场景 | 训练误差 | 验证误差 | 差距 | 含义 | 行动 |
|----------|---------------|-----------------|-----|---------------|------------|
| 高偏差 | 高 | 高 | 小 | 模型无法捕捉模式 | 更多特征、复杂模型、减弱正则化 |
| 高方差 | 低 | 高 | 大 | 模型记住训练数据 | 更多数据、正则化、更简单模型 |
| 拟合良好 | 中等 | 中等 | 小 | 泛化良好 | 交付 |
| 高方差，正在改善 | 低 | 随数据增加而降低 | 缩小 | 数据能解决的方差问题 | 收集更多数据 |
| 高偏差，曲线平坦 | 高 | 高且平坦 | 小且不变 | 更多数据无助 | 改变模型架构 |

关键是:两条曲线已经平台化了,差距小,但差距高,更多数据无用,需要更好的模型.

### 如何生成学习曲线 (如何生成学习曲线)

有两种方法:

**方法 1：固定模型，改变训练集大小。**保持模型和超参数不变,在越来越大的训练集中训练,测量各大小的训练和验证错误――这是标准学习曲线――

**方法 2：固定数据，改变模型复杂度。**保持数据不变,遍历复杂度参数,如多项式次数,树深层数,测量各复杂度下的训练和验证差异──这是验证曲线 (验证曲线),直接展示偏差方差权衡──

两种方法互补. 第一种告诉你更多的数据是否有用,第二种告诉你改变模型是否有用.

```mermaid
flowchart TD
    A[模型表现不佳] --> B[生成学习曲线]
    B --> C{训练与验证的差距？}
    C -->|差距大，验证误差仍下降| D[更多数据有帮助]
    C -->|差距小，两者都高| E[更多数据无助]
    C -->|差距大，验证曲线平坦| F[正则化或简化]
    E --> G[生成验证曲线]
    G --> H[尝试更复杂模型]
```

```figure
bias-variance
```

## 动手实现(建立它)

`code/bias_variance.py`运行完整的偏差差差差分解实验―― 下面逐步说明方法――

### 第1步:从已知函数生成合成数据 (已知函数生成合成数据)

使用 `f(x) = sin(1.5x) + 0.5x`已知真实函数后,就能精确计算偏差和方差.

```python
def true_function(x):
    return np.sin(1.5 * x) + 0.5 * x

def generate_data(n_samples=30, noise_std=0.5, x_range=(-3, 3), seed=None):
    rng = np.random.RandomState(seed)
    x = rng.uniform(x_range[0], x_range[1], n_samples)
    y = true_function(x) + rng.normal(0, noise_std, n_samples)
    return x, y
```

### 第2步:自助采样与多项式拟合 (杆样本和多项式配件)

对于每一个多项次数,抽取许多自助训练集,拟合多项式,并记录固定测试网格上的预测,从而得到每个测试点的预测分布.

```python
def fit_polynomial(x_train, y_train, degree, lam=0.0):
    X = np.column_stack([x_train ** d for d in range(degree + 1)])
    if lam > 0:
        penalty = lam * np.eye(X.shape[1])
        penalty[0, 0] = 0
        w = np.linalg.solve(X.T @ X + penalty, X.T @ y_train)
    else:
        w = np.linalg.lstsq(X, y_train, rcond=None)[0]
    return w
```

每个样本都来自相同的底层分布,但包含不同的点.

### 第3步:计算偏差平方与方差分解 (计算偏差^2,变化分解)

每个测试点都有200组预测,可以直接根据定义计算分解:

```python
mean_pred = predictions.mean(axis=0)
bias_sq = np.mean((mean_pred - y_true) ** 2)
variance = np.mean(predictions.var(axis=0))
total_error = np.mean(np.mean((predictions - y_true) ** 2, axis=1))
```

- `mean_pred`是自助样本估计的$\mathbb{E}[\hat{f}(x)]$
- `bias_sq`是平均预测与真值差距的平方
- `variance`是跨自助样本预测分离程度的平均值
- `total_error`应近似等于$\text{bias}^2 + \text{variance} + \text{noise}$

### 第4步:学习曲线 (学习曲线)

学习曲线固定模型复杂性,遍历训练集大小,展示模型受数据量限制或容量限制.

```python
def demo_learning_curves():
    sizes = [10, 15, 20, 30, 50, 75, 100, 150, 200, 300]
    degree = 5

    for n in sizes:
        train_errors = []
        test_errors = []
        for seed in range(50):
            x_train, y_train = generate_data(n_samples=n, seed=seed * 100)
            w = fit_polynomial(x_train, y_train, degree)
            train_pred = predict_polynomial(x_train, w)
            train_mse = np.mean((train_pred - y_train) ** 2)
            test_pred = predict_polynomial(x_test, w)
            test_mse = np.mean((test_pred - y_test) ** 2)
            train_errors.append(train_mse)
            test_errors.append(test_mse)
        # Average over runs gives the learning curve point
```

对于高方差模型,例如小数据上的5次多项式,可以看到:
- 训练错误起初低,随着数据增加,记忆变得困难,升级
- 测试差异起初高,随着模型获得更多信号而下降
- 数据增加时差距缩小

对于高偏差模型 (高偏差模型) 两种差异迅速获得相同的高值,更多数据无助.

### 第五步:遍历正则化强度 (规律化扫描)

代码还包含`demo_regularization_sweep()`固定使用高次多项式 (高次多项式) 则将正则化强度从0.001 遍历到100──这从另一个角度显示偏差方差权衡:改变约束强度,而不是模型复杂性──

```python
def demo_regularization_sweep():
    alphas = [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1.0, 5.0, 10.0, 50.0, 100.0]
    for alpha in alphas:
        results = bias_variance_decomposition([15], lam=alpha)
        r = results[15]
        print(f"alpha={alpha:.3f}  bias={r['bias_sq']:.4f}  var={r['variance']:.4f}")
```

模型追逐各自的帮助样本中的噪音,方差占主导,alpha 大时,惩罚很强,模型实际上成为近似常数函数,偏差占主导,最优的alpha 位于两极端之间.

这与变化多项次数得到的是相同的U形曲线,但控制量从分离变化为连续.

## 实际应用 (使用它)

提供 提供`learning_curve`和 `validation_curve`没有必要编写自助样本循环,即可自动进行这些诊断.

### 验证曲线:遍历模型复杂度(验证曲线:扫描模型复杂性)

```python
from sklearn.model_selection import validation_curve
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import Ridge

degrees = list(range(1, 16))
train_scores_all = []
val_scores_all = []

for d in degrees:
    pipe = make_pipeline(PolynomialFeatures(d), Ridge(alpha=0.01))
    train_scores, val_scores = validation_curve(
        pipe, X, y, param_name="polynomialfeatures__degree",
        param_range=[d], cv=5, scoring="neg_mean_squared_error"
    )
    train_scores_all.append(-train_scores.mean())
    val_scores_all.append(-val_scores.mean())
```

这直接给出差距方差权衡曲线.

### 学习曲线:遍历训练集大小(学习曲线:扫练训练集尺寸)

```python
from sklearn.model_selection import learning_curve

pipe = make_pipeline(PolynomialFeatures(5), Ridge(alpha=0.01))
train_sizes, train_scores, val_scores = learning_curve(
    pipe, X, y, train_sizes=np.linspace(0.1, 1.0, 10),
    cv=5, scoring="neg_mean_squared_error"
)
train_mse = -train_scores.mean(axis=1)
val_mse = -val_scores.mean(axis=1)
```

绘制`train_mse`,我知道.`val_mse`随着`train_sizes`变化的曲线,其形状揭示模型状况――

### 结合正则化遍历的交叉验证 (经验证与规范化扫描)

```python
from sklearn.model_selection import cross_val_score

alphas = [0.001, 0.01, 0.1, 1.0, 10.0, 100.0]
for alpha in alphas:
    pipe = make_pipeline(PolynomialFeatures(10), Ridge(alpha=alpha))
    scores = cross_val_score(pipe, X, y, cv=5, scoring="neg_mean_squared_error")
    print(f"alpha={alpha:>7.3f}  MSE={-scores.mean():.4f} +/- {scores.std():.4f}")
```

这种固定模型复杂性,遍历正则化强度.你会看到相同的偏差方差权衡:alpha 低意味着方差高,alpha 高意味着偏差高.

### 综合应用:完整诊断工作流(把它放在一起:一个完整的诊断工作流程)

实践中,按顺序运行这些诊断:

1. 训练模型,计算训练错误和测试错误――
2. 两者都高:存在偏差问题,跳到第4步.
3. 训练低、测试高:存在方差问题――生成学习曲线,判断更多数据是否有用;若无用,就正则化――
4. 穿过主要复杂性参数生成验证曲线,找到最佳平衡点.
5. 在该点生成学习曲线. 如果差距仍然很大,需要更多数据或正则化.
6. 使用 `cross_val_score`尝试不同阿尔法 的Ridge/Lasso,选择交叉验证误差最低的阿尔法──

对于大多数表格数据集,这需要10~15分钟计算,但可以省下几个小时的猜测.

## 交付成果(发送它)

本课产出:`outputs/prompt-model-diagnostics.md`

## 练习(练习)

1. 用`noise_std=0`运行分解.不可约误差项会怎样变化?最佳复杂度会变吗?

2. 训练集将从30增加到300多次.

3. 在实验中加入L2 正则化 (回归) 〔固定高次多项式 (回归) 〕15 次,将 lambda从0遍历到100,绘制$\text{bias}^2$和变异与变化的曲线.

4. 将真实函数从多项式改为`sin(x)`偏差 方差分解如何变化?是否仍然存在明确的最佳次数?

5. 实现简单的自助聚合包装器:在自助样本上训练10个模型并平均预测,展示它如何减少方差而不是大幅增加偏差.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 偏差（Bias） | “模型太简单” | 错误假设产生的系统性误差，即模型平均预测与真值之差。 |
| 方差（Variance） | “模型过拟合” | 对训练数据敏感而产生的误差，即不同训练集之间预测的变化程度。 |
| 不可约误差（Irreducible Error） | “数据中的噪声” | 真实数据生成过程的随机性所带来的误差，任何模型都无法消除。 |
| 欠拟合（Underfitting） | “学得不够” | 模型偏差高，甚至在训练数据上也错过真实模式。 |
| 过拟合（Overfitting） | “记住数据” | 模型方差高，拟合训练数据中不能泛化的噪声。 |
| 正则化（Regularization） | “约束模型” | 加入惩罚降低模型复杂度，用增加偏差换取降低方差。 |
| 双下降（Double Descent） | “更多参数可能有用” | 模型容量远超插值阈值后，测试误差再次下降。 |
| 模型复杂度（Model Complexity） | “模型有多灵活” | 模型拟合任意模式的容量，由架构、特征或正则化控制。 |

## 延伸阅读(进一步阅读)

- [Hastie、Tibshirani、Friedman：统计学习基础（Elements of Statistical Learning）第 7 章](https://hastie.su.domains/ElemStatLearn/)权力论述
- [Belkin 等：调和现代机器学习实践与偏差–方差权衡（Reconciling modern machine learning practice and the bias-variance trade-off，2019）](https://arxiv.org/abs/1812.11118)两下降论文
- [Nakkiran 等：深度双下降（Deep Double Descent，2019）](https://arxiv.org/abs/1912.02292)轮次维度及样本维度双下降
- [Scott Fortmann-Roe：理解偏差–方差权衡（Understanding the Bias-Variance Tradeoff）](http://scott.fortmann-roe.com/docs/BiasVariance.html)清晰的可视化解释
