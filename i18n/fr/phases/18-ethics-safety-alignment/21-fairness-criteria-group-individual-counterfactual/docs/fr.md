# 公平性标准:群体、个体与反事实(Critères d'équité  Groupe, individuel, contrefactuel)

> L'équité de groupe (en anglais: group equity) comprend la proportion moyenne de population, de chances et de conditions d'utilisation de la population, de la proportion moyenne de la population protégée. L'équité individuelle (en anglais: Individual Fairness, Work, etc.) exige que des individus similaires prennent des décisions similaires, et qu'ils répondent à des conditions de Lipschitz. L'équité contrefactuelle, Kusner, etc.) implique que, après des changements de propriétés sensibles aux facteurs, les résultats de décision de quelqu'un ne changent pas, et que les résultats théoriques de NeurIPS 2024 démontrent que l'équité contrefactuelle (CF) existe entre le taux de précision et le taux de pré-évaluation; mais il existe une méthode non liée qui permettra de satisfaire les exigences de la norme de pré-évaluation de la classe de l'échelle de l'échelle de la population, mais qui permettra de mieux répondre aux exigences de la loi de la mise en œuvre de l'échelle de la mise en œuvre de la mise en œuvre de données, de l'échelle de la mise en œuvre de la loi de la mise en œuvre de la loi de la mise en œuvre de la loi de la mise en œuvre de la loi de la mise en œuvre de la loi de la loi de la loi de 2040 et de la loi de 2024.

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, three-criteria comparison)
**Prerequisites:** 阶段 18 · 20（偏差（bias））、阶段 02（经典机器学习（classical ML））
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 陈述三组公平性标准, c'est-à-dire la proportion de la population, la proportion de la situation et les conditions d'utilisation, et illustre un résultat improbable.
- Utilisation de Dwork 等人 Lipschitz de 2012 décrit l'équité individuelle.
- Expliquer l'équité des faits et sa dépendance aux causes.
- Expliquer les faits et les raisons pour lesquelles il peut éviter d'intervenir dans les propriétés protégées.

## 问题(Le problème)

Le modèle peut être équitable pour le groupe mais pas pour l'individu; il peut également être satisfait de l'équité contre les faits mais pas pour le groupe. Le standard de choix est une décision politique, il n'y a pas de norme universelle la plus avantageuse.

## 核心概念 (Le concept)

### 群体公平性 (Equité de groupe)

- **人口统计均等（Demographic Parity）。**Pour tous les groupes, P  Y = 1  A = 1  A = a                                                                                                                                                                                                                                                     
- **均等化机会（Equalized Odds）。**P(Y=1\Y*=y, A=a) = P(Y=1\Y*=y, A=a')  Le taux réel de chaque groupe
- **条件使用准确率相等（Conditional Use Accuracy Equality）。**P\Y*=y\Y=y, A=a) = P\Y*=y\Y=y, A=a')

Il est possible que les résultats obtenus soient différents. Chouldechova, Kleinberg-Mullainathan-Raghavan, 2017 a noté que lorsque le taux de survenance de la base n'est pas différent, ces trois critères ne peuvent pas être satisfaits simultanément.

### 个体公平性 (Juice individuelle)

Dwork et d'autres ont proposé en 2012: pour une mesure de similitude spécifique à une tâche, d, s'il existe un certain nombre L de Lipschitz, que la décision soit prise par une carte de la tâche, alors c'est une décision équitable.

Ceci exige d'abord la définition d'un problème de politique, et non de statistique.

### Controverses et débats

Kusner et d'autres ont proposé en 2017: "Selon le modèle de conséquences de l'ensemble, si l'antifactueuse modifie les attributs sensibles de l'individu, la décision reste inchangée, alors la décision est juste contre l'antifactueuse".

Ceci nécessite des facteurs ayant pour effet de déterminer si la DAG est raisonnable ou non.

### CF et le taux de réaction (CFF vs. Accuracy Trade-Off)

Les résultats théoriques de NeurIPS 2024 montrent qu'il existe une interconnexion entre l'équité contre les faits et le taux de prédiction de précision. Une méthode sans rapport avec le modèle permet de convertir le prédicteur le plus optimal mais le plus inéquitable en un prédicteur de CF, et de contrôler le coût du taux de précision dans une certaine mesure.

### Retrouver les contrefaçons

Les lois relatives aux catégories de personnes protégées ne permettent pas d'intervenir sur les attributs protégés.

