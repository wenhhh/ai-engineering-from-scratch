# 范围契约与任务边界(Contracts de portée et limites de tâches)

> Le modèle ne sait pas où se termine le travail. Le cadre de travail est le document de chaque tâche, qui indique où elle commence, où elle se termine et comment elle se déroule au fil du temps.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32（最小工作台），阶段 14 · 33（规则即约束）
**Time:** 约 50 分钟

## Objectifs d'apprentissage)

-  édition pour le corps intelligent au début de la tâche  lecture 供证器 读取在任务结束时的范围契约──
- 指定允许文件、禁止文件、验收标准、回滚计划与审批边界──
- 实现范围检查器,将差异与契约比较并标记违规──
- 让范围扩散可见、可自动检查、可供审查──

## 问题(Le problème)

Le travail du Smart Body est répandu. La tâche consiste à réparer les erreurs de connexion, les différences concernent les routes de connexion, les programmes d'aide aux courriels, les bases de données, les rédactions et les éditions de scripts.

La diffusion de la portée est le modèle le plus défaillant de la surveillance du travail de l'intelligence, car l'intelligence éclaire avec une bonne volonté chaque étape.

## 概念(Le concept)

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

### 范围契约包含什么(Ce qui est inclus dans un contrat de champ)

| 字段 | 用途 |
|-------|---------|
| `task_id` | 关联看板上的任务 |
| `goal` | 审查者能够验证的一句话目标 |
| `allowed_files` | 智能体可以写入的通配模式（Globs） |
| `forbidden_files` | 智能体即使无意也不得触碰的通配模式 |
| `acceptance_criteria` | 证明完成的测试命令或断言 |
| `rollback_plan` | 需要中止时，操作者能够执行的一段回滚说明 |
| `approvals_required` | 范围外且需要人工明确批准的操作 |

缺少 `forbidden_files`Le pacte est incomplet.

### Utilisation de la méthode de distribution, plutôt que de la méthode originale

实际仓库会移动文件──让契约绑定通配模式`app/**/*.py`- Je suis là.`tests/test_signup*.py`), de sorte que la refonte entre les discussions ne fera pas défaut de la convention.

### 回滚也是范围的一部分(Rollback fait partie du champ d'application)

写清如何回滚, obligera le texte à réfléchir à ce qui pourrait se poser ⋅ 无法回滚的契约不应获得批准

### 范围检查就是差异检查(La vérification du champ est une vérification de différence)

智能体产出差异──检查器读取差异、允许通配模式、禁止通配模式,以及 list of accepted orders already in operation── Chaque infraction est une découverte avec un label, la carte de vérification peut donc refuser de la laisser aller.

### 范围的两个层级:功能清单与任务契约(Deux altitudes de champ d'application: la liste des caractéristiques et le contrat de tâches)

范围契约约束一个任务,不约束整个项目――智能体可以完全遵守登录修复契约,但在下一轮决定项目还需要设置页、深色模式开关和路由器重写――契约从未被要求回答项目范围内的工作,只回答项目范围内的文件――

Le deuxième niveau a besoin de son propre langage original:`feature_list.json`Il s'agit d'un projet qui est lisible par machine, avec des fichiers indiqués, à la disposition du bureau.`status`Pour`todo` fonction, en général `id` écrire un accord de portée actuel, et doit commencer une deuxième fonction dans la même session. faire une seule fonction une seule fois  ne sera plus un élément de motivation que l'organisme intelligent peut contourner, mais une vérification obligatoire de la valeur et du lien tirés du disque.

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

两条规则使清单承担实际约束,而非装饰―― tout d'abord,最多一个 `in_progress` Cette invariabilité elle-même est le démarrage du contrôle  étape 14 · 33): si l'une des deux, la discussion refuse de démarrer jusqu'à la résolution artificielle.`done`La prochaine fois, ouvre le tableau, sans avoir à rediriger le reste.

契约与清单按最小权限原则组合, 契约与清单按最小权限原则组合, 契约与清单按最小权限原则组合, 契约与清单按最小权限原则组合, 契约与清单按任务契约的组合方式相同.`allowed_files`Il doit être situé dans le cadre des fonctions actuelles, il ne peut jamais être dépassé.

```figure
wb-scope-bounce
```

## 动手实现(Cachez-le)

`code/main.py`实现:

- `scope_contract.json`La structure définie (Schema), en utilisant le sous-ensemble et le mode de distribution de JSON Schema.
- 差异解析器,将变更文件列表和已运行命令列表转换为 `RunSummary`Il y a une autre.
- `scope_check`Je suis en train de vous dire que je vais vous rendre visite.`(violations, in_scope, off_scope)`Il y a une autre.
- 两次演示运行: une fois de l'étendue, une fois de la propagation.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:契约、两次运行、每次运行的判定,以及保存的 `scope_report.json`Il y a une autre.

## 实际生产中的模式(Prouches de production dans la nature)

Un praticien de l'adoption de la norme  规格强化  规格强化  规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规格强化 规则强化 规则强化 规则 规则强化 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 规则 

**违规预算（Violation Budgets），而非非黑即白的失败。** `agent-guardrails`C'est le code Claude, le cursor, le windsurf, le codex, à travers le MCP, pour chaque tâche.`violationBudget`Les écarts budgétaires sont un signe de précaution: seuls les dépassements budgétaires refusent de s'accorder.`violationSeverity: "error" | "warning"`Utilisation: un budget raisonnable décide si l'équipe peut continuer à utiliser les changements de livraison de la carte ou finalement l'arrêter en raison de son insupportable.

