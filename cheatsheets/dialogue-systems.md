---
id: dialogue-systems
title: 聊天机器人与对话状态追踪
code: CS
subtitle: 路由对话轮次、运行智能体循环、跨轮追踪槽位并分配上下文窗口预算。课程 Python 实现。
hue: 170
sources: phases/05-nlp-foundations-to-advanced/17-chatbots-rule-to-neural, phases/05-nlp-foundations-to-advanced/29-dialogue-state-tracking, phases/11-llm-engineering/05-context-engineering
source_hash: a68e67b0336de5a3
---

## 混合路由
type: architecture
from: phases/05-nlp-foundations-to-advanced/17-chatbots-rule-to-neural/docs/en.md

```arch
node | in | 1,1 | 用户输入 | | client
node | rule | 2,1 | 破坏性检查 | 危险词 | process
node | flow | 3,1 | 结构化流程 | 先确认 | process
node | faq | 2,2 | FAQ 检索 | 阈值 0.6 | store
node | agent | 3,2 | LLM 智能体 | RAG 与工具 | model
node | tools | 4,2 | 工具 | 可调用函数 | process
node | out | 4,1 | 回复 | | client
edge | in | rule |
edge | rule | flow | 破坏性
edge | rule | faq | 其他
edge | faq | out | 命中
edge | faq | agent | None
edge | agent | tools | tool_call
edge | flow | out |
```

## 智能体循环
type: flow
from: phases/05-nlp-foundations-to-advanced/17-chatbots-rule-to-neural/docs/en.md

1. **启动**: `history` 包含一条用户消息。循环最多运行 `max_steps` 次。
2. **LLM**: `llm(history, tools=tools)` 返回文本内容或 `tool_call`。
3. **校验**: 未知工具名或非字典参数会追加错误消息，循环继续。
4. **工具**: 执行 `fn(**args)`。调用记录与结果写入 `history`。
5. **终止**: 不含 `tool_call` 的回复即为最终答案。
6. **预算**: 达到 `max_steps` 后，返回 "I could not complete the task in the step budget."

## 代码中的任务
type: task-table
span: 2
from: phases/05-nlp-foundations-to-advanced/17-chatbots-rule-to-neural/docs/en.md, phases/05-nlp-foundations-to-advanced/29-dialogue-state-tracking/docs/en.md, phases/11-llm-engineering/05-context-engineering/code/main.py

| 任务 | 代码 |
|---|---|
| FAQ 回复或 `None` | `faq_respond(user_input, threshold=0.5)` |
| 检测破坏性请求 | `is_destructive_action(text)` |
| 带步数预算的智能体 | `agent_loop(user_message, tools, llm, max_steps=5)` |
| 评估状态追踪器 | `joint_goal_accuracy(predicted_states, gold_states)` |
| 分配上下文窗口预算 | `ContextBudget(max_tokens=128000, generation_reserve=4000)` |
| 按上限分配组件 | `budget.allocate("tools", tool_text, max_tokens=2000)` |
| 按意图裁剪工具 | `select_tools(query, token_budget=2000)` |
| 将最佳文档放于首尾 | `reorder_lost_in_middle(items, scores)` |

## 基于规则的状态更新
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/29-dialogue-state-tracking/code/main.py

```python
SLOT_EXTRACTORS = {"cuisine": extract_cuisine, "area": extract_area,
                   "price": extract_price, "people": extract_people}

def update_state(state, utterance):
    new_state = dict(state)                    # 切勿重置未提及的槽位
    for slot, extractor in SLOT_EXTRACTORS.items():
        value = extractor(utterance)
        if value is not None:
            new_state[slot] = value            # 用户的更正会覆盖旧值
            continue
        if is_negation(utterance, slot):
            new_state[slot] = None             # 例如「不管菜系了」
    return new_state
```

## 带模式的 LLM 追踪器
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/29-dialogue-state-tracking/docs/en.md

```python
class RestaurantState(BaseModel):
    cuisine: Optional[Literal["italian", "chinese", "indian", "thai", "any"]] = None
    area: Optional[Literal["north", "south", "east", "west", "center"]] = None
    price: Optional[Literal["cheap", "moderate", "expensive"]] = None
    people: Optional[int] = None
    day: Optional[str] = None                  # 自由格式槽位

def llm_dst(history, llm):
    prompt = f"""...{render(history)}...Output only the JSON state."""
    return llm(prompt, response_model=RestaurantState)  # 每轮输出完整状态
```

## 按查询组装上下文
type: flow
from: phases/11-llm-engineering/05-context-engineering/docs/en.md, phases/11-llm-engineering/05-context-engineering/code/main.py

1. **系统提示词**: 置于最前。上限 `max_tokens=1000`。
2. **工具**: 先 `classify_intent` 再 `select_tools`。上限 2000。
3. **检索**: `score_relevance` 丢弃低于阈值的文档。上限 3000。
4. **重排**: `reorder_lost_in_middle` 将最佳文档放在首尾两端。
5. **历史**: 摘要加上近期轮次。上限 5000。
6. **查询**: 置于最后。上限 500。其余留作生成预算。

## 范式与 DST 术语
type: concepts
from: phases/05-nlp-foundations-to-advanced/17-chatbots-rule-to-neural/docs/en.md, phases/05-nlp-foundations-to-advanced/29-dialogue-state-tracking/docs/en.md

