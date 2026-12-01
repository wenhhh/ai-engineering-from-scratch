# 多智能体强化学习(Multi-Agent RL)

> 单智能体强化学习假设环境平稳――把两个学习中的智能体放在同一世界,这个假设就会失效: cada inteligente体是对方环境的一部分,而且两者都在变化――多智能体强化学习 (Multi-Agent Reinforcement Learning, MARL) é um conjunto de habilidades de aprendizagem que, quando o aprendizado de Mácrocob não é mais existente, é possível aceitar-se.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 04（Q 学习），阶段 9 · 06（REINFORCE），阶段 9 · 07（演员—评论家）
**Time:** 约 45 分钟

## 问题(O problema)

O sistema de navegação é um sistema de aprendizagem de energia e energia, que é um sistema de navegação e de navegação que é um sistema de aprendizagem de energia e energia.

Em cada conjunto de vários inteligentes, de um ponto de vista de cada um, outros inteligentes são parte do ambiente. Com o seu aprendizado e comportamento de mudança, o ambiente se torna desestabilizado. O estado seguinte depende apenas do estado atual e de sua ação.

Isso prejudicou a recepção do método de forma, porque o Q aprendizagem garante que depende do ambiente estável.

As aplicações de 2026 incluem grupos de máquinas, rotas de tráfego, equipes de condução automática, mercados simuladores, sistemas de modelos de grandes línguas multi-inteligentes (fase 16), bem como qualquer jogo com vários jogadores inteligentes.

## 概念(O conceito)

![四种多智能体强化学习范式：独立学习、集中式评论家、自我对弈、联赛](../assets/marl.svg)

**形式化：马尔可夫博弈（Markov Game）。**É a promoção do MDP.$S$、                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            $a = (a_1, \ldots, a_n)$、 transferência $P(s' \mid s, a)$、 recompensa de cada corpo inteligente $R_i(s, a, s')$ Cada um de nós$i$Em sua própria estratégia .$\pi_i$A recompensa é igual.**完全合作**,零和就是**对抗**, misturado é**一般和**- Não.

**核心挑战：**

