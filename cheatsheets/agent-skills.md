---
id: agent-skills
title: 智能体技能：发现、调用与路由
code: AR
subtitle: 编写、安装、发现、调用并路由 SKILL.md 技能包；涵盖校验器、目录、路由器与安装器项目。
hue: 130
sources: phases/13-tools-and-protocols/22-skills-and-agent-sdks, phases/13-tools-and-protocols/24-skill-discovery-and-progressive-disclosure, phases/13-tools-and-protocols/25-skill-invocation-and-routing, projects/skill-router, projects/skill-installer, projects/skill-validator
source_hash: 42ff5f76dc9ee9e5
---

## 技能生命周期
type: flow
from: phases/13-tools-and-protocols/22-skills-and-agent-sdks/docs/en.md

1. **发现**: 在配置目录中扫描查找技能包。
2. **校验**: 在进入目录前拦截格式错误或不安全的技能包。
3. **编目**: 仅向模型暴露 `name` 与 `description`。
4. **选择**: 判断该技能是否与当前请求相关。
5. **激活**: 将技能正文加载到模型可见上下文中。
6. **渐进披露**: 仅在执行分支需要时才读取参考资料或资产文件。
7. **执行**: 在宿主权限与隔离规则约束下调用宿主工具。
8. **验证**: 独立于模型自述，核查产出的实际交付物。

## 安装、调用与移除
type: command-table
span: 2
from: phases/13-tools-and-protocols/22-skills-and-agent-sdks/docs/en.md, phases/13-tools-and-protocols/25-skill-invocation-and-routing/docs/en.md

| 命令 | 作用 |
|---|---|
| `npx skills add rohitg00/ai-engineering-from-scratch --skill skill-contract-reviewer --full-depth` | 完整安装含参考资料、脚本与资产的嵌套技能包 |
| `/skill-contract-reviewer <request>` | 在支持 `/skill-name` 语法的宿主中显式调用 |
| `/skills` | 在 Codex 界面中按名称挑选技能 |
| `python3 <SKILL_ROOT>/scripts/check_skill.py <TARGET_ROOT>/my-first-skill` | 运行随附校验脚本；展示 argv、cwd 与退出码 |
| `npx skills remove skill-contract-reviewer` | 移除技能包；需使用相同的宿主与作用域 |
| `python3 scripts/install_skills.py /tmp/aiefs-skills --phase 13 --type skill` | 复制第 13 阶段技能包并生成 `manifest.json` |
| `python3 -m unittest discover -s code/tests -v` | 运行单课单元测试套件 |

## 实战项目运行与评分
type: task-table
span: 2
from: projects/skill-router/README.md, projects/skill-installer/README.md, projects/skill-installer/solution/cli.ts, projects/skill-validator/README.md

| 任务 | 代码 |
|---|---|
| 创建学习者工作区 | `python3 scripts/project_test.py skill-router --init learning-artifacts/skill-router` |
| 评分单个阶段 | `python3 scripts/project_test.py skill-router --stage 1 --path learning-artifacts/skill-router` |
| 路由示例请求 | `node learning-artifacts/skill-router/cli.ts projects/skill-router/examples/skills projects/skill-router/examples/request.json` |
| 演练安装流程 | `node learning-artifacts/skill-installer/cli.ts inspect projects/skill-installer/examples/orchard-release.json codex` |
| 执行真实安装 | `cli.ts install bundle.json agent root expected-source-digest` |
| 编译校验器 | `rustc --edition=2021 learning-artifacts/skill-validator/cli.rs -o learning-artifacts/skill-validator/validator` |
| 在 2000 字符预算内校验并加载 | `validator projects/skill-validator/examples/orchard-release 2000 --activate references/restore.md` |
| 检查参考解答 | `python3 scripts/project_test.py skill-validator --all --solution --strict` |

## 校验、编目、披露与路由（课程）
type: annotated-code
lang: python
from: phases/13-tools-and-protocols/22-skills-and-agent-sdks/docs/en.md, phases/13-tools-and-protocols/24-skill-discovery-and-progressive-disclosure/code/main.py, phases/13-tools-and-protocols/25-skill-invocation-and-routing/code/main.py

```python
report = validate_skill_text(text, directory_name, allowed_runtime_extensions=())
select_primitives(task)                          # code、skill、hook、subagent、tool
candidates = (*discover_scope(Scope("project", project_root)),
              *discover_scope(Scope("user", user_root)))  # 仅扫描直接子目录
catalog = build_catalog(candidates, precedence=("project", "user"),
                        budget=CatalogBudget(max_entries=10, max_catalog_chars=2_000))
body = load_skill_body(selected, candidates)     # 第 2 层加载
reference = load_reference(selected, "references/format.md")  # 第 3 层加载
validate_reference(skill_directory, reference)   # 拦截路径穿越与越界逃逸
route_request(skills, request, adapter)          # 先过滤资格再排序
build_invocation_matrix(policy)                  # 人工×模型二维调用视图
```

## 路由器与安装器（项目）
type: annotated-code
lang: ts
from: projects/skill-router/solution/main.ts, projects/skill-router/solution/cli.ts, projects/skill-installer/solution/main.ts

