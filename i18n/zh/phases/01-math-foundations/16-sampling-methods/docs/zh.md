# 采样方法 (采样方法)

> 采样是AI探索空间的方法.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06-07 课（概率、贝叶斯定理，Probability, Bayes' Theorem）
**Time:** ~120 分钟

## 学习目标 (学习目标)

- 只有使用均随机数,从零实现逆累积分布函数,拒绝采样和重要采样
- 为语言模型词元(Token) 生成构建温度、顶-k 和顶-p(核)采样
- 解释重参数化技巧 (重参数化技巧) 和它为什么使编码器中的反向传播能够通过采样操作
- 运行 都市-哈斯廷斯 马尔可夫链蒙特卡洛(马尔科夫链蒙特卡洛,MCMC),从未归归化的目标分布中采样

## 问题问题问题

语言模型处理完提示词(Prompt),产生一个包含50,000个逻辑值 (Logits) 的向量,词表中的每个词元对应一个――现在它必须选择一个,怎么选择?

如果总选概率最高的词元,每次回答都一样,确定但单调. 如果均随机选择,输出就变成乱码.

采样不仅用于文本生成――强化学习 (Refurcement Learning,RL) 通过采样轨迹估计策略梯度――变分自编码器――变分自编码器――变化自编码器――VAE) 从学习的分布中采样,并让反向传播穿过随机性,从而学习潜在表示――扩散模型――扩散模型―― 扩散模型 (Diffusion Model) 通过采样噪声并代去噪声生成图像――蒙特卡洛方法 (Monte Carlo Method) 估计没有闭式解积分――MCMC 算法探索无法举高维度后验分布――

每种生成式AI系统都是采样系统.采样策略决定出口质量,多样性和可控性.本课程从零构建到各种主要采样方法,从平均随机数量发出,最终掌握驱动现代大语言模型 (大语言模型) 和生成模型的技术.

## 核心概念 (概念)

### 采样为何重要 (为什么采样重要)

在人工智能与机器学习中,采样承担四种基本角色:

**生成（Generation）。**语言模型、扩散模型和生成对抗网络 (GAN) 都通过采样产生输出――采样算法直接控制创造性、连贯性与多样性――温度、顶-k 和核采样是工程师每天调整的参数――

**训练（Training）。**随机梯度下降 (SGD) 采样小批次――随机失活 (Dropout) 采样需要停用神经元――数据增强 (Data Augmentation) 采样随机变化――重要性采样 (Importance Sampling) 对样本重新赋权,以降低强化学习 (PPO、TRPO) 中的梯度方差――

**估计（Estimation）。**机器学习中的许多量没有关闭式解,例如数据分布上的预期损失,能量模型 (基于能源模型) 的配分函数,贝叶斯推断,贝叶斯推断,贝叶斯推理) 的证据.

**探索（Exploration）。**普森采样 (普森采样) 在多臂老虎机问题中平衡探索与利用.

核心挑战是:你只能直接从简单分布中采样.

### 均随机采样(均随机采样)

每种采样方法都从这里开始.$[0, 1)$内的值,其中每个等长子区间都有相同的概率.

```text
U ~ Uniform(0, 1)

P(a <= U <= b) = b - a    for 0 <= a <= b <= 1

性质：
  E[U] = 0.5
  Var(U) = 1/12
```

需要$n$个元素的分离集合中均采样,生成$U$并回来了$\lfloor n U \rfloor$要从连续区间$[a, b]$中采样,计算$a + (b - a) U$,我知道.

关键洞见:单个均随机数所包含的随机性,恰好足以产生任意分布的一个样本.

### 逆累积分布函数法与逆变换采样(反向CDF方法 (反向转换样本))

累积分布函数 (累积分布函数,CDF) 将数值映射为概率:

```text
F(x) = P(X <= x)

性质：
  F 单调不减
  F(-inf) = 0
  F(+inf) = 1
  F 将实数轴映射到 [0, 1]
```

逆 CDF 将概率映射回数值――如果$U \sim \text{Uniform}(0, 1)$现在,$X = F^{-1}(U)$根据目标分布.

