# 验证关卡(验证门)

> 智能体无权自行把工作标记为完成. 验证关卡读取范围契约、反日志、规则报告与差异,只回答一个问题:这个任务真的完成吗?

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 33（规则），阶段 14 · 36（范围），阶段 14 · 37（反馈）
**Time:** 约 55 分钟

## 学习目标 (学习目标)

- 将验证关卡定义为针对工作台产品的确定性函数.
- 将规则报告,范围报告,反记录与差异合并为一个决定.
- 输出审查智能体与 CI 城市能读取的`verification_report.json`,我知道.
- 执行任何阻碍级别的失败,拒绝推进任务,没有例外.

## 问题问题问题

智能体太容易宣布成功.

- 看起来不错. 模型读了自己的差异,就决定它是正确的.
- 测试通过了. 测试确实运行的记录没有.
- 满足接受要求. 接受标准解释得足够宽松,变成任何像是完成的东西.

工作台的解决方案是一个统一验证关卡:读取智能体已产生的材料,做出判断.关卡是确定性的,进入版本控制,进入CI.智能体无法收购它.

## 概念:概念

```mermaid
flowchart TD
  Diff[差异] --> Gate[verify_agent.py]
  Scope[scope_report.json] --> Gate
  Rules[rule_report.json] --> Gate
  Feedback[feedback_record.jsonl] --> Gate
  Gate --> Verdict[verification_report.json]
  Verdict --> Pass{通过?}
  Pass -- 是 --> Review[审查智能体]
  Pass -- 否 --> Refuse[拒绝完成并告知人工]
```

### 关卡检查什么(什么是门检查)

| 检查 | 来源产物 | 严重度 |
|-------|-----------------|----------|
| 所有验收命令均已运行 | `feedback_record.jsonl` | block |
| 所有验收命令退出码均为零 | `feedback_record.jsonl` | block |
| 范围检查没有禁止写入 | `scope_report.json` | block |
| 范围检查没有范围外写入 | `scope_report.json` | block 或 warn |
| 所有阻断级规则均通过 | `rule_report.json` | block |
| 反馈中没有 `null` 退出码 | `feedback_record.jsonl` | block |
| 变更文件匹配 `scope.allowed_files` | 两者 | warn |

`warn`发现为判定添注释;`block`发现阻止出现`passed: true`,我知道.

### 确定性而非概率性 (确定性而非概率性)

同一组产品每次都必须得到相同的判断.不能使用LLM 裁判.LLM 裁判属于审查侧.

### 一份报告,一个路径 (一个报告,一个路径)

每次任务结束时,关卡输出一份`verification_report.json`写入`outputs/verification/<task_id>.json`△CI 消费相同的路径――不同路径上的多个关卡会分裂事实来源――

### 拒绝,不设例外

智能体无法覆盖阻断级发现.`override_reason`和 `overridden_by`唯一的例外是签署的变化,而不是智能体的决定.

```figure
wb-gate-sequence
```

## 动手实现(建立它)

`code/main.py`实现:

- 各输入产品的载体,全部使用本地数据,让本课程自含.
- `verify(task_id, artifacts) -> VerdictReport`纯函数
- 显示检查结果及最终通过/失败的打印机
- 包含三个任务场景的演示:全部通过,范围蔓延,缺少验收.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:三份判定报告,各自保存在脚本旁边

## 实际生产中的模式 (自然生产模式)

五种模式将关卡从另一个静态检查任务升级到最终决策点.

**纵深防御（Defense-in-depth），而非单一关卡。**提交前子 → CI 状态检查 → 工具调用前授权子 → 合并前关卡──每层都是确定性的,一层漏掉的失败由下层捕获──微服务.io 的2026年3月手明确指出:提交前子不可绕过,因为与模型侧技能不同,它不依赖智能体遵守指令──验证关卡位于CI/合并前层.

**确定性检查负责防御，模型裁判只处理细微判断。**综合规范 (Hybrid Norm) 配对方式:可验证奖励 (可验证奖励) 单元测试,结构定义 (Schema) 检查,退出码) 回答 代码解决问题了吗?

