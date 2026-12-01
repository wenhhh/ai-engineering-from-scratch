# 综合项目：交付可复用智能体工作台包（Capstone: Ship a Reusable Agent Workbench Pack）

> 这条小型学习路线以一个可放入任何仓库的包收尾。前面十一课介绍的工作台支撑能力（Workbench Surfaces）被整合进一个目录，执行 `cp -r` 即可复制，让智能体第二天早上就能可靠地工作。综合项目就是这套课程拿得出手的产物。

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 31 至 14 · 41
**Time:** 约 75 分钟

## 学习目标（Learning Objectives）

- 将七项工作台支撑能力（Workbench Surfaces）打包进一个即插即用目录。
- 固定结构定义（Schema）、脚本与模板，让新仓库获得已知良好基线。
- 添加一个以幂等方式安装工作台包的安装脚本。
- 决定哪些内容纳入包、哪些不纳入，并逐项说明取舍依据。
- 展示一次智能体辅助的仓库变更，并附上审查者可复现的证据。

## 问题（The Problem）

散落在 Google Doc、聊天历史和三份只记得一半的脚本里的工作台，每季度都得重建。解决办法是版本化工作台包：一个包含支撑能力、结构定义（Schema）、脚本和单命令安装器的仓库或目录。

完成本课时，磁盘上将有 `outputs/agent-workbench-pack/`，以及把它放入任意目标仓库的 `bin/install.sh`。

## 概念（The Concept）

```mermaid
flowchart TD
  Pack[agent-workbench-pack/] --> Docs[AGENTS.md + docs/]
  Pack --> Schemas[schemas/]
  Pack --> Scripts[scripts/]
  Pack --> Bin[bin/install.sh]
  Bin --> Repo[目标仓库]
  Repo --> Surfaces[七项工作台支撑能力（Workbench Surfaces）全部接通]
```

### 包布局（The pack layout）

```
outputs/agent-workbench-pack/
├── AGENTS.md
├── docs/
│   ├── agent-rules.md
│   ├── reliability-policy.md
│   ├── handoff-protocol.md
│   └── reviewer-rubric.md
├── schemas/
│   ├── agent_state.schema.json
│   ├── task_board.schema.json
│   └── scope_contract.schema.json
├── scripts/
│   ├── init_agent.py
│   ├── run_with_feedback.py
│   ├── verify_agent.py
│   └── generate_handoff.py
├── bin/
│   └── install.sh
└── README.md
```

### 纳入与排除（What stays in, what stays out）

纳入：

- 支撑能力的结构定义（Schema）。它们就是契约。
- 上述四个脚本。它们就是运行时。
- 四份文档。它们就是规则与评分标准。

排除：

- 项目专属任务。任务属于目标仓库看板，不属于工作台包。
- 厂商 SDK 调用。工作台包不依赖框架。
- 入门说明。包放在团队现有入门材料旁，而非融入其中。

### 安装器（The installer）

一个简短的 `bin/install.sh`（或 `bin/install.py`）：

1. 没有 `--force` 时拒绝覆盖已有工作台包。
2. 将包复制到目标仓库。
3. 若存在 `.github/workflows/`，接通 CI。
4. 打印后续步骤：填写看板、设置验收命令、运行初始化脚本。

### 版本管理（Versioning）

包携带 `VERSION` 文件。需要迁移的结构定义升级与脚本变更提升主版本；仅文档变更提升补丁版本。目标仓库的 `agent_state.json` 记录初始化时使用的包版本。

```figure
wb-pack-install
```

## 动手实现（Build It）

`code/main.py` 在课程旁组装 `outputs/agent-workbench-pack/`，以本路线前面课程的结构定义、脚本和已编写文档作为初始内容。

运行：

```
python3 code/main.py
npx tsx code/main.ts
```

脚本复制各项支撑能力所需文件并固定其版本，写入 README，打印包目录树，并以退出码 0 退出。重跑具有幂等性。

## 实际生产中的模式（Production patterns in the wild）

工作台包只有经得起分叉、更新和不友好的上游才有价值。四种模式让它做到这一点。

**`VERSION` 是契约，不是营销。** 主版本升级要求状态迁移，次版本升级要求重跑检查器，补丁版本仅改文档。安装器每次安装都向目标仓库写入 `.workbench-version`；目标锁定版本与包的 `VERSION` 不一致时，`lint_pack.py` 拒绝交付。这正是 `npm`、`Cargo` 和 `pyproject.toml` 经受十年变化的方式；智能体没有改变这些规则。

**跨工具分发采用单一来源（Single Source）。** Nx 用一个 `nx ai-setup` 从单一配置生成 `AGENTS.md`、`CLAUDE.md`、`.cursor/rules/`、`.github/copilot-instructions.md` 和 MCP 服务器。包也应如此；安装器生成符号链接（`ln -s AGENTS.md CLAUDE.md`），让单一事实来源分发给所有编程智能体。为支持某个工具而分叉工作台包是一种失败模式。

