# 时序差分:Q 学习与 SARSA(Diferencia temporal  Q-Learning & SARSA)

> El método de Monte Carlo debe esperar el ciclo de terminación. La diferencia temporal, TD) se realiza a través de la estimación del valor del estado siguiente, cada paso después de que se actualice.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（MDP），阶段 9 · 02（动态规划），阶段 9 · 03（蒙特卡洛）
**Time:** 约 75 分钟

## 问题(El problema)

El método de Monte Carlo es efectivo, pero hay dos requisitos caros: el ciclo debe terminar, y sólo el regreso final se actualiza hasta el final. Si el ciclo dura 1.000 pasos, el MC debe esperar 1.000 pasos para hacer cualquier actualización.

动态规划恰好相反, adoptar la propia disposición de la diferencia de la forma, pero el modelo de requerimiento es conocido.

时序差分学习取两者长. 由单次转移                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $(s, a, r, s')$ Construir un solo objetivo $r + \gamma V(s')$, hacer $V(s)$Para acercarse, no se necesita un modelo, ni un ciclo completo.$V$Se introducirá una diferencia, pero la diferencia es mucho menor que la MC, y desde el primer paso se puede actualizar en línea.

Es el siguiente contenido de la etapa 9, todo el método moderno de aprendizaje de la fuerza química, incluyendo DQN、A2C、PPO y SAC de los puntos de cambio centrales, en el curso de un solo paso TD 更新之上叠加函数近近和各种技巧──

## 概念(El concepto)

![Q 学习与 SARSA：离策略的最大值与同策略的 Q(s', a')](../assets/td.svg)

**V 的 TD(0) 更新：**

```math
V(s) \leftarrow V(s) + \alpha [r + \gamma V(s') - V(s)]
```

方括号中量是 TD 误差 $\delta = r + \gamma V(s') - V(s)$, equivalente a MC en el medio .$G_t - V(s_t)$La versión en línea.$\alpha$满足 Robbins-Monro 条件($\sum \alpha = \infty$¿Qué es esto?$\sum \alpha^2 < \infty$), y todos los estados son visitados ilimitadamente.

**Q 学习（Q-learning）。**Un método de control de las estrategias de desprendimiento:

```math
Q(s, a) \leftarrow Q(s, a) + \alpha [r + \gamma \max_{a'} Q(s', a') - Q(s, a)]
```

`max`假设从                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $s'$起执行*贪心*策略, no importa lo que el cuerpo inteligente practique realizar acciones.                                                                                                                                                                                                                                                    $Q^{\ast}$〔Mnih 等(2015) se convertirá en Atari 上的深度 Q 学习(第 05 课) 』

**SARSA。**Un tipo de estrategia TD:

```math
Q(s, a) \leftarrow Q(s, a) + \alpha [r + \gamma Q(s', a') - Q(s, a)]
```

Su nombre proviene de la antigua$(s, a, r, s', a')$◊SARSA Utilize Smart Body siguiente paso* real* de la acción $a'$, en lugar de la avaricia .`argmax`¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡$\pi$de la $Q^\pi$¡ ¡ Qué !$\epsilon \to 0$时,极限为 $Q^{\ast}$¿Qué es eso?

**悬崖行走中的差别。**En las clásicas tareas de caminata por acantilado, el premio es de -100―Q. El aprendizaje de la escuela de -100―Q es el mejor camino a lo largo del borde del acantilado, pero el exploración es castigado ocasionalmente―SARSA Colocar el ruido en el valor Q, por lo que aprenderá a un camino seguro a lo largo del acantilado―a través de la formación, cuando$\epsilon \to 0$时两都达到最优―― en la práctica esto es importante: si la implementación está todavía en exploración, el comportamiento de SARSA es más conservado―

**期望 SARSA（Expected SARSA）。**¿ Qué ?$Q(s', a')$En el$\pi$Es un buen ejemplo.

```math
Q(s, a) \leftarrow Q(s, a) + \alpha [r + \gamma \sum_{a'} \pi(a' \mid s') Q(s', a') - Q(s, a)]
```

方差比SARSA更低,因为 no se necesita la toma $a'$El material de enseñanza moderno siempre lo hace como opción por defecto.

**n 步 TD 与 TD(λ)。**Espera .$n$步再举,就能在 TD(0) y entre MC 插值.$n=1$Sí, TD,$n=\infty$Es el MC.TD.$(1-\lambda)\lambda^{n-1}$Para todo$n$求加权平均──多数深度强化学习使用 3 到 20 之间 $n$¿Qué es eso?

```figure
qlearning-gridworld
```

## 动手实现(Construirlo)

### Se trata de un proyecto de ley de la Unión Europea que se desarrolla en el ámbito de la política de la corrupción.

```python
def sarsa(env, episodes, alpha=0.1, gamma=0.99, epsilon=0.1):
    Q = defaultdict(lambda: {a: 0.0 for a in ACTIONS})

    def choose(s):
        if random() < epsilon:
            return choice(ACTIONS)
        return max(Q[s], key=Q[s].get)

    for _ in range(episodes):
        s = env.reset()
        a = choose(s)
        while True:
            s_next, r, done = env.step(s, a)
            a_next = choose(s_next) if not done else None
            target = r + (gamma * Q[s_next][a_next] if not done else 0.0)
            Q[s][a] += alpha * (target - Q[s][a])
            if done:
                break
            s, a = s_next, a_next
    return Q
```

八行完成──与 Q 学习的唯一区别是目标值那一行──

### 第 2 步:Q 学习(Pase 2: aprendizaje de Q)

```python
def q_learning(env, episodes, alpha=0.1, gamma=0.99, epsilon=0.1):
    Q = defaultdict(lambda: {a: 0.0 for a in ACTIONS})
    for _ in range(episodes):
        s = env.reset()
        while True:
            a = choose(s, Q, epsilon)
            s_next, r, done = env.step(s, a)
            target = r + (gamma * max(Q[s_next].values()) if not done else 0.0)
            Q[s][a] += alpha * (target - Q[s][a])
            if done:
                break
            s = s_next
    return Q
```

`max`La definición de objetivos y comportamientos es la diferencia entre estrategia y abandono de estrategia.

### 第 3 步:学习曲线(Pase 3: curvas de aprendizaje)

Cada 100 recorridos registran un retorno medio.`code/main.py`de 4×4 网格世界中, configuración $\alpha=0.1, \epsilon=0.1$时, ambos se acercaron al mejor en unos 2.000 reúneos.

### 第 4 步:与 DP 真值比较(Pase 4: comparación con la verdad de DP)

运行价值 代 第 02 课) obtener $Q^{\ast}$, inspección$\max_{s,a} \lvert Q_{\text{learned}}(s,a) - Q^{\ast}(s,a) \rvert$◊ Normal de forma TD 智能体 en 4×4 网格世界运行后 10,000 回合, errores deben estar en `~0.5`En el interior.

