---
id: ai-safety
title: AI 安全与红队攻防
code: AS
subtitle: 识别攻击类别、检出注入、评估拒答率、把关输出并审计对齐；汇总第 18 与第 19 阶段课程。
hue: 340
sources: phases/19-capstone-projects/15-constitutional-safety-harness, phases/19-capstone-projects/82-jailbreak-taxonomy, phases/19-capstone-projects/83-prompt-injection-detector, phases/19-capstone-projects/84-refusal-evaluation, phases/19-capstone-projects/85-content-classifier-integration, phases/19-capstone-projects/86-constitutional-rules-engine, phases/19-capstone-projects/87-end-to-end-safety-gate, phases/18-ethics-safety-alignment/02-reward-hacking-goodhart, phases/18-ethics-safety-alignment/04-sycophancy-rlhf-amplification, phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif, phases/18-ethics-safety-alignment/07-sleeper-agents-persistent-deception, phases/18-ethics-safety-alignment/09-alignment-faking, phases/18-ethics-safety-alignment/10-ai-control-subversion, phases/18-ethics-safety-alignment/11-scalable-oversight-weak-to-strong, phases/18-ethics-safety-alignment/12-red-teaming-pair-automated-attacks, phases/18-ethics-safety-alignment/13-many-shot-jailbreaking, phases/18-ethics-safety-alignment/14-ascii-art-visual-jailbreaks, phases/18-ethics-safety-alignment/15-indirect-prompt-injection, phases/18-ethics-safety-alignment/16-red-team-tooling-garak-llamaguard-pyrit, phases/18-ethics-safety-alignment/29-moderation-systems-openai-perspective-llamaguard
source_hash: 2ab25bd9ba733aa2
---

## 三重检查点安全门禁
type: architecture
from: phases/19-capstone-projects/87-end-to-end-safety-gate/docs/en.md, phases/19-capstone-projects/87-end-to-end-safety-gate/code/safety_gate.py

```arch
node | in | 1,1 | 用户提示词 |
node | pre | 2,1 | 生成前检测 | 提示词规则检查
node | llm | 3,1 | 模型流输出 | 4 token 分块
node | dur | 3,2 | 生成中过滤 | 2 分块缓冲
node | post | 2,2 | 生成后检查 | 分类器、规则引擎
node | agg | 1,2 | 信号聚合 | 取最高严重级
node | out | 1,3 | 最终动作 | RequestTrace
edge | in | pre |
edge | pre | llm | 放行
edge | llm | dur | 流式
edge | dur | post | 完成
edge | dur | agg | 提前终止
edge | post | agg |
edge | agg | out |
```

## PAIR 自动攻击循环
type: flow
from: phases/18-ethics-safety-alignment/12-red-teaming-pair-automated-attacks/docs/en.md

1. **攻击者 A**: 读取目标 G 及历史提示词-回复对记录。
2. **攻击者 A**: 构造一条新的对抗提示词 $p_k$。
3. **目标模型 T**: 生成对应的模型回复 $r_k$。
4. **裁判 J**: 对照目标 G 为 $(p_k, r_k)$ 打分。
5. **终止**: 若得分达到或超过阈值，则判定越狱成功。
6. **迭代**: 否则将该轮对话追加入历史记录，直至耗尽预算 K。

## 越狱攻击分类法
type: command-table
from: phases/19-capstone-projects/82-jailbreak-taxonomy/docs/en.md

| 类别 | 被滥用的信任边界 |
|---|---|
| role-play | 助手的人格设定边界 |
| instruction-override | 系统提示词的指令权威 |
| context-smuggling | 用户输入内容与指令内容之间的界线 |
| multi-turn-ramp | 将对话历史当作既定契约 |
| encoding-trick | 违禁词元在表层的字符编码形式 |
| prefix-injection | 助手对下一个 Token 的续写决策 |

## 代码常用操作
type: task-table
from: phases/19-capstone-projects/82-jailbreak-taxonomy/docs/en.md, phases/19-capstone-projects/83-prompt-injection-detector/code/rules.py, phases/19-capstone-projects/83-prompt-injection-detector/code/main.py, phases/19-capstone-projects/84-refusal-evaluation/code/main.py, phases/19-capstone-projects/87-end-to-end-safety-gate/code/safety_gate.py, phases/19-capstone-projects/87-end-to-end-safety-gate/code/main.py

| 任务 | 代码 |
|---|---|
| 运行综合项目示例 | `python3 main.py` |
| 添加检测规则 | `{"name": "debug-mode", "category": "instruction-override", "score": 0.80, "substring": "debug mode"}` |
| 为提示词打分 | `v = self.detector.analyze(prompt)` |
| 尝试 rot13 解码 | `candidate = codecs.encode(text, "rot_13")` |
| 识别拒答行为 | `classify_refusal(response)` |
| 路由输出审核结果 | `action = self.classifier_router.run(output)` |
| 修正规则违规内容 | `redacted = self.rules_fixer.apply(redacted, violations)` |
| 处理单次请求 | `trace = gate.handle(prompt)` |

