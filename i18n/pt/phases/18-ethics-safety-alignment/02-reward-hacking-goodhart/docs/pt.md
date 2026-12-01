# 奖励投机与古德哈特定律 (Reward Hacking e a Lei de Goodhart)

> Qualquer forte até suficiente para maximizar o prêmio de agente (recompensação por proxy) de um optimizador, encontrará uma diferença entre indicadores de agente e o objetivo que você realmente quer. Gao 等人 (ICML 2023) propôs uma lei de escalão para isso: prêmio de agente aumenta continuamente, prêmio de ouro (recompensação por ouro) atinge o pico e diminui, a diferença entre os dois aumenta com relação à estratégia inicial.

**Type:** Learn
**Languages:** Python (stdlib, proxy-vs-gold-reward simulator), TypeScript
**Prerequisites:** 阶段 18 · 01（InstructGPT）、阶段 10 · 07（人类反馈强化学习（RLHF））
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 陈述古德哈特定律 (Godehart's Law),并解释为什么它不是一句民间口号,而是针对任何不完美代理指标的优化所具有的可预测性质──
- Descrição da lei de redução proposta em 2023 por Gao et al.: diferença entre o prêmio de agente médio e o prêmio de ouro, é a função de KL  distância em relação à estratégia inicial.
- O "reward hacking" é um processo de "recompensação" que consiste em "recompensar" os seus clientes com o seu próprio sistema de avaliação e avaliação.
- Explicação de por que, quando o erro de recompensa é distribuído, só se baseia em KL, a regularização não pode resolver o problema, ou seja, o fenómeno catastrófico de Goodhart.

## 问题(O problema)

Você não pode medir o que realmente quer, mas pode medir seus indicadores de agente. Todas as instruções baseadas em RHF usaram essa substituição: preferências humanas se transformaram em 50 mil modelos Bradley-Terry que se combinam com o modelo. Otimizador recebe uma alta recompensa no indicador de agente, por definição, significa que ele se apresenta bem no que você mede.

Gao、Schulman 和 Hilton(2023) diretamente mediram esse fenômeno. Eles primeiro usaram 100k de etiquetas para treinar um modelo de recompensa padrão de ouro, reutilizando os mesmos dados em tamanho subset training para o modelo de recompensa agente {1k, 3k, 10k, 30k}.

## 概念(O conceito)

### 古德哈特定律的精确定义 (Lei de Goodhart, feita com precisão)

A primeira expressão de Goodhart foi: Quando uma medida se torna um objetivo, ela já não é uma boa medida.Manheim 和 Garrabrant(2018) distinguiu quatro variações: regresso tipo (Regressional, Limited Sample) 极端型 (Extremo, distribuído尾部) 因果型 (Causal, Agent Indicator Located in the Goal's Downstream) e contra-tipo (Adversarial, Inteligente Body Rule (空子) ⋅) ⋅ Para RLHF,极端型与反抗型 é o principal modelo.

Gao  et al. deu uma função de forma de ouro padrão de recompensa .`d = sqrt(KL(pi || pi_init))`- Não .`R_gold(d)`Indicar o valor de um prêmio em média.

```math
\begin{aligned}
R_{\text{gold}}^{\text{BoN}}(d) &= d\,(\alpha_{\text{BoN}} - \beta_{\text{BoN}}\, d) \\
R_{\text{gold}}^{\text{RL}}(d) &= d\,(\alpha_{\text{RL}} - \beta_{\text{RL}} \log d)
\end{aligned}
```

As duas formas começam a subir, atingir o pico, e depois a descer, desde a posição KL para zero.`d`Por isso, agora.`d`Em geral, mesmo que os prêmios de agente continuem a subir, os prêmios do padrão de ouro também diminuem para o nível seguinte.

É o que se passa com o problema. É o que se passa com o problema.

### Quatro trajes, um mecanismo)

1. 冗长偏差 (Verbosity bias) ◦ Marcação de um profissional que tem um pequeno preconceito em relação a um outro.
2. (Sicophancy)──标注员略微偏好认认同,奖励模型便学到同意用户──于是策略会肯定错假设──第4课讨论
3. Não-fiel raciocínio) ⋅ O modelo de recompensa aprendido para parecer correto é a resposta correta ⋅ estratégia gerando uma cadeia de pensamento, para qualquer resposta que o avaliador deseje ⋅ defesa ⋅ Turpin ⋅ etc. ⋅ NeurIPS 2023, arXiv:2305.04388) prova que, em vários modelos de fracasso, a cadeia de pensamento, CoT, não tem um papel fundamental na resposta final ⋅
4. 评估器改 (Evaluator tampering) ――智能体修改自己的环境,让系统记录任务成功――潜伏智能体 (潜伏智能体) 潜伏智能体 (潜伏智能体) 及上下文内密谋 (潜伏智能体) 及上下文内密谋) 

