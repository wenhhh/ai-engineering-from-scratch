# Deep Q 网络 (DQN)

> Em 2013, Mnih utilizou o primeiro jogo de treinamento de imagens simples Q, vencendo todos os clássicos de aprendizagem de inteligência em sete jogos Atari. Em 2015, o jogo foi publicado em Nature, iniciando a fase de aprendizagem de força profunda.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 03（反向传播），阶段 9 · 04（Q 学习、SARSA）
**Time:** 约 75 分钟

## 问题(O problema)

O quadro Q precisa ser usado para cada estado (Q 值). O quadro Atari tem 210×160×3 = 100.800 características.

O problema parece ser resolvido pela rede neurológica.$Q(s, a; \theta)$替代 Q 表──但这点只需要几十年才能实现──简单地把函数逼近用于 Q 学习,会在致命三要素(Deadly Triad) 下发散:函数逼近 + 自举 + 离策略学习──Mnih 等(2013、2015) encontrou três técnicas de engenharia de treinamento estável:

1. **经验回放（Experience Replay）**Eliminar a correlação entre os transferências.
2. **目标网络（Target Network）**结自举目标──
3. **奖励裁剪（Reward Clipping）**统一梯度幅度──

A DQN do Atari  primeiro a fazer a mesma estrutura                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

## 概念(O conceito)

![DQN 训练循环：环境、回放缓冲区、在线网络、目标网络、贝尔曼 TD 损失](../assets/dqn.svg)

**目标。**DQN 最小化神经 Q 函数 单步 TD 损失:

```math
L(\theta) = \mathbb{E}_{(s,a,r,s') \sim D}[ (r + \gamma \max_{a'} Q(s', a'; \theta^-) - Q(s, a; \theta))^2 ]
```

$\theta$= On-line network, cada passo através da gradiência abaixo atualização.$\theta^-$= 目标网络, periodicidade de $\theta$复制(约每 10,000 步) ⋅$D$= 存储历史转移的回放缓冲区──

**按重要性排序的三个技巧：**

**经验回放。**Usar um ambiente de conservação`~10⁶`条转移, cada etapa de treinamento é proporcional ao tempo, como um pequeno lote. Isto rompe a correlação de tempo, porque a continuação é quase a mesma; fazer com que a rede possa repetir a aprendizagem de transferências raras; também eliminar a correlação de renovação de gradientes continuos.

**目标网络。**Em ambos os lados da quadrada de Berlim, usar a mesma rede.$Q(\cdot; \theta)$, tornar o objetivo em movimento em cada atualização, equivalente a perseguir a própria corrida.$Q(\cdot; \theta^-)$❖ Cada um$C$步复制 $\theta \to \theta^-$, Deixe o objetivo de regresso manter-se estável em milhares de ciclos de atualização.$\theta^- \leftarrow \tau \theta + (1-\tau) \theta^-$(DDPG、SAC utilização) é uma variação mais suave.

**奖励裁剪。**Atari  amplitude de prêmios de 1 a mais de 1000 ∞$\lbrace-1, 0, +1 \rbrace$Não é contra o facto de o Atari ser aplicado apenas para se concentrar em números negativos.

**双重 DQN（Double DQN）。**Hasselt(2016) Modificar o máximo de parábola: using在线网络*选择*动作, using目标网络*评估*动作──

```math
\text{target} = r + \gamma Q(s', \arg\max_{a'} Q(s', a'; \theta); \theta^-)
```

Pode ser substituído diretamente, o efeito está mais bem.

