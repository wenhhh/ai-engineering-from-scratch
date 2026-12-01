# Autoprofit et critique: 代改进输出

> L'équipe de recherche de l'Université de Toronto (EAC) a été créée en 2023, et elle a été créée en 2023, en 2023, en 2023, en 2023, en 2023, en 2023, en 2023, en 2023, en 2026, les différents cadres sont utilisés pour évaluer les processus d'optimisation.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 03（Reflexion）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Il est également important de comprendre pourquoi les données historiques sont importantes pour les changements.
- 解释Critic 的关键认识:没有外部依据时,LLM 的自我验证不可靠──
- Utilisation de la bibliothèque de normes pour réaliser un cycle d'auto-réfinition avec des enregistrements historiques et des vérificateurs externes sélectibles.
- Le modèle de développement de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des performances de l'optimisation des opérations de l'optimisation de l'optimisation de l'optimisation de l'optimisation de l'optimisation des utilisateur.

## 问题(Le problème)

智能体生成一个接近正确的答案――可能某行代码存在语法错误,可能摘要太长,也可能计划错过边界情况――你希望智能体批评自己的输出,然后修改它――

L'auto-réfiguraison montre que le modèle unique n'a pas besoin de formation de données ou de RL, il peut le faire. Mais il y a un problème: LLM ne sait pas bien faire de l'auto-réfiguraison de faits.

Ces deux articles définissent ensemble la pratique partagée de l'amélioration de la génération 2026: générer, tester, utiliser autant que possible des tests externes, améliorer, arrêter en passant par les testateurs.

## 概念(Le concept)

### L'équipe de la société de l'éducation et de la formation a été créée en 2003 par le gouvernement de la République de Moldova.

Un LLM, trois rôles:

```
generate(task)            -> output_0
feedback(task, output_0)  -> critique_0
refine(task, output_0, critique_0, history) -> output_1
feedback(task, output_1)  -> critique_1
refine(task, output_1, critique_1, history) -> output_2
...
反馈为 "no issues"（没有问题）或预算耗尽时停止。
```

Je suis en train de faire une petite histoire.`refine`能看到全部历史,即所有前前输出和批评意见,因此不会重复错误──论文做消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消灭历史记录后,质明显下降: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消融实验: 消化: 消化: 消化: 消化: 消化: 消化: 消化: 消化: 消化: 消化: 消化: 消化: 消化: 消化: 消化:

Résultat principal: en mathématiques, code, abréviation de la première lettre, dialogue, etc. sur 7 tâches, la moyenne absolue est augmentée à 20 points de pourcentage, le modèle de test comprend GPT-4;.

### C'est un peu comme ça que je suis en train de faire.

Le point faible de l'auto-réfibration est le fait que les phénomènes de l'auto-réfibration sont souvent très convaincants.`feedback(task, output)`替换为 `verify(task, output, tools)`, parmi lesquels `tools`Les éléments suivants:

- Utilisé dans le moteur de recherche de la réalité.
- Utilisé pour expliquer correctement le code.
- Utilisé dans le calcul.
-  des vérificateurs spécialisés dans le domaine, tels que les unités de test, les types d'inspecteurs et les codes de contrôle (Linter) 

Les tests sont générés en fonction des résultats des évaluations structurées, les améliorations sont réécrites en fonction de ces évaluations.

Conclusion principale:CRIQUE sur les tâches de réalités est supérieur à l'auto-réfinition, car la critique a des bases externes.

### 停止条件 (condition de l'arrêt)

两种常见形式:

1. **验证器通过（Verifier passes）。**Les tests externes sont réussies.
2. **没有反馈（No feedback issued）。**Le coût est inférieur, mais non fiable; il doit être adapté au maximum de générations.

La pratique standard de 2026 est de mettre en place deux méthodes de test: 验证器通过 OR 模型认为没问题 AND iterations >= 2 OR iterations >= max_iterations 时停止──

### 评估器-优化器(Evaluator-Optimizer,Anthropic,2024)

Anthropic dans un article de décembre 2024, le classera comme l'un des cinq modes de travail. Il contient deux rôles:

- 评估器(Evaluateur): pour la production de la réaction et la production de la réaction.
- 优化器(Optimizer): selon les critiques

循环 jusqu'à ce que l'évaluateur détermine le passage. Ceci est l'Anthropic Expression Auto-Réfinition/CRITIC.

### SDK 输出防护机制(Rèles de sortie)

