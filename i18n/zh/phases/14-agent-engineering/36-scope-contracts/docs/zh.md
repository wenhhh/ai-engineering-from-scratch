# 范围契约与任务边界(范围合同和任务界限)

> 模型不知道工作在哪里结束. 范围契约是每个任务应对文件,说明工作从哪里开始,在哪里结束,以及越界时如何回滚.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32（最小工作台），阶段 14 · 33（规则即约束）
**Time:** 约 50 分钟

## 学习目标 (学习目标)

- 编写为智能体在任务开始时读取、供证器在任务结束时读取的范围契约──
- 指定允许文件,禁止文件,接受标准,回滚计划和审批边界.
- 实现范围检查器,将差异与契约比较并标记违规.
- 让范围扩散可见可自动检查可供审查

## 问题问题问题

智能体的工作范围蔓延.任务是修复登录错误,差异涉及登录路由,邮件辅助程序,数据库驱动,README和发布脚本.

范围蔓延是智能体工作监测中最不足的失败模式,因为智能体会善意解释每一步――解决方案不是更严格的提示词,而是磁盘上的契约:记录承诺,再使用检查将结果与承诺比较――

## 概念:概念

```mermaid
flowchart LR
  Task[任务] --> Contract[scope_contract.json]
  Contract --> Agent[智能体循环]
  Agent --> Diff[最终差异]
  Diff --> Checker[scope_checker.py]
  Contract --> Checker
  Checker --> Verdict{范围内?}
  Verdict -- 是 --> Verify[验证关卡]
  Verdict -- 否 --> Block[阻止并提出待解问题]
```

### 范围契约包含什么?

| 字段 | 用途 |
|-------|---------|
| `task_id` | 关联看板上的任务 |
| `goal` | 审查者能够验证的一句话目标 |
| `allowed_files` | 智能体可以写入的通配模式（Globs） |
| `forbidden_files` | 智能体即使无意也不得触碰的通配模式 |
| `acceptance_criteria` | 证明完成的测试命令或断言 |
| `rollback_plan` | 需要中止时，操作者能够执行的一段回滚说明 |
| `approvals_required` | 范围外且需要人工明确批准的操作 |

缺少`forbidden_files`禁止事项占约的一半.

### 使用通配模式,而非原始路径 (不是原始路径)

实际仓库会移动文件――让契约绑定通配模式`app/**/*.py`,我知道.`tests/test_signup*.py`),这样的会话之间的重构就不会使契约失效.

### 回滚也是范围的一部分 (Rollback是范围的一部分)

写出如何回滚,会迫使合约作者思考可能出现的问题.

### 范围检查就是差异检查(范围检查是差异检查)

智能体产出差异――检查器读取差异――允许通配模式――禁止通配模式,以及已运行的验收命令列表――每项违规都是标签的发现,验证卡可以根据此拒绝放行――

### 范围的两个层次:功能清单与任务契约(两个范围高度:特征列表和任务合同)

范围契约约束一个任务,不约束整个项目――智能体可以完全遵守登录修复契约,但在下一轮决定项目中还需要设置页面、深色模式开关和路由器重写――契约从未被要求回答项目范围内的工作,只回答项目范围内的文件――

第二层级需要自己的原语:智能体在会话开始时读取`feature_list.json`△它是机器可读的文件表示项目,等待清单.`status`为`todo`功能,将其`id`写入当前范围契约,并且必须在同一会话中开始第二个功能.

```json
{
  "project": "knowledge-base",
  "active": "import-pdf",
  "features": [
    { "id": "import-pdf",   "status": "in_progress", "goal": "import a PDF into the library",        "done_when": "pytest tests/test_import.py && a sample PDF appears in the library view" },
    { "id": "full-text-search", "status": "todo",     "goal": "search document text and rank hits",   "done_when": "query returns ranked results with snippets" },
    { "id": "cite-answers", "status": "todo",         "goal": "answers carry source citations",        "done_when": "every answer renders at least one clickable citation" }
  ]
}
```

| 字段 | 用途 |
|-------|---------|
| `active` | 当前会话唯一可以处理的功能；为空时需选一个并设置 |
| `features[].id` | 范围契约的 `task_id` 指向的稳定短标识 |
| `features[].status` | `todo`、`in_progress`、`done`、`blocked`；同一时间只能有一个 `in_progress` |
| `features[].goal` | 审查者能够验证的一句话目标 |
| `features[].done_when` | 将 `in_progress` 转为 `done` 的验收条件 |

两条规则使清单承担实际约束,而不是装饰.`in_progress`这个不变量本身就是启动检查 (第14段) :如果清单中有两个,会话拒绝启动,直到人工解决.`done`让下一次会话打开准确的板块,不必重新推剩下的.

契约与清单按最小权限原则组合,与下文的合并方式相同:任务契约的`allowed_files`必须在当前功能所涉及的范围内,绝不能超出.

```figure
wb-scope-bounce
```

## 动手实现(建立它)

`code/main.py`实现:

- `scope_contract.json`的结构定义(Schema),使用JSON Schema 的子集和通配模式数组.
- 差异解析器,将变更文件列表和已运行命令列表转换为 `RunSummary`,我知道.
- `scope_check`根据协议返回`(violations, in_scope, off_scope)`,我知道.
- 两次演示运行:一次守住范围,一次发生传播.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:契约、两次运行、每次运行的判定,以及保存`scope_report.json`,我知道.

## 实际生产中的模式 (自然生产模式)

