# Markoff proceso de decisión, estado, movimiento y recompensas

> El proceso de decisión de Markov (MDP) está compuesto por cinco partes: estado, movimiento, transferencia, incentivos y descuentos.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1 · 06（概率与分布），阶段 2 · 01（机器学习分类）
**Time:** 约 45 分钟

## 问题(El problema)

Está escribiendo un ciclo de máquinas de juego, un inventario, un sistema inteligente, un agente, o un ciclo de estrategias de aproximación de la política, pero todos estos cuatro campos son muy diferentes, pero pueden ser reducidos a un mismo objeto matemático.

监督学习(Aprendizaje supervisado) proporcionar `(x, y)`样本对,要求你适用函数──强化学习不提供标签,只提供连续状态──你采取的动作和标量奖励──这步棋赢了吗?补货决策省钱了吗?交易利了吗?大语言模型(Large Language Model,LLM)刚生成的词元(Token) ¿Ha hecho el juez dar una mayor recompensa?

 ver qué ha hecho qué ha hecho qué ha ocurrido después, tener muchos buenos resultados, debe convertirse en objeto de análisis que pueda ser derivado.  Esta formalización es el proceso de decisión de Marco Polo.

## 概念(El concepto)

![马尔可夫决策过程：状态、动作、转移、奖励、折扣因子](../assets/mdp.svg)

**五个组成对象。**

