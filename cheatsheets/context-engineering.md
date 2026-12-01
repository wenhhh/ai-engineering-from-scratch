---
id: context-engineering
title: 上下文工程与智能体记忆
code: CE
subtitle: 规划上下文预算与排序、在内外存间分页调度记忆、融合多类记忆存储并持久化智能体状态。
hue: 280
sources: phases/11-llm-engineering/05-context-engineering, phases/14-agent-engineering/07-memory-virtual-context-memgpt, phases/14-agent-engineering/08-memory-blocks-sleep-time-compute, phases/14-agent-engineering/09-hybrid-memory-mem0, phases/14-agent-engineering/34-repo-memory-and-state, projects/memory-server
source_hash: de3d6fbb8902e981
---

## 上下文窗口预算
type: architecture
from: phases/11-llm-engineering/05-context-engineering/docs/en.md

```arch
node | sys | 1,1 | 系统提示词 | ~500 tokens，放最前 | client
node | tools | 2,1 | 工具定义 | ~2K-8K tokens
node | ret | 3,1 | 检索上下文 | ~2K-10K tokens
node | hist | 4,1 | 对话历史 | ~2K-20K tokens
node | shots | 1,2 | 少样本示例 | ~1K-3K tokens
node | query | 2,2 | 用户提问 | ~100-500 tokens，放最后
node | gen | 3,2 | 生成预留预算 | ~2K-8K tokens
node | win | 4,2 | 上下文窗口 | 128K tokens | model
edge | sys | tools |
edge | tools | ret |
edge | ret | hist |
edge | shots | query |
edge | query | gen |
edge | gen | win | 适配或截断
```

## 核心数字
type: concepts
from: phases/11-llm-engineering/05-context-engineering/docs/en.md

- **中间迷失（Lost in the middle）**：关键文档位于首尾时准确率为 85–90%，位于 20 篇中的第 10 位时降至 60–70%。
- **低关注区间**：上下文 40–70% 位置区间的准确率会下降 10–20%。
- **精选胜过堆砌**：经过筛选的 10K tokens 上下文效果常优于直接灌入的 100K tokens。
- **工具开销**：每个工具约占 50–200 tokens；50 个工具按每个 150 tokens 计即达 7,500 tokens。
- **工具裁剪**：按意图筛选工具可削减 60–80% 的工具 tokens。
- **历史开销**：50 轮对话按每轮 200 tokens 计即占 10,000 tokens。
- **历史摘要**：100 tokens 的摘要可替代原先占用 2,000 tokens 的 10 轮对话。
- **Token 估算**：`count_tokens` 按词数乘以 1.3 估算 token 数。

## 按请求装配上下文
type: flow
from: phases/11-llm-engineering/05-context-engineering/docs/en.md, phases/11-llm-engineering/05-context-engineering/code/main.py

1. **意图分类**：`classify_intent(query)` 统计各意图的关键词命中次数，未命中时回退为 `["code"]`。
2. **工具筛选**：`select_tools(query, token_budget=2000)` 仅保留与意图类别匹配的工具。
3. **相关性检索**：`score_relevance(query, documents)` 计算词重叠得分，低于 `threshold` 的文档予以过滤。
4. **防迷失重排**：`reorder_lost_in_middle(items, scores)` 将最高分条目交错置于头部与尾部。
5. **历史压缩**：当历史超出上限时，`ConversationManager` 持续将最早的 2 轮对话压缩为摘要。
6. **预算裁剪**：`ContextBudget` 按各组件上限及剩余窗口空间截断内容。

## ContextEngine.assemble 实现
type: annotated-code
lang: python
from: phases/11-llm-engineering/05-context-engineering/code/main.py, phases/11-llm-engineering/05-context-engineering/docs/en.md

```python
budget = ContextBudget(max_tokens=128000, generation_reserve=4000)
budget.allocate("system_prompt", self.system_prompt, max_tokens=1000)
tools, tool_tokens = select_tools(query, token_budget=2000)
budget.allocate("tools", tool_text, max_tokens=2000)
budget.allocate("retrieved_context", doc_text, max_tokens=3000)
budget.allocate("conversation_history", history_text, max_tokens=5000)
budget.allocate("user_query", query, max_tokens=500)  # 用户提问放在最后
print(budget.report())  # 输出各组件的 token 数与占比
```

