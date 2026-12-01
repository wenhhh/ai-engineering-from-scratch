# 随机过程 (Stochastic Process)

> 有结构性随机性:随机游走,马尔可夫链与扩散模型背后的数学.

**Type:** Learn
**Language:**字符串
**Prerequisites:** 第 1 阶段，第 06–07 课（概率、贝叶斯）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 模拟一维和二维随机游走,验证位移按 $\sqrt{n}$缩放
- 构建马尔可夫链模拟器,通过特征分解计算平稳分布
- 实现大都会-哈斯廷斯 MCMC 和朗之万动力学,从目标分布采样
- 将前向扩散过程与布朗运动联系起来,解释反向过程如何生成数据

## 问题背景问题

许多人工智能系统包含随时间演变的随机性. 它不是静态随机性,而是有结构性,按顺序发展的随机性,每个步骤都取决于此前发生的事物.

语言模型逐个生成词元(Token),每个词元都依赖先前上下文──模型输出概率分布,从中采样,然后继续──这是随机过程(Stochastic Process)──

扩散模型 (Difusion Model) 逐步给图像增加噪音,直到它变成纯噪音;随后反转过程,逐步去噪音,直到出现新的图像.

强化学习 (强化学习) 智能体 (智能体) 在环境中采取行动,每个动作以一定概率向新状态.

马尔科夫链蒙特卡洛 (马尔科夫链蒙特卡洛,MCMC) 作为贝叶斯推断的支柱,它构成了一个马尔科夫链,使其平稳分布等于你想采用的后验分布.

这些方法基于四个基本思想:
1. 随机游走,最简单的随机过程
2. 马尔科夫链,使用转移矩阵组织的随机性
3. 的动力学,带噪音的梯度下降
4. 城市-哈斯廷斯,从任意分布采样

## 核心概念 (概念)

### 随机游走(随机散步)

从位置 0 出发,每一步抛出一个公平硬币──正面向右移 +1,反面向左移 -1──

经过$n$步,位置是$n$个随机$\pm 1$值之和──期望位置为0,因为游行无偏差;但到原点的期望距离按$\sqrt{n}$增长.

这与直觉相反. 游行公平,两方向都没有漂移,但随着时间的推移,它会从起点越来越远.$n$步后的标准差为$\sqrt{n}$,我知道.

```
第 0 步：位置 = 0
第 1 步：位置 = +1 或 -1
第 2 步：位置 = +2, 0, 或 -2
...
第 100 步：距原点的期望距离 ~ 10 (sqrt(100))
第 10000 步：距原点的期望距离 ~ 100 (sqrt(10000))
```

**在二维中，**游走以相同的概率上下左右移动.$\sqrt{n}$缩放,轨迹形成类似分形图案.

**为什么是 $\sqrt{n}$？**每一步都以相同的概率得到 +1 或 -1 .$n$步后,位置$S_n = X_1 + X_2 + \cdots + X_n$它们中的每一个$X_i$为$\pm 1$△每一步差为1,而每一步独立,因此$\mathop{\mathrm{Var}}(S_n) = n$标准差 = $\sqrt{n}$根据中心极限理,$S_n / \sqrt{n}$收到标准正态分布

这种$\sqrt{n}$缩放放在机器学习中无处不在──SGD 噪音按1/sqrt(批量_尺寸) 缩放,嵌入维度按 $\sqrt{d}$缩放――平方根是独立随机量相加的标志.

**与布朗运动的联系。**让随时游走步长为$1/\sqrt{n}$走每一小时$n$步$n$趋向无穷时,游走收收到布朗运动(布朗运动)$B(t)$连续时间过程$B(t)$服从平均值为 0 方差为$t$正确的分布.

布朗运动是扩散的数学基础,用来描述流体中的粒子随机动,股价波动以及关键的扩散模型噪音过程.

**赌徒破产问题（Gambler's Ruin）。**随时从位置走走$k$开始,在 0 和 $N$处设吸收边界――先到$N$没有0的概率是多少?$P(\text{reach } N) = k/N$这个结果简单而优雅,与(Martingale) 理论相联系:公平随机游走是一种,未来期望值等于当前值.

### 马尔可夫链(马尔科夫链)

