---
id: prompt-engineering
title: 提示词工程
code: PE
subtitle: 编写高质量提示词、添加示例与推理链、投票自洽以及精细预算上下文窗口，附课程 Python 实现。
hue: 230
sources: phases/11-llm-engineering/01-prompt-engineering, phases/11-llm-engineering/02-few-shot-cot, phases/11-llm-engineering/05-context-engineering, phases/11-llm-engineering/15-prompt-caching
source_hash: 3156fd874b6b7119
---

## 上下文窗口的组成
type: architecture
from: phases/11-llm-engineering/05-context-engineering/docs/en.md

```arch
node | sys | 1,1 | 系统提示词 | 约 500 词元
node | tools | 2,1 | 工具定义 | 2K 到 8K 词元
node | ret | 3,1 | 检索上下文 | 2K 到 10K 词元
node | hist | 4,1 | 对话历史 | 2K 到 20K 词元
node | shots | 4,2 | 少样本示例 | 1K 到 3K 词元
node | query | 3,2 | 用户查询 | 100 到 500 词元
node | gen | 2,2 | 生成预算 | 2K 到 8K 词元
node | win | 1,2 | 上下文窗口 | 输入加输出总量
edge | sys | tools |
edge | tools | ret |
edge | ret | hist |
edge | hist | shots |
edge | shots | query |
edge | query | gen |
edge | gen | win | 总计
```

## 为每次查询组装上下文
type: flow
from: phases/11-llm-engineering/05-context-engineering/code/main.py, phases/11-llm-engineering/05-context-engineering/docs/en.md

1. **ContextBudget**: 可用词元预算等于 `max_tokens` 减去 `generation_reserve`。
2. **系统提示词**: 最先分配预算，上限为 1000 词元。
3. **select_tools**: `classify_intent` 识别意图，在 2000 词元内保留匹配工具。
4. **score_relevance**: 仅保留词汇重叠率达到 0.05 及以上的检索文档。
5. **reorder_lost_in_middle**: 将最相关的文档放在首尾两端，分配上限 3000 词元。
6. **ConversationManager**: 拼接旧轮次摘要与近期对话原文，上限 5000 词元。
7. **用户查询**: 最后分配用户当前提问，上限 500 词元。

## 代码中的核心任务
type: task-table
from: phases/11-llm-engineering/01-prompt-engineering/code/prompt_engineering.py, phases/11-llm-engineering/02-few-shot-cot/code/advanced_prompting.py, phases/11-llm-engineering/05-context-engineering/code/main.py

| 任务 | 代码 |
|---|---|
| 基于模式模板构建提示词 | `build_prompt("persona", <variables>)` |
| 构建多轮对话消息列表 | `build_multi_turn(<pattern>, <turns>)` |
| 为模型单条输出评分 | `score_response(<text>, <criteria>)` |
| 构造少样本思维链提示词 | `build_cot_prompt(question, examples, num_examples=3)` |
| 多路采样多数投票自洽求解 | `self_consistency_solve(question, examples, client, model, n_samples=5)` |
| 逐级升级：CoT -> 投票 -> ToT | `solve_with_escalation(question, examples, client, model)` |
| 预算并划分上下文窗口 | `ContextBudget(max_tokens=128000, generation_reserve=4000)` |
| 按意图裁剪冗余工具定义 | `select_tools(query, token_budget=2000)` |

## 自洽性多数投票
type: annotated-code
lang: python
from: phases/11-llm-engineering/02-few-shot-cot/code/advanced_prompting.py

```python
system, user = build_cot_prompt(question, examples)  # 默认嵌入 3 个解题示例
answers = []
for _ in range(n_samples):                       # n_samples 默认为 5
    text = call_llm(client, model, system, user, temperature=0.7)
    answer = extract_answer(text)                # 解析 "The answer is <n>"
    if answer is not None:
        answers.append(answer)
vote_counts = Counter(answers)
best_answer = vote_counts.most_common(1)[0][0]   # 票数最多的答案
confidence = vote_counts[best_answer] / len(answers)
if confidence >= 0.8 and single_answer == sc_answer:
    ...                                          # 置信度达标则直接采纳投票结果
tree_of_thought_solve(question, client, model, breadth=3, depth=2)  # 否则升级为 ToT
```

## 推理技术选型
type: command-table
from: phases/11-llm-engineering/02-few-shot-cot/docs/en.md

| 技术方案 | 适用场景与开销 |
|---|---|
| 零样本（Zero-shot） | 简单任务：1 次调用，零额外词元开销 |
| 少样本（Few-shot） | 格式对齐：额外消耗 200-500 词元 |
| 零样本思维链（Zero-shot CoT） | 加入 "Let's think step by step"，约 50-200 词元 |
| 少样本思维链（Few-shot CoT） | 单次调用最高准确率，约 300-600 词元 |
| 自洽性投票（N=5） | 高风险复杂推理，消耗 5 倍词元成本 |
| 思维树（Tree-of-Thought） | 搜寻与规划类问题，需 10-40+ 次调用 |
| ReAct 框架 | 结合工具的外部知识推理，需 3-10+ 次调用 |
| 提示词链（Prompt chaining） | 复杂多步任务拆解，需 2-5 次调用 |

## 提示词结构与模式
type: concepts
from: phases/11-llm-engineering/01-prompt-engineering/docs/en.md, phases/11-llm-engineering/05-context-engineering/docs/en.md

