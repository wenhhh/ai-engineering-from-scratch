# 群聊与发言者选择(Chats de groupe et sélection de conférenciers)

> C'est le modèle de dialogue multi-intelligents qui est en plein essor: le corps intelligent ne sait pas se tenir dans un tableau statique, il ne répond qu'à un bloc de partage. AutoGen GroupChat et AG2 GroupChat sont des références pour la réalisation: AG2 Branch a conservé le GroupeChat de AutoGen v0.2 en termes de langage, AutoGen v0.4 est réécrit comme un modèle d'action d'événement (actrice) ￼￼Microsoft a transféré AutoGen en mode maintenance en février 2026, et a rejoint le Kernel sémantique ￼Monté Microsoft et les agents du cadre de travail de l'agence de Microsoft RC en février 2026.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(Problem)

工作流已知时,静态图 (图片) 长图) 很适合──但真实对话不是静态:编辑员有时问评审员,有时问研究员,有时问写作者──硬编码所有可能交往会导致边数爆炸──你需要*智能体对共享池作出反应*,由某函数决定谁接着说──

C'est le rôle de AutoGen GroupChat.

## 概念(Concept)

### La forme

```
              ┌─── 共享消息池 ─────┐
              │   m1  m2  m3  ...  │
              └─────────┬──────────┘
                        │（所有人读取全部消息）
      ┌─────────┬───────┼─────────┬─────────┐
      ▼         ▼       ▼         ▼         ▼
   智能体 A  智能体 B 智能体 C  智能体 D  选择器
                                             │
                                             ▼
                                     “下一发言者 = C”
```

Chaque corps intelligent voit tout le message. Chaque tour de la fonction de choix, décide le dernier éditeur.

### 三种选择器(Les trois saveurs sélectionnantes)

**轮询（Round-robin）。** Fixed cycle、 determination── avec N 线性扩展, mais ignorer sur le texte suivant: même si on discute de l'évaluation juridique, on se tourne vers le rédacteur en chef──

**LLM 选择（LLM-selected）。**调用 LLM 读取近期消息池,返回最适合的下一位发言人──感知上下文但慢,每轮多次 LLM 调用──这是AutoGen's默认方式──

**自定义（Custom）。**按需编写Python 函数──常见做法是LLM 选择加底规则,如编码者后总让验证者发言──

### L'API de l'agent conversiblement

```
agent = ConversableAgent(
    name="coder",
    system_message="You write Python.",
    llm_config={...},
)
chat = GroupChat(agents=[coder, reviewer, tester], messages=[])
manager = GroupChatManager(groupchat=chat, llm_config={...})
```

`GroupChatManager`持有选择机──智能体完成一轮后,管理器调用选择机返回下一个智能体,循环直至终止条件成立──

### - Je suis en train de vous dire.

3 modes habituels:

- **最大轮数。**Le nombre de roues est limité.
- **“TERMINATE”词元。**Le gestionnaire voit le poste.
- **目标达成检查。**Chaque tour de la course est terminé.

### 谱系:分支与合并(Ligne: fourches et fusions)

Au début de 2025, Microsoft a commencé à réécrire de manière significative AutoGen (v0.4) ⋅ communauté GroupChat de l'AutoGen v0.2 语义分支为 AG2, en conservant les API déjà intégrées des utilisateurs précoces ⋅

En février 2026, Microsoft a annoncé que AutoGen est en train de se développer.**Microsoft Agent Framework**Le concept de GroupeChat est conservé dans les deux directions, mais il est possible de réaliser des détails différents.

### GroupeChat 何時适合(Quand le GroupeChat est adapté)

- **涌现式对话。**Je ne veux pas être connecté à tous les autres.
- **角色混合任务。**Les éditeurs interrogent les chercheurs, les chercheurs interrogent les archivistes, les archivistes interrogent les éditeurs, le processus n'est pas orienté vers l'involontaire.
- **探索式解题。**Il est aussi un peu comme la tempête.

### 何时失败 (Quand elle échoue)

- **严格确定性。**LLM 选择器可能不一致, les mêmes提示词在不同运行中选出不同发言人──
- **迎合级联（Sycophancy cascade）。**Le plus confiant des éditeurs, il faut leur donner des conseils.
- **上下文膨胀（Context bloat）。**Chaque corps intelligent lise toutes les informations, 10 roues, 15 sections, avec des projections, limiter les images.
- **热点发言者（Hot speakers）。**Le choix de l'équipe de choix est un processus de communication qui entraîne un échange de mots.

### 群聊与监督者 (en groupe avec le superviseur)

Comme dans le texte original, différentes paramètres:

- 监督者:一个智能体规划,其他执行――选择器就是一个智能体规划者应做什么──
- 群聊: Tous les êtres intelligents, les sélectionneurs sont des fonctions du groupe commun.

Les deux utilisent le 4e langage du cours.

```figure
swarm-speaker
```

## 动手实现(Cachez-le)

`code/main.py`Il est également possible de choisir les différents types de programmes de formation en ligne, en utilisant les critères de base de la mise en œuvre de Groupe Chat.`TERMINATE`Je suis en train de vous dire:

演示印两种变体的对话记录和选择器决策轨迹──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Utilisez-le)

`outputs/skill-groupchat-selector.md`Pour déterminer la configuration des tâches GroupChat 选择器:轮询、LLM 选择或自定义,以及使用哪些输入(近期消息、智能体专长、发言轮数)

## 交付成果(Envoyez-le)

检查清单:

- **最大轮数上限。**始终设置, tâche typique de 10-20 rounds
- **发言均衡指标。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- **终止词元。** `TERMINATE`Ou un test spécial intelligent.
- **投影或限域记忆。**Après environ 10 minutes, ne considérez que les images limitées de chaque organe intelligent, pour éviter l'inflation de la liste ci-dessus.
- **选择器日志。**LLM 选择式变体同时记录输入与选择, sinon ne peut être modifié.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`Les questions de formation et de formation en droit sont-elles les principales ?
2. Dans le sélectionneur, ajoutez à chaque ordinateur le plus grand nombre de fois de parole, observez l'impact sur les enregistrements de conversation.
3.  réaliser l'objectif de finalisation: le réviseur retourne à l'approuvé l'arrêt .
4. 阅读 AutoGen 稳定版 GroupeChat 文档(https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/group-chat.html），指出 `GroupChatManager`默认选择器──
5. 阅读 AG2 仓库(https://github.com/ag2ai/ag2），比较V0.2 GroupChat 和 v0.4 事件驱动版──v0.4 增加了哪种具体性质(吞吐量、容错、可组合性?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 群聊（GroupChat） | “智能体同处聊天室” | 共享消息池 + 选择函数，AutoGen / AG2 原语。 |
| 发言者选择（Speaker selection） | “谁接着说” | 选择下个智能体的函数，轮询、LLM 选择或自定义。 |
| GroupChatManager | “会议主持人” | 持有选择器并循环轮次的 AutoGen 组件。 |
| ConversableAgent | “基础智能体” | AutoGen 基类，可发送和接收消息的智能体。 |
| 终止词元（Termination token） | “‘停止’词” | 结束聊天的哨兵字符串，通常为 `TERMINATE`。 |
| 热点发言者（Hot speaker） | “一个智能体主导” | 选择器反复选择同一智能体的故障模式。 |
| 上下文膨胀（Context bloat） | “池无限增长” | 每个智能体读取所有历史消息，上下文随轮次增长。 |
| 投影（Projection） | “限域视图” | 共享池面向特定角色的视图，防止上下文膨胀。 |

## 延伸阅读(Profondir la lecture)

- [AutoGen 群聊文档（group chat docs）](https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/group-chat.html): pour réaliser
- [AG2 仓库（AG2 repo）](https://github.com/ag2ai/ag2): communauté prolongée de AutoGen v0.2
- [Microsoft Agent Framework 文档（docs）](https://learn.microsoft.com/en-us/agent-framework/): Rédacteur en chef, 2026
- [AutoGen v0.4 发布说明（release notes）](https://microsoft.github.io/autogen/stable/): événement motivateur
