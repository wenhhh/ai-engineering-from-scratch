# 思维树与 LATS:审慎搜索(Arbre des pensées et LATS: recherche délibérée)

> 单条思维链(Chain-of-thought,CoT)轨迹没有回溯空间──思维树(Tree of Thoughts,ToT,Yao 等人,2023) Turn the thought into a tree,并对每个节点进行自我评估──LATS(Zhou 等人,2024) 通过蒙特卡洛树搜索(Monte Carlo Tree Search,MCTS)统一 ToT、React and Reflection──24点游戏的准确率从Ct的4% 升至ToT的74%,LATS atteint 92.7% de la réussite du cours de l'Evalue humaine@1──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 03（Reflexion）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Pour les résultats de recherche, le point de vue est de réfléchir, le côté est de se développer, le point de vue est de voir comment le projet se développe.
- Utilisation des critères de réalisation avec l'évaluation de soi
- 扩展为玩具 LATS MCTS 循环, contenant la sélection, l'expansion, la simulation et la réaction à la propagation.
- 判断何时值得承受搜索带来的词元倍增,如24点游戏、代码生成;何时单条轨迹就够用,如简单问答──

## 问题(Le problème)

Si la première étape est erronée, chaque étape ultérieure est basée sur une erreur. Dans un jeu de 24 points, avec quatre chiffres et + − × ÷ calculé 24, le taux d'exactitude de GPT-4 CoT est de seulement 4%.

La raison est de proposer plusieurs candidats, d'évaluer des candidats, de choisir des candidats qui ont de l'espoir et de retrouver la capacité de rencontrer des morts.

## 概念(Le concept)

### C'est un peu comme ça.

Chaque élément est un intermédiaire de chaque étape, c'est-à-dire un élément de pensée. Chaque élément peut être étendu à K 个子思考.

```
                     (根节点（root）: "find 24 from 4 6 4 1")
                    /               |            \
           ("6 - 4 = 2")    ("4 + 1 = 5")    ("4 * 6 = 24")  <- 评分（Score）: HIGH
              /   \              |                  |
          ...    ...          ...                finish
```

L'autoévaluation est un élément clé du thème.`sure / likely / impossible`Classe`1..10`Les résultats de la sélection des candidats ont été positifs, et le taux de réussite de la sélection des candidats a été nettement supérieur à celui du CoT, GPT-4 passant de 4% à 74%.

### LATS(Zhou 等人,ICML 2024)

LATS dans le cadre du MCTS 统一 ToT、ReAct 和 Reflexion。LLM joue trois rôles:

- **策略（Policy）**: proposer la prochaine étape de l'action de candidature, adopter ReAct 风格──
- **价值函数（Value function）**Pour une partie de l'évaluation, utilisez le style de l'auto-évaluation.
- **自我反思器（Self-reflector）**Il est également utilisé pour la réflexion et la réflexion.

环境反, c'est-à-dire les résultats d'observation, seront mélangés dans la fonction de valeur, permettant à la recherche de se baser sur des résultats de vrais outils, et non seulement sur des idées de modèle.

### MCTS 最简说明(MCTS, au minimum)

Chaque génération a quatre étapes:

1. **选择（Select）**Le niveau de confiance est supérieur à celui des arbres, du point de racine au point de feuille.
2. **扩展（Expand）**: par la stratégie de génération de K 个子节点。
3. **模拟（Simulate）**Le point de départ est le suivant:
4. **反向传播（Backpropagate）**Le nombre de visites et l'estimation de la valeur sont mises à jour.

La formule UCT:`Q(s, a) + c * sqrt(ln N(s) / N(s, a))` la première est l'exploitation, la seconde est l'exploration.`c`Il y a une autre.

### 成本现实(La réalité du coût)

搜索使词元使用量激增──24点游戏上 ToT 使用 CoT 的 1001000 倍词元,LATS 也类似──

- 已证明单条轨迹不够的任务,如24点游戏、复杂代码──
- La validité est une tâche plus importante que le temps réel.
-  des tâches de fonction de valeur peu coûteuse et fiable, telles que le code de test de unités  des objectifs précis de la mathématique

Si la tâche ne donne qu'une seule réponse correcte et que le bruit de l'évaluateur est grand, la recherche rend souvent la situation pire: elle trouve une réponse erronée qui donne un score très élevé.

