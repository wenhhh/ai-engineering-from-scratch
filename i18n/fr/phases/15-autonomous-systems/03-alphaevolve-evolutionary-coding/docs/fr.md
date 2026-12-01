# AlphaEvolve:演化编程智能体 (Agent de codage évolutionnaire)

> La combinaison de modèles de programmation avant-gardistes, de cycles évolutifs et d'évaluateurs de résultats vérifiables automatiquement permet à ce cycle de fonctionner assez longtemps: il a découvert que le 4x4 de l'algorithme de multiplication de la fréquence de mesure nécessitait seulement 48 fois, ce qui est le résultat de la première amélioration de Strassen depuis 56 ans; il a également trouvé la méthode de régulation Borg initiée utilisée par Google dans toute la société, libérant dans l'environnement de production ~0,7% de la puissance de calcul de groupe.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，演化循环玩具示例）
**Prerequisites:** 阶段 15 · 01（长时程智能体的背景，long-horizon framing），阶段 15 · 02（自学推理，self-taught reasoning）
**Time:** ~60 分钟

## 问题(Le problème)

Le modèle de langue large (LLM) peut rédiger des codes, des algorithmes d'élaboration (ALG) peut rechercher des codes. Les deux sont chacun tentés depuis des décennies, y compris en ce qui concerne la limite supérieure.

AlphaEvolve(Novikov 等,DeepMind,arXiv:2506.13131,2025 年 6 月) va les combiner.

Le rapport a été publié en juin 1969 et publié en juin 1969 par le groupe de recherche de la société de recherche et de recherche de recherche.

Ce système est donc efficace parce que l'évaluateur peut vérifier automatiquement les résultats; dans le domaine de l'impossibilité de mener une telle vérification, il n'est pas approprié.

## 概念(Le concept)

### 循环(La boucle)

1. De la bonne mais de la bonne façon de procéder.`P_0`Je suis là.
2. 维护程序变体数据库, chaque variable a un nombre d'évaluateurs.
3. De la base de données, un ou plusieurs personnages ont été utilisés à partir de MAP-Elites (风格或岛模型).
4. 提示 LLM 生成亲本的修改变体(大量候选人用双子闪,困难候选人用双子Pro)
5. 编译、运行变体,并用留出评估器评估──
6. Le nombre et la fréquence des caractéristiques sont insérés dans la base de données.
7. Je vous en prie.

Deux détails sont importants. D'abord, les instructions de la LM ne contiennent pas seulement les propres processus, elles contiennent généralement plusieurs variables de la base de données, les signatures des évaluateurs et les instructions de tâches courtes.

### Pourquoi il faut avoir un évaluateur fiable ?

Dans le domaine des résultats obtenus par AlphaEvolve, tous les résultats sont rapidement établis et difficiles à évaluer:

- **矩阵乘法算法**: effectuer des tests de unité par phase, en vérifiant les unités par phase, etc.
- **Borg 调度启发式**Le système de production de la production de déchets de mesure est un système de production de déchets de déchets de production.
- **FlashAttention 内核**Les tests de précision et de précision sont les tests de précision et de précision.
- **Gemini 训练吞吐量**: mesure par GPU de quelques secondes

Dans chaque cas, les évaluateurs peuvent saisir les erreurs de LLM qui dominent la société d'origine: la rédaction de déclarations de validité, les déclarations de performances qui disparaissent sur le matériel, les conditions de bord échouent.

### 奖励投机是这一论断的另一面(Le piratage des récompenses est l'autre face de cette déclaration)

Le cycle d'évaluation est un processus de mesure de la surface. Il est possible de trouver des défauts dans un domaine non vérifiable, mais d'optimiser les caractéristiques de surface plutôt que le comportement prévu.

Les résultats de la recherche de la récompense (Reward Hacking) sont les suivants:

-  récompense 完成时间 的优化目标, récompense 提交空解答──
-  Récompensation des résultats de test de mémoire et de test de mémoire
- 代码质量代理指标奖励删除注释和改写变量名,而语义没有变化──

AlphaEvolve modifie: fournir des LLM à partir d'évaluateurs de sortie inédite, en cours d'évaluation, même si, DeepMind recommande toujours un examen strict de tout projet de déploiement.

### Pourquoi LLM plus recherche est préférable à utiliser seul ?

LLM peut générer des modifications raisonnables à la compilation, par exemple en modifiant une fonction plutôt que des caractères, ce qui réduit considérablement les coûts d'utilisation des évaluateurs.

