# 混合记忆:向量 + 图 + KV(mémoire hybride: vecteur + graphique + KV)

> 混合记忆 (hybride memory)并行运行三种储存:向量用于语义相似度,键值(KV)用于快速事实查询,图用于实体关系推理,再由评分层在检索时融合结果──这是广泛使用的生产外部记忆模式;Mem0(Chhikara 等人,2025) est l'une des réalisations de référence──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）、阶段 14 · 08（Letta 记忆块，Letta Blocks）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Expliquer pourquoi un seul stockage, qu'il s'agisse de la taille, du graphique ou du KV, ne suffit pas à répondre aux besoins de mémoire intelligentes.
- Découvrez les trois types de mémoires et les objectifs de chaque optimisation.
- 描述 Mem0的融合评分(Fusion scoring):相关性, importance, courte durée, ainsi que pourquoi il est une structure de plus en plus puissante et non plus de niveau.
- Avec des normes pour réaliser le système de mémoire de jeu,`add()`写入全部三种储存,`search()`Le résultat de la fusion

## 问题(Le problème)

Chaque type de stockage ne convient qu'à une des trois catégories de requêtes:

- **语义相似度（Semantic similarity）**La semaine dernière, nous avons discuté de quels problèmes de déviation des corps intelligents ?
- **事实查询（Fact lookup）**Le nombre de téléphones utilisateurs est-il ?
- **关系推理（Relationship reasoning）**: Quels clients partagent le même compte ? 图占优,向量和KV 无法回答

Les trois types de requêtes sont envoyées par le 生产智能体会 lors d'une même réunion.`add`- Je suis là.`search`接接后连接三者, encore une fois en fonction de l'évaluation les fusionner.

## 概念(Le concept)

### 三种存储并行(trois magasins en parallèle)

Mem0(arXiv:2504.19413,2025 年 4 月) 执行`add(text, user_id, metadata)`时:

1. Le processus de candidature est basé sur le processus de dépistage des candidatures.
2. Pour chaque cas, il faut utiliser le système de recherche.
3. Pour chaque fait écrire dans KV 存储,以 (user_id, fact_type, entité)$O(1)$- Je vous en prie.
4. Pour chaque cas, une enquête de soutien est effectuée.

 exécuter `search(query, user_id)`时:

1. Pour le stockage de la quantité de réserve, le résultat est de retourner à la hauteur de la réserve.
2. KV 存储按从查询推导出的 (user_id, type, entité) 键返回直接命中──
3. 图库返回从查询实体可达的子图. 图库返回从查询实体可达的子图.
4. 评分层融合三者──

### 融合评分(Précédents de fusion)

```
score = w_relevance * relevance(q, record)
      + w_importance * importance(record)
      + w_recency * recency(record)
```

- **相关性（Relevance）**: émetteur de ressemblance de rythme, KV  exact match, diagramme de roue, poids
- **重要性（Importance）**Il y a des faits plus importants, comme le nom, le nom, la politique.
- **近期性（Recency）**: une diminution de l'indice en fonction du temps d'écriture ou de lecture précédent.

权重按产品调整──聊天智能体提高 `w_recency`, 合规智能体提高 `w_importance`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`w_relevance`Il y a une autre.

### Mem0g avec le temps de la réflexion

Mem0g 增加冲突检测器──新事实与已有边境矛盾时,已有边境被标记为无效,但不删除──时态查询,例如用户三月份居住在哪个城市?,遍历指定时间有效的子图──

C'est le comportement de classe de conformité promulgué par le Letta 失效处理模式.

### 基准测试数字(numéros de référence)

Mem0 论文报告了以下结果(2025):

- **LoCoMo**(长对话记忆): 91.6
- **LongMemEval**(长时程情景记忆): 93.4
- **BEAM 1M**Le nombre de personnes concernées est de 64,1

Pour les bases de données, y compris la mise en œuvre de 128K LLM, le stockage de volumes de flux plan KV, il est possible que 10 sont restés derrière.

### 作用域分类(taxonomie de la portée)

Mem0 按作用域划分记忆:

- **用户记忆（User memory）**Leur activité est de plus en plus importante.`user_id`Pour la clé.
- **会话记忆（Session memory）**Il existe une seule ligne.
- **智能体记忆（Agent memory）**: l'état de chaque exemple de l'intelligence

