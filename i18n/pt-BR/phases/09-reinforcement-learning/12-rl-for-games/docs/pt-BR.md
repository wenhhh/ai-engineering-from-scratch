# 游戏强化学习:AlphaZero、MuZero 与大语言模型推理时代(RL para Jogos  AlphaZero, MuZero, e a Era do Raciocínio LLM)

> 1992 , TD-Gammon  usando apenas TD 就在双陆棋中击败人类冠军──2016 , AlphaGo 击败李世石──2017 , AlphaZero 从零开始称国际象棋、将棋和围棋──2025 ,DeepSeek-R1 证明把PPO 换成GRPO 后,同方案也适用推理──游戏是推动本阶段的每次突破的基准──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 05（DQN），阶段 9 · 08（PPO），阶段 9 · 09（RLHF），阶段 9 · 10（MARL）
**Time:** 约 120 分钟

## 问题(O problema)

游戏具强化学习需要的一切:明确奖励(胜 / 负) 无限可用回合 ((self对可重置) 完美仿真(游戏*本身就是*仿真器) 离散或小型连续动作空间,以及迫使策略具备对抗稳健性的多智能体结构──

O jogo também é um teste de cada grande forte-recepção. O jogo também é um teste de forte-recepção.

Este conjunto de práticas utilizam um único ponto de vista para analisar três tipos de arquitetura: AlphaZero, MuZero, GRPO,**自我对弈 + 搜索 + 策略改进** Os últimos foram gradualmente promovidos; especialmente o GRPO, vai utilizar o esquema do AlphaZero para o modelo de grande linguagem, em palavras para a ação, a verificação matemática para a vitória.

## 概念(O conceito)

![AlphaZero ↔ MuZero ↔ GRPO：相同循环，不同环境](../assets/rl-games.svg)

**统一循环。**

```
while True:
    trajectory = self_play(current_policy, search)     # play game against self
    policy_target = search.improved_policy(trajectory) # search improves raw policy
    policy_net.update(policy_target, value_target)     # supervised on search output
```

**AlphaZero（2017）。**Silver etc propõe.

- 策略价值网络:一个网络主干 $f_\theta(s) \to (p, v)$- Não.$p$É legal, é legal, é legal.$v$É esperado o resultado da situação.
- 蒙特卡洛树搜索(Monte Carlo Tree Search,MCTS): cada passo expandir可能后续的搜索树,用 $(p, v)$作为先验与自举──通过置信上界(UCB, adopção PUCT)$a^{\ast} = \arg\max_a Q(s, a) + c \cdot p(a \mid s) \cdot \sqrt{N(s)} / (1 + N(s, a))$- Não.
- O que é que eu faço?$t$步,MCTS 访问分布 $\pi_t$成为策略训练目标──
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $L = (v - z)^2 - \pi \cdot \log p + c \cdot \lVert \theta \rVert^2$- Não.$z$Por isso, não é necessário que o resultado seja um erro.

Não usar conhecimento humano, não usar o método de iniciação manual. O mesmo conjunto de programas para realizar milhares de milhões de auto-controlas em cada jogo, já se dominam o xadrez, o jogo e o jogo de golfe.

**MuZero（2019）。**Schrittwieser etc. propôs, eliminou as regras já conhecidas exigências.

- Não usar ambiente fixo, mas aprender * potencial de dinamica modelo (Latent Dynamics Model) *$(h, g, f)$- Não .
  - $h(s)$O que é que se passa?
  - $g(s_{\text{latent}}, a)$Prefeitura de São Paulo
  - $f(s_{\text{latent}})$Previo: estratégias de avaliação e valor.
- MCTS em * aprendizagem de potencial espaço* em funcionamento.
-  Aplica-se ao jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, à modalidade de jogo, etc.

**随机 MuZero（Stochastic MuZero，2022）。**加入随机动力学和机会节点, expandir para jogos de jogos de azar

**Muesli、Gumbel MuZero（2022–2024）。**改进样本效率与确定性搜索──

**GRPO（2024–2025）。**Projeto de DeepSeek-R1 ⋅ adoção do ciclo de formação AlphaZero, para o modelo linguístico:

- 游戏是回答数学、编程或推理问题──胜利指证器返回 1,如测试通过或数值答案匹配──
- 策略是大语言模型,动作是词元,状态是提示词加当前已生成的答案──
- 没有评论家,即 PPO 风格的 $V_\phi$◊ para cada palavra de sugestão, de estratégia $G$个补全文本,分别计算奖励, 使用**组相对优势（Group-relative Advantage）** $A_i = (r_i - \text{mean}_r) / \text{std}_r$作为 REINFORCE 风格更新的信号──
- Como o RLHF, para a estratégia de referência, é necessário aplicar KL para evitar a deslocação.
- 完整损失:
  $L_{\text{GRPO}}(\theta) = -\mathbb E_{q, \lbrace o_i \rbrace} \left[ \frac{1}{G} \sum_i A_i \cdot \log \pi_\theta(o_i \mid q) \right] + \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$

Não há modelos de recompensa aprendidos, não há comentadores, nem MCTS. Os testadores baseados em regras oferecem recompensas, grupos em relação à linha de substitução de comentadores, e não se esquecem de fazer pesquisas.

**完整 R1 方案。**DeepSeek-R1(DeepSeek,2025)

- **R1-Zero。**De DeepSeek-V3 基座模型出发,不做 SFT,直接应用 GRPO, using two reward fractional quantities:*准确性奖励*, de acordo com as regras de verificação final答案能否解析为正确数字、代码能否通过单元测试;以及*格式奖励*,检查补全文是否将思考链(Chain of Thought,CoT)包在`<think>…</think>`标签中──数千步后, a duração média da resposta passou de cerca de 100 增至大约 10,000 词元, o ponto de partida matemático subiu até perto de o1 preview──模型从零学会推理──缺点是思维链经常难阅读、混用语言,文风也不够成熟──
- **R1。**Usar quatro fases de fluxo de água para resolver o problema de leitura R1-Zero:
  1. **冷启动 SFT。** reunir milhares de artigos de forma clara de long think chain demonstrações, fazer supervisiones e micro-modificações sobre o modelo do banco de dados, fornecer pontos de partida leitíveis
  2. **面向推理的 GRPO。**Além do prémio de precisão e de forma, reincorporar o prémio de concordância linguística, impedir a mudança de língua:
  3. **拒绝采样 + 第二轮 SFT。**A partir de um ponto de verificação de forte química, cerca de 600K de rotas de conclusão, apenas mantendo a resposta final correta e pensada de forma legível, novamente com cerca de 200K de rotas de não-referências de SFT ([[escritura]], pergunta, auto-conhecimento]])
  4. **全领域 GRPO。**Refazer uma rodada de forte química, ao mesmo tempo que cobrir as recomendações (recompensas de regras) e as de preferência (recompensas de preferência)