```ts
const skills = await loadCatalog(root);            // 读取 SKILL.md 与 routing.json
rank(skills, query, files);                        // 关键词权重 2，路径权重 3
plan(skills, selected, allowed);                   // 依赖项优先排序
route(skills, query, files, allowed, margin = 1);  // ready、no-match、ambiguous、blocked
safePath(name);                                    // 拒绝 ..、绝对路径、C:、反斜杠
const files = translate(bundle, agent);            // 重建带引号头部，保持正文不变
const expected = digest(bundle.files);             // 排序键值对的 SHA-256 摘要
await install(root, bundle, agent, expectedDigest);  // 带备份的分阶段原子重命名
```

## 人工与模型调用权限矩阵
type: comparison
from: phases/13-tools-and-protocols/25-skill-invocation-and-routing/docs/en.md

| 维度 | 共享调用 | 仅限人工 | 仅限模型 | 已禁用 |
|---|---|---|---|---|
| 人工可调用 | 是 | 是 | 否 | 否 |
| 模型可调用 | 是 | 否 | 是 | 否 |
| 单个宿主字段 | 默认值 | `disable-model-invocation: true` | `user-invocable: false` | 未定义 |
| 示例 | 测试规划 | 发布前准备 | 内部风格指南 | 已弃用技能包 |

## 限制与默认值
type: defaults
from: phases/13-tools-and-protocols/22-skills-and-agent-sdks/code/main.py, phases/13-tools-and-protocols/24-skill-discovery-and-progressive-disclosure/code/main.py, phases/13-tools-and-protocols/25-skill-invocation-and-routing/code/main.py, projects/skill-router/solution/main.ts, projects/skill-installer/solution/main.ts

| 设置 | 默认值 | 说明 |
|---|---|---|
| `name` 长度上限 | 64 | 连字符连接的小写词组 |
| `description` 长度上限 | 1024 | 说明技能做什么以及何时触发 |
| `compatibility` 长度上限 | 500 | 可选核心字段 |
| `max_description_chars` | 240 | `CatalogBudget` 单条目描述上限 |
| `max_catalog_chars` | 8_000 | `CatalogBudget` 目录总字符上限 |
| `max_chars` | 12_000 | 正文与参考资料加载字符上限 |
| `model_threshold` | 0.2 | 隐式选择的最低分数门槛 |
| Router `margin` | 1 | 领先分差小于该值即判为歧义 |

## 故障与修复
type: troubleshooting
from: projects/skill-router/solution/main.ts, projects/skill-installer/solution/main.ts, projects/skill-installer/solution/cli.ts, projects/skill-validator/solution/stage1.rs, projects/skill-installer/stages/04-upgrades/docs/en.md, phases/13-tools-and-protocols/22-skills-and-agent-sdks/docs/en.md, phases/13-tools-and-protocols/24-skill-discovery-and-progressive-disclosure/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| `no-match` | 没有任何关键词或路径命中得分 | 在 routing.json 中补充 `keywords` 或 `paths` |
| `ambiguous` | 前两名分差小于 `margin` | 让各技能的触发边界更加清晰互斥 |
| `blocked` 且报 `permission denied` | 技能或其依赖需要更高权限 | 授予所需权限或改选其他路径 |
| `unsupported YAML syntax` | 使用了标签、别名、多行或流式值 | 改用普通标量或双引号标量 |
| `integrity mismatch` | 技能包摘要与预期摘要不一致 | 运行 `inspect` 核对 `source_digest` |
| `modified installation` | 安装后被跟踪文件遭到篡改 | 将修改合入上游源技能包 |
| 安装后技能仍不可用 | 宿主尚未重新扫描技能目录 | 开启新会话或触发重扫后重试 |
| 模型从不选用该技能 | 描述过于含糊或被预算截断 | 检查发现日志与目录字符预算 |

## 编写规范
type: tips
from: phases/13-tools-and-protocols/24-skill-discovery-and-progressive-disclosure/docs/en.md, phases/13-tools-and-protocols/25-skill-invocation-and-routing/docs/en.md, phases/13-tools-and-protocols/22-skills-and-agent-sdks/docs/en.md

- `name` 必须与所在父目录名称完全一致。
- 描述中需包含一句能力说明与一句触发边界说明。
- 当两个技能存在词汇重叠时补充反向边界，并测试近似误触发用例。
- 先按资格条件过滤，再排序；没有足够高分时主动放弃匹配。
- 绝不将原始参数直接插值拼接到 Shell 命令中。
- 明确写出依赖技能与回退方案；依赖不可用时果断中止。

## 常见问题
type: qa
from: phases/13-tools-and-protocols/22-skills-and-agent-sdks/docs/en.md, phases/13-tools-and-protocols/25-skill-invocation-and-routing/docs/en.md, projects/skill-router/README.md, projects/skill-installer/README.md

- **用技能还是用钩子？** 每次事件都必须确定执行用钩子；需要模型做判断时用技能。
- **用技能还是用 MCP 工具？** 强类型外部能力用工具；规程性工作流知识用技能。
- **显式调用技能能绕过策略门禁吗？** 不能，仍须通过每一道策略检查。
- **路由器会执行技能吗？** 不会，它只输出路由计划与解释说明。
- **安装成功就代表已经激活了吗？** 不是，智能体仍需发现并加载该技能。
