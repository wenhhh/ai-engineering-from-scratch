# 随机过程(Prozès stochastiques)

> Il existe des mathématiques qui se trouvent derrière le modèle de propagation.

**Type:** Learn
**Language:**Python
**Prerequisites:** 第 1 阶段，第 06–07 课（概率、贝叶斯）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 模拟一维和二维随机游走, vérification de la place de déplacement selon $\sqrt{n}$缩放
- Construire un modèle de chaîne de calcul par caractéristique de décomposition
- 实现 Metropolis-Hastings MCMC 和朗之万动力学, du point de vue de la distribution
- En lien avec le mouvement de Browning, expliquer comment le processus de diffusion de l'avant est généré

## 问题背景 (le problème)

De nombreux systèmes d'IA contiennent des casualités évoluant au fil du temps. Il n'est pas statique, mais une structure, un processus de développement, chaque étape dépendant de ce qui s'est passé.

语言模型逐个生成词元(Token), chaque词元都依赖先前上下文──模型输出概率分布,从中采样,然后继续──这是随机过程(Stochastic Process)──

Le modèle de diffusion (DIFUSION MODEL) donne progressivement à l'image un bruit accru jusqu'à ce qu'elle devienne un bruit pur; puis le processus de reversation, progressivement de reversation du bruit jusqu'à ce qu'une nouvelle image apparaisse.

强化学习(Reinforcement Learning,RL) intelligent (Agent) dans l'environnement prend des mesures, chaque action est dirigée vers un nouveau état à un certain taux de probabilité。 intelligent (Agent) dans le monde du cas échéant suit des mesures de cas échéant, l'ensemble du système est le processus de décision de Markov (MDP)。

La chaîne de Markov Monte Carlo (MCMC) est un pilier de la théorie de Béaïs, elle constitue une chaîne de Markov, qui rend sa distribution uniforme à celle de la distribution des expériences suivantes.

Ces méthodes sont basées sur quatre idées fondamentales:
1. Le plus simple processus de voyage
2. Chaîne de marque, avec le cas échéant de l'organisation de la matrice de transfert
3. L'activité de la circulation est en baisse.
4. Metropolis-Hastings, selon la répartition

## 核心概念 (Le concept)

### 随机游走(Random Walks)

De la position 0 à la sortie, chaque étape met une pièce équitable.

- Je suis passé .$n$步, position est $n$Je suis là.$\pm 1$La position d'attente est de 0, car le trajet est impartial; mais la distance d'attente du point d'origine est de 0,$\sqrt{n}$- Je suis en train de me faire plaisir.

Il est juste de se déplacer, il ne se déplace pas dans les deux sens, mais au fil du temps, il s'éloigne de son point de départ et de son point de départ.$n$步后的标准差为 $\sqrt{n}$Il y a une autre.

```
第 0 步：位置 = 0
第 1 步：位置 = +1 或 -1
第 2 步：位置 = +2, 0, 或 -2
...
第 100 步：距原点的期望距离 ~ 10 (sqrt(100))
第 10000 步：距原点的期望距离 ~ 100 (sqrt(10000))
```

**在二维中，**游走以相同的概率上、下、左、右移──到原点的距离相同按$\sqrt{n}$缩放, trajectories formées en forme de dessins de forme séparée

**为什么是 $\sqrt{n}$？**Chaque étape est réalisée avec la même probabilité de +1 ou -1$n$步后, position $S_n = X_1 + X_2 + \cdots + X_n$, chacun d' eux .$X_i$Pour$\pm 1$ Chaque étape est différente de 1, et chaque étape est indépendante, donc $\mathop{\mathrm{Var}}(S_n) = n$,标准差 = $\sqrt{n}$ Selon le théorème de la limite centrale,$S_n / \sqrt{n}$收到标准正态分布──

Cette sorte de$\sqrt{n}$缩放放在机器学习中无处不在──SGD 噪音按1/sqrt(batch_size) 缩放,嵌入维度按 $\sqrt{d}$La racine carrée est un signe indépendant de la quantité de croissance.

**与布朗运动的联系。**Pour faire le tour du monde$1/\sqrt{n}$, chaque heure de marche$n$- Je suis là.$n$趋向无穷时,游走收到布朗运动(Brownian Motion)$B(t)$Un processus de temps continu,$B(t)$服从平均值为 0 方差为 $t$La répartition normale.

