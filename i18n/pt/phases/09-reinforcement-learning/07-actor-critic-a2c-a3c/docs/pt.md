# 演员评论家:A2C 与 A3C(Actor-Critic  A2C e A3C)

> REINFORCE 噪声很大──加入学习 $\hat{V}(s)$Os críticos, e a redução do seu feedback, obtêm as mesmas expectativas e muito menos vantagens.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 04（TD 学习），阶段 9 · 06（REINFORCE）
**Time:** 约 75 分钟

## 问题(O problema)

Normalmente, a REINFORCE é eficaz, mas a situação é muito má.$G_t$Em diferentes contextos, a diferença pode ser superior a 10 vezes.$\nabla \log \pi$Em média, os estimadores de gradiente obtidos precisam de milhares de ciclos para permitir que a estratégia se mova com uma pequena quantidade de DQN a mesma distância.

方差来自使用原始回报──减去基线 $b(s_t)$, isto é, qualquer função de estado, incluindo o valor aprendido, espera que não mude, a diferença vai diminuir.$\hat{V}(s_t)$   $\nabla \log \pi$相乘的量就是*优势(Avantagem) *:

```math
A(s, a) = G - \hat{V}(s)
```

O movimento produz um retorno superior ao nível médio é bom, inferior ao nível médio é diferente.

## 概念(O conceito)

![演员—评论家：策略网络加价值网络，以 TD 残差作为优势](../assets/actor-critic.svg)

**两个网络，一个共同损失：**

- **演员（Actor）** $\pi_\theta(a \mid s)$• estratégias, através da tomada de medidas, através da formação de estratégias.
- **评论家（Critic）** $V_\phi(s)$A avaliação do estado de emergência é reduzida.$(V_\phi(s) - \text{target})^2$- Treinamento.

**优势。**两种标准形式:

- *MC 优势:* $A_t = G_t - V_\phi(s_t)$Não há diferença, há diferença maior.
- *TD 优势:* $A_t = r_{t+1} + \gamma V_\phi(s_{t+1}) - V_\phi(s_t)$有偏,因为使用 $V_\phi$, mas o número de resíduos é muito menor.$\delta_t$- Não.

**n 步优势（n-step Advantage）。**Entre os dois valores:

```math
A_t^{(n)} = r_{t+1} + \gamma r_{t+2} + \ldots + \gamma^{n-1} r_{t+n} + \gamma^n V_\phi(s_{t+n}) - V_\phi(s_t)
```

$n = 1$É pura TD,$n = \infty$É MC。 maioria realizações em Atari $n = 5$, MuJoCo 上的 PPO 使用 $n = 2048$- Não.

**广义优势估计（Generalized Advantage Estimation，GAE）。**Schulman 等(2016) propôs para todos os n 步优势做指数加权平均:

```math
A_t^{\text{GAE}} = \sum_{l=0}^{\infty} (\gamma \lambda)^l \delta_{t+l}
```

Entre eles $\lambda \in [0, 1]$- Não.$\lambda = 0$• a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a) a$\lambda = 1$Não há diferença.$\lambda = 0.95$É o valor de 2026; ajuste-o até que a diferença entre o diferencial e o diferencial atinja o peso necessário.

**A2C：同步优势演员—评论家（Advantage Actor-Critic）。**De$N$个并行环境各收集 $T$步,计算每步优势, 合并批量上更新演员和评论员,然后重复──它是A3C 更简单, 更容易扩展的同类方法──

**A3C：异步优势演员—评论家（Asynchronous Advantage Actor-Critic）。**Mnih 等(2016) propôs── iniciação $N$个工作线程, cada um executando um ambiente. Cada trabalho线程, de acordo com seu próprio trajeto em seu local de cálculo gradiente, re-oisense aplicado a servidores de parâmetros compartilhados.

**组合损失。**

```math
L(\theta, \phi) = -\mathbb{E}[ A_t \cdot \log \pi_\theta(a_t \mid s_t) ] + c_v \cdot \mathbb{E}[(V_\phi(s_t) - G_t)^2] - c_e \cdot \mathbb{E}[H(\pi_\theta(\cdot \mid s_t))]
```

Três elementos são: estratégia de perda de grau de valor, retorno de valor e recompensa.`c_v ~ 0.5`- Não.`c_e ~ 0.01`É um clássico valor de partida.

```figure
actor-critic
```

## 动手实现(Construir)

### 第 1 步:评论家(Passo 1: um crítico)

Usage average error error (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (MEDI) (M) (MEDI) (M) (MEDI) (M) (M) ), em inglês)$V_\phi(s) = w \cdot \text{features}(s)$- Não .