- **基于规则**: 依赖模式匹配、意图识别与槽位填充，超出范围即失效。
- **基于检索**: 匹配最相近的预存回复，无生成过程，因而无幻觉。
- **神经 seq2seq**: 表达流畅，但回复泛化且易出现事实漂移。
- **LLM 智能体**: 规划、调用工具、观察结果并决定下一步。
- **槽位**: 后端所需的命名参数，如菜系（cuisine）或日期（date）。
- **分类式 DST**: 对每个槽位与候选值判别是或否，受限于封闭词表。
- **生成式 DST**: 以文本形式生成槽位值，支持开放词表，为现代默认方案。
- **JGA**: 所有槽位全部预测正确的轮次占比，全对或全错。

## 默认值与数值
type: defaults
from: phases/11-llm-engineering/05-context-engineering/code/main.py, phases/11-llm-engineering/05-context-engineering/docs/en.md, phases/05-nlp-foundations-to-advanced/17-chatbots-rule-to-neural/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `max_tokens` | 128000 | `ContextBudget` 的窗口大小 |
| `generation_reserve` | 4000 | 为回答预留 2,000-4,000 |
| `max_history_tokens` | 5000 | 超出时摘要最旧的 2 轮对话 |
| `token_budget` | 2000 | 单次查询的工具定义预算 |
| 相关性阈值 | 0.05 | 课程正文中使用 0.1 |
| Token 估算系数 | 1.3 | 每个空白分词对应的 Token 数 |
| `max_steps` | 5 | 智能体步数预算 |
| FAQ `threshold` | 0.5 | 混合路由中使用 0.6 |

## 故障排查
type: troubleshooting
from: phases/05-nlp-foundations-to-advanced/17-chatbots-rule-to-neural/docs/en.md, phases/05-nlp-foundations-to-advanced/29-dialogue-state-tracking/docs/en.md, phases/11-llm-engineering/05-context-engineering/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 智能体声称执行了未做的操作 | 自信地编造 | 仅采信成功返回的工具结果 |
| 用户输入覆盖系统提示词 | 提示词注入 | 隔离不可信输入、PVE、确认破坏性操作 |
| 同一工具被反复调用 | 死循环 | 设步数预算，对工具调用去重 |
| 最早的对话轮次丢失 | 上下文窗口已满 | 摘要或检索历史轮次 |
| 中间位置的事实被忽略 | 中间迷失 | 将关键事实放于开头或结尾 |
| 更正操作清空了其他槽位 | 重置了未提及槽位 | 仅覆盖被更正的槽位 |
| `"Italian"` 与 `"italian"` 被视为不同 | 大小写差异 | 在所有环节统一大小写规范化 |
| 旧训练数据失效 | 后续新增了槽位 | 对状态模式进行版本管理 |

## 缩略词
type: glossary
from: phases/05-nlp-foundations-to-advanced/17-chatbots-rule-to-neural/docs/en.md, phases/05-nlp-foundations-to-advanced/29-dialogue-state-tracking/docs/en.md, phases/11-llm-engineering/05-context-engineering/docs/en.md

- **DST**: 对话状态追踪（Dialogue State Tracking）。跨轮维护槽位-值字典。
- **JGA**: 联合目标准确率（Joint Goal Accuracy）。MultiWOZ 2.4 顶尖系统达 80-83%。
- **MultiWOZ**: 多领域 WOZ 数据集，标准 DST 基准测试集。
- **LDST**: LLaMA 加 LoRA，使用领域-槽位提示词进行指令微调。
- **TripPy**: 基于 BERT 编码的拷贝式 DST，LLM 时代前的标准方法。
- **PVE**: 规划-验证-执行（Plan-Verify-Execute）。执行前先按计划核验每个动作。
- **RAG**: 检索相关文档，再基于文档内容生成回复。
- **中间迷失**: 首尾准确率达 85-90%，中间部分降至 60-70%。

## 常见问题
type: qa
from: phases/05-nlp-foundations-to-advanced/17-chatbots-rule-to-neural/docs/en.md, phases/05-nlp-foundations-to-advanced/29-dialogue-state-tracking/docs/en.md, phases/11-llm-engineering/05-context-engineering/docs/en.md

- **为什么做路由而不用单一模型？** 没有哪一种架构能完美处理所有请求。
- **为什么支付等操作用规则？** 破坏性操作需要确定性且经确认的流程。
- **增量更新还是全量重生成？** 根据历史重生成整个状态，能更好地处理用户更正。
- **全量重生成的代价是什么？** 总 Token 数为 $O(n^2)$。需限制或摘要旧轮次。
- **更大的上下文窗口就够了吗？** 不够。经过筛选的 10K 上下文往往胜过堆砌的 100K。

## 实用技巧
type: tips
from: phases/05-nlp-foundations-to-advanced/17-chatbots-rule-to-neural/docs/en.md, phases/05-nlp-foundations-to-advanced/29-dialogue-state-tracking/docs/en.md, phases/11-llm-engineering/05-context-engineering/docs/en.md

- 低于 FAQ 阈值时返回 `None` 并升级处理。
- 记录智能体每一步日志，度量偏离任务率（off-task rate）。
- 将自由格式槽位（人名、时间）与封闭槽位（菜系、区域）结合使用。
- 始终传入完整对话历史，确保早期设置的槽位不会丢失。
- 工具裁剪可减少 60-80% 的工具 Token 消耗。
- 两三个高质量少样本示例往往胜过冗长的指令。
