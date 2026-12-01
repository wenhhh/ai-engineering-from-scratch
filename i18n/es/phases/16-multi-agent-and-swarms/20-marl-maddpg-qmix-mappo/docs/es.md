# Más inteligentes y más inteligentes

> La tradición de la coordinación de múltiples inteligencias sigue afectando a la LLM  sistemas inteligentes **MADDPG**(Lowe 等,NeurIPS 2017,arXiv:1706.02275) propone un entrenamiento concentrado, ejecutado distribuido, entrenamiento centralizado, ejecución descentralizada, CTDE): durante el entrenamiento, cada comentarista ve el estado y la actividad de todos los cuerpos inteligentes; el test se ejecuta solo en el área de los operadores.**QMIX**(Rashid 等, ICML 2018,arXiv:1803.11485) a través de una red única de combinación de valores para desglosar; Q 合 de cada cuerpo inteligente para convertirse en un Q, hacer `argmax`能直接分解到各智能体, en StarCraft Multi-Agent Challenge (SMAC) ocupa el primer lugar.**MAPPO**(Yu 等,NeurIPS 2022,arXiv:2103.01955) es la adopción de PPO de función de valor centralizado; sólo se necesita una pequeña cantidad de modificación, para lograr una eficacia sorprendente en el mundo de partículas, SMAC, Google Research Football y Hanabi.**2026 年合作式 MARL 的默认基线** Esta clase se basa en el ejemplo de la creación de modelos de juegos en el mundo de la red pequeña, y antes de la formación de la LLM, se ejercitarán estos tres pensamientos en la memoria de la piel.

**Type:** Learn
**Languages:** Python (stdlib, small NumPy-free implementations), TypeScript
**Prerequisites:** Phase 09 强化学习（Reinforcement Learning）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~90 分钟

## 问题(Problema)

El sistema de LLM 智能体系统越来越多地为智能体间协调训练策略:何时让渡、何时行动、调用哪个同伴. El campo de la literatura de este tipo de estrategias es el aprendizaje de refuerzo de múltiples agentes, MARL, que fue anterior a la ola de LLM y es dominado por una minoría de algoritmos principales.

缺少模式术语,阅读 MARL 论文会很困难――集中训练、分散执行(CTDE) 价值分解和集中式评论家 no son palabras populares, sino respuestas concretas a problemas concretos:

- 独立强化学习(每个智能体单独学习): desde el punto de vista de cada智能体, el ambiente no es plano.
- 集中式强化学习 (集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式强化学习) (en inglés: 集中式) (en inglés: 集中式) (en inglés: 集中式) (en inglés: 集中式) (en inglés: 集中式) (en inglés: ), (en inglés: ), (en inglés: ), (en inglés: ).
- CTDE 兼得两者的优势: utilizar la formación de información general, en la implementación de estrategias locales.

## 概念(Concepto)

### 论文使用的三类环境(Tres ambientes que utilizan los artículos)

- **Particle World（多智能体粒子环境）。**包含合作 / 竞争任务的简单二维物理环境――MADDPG plataforma de ensayo inicial――
- **StarCraft Multi-Agent Challenge（SMAC）。**合作式微操,部分可观测──QMIX 的试验平台──动作离散、状态连续──
- **Google Research Football、Hanabi、MPE。**MAPPO de la base de la línea de medio ambiente.

Diferente ambiente tiene diferentes tipos de movimiento / observación, según este algoritmo de selección.

### MADDPG(2017):CTDE 模式(el patrón de CTDE)

Cada uno de los inteligentes .`i`拥有行动者 (actora)`mu_i(o_i)`,将自观察映射为动作. Cada uno de los miembros del grupo tiene también un crítico.`Q_i(x, a_1, ..., a_n)`, entrenamiento en tiempo para ver todas las observaciones y movimientos.

```
行动者更新：    grad_theta_i J = E[grad_theta mu_i(o_i) * grad_a_i Q_i(x, a_1..n) at a_i=mu_i(o_i)]
评论家更新：    给定下一状态联合估计，对 Q_i(x, a_1..n) 执行时序差分（TD）更新
```

Por qué utilizar CTDE: al entrenar, sabemos el movimiento de todos los cuerpos inteligentes, usándolo para reducir la diferencia entre los críticos.`o_i`No se ha utilizado`mu_i(o_i)`¿Qué es eso?

失败模式: El tamaño de los comentarios crece con el aumento de N 个智能体 (n) 输入包含所有动作) ⋅ no se adopta la aproximación, difícil de ampliar a unos 10 个智能体以上──

### QMIX(2018): valor descompuesto(descomposición del valor)

                                                                                                                                                                                                                                                              `Q_tot`Es la función única de la combinación de Q valores de cada cuerpo inteligente:

```math
Q_{\text{tot}}(\tau, a) = f\big(Q_1(\tau_1, a_1), \ldots, Q_n(\tau_n, a_n)\big), \quad \frac{\partial f}{\partial Q_i} \ge 0
```

