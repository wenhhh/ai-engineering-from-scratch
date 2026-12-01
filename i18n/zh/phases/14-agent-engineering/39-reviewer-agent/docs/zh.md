# 审查智能体:分离构建者与评分者

> 编码的智能体不能给自己的代码评分――审查者是第二循环,使用不同的系统提示词、不同的目标,并以只读的方式访问构建者产生的所有内容――大部分可靠性来自构建者和审查者之间的分离――

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 38（验证关卡）
**Time:** 约 55 分钟

## 学习目标 (学习目标)

- 解释为什么一个智能体不能可靠地审查自己的工作.
- 构建消费 构建者产品并输出结构化审查报告的审查智能体循环──
- 编写针对具体尺寸而非感觉评分的审查标准.
- 将审查员进入工作台,让人工审查从真实产品开始.

## 问题问题问题

你让智能体修复一个缺陷. 它编辑了四个文件,运行测试,然后报告完成.`passed: true`两天后,你发现它只修复了部分缺陷,而且不是真正需要修复的部分.

验证是必要的条件,但不充分. 审查者提出了验证无法提出的问题:解决问题是正确的吗?是否有扩大范围但没有标记?

## 概念:概念

```mermaid
flowchart LR
  Builder[构建智能体] --> Artifacts[差异与状态与反馈与判定]
  Artifacts --> Reviewer[审查智能体]
  Reviewer --> Rubric[reviewer_checklist.md]
  Reviewer --> Report[review_report.json]
  Report --> Human[人工批准]
```

### 审查评分标准(审查员条例)

五个维度,每个维度计数 0 至 2 分.

| 维度 | 问题 |
|-----------|----------|
| 问题匹配度（Problem Fit） | 变更是否解决了明确提出的任务，而非相近任务？ |
| 范围纪律（Scope Discipline） | 编辑是否限定在契约内，或者契约是否经过有意扩展？ |
| 假设（Assumptions） | 所有隐藏假设是否都记录在可审查的位置？ |
| 验证质量（Verification Quality） | 验收命令是否真的证明目标达成，还是只证明了较弱版本？ |
| 交接就绪度（Handoff Readiness） | 下一次会话能否从当前状态顺利接手？ |

总分为10分. 低于7分为软失败.低于5分.

### 审查者是独立角色,而非独立模型 (审查者是一个独立角色,而不是一个独立模型)

审查者可以使用与构建者相同的模型.

### 审查者不能编辑差异 (审查者不能编辑差异)

审查员读取差异,状态,反与判断,写出报告,不修复差异. 如果报告说修复这里,由下一轮构建者修复,审查员继续审查.

### 审查标准与验证关卡(审查员条款与验证门)

关卡(阶段 14 · 38) 检查确定性事实:验收是否运行、规则是否通过、范围是否守住──审查者作定性判断:工作是否正确、是否有文档、交接是否可用──两者都需要──

```figure
wb-builder-marker
```

## 动手实现(建立它)

`code/main.py`实现:

- `ReviewerInputs`数据类,打包审查者读取的产品.
- 每个维度一个函数的评分器. 本课程的每个函数均为确定性评分;真实实现将调用LLM.
- `review_report.json`写入器,包含五项分数、总分和判定`pass`,我知道.`soft_fail`,我知道.`hard_fail`
- 两个示例:干净的变化,以及测试正确的变化,问题错误的变化.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:写入磁盘的两份审查报告以及控制台中的维度评分表

## 实际生产中的模式 (自然生产模式)

实证:Cloudflare的2026年4月AI代码审查系统,在30天内针对5,169个仓库的48,095个合并请求运行了131,246次审查――审查耗时中位为3分39秒――最多七名专业审查员 (安全,性能,代码质量,文档,发布管理,合规,工程编辑) 在审查协调员 (审查协调员) 管理下并行运行,由协调员重新发现并判断严重性――顶级模型仅供协调员使用,专业审查员使用更便宜的位置――

让这种方式能够扩大规模.

**专业审查池（Specialist Pool），而非一个庞大审查者。**一个使用五维标准的审查员适合个人仓库. 一旦代码库具有安全关键,性能关键和档案区域,就就把它拆成提示词更小的专业角色.

