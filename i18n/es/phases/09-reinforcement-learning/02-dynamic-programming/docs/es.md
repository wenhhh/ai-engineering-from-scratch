# 动态规划:策略代与价值代(Dynamic Programming  Iteración de políticas y iteración de valores)

> 动态规划(Dynamic Programming,DP) Tal como se sabe anteriormente: la función de transferencia y la función de recompensa ya se han dado, sólo se necesita repetir el método de Berman hasta que $V$O $\pi$No cambia más. Es todo basado en métodos de esfuerzo para acercarse a la base.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（马尔可夫决策过程）
**Time:** 约 75 分钟

## 问题(El problema)

Tienes un modelo conocido MDP, puedes consultar cualquier estado 动作对的 $P(s' \mid s, a)$Y $R(s, a, s')$ El administrador de inventario sabe la distribución de la demanda, el juego tiene una transferencia determinada, el mundo sólo necesita cuatro líneas de Python― esto significa que tienes un modelo*―

无模型强化学习(Modelo libre RL), como Q 学习、PPO 和 REINFORCE, es para no tener modelos, sólo puede ser diseñado de forma ambientalmente adaptada. Pero cuando hay modelos, el plan de acción proporciona métodos más rápidos, mejores. Bellman diseñó estos métodos en 1957, y hasta el día de hoy siguen definiendo los estándares de exactitud: la gente dice que la mejor estrategia de este MDP es la estrategia de regreso a la DP.

En el año 2026 todavía se necesitan, hay tres razones. En primer lugar, el método de toma de medidas se utiliza como estrategia de la norma de oro.$V^{\ast}(s_0)$La evaluación de la respuesta al DP difiere un 30%, tu aprendizaje Q tiene fallas.

## 概念(El concepto)

![策略迭代与价值迭代的并列比较](../assets/dp.svg)

**两种算法，都是贝尔曼方程的不动点迭代。**

**策略迭代（Policy Iteration）。**交替执行两个步骤, hasta que la estrategia no cambie.

1. * evaluación:* 给定策略 $\pi$,反复应用 $V(s) \leftarrow \sum_a \pi(a \mid s) \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]$, hasta que reciba, obtener $V^\pi$¿Qué es eso?
2. *改进:* 给定 $V^\pi$,令 $\pi$ devenir en relación $V^\pi$La estrategia de la corrupción:$\pi(s) \leftarrow \arg\max_a \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]$¿Qué es eso?

收有保证, porque (a) cada vez mejoras o mantener $\pi$No cambia, o hacer cierto estado.$V^\pi$严格增加; b) 确定性策略的空间是有限的──即便状态空间很大,通常也只需要大约520次外层代──

**价值迭代（Value Iteration）。**La evaluación y la mejora se combinarán en una ronda de análisis, aplicando el método de Berlín* óptimo*:

```math
V(s) \leftarrow \max_a \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]
```

重复 ejecutar hasta $\max_s \lvert V_{\text{new}}(s) - V(s) \rvert < \epsilon$■ por último, por medio de la elección de estrategias de estrategia ■ por cada generación más rápida, ya que no hay un ciclo de evaluación interna, pero por lo general se requiere más de la generación para recibir■■

**广义策略迭代（Generalized Policy Iteration，GPI）。**Este es un marco de comprensión unificada. Funciones de valor y estrategias se fomentan mutuamente; cualquier método que las hace tendentes a la concordancia entre sí, como estrategias de cambio de valores y generaciones, aprendizaje de Q, actores y métodos de críticos y PPO, son ejemplos de GPI.

**为什么 $\gamma < 1$ 很重要。**El cálculo de Berlín está en el límite de la cantidad de valores$\gamma$- la reducción de las emisiones de gases de efecto invernadero:$\lVert T V - T V' \rVert_\infty \le \gamma \lVert V - V' \rVert_\infty$ Compresor significa que el punto de inactividad es único y se elimina a velocidad geométrica.$\gamma < 1$Para perder esta garantía, se necesita un dominio de tiempo limitado o un estado de suspensión de absorción.

```figure
value-iteration-gamma
```

## 动手实现(Construirlo)

### 第 1 步:构建网格世界 MDP模型(Pase 1: construir el modelo de MDP GridWorld)

沿用第01 课的4×4 网格世界,并加入随机变体:智能体以概率 `0.1`滑向随机的垂直方向──

