# 面向 LLM 的群体优化(Swarm Optimisation pour les LLM,PSO、ACO)

> Le retour à la maîtrise de la loi.**LMPSO**(arXiv:2504.09247) utilise le PSO, pour indiquer la vitesse de chaque particule comme indiqué, par LLM 生成下一个候选人; il est adapté à la production de séquences structurées ([[expression mathématique]], procédé) ]]**Model Swarms**(arXiv:2410.11163) sera obtenu par chaque LLM 专家 en utilisant seulement 200 exemples, sur 9 ensembles de données par rapport à 12 bases de données.**平均 13.3% 的提升**Il y a une autre.**SwarmPrompt**(ICAART 2025) Mélange de l'OPPS et de l'algorithme de grêle**AMRO-S**(arXiv:2603.12933) détenir un mécanisme spécialisé en matière de formation professionnelle de l'ACO, pour le MLL de plusieurs entreprises intelligentes, obtenir**4.7 倍加速**、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、     、 、   、                                                                                                                                                                      

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 09 并行群体网络（Parallel Swarm Networks）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）
**Time:** ~75 分钟

## 问题(Problem)

Votre suggestion a obtenu un score de 62% dans l'évaluation des tâches, vous souhaitez l'améliorer. La pratique la plus simple est la modulation manuelle sans degré, mais son élargissement est très faible.

L'optimisation classique, comprenant les OPS et les ACO dans le domaine de la recherche continue, est conçue pour ce type de situation: sans gradient, basé sur le groupe, avec un coût d'évaluation faible.

Le même modèle s'applique également aux systèmes intelligents dans les systèmes multi-intelligents.

## 概念(Concept)

### Le Conseil européen a adopté une directive sur les droits de l'homme en 1995 et a adopté une directive sur les droits de l'homme en 1995.

粒子群优化(Particle Swarm Optimisation):连续搜索空间中的粒子群──每个粒子具有位置 `x_i`et la vitesse `v_i`Pour chaque génération:

```
v_i <- w * v_i + c1 * r1 * (p_best_i - x_i) + c2 * r2 * (g_best - x_i)
x_i <- x_i + v_i
评估 fitness(x_i)
若有改善，更新 p_best_i
若为全局最优，更新 g_best
```

Parmi eux,`p_best`C'est la plus belle des particules.`g_best`C'est le meilleur de ce groupe,`w, c1, c2`La différence entre la connotation et le pouvoir social,`r1, r2`C'est une chose.

### L'OPS: LMPSO (PSO sur les résultats de la LLM)

arXiv:2504.09247 Va mettre en place une PSO adaptée à la production structurée de l'émission de la LM. La vitesse d'une telle augmentation est la même que la vitesse d'une telle augmentation.

Les conditions suivantes sont bonnes:
- 输出具有结构(可解析、可评估)
- 适应度 (l'équilibre) 可自动计算 (l'équilibre) 运行测试、算术求值)
- Les particules sont plus petites que les particules de la masse, et les particules sont plus petites que les particules de la masse.

Lorsque l'adaptation nécessite une inspection artificielle, l'effet est mauvais, car les coûts de chaque génération deviennent difficiles à supporter.

### Des essaims modèles

Le résultat du rapport: chaque génération utilise seulement 200 exemples, obtenant une augmentation moyenne de 13,3% par rapport aux 12 lignes de base dans 9 ensembles de données.

关键洞见是:LLM 专家模型在共享参数流形 (POSO) 中本就彼此接近.

### ACO reconsidérant l'ACO, Dorigo, 1992)

群优化(Ant Colony Optimisation): 遍历图, chaque chemin a un tracé d'information── de la probabilité de déplacement en fonction de la force de l'information 加权──完成任务的按解质量比例沉积信息素──信息素随时间衰减──

### AMRO-S: pour le routage des agents)

ArXiv:2603.12933 ACO sera utilisé pour plusieurs routes intelligentes. Chaque type de tâche est un but, chaque corps intelligent est un chemin à choisir.

- **可解释的路由证据（Interpretable routing evidence）。**La force de l'information est un signal lisible par l'homme.
- **质量门控异步更新（Quality-gated asynchronous update）。** seulement après avoir passé l'examen de qualité, la mise à jour de l'information sera considérée et apprise.
- Dans le cadre de la réalisation de la stratégie**4.7 倍加速**Il y a une autre.

Le contrôle de la qualité est important: sans elle, la vitesse rapide mais la réponse erronée des êtres intelligents accumulent également des informations, ce qui fait que le système est bloqué sur de mauvais routes.

### 何时将 PSO / ACO 用于 LLM(Quand utiliser PSO / ACO pour LLM)

**以下情况使用 PSO：**
- 搜索空间连续,或能映射为连续参数(提示嵌入、LoRA 权重、数值生成参数)
- 适应度计算成本低且可自动完成──
- Il y a aussi des gens qui ont des problèmes avec la musique.

