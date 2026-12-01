# 蒙特卡洛方法:从完整回合中学习(Métodos de Monte Carlo  Aprender de Episódios Completos)

> 动态规划需要模型,蒙特卡洛方法 (Monte Carlo, MC) 只有回合, 运行策略,观察回报,取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取其平均, 取取取其平均, 取取取取其平均, 取取取取取其平均, 取取取取取取取取其平均, 取取取取取取取取取取取取其平均, 取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取取

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（MDP），阶段 9 · 02（动态规划）
**Time:** 约 75 分钟

## 问题(O problema)

O plano é muito bom, mas suponha que possa consultar cada estado e movimento.$P(s' \mid s, a)$◊ o mundo real quase não satisfaz este ponto. A máquina não pode resolver a distribuição das imagens de cada um dos elementos; o algoritmo de fixação de preços não pode fazer qualquer resposta ao cliente; o modelo de linguagem não pode fazer qualquer descrição de um termo.

Você precisa de um método que só possa ser usado no ambiente.`s_0, a_0, r_1, s_1, a_1, r_2, …, s_T`- É o método de Monte Carlo.

A transição do DP para o MC é importante no pensamento: do modelo conhecido + reserva precisa * para a direção de um modelo de trajetória + retornos médios *。 A diferença de tamanho aumentou, mas a sua amplitude de aplicação aumentou significativamente。 Todos os algoritmos de aprendizagem de força, incluindo a diferença temporal, TD)、Q aprendizagem、REINFORCE、PPO、GRPO, são, em essência, estimadores de carros de montagem, alguns sobre essa base se superpõe a um bootsstrapping (Bootstrapping).

## 概念(O conceito)

![蒙特卡洛：执行轨迹、计算回报并取平均；首次访问与每次访问的比较](../assets/monte-carlo.svg)

**一句话概括核心思想：** $V^\pi(s) = \mathbb E_\pi[G_t \mid s_t = s] \approx (1/N) \sum_i G^{(i)}(s)$, entre os $G^{(i)}(s)$É em estratégia.$\pi$下访问 $s$后观测到的回报──

**首次访问与每次访问 MC。**Se um re-conjunto de várias visitas$s$, a primeira visita MC só conta com o retorno após a primeira visita; cada visita MC                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $V^\pi(s)$ primeira visita mais fácil de analisar,样本独立同分布,iid); cada visita pode utilizar cada ciclo de mais dados, na prática normalmente recebe mais rápido.

**增量均值（Incremental Mean）。**无需存储全部回报, apenas necessária actualização do valor médio de operação:

```math
V_n(s) = V_{n-1}(s) + (1/n) [G_n - V_{n-1}(s)]
```

整理为 $V_{\text{new}} = V_{\text{old}} + \alpha \cdot (\text{target} - V_{\text{old}})$, entre os $\alpha = 1/n$- Não.$1/n$换成常数步长 $\alpha \in (0, 1)$- Não , não .$\pi$                                                                                                                                                                                                                                                              

**探索现在成为问题。**DP 通过枚举遍历每个状态,MC só pode ver estratégi visitas de estado.$\pi$É definido, uma grande parte do espaço de estado é inexprimível, a avaliação de valor é sempre zero.

1. **探索性起点（Exploring Starts）。**Cada ciclo de qualquer momento pode ser coberto, mas na prática não é real, por exemplo, não pode ser colocado em qualquer estado.
2. **ε-贪心（ε-greedy）。**Comparado com o actual Q 贪心行动, mas com probabilidade $\epsilon$选择随机动作──渐近地, todos os estados 动作对都能得到采样──
3. **离策略 MC（Off-policy MC）。**Em estratégias de comportamento$\mu$下收集数据,通过重要性采样 (Importance Sampling,IS) 学习目标策略 $\pi$                                                                                                                                                                                                                                                              

**蒙特卡洛控制（Monte Carlo Control）。**Como estratégia 代一样执行评估 → 改进 → 评估, mas avaliar baseado em:

1. 运行 $\pi$- Não, não.
2. 根据观测回报更新 $Q(s, a)$- Não.
3. Que$\pi$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $Q$De uma estratégia de ganância.
4. 重复上述过程──

Em condições de temperatura, cada um deles recebe visitas ilimitadas.$\alpha$满足 Robbins-Monro 条件), em probabilidade 1 收到 $Q^{\ast}$和 $\pi^{\ast}$- Não.

```figure
epsilon-greedy
```

## 动手实现(Construir)

