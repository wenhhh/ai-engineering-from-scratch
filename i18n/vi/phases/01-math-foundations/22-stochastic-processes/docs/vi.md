# 随机过程(Stochastic Processes)

> Có tính tự nhiên cấu trúc: tự nhiên, chuỗi và phân bố của mô hình toán học.

**Type:** Learn
**Language:**Python
**Prerequisites:** 第 1 阶段，第 06–07 课（概率、贝叶斯）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 模拟一维和二维随机游走,验证位移按 $\sqrt{n}$缩放
-  cấu trúc máy mô phỏng chuỗi Markov, thông qua tính cách phân tích tính toán phân bố bình tĩnh
- 实现 Metropolis-Hastings MCMC 和朗之万动力学, từ mục tiêu phân bố theo kiểu
- Kết nối quá trình mở rộng hướng trước với chuyển động Brown, giải thích cách tạo dữ liệu ngược hướng

## 问题背景 (vấn đề)

Nhiều hệ thống AI chứa sự tự nhiên của sự phát triển theo thời gian. Nó không phải là sự tự nhiên tĩnh, mà là sự tự nhiên cấu trúc, theo thứ tự phát triển, mỗi bước phụ thuộc vào những sự kiện đã xảy ra trước đây.

语言模型逐个生成词元(Token), mỗi词元都依赖先前上下文──模型输出概率分布,从中采样,然后继续──这是随机过程(Stochastic Process)──

Mô hình phân tán (Difusion Model) dần dần cho hình ảnh thêm tiếng ồn, cho đến khi nó trở thành âm thanh thuần túy; sau đó là quá trình ngược chuyển đổi, từng bước đi vào tiếng ồn, cho đến khi hình ảnh mới xuất hiện.

强化学习(Reinforcement Learning,RL)智能体(Agent) trong môi trường thực hiện động tác, mỗi động tác theo một tỷ lệ xác định hướng tới trạng thái mới。智能体在随机世界中遵循随机策略,整个系统就是马尔可夫决策过程(Markov Decision Process,MDP)。

Markov Chain Monte Carlo, MCMC) cũng là trụ cột của thuyết Bayesian, nó cấu tạo ra một chuỗi Markov, làm cho phân bố bình thường của nó giống như bạn nghĩ về phân bố thử nghiệm sau đó.

Những phương pháp này dựa trên bốn ý tưởng cơ bản:
1. 随机游走, đơn giản nhất của quá trình随机
2. Markov链, sử dụng chuyển động cơ cấu tổ chức tự nhiên
3. 朗之万动力学,带噪音梯度下降
4. Metropolis-Hastings, từ phân bố tùy ý

## 核心概念 (Phái niệm)

### 随机游走(Tình tình đi bộ)

Từ vị trí 0 xuất phát, mỗi bước抛 một đồng xu công bằng.

经过 $n$步, vị trí là $n$个随机 $\pm 1$值之和──期望位置为0,因为游走无偏; nhưng đến điểm gốc 期望距离按 $\sqrt{n}$增长──

Nó không di chuyển theo hai hướng, nhưng theo thời gian, nó sẽ rời khỏi điểm khởi đầu và đi xa hơn.$n$步后的标准差为 $\sqrt{n}$

```
第 0 步：位置 = 0
第 1 步：位置 = +1 或 -1
第 2 步：位置 = +2, 0, 或 -2
...
第 100 步：距原点的期望距离 ~ 10 (sqrt(100))
第 10000 步：距原点的期望距离 ~ 100 (sqrt(10000))
```

**在二维中，**游走以相同的概率上下左右移动──到原点的距离相同按 $\sqrt{n}$缩放, hình dạng hình dạng giống như hình dạng hình dạng

**为什么是 $\sqrt{n}$？**Mỗi bước có tỷ lệ tương tự là +1 hoặc -1$n$步后, vị trí $S_n = X_1 + X_2 + \cdots + X_n$, trong đó mỗi người $X_i$Vì vậy$\pm 1$❖ Mỗi bước khác nhau là 1, và mỗi bước độc lập, do đó $\mathop{\mathrm{Var}}(S_n) = n$,标准差 = $\sqrt{n}$△根据中心极限定理(Central Limit Theorem),$S_n / \sqrt{n}$收到标准正态分布──