**把偏差缓解（Bias Mitigation）作为设计要求，而非优化项。**士呈现四种稳定偏差(Adnan Masood,2026年4月):位置偏差(GPT-4对 (A,B) 与 (B,A) 顺序判断约有40%不一致) 冗长偏差(较长输出分分分约高估15%) 自身偏差(法官偏爱和模型家族的输出) 权力偏差 ((对引用名作者的内容高估评分) 缓解方法:两种顺序都评估,只明确一致的胜利;使用确实奖励简洁的14 分量表;跨模型家族轮换法官;评分前删除作者姓名.

**使用校准集（Calibration Set），而非凭感觉。**准备1020个已知正确确确确确定的历史任务――每次修改提示词都让审查员一遍又一次――如果与历史记录一致率低于80%,必须先修改标准,再交付审查员――每个团队都会迟早重新发现这一点,不如从一开始就做――

**与关卡配合的混合规范（Hybrid Norm）。**验证关卡(阶段 14 · 38) 处理确定性检查(验收是否运行、测试是否通过、范围是否守住) ――审查员处理语义检查(工作是否正确、假设是否记录、交接是否可用) ――人类的2026年指导明确要求这种分工:不要让审查员重复做关卡已经证明的事情――

## 实际应用 (使用它)

生产模式:

- **Claude Code 子智能体（Subagents）。**构建者关闭任务后运行审查子智能体,并将维度分数作为评论发布到 PR──
- **OpenAI Agents SDK 交接（Handoffs）。**任务完成时,构建者交给审查员.审查员可以带着发现列表交回,也可以上交人工.
- **双模型配对（Two-model Pairing）。**构建者运行更快,更便宜的模型――审查者使用更强的模型和更小的下文,专注于判断――

当人工无法逐一审查时,审查者就是工作台增加的第二双眼.

## 交付成果(发送它)

`outputs/skill-reviewer-agent.md`项目专业审查标准,接入建设者产品审查智能体,以及与验证卡的集成,让人工审查从书面报告而不是空白页开始.

## 练习(练习)

1. 添加与您的产品领域相关的第六维度.
2. 用两种系统提示词 (简短,冗长) 运行审查员――哪种报告更可能被人工阅读?
3. 为每一个维度加`confidence`字段──最低分维度的信任率低于0.6 时,拒绝交付报告──
4. 构建校准集:10 已知正确判定的历史任务终结记录――让审查员评估,找出与历史记录不一致的地方――
5. 添加请求更多证据的交互:审查员可以在评分前要求构建者运行某项测试――应如何退出,避免陷入循环?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 审查评分标准（Reviewer Rubric） | “检查清单” | 五维 0–2 分评分，每个维度有书面问题 |
| 软失败（Soft Fail） | “需要修改” | 总分低于 7；构建者收到待处理发现 |
| 硬失败（Hard Fail） | “拒绝” | 总分低于 5 或任一维度为 0；中止并告知人工 |
| 角色分离（Role Separation） | “换提示词” | 同一模型可担任两个角色；关键在输入与立场 |
| 置信度下限（Confidence Floor） | “不交付低信号报告” | 标准判断不确定时拒绝输出判定 |

## 延伸阅读(进一步阅读)

- [OpenAI Agents SDK 交接（Handoffs）](https://openai.github.io/openai-agents-python/handoffs/)
- [Anthropic Claude Code 子智能体（Subagents）](https://code.claude.com/docs/en/sub-agents)
- [Cloudflare：规模化编排 AI 代码审查（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/) 七个专业角色加协调者架构,30 天运行13.1万次
- [智能体作为裁判：用智能体评估智能体（Agent-as-a-Judge: Evaluating Agents with Agents，OpenReview / ICLR）](https://openreview.net/forum?id=DeVm3YUnpj) DevAI 基准,366项分层解决方案要求
- [Adnan Masood：基于评分标准的评估与 LLM 裁判：方法、偏差与实证验证（Rubric-Based Evaluations and LLM-as-a-Judge: Methodologies, Biases, Empirical Validation）](https://medium.com/@adnanmasood/rubric-based-evals-llm-as-a-judge-methodologies-and-empirical-validation-in-domain-context-71936b989e80)四种偏差及缓解方法
- [MLflow：LLM 裁判评估（LLM-as-a-Judge Evaluation）](https://mlflow.org/llm-as-a-judge) 分离构建者/评估者生产工具
- [LangChain：用人工修正校准 LLM 裁判（How to Calibrate LLM-as-a-Judge with Human Corrections）](https://www.langchain.com/articles/llm-as-a-judge)校准集工作流
- [Evidently AI：LLM 裁判完整指南（LLM-as-a-judge: A Complete Guide）](https://www.evidentlyai.com/llm-guide/llm-as-a-judge)
- [Arize：LLM 裁判入门与预置评估器（LLM as a Judge — Primer and Pre-Built Evaluators）](https://arize.com/llm-as-a-judge/)
- 阶段 14 · 05  自我改进 (自我改进) 自我清洗 (自我改进) 和批判 (单智能体自审基线)
- 阶段 14 · 30  评估驱动的智能体开发 (校准集生成器)
- 阶段 14 · 38  审查者读取的验证关卡
- 阶段 14 · 40  审查报告进入的交接包