O mesmo artigo também publicou seis modelos de vapor, de Qwen-1.5B a Llama-70B, através de R1 推理轨迹做SFT 得到,学生端不做强化学习──

**推理为什么选择 GRPO 而非 PPO？**DeepSeekMath 论文(2024 年 2 月) dá três razões: 1) Não treinar valor da rede, a memória reduzida; 2) 组基线自然处理推理任务产生的轨迹末端稀疏奖励; 3) 按提示词归结,使难度差异巨大的问题之间优势可比,而PPO's individual commentator做不到──

**无搜索与基于搜索。**O jogo já está dividido em duas rotas:

- *长时域完全信息游戏*, como围棋、国际象棋, ainda baseado em busca, AlphaZero / MuZero 占主导──
- *大语言模型推理*: produção ambiente ainda não tem MCTS, usando GRPO em seu caminho completo, através de N 选优分配推理计算――过程奖励模型(PRM)

```figure
f3-selfplay-ladder
```

## 动手实现(Construir)

`code/main.py`Realização**微缩 GRPO**A teoria do algoritmo é a mesma que a da grande linguagem, mas é apenas mais simples.

### 第 1 步: micro型验证器环境(Passo 1: um ambiente de verificação pequeno)

```python
QUESTIONS = [
    {"prompt": "q1", "correct": 3},
    {"prompt": "q2", "correct": 1},
]

def verify(prompt_idx, answer_token):
    return 1.0 if answer_token == QUESTIONS[prompt_idx]["correct"] else 0.0
```

O verdadeiro GRPO de testador operação unidade de teste ou de exame matemática相等性──

### Segundo passo: estratégia, para cada sugestão de palavras

```python
def policy_probs(theta, p_idx):
    return softmax(theta[p_idx])
```

相当于以提示词为条件的大语言模型最后层输出──

