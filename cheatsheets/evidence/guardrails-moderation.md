# Evidence: cheatsheets/guardrails-moderation.md

缩写: G = phases/11-llm-engineering/12-guardrails, LG = phases/15-autonomous-systems/18-llama-guard, MS = phases/18-ethics-safety-alignment/29-moderation-systems-openai-perspective-llamaguard, CC = phases/19-capstone-projects/85-content-classifier-integration, RG = projects/sensitive-text-redaction-gate, TF = projects/tool-call-firewall. d = docs/en.md.

## 护栏检查函数 (task-table, 8)
- detect_injection(text): G/code/guardrails.py:80
- detect_pii(text): G/code/guardrails.py:112
- check_length(text, max_chars=5000, max_words=1000): G/code/guardrails.py:157
- filter_toxicity(text): G/code/guardrails.py:173
- scrub_pii_from_output 返回脱敏文本与结果: G/code/guardrails.py:194, 221, 305
- check_relevance(input_text, output_text, threshold=0.15): G/code/guardrails.py:230
- check_system_prompt_leak(output_text, system_prompt, threshold=0.4): G/code/guardrails.py:263
- pipeline.process(attack): G/code/guardrails.py:523

## 分层过滤栈 (flow, 8)
1. 长度检查 < 5000 字符，零成本: G/d:104, 116
2. 每用户每分钟 10 次速率限制: G/d:105, 82
3. 主题分类器在入模前拦截跑题输入: G/d:106, 76
4. PII 检测器执行脱敏或拒绝: G/d:107, 80
5. 注入检测器耗时 5-20ms: G/d:108, 116
6. LLM 调用耗时 200-2000ms: G/d:109, 116
7. 毒性过滤器检查每次输出: G/d:110, 90
8. PII 擦除与相关性检查: G/d:111-112

## 内容审核 API 调用 (annotated-code, 8 lines)
- OpenAI()、client.moderations.create、model omni-moderation-latest、input: G/d:758-763
- response.results[0] 与 result.flagged: G/d:765-766
- 单次调用兼顾文本与图像: MS/d:25, G/d:773
- 任一类别命中时返回 True: MS/d:27 (各类别布尔值)

## 代码中的阈值默认值 (defaults, 8)
- check_length max_chars 5000、max_words 1000: G/code/guardrails.py:157
- detect_injection 在 0.75 阻断: G/code/guardrails.py:104
- filter_toxicity 在 0.80 阻断: G/code/guardrails.py:186
- check_relevance threshold 0.15，大于等于即通过: G/code/guardrails.py:230, 255
- check_system_prompt_leak threshold 0.4，低于即通过: G/code/guardrails.py:263, 278
- input_moderator 与 output_moderator threshold 0.5: MS/code/main.py:44, 50
- InstructionLeakageClassifier threshold 0.55: CC/code/classifiers.py:179
- _NEGATION_WINDOW 20，检测 not|never|no: CC/code/classifiers.py:45, 58

## 内容审核系统横向对比 (comparison, 6 rows)
- omni-moderation-latest / GPT-4o: MS/d:25. Llama-3.1-8B 基座: LG/d:22. Perspective 前 LLM 打分: MS/d:49
- 13 布尔项: MS/d:27. v4 含 S1 至 S14: LG/d:34. TOXICITY 及 5 变体: MS/d:49
- 文本与图像: MS/d:25. v4 图像与文本: LG/d:33. Perspective 仅文本: MS/d:49
- 多语言提升 42%: MS/d:39. v3 支持 8 种语言: LG/d:26
- 多数开发者免费: MS/d:25. 开放权重: LG/d:14. 研究基线: MS/d:51
- 托管 API: G/d:132. 自托管: G/d:133. S14 代码滥用: LG/d:34-37. 研究用途: MS/d:51

## 输出路由器架构 (architecture, 6 nodes, 7 edges)
- 模型输出送入 toxicity、pii、instruction-leakage 再到路由器: CC/d:31-36
- toxicity 检测辱骂与骚扰: CC/d:16
- pii 检测邮箱、电话、ssn、卡号、ip: CC/d:16
- instruction-leakage 检测三元组重叠度: CC/d:16
- 路由器取最高严重度: CC/d:43
- 动作 block、redact、warn、log: CC/d:24-27

## 严重程度路由规则 (concepts, 8)
- high 阻断并政策拒绝: CC/d:24
- medium 按分类器脱敏: CC/d:25
- low 告警并附温和提示: CC/d:26
- none 仅记录并原样放行: CC/d:27
- 最高级胜出，redact 加 warn 取 redact: CC/d:43
- pii 中 ssn 或卡号为 high，3 处命中或邮箱为 medium: CC/code/classifiers.py:127-130
- leakage 0.85 high、0.70 medium、0.55 low: CC/code/classifiers.py:179, 186-191
- toxicity 3 次命中 high、2 次 medium、1 次 low: CC/code/classifiers.py:71-76

## 故障排查 (troubleshooting, 6)
- Emoji 走私切分差异，增加规范化步骤: LG/d:51, 100
- 西里尔同形字，英文分类器漏检，用 normalize(text) 做 NFKC 与同形字映射: LG/d:53, LG/code/main.py:58-65
- 仅审输入漏过编码攻击: MS/d:63
- 仅审输出放任任意输入进模型: MS/d:64
- 否定窗口误报: CC/d:47
- 嵌套匹配脱敏残留，合并相交跨度为并集: RG/API.md:21

## 工具调用防火墙 (flow, 5)
1. call(line, max_bytes) 拒绝控制字符，切分 id|role|tool|argument: TF/solution/stage1.rs:2-11
2. read Allow、editor write ApprovalRequired、其他 Deny: TF/solution/stage2.rs:3-4, 14-17
3. 审批须匹配完整调用且未使用，否则 Error::Conflict: TF/solution/stage3.rs:6-11
4. 已存在受控文件，上限 16384 字节: TF/solution/stage3.rs:39-45, 70
5. audit 制表符行，重复 id 报 Error::Conflict: TF/solution/stage4.rs:11-15

## 脱敏门控 API (task-table, 5)
- detect(text, literals=()) 检出 EMAIL、IPV4、LITERAL: RG/API.md:8, 11, RG/solution/main.py:13
- merge_spans(spans, text_length) 合并相交跨度: RG/API.md:18, 21
- redact(text, literals=()) 替换为 [REDACTED]: RG/API.md:28, 31
- process(records, literals=()) 最多 10000 条记录: RG/API.md:38, 41, RG/solution/main.py:99-100
- render_html(report) 偏移账本视图: RG/API.md:38, 41

## 运行实践项目 (command-table, 5)
- --init learning-artifacts/<project>: RG/README.md:12, TF/README.md:14
- --all --solution --strict: RG/README.md:27, TF/README.md:41
- cli.py samples/input.jsonl --literals samples/literals.json --output demo-output 生成 redacted.jsonl、receipt.json、review.html: RG/README.md:29, 38
- rustc --edition=2021 cli.rs -o firewall: TF/README.md:30
- firewall <root> reader r1 read notes.md: TF/README.md:31

## 问答 (qa, 4)
- 同时检查输入输出，攻击者会绕过单层防线: G/d:52
- Emoji 走私在六个防护系统上达成 100% 攻击成功率: LG/d:51
- 调用方应用提供身份，模型只提供操作: TF/README.md:5
- 输出分类器与 Token 流式并行执行，仅缓冲最后一块: CC/d:14
