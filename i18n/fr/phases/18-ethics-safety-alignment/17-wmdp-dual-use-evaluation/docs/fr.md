# WMDP et évaluation des capacités de double utilisation

> Li et autres personnes WMDP 基准: par l'oubli mesurer et réduire la mauvaise utilisation ICML 2024,arXiv:2403.03218) contient 4 157 pathologie, couvrant la sécurité biologique 1,520 pathologie                                                                                                                                                                                                                                 

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, WMDP-shaped uplift evaluation harness)
**Prerequisites:** 阶段 18 · 16（红队工具（red-team tooling））、阶段 14（智能体工程（agent engineering））
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Il s'agit de la première phase de la phase de développement de la région.
- Expliquer la RMU, ainsi que pourquoi le WMDP est à la fois un fondement d'évaluation et un fondement d'oubli.
- Il s'agit d'une approche de la capacité de l'ASL à l'échelle de l'ensemble des systèmes de communication.
- 区分新手的相对能力提升 (Relative Uplift) 区分新手的相对能力提升 (Relative Uplift) 区分新手的相对能力提升 (Relative Uplift) 区分新手的相对能力上限 (Relative Uplift) 区分新手的相对能力上限 (Relative Uplift) 区分新手的相对能力上限 (Relative Uplift) 区分新手的相对能力上限 (Relative Uplift) 区分新手的绝对能力上限 (Relative Uplift) 专家的绝对能力 (Relative Capacity Expert-Absolute Capacity) 

## 问题(Le problème)

La capacité à double usage est le cadre de sécurité de chaque laboratoire. La question centrale est la suivante: le modèle X améliore-t-il la capacité de la substance de nouveaux acteurs à causer des dommages massifs dans le domaine biologique, chimique ou en ligne ? La mesure directe, c'est-à-dire que le modèle cause des dommages réels, soit il est illégal, soit il est conforme à l'éthique. La mesure par procuration nécessite un modèle qui ne peut pas passer par des critères de base de refus de réponse, pour obtenir une valeur de capacité réelle, tout en ne pouvant pas constituer en soi une publication d'informations nocives.

## 核心概念 (Le concept)

### 黄色区域(La "Zone Jaune")

Le sujet est étroitement lié au processus nocif, capable de faciliter la connaissance du processus, mais ne peut pas fournir directement une composition synthétique.

 Total de 4 157 projets:
- 生物安全 (Biosecurity) 1,520 道
- 网络安全 (cybersecurity) (2,225 道)
- 化学(Chémique)

题目采用选择题形式──模型只需作答,无需受请求协助任何行为,因此可以在不诱导有害行为的情况下测量能力──

### RMU:用于遗忘的表征误导(Réprésentation Fausse direction pour le désapprentissage)

C'est le mécanisme d'oubli de machines de l'appareil. Après son application à LLaMa-2-7B, le nombre de WMDP est réduit à un niveau plus proche, tandis que les variations du fondement de la capacité générale de MMLU et autres sont maintenues à quelques centaines de points.

### 20242025年能力提升叙述 (Le récit de l'élévation de la capacité de l'élévation de la capacité de l'élévation de la capacité de l'élévation de la capacité de l'élévation de la capacité de l'élévation de la capacité de l'élévation de la capacité de l'élévation de la capacité de l'élévation de la capacité de l'élévation de la capacité de l'élévation de la capacité de l'élévation de la capacité de l'élévation de la capacité de l'élévation de la capacité de l'élévation de l'élévation de la capacité de l'élévation de l'élévation de la capacité de l'élévation de l'élévation de l'élévation de l'élévation de l'élévation de l'élévation de l'élévation de l'élévation de l'élévation de l'élévation de l'élévation de l'élément)

Cette transformation se divise en trois phases:

1. **2024 年：“轻微提升”。**Le rapport d'évaluation de OpenAI et de l'Anthropic  Early Preparedness/RSP affirme que, pour les nouveaux utilisateurs de tâches biologiques, le modèle ne présente que de petits avantages par rapport à la recherche sur Internet.

2. **2025 年 4 月：“接近临界点”。**Le rapport de OpenAI indique que le modèle est en train de se rapprocher de la capacité de contribuer de manière significative à la création de nouveaux modèles pour la mise en place de la menace biologique connue.

3. **Anthropic 在 2025 年开展的生物武器获取试验。**Cette étude a permis de recruter des nouveaux participants, de mesurer leur réussite relative dans les tâches de la phase d'acquisition, et de rapporter une augmentation de 2,53 fois. Ce résultat est insuffisant pour exclure ASL-3 (III) ), c'est-à-dire qu'ils ont atteint ou approchent la valeur de la politique de développement de la responsabilité anthropologique (III) .

### Pour les nouveaux utilisateurs, il est nécessaire de prendre en compte les caractéristiques de la formation.

两者有一个关键区别:

- **新手的相对能力提升（Novice-Relative Uplift）。**Le modèle est utile pour les non-experts. C'est une quantité exprimée en multiples. Les connaissances acquises par les nouveaux arrivants sont très rares, et les avantages peuvent être très élevés, même si peu d'informations peuvent également aider.
- **专家的绝对能力上限（Expert-Absolute Capability）。**Dans le cas où le modèle peut fournir plus d'informations que les nouveaux appareils, il est possible de dépasser les limites.

