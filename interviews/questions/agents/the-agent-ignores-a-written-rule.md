---
id: the-agent-ignores-a-written-rule
title: 规则已经写进仓库，但智能体仍在屡次违反
card: agents
kind: debug
level: 3
roles: [agentic-ai-engineer, forward-deployed-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, design-review]
tags: [agent-rules, reachability, conflicting-instructions, aspirational-rule, router]
minutes: 12
lessons: [phases/14-agent-engineering/33-instructions-as-executable-constraints, phases/14-agent-engineering/32-minimal-agent-workbench]
manuals: []
practice: []
cheatsheet: [agent-workbench-ops, coding-agents]
related: [agents/router-or-manual, agents/rules-the-workbench-can-check]
updated: 2026-11-03
---

仓库里有一条规则规定「未经批准不得修改数据库迁移文件」。它写在 `docs/database.md` 中，而 `docs/architecture.md` 链接了该文件，顶层指令文件又链接了 `docs/architecture.md`。此外，根文件还要求「始终使用 ORM」，而数据库文档却要求「在迁移文件中手写原生 SQL」。本周智能体在未询问的情况下连续两次改了迁移文件。请找出所有原因并按顺序修复它们。

## Short answer

这背后有三个相互独立的根因，其中任何一条都足以导致故障。首先，这条规则距离根路由有三跳，超出了两跳可达性上限，因此智能体根本没有加载它；其次，它只是纯文字而没有配套检查，即便读到也没有机制阻止写入；最后，根文件与数据库文档互相冲突，而冲突的指令会悄悄让智能体从「主动询问」退化为「自己瞎猜」。修复顺序是：先恢复两跳可达性，再把规则改成带阻断级检查的审批类规则，最后消除指令冲突。

## Full answer

### 原因一：不可达

智能体应当能从根路由出发，在两跳之内抵达任何一条规则。而这条规则需要三跳。根路由必须用精确路径链接每一份主题文档，因此 `docs/database.md` 应当放进根路由，同时规则本身应当放进智能体每次启动必读的 `docs/agent-rules.md` 中。一个无法解析的指针比缺失的规则危害更大，因此必须校验根路由中的每一条路径都真实存在，并把断链设为启动违规。

### 原因二：只是口头愿望的规则

在配上实际检查之前，「未经批准不得修改迁移文件」只是一句愿望。把它改写为一条审批类规则：包含短标识（slug）、单行描述、将代码差异与 `migrations/**` 比对并检查是否存在审批记录的 `check` 函数，以及 `block` 严重级别。遇到阻断级问题时运行时直接拒绝执行，检查器也会报告它。任何人工放行都需要在审计日志中留下签名。

### 原因三：指令相互冲突

根文件要求处处使用 ORM，而数据库文档要求迁移文件中必须写原生 SQL。智能体无法同时满足这两条要求，而课程实测表明，指令冲突会悄悄把智能体从会主动询问的交互模式推向直接猜答案的贪婪模式。课程中的一项测量显示，没有冲突时任务解决率为 48.8%，存在冲突时降到 28%。处于贪婪模式下的智能体不会停下来请求审批。不要平铺堆叠规则，而应为规则标明优先级顺序，或者把 ORM 规则限定在应用业务代码中、把原生 SQL 规则限定在迁移文件目录中，让两者不再重叠。

### 修复顺序

1. 把规则移入规则文件，并在根路由中直接链接数据库文档。现在智能体能读到它了。
2. 补上检查函数与阻断严重级别。现在运行时会主动拦截了。
3. 消除冲突。现在智能体会重新按要求询问，而不是瞎猜。
4. 添加工作台 lint 检查，当根路由超过行数预算或引用不存在的文件时直接失败，防止问题回归。

### 验证修复

用检查器重跑本周的那两次运行记录。规则报告必须显示审批规则在两次运行中均以 `block` 级别触发失败。随后再让智能体执行一次涉及迁移文件的任务，确认它会在实际写入前发起审批请求。

## Follow-ups

- **Level 3:** 为什么在这里一份更短的根文件能帮上忙？ Expected: 因为短路由在每次会话和每次拉取请求评审时都会被通读一遍，所以指向数据库文档的指针能够保持最新且始终可达。
- **Level 3:** 如果团队坚持把规则说明留在数据库文档里以便保留上下文，你怎么办？ Expected: 把背景解释留在数据库文档中，但把可执行的规则条目与检查函数放进规则文件，并从根路由同时链接这两份文件，这样规则只需两跳即可到达且不丢上下文。
- **Level 4:** 如何在事故发生前就自动发现两条相互矛盾的规则？ Expected: 编写一个 lint 检查，专门标记作用范围重叠但要求动词冲突的规则对，并在代码评审中养成在路由里给优先级编号的习惯。
- **Level 4:** 假设检查器在 CI 里通过了，但在实时会话中智能体依然改了迁移文件，缺口在哪里？ Expected: 检查器只在事后运行，因此同一条检查还必须作为工具调用前钩子（pre-tool hook）部署到运行时里，在写入发生前直接拒绝。

## Wrong answers

- "用全大写字母把规则加进系统提示词里。" 语气加重并不能多出一条可执行检查，而且根路由里的冲突依然会把智能体推向瞎猜。
- "这个模型不听指令，换一个模型。" 该规则同时存在不可达、不可核验和相互冲突三个问题，换任何其他模型都会撞上同样的三个坑。
- "既然是 ORM 规则引起了冲突，直接删掉它。" ORM 规则在应用业务代码中是完全正确的，正确做法是收窄其作用域而非删除。

## Taught in

[可执行约束课程](../../../phases/14-agent-engineering/33-instructions-as-executable-constraints/)提出了两跳可达规则与五大类别，而[最小智能体工作台课程](../../../phases/14-agent-engineering/32-minimal-agent-workbench/)量化了互相矛盾的指令带来的代价。
