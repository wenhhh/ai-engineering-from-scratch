# 随机过程(Processos stocásticos)

> Há estrutura de randomization: as matemáticas por trás do modelo de expansão.

**Type:** Learn
**Language:**Python
**Prerequisites:** 第 1 阶段，第 06–07 课（概率、贝叶斯）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 模拟一维和二维随机游走,验证位移按 $\sqrt{n}$缩放
- Construção de cadeia de modelo de Markov, através de características de descomposição calculada distribuição plana
- 实现 Metropolis-Hastings MCMC 和朗之万动力学, de uma distribuição de objetivos
- Para relacionar o processo de expansão para frente com o movimento de browning, explicar como o processo de expansão para frente gera dados

## 问题背景 (O problema)

Muitos sistemas de IA contêm o acaso de evolução ao longo do tempo. Não é um acaso estático, mas sim um acaso estruturado, que depende de cada passo do que aconteceu antes.

语言模型逐个生成词元(Token), cada palavra元都依先前上下文──模型输出概率分布,从中采样,然后继续──这是随机过程(Stochastic Process)──

Modelo de difusão) gradualmente dá a imagem a aumentar o ruído, até que ela se torne puro ruído; então reverso processo, gradualmente para ruído, até que surja uma nova imagem;.

强化学习(Reforço de Aprendizagem,RL) Inteligência (Agenta) em ambiente, cada movimento em determinado tipo de probabilidade direcionado para um novo estado.

A cadeia de Markov Monte Carlo (MCMC) é um pilar do teorema de Beyaz, que constrói uma cadeia de Markov, que faz com que sua distribuição seja equilibrada à distribuição posterior.

Estes métodos são baseados em quatro ideias fundamentais:
1. Como se fosse, o processo mais simples
2. Markovchains, com o acaso de organização de transferência de matrizes
3. A redução do volume de ruído
4. Metropolis-Hastings, de forma arbitrária

## 核心概念 (O conceito)

### 随机游走(Random Walks)

A partir da posição 0 sair, cada passo lançar uma moeda equitativa.

- Não .$n$步, posição é $n$个随机                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $\pm 1$之和── expectativa de posição é de 0, pois o movimento é imparcial; mas a expectativa de ponto de origem é de distância de acordo com $\sqrt{n}$- Não.

Isto é oposto ao intuito. O movimento é justo, não se move em duas direções, mas com o passar do tempo, ele vai descer de um ponto de partida e de outro.$n$步后的标准差为 $\sqrt{n}$- Não.

```
第 0 步：位置 = 0
第 1 步：位置 = +1 或 -1
第 2 步：位置 = +2, 0, 或 -2
...
第 100 步：距原点的期望距离 ~ 10 (sqrt(100))
第 10000 步：距原点的期望距离 ~ 100 (sqrt(10000))
```

**在二维中，**Os movimentos de direita e esquerda são iguais.$\sqrt{n}$缩放,轨迹形成类似分形的图案──

**为什么是 $\sqrt{n}$？**Cada passo com a mesma probabilidade recebe +1 ou -1$n$步后, posição $S_n = X_1 + X_2 + \cdots + X_n$, cada um deles .$X_i$Por$\pm 1$ Cada passo é igual a 1, e cada passo é independente, portanto $\mathop{\mathrm{Var}}(S_n) = n$,标准差 = $\sqrt{n}$△ base center极限定理 (Teorema do Limites Central),$S_n / \sqrt{n}$收到标准正态分布──

Esta espécie$\sqrt{n}$缩放在机器学习中无处不在──SGD 噪音按1/sqrt(batch_size) 缩放,嵌入维度按 $\sqrt{d}$缩放──平方根是独立随机量相加的标志──

**与布朗运动的联系。**Fazer o seu caminho.$1/\sqrt{n}$, por unidade de tempo$n$- Não.$n$趋向无穷时,游走收到布朗运动(Brownian Motion)$B(t)$Um processo de tempo continuado.$B(t)$服从平均值为 0 方差为 $t$De distribuição normal.

O movimento de Browning é uma base matemática de expansão, usada para descrever o movimento de partículas no fluxo, bem como o processo de ruído do modelo de expansão.

**赌徒破产问题（Gambler's Ruin）。**Como viajar de posição.$k$開始,在 0 和 $N$处设吸收边界──先到 $N$E a probabilidade de não 0 é quanto?$P(\text{reach } N) = k/N$                                                                                                                                                                                                                                                              