马尔科夫链是按固定概率在状态之间转移的系统.关键性是:下一个状态只依赖于当前状态,不依赖于历史.

```math
P(X_{t+1} = j \mid X_t = i, X_{t-1} = \ldots) = P(X_{t+1} = j \mid X_t = i)
```

这就是马尔可夫性质. 这意味着可以使用转移矩阵.$P$描述整个动态过程:

```math
P[i][j] = \text{probability of going from state } i \text{ to state } j
```

$P$系统总体必须转移到某个状态.

**示例：天气。**

```
状态： 晴天 (0), 雨天 (1), 多云 (2)

P = [[0.7, 0.1, 0.2],    (若为晴天： 70% 晴天, 10% 雨天, 20% 多云)
     [0.3, 0.4, 0.3],    (若为雨天： 30% 晴天, 40% 雨天, 30% 多云)
     [0.4, 0.2, 0.4]]    (若为多云： 40% 晴天, 20% 雨天, 40% 多云)
```

从任意状态出发,经过许多转移,状态分布收到平稳分布 (Stationary Distribution)$\pi$满足$\pi P = \pi$,这是一个.$P$对应特征值1的左特征向量.

对于天气链,平稳分布为 [0.55,0.18,0.27]──长期来看,无论初始状态如何,55%的时间都是晴天──

```mermaid
graph LR
    S["晴天"] -->|0.7| S
    S -->|0.1| R["雨天"]
    S -->|0.2| C["多云"]
    R -->|0.3| S
    R -->|0.4| R
    R -->|0.3| C
    C -->|0.4| S
    C -->|0.2| R
    C -->|0.4| C
```

**计算平稳分布。**有两种方法:

1. **幂法（Power Method）：**将任意初始分布反复乘以$P$后代会得到足够的东西.
2. **特征值法（Eigenvalue Method）：**寻找$P$对应特征值1的左特征向量,也就是$P^T$对应特征值1的特征向量.

两种方法都要求该链满足收费条件.

**收敛条件。**满足以下条件时,马尔可夫链得到了唯一平稳分布:
- **不可约（Irreducible）：**每个状态都能从其他任意状态到达
- **非周期（Aperiodic）：**链不会有固定周期循环

机器学习中遇到的大多数链满足这两个条件.

**吸收态（Absorbing State）。**如果进入某种状态后永远不会离开,即$P[i][i] = 1$吸收链描述了终止状态的过程,例如游戏结束,客户流失,或词序列到文本结束词.

**混合时间（Mixing Time）。**链需要多少步才能接近平稳分布? 形式化地说,就是与平稳分布的总变化差距降至某个值以下的步数量.$P$谱间隙(光谱差距,1 减去除特征值1 之外最大特征值模) 控制混合时间,间隙越大,混合越快――

### 与语言模型的联系(与语言模型的连接)

语言模型的词元生成近似为马尔可夫过程――给定当前上下文,模型输出下一词元的分布――温度 (温度) 控制分布的尖程度:

```math
P(\text{token}_i) = \frac{\exp(\text{logit}_i / \text{temperature})}{\sum_j \exp(\text{logit}_j / \text{temperature})}
```

- 温度 = 1.0:标准分布
- 温度 < 1.0:更尖,更确定
- 温度 > 1.0:更平坦,更随机
- 温度$\to 0$,即贪心选择

截止率最高的概率$k$个词元──顶点核采样,核样本) 截断为累计概率超过 $p$两者都修改了马尔可夫转移概率.

### 布朗运动 (布朗运动)

布朗运动是随机游走的连续时间极限.$B(t)$有三个特征:
1. $B(0) = 0$
2. $B(t) - B(s)$服从平均值为 0 方差为$t - s$正态分布,其中$t > s$
3. 不重叠区间的增量相互独立

布朗运动连续,但处处不可微,在每个尺度上都存在动――其平面轨迹的分形维数为2――

离散模拟中,通过下式近似布朗运动:

```math
B(t + dt) = B(t) + \sqrt{dt} \, z, \quad \text{where } z \sim \mathcal{N}(0, 1)
```

$\sqrt{dt}$缩放非常重要,来源于将中心极限理应用于随机游走.

### 朗之万动力学(兰杰文动力学)

