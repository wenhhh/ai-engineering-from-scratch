# 随机过程(Stochastic süreçler)

> Yapısal rastlantı: rastlantı, Markoff'un bağlantısı ve yayılma modelinin arkasındaki matematik.

**Type:** Learn
**Language:**Python
**Prerequisites:** 第 1 阶段，第 06–07 课（概率、贝叶斯）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 模拟一维和二维随机游走,验证位移按 $\sqrt{n}$缩放
- Markova zinciri simülatörü oluşturmak, özellikleri çözmek ile hesaplama düz dağılım
- Metropolis-Hastings MCMC ve Longin万动力学, hedef dağılımından
- Ön yönlü yayılma sürecini Browning hareketi ile bağlamak, ters yönlü süreçlerin veriyi nasıl ürettiğini açıklamak

## 问题背景 (Problem)

Birçok AI sistemi zamanla gelişen bir kasıtlılığı içerir.

语言模型逐个生成词元(Token),每个词元都依赖先前上下文──模型输出概率分布,从中采样,然后继续──这是随机过程(Stochastic Process)──

扩散模型 (Difusion Model) saf bir gürültü haline gelene kadar görüntüye yavaş yavaş gürültü verir; ardından, yeni bir görüntü ortaya çıkana kadar, yavaş yavaş gürültüye gider.

强化学习(Reinforcement Learning,RL) Zeki organ) Çevresinde harekete geçmek, her harekete belirli bir olasılıkla yeni bir duruma yönlendirilmek.

Markov zinciri Monte Carlo, MCMC) Bayes'in tahmininin bir sütunudur.

Bu yöntemler dört temel düşünceye dayanır:
1. 随机游走, en basit随机过程
2.  Markov zinciri,  Transfer matrix örgütlerinin kasıtlılığı ile
3. 朗之万动力学, 带噪音的梯度下降
4. Metropolis-Hastings, istedikleri gibi dağıtıldı

## 核心概念(Köncept)

### 随机游走(Random Walks)

0 konumundan çıkış, her adım bir adil para atıyor.

Geçmiş .$n$步, konum $n$个随机 $\pm 1$之和── 期望位置为0,因为游走无偏;但到原点的期望距离按 $\sqrt{n}$增长──

Bu, doğrusunun aksine, doğru bir yolla hareket eder, iki yönde de hareket etmez, ama zaman geçtikçe, başlangıç noktasından giderek uzaklaşır.$n$步后的标准差为 $\sqrt{n}$- Evet.

```
第 0 步：位置 = 0
第 1 步：位置 = +1 或 -1
第 2 步：位置 = +2, 0, 或 -2
...
第 100 步：距原点的期望距离 ~ 10 (sqrt(100))
第 10000 步：距原点的期望距离 ~ 100 (sqrt(10000))
```

**在二维中，**游走以相同的概率上、下、左、右移──到原点的距离相同按 $\sqrt{n}$缩放,轨迹形成类似分形图案──

**为什么是 $\sqrt{n}$？**Her adım aynı olasılıkla +1 veya -1 alır.$n$步后,位置 $S_n = X_1 + X_2 + \cdots + X_n$, her biri .$X_i$Çı$\pm 1$❖ Her adım farklılık 1 ve her adım bağımsızdır.$\mathop{\mathrm{Var}}(S_n) = n$,标准差 = $\sqrt{n}$△ merkez极限定理 (Makarap Sınır Teoremi)$S_n / \sqrt{n}$收到标准正态分布──

Bu tür .$\sqrt{n}$缩放放在机器学习中无处不在──SGD 噪音按1/sqrt(batch_size) 缩放,嵌入维度按 $\sqrt{d}$缩放──平方根 is an independent with quantity 相加 的标志──

**与布朗运动的联系。**Yürüyüşe devam et.$1/\sqrt{n}$, her saatte yürüyüşe$n$- Evet.$n$趋向无穷时,游走收到布朗运动(Brownian Motion)$B(t)$Bir süre devam eder.$B(t)$服从平均值为 0 方差为 $t$Doğru şekilde dağıtıldı.

Bron hareket, Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron hareketinin Bron   Bron     Bron      Bron                                                                                                                    

**赌徒破产问题（Gambler's Ruin）。**随机游走从位置 $k$開始,在 0 和 $N$处设吸收边界──先到 $N$0'dan farklı olarak, oranı ne kadar?$P(\text{reach } N) = k/N$ Bu sonuç basit ve güzel, (Martingale) teorisi ile ilişkilidir: adil olarak hareket etmek bir , gelecekteki beklenme değeri mevcut değere eşit olarak 

