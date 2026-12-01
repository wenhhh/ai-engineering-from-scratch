# 时序差分:Q 学习与 SARSA(Diferência temporal  Q-Learning & SARSA)

> O método de Monte Carlo deve esperar o ciclo de conclusão. O método de Monte Carlo deve ser usado para avaliar o valor do valor do valor do valor do valor do valor do valor.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（MDP），阶段 9 · 02（动态规划），阶段 9 · 03（蒙特卡洛）
**Time:** 约 75 分钟

## 问题(O problema)

O método Monte Carlo é válido, mas há dois requisitos caros: o ciclo deve terminar, e apenas o regresso final deve ser renovado. Se o ciclo dura 1.000 passos, o MC deve esperar 1.000 passos para fazer qualquer atualização.

O modelo de desenvolvimento é conhecido.

时序差分学习取两者长度──由单次转移 $(s, a, r, s')$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $r + \gamma V(s')$,让 $V(s)$Para o lado direito, não é necessário um modelo, nem um ciclo completo.$V$A diferença é muito menor do que a MC, e pode ser atualizada desde o primeiro passo.

É o seguinte de todos os métodos modernos de aprendizagem de potência, incluindo DQN、A2C、PPO 和 SAC.

## 概念(O conceito)

![Q 学习与 SARSA：离策略的最大值与同策略的 Q(s', a')](../assets/td.svg)

**V 的 TD(0) 更新：**

```math
V(s) \leftarrow V(s) + \alpha [r + \gamma V(s') - V(s)]
```

方括号中量是 TD 误差 $\delta = r + \gamma V(s') - V(s)$, equivalente ao MC$G_t - V(s_t)$O que é que é que é?$\alpha$满足 Robbins-Monro 条件($\sum \alpha = \infty$- Não.$\sum \alpha^2 < \infty$), e todos os estados são visitados indefinidamente.

**Q 学习（Q-learning）。**Um método de controlo de estratégias de deslocamento:

```math
Q(s, a) \leftarrow Q(s, a) + \alpha [r + \gamma \max_{a'} Q(s', a') - Q(s, a)]
```

`max`假设从 $s'$起执行*贪心*策略, irrespecto do que o corpo intelectual realmente tome.$Q^{\ast}$〔Mnih 等(2015) 将将其转化为 Atari 上的深度 Q 学习 ((第 05 课) 』

**SARSA。**Uma estratégia TD

```math
Q(s, a) \leftarrow Q(s, a) + \alpha [r + \gamma Q(s', a') - Q(s, a)]
```

Seu nome vem do grupo$(s, a, r, s', a')$◊ SARSA Utilize Smart Body Next Step* Pratic* de tomar movimentos $a'$Não é o ganância .`argmax`                                                                                                                                                                                                                                                              $\pi$de $Q^\pi$- Não .$\epsilon \to 0$时,极限为 $Q^{\ast}$- Não.

**悬崖行走中的差别。**Em classicas missões de caminhada no escalão, o prêmio de escalão é de -100―Q.$\epsilon \to 0$时两者都达到最优―― Em prática, é importante: se a implementação ainda está em exploração, o comportamento da SARSA é mais conservado―

**期望 SARSA（Expected SARSA）。**- Não .$Q(s', a')$Em$\pi$O que é que se espera por ele?

```math
Q(s, a) \leftarrow Q(s, a) + \alpha [r + \gamma \sum_{a'} \pi(a' \mid s') Q(s', a') - Q(s, a)]
```

方差比SARSA更低,因为 não é necessário$a'$O material de ensino moderno geralmente é considerado como um opção padrão.

**n 步 TD 与 TD(λ)。**Espera .$n$步再举,就能在 TD(0) entre o valor de TD e MC.$n=1$É TD,$n=\infty$É MC―TD (L) Us几何权重 $(1-\lambda)\lambda^{n-1}$Para tudo .$n$求加权平均──多数深度强化学习使用 3 到 20 之间 $n$- Não.

```figure
qlearning-gridworld
```

## 动手实现(Construir)

### 第 1 步:ε-贪心策略上 SARSA(Passo 1: SARSA sobre a política de ganância)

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

O único que distingue o curso de Q é o valor-alvo daquele curso.

### 第 2 步:Q 学习(Passo 2: Q-aprendizagem)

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

`max`O símbolo é a diferença entre estratégia e estratégia.

### 第 3 步:学习曲线(Passo 3: curvas de aprendizagem)

Cada 100 ciclos registros de retorno médio.`code/main.py`De 4×4 网格世界中, configuração $\alpha=0.1, \epsilon=0.1$Os dois estão mais próximos do melhor.

### 第 4 步:与 DP 真值比较(Passo 4: comparar com a verdade DP)

运行价值代 (第 02 课) obter $Q^{\ast}$, inspecção$\max_{s,a} \lvert Q_{\text{learned}}(s,a) - Q^{\ast}(s,a) \rvert$◊ Normal de forma TD 智能体  4×4 网格世界运行后,错误应在 `~0.5`É dentro.

## 常见陷(Pitfalls)

- **初始 Q 值很重要。**乐观初始化 负奖励任务中取                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 $Q = 0$O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- **α 调度。**Não-quadro problema utiliza-se número regular $\alpha$                                                                                                                                                                                                                                                              $\alpha_n = 1/n$ teoricamente garantido , mas na prática muito lento; $\alpha$Fixa-se`[0.05, 0.3]`,并监控学习曲线──
- **ε 调度。**De um valor superior$\epsilon=1.0$) começam, diminuem até$\epsilon=0.05$A ganância no limite com a exploração infinita, GIE) é uma condição.
- **Q 学习中的最大化偏差。** $Q$Há ruído,`max`算子上偏,导致高估──Hasselt's双Q 学习(Double Q-learning,第05 课 DDQN 使用) Usar dois Q 表解决它──
- **不终止的回合。**TD                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- **状态哈希。**status 若为元组或张量,应使用可哈希键: 浮点数元组应先舍入,而不是使用原始值──

