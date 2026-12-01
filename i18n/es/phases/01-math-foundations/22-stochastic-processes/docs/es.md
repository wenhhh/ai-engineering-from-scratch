# 随机过程(Procesos estocásticos)

> Tiene una estructura de la arbitrariedad: las matemáticas detrás del modelo de la evolución de la cadena y la difusión de la cadena.

**Type:** Learn
**Language:**Python
**Prerequisites:** 第 1 阶段，第 06–07 课（概率、贝叶斯）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 模拟一维和二维随机游走,验证位移按 $\sqrt{n}$缩放
- Construir un modelo de cadena de marcos, mediante características de descomposición calculada distribución plana
- 实现 Metropolis-Hastings MCMC 和朗之万动力学, desde el objetivo de distribución
- Relacionar el proceso de expansión hacia adelante con el movimiento de Browning, explicar cómo el proceso hacia atrás genera datos

## 问题背景 (El problema)

Muchos sistemas de IA contienen la casualidad de evolucionar con el tiempo. No es una casualidad estática, sino una casualidad estructurada, en orden de desarrollo, cada paso depende de lo que ocurrió antes.

语言模型逐个生成词元(Token), cada palabra元都依先前上下文──模型输出概率分布,从中采样,然后继续──这是随机过程(Stochastic Process)──

Modelo de difusión) paso a paso a dar a la imagen el ruido hasta que se convierte en ruido puro; posteriormente proceso de reversión, paso a ruido hasta que surja una nueva imagen.

强化学习(Reforcement Learning,RL) Inteligente) En el entorno toma una acción, cada acción con cierta probabilidad se dirige hacia un nuevo estado.

La cadena de Marco Montecarlo (MCMC) es el pilar del teorema de Beyaz, que constituye una cadena de Marco, que hace que su distribución sea igual a la que se piensa en la distribución posterior.

Estos métodos se basan en cuatro ideas básicas:
1. 随机游走, el proceso más simple de随机
2. Markovchain, con la casualidad de la organización de la matriz de transferencia
3. 朗之万动力学, con el nivel de ruido bajando
4. Metropolis-Hastings, de distribución arbitraria

## 核心概念 (El concepto)

### 随机游走(Caminos aleatorios)

Desde la posición 0 salir, cada paso lanzar una moneda justa.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $n$步, posición es $n$个随机                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $\pm 1$之和── la posición de la expectativa es de 0, porque el desplazamiento es imparcial; pero la distancia de la expectativa del punto de partida es de acuerdo con $\sqrt{n}$增长── en el mismo lugar.

Esto es contrario a la intuición. La marcha es justa, no se desplaza en ambas direcciones, pero con el paso del tiempo, se aleja de su punto de partida y se aleja de ella.$n$步后的标准差为 $\sqrt{n}$¿Qué es eso?

```
第 0 步：位置 = 0
第 1 步：位置 = +1 或 -1
第 2 步：位置 = +2, 0, 或 -2
...
第 100 步：距原点的期望距离 ~ 10 (sqrt(100))
第 10000 步：距原点的期望距离 ~ 100 (sqrt(10000))
```

**在二维中，**游走以相同概率上、下、左、右移──到原点的距离相同按 $\sqrt{n}$缩放,轨迹形成类似分形的图案──

**为什么是 $\sqrt{n}$？**Cada paso tiene la misma probabilidad de obtener +1 o -1$n$步后, posición $S_n = X_1 + X_2 + \cdots + X_n$, cada uno de ellos $X_i$Por lo tanto ,$\pm 1$ Cada paso es diferente a uno y cada paso es independiente, por lo tanto $\mathop{\mathrm{Var}}(S_n) = n$,标准差 = $\sqrt{n}$△ Según el teorema del límite central,$S_n / \sqrt{n}$收到标准正态分布──

Esta clase de$\sqrt{n}$缩放在机器学习中无处不在──SGD 噪音按1/sqrt(batch_size) 缩放,嵌入维度按 $\sqrt{d}$La raíz cuadrada es un signo independiente de la cantidad de la misma.

**与布朗运动的联系。**Que el viaje pase por el camino$1/\sqrt{n}$, por cada unidad de tiempo$n$步── ahora $n$趋向无穷时,游走收到布朗运动(Brownian Motion)$B(t)$Un proceso continuo,$B(t)$服从平均值为 0 方差为 $t$La distribución de la naturaleza.

