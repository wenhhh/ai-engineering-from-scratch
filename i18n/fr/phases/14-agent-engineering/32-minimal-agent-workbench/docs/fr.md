# Le bureau de travail de l'agent minimal)

> Le dernier travail utile est composé de trois documents: le routeur de l'instruction, le dossier d'état, le tableau de tâches, tout le reste est surmonté.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 31（有能力的模型为什么仍然失败）
**Time:** 约 45 分钟

## Objectifs d'apprentissage)

- 定义构成最小可行工作台的三个文件──
-  expliquer pourquoi le simple routeur est meilleur que le simple routeur `AGENTS.md`Il y a une autre.
- 构建智能体每轮可读、结束时可写的状态文件──
- 构建不依赖聊天历史、可跨会话保留工作的任务板──

## 问题(Le problème)

Un groupe de 3 000 membres.`AGENTS.md`搭建工作台,并宣告完成──模型加载后忽略无法概括的部分,过去缺失工作台支能力(Workbench Surfaces) sont encore inachevées,失败也照旧发生──

Vous devez revenir à la suite. Les petits fichiers de base ne sont que des fichiers connexes qui vont être transférés vers les profondeurs.

Trois documents, chacun de ses fonctions. Chacun de ces documents est assez lisible pour être développé en un véritable système.

## 概念(Le concept)

```mermaid
flowchart LR
  Agent[智能体循环] --> Router[AGENTS.md]
  Router --> State[agent_state.json]
  Router --> Board[task_board.json]
  State --> Agent
  Board --> Agent
```

### AGENTS.md est un routeur, pas un manuel)

C' est bon .`AGENTS.md`很短,将智能体指向:

- Vous êtes où ?
- Il reste encore quelque chose.
- Règlement de la section:`docs/agent-rules.md`Il y a une autre.
- 验证命令: comment savoir que le travail est efficace.

Le contenu de longue durée est placé dans un archives de plus en plus profondes, seulement en temps de nécessité.

### agent_state.json est le système de registre)

status contents actives tâches ID 改动文件 所作假设 阻塞和下一步动作──智能体每轮读取它,下次会话也读取它,而不是重放聊天──

L'état est placé dans un dossier, car l'histoire du chat est imprévisible.

### task_board.json est la file d'attente)

任务板承载所有任务, état为 `todo | in_progress | done | blocked`◊ état pour le temps, le corps intelligent tire du travail de cette ligne; si vous voulez savoir si le corps intelligent progresse selon le plan, consultez également cette ligne ◊

Les tâches du tableau de tâches ont une identité, un objectif, un responsable.`builder`- Je suis là.`reviewer`Ou `human`Les tâches de la commission sont conçues pour être de petite taille: plus d'une écran, c'est de planifier les problèmes, pas de les poser.

### 三个文件是下限,不是上限(Trois fichiers sont le sol, pas le plafond)

Les cours suivants augmentent la portée des accords, des contrôles, des contrôles, des contrôles et des livraisons.

```figure
wb-three-files
```

## 动手实现(Cachez-le)

`code/main.py`Pour les travaux de rédaction, il faut faire une mise en œuvre simple.

1. 读取 `agent_state.json`Il y a une autre.
2.  état pour le temps, de `task_board.json`Il a fait une mission.
3. Un document dans le cadre de modifications.
4. 写回更新状态── Je suis en train de faire une nouvelle mise à jour.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在自身旁边创建 `workdir/`, écrire trois documents, faire une tournée et imprimer des différences.

## 实际应用(Utilisez-le)

Les produits de production intelligentes sont également présentés sous trois noms différents:

- **Claude Code：** `AGENTS.md`Ou `CLAUDE.md`En tant que routeur,`.claude/state.json`式存储保存状态, 子承担任务板作用──
- **Codex / Cursor：**工作区规则作为路由器,会话记忆作为状态,聊天侧的排队任务作为任务板──
- **自定义 Python 智能体：**C'est le dossier que tu viens d'écrire.

Le nom change, la structure ne change pas.

## "Proposition de production dans la nature"

Dans le minimum de travail, les trois modes sont superposés, pour pouvoir s'adapter à la vraie unité de stockage.

**嵌套 `AGENTS.md`，最近者优先。**Les principales entrepôts ouverts sont répartis sur 88`AGENTS.md`文件,每个子组件一个──Codex、Cursor、Claude Code、Copilot sont tous des dossiers de travail à l'entrepôt en tout répertoire, en passant par chaque élément trouvé `AGENTS.md`◊子目录文件扩展根文件──Codex 增加 `AGENTS.override.md`Les mesures de code d'augmentation sont les plus intéressantes: les meilleures.`AGENTS.md`带来相当于从海库升级到Opus的质量升级; le pire des cas est que le plus mauvais est que le plus mauvais est que le plus mauvais.