单调性保证: Cada uno de los inteligentes tiene una elección independiente `argmax_{a_i} Q_i`, así que podemos calcular .`argmax_a Q_tot`¿Qué es esto?**恰好就是所需的分散执行性质** En el entrenamiento, la red mezclada según el Q de cada cuerpo inteligente`Q_tot`¿Qué es eso?

QMIX ¿Por qué en SMAC? 合作式 StarCraft 微操具有同构智能体、局部观察、全局奖励,完美匹配价值分解──

失败模式:单调性约束较强; la estructura de recompensa de ciertas tareas no puede ser un solo modo de desglosarse (en inglés)  失败模式:单调性约束较强;                                                                                                                                                                                                                                      

### MAPPO(2022):被忽视的默认方案 (el default pasado por alto)

PPO de muchos agentes: PPO con función de valor centralizada. Cada uno de ellos tiene su propia estrategia. Todos los cuerpos inteligentes comparten o tienen una función de valor en el estado completo. En los cinco criterios de base para el año 2022, comparando MAPPO, MADDPG y su expansión, se encuentra:

- MAPPO en el mundo de partículas, SMAC, Google Research Football, Hanabi, MPE, alcanza o supera la estrategia MARL 方法
- Sólo se necesita una cantidad de más de la cantidad de mejoras.
- 訓練稳定,可跨随机种子复现──

Antes de este artículo, la comunidad había subestimado la estrategia MARL. En 2026, el MAPPO es la base de la cooperación MARL; cualquier nuevo método debe superarlo.

### LLM 智能体工程师为何应关注(Por qué los ingenieros de LLM-agentes deben preocuparse)

Tres usos directos:

1. **路由器训练（Router training）。**El problema de MARL de un router centralizado y un sistema inteligente distribuido es el problema de MARL de un router centralizado.
2. **角色涌现（Role emergence）。**En el modelo de un cuerpo inteligente generado, el cuerpo inteligente entrenado asume un papel complementario a medida que pasa el tiempo, en esencia es un problema MARL.
3. **多智能体工具使用（Multi-agent tool use）。**Cuando los instrumentos de intercambio de inteligencia y el presupuesto compiten, mediante el entrenamiento CTDE, se puede obtener el cumplimiento de las estrategias locales de recursos limitados y desplegables.

实际注意点:2026年, la mayoría de las empresas de producción de LLM 智能体系统通过提示设定策略,而不是 entrenamiento.

### 超越强化学习的 CTDE 设计模式(CTDE como un patrón de diseño más allá de RL)

Incluso no entrenado, CTDE también es útil arquitectura de modo:

- En la fase de diseño, supongamos que el equipo completo sea visible.
- En el tiempo de la ejecución, la fuerza dispersa: cada cuerpo inteligente sólo ve.`o_i`¿Qué es eso?

Este modelo te obliga a mantener de forma manifiesta cada estado de un cuerpo inteligente, y a pensar de antemano en la observabilidad de la parte.

### Problema de la no estacionalidad)

Cuando muchos cuerpos inteligentes aprenden simultáneamente, cada uno de ellos está tratando este problema:

- MADDPG: Los críticos de la revista han visto todos los movimientos, por lo que su estimación de valor es estable.
- QMIX: el valor de la descomposición se desplazará a la definición de un espacio Q ∈ Unified.
- MAPPO: la función de valor centralizado inhibe los cambios de estrategia de otros inteligentes.

En el sistema de LLM, la apariencia de la estabilidad es: mi cuerpo inteligente se vuelve normal, ahora se ha vuelto otro cuerpo inteligente, mi comportamiento es inusual.

### 本课不涵盖的内容(Lo que esta lección NO cubre)

实际网络训练属于第09 阶段──本课构建脚本化策略版本,不进行梯度更新,演示CTDE、价值分解和集中式价值模式──目的是使用完整的MARL库(PyMARL、MARLlib、RLlib多代理) 之前,先内化这些模式──

```figure
sw-ctde
```

## 动手构建(Construirlo)

`code/main.py`En el mundo de la cooperación en red de microtipo binario inteligente se han realizado tres modelos:

- 环境:4×4 网格 两智能体、一个奖励点──任一智能体到达奖励点,则奖励 = 1,任务结束──
- `IndependentAgents`Cada uno de ellos será considerado como un medio ambiente.
- `MADDPGStyle`El análisis de la información de los autores de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la ciencia de los Estados Unidos de la ciencia de la ciencia de los Estados Unidos de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de los Estados Unidos de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de los Estados de la ciencia de los Estados de los Estados de los Estados de los Estados de los Estados de los Estados de los Estados de los Estados de la ciencia de los Estados de la ciencia de los Estados de la ciencia de la ciencia de los Estados de los Estados de la ciencia de la ciencia de los ciencias de la ciencia de los ciencias de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la
- `QMIXStyle`: utilizar un único módulo de mezclado para realizar la valorización.
- `MAPPOStyle`: función de valor centralizado; estrategia relativa a la base de la actualización de la información compartida.

