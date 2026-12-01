# 演员评论家:A2C y A3C(Actor-Crítico  A2C y A3C)

> REINFORCE  ruido muy grande 😇加入学习 $\hat{V}(s)$Los críticos, y la reducción de los comentarios, obtienen las mismas expectativas y las diferencias mucho más bajas de ventajas.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 04（TD 学习），阶段 9 · 06（REINFORCE）
**Time:** 约 75 分钟

## 问题(El problema)

Normalmente, la REINFORCE es eficaz, pero la situación es muy mala.$G_t$En diferentes contextos, el ruido puede ser más de 10 veces mayor.$\nabla \log \pi$De nuevo, el estimador de gradiente obtenido requiere miles de ciclos para que la estrategia se mueva con una pequeña cantidad de DQN a la misma distancia.

方差来自使用原始回报──减去基线 $b(s_t)$, es decir, cualquier función de estado, incluyendo el valor de la información adquirida, la expectativa no cambiará, la diferencia disminuirá.$\hat{V}(s_t)$    $\nabla \log \pi$相乘的量就是*优势(Vantaje) *:

```math
A(s, a) = G - \hat{V}(s)
```

El movimiento produce un retorno superior al nivel medio, bueno, bajo al nivel medio, bajo. El REINFORCE de los comentaristas es el "A* actores  comentadores  comentadores                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  

## 概念(El concepto)

![演员—评论家：策略网络加价值网络，以 TD 残差作为优势](../assets/actor-critic.svg)

**两个网络，一个共同损失：**

- **演员（Actor）** $\pi_\theta(a \mid s)$• estrategia, mediante la adopción de acciones, mediante la formación de la estrategia.
- **评论家（Critic）** $V_\phi(s)$Estimativa de la expectativa de retorno del estado, mediante minimización$(V_\phi(s) - \text{target})^2$訓練── hace mucho tiempo.

**优势。**两种标准形式:

- *MC 优势:* $A_t = G_t - V_\phi(s_t)$无偏,方差较高
- *TD 优势:* $A_t = r_{t+1} + \gamma V_\phi(s_{t+1}) - V_\phi(s_t)$有偏,因为使用 $V_\phi$, pero la diferencia es menor.$\delta_t$¿Qué es eso?

**n 步优势（n-step Advantage）。**Entre los dos valores:

```math
A_t^{(n)} = r_{t+1} + \gamma r_{t+2} + \ldots + \gamma^{n-1} r_{t+n} + \gamma^n V_\phi(s_{t+n}) - V_\phi(s_t)
```

$n = 1$Es puramente TD,$n = \infty$Es el primer programa de la serie de televisión de la serie.$n = 5$, MuJoCo 上的 PPO Uso $n = 2048$¿Qué es eso?

**广义优势估计（Generalized Advantage Estimation，GAE）。**Schulman等(2016) propuso a todos los n 步优势做指数加权平均:

```math
A_t^{\text{GAE}} = \sum_{l=0}^{\infty} (\gamma \lambda)^l \delta_{t+l}
```

Entre ellos $\lambda \in [0, 1]$¿Qué es eso?$\lambda = 0$• la capacidad de la empresa para desarrollar un sistema de gestión de la información y de la información;$\lambda = 1$En el caso de los Estados Unidos, el número de personas que se encuentran en el mercado de la información es de aproximadamente un millón.$\lambda = 0.95$Es el valor de 2026; ajuste hasta que el peso necesario se alcance.

**A2C：同步优势演员—评论家（Advantage Actor-Critic）。**Desde$N$个并行环境各收集 $T$步, calcular cada paso ventaja, actualizar a los actores y críticos en el conjunto de la cantidad, y luego repetir.

**A3C：异步优势演员—评论家（Asynchronous Advantage Actor-Critic）。**Mnih 等(2016) propuso── iniciación $N$个工作线程, cada uno de ellos ejecuta un ambiente. Cada trabajo线程 se aplica en su propio trayecto en su propio computador.

**组合损失。**

```math
L(\theta, \phi) = -\mathbb{E}[ A_t \cdot \log \pi_\theta(a_t \mid s_t) ] + c_v \cdot \mathbb{E}[(V_\phi(s_t) - G_t)^2] - c_e \cdot \mathbb{E}[H(\pi_\theta(\cdot \mid s_t))]
```