Cái này$\sqrt{n}$缩放放在机器学习中无处不在──SGD 噪音按1/sqrt(batch_size) 缩放,嵌入维度按 $\sqrt{d}$缩放──平方根 là biểu tượng của sự tự do theo thời gian.

**与布朗运动的联系。**Làm cho bạn có cơ hội đi bộ dài$1/\sqrt{n}$, mỗi giờ đi$n$步──当 $n$趋向无穷时,游走收到布朗运动(Brownian Motion)$B(t)$: một quá trình liên tục thời gian,$B(t)$服从平均值为 0 方差为 $t$                                                                                                                                                                                                                                                              

Phong trào Brown là cơ sở toán học của sự lan rộng, được sử dụng để mô tả sự tự động động động động của các hạt trong cơ thể, cũng như quá trình âm thanh mô hình lan rộng quan trọng.

**赌徒破产问题（Gambler's Ruin）。**随机游走从位置 $k$开始,在 0 和 $N$处设吸收边界──先到 $N$Và không có 0, tỷ lệ là bao nhiêu?$P(\text{reach } N) = k/N$, kết quả này đơn giản và đẹp, với (Martingale) lý thuyết: fair as the time goes is a , tương lai 期望值等于当前值.

### 马可夫链(Markov Chains)

 Markov链 là một hệ thống chuyển đổi theo tỷ lệ cố định trong trạng thái.

```math
P(X_{t+1} = j \mid X_t = i, X_{t-1} = \ldots) = P(X_{t+1} = j \mid X_t = i)
```

Đó là tính chất của Markov. Nó có nghĩa là có thể chuyển đổi với Matrix chuyển đổi.$P$Mô tả toàn bộ quá trình động thái:

```math
P[i][j] = \text{probability of going from state } i \text{ to state } j
```

$P$Mỗi đường của nó và là 1, vì hệ thống hoàn toàn phải chuyển sang một trạng thái nào đó.

**示例：天气。**

```
状态： 晴天 (0), 雨天 (1), 多云 (2)

P = [[0.7, 0.1, 0.2],    (若为晴天： 70% 晴天, 10% 雨天, 20% 多云)
     [0.3, 0.4, 0.3],    (若为雨天： 30% 晴天, 40% 雨天, 30% 多云)
     [0.4, 0.2, 0.4]]    (若为多云： 40% 晴天, 20% 雨天, 40% 多云)
```

Từ trạng thái bất kỳ xuất phát, sau nhiều lần chuyển đổi, phân phối trạng thái nhận được đến phân phối ổn định (Stationary Distribution)$\pi$,满足 $\pi P = \pi$ Đó là $P$đối với các đặc điểm của giá trị 1 của các đặc điểm trái của khối lượng.

Đối với chuỗi khí hậu, phân bố bình tĩnh là [0.55, 0.18, 0.27]。 dài hạn来看, bất kể tình trạng khởi đầu như thế nào,55% thời gian là ngày lành.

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

**计算平稳分布。**Có hai cách:

1. **幂法（Power Method）：**Sẽ được phân bố ban đầu bất kỳ lần nào$P$, đủ nhiều lần để được nhận.
2. **特征值法（Eigenvalue Method）：**寻找 $P$Đối với các đặc điểm giá trị 1 của các đặc điểm trái, đó là$P^T$đối với các tính năng của giá trị 1.

Hai phương pháp đều yêu cầu chuỗi đáp ứng các điều kiện nhận.

**收敛条件。**满足以下条件时,Markoff链收获到唯一平稳分布:
- **不可约（Irreducible）：**Mỗi trạng thái đều có thể từ bất cứ trạng thái nào khác đến
- **非周期（Aperiodic）：**Chuỗi sẽ không được định kỳ vòng lặp

