# Dans le cadre de la tâche avant que l'agent n'écrive le code)

> 编程智能体能快速实现清晰任务,也能快速实现含糊任务──速度相同,成本不同──

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 31、36 课
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- Dans l'édition précédente, la requête sera transférée en un cadre de tâches avec des limites.
- 区分仓库事实、假设与待遇问题──
- definieren voie autorisée  voie interdite et certificat d'acceptation 
- Juge quand il y a assez d'informations de reconnaissance, on peut commencer à travailler.

## Le prix du déficit (Le prix du déficit)

添加重复邮箱保护听起来具体,实际上否──唯一属于API,领域服务还是数据库?

Une société intelligente capable de remplir le vide par des choix raisonnables est une situation dangereuse: elle peut être entièrement épurée, mais elle ne peut pas être compatible avec le système.

Ainsi, la première unité de programmation du travail de l'intelligence n'est pas l'éditeur, mais le cadre de tâches de l'entrepôt.

## 任务框架 (la structure des tâches)

Il existe un cadre utile qui comprend six paragraphes:

| 字段 | 问题 |
|---|---|
| 目标（Goal） | 哪种可观察行为必须改变？ |
| 仓库事实（Repository Facts） | 你在代码、测试、配置或历史中验证了什么？ |
| 允许路径（Allowed Paths） | 变更可以落在哪里？ |
| 禁止路径（Forbidden Paths） | 哪些内容必须保持不动？ |
| 验收证据（Acceptance Evidence） | 哪些命令或观察能够证明目标？ |
| 未知项（Unknowns） | 哪些决定仍需证据或人工判断？ |

Les faits nécessitent des preuves. L'API peut être utilisée pour les situations de répétition.

```mermaid
flowchart LR
  R[请求] --> I[检查仓库]
  I --> F[有证据的事实]
  F --> B[有边界的任务框架]
  B --> D{未知项阻碍设计?}
  D -->|是| Q[询问或调查]
  D -->|否| P[规划变更]
```

## Reconnaissance est une recherche de contraintes)

Il faut lire l'ensemble du stockage, et trouver les parties connexes de ce changement:

1. Les comportements et les modes de fonctionnement actuels
2. Le test le plus proche est actuellement en cours.
3. Le système de gestion des données
4. 管理该路径的项目目标命令──
5. 构建与验证命令──
6. 揭示本地模式的相似已完成变更──

Lorsque chaque décision est prise avec des preuves qui confirment qu'elle a été clairement autorisée ou qu'elle est en cours de résolution, on peut arrêter l'enquête.

## 未知项不是失败 (les inconnus ne sont pas des échecs)

Les projets inconnus sont des lacunes d'information déjà identifiées et intégrées à la gestion; en cas de non-révélation, les hypothèses sont directement remplies en remplacement de cette lacune.

Pour chaque catégorie de choses inconnues:

- **可发现（Discoverable）：**Le système de stockage ou de fonctionnement peut répondre à:
- **可决定（Decidable）：**任务契约授权智能体选择──
- **需人工（Human）：**选择会改变产品行为、成本、风险或公开兼容性──
- **延期（Deferred）：**选择在当前切片外,应纳入非目标──

智能体应继续解决可发现和授权的未知项目── Pour les projets inconnus qui nécessitent une intervention artificielle, il faut choisir d'être enterré dans le code.

## 实现前定义验收(Acceptation avant mise en œuvre)

Précédent document de preuve programme, réécriture de supplément.

- l'ordre de test de concentration ou de concentration;
- désigner le processus d'exploitation du navigateur du point de vue et de l'état prévu;
- 网络请求与确切响应契约;
- Mesure de la performance de la valeur;
- 确认未改动无关文件的范围检查──

测试通过不是证据计划──应指明权威测试及其支持的主张──

## 动手实现(Cachez-le)

实验创建 `TaskFrame`,verification de ses frontières avec des preuves,并写入 `outputs/task-frame.md`Il y a une autre.

Dans le cadre de la formation:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Il est possible de supprimer l'exemple de quatre façons: supprimer l'objectif, supprimer un facteur, permettre et interdire la mise en place de routes, supprimer les ordres de réception, supprimer les ordres de réception, supprimer chaque cadre pour différentes raisons.

## Dans un référentiel réel)

要求智能体编辑前:

1. Pour que l'objectif soit un comportement, pas un changement de document.
2. 记录两三项带确实证据的事实──
3. 指定最小允许路径集合──
4. Il y a des choses interdites.
5. 写出能关闭任务的命令或观察.
6. 列出尚无充分依据作出的决定──

框架应能放进一屏. Si elle est laissée, les tâches peuvent contenir plusieurs changements indépendants.

## 练习(Les exercices)

1. Pour une tâche de défini­tion de la vraie erreur dans son propre entrepôt, mais ne propose pas de solution.
2. 找出框架中实际上是假设的一个主张,用证据替换而成.
3. Ajouter une réponse requise de l'homme et la réponse modifiera les inconnus du contrat public.
4. La mise en œuvre d'un système de sécurité est une technique de décomposition de la sécurité minimale.
5. Dans le cadre de l'acceptation de certificats, les diplômes sont inclus:

## 延伸阅读(Profondir la lecture)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf)Les discussions ont été menées sur la façon de réaliser les objectifs concrets et les liens qui se développent.
- [Yang 等：SWE-agent，智能体与计算机接口实现自动化软件工程（SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering）](https://arxiv.org/abs/2405.15793), fournissant des preuves de l'efficacité de l'interface autour du programmeur intelligent.

## 保留产物(Ce que vous gardez)

Garder à l' écoute`outputs/task-frame.md`Il s'agit de l'entrée de la classe suivante, alors que le cadre deviendra un plan d'exécution avec des preuves.