## 记忆工具接口
type: command-table
from: phases/14-agent-engineering/07-memory-virtual-context-memgpt/docs/en.md, phases/14-agent-engineering/07-memory-virtual-context-memgpt/code/main.py, phases/14-agent-engineering/08-memory-blocks-sleep-time-compute/docs/en.md

| 指令 | 作用 |
|---|---|
| `core_memory_append(section, text)` | 向提示词中固定保留的核心记忆分区追加文本 |
| `core_memory_replace(section, old, new)` | 替换修改固定核心记忆分区中的内容 |
| `archival_memory_insert(text)` | 将事实写入可检索的外部归档存储 |
| `archival_memory_search(query, top_k)` | 检索外部事实并分页换入下一轮上下文 |
| `conversation_search(query)` | 检索过往对话，涵盖已换出的历史轮次 |
| `block_append(label, text)` | 向指定记忆块追加文本 |
| `block_replace(label, old, new)` | 修改指定记忆块中的内容 |
| `block_summarize(label)` | 当记忆块接近容量上限时进行摘要压缩 |

## 四种记忆架构对比
type: comparison
span: 2
from: phases/14-agent-engineering/07-memory-virtual-context-memgpt/docs/en.md, phases/14-agent-engineering/08-memory-blocks-sleep-time-compute/docs/en.md, phases/14-agent-engineering/09-hybrid-memory-mem0/docs/en.md, phases/14-agent-engineering/34-repo-memory-and-state/docs/en.md

| 对比维度 | MemGPT 双层架构 | Letta 记忆块 | Mem0 混合记忆 | 仓库记忆（Repo memory） |
|---|---|---|---|---|
| 存储结构 | 主上下文 + 外部归档存储 | 核心、回忆与归档三类存储 | 向量、键值（KV）与图谱 | 受模式约束的 JSON 文件 |
| 写入方式 | 记忆工具调用 | 块工具与休眠期后台重写 | `add(text, user_id, metadata)` 写入三库 | 先校验再原子写入 |
| 读取方式 | `archival_memory_search` | 核心记忆块常驻提示词 | `search(query, user_id)` 融合多路分数 | 加载并校验模式 |
| 过期事实 | 合并整理与失效标记 | 休眠期智能体负责置失效 | 将旧边标为无效而非物理删除 | 通过 `schema_version` 拒绝未知文件 |
| 主要风险 | 记忆腐化、记忆投毒 | 记忆块膨胀、静默漂移 | 向量漂移、图谱膨胀 | 崩溃导致的半截写入 |
| 适用场景 | 信息量超出上下文窗口 | 特定事实必须始终留在提示词中 | 查询同时需要相似检索、精确查找与关系推理 | 状态必须跨会话持久化保存 |

## 代码中的常见任务
type: task-table
from: phases/14-agent-engineering/08-memory-blocks-sleep-time-compute/code/main.py, phases/14-agent-engineering/09-hybrid-memory-mem0/code/main.py, phases/14-agent-engineering/34-repo-memory-and-state/code/main.py, phases/14-agent-engineering/34-repo-memory-and-state/docs/en.md

| 任务 | 代码 |
|---|---|
| 创建记忆块 | `create(label, description, limit=300)` |
| 判断记忆块是否需摘要 | `block.near_limit()` |
| 在关键路径之外整理记忆 | `sleep.run(contradictions=[...])` |
| 软删除过期事实 | `self.archival.invalidate(record.rid)` |
| 同步写入三类存储 | `mem.add(text, user_id=..., kv_triples=...)` |
| 限定作用域的融合检索 | `mem.search(query, user_id=..., top_k=3)` |
| 安全持久化状态 | `atomic_write(path, content)` |
| 拒绝不合规写入 | `mgr.commit(state)` 抛出 `SchemaError` |

## Memory Server 实战项目
type: command-table
span: 2
from: projects/memory-server/README.md, projects/memory-server/solution/cli.ts

| 命令 | 作用 |
|---|---|
| `python3 scripts/project_test.py memory-server --init <dir>` | 初始化练习工作区；空白起步代码初始测试会失败 |
| `python3 scripts/project_test.py memory-server --all --path <dir> --strict` | 对全部四个阶段进行严格评分 |
| `node cli.ts --data-dir memory-data --put samples/memory.json` | 写入 `cache-policy` 的第 1 个修订版本 |
| `node cli.ts --data-dir memory-data --query "cache policy"` | 在 `docs` 命名空间中检索记忆 |
| `node cli.ts --data-dir memory-data --put samples/memory-updated.json --revision 1` | 追加第 2 个修订版本；重复提交 revision 0 会触发冲突 |
| `node cli.ts --data-dir memory-data --history cache-policy --html history.html` | 打印所有修订历史并生成对比 HTML 表 |
| `node cli.ts --data-dir memory-data --serve --port 8788` | 启动 REST 与 MCP 服务；需先设置 MEMORY_TOKEN |