梯度下降寻找函数最小值──朗之万动力学(Langevin Dynamics)寻找与 $\exp(-U(x)/T)$成正比的概率分布,其中$U$是能量函数,$T$是温度.

```math
x_{t+1} = x_t - dt \, \nabla U(x_t) + \sqrt{2 T \, dt} \, z_t
```

粒子受到两种影响:
1. **梯度力**($-dt \cdot \nabla U$): 像梯度下降一样推向低能量区域
2. **随机力**($\sqrt{2T dt} \cdot z$):随机推进,用于探索

温度$T = 0$时,这就是纯梯度下降时.高温时,它接近随机游走时.温度合适时,粒子探索能量地形,并在低能量区域停留更久.

**与扩散模型的联系。**扩散模型的前向过程为:

```math
x_t = \sqrt{\alpha_t} \, x_{t-1} + \sqrt{1 - \alpha_t} \cdot \text{noise}
```

通过数据和噪音的混合,$x_T$变为纯高的噪音.

反向过程从噪音回到数据,也是一条可行的链,但其转移概率由神经网络学习.

```mermaid
graph LR
    subgraph "前向过程（加噪）"
        X0["x_0（数据）"] -->|"+ 噪声"| X1["x_1"]
        X1 -->|"+ 噪声"| X2["x_2"]
        X2 -->|"..."| XT["x_T（纯噪声）"]
    end
    subgraph "反向过程（去噪）"
        XT2["x_T（噪声）"] -->|"神经网络"| XR2["x_{T-1}"]
        XR2 -->|"神经网络"| XR1["x_{T-2}"]
        XR1 -->|"..."| XR0["x_0（生成数据）"]
    end
```

### 马尔可夫链蒙特卡洛 (MCMC:马尔可夫链蒙特卡洛)

有时你需要从分发.$p(x)$模样,它可以求值,允许差一个常数因子,但不能直接采用.贝叶斯后验就是典型的例子:你知道似然与先验的乘积,但归结常数难以计算.

**Metropolis-Hastings**构造一条平稳分布为$p(x)$马尔科夫链:

1. 从某个位置$x$开始
2. 从提议分布 (提议分布)$Q(x' \mid x)$提出新位置$x'$
3. 计算接受比:$a = p(x') Q(x \mid x') / (p(x) Q(x' \mid x))$
4. 以 $\min(1, a)$概率接受$x'$否则留在$x$
5. 重复 其他

如果$Q$对于称号,例如$Q(x' \mid x) = Q(x \mid x') = \mathcal{N}(x, \sigma^2){}$接受可简化为$a = p(x') / p(x)$只有概率比,归结常数会抵消.

在温和条件下,该链保证收到$p(x)$,但提议步长太小会近似随机游走,太大会频繁拒绝,均可能导致收费缓慢.

**为什么有效。**接受比确保细致平衡(详细平衡):位于$x$没有移到$x'$概率等于位于$x'$没有移到$x$概率――细致平衡意味着$p(x)$通过足够多的步骤,样本就来自$p(x)$,我知道.

**实践注意事项：**
- **预热（Burn-in）：**丢弃前$N$个样本,链从起点到平稳分布需要时间.
- **抽稀（Thinning）：**每个$k$个样本保留一个,然后下降自相关.
- **多链（Multiple Chains）：**从不同起点运行多条链. 如果收到相同的分布,就得到收到证据.
- **接受率（Acceptance Rate）：**对于$d$维高斯提议,最佳接受率约为23%.

### 智能化中的随机过程

| 过程 | AI 应用 |
|---------|---------------|
| 随机游走 | RL 探索、Node2Vec 嵌入 |
| 马尔可夫链 | 文本生成、MCMC 采样 |
| 布朗运动 | 扩散模型的前向过程 |
| 朗之万动力学 | 基于得分的生成模型、SGLD |
| 马尔可夫决策过程 | 强化学习 |
| Metropolis-Hastings | 贝叶斯推断、后验采样 |

```figure
random-walk-diffusion
```

## 动手实现(建立它)

### 第1步:随机游走模拟器(第一步:随机走动模拟器)

```python
import numpy as np

def random_walk_1d(n_steps, seed=None):
    rng = np.random.RandomState(seed)
    steps = rng.choice([-1, 1], size=n_steps)
    positions = np.concatenate([[0], np.cumsum(steps)])
    return positions


def random_walk_2d(n_steps, seed=None):
    rng = np.random.RandomState(seed)
    directions = rng.choice(4, size=n_steps)
    dx = np.zeros(n_steps)
    dy = np.zeros(n_steps)
    dx[directions == 0] = 1   # right
    dx[directions == 1] = -1  # left
    dy[directions == 2] = 1   # up
    dy[directions == 3] = -1  # down
    x = np.concatenate([[0], np.cumsum(dx)])
    y = np.concatenate([[0], np.cumsum(dy)])
    return x, y
```

存储积累和运行,每个步骤是 +1 或 -1,$n$步后位置是这些步的总和.$n$线性增长,因此标准差异$\sqrt{n}$增长.

### 第2步:马尔可夫链 (马尔可夫链)

```python
class MarkovChain:
    def __init__(self, transition_matrix, state_names=None):
        self.P = np.array(transition_matrix, dtype=float)
        self.n_states = len(self.P)
        self.state_names = state_names or [str(i) for i in range(self.n_states)]

    def step(self, current_state, rng=None):
        if rng is None:
            rng = np.random.RandomState()
        probs = self.P[current_state]
        return rng.choice(self.n_states, p=probs)

    def simulate(self, start_state, n_steps, seed=None):
        rng = np.random.RandomState(seed)
        states = [start_state]
        current = start_state
        for _ in range(n_steps):
            current = self.step(current, rng)
            states.append(current)
        return states

    def stationary_distribution(self):
        eigenvalues, eigenvectors = np.linalg.eig(self.P.T)
        idx = np.argmin(np.abs(eigenvalues - 1.0))
        stationary = np.real(eigenvectors[:, idx])
        stationary = stationary / stationary.sum()
        return np.abs(stationary)
```

稳分布是$P$对应特征值1的左特征向量――通过计算$P^T$转移左特征向量转换右特征向量.

### 第3步:朗之万动力学(步骤3:兰杰文动力学)

```python
def langevin_dynamics(grad_U, x0, dt, temperature, n_steps, seed=None):
    rng = np.random.RandomState(seed)
    x = np.array(x0, dtype=float)
    trajectory = [x.copy()]
    for _ in range(n_steps):
        noise = rng.randn(*x.shape)
        x = x - dt * grad_U(x) + np.sqrt(2 * temperature * dt) * noise
        trajectory.append(x.copy())
    return np.array(trajectory)
```

梯度将 $x$推向低能量区域,噪音防止它被困.$\exp(-U(x)/\text{temperature})$现在,我还在做.

### 第4步:大都会-哈斯廷斯 (步骤4)

```python
def metropolis_hastings(target_log_prob, proposal_std, x0, n_samples, seed=None):
    rng = np.random.RandomState(seed)
    x = np.array(x0, dtype=float)
    samples = [x.copy()]
    accepted = 0
    for _ in range(n_samples - 1):
        x_proposed = x + rng.randn(*x.shape) * proposal_std
        log_ratio = target_log_prob(x_proposed) - target_log_prob(x)
        if np.log(rng.rand()) < log_ratio:
            x = x_proposed
            accepted += 1
        samples.append(x.copy())
    acceptance_rate = accepted / (n_samples - 1)
    return np.array(samples), acceptance_rate
```

算法提出了新的点,检查其概率是否更高,或者与成正比的概率相比是否接受它,然后重复――为了好混合,接受率应在2350%左右――

## 实际应用 (使用它)

实践中会使用成熟库实现这些算法,但对调试和调调的理解机制很重要.

```python
import numpy as np

rng = np.random.RandomState(42)
walk = np.cumsum(rng.choice([-1, 1], size=10000))
print(f"Final position: {walk[-1]}")
print(f"Expected distance: {np.sqrt(10000):.1f}")
print(f"Actual distance: {abs(walk[-1])}")
```

### 使用 numpy 处理转移矩阵 (转移矩阵的 numpy)

```python
import numpy as np

P = np.array([[0.7, 0.1, 0.2],
              [0.3, 0.4, 0.3],
              [0.4, 0.2, 0.4]])

distribution = np.array([1.0, 0.0, 0.0])
for _ in range(100):
    distribution = distribution @ P

print(f"Stationary distribution: {np.round(distribution, 4)}")
```

将初始分布反复乘以$P$,无论从哪里开始,都会得到平稳分布.

### 与实际框架的联系(与实际框架的联系)

- **PyTorch 扩散：**拥抱着脸`diffusers`中中 `DDPMScheduler`实现前向和反向马尔科夫链
- **NumPyro / PyMC：**通过MCMC 进行贝叶斯推断,其中无折返采样器
- **Gymnasium（RL）：**环境的步骤 函数定义马尔可夫决策过程

### 验证马尔可夫链收(验证马尔科夫链的融合)

```python
import numpy as np

P = np.array([[0.9, 0.1], [0.3, 0.7]])

eigenvalues = np.linalg.eigvals(P)
spectral_gap = 1 - sorted(np.abs(eigenvalues))[-2]
print(f"Eigenvalues: {eigenvalues}")
print(f"Spectral gap: {spectral_gap:.4f}")
print(f"Approximate mixing time: {1/spectral_gap:.1f} steps")
```

谱间隙告诉你链忘初始状态有多快――间隙为0.2意思大约5步混合,间隙为0.01意思大约100步――运行长模拟前一定检查,混合缓慢的链会浪费算力――

## 交付成果(发送它)

本课产出:
- `outputs/prompt-stochastic-process-advisor.md`帮助判断给定问题适用哪种随机过程框架的提示词(Prompt)

## 关联知识(连接)

| 概念 | 出现场景 |
|---------|------------------|
| 随机游走 | Node2Vec 图嵌入、RL 探索 |
| 马尔可夫链 | 大语言模型（Large Language Model，LLM）词元生成、MCMC 采样 |
| 布朗运动 | DDPM 前向扩散、基于随机微分方程（Stochastic Differential Equation，SDE）的模型 |
| 朗之万动力学 | 基于得分的生成模型、随机梯度朗之万动力学（SGLD） |
| 平稳分布 | MCMC 收敛目标、PageRank |
| Metropolis-Hastings | 贝叶斯后验采样、模拟退火 |
| 温度 | LLM 采样、RL 中的玻尔兹曼探索、模拟退火 |
| 混合时间 | MCMC 收敛速度、谱间隙分析 |
| 吸收态 | 序列结束词元、RL 终止状态 |
| 细致平衡 | MCMC 采样器正确性保证 |

扩散模型值得特别关注――去噪声扩散概率模型 (DDPM,Ho等,2020) 定义一条前向马尔可夫链:

```math
q(x_t \mid x_{t-1}) = \mathcal{N}\left(x_t; \sqrt{1-\beta_t} \, x_{t-1}, \beta_t I\right)
```

其中$\beta_t$为噪音调度.$T$步后,$x_T$接近服从$\mathcal{N}(0, I)$△反向过程由预测噪音的神经网络参数化:

```math
p_\theta(x_{t-1} \mid x_t) = \mathcal{N}\left(x_{t-1}; \mu_\theta(x_t, t), \sigma_t^2 I\right)
```

每一步的生成都是学习的马尔可夫链的一个步骤.

随机梯度朗之万动力学(Stochastic Gradient Langevin Dynamics,SGLD) 将小批量梯度下降与朗之万噪声结合――不计算完整梯度,而使用随机估计并添加校准的噪声――随着学习率的下降,SGLD从优化转型到采样,无需额外成本就能获得近似贝叶斯后样本――这是从神经网络中获取不确定性估计的最简单方法之一――

通过这些联系的关键洞见是:随机过程不仅仅是理论工具,也是现代人工智能系统内部的计算机制.

## 练习(练习)

1. **模拟 1000 次、每次 10000 步的随机游走。**绘制最终位置分布,验证它接近为平均值 0 标准差$\sqrt{10000} = 100$它们的高分布.

2. **使用马尔可夫链构建文本生成器。**在小语料上训练,对每个词统计到下一个词的转移次数,构建转移矩阵――通过从链采样生成新句子――

3. **使用 Metropolis-Hastings 实现模拟退火（Simulated Annealing）。**从高温开始,几乎接受所有提议,再逐渐降温,只接受改进.

4. **比较不同温度的朗之万动力学。**从双势$U(x) = (x^2 - 1)^2$采样――低温时的样本聚集在一个势,高温时分布在两个势――找出链开始在两个势之间混合的临床温度――

5. **实现前向扩散过程。**从一维信号,例如正弦波开始,使用线性噪音调节,在100步内逐渐增加噪音.

### 提示(提示)

**练习 1。**用1000种调用`random_walk_1d(10000, seed=i)`并保留每次的最终位置.检查平均值是否接近0,标准差是否接近100,以及约68%的最终位置是否落在100到100之间.

**练习 2。**统计每行相邻词的出现次数,然后将每行除为该行的总次数,使每行和为1――将矩阵传递给`MarkovChain(transition_matrix, state_names)`并调用`simulate`查看你输出的每一个相邻词是否也出现在语料库中.

**练习 3。**以概率$\exp(-\Delta / T)$接受更差的点,并每一步后将$T$乘以一个因子 (如 0.99) 测试在已知最小值函数上,并将结果与精细网格搜索对比.

**练习 4。**梯度为$4x(x^2 - 1)$为了让我们能够得到它,`langevin_dynamics(grad_U, x0, dt, temperature, n_steps)`位 位于$x = 0$处的位高度为1,因此统计温度从0.05到1小时.$x$变化时间的符号,寻找计数开始迅速升温.

**练习 5。**调用`diffusion_forward(signal, 100)`现在,我会做最后一步.$\bar{\alpha}$计算为$(1 - \beta_t)$乘积的如果$\bar{\alpha}$远离0,说明信号还不是纯噪音,所以请提高`beta_end`首先用真实的噪音测试你的去噪机:此时$(x_t - \sqrt{1 - \bar{\alpha}_t} \epsilon)/\sqrt{\bar{\alpha}_t}$必须精确恢复原始信号.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 随机游走（Random Walk） | “抛硬币式移动” | 每步位置按随机增量变化的过程 |
| 马尔可夫性质（Markov Property） | “无记忆” | 未来只依赖当前状态，不依赖历史 |
| 转移矩阵（Transition Matrix） | “概率表” | $P[i][j]$ = 从状态 $i$ 转移到状态 $j$ 的概率 |
| 平稳分布（Stationary Distribution） | “长期平均” | 满足 $\pi P = \pi$ 的分布 $\pi$，即链的平衡状态 |
| 布朗运动（Brownian Motion） | “随机抖动” | 随机游走的连续时间极限，$B(t) \sim \mathcal{N}(0, t)$ |
| 朗之万动力学（Langevin Dynamics） | “带噪声的梯度下降” | 结合确定性梯度与随机扰动的更新规则 |
| 马尔可夫链蒙特卡洛（MCMC） | “走向目标” | 构造平稳分布等于目标分布的马尔可夫链 |
| Metropolis-Hastings | “提议并接受/拒绝” | 通过接受比确保收敛的 MCMC 算法 |
| 温度（Temperature） | “随机性旋钮” | 控制探索与利用权衡的参数 |
| 扩散过程（Diffusion Process） | “加噪再去噪” | 前向逐渐添加噪声，反向逐渐移除噪声，从而生成数据 |

## 延伸阅读(进一步阅读)

- **Ho、Jain、Abbeel（2020）**去噪声扩散概率模型(断扩散概率模型) ――开启扩散模型变革的DDPM论文,清晰推导前向与反向马尔可夫链――
- **Song 与 Ermon（2019）**通过估计数据分布梯度进行生成建模 通过估计数据分布的梯度进行生成模型 通过使用基于得分的方法
- **Roberts 与 Rosenthal（2004）**一般状态空间马尔可夫链与MCMC 算法(一般状态空间马尔科夫链和MCMC算法) 解释MCMC 何时以及为何有效的理论
- **Norris（1997）**马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫链马尔可夫
- **Welling 与 Teh（2011）**通过随机梯度朗之万动力学进行贝叶斯学习  通过斯托卡斯式渐进式朗文动力学进行贝叶斯学习  结合 SGD 与朗之万动力学,实现可扩展贝叶斯推断