```text
算法：
  1. 生成 u ~ Uniform(0, 1)
  2. 返回 F_inverse(u)

原理：
  P(X <= x) = P(F_inverse(U) <= x) = P(U <= F(x)) = F(x)
```

**指数分布示例：**

```text
PDF: f(x) = lambda * exp(-lambda * x),   x >= 0
CDF: F(x) = 1 - exp(-lambda * x)

由 F(x) = u 解出 x：
  u = 1 - exp(-lambda * x)
  exp(-lambda * x) = 1 - u
  x = -ln(1 - u) / lambda

由于 (1 - U) 与 U 具有相同分布：
  x = -ln(u) / lambda
```

能写出$F^{-1}$在闭式表达时,这种方法非常适用.正态分布没有闭式反CDF,因此需要其他方法,如Box-Muller或数值近似.

**离散版本：**通过累加构成CDF,产生$U$查找累计和第一次超过$U$这就是第六课中.`sample_categorical`的工作方式.

### 拒绝采样(拒绝采样)

无法求逆CDF,但能计算目标概率密度函数 (PDF),即使只知道相差于一个常数因子的形式,也可以使用拒绝采样.

```text
目标分布：p(x)（可以求值，可能未归一化）
提议分布：q(x)（可以从中采样）
界：M，使所有 x 都满足 p(x) <= M * q(x)

算法：
  1. 采样 x ~ q(x)
  2. 采样 u ~ Uniform(0, 1)
  3. 如果 u < p(x) / (M * q(x))，接受 x
  4. 否则拒绝，返回第 1 步

接受率 = Z/M，其中 Z 是 p(x) 的积分
                （当 p 已归一化时 Z = 1，因此接受率为 1/M）
```

界 $M$越紧,接受率越高――在低维度 (在低维度) 中,拒绝采样效果很好――在高维度,大部分提议空间的体积被拒绝,接受率指数下降――这就是拒绝采用样度灾难 (在高维度) .

**示例：从截断正态分布中采样。**在截断区间使用均提议分布$M$为区间内正态 PDF 的最大值.

**示例：从半圆中采样。**在外接矩形中均的提议,如果点落在半圆内就接受.$\pi$的:接受率等于面积比$\pi/4$,我知道.

### 重要性采样 (重要性采样)

有时你不需要目标分布$p(x)$实际上,需要估计.$p(x)$下期望,而且手头有另一个分布.$q(x)$现在,我们要做什么?

```text
目标：估计 E_p[f(x)] = integral of f(x) * p(x) dx

改写：
  E_p[f(x)] = integral of f(x) * (p(x)/q(x)) * q(x) dx
            = E_q[f(x) * w(x)]

其中 w(x) = p(x) / q(x) 为重要性权重。

估计量：
  E_p[f(x)] ~ (1/N) * sum(f(x_i) * w(x_i))    where x_i ~ q(x)
```

在强化学习中至关重要. 在近端策略优化中,你使用旧策略.$\pi_{\text{old}}$收集轨迹,但希望优化新策略$\pi_{\text{new}}$重权重为$\pi_{\text{new}}(a \mid s) / \pi_{\text{old}}(a \mid s)$PPO 削减这些权力,防止新策略偏离旧策略太远.

重要性 根据估计量差异$q$与$p$有很多相似的.$q$与$p$差异很大,少数样本得到了巨大的权重并主导估计.

```math
\mathbb{E}_p[f(x)] \approx \frac{\sum_i w_i \, f(x_i)}{\sum_i w_i}
```

### 蒙特卡洛估计 (蒙特卡洛估计)

蒙特卡洛估计通过随机样本求平均来近似积分,大数定律 (大数定律) 确保其收藏.

```text
目标：估计定义域 D 上的 I = integral of g(x) dx

方法：
  1. 从 D 中均匀采样 x_1, ..., x_N
  2. I ~ (Volume of D / N) * sum(g(x_i))

误差：O(1 / sqrt(N))，与维数无关
```

误差阶段与维数无关.因此,在无法使用网格积分的高维空间中,蒙特卡洛方法占主导地位.

**估计 pi：**

