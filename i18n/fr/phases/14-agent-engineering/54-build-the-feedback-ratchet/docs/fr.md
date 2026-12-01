# 构建有责任归属与退役机制的反棘轮 (Construire un ratchet de rétroaction avec propriété et retraite)

> 交付关闭一次建设循环,也开启学习循环―― les preuves doivent changer le système, sinon elles deviendront responsables de la distinction.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 46、53 课
**Time:** 约 75 分钟

## Objectifs d'apprentissage)

- Transformer le comportement des utilisateurs et la correction des accidents en actions de personnes responsables.
- Pour chaque signal, il faut passer à la liste ci-dessus, évaluer, mettre en œuvre une politique ou un processus de révision.
-  déterminer la priorité des problèmes de réapparition en fonction de leur gravité et de leur fréquence.
- 给每项控制设定退役条件──
- 结结证、权衡与责任归属主体清晰传达一个交付决策──

## 反就是基础设施(La rétroaction est l'infrastructure)

Œuvre même si elle a recueilli des enregistrements de suivi, des résultats d'évaluation, des journaux de soutien au travail et aux accidents, elle n'a peut-être pas tiré aucune expérience de celui-ci.

Les cycles suivants:

1. 观察具体信号;
2. Leur relation avec l'effet, la liaison ou l'hypothèse;
3. - trouver la couche de système capable de traiter le plus rapidement possible le problème;
4.  créer des changements de bordure;
5. 验证复发可能性降低;
6. 复查该控制是否应保留──

## 路由到责任层(Route vers la couche propriétaire)

| 信号 | 归宿 |
|---|---|
| 假阳性、回归、错误结果 | 评估或测试 |
| 缺少上下文、重复工作、过时事实 | 上下文来源或检索路由 |
| 不安全动作或权限缺口 | 政策或权限边界 |
| 超时、重试风暴、依赖不可用 | 运行时控制 |
| 新产品需求或未解权衡 | 已界定的待办项 |

Dans les cas où le succès est impossible, ne répétez pas la phrase.

```mermaid
flowchart LR
  S[信号] --> O[成效或约束]
  O --> R[根因]
  R --> D[责任层]
  D --> C[持久控制]
  C --> V[验证]
  V --> N[下一次运行]
  N --> S
```

## 责任归属是控制的一部分 (la propriété fait partie du contrôle)

Chaque opération de rotation nécessite:

- Un responsable;
- ), en fonction des priorités des conséquences et des répercussions;
- à modifier le produit;
- 证明变更的验证;
- 复查或到期窗口;
- 退役条件。

Si personne n'est responsable, il ne reste plus qu'à passer par un enregistrement d'observation.

## 退役过时控制(Période de retraite des contrôles stables)

Les politiques peuvent devenir contradictoires et coûteuses.

- 架构或工作流变化;
- Les directives de niveau inférieur sont remplacées par celles de niveau supérieur;
- La défaillance de la protection sociale n'est pas apparue dans la fenêtre de sélection;
-  contrôler le nombre de fois où des travaux légaux sont bloqués par des mesures plus nombreuses que celles de prévention des blessures 

Il faut aussi des preuves. Ne regarde pas seulement comme si tu avais le contrôle.

## 连接构建与编程智能体反(Connect Build et coding-agent rétroaction)

Comme une roue de service.

-  les certificats de produits sont transformés en cadres de travail  hypothèses  coupes ou plans de mesure
- 编程智能体纠正变化测试、上下文、范围、自动化或交接──
- Les accidents peuvent changer simultanément les frontières des produits et des systèmes intelligents.

Ainsi, la définition de la structure n'est pas la phase de code avant la fin, mais la continuité de chaque changement accepté.

## 动手实现(Cachez-le)

 expérimentation sur les signaux, création de personnes responsables des actions de randonnée, classement des priorités,并写入 `outputs/feedback-backlog.json`Il y a une autre.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

添加运行时超时信号, confirmer qu'il est en route jusqu'à la mise en route, plutôt que de faire des réservations générales.

## 实践实验: être confronté à un problème après avoir subi un revers

