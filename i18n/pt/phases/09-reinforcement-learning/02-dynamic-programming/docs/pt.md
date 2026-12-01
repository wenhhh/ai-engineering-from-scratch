# 动态规划:策略代与价值代(Dynamic Programming  Iteração de políticas & Iteração de valores)

> 动态规划(Dynamic Programming,DP) Tal como anteriormente sabe o que é o resultado da resposta: a função de transferência e a função de recompensa já foram determinadas, apenas é necessário repetir o método de Berlim, até que $V$Ou $\pi$Não se altera mais. É tudo baseado em métodos que se esforçam para se aproximar da base.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（马尔可夫决策过程）
**Time:** 约 75 分钟

## 问题(O problema)

Você tem um modelo conhecido MDP, pode consultar qualquer estado  movimento para $P(s' \mid s, a)$和 $R(s, a, s')$ O gerente de estoque sabe a distribuição da demanda, o jogo tem transferência de certeza, o mundo só precisa de quatro linhas Python― isto significa que você tem um modelo*―

无模型强化学习(Model-free RL), como Q 学习、PPO 和 REINFORCE, é para não ter modelos, que só podem ser concebidos a partir do ambiente. Mas quando há modelos, o planejamento em termos de comportamento fornece métodos mais rápidos e melhores. Bellman desenhou esses métodos em 1957, e até hoje eles ainda definem padrões de corretão: as pessoas dizem que a melhor estratégia deste MDP é a estratégia de retorno do DP.

O estudo de dados sobre a utilização de dados de dados em pesquisa de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados$V^{\ast}(s_0)$A pesquisa de pesquisa de Monte Carlo Tree Search, MCTS) ✓ AlphaZero ✓ Passo 9 · 10 de pesquisa baseada em modelos, estão aprendendo ou em modelos específicos ✓

## 概念(O conceito)

![策略迭代与价值迭代的并列比较](../assets/dp.svg)

**两种算法，都是贝尔曼方程的不动点迭代。**

**策略迭代（Policy Iteration）。**Em vez de executar dois passos, até que a estratégia não mude.

1. * avaliar:* 给定策略 $\pi$,反复应用 $V(s) \leftarrow \sum_a \pi(a \mid s) \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]$Até que eu receba.$V^\pi$- Não.
2. *改进:* 给定 $V^\pi$,令 $\pi$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $V^\pi$O que é isso?$\pi(s) \leftarrow \arg\max_a \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]$- Não.

Recebe garantia, porque (a) cada vez que se aprimora ou se mantém$\pi$Não mudam, ou fazer certos estados.$V^\pi$严格增加; (b) 确定性策略的空间是有限的──即便状态空间很大,通常也只需要约520次外层代──

**价值迭代（Value Iteration）。**A avaliação e melhoria serão combinadas para uma rodada de análise, aplicando o método de Berlim*

```math
V(s) \leftarrow \max_a \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]
```

重复 Execução até $\max_s \lvert V_{\text{new}}(s) - V(s) \rvert < \epsilon$■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■

**广义策略迭代（Generalized Policy Iteration，GPI）。**É um quadro de compreensão unificada. Funções de valor e estratégias se promovem mutuamente; qualquer método que as faça tender a concordar entre si, como estratégias de modificação, aprendizado, e métodos de PPO, são exemplos de GPI.

**为什么 $\gamma < 1$ 很重要。**O cálculo de Berlim está no limite de quantidade.$\gamma$- pressão de ar:$\lVert T V - T V' \rVert_\infty \le \gamma \lVert V - V' \rVert_\infty$ Compressão significa inactividade única e em velocidade geometrica de recepção.$\gamma < 1$Para a perda desta garantia, é necessário um limite de tempo ou um estado de captação de água.

```figure
value-iteration-gamma
```

## 动手实现(Construir)

### 第 1 步:构建网格世界 MDP模型(Passo 1: construir o modelo GridWorld MDP)

沿用第01 课的4×4 网格世界,并加入随机变体:智能体以概率 `0.1`滑向随机的垂直方向──

```python
SLIP = 0.1

def transitions(state, action):
    if state == TERMINAL:
        return [(state, 0.0, 1.0)]
    outcomes = []
    for direction, prob in action_probs(action):
        outcomes.append((apply_move(state, direction), -1.0, prob))
    return outcomes
```

