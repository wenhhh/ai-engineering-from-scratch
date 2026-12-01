# 构建有证据支的执行计划(Construire un plan d'exécution fondé sur des preuves)

> Le plan n'est pas un tableau d'attente plus beau, mais un diagramme de dépendance: chaque changement a une raison, chaque élément final a une preuve de fin.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 43 课
**Time:** 约 65 分钟

## Objectifs d'apprentissage)

- Le cadre de tâches sera transformé en un projet de travail doté de preuves de réalisation et de base.
- Utiliser des relations de dépendance plutôt que des séquences de narrations.
- 编辑前检测 Facts de manque 未知依赖和环路──
- 区分可同时运行与必须等待的步骤──

## 智能体计划为何失败(Pourquoi les plans des agents échouent)

薄弱计划只是 une demande de répétition pour le futur:

1. 更新API♪
2. Il y a une autre question.
3. Je suis en train de faire une nouvelle histoire.

Cette liste ne précise pas ce que l'enquête a révélé, pourquoi ces documents doivent être modifiés, quelles sont les conditions de travail qui doivent être modifiées, ni quelles sont les tâches qui peuvent être effectuées.

Un plan fiable doit être réalisé en cinq étapes:

| 承诺 | 用途 |
|---|---|
| 标识符（Identifier） | 依赖与交接中的稳定引用 |
| 变更（Change） | 最小行为或契约变更 |
| 依据（Evidence） | 支持变更的仓库事实 |
| 依赖（Dependencies） | 必须先成立的工作 |
| 证明（Proof） | 关闭工作项的确切检查 |

## Prévoir le contrat avant sa mise en œuvre)

Lorsque plusieurs parties dépendent du même comportement, il faut d'abord définir ce comportement. Ainsi, les essais, les réalisations, les documents et les intégrations peuvent partager un accord, évitant ainsi que chacun de ces derniers ne forme une version en conflit.

```mermaid
flowchart LR
  C[契约] --> I[实现]
  C --> D[文档]
  I --> G[集成关卡]
  D --> G
```

图: 图: 图: 图: 图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图:图::::::图:::::Tute:Tute:Tute:Tute:Tute:Tute:Tute:Tute:Tute:Tute:Tute:Tute:Tute:Tute:Tute:Tute:Tute:Tute:Tute

## 证据改变计划(Démonstrations modifient le plan)

仓库证据不是装饰,应能改变工作:

-  Les nouvelles abstractions du programme ne sont plus nécessaires à la fonction de complément existante
- 兼容性测试迫使计划增加迁移步骤──
- La mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en en en en en en en en en en.
- Les modifications de type public response sont réalisées dans l'ordre des documents.

Si les preuves ne peuvent pas changer le plan, il est fort probable que ce ne soit pas la base de cette décision.

## Pour interrompre le design

编程智能体会话会意外结束――可恢复计划的工作项足够小,让另一次会话能判断:

- 哪项已完成;
- 哪项证明已运行;
- 哪些产品改变了;
- 哪些 dependance déjà levé l'obstacle;
- La sécurité est la première chose que je fais.

Ne pas simplement mettre le plan à côté du travail.

## 计划验证(Validation du plan)

Dans les cas suivants, le plan de rejet avant exécution:

- 标识符重复;
- 工作项没有依据;
- 工作项没有完成证明;
- En fonction de projets inconnus;
- 图中存在环路;
- Avant de résoudre l'incertitude, nous avons effectué le premier mouvement irréversible.

Il faut préciser que la première partie est un examen mécanique.

## 动手实现(Cachez-le)

`code/main.py`Pour les projets de construction, les certificats d'essai, les opérations de calcul et de calcul de la mise en œuvre des ondes d'exécution,并写入`outputs/evidence-plan.json`Il y a une autre.

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Pour les résultats de l'étude, il est possible de définir les conditions de travail et de travail.

## Avec un programme intelligent avec vous utiliser avec un agent de codage)

让智能体在修改文件前产出计划──审查三件事:

1. Chaque approche et comportement est caractérisé par des preuves de stockage.
2. Chaque travail a une preuve de sa réalisation.
3. Le travail sera coûteux ou irréversible et sera prolongé jusqu'à ce que l'incertitude qui en dépend soit résolue.

La ratification est un plan, et non une promesse.

## 练习(Les exercices)

1. ∙ ajouter un projet de déménagement qui nécessite une approbation artificielle
2. 创建环路,并解释其背后隐藏的产品分歧──
3. 拆分一包含两条证明命令的工作项──
4. Ajouter un autre qui peut être utilisé dans la deuxième vague sans toucher à deux projets de travail existants.
5. Le programme sera rendu en Markdown, tout en conservant JSON pour la source de faits.

## 延伸阅读(Profondir la lecture)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), débattre des relations entre les objectifs, les règles, le consensus et l'évolution.
- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), la discussion autour de la résolution des risques et non de la mise en place d'un ordre de séquences linéaires fixe.

## 保留产物(Ce que vous gardez)

Garder à l' écoute`outputs/evidence-plan.json`Il sera en cours de formation.
