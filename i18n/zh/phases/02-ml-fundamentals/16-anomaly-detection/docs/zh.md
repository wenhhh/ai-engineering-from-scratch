# 异常检测(异常检测)

> 正常简单地定义,异常就是不符合正常模式的东西.

**Type:** Build
**Language:**字符串
**Prerequisites:** 第 2 阶段，第 01–09 课
**Time:** 约 75 分钟

## 学习目标 (学习目标)

- 从零实现Z 分数(Z-Score)、四分位距离(IQR) 和孤立森林(孤立森林)异常检测方法
- 区分点异常、上下文异常和集体异常,为每类选择适当检测方法
- 解释为什么异常检测界限是建立正常数据,而不是对异常分类
- 对于无监督异常检查与监督分类的比较,评估新型异常覆盖范围与精确率之间的权衡

## 问题问题问题

一张信用卡下午2点在纽约使用,2点05分又在东京使用;工厂传感器正常范围为80120度,但读到150度;服务器每天平均每秒发送200个请求,但突然达到每秒50,000个.

发现这些都是非常重要的:欺诈造成数十亿美元的损失,设备故障导致停机,网络入侵导致数据损失.

挑战在于,你很少拥有标签的异常样本.欺诈占交易的0.1%,设备一年只故障几次.

异常检测将问题反过来:不学习什么是异常,而是学习什么是正常的.

## 核心概念 (概念)

### 异常类型 (异常类型)

异常不一样:

- **点异常（Point Anomalies）。**无论上下文如何,单个数据点都不寻常.例如温度读数500度,或者平时只花50美元的账户发生50,000美元交易.
- **上下文异常（Contextual Anomalies）。**在特定下文中不寻常的数据点――例如,夏天正常、冬天异常的90度;价值相同,上下文不同――
- **集体异常（Collective Anomalies）。**作为一个不寻常的数据序列,即使每个点单看可能正常,5次登录失败正常,连续50次则是暴力破解攻击.

大多数方法检测点异常――上下文异常需要时间或位置特征,集体异常需要理解序列的方法――

```mermaid
flowchart TD
    A[异常类型] --> B[点异常]
    A --> C[上下文异常]
    A --> D[集体异常]

    B --> B1["单个异常值<br/>温度：500°F"]
    C --> C1["在上下文中异常<br/>1 月出现 90°F"]
    D --> D1["异常序列<br/>50 次登录失败"]

    style B fill:#fdd,stroke:#333
    style C fill:#ffd,stroke:#333
    style D fill:#fdf,stroke:#333
```

### 无监督问题界定 (无监督问题界定)

标准分类有两个类别的标签,异常检测通常面临三种情况之一:

1. **完全无监督（Fully Unsupervised）。**完全没有标签. 在所有数据上, 适合检测器,寄希望于异常足够少,不至于污染正常模型.
2. **半监督（Semi-Supervised）。**只有一个包含正常数据的干净数据集. 适合其它数据,
3. **弱监督（Weakly Supervised）。**没有监督训练,再在标签集中衡量精确率和召回率.

关键认识是:异常检测与分类根本不同.

### 监督与无监督的权衡 (监督与未监督:交易)

如果确实有标签异常,应该用于训练,即监督分类,还是仅用于评估,即无监督检查?

**监督方式，将其视为分类：**
- 捕捉以前见过的确切异常类型
- 对已知异常类型的精度更高
- 完全失去了新型异常
- 新异常类型出现时需要重新训练
- 需要足够的异常样本,但通常样本太少

**无监督方式，建模正常并标记偏离：**
- 捕捉任何偏离正常的情况,包括新型异常
- 不要求带标签异常
- 误报率更高,因为不寻常不一定有害
- 对于分布变化更为重要

实践中,最好的系统结合两者:无监督检测广泛覆盖,监督模型处理已知高优先级异常类型,不确定情况交给人工复核――

