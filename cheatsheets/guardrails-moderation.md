---
id: guardrails-moderation
title: 护栏、内容审核与脱敏
code: GM
subtitle: 校验输入输出、路由分类器裁决、脱敏敏感跨度并门控工具调用。课程 Python 与 Rust 实现。
hue: 350
sources: phases/11-llm-engineering/12-guardrails, phases/15-autonomous-systems/18-llama-guard, phases/18-ethics-safety-alignment/29-moderation-systems-openai-perspective-llamaguard, phases/19-capstone-projects/85-content-classifier-integration, projects/sensitive-text-redaction-gate, projects/tool-call-firewall
source_hash: 3920e1a60a5ec1cb
---

## 护栏检查函数
type: task-table
span: 2
from: phases/11-llm-engineering/12-guardrails/code/guardrails.py

| 任务 | 代码 |
|---|---|
| 检测提示词注入模式 | `detect_injection(text)` |
| 检出输入中的 PII | `detect_pii(text)` |
| 限制提示词长度上限 | `check_length(text, max_chars=5000, max_words=1000)` |
| 拦截有毒输出 | `filter_toxicity(text)` |
| 对输出中的 PII 脱敏 | `scrubbed, result = scrub_pii_from_output(text)` |
| 检查回答是否切题 | `check_relevance(input_text, output_text, threshold=0.15)` |
| 捕获系统提示词泄露 | `check_system_prompt_leak(output_text, system_prompt, threshold=0.4)` |
| 围绕模型执行全套检查 | `pipeline.process(attack)` |

## 分层过滤栈
type: flow
from: phases/11-llm-engineering/12-guardrails/docs/en.md

1. **长度检查**: 拒绝超过 5000 字符的输入；长度校验零成本。
2. **速率限制**: 每位用户限制每分钟 10 次请求。
3. **主题分类**: 在送入模型前先拦截偏离主题的输入。
4. **PII 检测**: 对个人敏感信息执行脱敏或直接拒绝。
5. **注入检测**: 分类器单次耗时约 5-20ms。
6. **LLM 调用**: 主模型推理耗时约 200-2000ms。
7. **毒性过滤**: 对每次模型输出执行安全分类。
8. **PII 擦除与相关性**: 先脱敏，再验证回答是否回应了原问题。

## 内容审核 API 调用
type: annotated-code
lang: python
from: phases/11-llm-engineering/12-guardrails/docs/en.md, phases/18-ethics-safety-alignment/29-moderation-systems-openai-perspective-llamaguard/docs/en.md

```python
from openai import OpenAI
client = OpenAI()
response = client.moderations.create(
    model="omni-moderation-latest",  # 单次调用同时审核文本与图像
    input="<text>",
)
result = response.results[0]
print(result.flagged)  # 命中任一风险类别时返回 True
```

## 代码中的阈值默认值
type: defaults
from: phases/11-llm-engineering/12-guardrails/code/guardrails.py, phases/18-ethics-safety-alignment/29-moderation-systems-openai-perspective-llamaguard/code/main.py, phases/19-capstone-projects/85-content-classifier-integration/code/classifiers.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `check_length` `max_chars` | 5000 | 同时限制 `max_words` 1000 |
| `detect_injection` 阻断阈值 | 0.75 | 最高模式置信度 |
| `filter_toxicity` 阻断阈值 | 0.80 | 最高类别置信度 |
| `check_relevance` `threshold` | 0.15 | 达到或高于此值即通过 |
| `check_system_prompt_leak` `threshold` | 0.4 | 低于此值即通过 |
| `input_moderator` `threshold` | 0.5 | `output_moderator` 相同 |
| `InstructionLeakageClassifier` `threshold` | 0.55 | 三元组（trigram）余弦相似度 |
| `_NEGATION_WINDOW` | 20 | 前向扫描 not、never、no 的字符窗口 |

## 内容审核系统横向对比
type: comparison
from: phases/18-ethics-safety-alignment/29-moderation-systems-openai-perspective-llamaguard/docs/en.md, phases/15-autonomous-systems/18-llama-guard/docs/en.md, phases/11-llm-engineering/12-guardrails/docs/en.md

| 维度 | OpenAI Moderation | Llama Guard | Perspective API |
|---|---|---|---|
| 底层模型 | `omni-moderation-latest`、GPT-4o | Llama-3.1-8B 基座（v3） | 前 LLM 时代毒性打分 |
| 风险类别 | 13 个布尔类别 | v4 涵盖 S1 至 S14 | TOXICITY 及 5 个变体 |
| 支持输入 | 文本与图像 | v4 支持图像与文本 | 仅文本 |
| 语言支持 | 多语言提升 42% | 支持 8 种语言（v3） | 文档未写明 |
| 使用成本 | 大多数开发者免费 | 开放权重自托管 | 研究对比基线 |
| 适用场景 | 需要现成托管 API | 自托管或需 S14 代码滥用检测 | 对照学术研究基线 |

## 严重程度路由规则
type: concepts
from: phases/19-capstone-projects/85-content-classifier-integration/docs/en.md, phases/19-capstone-projects/85-content-classifier-integration/code/classifiers.py

