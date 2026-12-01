# Evidence: cheatsheets/context-engineering.md

缩写: L05 = phases/11-llm-engineering/05-context-engineering, L07 = phases/14-agent-engineering/07-memory-virtual-context-memgpt, L08 = phases/14-agent-engineering/08-memory-blocks-sleep-time-compute, L09 = phases/14-agent-engineering/09-hybrid-memory-mem0, L34 = phases/14-agent-engineering/34-repo-memory-and-state, MS = projects/memory-server. d = docs/en.md, c = code/main.py.

## 上下文窗口预算 (architecture, 8 nodes, 6 edges)
- 系统提示词 ~500 tokens: L05/d:40. 放在最前: L05/d:67, 92
- 工具定义 ~2K-8K tokens: L05/d:40
- 检索上下文 ~2K-10K tokens: L05/d:41
- 对话历史 ~2K-20K tokens: L05/d:42
- 少样本示例 ~1K-3K tokens: L05/d:43
- 用户提问 ~100-500 tokens: L05/d:44. 放在最后: L05/d:68
- 生成预留预算 ~2K-8K tokens: L05/d:45
- 上下文窗口 128K tokens: L05/d:38. 各组件竞争有限空间: L05/d:57
- 边顺次连接 S 到 G: L05/d:40-45

## 核心数字 (concepts, 8)
- 首尾位置 85-90%，第 10/20 位降至 60-70%: L05/d:63
- 40-70% 区间下降 10-20%: L05/d:24
- 10K 精选上下文优于 100K 堆砌内容: L05/d:26
- 每个工具 50-200 tokens，50 个工具按 150 计为 7,500 tokens: L05/d:94
- 工具裁剪削减 60-80%: L05/d:94, 580
- 50 轮每轮 200 tokens 共 10,000 tokens: L05/d:98
- 100 tokens 摘要替代 2,000 tokens 的 10 轮历史: L05/d:106
- count_tokens 按词数乘以 1.3: L05/d:175-178, L05/c:9

## 按请求装配上下文 (flow, 6 steps)
1. classify_intent 统计关键词命中，默认回退 ["code"]: L05/c:203, 221. 装配清单第 1 步: L05/d:151
2. select_tools(query, token_budget=2000) 按类别匹配: L05/c:227-234, L05/d:152
3. score_relevance(query, documents) 计算词重叠并过滤低于 threshold 的文档: L05/d:259-269, L05/c:274-278, L05/d:153
4. reorder_lost_in_middle(items, scores) 高分放首尾: L05/d:243-257, L05/d:156
5. ConversationManager 超限时压缩最早 2 轮: L05/c:95, 110-111, L05/d:154
6. ContextBudget 按上限与剩余空间截断: L05/d:196-215

## ContextEngine.assemble 实现 (annotated-code, 8 lines)
- ContextBudget(max_tokens=128000, generation_reserve=4000): L05/c:307
- 分配 system_prompt max_tokens=1000: L05/c:267
- select_tools(query, token_budget=2000): L05/c:269
- 分配 tools max_tokens=2000: L05/c:271
- 分配 retrieved_context max_tokens=3000: L05/c:284
- 分配 conversation_history max_tokens=5000: L05/c:288
- 分配 user_query max_tokens=500: L05/c:290. 提问放最后: L05/d:68
- print(budget.report()) 输出各组件 token 数与占比: L05/c:52-66, 313

## 记忆工具接口 (command-table, 8)
- core_memory_append(section, text): L07/d:55, L07/c:91
- core_memory_replace(section, old, new): L07/d:56, L07/c:96
- archival_memory_insert(text): L07/d:57
- archival_memory_search(query, top_k) 结果拼接至下一轮: L07/d:51, 58
- conversation_search(query) 覆盖 evicted 与 messages: L07/d:59, L07/c:113-118
- block_append(label, text): L08/d:50
- block_replace(label, old, new): L08/d:51
- block_summarize(label) 接近上限时摘要: L08/d:53