**看似覆盖全面也必须拒绝的反模式。** Konflikt instruction permettra à l'esprit intelligent de passer silencieusement du mode de communication au mode de convoitise  ICLR 2026 AMBIG-SWE: le taux de résolution passe de 48,8% à 28%); devrait être numéroté définir la priorité, et non pas placé sur le terrain.  sans commandes d'exécution non vérifiables, comme  suivre Google Python 风格指南, permettra à l'esprit intelligent de faire des conclusions conformes; 条风格规则都应配准确的检查命令.

**跨工具符号链接。**单个根文件加符号链接(`ln -s AGENTS.md CLAUDE.md`- Je suis là.`ln -s AGENTS.md .github/copilot-instructions.md`- Je suis là.`ln -s AGENTS.md .cursorrules`), que chaque code intelligent utilise la même source de faits.`nx ai-setup`De la configuration automatique pour Claude Code,Cursor,Copilot,Gemini,Codex ou OpenCode, compléter cette configuration.

## 交付成果(Envoyez-le)

`outputs/skill-minimal-workbench.md`Pour un nouveau stockage, générer trois documents`AGENTS.md`Le routeur, avec la clé correcte.`agent_state.json`, ainsi que l'initialisation des tâches en cours.`task_board.json`Il y a une autre.

## 练习(Les exercices)

1. Pour`agent_state.json`添加 `last_run`Si le dossier dépasse 24 heures, sauf confirmation par le personnel de transport, il est refusé de le faire.
2. Pour le tableau de tâches`priority`字段, modifier l'opérateur, toujours choisir la plus haute priorité `todo`Il y a une autre.
3. Il va`task_board.json`迁移到 JSON Lines, chaque tâche une ligne, faire la version contrôler différence clair.
4. 编写 `lint_workbench.py`- Je suis là .`AGENTS.md`80 pages ou citations de documents inexistants
5. Juge perdue le plus grand mal parmi les trois documents,并论证──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 路由器（Router） | `AGENTS.md` | 将智能体指向深层文档和文件的简短根文件 |
| 状态文件（State file） | “笔记” | 机器可读的当前位置记录，每轮写入 |
| 任务板（Task board） | “待办清单” | 带状态、负责人、验收标准的 JSON 工作队列 |
| 权威记录系统（System of record） | “事实来源” | 聊天消失后，工作台视为权威的文件 |

## 延伸阅读(Profondir la lecture)

- [agents.md：开放规范（The open spec）](https://agents.md/): été Cursor、Codex、Claude Code、Copilot、Gemini、OpenCode  Adoption
- [Augment Code《好的 AGENTS.md 相当于模型升级，坏的比没有文档还糟》（A good AGENTS.md is a model upgrade. A bad one is worse than no docs at all）](https://www.augmentcode.com/blog/how-to-write-good-agents-dot-md-files): la qualité de l'eau
- [Blake Crosley《AGENTS.md 模式：什么真正改变智能体行为》（AGENTS.md Patterns: What Actually Changes Agent Behavior）](https://blakecrosley.com/blog/agents-md-patterns): Ce qui est efficace, ce qui est inefficace
- [Datadog Frontend《用 AGENTS.md 引导单体仓库中的 AI 智能体》（Steering AI Agents in Monorepos with AGENTS.md）](https://dev.to/datadog-frontend-dev/steering-ai-agents-in-monorepos-with-agentsmd-13g0): la mise en place de la pratique prioritaire
- [Nx 博客《教 AI 智能体如何在单体仓库中工作》（Teach Your AI Agent How to Work in a Monorepo）](https://nx.dev/blog/nx-ai-agent-skills): à partir d'une seule source pour six types d'outils de génération de configuration
- [The Prompt Shelf《AGENTS.md 最佳实践：结构、范围和真实示例》（AGENTS.md Best Practices: Structure, Scope, and Real Examples）](https://thepromptshelf.dev/blog/agents-md-best-practices/): le passage à l'examen
- [Anthropic，Claude Code 子智能体（Subagents）](https://code.claude.com/docs/en/sub-agents)
- Section 14 阶段 · 31: le plus petit schéma de décomposition
- 第 14 阶段 · 34: 本课预先介绍的持久状态结构定义(Schema)