## 常见陷(Pitras)

- **初始 Q 值很重要。**乐观初始化 负奖励任务中取                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 $Q = 0$En el caso de los países de la Unión Europea, el desarrollo de la economía de la Unión Europea es un factor importante.
- **α 调度。**Problema no estable utilizable número constante $\alpha$                                                                                                                                                                                                                                                              $\alpha_n = 1/n$ en teoría garantiza la recepción, pero en la práctica es demasiado lento; $\alpha$ Fija en `[0.05, 0.3]`,并监控学习曲线──
- **ε 调度。**Desde un valor superior$\epsilon=1.0$) comienza, disminuye hasta$\epsilon=0.05$无限探索下极限贪心(Cambioso en el límite con la exploración infinita,GLIE)
- **Q 学习中的最大化偏差。** $Q$Hay ruido,`max`算子上偏,导致高估──Hasselt's双 Q 学习(Double Q-learning,第05 课 DDQN 使用) con dos Q 表解决它──
- **不终止的回合。**TD                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- **状态哈希。**状态若为元组或张量,应使用可哈希键: con元组而非列表;浮点数元组应先舍入,而不是使用原值──

## 实际应用(Use It)

2026 años TD 方法的应用版图:

| 任务 | 方法 | 原因 |
|------|--------|--------|
| 小型表格环境 | Q 学习 | 直接学习最优策略。 |
| 同策略安全关键任务 | SARSA / 期望 SARSA | 探索时更保守。 |
| 高维状态 | DQN（阶段 9 · 05） | 神经网络 Q 函数，配合回放和目标网络。 |
| 连续动作 | SAC / TD3（阶段 9 · 07） | 对 Q 网络执行 TD 更新，策略网络输出动作。 |
| 大语言模型强化学习（基于奖励模型） | PPO / GRPO（阶段 9 · 08、12） | 演员—评论家架构，使用 GAE 得到 TD 风格优势。 |
| 离线强化学习 | CQL / IQL（阶段 9 · 08） | 加入保守正则化的 Q 学习。 |