### 第 3 步:组采样与组相对优势(Éfase 3: amostragem de grupo e vantagem relativa ao grupo)

```python
def grpo_step(theta, p_idx, G=8, beta=0.01, lr=0.1, rng=None):
    probs = policy_probs(theta, p_idx)
    samples = [sample(probs, rng) for _ in range(G)]
    rewards = [verify(p_idx, s) for s in samples]
    mean_r = sum(rewards) / G
    std_r = stddev(rewards) + 1e-8
    advs = [(r - mean_r) / std_r for r in rewards]

    for a, A in zip(samples, advs):
        grad = onehot(a) - probs
        for i in range(len(probs)):
            theta[p_idx][i] += lr * A * grad[i]
    # KL penalty: pull theta toward reference
    for i in range(len(probs)):
        theta[p_idx][i] -= beta * (theta[p_idx][i] - reference[p_idx][i])
```

组相对优势是DeepSeek in 2024技巧,无需评论员──基线是组平均值,归结组使用标准差──

### 第 4 步: CONTRA a função de REINFORCE 基线比较 ((4a etapa: comparação com a linha de base de REINFORCE)

Paralelamente ao sistema de cálculo, a mesma quantidade de energia é utilizada para a recuperação de energia.

### 第 5 步: observar与 KL(Passo 5: observar a entropia e KL)

Compatível com o RLHF: em relação à estratégia de referência, a média KL, estratégia , recompensa varia com o tempo.

## 常见陷(Pitfalls)

- **利用验证器漏洞进行奖励投机。**GRPO                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- **组太小。**组 平均值基线的方差按 $1/G$变化(其标准误按 $1/\sqrt{G}$变化) ∼小于 $G = 4$时优势信号噪声大; 标准选择为$G = 8$Até 64...
- **长度偏差。**Diferente de tamanho, o modelo de linguagem completa o texto com diferentes probabilidades de número.
- **纯自我对弈循环。**O jogo de jogo de AlphaZero pode ser um jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo de jogo
- **搜索与策略不匹配。**AlphaZero trenagem estratégia em busca de saída.
- **计算门槛。**MuZero / AlphaZero  necessita de um grande número de cálculos, uma única vez que se consome, é necessário centenas de GPUs.
- **验证器覆盖。**Se também puder passar por testes unitários, a deficiência será reforçada.

## 实际应用(Use It)

按领域划分的2026年游戏强化学习版图:

| 领域 | 主流方法 |
|--------|-----------------|
| 双人零和棋盘游戏（围棋、国际象棋、将棋） | AlphaZero / MuZero / KataGo |
| 不完全信息纸牌游戏（扑克） | 反事实遗憾最小化（Counterfactual Regret Minimization，CFR）+ 深度学习（DeepStack、Libratus、Pluribus） |
| Atari / 像素游戏 | Muesli / MuZero / IMPALA-PPO |
| 大型多人策略游戏（Dota、StarCraft） | PPO + 自我对弈 + 联赛（OpenAI Five、AlphaStar） |
| 大语言模型数学 / 代码推理 | GRPO（DeepSeek-R1、Qwen-RL、开放复现） |
| 大语言模型对齐 | DPO / RLHF-PPO，不用 GRPO；评判依据是偏好而非可验证结果 |
| 机器人 | PPO + DR，并非游戏强化学习，但使用相同策略梯度工具 |
| 组合问题 | AlphaZero 变体（AlphaTensor、AlphaDev） |

Este conjunto de esquemas, ou seja, auto-controle, busca de melhorias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias, estratégias e estratégias, etc., é o mais recente exemplo, no futuro também surgirão mais.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-game-rl-designer.md`- Não .

```markdown
---
name: game-rl-designer
description: 为给定领域设计游戏强化学习或推理强化学习训练流水线，选择 AlphaZero / MuZero / GRPO。
version: 1.0.0
phase: 9
lesson: 12
tags: [rl, alphazero, muzero, grpo, self-play]
---

给定目标（完全信息游戏 / 不完全信息 / Atari / 大语言模型推理 / 组合问题），输出：

1. 环境匹配。规则是否已知？是否马尔可夫？是否随机？是否多智能体？据此选择 AlphaZero、MuZero 或 GRPO。
2. 搜索策略。MCTS（带学习先验的 PUCT）、Gumbel 采样、N 选优，或不搜索。
3. 自我对弈计划。对称自我对弈 / 联赛 / 离线数据 / 验证器生成。
4. 目标信号。对局结果 / 验证器奖励 / 偏好 / 学习模型，并包含稳健性计划。
5. 诊断。相对基线胜率、ELO 等级分曲线、验证器通过率、相对参考策略的 KL。

拒绝对不完全信息游戏使用 AlphaZero，转用 CFR。没有可信验证器时拒绝 GRPO。没有固定基线对手集时，拒绝任何游戏强化学习流水线，否则自我对弈 ELO 未经校准。
```

## 练习(Exercícios)

1. **简单。** realização `code/main.py`O GRPO é um organismo de formação de tigres.$G=8$, em menos de 1.000 vezes
2. **中等。**                                                                                                                                                                                                                                                              
3. **困难。**扩展为长度 2 的推理链:智能体输出两个词元,验证器对词元对奖励──衡量GRPO 如何处理两步序列的信用分配──(提示:按*完整序列*计算组优势,再传播到两个词元位置──)

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 蒙特卡洛树搜索（MCTS） | “带学习网络的树搜索” | 用学习到的 $(p, v)$ 先验进行 UCB1/PUCT 选择。 |
| AlphaZero | “自我对弈 + MCTS” | 训练策略—价值网络，匹配 MCTS 访问分布和对局结果。 |
| MuZero | “学习模型的 AlphaZero” | 相同循环，但通过学习的动力学在潜在空间中进行。 |
| 组相对策略优化（Group Relative Policy Optimization，GRPO） | “无评论家的 PPO” | REINFORCE 加组均值基线与 KL。 |
| PUCT | “AlphaZero 的 UCB” | $Q + c \cdot p \cdot \sqrt{N} / (1 + N_a)$，平衡价值估计与先验。 |
| 自我对弈（Self-play） | “智能体对战过去的自己” | 零和游戏的标准方法，训练信号对称。 |
| 联赛训练（League Play） | “基于种群的自我对弈” | 从历史策略、当前策略和利用者中采样对手。 |
| 验证器奖励（Verifier Reward） | “可验证强化学习” | 奖励来自确定性检查器，如测试通过、答案匹配。 |
| 过程奖励（Process Reward） | “PRM” | 对每个推理步骤评分，而不只看最终答案。 |

## 延伸阅读(Ler mais)

- [Silver 等（2017）：不借助人类知识掌握围棋（AlphaGo Zero）](https://www.nature.com/articles/nature24270)- Não.
- [Silver 等（2018）：通过自我对弈掌握国际象棋、将棋和围棋的通用强化学习算法（AlphaZero）](https://www.science.org/doi/10.1126/science.aar6404)- Não.
- [Schrittwieser 等（2020）：通过学习模型进行规划，掌握 Atari、围棋、国际象棋和将棋（MuZero）](https://www.nature.com/articles/s41586-020-03051-4)- Não.
- [Vinyals 等（2019）：StarCraft II 大师水平（AlphaStar）](https://www.nature.com/articles/s41586-019-1724-z)- Não.
- [DeepSeek-AI（2024）：DeepSeekMath，推动开放语言模型的数学推理极限（GRPO）](https://arxiv.org/abs/2402.03300)O GRPO e o grupo comparados à linha de base foram apresentados em um artigo.
- [DeepSeek-AI（2025）：DeepSeek-R1，通过强化学习激励大语言模型推理能力](https://arxiv.org/abs/2501.12948)R1 方案及 R1-Zero 消融──
- [Brown 等（2019）：多人扑克中的超人 AI（Pluribus）](https://www.science.org/doi/10.1126/science.aay2400): CFR de grande dimensão + profundidade de aprendizagem
- [Tesauro（1995）：时序差分学习与 TD-Gammon](https://dl.acm.org/doi/10.1145/203330.203343)Abre o artigo.
- [Hugging Face TRL：GRPOTrainer](https://huggingface.co/docs/trl/main/en/grpo_trainer): utilização de funções de recompensa auto-definida aplicada GRPO
- [Qwen 团队（2024）：Qwen2.5-Math，GRPO 复现](https://github.com/QwenLM/Qwen2.5-Math)• Programa de R1 de reestruturação em larga escala:
- [Sutton 与 Barto（2018）：第 17 章，强化学习前沿](http://incompleteideas.net/book/RLbook2020.pdf)O "auto-processamento" é um processo de criação de um novo modelo de linguagem.
