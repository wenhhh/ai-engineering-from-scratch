# 记忆块与休眠时计算(Blocs de mémoire et calcul du temps de sommeil)

> Le modèle peut être modifié directement par le bloc de mémoire; le bloc de mémoire est divisé en blocs de mémoire utiles; le bloc de mémoire est divisé en blocs de mémoire; le bloc de mémoire est divisé en blocs de mémoire; le bloc de mémoire est divisé en blocs de mémoire; le bloc de mémoire est divisé en blocs de mémoire; le bloc de mémoire est divisé en blocs de mémoire; le bloc de mémoire est divisé en blocs de mémoire; le bloc de mémoire est divisé en blocs de mémoire; le bloc de mémoire est divisé en blocs de mémoire pendant le repos.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Il est également connu pour avoir été le premier à avoir réalisé un album de rock rock de la même année.
- 解释记忆块模式: utilisateur块(Human block) 角色设定块(Persona block) et utilisateur auto-définition de bloc sont des objets de type égal à la même taille.
- 描述什么是休眠时计算 (计算睡眠时间) 、为什么它位于外关键路径,以及为什么它可以使用比主智能体更强的模型──
- Réaliser un cycle de double intelligence, le principal intelligence et l'application, le sommeil, le référencement entre les blocs de mémoire.

## 问题(Le problème)

MemGPT (第 07 课) a résolu le flux de contrôle de la mémoire virtuelle, mais trois problèmes se sont posés dans la production:

1. **延迟（Latency）。**Chaque opération de mémoire est sur un chemin clé. Si l'utilisateur attend, le corps intelligent doit également couper, résumer ou coordonner les conflits, la latence de la queue augmente.
2. **记忆腐化（Memory rot）。**写入不断积累, les faits rejetés sont toujours conservés, les recherches sont inondées.
3. **结构丢失（Structure loss）。**Le tableau de bord du fichier ne peut pas exprimer le bloc utilisateur toujours en cours de lecture; le rôle de fichier est toujours en cours de lecture; le bloc de tâche est en cours de lecture.

Letta(letta.com) est l'original MemGPT  projet de 2024 nom de plateforme adopté, le modèle dans le papier est toujours appelé MemGPT; Letta V1 de 2026 réécrit est une étape indépendante ultérieure.

## 概念(Le concept)

### 3 niveaux

| 层级 | 范围 | 存放位置 | 写入者 |
|------|-------|----------------|------------|
| 核心（Core） | 始终可见 | 主提示词内部 | 智能体工具调用 + 休眠时重写 |
| 回忆（Recall） | 对话历史 | 可检索 | 自动记录轮次 |
| 归档（Archival） | 任意事实 | 向量 + KV + 图 | 智能体工具调用 + 休眠时摄入 |

Le niveau central de mémoire de la MemGPT est le dernier niveau de dialogue, le niveau de mémoire est le dernier niveau de la mémoire de la MemGPT, le niveau de mémoire est le dernier niveau de la mémoire de la MemGPT.

### 记忆块(blocs de mémoire)

Le bloc est un type de type à niveau central, à durée déterminée, éditable.

- **用户块（Human block）**: Facts about user, tels que le nom, le rôle, les préférences, les objectifs.
- **角色设定块（Persona block）**Le concept de soi de l'intelligence, tel que l'identité, le langage, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, le contenu, etc.

Letta le diffuse à des utilisateurs de définition personnelle.`Task`块、保存代码库事实 `Project`块、保存硬约束的 `Safety`Chaque pièce a un`id`- Je suis là.`label`- Je suis là.`value`- Je suis là.`limit`(symbole sur limite)`description`(Laissez le modèle savoir comment l'éditer)

块可通过工具接口编辑:

- `block_append(label, text)`
- `block_replace(label, old, new)`
- `block_read(label)`
- `block_summarize(label)`: comprimé près de la limite supérieure de blocs

### 休眠时计算 (compteur du sommeil)

Letta a augmenté cette capacité en 2025: à l'arrière-plan, en dehors des chemins clés, il y aura un deuxième système intelligent.`learned_context`写入共享块,并整合归档记录或使其失效──

Les caractéristiques qui en découlent comprennent:

- **没有延迟代价（No latency cost）。**Il n'y a pas besoin d'attendre l'opération de mémoire.
- **允许使用更强模型（Stronger model allowed）。**Le corps intelligent peut utiliser un modèle plus cher, plus lent, car il n'est pas retenu.
- **自然的整合时机（Natural consolidation window）。**Les utilisateurs ne sont pas en attente, effectuent un dépôt, et les faits qui ont été réfutés sont inefficaces.

Cette forme est similaire à celle des hommes: faire des tâches, dormir, se souvenir de longue durée en pleine nuit.

### Origines de la raison

Letta V1`letta_v1_agent`,2026) abandonné `send_message`/ cœur et intérieur `Thought:`词元,转向原生推理――Réponses API(OpenAI) 和带扩展思考的 Messages API(Anthropoïque) dans le cadre de l'élaboration de la méthode de production, de l'élaboration de la méthode de production et de la mise en œuvre de la méthode de production.

