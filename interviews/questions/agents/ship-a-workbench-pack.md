---
id: ship-a-workbench-pack
title: 打包工作台，让一条命令即可在任意仓库安装
card: agents
kind: take-home
level: 3
roles: [agentic-ai-engineer, ai-developer-relations-engineer, forward-deployed-ai-engineer]
rounds: [take-home, design-review]
tags: [workbench-pack, installer, versioning, schemas, idempotent]
minutes: 45
lessons: [phases/14-agent-engineering/42-agent-workbench-capstone]
manuals: []
practice: []
cheatsheet: [agent-workbench-ops, agent-harness]
related: [agents/seven-surfaces-one-symptom-each, agents/rules-the-workbench-can-check]
updated: 2026-11-03
---

回家作业题（Take-home）。你们团队目前的工作台表面散落在几个零碎脚本、一份共享文档和口头记忆里。请把它们打包进一个目录，让新仓库通过一条命令就能安装，并论证你选择排除在包外的内容。需要提交目录布局、安装脚本、版本规则以及卸载规则。我们对「第二次安装」和「第一次安装」给予同等权重评分。

## Short answer

交付一个带版本号的四部分目录：承载规则和细则的文档、定义契约的模式（schema）、充当运行时的脚本，以及一个简洁的安装器。安装器在未传入强制标志时拒绝覆盖已有的工作台包，随后复制文件、在存在 workflows 目录时接入 CI，并打印下一步操作指引。连续运行两次必须得到完全相同的结果。具体项目任务、厂商 SDK 调用和团队入职说明都必须留在包外，因为工作台包本身是标准配方，而每次安装只是针对单个仓库的实例化部署。

## Full answer

### 目录布局

```text
agent-workbench-pack/
  AGENTS.md
  docs/        agent-rules.md  reliability-policy.md  handoff-protocol.md  reviewer-rubric.md
  schemas/     agent_state.schema.json  task_board.schema.json  scope_contract.schema.json
  scripts/     init_agent.py  run_with_feedback.py  verify_agent.py  generate_handoff.py
  bin/         install.sh
  README.md
  VERSION
```

### 纳入与排除的边界

纳入包内：四类模式文件，因为它们定义了契约；四个脚本，因为它们构成了运行时；四份文档，因为它们规定了规则和评审细则。

排除包外：项目专属任务，它们应当放在目标仓库自己的任务看板上；厂商 SDK 调用，因为工作台包必须保持框架无关；新人入职散文，因为工作台包是与团队入职文档并列存在的，而不是混在里面。

### 安装器行为

1. 如果目标仓库已存在安装好的工作台包且未传入 `--force`，拒绝覆盖。
2. 将工作台包内容复制到目标仓库中。
3. 若存在 `.github/workflows/` 目录，自动接入 CI 检查。
4. 打印下一步操作指引：填写看板、配置验收命令、运行初始化脚本。

安装器还应把工作台包的版本号写入目标仓库，并创建符号链接，确保每一款编程智能体产品读取的都是同一份根文件。为某款产品单独分叉出一套包是典型的失败模式。

### 版本控制策略

`VERSION` 文件就是升级契约。只要模式变更或脚本变更需要数据迁移，就升级主版本号（major）；纯文档改动只升级补丁号（patch）。目标仓库的状态文件中会记录它初始化时所依据的工作台包版本，一旦目标记录版本与当前包版本不一致，lint 检查就会拒绝放行。这就是包管理器历经十年版本更迭依然稳健的做法，智能体领域同样遵循这一规则。

### 卸载策略

卸载器负责移除模式、脚本、文档和根指令文件，但只要状态文件存在未提交的修改就必须拒绝执行。它绝不能删除状态文件、任务看板或产物输出目录。状态属于用户，工作台包并不拥有它。

### 评分核查项

- 第二次运行安装器时不对仓库产生任何额外改动。
- 当工作台包内容与 `VERSION` 发生漂移时，lint 检查报错拦截。
- 在存在非平凡状态时卸载器拒绝执行，且完整保留用户自身文件。
- 对每一项排除在包外的内容给出书面辩护，每项一段话。

## Follow-ups

- **Level 3:** 如果允许你破例把第五份文档正式纳入工作台包，你会选哪一份，为什么？ Expected: 给出有理有据的选择并为其辩护，例如迁移操作手册（migration runbook），理由是每次主版本升级都需要用到它，而不是只服务于单个项目。
- **Level 3:** 对于卸载器来说，什么算作「非平凡状态」？ Expected: 状态文件、任务看板或产物目录中任何尚未提交的变更，因为这些都是用户自己的工作成果，不属于工作台包。
- **Level 4:** 如何以最小停机代价把一个手工拼凑的工作台迁移到标准工作台包？ Expected: 先并排安装新包，把每个现有文件逐一映射到新模式，在单个任务上同时运行新旧两套门禁比对结果，最后切换路由指针并归档旧文件。
- **Level 4:** 如果两个仓库分别锁定了工作台包的不同主版本，会破坏什么？ Expected: 不会破坏任何东西，只要每个仓库各自记录自己的版本号且 lint 按各自对应的包版本校验即可；不过共享 CI 任务必须按仓库匹配运行对应版本。

## Wrong answers

- "把团队当前的待办任务也塞进包里，让新仓库一装上就有真实任务。" 任务归属于具体目标仓库，把它们写死进通用包里只会对除一个仓库之外的所有仓库都是错的。
- "直接在脚本里调用某厂商的 SDK 来省时间。" 工作台包必须经得起框架切换，直接调用 SDK 会把每一次安装都死死绑在单一运行时上。
- "让安装器默认直接覆盖，这样升级才方便。" 不带标志位的默认覆盖会摧毁本地定制修改，强制标志正是为了让升级成为一次有意识的决策。

## Taught in

[工作台综合实战课程](../../../phases/14-agent-engineering/42-agent-workbench-capstone/)组装了这套工作台包、安装脚本与版本校验规则。