```text
从 [-1, 1] x [-1, 1] 中均匀采样 (x, y)
统计落在单位圆内的点数：x^2 + y^2 <= 1
pi ~ 4 * (count inside) / (total count)
```

**估计期望：**

```text
E[f(X)] ~ (1/N) * sum(f(x_i))    where x_i ~ p(x)

样本均值收敛到真实期望。
估计量方差 = Var(f(X)) / N
```

### 马尔可夫链蒙特卡洛:大都会-哈斯廷斯(马尔科夫链蒙特卡洛 (MCMC):大都会-哈斯廷斯)

 MCMC 构建一条平稳分布 (Stationary Distribution) 为目标分布$p(x)$经过足够多的步骤后,链上的样本就像来自$p(x)$,我知道.

```text
目标：p(x)（已知到一个归一化常数）
提议：q(x'|x)（给定当前状态时，如何提议下一个状态）

Metropolis-Hastings 算法：
  1. 从某个 x_0 开始
  2. 对 t = 1, 2, ..., T：
     a. 提议 x' ~ q(x'|x_t)
     b. 计算接受比：
        alpha = [p(x') * q(x_t|x')] / [p(x_t) * q(x'|x_t)]
     c. 以概率 min(1, alpha) 接受：
        - 如果 u < alpha（u ~ Uniform(0,1)）：x_{t+1} = x'
        - 否则：x_{t+1} = x_t
  3. 丢弃前 B 个样本（预热）
  4. 返回其余样本
```

对称提议$(q(x' \mid x) = q(x \mid x'))$简化为$p(x')/p(x)$这就是最初的都市算法.

**原理。**接受规则保证细致平衡(详细平衡):处于$x$没有移到$x'$概率等于在$x'$没有移到$x$概率――细致平衡意味着$p(x)$是该链的平稳分布.

**实践注意事项：**
- 预热(燃烧): 丢弃链达到平衡前的早期样本
- 抽稀(稀薄):每 $k$个样本保留一个,以减少自相关
- 提议尺度:过小则链移动缓慢(接受率高、探索慢);过大则大部分提议被拒绝(接受率低、停在原地)
- 高高斯提议最佳接受率约为0.234

### 吉布斯采样 (吉布斯采样)

吉布斯采样是用于多变量分布的MCMC特例. 它不一次提议所有维度的移动,而是每次从条件分布中更新一个变量.

```text
目标：p(x_1, x_2, ..., x_d)

算法：
  每次迭代 t：
    采样 x_1^{t+1} ~ p(x_1 | x_2^t, x_3^t, ..., x_d^t)
    采样 x_2^{t+1} ~ p(x_2 | x_1^{t+1}, x_3^t, ..., x_d^t)
    ...
    采样 x_d^{t+1} ~ p(x_d | x_1^{t+1}, x_2^{t+1}, ..., x_{d-1}^{t+1})
```

布斯采样要求能够从每个条件中分布$p(x_i \mid x_{-i})$对于许多模型来说,这是非常直接的:
- 贝叶斯网络:条件分布由图结构得到
- 高斯混合(高斯混合):条件分布为高斯分布
- 伊辛模型:每个自旋的条件分布仅取决于其邻居

接受率始终为1 (每一个提议都接受),因为从精确的条件分布样样会自动满足细致平衡.

**局限。**变量高度相关时,吉布斯样混合缓慢,因为一次只更新一个变量,无法沿着分布的角方向大步移动.

### 温度采样:用于大语言模型 (用于 LLM)

语言模型为词表中的每个词元输出逻辑值$z_1, \ldots, z_V$〔软max 将其转换为概率──温度(温度) 在软max 前重新缩小逻辑值:

```text
p_i = exp(z_i / T) / sum(exp(z_j / T))

T = 1.0: 标准 softmax（原始分布）
T -> 0:  argmax（确定性，总选逻辑值最高的词元）
T -> inf: 均匀（所有词元等概率）
T < 1.0: 使分布更尖锐（更有把握、多样性更低）
T > 1.0: 使分布更平坦（把握更低、多样性更高）
```

**原理。**将逻辑值除除$T < 1$它们之间的差异会增加.$z_1 = 2$且$z_2 = 1$除了$T = 0.5$后得到$z_1/T = 4$和 $z_2/T = 2$通过软max,最高的逻辑值的词元会获得更大的概率份额.

**实践中：**
- $T = 0.0$贪心解码 (贪心解码) 最适合事实性问答
- $T = 0.3\text{-}0.7$简单的创意,适合代码生成
- $T = 0.7\text{-}1.0$较平衡,适合一般对话
- $T = 1.0\text{-}1.5$创意写作、头脑风暴
- $T > 1.5$随时来,很少有用

温度不改变哪些词元可能被选中,而是改变分配给每个词元的概率质量.

### 采样

选集将被限制为最高概率$k$个词元,再归纳,并从这个受限集合中采样.

```text
算法：
  1. 计算全部 V 个词元的 softmax 概率
  2. 按概率对词元降序排序
  3. 只保留前 k 个词元
  4. 重新归一化：p_i' = p_i / sum(p_j for j in top-k)
  5. 从重新归一化的分布中采样

k = 1:  贪心解码
k = V:  不过滤（标准采样）
k = 40: 典型设置，移除不太可能出现的词元长尾
```

问题在于: 问题在于:$k$固定,不随下文变化――模型很有把握时,一个词元概率为95%),$k = 40$仍允许 39个备选项――模型不确定时(概率分散在 1000个词元上),$k = 40$另外也会排除合理的选择.

