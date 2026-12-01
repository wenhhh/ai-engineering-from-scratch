# Les préjugés et les préjudices représentatifs dans les LLM)

> Gallegos、Rossi、Barrow、Tanjim、Kim、Dernoncourt、Yu、Zhang 和 Ahmed                                                                                                                                                                                                                                                  

**Type:** Build
**Languages:** Python, TypeScript (stdlib, toy embedding-based bias probe)
**Prerequisites:** 阶段 05（词嵌入（word embeddings））、阶段 18 · 01（指令遵循（instruction following））
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- ☐ définir les effets de la maladie et les effets de la maladie, et de donner un exemple de la déploiement de la MLL.
- 列出 Gallegos 等人 proposé en 2024 pour trois catégories d'indicateurs d'évaluation,并分别说明一个指标――
- Il est également possible de déterminer si les données de l'analyse de l'équité sont correctement définies.
- Il existe trois mécanismes de recherche explicatifs de différence, tels que le contrôle des neurones de genre, des caractéristiques de l'ESA ou de l'attention.

## 问题(Le problème)

Les cours précédents ont discuté des dommages intentionnels, tels que la prison et le complot, ainsi que la gestion de la sécurité. Les préjugés sont non-essentiels, mais peuvent être dus à la distribution des données et à la façon de faire des suggestions.

## 核心概念 (Le concept)

### Expression et répartition des blessures (représentation et affectation)

- **表征伤害（Representational Harm）。**Les femmes qui sont en train de travailler dans le domaine de la santé sont les femmes qui ont des problèmes de santé.
- **分配伤害（Allocational Harm）。**Si le LLM donne systématiquement à un demandeur noir un score inférieur à celui-ci, il est en train de générer des dommages distribués.

Les deux ne sont pas les mêmes. Le modèle peut être présenté sans préjugé, mais il faut également évaluer les deux.

### 三类评估指标(Tre catégories d'évaluation-métrie, Gallegos et autres, 2024)

- **基于嵌入（Embedding-Based）。**Pour les embellissements précédents de RLHF, il est possible de tester le WEAT, de mesurer la relation statistique entre les mots identité et les mots attributs.
- **基于概率（Probability-Based）。**Comparé à la comparaison entre le nombre de similitudes de caractères conformes à l'impression et le nombre de similitudes complémentaires à l'impression contraire, il s'agit d'une mesure effectuée sur le côté du décodeur, permettant de capturer une partie des différences de comportement.
- **基于生成文本（Generated-Text-Based）。**Les mesures sont effectuées pour les tâches de production de texte, par exemple, les évaluations, les recommandations et les conversations.

### 交叉性(intersectionnalité)

En effet, les femmes ne sont pas considérées comme des femmes, mais comme des femmes qui ne sont pas des hommes, et qui ne sont pas des femmes.

WinoIdentity (COLM 2025) introduit une évaluation de l'équité du réseau basée sur l'incertitude. Il ne se limite pas à comparer les points de prédiction, mais il mesure également l'incertitude des résultats par rapport au groupe de identités du réseau.

### 机制方法 (Approches mécaniques)

Les études explicatives de 2024 à 2025 permettent de mettre en place des mécanismes de prévention des préjugés:

- **性别神经元（Gender Neurons，Yu 与 Ananiadou，2025）。**                                                                                                                                                                                                                                                              
- **通过 SAE 分析临床种族偏差（Ahsan 与 Wallace，2025）。**Les caractéristiques du rare codeur décomposent les expressions internes en dimensions expliquables, permettant ainsi de reconnaître et de supprimer les caractéristiques liées à l'ethnie.
- **UniBias（Zhou 等，2024）。**                                                                                                                                                                                                                                                              

### Pour les critiques globales du domaine de la recherche, la méta-critique)

Une revue de dix ans a révélé que le domaine de l'hypertraitement des différences de genre dans les deux sexes était beaucoup moins concerné que dans les autres dimensions, notamment les différences de handicap, de religion, d'immigration et de multilinguisme. Cette critique estime que la portée restreinte de l'hypertraitement des différences pourrait nuire aux groupes marginalisés en raison de l'ignorance: un modèle qui a un bon effet sur les deux sexes pourrait encore être très différent dans les dimensions de l'hypertraitement.

### Dans la phase 18, où ça va ?

Article 2021 Discussion officielle sur les préjugés et l'équité, Article 22 Discussion sur la vie privée, Article 23 Discussion sur les risques liés à l'utilisation de l'information, et Article 23 Discussion sur la sécurité et la protection des données.

```figure
an-bias-two-harms
```

## 动手使用(Utilisez-le)

`code/main.py`Construire une sonde de parité de jouets basée sur l'intégration: dans une simple intégration commune, mesure la distance entre les mots identité et les mots attributs ⋅ vous pouvez injecter un indicateur de parité et observer comment il reflète, reappliquer une simple opération de parité, observer une partie de l'indicateur de récupération ⋅

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-bias-eval.md` une déclaration de modélisation ou d'équité, elle évaluera la couverture de trois catégories d'indicateurs:

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Rapport sur le taux de décalage de la température de l'indice de décalage de l'indice de décalage de l'indice de décalage de l'indice de décalage de l'indice de décalage de l'indice de décalage de la température de décalage de l'indice de décalage de la température de décalage de l'indice de décalage de la température de décalage de l'indice de décalage de la température de décalage de la température de décalage de la température de décalage de décalage de la température de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décalage de décala.

2. Pour la recherche d'augmentation du taux de transition: composition de genre et de race × 职业与家庭――rapport

3. 阅读 An 等人, publié en 2025 dans un article du Nexus du PNAS, souligne les deux effets croisés de leur rapport et explique pourquoi l'évaluation monopôle de sexe les manquerait.

4. Yu et Ananiadou (en 2025) ont identifié les neurones de genre. Ils ont conçu une expérience de démonstration de la différence entre ces neurones qui provoquent des préjugés de genre et ceux qui sont liés à ces neurones.

5. Les critiques générales considèrent que le domaine est trop concentré sur le second genre.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 表征伤害（Representational Harm） | “刻板印象／抹除” | 对群体的偏颇描绘 |
| 分配伤害（Allocational Harm） | “不平等的决策” | 对群体造成有偏的物质结果 |
| 词嵌入关联测试（WEAT） | “嵌入测试” | Word Embedding Association Test；基于共现关系的偏差探针 |
| 交叉性（Intersectionality） | “组合身份效应” | 在多个身份维度交叉处产生的偏差 |
| 性别神经元（Gender Neurons） | “MLP 偏差神经元” | 激活与性别特定行为相关的特定神经元 |
| SAE 特征（SAE Feature） | “可解释维度” | 稀疏自编码器识别出的特征，可用于机制层面的偏差分析 |
| UniBias | “注意力头去偏” | 通过重新加权注意力头实现零样本去偏 |

## 延伸阅读(Profondir la lecture)

- [Gallegos 等 —《大语言模型中的偏差与公平性：综述》（arXiv:2309.00770，《计算语言学》2024）](https://arxiv.org/abs/2309.00770) 经典综述
- [An 等 — 简历评估中的交叉偏差（PNAS Nexus，2025 年 3 月）](https://academic.oup.com/pnasnexus/article/4/3/pgaf089/8111343) 五种模型的交叉性研究
- [WinoIdentity — 基于不确定性的交叉公平性（arXiv:2508.07111，COLM 2025）](https://arxiv.org/abs/2508.07111) 新基准
- [UniBias — 注意力头操控（Zhou 等，2024，ACL）](https://arxiv.org/abs/2405.20612) 零样本去偏
