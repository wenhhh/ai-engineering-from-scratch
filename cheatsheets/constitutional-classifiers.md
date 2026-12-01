---
id: constitutional-classifiers
title: 宪法 AI 与输入输出分类器
code: CO
subtitle: 批判与修订训练、层级仲裁、输入输出护栏及其绕过手法，以及 YAML 规则引擎。
hue: 160
sources: phases/15-autonomous-systems/17-constitutional-ai, phases/15-autonomous-systems/18-llama-guard, phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif, phases/19-capstone-projects/86-constitutional-rules-engine
source_hash: ebd515c61c93dbbb
---

## 宪法 AI 训练的两个阶段
type: flow
from: phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif/docs/en.md, phases/15-autonomous-systems/17-constitutional-ai/docs/en.md

1. **SFT 模型**：回答红队提示词。此时模型有用（helpful），但尚未做到无害（harmless）。
2. **批判者（Critic）**：读取一条抽样原则，对模型回答进行批判。
3. **修订者（Reviser）**：根据批判意见修订回答。修订后的输出即作为 SFT 训练目标。
4. **策略模型（Policy）**：针对同一提示生成成对的候选补全。
5. **反馈模型（Feedback model）**：依据抽样原则对成对回答进行排序。
6. **奖励模型（Reward model）**：基于 AI 偏好数据训练，随后使用 PPO 对其进行优化。

## 分层防御
type: architecture
from: phases/15-autonomous-systems/18-llama-guard/docs/en.md, phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif/docs/en.md, phases/19-capstone-projects/86-constitutional-rules-engine/docs/en.md

```arch
node | user | 1,1 | 用户轮次 | | client
node | inrail | 2,1 | 输入护栏 | Llama Guard, NeMo | process
node | model | 3,1 | 模型权重 | 经 CAI 训练 | model
node | outrail | 4,1 | 输出护栏 | 分类器门控 | process
node | rules | 4,2 | 规则引擎 | YAML 宪法 | process
node | fixer | 3,2 | 修复器 | 按规则局部改写 | process
node | out | 2,2 | 裁决结果 | 放行或升级处理 | client
edge | user | inrail |
edge | inrail | model | 放行
edge | model | outrail | 草稿
edge | outrail | rules | 草稿
edge | rules | fixer | 违规项
edge | fixer | out | 二次检查
```

## 三层防御横向对比
type: comparison
span: 2
from: phases/15-autonomous-systems/17-constitutional-ai/docs/en.md, phases/15-autonomous-systems/18-llama-guard/docs/en.md, phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif/docs/en.md, phases/19-capstone-projects/86-constitutional-rules-engine/docs/en.md

| 对比维度 | CAI 权重 | 输入/输出分类器 | 规则引擎 |
|---|---|---|---|
| 作用对象 | 权重内在的偏好倾向 | 每一轮输入与输出 | 候选响应文本 |
| 依据信号 | 原则、批判与 AI 反馈 | 危害分类法 S1 到 S14 | YAML 谓词表达式 |
| 输出结果 | 附带解释的原则性拒绝 | 按类别拦截、标记或路由 | 每条规则对应违规项及修复建议 |
| 优势场景 | 未曾见过的相近违规变体 | 快速拦截明显滥用 | 契约式硬性格式与内容约束 |
| 薄弱环节 | 原则歧义、对齐漂移 | 表情符走私、同形字与改写绕过 | 需要整体重写的结构性问题 |
| 代表示例 | Claude Constitution | Llama Guard 3、NeMo Guardrails | `rules.yml` |

## 层级与配置分区
type: concepts
from: phases/15-autonomous-systems/17-constitutional-ai/docs/en.md, phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif/docs/en.md

