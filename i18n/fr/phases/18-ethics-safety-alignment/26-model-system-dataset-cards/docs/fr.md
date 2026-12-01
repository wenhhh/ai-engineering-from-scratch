# 模型卡、系统卡与数据集卡(Modèle, système et cartes de jeu de données)

> Les trois types de format de documentation constituent un système de transparence AI. Les cartes de modèle, Mitchell, etc., 2019 sont équivalentes à des étiquettes nutritionnelles du modèle, contenant des données d'entraînement, des analyses quantitatives et des analyses éthiques et des observations; les cartes de modèle de la face de l'Hugging ne représentent que 0,3% des observations éthiques de l'ensemble de données. Les fiches de données pour les ensembles de données, février, février, 2018, CACM) prennent en charge des éléments électroniques, contiennent des flux, composition, collecte, marquage, distribution et entretien des informations. Les cartes de données, les blocs de données et les blocs de données, Pushkarna, etc., 2022) utilisent des modèles de données détaillés, à savoir des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, etc. Les données sont utilisées comme des données de lecture à caractères uniques, des différents types de données. Les données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, etc. Les données, etc. Les données, etc. Les données, sont disponibles en ligne de manière transparente, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, des données, etc.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, model-card + datasheet + system-card generator)
**Prerequisites:** 阶段 18 · 18（安全框架（safety frameworks））、阶段 18 · 24（监管（regulatory））
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Il a été créé en 1998 pour la création de la carte de modèle originale de Mitchell et autres, ainsi que pour le tableau de données de Gebru et autres en 2018.
- Il est également possible de décrire les caractéristiques de la carte de données.
- Il s'agit d'une approche de la gestion des données et des données.
- 陈述三项 20242025年发展: génération automatique, preuve de vérification et rapport sur la durabilité

## 问题(Le problème)

Le cadre de surveillance (article 24) et la politique de sécurité des laboratoires (article 18) exigent la fourniture de documents. Le format de documents passe du modèle à la carte du modèle, du développement à la carte des données, du réaménagement à la carte du système à la carte du système. Ils traitent séparément des différentes étendues de transparence.

## 核心概念 (Le concept)

### 模型卡(Model Cards,Mitchell et ainsi de suite, 2019)

Les parties suivantes:
- Le modèle détaillé.
- 预期用途。
- Facteurs, à savoir évaluer les caractéristiques de la population ou les facteurs environnementaux liés à la population.
- Indications
- évaluer les données ∙
- - Je suis en train de faire des exercices.
- L'analyse de la quantité, selon les facteurs liés à la composition.
- Il y a une autre question.
- Attention à la mise en œuvre des mesures de sécurité et de sécurité.

采用问题:Oreamuno 等人 a constaté que seulement 0,3% des résultats de l'audit de 2023 sur Hugging Face 模型卡 ont été enregistrés en termes de critères éthiques.

### Numéro de données pour les ensembles de données, février et autres, 2018)

Il détient des spécifications de composants électroniques, y compris les parties suivantes:
- 动机,即为什么创建这个数据集──
- 组成,即其中包含什么──
- 收集流程, savoir comment rassembler des données.
- - Je suis un peu dégoûté.
- Utilisation, y compris utilisation prévue, utilisation interdite et risque.
- Je suis désolé.
- Je suis en train de vous dire:

论文于 2021年发表在CACM──数据集说明书是上游文档;模型卡依赖说明书的准确性──

### Les cartes de données, Pushkarna etc, Google, 2022)

Il utilise des détails de couche modulaires, avec trois niveaux d'observation:
- **远观层（Telescopic）。**面向非专家的高层概述──
- **中观层（Periscopic）。**面向机器学习实践者中层总览──
- **微观层（Microscopic）。**面向审计员详细特征级文档──

Son cadre de bordure signifie: différents lecteurs tirent différentes informations du même document.

### 系统卡(Cartes du système)

La portée est de bout en bout de système d'IA, comprenant les modèles, les outils de sécurité et la mise en œuvre.
- Capacité de sécurité
- 提示词注入 protection♦
- Les données de l'enquête
- L'accord avec la déclaration des valeurs humaines
- - Je suis en train de vous parler.

