# Evidence: cheatsheets/prompt-engineering.md

缩写: P11 = phases/11-llm-engineering. L01 = P11/01-prompt-engineering, L02 = P11/02-few-shot-cot, L05 = P11/05-context-engineering, L15 = P11/15-prompt-caching. d = docs/en.md. Code files: L01/c = code/prompt_engineering.py, L02/c = code/advanced_prompting.py, L05/c = code/main.py.

## 上下文窗口的组成 (architecture, 8 nodes, 7 edges)
- 系统提示词约 500: L05/d:40
- 工具定义约 2K-8K: L05/d:41
- 检索上下文约 2K-10K: L05/d:42
- 对话历史约 2K-20K: L05/d:43
- 少样本示例约 1K-3K: L05/d:44
- 用户查询约 100-500: L05/d:45
- 生成预算约 2K-8K: L05/d:46
- 上下文窗口等于输入加输出总量: L01/d:172, L05/d:574
- 连线按窗口布局顺序依次连接: L05/d:40-45

## 为每次查询组装上下文 (flow, 7 steps)
1. available = max_tokens - generation_reserve: L05/c:16-20
2. 最先分配 system_prompt，max_tokens=1000: L05/c:267
3. select_tools 配合 classify_intent，token_budget=2000: L05/c:203-238, 270-271
4. score_relevance 阈值 0.05（文档版示例用 0.1）: L05/c:82-93, 273-278, L05/d:453
5. reorder_lost_in_middle 最佳放首尾，max_tokens=3000: L05/c:68-80, 280-284, L05/d:243
6. ConversationManager 摘要加近期轮次，max_tokens=5000: L05/c:95-137, 286-288
7. 最后分配 user_query，max_tokens=500，查询置尾: L05/c:290, L05/d:68

## 代码中的核心任务 (task-table, 8)
- build_prompt("persona", ...): L01/c:170, L01/d:851
- build_multi_turn(pattern_name, turns): L01/c:194
- score_response(response_text, criteria): L01/c:321
- build_cot_prompt(question, examples, num_examples=3): L02/c:123
- self_consistency_solve(..., n_samples=5): L02/c:191
- solve_with_escalation(question, examples, client, model): L02/c:336
- ContextBudget(max_tokens=128000, generation_reserve=4000): L05/c:16-17
- select_tools(query, token_budget=2000): L05/c:227

## 自洽性多数投票 (annotated-code, 12 lines)
- build_cot_prompt 默认 3 个示例: L02/c:123, 192
- 循环 n_samples 次以 temperature=0.7 调用 call_llm: L02/c:196-197
- extract_answer 解析 "The answer is": L02/c:104-121, 199
- 将答案加入 answers: L02/c:200-201
- Counter、most_common 与 confidence 计算: L02/c:206-208
- 判断 confidence >= 0.8 且 single_answer == sc_answer: L02/c:343
- tree_of_thought_solve(question, client, model, breadth=3, depth=2): L02/c:352-354

## 推理技术选型 (command-table, 8)
- 零样本: L02/d:313
- 少样本: L02/d:314
- 零样本 CoT: L02/d:315
- 少样本 CoT: L02/d:316
- 自洽性投票 N=5: L02/d:317
- 思维树 ToT: L02/d:319
- ReAct: L02/d:320
- 提示词链: L02/d:321
- "Let's think step by step": L02/d:104

## 提示词结构与模式 (concepts, 8)
- 系统消息: L01/d:62, 1008
- 用户消息: L01/d:64
- 助手预填 "{": L01/d:66, 926, 935
- 角色收窄输出分布: L01/d:72, 83
- 负向、正向与条件约束: L01/d:134-138
- XML 分隔符 <analysis>: L01/d:121-126
- 清晰度规则（格式、长度、受众、包含与排除、一个示例）: L01/d:101-107
- 中间迷失 85-90% 对比 60-70%: L05/d:63

## 默认值与关键数字 (defaults, 8)
- 0.0 / top-p 1.0 用于抽取、分类与代码，测试亦用温度 0: L01/d:162, 298
- 0.3 / 0.9 用于摘要: L01/d:163
- 0.7 / 0.95 用于通用问答: L01/d:164
- 3-5 个示例，每类一个: L02/d:63
- 温度 0.7 下 n_samples 5，最小 N=3: L02/c:191, 197, L02/d:141
- 0.8 置信度否则升级 ToT: L02/c:343, L02/d:447-454
- generation_reserve 4000，至少预留 2,000-4,000: L05/c:17, L05/d:102
- 系统提示词低于 500 词元: L01/d:284

## 故障排查 (troubleshooting, 8)
- 泛泛而谈源自任务模糊与宽泛角色: L01/d:78, 87, 101-107
- 过于罕见的角色导致自信胡说: L01/d:83
- 自相矛盾的指令: L01/d:286
- 过度约束（2,000 词）应精简至 500 词元以内: L01/d:284
- 提示词注入防护措施: L01/d:282
- 温度 0.0 导致全部采样相同: L02/d:408
- 投票需要固定答案格式: L02/d:374, L02/c:127-128
- 中间迷失需置于首尾或末尾重复: L05/d:61-70

## 缩写词表 (glossary, 7)
- CoT 思维链: L02/d:67, 561
- ToT 思维树: L02/d:145, 186-190, 563
- ReAct 思考-行动-观察: L02/d:198, 564
- Self-consistency 自洽性投票: L02/d:562
- Top-p 核采样: L01/d:168, 1010
- Few-shot 2-10 个示例: L01/d:1011
- NIAH 大海捞针测试: L05/d:9, 24, 591

## 常见问题 (qa, 5)
- CoT 扩展推理计算深度: L02/d:86
- 简单召回加 CoT 反而多耗 50-200 词元: L02/d:108
- 推理模型已内置 CoT: L02/d:100
- 温度 0 隔离提示词质量与采样噪声: L01/d:298
- 温度与 top-p 二选一不同时调: L01/d:168

## 实用提示 (tips, 6)
- 挑选相似示例并覆盖全部分类标签: L02/d:57-61
- 关键指令置首、用户查询置尾: L05/d:67-68
- 相关性过滤，劣质检索不如不检索: L05/d:96, 108
- 按意图裁剪工具可省 60-80%: L05/d:94
- 历史超过 5,000 词元及时总结: L05/d:106
- 稳定放顶部、变化放底部以命中提示词缓存: L15/d:32
