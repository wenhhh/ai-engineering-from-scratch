# 运行时反循环(Runtime Feedback Loops)

> Il est possible de faire des suppositions. Les opérateurs vont standardiser les sorties, les erreurs, les retards et les saisis de temps pour les enregistrements structurés. Ainsi, le corps intelligent répond au fait et non à la prédiction de soi.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32（最小工作台），阶段 14 · 35（初始化脚本）
**Time:** 约 50 分钟

## Objectifs d'apprentissage)

- 区分运行时反与可观测性遥测──
- 构建封装 shell 命令并持久化结构化记录的反运行器──
- 确定性地截断大型输出, de sorte que le cycle reste dans le budget de l'économie.
- 缺少反时拒绝推进循环──

## 问题(Le problème)

智能体说现在运行测试,下一条消息说全部测试通过──实际上没有运行任何测试──它可能想象出,也可能运行命令但没有读取结果,或读取后截断失败行──

Réponse: Le système de gestion de données de l'équipement de gestion de données de l'équipement de gestion de données de l'équipement de gestion de données de l'équipement de gestion de données de l'équipement de gestion de données de l'équipement de gestion de données de l'équipement de gestion de données de l'équipement de gestion de données de l'équipement de gestion de l'équipement de gestion de données de l'équipement de gestion de données de l'équipement de gestion de l'équipement de gestion de données de l'équipement de gestion de l'équipement de gestion de données de l'équipement de gestion de l'équipement de gestion de données de l'équipement de gestion de l'équipement de gestion de l'équipement de gestion de données de l'équipement de gestion de l'équipement de gestion de l'équipement de gestion de l'équipement de gestion de l'équipement de gestion de l'équipement de gestion de l'équipement de gestion de l'équipement de gestion de l'équipement de gestion de l'équipement de l'équipement de gestion de l'équipement de gestion de l'équipement de l'équipement de gestion de l'équipement de l'équipement de gestion de l'équipement de la gestion de l'équipement de la gestion de l'équipement de la gestion de l'équipement.

## 概念(Le concept)

```mermaid
flowchart LR
  Agent[智能体循环] --> Runner[run_with_feedback.py]
  Runner --> Shell[subprocess]
  Shell --> Capture[stdout / stderr / exit / duration]
  Capture --> Record[feedback_record.jsonl]
  Record --> Agent
  Record --> Gate[验证关卡]
```

### 反记录包含什么(Ce qui est dans un enregistrement de rétroaction)

| 字段 | 重要性 |
|-------|----------------|
| `command` | 确切的参数数组，避免 shell 展开带来的意外 |
| `stdout_tail` | 最后 N 行，确定性截断 |
| `stderr_tail` | 最后 N 行，与标准输出分开 |
| `exit_code` | 明确的成功信号 |
| `duration_ms` | 暴露缓慢探测与失控进程 |
| `started_at` | 用于回放的时间戳 |
| `agent_note` | 智能体记录预期结果的一行备注 |

### La tranchée est déterministe.

50 MB de journaux permettent à la circulation de fonctionner normalement.`...truncated N lines...`标记省略部分, assurez-vous que le même sort produit toujours le même enregistrement.

### Réponse contre télémétrie)

遥测(Telemetry,阶段 14 · 23,OTel GenAI 约定) face à travers le temps d'examen de la situation de la mise en œuvre de l'exploitant de l'homme de l'emploi.

### 缺少反时拒绝推进(Réjecte d'avancer sans retour d'information)

Si le transporteur est en état de capture avant de sortir, enregistrement de transport`exit_code: null`et `error: <reason>` Retour en état de sortie`null`Le cycle de l'intelligence doit refuser de déclarer le succès.

```figure
wb-feedback-loop
```

## 动手实现(Cachez-le)

`code/main.py`实现:

- `run_with_feedback(command, agent_note)`,封装 `subprocess.run`, capture de la norme de sortie/standard de erreur/de sortie/dépenses de temps, détermination de la coupe, re-ajouter à`feedback_record.jsonl`Il y a une autre.
- JSONL 流式加载为Python 列表的小型加载器.
- 运行三条命令(成功、失败、缓慢)并印印各命令最后条记录的演示──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: vers `feedback_record.jsonl`追加三条反记录,并直接打印各命令的最后条记录――多次重跑时查看文件尾部,可观察循环记录的累积――

## 实际生产中的模式(Prouches de production dans la nature)

Les trois modes peuvent renforcer le opérateur, ce qui le rend capable de livrer.

**写入时脱敏（Redaction），而非读取时。**Tout enregistrement concernant la sortie standard ou l'erreur standard est susceptible de se divulguer.`^Bearer `- Je suis là.`password=`- Je suis là.`api[_-]?key=`- Je suis là.`AKIA[0-9A-Z]{16}`Je suis désolé.`xox[baprs]-`(Slack)                                                                                                                                                                                                                                                                                                                                                       

**使用轮转策略（Rotation Policy），不要只用单一文件。**Il va`feedback_record.jsonl`limitée pour chaque fichier 1 MB;`.1`- Je suis là.`.2`, abandonné`.5` Le cycle de l'intelligence ne reçoit que les fichiers actuels, le coût de fonctionnement est donc limité.

**用父命令 ID 连接重试链（Retry Chains）。**Chaque jour, on est en train de faire des enregistrements.`command_id`; Reessayer de porter le signe de la tentative`parent_command_id` Les tests de contrôle sont effectués à la suite d'une enquête de contrôle de la part de l'examinateur.

## 实际应用(Utilisez-le)

Mode de production:

- **Claude Code Bash 工具。**L'outil a capturé les standards de sortie, standard d'erreur, de retrait de code et de temps de consommation.
- **LangGraph 节点（Nodes）。**Utilisez le transporteur pour emballer n'importe quel point de coque, et laissez le registre rester en place.
- **CI 日志。**Pour le référencement de JSONL dans le stockage de produits CI, le réviseur n'a pas besoin de recourir à des commandes.

Le transporteur est un petit enclos, mais comme il possède un format de dossier, il peut continuer à être utilisé après chaque déménagement.

## 交付成果(Envoyez-le)

`outputs/skill-feedback-runner.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `run_with_feedback.py`, la configuration appropriée de budget de coupe, de JSONL écriteur de la base de travail connectée, ainsi que de chargeur de lecture par tour de l'organisme intelligent.

## 练习(Les exercices)

1. Pour chaque enregistrement ajouté`cwd`字段,区分在不同目录运行的同一命令──
2. 添加 `redaction`步骤, déplacement`^Bearer `Ou `password=`Le test de l'écriture est effectué par un test de l'écriture.
3.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `.1`- Je suis là.`.2`文件,将 `feedback_record.jsonl`总大小限制为 1 MB.
4. 添加 `parent_command_id`, faire réessayer la chaîne visible: quel ordre a généré la prochaine commande consomme l'entrée.
5. Pour mettre JSONL 传入小型终端用户界面 (TUI), les résultats de retrait non-zero récents sont mis en évidence.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 反馈记录（Feedback Record） | “运行日志” | 包含命令、输出、退出码、耗时的结构化 JSONL 条目 |
| 尾部截断（Tail Truncation） | “裁剪日志” | 确定性地捕获头尾，让记录适配词元预算 |
| 空值即拒绝（Refuse-on-null） | “缺数据就阻止” | `exit_code` 为 null 时循环不得推进 |
| 智能体备注（Agent Note） | “预期标签” | 智能体读取结果前写下的一行预测 |
| 遥测分离（Telemetry Split） | “两个日志文件” | 反馈供下一轮使用，遥测供操作者使用 |

## 延伸阅读(Profondir la lecture)

- [OpenTelemetry GenAI 语义约定（Semantic Conventions）](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Guardrails AI x MLflow：确定性安全、个人身份信息与质量验证器（Deterministic Safety, PII, Quality Validators）](https://guardrailsai.com/blog/guardrails-mlflow) Le mode de détachement en tant que test de retour
- [Aport.io：2026 年最佳 AI 智能体护栏，行动前授权比较（Best AI Agent Guardrails 2026: Pre-Action Authorization Compared）](https://aport.io/blog/best-ai-agent-guardrails-2026-pre-action-authorization-compared/) 工具调用前后捕获
- [Andrii Furmanets：2026 年 AI 智能体，工具、记忆、评估与护栏的实用架构（AI Agents in 2026: Practical Architecture for Tools, Memory, Evals, Guardrails）](https://andriifurmanets.com/blogs/ai-agents-2026-practical-architecture-tools-memory-evals-guardrails) capacité de contrôle
- 阶段 14 · 23  遥测侧的 OTel GenAI 约定
- 阶段 14 · 24  智能体可观测性平台(Langfuse、Phoenix、Opik)
- 阶段 14 · 33                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
- 阶段 14 · 38  读取 JSONL 的验证关卡