### C'est un modèle qui va mal.

- **块膨胀（Block bloat）。**无限调用 `block_append` bientôt atteindra la limite supérieure avant d'être inscrit dans le bloc résumé
- **静默偏移（Silent drift）。**Le corps intelligent principal ne remarque jamais la version ajoutée du bloc et présente des différences dans sa trajectoire.
- **整合投毒（Poisoned consolidation）。**Le système intelligent pendant le sommeil sera intégré au niveau central après le traitement du contenu accessible à l'attaquant.

```figure
memory-blocks
```

## 动手实现(Cachez-le)

`code/main.py`实现:

- `Block`:id、étiquette、valeur、limite、description。
- `BlockStore`:增删改查(CRUD) avec `near_limit(label)`- Le système de sécurité
- 两个脚本化智能体:`PrimaryAgent`处理轮次,`SleepTimeAgent`Dans le même temps,
- 轨迹展示三轮对话及块写入,再展示一次休眠时处理,对块进行总结并使一个过时事实失效──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

Le dossier montre la division des tâches: la première fois, la réponse rapide et la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale, la rédaction initiale et la rédaction initiale.

## 实际应用(Utilisez-le)

- **Letta**(letta.com) fournir une référence à la réalisation, à la gestion ou à l'utilisation de la gestion.
- **Claude Agent SDK 技能（Skills）**Les compétences sont nommées, versions, blocs de commandes, intelligents et chargés.
- **自定义构建（Custom builds）**适合希望掌控后端存储的团队――采用Letta API 契约,方便后迁――

## 交付成果(Envoyez-le)

`outputs/skill-memory-blocks.md`Pour le fonctionnement arbitral, le système de blocage Letta est généré pendant la période de sommeil, y compris les règles de sécurité et la connexion de référence.

## 练习(Les exercices)

1. 添加 `block_summarize`工具, dans `near_limit` retourner vrai , remplacer le résumé généré par le modèle par la valeur de bloc
2. Pour le classement de l'écriture de l'écriture, le texte est remplacé par un texte de référence.
3. Pour blocs ajoutés, chaque fois que vous écrivez, vous avez enregistré des valeurs et des différences.`block_history(label)`Je suis un homme intelligent.
4. Les écrits sont considérés comme incroyables lorsqu'ils sont en sommeil.
5. 将例迁为使用Letta API(`letta_v1_agent`• • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • •

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 记忆块（Memory block） | “可编辑提示词章节” | 核心记忆中带类型、持久、可由 LLM 编辑的片段 |
| 用户块（Human block） | “用户记忆” | 关于用户的事实，固定在核心层 |
| 角色设定块（Persona block） | “智能体身份” | 自我概念、语气、约束，固定在核心层 |
| 休眠时计算（Sleep-time compute） | “异步记忆工作” | 第二个智能体在关键路径之外进行整合 |
| 核心 / 回忆 / 归档（Core / Recall / Archival） | “层级” | 三层记忆划分：始终可见 / 对话 / 外部 |
| 块上限（Block limit） | “容量上限” | 每块的字符限制，会强制触发总结 |
| 原生推理（Native reasoning） | “思考通道” | 提供商级推理输出，不是提示词级 `Thought:` |
| 已学习上下文（Learned context） | “休眠输出” | 休眠时智能体写入共享块的事实 |

## 延伸阅读(Profondir la lecture)

- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks)Le modèle de bloc.
- [Letta，休眠时计算博客（Sleep-time Compute）](https://www.letta.com/blog/sleep-time-compute)Une autre approche:
- [Letta，重新设计智能体循环（Rearchitecting the Agent Loop）](https://www.letta.com/blog/letta-v1-agent)Il est écrit:
- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560)Elle est née.
