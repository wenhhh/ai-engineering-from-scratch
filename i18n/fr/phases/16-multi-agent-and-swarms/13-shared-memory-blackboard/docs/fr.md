# 共享记忆与黑板模式(Memories partagées et schémas de tableau noir)

> 2026: Le système multi-intelligent est en deux façons:**消息池（Message pool）**, comme AutoGen GroupChat, MetaGPT, qui voit les messages de tous les propriétaires;**带订阅的黑板（Blackboard with subscription）**, tels que Context-Aware MCP、Matrix, Smartbody**记忆投毒（Memory poisoning）**Un corps intelligent apparaît dans des faits, les autres comme un contenu éprouvé, le taux de précision diminue progressivement, il est plus difficile de le tester que l'effondrement immédiat.

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~75 分钟

## 问题(Problem)

Le système de communication est un programme direct, mais il est à la fois extra-ordiné et réinventé par le biais d'un système de partage; il est en croissance illimitée et facile à injecter; il est extensible pour chaque projet de vision intelligent, mais le modèle de conception est lourd.

Un corps intelligent écrit son imagination dans un état de partage, tous ses lecteurs en bas le comprennent. Lorsque l'homme est découvert, la chaîne de raisonnement est déjà enfoncée dans cinq étapes, car c'est la troisième phrase la plus ancienne à écrire.

C'est le cas de la deuxième génération de faux, mais aussi structurelle: il manque de sources de traçabilité et de conception de mémoire partagée par des témoins indécrits, et finalement, il apparaîtra.

## 概念(Concept)

### 两种主要拓(Les deux principales topologies)

**完整消息池（Full message pool）。**Chaque appareil intelligent lit l'intégralité des messages, AutoGen GroupChat et MetaGPT utilise cette méthode.

```
agent-A ──写入──▶ ┌────────────────┐ ◀──读取── agent-D
                  │ 消息池         │
agent-B ──写入──▶ │                │ ◀──读取── agent-E
                  │（全局日志）    │
agent-C ──写入──▶ └────────────────┘ ◀──读取── agent-F
```

**带订阅的黑板（Blackboard with subscription）。**智能体声明感兴趣主题,底层只路由相关消息──CA-MCP(arXiv:2601.11595) 和矩阵 去中心化框架(arXiv:2511.21686) l'adoption de la même.

```
                  ┌─ 主题: prices ───┐
agent-A ──发布──▶ │                  │ ──▶ agent-D（已订阅）
                  ├─ 主题: orders ───┤
agent-B ──发布──▶ │                  │ ──▶ agent-E（已订阅）
                  ├─ 主题: alerts ───┤
agent-C ──发布──▶ │                  │ ──▶ agent-F（已订阅）
                  └──────────────────┘
```

### Chaque fois que chacun gagne

- Le nombre de personnes concernées est de 0,5%**完整消息池**Tout le monde voit tout, l'analyse de qui dit ce qui est simple.
- Les personnages sont nombreux, mais les personnages sont nombreux.**黑板**Le coût de la pollution est réduit.

Système de production fréquemment utilisé: niveau supérieur avec un petit groupe complet, niveau inférieur avec un tableau noir.

### Une mémoire empoisonnée, dans un scénario)

Il y a trois tâches de recherche: A est le chercheur, B est le résumé, C est l'analyseur.

1. Une page d'accueil, écrit dans l'état commun:  étude rapport
2. ページ实际说提升4.2%──A 幻觉出小数点错误──
3. B 读取共享状态后写:报告准确率大幅提升 42%
4. C 读取共享状态后写:建议采用,42% 提升具有变性──
5. Le dernier rapport cite 42% de chiffres qui n'ont jamais existé.

没有智能体崩,没有测试失败,系统工作了──幻觉通过共享状态从一个上下文进入所有下游推理──

### Pourquoi est-ce structurel ?

没有共享状态,A 的幻觉留在A 上下文中,下游重新获取或推导,可能发现错误――朴素共享状态让A 的上下文成为所有人的上下文,把幻觉变成事实――

 problème n'est pas le statut de partage en soi, mais plutôt**没有来源追踪、没有独立验证者的共享状态** Trois mesures à prendre:

1. **每次写入记录来源（Provenance）。**Chaque article de l'étude de la Bible contient des informations sur la façon dont les gens ont écrit et comment ils ont écrit.
2. **写入版本化并仅追加。**La rectification est de remplacer les nouvelles dispositions de l'ancien dossier, et non de mettre à jour l'original, le suivi de l'audit peut être conservé.
3. **至少保留一个不能写共享状态的智能体。**Il est donc possible qu'il soit égaré, mais il est possible qu'il soit confronté au registre de chaque source de contrôle et ne puisse pas être écrit, de sorte qu'il est déterminé qu'il ne sera jamais mis en état de réécriture partagée des faits de toxicomanie.

### 黑板先例(précédent de tableau noir, Hayes-Roth 1985)

黑板模式比 LLM 智能体早四十年──Hayes-Roth(1985,控制的黑板架构) description专职知识源(Knowledge Source) observer l'ensemble du blackboard、贡献局部解并触发其他知识源──2026年黑板(CA-MCP、Matrix) De même, il n'y a qu'un seul LLM 智能体成为知识源, JSON 块成为局部解──

### 投影与完整视图(Projection par rapport à vue complète)

Le tableau noir donne à chaque abonné une projection de la même étendue de thèmes.**逐智能体投影（Per-agent projection）**Pour le rôle déterminé, le tableau est un schéma de la fonction de réglage.

逐智能体投影扩展更远, mais nécessite un mode, sinon chaque suggestion de l'intelligence est en train de se réécrire 暂时投影──

### 写争用模式(Prouches de contenu écrit)

Il existe trois modes de fonctionnement:

- **串行写入者（Sequential writer，单生产者）。**Toutes les écritures sont réalisées par un coordiné intelligent, simple mais avec des bouteilles.
- **带版本的乐观并发（Optimistic concurrency）。**Chaque enregistrement a une version, la version ne s'écrit pas et ne se réessaye pas, c'est la technique classique de base de données.
- **主题分区（Topic partitioning）。**Les différents groupes intelligents ont des thèmes différents, il n'y a pas de différence entre les thèmes, mais il faut concevoir des limites de zone.

En effet, les programmes de formation en droit sont assez lents, les discussions sont rares, les échanges ne sont pas évidents.

### Il est possible de vérifier la valeur de la pièce.

Les mesures de réduction les plus importantes sont celles des auditeurs uniquement.

- 验证人与团队共享状态,读取黑板或消息池──
- 验证人没有共享状态写句柄, seulement pouvoir écrire un chemin de vérification indépendante.
- 验证者独立获取写入引用的来源,标记分歧──
- Les tests sont effectués par des personnes qui ont des capacités de détermination et de détermination.

没有隔离,验证输遇成为池中新条目, 受到污染的池污染验证人,验证人再污染验证结果──

```figure
swarm-blackboard
```

## 动手实现(Cachez-le)

`code/main.py`Utiliser la base de données Python pour réaliser deux types de développeurs, simplifier les attaques à la drogue et trois mesures de réduction.

- `MessagePool`:: Can complete read ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                                                                                                                                                                                                                                                 
- `Blackboard`Le sujet est:
- `ProvenanceEntry`: chaque fois que vous avez écrit un document (écrivain, timestamp, prompt_hash, source_uri)
- `PoisoningScenario`: 3 projets de recherche, Un petit nombre d'erreurs, imprimer le rapport final
- `Verifier`: Reobtenir source 、 marquer des incongrues ∞

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- 运行 1(无验证者): 42% de la réaction 传播到最终报告──
- 运行 2(有验证人): 验证人标记不一致,池标为旗,最终报告包含撤回声明。

## 实际应用(Utilisez-le)

`outputs/skill-memory-auditor.md`审计多智能体共享记忆设计的来源追踪、版本管理、验证者隔离──新架构投产前运行──

## 交付成果(Envoyez-le)

任何共享记忆设计都应:

- Chaque fois que vous écrivez,`(writer, timestamp, prompt_hash, tool_calls_cited, source_uri)`Il y a une autre.
- 日志仅追加──纠正是引用被取代记录的新条目──
- Au moins déployer un organisme intelligent à capacité d'accès indépendante.
- 验证输出走独立通道,不回共享池──
- 记录替代性写入占比,上升是幻觉模式的早期证据──

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, confirmer le 1er 传播幻觉, le 2er 发现它──
2. 增加第二幻觉:B 编编数据集大小──验证者应发现两者,无需专门为任何一个调校──
3. La batterie sera entièrement changée en fonction`prices`- Je suis là.`summaries`- Je suis là.`analyses`Sujet: Quels sont les problèmes qui rendent les injections plus difficiles, et quels ne les aident pas ?
4. 阅读 Hayes-Roth(1985,控制的黑板架构), trouver deux types de cours non discutés 、2026年系统可以受益的控制模式──
5. 阅读 CA-MCP(arXiv:2601.11595),把共享上下文存储映射到 `code/main.py`Quel est le nombre de langues originales qui ont été augmentées ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 消息池（Message pool） | “共享聊天历史” | 所有智能体读取的仅追加日志，完全透明，扩展差。 |
| 黑板（Blackboard） | “共享工作区” | 主题键控发布/订阅，订阅相关主题，扩展更远。 |
| 来源追踪（Provenance） | “谁写了什么” | 每次写入的元数据：写者、时间戳、提示词、来源。 |
| 记忆投毒（Memory poisoning） | “幻觉传播” | 一个错误进入共享状态，下游当成事实。 |
| 仅追加（Append-only） | “不原地更新” | 纠正用新条目取代旧条目，保留审计轨迹。 |
| 不可写验证者（Unwritable verifier） | “独立审计员” | 重新获取来源并标记不一致的只读智能体。 |
| 投影（Projection） | “限域视图” | 从全局状态计算的逐智能体视图，LangGraph 归约器是典型。 |
| 知识源（Knowledge Source） | “专职智能体” | Hayes-Roth 1985 年对黑板参与者的称呼。 |

## 延伸阅读(Profondir la lecture)

- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)Le mémoire est un problème de coordination.
- [CA-MCP：上下文感知多服务器 MCP（Context-Aware Multi-Server MCP）](https://arxiv.org/abs/2601.11595): coordonnés MCP 服务器的共享上下文存储
- [Matrix：去中心化多智能体框架（decentralized multi-agent framework）](https://arxiv.org/abs/2511.21686): sans centre d'éditeur
- [LangGraph 状态与归约器（state and reducers）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): projet de production par intelligence
- [Anthropic：如何构建多智能体研究系统（How we built our multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system): source et attestation du déploiement de production