En el artículo 2026 se menciona que la formación de la fuerza química es una expansión de la formación de la fuerza física o de la SARSA.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-td-agent.md`¿Qué es esto ?

```markdown
---
name: td-agent
description: 为表格或少量特征的强化学习任务选择 Q 学习、SARSA 或期望 SARSA。
version: 1.0.0
phase: 9
lesson: 4
tags: [rl, td-learning, q-learning, sarsa]
---

给定表格或少量特征的环境，输出：

1. 算法。Q 学习 / SARSA / 期望 SARSA / n 步变体。结合同策略与离策略区别和方差，用一句话说明理由。
2. 超参数。α、γ、ε 及衰减调度。
3. 初始化。Q_0 的值（乐观值或零）及理由。
4. 收敛诊断。目标学习曲线；若可用 DP，则检查 `|Q - Q*|`。
5. 部署注意事项。推理时探索将如何表现？是否需要 SARSA 的保守性？

拒绝将表格 TD 应用于超过 10⁶ 个状态的空间。没有最大化偏差警告时，拒绝交付 Q 学习智能体。标出训练全程将 ε 固定为 1.0 的智能体，因为它没有利用阶段。
```

## 练习(Ejercicios)

1. **简单。**En el mundo de 4×4 网格, se realiza el Q 学习 con SARSA── ejecutar 2.000 回合, dibujar curvas de aprendizaje( por 100 回合的平均回报)──¿Quién recibe más rápido?
2. **中等。**Construir un camino de desarrollo en el medio ambiente 4×12, último comportamiento 4×12, premio -100 并重置到起点)  Compare Q 学习和 SARSA's final strategy,分别截图展示路径──哪条更接近悬崖?
3. **困难。**实现双 Q 学习──在带噪声奖励的网格世界中(每步奖励加入 $\sigma=5$de alto ruido), muestra Q 学习 claramente alta estimación $V^{\ast}(0,0)$, y las dos Q aprenderán no.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| TD 误差（TD Error） | “更新信号” | $\delta = r + \gamma V(s') - V(s)$，即自举残差。 |
| TD(0) | “单步 TD” | 每次转移后，仅使用下一状态的估计更新。 |
| Q 学习（Q-learning） | “离策略强化学习入门” | 对下一状态动作取 `max` 的 TD 更新；无论行为策略如何，都学习 $Q^{\ast}$。 |
| SARSA | “同策略 Q 学习” | 使用实际下一动作进行 TD 更新，学习当前 ε-贪心 π 的 $Q^\pi$。 |
| 期望 SARSA（Expected SARSA） | “低方差 SARSA” | 用 π 下的期望替代采样的 $a'$。 |
| GLIE | “正确的探索调度” | 无限探索下的极限贪心，是 Q 学习收敛所需条件。 |
| 自举（Bootstrapping） | “在目标中使用当前估计” | TD 与 MC 的区别所在，会引入偏差，但大幅降低方差。 |
| 最大化偏差（Maximization Bias） | “Q 学习高估” | 对有噪声估计取 `max` 会向上偏；双 Q 学习可修复。 |

## 延伸阅读(Lea más)

- [Watkins 与 Dayan（1992）：Q 学习](https://link.springer.com/article/10.1007/BF00992698)El artículo se encuentra en el apartado "Propósito de la información".
- [Sutton 与 Barto（2018）：第 6 章，时序差分学习](http://incompleteideas.net/book/RLbook2020.pdf)La política de desarrollo de la economía de la Unión Europea es una de las principales prioridades de la economía de la Unión Europea.
- [Hasselt（2010）：双 Q 学习](https://papers.nips.cc/paper_files/paper/2010/hash/091d584fced301b442654dd8c23b3fc9-Abstract.html):修复最大化偏差──
- [Seijen、Hasselt、Whiteson、Wiering（2009）：期望 SARSA 的理论与实证分析](https://ieeexplore.ieee.org/document/4927542)El proyecto de ley de la ley de seguridad social (SARSA)
- [Rummery 与 Niranjan（1994）：使用连接主义系统的在线 Q 学习](https://www.researchgate.net/publication/2500611_On-Line_Q-Learning_Using_Connectionist_Systems)El trabajo de la SARSA fue publicado en el periódico de la Universidad de Chicago.
- [Sutton 与 Barto（2018）：第 7 章，n 步自举](http://incompleteideas.net/book/RLbook2020.pdf)El programa de formación de la Universidad de Madrid (PDO) se desarrolla en el ámbito de la educación y la formación profesional.