```python
def critic_update(w, x, target, lr):
    v_hat = dot(w, x)
    err = target - v_hat
    for j in range(len(w)):
        w[j] += lr * err * x[j]
    return v_hat
```

Em um ambiente de exibição, os críticos conseguem receber centenas de reabrações.

### 第 2 步:n 步优势(Passo 2: vantagem passo n)

给定长度为 $T$As funções de um grupo de pessoas são:$V(s_T)$- Não .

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

`returns`É o objetivo do comentador;`advantages`Usá-lo com$\nabla \log \pi$- Não.

### 第 3 步:组合更新(Passo 3: atualização combinada)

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

采用同策略方式,每条轨迹更新一次,演员和评论员使用独立学习率──

### 第 4 步:并行化,A3C e A2C(Passo 4: paralelação)

- **A3C：** iniciação $N$个线程, respectivos ambientes de funcionamento e de divulgação, periodicamente em comum, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral, em geral,
- **A2C：**Em um processo único$N$个环境实例,将观测堆叠为 `[N, obs_dim]`批量前向、批量反向传播──GPU utilization rate higher,具有确定性,也更易分析,是2026年默认方案──

Para facilitar a compreensão, o código de brinquedo é utilizado em uma única linha; é necessário apenas três linhas de Numpy.

## 常见陷(Pitfalls)

- **演员梯度之前的评论家偏差。** comentador  se for casual, a linha de base não tem informação, equivalente a treinar em ruído puro
- **优势归一化。**Cada lote de produtos, com vantagem de uma redução de valor médio a zero, pode aumentar o custo sem aumentar, mas pode ser muito estável.
- **共享主干。**图像输入下, os actores e os críticos usam o compartilhamento de características de extractor 独立输出头.
- **同策略约定。**A A2C só pode atualizar-se uma vez mais.
- **熵坍缩。**Não há nada .$c_e > 0$Depois de algumas centenas de atualizações, a estratégia está quase definida e não se explora mais.
- **奖励尺度。** A amplitude de vantagem depende da escala de recompensa

## 实际应用(Use It)

Em 2026 muito poucos escolheram finalmente A2C/A3C, mas os métodos posteriores estão em desenvolvimento para melhorar a sua estrutura:

| 方法 | 与 A2C 的关系 |
|--------|----------------|
| PPO | A2C 加裁剪的重要性比率，支持多轮更新 |
| IMPALA | A3C 加 V-trace 离策略修正 |
| SAC（阶段 9 · 07） | 带软价值评论家的离策略 A2C（下一课） |
| GRPO（阶段 9 · 12） | 去掉评论家的 A2C，使用组相对优势 |
| DPO | 将 A2C 化为偏好排序损失，无需采样 |
| AlphaStar / OpenAI Five | A2C 加联赛训练与模仿预训练 |

Em 2026 em seu artigo, verá vantagens, e devemos pensar em actores e críticos.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-actor-critic-trainer.md`- Não .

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

## 练习(Exercícios)

1. **简单。**Em 4×4 网格世界, usando MC 优势 $(G_t - V(s_t))$                                                                                                                                                                                                                                                              
2. **中等。**改用 TD 残差优势 $(r + \gamma V(s') - V(s))$- a quantidade de produtos que são utilizados para a produção de produtos,
3. **困难。**实现 GAE(λ),扫描 $\lambda \in \lbrace 0, 0.5, 0.9, 0.95, 1.0 \rbrace$, desenhar a relação entre o retorno final e a eficiência da amostra. Onde está o melhor ponto de desvio da tarefa?

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Mnih 等（2016）：深度强化学习的异步方法](https://arxiv.org/abs/1602.01783)A3C, inicialmente diferente.
- [Schulman 等（2016）：使用广义优势估计进行高维连续控制](https://arxiv.org/abs/1506.02438)- Não.
- [Sutton 与 Barto（2018）：第 13 章，演员—评论家方法](http://incompleteideas.net/book/RLbook2020.pdf)O que é o que é o "conjunto" do capítulo 9?
- [Espeholt 等（2018）：IMPALA](https://arxiv.org/abs/1802.01561)O que é o "V-trace" (em inglês)
- [OpenAI Baselines / Stable-Baselines3](https://stable-baselines3.readthedocs.io/)A produção de classe A2C/PPO 
- [Konda 与 Tsitsiklis（2000）：演员—评论家算法](https://papers.nips.cc/paper/1786-actor-critic-algorithms)O resultado foi o resultado da análise de dados.