### 分数方法 (分数方法)

最简单的方法:计算每个特征的平均值和标准差,偏离平均值将超过$k$个标准差的点标记为异常.

```text
z_score = (x - mean) / std
若 |z_score| > threshold，则为异常
```

默认值为3.0――高斯分布中99.7%的正常数据在3个标准差别内.

**优点：**简单,快速,可解释,例如,该值偏离正常水平4.5 标准差.

**缺点：**假设数据服从正确分布. 对于训练数据中的离群点敏感,因为离群点的移动平均值并增加了标准差异,使其更难被检测.

**适用情况：**数据近似钟形单个特征监控,例如服务器响应时间,制造公差,基线稳定传感器读数.

**失效情况：**多数据,如基准温度不同两个办公地点;偏斜数据,如1000美元罕见但不异常的交易金额;训练集包含离群点的数据.

### 四分位距离方法 (IQR方法)

比 Z 分数更鲁棒,使用四分位距离 (中隔区间) 而不是平均值和标准差.

```
Q1 = 第 25 百分位数
Q3 = 第 75 百分位数
IQR = Q3 - Q1
lower_bound = Q1 - factor * IQR
upper_bound = Q3 + factor * IQR
异常条件：x < lower_bound or x > upper_bound
```

默认系数为1.5──

**优点：**对于离群点,百分位数不受极端值的影响;适用于偏斜分布,不假设正态性.

**缺点：**仅适用于单变量,对各特征独立应用. 无法发现只有共同考虑特征时才是异常的点:一个点在每个特征上分别正常,但可能在联合空间中异常.

**实践说明：**根据测试器的使用率,测试器的使用率将会更低,标记更少,误报更少.

### 孤立森林 (孤立森林)

关键认识是:异常稀少且不同. 当随时分类数据时,异常更容易被分离,需要更少随时分开才能与其他数据分开.

```mermaid
flowchart TD
    A[所有数据点] --> B{随机特征 + 随机分裂}
    B --> C[左分区]
    B --> D[右分区]
    C --> E{随机特征 + 随机分裂}
    E --> F[正常点：位于树深处]
    E --> G[需要更多分裂……]
    D --> H["异常点：很快被隔离（路径短）"]

    style H fill:#fdd,stroke:#333
    style F fill:#dfd,stroke:#333
```

**工作方式：**
1. 构建多棵随机树,组成孤立森林
2. 每个节点随机选择特征,再在特征中选择最小值和最大值之间随机分值
3. 持续分裂,直到每个点被分离在自己的叶节点
4. 异常在所有树木上的平均路径长度更短

**为何有效：**正常点位于密集区域,需要多次随机分裂才能与邻居分开;异常点位于稀疏区域,一两次随机分裂就足以分开.

异常分数基于所有树的平均路径长度,再按随机二叉搜索树的期望路径长度归结:

```math
\text{score}(x) = 2^{-\text{average\_path\_length}(x) / c(n)}
```

其中`c(n)`是 $n$个样本的期望路径长度──得分接近 1 表示异常,接近 0.5 表示正常,接近 0 表示非常正常,位于密集深处──

**优点：**不假设分布,适用于高维,扩展性好. 每棵树使用子样本,因此相对于样本规模是次线性的.

**缺点：**难以处理密集区域中的异常,即掩盖效应 (罩效应) ,随着分裂效果降低,大量特征无关.

**关键超参数：**
- `n_estimators`树的数量:通常有100棵足够的树.
- `max_samples`树的样本数量: 树的样本数量: 树的样本数量: 树的样本数量: 树的样本数量: 树的样本数量: 树的样本数量: 树的样本数量: 树的样本数量: 树的样本数量: 树的样本数量: 树的样本数量: 树的样本数量: 树的样本数量: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的样本数: 树的数据量: 树的数据量: 树的数量:
- `contamination`预期异常比例――仅用于设置值,不会影响得分本身――

