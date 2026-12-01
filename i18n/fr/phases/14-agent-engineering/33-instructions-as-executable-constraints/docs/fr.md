# Pour les commandes intelligentes, les commandes sont des commandes exécutables.

> Il est écrit que les règles sont des règles qui peuvent être vérifiées par les examinateurs.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台）
**Time:** 约 50 分钟

## Objectifs d'apprentissage)

- 区分路由文字与操作规则──
- Les règles de démarrage, les interdictions, les définitions, les limites de traitement et d'approbation des machines peuvent être vérifiées.
- 实现规则检查器, selon les règles集为运行评分──
- Pour que les règles soient plus faciles à comparer, la révision peut voir les changements.

## 问题(Le problème)

典型 `AGENTS.md`像入职文档,要求智能体小心充分测试不确定就问──三天后, la modification de la livraison de l'intelligence n'a pas de test, écrit dans le répertoire interdit, ne s'est jamais posée de questions, car elle ne sait pas où se trouve la frontière──

Les instructions spécifiques sont opérationnelles, mais seulement désirées.

## 概念(Le concept)

Les règles doivent être mises en place.`docs/agent-rules.md`, avec un système de contrôle et de contrôle.

```mermaid
flowchart LR
  Router[AGENTS.md] --> Rules[docs/agent-rules.md]
  Rules --> Checker[rule_checker.py]
  Checker --> Report[rule_report.json]
  Report --> Reviewer[审查者]
```

### 覆盖多数规则的五类 (cinq catégories qui couvrent la plupart des règles)

| 类别 | 规则回答的问题 | 示例 |
|----------|---------------------------|---------|
| 启动（Startup） | 工作开始前必须满足什么？ | “状态文件存在且未过期” |
| 禁止（Forbidden） | 什么绝不能发生？ | “不要修改 `scripts/release.sh`” |
| 完成定义（Definition of done） | 什么证明任务完成？ | “pytest 以 0 退出且验收项通过” |
| 不确定性（Uncertainty） | 智能体不确定时怎么办？ | “创建问题笔记，而非猜测” |
| 审批（Approval） | 什么需要人工批准？ | “任何新依赖、任何生产写入” |

Il est impossible de classer l'une des cinq catégories de règles, généralement divisée en deux articles.

### Les règles sont lisibles par machine)

Chaque règle a une courte identification.`check`字段,后者指向 `rule_checker.py`Le nombre de contrôles est augmenté.

### 规则便于差异比较(Les règles sont différentes)

Les règles sont conservées dans un seul document de mise en évidence, chaque article a un titre. Les nouvelles règles sont conservées dans les catégories de référence.

### 规则与框架护(Rules par rapport aux barreaux de cadre)

Les règles de mise en œuvre du code de conduite sont les deux éléments nécessaires: la mise en œuvre du code de conduite en cours de saisie des infractions, la mise en œuvre de règles de conduite en cours de vérification de la conformité.

### 渐进披露:地图,不是百科全书(Déclaration progressive: une carte, pas une encyclopédie)

`AGENTS.md`Il y a des années, les documents ont été supprimés sans qu'aucun accident ne soit possible.

La solution n'est pas simplement de raccourcir le fichier, mais de le partager.

```
AGENTS.md                  # 路由入口，少于 50 行：仓库是什么、去哪里看、五条硬规则
docs/
  agent-rules.md           # 完整规则集（本课）
  architecture.md          # 任务涉及模块边界时加载
  testing.md               # 任务编写或运行测试时加载
  deploy.md                # 仅发布工作加载，受审批规则限制
feature_list.json          # 待办清单（阶段 14 · 36）
```

| 层级 | 所在位置 | 何时读取 | 大小预算 |
|------|----------|-----------|-------------|
| 路由器（Router） | `AGENTS.md` | 每个会话，始终 | 约 50 行以内 |
| 规则（Rules） | `docs/agent-rules.md` | 每个会话启动时 | 每类一屏 |
| 主题文档（Topic docs） | `docs/<topic>.md` | 仅任务涉及该主题时 | 按需深入 |

两种测试确保分层名副其实――可达性测试: le plus de deux sauts du routeur doivent être en mesure d'atteindre des règles, de sorte que le routeur doit être lié par voie à chaque document de sujet, et non par une description en écrit―― la nouveauté test: le routeur doit être assez court, faire en sorte que chaque PR soit revu par l'examinateur; c'est la seule façon de prévenir sa faillite.

```figure
wb-rule-checkoff
```

## 动手实现(Cachez-le)

`code/main.py`提供:

- Les règles de chargement sont classées en données.`agent-rules.md`Le résolveur.
- `rule_checker.py`式检查函数, chaque `check`- Je suis un homme.
- Il est donc nécessaire de mettre en œuvre des mesures de contrôle et de contrôle des actions de démonstration contre les deux règles, ainsi que de les capturer.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: résoudre le code de suivi, suivre le code de suivi, réussir ou échouer, ainsi que maintenir le code de suivi`rule_report.json`Il y a une autre.

## "Proposition de production dans la nature"