### 马尔可夫链(Markov Chains)

O sistema de transferência de probabilidade fixa entre estados é o seguinte: o estado seguinte depende apenas do estado presente, não da história.

```math
P(X_{t+1} = j \mid X_t = i, X_{t-1} = \ldots) = P(X_{t+1} = j \mid X_t = i)
```

É o que significa que podemos usar a Matriz de Transição.$P$descrição do processo de atividade:

```math
P[i][j] = \text{probability of going from state } i \text{ to state } j
```

$P$Cada linha de 1, porque o sistema deve se transferir para um estado.

**示例：天气。**

```
状态： 晴天 (0), 雨天 (1), 多云 (2)

P = [[0.7, 0.1, 0.2],    (若为晴天： 70% 晴天, 10% 雨天, 20% 多云)
     [0.3, 0.4, 0.3],    (若为雨天： 30% 晴天, 40% 雨天, 30% 多云)
     [0.4, 0.2, 0.4]]    (若为多云： 40% 晴天, 20% 雨天, 40% 多云)
```

De um estado arbitrário, após muitas mudanças, a distribuição de estado recebe para uma distribuição estática.$\pi$, satisfazer$\pi P = \pi$É isso.$P$Para a taxa de variação da variação de características de 1

Para a cadeia de clima, a distribuição estável é de [0,55, 0,18, 0,27]──, em geral, o tempo é de 55%.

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

**计算平稳分布。**Há duas formas:

1. **幂法（Power Method）：**A distribuição inicial será repetida$P$O que é que eu quero dizer?
2. **特征值法（Eigenvalue Method）：**寻找 $P$Para a taxa de variação do valor de 1 da taxa de variação da taxa de variação, isto é,$P^T$Para a taxa de variação de características de valor 1.

Os dois métodos exigem que a cadeia satisfaça as condições de receção.

**收敛条件。** satisface as seguintes condições, a cadeia de Markov recebe uma distribuição única e estável:
- **不可约（Irreducible）：**Cada estado pode chegar a qualquer outro estado.
- **非周期（Aperiodic）：**A cadeia não vai em ciclo fixo

A maioria das cadeias encontradas no aprendizado de máquinas satisfazem estas duas condições.

**吸收态（Absorbing State）。**Se entrar num estado, nunca sairá.$P[i][i] = 1$, este estado é o estado de absorção. A cadeia de absorção descreve um processo com estado de terminação, por exemplo, o fim do jogo.

**混合时间（Mixing Time）。**链需要多少步才接近平稳分布? 链需要多少步才接近平稳分布? 链需要多少步才才需要平稳分布? 链需要多少步才才需要平稳分布? 链需要多少步才需要平稳分布? 链需要多少步才需要平稳分布? 链需要多少步才需要平稳分布? 链需要多少步才需要步数? 链需要多少步才需要步数? 链需要多少步数? 链需要多少步步数? 链需要多少步数? 链需要多少步数? 链需要多少步数? 链需要多少步数? 链需要多少步数? 链需要多少步数? 链数? 链需要多少步数? 链数? 链数?$P$√ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √

### 与语言模型的联系(Conecção a Modelos de Língua)

语言模型的词元生成近似为马尔可夫过程──给定当前上下文,模型输出下一词元的分布──温度(temperatura) controle grau de distribuição:

```math
P(\text{token}_i) = \frac{\exp(\text{logit}_i / \text{temperature})}{\sum_j \exp(\text{logit}_j / \text{temperature})}
```

- Temperatura = 1,0: Standard Distribution
- Temperatura < 1,0: mais尖, mais determinado
- Temperatura > 1,0: mais plano, mais fácil
- Temperatura $\to 0$:argmax,即贪心选择

Top-k 采样截断为概率最高 $k$个词元──Top-p(核采样,Nucleus Sampling)$p$O conjunto de palavras mínimas. Ambas modificaram a probabilidade de transferência de dados.

### 布朗运动(Movimento Browniano)

O movimento de Brown é o limite de tempo de um movimento.$B(t)$Tem três características:
1. $B(0) = 0$
2. $B(t) - B(s)$服从平均值为 0 方差为 $t - s$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $t > s$
3. Não sobrepostos