相关工作包括 Sidhpurwala 2024 年及 Meta 的系统级透明度研究──信任蓝图(arXiv:2509.20394) 将系统卡形式化,作为模型卡在部署层的补充──

### Développement de l'année 20242025

- **CardGen（Liu 等，2024）。** À travers le modèle de génération automatique de carte de LLM; dans le cadre de la normalisation de Mitchell 2019, l'objectivité du rapport est supérieure à celle de nombreuses cartes écrites par l'homme.
- **下载量相关性（Download Correlation，Liang 等，2024）。**Les taux de téléchargement de HF ont augmenté de 29%, ce qui montre que la pression d'adoption est également issue du marché et non seulement de la réglementation.
- **Laminator（Duddu 等，2024）。**通过硬件可信执行环境 (TEE) ou signes de cryptographie fournir une preuve de validation, de sorte que le modèle de carte puisse porter des preuves de déclaration, et non pas simplement une déclaration elle-même.
- **可持续性（Sustainability，Jouneaux 等，2025 年 7 月）。**∆ augmenter le carbone, l'eau et la consommation d'énergie en calcul, et apparaître des normes ISO 
- **监管卡片（Regulatory Cards）。**L'UE Loi sur l'intelligence artificielle (§ 24)GPAI  Pratique du code de transparence

### Dans la phase 18, où ça va ?

Article 2425  cours discussion surveillance et CVE 层, article 26 课讨论文档层. 第 27 课讨论训练数据管理,这是数据集说明书的上游.

```figure
an-card-scopes
```

## 动手使用(Utilisez-le)

`code/main.py`Pour la mise en place de jouets, les modèles minimaux de cartes, les manuels de données et les cartes de système sont générés.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-card-audit.md` une carte de modèle, un ensemble de données ou un système, elle comporte les chapitres de l'audit, la question de savoir si la valeur numérique est divisée et si des preuves vérifiables existent.

## 练习(Les exercices)

1. 运行  référencement`code/main.py` vérifier les cartes produites, indiquer leur faible contenu, indiquer que leur contenu ne fait que partie du contenu, et indiquer les preuves qu'elles peuvent être remplies.

2. Pour une analyse quantitative de deux groupes de population (§ 20).

3. 阅读 Oreamuno 等人 2023 étude sur le taux d'adoption de 0,3% ⋅ pour les normes de modèle proposent une modification structurelle, afin d'améliorer le taux d'adoption de la partie du calcul éthique ⋅

4. Laminator(Duddu et autres,2024) utilise TEE  fournir des preuves de validation―construire un modèle portant les résultats de l'évaluation 密码学证明的模型卡字段,并说明验证者的角色──

5. Pour un projet ou une hypothèse de déploiement de rédaction de carte système, faites attention à la carte système et non au modèle.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 模型卡（Model Card） | “Mitchell 卡片” | Mitchell 等人 2019 年提出的机器学习模型标准文档 |
| 数据集说明书（Datasheet） | “Gebru 说明书” | Gebru 等人 2018 年提出的数据集标准文档 |
| 数据卡（Data Card） | “Pushkarna 卡片” | Google 2022 年提出的模块化分层数据文档 |
| 系统卡（System Card） | “部署卡片” | 包含安全工具栈的端到端 AI 系统文档 |
| 边界对象（Boundary Object） | “不同读者，同一文档” | 数据卡的框架：同一文档服务多种受众 |
| 可验证证明（Verifiable Attestation） | “Laminator 证明” | 附在文档声明上的密码学或 TEE 证明 |
| 可持续性字段（Sustainability Field） | “碳／水足迹” | 2025 年开始出现的环境核算字段 |

## 延伸阅读(Profondir la lecture)

- [Mitchell 等 —《用于模型报告的模型卡》（arXiv:1810.03993，FAT* 2019）](https://arxiv.org/abs/1810.03993) 经典模型卡
- [Gebru 等 —《数据集说明书》（CACM 2021，arXiv:1803.09010）](https://arxiv.org/abs/1803.09010) Statistiques
- [Pushkarna 等 — 数据卡（Google，2022）](https://arxiv.org/abs/2204.01075) Équelles sont les données
- [Sidhpurwala 等 —《信任蓝图》（arXiv:2509.20394）](https://arxiv.org/abs/2509.20394) 系统卡的形式化