```python
SLIP = 0.1

def transitions(state, action):
    if state == TERMINAL:
        return [(state, 0.0, 1.0)]
    outcomes = []
    for direction, prob in action_probs(action):
        outcomes.append((apply_move(state, direction), -1.0, prob))
    return outcomes
```

`transitions(s, a)` regresar `(s', r, p)`列表──这是完整模型──

### 第 2 步:策略评估(Pase 2: evaluación de las políticas)

给定策略                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `π(s) = {action: prob}`, desde el Camino de Berlín hasta el$V$No se puede cambiar.

```python
def policy_evaluation(policy, gamma=0.99, tol=1e-6):
    V = {s: 0.0 for s in states()}
    while True:
        delta = 0.0
        for s in states():
            v = sum(pi_a * sum(p * (r + gamma * V[s_prime])
                              for s_prime, r, p in transitions(s, a))
                   for a, pi_a in policy(s).items())
            delta = max(delta, abs(v - V[s]))
            V[s] = v
        if delta < tol:
            return V
```

### 第 3 步:策略改进 (Etaposo 3: mejora de las políticas)

¿ Qué ?$\pi$替换为相对 $V$La estrategia de la corrupción.$\pi$No cambió, ya que ya ha alcanzado el máximo.

```python
def policy_improvement(V, gamma=0.99):
    new_policy = {}
    for s in states():
        best_a = max(
            ACTIONS,
            key=lambda a: sum(p * (r + gamma * V[s_prime])
                              for s_prime, r, p in transitions(s, a)),
        )
        new_policy[s] = best_a
    return new_policy
```

### Sección 4: 组合两个步骤 (¡Pase 4: cojearlas juntas!)

```python
def policy_iteration(gamma=0.99):
    policy = {s: "up" for s in states()}   # arbitrary start
    for _ in range(100):
        V = policy_evaluation(lambda s: {policy[s]: 1.0}, gamma)
        new_policy = policy_improvement(V, gamma)
        if new_policy == policy:
            return V, policy
        policy = new_policy
```

En 4×4 网格中 normalmente sólo se necesita 46 veces de la capa exterior 代即可收──输出 $V^{\ast}(0,0) \approx -6$, así como una estrategia para reducir el número de pasos restantes.

### 第 5 步:价值代,单循环版本(Pase 5: iteración de valor)

```python
def value_iteration(gamma=0.99, tol=1e-6):
    V = {s: 0.0 for s in states()}
    while True:
        delta = 0.0
        for s in states():
            v = max(sum(p * (r + gamma * V[s_prime])
                       for s_prime, r, p in transitions(s, a))
                   for a in ACTIONS)
            delta = max(delta, abs(v - V[s]))
            V[s] = v
        if delta < tol:
            break
    policy = policy_improvement(V, gamma)
    return V, policy
```

No me movía, más o menos.

## 常见陷(Pitras)

- **忘记处理终止状态。**Para la aplicación de estado de absorción, cuando se actualice el Berman, se seleccionará una mejor acción que no funcione.`if s == terminal: V[s] = 0` realizar la protección¬¬¬
- **上确界范数与 L2 收敛。**Uso `max |V_new - V|`, y no el valor medio. La teoría de la garantía se dirige a la cantidad de valores de la definición anterior.
- **原地更新与同步更新。**Originalmente actualizada`V[s]`(Gauss-Seidel) Comparado con el uso independiente `V_new`字典(Jacobi)收更快──生产代码使用原地更新──
- **策略中的并列值。**Si los dos movimientos tienen el mismo valor de Q,`argmax`Cada ronda puede adoptar diferentes métodos de tratamiento de la situación plana, haciendo que la estrategia estabilice el control y vuelva a oscillar.
- **状态空间爆炸。**La complejidad de cada ronda de análisis es:$O(\lvert S \rvert \cdot \lvert A \rvert)$, se aplica a más de 107 estados.

## 实际应用(Use It)

En 2026, el DP es la línea de base correcta, también es el ciclo interno del planificador:

| 使用场景 | 方法 |
|----------|--------|
| 精确求解小型表格 MDP | 价值迭代（更简单）或策略迭代（外层步骤更少） |
| 验证 Q 学习 / PPO 实现 | 在玩具环境中与 DP 的最优 $V^{\ast}$ 比较 |
| 基于模型的强化学习（阶段 9 · 10） | 在学到的转移模型上进行贝尔曼备份 |
| AlphaZero / MuZero 中的规划 | 蒙特卡洛树搜索 = 异步贝尔曼备份 |
| 离线强化学习（CQL、IQL） | 保守 Q 迭代：对分布外（Out-of-distribution，OOD）动作施加惩罚的 DP |