Choisissez un flux de travail parmi votre projet, faites-le passer par une décision, une petite expérience et une évaluation, et vous enregistrerez les preuves.[职业交付证据模板](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/54-build-the-feedback-ratchet/outputs/career-delivery-evidence.md)Dans le centre.

Python  expérimentation ne produit que des exemples d'actions, il ne observe pas les utilisateurs réels, ne mesure pas les résultats de la mise en œuvre, ne peut plus prouver la capacité de travail.

### 1. Il faut savoir ce qui s'est passé.

记录用户、任务、当前工作流以及你原本希望改善的结果──链接一条经授权的观察记录、脱敏后的支持工作单记录,或可复制的任务轨迹──明确区分你亲眼观察的事实、他人转述的内容以及你的推论──

 Découvrez une situation de réaction: une hypothèse de réaction échouée  des résultats inutiles  des coûts inattendus, ou des retards de communication  expliquez quelles sont les preuves qui ont changé votre compréhension initiale   L'affrontement de réaction nécessite des mesures de réaction et des décisions, plutôt que de dissimuler les problèmes en réussite 

Si vous ne pouvez pas contacter les utilisateurs réels pendant un certain temps, vous pouvez effectuer une séance d'exercices avec des collègues ou dans des circonstances déterminées.

### 2. Dans le cadre de votre autorité, faites des progrès.

L'objectif est de mettre en place des actions à faible coût et à contrecœur pour éliminer le nombre d'éléments inconnus ayant le plus d'impact.

Par exemple, pendant l'attente de la permission d'utilisation des données des clients, vous pouvez d'abord préparer un test de retour en ligne défectueux. La progression active signifie faire avancer le travail dans la limite des pouvoirs, tout en affinant clairement les décisions de la réticence, plutôt que de vous élargir automatiquement.

### 3. Comparer les options et informer le propriétaire de la décision)

Pour ne pas avoir besoin de connaître les détails de la réalisation, le lecteur a écrit un bref résumé de la décision, contenant:

- Les problèmes des utilisateurs ainsi que les preuves de la modification du plan;
- Au moins deux options, qui, dans des cas raisonnables, devraient inclure des programmes de travail moins coûteux ou des programmes de construction non-constructifs;
- Le poids entre la qualité, la conception interactive, la quantité de travail mise en œuvre, le coût de l'exploitation et le risque;
- Les questions relatives à la proposition de règlement, à l'incertitude restante et aux questions qui doivent être abordées;
-  responsables de la prise de décision  les parties prenantes concernées et les dates de prise de décision les plus tard nécessaires 

Demandez à un collègue de jouer un rôle affecté de poser des questions à l'un de ces aspects. Enregistrez cet avis d'opposition, ainsi que la façon dont il modifie ou n'a pas modifié votre programme de recommandation.

### 4. 4 Expérience limitée)

Selon la question à laquelle vous devez répondre, choisir le type d'essai initial, le petit échelon de recherche ou le travail de production. Avant de collecter les résultats, définissez d'abord le public, les données, les limites de l'autorisation, le temps de réaction et les conditions de détermination de la continuité, de la régulation ou de l'arrêt.

Le processus de communication complet du point de départ de l'utilisateur jusqu'à la fin de la tâche, et comprend une situation d'erreur de sortie ou de manque de données. Observer si l'utilisateur peut se percevoir un échec, le corriger et terminer la récupération, sans avoir besoin de votre aide cachée.

Le temps de révision et de correction artificielle est considéré dans le processus de travail.

### 5. Pour comparer les résultats avec les comptes économiques (5, Comparer les résultats avec l'économie)

Utiliser les mêmes indicateurs définissant le modèle de tâche, le mode de collecte et les fenêtres d'observation comparables, les bases de données et les données suivantes.

En outre, les résultats de l'examen de l'entreprise sont en cours de réalisation, et les résultats de l'examen de l'entreprise sont en cours de réalisation.

 Combiner le modèle de réutilisation, de réessayer, de fournir des services et de vérifier l'artisanat, d'estimer le coût de l'unité pour chaque tâche réussie.

借助 les fonds existants [FinOps for LLMs 课程](https://aiengineeringfromscratch.com/lesson?path=phases/17-infrastructure-and-production/27-finops-llms)En profondeur, la compréhension des coûts est associée aux avantages économiques de l'unité. Le modèle de changement est l'une des nombreuses possibilités de traitement; le champ de travail restreint ou le maintien d'un certain processus manuel, est souvent un meilleur choix de produit.

### 6. Fermez la boucle

Selon les normes préalablement établies, les recommandations de poursuite, de réparation ou de cessation sont formulées. Si les preuves ne sont pas suffisantes, les données d'observation manquantes ainsi que les tests de bord suivants sont indiquées.

 Choisir un programme d'amélioration du processus de livraison lui-même: un cadre de tâches plus clair, des utilisateurs plus tôt, une meilleure évaluation, une meilleure transparence, des systèmes intelligents plus petits ou des cas d'évaluation plus rigoureux, et de désigner les responsables et les jours de mise à jour.

En revanche, la décision de conserver, modifier ou retirer l'amélioration du projet est prise sur la base des preuves, et le choix est réalisé.

## 交付产物(Artefact expédié)

Il va[career-delivery-evidence.md](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/54-build-the-feedback-ratchet/outputs/career-delivery-evidence.md)复制到您自己的项目,并附上证据链接将其填写完整――保持仓库内检查进库模板可复制――将决策简报、交互走查、量度对应与带责任人的后续行动一并归档到您的职业作品集产品――

## 验证方式(Vérifier)

Utilisez ce tableau de réception artificielle avec vos collègues pour chaque ligne de marquage.**已满足（met）**- Je suis là.**需改进（needs work）**Ou **未观察到（not observed）**, et les éléments de preuve ou des observations spécifiques manquantes.

| 检查项 | 达到要求的证据 |
|---|---|
| 工作流依据充分 | 有可追溯的观察记录支撑问题陈述；转述主张、推断与模拟场景均已明确标注。 |
| 权限边界清晰 | 后续可逆工作明确清晰，任何受限行动均在等待真正的决策负责人批准。 |
| 权衡沟通充分 | 记录了可信的备选方案、利益相关方质疑、推荐方案以及明确的决策请求。 |
| 交互经过验证 | 走查覆盖成功路径、失败情况、恢复过程以及人工审查投入。 |
| 结果完成对比 | 基线与后续跟进的口径一致；样本量、护栏、成本与对比局限均清晰可见。 |
| 正视并承担受挫 | 证据切实推动了继续/调整/停止的决策与有责任人跟进的下一步行动。 |
| 流程持续改进 | 有一项工作流改进指定了负责人、复盘日期以及基于证据的保留/修订/退役结论。 |

Même si tous les modèles ont été adoptés, le comportement des utilisateurs non observés reste un déficit.

## 练习(Les exercices)

1. Le fait d'avoir un accident avec un utilisateur se transforme en une opération de randonnée.
2. L'indication peut prévenir chaque réapparition de la première étape.
3. Pour expérimenter, produire ou observer des commandes de vérification.
4. Pour les règles de politique définir les conditions de pérennité.
5. La mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de mise en œuvre de la mise en œuvre de mise en œuvre de la mise en œuvre de la mise en œuvre de mise en œuvre de mise en œuvre de la mise en œuvre de mise en œuvre de la mise en œuvre de mise en œuvre de mise en œuvre de la mise en œuvre de la mise en œuvre de mise en œuvre de mise en œuvre de la mise en œuvre de mise en œuvre de la mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre de mise en œuvre.

## 延伸阅读(Profondir la lecture)

- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf), la discussion par objectif orienté à la mesure de la réalisation de l'organisation de l'apprentissage.
- [Fagerholm 等：持续实验的构建模块（Building Blocks for Continuous Experimentation）](https://doi.org/10.1145/2601248.2601276), la discussion sera liée au cycle technique et organisationnel du développement continu des produits.
- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), discutent des besoins avec le développement du cycle de vie du système.

## 保留产物(Ce que vous gardez)

Garder à l' écoute`outputs/feedback-backlog.json` comme exemple de route,并将你填写完成职业交付证据作为个人决策记录──两者共同为产品判断与交付──产品判断和交付)  comme exemple de route de fin de route,并为下一个成效框架提供输入──