O movimento de Brown continua, mas a sua forma é inevitável, em cada escala há movimentos.

离散模拟中, através do movimento de descida

```math
B(t + dt) = B(t) + \sqrt{dt} \, z, \quad \text{where } z \sim \mathcal{N}(0, 1)
```

$\sqrt{dt}$O envelhecimento é muito importante, originado em que o termo "centro" é usado como um "quadro de movimento".

### 朗之万动力学 (Dynamics de Langhevin)

梯度下降寻找函数最小值──朗之万动力学(Langevin Dynamics) 寻找与 $\exp(-U(x)/T)$Distribuição de probabilidade de um determinado número de casos.$U$é energia função,$T$É a temperatura.

```math
x_{t+1} = x_t - dt \, \nabla U(x_t) + \sqrt{2 T \, dt} \, z_t
```

As partículas são afectadas por duas forças:
1. **梯度力**($-dt \cdot \nabla U$): Como a gradiência de baixa, em direção a regiões de baixa energia
2. **随机力**($\sqrt{2T dt} \cdot z$): em direcção àquela que se desloque, para explorar

 temperatura $T = 0$Quando, é que a pura gradiência baixa. Quando a alta temperatura, é quase como o tempo de movimento. Quando a temperatura é adequada, as partículas exploram o terreno energético e permanecem na região de baixa energia por mais tempo.

**与扩散模型的联系。**扩散模型的前向过程为:

```math
x_t = \sqrt{\alpha_t} \, x_{t-1} + \sqrt{1 - \alpha_t} \cdot \text{noise}
```

É uma cadeia de dados que mistura dados e ruído.$x_T$- Não. - Não.

O processo reverso do ruído para os dados, também é uma cadeia de rotas, mas sua probabilidade de transferência é estimada pelo aprendizado em rede.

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

Às vezes, tens de te deslocar.$p(x)$Por exemplo, pode obter valor, permitindo diferir um constante, mas não pode ser tomado diretamente.

**Metropolis-Hastings**构造一条平稳分布为 $p(x)$- Não, não.

