# Profundidad Q 网络(Deep Q-Networks,DQN)

> En 2013, Mnih utilizó el formato original de entrenamiento individual de Q 学习网络, en siete versiones de Atari 游戏击败了所有经典强化学习智能体── en 2015 se expandió a 49 versiones de juego y se publicó en Nature, inaugurando la época de la profunda强化学习──DQN 就是 Q 学习加上三个让函数接近稳定的技巧──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 03（反向传播），阶段 9 · 04（Q 学习、SARSA）
**Time:** 约 75 分钟

## 问题(El problema)

La forma de aprendizaje Q necesita para cada estado (estilo, movimiento) en un solo almacenamiento Q 值.

Lo que parece, la solución es obvia: usar la red neuronal.$Q(s, a; \theta)$替代 Q 表──但这点只需要几十年才能实现──简单地把函数逼近用于Q 学习,会在致命三要素(Deadly Triad) 下发散:函数逼近 +自举 + 离策略学习──Mnih等(2013、2015) encontró tres técnicas de ingeniería de entrenamiento estable:

1. **经验回放（Experience Replay）** eliminar la correlación entre los traslados
2. **目标网络（Target Network）**结自举目标──
3. **奖励裁剪（Reward Clipping）**统一梯度幅度──

La DQN de Atari fue la primera vez que el mismo sistema de configuración, el mismo conjunto de superparámetros, se originó para resolver varias décadas de problemas de control.

## 概念(El concepto)

![DQN 训练循环：环境、回放缓冲区、在线网络、目标网络、贝尔曼 TD 损失](../assets/dqn.svg)

**目标。**DQN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

```math
L(\theta) = \mathbb{E}_{(s,a,r,s') \sim D}[ (r + \gamma \max_{a'} Q(s', a'; \theta^-) - Q(s, a; \theta))^2 ]
```

$\theta$= En línea, cada paso a través de la escala baja actualización.$\theta^-$= 目标网络, periodicidad desde $\theta$复制(约每10,000 步)$D$= 存储历史转移的回放缓冲区──

**按重要性排序的三个技巧：**

**经验回放。**Usando el círculo de la caja de seguridad`~10⁶`条转移, cada paso de entrenamiento es un pequeño lote de tiempo. Esto rompe la correlación temporal, ya que la continuidad es casi la misma; permite que la red pueda aprender repetidamente las transferencias de recompensas raras; también elimina la correlación de la actualización de la continuidad de gradientes.

**目标网络。**En ambos lados de la cuenca de Berlín utiliza la misma red.$Q(\cdot; \theta)$, hará que el objetivo se mueva en cada actualización, es equivalente a perseguir su propio funcionamiento. La solución es mantener la segunda red de control de la red.$Q(\cdot; \theta^-)$❖ Cada uno de los$C$步复制                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $\theta \to \theta^-$, que el objetivo de regreso se mantenga estable en la actualización de mil grados.$\theta^- \leftarrow \tau \theta + (1-\tau) \theta^-$(DDPG、SAC Uso) es un cambio más suave.

**奖励裁剪。**Atari  La amplitud de premios es de 1 a más de 1000 ∞$\lbrace-1, 0, +1 \rbrace$No es correcto hacerlo en tareas importantes de la magnitud de la recompensa; para el solo enfoque en números negativos, Atari es aplicable.

**双重 DQN（Double DQN）。**Hasselt(2016) Modificar la mayor variación: Using在线网络*选择*动作, using目标网络*评估*动作──

```math
\text{target} = r + \gamma Q(s', \arg\max_{a'} Q(s', a'; \theta); \theta^-)
```

Puede ser sustituido directamente, el efecto está mejor.