Tres elementos son la pérdida de la estrategia, el retorno de valor y la recompensa.`c_v ~ 0.5`¿Qué es esto?`c_e ~ 0.01`Es un clásico valor de inicio.

```figure
actor-critic
```

## 动手实现(Construirlo)

### 第 1 步:评论家(Pase 1: un crítico)

Usar el medio de error de cuadrado, MSE)$V_\phi(s) = w \cdot \text{features}(s)$¿Qué es esto ?

```python
def critic_update(w, x, target, lr):
    v_hat = dot(w, x)
    err = target - v_hat
    for j in range(len(w)):
        w[j] += lr * err * x[j]
    return v_hat
```

En el ambiente de presentación, los críticos reciben cientos de comentarios. En Atari, compartimos la CNN con el principal valor añadido de la producción.

### Se trata de un proceso de desarrollo de la tecnología de la información.

给定长度为 $T$de la trayectoria, así como de los últimos pasos de la actividad$V(s_T)$¿Qué es esto ?

```python
def compute_advantages(rewards, values, gamma=0.99, lam=0.95, last_value=0.0):
    advantages = [0.0] * len(rewards)
    gae = 0.0
    for t in reversed(range(len(rewards))):
        next_v = values[t + 1] if t + 1 < len(values) else last_value
        delta = rewards[t] + gamma * next_v - values[t]
        gae = delta + gamma * lam * gae
        advantages[t] = gae
    returns = [a + v for a, v in zip(advantages, values)]
    return advantages, returns
```

`returns`Es el objetivo del comentarista;`advantages`Usado para venir con$\nabla \log \pi$¿Qué pasa?

### Se trata de un proceso de actualización de la información.

```python
for step_i, (x, a, _r, probs) in enumerate(traj):
    adv = advantages[step_i]
    target_v = returns[step_i]

    # critic
    critic_update(w, x, target_v, lr_v)

    # actor
    for i in range(N_ACTIONS):
        grad_logpi = (1.0 if i == a else 0.0) - probs[i]
        for j in range(N_FEAT):
            theta[i][j] += lr_a * adv * grad_logpi * x[j]
```

 Adopta el mismo método, cada trayectoria actualizada una vez, actores y críticos utilizan el índice de aprendizaje independiente

### Paso 4:并行化,A3C y A2C

- **A3C：** Inicio $N$个线程, su propio funcionamiento ambiente y su propio desarrollo, regularmente hacia el compartimiento principal de los puntos de distribución de la escala actualización.
- **A2C：**En un proceso único$N$个环境实例,将观测堆叠为 `[N, obs_dim]`批量前向、批量反向传播──GPU utilization rate higher,具有确定性,也更易分析,是2026年的默认方案──

Para ser más fácil de entender, el código de juguete se utiliza en un único tramo; se cambia para el lote A2C sólo se necesita tres líneas de numpy.

## 常见陷(Pitras)

- **演员梯度之前的评论家偏差。** Criticador si es casual, la base de la línea no tiene información, es equivalente a entrenar en puro ruido
- **优势归一化。**Cada lote se clasificará en un valor medio de cero, unidad de diferencia de estándar, casi sin aumentar el coste, pero con un entrenamiento de estabilidad considerable.
- **共享主干。**图像输入下, los actores y los críticos utilizan el extractor de características compartidas 独立输出头.
- **同策略约定。**Cada dato de A2C sólo puede actualizarse una vez más.
- **熵坍缩。**No hay .$c_e > 0$Cuando la estrategia se actualiza cientos de veces, se acaba de determinar, y se deja de explorar.
- **奖励尺度。** La amplitud de ventajas depende de la escala de la recompensa

## 实际应用(Use It)

En 2026 muy pocos elegían A2C/A3C, pero los métodos posteriores estaban en proceso de mejorar su estructura:

| 方法 | 与 A2C 的关系 |
|--------|----------------|
| PPO | A2C 加裁剪的重要性比率，支持多轮更新 |
| IMPALA | A3C 加 V-trace 离策略修正 |
| SAC（阶段 9 · 07） | 带软价值评论家的离策略 A2C（下一课） |
| GRPO（阶段 9 · 12） | 去掉评论家的 A2C，使用组相对优势 |
| DPO | 将 A2C 化为偏好排序损失，无需采样 |
| AlphaStar / OpenAI Five | A2C 加联赛训练与模仿预训练 |

En el artículo de 2026 verá las ventajas, y debería pensar en los actores y los críticos.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-actor-critic-trainer.md`¿Qué es esto ?

```markdown
---
name: actor-critic-trainer
description: 为给定环境生成 A2C / A3C / GAE 配置，明确优势估计与损失权重。
version: 1.0.0
phase: 9
lesson: 7
tags: [rl, actor-critic, gae]
---

给定环境和计算预算，输出：

1. 并行方式。A2C（GPU 批量）或 A3C（CPU 异步），以及工作线程数。
2. 轨迹长度 T。每次更新、每个环境收集的步数。
3. 优势估计器。n 步或 GAE(λ)，明确 λ。
4. 损失权重。`c_v`（价值）、`c_e`（熵）、梯度裁剪。
5. 学习率。演员和评论家的学习率；若独立设置则分别给出。

时域超过 1000 的环境中，拒绝单工作线程 A2C，因为过度依赖同策略采样且太慢。没有优势归一化时拒绝交付。若 `c_e = 0` 且观测熵 < 0.1，标记为熵坍缩。
```

## 练习(Ejercicios)

1. **简单。**En el mundo de 4×4, con MC 优势 $(G_t - V(s_t))$                                                                                                                                                                                                                                                              
2. **中等。**改用 TD                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $(r + \gamma V(s') - V(s))$¿Cuánto ha disminuido la diferencia de ventajas de cada lote?
3. **困难。**实现 GAE(λ),扫描 $\lambda \in \lbrace 0, 0.5, 0.9, 0.95, 1.0 \rbrace$¿Cuál es el mejor punto de desviación para la tarea?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 演员（Actor） | “策略网络” | $\pi_\theta(a \mid s)$，通过策略梯度更新。 |
| 评论家（Critic） | “价值网络” | $V_\phi(s)$，通过对回报 / TD 目标做 MSE 回归更新。 |
| 优势（Advantage） | “比平均好多少” | $A(s, a) = Q(s, a) - V(s)$ 或其估计器，用来乘以 $\nabla \log \pi$。 |
| TD 残差（TD Residual） | “δ” | $\delta_t = r + \gamma V(s') - V(s)$；单步优势估计。 |
| 广义优势估计（GAE） | “插值旋钮” | n 步优势的指数加权和，由 $\lambda$ 参数化。 |
| 优势演员—评论家（A2C） | “同步演员—评论家” | 跨环境组成批量，每段轨迹做一次梯度更新。 |
| 异步优势演员—评论家（A3C） | “异步演员—评论家” | 工作线程向共享参数服务器推送梯度；原始论文的方法，2026 年较少使用。 |
| 自举（Bootstrap） | “在时域末端使用 V” | 截断轨迹，加上 $\gamma^n V(s_{t+n})$ 补足求和。 |

## 延伸阅读(Lea más)

- [Mnih 等（2016）：深度强化学习的异步方法](https://arxiv.org/abs/1602.01783)A3C, el primer grupo de actores
- [Schulman 等（2016）：使用广义优势估计进行高维连续控制](https://arxiv.org/abs/1506.02438)¿Qué es eso?
- [Sutton 与 Barto（2018）：第 13 章，演员—评论家方法](http://incompleteideas.net/book/RLbook2020.pdf)La base teórica: el comentario para la red neuronal, debe ser un punto de referencia para el capítulo 9.
- [Espeholt 等（2018）：IMPALA](https://arxiv.org/abs/1802.01561):带 V-trace 离策略修正的可扩展分布式演员评论家──
- [OpenAI Baselines / Stable-Baselines3](https://stable-baselines3.readthedocs.io/)La producción de la clase A2C/PPO 
- [Konda 与 Tsitsiklis（2000）：演员—评论家算法](https://papers.nips.cc/paper/1786-actor-critic-algorithms)El resultado de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la cuadro de la evaluación de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuento de la cuento.
