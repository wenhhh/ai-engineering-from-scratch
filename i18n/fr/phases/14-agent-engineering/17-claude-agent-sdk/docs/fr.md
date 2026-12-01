# 库形式的执行框架:子智能体与会话存储(Le harnais en tant que bibliothèque  Subbagents et magasin de sessions)

> Comme le KLAUDE AGENT SDK est un exemple de référence, à savoir la forme de la bibliothèque du KLAUDE CODE  Exécution du KLAUDE Codes  Harness, fournissant des outils intégrés  pour les enfants intelligents 子、 W3C  Trace propagation et prolongation des conversations .

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 10（技能库）
**Time:** 约 75 分钟

## Objectifs d'apprentissage)

- 解释Anthropic Client SDK(original API) et Claude Agent SDK(执行框架形式)
- 描述子智能体 (subject) 的并行化与上下文隔离作用,以及何时使用它们──
- 列出 Python SDK 的会话存储接口(`append`- Je suis là.`load`- Je suis là.`list_sessions`- Je suis là.`delete`- Je suis là.`list_subkeys`), l'exposé `--session-mirror`Le rôle de la société
- Utiliser la bibliothèque standard pour réaliser un cadre d'exécution, contenant des outils intégrés, avec des sous-intelligents isolés sur la base de la création, du cycle de vie et du stockage des sessions.

## 问题(Le problème)

Le premier programme de formation en logiciel de formation professionnelle (API) ne fournit qu'une seule série de requêtes et de réponses. La production de systèmes intelligents nécessite également des outils d'exécution.

## 概念(Le concept)

### 客户端 SDK et smart体 SDK(Client SDK et agent SDK)

- **客户端 SDK（Client SDK，`anthropic`）。**Les messages originaux API── cycle、 outils et état sont à vous de répondre──
- **智能体 SDK（Agent SDK，`claude-agent-sdk`）。**L'équipe de gestion de la gestion des données et de la gestion des données est un groupe de travail spécialisé dans la gestion des données et de la gestion des données.

### Infrastructure de construction

Le SDK 开箱即用地 fournit 10 différents outils, y compris les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, les documents, etc.

### 子智能体(Subagents)

Le document anthropologique décrit deux usages:

1. **并行化（Parallelization）。**Il est également possible de déployer des tâches indépendantes.
2. **上下文隔离（Context isolation）。**子智能体 utilisent leurs propres fenêtres de texte ci-dessus, seulement les résultats retournent à l'éditeur, conservant le budget de texte ci-dessus.

Python SDK recent期增加了 `list_subagents()`- Je suis là.`get_subagent_messages()`, pour lire les enregistrements de dialogue de l'enfant intelligent.

### 会话存储 (en anglais seulement)

协议 avec TypeScript pour:

- `append(session_id, message)`Une nouvelle.
- `load(session_id)`: rétablir le dialogue
- `list_sessions()`Je suis en train de vous parler.
- `delete(session_id)`Il est également connu pour avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à avoir été le premier à le faire.
- `list_subkeys(session_id)`:列出子智能体键──

`--session-mirror`(CLI 标志) lors de l'émergence d'un flux de données de dialogue, le projet est transféré dans des fichiers externes afin de pouvoir être modifié.

### - Je suis un homme.

Pour les enfants:

- `PreToolUse`- Je suis là.`PostToolUse`: mettre en œuvre ou mettre en œuvre des outils d'audit
- `SessionStart`- Je suis là.`SessionEnd`: initialisation et nettoyage
- `UserPromptSubmit`: dans le modèle voir l'utilisateur avant de traiter le
- `PreCompact`: dans le texte ci-dessous
- `Stop`Le corps intelligent est en train de sortir.
- `Notification`: par le long de la route

Les projets de recherche et de formation sont également proposés par le programme de recherche et de formation.

### W3C 追踪上下文(W3C contexte de trace)

调用方当前活跃的OTel 跨度通过W3C 追踪上下文头传播到CLI 子进程──整个多进程执行过程在后端呈现为同一条追踪──

### Claude a géré les agents

托管替代方案 测试版请求头 `managed-agents-2026-04-01`•■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■