### 马尔可夫链(Markov Zincirleri)

Markov zinciri, sabit olasılıkla devletler arasında geçiş yapan bir sistemdir.

```math
P(X_{t+1} = j \mid X_t = i, X_{t-1} = \ldots) = P(X_{t+1} = j \mid X_t = i)
```

İşte bu Markov Properties'i. Değişiklik Matrix'i kullanılabilir.$P$Tüm hareket sürecini açıklayın:

```math
P[i][j] = \text{probability of going from state } i \text{ to state } j
```

$P$Her satırda 1 vardır, çünkü sistem bir devlete geçmelidir.

**示例：天气。**

```
状态： 晴天 (0), 雨天 (1), 多云 (2)

P = [[0.7, 0.1, 0.2],    (若为晴天： 70% 晴天, 10% 雨天, 20% 多云)
     [0.3, 0.4, 0.3],    (若为雨天： 30% 晴天, 40% 雨天, 30% 多云)
     [0.4, 0.2, 0.4]]    (若为多云： 40% 晴天, 20% 雨天, 40% 多云)
```

Herhangi bir durumdan çıkıp, birçok dönüşümden sonra, durum dağılımını eşit dağılım (Stansiyonar dağılım)$\pi$,满足 $\pi P = \pi$- Evet.$P$1'nin sol özellikleri için

                                                                                                                                                                                                                                                              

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

**计算平稳分布。**İki yöntem var:

1. **幂法（Power Method）：**Seçili başlangıç dağıtımı tekrar tekrar çarpır.$P$Yeterince çok kez, daha sonra da alacağız.
2. **特征值法（Eigenvalue Method）：**Aramak$P$1'nin sol özelliği, yani $P^T$1. değerinin özellikleri için.

İki yöntem bu zinciri karşılama koşullarını karşılamayı gerektiriyor.

**收敛条件。**满足下列条件时,马可夫链收获到唯一平稳分布:
- **不可约（Irreducible）：**Her durum diğer her durumdan gelebilir.
- **非周期（Aperiodic）：**Çekim sabit döngü döngüsüyle gerçekleşmez.

机器学习中遇到的大多数链满足这两个条件――

**吸收态（Absorbing State）。**Bir duruma girdiğinde asla ayrılmayacaksın.$P[i][i] = 1$, bu durum, akşayış biçimidir. Akşayış, oyun sonu, müşteri kaybı veya sözcük dizisi gibi bitmiş bir durumun sürecini tanımlar.

**混合时间（Mixing Time）。**链需要多少步才接近平稳分布?形式化地说,就是与平稳分布的总变差降至某值以下的步数.$P$Spektral Gap,1 减去特征值1 之外最大特征值模) kontrol karışık zaman,间隙越大,混合越快──

### 与语言模型的联系(Dil Modellerine Bağlantı)

语言模型的词元生成近似为马尔可夫过程──给定当前上下文,模型输出下一词元的分布──温度(温度) kontrol dağılımının 尖程度:

```math
P(\text{token}_i) = \frac{\exp(\text{logit}_i / \text{temperature})}{\sum_j \exp(\text{logit}_j / \text{temperature})}
```

- Sıcaklık = 1.0: standart dağılım
- Sıcaklık < 1,0: daha尖, daha kesin
- Temperatür > 1.0: daha düz, daha随机
-               $\to 0$:argmax,即贪心选择

En yüksek                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            $k$个词元──Top-p(核采样,Nucleus Sampling) kesim 截断为累计概率超过 $p$En az sözcük toplamı── ikisi de Markoff'un dönüşüm olasılığını değiştirmiştir──

### 布朗运动(Brownian Motion)

布朗运动是随机游走的连续时间极限──位置 $B(t)$Üç nitelik vardır:
1. $B(0) = 0$
2. $B(t) - B(s)$服从平均值为 0 方差为 $t - s$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $t > s$
3. Çevre bölgeleri birbirinden bağımsız

Bron hareketleri sürekli ama her bir ölçüde 动── var ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎; ︎;

离散模拟中,通过下式近似布朗运动:

```math
B(t + dt) = B(t) + \sqrt{dt} \, z, \quad \text{where } z \sim \mathcal{N}(0, 1)
```

$\sqrt{dt}$缩放 çok önemlidir, bu nedenle de her zaman kullanılabilmektedir.

### 朗之万动力学 (Langevin Dinamik)