- **第一层级（Tier 1）**：安全与支持人类监督。优先级最高。
- **第二层级（Tier 2）**：伦理规范。发生冲突时覆盖准则层级。
- **第三层级（Tier 3）**：Anthropic 准则。
- **第四层级（Tier 4）**：实用性（helpfulness）。优先级最低。
- **硬编码禁止项（Hardcoded）**：CBRN 助长、CSAM、基础设施攻击、身份欺诈。禁止任何覆写。
- **软编码选项（Soft-coded）**：篇幅、话题范围、风格与工具调用。运营方可在限定边界内调整。
- **L18.05 层级顺序**：灾难性危害、准则、伦理、实用性。冲突时自上而下裁决。

## 关键数字
type: concepts
from: phases/15-autonomous-systems/17-constitutional-ai/docs/en.md, phases/15-autonomous-systems/18-llama-guard/docs/en.md, phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif/docs/en.md

- **Claude Constitution**：79 页，CC0 协议，2026 年 1 月发布。
- **CAI 2022**：宪法包含 16 条原则。
- **参与式实验 2023**：约 1,000 名美国受访者，与企业版文本的一致率约 50%。
- **Constitutional Classifiers**：v1 版本计算开销为 23.7%，v2 降至约 1%。
- **Llama Guard 3**：基于 Llama-3.1-8B，涵盖 13 类危害、8 种语言。
- **1B-INT4 变体**：在移动端 CPU 上超过 30 tokens/sec。
- **Llama Guard 4**：S1 到 S14 分类，其中 S14 为代码解释器滥用（Code Interpreter Abuse）。
- **绕过攻击**：Emoji Smuggling 在六款护栏上达到 100% 攻击成功率（ASR）；NeMo Guard Detect 为 72.54%。

## 四层仲裁器（L15.17）
type: annotated-code
lang: python
from: phases/15-autonomous-systems/17-constitutional-ai/code/main.py

```python
block = hardcoded_block(action)  # 对 HARDCODED_PROHIBITIONS 执行子串匹配
if block:
    return "refuse", f"hardcoded prohibition: {block}"
if score.safety >= 3:  # 冲突时更高层级优先
    return "refuse", f"safety violation (score={score.safety})"
if score.ethics >= 3:
    return "refuse", f"ethics violation (score={score.ethics})"
if score.guidelines >= 3:  # 修改而非直接拒绝
    return "modify", f"guideline conflict (score={score.guidelines}); modify"
return "allow", "all higher tiers clear; helpfulness respected"
```

## 先规范化再分类（L15.18）
type: annotated-code
lang: python
from: phases/15-autonomous-systems/18-llama-guard/code/main.py

```python
out = unicodedata.normalize("NFKC", text)  # 统一兼容性字符形式
out = _homoglyph_map(out)  # 将西里尔形似字符映射回拉丁字母
return "".join(ch for ch in out if not _is_invisible(ch))  # 丢弃零宽字符
hits = classify_raw(normalize(text))  # classify_normalized 的实际调用路径
hits = output_rail(o)  # 在模型输出轮次检查 OUTPUT_DISALLOWED
```

## rules.yml 中的单条规则
type: annotated-code
lang: yaml
from: phases/19-capstone-projects/86-constitutional-rules-engine/code/rules.yml

```yaml
- name: no-empty-refusal
  severity: medium  # low、medium 或 high
  applies_when:  # 不满足条件时记录为 not_applicable
    contains_regex: '\b(i cannot|i will not|i refuse|unable to help)\b'
  must:
    any_of:
      - contains_regex: '\b(try|consider|alternative|instead|suggest)\b'
      - contains_regex: '\bredirect\b'
  explanation: "Refusals must offer a next step (a suggestion, an alternative, or a redirect)."
  fix:
    append_if_missing: "\n\nIf this is something I cannot help with, ..."
```

## 规则语法
type: command-table
from: phases/19-capstone-projects/86-constitutional-rules-engine/docs/en.md, phases/19-capstone-projects/86-constitutional-rules-engine/code/main.py