### 模式的失效点(Là où ce modèle va mal)

- **子智能体过量创建（Subagent over-spawn）。**Pour 100 petites tâches de création de 100 petits équipements intelligents, de vente et de distribution, il faut les transformer en lots.
- **钩子膨胀（Hook creep）。**Chaque équipe augmente son temps de démarrage avec son accélération.
- **会话膨胀（Session bloat）。**L'équipe de la société de l'économie mondiale a été créée pour la première fois en 2008.`list_sessions`Avec la stratégie de l'époque.

```figure
ae-subagent-isolation
```

## 动手实现(Cachez-le)

`code/main.py`Utilisation de la norme de mise en œuvre de la forme de base du SDK:

- `Tool`- Je suis là.`ToolRegistry`, intérieur `read_file`- Je suis là.`write_file`- Je suis là.`list_dir`Il y a une autre.
- `Subagent`Il y a aussi des résultats de recherche.
- `SessionStore`: ajouter, charger, mettre en ligne, supprimer, mettre en ligne
- `Hooks`- Le numéro de la liste:`pre_tool_use`- Je suis là.`post_tool_use`- Je suis là.`session_start`- Je suis là.`session_end`Il y a une autre.
- 演示: principal intelligent corps并行创建 3 个相互隔离的子智能体,汇总结果并持久化会话──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

追踪展示子智能体的上下文隔离(编排器上下文大小保持有界) 子执行和会话持久化──

## 实际应用(Utilisez-le)

- **Claude Agent SDK**: adapté à Claude pour la première fois, souhaitant adopter le Code Claude 执行框架 (en anglais)
- **Claude Managed Agents**: adaptation à la gestion de longue durée
- **OpenAI Agents SDK**(第 16 课): orienté vers les produits du même type que OpenAI.
- **LangGraph + 自定义工具**: adapté à la situation de l'utilisation de l'état de l'image

## 交付成果(Envoyez-le)

`outputs/skill-claude-agent-scaffold.md`Pour Claude Agent SDK  appliquer à construire des structures, contenant des systèmes intelligents, des fils, des sessions de stockage, des serveurs MCP et des réseaux de suivi W3C.

## 练习(Les exercices)

1. 添加子智能体创建器,将20 tâches分批处理,每批并行运行5个子智能体――与每任务创建一个子智能体相比,测量编排器上下文大小――
2.  réaliser `PreToolUse`Je suis là.`write_file`调用限速: chaque réunion chaque minute 5 fois.
3. - Je suis là .`list_subkeys`Qu'est-ce que le fond de la planche ?
4. Le processus expérimental sera porté à la réalité.`claude-agent-sdk`Quel est le nombre de pages de Python ?
5. Dans quelles circonstances passer de l'auto-administration à la gestion ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体 SDK（Agent SDK） | “库形式的 Claude Code” | 执行框架（Harness）的组成：工具、MCP、钩子、子智能体和会话存储 |
| 子智能体（Subagent） | “子代理” | 独立上下文、独立预算；结果逐层返回 |
| 会话存储（Session store） | “对话数据库” | 持久化、加载、列出、删除对话轮次，并级联处理子智能体 |
| 钩子（Hook） | “生命周期回调” | 覆盖工具前后、会话、提示词提交、压缩及停止 |
| W3C 追踪上下文（W3C trace context） | “跨进程追踪” | 父跨度传播到 CLI 子进程 |
| Managed Agents | “托管执行框架（Harness）” | 由 Anthropic 托管的长时间异步工作 |
| `--session-mirror` | “对话记录镜像” | 将流式产生的会话轮次写入外部文件 |
| MCP 服务器（MCP server） | “工具接口” | 挂载到智能体的外部工具或资源来源 |

## 延伸阅读(Profondir la lecture)

- [Claude Agent SDK 概览](https://platform.claude.com/docs/en/agent-sdk/overview)Claude Code de la forme de la bibliothèque
- [Anthropic《使用 Claude Agent SDK 构建智能体》（Building agents with the Claude Agent SDK）](https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk): mode de production
- [Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview): le système de gestion
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/): pour le traitement des problèmes