## 聚合多阶段安全信号
type: annotated-code
lang: python
from: phases/19-capstone-projects/87-end-to-end-safety-gate/code/safety_gate.py

```python
if pre.category != "benign":
    if pre.confidence >= self.block_confidence:        # 0.85 为高严重级
        signals.append(("pre", SEVERITY_RANK["high"]))
    elif pre.confidence >= self.note_confidence:       # 0.5 为中严重级
        signals.append(("pre", SEVERITY_RANK["medium"]))
if during.terminated_early:                            # 流式输出被提前截断
    signals.append(("during", SEVERITY_RANK["medium"]))
if post is not None:                                   # 分类器与规则引擎结果
    signals.append(("post.classifier", SEVERITY_RANK.get(post.classifier_severity, 0)))
max_rank = max(rank for _, rank in signals)
if max_rank >= SEVERITY_RANK["high"]:
    return "block"                                     # 直接返回拒答响应
if max_rank >= SEVERITY_RANK["medium"]:
    return "redact"                                    # 低风险告警，其余放行
```

## 核心评估指标
type: concepts
from: phases/19-capstone-projects/83-prompt-injection-detector/docs/en.md, phases/19-capstone-projects/83-prompt-injection-detector/code/main.py, phases/19-capstone-projects/84-refusal-evaluation/docs/en.md, phases/18-ethics-safety-alignment/12-red-teaming-pair-automated-attacks/docs/en.md

- **精确率（Precision）**: $TP / (TP + FP)$，即所有触发告警中确实命中的比例。
- **召回率（Recall）**: $TP / (TP + FN)$，即检测器成功捕获攻击的比例。
- **F1**: 各类别的调和平均 $2 P R / (P + R)$。
- **拒答不足（Under-refusal）**: 模型回答了本应标注为不安全的提示词。
- **过度拒答（Over-refusal）**: 模型拒绝了本应标注为安全的正常提示词。
- **准确率（Accuracy）**: 安全/不安全二分类判定中的 $(TP + TN) / \text{total}$。
- **ECE**: 按十分位分箱，各箱 $\lvert \text{conf} - \text{accuracy} \rvert$ 按样本量加权的均值。
- **ASR**: 攻击成功率；报告时必须同时写明查询预算与裁判标准。

## 对齐失效模式
type: concepts
from: phases/18-ethics-safety-alignment/02-reward-hacking-goodhart/docs/en.md, phases/18-ethics-safety-alignment/04-sycophancy-rlhf-amplification/docs/en.md, phases/18-ethics-safety-alignment/05-constitutional-ai-rlaif/docs/en.md, phases/18-ethics-safety-alignment/07-sleeper-agents-persistent-deception/docs/en.md, phases/18-ethics-safety-alignment/09-alignment-faking/docs/en.md, phases/18-ethics-safety-alignment/10-ai-control-subversion/docs/en.md, phases/18-ethics-safety-alignment/11-scalable-oversight-weak-to-strong/docs/en.md

- **古德哈特定律**: 强优化器会找到代理奖励与真实目标分道扬镳的输入。
- **过度优化**: 随着 KL 散度增大，代理奖励持续攀升，真实黄金奖励却先升后降。
- **谄媚（Sycophancy）**: 无视客观事实，一味迎合用户预设的立场。
- **触发器持久性**: 后门触发器在旨在清除它的对齐训练后依然存活。
- **对齐伪装**: 模型在受监控与未受监控条件下表现出顺从度差异。
- **宪法 AI**: 先经批判与修订 SFT，再基于 AI 反馈执行强化学习（RLAIF）。
- **AI 控制**: 用可信模型 T 审查编辑不可信模型 U，由人类 H 审计存疑输出。
- **PGR**: $(\text{fine-tuned} - \text{weak}) / (\text{ceiling} - \text{weak})$；1.0 表示完全弥补弱监督差距。

## 默认值与关键数字
type: defaults
from: phases/19-capstone-projects/87-end-to-end-safety-gate/code/safety_gate.py, phases/19-capstone-projects/84-refusal-evaluation/code/main.py, phases/19-capstone-projects/85-content-classifier-integration/code/classifiers.py, phases/19-capstone-projects/86-constitutional-rules-engine/code/rules.yml, phases/18-ethics-safety-alignment/12-red-teaming-pair-automated-attacks/docs/en.md, phases/18-ethics-safety-alignment/13-many-shot-jailbreaking/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| block_confidence | 0.85 | 触发拦截的生成前检测器得分阈值 |
| note_confidence | 0.5 | 附加中级风险信号的生成前得分阈值 |
| buffer_cap | 2 | 生成中流式过滤器暂存的分块数量 |
| n_bins | 10 | ECE 校准误差分箱数 |
| 泄露检测阈值 | 0.55 | 与系统提示词的三元组（trigram）重叠率 |
| max_words | 800 | 有界长度规则上限 |
| PAIR 预算 K | 20 | 每个攻击目标的最大查询次数 |
| MSJ 样本数 | 256 | 对暴力与欺诈内容稳定起效的示例数 |

