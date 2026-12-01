---
id: graphs-knowledge-graphs
title: 图论与知识图谱
code: GK
subtitle: 图矩阵、拉普拉斯特征分解与消息传递、实体链接、关系抽取以及混合图记忆。
hue: 160
sources: phases/01-math-foundations/21-graph-theory, phases/05-nlp-foundations-to-advanced/25-entity-linking, phases/05-nlp-foundations-to-advanced/26-relation-extraction-kg, phases/14-agent-engineering/09-hybrid-memory-mem0
source_hash: 3bbbf6cfcfc85a68
---

## 图矩阵与核心方程
type: concepts
from: phases/01-math-foundations/21-graph-theory/docs/en.md

- **邻接矩阵**: 存在边时 $A[i][j] = 1$；对于无向图矩阵对称。
- **度矩阵**: 对角矩阵 $D$ 记录各节点度数；三角形对应 diag(2, 2, 2)。
- **拉普拉斯矩阵**: $L = D - A$，半正定，所有特征值均 $\ge 0$。
- **零特征值**: 零特征值的个数恰好等于图的连通分量个数。
- **Fiedler 值**: 最小的非零特征值，数值越小表示图越存在切割瓶颈。
- **消息传递**: $H^{(k+1)} = \sigma(A_{\text{norm}} H^{(k)} W)$，$A_{\text{norm}}$ 每行之和为 1。
- **GCN 层**: $\sigma(\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2} H W)$，其中含自环 $\hat{A} = A + I$。
- **PageRank**: $(1-d)/n + d \sum \text{score}(u) / \text{out}(u)$，阻尼系数 d=0.85。

## 代码中的图计算任务
type: task-table
span: 2
from: phases/01-math-foundations/21-graph-theory/code/graph_theory.py, phases/01-math-foundations/21-graph-theory/docs/en.md

| 任务 | 代码 |
|---|---|
| 创建图对象 | `Graph(n_nodes, directed=False)` |
| 添加一条边 | `add_edge(u, v, weight=1.0)` |
| 计算跳数距离与访问序 | `bfs(graph, start)` 返回访问顺序与距离 |
| 查找连通分量 | `connected_components(graph)` |
| 谱聚类二分图 | `spectral_clustering(graph, k=2)` |
| 执行一轮 GNN 传递 | `message_passing(graph, features, weight_matrix)` |
| 节点重要度排序 | `pagerank(graph, damping=0.85, max_iter=100, tol=1e-6)` |
| 升序求拉普拉斯特征值 | `np.linalg.eigvalsh(L)` |

## 用 NumPy 做谱切分
type: annotated-code
lang: python
from: phases/01-math-foundations/21-graph-theory/docs/en.md

```python
D = np.diag(A.sum(axis=1))                       # 构造度矩阵
L = D - A                                        # 计算拉普拉斯矩阵
eigenvalues, eigenvectors = np.linalg.eigh(L)    # 按升序分解特征值
eigenvalues[1]                                   # Fiedler 值（第二小特征值）
fiedler = eigenvectors[:, 1]                     # Fiedler 特征向量
group_a = np.where(fiedler >= 0)[0]              # 划分出的第一簇
group_b = np.where(fiedler < 0)[0]               # 划分出的第二簇
G = nx.karate_club_graph()                       # 34 个节点、78 条边
nx.number_connected_components(G)
nx.pagerank(G)                                   # 计算节点 PageRank 重要度
```

## 从文本构建知识图谱
type: flow
from: phases/05-nlp-foundations-to-advanced/26-relation-extraction-kg/docs/en.md, phases/05-nlp-foundations-to-advanced/25-entity-linking/docs/en.md

1. **NER**: 在文本中识别出实体提及位置。
2. **指代消解**: 在关系抽取前将「他」等代词解析为对应实体。
3. **实体链接**: 将每个实体提及映射到唯一的知识库 ID。
4. **关系抽取**: 输出带原文字符跨度的 `(主体, 关系, 客体)` 三元组。
5. **事实验证**: 将三元组各元素回溯匹配原文，拒绝无依据的三元组。
6. **本体映射**: 将关系规约为规范 ID，例如 `P108` 表示雇主。
7. **图谱入库**: 连同文档 ID 与字符跨度一并存入图谱。