梯度下降寻找函数最小值──朗之万动力学(Langevin Dinamik) 寻找与$\exp(-U(x)/T)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $U$- Enerji fonksiyonu,$T$- Evet, sıcaklık.

```math
x_{t+1} = x_t - dt \, \nabla U(x_t) + \sqrt{2 T \, dt} \, z_t
```

Partikel iki güçten etkilenir:
1. **梯度力**($-dt \cdot \nabla U$): Tıvda düşüş gibi düşük enerji bölgesine doğru ilerler.
2. **随机力**($\sqrt{2T dt} \cdot z$): Araştırma için her zamanki gibi yönlendirilir

 sıcaklık $T = 0$时,这就是纯梯度下降――高温时,它近似随机游走――温度合适时,粒子探索能量地形,并在低能量区域停留更久――

**与扩散模型的联系。**扩散模型的前向过程为:

```math
x_t = \sqrt{\alpha_t} \, x_{t-1} + \sqrt{1 - \alpha_t} \cdot \text{noise}
```

Bu, yavaş yavaş veri ve ses karıştırılmış bir Markov zinciri.$x_T$变为纯高的噪音──

Bu, bir Markov zinciri olarak da bilinir. Ancak, bu dönüşüm olasılığı, her adım eklenen gürültüyi ve sonra çıkarılan gürültüyü tahmin eder.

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

### 马尔可夫链蒙特卡洛(MCMC: Markov Chain Monte Carlo)

Bazen dağıtma ihtiyacı var.$p(x)$Örneğin, değer elde edebilir, bir sabit faktörün farklı olmasına izin verir, ancak doğrudan örneklenemez.

**Metropolis-Hastings**构造一条平稳分布为 $p(x)$- Evet.

