# 面向 LLM 的群体优化(Optimização de grupo para LLM, PSO、ACO)

> 仿生优化 está retornando ao campo do LLM.**LMPSO**(arXiv:2504.09247) usando PSO, dará a velocidade de cada partícula como indicação, por LLM 生成下一个候选; é aplicável a estruturas de processos de produção ([[expressão matemática]], processo) ]]**Model Swarms**(arXiv:2410.11163) obterá cada LLM 专家视为模型权重流形上的PSO 粒子, utilizando apenas 200 exemplos, em 9 conjuntos de dados em relação a 12 bases**平均 13.3% 的提升**- Não.**SwarmPrompt**(ICAART 2025) Método de utilização de dados e de informação (PSO)**AMRO-S**(arXiv:2603.12933) 借借 ACO 的信息素专家机制,用于多智能体 LLM 路由,获得 **4.7 倍加速**、 explicação de evidências de rotação, bem como a análise e a análise de soluções de aprendizagem.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 09 并行群体网络（Parallel Swarm Networks）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）
**Time:** ~75 分钟

## 问题(Problema)

Sua dica na avaliação de tarefa tem uma pontuação de 62%, você quer melhorá-la. A prática mais simples é a de uma pequena escala, mas a sua expansão é muito baixa.

O classico de optimização de vida, incluindo a PSO e a ACO de seleção de caminhos orientados para o espaço de pesquisa contínua, é concebido para esse tipo de situação: não necessária de gradiência, baseada em grupos, baixo custo de avaliação por avaliação.

O mesmo modelo também se aplica ao sistema de sistemas multi-inteligentes.

## 概念(Concept)

### O PSO recalcou:

粒子群优化(Particle Swarm Optimization):连续搜索空间中的粒子群── cada particle possui posição `x_i`E velocidade`v_i`❖ Por cada geração:

```
v_i <- w * v_i + c1 * r1 * (p_best_i - x_i) + c2 * r2 * (g_best - x_i)
x_i <- x_i + v_i
评估 fitness(x_i)
若有改善，更新 p_best_i
若为全局最优，更新 g_best
```

Entre eles,`p_best`É a melhor história da partícula,`g_best`É o melhor grupo,`w, c1, c2`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é.`r1, r2`É um facto.

### O Mestrado em Direito Jurídico 输出上 PSO:LMPSO(PSO sobre resultados do Mestrado em Direito Jurídico  LMPSO)

arXiv:2504.09247 将 PSO 适应到 LLM 生成的结构化输出(mathematical expression 程序) ・・・ cada parcela é uma candidata输出──速度是一个*提示(prompt)*, descrever como um indivíduo ou um todo o mundo melhor direção de mudança atual de saída──LLM 根据速度提示生成新输出──速度的惯性可表现为进行小幅增量修的提示──

