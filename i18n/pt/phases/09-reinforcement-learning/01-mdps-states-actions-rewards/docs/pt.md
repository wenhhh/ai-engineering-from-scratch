# Markoff processo de decisão, estado, movimento e recompensas

> O processo de decisão de Markov (MDP) é composto por cinco partes: estado, movimento, transferência, incentivos e desconto.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1 · 06（概率与分布），阶段 2 · 01（机器学习分类）
**Time:** 约 45 分钟

## 问题(O problema)

Você está escrevendo um ciclo de mecanismos de jogo, um planejador de estoque, um agente de negociação, ou um ciclo de estratégias de otimização de estratégias de fim de modelo de avaliação de políticas próximas, um OPP.

监督学习(Supervisado Aprendizagem) 提供`(x, y)`样本对,要求你适用函数──强化学习不提供标签,只提供连续状态──你采取的动作和标量奖励──这步棋赢了吗?补货决策省钱了吗?交易利了吗?大语言模型(Large Language Model,LLM)刚生成的词元(Token) Será que o juiz deu um prêmio maior?

O processo de formalização é o processo de decisão de Markov. Todos os algoritmos de aprendizagem de força baseados no homem, incluindo o último, de aprendizagem de força baseada no homem (RHF) e o ciclo de optimização de estratégias em relação ao grupo (Group Relative Policy Optimization, GRPO), são todos os que se desenvolvem neste ciclo.

## 概念(O conceito)

![马尔可夫决策过程：状态、动作、转移、奖励、折扣因子](../assets/mdp.svg)

**五个组成对象。**