**签署的例外放行日志（Signed Override Log），而非 Slack 讨论串。**每次放行都向着`outputs/verification/overrides.jsonl`写入一行,包含时间、发现代码、原因、签署用户、当前 HEAD 提交――运行时拒绝缺少签名的放行;审计轨迹由 Git 跟踪――这些记录使得除了正式规定而非允许审计的政策.

**把覆盖率下限（Coverage Floor）作为一等检查。** `coverage_report.json`为`coverage_floor`检查提供输入,默认下限为80%──实验覆盖率低于下限,或比上一次合并下限下降超过1百分点,关卡失败──没有此检查,智能体会除失败测试,而验证报告仍然全绿色──

**`--strict` 模式把警告升级为阻止。**关于发行分支,阻交付的公关或事故后排查,`--strict`由于严格处理会损害日常流程,因此不作为全局默认的启动.

## 实际应用 (使用它)

生产模式:

- **CI 步骤。** `verify_agent`任务对智能体的最终产品运行关卡.没有.`passed: true`为了保护自己,
- **交接前钩子（Pre-handoff Hook）。**智能体运行时在生成交互文档前调用关卡.没有通过判定,就没有交互.
- **人工排查（Manual Triage）。**智能体宣称成功而人工有疑问时,操作员阅读报告.

关卡是工作台流程的最终决策点. 其余工作台支能力.

## 交付成果(发送它)

`outputs/skill-verification-gate.md`关卡连接具体项目:哪些收录命令提供输入,哪些规则是阻断级别,哪些范围外写入可容忍以及如何存储例外和放行审计日志.

## 练习(练习)

1. 添加`coverage_floor`检查:测试命令必须产生至少80%的覆盖率报告.
2. 支持`--strict`模式,将每个`warn`升为`block`◎记录哪些情况下应默认使用严格模式──
3. 让关卡除 JSON 外还输出标记 摘要――说明哪些字段应进入摘要及其依据――
4. 添加`time_since_last_human_touch`检查: 按键后60秒内编辑任何文件,免除范围外标记.
5. 关卡. 关卡需要扩展到哪里?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 验证关卡（Verification Gate） | “阻止事情继续的检查” | 针对工作台产物的确定性函数，输出通过／失败判定 |
| 阻断级严重度（Block Severity） | “硬失败” | 阻止 `passed: true`，且需签署例外放行的发现 |
| 例外放行日志（Override Log） | “为什么让它通过” | 含原因与用户 ID 的签署条目，由审查进行审计 |
| 验收命令（Acceptance Command） | “证据” | 零退出状态定义 `done` 的 shell 命令 |
| 单一报告路径（One Report Path） | “事实来源” | `outputs/verification/<task_id>.json`，CI 与人工共同消费 |

## 延伸阅读(进一步阅读)

- [Anthropic：长时间应用开发的执行框架设计（Harness Design for Long-running Application Development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- [OpenAI Agents SDK 护栏（Guardrails）](https://openai.github.io/openai-agents-python/guardrails/)
- [microservices.io：GenAI 开发平台护栏（GenAI Dev Platform: Guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html) 提交前与CI之间的深度防御
- [ICMD：2026 年智能体 AI 运维手册（The 2026 Playbook for Agentic AI Ops）](https://icmd.app/article/the-2026-playbook-for-agentic-ai-ops-guardrails-costs-and-reliability-at-scale-1776661990431) 审批关卡阶梯:草稿 → 审批 → 值内自动执行
- [类型检查合规：确定性护栏（Type-Checked Compliance: Deterministic Guardrails，arXiv 2604.01483）](https://arxiv.org/pdf/2604.01483) 4 作为确定性关卡的上界
- [logi-cmd/agent-guardrails：合并关卡规格（Merge Gate Spec）](https://github.com/logi-cmd/agent-guardrails) 范围与变异测试关卡
- [Guardrails AI x MLflow](https://guardrailsai.com/blog/guardrails-mlflow) 确定性验证器作为CI评分器
- 阶段 14 · 27  提示注入防御(关卡的对抗防御搭档)
- 阶段 14 · 36  该关卡执行范围协议
- 阶段 14 · 37  该关卡评分的反日志
- 阶段 14 · 39  关卡交接给的审查智能体