### 2026 année de position

La plupart des entreprises produisent des appareils intelligents qui ne fonctionnent pas dans des LATS, mais qui fonctionnent en combinaison avec des outils de réaction.

- Tester comme un code intelligent de fonction de valeur, similaire à HumanEval.
- 探索多条查询路径的深度研究智能体──
- LangGraph 子图中 hautement dépendant du flux de travail de la planification.

AlphaEvolve (n° 11) est un exemple extrême de 2025: recherche évolutionnaire de code, utilisation d'un appareil à contrôler, amélioration de la capacité de fonctionnement, amélioration de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de répartition de répartition.

```figure
tree-of-thoughts
```

## 动手实现(Cachez-le)

`code/main.py`实现:

- Dans la simplification, le choix des opérations de calcul est effectué sur une petite tâche de fonctionnement de la BFS.
- Dans le même travail, il est utilisé un cycle de LATS MCTS, qui comprend la sélection, l'expansion, la simulation, la propagation et l'utilisation de la sélection UCT.
- La valeur de la fonction est la valeur de la fonction qui est obtenue en combinant les notes de symbole et les fractions d'auto-évaluation.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示 ToT 如何使用BFS为每个节点扩展三个候选人,并与LATS 通过MCTS 收到最佳模拟轨迹的过程对比──两者都会印字元数──

## 实际应用(Utilisez-le)

LangGraph 以子图模式提供 ToT 式探索;LangChain 团队 2024 年 5 月关于LATS 的博客是参考教程──LlamaIndex 提供 `TreeOfThoughts`智能体── pour la plupart des 2026 productions de smart body, ce modèle est établi `if task_complexity > threshold: use_search()`门禁后;参见第 05 课的评估器-优化器(Evaluator-optimiser)

## 交付成果(Envoyez-le)

`outputs/skill-search-policy.md`En fonction de la nature des tâches, du budget et de la fiabilité des évaluateurs, on peut choisir entre ReAct, ToT, LATS et recherche d'amélioration en ligne.

## 练习(Les exercices)

1. Les différents types de jouets sont:
2. Le MCTS peut-il encore trouver le meilleur niveau de bruit ?
3. 实现束搜索 TOT, chaque niveau de conservation de k 个节点,并与BFS比较──词元预算紧张时哪个更好?
4. Le nombre de trajets de l'Eval humain: atteindre le rapport du thèse pass@1 需要多少次模拟?
5. 阅读 LATS 论文关于LATS 何时帮助比小的讨论──写一段决策规则,将任务形态映射到搜索策略──

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 思维树（Tree of Thoughts） | “分支式 CoT” | Yao 等人提出，由带自我评估的思考节点构成的树 |
| LATS | “面向 LLM 的 MCTS” | Zhou 等人提出，在 MCTS 下统一 ToT + ReAct + Reflexion |
| 树置信上界（UCT） | “置信上界” | 平衡利用（Q）与探索（ln N / n）的选择公式 |
| 价值函数（Value function） | “这个状态有多好” | 提示词诱导的 LLM 评分或环境奖励，用于反向传播 |
| 策略（Policy） | “行动提议器” | ReAct 式生成器，输出下一步候选思考或行动 |
| 模拟轨迹（Rollout） | “模拟的轨迹” | 使用策略从节点走到叶节点，再用价值函数评分 |
| 反向传播（Backpropagate） | “更新祖先节点” | 将叶节点奖励沿路径向上传递，更新访问次数与 Q |
| 搜索成本（Search cost） | “词元激增” | 24 点游戏中为 CoT 的 100-1000 倍，采用之前先做预算 |

## 延伸阅读(Profondir la lecture)

- [Yao 等人，思维树（Tree of Thoughts，arXiv:2305.10601）](https://arxiv.org/abs/2305.10601)Le thème de la rédaction de l'article
- [Zhou 等人，LATS（arXiv:2310.04406）](https://arxiv.org/abs/2310.04406)Le résultat de la réflexion
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview): pour la recherche de la façon de voir
- [AlphaEvolve（arXiv:2506.13131）](https://arxiv.org/abs/2506.13131): utilisation de l'évaluation des processus de recherche évolutive