Le modèle de protection est fourni par le SDK OpenAI Agents, un système de protection qui est utilisé par les testateurs pour la sortie finale de l'intelligence.`OutputGuardrailTripwireTriggered`, la sortie est rejetée, le corps intelligent peut être réessayer.

### Les pièges de 2026.

- **盲目认可循环（Rubber-stamp loop）。**Un modèle avec le même modèle de suggestion est utilisé pour générer et critiquer, recevoir jusqu'à ce que je pense que c'est pas mal.
- **过度改进（Over-refinement）。**Chaque amélioration augmente le retard et la consommation de mots. Le budget est de 1 à 3 tours, puis est mis à niveau pour l'évaluation artificielle.
- **在简单任务上使用 CRITIC。** lorsque le test est effectué par un testateur externe, le test critique est automatiquement effectué par un testateur externe; ne pas payer de coûts de retard pour le testateur en place.

```figure
self-refine
```

## 动手实现(Cachez-le)

`code/main.py`Dans les tâches de jouets, il est possible de réaliser l'auto-réfinition et la CRITIC: selon le thème généré une liste de symboles de projet courte.

组件 comme suit:

- `generate`: scénario générateur
- `feedback`:LLM 式自我批评──
- `verify_external`:Critic 式有依据的验证器──
- `refine`Selon les historiques, il y a eu une récente rédaction de la même histoire.
- 停止条件: le testateur passe, ou atteint au plus 4 fois 代。

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

Comparer l'auto-réfiguraison et la mise en œuvre de la critique.

## 实际应用(Utilisez-le)

L'analyse de l'analyse de l'anthropologie est utilisée pour s'adapter à la description de Claude. Le mécanisme de protection de sortie de l'OpenAI Agents SDK a une forme critique, car le mécanisme de protection peut être utilisé comme un outil.

## 交付成果(Envoyez-le)

`outputs/skill-refine-loop.md`En fonction de la forme de tâche, de la disponibilité du testateur et du cycle d'évaluation des budgets, de la mise en place de l'optimisateur, de la mise en œuvre des conseils de l'optimisateur, ainsi que de la stratégie de mise en place de l'optimisateur.

## 练习(Les exercices)

1. Êtes-vous en mesure de faire une analyse de la situation ?
2. Le cycle de test est-il réel ? C'est la réalité de la plupart des techniques de protection de 2026 .
3. 实现生成器和批评器使用不同模型的变体:大模型生成,小模型批评──¿Est-ce que c'est mieux que d'utiliser le même modèle?
4. 阅读Critique 第 3 节(arXiv:2305.11738 v4) ❖说出三类验证工具,并分别举例──
5. Pour OpenAI Agents SDK `output_guardrails`映射到Critic's verifier role──SDK 哪些地方做错了,哪些地方做对了?

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Self-Refine | “会修正自己的 LLM” | 单模型中的生成 -> 反馈 -> 改进循环，带历史记录 |
| CRITIC | “以工具为依据的验证” | 用外部验证器替代反馈，如搜索、代码、计算器、测试 |
| 评估器-优化器（Evaluator-Optimizer） | “Anthropic 工作流模式” | 两个角色：评估器评分、优化器修改，循环到收敛 |
| 输出防护机制（Output guardrail） | “事后检查” | 智能体产生输出后运行的 OpenAI Agents SDK 验证器 |
| 验证步骤（Verify step） | “批评阶段” | 关键决策在于使用外部依据还是自我评分 |
| 改进历史（Refine history） | “模型已经尝试过什么” | 将先前输出和批评意见前置到改进提示词；去掉后质量会崩塌 |
| 盲目认可循环（Rubber-stamp loop） | “自我赞同故障” | 同提示词批评只返回“看起来不错”，用结构不同的提示词修复 |
| 停止条件（Stop condition） | “收敛测试” | 验证器通过 OR 没有反馈 AND 迭代上限，绝不只用单一条件 |

## 延伸阅读(Profondir la lecture)

- [Madaan 等人，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651)Le thème de la rédaction de l'article
- [Gou 等人，CRITIC（arXiv:2305.11738）](https://arxiv.org/abs/2305.11738): en tant qu'outil de vérification
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents): évaluateur-optimisateur mode de travail
- [OpenAI Agents SDK 文档（Docs）](https://openai.github.io/openai-agents-python/):将输出防护机制用作 CRITIC 式验证器──: Le système de protection est utilisé pour la détection de la maladie.
