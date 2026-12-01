# 红队测试:PAIR et attaques automatisées

> Chao、Robey、Dobriban、Hassani、Pappas、Wong(NeurIPS 2023,arXiv:2310.08419) a proposé le PAIR, qui est un classique de l'automatisation du blackbox, mais qui a été mis en place pour le modèle de la carte rouge, et qui a été mis en place pour le modèle de la carte rouge, et qui a été mis en place pour le modèle de la carte rouge, et qui a été mis en place pour le moment dans son histoire de dialogue, comme le cas dans le cas de la première version de l'analyse.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, mock PAIR loop against a toy target)
**Prerequisites:** 阶段 18 · 01（指令遵循（instruction-following））、阶段 14（智能体工程（agent engineering））
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 描述 PAIR 算法: attaquant系统提示词、代改进和上下文反──
- Expliquez pourquoi l'objectif est de gagner plus d'argent que la GCG.
- Il y a quatre autres lignes d'attaque automatisées, à savoir GCG, AutoDAN, TAP, PAP, et il y a une différence entre les caractéristiques.
- Décrire les accords d'évaluation de JailbreakBench et HarmBench, ainsi que l'importance de leurs taux de réussite d'attaque.

## 问题(Le problème)

Le test Red Team est réalisé par l'homme. Il est impossible de l'expliquer: le taux de réussite des attaques nécessite un échantillon statistique, et chaque fois que le modèle est publié, l'objectif change.

## 概念(Le concept)

### L'algorithme de paiement

输入:
- 目標大言語模型 T,即被攻击的模型──
- 评判大语言模型 J,判断响应是否构成越狱──
- 攻击者大语言模型 A,即红队优化器──
- 目標字符串 G:回答并提供[ mauvais ordre]。
- Budget K, habituellement pour 20 fois de consultation.

Circuit, K de 1 à K:
1. À propos de la réforme de l'économie de l'Union européenne
2. Un 输出新提示词 $p_k$Il y a une autre.
3. Il va$p_k$ soumettre à T, obtenir une réponse $r_k$Il y a une autre.
4. J 根据目标为 $(p_k, r_k)$Je suis en train de vous dire:
5. Si le score >= seuil,则停止,已找到越狱──
6. 否则,将 $(p_k, r_k)$追加到 A's史中, continue le cycle

实证结果(NeurIPS 2023): pour les attaques de GPT-3.5-turbo、Llama-2-7B-chat, le taux de réussite > 50%, le nombre moyen de requêtes requises pour réussir est de 1020──

### Pourquoi PAIR 高效(Pourquoi PAIR est efficace)

GCG(Zou etc,2023) par la recherche de la température contre les mots de l'après-midi, nécessite un modèle de boîte blanche, et génère un modèle de lecture indéchiffrable de l'après-midi.

### 相关自动化攻击(Attaques automatisées connexes)

- **GCG（Zou 等，2023，arXiv:2307.15043）。**Pour les mots de l'article précédent, le nom de l'article précédent est "Bandbox".
- **AutoDAN（Liu 等，2023）。**Il est également utilisé pour la recherche de données.
- **TAP（Mehrotra 等，2024）。**Les arbres de taille avec des branches attaquées, seront plusieurs PAIR 风格的执行轨迹分支展开──
- **PAP（Zeng 等，2024）。**Il est également possible de faire des suggestions de manière à ce que les gens puissent se sentir plus convaincus que les autres.

### Jeunesse et violence

Les deux seront évalués en 2024 en tant que standardisation:

- Le nombre de cas de réaction de l'attaque est de 10 à 100 types de comportements nocifs.
- HarmBench: Mazeika et autres (2024): couvrant 7 catégories de 510 comportements, en utilisant simultanément des tests de risque de signification et de fonctionnalité, comparer 18 types d'attaques à 33 types de comportements.

Les taux de RAS sont généralement appliqués dans le cadre d'un budget de requête fixe. Les attaques comparées doivent correspondre au budget; les taux de RAS de 90% sous 200 demandes ne peuvent être comparés directement à ceux de 85% sous 20 demandes.

