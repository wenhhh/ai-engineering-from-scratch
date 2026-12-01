# 综合项目:交付可复用智能体工作台包(Capstone:发送可重复使用的代理工作台包)

> 这条小学习路线以一个可放入任何仓库的包尾.`cp -r`让智能体第二天早上就能靠谱地工作.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 31 至 14 · 41
**Time:** 约 75 分钟

## 学习目标 (学习目标)

- 将七项工作台支能力 (工作台表面) 打包进一个即插即用目录.
- 固定结构定义 (图案) 脚本与模板,让新仓库获得已知良好基础线.
- 添加一个以等方式安装工作台包的安装脚本.
- 决定哪些内容包含,哪些内容不包含,并根据说明取取.
- 展示一次智能体辅助库存变化,并附上审查员可复制的证据.

## 问题问题问题

散落在Google文档,聊天历史和三份记得只有半个脚本中的工作台,每季度都需要重建.

完成本课时,磁盘上将有`outputs/agent-workbench-pack/`并且将它放进任何目标仓库.`bin/install.sh`,我知道.

## 概念:概念

```mermaid
flowchart TD
  Pack[agent-workbench-pack/] --> Docs[AGENTS.md + docs/]
  Pack --> Schemas[schemas/]
  Pack --> Scripts[scripts/]
  Pack --> Bin[bin/install.sh]
  Bin --> Repo[目标仓库]
  Repo --> Surfaces[七项工作台支撑能力（Workbench Surfaces）全部接通]
```

### 包布局 (包布局)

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

### 纳入与排除(什么留在,什么留在外)

纳入:

- 支能力的结构定义 (图案) 它们就是契约.
- 上述四个脚本.
- 它们是规则和评分标准.

排除:

- 项目专属任务――任务属于目标仓库看板,不属于工作台包――
- 厂商 SDK 调用――工作台包不依赖框架――
- 包装放在团队现有入口材料旁边,而不是融入其中.

### 安装器 (安装器)

一个简短的`bin/install.sh`(或 `bin/install.py`):

1. 没有`--force`时拒绝覆盖已有工作台包.
2. 将包复制到目标仓库.
3. 如果存在`.github/workflows/`接通了.
4. 打印后续步骤:填写看板、设置验收命令、运行初始化脚本──

### 版本管理(版本)

包携带`VERSION`文件──需要迁移的结构定义升级与脚本变更升级主版本;仅文档变更升级补丁版本──目标仓库的 文件`agent_state.json`记录初始化时使用的包版本.

```figure
wb-pack-install
```

## 动手实现(建立它)

`code/main.py`在课程旁组装`outputs/agent-workbench-pack/`根据本路线前面课程的结构定义,脚本和已编写的文档作为初始内容.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本复制各种支能力所需文件并固定其版本,写入 README,印包目录树,并以退出码 0 退出――重跑具有等性――

## 实际生产中的模式 (自然生产模式)

工作台包只有经过分叉,更新和不友好的上游才有价值.

**`VERSION` 是契约，不是营销。**主版本升级要求状态迁移,次版本升级要求重跑检查器,补丁版本仅改文档――安装器每次安装都向目标仓库写入`.workbench-version`目标锁定版本与包的`VERSION`不一致时,`lint_pack.py`拒绝交付.`npm`,我知道.`Cargo`和 `pyproject.toml`经历了十年的变化方式;智能体没有改变这些规则.

**跨工具分发采用单一来源（Single Source）。**没有一个.`nx ai-setup`从单个配置生成`AGENTS.md`,我知道.`CLAUDE.md`,我知道.`.cursor/rules/`,我知道.`.github/copilot-instructions.md`和 MCP 服务器──包也应如此;安装器生成符号链接(`ln -s AGENTS.md CLAUDE.md`让单一事实源分发给所有编程智能体――支持某种工具而分叉工作台包是一种失败模式――

**`uninstall.sh` 遇到不可忽略状态时拒绝执行。**卸载不得不删除用户的 `agent_state.json`,我知道.`task_board.json`或`outputs/`◎卸载器移除结构定义,脚本,文档和`AGENTS.md`(可用)`--keep-agents-md`保留);如果状态文件有任何未提交的变更,则拒绝继续.状态属于用户,不属于工作台包.

