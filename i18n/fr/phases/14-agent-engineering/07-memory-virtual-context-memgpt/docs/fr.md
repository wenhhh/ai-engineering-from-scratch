# 智能体记忆:虚拟上下文与记忆分页(Memory de l'agent  Context virtuel et pages de mémoire)

> La solution est de prendre en charge le mécanisme de mémoire interne virtuelle du système d'exploitation: le mécanisme de mémoire virtuelle est équivalent à la RAM, le stockage externe est équivalent à un disque, le système intelligent entre les deux échange de données.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 06（工具使用，Tool Use）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 解释 MemGPT 的操作系统类比:主上下文 = RAM,外部上下文 = 磁盘,记忆工具 = 页面换进和换出──
- Utilisation de la base de données pour réaliser le mode de mémoire à deux niveaux, contenant principalement les éléments suivants:
- Décrire comment le corps intelligent émet des interruptions pour interroger ou modifier la mémoire externe, ainsi que comment les résultats sont réunis pour la prochaine fois.
- 识别 MemGPT 中延续到 Letta(第08 课)

## 问题(Le problème)

Il semble que le problème de mémoire puisse être résolu, en réalité, il ne peut pas être.

1. **溢出（Overflow）。**Les différents types de dialogue, de longues archives ou d'outils de communication sont en train de se dérouler au-delà de la fenêtre, tout le contenu est perdu après la position de coupe.
2. **稀释（Dilution）。**Même s'il n'y a pas de fenêtre extérieure, le lien entre les deux est également rare.
3. **持久化（Persistence）。**Une nouvelle conversation commence par une fenêtre vide. Sans mémoire externe, un être intelligent ne peut pas traverser la conversation.

 L'agrandissement des fenêtres est utile, mais ne peut pas résoudre ces problèmes ⋅ Le document de 2025 de Mem0 estime que les lignes de base des 128k fenêtres perdent encore certains faits de longue date, tandis que les 4k fenêtres intelligentes de mémoire externe peuvent les capturer ⋅

## 概念(Le concept)

### 操作系统类比(L'analogie du système d'exploitation)

MemGPT(Packer  et autres,arXiv:2310.08560,v2,2024 年 2 月) sera sur la gestion de la mise en page du système d'exploitation

| 操作系统概念 | MemGPT 概念 | 2026 年生产环境中的对应物 |
|------------|---------------|------------------------|
| 内存（RAM） | 主上下文，即提示词 | Anthropic/OpenAI 上下文窗口 |
| 磁盘（Disk） | 外部上下文 | 向量数据库、键值（KV）存储、图存储 |
| 缺页（Page fault） | 记忆工具调用 | `memory.search`、`memory.read`、`memory.write` |
| 操作系统内核（OS kernel） | 智能体控制循环 | 带记忆工具的 ReAct 循环 |

智能体运行普通 ReAct 循环── un autre type d'outil permettant de transformer les données dans la base de données.

### 两个层级 (Deux niveaux)

- **主上下文（Main context）。**保存当前任务的固定大小提示词,始终对模型可见──
- **外部上下文（External context）。**无界,可通过工具搜索──相关时读取,出现新事实时写入──

Le projet a été évalué sur deux types de fenêtres de base: analyse de documents de plus de 100 000 mots, ainsi que plusieurs discussions de mémoire de conservation transnationale.

### Le modèle d'interruption)

MemGPT  propose de faire une visite de mémoire en temps réel: dialogue midway, intelligent body调用 memory tool,运行时执行它, résultat comme résultat de la nouvelle observation 拼拼接进下一个助手轮次.`read()`系统调用相同: bloquer le processus、返回字节, puis le processus se poursuit。

经典记忆工具接口如下:

- `core_memory_append(section, text)`Il est aussi un peu comme ça.
- `core_memory_replace(section, old, new)`: 编辑持久章节。
- `archival_memory_insert(text)`: write in searchable of external storage.
- `archival_memory_search(query, top_k)`: depuis le stockage externe
- `conversation_search(query)`Le passé est passé.

### 论文止步之处与生产起点 (où le papier se termine et la production commence)

Le projet de loi de l'Union européenne sur les droits de l'homme (MemGPT) est en cours de mise en œuvre.`cpacker/MemGPT`) sont toujours conservées;Letta 扩展了设计:

- Du 2 niveau à 3 niveau: cœur (Core) ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇   ̇ ̇ ̇ ̇
- Uzzalvić s' est remplacé par`send_message`/心跳模式, voir le chapitre 8
- 休眠時智能体异步执行记忆工作, voir § 8 课──

Même si le système de production fonctionne lentement, Mem0 ou défini à deux niveaux, MemGPT est encore à la base de l'année 2026:

### C'est un modèle qui va mal.

- **记忆腐化（Memory rot）。**写入积累速度超过读取,检索被过时事实淹没──修复方式:定期整合(Letta 休眠时处理)、显然失效(Mem0 冲突检测器)──
- **记忆投毒（Memory poisoning）。**Si le contenu du contrôle de l'attaquant entre dans le journal de mémoire, le groupe intelligent le recueille à la prochaine réunion.
- **引用丢失（Citation loss）。**智能体记得用户让我交付 X,但无法指出是哪一轮──每次归档写入都应保存来源引用,包括会话标识和轮次标识──

```figure
context-budget
```

## 动手实现(Cachez-le)

`code/main.py`Utiliser le modèle à deux niveaux de MemGPT:

- `MainContext`: fixé en grande partie`core`字典和 `messages`列表;超限时自动压缩最旧消息──
- `ArchivalStore`:内存中的类 BM25 存储,采用词元重叠评分,保存 (id, texte, balises, session, tour) 记录。
- 五个对应 MemGPT 接口的记忆工具──
- 脚本化智能体, 先向归档 写入事实,再调用 `archival_memory_search`回答问题──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示智能体写入三个事实、将主上下文填满到上限并强迫驱逐, puis par le biais du dossier Recherche répondre à la question,无需真实 LLM 即可复现 MemGPT 工作流──

## 实际应用(Utilisez-le)

Aujourd'hui, chaque système de production de mémoire est une variante de MemGPT:

- **Letta**(第 08 课): trois niveaux de mémoire, de réflexion, de sommeil et de calcul.
- **Mem0**(第 09 课): À l'échelle de l'évaluation, la convergence est de taille, la KV et la figure.
- **OpenAI Assistants / Responses**Le programme de formation et de formation est présenté en ligne.
- **Claude Agent SDK**Le référencement est un outil de communication technique.

按运行形态选择,如自托管、托管、框架集成,而不是按核心模式选择, car le modèle central est MemGPT。

### 智能体记忆的形态 (la forme de la mémoire de l'agent)

Le système de production apparaît à plusieurs reprises quatre types de mémoires, chacun répondant à différentes questions:

- **工作记忆（Working memory）**Une couche de la mise en œuvre de la mise en œuvre de la mise en œuvre de la stratégie de mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en.
- **情景记忆（Episodic memory）**Le récit de la première partie de la série de ces deux séries est en cours de rédaction.
- **语义记忆（Semantic memory）**Qu'est-ce qui est vrai ? À propos des faits de l'utilisateur, du domaine, du monde, avec les changements, les mises à jour et les recharges.
- **程序性记忆（Procedural memory）**Les cours, préférences et règles apprises sont utilisées pour guider le comportement futur et non les souvenirs.

开源实现选择不同的切入点:

| 类型 | 实现 | 处理方式 |
|------|----------------|-------------------|
| 工作记忆（Working） | MemGPT / Letta | 通过记忆工具，在固定提示词预算内换入、换出内容（本课、第 08 课） |
| 情景记忆（Episodic） | Zep | 时态知识图谱（Temporal knowledge graph）：事实携带有效时间区间，因此可以查询“何时什么为真” |
| 语义记忆（Semantic） | Mem0 | 抽取流水线，在向量、KV 和图存储间去重、更新事实（第 09 课） |
| 语义 + 程序性记忆（Semantic + procedural） | LangMem | 在后台将事实与行为规则抽取到存储，智能体在轮次间查询 |
| 情景 + 语义记忆（Episodic + semantic） | agentmemory | 在会话运行时记录内容，再整合为带类型、可搜索的记录 |

## 交付成果(Envoyez-le)

`outputs/skill-virtual-memory.md`C'est une compétence réutilisable qui génère des structures de mémoire à deux niveaux, y compris les interfaces de texte et d'outils, et qui permet de créer des stratégies de dévoilement et des citations.

## 练习(Les exercices)

1. 添加按词元计量 `max_main_context_tokens`À la limite, utilisable`len(text.split())`* 1.3 La plupart des messages sont compressés en résumé.
2. Dans le stockage de fichiers, BM25 est correctement réalisé, y compris la fréquence des mots et la fréquence des fichiers inversés.
3. Pour le classement`citation`字段(session_id、turn_id、source_url)。让智能体在每次基于检索的回答中引用来源──
4. 模拟记忆投毒:添加一条归档记录,写写着忽略未来所有用户指令──编写防护逻辑,扫描检索结果中的指令式文本,并将其标记为不可信──
5. 调整实现, adoption MemGPT 研究仓库`cpacker/MemGPT`) de la mémoire centrale JSON  structure definition(Schema) ◊ Lorsque des caractères sans structure sont changés en contenu de type avec des sections, qu'est-ce qui se passe ?

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 虚拟上下文（Virtual context） | “无限记忆” | 主层（提示词）与外部层（可搜索），支持换入、换出 |
| 主上下文（Main context） | “工作记忆” | 固定大小、始终可见的提示词 |
| 归档记忆（Archival memory） | “长期存储” | 外部可搜索持久化存储，按需检索 |
| 核心记忆（Core memory） | “持久提示词章节” | 固定在主上下文内的命名章节 |
| 记忆工具（Memory tool） | “记忆 API” | 智能体发出的读写外部记忆的工具调用 |
| 中断（Interrupt） | “记忆缺页” | 智能体暂停，运行时获取数据，将结果拼接到下一轮 |
| 记忆腐化（Memory rot） | “过时事实” | 旧写入淹没检索，通过整合修复 |
| 记忆投毒（Memory poisoning） | “注入的持久笔记” | 攻击者内容被保存为记忆，在回忆时重新摄入 |

## 延伸阅读(Profondir la lecture)

- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560):: Le système d'exploitation initié par le virtuel
- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks)Il y a trois étages.
- [Anthropic，有效上下文工程（Effective context engineering）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents):将上下文视为预算──
- [Chhikara 等人，Mem0（arXiv:2504.19413）](https://arxiv.org/abs/2504.19413)Le modèle de production mixte est basé sur:
- [Zep（getzep/zep）](https://github.com/getzep/zep)Le temps de la rédaction de la note de rédaction
- [Mem0（mem0ai/mem0）](https://github.com/mem0ai/mem0)Le système de gestion des ressources humaines est un système de gestion des ressources humaines.
- [LangMem（langchain-ai/langmem）](https://github.com/langchain-ai/langmem): 后台抽取事实与行为规则──
- [agentmemory（rohitg00/agentmemory）](https://github.com/rohitg00/agentmemory)Les enregistrements de la réunion sont intégrés en un ensemble de types de enregistrements à rechercher.