- **非平稳性（Non-stationarity）。**智能体  inteligência$i$- Não .$P(s' \mid s, a_i)$Dependendo da constante mudança.$\pi_{-i}$- Não.
- **信用分配（Credit Assignment）。**Quando o prêmio é compartilhado, qual é o corpo inteligente que vem?
- **探索协调。**O corpo inteligente deve explorar estratégias complementares, e não repetir a exploração do mesmo estado.
- **可扩展性。**联合动作空间随 $n$O número de pessoas que estão a morrer.
- **部分可观测性。**Cada corpo inteligente só pode ver sua própria observação, o estado de todo o mundo oculto.

**四种主流范式：**

**1. 独立 Q 学习 / 独立 PPO（Independent Q-learning，IQL；Independent PPO，IPPO）。**Cada um dos seres inteligentes aprende seu próprio Q ou estratégia, fazendo do outro o seu ambiente de trabalho. É simples, às vezes eficaz, especialmente quando a experiência se reintegra até o seu desempenho.

**2. 集中式训练、分散式执行（Centralized Training, Decentralized Execution，CTDE）。**O que é mais comum é que cada um dos seres inteligentes tenha sua própria estratégia.$\pi_i$, em local observando$o_i$Para condição: implementação de um método distribuído de acordo com os padrões.$Q(s, a_1, \ldots, a_n)$E completos estados e conjuntos como condições:
- **MADDPG**(Lowe 等,2017): Cada corpo inteligente possui um DDPG de críticos concentrados.
- **COMA**(Foerster 等,2017): Usando反事实基线, pergunta If i改选动作 $a'$O que é o valor da recompensa?
- Compartilhar comentários **MAPPO**- Não .**IPPO**(Yu 等,2022): uso de PPO de função de valor concentrado, em 2026
- **QMIX**(Rashid 等,2018): valor de desintegração,$Q_{\text{tot}}(s, a) = f(Q_1(s, a_1), \ldots, Q_n(s, a_n))$, a adoção de um único mixto.

**3. 自我对弈（Self-play）。**As duas cópias do mesmo corpo inteligente se combatem umas às outras. A estratégia de combate é a de "AlphaGo"",AlphaZero"",MuZero" e "OpenAI Five" utilizam-na.

**4. 联赛训练（League Play）。**A partir daí, o jogo é desenvolvido para a maioria dos usuários, incluindo os usuários, que são capazes de se tornar um usuário de estratégias de estratégia.

**通信（Communication）。**Permitir que os seres inteligentes enviem mensagens uns aos outros.$m_i$, aplicado a cenários de cooperação. Foerster e outros (2016) mostraram que a comunicação entre os seres inteligentes pode ser feita de um lado para o outro.

```figure
f3-marl-orbit
```

## 动手实现(Construir)

Esta aula utiliza 6×6 网格世界和两个合作智能体, de um canto em relação a outro, e deve alcançar o mesmo objetivo.`-1`- Não . - Não .`+10`参见 `code/main.py`- Não.

### 第 1 步:多智能体环境(Étodo 1: o ambiente multi-agente)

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

*联合*动作空间为 `|A|² = 16`O estado da história é de duas posições.

### 第 2 步: independente Q 学习(Passo 2: aprendizagem Q independente)

Cada corpo inteligente opera seu próprio Q, em estado unido como um chave.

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

A recompensa na missão é estreita e com o objetivo, portanto é válido.

### 第 3 步: concentração Q 与分解价值更新(Step 3: Q centralizado com atualização de valor decomposto)

Para o movimento combinado, use um Q:$Q(s, a_1, a_2)$, de acordo com o incentivo de partilha de recompensas, actualização.$\pi_i(s) = \arg\max_{a_i} \max_{a_{-i}} Q(s, a_1, a_2)$                                                                                                                                                                                                                                                              

### 第 4 步:简单自我对,两个对抗智能体(Étodo 4: simples auto-jogo)

Com um corpo inteligente, dois papéis, treinar o corpo inteligente A contra o B, cada um por separado.$K$个回合,将 A's权重复给 B――对称训练、持续进步, é a versão em miniatura do AlphaZero 方案――

## 常见陷(Pitfalls)

- **非平稳回放。**A experiência de um corpo inteligente independente é mais difícil de reproduzir do que um só, pois a transferência antiga é gerada por oponentes atuais.
- **信用分配歧义。**长回合后得到共享奖励,难以说明谁做了贡献──可用反事实基线(COMA),或按智能体进行奖励塑形式──
- **策略漂移 / 追逐。**A melhor resposta de cada corpo inteligente irá mudar com a atualização do outro.
- **通过协调进行奖励投机。**O design de smartphones não é um ato de conexão que os designers não esperam, como a venda de smartphones recebido até preço zero.
- **探索冗余。**Os dois inteligentes exploram o mesmo estado de atividade em relação à recompensa, ou em função do papel.
- **联赛循环。**O auto-controlo pode ser encurralado em um ciclo de vantagens.
- **样本爆炸。** `n`个智能体 × 状态空间 × 联合动作── usar a função aproximação, bem como descomposição de movimento espaço, cada um dos seus sistemas de inteligência tem uma estratégia de saída.

## 实际应用(Use It)

2026 AN MARL 应用版图:

| 领域 | 方法 | 说明 |
|--------|--------|-------|
| 合作导航 / 操作 | MAPPO / QMIX | CTDE，共享评论家 + 分散式演员。 |
| 双人游戏（国际象棋、围棋、扑克） | 配合 MCTS 的自我对弈（AlphaZero） | 零和，对称训练。 |
| 复杂多人游戏（Dota、StarCraft） | 联赛训练 + 模仿预训练 | OpenAI Five、AlphaStar。 |
| 自动驾驶车队 | CTDE MAPPO / 带注意力的 PPO | 部分观测，可变团队规模。 |
| 拍卖市场 | 博弈论均衡 + 强化学习 | `n` → ∞ 时使用平均场强化学习。 |
| 大语言模型多智能体系统（阶段 16） | 自然语言通信 + 角色条件化 | 强化学习循环位于智能体规划层。 |

Em 2026, MARL  crescimento mais rápido é baseado em grandes modelos de linguagem: linguagem modelo inteligentes grupos de negociação, debate, construção de software, 强化学习体现为*轨迹级*而非词元级输出偏好优化, 强化学习体现为*轨迹级*而非词元级输出优化, 强化学习体现为*轨迹级*而不是词元级输出优化, 强化学习体现为*轨迹级*而不是词元级输出优化, 强化学习体现为*轨迹级*而不是词元级输出优化, 强化学习体现为*轨迹级*而不是词元级输出优化, 强化学习体现为*轨迹级*而不是词元级输出优化, 强化学习体现为*而不是词元级输出优化, 强化学习体现为

## 交付成果(Enviá-lo)

保存为 `outputs/skill-marl-architect.md`- Não .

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

## 练习(Exercícios)

1. **简单。**Em dois sistemas de cooperação em todo o mundo treinamento independente Q aprendizado。
2. **中等。**添加协调任务: apenas dois inteligentes no mesmo ciclo de meta são capazes de alcançar.
3. **困难。**Para MAPPO 风格训练实现集中式评论家, em coordenação tarefas com PPO independente comparado 收速度──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Lowe 等（2017）：混合合作竞争环境中的多智能体演员—评论家（MADDPG）](https://arxiv.org/abs/1706.02275)O CTDE foi publicado em 17 de janeiro de 2012.
- [Foerster 等（2017）：反事实多智能体策略梯度（COMA）](https://arxiv.org/abs/1705.08926)A Comissão Europeia (UE) adoptou um regulamento relativo à aplicação do direito comunitário à aquisição de créditos.
- [Rashid 等（2018）：QMIX，单调价值函数分解](https://arxiv.org/abs/1803.11485)O valor do produto é de um valor de uma determinada forma.
- [Yu 等（2022）：PPO 在合作多智能体游戏中出人意料的有效性（MAPPO）](https://arxiv.org/abs/2103.01955)O PPO em MARL mostrou-se inesperadamente forte.
- [Vinyals 等（2019）：利用多智能体强化学习达到 StarCraft II 大师水平（AlphaStar）](https://www.nature.com/articles/s41586-019-1724-z)O treinamento de liga de grande escala:
- [Silver 等（2017）：不借助人类知识掌握围棋（AlphaGo Zero）](https://www.nature.com/articles/nature24270)O jogo é um jogo de "pure ego"
- [Sutton 与 Barto（2018）：第 15 章，神经科学；第 17 章，前沿](http://incompleteideas.net/book/RLbook2020.pdf)O CTDE tem como objetivo resolver problemas de estabilidade não-equilibrada.
- [Zhang、Yang 与 Başar（2021）：多智能体强化学习，选择性综述](https://arxiv.org/abs/1911.10635)• Representação de resultados:
