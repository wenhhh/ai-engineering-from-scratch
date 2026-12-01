# 多智能体强化学习(MARL):MADDPG、QMIX、MAPPO

> A tradição de aprendizagem de mais inteligência coordena, até hoje, ainda afeta o Mestrado em Direito em 2026  Sistema de Inteligência.**MADDPG**(Lowe 等, NeurIPS 2017, arXiv:1706.02275) propõe concentração de treinamento ̇ executar distribuída ̇ Centradação de treinamento ̇ Execução descentralizada ̇ CTDE): durante o treinamento, cada comentador vê o estado e a a ação de todos os inteligentes;**QMIX**(Rashid 等, ICML 2018,arXiv:1803.11485) através de uma rede única de combinação de valores para a divisão de valores; Q 合 de cada corpo inteligente para se tornar um Q unificado, fazer `argmax`能直接分解到各智能体,占主导地位在StarCraft Multi-Agent Challenge (SMAC) 中.**MAPPO**(Yu 等,NeurIPS 2022,arXiv:2103.01955) é a adoção de funções de valor centralizado PPO; apenas é necessário uma pequena quantidade de modificação, para obter uma inevitável eficácia em particle-world, SMAC, Google Research Football e Hanabi.**2026 年合作式 MARL 的默认基线** Esta aula, construindo os modelos a partir de exemplos de pequenos jogos, antes de treinar LLM, irá treinar estes três pensamentos em memória muscular.

**Type:** Learn
**Languages:** Python (stdlib, small NumPy-free implementations), TypeScript
**Prerequisites:** Phase 09 强化学习（Reinforcement Learning）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~90 分钟

## 问题(Problema)

O sistema de aprendizagem de corpo inteligente (MARL) é um dos principais métodos de aprendizagem de corpo inteligente, mas foi muito mais antigo do que a onda de aprendizagem de corpo inteligente.

缺少模式术语,阅读 MARL 论文会很困难――集中训练、分散执行(CTDE) 价值分解和集中式评论家 não é um termo popular, mas sim respostas específicas para questões específicas:

- 独立强化学习(每个智能体单独学习): do ponto de vista de cada智能体, o ambiente não é plano.
- 集中式强化学习 (集中式强化学习) (→ "uma inteligência que controla tudo") não pode se expandir, não é contra o cumprimento de um determinado domínio.
- CTDE 兼得两者的优势: Utilise the widespread information training,以局部策略部署──

## 概念(Concept)

### 论文使用的三类环境(Três ambientes que os artigos usam)

- **Particle World（多智能体粒子环境）。**包含合作 / 竞争任务的简单二维物理环境――MADDPG plataforma de experimentação inicial――
- **StarCraft Multi-Agent Challenge（SMAC）。**合作式微操,部分可观测──QMIX 的试验平台──动作离散、状态连续──
- **Google Research Football、Hanabi、MPE。**MAPPO's base de ambiente

Diferente ambiente tem diferentes tipos de movimentos / observações, deve ser de acordo com este algoritmo de seleção.

### MADDPG(2017):CTDE 模式(o padrão CTDE)

Cada um de nós .`i`拥有行动者 (actor)`mu_i(o_i)`,将自观察映射为动作.`Q_i(x, a_1, ..., a_n)`O treinamento pode ver todas as observações e ações.

```
行动者更新：    grad_theta_i J = E[grad_theta mu_i(o_i) * grad_a_i Q_i(x, a_1..n) at a_i=mu_i(o_i)]
评论家更新：    给定下一状态联合估计，对 Q_i(x, a_1..n) 执行时序差分（TD）更新
```

Por que usar o CTDE: quando se treina, sabemos o movimento de todos os inteligentes, usá-lo para reduzir a diferença entre os comentadores.`o_i`Não é necessário`mu_i(o_i)`- Não.

失败模式: O tamanho dos comentadores cresce com o aumento de N 个智能体 (não é fácil de alcançar) 输入包含所有动作) ⋅ Não adotando a aproximação, dificuldade em expandir para cerca de 10 ou mais smart体──

### QMIX(2018): valor de decomposição (valor decomposição)

 apenas para cooperação ambiente                                                                                                                                                                                                                                                            `Q_tot`É a função única de cada Q                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

```math
Q_{\text{tot}}(\tau, a) = f\big(Q_1(\tau_1, a_1), \ldots, Q_n(\tau_n, a_n)\big), \quad \frac{\partial f}{\partial Q_i} \ge 0
```