Le mouvement de Browne est une base mathématique de propagation, utilisée pour décrire le mouvement de la partition dans le corps, ainsi que le processus de propagation du modèle de bruit.

**赌徒破产问题（Gambler's Ruin）。**随机游走从位置 $k$開始,在 0 和 $N$处设吸收边界──先到 $N$La probabilité est de 0, combien ?$P(\text{reach } N) = k/N$                                                                                                                                                                                                                                                              

### Markov Chains

La chaîne de Markov est un système de transition de l'état à un taux fixe de probabilité. La nature clé est que l'état suivant dépend uniquement de l'état actuel, et non de l'histoire.

```math
P(X_{t+1} = j \mid X_t = i, X_{t-1} = \ldots) = P(X_{t+1} = j \mid X_t = i)
```

C'est la propriété de Markov. Ça signifie que vous pouvez utiliser la matrice de transition.$P$décrire l'ensemble du processus d'activités:

```math
P[i][j] = \text{probability of going from state } i \text{ to state } j
```

$P$Le système doit être transféré dans un état.

**示例：天气。**

```
状态： 晴天 (0), 雨天 (1), 多云 (2)

P = [[0.7, 0.1, 0.2],    (若为晴天： 70% 晴天, 10% 雨天, 20% 多云)
     [0.3, 0.4, 0.3],    (若为雨天： 30% 晴天, 40% 雨天, 30% 多云)
     [0.4, 0.2, 0.4]]    (若为多云： 40% 晴天, 20% 雨天, 40% 多云)
```

De l'état de sortie, après de nombreuses transitions, la distribution d'état est reçue à la distribution stable (distribution stationnaire)$\pi$, satisfaire $\pi P = \pi$C'est le cas.$P$À la valeur de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche de la trace gauche.

Pour la chaîne de météo, la répartition est stable [0,55, 0,18, 0,27]。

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

**计算平稳分布。**Il y a deux façons:

1. **幂法（Power Method）：**La répartition initiale sera répliquée$P$Il y a suffisamment de temps pour que les gens puissent le recevoir.
2. **特征值法（Eigenvalue Method）：**Je veux le trouver .$P$Pour la valeur de la caractéristique 1 de la caractéristique gauche, c'est-à-dire$P^T$Pour les caractéristiques de la valeur 1.

Les deux méthodes exigent que la chaîne satisfaise les conditions de la réception.

**收敛条件。** satisfaire aux conditions suivantes, la chaîne de Markov est répartie à une distribution uniforme unique:
- **不可约（Irreducible）：**Chaque état peut être atteint par un autre état.
- **非周期（Aperiodic）：**La chaîne ne se compose pas d'un cycle fixe

La majorité des apprentissages de machine rencontrés répondent à ces deux conditions.

**吸收态（Absorbing State）。**Si vous entrez dans un état, vous ne quitterez jamais.$P[i][i] = 1$, cet état est l'absorption. L'absorption décrite un processus d'état terminé, par exemple la fin du jeu, le déclenchement de la clientèle, ou la séquence de mots jusqu'à la fin du texte.

**混合时间（Mixing Time）。**En termes formalisés, c'est le nombre de pas nécessaires qui se réduit à un niveau inférieur à la valeur de la distribution plane.$P$Le temps de l'intervalle est plus large, plus rapide, plus rapide.

### Avec le langage modèle de contact

语言模型的词元生成近似为马尔可夫过程──给定当前上下文,模型输出下一词元的分布──温度(温度) contrôle le degré de pointe de la distribution:

```math
P(\text{token}_i) = \frac{\exp(\text{logit}_i / \text{temperature})}{\sum_j \exp(\text{logit}_j / \text{temperature})}
```

- Température = 1,0: standard distribution
- Température < 1,0: plus pointe, plus déterminée
- Température > 1,0: plus plate, plus rapide
- Température $\to 0$:argmax,即贪心选择

Le taux de décomposition de la probabilité est le plus élevé.$k$个词元──Top-p(核采样,nucleus Sampling) dépassé$p$Les deux ont modifié la probabilité de transfert de Markoff.

### 布朗运动(Motion brownienne)