**其他改进（Rainbow，2017）：**优先回放(更多采样高 TD 误差转移) 、对偶架构(独立的 $V(s)$Y los resultados de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la cuadro de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cu

```figure
f3-dqn-stability
```

## 动手实现(Construirlo)

El código aquí sólo se utiliza en la base de datos estándar, no se necesita de numpy.

### 第 1 步:回放缓冲区(Pase 1: Puente de reproducción)

```python
class ReplayBuffer:
    def __init__(self, capacity):
        self.buf = []
        self.capacity = capacity
    def push(self, s, a, r, s_next, done):
        if len(self.buf) == self.capacity:
            self.buf.pop(0)
        self.buf.append((s, a, r, s_next, done))
    def sample(self, batch, rng):
        return rng.sample(self.buf, batch)
```

Atari utiliza aproximadamente 106 unidades de capacidad, igual que el DQN original.

### Paso 2: una pequeña red Q)

```python
class QNet:
    def __init__(self, n_in, n_hidden, n_actions, rng):
        self.W1 = [[rng.gauss(0, 0.3) for _ in range(n_in)] for _ in range(n_hidden)]
        self.b1 = [0.0] * n_hidden
        self.W2 = [[rng.gauss(0, 0.3) for _ in range(n_hidden)] for _ in range(n_actions)]
        self.b2 = [0.0] * n_actions
    def forward(self, x):
        h = [max(0.0, sum(w * xi for w, xi in zip(row, x)) + b) for row, b in zip(self.W1, self.b1)]
        q = [sum(w * hi for w, hi in zip(row, h)) + b for row, b in zip(self.W2, self.b2)]
        return q, h
```

Antes de la difusión: línea → ReLU → línea → 线性层―― ése es todo el red――

### 第 3 步:DQN 更新(Pase 3: la actualización de DQN)

```python
def train_step(online, target, batch, gamma, lr):
    grads = zeros_like(online)
    for s, a, r, s_next, done in batch:
        q, h = online.forward(s)
        if done:
            y = r
        else:
            q_next, _ = target.forward(s_next)
            y = r + gamma * max(q_next)
        td_error = q[a] - y
        accumulate_grads(grads, online, s, h, a, td_error)
    apply_sgd(online, grads, lr / len(batch))
```

Su estructura es la misma que la de la clase 4, sólo hay dos puntos diferentes:$Q(\cdot; \theta)$Contrarreación, en lugar de índice de uso;$Q(\cdot; \theta^-)$¿Qué es eso?

### 第 4 步: ciclo de la capa externa

Cada uno de ellos, según$Q(\cdot; \theta)$ adoptar ε-贪心动作, transferir en la zona de缓冲, tomar pequeñas cantidades, ejecutar una escala de actualización,并定期同步 $\theta^- \leftarrow \theta$❖ Modelo como:

```python
for episode in range(N):
    s = env.reset()
    while not done:
        a = epsilon_greedy(online, s, epsilon)
        s_next, r, done = env.step(s, a)
        buffer.push(s, a, r, s_next, done)
        if len(buffer) >= batch:
            train_step(online, target, buffer.sample(batch), gamma, lr)
        if steps % sync_every == 0:
            target = copy(online)
        s = s_next
```

En el mundo de la red de 16 dimensiones, el cuerpo inteligente tiene alrededor de 500 circuitos capaces de aprender casi las mejores estrategias. En Atari, su tamaño se ampliará a 200M, y se añadirá un volumen de red neuronal.

## 常见陷(Pitras)

- **致命三要素。**函数逼近 + 离策略 + 自举可能发散──DQN Usar objetivos de red y de regreso de alivio, los dos no se mueven──
- **探索。**ε 必须衰减, normalmente en el proceso de entrenamiento previo de aproximadamente el 10% de la reducción de 1.0 降至0.01── temprano exploración insuficiencia hace que Q 网络收到局部区域──
- **高估。**Para el ruido`max`El medio de producción siempre utiliza doble DQN.
- **奖励尺度。**La reducción o la reducción de las primas; la magnitud de la escala con la magnitud de las primas en proporción correcta.
- **回放缓冲区冷启动。**缓冲区积累数千条转移后再训练―― temprano sólo alrededor de 20 muestras de gradiente conducirá a la sobreadaptación―
- **目标同步频率。**过频约等于没有目标网络;过疏约等于使用陈旧目标──Atari DQN Cada 10.000 环境步骤同步── 经验规则是每训时域的约1/100 同步一次──
- **观测预处理。**Atari DQN 堆叠 4                                                                                                                                                                                                                                                           

## 实际应用(Use It)

En 2026 el DQN  es poco el método más avanzado, pero sigue siendo un referente de base para el algoritmo estratégico:

| 任务 | 首选方法 | 为什么不直接用 DQN？ |
|------|------------------|--------------|
| 类 Atari 的离散动作任务 | Rainbow DQN 或 Muesli | 框架相同，技巧更多。 |
| 连续控制 | SAC / TD3（阶段 9 · 07） | DQN 没有策略网络。 |
| 同策略 / 高吞吐量 | PPO（阶段 9 · 08） | 无需回放缓冲区，更易扩展。 |
| 离线强化学习 | CQL / IQL / Decision Transformer | 保守的 Q 目标，避免自举失控。 |
| 大型离散动作空间（推荐系统） | 带动作嵌入的 DQN，或 IMPALA | DQN 可用，配套改进很重要。 |
| 大语言模型强化学习 | PPO / GRPO | 面向序列而非单步，损失不同。 |

Estas experiencias todavía pueden ser transferidas. La re-reversión y la red de objetivos se presentan en SAC, TD3, DDPG, SAC-X, AlphaZero en el auto-reservación de las zonas de amortiguamiento y en todos los métodos de aprendizaje de la fuerza de la línea.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-dqn-trainer.md`¿Qué es esto ?

```markdown
---
name: dqn-trainer
description: 为离散动作强化学习任务生成 DQN 训练配置，包括缓冲区、目标同步、ε 调度与奖励裁剪。
version: 1.0.0
phase: 9
lesson: 5
tags: [rl, dqn, deep-rl]
---

给定一个离散动作环境（观测形状、动作数、时域、奖励尺度），输出：

1. 网络。架构（MLP / CNN / Transformer）、特征维度、深度。
2. 回放缓冲区。容量、小批量大小、预热样本数。
3. 目标网络。同步策略，每 C 步硬更新，或使用 τ 软更新。
4. 探索。ε 初值、终值、调度长度。
5. 损失。Huber 或均方误差（Mean Squared Error，MSE），梯度裁剪值，奖励裁剪规则。
6. 双重 DQN。默认开启，除非有明确理由禁用。

拒绝交付没有目标网络、没有回放缓冲区或 ε 恒为 1 的 DQN。拒绝连续动作任务，转用 SAC / TD3。若奖励范围超过单步均值的 10 倍，标记为需要裁剪或尺度归一化。
```

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, dibujar cada ciclo de recorrido curva;. ¿Cuántos recorridos después de la operación media superior a -10?
2. **中等。**禁用目标网络, en Berlín objetivos de ambos lados utilizan en línea.
3. **困难。**添加双重 DQN: 在线网络选择 `argmax a'`, objetivo de evaluación de la red. En la red de recompensas de ruido en el mundo se ejecutan 1.000 ciclos, comparado con activado y desactivado DQN doble,`Q(s_0, best_a)`En comparación con la realidad$V^{\ast}(s_0)$De la diferencia.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 深度 Q 网络（DQN） | “深度 Q 学习” | 使用神经 Q 函数、回放缓冲区和目标网络的 Q 学习。 |
| 经验回放（Experience Replay） | “打乱的转移” | 每次梯度更新都从环形缓冲区均匀采样，以消除数据相关性。 |
| 目标网络（Target Network） | “冻结自举” | 周期性复制 Q 并用于贝尔曼目标，稳定训练。 |
| 致命三要素（Deadly Triad） | “强化学习为何发散” | 函数逼近 + 自举 + 离策略 = 没有收敛保证。 |
| 双重 DQN（Double DQN） | “修复最大化偏差” | 在线网络选动作，目标网络评估动作。 |
| 对偶 DQN（Dueling DQN） | “V 和 A 输出头” | 分解 Q = V + A - mean(A)；输出相同，梯度流更好。 |
| Rainbow | “所有技巧” | 集 DDQN、PER、对偶架构、n 步、噪声网络及分布建模于一体。 |
| 优先经验回放（Prioritized Experience Replay，PER） | “优先回放” | 按 TD 误差幅度成比例采样转移。 |

## 延伸阅读(Lea más)

- [Mnih 等（2013）：使用深度强化学习玩 Atari](https://arxiv.org/abs/1312.5602): Opening in depth强化学习的 2013 año NeurIPS 研讨会论文──
- [Mnih 等（2015）：通过深度强化学习实现人类水平控制](https://www.nature.com/articles/nature14236): publicado en Nature 的 49 游戏 DQN 论文──
- [Hasselt、Guez、Silver（2016）：采用双 Q 学习的深度强化学习](https://arxiv.org/abs/1509.06461)¿Qué es eso?
- [Wang 等（2016）：对偶网络架构](https://arxiv.org/abs/1511.06581)Por lo tanto, no hay nada que hacer.
- [Hessel 等（2018）：Rainbow，组合深度强化学习改进](https://arxiv.org/abs/1710.02298)La mayoría de los casos, el trabajo de la empresa es de la industria.
- [Sutton 与 Barto（2018）：第 9 章，带函数逼近的同策略预测](http://incompleteideas.net/book/RLbook2020.pdf)El objetivo de DQN es controlar la red y la zona de caufragar de regreso.
- [CleanRL 的 DQN 实现](https://docs.cleanrl.dev/rl-algorithms/dqn/):消融研究使用单文件 DQN 参考实现,适合本课从零实现的版本对照阅读
