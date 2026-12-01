# 多智能体强化学习(Multi-Agent RL)

> 单智能体强化学习假设环境平稳――把两个学习中的智能体放在同一世界,这个假设就会失效: cada智能体是对方环境的一部分,而且两者都在变化――多智能体强化学习 ((Multi-Agent Reinforcement Learning, MARL) es un conjunto de técnicas en las que el aprendizaje se hace cuando el aprendizaje se vuelve imposible.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 04（Q 学习），阶段 9 · 06（REINFORCE），阶段 9 · 07（演员—评论家）
**Time:** 约 45 分钟

## 问题(El problema)

机器人学习在房间中导航, es un solo cuerpo inteligente. El equipo de fútbol no es, AlphaStar no combate StarCraft no combate, el mercado de competencias no combate, los dos vehículos no negocian a través de la ruta de parado hacia cuatro.

En cada configuración de múltiples inteligentes, desde el punto de vista de cada uno de ellos, los otros inteligentes son parte del medio ambiente. Con el tiempo que aprenden y cambian de comportamiento, el medio ambiente se vuelve poco estable.

Esto destruye la recepción del método de la forma, ya que el aprendizaje Q asegura que depende del ambiente estable.

Las aplicaciones del año 2026 incluyen el grupo de máquinas, la ruta de tráfico, el equipo de conducción automática, el mercado de simulador, el sistema de modelos de idiomas multi-inteligentes, así como cualquier juego con muchos jugadores inteligentes.

## 概念(El concepto)

![四种多智能体强化学习范式：独立学习、集中式评论家、自我对弈、联赛](../assets/marl.svg)

**形式化：马尔可夫博弈（Markov Game）。**Es la promoción de MDP.$S$、 unidos $a = (a_1, \ldots, a_n)$、 traslado $P(s' \mid s, a)$、 recompensas para cada cuerpo inteligente $R_i(s, a, s')$❖ Cada uno de los inteligentes$i$En su propia estrategia .$\pi_i$¡Mejimizar tu propio rendimiento! ¡La recompensa es igual!**完全合作**,零和就是**对抗**, mezclado es**一般和**¿Qué es eso?

**核心挑战：**

- **非平稳性（Non-stationarity）。**智能体  inteligencia$i$¿ Qué ?$P(s' \mid s, a_i)$Dependiendo de la constante evolución.$\pi_{-i}$¿Qué es eso?
- **信用分配（Credit Assignment）。**¿Cuál es el cuerpo inteligente que trajo el premio compartido?
- **探索协调。**El cuerpo inteligente debe explorar estrategias complementarias, y no volver a explorar el mismo estado.
- **可扩展性。**联合动作空间随                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        $n$El número de personas en el país
- **部分可观测性。**Cada cuerpo inteligente sólo puede ver su propia observación, el estado de la situación es oculto.

**四种主流范式：**

**1. 独立 Q 学习 / 独立 PPO（Independent Q-learning，IQL；Independent PPO，IPPO）。**Cada cuerpo inteligente aprende su propio Q o estrategia, como parte del entorno de trabajo del otro cuerpo inteligente.

**2. 集中式训练、分散式执行（Centralized Training, Decentralized Execution，CTDE）。**Lo más común es el modelo moderno. Cada cuerpo inteligente tiene su propia estrategia.$\pi_i$, en la localidad de observación$o_i$Para ello, el programa de trabajo de la Comisión de Educación y Ciencias del Medio Ambiente (CEDEFOP) se ha desarrollado de forma más amplia.$Q(s, a_1, \ldots, a_n)$Es un estado completo y unido como condición:
- **MADDPG**(Lowe 等,2017): Cada cuerpo inteligente tiene un DDPG de críticos concentrados.
- **COMA**(Foerster 等,2017): Usando la línea de la realidad, pregunta si me cambió la opción de movimiento $a'$¿Cuánto es el premio?
- Compartir comentarios **MAPPO**- ¿ Qué ?**IPPO**(Yu 等,2022): uso de PPO de la función de valor centralizado, en 2026 el MARL de tipo de cooperación ocupa la principal dirección.
- **QMIX**(Rashid 等,2018): valor descompuesto,$Q_{\text{tot}}(s, a) = f(Q_1(s, a_1), \ldots, Q_n(s, a_n))$, la adopción de una sola mezcla de

**3. 自我对弈（Self-play）。**Las dos copias del mismo cuerpo inteligente se combaten entre sí. La estrategia de los jugadores es la de mi pasado.

**4. 联赛训练（League Play）。**Se extiende a los usuarios de la serie de estrategias de la liga, desde el tiempo que se toma el ejemplo de los usuarios de la serie de estrategias de la liga y se entraña con ellos.

**通信（Communication）。** permitir que los cuerpos inteligentes se envíen mensajes de aprendizaje $m_i$, para el escenario de cooperación. Foerster etc. (2016) mostró que la comunicación de micro-comunicaciones entre los cuerpos inteligentes puede ser entrenada de extremo a extremo.

```figure
f3-marl-orbit
```

## 动手实现(Construirlo)

Este curso utiliza 6×6 网格世界和两个合作智能体, desde la esquina relativa, para salir, debe alcanzar el mismo objetivo.`-1`Dos cosas llegan .`+10`参见 `code/main.py`¿Qué es eso?

### 第 1 步:多智能体环境(Etapón 1: el entorno multi-agente)

```python
class CoopGridWorld:
    def __init__(self):
        self.size = 6
        self.goal = (5, 5)

    def reset(self):
        return ((0, 0), (5, 0))  # two agents

    def step(self, state, actions):
        a1, a2 = state
        new1 = move(a1, actions[0])
        new2 = move(a2, actions[1])
        done = (new1 == self.goal) and (new2 == self.goal)
        reward = 10.0 if done else -1.0
        return (new1, new2), reward, done
```

*联合*动作空间为 `|A|² = 16`, el estado de la totalidad es de dos posiciones.

### 第 2 步: independiente Q 学习(Pase 2: aprendizaje independiente Q)

Cada cuerpo inteligente opera su propio Q, en estado unido como un clave. Cada paso los dos eligen ε-gripe-moción, recogen unido transferencia, cada uno con el premio compartido actualiza Q.

```python
def independent_q(env, episodes, alpha, gamma, epsilon):
    Q1, Q2 = defaultdict(default_q), defaultdict(default_q)
    for _ in range(episodes):
        s = env.reset()
        done = False
        while not done:
            a1 = epsilon_greedy(Q1, s, epsilon)
            a2 = epsilon_greedy(Q2, s, epsilon)
            s_next, r, done = env.step(s, (a1, a2))
            if done:
                Q1[s][a1] += alpha * (r - Q1[s][a1])
                Q2[s][a2] += alpha * (r - Q2[s][a2])
                break
            target1 = r + gamma * max(Q1[s_next].values())
            target2 = r + gamma * max(Q2[s_next].values())
            Q1[s][a1] += alpha * (target1 - Q1[s][a1])
            Q2[s][a2] += alpha * (target2 - Q2[s][a2])
            s = s_next
```

En el caso de la tarea, el premio es estrecho y el objetivo es coherente, por lo que es válido.

### 第 3 步:集中式 Q 与分解价值更新(Pase 3: Q centralizado con actualización de valor descompuesto)

Para un movimiento de trabajo:$Q(s, a_1, a_2)$, según el incentivo compartido actualización.$\pi_i(s) = \arg\max_{a_i} \max_{a_{-i}} Q(s, a_1, a_2)$◊ en el precio del espacio de la organización, en cambio de la perspectiva de la situación general.

### Paso 4: Simple Self-Play, dos contra el cuerpo inteligente

Con un cuerpo inteligente, dos papeles, entrenar el cuerpo inteligente A contra B, cada uno de ellos.$K$个回合,将 A's权重复给 B――对称训练、持续进步, es la versión más pequeña del programa AlphaZero ⋅

## 常见陷(Pitras)

- **非平稳回放。**La experiencia de un cuerpo inteligente independiente es más difícil de devolver que un solo cuerpo inteligente, ya que la transferencia antigua se genera por los oponentes de hoy en día.
- **信用分配歧义。**长回合后得到共享奖励,难以说明谁做了贡献──可用反事实基线(COMA),或按智能体进行奖励塑形──
- **策略漂移 / 追逐。**La mejor respuesta de los diferentes cuerpos inteligentes se alterará con la actualización de los demás.
- **通过协调进行奖励投机。**智能体发现设计师没有预期的协同漏洞,如拍卖智能体收到出价零――需要谨慎设计奖励并加入行为约束――
- **探索冗余。** Dos cuerpos inteligentes exploran el mismo estado  movimiento  en contra .
- **联赛循环。**El auto-contradictor puede caer en un ciclo de ventajas.
- **样本爆炸。** `n`个智能体 × 状态空间 × 联合动作── utilizar la función acercada, así como el espacio de movimiento descompuesto, cada uno de los cuerpos inteligentes tiene una estrategia de salida.

## 实际应用(Use It)

2026 años MARL 应用版图:

| 领域 | 方法 | 说明 |
|--------|--------|-------|
| 合作导航 / 操作 | MAPPO / QMIX | CTDE，共享评论家 + 分散式演员。 |
| 双人游戏（国际象棋、围棋、扑克） | 配合 MCTS 的自我对弈（AlphaZero） | 零和，对称训练。 |
| 复杂多人游戏（Dota、StarCraft） | 联赛训练 + 模仿预训练 | OpenAI Five、AlphaStar。 |
| 自动驾驶车队 | CTDE MAPPO / 带注意力的 PPO | 部分观测，可变团队规模。 |
| 拍卖市场 | 博弈论均衡 + 强化学习 | `n` → ∞ 时使用平均场强化学习。 |
| 大语言模型多智能体系统（阶段 16） | 自然语言通信 + 角色条件化 | 强化学习循环位于智能体规划层。 |

En 2026 años, MARL  crece más rápido en la aplicación de modelos de lenguaje basados en grandes modelos: lenguaje modelo inteligente grupo para la consulta, debate, construcción de software, 强化学习体现为*轨迹级*而非词元级输出偏好优化, 强化学习体现为*轨迹级*而非词元级输出优化, 强化学习体现为*轨迹级*而非词元级输出优化, 强化学习体现为*轨迹级*而不是词元级输出优化, 强化学习体现为*轨迹级*而不是词元级输出优化, 强化学习体现为*轨迹级*而不是词元级输出优化, 强化学习体现为*轨迹级的优化, 强化学习体现为*轨迹级的优化, 强化学习体现为*轨迹级的优化,而不是词元级输出优化, 强化学习的优化, 强化学习的优化, 强化学习的优化, 强化学学学的优化, 强化学学学学的优化, 强化, 强化, 强化化化, 强化, 强化, 强化化化, 强化, 强化, 强化, 强化, 强化等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-marl-architect.md`¿Qué es esto ?

```markdown
---
name: marl-architect
description: 为给定任务选择合适的多智能体强化学习范式，包括 IPPO、CTDE、自我对弈和联赛。
version: 1.0.0
phase: 9
lesson: 10
tags: [rl, multi-agent, marl, self-play]
---

给定一个包含 `n` 个智能体的任务，输出：

1. 范式分类。合作 / 对抗 / 一般和，并说明依据。
2. 算法。IPPO / MAPPO / QMIX / 自我对弈 / 联赛，结合耦合紧密程度和奖励结构说明理由。
3. 信息访问。是否集中式训练，评论家能得到什么全局信息？是否分散式执行？
4. 信用分配。反事实基线、价值分解，或奖励塑形。
5. 探索计划。每个智能体的熵、基于种群的训练，或联赛。

拒绝在紧耦合合作任务中使用独立 Q 学习。拒绝为存在循环风险的一般和任务推荐自我对弈。任何没有固定对手评估的 MARL 流水线都要标记，因为挑选有利的自我对弈数据很常见。
```

## 练习(Ejercicios)

1. **简单。**En el mundo entero, el aprendizaje de forma independiente se realiza en un grupo de estudiantes.
2. **中等。**添加协调任务: sólo dos cuerpos inteligentes en la misma ronda de la meta pueden alcanzar. ¿Independente Q todavía puede recibir? ¿Dónde falla?
3. **困难。**Para MAPPO 风格训练实现集中式评论家, en coordinación de tareas con PPO independiente en comparación con la velocidad de recepción.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 马尔可夫博弈（Markov Game） | “多智能体 MDP” | $(S, A_1, \ldots, A_n, P, R_1, \ldots, R_n)$；每个智能体有自己的奖励。 |
| CTDE | “集中式训练、分散式执行” | 训练时联合评论家，各智能体策略只使用局部观测。 |
| IPPO | “独立 PPO” | 各智能体独立运行 PPO，简单且常被低估的基线。 |
| 多智能体 PPO（Multi-Agent PPO，MAPPO） | “多智能体 PPO” | 以全局状态为条件的集中式价值函数配合 PPO。 |
| QMIX | “单调价值分解” | $Q_{\text{tot}} = f_{\text{monotone}}(Q_1, \ldots, Q_n)$ 允许分散式 argmax。 |
| COMA | “反事实多智能体” | 优势 = 我的 Q 减去对我的动作边缘化后的期望 Q。 |
| 自我对弈（Self-play） | “智能体对战过去的自己” | 单个智能体、两个角色，零和游戏的标准方式。 |
| 联赛训练（League Play） | “种群训练” | 缓存历史策略，从池中采样对手，处理策略循环。 |

## 延伸阅读(Lea más)

- [Lowe 等（2017）：混合合作竞争环境中的多智能体演员—评论家（MADDPG）](https://arxiv.org/abs/1706.02275)El trabajo de la empresa de la industria de la información
- [Foerster 等（2017）：反事实多智能体策略梯度（COMA）](https://arxiv.org/abs/1705.08926)Para la distribución de créditos:
- [Rashid 等（2018）：QMIX，单调价值函数分解](https://arxiv.org/abs/1803.11485)El valor de la distribución de los productos de la industria de la producción
- [Yu 等（2022）：PPO 在合作多智能体游戏中出人意料的有效性（MAPPO）](https://arxiv.org/abs/2103.01955):PPO en MARL se mostró de forma inesperada.
- [Vinyals 等（2019）：利用多智能体强化学习达到 StarCraft II 大师水平（AlphaStar）](https://www.nature.com/articles/s41586-019-1724-z)El entrenamiento de la liga de gran escala.
- [Silver 等（2017）：不借助人类知识掌握围棋（AlphaGo Zero）](https://www.nature.com/articles/nature24270)El juego es un juego de la vida.
- [Sutton 与 Barto（2018）：第 15 章，神经科学；第 17 章，前沿](http://incompleteideas.net/book/RLbook2020.pdf)En el caso de los sistemas de inteligencia, el sistema de inteligencia puede ser utilizado para resolver problemas de estabilidad.
- [Zhang、Yang 与 Başar（2021）：多智能体强化学习，选择性综述](https://arxiv.org/abs/1911.10635)En el caso de los Estados miembros, la participación en el mercado de trabajo es un factor importante.