- **系统消息（System）**: 定义身份、规则与约束，跨轮次持久保留。
- **用户消息（User）**: 承载当前具体任务，每轮对话都会变化。
- **助手预填（Prefill）**: 预先填入部分前缀（如 `{`），强力锚定输出格式。
- **角色设定（Role）**: 具体的角色设定能够收窄模型的输出分布。
- **约束表达**: 负向“Do NOT”、正向“Always”以及条件句“If X then Y”。
- **分隔符**: 使用 `<analysis>` 等 XML 标签清晰隔离不同区段。
- **清晰度要素**: 指明格式、长度、受众、包含与排除项，外加一个示例。
- **中间迷失效应**: 关键信息放首尾准确率 85-90%，放中间仅 60-70%。

## 默认值与关键数字
type: defaults
from: phases/11-llm-engineering/01-prompt-engineering/docs/en.md, phases/11-llm-engineering/02-few-shot-cot/docs/en.md, phases/11-llm-engineering/02-few-shot-cot/code/advanced_prompting.py, phases/11-llm-engineering/05-context-engineering/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| 抽取与写代码温度 | 0.0 | Top-p 为 1.0，也用于提示词回归测试 |
| 摘要生成温度 | 0.3 | Top-p 为 0.9 |
| 通用问答温度 | 0.7 | Top-p 为 0.95 |
| 少样本示例数 | 3-5 | 标签类别较多时每个类别给一个示例 |
| `n_samples` | 5 | 在温度 0.7 下采样；N=3 是投票下限 |
| 投票采纳置信度阈值 | 0.8 | 低于该阈值时升级为思维树（ToT） |
| `generation_reserve` | 4000 | 为模型生成回复预留的词元空间 |
| 系统提示词长度 | under 500 tokens | 适用于绝大多数常规任务 |

## 故障排查
type: troubleshooting
from: phases/11-llm-engineering/01-prompt-engineering/docs/en.md, phases/11-llm-engineering/02-few-shot-cot/docs/en.md, phases/11-llm-engineering/05-context-engineering/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 输出流于平庸、缺乏针对性 | 任务描述含糊、角色过于宽泛 | 明确具体角色、输出格式、长度与受众 |
| 自信地胡言乱语 | 角色在训练语料中过于冷门罕见 | 换用更常见、不那么偏门的角色设定 |
| 模型遵守一条规则却无视另一条 | 指令之间存在逻辑冲突 | 逐条审计提示词消除矛盾约束 |
| 规则越写越多效果反而变差 | 塞入了 2,000 词的冗长规则 | 将系统提示词精简到 500 词元以内 |
| 用户输入覆盖了系统指令 | 遭遇提示词注入攻击 | 校验输入、加 XML 分隔符并过滤输出 |
| 所有自洽投票样本完全一模一样 | 采样温度设成了 0.0 | 将采样温度调高至 0.7 |
| 投票结果无法提取并统计比对 | 输出没有统一答案格式 | 要求末尾固定以 "The answer is [number]" 结尾 |
| 长上下文中的关键事实被忽略 | 事实埋在上下文正中间 | 移至开头或末尾，或在末尾再重复一遍 |

## 缩写词表
type: glossary
from: phases/11-llm-engineering/01-prompt-engineering/docs/en.md, phases/11-llm-engineering/02-few-shot-cot/docs/en.md, phases/11-llm-engineering/05-context-engineering/docs/en.md

- **CoT**: 思维链（Chain-of-Thought），在最终答案之前生成中间推理词元。
- **ToT**: 思维树（Tree-of-Thought），生成、评分并剪枝多条推理分支。
- **ReAct**: 思考-行动-观察（Thought, Action, Observation）工具交互循环。
- **自洽性（Self-consistency）**: 在大于 0 的温度下采样 N 次并取多数投票。
- **Top-p**: 核采样（Nucleus sampling），选取累计概率达到 p 的最小词元集合。
- **少样本（Few-shot）**: 在提示词中嵌入 2-10 组输入输出示例。
- **NIAH**: 大海捞针测试（Needle in a Haystack），评测长上下文不同位置的召回率。

## 常见问题
type: qa
from: phases/11-llm-engineering/01-prompt-engineering/docs/en.md, phases/11-llm-engineering/02-few-shot-cot/docs/en.md

- **为什么思维链（CoT）能提升准确率？** 每一步推理词元都会成为下一步的上下文，从而扩展了有效计算深度。
- **什么时候 CoT 反而会帮倒忙？** 简单事实召回或单步分类任务，白白多耗 50-200 个词元。
- **推理模型还需要手动加 CoT 提示吗？** 不需要，推理模型内部自带推理，加了反而多余。
- **为什么测试提示词要先用温度 0？** 这样可以剥离采样随机噪声，纯粹评估提示词本身的质量。
- **温度和 Top-p 可以同时调吗？** 不建议同时调整，只调其中一个，两者耦合行为不可预测。

## 实用提示
type: tips
from: phases/11-llm-engineering/02-few-shot-cot/docs/en.md, phases/11-llm-engineering/05-context-engineering/docs/en.md, phases/11-llm-engineering/15-prompt-caching/docs/en.md

- 挑选与当前输入相似的示例，并覆盖所有可能的目标标签。
- 把最关键的指令放在最前面，把用户查询放在最后面。
- 丢弃低于相关性阈值的检索片段，劣质检索结果比没有检索更糟。
- 只注入当前意图必需的工具定义，工具词元开销可削减 60-80%。
- 对话历史超过阈值（如 5,000 词元）后应及时总结压缩。
- 为命中提示词缓存（Prompt caching），把稳定不变的内容放顶部，把动态变化的内容放底部。