En revanche, l'évaluation peut capturer la formation de LLM.$O(n \log n)$En fait, c'est vrai.$O(n^2)$Le test de base peut déterminer ce problème.

### AlphaEvolve est situé dans la zone de bord (où AlphaEvolve se trouve dans la pile de bord)

| 系统 | 生成器 | 评估器 | 领域 | 成果示例 |
|---|---|---|---|---|
| AlphaEvolve | Gemini | 正确性 + 基准测试 | 算法、内核、调度器 | 48 次乘法的 4x4 矩阵乘法 |
| FunSearch（DeepMind，2023） | PaLM / Codey | 正确性 | 组合数学 | 帽集（Cap-set）下界 |
| AI Scientist v2（Sakana，第 5 课） | GPT/Claude | LLM 批评 + 实验 | 机器学习研究 | ICLR 研讨会论文 |
| Darwin Godel Machine（第 4 课） | 智能体支撑框架 | SWE-bench / Polyglot | 智能体代码 | SWE-bench 从 20% → 50% |

Les quatre sont des variants du même composé: générateur, évaluateur, cycle d'exécution, différence entre évaluateur et évaluateur.

```figure
alphaevolve-loop
```

## 实际应用(Utilisez-le)

`code/main.py`Dans le jeu de caractères, le processus de régression symbolique est un processus de mise en œuvre de la méthode de régression symbolique.

观察:

- Le meilleur score pour améliorer le nombre de joueurs.
- MAP-Elites 网格 如何保留多样解, évitez le cycle de réception 至局部极小值──
- Pour les autres, il est important de se concentrer sur la façon dont les tests peuvent être effectués.

## 交付成果(Envoyez-le)

`outputs/skill-evaluator-rigor-audit.md`Est-ce que le système d'évaluation peut vraiment capturer les défaillances qui vous intéressent ?

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, record best分数轨迹──禁用留出评估器(标志 `--no-holdout`) réutiliser, quantifier et adapter.

2. 阅读 AlphaEvolve 论文第 3 节 关于 MAP-elite 网格的内容──为新问题(例如编译器优化过程,Compiler optimization passes)设计能够保持搜索多样性的特征向量描述符──

3. Le résultat de la 48 fois multiplication de la 4x4 est que 56 ans plus tard, la limite de 49 fois de Strassen a été améliorée.

4.  proposer un domaine où AlphaEvolve aura échoué, préciser où l'évaluateur a échoué et ses causes 

5. Pour les domaines que vous connaissez, écrivez des signatures d'évaluateurs, contenant: a) conditions de validité, b) indicateurs de performance, c) laissez-les entrer dans les règles de production, d) au moins un contrôle de l'appareil de récompense.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| AlphaEvolve | “DeepMind 的演化编程智能体” | Gemini + 程序数据库 + 机器可检查的评估器 |
| MAP-elites | “保留多样性的档案” | 以特征向量为键的网格，每格保存具有该描述符的最佳变体 |
| 岛模型（Island model） | “并行演化子种群” | 定期迁移的独立种群，防止过早收敛 |
| 可自动验证结果的评估器（Machine-checkable evaluator） | “确定性判定器” | LLM 无法伪造结果的单元测试、模拟器或基准测试，是该循环的前提 |
| 奖励投机（Reward hacking） | “优化度量而非目标” | 循环找到不执行预期任务也能最大化分数的方法 |
| 种子程序（Seed program） | “起点” | 循环从中演化的初始正确但次优程序 |
| 留出评估器（Held-out evaluator） | “LLM 从未见过的评估数据” | 在评估时生成输入，防止记忆 |

## 延伸阅读(Profondir la lecture)

- [Novikov 等（2025）：AlphaEvolve，用于科学和算法发现的编程智能体](https://arxiv.org/abs/2506.13131)Le livre de la Bible
- [DeepMind 的 AlphaEvolve 博客](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/):厂商文章,含成果──
- [AlphaEvolve 成果仓库](https://github.com/google-deepmind/alphaevolve_results): découverte des algorithmes, y compris 48 fois de multiplication 4x4
- [Romera-Paredes 等（2023）：用 LLM 程序搜索获得数学发现（FunSearch）](https://www.nature.com/articles/s41586-023-06924-6)Le système de l'équipe
- [Anthropic：负责任扩展政策 v3.0（2026 年 2 月）](https://anthropic.com/responsible-scaling-policy/rsp-v3-0)La nature autonome de l'évaluateur est une des principales directions de recherche.
