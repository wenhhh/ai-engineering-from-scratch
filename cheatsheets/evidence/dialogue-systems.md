# Evidence: cheatsheets/dialogue-systems.md

缩写: P05 = phases/05-nlp-foundations-to-advanced. CB = P05/17-chatbots-rule-to-neural, DST = P05/29-dialogue-state-tracking, CE = phases/11-llm-engineering/05-context-engineering. d = docs/en.md, c = code/main.py.

## 混合路由 (architecture, 7 nodes, 7 edges)
- 用户输入进入 hybrid_chat: CB/d:168
- 危险词触发破坏性检查: CB/d:169, 179-181
- 破坏性操作进入需确认的结构化流程: CB/d:170, 207, 235
- 阈值 0.6 的 FAQ 检索: CB/d:172-174
- 低于阈值时 FAQ 返回 None 并升级: CB/d:111-116
- 结合 RAG 与工具调用的 LLM 智能体循环: CB/d:50, 176, 194
- 工具为可调用函数: CB/d:161
- 返回回复: CB/d:157, 174

## 智能体循环 (flow, 6 steps)
1. history 以用户消息开头，最多迭代 range(max_steps): CB/d:136-138
2. 调用 llm(history, tools=tools) 并检查 response.get("tool_call"): CB/d:139-140
3. 未知工具名或非字典参数追加错误并继续循环: CB/d:144-151
4. 执行 fn(**args)，将调用与结果追加到 history: CB/d:152-155
5. 无 tool_call 时返回 response["content"]: CB/d:156-157, 161
6. 步数耗尽返回提示信息: CB/d:158, 161

## 代码中的任务 (task-table, 8 rows)
- faq_respond(user_input, threshold=0.5)，未命中返回 None: CB/d:107-113
- is_destructive_action(text): CB/d:179
- agent_loop(user_message, tools, llm, max_steps=5): CB/d:136
- joint_goal_accuracy(predicted_states, gold_states): DST/d:129-131
- ContextBudget(max_tokens=128000, generation_reserve=4000): CE/c:17, 307
- budget.allocate("tools", tool_text, max_tokens=2000): CE/c:271
- select_tools(query, token_budget=2000): CE/c:227
- reorder_lost_in_middle(items, scores): CE/c:68-79

## 基于规则的状态更新 (annotated-code, 13 lines)
- 包含四个提取器的 SLOT_EXTRACTORS 字典: DST/c:56-61
- update_state 复制状态: DST/c:73-74; 切勿重置未提及槽位: DST/d:96
- 提取器返回值覆盖槽位: DST/c:75-79; 更正必须覆盖: DST/d:98
- is_negation 清空槽位: DST/c:80-81, 68-70; 否定必须清空: DST/d:97
- 返回 new_state: DST/c:82

## 带模式的 LLM 追踪器 (annotated-code, 10 lines)
- RestaurantState 字段与 Literal 枚举集合: DST/d:107-112
- day 自由格式槽位: DST/d:112, 154
- 含 render(history) 与 "Output only the JSON state." 的 llm_dst 提示词: DST/d:115-120
- llm(prompt, response_model=RestaurantState): DST/d:121
- 根据历史重生成完整状态: DST/d:146

## 按查询组装上下文 (flow, 6 steps)
1. system_prompt 置于最前，max_tokens=1000: CE/c:267, CE/d:67
2. 先 classify_intent 再 select_tools，max_tokens=2000: CE/c:228, 269-271, CE/d:151-152
3. score_relevance 按阈值过滤，max_tokens=3000: CE/c:273-284
4. reorder_lost_in_middle 将最佳文档放于首尾: CE/c:282, CE/d:243
5. 通过 get_context 获取历史（摘要加近期轮次），max_tokens=5000: CE/c:126-136, 286-288
6. user_query 置于最后，max_tokens=500，其余为生成预算: CE/c:290, 20, CE/d:68

## 范式与 DST 术语 (concepts, 8 bullets)
- 基于规则的模式、意图与槽位填充，超范围即失效: CB/d:44
- 基于检索匹配最近预存回复，无幻觉: CB/d:46
- 神经 seq2seq 回复泛化且存在事实漂移: CB/d:48
- LLM 智能体规划、调用工具、观察并决策: CB/d:50
- 槽位即命名参数（cuisine、date 等）: DST/d:205, CB/d:249
- 分类式 DST 对每个 (slot, candidate_value) 判别是/否，封闭词表: DST/d:32
- 生成式 DST 输出自由文本，开放词表，现代默认方案: DST/d:33
- JGA 要求所有槽位全部正确，全对或全错: DST/d:35, 207

## 默认值与数值 (defaults, 8 rows)
- max_tokens 为 128000: CE/c:17
- generation_reserve 为 4000，预留 2,000-4,000: CE/c:17, CE/d:102
- max_history_tokens 为 5000，将最旧两轮摘要合并: CE/c:96, 110-114
- token_budget 为 2000: CE/c:227
- 相关性阈值在代码中为 0.05，文档中为 0.1: CE/c:274, CE/d:453
- 每个词约 1.3 个 Token: CE/c:9
- max_steps 为 5: CB/d:136
- FAQ 阈值 0.5，混合路由用 0.6: CB/d:107, 172

## 故障排查 (troubleshooting, 8 rows)
- 自信编造，未获成功工具返回切勿声称已执行: CB/d:202
- 提示词注入，隔离不可信输入、PVE、二次确认: CB/d:203, 207
- 死循环，设置步数预算与调用去重: CB/d:211
- 上下文窗口耗尽，摘要或检索旧轮次: CB/d:212
- 中间迷失，重要信息放前、查询放后: CE/d:61-69
- 更正不应清空其他槽位: DST/d:50, 96
- 大小写敏感，全链路规范化: DST/d:152
- 模式漂移，进行模式版本管理: DST/d:151

## 缩略词 (glossary, 8 bullets)
- DST 维护槽位-值字典: DST/d:204
- JGA 与 MultiWOZ 2.4 顶尖系统 80-83%: DST/d:134, 207
- MultiWOZ 多领域 WOZ 数据集: DST/d:208
- LDST 基于 LLaMA + LoRA 的领域-槽位指令微调: DST/d:41
- TripPy 基于 BERT 的拷贝式 DST，LLM 前标准: DST/d:40
- PVE 规划-验证-执行: CB/d:207
- RAG 检索文档后基于事实生成: CB/d:250
- 中间迷失：两端准确率 85-90%，中间 60-70%: CE/d:63

## 常见问题 (qa, 5 bullets)
- 单一架构无法胜任所有请求: CB/d:198
- 破坏性操作采用规则流程: CB/d:184, 235
- 重生成完整状态可处理更正: DST/d:146
- 总 Token 开销 O(n^2)，需限制或摘要: DST/d:150
- 精挑的 10K 常胜过堆砌的 100K: CE/d:26

## 实用技巧 (tips, 6 bullets)
- 返回 None 并升级处理: CB/d:116
- 记录每步日志（可观测性）并评估偏离任务率: CB/d:163, 210
- 自由格式槽位与封闭集合槽位结合: DST/d:154
- 始终传入完整对话历史: DST/d:153
- 工具裁剪减少 60-80%: CE/d:94, 580
- 两到三个少样本示例: CE/d:100