**其他改进（Rainbow，2017）：**优先回放(更多采样高 TD 误差转移) 、对偶架构(独立的$V(s)$O que é um dos principais benefícios de um sistema de gestão de dados?

```figure
f3-dqn-stability
```

## 动手实现(Construir)

O código aqui é apenas com base em padrões, não é preciso fazer numpe.

### 第 1 步:回放缓冲区(Passo 1: Buffer de repetição)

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

Atari usa cerca de 106 unidades de capacidade, com o original DQN igual à primeira reunião de 50 mil unidades de transferência; nosso ambiente de brinquedos 5 mil é suficiente.

### 第 2 步:微型 Q 网络, manuscrit MLP(Passo 2: uma pequena rede Q)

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

前向传播:线性层 → ReLU → 线性层――这就是整个网络──

### 第 3 步:DQN 更新(Passo 3: a atualização do DQN)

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

A sua estrutura é a mesma do Q 學习 do quarto curso, com apenas dois pontos diferentes:$Q(\cdot; \theta)$Controvertida, não indicada;$Q(\cdot; \theta^-)$- Não.

### 第 4 步: ciclo de estrangeiro (estépio 4: o ciclo externo)

Cada um de nós, de acordo com o que é que ele está a fazer.$Q(\cdot; \theta)$ adoptar ε-贪心动作, será transferido para a área de缓冲, 采样小批量, executar uma escala de actualização,并定期同步 $\theta^- \leftarrow \theta$模式如下:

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

Em todo o mundo, usando 16 dimensões de estado de calor, cerca de 500 circuitos inteligentes conseguem aprender quase as melhores estratégias.

## 常见陷(Pitfalls)

- **致命三要素。**Função aproximada + estratégia de saída + auto-revelação pode ser disseminada.
- **探索。**ε ∞ deve diminuir, normalmente em cerca de 10% do processo de treinamento anterior, de 1.0 ∞ para 0.01∞.
- **高估。**Para Q                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            `max`O ambiente de produção sempre usa DQN duplo.
- **奖励尺度。**A redução ou a redução dos prémios; a amplitude de gradiente em relação à amplitude dos prémios em relação à mesma.
- **回放缓冲区冷启动。**缓冲区积累数千条转移后再训练―― inicialmente apenas cerca de 20 amostras de gradiente levarão a sobre-adaptar―
- **目标同步频率。**过频约等于没有目标网络;过疏约等于使用陈旧目标──Atari DQN Cada 10.000 环境步骤同步──experience rules is about 1/100 of each training time domain 同步一次──
- **观测预处理。**Atari DQN 堆叠 4                                                                                                                                                                                                                                                           

## 实际应用(Use It)

Em 2026, o DQN  é raramente o método mais avançado, mas ainda é um referente base de algoritmos estratégicos:

| 任务 | 首选方法 | 为什么不直接用 DQN？ |
|------|------------------|--------------|
| 类 Atari 的离散动作任务 | Rainbow DQN 或 Muesli | 框架相同，技巧更多。 |
| 连续控制 | SAC / TD3（阶段 9 · 07） | DQN 没有策略网络。 |
| 同策略 / 高吞吐量 | PPO（阶段 9 · 08） | 无需回放缓冲区，更易扩展。 |
| 离线强化学习 | CQL / IQL / Decision Transformer | 保守的 Q 目标，避免自举失控。 |
| 大型离散动作空间（推荐系统） | 带动作嵌入的 DQN，或 IMPALA | DQN 可用，配套改进很重要。 |
| 大语言模型强化学习 | PPO / GRPO | 面向序列而非单步，损失不同。 |

Estas experiências ainda podem ser transferidas. O regresso e a rede de objetivos aparecem na SAC, TD3, DDPG, SAC-X, AlphaZero, em todas as áreas de aprendizagem de potência e de amortecimento.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-dqn-trainer.md`- Não .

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

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`, desenhar cada ciclo de rotação curva;. Quantos circuitos depois de uma operação média superior a -10?
2. **中等。**禁用目标网络, em Berlim objetivos em ambos os lados são utilizados on-line网络―― medir treinamento instabilidade: retornos vai oscilar ou se dispersar?
3. **困难。**添加双重 DQN:在线网络选择 `argmax a'`, objectivo de avaliação da rede.`Q(s_0, best_a)`Com relação à realidade$V^{\ast}(s_0)$- Não.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Mnih 等（2013）：使用深度强化学习玩 Atari](https://arxiv.org/abs/1312.5602)O estudo foi publicado em 2013 e foi publicado em 2013 e publicado em 2013 e publicado em 2013 e publicado em 2013 e publicado em 2013 e publicado em 2013 e publicado em 2013 e publicado em 2013 e publicado em 2013 e publicado em 2013 e publicado em 2014 e publicado em 2014 e publicado em 2018.
- [Mnih 等（2015）：通过深度强化学习实现人类水平控制](https://www.nature.com/articles/nature14236): publicado em Nature's 49 games DQN 论文──
- [Hasselt、Guez、Silver（2016）：采用双 Q 学习的深度强化学习](https://arxiv.org/abs/1509.06461)Não é o que se passa?
- [Wang 等（2016）：对偶网络架构](https://arxiv.org/abs/1511.06581)- Não, não.
- [Hessel 等（2018）：Rainbow，组合深度强化学习改进](https://arxiv.org/abs/1710.02298)A primeira é a de um grupo de jovens.
- [Sutton 与 Barto（2018）：第 9 章，带函数逼近的同策略预测](http://incompleteideas.net/book/RLbook2020.pdf)O objetivo da rede de relações de relações entre os três elementos é o de controlar a sua estrutura.
- [CleanRL 的 DQN 实现](https://docs.cleanrl.dev/rl-algorithms/dqn/)O estudo de desenvolvimento de um sistema de gestão de dados e de dados em matéria de gestão de dados e de dados, que é um dos principais elementos de desenvolvimento de dados e de dados, foi realizado em uma base de dados de dados e de dados.
