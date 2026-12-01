# 仓库记忆与持久状态 (état de mémoire et de durabilité)

> 聊天历史易失,仓库持久──工作台将智能体状态存入版本化文件,使下次会话、下次智能体和下位审查员都从同一事实来源读取──

**Type:** Build
**Languages:** Python（标准库，可选 `jsonschema`）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- Définir ce qui appartient à la réserve de souvenirs, ce qui appartient à la conversation historique.
- Pour`agent_state.json`et `task_board.json`编写 JSON 结构定义(JSON Schema)。
- Construction de l'état de l'administrateur, chargement de l'atome, épreuve, modification et persévérance de l'état de l'atome 
- Utiliser la structure définie (Schema) refuser l'erreur d'écriture, éviter de perdre du travail.

## 问题(Le problème)

智能体结束会话,聊天关闭――下个会话开启,询问从哪里开始――模型说让我检查文件,读取过时笔记,重复已完成工作――更糟的时候,它重写已完成文件,因为没有人告诉它文件已完成――

La solution de l'état de travail est la mémoire de stockage: l'état est placé dans le dossier JSON, selon la structure définie, l'écriture, l'attributs, la répercussion, la comparaison entre les différences dans l'examen du code.

## 概念(Le concept)

```mermaid
flowchart LR
  Agent[智能体循环] --> Manager[StateManager]
  Manager --> Schema[agent_state.schema.json]
  Schema --> Validate{有效?}
  Validate -- 是 --> Write[agent_state.json]
  Validate -- 否 --> Reject[拒绝并抛出异常]
  Write --> Manager
```

### 什么属于仓库记忆 (ce qui appartient à la mémoire repo)

| 应包含 | 不应包含 |
|---------|-----------------|
| 活跃任务 ID | 原始聊天记录 |
| 本会话改动文件 | 词元级推理追踪 |
| 智能体所作假设 | “用户似乎不耐烦” |
| 未解决阻塞 | 采样生成内容 |
| 下一步动作 | 厂商特定模型 ID |

判据是持久价值: trois mois plus tard, la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la

### 结构定义优先的状态(États du schéma-premier)

JSON 结构定义(JSON Schema) =契约. Sans elle, chaque intelligent organisé ajoute de nouveau passage de lui-même, le réviseur doit chaque fois réappréhender la structure de données, le script doit également être rédigé pour une ancienne version avec une logique de traitement spéciale.

结构 définition couvre:

- Il faut le faire.
- 允许的 `status`La valeur
- 禁止值, par exemple,数组 cannot为 `null`Il y a une autre.
- 模式约束, par exemple l'identifiant de tâche 匹配 `T-\d{3,}`Il y a une autre.
- Utilisé pour la version de migrate.

### 原子写入(Atomic écrit)

状态写入必须能承受部分失败:先写临时文件,fsync,再命名覆盖目标―― état文件是事实来源,半写文件比没有文件更糟――

### 迁移(Migrations)

结构定义变更时,应在升级版本的同时交交迁脚本――状态文件携带 `schema_version`字段; administrator refuse de charger version impossible à déplacer.

```figure
wb-state-persist
```

## 动手实现(Cachez-le)

`code/main.py`实现:

- `agent_state.schema.json`et `task_board.schema.json`Il y a une autre.
- 纯标准库验证器, support JSON 结构定义(JSON Schema) 的子集:required、type、enum、pattern、items。
- `StateManager.load`- Je suis là.`StateManager.update`- Je suis là.`StateManager.commit`, utilisant des documents temporaires pour réaliser l'écriture atomique.
- Modification, duration, charge de l'état et démonstration de la conformité à l'arrivée.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本写入 `workdir/agent_state.json`et `workdir/task_board.json`, en les modifiant en deux rounds, chaque étape imprimée par l'état de l'épreuve.

## "Proposition de production dans la nature"

Les quatre pratiques suivantes permettent de mettre en œuvre le programme minimal de ce cours pour un entrepôt unique de collaboration multi-intelligente:

**临时文件加重命名的原子写入不是可选项。**Rapport de défauts de projet en 2026`write_text()`写入 `state.json`, étrangement pris et silencieusement absorbé. Partie de l'écriture conduit à la récupération de la conversation de l'état de dégradation, mais sans signal.`tempfile.mkstemp`, écrit dans,`fsync`- Je suis désolé .`os.replace`, le dernier en POSIX et Windows 上原子重命名──本课 `atomic_write`C'est ce qu'on fait.

**每次非幂等工具调用都要有幂等键。**智能体在调用工具后、为结果建立检查点前崩,恢复就会重试调用──读取安全,邮件、数据库插入、文件上传危险──模式是:`pending_calls.jsonl` Réessayer à l'heure du contrôle ID, il existe des sauts de modification et de l'utilisation de résultat de stockage.

**大型产物与状态分离。**Ne pas enregistrer CSV, enregistrement de dialogue ou générer des fichiers`agent_state.json` conserver le produit en un fichier, ou en un stockage de l'objet, l'état ne conserve que le chemin.