Cada vez que alguien dice que es la función de valor óptimo, se refiere a que es el punto inactivo del PD.$V^{\ast}$O $Q^{\ast}$时,就想想这个循环.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-dp-solver.md`¿Qué es esto ?

```markdown
---
name: dp-solver
description: 通过策略迭代或价值迭代精确求解小型表格 MDP，并报告收敛行为。
version: 1.0.0
phase: 9
lesson: 2
tags: [rl, dynamic-programming, bellman]
---

给定模型已知的 MDP，输出：

1. 选择。采用策略迭代还是价值迭代，结合 |S|、|A|、γ 说明理由。
2. 初始化。给出 V_0、初始策略，以及收敛对初始化的敏感性。
3. 停止条件。给出上确界范数容差 ε 和预计扫描轮数。
4. 验证。精确计算 V*(s_0)，并提取贪心策略。
5. 用途。说明如何用这一基线调试或评估基于采样的方法。

拒绝在超过 10⁷ 个状态的空间上运行 DP。没有上确界范数检查时，拒绝声称已收敛。将无限时域任务中的任何 γ ≥ 1 标记为违反收敛保证。
```

## 练习(Ejercicios)

1. **简单。**En 4×4 网格世界中取 $\gamma \in \lbrace 0.9, 0.99 \rbrace$运行价值代──需要多少轮扫描才满足 $\max \lvert \Delta V \rvert < 10^{-6}$¿ Quiere decir ?$V^{\ast}$打印为4×4 网格──
2. **中等。**En el mundo de la información, la información se puede encontrar en el sitio web de la empresa.`0.1`)¬ la cantidad de turnos de análisis estadísticos, el tiempo real y el final$V^{\ast}(0,0)$¿Qué tipo de cantidad de veces por generación se mide más rápido en función del consumo real?
3. **困难。**构建修改策略 代代: evaluación 时只扫描 $k$轮, en lugar de 代至收对$k \in \lbrace 1, 2, 5, 10, 50 \rbrace$ dibujo $V^{\ast}(0,0)$误差随 $k$¿Cómo se puede evaluar la evolución de la evolución?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 策略迭代（Policy Iteration） | “DP 算法” | 交替评估（$V^\pi$）与改进（相对于 $V^\pi$ 的贪心 $\pi$），直到策略不再变化。 |
| 价值迭代（Value Iteration） | “更快的 DP” | 一轮扫描应用贝尔曼最优性备份，以几何速度收敛到 $V^{\ast}$。 |
| 贝尔曼算子（Bellman Operator） | “递推关系” | $(T V)(s) = \max_a \sum P (r + \gamma V(s'))$；上确界范数下的 $\gamma$-压缩映射。 |
| 压缩映射（Contraction） | “DP 为什么收敛” | 满足 $\lVert T x - T y \rVert \le \gamma \lVert x - y \rVert$ 的算子 $T$ 具有唯一不动点。 |
| 广义策略迭代（GPI） | “一切都是 DP” | 使 $V$ 与 $\pi$ 趋于相互一致的任意方法。 |
| 同步更新（Synchronous Update） | “Jacobi 风格” | 一轮扫描始终使用旧 $V$，易于分析，但较慢。 |
| 原地更新（In-place Update） | “Gauss-Seidel 风格” | 使用正在更新的 $V$，实践中收敛更快。 |

## 延伸阅读(Lea más)

- [Sutton 与 Barto（2018）：第 4 章，动态规划](http://incompleteideas.net/book/RLbook2020.pdf)El tema es el tema de la estrategia.
- [Bertsekas（2019）：《强化学习与最优控制》](http://www.athenasc.com/rlbook_athena.html)El estudio de la información sobre la información sobre la información y la información sobre la información sobre la información y la información sobre la información.
- [Puterman（2005）：《马尔可夫决策过程》](https://onlinelibrary.wiley.com/doi/book/10.1002/9780470316887)La política de la política de cambio y la política de cambio
- [Howard（1960）：《动态规划与马尔可夫过程》](https://mitpress.mit.edu/9780262582300/dynamic-programming-and-markov-processes/)El primer trabajo que se propuso fue el de la estrategia.
- [Bertsekas 与 Tsitsiklis（1996）：《神经动态规划》](http://www.athenasc.com/ndpbook.html)El aprendizaje de la DP en profundidad es la base de cada curso posterior.