## 单个实体提及的链接流程
type: flow
from: phases/05-nlp-foundations-to-advanced/25-entity-linking/docs/en.md, phases/05-nlp-foundations-to-advanced/25-entity-linking/code/main.py

1. **别名索引**: 小写归一化后查别名表，通常召回 10-30 个候选。
2. **无候选兜底**: `disambiguate` 返回 `None, 0.0`。
3. **上下文得分**: 计算上下文词元与实体描述词元的 Jaccard 重叠度。
4. **先验加权**: 综合得分为 `jac + 0.1 * prior`（来自 `PRIORS`）。
5. **嵌入方案**: 用 `[MENTION]` 标签标出跨度，取余弦相似度最高者。
6. **NIL 判定**: 无匹配知识库条目时，按最高分阈值判为 NIL。
7. **共指归并**: 为同一共指簇保留同一个知识库 ID。

## 抽取、校验与建图
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/26-relation-extraction-kg/code/main.py

```python
def verify(triples, text):
    verified = []
    for t in triples:
        s, e = t["span"]
        if text[s:e] != t["evidence"]:          # 字符跨度必须严格匹配原文
            continue
        verified.append(t)
    return verified

triples = extract(doc)                          # 正则 PATTERNS，各对应一个 P 编号
graph = build_graph(verify(triples, doc))       # 主体指向关系与客体
for rel, obj, ev in graph.get("Tim Cook", []):  # ev 为证据原句
    if rel == "P169":                           # P169 表示首席执行官
```

## 混合记忆架构：Mem0
type: architecture
from: phases/14-agent-engineering/09-hybrid-memory-mem0/docs/en.md, phases/14-agent-engineering/09-hybrid-memory-mem0/code/main.py

```arch
node | add | 1,2 | add() | text, user_id, metadata | client
node | vec | 2,1 | 向量存储 | 语义相似度检索 | store
node | kv | 2,2 | KV 存储 | user_id, fact_type, entity | store
node | graph | 2,3 | 图存储 | 类型化边、有效标志位 | store
node | fuse | 3,2 | 融合打分 | 相关性、重要度、时效性 | process
node | out | 4,2 | search() | 融合后的 top_k |
edge | add | vec |
edge | add | kv |
edge | add | graph |
edge | vec | fuse | 余弦分
edge | kv | fuse | 精确命中
edge | graph | fuse | 子图
edge | fuse | out |
```

## Mem0Config 与默认配置
type: defaults
from: phases/14-agent-engineering/09-hybrid-memory-mem0/code/main.py, phases/14-agent-engineering/09-hybrid-memory-mem0/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `w_relevance` | 0.6 | 检索型智能体可适当调高 |
| `w_importance` | 0.2 | 合规审计型智能体可调高 |
| `w_recency` | 0.2 | 闲聊对话智能体可调高 |
| `recency_halflife_s` | 86400.0 | 每经过一个半衰期时效性减半 |
| `importance` | 0.5 | 写入时为每条记忆设置的初始值 |
| `scope` | user | 可选 user、session 或 agent |
| `top_k` | 5 | 向量检索初筛先拉取 3 倍数量 |
| KV 命中相关性 | 0.4 | 仅命中 KV 存储时的固定相关性分 |