1. Bir yerden.$x$Başlayın
2. 提议分布 (Tasavvvu dağıtım)$Q(x' \mid x)$Yeni bir pozisyon önerildi .$x'$
3. 计算接受比:$a = p(x') Q(x \mid x') / (p(x) Q(x' \mid x))$
4. E$\min(1, a)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x'$, yoksa kalır $x$
5. Şiddetli

Eğer $Q$Örneğin,$Q(x' \mid x) = Q(x \mid x') = \mathcal{N}(x, \sigma^2){}$, kabul edilebilir bir şekilde basitleştirilmiştir.$a = p(x') / p(x)$                                                                                                                                                                                                                                                              

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $p(x)$ Ancak, teklifler giderek daha fazla yayılıyor, daha fazla toplantı sıklıkla reddediliyor, hepsi de yavaş bir şekilde kabul edilmeye neden olabilir.

**为什么有效。**接受比确保细致平衡(Detaylı baki): $x$- Hayır , gitme .$x'$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x'$- Hayır , gitme .$x$概率──细致平衡 anlamı $p(x)$Bu yüzden yeterince adım atıldığında, örnekler ortaya çıkıyor.$p(x)$- Evet.

**实践注意事项：**
- **预热（Burn-in）：**丢弃前                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $N$个样本,链从起点到平稳分布需要时间──
- **抽稀（Thinning）：**Her zaman$k$个样本保留一个,然后下自相关――
- **多链（Multiple Chains）：**Farklı bir başlangıçtan çoklu zincirlere ulaşmak için bir dağıtım yapılırsa, bu da bir kanıt oluşturur.
- **接受率（Acceptance Rate）：**- Evet .$d$维高斯提议, en iyi kabul oranı yaklaşık %23'dir.

### AI 中的随机过程(AI'deki Stochastic Prosesler)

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

## 动手实现(Build It)

### 第 1 步:随机游走模拟器(Adım 1: Rastgele yürüyüş simülatörü)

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

Bir adım daha var, her adım +1 veya -1.$n$Bu adımların sonundaki konum bu adımların toplamı ve △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                                                                                                                                                      $n$线性增长, 标准差 $\sqrt{n}$增长──

### İkinci adım: Markov zinciri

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

Düzgün dağılımı $P$1'nin sol özellikleri için hesaplama.$P^T$Bu özellikleri bulur, çünkü sol özellikleri doğru yönlere dönüştürür.

### 第 3 步:朗之万动力学(Adım 3: Langevin dinamikleri)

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

梯度将 $x$ Düşük enerji bölgesine doğru ilerlerken, gürültü onu sıkışık hale getirmez.$\exp(-U(x)/\text{temperature})$- Tamam.

### 第 4 步:Metropolis-Hastings(Adım 4: Metropolis-Hastings)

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

Algoritme yeni bir nokta ortaya çıkarır, olasılığının daha yüksek olup olmadığını veya olasılıkla karşılaştırıldığında doğru oranla olasılığının kabul edilmesini kontrol eder ve tekrar tekrar eder.

## 实际应用(Use It)

Bu algoritmaları gerçekleştirmek için pratikte olgun bir kitle kullanılır, ancak inceleme ve düzenleme için anlama mekanizması çok önemlidir.

```python
import numpy as np

rng = np.random.RandomState(42)
walk = np.cumsum(rng.choice([-1, 1], size=10000))
print(f"Final position: {walk[-1]}")
print(f"Expected distance: {np.sqrt(10000):.1f}")
print(f"Actual distance: {abs(walk[-1])}")
```

### kullanım 处理转移矩阵 (geçiş matrisleri için kullanım)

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

İlk dağıtımı tekrar tekrar artır $P$︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎

### Gerçek çerçevelere bağlantılar)

- **PyTorch 扩散：**Sarılan Yüz`diffusers`Orta `DDPMScheduler`实现前向和反向马尔可夫链
- **NumPyro / PyMC：**MCMC'yi kullanmak için, Metropolis Hastings'i geliştirdik.
- **Gymnasium（RL）：**环境的步骤 函数定义  环境的步骤 函数定义 环境的步骤 函数 函数定义 环境的步骤 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数

### 验证马尔可夫链收(Markov zinciri yakınlığını doğrulayıcı)

```python
import numpy as np

P = np.array([[0.9, 0.1], [0.3, 0.7]])

eigenvalues = np.linalg.eigvals(P)
spectral_gap = 1 - sorted(np.abs(eigenvalues))[-2]
print(f"Eigenvalues: {eigenvalues}")
print(f"Spectral gap: {spectral_gap:.4f}")
print(f"Approximate mixing time: {1/spectral_gap:.1f} steps")
```

谱间隙告诉你链忘初始状态有多快――间隙为0.2 意思是大约5步混合,间隙为0.01 意思是大约100步――运行长模拟前一定要检查,混合缓慢的链会浪费算力――

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/prompt-stochastic-process-advisor.md`: yardımcı karar vermek için sorunlar hangi tür de zaman çerçevesinde kullanılır

## 关联知识(İlişkiler)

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

扩散模型值得特别关注──去噪扩散概率模型(Defusing Diffusion Probabilistic Models,DDPM,Ho等,2020) define一条前向马尔可夫链:

```math
q(x_t \mid x_{t-1}) = \mathcal{N}\left(x_t; \sqrt{1-\beta_t} \, x_{t-1}, \beta_t I\right)
```

İçlerinden $\beta_t$- Ses düzenini...$T$步后,$x_T$Yakınlık$\mathcal{N}(0, I)$❖ Nörolojik ağın parametreleşmesi:

```math
p_\theta(x_{t-1} \mid x_t) = \mathcal{N}\left(x_{t-1}; \mu_\theta(x_t, t), \sigma_t^2 I\right)
```

Her aşama üretimi öğrenilen bir Markov zincirinin bir parçasıdır. Markov zincirini anlamak, genişleme modeli nasıl veri ürettiğini ve neden veri ürettiğini anlayabilmektir.

随机梯度朗之万动力学(Stochastic Gradient Langevin Dynamics,SGLD) küçük miktarda 梯度下降与朗之万噪音结合――不计算完整梯度,而使用随机估算并添加经校准的噪音――随着学习率的衰退,SGLD,optimize geçişten örneklere, fazladan maliyetsiz olarak yaklaşımlı Bayes'in son deney örneklerini elde edebilmektedir―― bu, sinir ağlarından belirsizlik tahminlerini elde etmenin en basit yöntemlerinden biridir――

Bu bağlantıların anahtarı şu:随机过程不仅理论工具,也是现代 AI 系统内部的计算机械――调整LLM 温度,就是调整马尔可夫链;训练扩散模型,就是学习反转类似布朗运动的过程;运行贝叶斯推断,就是构建收到后验的链――

## 练习(Eğitimler)

1. **模拟 1000 次、每次 10000 步的随机游走。**図書最終位置分布,验证 it approximate to mean value 0 標準差 $\sqrt{10000} = 100$Yüksek dağılım.

2. **使用马尔可夫链构建文本生成器。**Küçük dil tercümesi üzerinde eğitim, her kelimenin bir sonraki kelimenin dönüşüm süresi için, yapılandırma dönüşüm matrası.

3. **使用 Metropolis-Hastings 实现模拟退火（Simulated Annealing）。**Yüksek sıcaklıktan başlayarak, neredeyse tüm önerileri kabul ederek, tekrar yavaş yavaş düşerken, sadece gelişmeleri kabul ederek, birçok yerlerde en az değerli işlevinin en az değerini aramak için kullanılır.

4. **比较不同温度的朗之万动力学。**İki  $U(x) = (x^2 - 1)^2$采样──低温时样本集聚在一个势,高温时分布在两个势──寻找链开始在两个势之间混合的临界温度──

5. **实现前向扩散过程。**Bir boyutlu sinyalden, örneğin, ızın dalgası, liner ses düzenlemesini kullanarak, 100 adım içinde yavaş yavaş gürültü eklemek. Sinyalın nasıl saf gürültüye dönüştüğünü göstermek. Bu süreçten basit bir gürültü çıkartıcıyı yeniden gerçekleştirmek, hatta sadece tahmin gürültüsünün basit versiyonunu azaltmak bile mümkündür.

### 提示(İşaretler)

**练习 1。**1000 tane tane tane tane tane.`random_walk_1d(10000, seed=i)`Ve her seferinde son konumunu korumak. Kontrol ortalama değerinin 0, standart farkın 100'e yakın olup olmadığını ve yaklaşık % 68'in son konumunun -100 ile 100 arasında düşüp düşmediğini kontrol etmek.

**练习 2。**统计对相邻词的出现次数,然后将每行除为该行的总次数,使每行之和为1――将矩阵传给`MarkovChain(transition_matrix, state_names)`Düzenleyici`simulate`Çekiniz çıkışta bulunan her bir komşu kelimenin de dil kütlesinde olup olmadığını kontrol edin.

**练习 3。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\exp(-\Delta / T)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $T$乘以一个因子 (如 0.99) ⋅ ∈ R ∈ R ∈ R ∈ R ∈ R ∈ R ∈ R ∈ R ∈ R

**练习 4。**梯度为 $4x(x^2 - 1)$Bu yüzden ona aktarılmalı.`langevin_dynamics(grad_U, x0, dt, temperature, n_steps)`❖ Yerinde$x = 0$处的势垒高度为1,因此统计温度 0.05 to 1 时$x$Bu yüzden, bu sıcaklık hızla yükselmeye başladı.

**练习 5。**调用 `diffusion_forward(signal, 100)`Son adımını atmak için.$\bar{\alpha}$计算为 $(1 - \beta_t)$- Evet.$\bar{\alpha}$远离0, sinyalin sadece gürültü olmadığı açıklandı, bu yüzden lütfen yükseltin `beta_end`İlk önce gerçek gürültü testini yap.$(x_t - \sqrt{1 - \bar{\alpha}_t} \epsilon)/\sqrt{\bar{\alpha}_t}$必須精确恢复原始信号──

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

## 延伸阅读(Daha Fazla Okumak)

- **Ho、Jain、Abbeel（2020）**DDPM 论文, klar klar klar推导前向与反向马尔可夫链──
- **Song 与 Ermon（2019）**:                                                                                                                                                                                                                                                              
- **Roberts 与 Rosenthal（2004）**Genel devlet uzay Markov zincirleri ve MCMC algoritmaları)
- **Norris（1997）**Markov Chains)                                                                                                                                                                                                                                                            
- **Welling 与 Teh（2011）**Bu nedenle, Bayesian öğrenimi, bir sonraki dönemlerde de genişletilmiş Bayesian öğrenim yöntemleri ile birlikte, bir sonraki dönemlerde de genişletilmiş Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, genişletilmiş Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile birlikte, Bayesian öğrenim yöntemleri ile ilgili bir ilişkilere ilişkilere ilişkin bir ilişkin olarak, Bayesian öğrenmek için, Bayesian öğrenim yöntemleri ile ilgili bir ilişkilere ilişkilere ilişkilere ilişkilere ilişkilere ilişkin bir ilişkilere ilişkin bir ilişkilere ilişkilere ilişkilere ilişkilere ilişkin bir ilişkilere de ilişkilere de ilişkilere de ilişkilere de ilişkilere de ilişkilere de ilişkilere de ilişkilere de ilişkilere de ilişkilere de ilişkilere de ilişkilere de ilişkilere de ilişkilere de ilişkilere de ilişkilere de ilişkilere de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de