`transitions(s, a)` Retorno `(s', r, p)`É o modelo completo.

### 第 2 步:策略评估(Passo 2: avaliação da política)

给定策略 `π(s) = {action: prob}`- A caminho de Berlim.$V$Não se alteram:

```python
def policy_evaluation(policy, gamma=0.99, tol=1e-6):
    V = {s: 0.0 for s in states()}
    while True:
        delta = 0.0
        for s in states():
            v = sum(pi_a * sum(p * (r + gamma * V[s_prime])
                              for s_prime, r, p in transitions(s, a))
                   for a, pi_a in policy(s).items())
            delta = max(delta, abs(v - V[s]))
            V[s] = v
        if delta < tol:
            return V
```

### 第 3 步:策略改进 (estágio 3: melhoria das políticas)

- Não .$\pi$替换为相对 $V$De um esquema de corrupção.$\pi$Não há mudança, temos resultados de volta, já que alcançamos o máximo.

```python
def policy_improvement(V, gamma=0.99):
    new_policy = {}
    for s in states():
        best_a = max(
            ACTIONS,
            key=lambda a: sum(p * (r + gamma * V[s_prime])
                              for s_prime, r, p in transitions(s, a)),
        )
        new_policy[s] = best_a
    return new_policy
```

### 第 4 步:组合两个步骤(Passo 4: suturar juntos)

```python
def policy_iteration(gamma=0.99):
    policy = {s: "up" for s in states()}   # arbitrary start
    for _ in range(100):
        V = policy_evaluation(lambda s: {policy[s]: 1.0}, gamma)
        new_policy = policy_improvement(V, gamma)
        if new_policy == policy:
            return V, policy
        policy = new_policy
```

Em 4×4 网格中通常只需要46次外层代即可收──输出 $V^{\ast}(0,0) \approx -6$, bem como uma estratégia de redução rigorosa do número de passos restantes.

### 第 5 步:价值代,单循环版本(Passo 5: iteração de valor)

```python
def value_iteration(gamma=0.99, tol=1e-6):
    V = {s: 0.0 for s in states()}
    while True:
        delta = 0.0
        for s in states():
            v = max(sum(p * (r + gamma * V[s_prime])
                       for s_prime, r, p in transitions(s, a))
                   for a in ACTIONS)
            delta = max(delta, abs(v - V[s]))
            V[s] = v
        if delta < tol:
            break
    policy = policy_improvement(V, gamma)
    return V, policy
```

Não me moves, é menos.

## 常见陷(Pitfalls)

- **忘记处理终止状态。**Para a aplicação de estado de absorção, quando o Berlim atualizar, ainda será escolhido um melhor movimento que não funcione.`if s == terminal: V[s] = 0` fazer proteção¬¬¬
- **上确界范数与 L2 收敛。**Utilização `max |V_new - V|`, e não o valor médio. A garantia teórica é dirigida a
- **原地更新与同步更新。**Originally actualizada `V[s]`(Gauss-Seidel) Comparado ao uso independente `V_new`字典(Jacobi)收更快──生产代码使用原地更新──
- **策略中的并列值。**Se os dois movimentos tiverem o mesmo valor de Q,`argmax`Cada rodada pode adotar diferentes métodos de tratamento de planos, para que a estratégia estabilize o exame e volte a oscilar.
- **状态空间爆炸。**A complexidade da análise de cada rodada é:$O(\lvert S \rvert \cdot \lvert A \rvert)$, aplica-se a um máximo de cerca de 107 estados.

## 实际应用(Use It)

Em 2026, o DP é um ciclo interno do planejador.

| 使用场景 | 方法 |
|----------|--------|
| 精确求解小型表格 MDP | 价值迭代（更简单）或策略迭代（外层步骤更少） |
| 验证 Q 学习 / PPO 实现 | 在玩具环境中与 DP 的最优 $V^{\ast}$ 比较 |
| 基于模型的强化学习（阶段 9 · 10） | 在学到的转移模型上进行贝尔曼备份 |
| AlphaZero / MuZero 中的规划 | 蒙特卡洛树搜索 = 异步贝尔曼备份 |
| 离线强化学习（CQL、IQL） | 保守 Q 迭代：对分布外（Out-of-distribution，OOD）动作施加惩罚的 DP |

