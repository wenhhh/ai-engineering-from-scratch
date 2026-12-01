# 验证关卡(Porte de vérification)

> 智能体无权自行把工作标记为完成――验证关卡读取范围契约、反日志、规则报告与差异, répond seulement à une question: cette tâche a-t-elle vraiment été accomplie?

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 33（规则），阶段 14 · 36（范围），阶段 14 · 37（反馈）
**Time:** 约 55 分钟

## Objectifs d'apprentissage)

- La fonction de détermination des produits de travail est définie comme la fonction de détermination des produits de travail.
- Les règles de rapport, les rapports de portée, les antécédents et les différences sont combinés en un seul et même résumé.
- 输出审查智能体与CI 城市能读取的`verification_report.json`Il y a une autre.
- Il n'y a pas d'exception à refuser de poursuivre une tâche en cas de défaillance de tout obstacle.

## 问题(Le problème)

Le succès est trop facile à déclarer. Il existe principalement trois types d'échecs:

- Le modèle a lu ses différences, il décide qu'il est vrai.
- 测试通过了──说得肯定,但没有测试确实运行的记录──
-  satisfaire les exigences de l'acceptation.                                                                                                                                                                                                                                                        

工作台的解决方案是一个统一验证关卡:读取智能体已产生的材料,做出判断,关卡是确定性的,纳入版本控制,纳入CI,智能体无法收购它,

## 概念(Le concept)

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

### 关卡检查什么(Qu'est-ce que la porte vérifie)

| 检查 | 来源产物 | 严重度 |
|-------|-----------------|----------|
| 所有验收命令均已运行 | `feedback_record.jsonl` | block |
| 所有验收命令退出码均为零 | `feedback_record.jsonl` | block |
| 范围检查没有禁止写入 | `scope_report.json` | block |
| 范围检查没有范围外写入 | `scope_report.json` | block 或 warn |
| 所有阻断级规则均通过 | `rule_report.json` | block |
| 反馈中没有 `null` 退出码 | `feedback_record.jsonl` | block |
| 变更文件匹配 `scope.allowed_files` | 两者 | warn |

`warn`发现为判定添注释;`block`détecter l'apparition `passed: true`Il y a une autre.

### 确定性,而非概率性(déterministique, pas probabiliste)

Comme un groupe de produits, chaque fois, il doit être déterminé de la même manière.

### Un rapport, un chemin)

Chaque mission est terminée, une carte sort.`verification_report.json`, écrire`outputs/verification/<task_id>.json` Les différents modes de consommation sont les mêmes.

### 拒绝,不设例外 (Réjection sans exception)

Les capacités de l'intelligence ne peuvent pas couvrir les obstacles à la découverte.`override_reason`et `overridden_by`L'exception est une modification de la signature, pas une décision de l'intelligence.

```figure
wb-gate-sequence
```

## 动手实现(Cachez-le)

`code/main.py`实现:

- Chaque chargeur de produits d'importation, tout en utilisant les données locales, permettez à ce cours de se comporter.
- `verify(task_id, artifacts) -> VerdictReport`純函数──
- 显示逐项检查结果及最终通过/失败的打印机──
- 包含三个任务场景的演示:全部通过、范围蔓延、缺少验收──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: trois rapports de détermination, chacun présents à côté du script.

## 实际生产中的模式(Prouches de production dans la nature)

五种模式把关卡从另一个静态检查任务升级为最终决策点──

**纵深防御（Defense-in-depth），而非单一关卡。**提交前子 → CI 状态检查 → 工具调用前授权子 → 合并前关卡──每层都是确定性的,一层漏掉的失败由下层捕获──microservices.io 的 2026 年 3 月手明确指出:提交前子不可绕过,因为与模型侧技能不同,它不依赖智能体遵守指令──验证关卡位于 CI/合并前层──

**确定性检查负责防御，模型裁判只处理细微判断。**La norme hybride de l'Anthropic de 2026 est la norme hybride de l'Anthropic de 2026 à 2026 et de la norme hybride de 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 2026 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 20 à 30 à 30 à 30 à 20 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à 30 à

**签署的例外放行日志（Signed Override Log），而非 Slack 讨论串。**Chaque fois que je suis là`outputs/verification/overrides.jsonl`写入一行,包含时间、发现代码、原因、签署用户、当前 HEAD 提交──运行时拒绝缺少签名的放行;审计轨迹由 git 跟踪──