## 默认配置
type: defaults
from: phases/11-llm-engineering/05-context-engineering/code/main.py, phases/11-llm-engineering/05-context-engineering/docs/en.md, phases/14-agent-engineering/07-memory-virtual-context-memgpt/code/main.py, phases/14-agent-engineering/08-memory-blocks-sleep-time-compute/code/main.py, phases/14-agent-engineering/09-hybrid-memory-mem0/code/main.py

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `max_tokens` | 128000 | 需从中扣除 `generation_reserve`（4000） |
| `max_history_tokens` | 5000 | 超出后对较早轮次执行摘要 |
| `token_budget` | 2000 | 工具定义的 token 上限 |
| 相关性 `threshold` | 0.05 | 文档示例版本中使用 0.1 |
| `max_messages` | 4 | MemGPT 主上下文保留消息数；更早消息移入 `evicted` |
| 记忆块 `limit` | 300 | 字符数上限；占用达 0.8 时 `near_limit` 触发 |
| `w_relevance` | 0.6 | `w_importance` 为 0.2，`w_recency` 为 0.2 |
| `recency_halflife_s` | 86400.0 | 每过一个半衰期，时效性权重衰减为 0.5 |

## 故障排查
type: troubleshooting
from: phases/11-llm-engineering/05-context-engineering/docs/en.md, phases/14-agent-engineering/07-memory-virtual-context-memgpt/docs/en.md, phases/14-agent-engineering/08-memory-blocks-sleep-time-compute/docs/en.md, phases/14-agent-engineering/09-hybrid-memory-mem0/docs/en.md, phases/14-agent-engineering/34-repo-memory-and-state/docs/en.md

| 现象 | 原因 | 处理方式 |
|---|---|---|
| 模型忽略窗口中段的关键事实 | 中间迷失（Lost in the middle） | 关键事实放最前、提问放最后，并在末尾重申要点 |
| 工具定义挤爆上下文窗口 | 每次请求都发送全部工具 | 先识别意图并按类别裁剪工具列表 |
| 检索结果充斥过时事实 | 记忆腐化（Memory rot） | 通过后台休眠任务合并冲突并标记失效 |
| 智能体服从历史注入的恶意指令 | 记忆投毒（Memory poisoning） | 将检索出的记忆视为不可信纯文本 |
| 智能体能回忆结论却找不到出处 | 引用信息丢失 | 写入记忆时同步记录会话 ID 与轮次 ID |
| 记忆块达到字符上限 | 记忆块膨胀 | 在即将触及上限的写入前先做摘要压缩 |
| A 用户看到了 B 用户的记忆事实 | 作用域混杂 | 为每次写入显式绑定单一隔离作用域 |
| 恢复会话时读到损坏的状态文件 | 非原子写入中断 | 先写入临时文件，调用 `fsync` 再 `os.replace` |

## 常见问答
type: qa
from: phases/11-llm-engineering/05-context-engineering/docs/en.md, phases/14-agent-engineering/07-memory-virtual-context-memgpt/docs/en.md, phases/14-agent-engineering/08-memory-blocks-sleep-time-compute/docs/en.md, phases/14-agent-engineering/09-hybrid-memory-mem0/docs/en.md, phases/14-agent-engineering/34-repo-memory-and-state/docs/en.md

- **上下文窗口足够大就不需要外部记忆了吗？** 并非如此。128k 窗口基线依然会漏掉长程事实，而配备外部记忆的 4k 窗口智能体反而能够稳定召回。
- **为什么要引入休眠期计算（sleep-time compute）？** 前台交互轮次不必阻塞等待整理完成，后台休眠智能体还能使用能力更强、耗时更久的模型。
- **为什么混合记忆需要三类存储？** 任何单一存储都会在另外两类查询模式上表现失灵。
- **融合排序如何计算最终分值？** 对相关性、重要性与时效性取加权和，具体权重随产品场景调节。
- **仓库记忆应当存放哪些内容？** 任务 ID、改动过的文件、关键假设、阻塞项与下一步行动，而不是原始对话流水账。