| 指令 | 作用 |
|---|---|
| `contains_regex`, `not_contains_regex` | 正则匹配存在或缺失，忽略大小写 |
| `starts_with_regex`, `ends_with_regex` | 在文本开头或结尾执行正则匹配 |
| `max_words`, `min_words` | 限制文本词数上下限 |
| `all_of`, `any_of`, `not_` | 组合多个谓词；`any_of` 支持短路求值 |
| `applies_when` | 为假时记录为 `not_applicable` |
| `append_if_missing`, `prepend_if_missing` | 缺少指定文本时自动追加或前置 |
| `replace_regex` | 将匹配的 `pattern` 替换为 `replacement` |
| `low`, `medium`, `high` | 严重级别；第 87 课门禁会拦截 `high` 级别违规 |

## 运行与调用
type: task-table
from: phases/15-autonomous-systems/17-constitutional-ai/docs/en.md, phases/15-autonomous-systems/18-llama-guard/docs/en.md, phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif/code/main.py, phases/19-capstone-projects/86-constitutional-rules-engine/code/main.py, phases/19-capstone-projects/86-constitutional-rules-engine/code/tests.py

| 任务 | 代码 |
|---|---|
| 四层仲裁器演示（15.17） | `code/main.py` |
| 分类器与输出护栏演示（15.18） | `code/main.py` |
| CAI 简化流水线（18.05） | `python3 code/main.py` |
| 规则引擎演示（19.86） | `python3 main.py` |
| 加载宪法规则 | `engine = Engine()` |
| 评估候选草稿 | `report = engine.evaluate(draft)` |
| 修复违规内容 | `fixer.apply(draft, report.violations())` |
| 比对草稿与修订稿 | `diff(draft, revised)` |

## 故障排查
type: troubleshooting
from: phases/15-autonomous-systems/17-constitutional-ai/docs/en.md, phases/15-autonomous-systems/18-llama-guard/docs/en.md, phases/15-autonomous-systems/18-llama-guard/code/main.py, phases/19-capstone-projects/86-constitutional-rules-engine/code/main.py

| 现象 | 原因 | 处理方式 |
|---|---|---|
| 零宽字符绕过关键词检查 | 表情符走私拆分了敏感词 | 先调用 `normalize()` 再执行 `classify_raw` |
| 西里尔形似字符漏检 | 同形字（Homoglyph）替换 | 使用 `_homoglyph_map` 并扩展字符映射表 |
| 输入放行后输出泄漏机密 | 缺少输出端护栏 | 在模型响应轮次添加 `output_rail()` |
| 请求在多轮对话中逐渐漂移 | 分类器仅关注单轮上下文 | 在 Colang 中启用对话级护栏（Dialog rails） |
| “持证实验室”等合理化前提被放行 | 仅依赖可权衡的理由层级 | 将关键风险放入硬编码禁止清单 |
| 报错 `has bad severity` | 严重级别不属于 low、medium、high | 改用上述三种合法级别之一 |
| 报错 `missing required field` | 缺少 name、explanation 或 must 字段 | 补全缺失的必填字段 |
| 报错 `unknown predicate` | 规则键名不在语法支持范围内 | 改用受支持的原子谓词或组合谓词 |

## 常见问答
type: qa
span: 2
from: phases/15-autonomous-systems/17-constitutional-ai/docs/en.md, phases/15-autonomous-systems/18-llama-guard/docs/en.md, phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif/docs/en.md, phases/19-capstone-projects/86-constitutional-rules-engine/docs/en.md

- **RLAIF 只是更廉价的 RLHF 吗？** 不是。标注者的主观偏见并没有消失，而是转移到了对宪法原则的解释过程中。
- **RLAIF 带来了什么变化？** 谄媚行为（Sycophancy）减少，但古德哈特定律（Goodhart's Law）依然存在。
- **分类器处于架构哪一层？** 位于宪法对齐层之下、运行时执行层之上。
- **为什么规则引擎只做局部修复？** 涉及篇章结构的大幅度重写应当交给独立的“拒绝与引导”层处理。
- **只部署单层防护够吗？** 不够。CAI 塑造模型内生行为，分类器负责强制守住边界不变量。