一位采用规格强化规格强化的实践者,在调用智能体前使用YAML编写范围契约,报告称三周内无效深挖率从52%降至21%,没有更换智能体――发挥作用的是契约,而不是模型――三种模式能让收益持续――

**违规预算（Violation Budgets），而非非黑即白的失败。** `agent-guardrails`通过MCP使用的开源合并关卡,为每个任务提供`violationBudget`预算中的微越界显示警告,只有超出预算才拒绝合并.`violationSeverity: "error" | "warning"`合理的预算决定团队是否能继续使用关卡交付变化,或者最终因为无法忍受而禁用.

**按路径类别设置不对称严重度（Severity Asymmetry）。**对于`docs/**`写入通常为`warn`对`scripts/**`,我知道.`migrations/**`,我知道.`config/prod/**`写入的范围外始终为`block`△这种不对称必须在契约中写,而不是运行时,因为它因项目而异,也随着任务的变化.

**文件预算之外，还要有时间与网络预算。** `time_budget_minutes`字段约束实际经过时间;超时后,运行时未经重新批准就拒绝继续;;针对主机名`network_egress`允许列表,防止智能体调用任务范围之外的外部API──这些也是范围维度;文件通配模式是必要的条件,但不充分──

**多契约合并语义（Multi-contract Merge Semantics）：最小权限。**两份范围契约同时适用时 (例如项目级契约与任务专属契约),合并规则是:对`allowed_files`取**交集**两份契约都必须允许该路径,对`forbidden_files`取**并集**(任意一份都可禁止),`time_budget_minutes`取最严格值 ((最小值),`approvals_required`累积.`network_egress`为`None`表示不强限制制,`[]`表示全部拒绝,`[...]`表示允许列表;合并时 `None`采用另一方的约束,两份列表取交交,全部拒绝仍保持全部拒绝――将这些语义写入契约的结构定义,让合并能够按照固定规则执行并接受审查――

## 实际应用 (使用它)

生产模式:

- **Claude Code 斜杠命令（Slash Commands）。** `/scope`命令写入契约,并将其固定为会话上下文――子智能体行动前读取契约――
- **GitHub PR。**将契约作为JSON文件放入PR正文,或作为输入版本控制的产品推送――CI 针对合并差异运行范围检查器――
- **LangGraph 中断（Interrupts）。**处理器问人工,是扩大契约范围,还是让智能体回归边界内.

契约跟随任务流转.任务关闭时,契约归档至.`outputs/scope/closed/`,我知道.

## 交付成果(发送它)

`outputs/skill-scope-contract.md`根据任务描述的生成范围契约,以及能识别通配模式,

## 练习(练习)

1. 添加`network_egress`字段,列出允许访问的外部主机――拒绝访问其他主机的运行――
2. 扩展检查器:对 `docs/**`采用软失败,对`scripts/**`采用硬失败――解释这种不对称的依据――
3. 让契约通过静态规则集`goal`字段推导 `allowed_files`遇到第一个边境情况会产生什么问题?
4. 添加`time_budget_minutes`实际上,时间过去了,拒绝继续.
5. 对于相同的差异运行两项契约.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 范围契约（Scope Contract） | “任务简报” | 每任务 JSON，列出允许／禁止文件、验收条件与回滚方案 |
| 范围蔓延（Scope Creep） | “它还动了……” | 同一任务修改了契约范围外的文件 |
| 回滚计划（Rollback Plan） | “可以撤销” | 操作者中止工作时使用的一段操作手册 |
| 审批边界（Approval Boundary） | “需要签字同意” | 契约中明确列为需要人工批准的操作 |
| 差异检查（Diff Check） | “路径审计” | 将变更文件与契约的通配模式比较 |

## 延伸阅读(进一步阅读)

- [LangGraph 人工介入中断（Human-in-the-loop Interrupts）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/)
- [OpenAI Agents SDK 工具审批策略（Tool Approval Policies）](https://platform.openai.com/docs/guides/agents-sdk)
- [logi-cmd/agent-guardrails：合并关卡与范围验证（Merge Gates and Scope Validation）](https://github.com/logi-cmd/agent-guardrails) 违规预算,严重程度分级
- [Dev|Journal：通过智能体契约测试防止配置漂移（Preventing AI Agent Configuration Drift with Agent Contract Testing）](https://earezki.com/ai-news/2026-05-05-i-built-a-tiny-ci-tool-to-keep-ai-agent-configs-from-drifting-in-my-repo/) 无外部依赖的`--strict`模式
- [智能体编程不是陷阱：生产日志（Agentic Coding Is Not a Trap）](https://dev.to/jtorchia/agentic-coding-is-not-a-trap-i-answered-the-viral-hn-post-with-my-own-production-logs-33d9) 规格强化实证:52% → 21%
- [OpenCode 权限通配模式（Permission Globs）](https://opencode.ai/docs/agents/) 按权限细分范围
- [Knostic：AI 编程智能体安全：威胁模型与保护策略（AI Coding Agent Security: Threat Models and Protection Strategies）](https://www.knostic.ai/blog/ai-coding-agent-security) 将范围纳入最小权限原则
- [Augment Code：AI 规格模板（AI Spec Template）](https://www.augmentcode.com/guides/ai-spec-template) 三级边界系统:必须/询问/禁止(必须/问/从来)
- 阶段 14 · 27  与范围锁配合的提示注入防御
- 阶段 14 · 33  本契约按任务具体化规则集
- 阶段 14 · 38  检查器上报结果的验证关卡