Cuatro métodos de ejecución de la misma recorrido, reportando el número medio de pasos para alcanzar el objetivo.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出: independiente inteligente cuerpo necesita un promedio de aproximadamente 6 pasos; CTDE 变体趋向约3.5 pasos(4×4 网格的最佳值为3);; incluso utilizando estrategias de escritura, todavía puede realizar diferencias de modelo;;

## 实际使用(Use It)

`outputs/skill-marl-picker.md`Es para determinar las tareas de múltiples cuerpos inteligentes seleccionar las habilidades de los algoritmos MARL, considerar la cooperación o la competencia, la conformación o la construcción, el tipo de espacio de movimiento, la escala y la recompensa de señales.

## 交付上线(Envío)

En el ambiente de producción MARL no es habitual.

- **从 MAPPO 开始（Start with MAPPO）。**El artículo de 2022 estableció su base de la situación; antes de volver a implementarlo, se puede esperar un tiempo de varios semanas para perseguir el método de la expansión.
- **记录每个智能体的观察与动作流（Log every agent's observation and action stream）。**没有逐智能体轨迹,调试 MARL 几乎无望──
- **分离训练代码与执行代码（Separate training code from execution code）。**CTDE es una norma; hacer que los caminos de ejecución realmente sólo se puedan ver.`o_i`¿Qué es eso?
- **奖励塑形警告（Reward shaping warning）。**MARL para el diseño de premios muy sensible. Una de las faltas de coordinación en la forma de plástico será utilizada por la Inteligente Sociedad de Experimentación.
- **对于 LLM 智能体（For LLM agents）**, primero considere la estrategia de nivel de la información. Sólo cuando el conjunto de datos de intercambio, los señales de incentivos y la infraestructura esté listo, se puede dedicar a la formación MARL.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`◊ medir la diferencia de números de pasos entre los cuerpos inteligentes independientes y los cuerpos inteligentes de MAPPO ¿En la red de 6×6 ¿se incrementa o disminuye la diferencia?
2. 实现竞争变体: dos inteligentes, un punto de recompensa, sólo el primero que llega obtiene el premio.
3. 阅读 MADDPG(arXiv:1706.02275) 第 3 节──Use tu propia expresión, en falso código en forma de símbolo para lograr el comentario de la actualidad.
4. 阅读MAPPO(arXiv:2103.01955)──autor porqué piensa, que el valor concentrado + PPO 能在其基准上击败离策略 MARL?列出三项最有力的主张──
5. Para aplicar el CTDE como modelo de diseño, ¿qué información conjunta es útil en el diseño y no útil en la ejecución?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 多智能体强化学习（MARL） | “Multi-Agent RL” | 用于多智能体系统的强化学习。 |
| 集中训练、分散执行（CTDE） | “Centralized Training, Decentralized Execution” | 利用全局信息训练；以局部策略部署。 |
| MADDPG | “多智能体 DDPG（Multi-Agent DDPG）” | 使用逐智能体评论家的 CTDE；评论家看到所有观察与动作。 |
| QMIX | “价值分解” | 对逐智能体 Q 做单调混合。用于合作环境。 |
| MAPPO | “多智能体 PPO（Multi-Agent PPO）” | 具有集中式价值函数的 PPO。2026 年默认基线。 |
| 价值分解（Value decomposition） | “各个 Q 之和” | 将联合 Q 表示为逐智能体 Q 的单调函数。 |
| 非平稳性（Non-stationarity） | “移动目标” | 其他智能体学习时，每个智能体的环境随之变化。MARL 的核心问题。 |
| 同策略 / 离策略（On-policy / off-policy） | “从当前策略 / 回放中学习” | PPO 是同策略（MAPPO）；DDPG 和 Q-learning 是离策略。 |
| SMAC | “StarCraft Multi-Agent Challenge” | 合作式微操基准，QMIX 最初成长的试验场。 |

## 延伸阅读(Lea más)

- [Lowe 等：用于混合合作竞争环境的多智能体行动者评论家（Multi-Agent Actor-Critic for Mixed Cooperative-Competitive Environments）](https://arxiv.org/abs/1706.02275)El proyecto de ley de la Unión Europea (UE) 2017/797, de la Comisión, se ha aprobado en junio de 2017.
- [Rashid 等：QMIX：深度多智能体强化学习的单调价值函数分解（Monotonic Value Function Factorisation for Deep Multi-Agent Reinforcement Learning）](https://arxiv.org/abs/1803.11485)El proyecto de ley de la Unión Europea (UE) no se ha aprobado en el año 2016.
- [Yu 等：PPO 在合作多智能体游戏中的意外有效性（The Surprising Effectiveness of PPO in Cooperative Multi-Agent Games）](https://arxiv.org/abs/2103.01955)El proyecto de ley de la Unión Europea (UE) no se ha aprobado.
- [BAIR 关于 MAPPO 的博客文章（BAIR blog post on MAPPO）](https://bair.berkeley.edu/blog/2021/07/14/mappo/)En el caso de los países de la Unión Europea, el mapa de la región de la Unión Europea (UE) se ha convertido en un documento de referencia.
- [SMAC 仓库（SMAC repository）](https://github.com/oxwhirl/smac)El desafío multi-agente de StarCraft.