单调性保证: cada um dos seus seres inteligentes escolhe independentemente`argmax_{a_i} Q_i`- Então , vamos lá .`argmax_a Q_tot`- Não.**恰好就是所需的分散执行性质** Treinamento, mistura de rede de acordo com Q de cada corpo inteligente`Q_tot`- Não.

QMIX 微操具有同构智能体、局部观察、全局奖励,完美匹配价值分解──

失败模式:单调性约束较强; estrutura de recompensa de certas tarefas não pode ser simplesmente resolvida.

### MAPPO(2022):被忽视的默认方案 (o padrão negligenciado)

PPO 多智能体 PPO(Multi-Agent PPO): PPO com função de valor centralizada. Cada corpo inteligente possui sua própria estratégia; todos os seres inteligentes compartilham (ou cada um deles possui) uma função de valor em estado completo.

- MAPPO em mundo de partículas, SMAC, Google Research Football, Hanabi, MPE, para alcançar ou superar estratégias MARL 方法
- Só preciso de um pouco de excesso de peso.
- 訓練稳定,可跨随机种子复现──

Antes deste artigo, a comunidade subestimou a mesma estratégia MARL. Em 2026, o MAPPO é a linha de base padrão da MARL em cooperação; qualquer novo método deve superá-lo.

### LLM 智能体工程师为何应关注(Por que os engenheiros-agentes LLM devem se preocupar)

Três usos diretos:

1. **路由器训练（Router training）。**O MAPPO 适用―― é um problema MARL que inclui N 个分散的智能体和一个集中路由器.
2. **角色涌现（Role emergence）。**Em simulação de um corpo inteligente gerado, o corpo inteligente treinado assume um papel complementar ao longo do tempo, em essência é o problema MARL.
3. **多智能体工具使用（Multi-agent tool use）。**Quando os instrumentos de partilha de inteligência e os orçamentos competem, através do treinamento CTDE, é possível obter estratégias locais de conformidade com os recursos limitados e implantáveis.