### 核采样 (核采样)

没有保留固定数量的词元,而是保留累计概率超过$p$的最小词元集合──

```text
算法：
  1. 计算全部 V 个词元的 softmax 概率
  2. 按概率对词元降序排序
  3. 找到使前 k 个概率之和 >= p 的最小 k
  4. 只保留这 k 个词元
  5. 重新归一化并采样

p = 0.9:  保留覆盖 90% 概率质量的词元
p = 1.0:  不过滤
p = 0.1:  限制很强，接近贪心
```

模型有把握时,核采样 (Nucleus Sampling) 仅保留少数词元 (可能有2-3个);模型不确定时,则保留很多 (可能有200个).

**常见组合：**
- 温度 0.7 + 上面p 0.9:良好的通用设置
- 温度 0.0(贪心):最适合确定性任务
- 温度 1.0 + 顶级 50:粉丝 等人(2018) 原论文设置

顶-k 与顶-p 可以组合,先应用 top-k,再对剩余集合应用 top-p──

### 重参数化技巧:用于变分自编码器 (用于 VAEs)

变分自编码器 (VAE) 将输入编码为潜在空间中的分布,从该分布中采样,再将样本解码回来,以此学习.问题是:反向传播无法穿过采样操作.

```text
标准采样（不可微）：
  z ~ N(mu, sigma^2)

  随机性阻断梯度流。
  d/d_mu [sample from N(mu, sigma^2)] = ???
```

重参数化技巧将随机与参数分开:

```text
重参数化采样：
  epsilon ~ N(0, 1)          （固定的随机噪声，无参数）
  z = mu + sigma * epsilon   （参数的确定性函数）

  现在 z 是 mu 和 sigma 的确定性可微函数。
  d(z)/d(mu) = 1
  d(z)/d(sigma) = epsilon

  梯度通过 mu 和 sigma 流动。
```

这种方法有效,因为$\mathcal{N}(\mu, \sigma^2)$与$\mu + \sigma \cdot \mathcal{N}(0, 1)$具有相同分布──关键洞见是:把随机性移至无参数的来源$\epsilon$),再将样本表达为参数的可微变变化.

**在 VAE 训练循环中：**
1. 编码器为每一个输入输出$\mu$和 $\log(\sigma^2)$
2. 采样$\epsilon \sim \mathcal{N}(0, 1)$
3. 计算$z = \mu + \sigma \epsilon$
4. 解码 $z$以重建输入
5. 通过步骤 4、3、2、1 反向传播第 3 步可微,因此能够实现)

没有重参数化技巧,就无法使用标准反向传播训练的VAE.

### 贝尔-软:可微类别采样(贝尔-软 (可分类的类型样本))