- **状态（State）** $S$En el mundo de la red (GridWorld) se encuentra el juego, en el mundo del juego (International Chess), en el modelo de gran lenguaje se encuentra la ventana de contexto (Context Window) y todos los recuerdos (Memories).
- **动作（Action）** $A$: opciones de selección, como arriba, abajo, izquierda, derecha, movimiento, movimiento, o salida de un término.
- **转移（Transition）** $P(s' \mid s, a)$: dado estado determinado $s$Y movimiento$a$后,下一状态的分布──国际象棋中是确定性的,库存问题中是随机的,大语言模型解码中几乎确定──
- **奖励（Reward）** $R(s, a, s')$Por ejemplo, la victoria = +1、 el fracaso = -1, la disminución de los costes de ingresos, o la comparación entre los números de GRPO.
- **折扣因子（Discount）** $\gamma \in [0, 1)$El futuro de la recompensa en relación con el peso de la recompensa actual.$\gamma = 0.99$En el caso de los 100 pasos,$\gamma = 0.9$Para la respuesta de aproximadamente 10 pasos.

**马尔可夫性质（Markov Property）** $P(s_{t+1} \mid s_t, a_t) = P(s_{t+1} \mid s_0, a_0, \ldots, s_t, a_t)$El futuro depende sólo del estado actual. Si no existe, el estado se muestra incompleto.

**策略与回报（Policies and Returns）。** estrategia $\pi(a \mid s)$将状态映射为动作分布──回报 $G_t = r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \ldots$Es el valor total de descuento de los premios futuros.$V^\pi(s) = \mathbb{E}[G_t \mid s_t = s]$Es en estrategia.$\pi$De abajo$s$                                                                                                                                                                                                                                                              $Q^\pi(s, a) = \mathbb{E}[G_t \mid s_t = s, a_t = a]$Es decir, el resultado de la actividad inicial es el resultado esperado.$\pi$¿Qué es eso?

**贝尔曼方程（Bellman Equations）。**En esta etapa todo el contenido se utiliza el siguiente esquema de movimiento:

```math
\begin{aligned}
V^\pi(s) &= \sum_a \pi(a \mid s) \sum_{s', r} P(s', r \mid s, a) [r + \gamma V^\pi(s')] \\
Q^\pi(s, a) &= \sum_{s', r} P(s', r \mid s, a) [r + \gamma \sum_{a'} \pi(a' \mid s') Q^\pi(s', a')]
\end{aligned}
```

Se espera que el retorno se descompone en el premio de este paso, además del valor de descuento de la llegada al estado, constituyendo una relación de regreso.

```figure
discount-horizon
```

## 动手实现(Construirlo)

### Se trata de un proceso de determinación de la naturaleza de la información.

Construir un mundo de 4×4 网格世界:智能体从左上角出发,右下角为终点,每步奖励为 -1,动作集合为 `{up, down, left, right}`参见 `code/main.py`¿Qué es eso?

```python
GRID = 4
TERMINAL = (3, 3)
ACTIONS = {"up": (-1, 0), "down": (1, 0), "left": (0, -1), "right": (0, 1)}

def step(state, action):
    if state == TERMINAL:
        return state, 0.0, True
    dr, dc = ACTIONS[action]
    r, c = state
    nr = min(max(r + dr, 0), GRID - 1)
    nc = min(max(c + dc, 0), GRID - 1)
    return (nr, nc), -1.0, (nr, nc) == TERMINAL
```

五行就描述了整个环境:确定性转移、恒定的每步惩罚,以及吸收终止状态──

### Sector de la política de desarrollo de la economía de mercado

La estrategia es una función de distribución del estado a la acción. La más simple es la estrategia de la manera más simple.

```python
def uniform_policy(state):
    return {a: 0.25 for a in ACTIONS}

def rollout(policy, max_steps=200):
    s, total, steps = (0, 0), 0.0, 0
    for _ in range(max_steps):
        a = sample(policy(s))
        s, r, done = step(s, a)
        total += r
        steps += 1
        if done:
            break
    return total, steps
```

La estrategia de juego se ejecuta 1000 veces. En este tablero de 4×4, el retorno promedio es de -60 a -80; el mejor retorno es de -6 (en el camino más corto hacia abajo, hacia la derecha).

### Paso 3: Con el método de Berlín`V^π`(Etapado 3: evaluación exacta de Bellman)

Para los MDP pequeños, la cuenca de Berlín es una cuenca de línea.

```python
def policy_evaluation(policy, gamma=0.99, tol=1e-6):
    V = {s: 0.0 for s in all_states()}
    while True:
        delta = 0.0
        for s in all_states():
            if s == TERMINAL:
                continue
            v = 0.0
            for a, pi_a in policy(s).items():
                s_next, r, _ = step(s, a)
                v += pi_a * (r + gamma * V[s_next])
            delta = max(delta, abs(v - V[s]))
            V[s] = v
        if delta < tol:
            return V
```

Éste es el primer algoritmo en el material de Sutton y Barto, y es la base teórica de todos los métodos de aprendizaje de la fuerza química posteriores.

### Cuarto paso:`γ`Es un superparámetro significativo (pasado 4: un hiperparámetro significativo)

Tiene un tiempo de efecto.$1 / (1 - \gamma)$¿Qué es eso?$\gamma = 0.9$→ 10 步;$\gamma = 0.99$→ 100 步;$\gamma = 0.999$→ 1000 步──

过低会让智能体只顾眼前;过高则使信用分配 (Credito asignación) el ruido aumenta, ya que muchos pasos tempranos afectan a los beneficios de un futuro lejano.$\gamma = 1$, , porque el tiempo es corto y tiene límites.`0.95–0.99`,长时域策略 juego de juego `0.999`¿Qué es eso?

## 常见陷(Pitras)

- **非马尔可夫状态。**Si la decisión necesita tres observaciones recientes, estado就不能只有当前观测── solución:堆叠(Atari 上的 DQN 堆叠 4 ), o utilizar estado de ciclo(对观测应用 LSTM/GRU)──
- **稀疏奖励（Sparse Rewards）。**En el espacio de estado grande, sólo en el momento de la victoria se puede aprender a dar premios.
- **奖励投机（Reward Hacking）。**优化代理奖励往往会产生异常行为――OpenAI's racing boat智能体不断转圈收集道具,而不完成比赛――务必根据目标结果定义奖励,而不是根据替代指标――
- **折扣因子设定错误。**无限时域任务中使用 $\gamma = 1$El valor de todo se vuelve infinito.$\gamma < 1$¡Vamos a la reunión!
- **奖励尺度（Reward Scale）。**{+100, -100} con {+1, -1} para la misma estrategia de la mejor respuesta, pero trae una diferencia de escala de amplitud.`[-1, 1]`¿Qué es eso?

## 实际应用(Use It)

Antes de escribir el código, primero se clasificará cada artículo de la línea de flujo de agua de la técnica en 2026 como MDP:

| 场景 | 状态 | 动作 | 奖励 | γ |
|-----------|-------|--------|--------|---|
| 控制（移动、操作） | 关节角度 + 速度 | 连续力矩 | 按任务塑形 | 0.99 |
| 游戏（国际象棋、围棋、扑克） | 棋盘 + 历史 | 合法走法 | 胜利=+1 / 失败=-1 | 1.0（有限时域） |
| 库存 / 定价 | 库存 + 需求 | 订货量 | 收入 - 成本 | 0.95 |
| 大语言模型的 RLHF | 上下文词元 | 下一个词元 | 结束时奖励模型评分 | 1.0（每回合约 200 个词元） |
| 用于推理过程的 GRPO | 提示词 + 部分回答 | 下一个词元 | 结束时验证器给出 0/1 | 1.0 |

Antes de escribir cualquier ciclo de entrenamiento, primero escriba estos cinco componentes. La mayoría de los problemas de la formación no funcionan, todo se remonta a la definición de MDP defectuosa en el papel.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-mdp-modeler.md`¿Qué es esto ?

```markdown
---
name: mdp-modeler
description: 根据任务描述生成马尔可夫决策过程规范，并在训练前标出建模风险。
version: 1.0.0
phase: 9
lesson: 1
tags: [rl, mdp, modeling]
---

给定一个任务（控制 / 游戏 / 推荐 / 大语言模型微调），输出：

1. 状态。给出精确的特征向量或张量规范，论证马尔可夫性质。
2. 动作。给出离散集合或连续范围，以及维度。
3. 转移。说明是确定性的、具有已知模型的随机转移，还是仅可采样。
4. 奖励。给出函数与来源，区分稀疏奖励与塑形奖励、终止奖励与逐步奖励。
5. 折扣因子。给出数值，并解释所选时域的依据。

如果状态不满足马尔可夫性质，且未明确说明采用帧堆叠或循环状态，则拒绝交付该 MDP。拒绝任何未按目标结果定义的奖励。标出无限时域任务中的任何 `γ ≥ 1.0`。若奖励范围超过典型单步奖励的 100 倍，标记为潜在的梯度爆炸来源。
```

## 练习(Ejercicios)

1. **简单。**En el`code/main.py`En el caso de la industria de la información, el número de empresas que se encuentran en el mercado de la información se reduce a 10 000 unidades.
2. **中等。**Para la mediación de las estrategias$\gamma \in \lbrace 0.5, 0.9, 0.99 \rbrace$,运行 `policy_evaluation` Los cuales serán los suyos`V`Imprimir para 4×4 网格, explica por qué $\gamma$Más grande en el tiempo de la proximidad del final del estado de valor crece más rápido.
3. **困难。**La red mundial se transformará en un entorno de la modalidad: cada movimiento en probabilidad$p = 0.1$滑向相邻方向── reevaluación de la estrategia de la misma.`V[start]`¿Bastará bien o mal?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 马尔可夫决策过程（MDP） | “强化学习问题设定” | 满足马尔可夫性质的元组 $(S, A, P, R, \gamma)$。 |
| 状态（State） | “智能体看到什么” | 在所选策略类下描述未来动态的充分统计量。 |
| 策略（Policy） | “智能体的行为” | 条件分布 $\pi(a \mid s)$ 或确定性映射 $s \to a$。 |
| 回报（Return） | “总奖励” | 从当前步骤起的折扣总和 $\sum \gamma^t r_t$。 |
| 价值（Value） | “状态有多好” | 在 $\pi$ 下从 $s$ 出发的期望回报。 |
| 动作价值（Q-value） | “动作有多好” | 在 $\pi$ 下从 $s$ 出发、首个动作取 $a$ 时的期望回报。 |
| 贝尔曼方程（Bellman Equation） | “动态规划递推” | 将价值 / Q 值分解为单步奖励与后继状态折扣价值之和的不动点关系。 |
| 折扣因子（Discount）$\gamma$ | “未来与当前的权衡” | 远期奖励的几何权重；有效时域为 $\approx 1/(1-\gamma)$。 |

## 延伸阅读(Lea más)

- [Sutton 与 Barto（2018）：《强化学习导论》，第 2 版](http://incompleteideas.net/book/RLbook2020.pdf)El capítulo 3 presenta la MDP y el método de Berman; el capítulo 1 explica la hipótesis de recompensa, que es la base de cada clase posterior.
- [Bellman（1957）：《动态规划》](https://press.princeton.edu/books/paperback/9780691146683/dynamic-programming)La fuente de la ecuación de Berlín.
- [OpenAI Spinning Up：第 1 部分，关键概念](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html)En el caso de los países de la Unión Europea, el programa de investigación de la MDP se ha desarrollado en el ámbito de la investigación y la investigación.
- [Puterman（2005）：《马尔可夫决策过程》](https://onlinelibrary.wiley.com/doi/book/10.1002/9780470316887):: Referencias en el ámbito de la gestión de proyectos sobre MDP y métodos de búsqueda de soluciones precisas.
- [Littman（1996）：《序贯决策算法》（博士论文）](https://cs.brown.edu/media/filer_public/d1/a6/d1a6f66a-289a-4b81-9596-417114843489/littman.pdf)El proyecto de MDP se desarrolla en el marco de la política de desarrollo de la región.
