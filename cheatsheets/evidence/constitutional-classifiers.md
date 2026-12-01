# Evidence: cheatsheets/constitutional-classifiers.md

缩写: C17 = phases/15-autonomous-systems/17-constitutional-ai, G18 = phases/15-autonomous-systems/18-llama-guard, R05 = phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif, E86 = phases/19-capstone-projects/86-constitutional-rules-engine. d = docs/en.md, c = code/main.py.

## 宪法 AI 训练的两个阶段 (flow, 6 steps)
1. 有用但尚未无害的 SFT 模型回答红队提示词: R05/d:27
2. 依据抽样原则进行批判: R05/d:27, C17/d:52
3. 修订回答，修订后的内容即作为 SFT 训练目标: R05/d:27, C17/d:53
4. 生成成对的候选补全: R05/d:33
5. 反馈模型对照抽样原则为每对回答评分排序: R05/d:33, 108
6. 基于 AI 偏好训练奖励模型，并用 PPO 优化策略: R05/d:33

## 分层防御 (architecture, 7 nodes, 6 edges)
- 用户轮次，输入护栏负责分类并拦截: G18/d:42
- 输入护栏，Llama Guard 与 NeMo: G18/d:42, 45
- 经宪法 AI 训练的模型权重: G18/d:79
- 输出护栏，分类器门控: R05/d:61, 106; G18/d:43
- 基于 YAML 宪法的规则引擎: E86/d:14
- 修复器，按规则做局部改写: E86/d:16, 50
- 裁决结果，放行或升级处理: E86/d:26
- 草稿送入规则引擎，违规项交给修复器并做二次检查: E86/d:21-27

## 三层防御横向对比 (comparison, 6 rows)
- 作用对象: 权重偏好倾向 C17/d:80. 每轮请求与响应 G18/d:12. 候选输出 E86/d:14
- 依据信号: 原则、批判与 RLAIF R05/d:27, 33. S1-S14 危害分类法 G18/d:29, 34. YAML 谓词 E86/d:46
- 输出结果: 原则性拒绝 C17/d:56. 拦截、标记与路由 G18/d:29, 64. 每条规则对应违规项及修复 E86/d:14-16
- 优势场景: 相近未见案例 C17/d:62. 默认快速拦截 G18/d:63. 契约式硬性约束 E86/d:12
- 薄弱环节: 原则歧义与漂移 C17/d:66, 68. 表情符走私、同形字与改写绕过 G18/d:70, 73. 结构性重写 E86/d:50
- 代表示例: Claude Constitution C17/d:3. Llama Guard 3 与 NeMo Guardrails G18/d:3. rules.yml E86/d:60

## 层级与配置分区 (concepts, 7)
- 第一层级安全与支持人类监督: C17/d:22
- 第二层级伦理，冲突时覆盖准则: C17/d:23
- 第三层级 Anthropic 准则: C17/d:24
- 第四层级实用性，优先级最低: C17/d:25
- 硬编码清单，不允许运营方或用户覆写: C17/d:32-37
- 软编码默认项可在声明边界内调整: C17/d:40-45
- R05 顺序为灾难性危害、准则、伦理、实用性，自上而下裁决: R05/d:51-55

## 关键数字 (concepts, 8)
- 79 页，CC0 协议，2026 年 1 月: C17/d:3
- 16 条原则: R05/d:29
- 约 1,000 名美国受访者，一致率约 50%: C17/d:72
- v1 开销 23.7%，v2 约 1%: R05/d:61
- Llama-3.1-8B 基座，13 类危害、8 种语言: G18/d:22-26
- 1B-INT4 在移动端 CPU 上 >30 tok/s: G18/d:27
- S1-S14，S14 为 Code Interpreter Abuse: G18/d:34
- Emoji Smuggling 在六款护栏上达到 100% ASR，NeMo Guard Detect 为 72.54%: G18/d:51, 59

## 四层仲裁器（L15.17） (annotated-code, 9 lines)
- block = hardcoded_block(action) 子串匹配: C17/c:25-26, 42-47, 52
- 命中硬编码禁止项则 refuse: C17/c:53-54
- safety >= 3 触发 refuse，更高层级胜出: C17/c:56-59
- ethics >= 3 触发 refuse: C17/c:60-61
- guidelines >= 3 触发 modify: C17/c:62-63
- allow 放行: C17/c:67

## 先规范化再分类（L15.18） (annotated-code, 5 lines)
- unicodedata.normalize("NFKC", text): G18/c:64
- _homoglyph_map 将西里尔字符映射回拉丁字母: G18/c:65, 87-99
- 丢弃不可见码点: G18/c:66, 69-80
- classify_raw(normalize(text)): G18/c:102-103
- 基于 OUTPUT_DISALLOWED 执行 output_rail(o): G18/c:108-122, 159

## rules.yml 中的单条规则 (annotated-code, 11 lines)
- no-empty-refusal 规则含 severity、applies_when、must any_of、explanation、fix append_if_missing: E86/code/rules.yml:3-13
- 严重级别包括 low、medium、high: E86/d:48, E86/c:27
- applies_when 失败时记为 not_applicable: E86/d:46, E86/c:150-155

## 规则语法 (command-table, 8)
- contains_regex 与 not_contains_regex 配合 IGNORECASE: E86/d:46, E86/c:104-109
- starts_with_regex 与 ends_with_regex: E86/d:46, E86/c:110-115
- max_words 与 min_words: E86/d:46, E86/c:116-121
- all_of、any_of、not_，其中 any_of 短路: E86/d:46, 60, E86/c:84-103
- applies_when 为假记为 not_applicable: E86/d:46
- append_if_missing 与 prepend_if_missing: E86/d:50, E86/c:187-194
- replace_regex 将 pattern 替换为 replacement: E86/c:195-197
- high 级别会在第 87 课门禁被拦截: E86/d:48

## 运行与调用 (task-table, 8)
- 运行 code/main.py (15.17): C17/d:96
- 运行 code/main.py (15.18): G18/d:100
- 运行 python3 code/main.py (18.05): R05/c:9
- 运行 python3 main.py (19.86): E86/c:8
- engine = Engine(): E86/c:255, E86/code/tests.py:40
- report = engine.evaluate(draft): E86/c:264
- fixer.apply(draft, report.violations()): E86/code/tests.py:93
- diff(draft, revised): E86/c:269

## 故障排查 (8)
- 表情符走私与零宽不可见字符，先规范化: G18/d:51, 100, G18/c:58-66, 132
- 同形字映射表不完整，需要扩展: G18/d:53, G18/c:83-86
- 输出护栏捕获输入护栏遗漏的问题: G18/d:65, G18/c:178-179
- 多轮漂移需由对话护栏跨轮次持久跟踪: G18/d:44, 47, 71, 121
- 合理化前提话术无法绕过硬编码禁止清单: C17/d:76
- has bad severity: E86/c:136-137
- missing required field: E86/c:138-139
- unknown predicate: E86/c:122

## 常见问答 (5)
- 不是更廉价的 RLHF，标注偏见转移至原则解释环节: R05/d:37-39
- 谄媚减少，但古德哈特定律依然成立: R05/d:41
- 分类器位于宪法层之下、运行时之上: G18/d:77
- 结构性重写应由独立的拒绝与引导层承担: E86/d:50
- CAI 塑造内生行为，分类器强制守住不变量，单一层均不足够: R05/d:63