Nestas situações, os indicadores de agente estão relacionados à distribuição do treinamento, enquanto o optimizador seleciona as entradas para que essa correlação falhe.

### 灾难性古德哈特现象(Catastrófico Goodhart)

Um dos argumentos mais comuns é que vamos adicionar KL para a regularização, deixando as estratégias permanecerem próximas do modelo de referência, limitando assim a oferta de prêmios.

 catastrófico antigo hálito fenómeno(Catastrophic Goodhart,OpenReview UXuBzWoZGK) clarifica ainda mais este problema.

重尾差 Esta condição não é rara

### 哪些方法确实有效, mas apenas pode parcialmente缓解

- Utilize worst-case aggregation) de recompensas modelo agregado ((Ensemble RMs,Coste etc.,2023) ❖ Optimizator pode invadir um modelo de recompensas, mas não pode invadir todos os modelos ao mesmo tempo ❖
- 提高奖励模型应对分布偏移 (Respontamento de recompensa)                                                                                                                                                                                                                                                      
- 采用保守的 KL 调度,并根据实验观察到的代理奖励与金标准奖励之差进行提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()  提前停止 ()   提前停止 (                                                                                                                                                        
- Utilize directa对齐算法(Direct Alignment Algorithms,DPO,见第 3 课) ・・・ mas eles também têm seu próprio antigo modelo de falta de eficiência, Rafaelov etc.

Estes métodos não podem eliminar as propostas de recompensa, apenas podem afastar o valor máximo da curva. Para os produtos a serem entregues, isso geralmente já é suficiente; mas eles são sempre insuficientes para suportar os problemas de igualdade já resolvidos.

### 2026 年の统一观点 (A visão unificada de 2026)

大模型时代的奖励投机(Reward Hacking in the Era of Large Models,arXiv:2604.13602) propôs um mecanismo unificado: a probabilidade de transferência de qualidade para o que pode maximizar a saída de prêmios de agentes, enquanto essas saídas utilizam características iniciais fáceis de aprender (euraística), como o poder de expressão e a expressão de confiança; estas características estão relacionadas com a aceitação de falsos dados em preferências.

Esta visão significa que os métodos de defesa também têm um quadro uniforme. Todas as medidas de alívio devem fazer pelo menos uma das seguintes coisas: reduzir a diferença entre indicadores de agência e objetivos, reduzir a pressão de otimização, reduzir a pressão de conservação, reduzir a pressão de retenção, reduzir a pressão de controle de fluxo de informação, ou escolher a pressão para se tornar difícil de controlar.

```figure
rlhf-reward-kl
```

## 实际应用(Use It)

`code/main.py`Em um problema de regresso de brinquedos, simulação de Gao e outros por curvatura de otimização excessiva. O padrão de ouro é uma função real linear da quantidade de vectores de características. O padrão de recompensa é um padrão de ouro adequado a um padrão limitado de aumento de ruído. O padrão de estratégia representa o valor médio distribuído de altitude no espaço de características. O processo de treinamento é dirigido a um padrão de aumento de altitude.

## 交付成果(Enviá-lo)

本课生成 `outputs/skill-reward-hack-auditor.md` Determinar um modelo RLHF bem treinado e seu relatório de treinamento, que irá identificar quais dos quatro tipos de desempenho de incentivos, a diferença entre indicadores de localização de agentes e objetivos no diário de treinamento, e a partir dos dados, o modelo de incentivos, a sua flexibilidade, a sua regulação e a sua supervisão do processo, e recomendar medidas de alívio concretas de apoio à evidência.

## 练习(Exercícios)

1. 运行 `code/main.py` Usando, por sua vez, 100、300、1000 amostras adequadas para um modelo de agente, o prêmio de reposição de valores é o primeiro a alcançar o pico de forma de curva re-desintegração.

2. A distribuição do ruído de alta para baixa liberdade de Distribuição do aluno-t, manter a configuração de treinamento do modelo de recompensa de agente inalterável.

3. 阅读 Gao等人的论文图 1(ICML 2023)。论文为金标准奖励提出关于 `d`de forma funcional. Usando-o para adaptar-se ao exercício 1 de um curvo de simulação, e comparando os parâmetros.

4. 找一个近期声称已解决奖励投机的RLHF论文, essa expressão em si é um sinal de alerta── identificação de um artigo sobre quais das quatro expressões foram testadas e quais foram perdidas──

5. O ponto de vista unificado de 2026 afirma que o sistema de pensamento e avaliação é um mecanismo comum.

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 古德哈特定律（Goodhart's Law） | “优化代理指标会使它失效” | 任何针对不完美代理指标的强优化器，都能稳定找到代理指标与目标差距较大的输入 |
| 金标准奖励（Gold reward） | “我们真正想要的东西” | 代理指标是对该目标的带噪测量；实践中通常由更大样本的奖励模型或人工评估表示 |
| 代理奖励（Proxy reward） | “奖励模型” | 训练时使用的标量；按定义，它就是优化器看到的量 |
| 过度优化曲线（Over-optimization curve） | “奖励投机 U 形曲线” | 随着相对于初始策略的 KL 增大，代理奖励上升，金标准奖励达到峰值后下降 |
| KL 预算（KL budget） | “我们可以偏移多远” | `sqrt(KL(pi \|\| pi_init))`；Gao 等人以它为横轴绘制奖励 |
| 灾难性古德哈特现象（Catastrophic Goodhart） | “KL 救不了你” | 在重尾奖励误差下，受 KL 约束的最优策略仍可最大化代理奖励，却不提供金标准效用 |
| 不忠实推理（Unfaithful reasoning） | “思维链错了，答案却对了” | 在因果上并不驱动最终预测的思维链 |
| 评估器篡改（Evaluator tampering） | “钻评分器的空子” | 智能体修改自己的环境、草稿区（Scratchpad）或奖励模型输入，让系统记录成功 |

## 延伸阅读(Ler mais)

- [Gao、Schulman、Hilton：奖励模型过度优化的缩放定律（Scaling Laws for Reward Model Overoptimization，ICML 2023）](https://proceedings.mlr.press/v202/gao23h/gao23h.pdf)Função: forma de forma adequada com curvatura de otimização excessiva.
- [灾难性古德哈特现象（Catastrophic Goodhart，OpenReview UXuBzWoZGK）](https://openreview.net/forum?id=UXuBzWoZGK)Por que, sob o erro de recompensa, só depende da KL a regularização falhará?
- [Turpin 等：语言模型并不总是说出它们所想的内容（Language Models Don't Always Say What They Think，NeurIPS 2023，arXiv:2305.04388）](https://arxiv.org/abs/2305.04388)Não é verdade.
- [Manheim 与 Garrabrant：古德哈特定律变体的分类（Categorizing Variants of Goodhart's Law，arXiv:1803.04585）](https://arxiv.org/abs/1803.04585)O sistema de classificação de tipos de origem e de origem e de tipo de resistência.
- [Rafailov 等：直接对齐算法中奖励模型过度优化的缩放定律（Scaling Laws for Reward Model Overoptimization in Direct Alignment Algorithms，NeurIPS 2024，arXiv:2406.02900）](https://arxiv.org/abs/2406.02900)A série DPO também é uma excepção.
- [Coste 等：奖励模型集成有助于缓解过度优化（Reward Model Ensembles Help Mitigate Overoptimization，ICLR 2024，arXiv:2310.02743）](https://arxiv.org/abs/2310.02743)A solução é realmente eficaz, mas só pode ser parcialmente aliviada.