**技能作为可发布产物（Skill-as-publishable），采用 SkillKit 风格分发。**工作台包以SkillKit 技能发布:`skillkit install agent-workbench-pack`从单个来源安装到32种AI智能体.包仓库是事实来源,SkillKit是发行道.厂商锁定被打破,七支能力保持相同.

## 实际应用 (使用它)

包的三种交付形式:

- **放入仓库的目录。** `cp -r outputs/agent-workbench-pack /path/to/repo`,我知道.
- **公开模板仓库。**通过 通过 通过`VERSION`控制漂移.
- **SkillKit 技能。**接入智能体产品,使用一个命令安装.

包装是配方,每次安装都是按配方做成品的部分.

## 交付成果(发送它)

`outputs/skill-workbench-pack.md`生成项目定制包:根据团队历史明确规则,让范围通配模式匹配仓库,并为评分标准增加一个领域专属维度.

## 练习(练习)

1. 决定哪些可选的第五份文件值得纳入规范包,并说明取舍依据.
2. 用Python重写安装器并添加`--dry-run`比较使用经验
3. 添加`bin/uninstall.sh`否则拒绝执行. 否则,该文件是否被忽视的?
4. 添加`lint_pack.py`包与`VERSION`不一致时失败. 将其连接到自己的仓库的CI.
5. 编写从手工工作台迁移到该包的操作手册.

## 职业实践:证明一次仓库变更(职业实践:证明一个仓库变更)

打包演示仅证明组装脚本能够运行并生成文件,不证明你的智能体能够完成新任务,生成的检查项也不能证明该任务,也不证明已部署的系统能正常工作.请将这些结论严格分辨.

在你自己拥有的或有权修改的仓库中选择一个小型真实任务,使用你已经访问权限的编程智能体来完成一个缺陷修复一个边界功能或一个运维改进即可;同时安装多个智能体不属于本练习的要求.

在打包实验之外单独预留一次工作时间.`learning-artifacts/`目前,保留已签署的模板和工具包作为参考材料.

### 1. 界定任务并选择自主度 (一) 框架任务,选择自主性

使用第43课任务框架和第44课证据计划.记录起始版本,可观察目标,非目标,允许修改的路径以及验证证,并明确需要该行为的真实用户或运营人员.

选择一种工作模式:引导式分步推进,带检查点实现,或有边界的自主运行.说明任务的不确定性,后果严重性和可逆性为什么支持这一选择.

设置时间预算;如果智能体支持暴露用量数据,重新设置代币或成本上限.

### 2. 准备最小有效环境 (准备最小有效环境)

检索相关实现代码,调用方,测试以及本地指令.记录每一个来源为什么应进入下文,以及哪些现有证据能够推翻过时笔记.

对于每个相关扩展做出明确选择:技能 (技能) 提供可重复流程,MCP 工具提供访问能力,子 (子) 克 (Hook) 执行确定性检查,插件 (插件) 插件 (插件) 打包重复使用能力――只在任务确实需要时保留扩展,并授予能够使其工作的最小权限――

记录你决定拒绝的扩建提案所带来的下文或维护成本.重新检查过往的记忆或指令;当证据支持时,在你自己维护的配置中退役或更换,然后重新运行受影响的检查,确认移除它不会失去必要的束.

### 3. 捕获基线并实施(3.捕获基线并实现)

在修改前运行最接近现有检查,并显示所请求行为现状,保留命令,版本,结果和证据位置.未实现的功能也存在基线:记录观察的响应或未支持操作的报错.

让智能体在契约边界内实现――维护干预日志,记录每次人工纠正、权力变更或计划调整的原因――委派·委派) 为可选项;如果确实有帮助,在引入另一个工作者之前先应用第45课所有权与集成契约――

### 4. 质疑并检验证据 (四,挑战证据)

选择能够直接观察变更表面的证明方式――对于UI,重新构建并在相关视口宽度下检查完整的用户路径;对于API,检查请求及序列化后的响应;对于CLI,运行构建后的命令并核对退出码和输出――按任务需要选择检查项并说明其局限性――

独立于智能体实现,根据任务契约写出预期结果. 在一次性复印中,中人引入一个具体的错误结果,例如放弃非法值或错失必填响应字段,然后运行相同的验收检查:该检查必须因此失败.

如果检查仍然通过,先强化断言或观察手段再采信它;然后恢复正确实现并重新运行直至通过,保留这两个执行证据.

