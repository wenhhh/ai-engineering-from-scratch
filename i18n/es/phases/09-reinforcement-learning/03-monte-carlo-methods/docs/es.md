# 蒙特卡洛方法:从完整回合中学习(Métodos de Monte Carlo  Aprendizaje de los episodios completos)

> 动态规划需要模型,蒙特卡洛方法 (Monte Carlo, MC) 只有回合, 运行策略,观察回报,取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其后的基本的关键.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（MDP），阶段 9 · 02（动态规划）
**Time:** 约 75 分钟

## 问题(El problema)

La planificación es muy buena, pero supongamos que puedes consultar cada estado y movimiento.$P(s' \mid s, a)$◊ el mundo real casi no está satisfecho con este punto. ◊ los dispositivos no pueden resolver la distribución de las imágenes de la máquina después de la aplicación de la función de la función de la máquina; el algoritmo de fijación de precios no puede responder a los clientes; el modelo de grandes idiomas no puede enumerar una palabra después de la función de la máquina.

Necesitas un método que sólo requiera que pueda utilizarse en el ambiente.`s_0, a_0, r_1, s_1, a_1, r_2, …, s_T`, reutilice su estimación de valor.

La transición del DP al MC es importante en el pensamiento: desde el modelo conocido + 精确备份*转向*采样轨迹 + 平均回报*。 el diferencial se ha incrementado, pero el alcance de aplicación se ha ampliado considerablemente。 después de este curso todos los algoritmos de aprendizaje de la fuerza química, incluidos los tiempos de diferenciación, incluyen la diferencia temporal, TD)、Q aprendizaje、REINFORCE、PPO、GRPO, en esencia son estimadores de la carga, algunos se superponen sobre esta base para el bootstrapping (Bootstrapping)。

## 概念(El concepto)

![蒙特卡洛：执行轨迹、计算回报并取平均；首次访问与每次访问的比较](../assets/monte-carlo.svg)

**一句话概括核心思想：** $V^\pi(s) = \mathbb E_\pi[G_t \mid s_t = s] \approx (1/N) \sum_i G^{(i)}(s)$, entre ellos $G^{(i)}(s)$Es en estrategia.$\pi$Siguiente visita$s$后观测到的回报──

**首次访问与每次访问 MC。**Si un recuerdo de varias visitas estado $s$, la primera visita MC sólo incluye la primera visita de los clientes; cada visita MC  cuenta todas las visitas. La primera visita MC es imparcial; cada visita MC en un ciclo limitado puede ser un poco imparcial, ya que tiene un promedio de los resultados de cada ciclo, y este número puede estar relacionado con los resultados, pero a medida que el número de visitas se vuelve infinito, ambos se reciben.$V^\pi(s)$ Primer visit 更多易分析,样本独立同分布,iid; por primera visit 更多的数据, en la práctica normalmente se reciben 更多快──

**增量均值（Incremental Mean）。**无需存储全部回报, sólo necesita actualizar el valor medio de la operación:

```math
V_n(s) = V_{n-1}(s) + (1/n) [G_n - V_{n-1}(s)]
```

整理为 $V_{\text{new}} = V_{\text{old}} + \alpha \cdot (\text{target} - V_{\text{old}})$, entre ellos $\alpha = 1/n$¿Qué es eso?$1/n$换成常数步长                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       $\alpha \in (0, 1)$, se puede seguir$\pi$                                                                                                                                                                                                                                                              

**探索现在成为问题。**DP 通过枚举遍历每个状态,MC sólo puede ver el estado de la estrategia 访问.$\pi$Es cierto que una gran parte del espacio de estado es imposible de tomar, la estimación de valor es siempre nula.

1. **探索性起点（Exploring Starts）。**Cada ciclo de la máquina puede ser cubierto de forma segura, pero en la práctica no es real, por ejemplo, no puede volver a colocarse en cualquier estado.
2. **ε-贪心（ε-greedy）。**Comparado con el actual Q 贪心行动, pero con probabilidad $\epsilon$选择随机动作──渐近地, todos los estados 动作对都能得到采样──
3. **离策略 MC（Off-policy MC）。**En estrategias de comportamiento$\mu$Se recopilan datos, a través de la importancia de la muestra.$\pi$◊ La diferencia es mayor, pero se ha conectado a DQN y se utiliza el método de la zona de caufada de regreso ◊

**蒙特卡洛控制（Monte Carlo Control）。**像策略代一样执行评估 → 改进 → 评估, pero evaluar basándose en el siguiente modelo:

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $\pi$, conseguir un recuerdo.
2. Según el reporte de la actualidad$Q(s, a)$¿Qué es eso?
3. ¿ Qué ?$\pi$ devenir en relación $Q$De la estrategia de la corrupción.
4. Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re: Re:

En condiciones templadas, cada uno de ellos fue visitado de forma ilimitada.$\alpha$满足 Robbins-Monro 条件), en la probabilidad de 1 收到 $Q^{\ast}$Y $\pi^{\ast}$¿Qué es eso?

```figure
epsilon-greedy
```

## 动手实现(Construirlo)

### Se trata de un proyecto de investigación que se desarrolla en el ámbito de la seguridad y la seguridad de los trabajadores.

```python
def rollout(env, policy, max_steps=200):
    trajectory = []
    s = env.reset()
    for _ in range(max_steps):
        a = policy(s)
        s_next, r, done = env.step(s, a)
        trajectory.append((s, a, r))
        s = s_next
        if done:
            break
    return trajectory
```

No necesito un modelo, sólo necesito.`env.reset()`Y `env.step(s, a)` El entorno es el mismo que el gimnasio, pero se ha hecho una reducción.

### Sección 2: Recuerdos de cálculo

```python
def returns_from(trajectory, gamma):
    returns = []
    G = 0.0
    for _, _, r in reversed(trajectory):
        G = r + gamma * G
        returns.append(G)
    return list(reversed(returns))
```

单次遍历, complejidad por $O(T)$ Reversa hacia el$G_t = r_{t+1} + \gamma G_{t+1}$避免重复求和──

### 第 3 步:首次访问 MC 评估(Etapia 3: evaluación de la primera visita MC)

```python
def mc_policy_evaluation(env, policy, episodes, gamma=0.99):
    V = defaultdict(float)
    counts = defaultdict(int)
    for _ in range(episodes):
        trajectory = rollout(env, policy)
        returns = returns_from(trajectory, gamma)
        seen = set()
        for t, ((s, _, _), G) in enumerate(zip(trajectory, returns)):
            if s in seen:
                continue
            seen.add(s)
            counts[s] += 1
            V[s] += (G - V[s]) / counts[s]
    return V
```

Tres líneas completar trabajo central: primera visita en el estado de marcado, aumento de la cuenta, actualización de la media de la operación.

### Sección 4: Ejecución de la política de la política de la Unión Europea

```python
def mc_control(env, episodes, gamma=0.99, epsilon=0.1):
    Q = defaultdict(lambda: {a: 0.0 for a in ACTIONS})
    counts = defaultdict(lambda: {a: 0 for a in ACTIONS})

    def policy(s):
        if random() < epsilon:
            return choice(ACTIONS)
        return max(Q[s], key=Q[s].get)

    for _ in range(episodes):
        trajectory = rollout(env, policy)
        returns = returns_from(trajectory, gamma)
        seen = set()
        for (s, a, _), G in zip(trajectory, returns):
            if (s, a) in seen:
                continue
            seen.add((s, a))
            counts[s][a] += 1
            Q[s][a] += (G - Q[s][a]) / counts[s][a]
    return Q, policy
```

### 第 5 步:与 DP 金标准比较(Pase 5: comparación con el estándar de oro de DP)

Con el tiempo, tu número se vuelve infinito.$V^\pi$En la práctica, las evaluaciones de MC deben coincidir con los resultados de la segunda clase de DP ⋅ en la práctica, 4×4 网格世界运行 50,000 循环, de modo que la estimación no exceda de la diferencia entre la respuesta y la DP ⋅ en la respuesta.`~0.1`¿Qué es eso?

## 常见陷(Pitras)

- **无限回合。**MC 要求回合*终止*──如果策略可能无限循环,设置 `max_steps`En el mundo de la red, las estrategias de azar son frecuentes, esto es normal, sólo hay que asegurar que la estadística sea correcta.
- **方差。**MC utiliza un recopilado completo.$V(s_0)$La evolución de la densidad de los niveles de variación de la densidad de los niveles de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de variación de la densidad de la densidad de variación de la densidad de variación de la densidad de la densidad de variación de la densidad de la densidad de variación de la densidad de la densidad de variación de la densidad de la densidad de la densidad de la densidad de la densidad de la densidad de la densidad de la densidad de las personas.
- **状态覆盖。**Primero, el MC sólo intentará un movimiento. Usted tiene que explorar.
- **非平稳策略。**Si es que$\pi$发生变化(如 MC 控制),旧回报来自不同策略──常数 α 的 MC 可处理,样本平均 MC 则不能──
- **离策略重要性采样。**权重         $\pi(a \mid s)/\mu(a \mid s)$沿轨迹相乘,方差随时域爆炸──用逐决策加权重采样限制它,或改用 TD──

## 实际应用(Use It)

Utilización del método de montacarlo en 2026:

| 使用场景 | 为什么使用 MC |
|----------|--------|
| 短时域游戏（21 点、扑克） | 回合自然终止，回报明确。 |
| 对已记录策略进行离线评估 | 对存储轨迹的折扣回报取平均。 |
| 蒙特卡洛树搜索（AlphaZero） | 从树叶节点执行 MC 轨迹，引导选择。 |
| 大语言模型强化学习评估 | 对给定策略的采样补全文本计算平均奖励。 |
| PPO 中的基线估计 | 优势目标 $A_t = G_t - V(s_t)$ 使用 MC 的 $G_t$。 |
| 强化学习教学 | 最简单且确实有效的算法，去掉自举即可看清核心。 |

现代深度强化学习算法 (PPO、SAC) por el que se$n$步回报或广义优势估计 (GAE), entre el MC puro (MQ) y el TD puro (TD puro) 单步自举 (TD) 两点都是同一估计器的实例――

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-mc-evaluator.md`¿Qué es esto ?

```markdown
---
name: mc-evaluator
description: 通过蒙特卡洛轨迹评估策略，生成收敛报告，并在可用时与 DP 比较。
version: 1.0.0
phase: 9
lesson: 3
tags: [rl, monte-carlo, evaluation]
---

给定一个环境（按回合运行，提供 reset+step API）和一个策略，输出：

1. 方法。首次访问还是每次访问 MC，并说明理由。
2. 回合预算。目标回合数、方差诊断、预期标准误差。
3. 探索计划。ε 调度（如需要）或探索性起点。
4. 金标准比较。表格任务使用 DP 最优 V*；否则使用 Q 学习 / PPO 基线提供的界。
5. 终止检查。最大步数限制、超时、非终止轨迹的处理方式。

没有有限时域上限时，拒绝对非回合式任务运行 MC。对于表格任务，每个状态不足 100 个回合时拒绝报告 V^π 估计。将动作方差为零的策略标记为探索风险。
```

## 练习(Ejercicios)

1. **简单。**En el mundo de 4×4 网格 实现均随机策略的首次访问 MC 评估──运行 10,000 回合,绘制 $V(0,0)$随着回合数变曲线,并与 DP 答案比较──
2. **中等。**取 $\epsilon \in \lbrace 0.01, 0.1, 0.3 \rbrace$实现 ε-贪心 MC 控制,比较20,000 回合后的平均回报──曲线是什么形状?偏差方差权衡体现在在哪里?
3. **困难。**通过重要性采样实现*离策略* MC:在均随机策略 $\mu$Recolección de datos, evaluación de la determinación de la estrategia óptima $\pi$de la $V^\pi$¿Cuál es el menor diferencial entre la normalización y la toma de decisiones?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 蒙特卡洛（Monte Carlo） | “随机采样” | 对来自分布的独立同分布样本取平均以估计期望。 |
| 回报（Return）$G_t$ | “未来奖励” | 从步骤 $t$ 到回合结束的折扣奖励总和：$\sum_{k\ge 0} \gamma^k r_{t+k+1}$。 |
| 首次访问 MC（First-visit MC） | “每个状态只计一次” | 只有回合中的首次访问对价值估计有贡献。 |
| 每次访问 MC（Every-visit MC） | “使用所有访问” | 每次访问都计入，有限样本下略有偏差，极限下一致，且样本效率更高。 |
| ε-贪心（ε-greedy） | “探索噪声” | 以概率 $1-\epsilon$ 选贪心动作，以概率 $\epsilon$ 选随机动作。 |
| 重要性采样（Importance Sampling） | “纠正从错误分布采样的影响” | 用 $\pi(a \mid s)/\mu(a \mid s)$ 的乘积对回报重新加权，从 $\mu$ 的数据估计 $V^\pi$。 |
| 同策略（On-policy） | “从自己的数据学习” | 目标策略 = 行为策略。例如普通 MC、PPO、SARSA。 |
| 离策略（Off-policy） | “从别人的数据学习” | 目标策略 ≠ 行为策略。例如重要性采样 MC、Q 学习、DQN。 |

## 延伸阅读(Lea más)

- [Sutton 与 Barto（2018）：第 5 章，蒙特卡洛方法](http://incompleteideas.net/book/RLbook2020.pdf)El libro de la historia de la historia.
- [Singh 与 Sutton（1996）：使用替换资格迹的强化学习](https://link.springer.com/article/10.1007/BF00114726): primera visita y análisis de cada visita.
- [Precup、Sutton、Singh（2000）：用于离策略策略评估的资格迹](http://incompleteideas.net/papers/PSS-00.pdf)El método MC se compara con el control de la diferencia.
- [Mahmood 等（2014）：用于离策略学习的加权重要性采样](https://arxiv.org/abs/1404.6362)La diferencia entre los precios de la producción y la producción de productos de la industria es muy alta.
- [Tesauro（1995）：TD-Gammon，自学型双陆棋程序](https://dl.acm.org/doi/10.1145/203330.203343)El primer ensayo de gran escala muestra MC/TD de la concepción de todos los cursos de este último ciclo.