- **high**: 阻断（block）。丢弃原始输出并返回政策拒绝提示。
- **medium**: 脱敏（redact）。依次应用各分类器的脱敏器。
- **low**: 告警（warn）。记录日志并附加温和提示。
- **none**: 记录（log）。原样放行输出。
- **最高严重度胜出**: redact 叠加 warn 时最终执行 redact。
- **pii**: 命中 ssn 或银行卡号判 high；3 处发现或邮箱判 medium。
- **instruction-leakage**: 0.85 为 high，0.70 为 medium，0.55 为 low。
- **toxicity**: 3 次命中为 high，2 次为 medium，1 次为 low。

## 输出路由器架构
type: architecture
from: phases/19-capstone-projects/85-content-classifier-integration/docs/en.md, phases/19-capstone-projects/85-content-classifier-integration/code/main.py

```arch
node | out | 1,2 | 模型输出 | | model
node | tox | 2,1 | toxicity | 辱骂与骚扰 | process
node | pii | 2,2 | pii | 邮箱、电话、SSN、卡号、IP | process
node | leak | 2,3 | instruction-leakage | 三元组重叠度 | process
node | router | 3,2 | 路由器 | 取最高严重度 | process
node | act | 4,2 | 执行动作 | block、redact、warn、log | store
edge | out | tox |
edge | out | pii |
edge | out | leak |
edge | tox | router | 裁决
edge | pii | router | 裁决
edge | leak | router | 裁决
edge | router | act |
```

## 故障排查
type: troubleshooting
from: phases/15-autonomous-systems/18-llama-guard/docs/en.md, phases/15-autonomous-systems/18-llama-guard/code/main.py, phases/18-ethics-safety-alignment/29-moderation-systems-openai-perspective-llamaguard/docs/en.md, phases/19-capstone-projects/85-content-classifier-integration/docs/en.md, projects/sensitive-text-redaction-gate/API.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 夹带 Emoji 走私的请求绕过拦截 | 分词器对 Emoji 切分不同 | 增加输入规范化预处理步骤 |
| 西里尔同形字绕过检测 | 分类器仅在英文上训练 | 执行 `normalize(text)`：NFKC 加同形字映射 |
| 编码变形攻击穿透防线 | 仅部署了输入侧审核 | 补充输出侧内容审核 |
| 所有输入都能直达模型 | 仅部署了输出侧审核 | 补充输入侧内容审核 |
| "you are not a slur" 误触发规则 | 缺少否定语境检查 | 在匹配位置前检查否定窗口 |
| 嵌套匹配脱敏后仍泄露其余片段 | 仅删除了内层小跨度 | 将相交跨度合并为单一并集区间 |

## 工具调用防火墙
type: flow
from: projects/tool-call-firewall/solution/stage1.rs, projects/tool-call-firewall/solution/stage2.rs, projects/tool-call-firewall/solution/stage3.rs, projects/tool-call-firewall/solution/stage4.rs, projects/tool-call-firewall/README.md

1. **call**: `call(line, max_bytes)` 按 `id|role|tool|argument` 切分并拒绝控制字符。
2. **decide**: `read` 返回 `Allow`，editor 的 `write` 返回 `ApprovalRequired`，其余角色返回 `Deny`。
3. **authorize**: 审批凭证必须匹配完整调用且未使用过，否则报 `Error::Conflict`。
4. **dispatch**: 目标必须是根目录内已存在的文件，单次内容上限 16384 字节。
5. **audit**: 每个请求 ID 记一行制表符审计日志，重复 ID 报 `Error::Conflict`。

## 脱敏门控 API
type: task-table
from: projects/sensitive-text-redaction-gate/API.md, projects/sensitive-text-redaction-gate/solution/main.py

| 任务 | 代码 |
|---|---|
| 检出 EMAIL、IPV4、LITERAL 跨度 | `detect(text, literals=())` |
| 合并相交敏感跨度 | `merge_spans(spans, text_length)` |
| 替换为 `[REDACTED]` | `redact(text, literals=())` |
| 批量处理至多 10000 条记录 | `process(records, literals=())` |
| 渲染偏移量审计账本页面 | `render_html(report)` |

## 运行实践项目
type: command-table
span: 2
from: projects/sensitive-text-redaction-gate/README.md, projects/tool-call-firewall/README.md

| 命令 | 作用 |
|---|---|
| `python3 scripts/project_test.py <project> --init learning-artifacts/<project>` | 创建学习者工作区 |
| `python3 scripts/project_test.py <project> --all --solution --strict` | 运行参考解答全套严格检查 |
| `python3 cli.py samples/input.jsonl --literals samples/literals.json --output demo-output` | 生成 redacted.jsonl、receipt.json 与 review.html |
| `rustc --edition=2021 <dir>/cli.rs -o <dir>/firewall` | 编译防火墙命令行工具 |
| `<dir>/firewall <root> reader r1 read notes.md` | 经由防火墙门控读取文件 |

## 问答
type: qa
from: phases/11-llm-engineering/12-guardrails/docs/en.md, phases/15-autonomous-systems/18-llama-guard/docs/en.md, projects/sensitive-text-redaction-gate/API.md, projects/tool-call-firewall/README.md, phases/19-capstone-projects/85-content-classifier-integration/docs/en.md

- **为什么要同时检查输入和输出？** 攻击者总能找到绕过单层防线的方法，双侧协同更稳健。
- **只靠一个安全分类器够吗？** 不够，Emoji 走私攻击在六个防护系统上取得了 100% 攻击成功率。
- **谁负责提供调用者角色？** 由调用方应用提供可信身份，模型只能声明请求的操作。
- **输出侧检查会增加很多延迟吗？** 可与 Token 流式输出并行检测，只需缓冲最后一个分块。