### 局部离群因子 (地方外差因素,LOF)

LOF比较一个点周围的局部密度与邻居周围密度.

**工作方式：**
1. 为每一个点寻找$k$个近邻
2. 计算局部可达密度 (Local Reachability Density),即邻近域有多密集
3. 比较每个点的密度与邻居密度
4. 如果一个点的密度远低于邻居,就是离群点.

**LOF 得分：**
- 接近1.0:密度与邻居相近,正常
- 大于1.0:密度低于邻居,可能异常
- 远大于1.0,例如2.0以上:密度显著较低,很可能异常

局部很关键.设数据集有两个:含1000个点密度和含50个点稀疏.稀疏边缘点从整个局部看来并不异常,它有50个邻居;但如果紧邻点比它更密集,它在局部就异常.LOF可以捕捉到整个方法遗漏的这些细节.

**优点：**检测局部异常,即邻内异常,即使全局不异常的点.

**缺点：**在大数据集中慢,简单实现为$O(n^2)$对$k$选择敏感;在很高维时效果不好,

### 方法比较(比较)

| 方法 | 假设 | 速度 | 处理高维 | 检测局部异常 |
|--------|------------|-------|-------------------|------------------------|
| Z 分数（Z-Score） | 正态分布 | 很快 | 是，逐特征 | 否 |
| 四分位距（IQR） | 无，逐特征 | 很快 | 是，逐特征 | 否 |
| 孤立森林（Isolation Forest） | 无 | 快 | 是 | 部分 |
| 局部离群因子（LOF） | 距离有意义 | 慢 | 较差 | 是 |

### 评估挑战 (评估挑战)

异常检测器比分类器更难评估:

- **极端类别不平衡。**异常占0.1%的时间,对所有点预测正常就有99.9%的准确率,因此准确率是无用的.
- **AUROC 会误导。**严重的不平衡时,即使模型在实际价值下错过了大部分异常,AUROC也可能很好看.
- **更好的指标：**前 k 项精确率(Precision@k,前 $k$个标记项中多少是真异常的),精确率召回率曲线下面积 (AUPRC),以及固定假阳性率下召回率──

```mermaid
flowchart LR
    A[原始数据] --> B[只用正常数据训练]
    B --> C[对所有测试数据评分]
    C --> D[按异常得分排序]
    D --> E[评估排名前 K 的标记项]
    E --> F[前 K 项精确率 / AUPRC]

    style A fill:#f9f,stroke:#333
    style F fill:#9f9,stroke:#333
```

### 异常检测流水线(异常检测管道)

实践中采用以下流程:

1. **收集基线数据。**理想情况下,选择已知没有异常或异常很少的时段.
2. **特征工程。**基本特征加出生态特征,如滚动统计量,时间特征,比率.
3. **训练检测器。**在基线数据上适合,让模型学习正常的样子.
4. **对新数据评分。**每个新观测都得到一个异常的分数.
5. **选择阈值。**确定分分截点――这是业务决策:值越高,误报越少,漏掉异常越多――
6. **告警与调查。**将标记点交给人工复核或自动响应.
7. **收集反馈。**记录标记项是真异常还是错误报道,使用这些数据评估检测器,并持续调整值.

流水线永远不会一劳永逸──数据分布会发生变化,新异常类型会出现,值需要调整──把异常检测视为持续运行的系统,而不是一次性模型──

```figure
f3-anomaly-fence
```

## 动手实现(建立它)

`code/anomaly_detection.py`中代码从零实现Z 分数、IQR 和孤立森林──

### 测量器 (Z 分数检测器)

```python
def zscore_detect(X, threshold=3.0):
    mean = X.mean(axis=0)
    std = X.std(axis=0)
    std[std == 0] = 1.0
    z = np.abs((X - mean) / std)
    return z.max(axis=1) > threshold
```

实现简单和向量化,只要任何特征超过值就标记该点.