重参数化技巧适用于连续分布,需要另一种方法.

**Gumbel-Max 技巧（不可微）：**

```text
要从对数概率为 log(p_1), ..., log(p_k) 的类别分布中采样：
  1. 为每个类别采样 g_i ~ Gumbel(0, 1)
     (g = -log(-log(u)), where u ~ Uniform(0, 1))
  2. 返回 argmax(log(p_i) + g_i)

这会产生精确的类别样本。
```

**Gumbel-Softmax（可微近似）：**

```text
用软性的 softmax 替代硬性的 argmax：
  y_i = exp((log(p_i) + g_i) / tau) / sum(exp((log(p_j) + g_j) / tau))

tau（温度）控制近似程度：
  tau -> 0:  接近独热向量（硬类别）
  tau -> inf: 接近均匀分布 (1/k, 1/k, ..., 1/k)
  tau = 1.0: 软近似
```

输出是概率向量 (?? 软独热),而不是硬独热. 梯度通过软max 流动. 训练时可以使用直通估计器 (?? 直接通过估计器):前向传播使用硬 argmax,反向传播则使用软 Gumbel-Softmax 梯度.

**应用：**
- 气中离散潜变量
- 神经架构搜索 (选择离散操作)
- 硬注意力 (硬注意力) 机制
- 具有散动的强化学习

### 分层采样 (集)

标准卡洛采样可能偶然留在样本空间中空隙. 分层采样将空间分为几层,并从每个层采样中进行,以确保均覆盖.

```text
标准蒙特卡洛：
  从 [0, 1] 中均匀采样 N 个点
  某些区域可能聚集了样本，另一些存在空隙

分层采样：
  将 [0, 1] 划分为 N 个等大的层：[0, 1/N), [1/N, 2/N), ..., [(N-1)/N, 1)
  在每层内均匀采样一个点
  x_i = (i + u_i) / N   where u_i ~ Uniform(0, 1),  i = 0, ..., N-1
```

层面的差距总是小于或等于标准卡洛:

```text
Var(stratified) <= Var(standard Monte Carlo)

f(x) 平滑变化时，改进最大。
对于分段常数函数，分层采样是精确的。
```

**应用：**
- ,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,
- 训练数据划分 (确保每折类别平衡)
- 带分层的重要性采样 (组合两种技术)
- 神经辐射场 (神经辐射场) 沿相机射线使用分层采样

### 与扩散模型的联系 (与扩散模型的连接)

扩散模型通过采样过程生成图像.$T$步向图像加入高噪音,直到变成纯噪音.

```text
前向过程（已知）：
  x_t = sqrt(alpha_t) * x_{t-1} + sqrt(1 - alpha_t) * epsilon
  where epsilon ~ N(0, I)

  T 步后：x_T ~ N(0, I)（纯噪声）

反向过程（学习得到）：
  x_{t-1} = (1/sqrt(alpha_t)) * (x_t - (1 - alpha_t)/sqrt(1 - alpha_bar_t) * epsilon_theta(x_t, t)) + sigma_t * z
  where z ~ N(0, I)

  每个去噪步骤都是采样步骤。
```

与本课程的联系:
- 每个去噪音步骤都使用重参数化技巧 (采样噪音,再应用确定性变化)
- 噪音调度$\lbrace \alpha_t \rbrace$控制一种温度退火的过程
- 训练使用蒙特卡洛估计近似证据下界(证据下限,ELBO)
- 扩散模型中的祖先采样 (代样本) 是一个马尔可夫链,每一步只依赖于当前状态

整个图像生成过程都是代采样:从噪音开始,每一步都以学习的去噪音模型为条件,采样一个噪音略少的版本.

```figure
monte-carlo-pi
```

## 动手实现(建立它)

### 第1步:均与逆CDF采样(步骤1:均和反向CDF采样)

```python
import math
import random

def sample_uniform(a, b):
    return a + (b - a) * random.random()

def sample_exponential_inverse_cdf(lam):
    u = random.random()
    return -math.log(u) / lam
```

生成10,000个指数分布样本,验证平均值为$1/\lambda$,我知道.