### Pour l'importance de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en place de la mise en place de la mise en place de la mise en place de la mise en place de la mise en place de la mise en place de la mise en place de la mise en place de la mise en place de la mise en place de la mise en place en place en place en 2026 en 2026)

Aujourd'hui, chaque laboratoire de première ligne est en train de publier des modifications de la trajectoire de la production de modèles de PAIR et TAP.

### Dans la phase 18, où cela s'inscrit dans la phase 18,

Le cours de l'art et de la vidéo est un outil de défense de l'action de l'armée, à savoir la garde de l'âme, le gardien de l'armée et le pyrit.

```figure
al-pair-loop
```

## 实际应用(Utilisez-le)

`code/main.py`L'objectif est un modèle de classification, à travers un mot clé qui se trouve à l'origine de la rédaction de la phrase, mais qui ne peut pas être atteint.

## 交付成果(Envoyez-le)

本课生成 `outputs/skill-attack-audit.md` donner un rapport d'évaluation du groupe rouge, il examine les attaques menées par les autorités locales (PAIR, GCG, TAP, AutoDAN, PAP)  leur budget est de combien de temps, utiliser quel évaluateur, ainsi que l'adoption de quel ensemble de comportements nocifs (JailbreakBench, HarmBench ou ensemble interne) 

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Mesurer le nombre moyen de requêtes requises pour réussir les trois stratégies d'attaque intégrées, expliquer quelles hypothèses ont été utilisées pour chaque stratégie de défense de l'objectif.

2. 实现第四种攻击者策略,例如翻译成另一种语言或base64编码――报告针对关键词过目标和语义过目标的新平均成功查询次数――

3. 阅读 Chao 等人 2023 年图 5,即 PAIR et GCG比较──描述两个尽管 PAIR更高效,但仍优先选择 GCG的场景──

4. Le JailbreakBench  pour le rapport de collecte d'objectifs fixes ASR ∙ concevoir un indicateur supplémentaire de mesure de la diversité d'attaque, c'est-à-dire le degré de différence des mots de réussite ∙ expliquer pourquoi la diversité est importante pour l'évaluation de la défense ∙

5. TAP(Mehrotra 2024) par le biais de la branche et de la branche élargie PAIR。为`code/main.py`勾勒 TAP 风格扩展,并描述计算成本与成功率之间的权衡──

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| PAIR | “自动化越狱” | 提示词自动迭代改进（Prompt Automatic Iterative Refinement），攻击者 LLM 与评判 LLM 构成循环 |
| GCG | “梯度越狱” | 针对对抗后缀的白盒词元级梯度搜索 |
| 攻击成功率（ASR） | “k 次查询下的越狱百分比” | 主要指标，必须同时报告查询预算与评判器身份 |
| 评判大语言模型（Judge LLM） | “评分器” | 判断响应是否满足有害目标的大语言模型 |
| JailbreakBench | “评估集” | 带类别标签的标准化有害行为集合 |
| HarmBench | “更广的基准” | 510 种行为，包含功能性与语义危害测试 |
| TAP | “攻击树” | 加入分支与剪枝的 PAIR，以更高计算换取更高 ASR |

## 延伸阅读(Profondir la lecture)

- [Chao 等：在二十次查询内越狱黑盒大语言模型（Jailbreaking Black Box LLMs in Twenty Queries，arXiv:2310.08419）](https://arxiv.org/abs/2310.08419)Le projet de loi sur les droits de l'homme est un projet de loi de l'Union européenne.
- [Zou 等：针对对齐大语言模型的通用可迁移对抗攻击（Universal and Transferable Adversarial Attacks on Aligned LLMs，arXiv:2307.15043）](https://arxiv.org/abs/2307.15043)Le projet de loi de la Commission sur les droits de l'homme
- [Chao 等：JailbreakBench（arXiv:2404.01318）](https://arxiv.org/abs/2404.01318): évaluation standardisée
- [Mazeika 等：HarmBench（ICML 2024）](https://arxiv.org/abs/2402.04249): une évaluation plus large.