1. De alguma posição.$x$ começam
2. 提议分布 (Distribuição de propostas)$Q(x' \mid x)$ propõe nova posição $x'$
3. 计算接受比:$a = p(x') Q(x \mid x') / (p(x) Q(x' \mid x))$
4. É$\min(1, a)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x'$, se permanecer em$x$
5. O que é isso?

Se $Q$Para o que diz, por exemplo.$Q(x' \mid x) = Q(x \mid x') = \mathcal{N}(x, \sigma^2){}$, aceitação por simplificação$a = p(x') / p(x)$                                                                                                                                                                                                                                                              

Em condições de temperatura e de segurança, esta cadeia garante a receção.$p(x)$Mas a proposta é quase sempre rejeitada, o que pode levar a uma receita lenta.

**为什么有效。**接受比确保细致平衡(Detailed Balance): situado $x$Não se moveu$x'$de probabilidade, igual a localizada $x'$Não se moveu$x$O que significa "preferência"?$p(x)$É uma distribuição estável da cadeia.$p(x)$- Não.

**实践注意事项：**
- **预热（Burn-in）：**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $N$个样本,链从起点到平稳分布需要时间──
- **抽稀（Thinning）：**Cada um$k$O que é que é que é?
- **多链（Multiple Chains）：**Desde diferentes pontos de funcionamento, várias cadeias. Se a receita for distribuída de forma igual, obtém-se a prova de receita.
- **接受率（Acceptance Rate）：**Para o$d$维高斯提议, melhor taxa de aceitação de cerca de 23% (Roberts v Rosenthal, 2001) Too high significa cadeia quase inmovível, too low significa quase rejeitar tudo

### AI 中的随机过程(Processos stocásticos em IA)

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

## 动手实现(Construir)

### 第 1 步:随机游走模拟器(Passo 1: Simulador de caminhada aleatória)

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

Uma dimensão de acumulação de armazenamento, cada passo é +1 ou -1,$n$A posição posterior é a soma e a diferença entre estes passos.$n$O crescimento é de uma forma muito diferente.$\sqrt{n}$- Não.

### Segundo passo: cadeia de Markov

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

Está bem distribuído.$P$Para a taxa de variação de valores de 1 de características de esquerda.$P^T$O traço de um traço encontra-o, porque o traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de um traço de outro traço de um traço de um traço de um traço de um traço de um traço de outro traço de um traço de um traço de um traço de um traço de outro traço de um traço de um traço de um traço de um traço de outro traço de um traço de um traço de um traço de outro traço de um traço de um traço de um traço de um traço de um traço de um traço de outro.

### 第 3 步:朗之万动力学(Passo 3: Dinâmica de Langevin)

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

梯度将 $x$ impulsionar para a região de baixa energia, ruído impedir que seja preso.$\exp(-U(x)/\text{temperature})$É verdade.

### 第 4 步:Metropolis-Hastings(Passo 4: Metropolis-Hastings)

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

O algoritmo propõe um novo ponto, verifica se a probabilidade é maior, ou se a probabilidade é maior do que a probabilidade de uma relação positiva, e depois repete.

## 实际应用(Use It)

Na prática, os algoritmos são implementados através de uma biblioteca de dados mais maduros, mas o mecanismo de compreensão é muito importante para os processos de regulação e regulação.

```python
import numpy as np

rng = np.random.RandomState(42)
walk = np.cumsum(rng.choice([-1, 1], size=10000))
print(f"Final position: {walk[-1]}")
print(f"Expected distance: {np.sqrt(10000):.1f}")
print(f"Actual distance: {abs(walk[-1])}")
```

### Utilize numpy 处理转移矩阵(numpy para matrizes de transição)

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

A distribuição inicial será repetida$P$︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎

### Com relação a estrutura real (Connections to real frameworks)

- **PyTorch 扩散：**Abraçando o rosto`diffusers`Em meio`DDPMScheduler` realização da cadeia de marcos
- **NumPyro / PyMC：**Utilizando MCMC  fazer o seu cálculo, incluindo não-reformar a amostra
- **Gymnasium（RL）：**环境的步骤 函数定义 环境的步骤 函数定义 环境的步骤 函数定义 环境的步骤 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数

### 验证马尔可夫链收(Verificando a convergência da cadeia de Markov)

```python
import numpy as np

P = np.array([[0.9, 0.1], [0.3, 0.7]])

eigenvalues = np.linalg.eigvals(P)
spectral_gap = 1 - sorted(np.abs(eigenvalues))[-2]
print(f"Eigenvalues: {eigenvalues}")
print(f"Spectral gap: {spectral_gap:.4f}")
print(f"Approximate mixing time: {1/spectral_gap:.1f} steps")
```

谱间隙告诉你链忘初状态有多快――间隙为0.2 significa cerca de 5 步混合,间隙为0.01 significa cerca de 100 步――运行长模拟前一定要检查,混合缓慢的链会浪费算力――

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-stochastic-process-advisor.md`: ajudar a determinar o problema adaptado a qual tipo de processo frameworks de sugestões

## 关联知识(Conexões)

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

扩散模型值得特别关注──去噪散概率模型(Denoising Diffusion Probabilistic Models,DDPM,Ho等,2020) define一条前向马尔可夫链:

```math
q(x_t \mid x_{t-1}) = \mathcal{N}\left(x_t; \sqrt{1-\beta_t} \, x_{t-1}, \beta_t I\right)
```

Entre eles $\beta_t$Por um ruído moderado.$T$步后,$x_T$Quase como um substituto.$\mathcal{N}(0, I)$ Controlo processo por pré-processo de ruído

```math
p_\theta(x_{t-1} \mid x_t) = \mathcal{N}\left(x_{t-1}; \mu_\theta(x_t, t), \sigma_t^2 I\right)
```

Cada etapa da geração é um passo de aprendizagem da cadeia de dados.

随机梯度朗之万动力学(Stochastic Gradient Langevin Dynamics,SGLD) irá reduzir a menor escala de volume combinada com a menor escala de ruído. Não calculará a escala completa, mas usará estimativas随机并添加经校准的噪音. Com a diminuição da taxa de aprendizagem, a SGLD pode ser utilizada para obter amostras de avaliação de incerteza de uma rede neural.

 através destas ligações                                                                                                                                                                                                                                                            

## 练习(Exercícios)

1. **模拟 1000 次、每次 10000 步的随机游走。**Mapear a distribuição final de localização, verificando que é quase como um valor médio de 0 ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰                                                                                                                                                                                                                                                                                                            $\sqrt{10000} = 100$A alta distribuição.

2. **使用马尔可夫链构建文本生成器。**Em pequenos linguagens, treinamos para cada palavra, para a seguinte palavra, para a seguinte palavra, para a seguinte palavra.

3. **使用 Metropolis-Hastings 实现模拟退火（Simulated Annealing）。**Desde a alta temperatura, quase todos os propósitos são aceitos, e gradualmente reduzidos, apenas aceitos de melhoria.

4. **比较不同温度的朗之万动力学。**De duas posições$U(x) = (x^2 - 1)^2$采样──低温时样本聚集在一个势,高温时分布在两个势. 采样──高温时分布在两个势. 采样──低温时样本聚集在一个势,高温时分布在两个势. 采样──高温时时分布在两个势. 采样──低温时样本聚集在一个势,高温时分布在两个势. 采样──高温时分为两个势. 采样──高温时分为两个势. 采样──高温时分为两个势. 采样──高温时分为两个势. 采样──高温时分为两个势. 采样──高温时分为两个势. 采样──高温时分为两个势.

5. **实现前向扩散过程。**A partir de um sinal de dimensão, por exemplo, a onda de cordas começou, usando a regulação de ruído linear, aumentando o ruído gradualmente em 100 passos.

### 提示(Pensas)

**练习 1。**Usando mil sementes .`random_walk_1d(10000, seed=i)`E conservam a posição final de cada período. Verificam se o valor médio está próximo de 0, se a diferença está próximo de 100, e se cerca de 68% da posição final está entre -100 e 100.

**练习 2。**统计每对相邻词的出现次数,然后将每行除为每行的总次数,使每行之和为1――将矩阵传给 统计每行之和为1――将矩阵传给`MarkovChain(transition_matrix, state_names)`Não é necessário`simulate`◊ Verifique se cada par de palavras próximas da sua saída também estão presentes na linguagem.

**练习 3。**E probabilidade $\exp(-\Delta / T)$Aceitar o melhor e seguir em cada passo.$T$乘以一个因子 ((如 0.99) ⋅ em um teste em uma função de menor valor conhecido,并将结果与精细网格搜索对比──

**练习 4。**梯度为 $4x(x^2 - 1)$, por isso, transmitir-lhe .`langevin_dynamics(grad_U, x0, dt, temperature, n_steps)` Em posição de$x = 0$A altitude do local é de 1, portanto, a temperatura estatística é de 0,05 a 1 hora.$x$O número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes que o número de vezes o número de vezes que o número de vezes o número de vezes que o número de vezes o número de vezes que o número de vezes o número de vezes que o número de vezes o número de vezes o número de vezes que o número de vezes o número de vezes o número de vezes o que o número de vezes o número de vezes o que o número de vezes o número de vezes o número de vezes o que o número de vezes o número de vezes o número de vezes o que o número de vezes o que o número de vezes o número de vezes o número de vezes o que o número de vezes o número de vezes o número de vezes o número de vezes o número de vezes o número de vezes o que o número de vezes o que o número de vezes o número de vezes o que o número de vezes o número de vezes o que o que o número de vezes o número de vezes o que o número de vezes o que o número de vezes o que o que o número de vezes o que o que o número de vezes o número de vezes o número de vezes o que o que o número de vezes o que o número de vezes o que o que o o número de vezes o que o o o número de vezes o que o número de vezes o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o o

**练习 5。**调用 `diffusion_forward(signal, 100)`, e vai dar o último passo .$\bar{\alpha}$计算为 $(1 - \beta_t)$Se não é assim.$\bar{\alpha}$远离0,说明信号还不是纯噪音,所以请提高 `beta_end`Primeiro, teste o teu aparelho de ruído real.$(x_t - \sqrt{1 - \bar{\alpha}_t} \epsilon)/\sqrt{\bar{\alpha}_t}$必須精确恢复原始信号──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- **Ho、Jain、Abbeel（2020）**O modelo de probabilidade de difusão é o modelo de probabilidade de difusão.
- **Song 与 Ermon（2019）**A metodologia de modelagem gerativa é feita através da estimativa de dados distribuídos.
- **Roberts 与 Rosenthal（2004）**O sistema de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados
- **Norris（1997）**• • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • •
- **Welling 与 Teh（2011）**A aprendizagem básica através da dinâmica de Langevin em gradiente estocástico)
