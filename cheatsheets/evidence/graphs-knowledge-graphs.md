# Evidence: cheatsheets/graphs-knowledge-graphs.md

缩写: G = phases/01-math-foundations/21-graph-theory, EL = phases/05-nlp-foundations-to-advanced/25-entity-linking, RE = phases/05-nlp-foundations-to-advanced/26-relation-extraction-kg, M = phases/14-agent-engineering/09-hybrid-memory-mem0. d = docs/en.md. Gc = G/code/graph_theory.py, ELc = EL/code/main.py, REc = RE/code/main.py, Mc = M/code/main.py.

## 图矩阵与核心方程 (concepts)
- 邻接矩阵定义，无向图对称: G/d:54-58
- 对角度矩阵，三角形为 diag(2, 2, 2): G/d:77-86
- L = D - A 半正定: G/d:136, 146
- 零特征值个数等于连通分量数: G/d:148
- Fiedler 值指示图瓶颈: G/d:150
- 消息传递矩阵形式，行和为 1: G/d:201-205
- 带自环 A + I 的 GCN: G/d:464-470
- PageRank 公式 d=0.85: G/d:474

## 代码中的图计算任务 (task-table)
- Graph(n_nodes, directed=False): Gc:5-6
- add_edge(u, v, weight=1.0): Gc:11
- bfs(graph, start) 返回访问序与距离: Gc:56, G/d:295-309
- connected_components(graph): Gc:89
- spectral_clustering(graph, k=2): Gc:100
- message_passing(graph, features, weight_matrix): Gc:142
- pagerank(graph, damping=0.85, max_iter=100, tol=1e-6): Gc:153
- np.linalg.eigvalsh(L) 升序排列: G/d:347, 351

## 用 NumPy 做谱切分 (annotated-code)
- D = np.diag(A.sum(axis=1)) 与 L = D - A: G/d:429-430
- np.linalg.eigh(L): G/d:432
- eigenvalues[1] 为 Fiedler 值: G/d:434
- fiedler、group_a、group_b: G/d:437-439
- nx.karate_club_graph() 34 节点 78 边: G/d:397, G/d:482
- nx.number_connected_components(G): G/d:404
- nx.pagerank(G): G/d:409

## 从文本构建知识图谱 (flow)
1. 先执行 NER: RE/d:165, EL/d:141
2. RE 前先做指代消解 ("He founded Apple"): RE/d:145
3. 实体链接: RE/d:146, 165
4. 带字符跨度的三元组: RE/d:19, 89-90
5. 逐要素回溯原文校验: RE/d:39, 103
6. 规范 ID 如 P108 雇主: RE/d:107-113, 165
7. 溯源保存文档 ID 与字符跨度: RE/d:185, 207

## 单个实体提及的链接流程 (flow)
1. 别名索引查询，召回 10-30 候选: EL/d:31, ELc:44
2. 无候选返回 None, 0.0: ELc:45-46
3. Jaccard 重叠度: ELc:54-56
4. jac + 0.1 * prior 与 PRIORS: ELc:30, 57-58
5. [MENTION] 标记与最大余弦: EL/d:36, 94, 101
6. 最高分阈值判定 NIL: EL/d:122, 162
7. 每个共指簇保留单个 KB ID: EL/d:141

## 抽取、校验与建图 (annotated-code)
- verify 函数实现体: REc:36-45
- extract(doc) 与带 P 编号的 PATTERNS: REc:5-12, 79
- build_graph(verified): REc:48-52, 84
- graph.get("Tim Cook", []) 与 rel == "P169": REc:89-90
- P169 = 首席执行官: REc:18

## 混合记忆架构：Mem0 (architecture)
- add(text, user_id, metadata): M/d:31
- VectorStore 语义检索: M/d:34, 99
- KVStore 索引 user_id、fact_type、entity: M/d:35, 100, Mc:50-53
- GraphStore 含有效标志位的类型化边: M/d:101, Mc:71-75
- 融合相关性、重要度与时效性: M/d:47-55
- search 按余弦、精确命中与子图返回 top_k: M/d:38-43, Mc:134-158

## Mem0Config 与默认配置 (defaults)
- w_relevance 0.6，检索型智能体: Mc:99, M/d:57
- w_importance 0.2，合规型智能体: Mc:100, M/d:57
- w_recency 0.2，对话型智能体: Mc:101, M/d:57
- recency_halflife_s 86400.0，0.5 ** (elapsed / half): Mc:102, 132
- importance 0.5: Mc:21, 114
- scope "user"，可选 user / session / agent: Mc:114, M/d:79-81
- top_k 5，向量初筛拉取 top_k * 3: Mc:135, 137
- KV 相关性 0.4: Mc:153

## 故障与修复 (troubleshooting)
- 流行度偏见，领域微调: EL/d:124, 165
- 提及召回下限，测 recall @ 30: EL/d:43, 163
- 不在 KB 中的提及判 NIL: EL/d:122
- RE 前先做指代消解: RE/d:145
- 幻觉三元组，跨度回溯校验: RE/d:147
- 关系规范化漂移: RE/d:148
- 嵌入漂移，重算高频 Top-N 记忆向量: M/d:87
- 图爆炸 50 条边，限制单次 add 写入数: M/d:89

## 缩略词 (glossary)
- BFS 队列、DFS 栈，O(V + E): G/d:94, 110, 328
- GCN 对称归一化: G/d:464, 470
- EL 实体链接: EL/d:20, 178
- KB 知识库: EL/d:183
- NIL 空链接预测: EL/d:182
- RE 三元组: RE/d:19
- AEVS 锚点-抽取-验证-补充: RE/d:35-40, 206
- Open IE 高召回低精确: RE/d:47, 203
- Mem0g 带时间有效期的类型化边: M/d:140

## 常见问题 (qa)
- BFS 层级即无权图最短路径: G/d:108
- Fiedler 符号切分: G/d:152, 444
- K 轮聚合 K 跳邻域: G/d:207
- 80% 召回上 99% 消歧即 80% 流水线: EL/d:46
- 标记无效而非删除，支持按时间遍历子图: M/d:61
- 单一存储无法满足全部三类查询: M/d:19, 25

## 实用技巧 (tips)
- 生产用 networkx: G/d:414
- 保留字符跨度与文档 ID 溯源: RE/d:185
- 合并前规约到封闭本体: RE/d:49
- 规范化占工程量 60-80%: RE/d:123
- P580 开始、P582 结束时间: RE/d:149
- AIDA-CoNLL 测 P@1 与 NIL 检测: EL/d:118
- 每次写入指定单一作用域: M/d:83