实际注意点:2026年, maioria de produção de nível LLM 智能体系统通过提示设定策略,而非训练――只有具备(a)大量交互数据、((b)明确奖励信号、(c)投入训练基础设施的意愿时,才适合引入 MARL──

### 超越强化学习的CTDE 设计模式(CTDE como um padrão de design além do RL)

Mesmo sem treino, o CTDE também é um modelo de arquitetura útil:

- Na fase de design, suponha ter uma equipa completa.
- Em*granagem* , forçamento de execução dispersa: cada inteligente só vê`o_i`- Não.

Este modelo obriga-o a manter o estado de cada corpo inteligente, e a pensar em parte observabilidade.

### Não-Prepano Estabilidade Problemas

Quando vários corpos inteligentes aprendem simultaneamente, cada um dos corpos inteligentes contém estratégias de outros corpos inteligentes.

- MADDPG: Os críticos da revista veem todos os movimentos, por isso a sua estimativa de valor é estável.
- QMIX: valor de decomposição irá aprender a mover-se para o melhor definição definida do espaço Q 空间.
- MAPPO: concentração de função de valor inibir outras estratégias inteligentes mudanças causadas de diferença.

No sistema de Mestrado em Ciências Inteligentes, a manifestação de não-estabilidade é: Meu corpo intelectual no mês passado está normal, agora há outro corpo intelectual transformado, meu comportamento é anormal. Usar o CTDE  treino MARL é uma reabilitação teórica; a reabilitação de nível de sugestões é mais rápida, mas não é suficiente para durar.。

### 本课不涵盖的内容(O que esta lição NÃO abrange)

实际网络训练属于第09 阶段──本课构建脚本化策略版本,不进行梯度更新,演示CTDE、价值分解和集中式价值模式──目的是使用完整的MARL库 (PyMARL、MARLlib、RLlib multi-agent) 之前,先内化这些模式──

```figure
sw-ctde
```

## 动手构建(Construir)

`code/main.py`Em todo o mundo, realizou três modelos de demonstração:

- 环境:4×4 网格上 2 智能体、一奖励点──任一智能体到达奖励点,则奖励 = 1,任务结束──
- `IndependentAgents`Cada um dos seus componentes será visto como um ambiente.
- `MADDPGStyle`O que é o valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do
- `QMIXStyle`: utilizar um único módulo de mistura para fazer a valorização.
- `MAPPOStyle`: concentração de valor função; estratégias relativas à partilha de bases de dados

Quatro métodos de execução do mesmo ciclo, relatando o número médio de passos de alcançamento do objetivo.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出: independente inteligente body average needs about 6 步; CTDE 变体趋向约 3.5 步(4×4 网格的最佳值为 3);; mesmo usando estratégias de scripting, ainda pode ser realizado diferença de modelo;;

## 实际使用(Use It)

`outputs/skill-marl-picker.md`É para determinar os múltiplos inteligentes tarefas de seleção de habilidades de algoritmos MARL, considerar a cooperação ou a concorrência, a construtora ou a construção, o tipo de espaço de movimento, a escala e o sinal de recompensa.

## 交付上线(Navio Ele)

O MARL não é comum em ambiente de produção.

- **从 MAPPO 开始（Start with MAPPO）。**O artigo de 2022 estabeleceu seu status básico; antes de revivê-lo, pode ser observado durante semanas.
- **记录每个智能体的观察与动作流（Log every agent's observation and action stream）。**Não há nenhum caminho para o mundo inteiro.
- **分离训练代码与执行代码（Separate training code from execution code）。**O CTDE é uma norma; fazer executar os caminhos realmente só pode ver`o_i`- Não.
- **奖励塑形警告（Reward shaping warning）。**MARL para o design de prêmio é extremamente sensível.
- **对于 LLM 智能体（For LLM agents）**O primeiro passo é considerar a estratégia de nível. Só se os dados de intercâmbio, os sinais de recompensa e a infraestrutura estiverem prontos, é só se o treinamento MARL será implementado.

## 练习(Exercícios)

1. 运行 `code/main.py` Medir a diferença de números de etapas entre os sistemas inteligentes independentes e os sistemas inteligentes de MAPPO.
2. 实现竞争变体: dois inteligentes, um ponto de recompensa, apenas o primeiro a chegar é o que é recebido de recompensa.
3. 阅读 MADDPG(arXiv:1706.02275) 第 3 节──Use your own表述, в伪代码中以符号形式实现精确的评论家更新规则──
4. 阅读MAPPO(arXiv:2103.01955)──autor porquê pensar, concentração de valor + PPO 能在其基准上击败离策略 MARL?列出三项最有力的主张──
5. Para aplicar o CTDE como um modelo de design, aplicá-lo a um falso sistema de Mestrado em Ciências Inteligentes (LLC) (por exemplo, estudo de sistemas inteligentes + resumos + codificadores).

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 多智能体强化学习（MARL） | “Multi-Agent RL” | 用于多智能体系统的强化学习。 |
| 集中训练、分散执行（CTDE） | “Centralized Training, Decentralized Execution” | 利用全局信息训练；以局部策略部署。 |
| MADDPG | “多智能体 DDPG（Multi-Agent DDPG）” | 使用逐智能体评论家的 CTDE；评论家看到所有观察与动作。 |
| QMIX | “价值分解” | 对逐智能体 Q 做单调混合。用于合作环境。 |
| MAPPO | “多智能体 PPO（Multi-Agent PPO）” | 具有集中式价值函数的 PPO。2026 年默认基线。 |
| 价值分解（Value decomposition） | “各个 Q 之和” | 将联合 Q 表示为逐智能体 Q 的单调函数。 |
| 非平稳性（Non-stationarity） | “移动目标” | 其他智能体学习时，每个智能体的环境随之变化。MARL 的核心问题。 |
| 同策略 / 离策略（On-policy / off-policy） | “从当前策略 / 回放中学习” | PPO 是同策略（MAPPO）；DDPG 和 Q-learning 是离策略。 |
| SMAC | “StarCraft Multi-Agent Challenge” | 合作式微操基准，QMIX 最初成长的试验场。 |

## 延伸阅读(Ler mais)

- [Lowe 等：用于混合合作竞争环境的多智能体行动者评论家（Multi-Agent Actor-Critic for Mixed Cooperative-Competitive Environments）](https://arxiv.org/abs/1706.02275):MADDPG;NeurIPS 2017。
- [Rashid 等：QMIX：深度多智能体强化学习的单调价值函数分解（Monotonic Value Function Factorisation for Deep Multi-Agent Reinforcement Learning）](https://arxiv.org/abs/1803.11485):QMIX;ICML 2018。
- [Yu 等：PPO 在合作多智能体游戏中的意外有效性（The Surprising Effectiveness of PPO in Cooperative Multi-Agent Games）](https://arxiv.org/abs/2103.01955)MAPPO;NeurIPS 2022:
- [BAIR 关于 MAPPO 的博客文章（BAIR blog post on MAPPO）](https://bair.berkeley.edu/blog/2021/07/14/mappo/)A sua obra foi publicada em 18 de janeiro de 2015.
- [SMAC 仓库（SMAC repository）](https://github.com/oxwhirl/smac)StarCraft Multi-Agent Challenge.