**把覆盖率下限（Coverage Floor）作为一等检查。** `coverage_report.json`Pour`coverage_floor`检查提供输入,默认下限为80%──实测覆盖率低于下限,或比上次合并的下限下降超过1百分点时,关卡失败──没有此检查,智能体会删失测试,而验证报告仍然全绿──

**`--strict` 模式把警告升级为阻止。**Pour les enquêtes de relations publiques ou de suivi des accidents liés à la publication de frais de transport,`--strict`La mise en place de cette mise en œuvre est un processus de gestion strictement systématique.

## 实际应用(Utilisez-le)

Mode de production:

- **CI 步骤。** `verify_agent`任务对智能体的最终产品运行关卡. 没有`passed: true`Il refuse de s'en aller.
- **交接前钩子（Pre-handoff Hook）。**智能体运行时在生成交接文档前调用关卡──没有通过判定,就没有交接──
- **人工排查（Manual Triage）。**Lorsque l'intelligence affirme le succès et que l'homme artificiel a des doutes, l'opérateur lit le rapport.

关卡是工作台流程的最终决策点──其余工作台支能力──

## 交付成果(Envoyez-le)

`outputs/skill-verification-gate.md`Les commandes de réception fournissent des informations, les règles de blocage, les limites de tolérance de la rédaction, ainsi que la manière de stocker les exceptions et de les mettre en œuvre.

## 练习(Les exercices)

1. 添加 `coverage_floor`检查: l'ordre de test doit produire au moins 80% de rapports de couverture.
2. 支持 `--strict`模式, sera chaque `warn`升为 `block` enregistrer dans quelles circonstances devrait être accepté l'utilisation de la méthode stricte.
3. 让关卡除 JSON 外还输出 Markdown 摘要──说明哪些字段应进入摘要及其依据──
4. 添加 `time_since_last_human_touch`检查: Any document edited in 60 seconds after artificial press key, exemption de champ d'application
5. Combien de problèmes sont réels, combien de bruit?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 验证关卡（Verification Gate） | “阻止事情继续的检查” | 针对工作台产物的确定性函数，输出通过／失败判定 |
| 阻断级严重度（Block Severity） | “硬失败” | 阻止 `passed: true`，且需签署例外放行的发现 |
| 例外放行日志（Override Log） | “为什么让它通过” | 含原因与用户 ID 的签署条目，由审查进行审计 |
| 验收命令（Acceptance Command） | “证据” | 零退出状态定义 `done` 的 shell 命令 |
| 单一报告路径（One Report Path） | “事实来源” | `outputs/verification/<task_id>.json`，CI 与人工共同消费 |

## 延伸阅读(Profondir la lecture)

- [Anthropic：长时间应用开发的执行框架设计（Harness Design for Long-running Application Development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- [OpenAI Agents SDK 护栏（Guardrails）](https://openai.github.io/openai-agents-python/guardrails/)
- [microservices.io：GenAI 开发平台护栏（GenAI Dev Platform: Guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- [ICMD：2026 年智能体 AI 运维手册（The 2026 Playbook for Agentic AI Ops）](https://icmd.app/article/the-2026-playbook-for-agentic-ai-ops-guardrails-costs-and-reliability-at-scale-1776661990431) 审批关卡阶梯:草稿 → 审批 → 值内自动执行
- [类型检查合规：确定性护栏（Type-Checked Compliance: Deterministic Guardrails，arXiv 2604.01483）](https://arxiv.org/pdf/2604.01483) Lean 4  comme limite de définition
- [logi-cmd/agent-guardrails：合并关卡规格（Merge Gate Spec）](https://github.com/logi-cmd/agent-guardrails) 范围与变异测试关卡
- [Guardrails AI x MLflow](https://guardrailsai.com/blog/guardrails-mlflow) 确定性验证器 en tant qu'évaluateur de l'IC
- 阶段 14 · 27  提示注入防御(关卡的对抗防御搭档)
- 阶段 14 · 36  Le cadre de l'exécution du contrat
- 阶段 14 · 37  Le taux d'intérêt de l'équipe
- 阶段 14 · 39  关卡交接给的审查智能体