El movimiento de Browning es una base matemática de la difusión, utilizada para describir el movimiento de las partículas en el cuerpo, así como el proceso de ruido del modelo de difusión clave.

**赌徒破产问题（Gambler's Ruin）。**随机游走从位置 $k$开始,在 0 和 $N$处设吸收边界──先到 $N$¿Cuál es la probabilidad de que no sea 0?$P(\text{reach } N) = k/N$ Este resultado es simple y bueno, con (Martingale) Teoría : equitativo como el viaje es un , el futuro de la esperanza es igual al presente 

### 马尔可夫链(Markov Chains)

La cadena de Marco es un sistema de probabilidad fija de traslado entre estados. La naturaleza clave es: el estado siguiente depende sólo del estado actual, no de la historia.

```math
P(X_{t+1} = j \mid X_t = i, X_{t-1} = \ldots) = P(X_{t+1} = j \mid X_t = i)
```

Esto es la propiedad de Markov. Significa que se puede usar la matriz de transición.$P$ describir todo el proceso de movimiento:

```math
P[i][j] = \text{probability of going from state } i \text{ to state } j
```

$P$Cada línea de y es 1, porque el sistema debe transferirse a un estado.

**示例：天气。**

```
状态： 晴天 (0), 雨天 (1), 多云 (2)

P = [[0.7, 0.1, 0.2],    (若为晴天： 70% 晴天, 10% 雨天, 20% 多云)
     [0.3, 0.4, 0.3],    (若为雨天： 30% 晴天, 40% 雨天, 30% 多云)
     [0.4, 0.2, 0.4]]    (若为多云： 40% 晴天, 20% 雨天, 40% 多云)
```

De estado arbitrario de salida, después de muchas transformaciones, la distribución de estado recibe a distribución plana (distribución estacionaria)$\pi$, satisfacer$\pi P = \pi$Es una buena idea.$P$Para la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de carga de la carga de carga de la carga de la carga de carga de carga de carga de la carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de

对于天气链,平稳分布为 [0.55, 0.18, 0.27]──长期来看, independientemente de cómo sea el estado inicial,55% del tiempo es el día bueno──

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

**计算平稳分布。**Hay dos métodos:

1. **幂法（Power Method）：**Se puede hacer una distribución inicial arbitraria$P$, lo suficiente para que las generaciones posteriores reciban.
2. **特征值法（Eigenvalue Method）：**寻找  buscan$P$Para la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de carga de la carga de la carga de carga de carga de la carga de carga de carga de carga de carga$P^T$Para la respuesta a la característica de valor 1.

两种方法都要求该链满足收条件――

**收敛条件。** satisfactorio a las condiciones siguientes, la cadena de Marco se encuentra distribuida en forma uniforme:
- **不可约（Irreducible）：**Cada estado puede llegar desde otro estado arbitrario
- **非周期（Aperiodic）：** cadena no se fijará en un ciclo de ciclo

La mayoría de las cadenas de aprendizaje en máquinas cumplen con estas dos condiciones.

**吸收态（Absorbing State）。**Si entras en un estado, no te vas nunca.$P[i][i] = 1$, este estado es el estado de absorción. La cadena de absorción describe un proceso con estado de terminación, por ejemplo, el final del juego, el perdimiento de clientes, o la secuencia de palabras hasta que el texto termina con palabras.