### 第 1 步: execução轨迹, obter (s, a, r) 列表(Passo 1: lançamento)

```python
def rollout(env, policy, max_steps=200):
    trajectory = []
    s = env.reset()
    for _ in range(max_steps):
        a = policy(s)
        s_next, r, done = env.step(s, a)
        trajectory.append((s, a, r))
        s = s_next
        if done:
            break
    return trajectory
```

Não precisa de modelo, só precisa.`env.reset()`和 `env.step(s, a)`O ambiente é o mesmo do ginásio, mas é muito mais simples.

### 第 2 步:反向扫描计算回报 (fase 2: retornos de cálculo)

```python
def returns_from(trajectory, gamma):
    returns = []
    G = 0.0
    for _, _, r in reversed(trajectory):
        G = r + gamma * G
        returns.append(G)
    return list(reversed(returns))
```

单次遍历, complexidade é $O(T)$ Reverso-transmissão$G_t = r_{t+1} + \gamma G_{t+1}$避免重复求和──

### 第 3 步:首次访问 MC 评估(Étapes 3: Avaliação do MC da primeira visita)

```python
def mc_policy_evaluation(env, policy, episodes, gamma=0.99):
    V = defaultdict(float)
    counts = defaultdict(int)
    for _ in range(episodes):
        trajectory = rollout(env, policy)
        returns = returns_from(trajectory, gamma)
        seen = set()
        for t, ((s, _, _), G) in enumerate(zip(trajectory, returns)):
            if s in seen:
                continue
            seen.add(s)
            counts[s] += 1
            V[s] += (G - V[s]) / counts[s]
    return V
```

三行完成核心工作: primeira visita, estado de marcação, aumento de contabilidade, actualização do valor médio de execução.

### 第 4 步:同策略 ε-贪心 MC 控制(Passo 4: ε-compromisso de controle de MC)

```python
def mc_control(env, episodes, gamma=0.99, epsilon=0.1):
    Q = defaultdict(lambda: {a: 0.0 for a in ACTIONS})
    counts = defaultdict(lambda: {a: 0 for a in ACTIONS})

    def policy(s):
        if random() < epsilon:
            return choice(ACTIONS)
        return max(Q[s], key=Q[s].get)

    for _ in range(episodes):
        trajectory = rollout(env, policy)
        returns = returns_from(trajectory, gamma)
        seen = set()
        for (s, a, _), G in zip(trajectory, returns):
            if (s, a) in seen:
                continue
            seen.add((s, a))
            counts[s][a] += 1
            Q[s][a] += (G - Q[s][a]) / counts[s][a]
    return Q, policy
```

### 第 5 步:与 DP 金标准比较(Passo 5: comparação com o padrão de ouro do DP)

Com o número de vezes que se torna infinito, o teu.$V^\pi$A avaliação de MC deve concordar com os resultados do DP da segunda aula.`~0.1`- Não.

## 常见陷(Pitfalls)

- **无限回合。**MC 要求回合*终止*──如果策略可能无限循环,设置 `max_steps`O limite máximo,并将触顶视为隐含失败──网格世界中的随机策略经常超时,这是正常的,只需确保统计方式正确──
- **方差。**MC utiliza um recorde completo.$V(s_0)$O que é o problema?
- **状态覆盖。**Primeiro Q 值并列时,贪心 MC 只会尝试一动作──你*必须*探索,可采用 ε-贪心、探索性起点或置信上界(Upper Confidence Bound, UCB)──
- **非平稳策略。**Se $\pi$发生变化(如 MC 控制),旧回报来自不同策略──常数 α 的 MC 可以处理,样本平均 MC 则不能──
- **离策略重要性采样。**权重 $\pi(a \mid s)/\mu(a \mid s)$沿轨迹相乘,方差随时域爆炸──用决策加权重采样限制它,或改用 TD──

## 实际应用(Use It)

Utilização do método Monte Carlo:

| 使用场景 | 为什么使用 MC |
|----------|--------|
| 短时域游戏（21 点、扑克） | 回合自然终止，回报明确。 |
| 对已记录策略进行离线评估 | 对存储轨迹的折扣回报取平均。 |
| 蒙特卡洛树搜索（AlphaZero） | 从树叶节点执行 MC 轨迹，引导选择。 |
| 大语言模型强化学习评估 | 对给定策略的采样补全文本计算平均奖励。 |
| PPO 中的基线估计 | 优势目标 $A_t = G_t - V(s_t)$ 使用 MC 的 $G_t$。 |
| 强化学习教学 | 最简单且确实有效的算法，去掉自举即可看清核心。 |