Os seguintes requisitos são eficazes:
- 输出具有结构(可解析、可评估)
- 适应度 (Fitness) 可自动计算 (Fitness) 运行测试,算术求值 (Fitness) 可自动计算 (Fitness) 运行测试,算术求值 (Fitness) 运行测试,算术求值 (Fitness) 运行测试,算术求值 (Fitness) 运行测试,算术求值 (Fitness) 运行测试,算术求值) 运行测试,算术求值 (Fitness) 运行测试,
- 群体较小 ((约1030 个粒子), portanto LLM 调用总数可控──

Quando a adaptação requer revisão artificial, o efeito é ruim, pois os custos de cada geração são difíceis de suportar.

### Modelo de Enxames

ArXiv:2410.11163 O PSO será transferido da saída para o modelo* nível. Cada parcela é um especialista LLM (parâmetros) ∼ Grupo através de uma renovação inalámbrica, o parâmetro será transferido para o melhor local do grupo.

关键洞见是:LLM 专家模型在共享参数流形 (POSO)  中本就彼此接近.

### ACO reconsiderando a acessibilidade,Dorigo,1992)

群优化(Ant Colony Optimization):遍历图, cada caminho tem um tráfego de informação──的移动概率按信息素强度加权──完成任务的按解质量比例沉积信息素──信息素随时间衰减──

### AMRO-S: para utilização no ACO (Aco) para roteamento de agentes

ArXiv:2603.12933 ACO será usado para vários routes de inteligência. Cada tipo de missão é um destino, cada corpo inteligente é um caminho seletivo.

- **可解释的路由证据（Interpretable routing evidence）。**A intensidade da informação é um sinal que é lido pelo homem.
- **质量门控异步更新（Quality-gated asynchronous update）。** só após o controlo de qualidade passar a actualização da informação, será ponderada e aprendida a solução──
- Na rota do multi-inteligente corpo baseada na realização**4.7 倍加速**- Não.

O controle de qualidade é importante: sem ele, velocidade rápida, mas a resposta errada os corpos inteligentes também acumulam informações, fazendo com que o sistema fique bloqueado em ruas ruins.

### 何时将 PSO / ACO 用于 LLM (quando usar PSO / ACO para LLM)

**以下情况使用 PSO：**
- 搜索空间连续,或能映射为连续参数(提示嵌入、LoRA 权重、数值生成参数) ⋅
- 适应度计算成本低且可自动完成──
- 群体可以比较小 ((1030) ⋅

**以下情况使用 ACO：**
- 问题涉及路由或路径选择──
- 决策随时间强化 (a mesma espécie de tarefa vai aparecer repetidamente)
- 需要可解释的路由决策证据──

**以下情况两者都不要使用：**
- 适应度需要人工审查 (适应度需要人工审查) 每次代过于昂贵 (适应度需要人工审查) 每次代过于昂贵 (适应度需要人工审查) 
- 搜索空间 无法覆盖的形式呈现离散组合结构 (PSO) 转用遗传算法)
- 实时决策有严格延迟要求 (相对单遍启发式方法,PSO/ACO 收较慢) ⋅

### 仿生方法为何仍有优势 ((Por que a bio-inspirada ainda vence)

 metodologia baseada em gradientes necessita de um sinal (LLC)  saída e decisão de rotação não é natural  métodos de falsa gradiência                                                                                                                                                                                                                                              

O PSO e o ACO só precisam de uma função de avaliação (evaluador) *.

### 实际限制 (Limites práticos)

- **群体预算（Population budget）。**N 个粒子 × T 次代 × 单次评估成本――若 LLM 评估约为每次调用 $0.02，20 个粒子的 PSO 运行 50 次迭代约花费 $20― deve ser de acordo com o plano
- **探索与利用（Exploration vs exploitation）。**A redução da taxa de declínio da informação e a prática da OPS envolvem a ponderação; a redução da declínio da informação esquece-se, a redução da declínio da informação é a melhor das situações locais.
- **灾难性漂移（Catastrophic drift）。**Se adaptar à mudança de paisagem, dois tipos de algoritmos podem ser utilizados para controlar a estabilidade da melhor adaptação.

```figure
swarm-stigmergy
```

## 动手构建(Construir)

`code/main.py`实现:

- `LMPSO`O que é o resultado de um teste de temperatura em que a temperatura é elevada?
- `AMRO_S`Ação: ACO 风格路由──3 个智能体、4 种任务类型、信息素矩阵、100 个路由任务──印印随时间变化的(task_type → 智能体选择) Distribuição, demonstração de formação轨迹──
- Comparar: em um mesmo fluxo de missões, em relação a rotas de acondicionamento e rotas de acondicionamento, qualidade e atraso de medição.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- LMPSO: g_best 适应度在30次代中从随机水平升升至接近最佳
- AMRO-S: Informação de qualidade estável para cada classe de tarefas; ACO 路由的质量比随机路由高约30~40%,延迟也降低(重试更少) 

## 实际使用(Use It)

`outputs/skill-swarm-optimizer.md` ajudar para LLM / 智能体优化问题选择PSO、ACO、遗传算法或基于梯度的优化器──

## 交付上线(Navio Ele)

- **从小规模开始（Start small）。**10 20 粒子,20 50 次代──只有收曲线显示明确收益时才扩大──
- **逐次迭代记录信息素或 g_best（Log pheromones or g_best per iteration）。**Não há registros de tráfego, é muito difícil.
- **对更新施加质量门控（Quality-gate updates）。** especialmente ACO 路由: velocidade rápida mas resposta errada 智能体不得不累积信息素──
- **分布变化时重设衰减（Reset decay on distribution shift）。**评估 distribuição alterada, os antigos dados serão obsoletos; re-postos, ou temporariamente dobrará a taxa de decadência.
- **限制单次迭代成本（Cap the per-iteration cost）。**输出每次代成本指标──每次代花费$500、只提升0.5%的PSO 无法交付──

## 练习(Exercícios)

1. 运行 `code/main.py`, observar LMPSO 收──将群体大小设为5、10、20、50──, alcançar uma grande escala, depois de que o tempo de receita tende a chegar?
2. 实现灾难性漂移实验:在第30 次代后改变适应度函数──PSO 适应有多多快?重置 `p_best`- Não é?
3. Por AMRO-S  aumentar a qualidade do controle: apenas em avaliação de pontuação > 0,7                                                                                                                                                                                                                                                    
4. 阅读 LMPSO(arXiv:2504.09247)。将论文的速度即提示映射回你的数值速度──模拟丢失了什么,又保留了什么?
5. 阅读 AMRO-S(arXiv:2603.12933)。实现解的推理快速路径,异步更新信息素──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 粒子群优化（PSO） | “Particle Swarm Optimization” | Kennedy 与 Eberhart，1995。基于群体的无梯度优化器。 |
| 蚁群优化（ACO） | “Ant Colony Optimization” | Dorigo，1992。通过信息素轨迹优化路径或路由。 |
| LMPSO | “结合 LLM 生成的 PSO” | arXiv:2504.09247。速度是提示；LLM 产生候选。 |
| Model Swarms | “专家权重上的 PSO” | arXiv:2410.11163。在模型参数子空间执行无梯度更新。 |
| AMRO-S | “用于智能体路由的 ACO” | arXiv:2603.12933。任务类型 × 智能体上的信息素矩阵。 |
| p_best / g_best | “个体 / 全局最优” | 每个粒子及整个群体截至当前发现的最优解。 |
| 信息素（Pheromone） | “路由记忆” | 边上的强度，随时间衰减，依据质量沉积。 |
| 质量门控更新（Quality-gated update） | “只从良好运行中学习” | 以质量检查作为信息素沉积的条件。 |
| 灾难性漂移（Catastrophic drift） | “分布变化” | 适应度景观改变；旧 p_best 和信息素过时。 |

## 延伸阅读(Ler mais)

- [Kennedy 与 Eberhart：粒子群优化（Particle Swarm Optimization）](https://ieeexplore.ieee.org/document/488968):1995 anos PSO 论文──
- [Dorigo：蚁群优化（Ant Colony Optimization）](https://www.aco-metaheuristic.org/about.html):1992 anos ACO 基础。
- [LMPSO：语言模型粒子群优化（Language Model Particle Swarm Optimization）](https://arxiv.org/abs/2504.09247)• Mestrado em Direito e Direito Civil
- [Model Swarms：无梯度 LLM 专家优化（gradient-free LLM expert optimization）](https://arxiv.org/abs/2410.11163)O PSO no espaço
- [AMRO-S：蚁群多智能体路由（ant-colony multi-agent routing）](https://arxiv.org/abs/2603.12933)• Ação de informação por meio de um processo de informação de qualidade.