- **状态（State）** $S$O sistema de dados é um sistema de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de
- **动作（Action）** $A$: opções de operação, como:                                                                                                                                                                                                                                                           
- **转移（Transition）** $P(s' \mid s, a)$: dado estado determinado $s$E movimentos$a$后,下一状态的分布──国际象棋中是确定性的,库存问题中是随机的,大语言模型解码中几乎确定──
- **奖励（Reward）** $R(s, a, s')$O resultado é o resultado da análise de resultados da pesquisa.
- **折扣因子（Discount）** $\gamma \in [0, 1)$O futuro do prêmio em relação ao presente do prêmio.$\gamma = 0.99$Para um tempo de aproximadamente 100 passos,$\gamma = 0.9$Para a resposta, cerca de 10 passos.

**马尔可夫性质（Markov Property）** $P(s_{t+1} \mid s_t, a_t) = P(s_{t+1} \mid s_0, a_0, \ldots, s_t, a_t)$O futuro depende apenas do estado atual. Se não existir, o estado é incompleto.

**策略与回报（Policies and Returns）。**策略  estratégia$\pi(a \mid s)$将状态映射为动作分布──回报 $G_t = r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \ldots$É o valor total e o valor dos descontos de prémios futuros.$V^\pi(s) = \mathbb{E}[G_t \mid s_t = s]$É em estratégia.$\pi$A seguir:$s$O resultado da avaliação foi o resultado da avaliação de resultados.$Q^\pi(s, a) = \mathbb{E}[G_t \mid s_t = s, a_t = a]$É a expectativa de retorno de um determinado movimento.$\pi$- Não.

**贝尔曼方程（Bellman Equations）。**Este estágio todo o conteúdo está usando o seguinte equilíbrio de inactividade:

```math
\begin{aligned}
V^\pi(s) &= \sum_a \pi(a \mid s) \sum_{s', r} P(s', r \mid s, a) [r + \gamma V^\pi(s')] \\
Q^\pi(s, a) &= \sum_{s', r} P(s', r \mid s, a) [r + \gamma \sum_{a'} \pi(a' \mid s') Q^\pi(s', a')]
\end{aligned}
```

Eles esperam que o retorno seja desintegrado para a recompensa deste passo, adicionada ao valor de desconto do estado de chegada, constituindo uma relação de regresso.

```figure
discount-horizon
```

## 动手实现(Construir)

### 第 1 步: MDP de determinação de tipo pequeno (MDP determinista)

Construir um mundo de 4×4 网格世界:智能体从左上角出发,右下角为终点,每步奖励为 -1,动作集合为 `{up, down, left, right}`参见 `code/main.py`- Não.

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

O sistema de controle de dados é um sistema de controle de dados de dados.

### 第 2 步: Execução de estratégias轨迹(Passo 2: implementação de uma política)

策略 (stratégia) é uma função de distribuição do estado para a ação.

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

Em esta tabela de 4×4, o retorno médio é de -60 a -80; o melhor retorno é de -6 (() ao longo do caminho mais curto para baixo, para a direita) ⋅ Todo o trabalho da fase 9 é reduzir essa diferença ⋅

### 3o passo: através da fórmula de Berlim`V^π`(Passo 3: avaliação exacta de Bellman)

Para os pequenos MDP, a equação de Berlim é um conjunto de equações lineares, que se mantém até que o valor não mude.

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

É o primeiro algoritmo no material de ensino de Sutton e Barto, e também a base teórica de todos os métodos de aprendizagem de potência posteriores.

### 第4 步:`γ`É um hiperparâmetro significativo (estápio 4: um hiperparâmetro significativo)

É um domínio de tempo$1 / (1 - \gamma)$- Não.$\gamma = 0.9$→ 10 步;$\gamma = 0.99$→ 100 步;$\gamma = 0.999$→ 1000 步──

过低会让智能体只顾眼前;过高则使信用分配 (Crédito atribuído) aumento do ruído, pois muitos passos iniciais afetam em comum os prêmios do futuro distante.$\gamma = 1$, , porque o 回合短且有界── controle uso de tarefas `0.95–0.99`,长时域策略游戏使用 `0.999`- Não.

## 常见陷(Pitfalls)

- **非马尔可夫状态。**Se a decisão precisa de três observações recentes, o estado 就不能只有当前观测── solução método:堆叠(Atari 上的DQN 堆叠 4 ), ou o uso de estado de ciclo(对观测应用 LSTM/GRU)──
- **稀疏奖励（Sparse Rewards）。**Em um grande espaço de estado, apenas em vitória é impossível dar prêmios em estratégias.
- **奖励投机（Reward Hacking）。**优化代理奖励往往会产生异常行为──OpenAI's racing boat智能体不断转圈收集道具,而不完成比赛──务必根据目标结果定义奖励,而不是根据替代指标──
- **折扣因子设定错误。**无限时域任务中使用 $\gamma = 1$Vai tornar todo o valor infinito.$\gamma < 1$Vamos lá.
- **奖励尺度（Reward Scale）。**O valor da contribuição para o desenvolvimento de um programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de um novo programa de desenvolvimento de desenvolvimento de um novo programa de desenvolvimento de desenvolvimento de um novo programa de desenvolvimento de desenvolvimento de um novo programa de desenvolvimento de desenvolvimento de um novo programa de desenvolvimento de desenvolvimento de um novo programa de desenvolvimento de desenvolvimento de um novo programa de desenvolvimento de desenvolvimento de um novo.`[-1, 1]`- Não.

## 实际应用(Use It)

Tecnologia de 2026  em redação de código anterior, primeiro será cada artigo de forte aprendizagem fluido de água para MDP:

| 场景 | 状态 | 动作 | 奖励 | γ |
|-----------|-------|--------|--------|---|
| 控制（移动、操作） | 关节角度 + 速度 | 连续力矩 | 按任务塑形 | 0.99 |
| 游戏（国际象棋、围棋、扑克） | 棋盘 + 历史 | 合法走法 | 胜利=+1 / 失败=-1 | 1.0（有限时域） |
| 库存 / 定价 | 库存 + 需求 | 订货量 | 收入 - 成本 | 0.95 |
| 大语言模型的 RLHF | 上下文词元 | 下一个词元 | 结束时奖励模型评分 | 1.0（每回合约 200 个词元） |
| 用于推理过程的 GRPO | 提示词 + 部分回答 | 下一个词元 | 结束时验证器给出 0/1 | 1.0 |

Antes de escrever qualquer ciclo de treinamento, primeiro escreva estas cinco componentes. A maioria dos problemas de aprendizagem não funciona, tudo pode ser traçado a partir da definição de MDP em que há falhas no papel.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-mdp-modeler.md`- Não .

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

## 练习(Exercícios)

1. **简单。**Em`code/main.py`Em média, a realização de 4×4 网格世界和随机策略轨迹──运行 10,000 回合,报告回报的平均值与标准差,并与最佳回报(-6) comparar──
2. **中等。**Para a média de estratégias$\gamma \in \lbrace 0.5, 0.9, 0.99 \rbrace$,运行 `policy_evaluation`将各自的 `V`Imprimir para 4x4 网格, explicar porquê $\gamma$O valor do estado de crescimento mais rápido, quando se aproxima o fim.
3. **困难。**A rede mundial será transformada em ambiente acessível: cada movimento em probabilidade$p = 0.1$滑向相邻方向── reevaluar estratégias de avaliação`V[start]`- É melhor ou pior?

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Sutton 与 Barto（2018）：《强化学习导论》，第 2 版](http://incompleteideas.net/book/RLbook2020.pdf)O capítulo 3 apresenta o MDP e o método de Berman; o capítulo 1 explica a hipótese de recompensa, que é a base para cada aula seguinte.
- [Bellman（1957）：《动态规划》](https://press.princeton.edu/books/paperback/9780691146683/dynamic-programming)A origem da equação de Berlim.
- [OpenAI Spinning Up：第 1 部分，关键概念](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html)A partir de um ângulo profundo de aprendizagem, a MDP é uma forma de aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a aprender a fazer o que realmente precisa.
- [Puterman（2005）：《马尔可夫决策过程》](https://onlinelibrary.wiley.com/doi/book/10.1002/9780470316887)O estudo foi realizado em um estudo de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa.
- [Littman（1996）：《序贯决策算法》（博士论文）](https://cs.brown.edu/media/filer_public/d1/a6/d1a6f66a-289a-4b81-9596-417114843489/littman.pdf)A definição de um MDP como um exemplo de um plano de desenvolvimento.