Chaque fois que vous écrivez, choisissez un domaine de travail.

### C'est un modèle qui va mal.

- **嵌入偏移（Embedding drift）。**Les résultats des 100 requêtes semblent être corrects, mais ils augmentent et diminuent avec la croissance et la dégradation du contenu.
- **KV 结构定义无序扩张（KV schema creep）。** `(user_id, type, entity)`Ça a l'air simple, mais chaque équipe a ajouté sa propre.`type`后就不再如此──每季审计类型集合──
- **图膨胀（Graph explosion）。**Un extracteur à bruit pour chaque message augmente 50 fois.`add`De l'écriture, de la mise à l'écart.

```figure
ae-memory-fusion
```

## 动手实现(Cachez-le)

`code/main.py`Utiliser les normes pour réaliser trois modes de stockage:

- `VectorStore`:以简单词元重叠相似度代替嵌入──
- `KVStore`Dans le cas de:`(user_id, fact_type, entity)`Pour les livres.
- `GraphStore`:带类型的边 (sujet, relation, objet, valide)
- `Mem0`: top层门面(Facade), provided `add()`- Je suis là.`search()`、 recherche de la fusion entre les évaluations et les réactions cognitives
- Un exemple complet de la trajectoire de plusieurs utilisateurs, de plusieurs conversations.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出展示三条独立召回路径和融合后的顶点调整 `main()`Le nombre de personnes interrogées est de plus de 20 000 personnes.

## 实际应用(Utilisez-le)

- **Mem0（Apache 2.0）**: Pouvant être utilisé pour la production: ■ Pouvoir Postgres + Qdrant + Neo4j
- **Letta**: le cœur, le souvenir, le dossier à trois niveaux;
- **Zep**Le programme de formation et de formation est un outil de formation technique.
- **自定义构建（Custom builds）**: adapté à la situation où le tirage est contrôlé de manière précise, comme la convention, ou à la situation où le poids de la fusion est contrôlé, comme la situation où le langage intelligent est dominant à court terme.

## 交付成果(Envoyez-le)

`outputs/skill-hybrid-memory.md`Les données de l'équipe de gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion de la gestion

## 练习(Les exercices)

1. Avec un modèle de réalisme intégré, vous pouvez remplacer les simulations de volumes de jouets, comme les transformateurs de phrases, les Ollama, les emplacements OpenAI.
2. 添加时态查询:`search(query, as_of=timestamp)` Retourner à ce moment ou à des enregistrements déjà valides  Quel type de stockage a le plus besoin d'être modifié ?
3. 实现冲突检测器:传入事实与图边矛盾时,使旧边失效并记录两者──使用用户居住在柏林 -> 用户居住在里斯本测试──
4. 扩展融合评分器,加入 `user_feedback`Comment prévenir les sacs de pierre, par exemple, un corps intelligent ne renvoie que les sacs qu'il aime ?
5. 阅读 Mem0 文档(`docs.mem0.ai`)¬••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••`mem0`客户端调用, avec le même 20 条测试查询比较检索质量──

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 混合记忆（Hybrid memory） | “向量加图加 KV” | 并行写入三种存储，检索时融合 |
| 事实抽取（Fact extraction） | “记忆摄入” | 用 LLM 将文本分解为 (entity, relation, fact) 元组 |
| 融合评分（Fusion scoring） | “相关性排序” | 相关性、重要性、近期性的加权和 |
| 作用域（Scope） | “记忆命名空间” | user / session / agent，决定谁能看到什么 |
| Mem0g | “记忆图” | 带时态有效性的类型化边，用于关系查询 |
| 时态失效（Temporal invalidation） | “软删除” | 将被反驳的边标记为无效，绝不删除 |
| 嵌入偏移（Embedding drift） | “检索腐化” | 向量质量随语料增长而退化，应定期重新嵌入 |

## 延伸阅读(Profondir la lecture)

- [Chhikara 等人，Mem0（arXiv:2504.19413）](https://arxiv.org/abs/2504.19413): original论文──
- [Mem0 文档（Docs）](https://docs.mem0.ai/platform/overview)Il est également possible de faire des recherches sur les différents types de produits.
- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560)Il est un homme de la famille de la femme.
- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks)Le design de trois étages:
