# 通过隔离与合并契约委派智能体工作(Agent délégué Travailler avec des contrats d'isolement et de fusion)

>  seulement les tâches sont indépendantes les unes des autres, et les intelligents peuvent économiser du temps réel. sinon, ils ne font qu'envoyer une tâche claire en une question de coordination plus rapide.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 39、44 课
**Time:** 约 70 分钟

## Objectifs d'apprentissage)

- Le Comité est-il raisonnable selon la réelle indépendance ?
- Pour chaque travailleur, le droit de propriété et de délivrance de documents exclusifs sont attribués.
- Selon le calcul de l'exécution de la série.
- 设计合并契约,安全组合智能体工作──

## Il s'agit de la première étape de la procédure de contrôle.

Ne pas avoir plus de compétences disponibles.

- ∆ Deux enquêtes peuvent répondre indépendamment à des questions inconnues différentes;
- ¦ deux projets de réalisation de documents et de conventions qui ne sont pas en lien;
- 审查者可检查已完成产品而不修改它;
- 缓慢的外部检查可与本地工作同时运行──

Si un être intelligent a besoin des mêmes documents, des mêmes décisions ou des mêmes environnements changeants, il doit rester en phase.

## 工作单元就是契约 (une unité de travail est un contrat)

Chaque unité de commande a besoin de:

| 字段 | 含义 |
|---|---|
| 目标（Goal） | 一个可观察结果 |
| 负责人（Owner） | 一个承担责任的工作者 |
| 路径（Paths） | 独占写入所有权 |
| 依赖（Dependencies） | 开始前必须完成的单元 |
| 证明（Proof） | 返回给集成者的确切证据 |
| 交接（Handoff） | 变更文件、所作决定、剩余风险 |

 traitement après fin  n'est pas unité de travail `app/accounts.py`En réalisant le contrôle répété, il a utilisé un test de calcul à foyer pour prouver que c'était le cas.

## L'isolement a trois couches.

1. **文件系统隔离（Filesystem Isolation）：**独立工作树或沙箱防止意外共享编辑──
2. **所有权隔离（Ownership Isolation）：**契约 empêcher deux travailleurs d'écrire la même chose.
3. **状态隔离（State Isolation）：**独立日志与输出 empêcher un travailleur de couvrir une autre preuve.

文件系统隔离不能解决所有权──两个干净工作树仍可能产出冲突设计──合并契约必须在工作开始前解决共享接口问题──

```mermaid
flowchart TD
  P[已批准计划] --> A[API 工作单元]
  P --> D[文档工作单元]
  A --> H1[证明与交接]
  D --> H2[证明与交接]
  H1 --> R[只读集成审查]
  H2 --> R
  R --> G[完整验证关卡]
```

## 集成者不重做工作 (l'intégrateur ne reconstruit pas le travail)

集成者应:

1. ¢ confirmer que chaque liaison est conforme à la portée de la distribution;
2. 阅读证明输出,而不只是工作者摘要;
3. 按依序组合变更;
4. 运行完整的跨单元关卡;
5.  refuser de développer la portée de la cachette;
6. Pour la nouvelle décision, et non pour l'édition silencieuse.

Si l'intégration nécessite une réécriture de la plupart des résultats du travailleur, le décomposition original est un défaut.

## 人工与智能体角色 (Rôle humain et agent)

Les commissions ne vont pas éliminer les jugements artificiels. Le choix de modifier les comportements publics, les risques, les pouvoirs ou les coûts irréversibles appartient toujours à l'homme. Les organismes intelligents peuvent assumer des enquêtes, des réalisations, des vérifications et des examens de bord.

C'est la définition de l'autonomie: les certificats et les contrôles sont suffisants pour assurer la liberté, les résultats sont importants.

## 动手实现(Cachez-le)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `outputs/delegation-plan.json`Il y a une autre.

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Pour le document`app/`◊ le plan doit être bloqué, car les unités de route et d'API se superposent.

## 练习(Les exercices)

1. La réalité sera divisée en deux unités de travail indépendantes et un intégrateur.
2. Trouver une seule et unique séparation, expliquer sa décision de partage.
3. 添加一个只读研究工作者,输出事实表──
4. 添加合并关卡,将最终变更文件集合与全部单元契约比对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对
5. Pour une personne qui travaille dans un état de chômage, la définition des règles de chômage est une règle.

## 延伸阅读(Profondir la lecture)

- [Reid Smith：契约网协议（The Contract Net Protocol）](https://doi.org/10.1109/TC.1980.1675516), une première description formalisée des rapports sur la répartition et les résultats des tâches distribuées.
- [Eric Horvitz：混合主动用户界面原则（Principles of Mixed-Initiative User Interfaces）](https://dl.acm.org/doi/10.1145/302979.303030), discutent de l'automatisation, de la réaction, du retour au contrôle.

## 保留产物(Ce que vous gardez)

Garder à l' écoute`outputs/delegation-plan.json`Il est également important de comprendre que les actions de l'entreprise sont en train de se poursuivre.