**按路径类别设置不对称严重度（Severity Asymmetry）。**Pour le`docs/**`La rédaction est généralement`warn`; pour `scripts/**`- Je suis là.`migrations/**`- Je suis là.`config/prod/**`De l'extérieur de la scène`block`◊ Ce non-conformisme doit être écrit dans le contrat, et non dans la mise en œuvre, car il varie selon le projet, aussi avec les changements de tâche.

**文件预算之外，还要有时间与网络预算。** `time_budget_minutes`字段约束 réellement passé le temps; après le temps passé, le temps de fonctionnement n'a pas été réapprouvé`network_egress`允许列表, empêcher les intelligents de référer des API externes à l'extérieur du champ de tâches.

**多契约合并语义（Multi-contract Merge Semantics）：最小权限。**Les règles de mise en œuvre des accords de catégorie et de mission sont les suivantes:`allowed_files`取**交集**(Les deux accords doivent permettre ce chemin),`forbidden_files`取**并集**(à condition que le produit soit utilisé à l'intérieur du produit),`time_budget_minutes`取最严格值(minimum value),`approvals_required`Je suis en train de vous dire:`network_egress`Pour`None`Indiquer un régime de restrictions,`[]`Je veux dire tout refuser,`[...]`Indiquer la liste de permis;`None` adopter les obligations de l'autre partie, deux listes de négociation, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement rejeter, totalement, totalement rejeter, totalement rejeter, totalement, et totalement rejeter, et totalement rejeter, et totalement rejeter, et totalement rejeter, et totalement, et totalement rejeter, et totalement, et totalement, et totalement, et totalement, et totalement, selon les autres, et totalement, et totalement, selon les autres, et totalement, selon les autres, et totalement, et totalement, et totalement, et totalement, et totalement, définiés, et totalement, et totalement, définiés, et totalement, et totalement, définiées.

## 实际应用(Utilisez-le)

Mode de production:

- **Claude Code 斜杠命令（Slash Commands）。** `/scope`命令写入契约,并将其固定为会话上下文──子智能体行动前读取契约──
- **GitHub PR。**Pour les utilisateurs, le protocole est utilisé comme un fichier JSON pour les contrôles de version intégrées.
- **LangGraph 中断（Interrupts）。**范围违规触发中断; traitement de la question artificielle, est étendre la portée de la convention, ou faire revenir le corps intelligent dans les limites.

契约跟随任务流转――任务关闭时,契约归档至 `outputs/scope/closed/`Il y a une autre.

## 交付成果(Envoyez-le)

`outputs/skill-scope-contract.md`Selon la description des tâches, la gamme de production est comprise, ainsi que le mode de distribution de l'identification des contrôles de fonctionnement de chaque élément intelligent dans le CI.

## 练习(Les exercices)

1. 添加 `network_egress`字段,列出允许访问的外部主机―― refuser de visiter le fonctionnement de l'autre hôte――
2. 扩展检查器:对 `docs/**`采用软失败, contre `scripts/**`采用硬失败──解释这种不对称的依据──
3. 让契约通过静态规则集((pas besoin de LLM) de `goal`字段推导 `allowed_files`Quels sont les problèmes qui se posent dans la première frontière ?
4. 添加 `time_budget_minutes`En fait, il a refusé de continuer.
5. Quand les deux sont utilisés simultanément, quel est le vrai terme de combinaison ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 范围契约（Scope Contract） | “任务简报” | 每任务 JSON，列出允许／禁止文件、验收条件与回滚方案 |
| 范围蔓延（Scope Creep） | “它还动了……” | 同一任务修改了契约范围外的文件 |
| 回滚计划（Rollback Plan） | “可以撤销” | 操作者中止工作时使用的一段操作手册 |
| 审批边界（Approval Boundary） | “需要签字同意” | 契约中明确列为需要人工批准的操作 |
| 差异检查（Diff Check） | “路径审计” | 将变更文件与契约的通配模式比较 |

## 延伸阅读(Profondir la lecture)

- [LangGraph 人工介入中断（Human-in-the-loop Interrupts）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/)
- [OpenAI Agents SDK 工具审批策略（Tool Approval Policies）](https://platform.openai.com/docs/guides/agents-sdk)
- [logi-cmd/agent-guardrails：合并关卡与范围验证（Merge Gates and Scope Validation）](https://github.com/logi-cmd/agent-guardrails)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- [Dev|Journal：通过智能体契约测试防止配置漂移（Preventing AI Agent Configuration Drift with Agent Contract Testing）](https://earezki.com/ai-news/2026-05-05-i-built-a-tiny-ci-tool-to-keep-ai-agent-configs-from-drifting-in-my-repo/) 无外部依赖的 `--strict` mode
- [智能体编程不是陷阱：生产日志（Agentic Coding Is Not a Trap）](https://dev.to/jtorchia/agentic-coding-is-not-a-trap-i-answered-the-viral-hn-post-with-my-own-production-logs-33d9) 规格强化实证: 52% → 21%
- [OpenCode 权限通配模式（Permission Globs）](https://opencode.ai/docs/agents/) 按权限细分范围
- [Knostic：AI 编程智能体安全：威胁模型与保护策略（AI Coding Agent Security: Threat Models and Protection Strategies）](https://www.knostic.ai/blog/ai-coding-agent-security) inclure le principe de la limite minimale de pouvoir
- [Augment Code：AI 规格模板（AI Spec Template）](https://www.augmentcode.com/guides/ai-spec-template) 三级边界系统: devoir/ demander/ interdire
- 阶段 14 · 27   Proposition d'injection de la défense
- 阶段 14 · 33  本契约按任务具体化规则集
- 阶段 14 · 38  检查器上报结果的验证关卡