## 实际应用(Use It)

2026 方法的应用版图:

| 任务 | 方法 | 原因 |
|------|--------|--------|
| 小型表格环境 | Q 学习 | 直接学习最优策略。 |
| 同策略安全关键任务 | SARSA / 期望 SARSA | 探索时更保守。 |
| 高维状态 | DQN（阶段 9 · 05） | 神经网络 Q 函数，配合回放和目标网络。 |
| 连续动作 | SAC / TD3（阶段 9 · 07） | 对 Q 网络执行 TD 更新，策略网络输出动作。 |
| 大语言模型强化学习（基于奖励模型） | PPO / GRPO（阶段 9 · 08、12） | 演员—评论家架构，使用 GAE 得到 TD 风格优势。 |
| 离线强化学习 | CQL / IQL（阶段 9 · 08） | 加入保守正则化的 Q 学习。 |

O estudo de 2026 foi publicado em 2026 e foi publicado em 2026 em The New York Times.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-td-agent.md`- Não .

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

## 练习(Exercícios)

1. **简单。**Em 4×4 网格世界中实现 Q 学习与 SARSA──运行2000回合,绘制学习曲线(每100回合的平均回报)──谁收更快?
2. **中等。**Construir um cenário de desenvolvimento ambiental 4×12, último comportamento 4×12, recompensa -100 e não reimposto para o ponto de partida)  Compare Q 学习 e SARSA  Final Strategy, separadamente 截图展示路径──哪条更接近悬崖?
3. **困难。**实现双 Q 学习──在带噪声奖励的网格世界中(每步奖励加入 $\sigma=5$de alto ruído), mostrar Q aprendizagem evidentemente alta avaliação $V^{\ast}(0,0)$E o que é que o "double Q" não vai aprender?

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Watkins 与 Dayan（1992）：Q 学习](https://link.springer.com/article/10.1007/BF00992698)O que é o que é o "prêmio de melhor jogador"?
- [Sutton 与 Barto（2018）：第 6 章，时序差分学习](http://incompleteideas.net/book/RLbook2020.pdf)O que é o "SERSA"?
- [Hasselt（2010）：双 Q 学习](https://papers.nips.cc/paper_files/paper/2010/hash/091d584fced301b442654dd8c23b3fc9-Abstract.html)O que é o problema?
- [Seijen、Hasselt、Whiteson、Wiering（2009）：期望 SARSA 的理论与实证分析](https://ieeexplore.ieee.org/document/4927542)O que é que é o SARSA?
- [Rummery 与 Niranjan（1994）：使用连接主义系统的在线 Q 学习](https://www.researchgate.net/publication/2500611_On-Line_Q-Learning_Using_Connectionist_Systems)O artigo foi publicado em 17 de janeiro de 2012 e foi publicado em 17 de janeiro de 2012 e publicado em 18 de janeiro de 2015.
- [Sutton 与 Barto（2018）：第 7 章，n 步自举](http://incompleteideas.net/book/RLbook2020.pdf)O que é o que acontece com o PPO?