Quando alguém diz que a função de valor ideal é o ponto de inatividade do DP, vê-se no artigo.$V^{\ast}$Ou $Q^{\ast}$- Não, não.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-dp-solver.md`- Não .

```markdown
---
name: dp-solver
description: 通过策略迭代或价值迭代精确求解小型表格 MDP，并报告收敛行为。
version: 1.0.0
phase: 9
lesson: 2
tags: [rl, dynamic-programming, bellman]
---

给定模型已知的 MDP，输出：

1. 选择。采用策略迭代还是价值迭代，结合 |S|、|A|、γ 说明理由。
2. 初始化。给出 V_0、初始策略，以及收敛对初始化的敏感性。
3. 停止条件。给出上确界范数容差 ε 和预计扫描轮数。
4. 验证。精确计算 V*(s_0)，并提取贪心策略。
5. 用途。说明如何用这一基线调试或评估基于采样的方法。

拒绝在超过 10⁷ 个状态的空间上运行 DP。没有上确界范数检查时，拒绝声称已收敛。将无限时域任务中的任何 γ ≥ 1 标记为违反收敛保证。
```

## 练习(Exercícios)

1. **简单。**Em 4×4 网格世界中取 $\gamma \in \lbrace 0.9, 0.99 \rbrace$运行价值代―― 需要多少轮扫描才满足 $\max \lvert \Delta V \rvert < 10^{-6}$? vai ?$V^{\ast}$Impressão para 4×4 网格。
2. **中等。**Em *随机*网格世界中 代与价值代的相比策略代与价值代的相比率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑移概率 滑`0.1`)¬) Número de rotas de análise estatística, tempo e finalidade$V^{\ast}(0,0)$O que é que o número de vezes por geração mede o consumo mais rápido?
3. **困难。**构建修正策略 代: avaliação时只扫描 $k$O que é que é o que é?$k \in \lbrace 1, 2, 5, 10, 50 \rbrace$ desenho $V^{\ast}(0,0)$误差随 $k$                                                                                                                                                                                                                                                              

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 策略迭代（Policy Iteration） | “DP 算法” | 交替评估（$V^\pi$）与改进（相对于 $V^\pi$ 的贪心 $\pi$），直到策略不再变化。 |
| 价值迭代（Value Iteration） | “更快的 DP” | 一轮扫描应用贝尔曼最优性备份，以几何速度收敛到 $V^{\ast}$。 |
| 贝尔曼算子（Bellman Operator） | “递推关系” | $(T V)(s) = \max_a \sum P (r + \gamma V(s'))$；上确界范数下的 $\gamma$-压缩映射。 |
| 压缩映射（Contraction） | “DP 为什么收敛” | 满足 $\lVert T x - T y \rVert \le \gamma \lVert x - y \rVert$ 的算子 $T$ 具有唯一不动点。 |
| 广义策略迭代（GPI） | “一切都是 DP” | 使 $V$ 与 $\pi$ 趋于相互一致的任意方法。 |
| 同步更新（Synchronous Update） | “Jacobi 风格” | 一轮扫描始终使用旧 $V$，易于分析，但较慢。 |
| 原地更新（In-place Update） | “Gauss-Seidel 风格” | 使用正在更新的 $V$，实践中收敛更快。 |

## 延伸阅读(Ler mais)

- [Sutton 与 Barto（2018）：第 4 章，动态规划](http://incompleteideas.net/book/RLbook2020.pdf)O que é o "preço" e o "preço"
- [Bertsekas（2019）：《强化学习与最优控制》](http://www.athenasc.com/rlbook_athena.html)A proposta de decisão da Comissão é de ser tomada em consideração.
- [Puterman（2005）：《马尔可夫决策过程》](https://onlinelibrary.wiley.com/doi/book/10.1002/9780470316887)A revisão da estratégia e da análise da sua aplicação.
- [Howard（1960）：《动态规划与马尔可夫过程》](https://mitpress.mit.edu/9780262582300/dynamic-programming-and-markov-processes/)O primeiro artigo que foi proposto foi o de estratégias.
- [Bertsekas 与 Tsitsiklis（1996）：《神经动态规划》](http://www.athenasc.com/ndpbook.html)A ligação DP com a DP / profundidade de forte química, é a base de cada aula seguinte.