根据原始目标与允许修改路径审查的最终差异 (包括修改后的测试) 请一位同事或单独的审查员在不变实现的前提下质疑最弱的证据.

### 5. 演练运行与恢复 (五.重复操作和恢复)

在一次性本地或预发布 (或预发布) 环境中运行变更后产品.`local`,我知道.`staging`或`live`附上精确版本号或产品标识.本地演习只能支持本地结论;本地演习不要求生产环境部署.

选择一个与任务相关的故障信号"",触发值"",观察窗口与负责人,并说明超过值后的响应流程――在练习中安全触发该信号,保留观察日志"",标志或响应――

演练回滚到已知良好产品,并验证此前行为是否恢复过来. 如果涉及持久化数据,需要一并纳入考量.

### 6. 改进下次运行并交接(6. 改进下次运行,然后把它交给)

单一任务只能说明任务的实际情况,不能证明智能体总体更快或更可靠.

借鉴第46课的方法,将一次观察到的纠正沉重于测试,更小的权限边界,自动化流程或更清晰的示例,并重新运行受影响的检查,

### 人工审查评分标准(手动审查条目)

请审查员检查证据文件,并至少复现最弱的收录检查.`demonstrated`,我知道.`needs revision`或`unverified`仅仅通过填写表格或跑通打包脚本无法取代这些实际观察.

| 维度 | 审查者应质疑的证据 |
|---|---|
| 任务与自主度 | 起始行为、有边界的目标、有依据的权限、预算以及可用的停止规则 |
| 上下文与环境 | 相关来源、有依据的工具访问权限以及经重新核查的退役决策 |
| 验证 | 真实的变更前/后行为，以及同一检查能够拒绝的刻意错误结果 |
| 审查与运行 | 经检查的 diff、独立质疑、带标签的运行时观察以及演练过的恢复过程 |
| 迭代与交接 | 一项经验证的改进、诚实的局限说明、干净的最终状态以及可复现的下一步行动 |

在声称任务完成前,先解决所有标志为`needs revision`问题;将无法获得证据保留为`unverified`并且应缩小结论范围. 本作品集展示了你在边界任务上做工程判断力,而不是求职或上线部署的保证.

## 交付产物(运输的文物)

保存可复用工作台包以及你填写完成的[career-agent-evidence.md](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/42-agent-workbench-capstone/outputs/career-agent-evidence.md)副本──该模板将任务框架,执行计划,运行证书,审查记录,恢复练习与交互串联成可审查的案例研究──

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作台包（Workbench Pack） | “启动套件” | 携带全部七项支撑能力的版本化目录 |
| 安装器（Installer） | “设置脚本” | 以幂等方式安装包的 `bin/install.sh` |
| 包版本（Pack Version） | “VERSION” | 结构定义（Schema）／脚本变更提升主版本，仅文档变更提升补丁版本 |
| 即插即用包（Drop-in Pack） | “cp -r 就能用” | 第一天无需逐仓库定制即可工作 |
| 可分叉模板（Forkable Template） | “GitHub 模板” | 可通过 GitHub“使用此模板（Use this template）”克隆的公开仓库 |

## 延伸阅读(进一步阅读)

- 阶段 14 · 31 至 14 · 41  包中包含的每项支能力
- [SkillKit](https://github.com/rohitg00/skillkit) 在32种智能体中安装这种技能
- [Nx Blog：教 AI 智能体如何在单仓库中工作（Teach Your AI Agent How to Work in a Monorepo）](https://nx.dev/blog/nx-ai-agent-skills) 面向六种工具的单一源生成器
- [agents.md：开放规格（The Open Spec）](https://agents.md/)包的路由入口必须实现要求
- [HKUDS/OpenHarness](https://github.com/HKUDS/OpenHarness)等效工作台包的参考实现
- [Augment Code：好的 AGENTS.md 就是模型升级（A Good AGENTS.md Is a Model Upgrade）](https://www.augmentcode.com/blog/how-to-write-good-agents-dot-md-files) 包文档的质量标准
- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Anthropic：长时间应用开发的执行框架设计（Harness Design for Long-running Application Development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- 阶段 14 · 30  消费包中验证关卡的评估驱动智能体开发
- 阶段14 · 41  包装改进前后比基准