Le mouvement de Brown est le prolongement du temps de la course.$B(t)$Il y a trois qualités:
1. $B(0) = 0$
2. $B(t) - B(s)$服从平均值为 0 方差为 $t - s$La répartition des données, parmi lesquelles $t > s$
3. augmentation de la population en zone de superposition indépendante

Le mouvement de Browne est continuel mais il est inéluctable, il y a des mouvements à chaque échelle.

离散模拟中, à travers le sous-sort approximatif

```math
B(t + dt) = B(t) + \sqrt{dt} \, z, \quad \text{where } z \sim \mathcal{N}(0, 1)
```

$\sqrt{dt}$L'élargissement est très important, il est essentiel de mettre en œuvre des règles de confinement à chaque étape.

### 朗之万动力学 (Dynamique de Langévin)

梯度下降寻找函数最小值──朗之万动力学(Langevin Dynamics) 寻找与$\exp(-U(x)/T)$Répartition de la probabilité de la croissance, parmi lesquelles $U$est une fonction énergie,$T$C'est la température.

```math
x_{t+1} = x_t - dt \, \nabla U(x_t) + \sqrt{2 T \, dt} \, z_t
```

Les particules sont affectées par deux forces:
1. **梯度力**(le secteur de l'énergie)$-dt \cdot \nabla U$): comme la baisse de la température, à la baisse de l'énergie
2. **随机力**(le secteur de l'énergie)$\sqrt{2T dt} \cdot z$): à la recherche et à l'exploration

 température $T = 0$Lorsque la température est adaptée, les particules explorent le terrain énergétique et restent plus longtemps dans la zone basse énergie.

**与扩散模型的联系。**扩散模型的前向过程为:

```math
x_t = \sqrt{\alpha_t} \, x_{t-1} + \sqrt{1 - \alpha_t} \cdot \text{noise}
```

C'est une chaîne de marketing qui mélange progressivement les données et le bruit.$x_T$Il y a un bruit de plus en plus fort.

Le processus inversé du bruit vers les données, est également une chaîne de rotation, mais sa probabilité de transfert est prédite par le réseau de l'apprentissage neural.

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

### 马可夫链蒙特卡洛 (MCMC: Markov Chain Monte Carlo)

Parfois, vous avez besoin de la distribution.$p(x)$Ainsi, il peut obtenir une valeur, permettre de différer un facteur de constante, mais ne peut pas être pris directement.

**Metropolis-Hastings**构造一条平稳分布为 $p(x)$Je suis en train de vous dire:

1. De quelque part$x$ commencé
2. ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇                                                                                                                                                                                                                                                                                $Q(x' \mid x)$ proposer une nouvelle position $x'$
3. 计算接受比:$a = p(x') Q(x \mid x') / (p(x) Q(x' \mid x))$
4. É$\min(1, a)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x'$, sinon rester dans$x$
5. Récapitulatif

Si $Q$Pour la première fois, par exemple.$Q(x' \mid x) = Q(x \mid x') = \mathcal{N}(x, \sigma^2){}$, acceptée pour une simplification$a = p(x') / p(x)$                                                                                                                                                                                                                                                              

Dans des conditions tempérées, cette chaîne assure la réception.$p(x)$ Mais les propositions sont très proches de la même tendance, elles sont souvent rejetées, elles peuvent entraîner une réception lente.

**为什么有效。**接受比确保细致平衡(Réserve détaillée): située $x$Il n' a pas été transféré .$x'$La probabilité de la localisation est égale à la probabilité de la localisation.$x'$Il n' a pas été transféré .$x$Le taux de probabilité ∙$p(x)$Il y a donc suffisamment de processus, le modèle vient de$p(x)$Il y a une autre.

**实践注意事项：**
- **预热（Burn-in）：**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $N$个样本,链从起点到平稳分布需要时间.
- **抽稀（Thinning）：**Chaque jour$k$Il y a un autre type de conservation.
- **多链（Multiple Chains）：**De différents points de départ à plusieurs chaînes. Si la réception est répartie de la même manière, on obtient la preuve de réception.
- **接受率（Acceptance Rate）：**Pour le$d$Le taux d'acceptation le plus élevé est d'environ 23% (Roberts et Rosenthal, 2001): "trop élevé signifie que la chaîne ne bouge pas, trop bas signifie qu'elle refuse presque tout".

### La technologie de l'IA est un système de technologie de l'IA.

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

## 动手实现(Cachez-le)

### 第 1 步:随机游走模拟器(Étapes 1: Simulateur de marche aléatoire)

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

Un niveau de stockage accumulé, chaque étape est +1 ou -1,$n$La position de l'étape suivante est la somme de ces étapes et la différence entre elles.$n$La croissance est donc différente selon les normes.$\sqrt{n}$- Je suis en train de me faire plaisir.

### La chaîne de Markov est la deuxième étape.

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

La distribution est stable$P$Pour les caractéristiques de la valeur 1 de la taille de la caractéristique gauche.$P^T$Le tracé du tracé le trouve, car le tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé du tracé.

### 第 3 步:朗之万动力学(Étapes 3: Dynamique de Langevin)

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

La taille sera$x$ Propulsion vers une zone à faible énergie, empêchant le bruit de s'en prendre à elle-même.$\exp(-U(x)/\text{temperature})$C'est vrai.

### 第 4 步:Métropolis-Hastings (étape 4: Métropolis-Hastings)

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

L'algorithme propose un nouveau point, vérifie si sa probabilité est plus élevée, ou si la probabilité de la réussite est plus élevée que la probabilité de la réussite, puis répète-la. Pour une bonne mixation, le taux de réussite devrait être de 2350% 左右.

## 实际应用(Utilisez-le)

En pratique, on utilise une base de données mature pour réaliser ces algorithmes, mais la compréhension du mécanisme de régularisation et de régularisation est importante.

```python
import numpy as np

rng = np.random.RandomState(42)
walk = np.cumsum(rng.choice([-1, 1], size=10000))
print(f"Final position: {walk[-1]}")
print(f"Expected distance: {np.sqrt(10000):.1f}")
print(f"Actual distance: {abs(walk[-1])}")
```

### Utilisation de numpy 处理转移矩阵(numpy pour les matrices de transition)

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

La répartition initiale se répète$P$︎ suffisamment de fois après, peu importe où on commence, on obtient une distribution stable︎.

### Avec des liens avec des cadres réels)

- **PyTorch 扩散：**Une face en train de s' embrasser`diffusers`Le centre`DDPMScheduler`¢ réalisation de la chaîne de marche avant et contre
- **NumPyro / PyMC：**Utilisation du MCMC  pour effectuer des analyses, dont aucun échantillon de retour
- **Gymnasium（RL）：**environnement  étape  fonction définir le processus de décision de Markoff

### 验证马尔可夫链收(Vérifier la convergence de la chaîne Markov)

```python
import numpy as np

P = np.array([[0.9, 0.1], [0.3, 0.7]])

eigenvalues = np.linalg.eigvals(P)
spectral_gap = 1 - sorted(np.abs(eigenvalues))[-2]
print(f"Eigenvalues: {eigenvalues}")
print(f"Spectral gap: {spectral_gap:.4f}")
print(f"Approximate mixing time: {1/spectral_gap:.1f} steps")
```

谱间隙告诉你链忘初状态有多快――间隙为0.2 signifie environ 5 étapes mixte,间隙为0.01 signifie environ 100 étapes――运行长模拟前一定检查,混合缓慢的链会浪费算力――

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-stochastic-process-advisor.md`: aider à déterminer le problème adapté à quel type de processus cadres de conseils

## 关联知识(Connections)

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

扩散模型值得特别关注──去噪散概率模型(Dénoncer les modèles probabilistiques de diffusion,DDPM,Ho等,2020) définir une première ligne vers Markoff:

```math
q(x_t \mid x_{t-1}) = \mathcal{N}\left(x_t; \sqrt{1-\beta_t} \, x_{t-1}, \beta_t I\right)
```

Parmi eux $\beta_t$Pour la régulation du bruit.$T$- Je suis en train de faire ça.$x_T$Il est très proche de moi.$\mathcal{N}(0, I)$ Contrôle du processus par la prédiction du bruit

```math
p_\theta(x_{t-1} \mid x_t) = \mathcal{N}\left(x_{t-1}; \mu_\theta(x_t, t), \sigma_t^2 I\right)
```

Chaque étape de la génération est une étape apprise de la chaîne de données de Markov. Comprendre la chaîne de données de Markov, comprendre comment le modèle de diffusion génère des données et pourquoi il peut les générer.

La dynamique de Langévin (SGLD) réduira le petit échelon de volume en combinant le bruit du langé avec le bruit du langé. Il ne comptera pas le degré complet, mais utilise l'estimation du temps et l'ajout du bruit de la coordonnée. Avec le déclin du taux d'apprentissage, le SGLD passe de l'optimisation à la prise de modèle sans frais supplémentaires.

Le processus de développement de l'IA est un processus de formation qui se développe en fonction de la nature et de la nature de l'IA.

## 练习(Les exercices)

1. **模拟 1000 次、每次 10000 步的随机游走。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\sqrt{10000} = 100$La haute distribution.

2. **使用马尔可夫链构建文本生成器。**Dans le petit langage, on entraîne le nombre de fois où chaque mot est transféré vers le suivant, on construit le matrix de transfert.

3. **使用 Metropolis-Hastings 实现模拟退火（Simulated Annealing）。**À partir de la température élevée, il accepte presque toutes les propositions, puis progressivement la baisse de température, il accepte seulement les améliorations.

4. **比较不同温度的朗之万动力学。**De deux positions$U(x) = (x^2 - 1)^2$采样──低温时样本聚集在一个势,高温时分布在两个势──找出链开始在两个势之间混合的临界温度──

5. **实现前向扩散过程。**De signal à un niveau, par exemple, une vague de rythme, à l'aide de la régulation du bruit linéaire, on peut ajouter du bruit progressivement en 100 étapes.

### 提示(Des conseils)

**练习 1。**Avec 1000 graines à la mode.`random_walk_1d(10000, seed=i)`Il est possible de déterminer si la valeur moyenne de chaque examen est proche de 0, si la différence de référence est proche de 100, ainsi que si la position finale de 68% est entre -100 et 100

**练习 2。**统计每对相邻词的出现次数, puis de séparer chaque ligne par le total de la ligne, de sorte que chaque ligne soit de 1                                                                                                                                                                                                                                              `MarkovChain(transition_matrix, state_names)`Il n' a pas été utilisé`simulate`◊ Vérifiez si chaque mot de votre output est également présent dans le vocabulaire.

**练习 3。**É probabilité $\exp(-\Delta / T)$ accepter les points de plus, et faire chaque pas après $T$乘以一个因子 (如 0.99) ⋅ test sur une fonction de valeur minimale connue,并将结果与精细网格搜索对比.

**练习 4。**梯度为 $4x(x^2 - 1)$, et donc de le transmettre à`langevin_dynamics(grad_U, x0, dt, temperature, n_steps)` dans le centre$x = 0$La hauteur du sol est de 1, donc la température statistique est de 0,05 à 1 heure.$x$Les températures augmentent rapidement.

**练习 5。**调用 `diffusion_forward(signal, 100)`, et sera la dernière étape .$\bar{\alpha}$计算为 $(1 - \beta_t)$Le nombre de personnes.$\bar{\alpha}$远离0, indique que le signal n'est pas encore pur bruit, donc améliorez `beta_end`✿ D'abord, utilisez le bruit réel pour tester votre dégager.$(x_t - \sqrt{1 - \bar{\alpha}_t} \epsilon)/\sqrt{\bar{\alpha}_t}$Il faut préciser le signal d'origine.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- **Ho、Jain、Abbeel（2020）**Le modèle de diffusion de la probabilité de propagation du bruit est un modèle de propagation de la probabilité de propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la propagation de la
- **Song 与 Ermon（2019）**:En utilisant des méthodes de calcul basées sur les résultats, la modélisation générative est réalisée en calculant les gradients de la distribution des données.
- **Roberts 与 Rosenthal（2004）**: Général état espaceMarkoff et MCMC 算法(Général état de l'espace chaînes Markov et MCMC algorithmes)
- **Norris（1997）**Les chaînes de Markov sont des matériaux standard, couvrant la réception, la répartition et la première arrivée.
- **Welling 与 Teh（2011）**Le développement de l'apprentissage bayésien par la dynamique de Langévin au degré stochastique (STOCHASTIC)
