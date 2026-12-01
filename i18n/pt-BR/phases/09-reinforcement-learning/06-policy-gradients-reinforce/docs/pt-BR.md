# 策略梯度: desde zero implement REINFORCE(Politica Gradiente  REINFORCE do zero)

> Não é uma nova estimativa de valor, mas sim uma estratégia de parametrização direta, a gradiente de cálculo de expectativas de retornos, em direção à ascensão.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 03（反向传播），阶段 9 · 03（蒙特卡洛），阶段 9 · 04（TD 学习）
**Time:** 约 75 分钟

## 问题(O problema)

Q 学习和 DQN 参数化是*value*函数,通过 `argmax Q`选择动作── é aplicável a movimentos e estados de separação.`argmax`?), ou necessitam de estratégias`argmax`O que é certo é que o que é certo é que o que é certo é que o que é certo é que o que é certo é que o que é certo é que o que é certo é que o que é certo é que o que é certo é que o que é certo é que o que é certo é que o que é certo é que é certo é que o que é certo é que é certo é que o que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é que é certo é certo é que é que é certo é certo é que é que é certo é certo é que é que é certo é certo é que é certo é que é certo é que é certo é que é que é certo é que é certo é que é certo é que é certo é que é certo é que é que é certo é que é certo é que é certo é que é que é certo é que é certo é certo é que é que é certo é certo é que é que é certo é que é que é certo é que é que é certo é que é que é certo é que é certo é que é certo é que é que é certo é que é certo é que é é é que é que é é certo é que é é é é é é é certo é que é que é que é é é é é é é é é é é é é é é é é é é é é é é é que é é é é é é é é é é é é que é é é é é é é é é é é é é que é é é é que

策略梯度 (Gradante de Política) 改为参数化 (Strategy)$\pi_\theta(a \mid s)$É a distribuição de dados de dados em rede de dados, de forma que a informação seja utilizada para a análise de dados.$\theta$A escala, em direção ao aumento, não existe.`argmax`Não há nada de melhor, só para o$J(\theta) = \mathbb E_{\pi_\theta}[G]$Faça um aumento de nível.

ReINFORCE 定理 ((Williams, 1992) explica esta escala pode ser calculada:$\nabla J(\theta) = \mathbb E_\pi[ G \cdot \nabla_\theta \log \pi_\theta(a \mid s) ]$◊运行一个回合,计算回报,每步乘以 $\nabla \log \pi_\theta(a \mid s)$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

Todos os grandes modelos de linguagem de 2026 são reforçados, incluindo PPO, DPO, GRPO, são melhorias da REINFORCE.

## 概念(O conceito)

![策略梯度：softmax 策略、log-π 梯度、回报加权更新](../assets/policy-gradient.svg)

**策略梯度定理。**Para qualquer coisa.$\theta$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\pi_\theta$- Não .

```math
\nabla J(\theta) = \mathbb{E}_{\tau \sim \pi_\theta}[ \sum_{t=0}^{T} G_t \cdot \nabla_\theta \log \pi_\theta(a_t \mid s_t) ]
```

Entre eles $G_t = \sum_{k=t}^{T} \gamma^{k-t} r_{k+1}$É um passo a passo.$t$开始的折扣回报── expectativa de$\pi_\theta$采样完整轨迹                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       $\tau$- Não.

**证明很短。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $J(\theta) = \sum_\tau P(\tau; \theta) G(\tau)$求导──使用 $\nabla P(\tau; \theta) = P(\tau; \theta) \nabla \log P(\tau; \theta)$, é o que significa "tructo de log-derivado").$\log P(\tau; \theta) = \sum \log \pi_\theta(a_t \mid s_t) + \text{environment terms that do not depend on } \theta$O ambiente é um elemento de desenvolvimento e de desenvolvimento.

**方差缩减技巧。**Normalmente, a diferença entre as forças de reinserção é grande.$\nabla \log \pi$Há ruído, os dois são maiores.

1. **减去基线（Baseline Subtraction）。**- Não .$G_t - b(s_t)$替换 $G_t$,基线 $b(s_t)$Só para não depender.$a_t$É o que eu quero.$\mathbb{E}[b(s_t) \cdot \nabla \log \pi(a_t \mid s_t)] = 0$, por isso ainda não há preconceito.$b(s_t) = \hat{V}(s_t)$, de onde obtiveram actores 评论家  Actor-Critic) método 第 07 课) 
2. **后续回报（Reward-to-go）。**- Não .$\sum_t G_t^{\text{from } t} \cdot \nabla \log \pi_\theta(a_t \mid s_t)$替换 $\sum_t G_t \cdot \nabla \log \pi_\theta(a_t \mid s_t)$❖ Para um determinado movimento, apenas o futuro retornará; os prémios do passado só contribuirão com um ruído de valor médio zero.

结合两者得到:

```math
\nabla J \approx (1/N) \sum_{i=1}^{N} \sum_{t=0}^{T_i} [ G_t^{(i)} - \hat{V}(s_t^{(i)}) ] \cdot \nabla_\theta \log \pi_\theta(a_t^{(i)} \mid s_t^{(i)})
```

É o reforço da linha de base, também o reforço direto da A2C (sexta-feira) e da PPO (sexta-feira).

**Softmax 策略参数化。**O padrão de escolha para o movimento de separação é:

```math
\pi_\theta(a \mid s) = \exp(f_\theta(s, a)) / \sum_{a'} \exp(f_\theta(s, a'))
```

Entre eles $f_\theta$É para cada movimento a saída de porcentagem de qualquer rede neuronal.

```math
\nabla_\theta \log \pi_\theta(a \mid s) = \nabla_\theta f_\theta(s, a) - \sum_{a'} \pi_\theta(a' \mid s) \nabla_\theta f_\theta(s, a')
```

O número de acções tomadas é reduzido ao valor esperado por parte da estratégia.

**连续动作的高斯策略（Gaussian Policy）。** $\pi_\theta(a \mid s) = N(\mu_\theta(s), \sigma_\theta(s))$- Não.$\nabla \log N(a; \mu, \sigma)$Há um sistema de expressão fechada. Esta é a base total do SAC necessário para a fase 9.

```figure
policy-gradient-landscape
```

## 动手实现(Construir)

### 第 1 步:softmax 策略网络(Passo 1: rede de políticas softmax)

```python
def policy_logits(theta, state_features):
    return [dot(theta[a], state_features) for a in range(N_ACTIONS)]

def softmax(logits):
    m = max(logits)
    exps = [exp(l - m) for l in logits]
    Z = sum(exps)
    return [e / Z for e in exps]
```

表格环境使用线性策略,每个动作一个权重向量──Atari 则换为CNN,保留软max 输出头──

### 第 2 步:采样与对数概率 (Pase 2: amostragem e probabilidade de registro)

```python
def sample_action(probs, rng):
    x = rng.random()
    cum = 0
    for a, p in enumerate(probs):
        cum += p
        if x <= cum:
            return a
    return len(probs) - 1

def log_prob(probs, a):
    return log(probs[a] + 1e-12)
```

### 第 3 步: executa轨迹并记录对数概率(Passo 3: lançamento com log-probes capturados)

```python
def rollout(theta, env, rng, gamma):
    trajectory = []
    s = env.reset()
    while not done:
        logits = policy_logits(theta, s)
        probs = softmax(logits)
        a = sample_action(probs, rng)
        s_next, r, done = env.step(s, a)
        trajectory.append((s, a, r, probs))
        s = s_next
    return trajectory
```

### 第 4 步:REINFORCE 更新(Passo 4: actualização da REINFORCE)

```python
def reinforce_step(theta, trajectory, gamma, lr, baseline=0.0):
    returns = compute_returns(trajectory, gamma)
    for (s, a, _, probs), G in zip(trajectory, returns):
        advantage = G - baseline
        grad_log_pi_a = [-p for p in probs]
        grad_log_pi_a[a] += 1.0
        for i in range(N_ACTIONS):
            for j in range(len(s)):
                theta[i][j] += lr * advantage * grad_log_pi_a[i] * s[j]
```

梯度 $\nabla \log \pi(a \mid s) = e_a - \pi(\cdot \mid s)$, é$a$O seu teor de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação de variação

### 第 5 步:基线(Passo 5: linhas de base)

Para vários recentes reencontroes$G$取运行平均值,就能充分降低方差,让4×4 网格世界学起来,约500回收收──将基线升级为学习到的 $\hat{V}(s)$- Não, não.

## 常见陷(Pitfalls)

- **梯度爆炸。**O relatório pode ser muito grande.$\nabla \log \pi$Antes, sempre em lote$G$归一化至 `~N(0, 1)`- Não.
- **熵坍缩（Entropy Collapse）。**策略过早收为近确定的动作,停止探索并陷住── solução é adicionar 奖励 $\beta \cdot H(\pi(\cdot \mid s))$- Não.
- **高方差。**Normal REINFORCE  necessita de milhares de re-concursos.
- **样本效率低。**A mesma estratégia significa que cada transferência é abandonada após uma atualização. A importância da estratégia é que as modificações podem ser reutilizadas, mas o custo é muito diferente.
- **非平稳梯度。**100 回合前                                                                                                                                                                                                                                                             $\pi$O método estratégico é, portanto, atualizado a cada três anos.
- **信用分配。**Não usar o registo de resíduos, contribuição do prêmio passado.

## 实际应用(Use It)

2026  很少直接运行 REINFORCE, mas sua gradiência fórmula não está presente:

| 使用场景 | 衍生方法 |
|----------|---------------|
| 连续控制 | 使用高斯策略的 PPO / SAC |
| 大语言模型 RLHF | 带 KL 惩罚、运行于词元级策略上的 PPO |
| 大语言模型推理（DeepSeek） | GRPO：使用组相对基线、无需评论家的 REINFORCE |
| 多智能体 | 集中式评论家的 REINFORCE（MADDPG、COMA） |
| 离散动作机器人 | A2C、A3C、PPO |
| 仅有偏好的设定 | DPO：将 REINFORCE 改写为偏好似然损失，无需采样 |

Quando você ver no livro de treinamento de 2026`loss = -advantage * log_prob`, é o reforço da linha de base.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-policy-gradient-trainer.md`- Não .

```markdown
---
name: policy-gradient-trainer
description: 为给定任务生成 REINFORCE / 演员—评论家 / PPO 训练配置，并诊断方差问题。
version: 1.0.0
phase: 9
lesson: 6
tags: [rl, policy-gradient, reinforce]
---

给定环境（离散 / 连续动作、时域、奖励统计），输出：

1. 策略输出头。Softmax（离散）或高斯（连续），并给出参数量。
2. 基线。无基线（普通版本）、运行均值、学习得到的 `V̂(s)`，或 A2C 评论家。
3. 方差控制。默认启用后续回报，给出回报归一化与梯度裁剪值。
4. 熵奖励。系数 β 及衰减调度。
5. 批量大小。每次更新的回合数，以及同策略数据新鲜度约定。

时域超过 500 步时，拒绝使用无基线 REINFORCE。拒绝为连续动作控制使用 softmax 输出头。若 `β = 0` 且观测到策略熵 < 0.1，将该运行标记为熵坍缩。
```

## 练习(Exercícios)

1. **简单。**Utilize linear softmax 策略, em 4×4 网格世界实现 REINFORCE──无基线训练 1,000 个回合──绘制学习曲线,衡量方差(回报标准差)──
2. **中等。**加入运行平均值基线后再训练, comparado com a versão comum, a eficiência de amostra e a diferença de preços.
3. **困难。**加入奖励 $\beta \cdot H(\pi)$, escavação$\beta \in \lbrace 0, 0.01, 0.1, 1.0 \rbrace$O que é o melhor ponto de partida para a tarefa?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 策略梯度（Policy Gradient） | “直接训练策略” | $\nabla J(\theta) = \mathbb{E}[G \cdot \nabla \log \pi_\theta(a \mid s)]$；由对数导数技巧推导。 |
| REINFORCE | “最早的策略梯度算法” | Williams（1992）；蒙特卡洛回报乘以对数策略梯度。 |
| 对数导数技巧（Log-derivative Trick） | “得分函数估计器” | $\nabla P(\tau;\theta) = P(\tau;\theta) \cdot \nabla \log P(\tau;\theta)$；使期望的梯度可计算。 |
| 基线（Baseline） | “方差缩减” | 从 $G$ 中减去任意 $b(s)$；因 $\mathbb{E}[b \cdot \nabla \log \pi] = 0$ 而保持无偏。 |
| 后续回报（Reward-to-go） | “只计未来回报” | 用 $G_t^{\text{from } t}$ 而非完整 $G_0$；正确且方差更低。 |
| 熵奖励（Entropy Bonus） | “鼓励探索” | $+\beta \cdot H(\pi(\cdot \mid s))$ 项防止策略坍缩。 |
| 同策略（On-policy） | “用刚看到的数据训练” | 梯度期望基于当前策略，不能直接复用旧数据。 |
| 优势（Advantage） | “比平均好多少” | $A(s, a) = G(s, a) - V(s)$；带基线 REINFORCE 用来相乘的有符号量。 |

## 延伸阅读(Ler mais)

- [Williams（1992）：用于连接主义强化学习的简单统计梯度跟随算法](https://link.springer.com/article/10.1007/BF00992696)Reforça:
- [Sutton 等（2000）：带函数逼近的强化学习策略梯度方法](https://papers.nips.cc/paper_files/paper/1999/hash/464d828b85b0bed98e80ade0a5c43b0f-Abstract.html): contém funções de forma mais próxima do que a actual.
- [Sutton 与 Barto（2018）：第 13 章，策略梯度方法](http://incompleteideas.net/book/RLbook2020.pdf)O que é que é o que é?
- [OpenAI Spinning Up：VPG / REINFORCE](https://spinningup.openai.com/en/latest/algorithms/vpg.html): klar klar klars undervisning讲解,附 PyTorch 代码──
- [Peters 与 Schaal（2008）：使用策略梯度强化学习运动技能](https://homes.cs.washington.edu/~todorov/courses/amath579/reading/PolicyGradient.pdf)O que é o "Refluxo de Forças Armadas" (Refluxo de Forças Armadas) ?