Le retour contre les faits sera défini par le retour: ne pas intervenir en prévision des attributs, mais plutôt demander quelles composantes des caractéristiques réelles de l'individu produiraient des résultats contre les faits.

### 哲学层面的协调 (Réconciliation philosophique)

Les articles de blog ICLR 2024 ont proposé, dans le cas d'une carte de facteurs déjà existants, de satisfaire certains indicateurs d'équité de groupe signifie satisfaire l'équité de facteurs opposés.

Ceci n'élimine pas la théorie de l'impossibilité: le taux de base de l'événement est différent, empêchant toujours tous les critères d'équité de groupe de se satisfaire simultanément. Mais il montre que les groupes semblent opposés entre les individus et les contrefacts, en partie parce qu'il n'y a pas de modèle explicite de conséquences.

### Dans la phase 18, où ça va ?

Le chapitre 20 de la discussion sur la mesure des différences, le chapitre 21 de la discussion sur l'équité, le chapitre 22 de la discussion sur la vie privée, le chapitre 23 de la discussion sur l'eau imprimée, les cours relatifs à la distribution, complétant le chapitre 7 de la section 11 du livre, ont été complétés par des articles relatifs à la fraude.

```figure
an-fairness-trilemma
```

## 动手使用(Utilisez-le)

`code/main.py` Construire un ensemble de données de jouets de catégorie 2 contenant des attributs sensibles et des taux de survenance différents sur la base de chaque groupe.  Observer comment les trois peuvent tirer des conclusions différentes sur les indicateurs simples de classification des taux de population et des conditions d'utilisation des taux de précision.  Réévaluer les coûts de ces deux indicateurs.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-fairness-criterion.md` une déclaration ou une politique d'équité, elle reconnaît les critères qu'elle prétend, juge le modèle peut-il répondre aux autres critères, et indique que la déclaration dépend de quel facteur DAG, dans des conditions qui sont différentes du taux d'incidence de base de la déclaration.

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Rapport sur les trois indicateurs de groupes de données par défaut, appliqués à la population moyenne, à nouveau rapportés résultats

2. Utilisation de l'indice d'équité individuelle sur les caractéristiques non sensibles L2  distance, réalisation de Dwork  et autres en 2012                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

3. 阅读 Kusner 等人 2017 论文──为简历评分构建一个包含两个特征的简单因果DAG,并指出它含有的反事实公平性条件──

4. Le rapport de l'année 2024 sur le retour aux faits et l'évasion des interventions protégées décrivant un scénario important de cette différence par rapport à la législation en vigueur

5. L'opinion coordonnée de l'ICLR 2024 affirme que l'équité collective et l'équité contre les faits sont des aspects différents de la même structure.`code/main.py`Les trois critères choisis sont les deux, qui expliquent quelles sont les hypothèses qui les rendront égales.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 人口统计均等（Demographic Parity） | “比率相等” | 各群体的 P(Y=1 | A=a) 相等 |
| 均等化机会（Equalized Odds） | “TPR/FPR 相等” | 各群体的真正率和假正率相等 |
| 条件使用准确率（Conditional Use Accuracy） | “PPV/NPV 相等” | 各群体的预测值相等 |
| 个体公平性（Individual Fairness） | “Lipschitz 条件” | 相似个体得到相似决策 |
| 反事实公平性（Counterfactual Fairness） | “因果改变不变性” | 反事实地改变属性后，决策不变 |
| 回溯反事实（Backtracking Counterfactual） | “通过实际特征解释” | 从结果向后推理反事实，而不是从属性向前推理 |
| 不可能性定理（Impossibility Theorem） | “三者冲突” | Chouldechova／KMR 2017：基础发生率不相等时，群体标准无法兼得 |

## 延伸阅读(Profondir la lecture)

- [Dwork 等 —《通过知情实现公平》（arXiv:1104.3913）](https://arxiv.org/abs/1104.3913) 个体公平性
- [Kusner、Loftus、Russell、Silva —《反事实公平性》（arXiv:1703.06856）](https://arxiv.org/abs/1703.06856) Contrarité de fait
- [Chouldechova —《存在差别影响时的公平预测》（arXiv:1703.00056）](https://arxiv.org/abs/1703.00056) Impossible
- [回溯反事实（arXiv:2401.13935）](https://arxiv.org/abs/2401.13935) 处理受保护属性干预的新范式
