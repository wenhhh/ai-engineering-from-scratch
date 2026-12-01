# 综合项目:交付可复用智能体工作台包(Capstone: Envoyer un pack de travail d'agent réutilisable)

> Cette section est intégrée dans un catalogue, réalisée par le personnel de l'établissement.`cp -r`Il est possible de reproduire, de faire fonctionner intelligemment le lendemain matin.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 31 至 14 · 41
**Time:** 约 75 分钟

## Objectifs d'apprentissage)

- À partir de la première page, vous pouvez consulter le site Web de votre entreprise.
- 固定结构定义(Schema) 脚本与模板, faire en sorte que le nouveau stockage obtienne une bonne base de données
- 添加一个以等方式安装工作台包的安装脚本──
- Décider de ce qui est inclus, de ce qui n'est pas inclus, et de l'expliquer individuellement en fonction de ses besoins.
-  présenter une fois les changements de stockage de l'assistance à l'intelligence, et accompagner les preuves réalisables de l'examinateur.

## 问题(Le problème)

散落在Google Doc、聊天历史和三份 只有记得一半的脚本里的工作台,每季都重建──解决方案是版本化工作台包:一个包含支能力、结构定义(Schema) 、脚本和单命令安装器的仓库或目录──

Quand vous aurez terminé cette classe, il y aura un disque.`outputs/agent-workbench-pack/`, et le mettre dans un entrepôt de choix.`bin/install.sh`Il y a une autre.

## 概念(Le concept)

```mermaid
flowchart TD
  Pack[agent-workbench-pack/] --> Docs[AGENTS.md + docs/]
  Pack --> Schemas[schemas/]
  Pack --> Scripts[scripts/]
  Pack --> Bin[bin/install.sh]
  Bin --> Repo[目标仓库]
  Repo --> Surfaces[七项工作台支撑能力（Workbench Surfaces）全部接通]
```

### La mise en page du paquet)

```
outputs/agent-workbench-pack/
├── AGENTS.md
├── docs/
│   ├── agent-rules.md
│   ├── reliability-policy.md
│   ├── handoff-protocol.md
│   └── reviewer-rubric.md
├── schemas/
│   ├── agent_state.schema.json
│   ├── task_board.schema.json
│   └── scope_contract.schema.json
├── scripts/
│   ├── init_agent.py
│   ├── run_with_feedback.py
│   ├── verify_agent.py
│   └── generate_handoff.py
├── bin/
│   └── install.sh
└── README.md
```

### 纳入与排除(Ce qui reste, ce qui reste)

- Je suis en train de le faire.

- 支能力的结构定义 (Schema) ∼它们就是契约──
- Les quatre scénarios ci-dessus sont en cours de réalisation.
- Les quatre documents sont les règles et les critères d'évaluation.

 exclusion:

- 项目专属任务──任务 appartient à l'objectif de la garde-manger, ne relève pas du travail.
- 厂商 SDK 调用──工作台包不依赖框架──
- Introduction: le paquet est placé à côté du matériel d'entrée existant dans l'équipe, et non intégré dans celle-ci.

### L'installateur)

Une courte histoire.`bin/install.sh`(ou `bin/install.py`):

1. Il n' y a pas de`--force`时拒绝覆盖已有工作台包──
2. Le produit sera copié à l'entrepôt cible.
3. Si il y a`.github/workflows/`Je suis en train de vous dire:
4. 打印后续步骤: remplir le tableau de bord 设置验收命令 运行初始化脚本──

### 版本管理(Versionnement)

包携带 `VERSION`文件──需要迁移的结构定义升级与脚本变更升级主版本; 仅文档变更升级补丁版本──目标仓库的 文件──需要迁移的结构定义升级与脚本变更升级主版本; 仅文档变更升级补丁版本──目标仓库的 文件──需要迁移的结构定义升级与脚本变更升级主版本; 仅文档变更升级补丁版本──目标仓库的 文件──目标仓库的 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件──     文件── 文件──    文件──      文件`agent_state.json`记录初始化时使用的包版本──

```figure
wb-pack-install
```

## 动手实现(Cachez-le)

`code/main.py`Dans le cadre de la formation`outputs/agent-workbench-pack/`, en définissant la structure du cours en première ligne, le scénario et le document préparé comme contenu initial.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本复制各种支能力所需文件并固定其版本,写入 README,印包目录树,并以退出码 0 退出──重跑具有等性──