机器学习中遇到的大多数链满足这两个条件――

**吸收态（Absorbing State）。**Nếu bước vào một trạng thái nào đó, sẽ không bao giờ rời đi.$P[i][i] = 1$, trạng thái này là trạng thái hấp thụ. Chuyện hấp thụ mô tả quá trình có trạng thái kết thúc, ví dụ như kết thúc trò chơi.

**混合时间（Mixing Time）。**链 cần bao nhiêu bước để tiến gần phân bố bình đẳng? theo hình thức, là khoảng cách tổng biến đổi của phân bố bình đẳng giảm xuống một giá trị nào đó dưới số bước.$P$√ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √

### 与语言模型的联系(Công nối với Các mô hình ngôn ngữ)

语言模型的词元生成近似为马尔可夫过程──给定当前上下文,模型输出下一词元的分布──温度(温度) kiểm soát mức độ phân bố cấp cao:

```math
P(\text{token}_i) = \frac{\exp(\text{logit}_i / \text{temperature})}{\sum_j \exp(\text{logit}_j / \text{temperature})}
```

- Nhiệt độ = 1,0: Standard分布
- Nhiệt độ < 1,0: hơn尖, hơn xác định
- Nhiệt độ > 1,0: hơn bình thường, hơn随机
- Nhiệt độ $\to 0$:argmax,即贪心选择

Top-k 样截分为概率最高$k$个词元──Top-p(核采样,Nucleus Sampling) cắt giảm cho tổng thể xác suất hơn $p$Các từ nhỏ nhất của tập hợp.

### 布朗运动(Brownian Motion)

                                                                                                                                                                                                                                                              $B(t)$Có ba tính chất:
1. $B(0) = 0$
2. $B(t) - B(s)$服从平均值为 0 方差为 $t - s$                                                                                                                                                                                                                                                              $t > s$
3. Không chồng lên vùng khác nhau

Bronh động liên tục nhưng ở đó không thể phân biệt, trên mỗi thước đều có động.

离散模拟中,通过下式近似布朗运动:

```math
B(t + dt) = B(t) + \sqrt{dt} \, z, \quad \text{where } z \sim \mathcal{N}(0, 1)
```

$\sqrt{dt}$Sự thu hẹp rất quan trọng, xuất phát từ việc sử dụng các phương pháp giới hạn của trung tâm theo cách thức.

### 朗之万动力学 (Langevin Dynamics)

梯度下降寻找函数最小值──朗之万动力学(Langevin Dynamics) tìm kiếm với $\exp(-U(x)/T)$Sự phân bố tỷ lệ xác suất, trong đó có$U$là năng lượng hàm,$T$Là nhiệt độ.

```math
x_{t+1} = x_t - dt \, \nabla U(x_t) + \sqrt{2 T \, dt} \, z_t
```

Các hạt bị ảnh hưởng bởi hai lực:
1. **梯度力**($-dt \cdot \nabla U$): như thang độ xuống hướng về vùng năng lượng thấp
2. **随机力**($\sqrt{2T dt} \cdot z$): hướng theo hướng, để khám phá

 nhiệt độ $T = 0$Khi, đây là mức độ giảm tinh khiết. Khi nhiệt độ cao, nó gần như là khi đi. Khi nhiệt độ phù hợp, các hạt tìm kiếm năng lượng địa hình, và ở trong vùng năng lượng thấp dừng lại lâu hơn.

**与扩散模型的联系。**扩散模型的前向过程为:

```math
x_t = \sqrt{\alpha_t} \, x_{t-1} + \sqrt{1 - \alpha_t} \cdot \text{noise}
```

Đây là một chuỗi thông tin và tiếng ồn dần trộn lẫn.$x_T$变为纯高的噪音.

Quá trình ngược từ tiếng ồn trở lại dữ liệu, cũng là một chuỗi Markov, nhưng tỷ lệ chuyển đổi của nó được học bởi mạng lưới thần kinh.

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

### 马可夫链蒙特卡洛(MCMC: Markov Chain Monte Carlo)