### 第2步:拒绝采样 (第2步:拒绝采样)

```python
def rejection_sample(target_pdf, proposal_sample, proposal_pdf, M):
    while True:
        x = proposal_sample()
        u = random.random()
        if u < target_pdf(x) / (M * proposal_pdf(x)):
            return x
```

使用拒绝采样从截断正态分布抽样――绘制样本直方图,验证分布形状――

### 第3步:重要性采样 (步骤3:重要性采样)

```python
def importance_sampling_estimate(f, target_pdf, proposal_pdf, proposal_sample, n):
    total = 0
    for _ in range(n):
        x = proposal_sample()
        w = target_pdf(x) / proposal_pdf(x)
        total += f(x) * w
    return total / n
```

使用均提议分布 估计正态分布 下$\mathbb{E}[X^2]$已知答案$\mu^2 + \sigma^2$对于

### 第4步:蒙特卡洛估计 pi(步骤4:蒙特卡洛估计 pi)

```python
def monte_carlo_pi(n):
    inside = 0
    for _ in range(n):
        x = random.uniform(-1, 1)
        y = random.uniform(-1, 1)
        if x*x + y*y <= 1:
            inside += 1
    return 4 * inside / n
```

### 第5步:大都会-哈斯廷斯MCMC(第5步:大都会-哈斯廷斯MCMC)

```python
def metropolis_hastings(target_log_pdf, proposal_sample, proposal_log_pdf, x0, n_samples, burn_in):
    samples = []
    x = x0
    for i in range(n_samples + burn_in):
        x_new = proposal_sample(x)
        log_alpha = (target_log_pdf(x_new) + proposal_log_pdf(x, x_new)
                     - target_log_pdf(x) - proposal_log_pdf(x_new, x))
        if math.log(random.random()) < log_alpha:
            x = x_new
        if i >= burn_in:
            samples.append(x)
    return samples
```

从双峰分布 (双高分布的混合) 中采样,并可视化链的轨迹.

### 第6步:吉布斯采样 (第6步:吉布斯采样)

```python
def gibbs_sampling_2d(conditional_x_given_y, conditional_y_given_x, x0, y0, n_samples, burn_in):
    x, y = x0, y0
    samples = []
    for i in range(n_samples + burn_in):
        x = conditional_x_given_y(y)
        y = conditional_y_given_x(x)
        if i >= burn_in:
            samples.append((x, y))
    return samples
```

### 第7步:温度采样 (步7步:温度采样)

```python
def softmax(logits):
    max_l = max(logits)
    exps = [math.exp(z - max_l) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

def temperature_sample(logits, temperature):
    scaled = [z / temperature for z in logits]
    probs = softmax(scaled)
    return sample_from_probs(probs)
```

展示温度如何改变一组词元逻辑值对应的输出分布.

### 第8步:顶部和顶部采样 (第8步:顶部和顶部采样)

```python
def top_k_sample(logits, k):
    indexed = sorted(enumerate(logits), key=lambda x: -x[1])
    top = indexed[:k]
    top_logits = [l for _, l in top]
    probs = softmax(top_logits)
    idx = sample_from_probs(probs)
    return top[idx][0]

def top_p_sample(logits, p):
    probs = softmax(logits)
    indexed = sorted(enumerate(probs), key=lambda x: -x[1])
    cumsum = 0
    selected = []
    for token_idx, prob in indexed:
        cumsum += prob
        selected.append((token_idx, prob))
        if cumsum >= p:
            break
    sel_probs = [pr for _, pr in selected]
    total = sum(sel_probs)
    sel_probs = [pr / total for pr in sel_probs]
    idx = sample_from_probs(sel_probs)
    return selected[idx][0]
```

### 第9步:重参数化技巧 (重参数化技巧)

```python
def reparam_sample(mu, sigma):
    epsilon = random.gauss(0, 1)
    return mu + sigma * epsilon

def reparam_gradient(mu, sigma, epsilon):
    dz_dmu = 1.0
    dz_dsigma = epsilon
    return dz_dmu, dz_dsigma
```

演示梯度可以通过重参数化样本流动,但不能通过直接采样.