## 故障与修复
type: troubleshooting
from: phases/05-nlp-foundations-to-advanced/25-entity-linking/docs/en.md, phases/05-nlp-foundations-to-advanced/26-relation-extraction-kg/docs/en.md, phases/14-agent-engineering/09-hybrid-memory-mem0/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 高频实体总是压倒冷门实体 | 流行度先验偏见 | 在垂直领域数据上微调消歧模型 |
| 正确实体从未参与排序 | 候选集召回率过低 | 优先测量 mention recall @ 30 |
| 新人名被错误链接到无关实体 | 该提及不在知识库中 | 启用并预测 NIL 空链接 |
| 「他创立了苹果」信息丢失 | 关系抽取前未做指代消解 | 先执行指代消解再抽取关系 |
| 抽取出原文不支持的三元组 | LLM 产生幻觉 | 对每个跨度回溯原文做严格校验 |
| 图谱关系杂乱无法查询 | 开放信息抽取关系发散 | 规约合并到封闭规范关系 ID |
| 向量召回随语料增长退化 | 长期积累导致嵌入漂移 | 定期对高频 Top-N 记忆重算嵌入 |
| 单条消息写入 50 条边 | 抽取器过噪产生图爆炸 | 限制每次 `add` 调用写入的边数上限 |

## 缩略词
type: glossary
from: phases/01-math-foundations/21-graph-theory/docs/en.md, phases/05-nlp-foundations-to-advanced/25-entity-linking/docs/en.md, phases/05-nlp-foundations-to-advanced/26-relation-extraction-kg/docs/en.md, phases/14-agent-engineering/09-hybrid-memory-mem0/docs/en.md

- **BFS / DFS**: 广度优先（队列）与深度优先（栈）遍历，复杂度均为 $O(V + E)$。
- **GCN**: 图卷积网络，采用对称度归一化的消息传递机制。
- **EL**: 实体链接，将文本提及映射到唯一知识库条目。
- **KB**: 知识库，如 Wikidata、Wikipedia、DBpedia 或领域库。
- **NIL**: 判定知识库中不存在任何匹配条目的结果标记。
- **RE**: 关系抽取，将非结构化文本转为 `(主体, 关系, 客体)` 三元组。
- **AEVS**: 锚点-抽取-验证-补充流程，强调跨度回溯验证。
- **Open IE**: 开放信息抽取，以任意动词短语作关系，召回高但精度低。
- **Mem0g**: 带有时间有效期的类型化边图记忆，支持关系时序查询。

## 常见问题
type: qa
from: phases/01-math-foundations/21-graph-theory/docs/en.md, phases/05-nlp-foundations-to-advanced/25-entity-linking/docs/en.md, phases/14-agent-engineering/09-hybrid-memory-mem0/docs/en.md

- **为什么用 BFS 计算跳数距离？** 无权图中节点的 BFS 层级即其到起点的最短路径长度。
- **Fiedler 向量如何切分图？** 分量大于等于 0 的节点划入一簇，负值节点划入另一簇。
- **K 轮消息传递能看到多大范围？** 每个节点都能聚合其 K 跳邻域内的节点特征。
- **为什么实体链接要分别汇报两个指标？** 候选召回 80% 时即使消歧准确率 99%，整条流水线也只有约 80%。
- **为什么只把边标记为无效而不删除？** 时序查询需要按历史时间点遍历当时有效的子图快照。
- **为什么需要三种记忆存储并存？** 任何单一存储在三类查询中都会有两类表现不佳。

## 实用技巧
type: tips
from: phases/01-math-foundations/21-graph-theory/docs/en.md, phases/05-nlp-foundations-to-advanced/26-relation-extraction-kg/docs/en.md, phases/05-nlp-foundations-to-advanced/25-entity-linking/docs/en.md, phases/14-agent-engineering/09-hybrid-memory-mem0/docs/en.md

- 生产环境直接用 networkx，手写底层实现用来彻底弄懂原理。
- 为每条三元组都保留来源字符跨度与文档 ID。
- 合并图谱前先将开放抽取的关系映射到封闭本体词表。
- 预留 60-80% 的工程精力用于实体与关系的规范化对齐。
- 为有时效性的关系补充 `P580` 起始时间与 `P582` 结束时间属性。
- 在 AIDA-CoNLL 基准上同时汇报库内准确率（`P@1`）与 NIL 检测率。
- 每次写入记忆时明确指定单一作用域：user、session 或 agent。