**`uninstall.sh` 遇到不可忽略状态时拒绝执行。** 卸载不得删除用户的 `agent_state.json`、`task_board.json` 或 `outputs/`。卸载器移除结构定义、脚本、文档和 `AGENTS.md`（可用 `--keep-agents-md` 保留）；若状态文件有任何未提交变更，则拒绝继续。状态属于用户，不属于工作台包。

**技能作为可发布产物（Skill-as-publishable），采用 SkillKit 风格分发。** 工作台包以 SkillKit 技能发布：`skillkit install agent-workbench-pack` 从单一来源安装到 32 种 AI 智能体。包仓库是事实来源，SkillKit 是分发渠道。厂商锁定被打破，七项支撑能力保持相同。

## 实际应用（Use It）

包的三种交付形式：

- **放入仓库的目录。** `cp -r outputs/agent-workbench-pack /path/to/repo`。
- **公开模板仓库。** 分叉后定制，通过 `VERSION` 控制漂移。
- **SkillKit 技能。** 接入智能体产品，用一条命令安装。

包是配方，每次安装是按配方做出的一份成品。

## 交付成果（Ship It）

`outputs/skill-workbench-pack.md` 生成项目定制包：依据团队历史明确规则，让范围通配模式匹配仓库，并为评分标准增加一个领域专属维度。

## 练习（Exercises）

1. 决定哪份可选的第五份文档值得纳入规范包，并说明取舍依据。
2. 用 Python 重写安装器并添加 `--dry-run`。比较它与 bash 的使用体验。
3. 添加 `bin/uninstall.sh`，安全移除工作台包；若状态文件有不可忽略的历史，则拒绝执行。什么算不可忽略？
4. 添加 `lint_pack.py`，包与 `VERSION` 不一致时失败。将其接入包自身仓库的 CI。
5. 编写从手工工作台迁移到该包的操作手册。什么操作顺序可以最小化停机时间？

## 职业实践：证明一次仓库变更（Career Practice: Prove One Repository Change）

打包演示只证明了组装脚本能够运行并生成文件，并不证明你的智能体能完成新任务、所生成的检查项能够证明该任务，也不证明已部署的系统能正常工作。请将这些结论严格区分。

在你自己拥有或有权修改的仓库中选择一个小型真实任务，使用一个你已有访问权限的编程智能体来完成。一个缺陷修复、一个有边界的功能或一项运维改进即可；同时安装多个智能体并不属于本练习的要求。

在打包实验之外单独预留一次工作时段。将下文链接的证据模板复制到你自己的 `learning-artifacts/` 目录中，保留仓库内已签入的模板和工具包作为参考材料。

### 1. 界定任务并选择自主度（1. Frame the task and choose the autonomy）

使用第 43 课的任务框架与第 44 课的证据计划。记录起始版本、可观察目标、非目标、允许修改的路径以及验收证据，并明确需要该行为的真实用户或运维人员。

选择一种工作模式：引导式分步推进、带检查点的实现，或有边界的自主运行。说明任务的不确定性、后果严重度与可逆性为何支持这一选择。一次局部小型重构所需的检查点通常少于访问控制变更。

设置挂钟时间预算；如果智能体支持暴露用量数据，再设置 Token 或成本上限。对无法获取的度量指标应如实记录。为重复失败、需要新增权限、预算耗尽或未决契约决策设定停止条件，并指明谁有权裁决。

### 2. 准备最小有效环境（2. Prepare the smallest useful environment）

检索相关的实现代码、调用方、测试以及本地指令。记录每项来源为何应当进入上下文，以及哪些当前证据能够推翻过时笔记。切勿默认加载整个仓库。

对每项相关扩展做出明确抉择：技能（Skill）提供可重复流程，MCP 工具提供访问能力，钩子（Hook）执行确定性检查，插件（Plugin）打包复用能力。仅在任务确实需要时保留扩展，并授予能使其工作的最小权限。

记录一项你决定拒绝的扩展提案所带来的上下文或维护成本。重新核查一条过时的记忆或指令；当证据支持时，在你自己维护的配置中将其退役或替换，随后重新运行受影响的检查，确认移除它不会丢失必要的约束。

### 3. 捕获基线并实施（3. Capture the baseline and implement）

在修改前运行最接近的现有检查，并展示所请求行为的当前状态，保留命令、版本、结果与证据位置。尚未实现的功能同样存在基线：记录观察到的响应或未支持操作的报错。

让智能体在契约边界内进行实现。维护一份干预日志，记录每次人工纠正、权限变更或计划调整的原因。委派（Delegation）为可选项；如果确实有益，在引入另一名工作者前先应用第 45 课的所有权与集成契约。

### 4. 质疑并检验证据（4. Challenge the evidence）

选择能够直接观察变更表面的证明方式。对于 UI，重新构建并在相关视口宽度下检查完整用户路径；对于 API，检查请求及序列化后的响应；对于 CLI，运行构建后的命令并核对退出码与输出。按任务需要选择检查项并说明其局限性。

独立于智能体的实现，根据任务契约写出一项预期结果。在一次性副本中人为引入一个具体的错误结果，例如放行非法值或漏掉必填响应字段，然后运行同一份验收检查：该检查必须因此失败。

如果检查仍然通过，先强化断言或观察手段再采信它；随后恢复正确实现并重新运行直至通过，保留这两份执行凭据。语法错误或损坏的测试配置不算成功捕获回归。

对照原始目标与允许修改路径审查最终 diff（包括修改后的测试）。请一位同行或单独的审查者会话在不改动实现的前提下质疑最薄弱的证据。最终判断仍由你负责；另一个智能体的口头认同不构成执行证据。

### 5. 演练运行与恢复（5. Rehearse operation and recovery）

在一次性的本地或预发布（staging）环境中运行变更后的产物。为每条观察记录标明 `local`、`staging` 或 `live`，并附上精确的版本号或产物标识。本地演练只能支持本地结论；本练习不要求生产环境部署。

选择一个与该任务相关的故障信号、触发阈值、观察窗口与负责人，并说明超过阈值后的响应流程。在演练中安全地触发该信号，保留观察到的日志、指标或响应。

演练回滚至已知良好产物，并验证此前行为是否恢复。若涉及持久化数据，需一并纳入考量——仅替换二进制文件未必能逆转数据变更。记录任何未能验证的恢复步骤。

### 6. 改进下次运行并交接（6. Improve the next run and hand it off）

将最终结果与基线对比，包括耗时、可用的用量数据以及人工干预次数。单一任务只能说明该任务上的实际情况，不能证明智能体总体上更快或更可靠。

借鉴第 46 课的方法，将一次观察到的纠正沉淀为测试、更小的权限边界、自动化流程或更清晰的示例，并重新运行受影响的检查。清理临时改动，为下一次会话明确留下最终分支、改动文件、遗留风险以及下一步行动。

### 人工审查评分标准（Manual review rubric）

请审查者检查证据文件，并至少复现最薄弱的那一项验收检查。为每一行标注 `demonstrated`、`needs revision` 或 `unverified`，附上证据指针与原因说明。仅靠填满表格或跑通打包脚本不能替代这些实际观察。

| 维度 | 审查者应质疑的证据 |
|---|---|
| 任务与自主度 | 起始行为、有边界的目标、有依据的权限、预算以及可用的停止规则 |
| 上下文与环境 | 相关来源、有依据的工具访问权限以及经重新核查的退役决策 |
| 验证 | 真实的变更前/后行为，以及同一检查能够拒绝的刻意错误结果 |
| 审查与运行 | 经检查的 diff、独立质疑、带标签的运行时观察以及演练过的恢复过程 |
| 迭代与交接 | 一项经验证的改进、诚实的局限说明、干净的最终状态以及可复现的下一步行动 |

在声称任务完成前，先解决所有标记为 `needs revision` 的问题；将无法获取的证据保留为 `unverified`，并相应收窄结论范围。这份作品集展示的是你在有边界任务上的工程判断力，而不是求职录用或上线部署的保证。

## 交付产物（Shipped Artifact）

保留可复用的工作台包以及你填写完成的 [career-agent-evidence.md](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/42-agent-workbench-capstone/outputs/career-agent-evidence.md) 副本。该模板将任务框架、执行计划、运行时凭据、审查记录、恢复演练与交接串联成一份可审查的案例研究。

## 关键术语（Key Terms）

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作台包（Workbench Pack） | “启动套件” | 携带全部七项支撑能力的版本化目录 |
| 安装器（Installer） | “设置脚本” | 以幂等方式安装包的 `bin/install.sh` |
| 包版本（Pack Version） | “VERSION” | 结构定义（Schema）／脚本变更提升主版本，仅文档变更提升补丁版本 |
| 即插即用包（Drop-in Pack） | “cp -r 就能用” | 第一天无需逐仓库定制即可工作 |
| 可分叉模板（Forkable Template） | “GitHub 模板” | 可通过 GitHub“使用此模板（Use this template）”克隆的公开仓库 |

## 延伸阅读（Further Reading）

- 阶段 14 · 31 至 14 · 41 —— 包中包含的每项支撑能力
- [SkillKit](https://github.com/rohitg00/skillkit) —— 在 32 种 AI 智能体中安装此技能
- [Nx Blog：教 AI 智能体如何在单仓库中工作（Teach Your AI Agent How to Work in a Monorepo）](https://nx.dev/blog/nx-ai-agent-skills) —— 面向六种工具的单一来源生成器
- [agents.md：开放规格（The Open Spec）](https://agents.md/) —— 包的路由入口必须实现的要求
- [HKUDS/OpenHarness](https://github.com/HKUDS/OpenHarness) —— 等效工作台包的参考实现
- [Augment Code：好的 AGENTS.md 就是模型升级（A Good AGENTS.md Is a Model Upgrade）](https://www.augmentcode.com/blog/how-to-write-good-agents-dot-md-files) —— 包文档的质量标准
- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Anthropic：长时间应用开发的执行框架设计（Harness Design for Long-running Application Development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- 阶段 14 · 30 —— 消费包中验证关卡的评估驱动智能体开发
- 阶段 14 · 41 —— 该包所改进的前后对比基准