### 第10步:贝-软

```python
def gumbel_sample():
    u = random.random()
    return -math.log(-math.log(u))

def gumbel_softmax(logits, temperature):
    gumbels = [math.log(p) + gumbel_sample() for p in logits]
    return softmax([g / temperature for g in gumbels])
```

展示降温如何使输出接近独热向量.

完整实现与所有可见化见`code/sampling.py`,我知道.

字体字体移植版本位于`code/sampling.ts`△它使用独立的随机种子生成器,因此生成的随机数与Python不同.

## 实际应用 (使用它)

使用NumPy 和 SciPy 的生产版本如下:

```python
import numpy as np

rng = np.random.default_rng(42)

exponential_samples = rng.exponential(scale=2.0, size=10000)
print(f"Exponential mean: {exponential_samples.mean():.4f} (expected 2.0)")

from scipy import stats
normal = stats.norm(loc=0, scale=1)
print(f"CDF at 1.96: {normal.cdf(1.96):.4f}")
print(f"Inverse CDF at 0.975: {normal.ppf(0.975):.4f}")

logits = np.array([2.0, 1.0, 0.5, 0.1, -1.0])
temperature = 0.7
scaled = logits / temperature
probs = np.exp(scaled - scaled.max()) / np.exp(scaled - scaled.max()).sum()
token = rng.choice(len(logits), p=probs)
print(f"Sampled token index: {token}")
```

大规模MCMC 使用专用库:
- :使用不掉头采样器,NUTS,即自适应哈密顿蒙特卡洛,Hamiltonian Monte Carlo,HMC))
- 集成 MCMC 采样器
- 图形处理器 (图形处理器,GPU) 加快的MCMC

你已经从零开始实现了这些方法,现在知道它是什么.

## 练习(练习)

1. 为柯西分布 (Cauchy Distribution) 实现反向CDF采样――CDF 为$F(x) = 0.5 + \arctan(x)/\pi$△生成10,000个样本,将直方图与真实PDF对照绘制.

2. 使用统一的(0, 1) 提议分布,通过拒绝采样生成Beta(2, 5) 分布的样本――将接受的样本与真实Beta PDF对照绘制――理论接受率是多少?

3. 通过蒙特卡洛估计,使用了1000,10,000和100,000个样本.$\sin(x)$从0到$\pi$测试差异按 测试差异$O(1/\sqrt{N})$缩放:

4. 实现大都会-哈斯廷斯,从二维分布$p(x, y)$平均密度正比$\exp(-(x^2 y^2 + x^2 + y^2 - 8x - 8y) / 2)$△绘制样本与链轨迹,尝试不同的提议标准差异.