现代深度强化学习算法 (PPO、SAC) através $n$步回报或广义优势估计 (Generalized Advantage Estimation, GAE), entre o MC puro (MQ) e o TD puro (TD puro)

## 交付成果(Enviá-lo)

保存为 `outputs/skill-mc-evaluator.md`- Não .

```markdown
---
name: mc-evaluator
description: 通过蒙特卡洛轨迹评估策略，生成收敛报告，并在可用时与 DP 比较。
version: 1.0.0
phase: 9
lesson: 3
tags: [rl, monte-carlo, evaluation]
---

给定一个环境（按回合运行，提供 reset+step API）和一个策略，输出：

1. 方法。首次访问还是每次访问 MC，并说明理由。
2. 回合预算。目标回合数、方差诊断、预期标准误差。
3. 探索计划。ε 调度（如需要）或探索性起点。
4. 金标准比较。表格任务使用 DP 最优 V*；否则使用 Q 学习 / PPO 基线提供的界。
5. 终止检查。最大步数限制、超时、非终止轨迹的处理方式。

没有有限时域上限时，拒绝对非回合式任务运行 MC。对于表格任务，每个状态不足 100 个回合时拒绝报告 V^π 估计。将动作方差为零的策略标记为探索风险。
```

## 练习(Exercícios)

1. **简单。**Em 4×4 网格世界中实现均随机策略的首次访问 MC 评估──运行 10,000 回合,绘制 $V(0,0)$Com a rotação da curva de variação do número, é comparado com a DP.
2. **中等。**取 $\epsilon \in \lbrace 0.01, 0.1, 0.3 \rbrace$实现 ε-贪心 MC 控制,比较20,000 回合后的平均回报──曲线是什么形状?偏差方差权衡体现在在哪里?
3. **困难。**通过重要性采样实现*离策略* MC:在均随机策略 $\mu$A recolha de dados, a determinação da estimativa, a melhor estratégia $\pi$de $V^\pi$◊ Comparar o normal IS ̊ cada decisão IS ̊加权 IS ̊ qual é o menor diferencial?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 蒙特卡洛（Monte Carlo） | “随机采样” | 对来自分布的独立同分布样本取平均以估计期望。 |
| 回报（Return）$G_t$ | “未来奖励” | 从步骤 $t$ 到回合结束的折扣奖励总和：$\sum_{k\ge 0} \gamma^k r_{t+k+1}$。 |
| 首次访问 MC（First-visit MC） | “每个状态只计一次” | 只有回合中的首次访问对价值估计有贡献。 |
| 每次访问 MC（Every-visit MC） | “使用所有访问” | 每次访问都计入，有限样本下略有偏差，极限下一致，且样本效率更高。 |
| ε-贪心（ε-greedy） | “探索噪声” | 以概率 $1-\epsilon$ 选贪心动作，以概率 $\epsilon$ 选随机动作。 |
| 重要性采样（Importance Sampling） | “纠正从错误分布采样的影响” | 用 $\pi(a \mid s)/\mu(a \mid s)$ 的乘积对回报重新加权，从 $\mu$ 的数据估计 $V^\pi$。 |
| 同策略（On-policy） | “从自己的数据学习” | 目标策略 = 行为策略。例如普通 MC、PPO、SARSA。 |
| 离策略（Off-policy） | “从别人的数据学习” | 目标策略 ≠ 行为策略。例如重要性采样 MC、Q 学习、DQN。 |

## 延伸阅读(Ler mais)

- [Sutton 与 Barto（2018）：第 5 章，蒙特卡洛方法](http://incompleteideas.net/book/RLbook2020.pdf)O que é que é isso?
- [Singh 与 Sutton（1996）：使用替换资格迹的强化学习](https://link.springer.com/article/10.1007/BF00114726): primeira visita e análise de cada visita.
- [Precup、Sutton、Singh（2000）：用于离策略策略评估的资格迹](http://incompleteideas.net/papers/PSS-00.pdf)O MC é o principal instrumento de controlo.
- [Mahmood 等（2014）：用于离策略学习的加权重要性采样](https://arxiv.org/abs/1404.6362)Moderno: baixo diferencial IS 估计器。
- [Tesauro（1995）：TD-Gammon，自学型双陆棋程序](https://dl.acm.org/doi/10.1145/203330.203343)A primeira demonstração de grande escala do MC/TD de um nível superior ao doses de pessoas, foi a primeira no segundo semestre de todos os cursos.