## 实际生产中的模式(Prouches de production dans la nature)

Le travail est une expérience unique, qui ne peut être mise à jour ni améliorée.

**`VERSION` 是契约，不是营销。**La première version de l'installation est mise en service dans un magasin de données.`.workbench-version`; objectif de la version et du pack`VERSION`Il n'y a pas de différence.`lint_pack.py`Je refuse de livrer.`npm`- Je suis là.`Cargo`et `pyproject.toml`La façon dont les gens ont vécu une décennie a changé; les êtres intelligents n'ont pas changé ces règles.

**跨工具分发采用单一来源（Single Source）。**Nx avec un `nx ai-setup`De la seule configuration générée`AGENTS.md`- Je suis là.`CLAUDE.md`- Je suis là.`.cursor/rules/`- Je suis là.`.github/copilot-instructions.md`和 MCP 服务器──包也应如此;安装器生成符链接(`ln -s AGENTS.md CLAUDE.md`), faire un seul fait source de répartition pour tous les programmes intelligents ⋅ pour soutenir un outil et distribuer des tâches sur un tableau de bord est un modèle de défaillance ⋅

**`uninstall.sh` 遇到不可忽略状态时拒绝执行。**卸载不得不删除用户的 `agent_state.json`- Je suis là.`task_board.json`Ou `outputs/` déchargement de la structure définition, scénario, document et`AGENTS.md`(C' est possible)`--keep-agents-md`Maintenir); si un fichier d'état a des modifications non soumises, il refuse de continuer.

**技能作为可发布产物（Skill-as-publishable），采用 SkillKit 风格分发。**工作台包以 SkillKit 技能发布:`skillkit install agent-workbench-pack`De l'installation à une seule source à 32 types d'IA 智能体──包仓库是事实来源,SkillKit是分发道──厂商锁定被打破,七支能力保持相同──

## 实际应用(Utilisez-le)

包的三种交付形式:

- **放入仓库的目录。** `cp -r outputs/agent-workbench-pack /path/to/repo`Il y a une autre.
- **公开模板仓库。**Par le biais de la définition.`VERSION`- Je suis en train de vous dire.
- **SkillKit 技能。**接入智能体产品, avec une ordonnance de l'installation.

L'emballage est un ensemble, chaque installation est une partie du produit réalisée selon le ensemble.

## 交付成果(Envoyez-le)

`outputs/skill-workbench-pack.md`Produits de conception de projets: selon les règles de l'histoire du groupe, faire correspondre le modèle de distribution au stockage, et augmenter le niveau de spécialité d'un domaine pour les critères de notation.

## 练习(Les exercices)

1. Décider quel document de la quatrième partie est digne d'être inclus dans le cadre du règlement, et en indiquant la base de la décision.
2. Utilisez Python pour réécrire l'installation`--dry-run`◊ Comparer avec l'expérience d'utilisation de bash
3. 添加 `bin/uninstall.sh`Si un document d'état a une histoire inéluctable, il est refusé d'exécuter.
4. 添加 `lint_pack.py`,包与 `VERSION`Il est également possible de faire des recherches sur les données de l'entreprise.
5. 编写从手工工作台迁移到该包的操作手册── quels sont les ordres d'opération qui peuvent minimiser le temps d'arrêt ?

## 职业实践:证明一次仓库变更(Practice de carrière: Prouver un changement de référentiel)

打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打包演示 打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打打

Dans un entrepôt qui vous appartient ou qui a le droit de modifier, choisissez une tâche réelle de petite taille, en utilisant un intelligent programmeur dont vous avez déjà accès pour la réaliser. Une réparation de défaut, une fonctionnalité avec des limites ou une mise à niveau de fonctionnement est possible; en même temps, l'installation de plusieurs intelligents n'est pas requise dans cette pratique.

Dans le cadre de l'expérience de travail, vous pouvez vous inscrire à votre propre`learning-artifacts/`Dans le cas présent, conservez les modèles et les outils qui ont été signés dans le stockage comme matériel de référence.

### 1. 界定任务并选择自主度 ((1. Cadrer la tâche et choisir l'autonomie)

Utiliser le cadre de mission de la 43e classe et le plan de preuve de la 44e classe.

 Choisir un mode de travail: guider progression progressive, réalisation de points de contrôle ou fonctionnement autonome de bordures  expliquer pourquoi cette sélection est soutenue par l'incertitude de la tâche  la gravité et la réversibilité des conséquences  Les points de contrôle nécessaires à une petite construction locale sont généralement inférieurs à ceux du contrôle de la visite.

établir un budget de temps suspendu; si le système intelligent prend en charge l'exposition des données, réétablir un Token ou un coût maximum.  Pour les indicateurs de mesure inaccessibles, il faut enregistrer des données réelles.  Pour répéter les échecs, il faut un nouveau pouvoir.  Épuiser le budget ou encore décider de mettre en place des conditions de cessation, et déterminer qui a le droit de décider.

### 2. 准备最小有效环境(2. Préparer le plus petit environnement utile)

检索相关实现代码、调用方、测试以及本地指令──记录为何每项来源应进入上下文,以及哪些现有证据能够推翻过时笔记──不要默认加载整个仓库──

Pour chaque extension, un choix est fait: compétences, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, outils, ou outils, ou outils, ou outils, outils, ou outils, ou outils, ou outils, ou outils, ou outils, outils, ou ou outils, ou ou outils, ou outils, ou ou outils, ou outils, ou ou ou outils, ou ou outils, ou ou ou outils, ou ou ou outils, ou ou ou outils, ou outils, ou ou outils, ou ou ou ou outils, ou ou outils, ou ou ou outils, ou ou ou ou outils, ou ou ou ou outils, ou ou ou ou outils, ou ou ou outils, ou ou ou ou outils, ou ou ou outils, ou ou ou outils, ou ou ou outils, ou ou ou ou ou ou outils, ou ou ou ou outils, ou ou ou ou outils, outils, ou ou ou ou ou d'autres, outils, ou d'outils, ou d'outils, ou d'outils, ou d'outils, ou d'outils ou d'outils ou d'outils ou d'outils ou d'outils ou d'outils ou d'outils ou d'outils ou d'outils ou d'outils ou d'outils ou d'outils ou d'ou

记录 un projet d'extension que vous avez décidé de refuser, en rapport avec les coûts de maintenance et/ou de maintenance. Réévaluer une mémoire ou une instruction passée; lorsque les preuves sont appuyées, en retirant ou en remplaçant la configuration de votre propre entretien, puis en réutilisant les coûts de maintenance, en confirmant que le transfert ne perdra pas les contraintes nécessaires.

### 3. 捕获基线并实施(3. Capture et mise en œuvre de la ligne de base)

En modification, les contrôles existants les plus proches de la mise en œuvre, et démontrant l'état actuel du comportement demandé, la conservation des commandes, la version, les résultats et la position des preuves.

让智能体在契约边界内实现──维护一个干预日志,记录每次人工纠正、权限变更或计划调整的原因──委派(Délégation) 作为可选项;

### 4. 质疑并检验证据 (4. Défendre les preuves)

选择能够直接观察变更表面的证明方式―― Pour l'interface utilisateur, reconstruire et vérifier l'ensemble du chemin de l'utilisateur sous la largeur de la porte d'observation correspondante; pour l'API, vérifier les demandes et la réponse après la séquénisation; pour le CLI, les commandes de fonctionnement construites après la mise en œuvre et la mise en œuvre acceptent le code de sortie et de sortie―― par tâche, choisir des commandes de vérification et expliquer ses limites――

L'homme est alors obligé d'introduire un résultat d'erreur spécifique, par exemple en laissant passer une valeur illégale ou en la laissant tomber un élément de réponse nécessaire, puis de faire le même contrôle de réception: le contrôle doit donc échouer.

Si l'inspection est encore passée, d'abord renforcer les affirmations ou les moyens d'observation de la recueillir; puis restaurer correctement réaliser et de la recommencer à fonctionner jusqu'à ce que le passage, conserver ces deux justificatifs d'exécution.

Pour les résultats de la recherche, il est nécessaire de vérifier les différences finales entre les objectifs de référence et les possibilités de modification des méthodes de test.

### 5. 演练运行与恢复 (Expérience de rééducation et de rétablissement)

Dans un contexte de changement de produit en cours de réalisation ou de mise en scène.`local`- Je suis là.`staging`Ou `live`,并附上精确版本号或产品标识;; Les pratiques locales ne peuvent soutenir que les conclusions locales; ces pratiques ne nécessitent pas de déploiement environnemental de production;;

 sélectionner un signal de défaut lié à la tâche 触发值、 observer la fenêtre avec le responsable, et expliquer le processus de réponse après 值                                                                                                                                                                                                                                           

演练回滚到已知良好的产品,并验证此前行为是否恢复──若涉及持久化数据,需一并纳入考量只取代二进制文件未必能逆转数据变──记录任何未能验证的恢复步骤──

### 6. 改进下次运行并交接(6. Améliorer la prochaine course et la remettre)

Le résultat final par rapport à la ligne de base, y compris le temps de consommation, les données de consommation disponibles et le nombre de fois d'intervention artificielle. Une seule tâche ne peut que décrire la situation réelle de la tâche, ne peut pas prouver un corps intelligent plus rapide ou plus fiable dans son ensemble.

 Prenant en compte la méthode de la 46e leçon, la correction observée sera une fois en charge pour le test, les limites de pouvoir plus petites, les processus d'automatisation ou des exemples plus clairs, et la réinitialisation des contrôles affectés, la réparation des changements temporaires, la définition des branches finales, les changements de documents, les risques de retrait et les actions suivantes pour la prochaine réunion.

### 人工审查评分标准(Rubrique de révision manuelle)

Veuillez demander à l'examinateur de vérifier les documents de preuve, et au moins de répéter les contrôles de réception de celui qui est le plus faible.`demonstrated`- Je suis là.`needs revision`Ou `unverified`Les observations réelles ne peuvent être remplacées par le simple remplissage d'un formulaire ou d'un livre de réflexion.

| 维度 | 审查者应质疑的证据 |
|---|---|
| 任务与自主度 | 起始行为、有边界的目标、有依据的权限、预算以及可用的停止规则 |
| 上下文与环境 | 相关来源、有依据的工具访问权限以及经重新核查的退役决策 |
| 验证 | 真实的变更前/后行为，以及同一检查能够拒绝的刻意错误结果 |
| 审查与运行 | 经检查的 diff、独立质疑、带标签的运行时观察以及演练过的恢复过程 |
| 迭代与交接 | 一项经验证的改进、诚实的局限说明、干净的最终状态以及可复现的下一步行动 |

Dans la déclaration de mission, avant de résoudre tout,`needs revision`Les preuves ne seront pas obtenues.`unverified`Ce recueil d'œuvres montre que vous êtes capable de juger des tâches en matière d'ingénierie au lieu de vous assurer d'être employé ou déployé sur le net.

## 交付产物(Artefact expédié)

Gardez le dossier de travail et le dossier à remplir.[career-agent-evidence.md](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/42-agent-workbench-capstone/outputs/career-agent-evidence.md)Le modèle va être le cadre de tâches, le plan d'exécution, le certificat de fonctionnement, le dossier d'examen, les exercices de récupération et de communication liés à une étude de cas à examiner.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作台包（Workbench Pack） | “启动套件” | 携带全部七项支撑能力的版本化目录 |
| 安装器（Installer） | “设置脚本” | 以幂等方式安装包的 `bin/install.sh` |
| 包版本（Pack Version） | “VERSION” | 结构定义（Schema）／脚本变更提升主版本，仅文档变更提升补丁版本 |
| 即插即用包（Drop-in Pack） | “cp -r 就能用” | 第一天无需逐仓库定制即可工作 |
| 可分叉模板（Forkable Template） | “GitHub 模板” | 可通过 GitHub“使用此模板（Use this template）”克隆的公开仓库 |

## 延伸阅读(Profondir la lecture)

- 阶段 14 · 31 à 14 · 41  包中包含的每项支能力
- [SkillKit](https://github.com/rohitg00/skillkit) Installez cette compétence dans 32 types d'IA 智能体
- [Nx Blog：教 AI 智能体如何在单仓库中工作（Teach Your AI Agent How to Work in a Monorepo）](https://nx.dev/blog/nx-ai-agent-skills) 面向六种工具的单一来源生成器
- [agents.md：开放规格（The Open Spec）](https://agents.md/)Les exigences de l'entrée par le routier doivent être remplies
- [HKUDS/OpenHarness](https://github.com/HKUDS/OpenHarness) Égalité des résultats de travail
- [Augment Code：好的 AGENTS.md 就是模型升级（A Good AGENTS.md Is a Model Upgrade）](https://www.augmentcode.com/blog/how-to-write-good-agents-dot-md-files) 包文档的质量标准
- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Anthropic：长时间应用开发的执行框架设计（Harness Design for Long-running Application Development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- 阶段 14 · 30  消费包中验证关卡的评估驱动智能体开发
- 阶段 14 · 41  Le secteur de l'amélioration