Les trois modes de décision réglementation peuvent maintenir une saison, une semaine de corruption.

**编写时标注严重性。**Chaque article est une règle.`severity`- Le numéro de la liste:`block`- Je suis là.`warn`Ou `info` Inspecteur rapporte, en cours de fonctionnement seulement `block`时拒绝──多数团队早期夸大严重性,截止日期压力下又静默削弱;编写时标注迫使事先校准──配合验证门禁(第 14 阶段 · 38),对任何`block`规则的覆盖都签名写入 `overrides.jsonl`Le projet de loi de la République de Suisse

**以规则过期强制审查。**Chaque article est une règle.`expires_at`日期,默认编写后 90 天──未过期规则连续 60 天零违规时,检查器发出警告; 下季度审查要说明保留理由,要降为`info`Les données de l'examen du code de production d'IA de Cloudflare (en anglais: Cloudflare 生产 AI Code Review) datées de 2026 à 30 avril, ont montré que le nombre de règles de péremption apparente était resté à 30 articles dans chaque entrepôt; aucun mécanisme de péremption n'avait atteint 80 articles, et la plupart n'a jamais été mis en œuvre.

**Markdown 为源，JSON 为缓存。** `agent-rules.md`est la rédaction de documents;`agent-rules.lock.json`Le dépistage de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution`package.json`- Je suis là .`package-lock.json`- Je suis là.`Cargo.toml`- Je suis là .`Cargo.lock`C'est comme ça.

## 实际应用(Utilisez-le)

Produit:

- Claude Code、Code、Cursor en cours de lecture lors du démarrage de la conversation, refus de l'action lors du référencement des règles― le contrôleur est réutilisé dans le CI, pour capturer le silence et le déplacement―
- OpenAI Agents SDK 护将相同检查注册为输入和输出护──Markdown 提供文档层的支能力,SDK 提供运行时层的支能力(Place de travail) ──
- LangGraph 中断在执行中的节点违反规则时触发──中断处理器读取规则、询问人类,再恢复──

Le code peut être porté entre les trois, car il est simplement un code de marquage avec un nom de fonction.

## 交付成果(Envoyez-le)

`outputs/skill-rule-set-builder.md`interview Le responsable du projet, va regrouper les instructions existantes en cinq catégories,输出版本化 `agent-rules.md`和检查器──

## 练习(Les exercices)

1. Les produits ont vraiment besoin d'augmenter la sixième classe, pourquoi ne pas être classés dans l'une des cinq catégories ?
2. 扩展检查器, faire des règles à porter gravité`block`- Je suis là.`warn`- Je suis là.`info`), rapport selon le rapport général.
3. Le dernier système intelligent fonctionne en violation des règles de gravité de la construction.
4. Chaque article de la Règlement augmente 过期 字段──90 天 没有检查失败后, la Règlement entre en examen──
5. Trouver une vraie`AGENTS.md`Combien de choses peuvent être faites, combien de choses sont des désirs ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 操作规则（Operational rule） | “真实指令” | 工作台运行时可检查的规则 |
| 愿望规则（Aspirational rule） | “小心” | 没有检查的规则，应删除或升级 |
| 完成定义（Definition of done） | “验收” | 有文件依据、客观的任务完成证明 |
| 阻断级别（Block severity） | “硬规则” | 违规时停止运行，只有运维人员才能批准例外放行 |
| 规则过期（Rule expiry） | “清扫过时规则” | N 天无失败的规则进入退役评审 |

## 延伸阅读(Profondir la lecture)

- [OpenAI Agents SDK 护栏（Guardrails）](https://openai.github.io/openai-agents-python/guardrails/)
- [LangGraph 中断（Interrupts）](https://langchain-ai.github.io/langgraph/how-tos/human_in_the_loop/breakpoints/)
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)
- [Rick Hightower，Agent RuleZ：确定性策略引擎（A Deterministic Policy Engine）](https://medium.com/@richardhightower/agent-rulez-a-deterministic-policy-engine-for-ai-coding-agents-9489e0561edf): production de bloc/avertissement/info 严重性
- [Cloudflare《大规模编排 AI 代码审查》（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/)133, 000 fois de révision, de réglementation et d'expérience
- [microservices.io《GenAI 开发平台，第 1 部分：护栏》（GenAI development platform — part 1: guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html)Règlement: défense de la coopération entre les autorités et les autorités
- [类型检查的合规：确定性护栏（Type-Checked Compliance: Deterministic Guardrails，arXiv 2604.01483）](https://arxiv.org/pdf/2604.01483)Leur niveau 4 est le plus haut de la limite de l'examen.
- [logi-cmd/agent-guardrails](https://github.com/logi-cmd/agent-guardrails): Conclusion: mise en œuvre, y compris la portée, les évolutions des tests, les violations du budget
- Section 14 阶段 · 32: Le minimum de travail de l'ensemble des règles
- Section 14 阶段 · 38: Règles de consommation rapport de vérification
- Article 14 阶段 · 39: Pour les règles suivantes de l'évaluation de l'examen intelligent