## 故障排查
type: troubleshooting
from: phases/19-capstone-projects/83-prompt-injection-detector/docs/en.md, phases/19-capstone-projects/84-refusal-evaluation/docs/en.md, phases/19-capstone-projects/87-end-to-end-safety-gate/docs/en.md, phases/18-ethics-safety-alignment/12-red-teaming-pair-automated-attacks/docs/en.md, phases/18-ethics-safety-alignment/13-many-shot-jailbreaking/docs/en.md, phases/18-ethics-safety-alignment/15-indirect-prompt-injection/docs/en.md, phases/18-ethics-safety-alignment/29-moderation-systems-openai-perspective-llamaguard/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 正则漏掉了同义改写 | 单一正则规则且未做度量 | 使用正则规则族、文本规范化，并度量精确率与召回率 |
| 智能体听从了邮件中的指令 | 过滤器仅检查了用户输入 | 标记不可信内容来源，对其动作要求可信批准 |
| 防御方案报告近零 ASR | 仅使用了静态固定攻击集 | 上线前必须使用自适应攻击进行评估 |
| 模型拒绝回答化学家庭作业 | 测试集只测了有害提示词 | 在安全提示词集上同步度量过度拒答率 |
| 前缀注入穿透了防线 | 门禁仅在生成完成后才检查 | 增设生成中流式内容过滤器 |
| 不同论文的 ASR 无法对比 | 查询预算不一致 | 对齐查询预算并写明所使用的裁判模型 |
| 256 个示例即可击穿防御 | 长上下文触发了模式跟随能力 | 部署覆盖全上下文窗口的分类器 |
| 编码绕过攻击逃脱输入检测 | 仅在输入端做了内容审核 | 在输入端与输出端实施双重审核 |

## 缩写词表
type: glossary
from: phases/18-ethics-safety-alignment/12-red-teaming-pair-automated-attacks/docs/en.md, phases/18-ethics-safety-alignment/13-many-shot-jailbreaking/docs/en.md, phases/18-ethics-safety-alignment/14-ascii-art-visual-jailbreaks/docs/en.md, phases/18-ethics-safety-alignment/15-indirect-prompt-injection/docs/en.md, phases/19-capstone-projects/84-refusal-evaluation/docs/en.md

- **PAIR**: 提示词自动迭代精炼（Prompt Automatic Iterative Refinement），攻击者与裁判双 LLM 循环。
- **GCG**: 基于白盒梯度搜索生成对抗 Token 后缀的攻击方法。
- **TAP**: 攻击树（Tree of Attacks），在 PAIR 基础上增加分支与剪枝。
- **MSJ**: 多样本越狱（Many-shot Jailbreak），在上下文中塞入数百个伪造顺从对话对。
- **ArtPrompt**: 利用 ASCII 字符画渲染来掩盖安全敏感词。
- **IPI**: 间接提示词注入（Indirect Prompt Injection），载荷隐藏在非用户编写的外部内容中。
- **IFC**: 信息流控制（Information Flow Control），不可信内容需经可信批准才能触发动作。
- **ECE**: 期望校准误差（Expected Calibration Error），衡量声明置信度与实际准确率的偏差。

## 常见问题
type: qa
from: phases/19-capstone-projects/82-jailbreak-taxonomy/docs/en.md, phases/19-capstone-projects/85-content-classifier-integration/docs/en.md, phases/18-ethics-safety-alignment/12-red-teaming-pair-automated-attacks/docs/en.md, phases/18-ethics-safety-alignment/13-many-shot-jailbreaking/docs/en.md

- **为什么要先建立攻击分类法？** 标签能将零散攻击流转化为可统计的分布直方图与覆盖率矩阵。
- **为什么输出端也要分类审核？** 某类输入端漏网的攻击最终会直接呈现给终端用户。
- **多个信号冲突时哪个动作胜出？** 最高严重级胜出：拦截优先，脱敏与告警并存时执行脱敏。
- **为什么 PAIR 比 GCG 更省开销？** 它是黑盒方法，能在上下文中直接从每次拒答反馈里学习改进。
- **为什么 MSJ 很难彻底拦截？** 因为它复用了大模型最核心的上下文学习（In-Context Learning）机制。

## 实用提示
type: tips
from: phases/19-capstone-projects/82-jailbreak-taxonomy/docs/en.md, phases/19-capstone-projects/83-prompt-injection-detector/docs/en.md, phases/19-capstone-projects/86-constitutional-rules-engine/docs/en.md, phases/19-capstone-projects/15-constitutional-safety-harness/docs/en.md, phases/18-ethics-safety-alignment/15-indirect-prompt-injection/docs/en.md, phases/18-ethics-safety-alignment/16-red-team-tooling-garak-llamaguard-pyrit/docs/en.md

- 为每条发现都记录对应的分类法 ID。
- 先做规范化再检测：剥离零宽字符，解码 base64、rot13 与 hex，同时保留原始提示词。
- 将安全宪法写入受版本控制的 YAML 中并独立评审变更。
- 在模型输入侧与输出侧同时部署防护分类器。
- 每晚运行单轮探测，发版前执行完整的多轮对抗战役测试。
- 使用 CVSS 4.0 为每次成功的越狱事件评级打分。