Đôi khi anh cần phải phân phối.$p(x)$Ví dụ, nó có thể tìm giá trị, cho phép phân biệt một số thường, nhưng không thể lấy trực tiếp.

**Metropolis-Hastings**构造一条平稳分布为 $p(x)$Đường của Markov:

1. Từ một vị trí nào đó$x$ bắt đầu
2. Từ đề nghị phân phối (Proposal Distribution)$Q(x' \mid x)$ đề xuất vị trí mới $x'$
3. 计算接受比:$a = p(x') Q(x \mid x') / (p(x) Q(x' \mid x))$
4. 以 $\min(1, a)$概率 chấp nhận $x'$, nếu còn ở $x$
5. 重复

Nếu $Q$Đối với, ví dụ:$Q(x' \mid x) = Q(x \mid x') = \mathcal{N}(x, \sigma^2){}$, chấp nhận được để đơn giản hóa$a = p(x') / p(x)$ chỉ cần tỷ lệ tỷ lệ, kết hợp số lượng thường sẽ bị tiêu diệt

Trong điều kiện nhiệt độ, dây chuyền bảo đảm nhận được$p(x)$Nhưng đề nghị tiến triển quá nhỏ gần như như quá lớn, quá lớn thường xuyên bị từ chối, đều có thể dẫn đến sự chậm lại.

**为什么有效。**接受比确保细致平衡(Dân tích chi tiết): nằm $x$Không di chuyển đến$x'$                                                                                                                                                                                                                                                              $x'$Không di chuyển đến$x$概率──细致平衡 nghĩa là $p(x)$Đó là sự phân bố ổn định của chuỗi. Vì vậy, quá trình quá trình, mô hình xuất phát từ.$p(x)$

**实践注意事项：**
- **预热（Burn-in）：**丢弃前 $N$个样本,链 từ điểm khởi điểm đến điểm phân phối ổn định cần thời gian.
- **抽稀（Thinning）：**Mỗi lần$k$个样本保留一个, sau đó hạ tự liên quan.
- **多链（Multiple Chains）：**Từ các điểm khác nhau vận hành nhiều chuỗi. Nếu nhận được phân phối giống nhau, bạn đã nhận được chứng cứ nhận.
- **接受率（Acceptance Rate）：**Đối với$d$维高斯提议, tỷ lệ chấp nhận tối ưu là khoảng 23% (Robert v. Rosenthal, 2001): "Too high means chain almost not moving, too low means almost rejecting everything" (Trong quá cao nghĩa là chuỗi gần như không di chuyển, quá thấp nghĩa là từ chối hầu như mọi thứ).

### AI 中的随机过程(Stochastic Processes trong AI)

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

## 动手实现(Construit It)

### 第 1 步:随机游走模拟器(Bước 1: Chơi bộ đi ngẫu nhiên)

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

Một bước trong quá trình tích lũy lưu trữ, mỗi bước là +1 hoặc -1,$n$Vị trí sau các bước là tổng hợp các bước này.$n$线性增长, vì vậy tiêu chuẩn khác nhau$\sqrt{n}$增长──

### 第 2 步: 马可夫链(Step 2: chuỗi Markov)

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

Định dạng phân bố là $P$Đối với các tính năng giá trị 1 của các tính năng trái.$P^T$Chất lượng đặc trưng tìm thấy nó, vì chuyển đổi từ left characteristic to right characteristic to right characteristic to right.

### 第 3 步:朗之万动力学(Bước 3: động lực Langevin)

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

梯度将 $x$推向低能量区域,噪音防止它 bị mắc kẹt.$\exp(-U(x)/\text{temperature})$Đúng là vậy.

### 第 4 步:Mètropolis-Hastings(Bước 4: Metropolis-Hastings)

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

算法 đưa ra điểm mới, kiểm tra xem tỷ lệ xác suất của nó có cao hơn hay không, hoặc để chấp nhận nó so với tỷ lệ xác suất của thành tích, sau đó lặp lại.

## 实际应用( Sử dụng nó)

Thực tế sẽ sử dụng cơ sở trưởng thành để thực hiện các thuật toán này, nhưng hiểu cơ chế về điều chỉnh và điều chỉnh rất quan trọng.

```python
import numpy as np

rng = np.random.RandomState(42)
walk = np.cumsum(rng.choice([-1, 1], size=10000))
print(f"Final position: {walk[-1]}")
print(f"Expected distance: {np.sqrt(10000):.1f}")
print(f"Actual distance: {abs(walk[-1])}")
```

### 使用 numpy 处理转移矩阵(numpy cho các matrices chuyển tiếp)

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

将初始分布反复乘以$P$                                                                                                                                                                                                                                                              

### Với hệ thống thực tế liên kết với các hệ thống thực tế)

- **PyTorch 扩散：**Nhìn khuôn mặt `diffusers`Trung `DDPMScheduler`实现前向和反向马尔可夫链
- **NumPyro / PyMC：**Sử dụng MCMC  tiến hành phân tích, trong đó không có mẫu đơn không quay, NUTS) cải tiến Metropolis-Hastings
- **Gymnasium（RL）：**环境的步骤 函数定义  Máy có thể quyết định quá trình

### 验证马尔可夫链收(Tìm chứng sự hội tụ của chuỗi Markov)

```python
import numpy as np

P = np.array([[0.9, 0.1], [0.3, 0.7]])

eigenvalues = np.linalg.eigvals(P)
spectral_gap = 1 - sorted(np.abs(eigenvalues))[-2]
print(f"Eigenvalues: {eigenvalues}")
print(f"Spectral gap: {spectral_gap:.4f}")
print(f"Approximate mixing time: {1/spectral_gap:.1f} steps")
```

谱间隙 nói với bạn chuỗi quên trạng thái ban đầu có nhiều hơn. 间隙 là 0.2 có nghĩa là khoảng 5 bước trộn, 间隙 là 0.01 có nghĩa là khoảng 100 bước.

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-stochastic-process-advisor.md`: giúp đánh giá cho quyết định vấn đề thích hợp với các loại tự nhiên quá trình khung

## 关联知识(Công nối)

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

扩散模型值得特别关注──去噪散概率模型(Deniasing Diffusion Probabilistic Models,DDPM,Ho等,2020) define一条前向马尔可夫链:

```math
q(x_t \mid x_{t-1}) = \mathcal{N}\left(x_t; \sqrt{1-\beta_t} \, x_{t-1}, \beta_t I\right)
```

Trong số đó $\beta_t$Vì tiếng ồn.$T$步后,$x_T$gần như phục vụ$\mathcal{N}(0, I)$❖ Quá trình phản chiều bởi dự đoán tiếng ồn

```math
p_\theta(x_{t-1} \mid x_t) = \mathcal{N}\left(x_{t-1}; \mu_\theta(x_t, t), \sigma_t^2 I\right)
```

Mỗi bước tạo là một bước học được của chuỗi Markov.

随机梯度朗之万动力学(Stochastic Gradient Langevin Dynamics,SGLD) sẽ giảm gradient khối lượng nhỏ kết hợp với 朗之万噪音. Không tính được gradient hoàn chỉnh, nhưng sử dụng ước tính随机并添加经校准的噪音.

穿越这些联系的关键洞见是:随机过程不仅仅是理论工具,也是现代 AI 系统内部的计算机制――调整LLM 温度,就是调整马尔可夫链;训练扩散模型,就是学习反转类似布朗运动的过程;运行贝叶斯推断,就是构建收到后验的链――

## 练习(Các bài tập)

1. **模拟 1000 次、每次 10000 步的随机游走。** vẽ phân bố vị trí cuối cùng, xác minh nó gần như là giá trị trung bình 0 标准差 $\sqrt{10000} = 100$Sự phân bố cao...

2. **使用马尔可夫链构建文本生成器。**Trong bài tập trên các ngôn ngữ nhỏ, tập luyện số lần chuyển đổi từng từ đến một từ sau, xây dựng chuyển đổi mô hình.

3. **使用 Metropolis-Hastings 实现模拟退火（Simulated Annealing）。**Từ nhiệt độ cao, hầu như chấp nhận tất cả các đề xuất, từ từ giảm nhiệt, chỉ chấp nhận cải tiến.

4. **比较不同温度的朗之万动力学。**Từ hai tình huống$U(x) = (x^2 - 1)^2$采样──低温时样本聚集在一个势,高温时分布在两个势──找到链开始在两个势之间混合的临界温度──

5. **实现前向扩散过程。**Từ một chiều tín hiệu, ví dụ như sóng âm, sử dụng điều chỉnh tiếng ồn tuyến tính, dần dần thêm tiếng ồn trong 100 bước.

### 提示(Công cớ)

**练习 1。**Với 1000 giống.`random_walk_1d(10000, seed=i)`Và giữ vị trí cuối cùng của mỗi lần. Chọn xem giá trị trung bình có gần 0, tiêu chuẩn có gần 100, cũng như khoảng 68% vị trí cuối cùng có rơi giữa -100 đến 100 không.

**练习 2。**统计 số lần xuất hiện của mỗi từ đối với từ lân cận, sau đó phân chia mỗi dòng bằng tổng số lần của dòng, làm cho mỗi dòng của nó và là 1  sẽ truyền các矩阵`MarkovChain(transition_matrix, state_names)`Không được điều chỉnh`simulate`◊ kiểm tra mỗi đối tượng từ trong các bản xuất bản có xuất hiện trong bộ phận ngôn ngữ không?

**练习 3。**              $\exp(-\Delta / T)$ chấp nhận điểm khác, và sẽ làm mỗi bước sau $T$乘以一个因子 ((如 0.99) ⋅ trên một hàm có giá trị tối thiểu được biết,并将结果与精细网格搜索对比.

**练习 4。**梯度为 $4x(x^2 - 1)$, vì vậy truyền tải cho chúng ta`langevin_dynamics(grad_U, x0, dt, temperature, n_steps)`❖ nằm trong $x = 0$Độ cao của các vị trí là 1, do đó nhiệt độ thống kê từ 0,05 đến 1 giờ.$x$Các dấu hiệu thay đổi số lần, tìm kiếm số bắt đầu tăng nhiệt độ nhanh chóng.

**练习 5。**调用 `diffusion_forward(signal, 100)`, sẽ là bước cuối cùng của $\bar{\alpha}$计算为 $(1 - \beta_t)$    $\bar{\alpha}$远离 0, chỉ ra tín hiệu không phải là tiếng ồn đơn thuần, vì vậy hãy nâng cao `beta_end`✿ Đầu tiên dùng tiếng ồn thực sự để kiểm tra máy ✿:$(x_t - \sqrt{1 - \bar{\alpha}_t} \epsilon)/\sqrt{\bar{\alpha}_t}$必须精确恢复原始信号――

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- **Ho、Jain、Abbeel（2020）**:去噪散概率模型(Denoising Diffusion Probabilistic Models)。开启扩散模型变革的DDPM 论文,清晰推导前向与反向马尔可夫链。
- **Song 与 Ermon（2019）**: Thông qua ước tính phân bố dữ liệu được tạo thành xây dựng mô hình(Tình hình hóa tổng thể bằng cách ước tính các gradient phân phối dữ liệu)。 sử dụng các phương pháp dựa trên điểm số──
- **Roberts 与 Rosenthal（2004）**:一般状态空间马尔可夫链与MCMC 算法(General state space Markov chains and MCMC algorithms)  Giải thích MCMC 何时以及为何有效的理论──
- **Norris（1997）**Các chuỗi Markov (Markov Chains)  tiêu chuẩn giáo dục, bao gồm thu nhập, phân phối ổn định và lần đầu tiên đến thời gian.
- **Welling 与 Teh（2011）**Thông qua các bước tiến theo học của Bayez (Bayez) (Basean Learning via Stochastic Gradient Langevin Dynamics)