### 四分位距检测器 (IQR探测器)

```python
def iqr_detect(X, factor=1.5):
    q1 = np.percentile(X, 25, axis=0)
    q3 = np.percentile(X, 75, axis=0)
    iqr = q3 - q1
    iqr[iqr == 0] = 1.0
    lower = q1 - factor * iqr
    upper = q3 + factor * iqr
    outside = (X < lower) | (X > upper)
    return outside.any(axis=1)
```

### 从零实现孤立森林 (从零开始的孤立森林)

从零实现到单独树的构建,随时分开空间的特征:

```python
def _c_factor(n):
    if n <= 1:
        return 0.0
    if n == 2:
        return 1.0
    return 2.0 * (np.log(n - 1) + 0.5772156649) - 2.0 * (n - 1.0) / n


class IsolationTree:
    def __init__(self, max_depth):
        self.max_depth = max_depth

    def fit(self, X, depth=0):
        n, p = X.shape
        if depth >= self.max_depth or n <= 1:
            self.is_leaf = True
            self.size = n
            return self
        self.is_leaf = False
        self.feature = np.random.randint(p)
        x_min = X[:, self.feature].min()
        x_max = X[:, self.feature].max()
        if x_min == x_max:
            self.is_leaf = True
            self.size = n
            return self
        self.threshold = np.random.uniform(x_min, x_max)
        left_mask = X[:, self.feature] < self.threshold
        self.left = IsolationTree(self.max_depth).fit(X[left_mask], depth + 1)
        self.right = IsolationTree(self.max_depth).fit(X[~left_mask], depth + 1)
        return self

    def path_length(self, x, depth=0):
        if self.is_leaf:
            return depth + _c_factor(self.size)
        if x[self.feature] < self.threshold:
            return self.left.path_length(x, depth + 1)
        return self.right.path_length(x, depth + 1)
```

隔离一个点的路径长度决定异常分数,路径越短越异常.

`IsolationForest`类封装多棵树:

```python
class IsolationForest:
    def __init__(self, n_estimators=100, max_samples=256, seed=42):
        self.n_estimators = n_estimators
        self.max_samples = max_samples
        self.seed = seed
        self.trees = []
        self.n_train = 0

    def fit(self, X):
        self.n_train = X.shape[0]
        rng = np.random.RandomState(self.seed)
        self.trees = []
        sample_size = min(self.max_samples, X.shape[0])
        max_depth = int(np.ceil(np.log2(sample_size)))
        for _ in range(self.n_estimators):
            idx = rng.choice(X.shape[0], size=sample_size, replace=False)
            tree = IsolationTree(max_depth=max_depth)
            tree.fit(X[idx])
            self.trees.append(tree)
        return self

    def anomaly_score(self, X):
        avg_path = np.zeros(X.shape[0])
        for tree in self.trees:
            for i in range(X.shape[0]):
                avg_path[i] += tree.path_length(X[i])
        avg_path /= self.n_estimators
        c = _c_factor(min(self.max_samples, self.n_train))
        return 2.0 ** (-avg_path / c) if c > 0 else np.zeros(X.shape[0])
```

归一化因子`c(n)`现在,我们要做什么?`_c_factor`) 是包含的$n$个元素的二叉搜索树中失败搜索的期望路径长度等于`2 * H(n-1) - 2*(n-1)/n`在其中`H`是调和数 (和数) . 正如原始的孤立森林论文一样,代码使用标准近似.`H(i) ≈ ln(i) + 0.5772`统一化确保不同规模的数据集的分数可比较.

### 演示场景(演示场景)

代码生成多个测试场景:

1. **带离群点的单簇。**,在远离中心处注入异常.
2. **多峰数据。**间点为异常.
3. **高维数据。**检查方法是否能在特征中找到异常

每个演示都使用精确率,召回率,F1 和精确@k 比较所有方法.

## 实际应用 (使用它)

