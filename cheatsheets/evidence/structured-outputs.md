# Evidence: cheatsheets/structured-outputs.md

缩写: CD = phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding, SO = phases/11-llm-engineering/03-structured-outputs, TP = phases/13-tools-and-protocols/04-structured-output, PJ = projects/json-schema-output-guard. d = docs/en.md, c = code/main.py, M = PJ/solution/main.ts, CLI = PJ/solution/cli.ts, S4 = PJ/stages/04-bounded-repair/docs/en.md.

## 输出守卫流水线 (architecture, 7 nodes, 8 edges)
- generate(feedback, attempt) 回调: M:206-207, PJ/README.md:44
- parseJSON 100_000 字节上限: M:114-117
- checkSchema 预检，深度 > 32 拒绝: M:45-52, 193, 213
- validate 返回带路径的 Issue[]: M:118-125, 129-130
- accepted 返回值与追踪轨迹: M:220
- repair 消耗 maxAttempts 预算: M:206-219
- 最后一次仍失败则 exhausted: M:222, S4:7
- Issue[] 回传给 generate 修复: M:217-218, S4:7

## 单步受限解码 (flow, 5 steps)
1. 约 10 万词表上的 logit 向量: CD/d:28
2. fsm.valid_tokens(state, tokenizer) 可接受路径: CD/d:78, 86
3. mask_logits 将其余设为 float("-inf"): CD/d:66-70, CD/c:51-52
4. softmax 将概率集中于合法词元并采样: CD/d:28, 80, CD/c:71-72
5. fsm.transition(state, tok) 循环直至 fsm.is_accept(state): CD/d:76, 82

## 运行输出守卫项目 (command-table, 4 rows)
- --init 创建初始失败工作区: PJ/README.md:9, 12
- --stage 1 --path ... --strict 评分第 1 至 4 阶段: PJ/README.md:13, 48-53, S4:34
- --all --solution --strict: PJ/README.md:31
- node cli.ts --schema samples/schema.json --attempts samples/attempts.json --output guard.json --html guard.html 演示第 1 次在 $/confidence 失败: PJ/README.md:21, 33, PJ/README.md:38
- <ws> = learning-artifacts/json-schema-output-guard: PJ/README.md:12, 20

## 代码中的任务函数 (task-table, 8 rows)
- outlines.generate.json(model, Review): CD/d:102-103
- instructor.from_anthropic(Anthropic()): CD/d:126
- client.beta.chat.completions.parse(... response_format=Product): SO/d:441-447
- validate_schema(data, schema) 返回错误: SO/d:149-152
- extract_with_retry(text, schema, max_retries=3): SO/d:345
- process_model_output(raw, INVOICE_SCHEMA): TP/c:125, 188
- guard(raw, schema) 返回 ok、value、issues: M:189-205
- repair(generate, schema, maxAttempts): M:206-210, PJ/API.md:3

## 常见问答 (qa, 5 bullets)
- 拒绝不重试，返回类型化拒绝: TP/d:115
- 强制词元跳过生成往往更快: CD/d:39
- 3B 加语法胜过 70B 纯提示词: TP/d:102
- 通过验收不代表事实正确: PJ/README.md:46
- 先调 checkSchema 不消耗提供方预算: S4:27

## 实践提示 (tips, 7 bullets)
- 本地扁平用 Outlines，递归用 XGrammar 或 llguidance: CD/d:172-173
- vLLM guided_json、guided_regex、guided_choice: CD/d:34, 174
- 多 Schema 选一用工具调用: SO/d:120
- 回传结构化 Issue[]: PJ/README.md:44, S4:7
- 轨迹保留全部尝试: S4:7
- 拒绝 $ref、format 与组合器: PJ/README.md:46
- <ws> 路径说明: PJ/README.md:12

## Pydantic Schema 与 Instructor (annotated-code, 12 lines)
- Invoice 模型含 vendor、total_usd Field(ge=0)、line_items: CD/d:120-123
- instructor.from_anthropic(Anthropic()): CD/d:126
- client.messages.create(model="claude-opus-4-7", max_tokens=1024, response_model=Invoice, messages=...): CD/d:127-132
- 校验失败默认重试 3 次: CD/d:135

## TypeScript 有界修复 (annotated-code, 10 lines)
- schema 含 answer minLength 1、confidence 0..1、required、additionalProperties false: M:228-236
- additionalProperties false 时未知字段报 Issue: M:183-184
- repair(async (_, i) => outputs[i - 1], schema) 返回状态与轨迹: M:243, 220-222

## 控制层级对比 (concepts, 8 bullets)
- 纯提示词约 90% 有效: SO/d:42, 53
- JSON 模式合法 JSON 但无 Schema 保证: SO/d:55
- Schema 模式各主流提供方原生支持: SO/d:57
- 受限解码构造上 100% 合法: CD/d:20, SO/d:59
- Instructor 不改 logits 而靠重试: CD/d:35, 135
- Outlines FSM，递归 Schema 需展平: CD/d:32
- XGrammar / llguidance CFG 支持递归 JSON Schema: CD/d:33
- 严格模式：required 全覆盖、additionalProperties false、无 $ref: TP/d:51

## 默认值与关键数字 (defaults, 8 rows)
- max_retries 默认 3: SO/d:345
- Instructor 重试默认 3: CD/d:135
- 超过 3x 说明 Schema 有误: TP/d:95, 98
- maxAttempts 3，预算 1..10: M:209, 211-212
- 深度上限 32: M:47, 125
- JSON.parse 前体积上限 100_000 字节: M:115-116
- 非 ok 或未接受时退出码 2: CLI:51-55
- 纯提示词 JSON 85 to 95 percent: TP/d:21

## 故障排查 (troubleshooting, 8 rows)
- answer 在 reasoning 前需对调顺序: CD/d:43-53, 161
- 语法过严编造日期，允许 null 或哨兵: CD/d:160
- 万级枚举超时改用 Top-k 检索: CD/d:159
- 递归 Schema 用 XGrammar 或 llguidance: CD/d:158
- JSON 模式缺 Schema: CD/d:162
- 严格模式请求报 400: TP/d:51
- 幻觉数值 Schema 无法捕获: SO/d:126
- 漏掉可选字段需设为 required 加 null: SO/d:134

## 术语缩写 (glossary, 8 bullets)
- FSM O(1) 查表: CD/d:213
- CFG 处理递归: CD/d:214
- Logit processor (logits, state) -> masked_logits: CD/d:212
- Guided decoding 推理服务端实现: CD/d:216
- Refusal 类型化结果: TP/d:141
- Parse error 严格模式下不可能: TP/d:142
- Schema violation 违规: TP/d:143
- Issue { path: string; message: string } 定义: M:31