## 四种记忆架构对比 (comparison, 6 rows)
- 存储结构: MemGPT 主上下文加外部存储 L07/d:44-45. Letta 核心、回忆、归档 L08/d:31-35. Mem0 向量、KV、图谱 L09/d:31-36. Repo 模式约束 JSON 文件 L34/d:21
- 写入方式: 记忆工具调用 L07/d:37. 块工具与休眠重写 L08/d:33, 48-53. add(text, user_id, metadata) L09/d:31-36. 校验后原子写 L34/d:25-33, 61
- 读取方式: archival_memory_search L07/d:58. 核心块常驻提示词 L08/d:33. search(query, user_id) 融合打分 L09/d:38-43. 加载并校验 L34/c:118-121
- 过期事实: 合并与失效 L07/d:73. 休眠期置失效 L08/d:57. 边标为无效而非删除 L09/d:61. schema_version 拒绝未知版本 L34/d:65, 100
- 主要风险: 记忆腐化与投毒 L07/d:73-74. 记忆块膨胀与静默漂移 L08/d:73-74. 向量漂移与图谱膨胀 L09/d:87-89. 半截写入 L34/d:61, 92
- 适用场景: 超出上下文窗口 L07/d:19-23. 必须常驻提示词 L08/d:23. 三类混合查询 L09/d:19-25. 持久化状态 L34/d:3, 21

## 代码中的常见任务 (task-table, 8)
- create(label, description, limit=300): L08/c:54
- block.near_limit(): L08/c:146
- sleep.run(contradictions=[...]): L08/c:221
- self.archival.invalidate(record.rid): L08/c:153
- mem.add(text, user_id=..., kv_triples=...): L09/c:113-117, 168-172
- mem.search(query, user_id=..., top_k=3): L09/c:134-135, 216
- atomic_write(path, content): L34/c:99
- mgr.commit(state) 抛出 SchemaError: L34/c:56, 123-125, 172-175

## Memory Server 实战项目 (command-table, 7)
- --init 初始化工作区，空白起步失败: MS/README.md:9, 12
- --all --path --strict 分阶段严格评分: MS/README.md:16, 19. 四个阶段: MS/README.md:62-65
- --put samples/memory.json 写入 cache-policy 版本 1: MS/README.md:21, 42, MS/solution/samples/memory.json:2
- --query "cache policy" 默认检索 docs 命名空间: MS/README.md:22, MS/solution/cli.ts:12
- --put samples/memory-updated.json --revision 1 追加修订，再传 revision 0 冲突: MS/README.md:42, 58, 91
- --history cache-policy --html history.html 输出修订历史与对比表: MS/README.md:92, 95, MS/solution/cli.ts:43-79
- --serve --port 8788 需设置 MEMORY_TOKEN: MS/README.md:48, 52-55, MS/solution/cli.ts:81-83

## 默认配置 (defaults, 8)
- max_tokens 128000，generation_reserve 4000: L05/c:17
- max_history_tokens 5000: L05/c:96
- token_budget 2000: L05/c:227
- threshold 代码默认 0.05，文档中为 0.1: L05/c:274, L05/d:453
- max_messages 4 与 evicted 列表: L07/c:25-31
- 记忆块 limit 300 字符，near_limit 阈值 0.8: L08/c:18, 46-47, L08/d:125
- w_relevance 0.6、w_importance 0.2、w_recency 0.2: L09/c:99-101
- recency_halflife_s 86400.0，每个半衰期衰减至 0.5: L09/c:102, 132

## 故障排查 (troubleshooting, 8)
- 中间迷失，关键信息放首尾并在末尾重复: L05/d:61, 67-70
- 工具挤满窗口，按意图裁剪: L05/d:94, 110
- 记忆腐化，合并并置失效: L07/d:73, L08/d:22, 63
- 记忆投毒，检索文本被当作指令再次吸收: L07/d:74, 137-138
- 引用丢失，写入时保存会话 ID 与轮次 ID: L07/d:75
- 记忆块膨胀，写入前先摘要: L08/d:73
- 作用域混杂，每次写入限定单一作用域: L09/d:83
- 非原子写入，临时文件配合 fsync 与 os.replace: L34/d:61, 92

## 常见问答 (qa, 5)
- 128k 基线仍漏掉配备记忆的 4k 智能体所捕获的事实: L07/d:25
- 休眠期无交互延迟成本，且可调用更强模型: L08/d:61-62
- 单一存储在三类查询中的两类均不适用: L09/d:25
- 加权求和，权重随产品需求调整: L09/d:14, 47-57
- 仓库记忆存放任务状态而非原始对话记录: L34/d:37-43