使用零实现而不是零实现:

```python
from sklearn.ensemble import IsolationForest
from sklearn.neighbors import LocalOutlierFactor

iso = IsolationForest(n_estimators=100, contamination=0.05, random_state=42)
iso.fit(X_train)
predictions = iso.predict(X_test)

lof = LocalOutlierFactor(n_neighbors=20, contamination=0.05, novelty=True)
lof.fit(X_train)
predictions = lof.predict(X_test)
```

注意,`contamination`设置预期异常比例――设置正确很重要:太低会漏掉异常,太高会产生错误报道――

`anomaly_detection.py`中代码在相同数据上与零实现相比较.

### 污染比例参数 (染参数)

牛牛中`contamination`决定将连续异常分数转换为二元预测的值,不改变底层分数.

```python
iso_5 = IsolationForest(contamination=0.05)
iso_10 = IsolationForest(contamination=0.10)
```

两者都产生相同的异常分数,但`iso_5`标记前 5%`iso_10`标记前10%──如果不知道真实异常率,通常是这样,将污染设为"自动",直接使用原始分分分──根据假阳性和假阴性成本权衡,自行设定值──

### 单类支持向量机 (单类SVM)

这也是值得了解的无监督异常检测器.

```python
from sklearn.svm import OneClassSVM

oc_svm = OneClassSVM(kernel="rbf", gamma="auto", nu=0.05)
oc_svm.fit(X_train)
predictions = oc_svm.predict(X_test)
```

`nu`参数近似表示异常比例――单类SVM在中小数据集上有效,但无法扩展到很大数据,因为核矩阵呈平方增长――

### 自编码器方法预览(自动编码方法,预览)

自编码器 (自编码器) 是学习压缩和重建数据的神经网络.

第3阶段深度学习会介绍它,但原则相同:建模正常,标记偏离.

### 集成异常检测(组装异常检测)

像第11课的集成方法改善分类,组合多个异常检测器也可以改善检测.

1. 运行多个检测器,如Z 分数,IQR,孤立森林,LOF
2. 将各检测器分数归纳为 [0, 1]
3. 归纳分数求平均
4. 标记平均分数超过值的点

由于不同方法具有不同的失效模式,因此可以减少误报.

较复杂的集成将根据各检测器的估计可靠性加权.

### 生产环境注意事项 (生产考虑)

1. **阈值漂移（Threshold Drift）。**随着数据分布变化,固定值会过时.
2. **告警疲劳（Alert Fatigue）。**报道太多,操作人员就不再关注――先使用较高值,减少报道并提高可靠性,建立信任后再降低――
3. **集成方案。**产品中组合多种检测器,只有多种方法一致认为异常才标记,可显著减少误报.
4. **特征工程。**基本特征很少足够,应加入滚动统计量,比率,距离下一次事件时间和领域特征.
5. **反馈循环（Feedback Loop）。**操作人员调查标记项并确认或排除后,将结果反给系统――逐步积累标签数据,评估并改进检测器――

## 交付成果(发送它)

本课产出:
- `outputs/skill-anomaly-detector.md`选择合适检测器的决策技能
- `code/anomaly_detection.py`零实现Z 分数、IQR、孤立森林,并与结交比较

### 选择值 (选择一个门)

异常分数连续,需要值做出二元决策――这是业务决策,而不是技术决策――

考虑两种场景:
- **欺诈检测。**漏掉欺诈成本高,包括拒绝付款和客户信任损失;误报只需分析员花5分钟调查;;应降低值,捕获更多欺诈,接受更多误报;;
- **设备维护。**误报引发不必停机,成本5万美元;漏掉故障意味着5万美元维修――应设置值平衡两种成本――

两种情况下,最佳值都取决于假阳性与假阴性成本比率.

### 扩展到生产 (扩展到生产)

生产环境中的实时异常检测:

1. **批量训练、在线评分。**定期,例如每天或每周,使用近期正常数据训练模型;每个新观测到达时即时评分.
2. **特征计算必须一致。**如果练习使用30天滚动统计量,为新观测计算特征也需要30天历史,应缓存需要历史.
3. **监控得分分布。**如果中位分数上升,可能是数据变化,也可能是模型过时.
4. **可解释性（Explainability）。**标记异常时时说明原因──Z 分数:特征 X 高于正常水平 4.2 个标准差──孤立森林:此点平均经历了 3.1 次分裂就被隔离,正常点需要 8.5 次──

## 练习(练习)

1. **阈值调优。**以0.5为步骤,从1.0到5.0运行Z分数检测器,绘制各值的精确率和召回率.

2. **多变量异常。**构建二维数据,使每个特征单独看都正常,但组合异常,例如远离主对角线的点.

3. **从零实现 LOF。**使用近邻实现局部离群因子,在同一个数据上与 sklearn的 LocalOutlierFactor比较.$k=10$和 $k=50$没有任何$k$选择如何影响结果?

4. **流式异常检测。**修改Z分数检测器,使其适用于流式环境:新点到达时,使用Welford在线算法更新运行平均值和方差.

5. **真实评估。**选择已知异常数据集,例如 Kaggle 信用卡欺诈数据――使用精度@100、精度@500 和 AUPRC 评估四种方法――哪种最好?为什么?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 异常（Anomaly） | “离群点、不寻常点” | 显著偏离正常数据预期模式的数据点 |
| 点异常（Point Anomaly） | “单个奇怪的值” | 无论上下文如何都不寻常的单个观测 |
| 上下文异常（Contextual Anomaly） | “正常值，错误上下文” | 在时间、地点等给定上下文中不寻常，但在其他上下文可能正常的观测 |
| 孤立森林（Isolation Forest） | “随机分裂找离群点” | 通过比正常点更少的分裂隔离异常的随机树集成 |
| 局部离群因子（Local Outlier Factor） | “与邻居比较密度” | 标记局部密度远低于邻居密度的点的方法 |
| Z 分数（Z-Score） | “离均值多少个标准差” | $(x - \text{mean}) / \text{std}$，以标准差为单位衡量点偏离中心的距离 |
| 四分位距（IQR） | “四分位间距” | $Q3 - Q1$，衡量中间 50% 数据的离散程度，用于鲁棒离群检测 |
| 污染比例（Contamination） | “预期异常比例” | 告诉检测器应将多少比例数据标为异常的超参数 |
| 前 k 项精确率（Precision@k） | “前 k 个标记中多少是真的” | 仅对最可疑的 $k$ 个点计算精确率，适用于不平衡异常检测 |
| 精确率–召回率曲线下面积（AUPRC） | “PR 曲线下的面积” | 汇总所有阈值下精确率与召回率表现的指标，对不平衡数据优于 AUROC |

## 延伸阅读(进一步阅读)

- [Liu 等：孤立森林（Isolation Forest，2008）](https://cs.nju.edu.cn/zhouzh/zhouzh.files/publication/icdm08b.pdf)孤立森林原始论文
- [Breunig 等：LOF：识别基于密度的局部离群点（Identifying Density-Based Local Outliers，2000）](https://dl.acm.org/doi/10.1145/342009.335388)爱的原始论文
- [scikit-learn 离群检测文档（Outlier Detection Docs）](https://scikit-learn.org/stable/modules/outlier_detection.html)了解所有异常检测器概述
- [Chandola 等：异常检测综述（Anomaly Detection: A Survey，2009）](https://dl.acm.org/doi/10.1145/1541880.1541882)异常检测方法的全面综述
- [Goldstein 与 Uchida：无监督异常检测算法的比较评估（A Comparative Evaluation of Unsupervised Anomaly Detection Algorithms，2016）](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0152173)实验比较实验数据集中的10种方法