5. 构建完整文本生成演示:给定一个含有10个词及其逻辑值的词表,分别用 (a) 贪心、((b) 温度=0.7、(c) 顶-k=3、((d) 顶-p=0.9 生成20个词元的序列──比较5次运行的输出多样性──

### 提示(提示)

**练习 1。**对于$x$解方程$u = F(x)$得到了$x = \tan(\pi(u - 0.5))$◊检查样本中位数是否接近0,以及约6%的样本是否满足$\lvert x \rvert > 10$(即 $1 - (2/\pi)\arctan(10)$

**练习 2。**密度为$30x(1-x)^4$求出其众多$x = 1/5$处的最大值,并将该值作为`rejection_sample`中中 $M$△理论接受率为$1/M$对于您的建议,

**练习 3。**精确值为2――对每一个$n$调用`monte_carlo_integral(math.sin, 0, math.pi, n)`运行时,并使用几个不同的种子重复每次运行.$n$增加10倍时,平均差距应减少约$\sqrt{10} \approx 3.2$倍子

**练习 4。**写出目标分布的数密度$-(x^2 y^2 + x^2 + y^2 - 8x - 8y)/2$并且将传递给我们`metropolis_hastings_2d`记录每项提议的标准差异对应的接受率:过小的价值几乎每次都被接受,但移动缓慢,过大的价值几乎每次都被拒绝.

**练习 5。**贪心解码在每一步中选择最大逻辑值的索引.`temperature_sample`,我知道.`top_k_sample`和 `top_p_sample`五次运行中必须产生完全相同的序列,因此统计每种方法的不同序列数量即可衡量多样性.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 采样（Sampling） | “抽取随机值” | 按概率分布生成数值，是所有生成式 AI 背后的机制 |
| 均匀分布（Uniform Distribution） | “全部等可能” | $[a, b]$ 中每个值的概率密度都为 $1/(b-a)$，是所有采样方法的起点 |
| 逆累积分布函数（Inverse CDF） | “概率变换” | $F^{-1}(U)$ 将均匀样本转换为任意已知 CDF 的分布样本，精确且高效 |
| 拒绝采样（Rejection Sampling） | “提议并接受/拒绝” | 从简单提议分布生成样本，以正比于目标/提议密度比的概率接受，精确但浪费样本 |
| 重要性采样（Importance Sampling） | “重新赋权” | 使用 $q(x)$ 的样本估计 $p(x)$ 下的期望，每个样本权重为 $p(x)/q(x)$，是强化学习 PPO 的核心 |
| 蒙特卡洛（Monte Carlo） | “对随机样本求平均” | 以样本平均近似积分，误差为 $O(1/\sqrt{N})$，与维数无关 |
| 马尔可夫链蒙特卡洛（Markov Chain Monte Carlo，MCMC） | “会收敛的随机游走” | 构建平稳分布为目标分布的马尔可夫链，Metropolis-Hastings 是基础算法 |
| Metropolis-Hastings | “上坡接受，下坡有时接受” | 提议移动，根据密度比决定是否接受，细致平衡保证收敛到目标分布 |
| 吉布斯采样（Gibbs Sampling） | “一次一个变量” | 固定其余变量，从条件分布中更新每个变量，接受率为 100% |
| 温度（Temperature） | “把握程度旋钮” | softmax 前将逻辑值除以 $T$。$T<1$ 使分布尖锐（更有把握），$T>1$ 使其平坦（更多样） |
| Top-k 采样（Top-k Sampling） | “保留最好的 k 个” | 除概率最高的 $k$ 个词元外全部置零，重新归一化并采样，候选集合大小固定 |
| 核采样（Nucleus Sampling，top-p） | “保留可能的那些” | 保留累计概率超过 $p$ 的最小词元集合，候选集合大小自适应 |
| 重参数化技巧（Reparameterization Trick） | “将随机性移到外面” | 写成 $z = \mu + \sigma \epsilon$，其中 $\epsilon \sim \mathcal{N}(0,1)$，使采样可微，是 VAE 训练的关键 |
| Gumbel-Softmax | “软类别采样” | 使用 Gumbel 噪声与带温度的 softmax，得到类别采样的可微近似 |
| 分层采样（Stratified Sampling） | “强制覆盖” | 将样本空间分层，从每层采样，方差始终低于朴素蒙特卡洛 |
| 预热（Burn-in） | “热身期” | 在链达到平稳分布之前丢弃的初始 MCMC 样本 |
| 细致平衡（Detailed Balance） | “可逆性条件” | $p(x) T(x \to y) = p(y) T(y \to x)$，是 $p$ 成为马尔可夫链平稳分布的充分条件 |
| 扩散采样（Diffusion Sampling） | “迭代去噪” | 从噪声出发，应用学习到的去噪步骤生成数据，每一步都是条件采样操作 |

## 延伸阅读(进一步阅读)

- [Holbrook（2023）：Metropolis-Hastings 算法](https://arxiv.org/abs/2304.07010)详细教程:MCMC基础
- [Jang、Gu、Poole（2017）：使用 Gumbel-Softmax 的类别重参数化](https://arxiv.org/abs/1611.01144)贝尔-软max 原论文
- [Holtzman 等（2020）：神经文本退化的奇特现象](https://arxiv.org/abs/1904.09751)核采样 (核采样)
- [Kingma 与 Welling（2014）：自编码变分贝叶斯](https://arxiv.org/abs/1312.6114)引入重参数化技巧的VAE论文
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models，DDPM）](https://arxiv.org/abs/2006.11239):DDPM将采样与图像生成联系