**混合时间（Mixing Time）。**¿Cuántos pasos se necesitan para acercarse a la distribución plana?$P$La diferencia entre los diferentes tipos de diferencias de tiempo (espectral gap, 1 减除特征值, 减除特征值, 减除特征值, 减除特征值, 减除特征值, 减除特征值, 减除特征值, 减除特征值, 减除特征值, 减除特征值, 减除特征值, 减除值, 减除值, 减除值, 减除值, 减除值, 减除值, 减除值, 减除值, 减除值, 减除值, 减除值, 减除值, 减掉值, 减掉值, 减掉值, 减掉值, 减掉值, 减掉值, 减掉值, 减掉值, 减掉值, 减掉值, 减掉值, 减掉值, 减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,减值,

### 与语言模型的联系(conexión a Modelos de idiomas)

语言模型的词元生成近似为马尔可夫过程──给定当前上下文,模型输出下一词元的分布──温度(温度) control de la distribución de la punta grado:

```math
P(\text{token}_i) = \frac{\exp(\text{logit}_i / \text{temperature})}{\sum_j \exp(\text{logit}_j / \text{temperature})}
```

- Temperatura = 1,0: estándar distribución
- Temperatura < 1,0: más punta, más determinada
- Temperatura > 1,0: más plano, más con frecuencia
- Temperatura $\to 0$:argmax,即贪心选择

Top-k 采样截断为概率最高 $k$个词元──Top-p(核采样,Nucleus Sampling) recortó为累计概率超过 $p$Los dos han modificado la probabilidad de cambio de Markoff.

### 布朗运动(Movimiento de Brown)

El movimiento de la luz es el tiempo de la luz.$B(t)$Tiene tres características:
1. $B(0) = 0$
2. $B(t) - B(s)$服从平均值为 0 方差为 $t - s$La distribución de la normalidad, entre ellas $t > s$
3. incremento de la superficie de la región independiente de la otra

El movimiento de Brown es continuo pero en el lugar es inminente, en cada escala hay movimientos.

离散模拟中, 通过下式近似布朗运动:

```math
B(t + dt) = B(t) + \sqrt{dt} \, z, \quad \text{where } z \sim \mathcal{N}(0, 1)
```

$\sqrt{dt}$La reducción es muy importante, se deriva de la reducción de la cantidad de datos que se pueden utilizar en el movimiento de los centros.

### 朗之万动力学 (Dynamics de Langvin)

梯度下降寻找函数最小值──朗之万动力学(Langevin Dynamics) 寻找与 $\exp(-U(x)/T)$Distribución de probabilidad de la tasa de cambio, entre ellas $U$Es una función de energía,$T$Es la temperatura.

```math
x_{t+1} = x_t - dt \, \nabla U(x_t) + \sqrt{2 T \, dt} \, z_t
```

Las partículas son afectadas por dos fuerzas:
1. **梯度力**(El artículo$-dt \cdot \nabla U$): Como la escala baja se empuja hacia la zona de baja energía
2. **随机力**(El artículo$\sqrt{2T dt} \cdot z$): impulsar en cualquier dirección, para explorar

 temperatura $T = 0$Cuando, esto es la pura gradiencia baja. Cuando, en alta temperatura, se aproxima a la temperatura adecuada. Cuando, en la superficie de la energía, las partículas exploran y se quedan más tiempo en la zona de baja energía.

**与扩散模型的联系。**扩散模型的前向过程为:

```math
x_t = \sqrt{\alpha_t} \, x_{t-1} + \sqrt{1 - \alpha_t} \cdot \text{noise}
```

Es una cadena de intercambio de datos y ruido que mezcla gradualmente.$x_T$变为纯高的噪音──

El proceso reverso del ruido hacia el datos, también es una cadena de marcos, pero su probabilidad de transferencia es por el aprendizaje en la red de nervos.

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

A veces necesitas una distribución.$p(x)$Por ejemplo, puede obtener valor, permite un factor constante, pero no puede tomarlo directamente.

**Metropolis-Hastings**构造一条平稳分布为 $p(x)$El hombre de la calle.

1. Desde alguna posición$x$ empezar
2. 提议分布 (Distribución de las propuestas)$Q(x' \mid x)$ propone una nueva posición $x'$
3. 计算接受比:$a = p(x') Q(x \mid x') / (p(x) Q(x' \mid x))$
4. Es$\min(1, a)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x'$, si no se queda en$x$
5. ¿Qué es esto ?

Si es que$Q$Por ejemplo,$Q(x' \mid x) = Q(x \mid x') = \mathcal{N}(x, \sigma^2){}$, aceptación por simplificación$a = p(x') / p(x)$ sólo necesita la probabilidad de que la cantidad de veces se haya desvanecido.

En condiciones templadas, la cadena de seguridad recibe$p(x)$ Pero la propuesta se acerca a la modalidad de la transición, la repudiada frecuentemente, y puede provocar una recepción lenta.

**为什么有效。**接受比确保细致平衡(Relación detallada): en el$x$No se movió hasta$x'$La probabilidad de que se encuentre en la misma$x'$No se movió hasta$x$La probabilidad de equilibrio es la probabilidad de equilibrio.$p(x)$Es la distribución estable de la cadena. Por lo tanto, ha pasado por muchos pasos, el modelo viene de la misma.$p(x)$¿Qué es eso?

**实践注意事项：**
- **预热（Burn-in）：**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $N$个样本,链从起点到平稳分布需要时间.
- **抽稀（Thinning）：**Cada uno de ellos$k$个样本保留一个, y luego bajarse de su relación.
- **多链（Multiple Chains）：**Desde diferentes puntos de operación, varias cadenas. Si se recibe la misma distribución, se obtiene la prueba de recepción.
- **接受率（Acceptance Rate）：**¿ Qué ?$d$维高斯提议, la tasa de aceptación más alta es de alrededor del 23% (Roberts v Rosenthal, 2001) Too high significa que la cadena casi no se mueve, too low significa que casi se niega todo

### Procesos stocásticos en IA)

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

## 动手实现(Construirlo)

### 第 1 步:随机游走模拟器(Pase 1: Simulador de caminar aleatorio)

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

Un nivel de almacenamiento acumulado y, cada paso es +1 o -1,$n$La posición posterior de estos pasos es la suma y la diferencia entre ellos.$n$线性增长, por lo tanto, según los estándares$\sqrt{n}$增长── en el mismo lugar.

### Paso 2: cadena de Markov)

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

La distribución está estable$P$Para la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de la carga de carga de la carga de la carga de carga de carga de la carga de carga de carga de carga de carga$P^T$El tracto de la característica se encuentra, ya que se transforma en el tracto de la característica izquierda en el tracto de la derecha.

### Paso 3: Dinámica de Langevin)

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

梯度将                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $x$ Propulsión hacia la zona de baja energía, ruido evitar que se quede atrapado.$\exp(-U(x)/\text{temperature})$Es verdad.

### Se trata de un proyecto de investigación que se desarrolla en el ámbito de la salud y de la salud.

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

El algoritmo propone un nuevo punto, comprueba si su probabilidad es mayor, o si la probabilidad es mayor que la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de

## 实际应用(Use It)

En la práctica se utilizan bases de datos para lograr estos algoritmos, pero el mecanismo de comprensión para la regulación y la regulación es importante.

```python
import numpy as np

rng = np.random.RandomState(42)
walk = np.cumsum(rng.choice([-1, 1], size=10000))
print(f"Final position: {walk[-1]}")
print(f"Expected distance: {np.sqrt(10000):.1f}")
print(f"Actual distance: {abs(walk[-1])}")
```

### Uso de numpy 处理转移矩阵(numpy para matrices de transición)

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

Se distribuirá inicialmente$P$── suficiente tiempo después, sin importar de dónde comience, todo se acogerá a una distribución plana── ése es el proceso de búsqueda de la principal forma de la magnitud de la característica ──────

### Las conexiones con los marcos reales)

- **PyTorch 扩散：**Un rostro abrazador .`diffusers`En el centro`DDPMScheduler`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- **NumPyro / PyMC：**Utilizando MCMC  realizar el análisis, entre ellos no se retorna muestras
- **Gymnasium（RL）：**环境的步骤 函数定义 马尔可夫 proceso de decisión

### 验证马尔可夫链收(Verificando la convergencia de la cadena de Markov)

```python
import numpy as np

P = np.array([[0.9, 0.1], [0.3, 0.7]])

eigenvalues = np.linalg.eigvals(P)
spectral_gap = 1 - sorted(np.abs(eigenvalues))[-2]
print(f"Eigenvalues: {eigenvalues}")
print(f"Spectral gap: {spectral_gap:.4f}")
print(f"Approximate mixing time: {1/spectral_gap:.1f} steps")
```

谱间隙告诉你链忘初状态有多快――间隙为0.2 significa aproximadamente 5 pasos mezclado,间隙为0.01 significa aproximadamente 100 pasos――运行长模拟前一定要检查,混合缓慢的链会浪费算力――

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-stochastic-process-advisor.md`: ayudar a juzgar el problema adecuado ¿qué tipo de marco de proceso de paso?

## 关联知识(Conexiones)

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

扩散模型值得特别关注──去噪散概率模型(Denoying Diffusion Probabilistic Models,DDPM,Ho等,2020) define una条前向马尔可夫链:

```math
q(x_t \mid x_{t-1}) = \mathcal{N}\left(x_t; \sqrt{1-\beta_t} \, x_{t-1}, \beta_t I\right)
```

Entre ellos $\beta_t$Por el ruido.$T$步后,$x_T$Aproximadamente$\mathcal{N}(0, I)$ Contrastir el proceso por la predicción de ruido de la parámetros de la red neuronal:

```math
p_\theta(x_{t-1} \mid x_t) = \mathcal{N}\left(x_{t-1}; \mu_\theta(x_t, t), \sigma_t^2 I\right)
```

Cada paso de generación es un paso de aprendizaje de la cadena de datos. Comprender la cadena de datos, es comprender cómo el modelo de generación de datos se genera y por qué puede generar datos.

随机梯度朗之万动力学(Stochastic Gradient Langevin Dynamics,SGLD) reducirá el gradiente de la pequeña cantidad de volumen en combinación con el ruido de la longitud de la cantidad de ruido.

El proceso de aprendizaje no es sólo un instrumento teórico, sino también un mecanismo de cálculo interno del sistema moderno de IA.

## 练习(Ejercicios)

1. **模拟 1000 次、每次 10000 步的随机游走。**Mágrame la distribución de la posición final, verifique que es casi como el valor medio 0 标准差 $\sqrt{10000} = 100$De alta distribución.

2. **使用马尔可夫链构建文本生成器。**En el pequeño lenguaje, entrenar, para cada palabra estadística a la siguiente palabra de la cantidad de transmisiones, construir la matriz de transmisiones.

3. **使用 Metropolis-Hastings 实现模拟退火（Simulated Annealing）。**Desde la temperatura alta, casi todos los propósitos se aceptan, y luego se disminuye gradualmente, sólo se aceptan mejoras.

4. **比较不同温度的朗之万动力学。**Desde el punto de vista$U(x) = (x^2 - 1)^2$采样──低温时样本聚集在一个势,高温时分布在两个势──找出链开始在两个势之间混合的临界温度──

5. **实现前向扩散过程。**Desde una dimensión de señal, por ejemplo, la onda de la cuerda, utilizando la regulación del ruido lineal, se puede añadir el ruido gradualmente en 100 pasos.

### 提示(Intigo)

**练习 1。**Con 1000 semillas en uso.`random_walk_1d(10000, seed=i)`No se conserva la posición final de cada período. Se observa si el valor medio del examen se acerca a 0, si la diferencia está cerca de 100, y si el 68% de la posición final se encuentra entre -100 y 100o.

**练习 2。**统计 cada vez que aparece una palabra en la que se encuentre, luego se divide cada línea en la cantidad total de veces que se encuentran en la misma, y se transmite cada línea en 1 ⋅`MarkovChain(transition_matrix, state_names)`No se ha utilizado`simulate`◊ Revisa si cada par de palabras de tu salida se encuentra en el lenguaje.

**练习 3。**Es probable que$\exp(-\Delta / T)$ acepta los puntos más difíciles y luego de cada paso $T$乘以一个因子 (如 0.99) ⋅ en una función de un valor mínimo conocido,并将结果与精细网格搜索对比.

**练习 4。**梯度为 $4x(x^2 - 1)$, por lo tanto, transmitir a`langevin_dynamics(grad_U, x0, dt, temperature, n_steps)` en el lugar$x = 0$La altura de la posición es de 1, por lo que la temperatura estadística es de 0,05 a 1 hora.$x$Los símbolos cambian de frecuencia, la búsqueda de cuentas comienza a aumentar rápidamente la temperatura.

**练习 5。**调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `diffusion_forward(signal, 100)`, y será el último paso de $\bar{\alpha}$计算为 $(1 - \beta_t)$De la cantidad de... si.$\bar{\alpha}$远离0,说明信号还不是 puro ruido, por lo tanto, por favor, mejore `beta_end`❖ Primero, prueba tu dispositivo de ruido real.$(x_t - \sqrt{1 - \bar{\alpha}_t} \epsilon)/\sqrt{\bar{\alpha}_t}$必须精确恢复原始信号──

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- **Ho、Jain、Abbeel（2020）** Desarrollo de la probabilidad de la difusión                                                                                                                                                                                                                                                         
- **Song 与 Ermon（2019）**                                                                                                                                                                                                                                                              
- **Roberts 与 Rosenthal（2004）**                                                                                                                                                                                                                                                              
- **Norris（1997）**La cadena de marcos (Markov Chains) ∼ estándares de material, abarcan la recepción ∼ distribución plana y el primer tiempo de llegada ∼
- **Welling 与 Teh（2011）** a través de la escala de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la evolución de la