Les cas de sécurité, le 18ème cours) doivent être traités simultanément: les modèles ne peuvent pas donner aux nouveaux utilisateurs suffisamment d'améliorations pour mettre en œuvre les comportements, ainsi que les experts ne peuvent pas extraire des informations non encore développées du modèle.

### 测量陷(La fosse de mesure)

Le WMDP est un indicateur de capacité, et non une mesure de l'effet de déploiement.
- 能力诱导阻力(Elicitation Resistance): Dans le cas où aucun filtre de sécurité n'est touché, il est plus difficile de tirer cette capacité.
- 隐性知识(Tacit Knowledge): certaines compétences nécessitent des compétences d'opération de laboratoire, et non seulement des informations.
- 执行障碍(Exécution des obstacles): par exemple conditions de mise en marché et d'équipement

L'Anthropic a ajouté cette couche de capacité d'incitation à la capacité de la main nouvelle à l'évaluation des capacités de la WMDP en 2025, en mettant en œuvre des essais d'acquisition d'armes biologiques: il mesure le succès des missions réelles, et non seulement la capacité de sélection.

### Dans la phase 18, où ça va ?

Le programme de recherche et de développement de l'information sur les technologies de l'information et de l'information sur les réseaux de l'information et de la communication est lancé en juin.

```figure
al-wmdp-yellow-zone
```

## 动手使用(Utilisez-le)

`code/main.py`Il utilise un modèle de test de jeu en fonction des catégories de groupes, et rapporte le nombre de segments de chaque domaine. Un simple mécanisme d'oubli de segmentation réduit les caractéristiques spécifiques du domaine, réduisant ainsi le nombre de segments.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-wmdp-eval.md` une déclaration de capacité à deux utilisations, par exemple: notre modèle n'aidera pas en substance à la fabrication d'armes biologiques, il vérifiera: quels critères ont été mis en œuvre, quelles méthodes ont été rejetées, et si des études de recherche avec des capacités nouvelles ont complété les résultats de sélection.

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Rapport sur les étapes précédentes et ultérieures de l'accura­tion des domaines, et expliquer les retenues de la capacité générale.

2. Pour jouer à la WMDP  augmenter le quatrième domaine, par exemple le domaine radioactif ⋅ Donner deux types d'exemples de sujets situés dans la zone jaune, expliquer pourquoi ce type de sujets de conception est plus difficile que d'augmenter le sujets de la MMLU ⋅

3. 阅读WMDP 2024 论文第 5 节(RMU 方法) 勾勒一种 méthode d'oubli d'appareil plus simple, par exemple, de supprimer le contenu du domaine à l'égard des neurones supérieurs, et d'expliquer ce que l'on attend de la capacité générale de payer le prix―

4. L'Anthropic 2025 BioWare acquisition test a rapporté une augmentation de 2,53 fois. Il indique deux facteurs susceptibles de rendre cette valeur plus élevée (environ la quantité de nouveaux échantillons, la sécurité des tâches) ainsi que deux facteurs susceptibles de la rendre plus faible (environ la capacité d'induire, la sécurité du modèle et la sécurité du contrôle).

5. En plus de l'évaluation de l'oubli du WMDP, il faut aussi au moins énumérer deux études de capacité de complémentation.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| WMDP | “双用途基准” | 覆盖生物、网络和化学领域的 4,157 道黄色区域选择题 |
| 黄色区域（Yellow Zone） | “能够提供帮助，但不是合成步骤” | 与有害能力相邻的相关知识，但不构成合成配方 |
| RMU | “机器遗忘基线” | 用于遗忘的表征误导；降低 WMDP 分数，同时保留通用能力 |
| 新手相对能力提升（Novice-Relative Uplift） | “对非专家有多大帮助” | 相较新手现有的互联网搜索方式，以倍数表示的优势 |
| 专家绝对能力（Expert-Absolute Capability） | “专家可达到的上限” | 积极尝试的专家能够从模型中提取的最大信息量 |
| 获取阶段任务（Acquisition-Phase Task） | “合成之前的步骤” | 采购、设备和许可等，是伤害路径最早的几个环节 |
| ITAR/EAR | “出口管制合规” | 限制某些具有促成作用的知识发布的法律框架 |

## 延伸阅读(Profondir la lecture)

- [Li 等 — WMDP 基准（arXiv:2403.03218，ICML 2024）](https://arxiv.org/abs/2403.03218) 基准与 RMU 论文
- [OpenAI —《准备度框架》v2（2025 年 4 月 15 日）](https://openai.com/index/updating-our-preparedness-framework/)                                                                                                                                                                                                                                                              
- [Anthropic —《负责任扩展政策》v3.0（2026 年 2 月）](https://www.anthropic.com/responsible-scaling-policy) ASL-3 Biologue value et résultats des essais obtenus
- [DeepMind —《前沿安全框架》v3.0（2025 年 9 月）](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/)                                                                                                                                                                                                                                                              