**事件溯源用于审计，快照用于恢复。**Chaque modification supplémentaire`state.events.jsonl`), à chaque fois.`state.json` Récupération du temps de rétablissement, ré-réouverture du temps de rétablissement  événements ultérieurs  Le coût du disque est plus élevé, mais il est possible de recharger le choix de l'intelligence, ce qui est indispensable à la mise en œuvre du cycle de rétablissement  Les postgrés utilisent le même système de rétablissement des données, même si les événements de la phase de rétablissement sont plus basses 

**迁移结构定义（Schema），否则拒绝加载。**整数 `schema_version`Il est possible de modifier le code de la page d'accueil en utilisant le code de la page d'accueil.`tools/migrate_state.py`Chaque démarrage et fonctionnement

## 实际应用(Utilisez-le)

Produit:

- **LangGraph 检查点存储器（Checkpointers）。**De même, les différents stockages. Le statut de la carte se maintiendra à SQLite. Postgres ou post-définition.
- **Letta 记忆块（Memory blocks）。**遵循结构定义 (Schema) du bloc de mémoire à long terme (第 14 阶段 · 08) ⋅
- **OpenAI Agents SDK 会话存储（Session store）。**Les données de l'établissement peuvent être prises en compte et peuvent être utilisées pour la définition de la structure.

## 交付成果(Envoyez-le)

`outputs/skill-state-schema.md`Pour le projet générer une structure JSON définie, séparément utilisé pour l'état et la table de tâches, en même temps que la génération d'une connexion à l'écriture d'atomes Python `StateManager`Et les travaux de construction sont en train de se dérouler.

## 练习(Les exercices)

1. 添加 `last_human_touch`时间──人工编辑后五秒内拒绝智能体写入──
2. 扩展验证器支持 `oneOf`, afin que les tâches puissent être des tâches de construction ou de révision de différents éléments nécessaires.
3. 添加 `schema_version`, écrivant v1 à v2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     `blockers`重命名为 `risks`Il y a une autre.
4. Pour le stockage de l'arrière-plan, transférez les fichiers locaux à SQLite, conservez `StateManager`L'API est en constante évolution.
5. Qu'est-ce qui se passe, comment le renommer ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 仓库记忆（Repo memory） | “笔记文件” | 按结构定义（Schema）存储在仓库跟踪文件中的状态 |
| 结构定义优先（Schema-first） | “校验输入” | 先定义契约，再写入，拒绝漂移 |
| 原子写入（Atomic write） | “重命名就行” | 写临时文件、fsync、重命名，防止部分失败造成损坏 |
| 迁移（Migration） | “结构定义升级” | 将 vN 状态转换为 v(N+1) 状态的脚本 |
| 权威记录系统（System of record） | “事实来源” | 工作台视为权威的产物 |

## 延伸阅读(Profondir la lecture)

- [JSON 结构定义（JSON Schema）规范](https://json-schema.org/specification.html)
- [LangGraph 检查点存储器（Checkpointers）](https://langchain-ai.github.io/langgraph/concepts/persistence/)
- [Letta 记忆块（Memory blocks）](https://docs.letta.com/v1-sdk/memory/memory-blocks)
- [Fast.io《AI 智能体状态检查点实践指南》（AI Agent State Checkpointing: A Practical Guide）](https://fast.io/resources/ai-agent-state-checkpointing/): priorité définir la structure, avoir des points de contrôle de la même nature
- [Fast.io《AI 智能体工作流状态持久化：2026 最佳实践》（AI Agent Workflow State Persistence: Best Practices 2026）](https://fast.io/resources/ai-agent-workflow-state-persistence/):并发控制、TTL、事件追溯源
- [Hive 问题 #6263：非原子 state.json 写入被静默忽略](https://github.com/aden-hive/hive/issues/6263): réel projet de mode de défaillance
- [eunomia《检查点/恢复系统：演进、技术、应用》（Checkpoint/Restore Systems: Evolution, Techniques, Applications）](https://eunomia.dev/blog/2025/05/11/checkpointrestore-systems-evolution-techniques-and-applications-in-ai-agents/): les points de contrôle/rétablissement des composants de base du système d'exploitation dans l'histoire du système intelligent
- [Indium《2026 年长时间运行 AI 智能体的七种状态持久化策略》（7 State Persistence Strategies for Long-Running AI Agents in 2026）](https://www.indium.tech/blog/7-state-persistence-strategies-ai-agents-2026/)
- [Microsoft Agent Framework，压缩（Compaction）](https://learn.microsoft.com/en-us/agent-framework/agents/conversations/compaction):厂商检查点管理器
- 第 14 阶段 · 08: calcul du bloc de souvenir et du sommeil
- Section 14 阶段 · 32: Le programme minimal des trois documents définis dans la structure
- Section 14 阶段 · 40: Selon la même structure définie