**以下情况使用 ACO：**
- 问题涉及路由或路径选择──
- 决策随时间强化 ()                                                                                                                                                                                                                                                          
- 需要可解释的路由决策证据──

**以下情况两者都不要使用：**
- La révision de la législation sur les droits de l'homme est un facteur important pour la révision de la législation sur les droits de l'homme.
- 搜索空间 无法覆盖的形式呈现离散组合结构 (en anglais seulement)
- Les décisions prises en temps réel sont très retards.

### Pourquoi l'inspiration bio gagne toujours ?

La méthode de formation à la gradience nécessite des signaux et des conseils.

PSO et ACO n'ont besoin que d'un évaluateur (évaluateur) fonctionnelle.

### 实际限制 (limites pratiques)

- **群体预算（Population budget）。**N 个粒子 × T 次代 × 单次评估成本――若 LLM 评估约为每次调用 $0.02，20 个粒子的 PSO 运行 50 次迭代约花费 $20 ◊ devrait être prévu
- **探索与利用（Exploration vs exploitation）。**Le taux de déclin des informations et l'habitude de l'OPS sont liés au poids; le déclin des informations est rapidement oublié, le déclin des informations est lentement en phase précoce.
- **灾难性漂移（Catastrophic drift）。**Si l'adaptation au changement de la situation (la nouvelle distribution des données) est possible, deux types d'algorithmes peuvent être utilisés pour contrôler la stabilité de la meilleure adaptation.

```figure
swarm-stigmergy
```

## 动手构建(Cachez-le)

`code/main.py`实现:

- `LMPSO`Le nombre de particules de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément
- `AMRO_S`:ACO 风格路由──3 个智能体、4 种任务类型、信息素矩阵、100 个路由任务──打印随时间变化的(task_type → 智能体选择) répartition, démonstration de la formation de trajectoires──
- Comparaison: par rapport à des routes aléatoires et des routes ACO sur le même flux de tâches, la qualité et le retard de mesure.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- LMPSO:g_best 适应度在30次代中 de niveau de l'éventuel à celui de la meilleure.
- AMRO-S: le taux de la qualité de l'information est stable à la qualité de chaque classe de tâches; la qualité du chemin de l'ACO est de 30 à 40% plus élevée que celle du chemin de l'accueil, et la latence est également plus faible.

## 实际使用(Use It)

`outputs/skill-swarm-optimizer.md` aider à choisir des systèmes d'optimisation de l'esprit ou des algorithmes génétiques ou des systèmes d'optimisation basés sur la échelle 

## 交付上线(Viaillez le faire)

- **从小规模开始（Start small）。**10 20 粒子,20 50 代―― seulement la courbe de réception montre clairement le bénéfice et l'échelle de réception est de plus en plus grande――
- **逐次迭代记录信息素或 g_best（Log pheromones or g_best per iteration）。**Il n'y a pas de tracé, il est difficile de trouver un bon moyen de faire des efforts.
- **对更新施加质量门控（Quality-gate updates）。**En particulier, le système d'information doit accumuler des informations.
- **分布变化时重设衰减（Reset decay on distribution shift）。** évaluer la répartition après changement, les informations vieilles seront périmées; les réinstaller, ou temporairement doubler le taux de déclin.
- **限制单次迭代成本（Cap the per-iteration cost）。**输出每次代成本指标──每次代花费$500──只有提升0.5% de PSO 无法交付──

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, observe LMPSO 收──将群体大小设为5、10、20、50──, après avoir atteint une grande échelle, les gains du temps de réception tendent à s'accroître ?
2. 实现灾难性漂移实验: dans la première 30 fois代后改变适应度函数──PSO 适应有多多快?重置 `p_best`Est-ce que ça a été utile ?
3. Pour AMRO-S augmenter la qualité des informations contrôlées: comment les informations reçues ont-elles changé par rapport à la version sans contrôle ?
4. L'article est publié en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne en ligne
5. 阅读 AMRO-S(arXiv:2603.12933)。实现解的推理快速路径,异步更新信息素──

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Kennedy 与 Eberhart：粒子群优化（Particle Swarm Optimization）](https://ieeexplore.ieee.org/document/488968)Le projet de loi de la Commission européenne sur les droits de l'homme
- [Dorigo：蚁群优化（Ant Colony Optimization）](https://www.aco-metaheuristic.org/about.html)Le projet de loi sur les droits de l'homme
- [LMPSO：语言模型粒子群优化（Language Model Particle Swarm Optimization）](https://arxiv.org/abs/2504.09247)Le projet de loi de l'Union européenne sur les droits de l'homme est en cours de réalisation.
- [Model Swarms：无梯度 LLM 专家优化（gradient-free LLM expert optimization）](https://arxiv.org/abs/2410.11163)Le modèle de l'espace
- [AMRO-S：蚁群多智能体路由（ant-colony multi-agent routing）](https://arxiv.org/abs/2603.12933)Le système de communication est un système de communication de données.
