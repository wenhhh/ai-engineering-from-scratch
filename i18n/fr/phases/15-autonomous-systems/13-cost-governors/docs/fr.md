# 动作预算、代上限与成本控制器(Budgets d'action, plafonds d'itération et gouvernorats des coûts)

> Un échangeur de données de type électronique utilise des compétences de suivi des commandes, diplôme de maîtrise en droit et de formation.$1,200 跳至 $4,800── ce n'est pas une erreur de fixation de prix, mais plutôt un système intelligent qui trouve un nouveau cycle et continue à dépenser de l'argent── Microsoft Agent Governance Toolkit (WEB`max_tokens`、 chaque tâche et le budget USD、 jour/mois limite limite 代 limite 分层模型路由、提示词缓存、上下文窗口化、昂贵动作上 HITL 检查点、超预算紧急停止。Anthropic Claude Code Agent SDK 以不同名称提供同类机制──财务速率限制(Financial speed limit),例如10分钟超过 >$50 即切断访问,比月度上更快捕获循环──

**Type:** Learn
**Languages:** Python（标准库，分层成本控制器模拟器）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 12（持久执行，Durable execution）
**Time:** ~60 分钟

## 问题(Le problème)

Les mauvais résultats des robots sont des mauvais retours, les mauvais résultats des robots sont des mauvais comptes. L'industrie a appelé ce défaut le refus de service de la carte de monnaie.

La solution n'est pas de définir une valeur numérique, mais de définir des limites à plusieurs niveaux sur différentes échelles et grilles de temps: chaque requête, chaque tâche, chaque heure, chaque jour, chaque mois. Un bon système de contrôle conçu, capable de détecter en quelques minutes un cycle de détérioration, en quelques heures de détecter des surcharges persistantes, en un jour de détecter les coûts liés à la publication d'une nouvelle version.

C'est un cours d'ingénierie: mathématiques simples, le groupe ne réussit pas à exécuter les règles.

## 概念(Le concept)

### 成本控制器(La pile de contrôle des coûts)

1. **每请求 `max_tokens`。**简单直接, empêcher la production de changements sans limite
2. **每任务词元预算。**L'ensemble de la course ne dépasse pas N, jusqu'à ce que la limite dure s'arrête.
3. **每任务美元预算。**Le même budget, mais avec la monnaie.`max_budget_usd`Il y a une autre.
4. **每工具调用上限。**La dernière fois`WebFetch`Je suis là.`shell_exec`Ça va.
5. **迭代上限（`max_turns`）。**limitation du cycle de l'intelligence, prévention du cycle de la pensée illimitée.
6. **每分钟 / 每小时 / 每日 / 每月上限。**Les fenêtres roulantes, à différentes échelles de temps, capture et fuite.
7. **财务速率限制。**Par exemple, 10 minutes de dépense dépassant 50 $, coupure de visite, capture de la circulation de l'argent.
8. **分层模型路由（Tiered model routing）。**默认小模型, seulement dans le classifier considère que les tâches nécessitent une mise à niveau du grand modèle.
9. **提示词缓存（Prompt caching）。**系统提示词和稳定上下文存储于服务商缓存,重发词元成本接近零──
10. **上下文窗口化（Context windowing）。**通过压缩/摘要将活跃上下文保持在值下, directement réduire le coût des mots:
11. **昂贵动作上的 HITL 检查点。**已知昂贵动作前,如长工具调用、大下载、高价模型升级, requérir l'homme
12. **预算超限紧急停止。**任一上限触发,会话停止;记录上限,并要求独立重新启动路径──

### Pourquoi la pile, pas une seule plaque)

单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月度上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 单一月上限 时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时

- **失控循环**(困在 5 秒重试中): par le taux de capture limité
- **缓慢泄漏**(Total de travail par tâche: ~ 2x): par capture par jour.
- **有问题的发布**(New Version using 5x 词元): From chaque semaine / 每月上限捕获──
- **合理激增**(true nécessité et non erreur):

### 运行框架预算接口(Une surface budgétaire de harness)

Claude Code Agent SDK Publique documentation fournie:

- `max_turns`Il y a une limite.
- `max_budget_usd`:$s,supra limite arrêt de réunion
- `allowed_tools`- Je suis là .`disallowed_tools`Les résultats de la recherche ont été obtenus par la Commission.
- 工具使用前的子, utilisé pour le calcul des coûts auto-définies

Ces restrictions devraient être mises en place avec les restrictions de la classe de l'apprentissage.`max_budget_usd``autoMode`L'analyse de la situation de l'entreprise est un processus de gestion de la situation de l'entreprise.

### 欧盟 AI 法案与 OWASP Agents Top 10

Les exigences de la Commission en matière de gestion des activités de l'Union européenne sont les suivantes:

### 已观察到的 $1,200 → $4 800 cas observés$1,200 → $4 800 cas)

Le coût de l'équipement augmenté est multiplié par quatre. L'outil permet de le faire en fonction de l'état de commande de chaque session. Il n'y a pas de limite de contrôle.

```figure
cost-governor-stack
```

## 实际应用(Utilisez-le)

`code/main.py`模拟有无分层成本控制器运行――智能体几轮后漂移到轮询循环;分层在速度窗口内捕获它,而单一级上限只需几天后触发――

## 交付成果(Envoyez-le)

`outputs/skill-agent-budget-audit.md`审计拟议部署的成本控制器, marque de défaillance de niveau

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Confirmer la limite de vitesse de la rotation de la trajectoire avant la limite de démarrage, la limite de vitesse de réarrêt, la mesure de la limite de capture avant la limite de démarrage

2. Pour le navigateur intelligent (n° 11) concevoir chaque outil à la limite.

3. Lire le kit d'outils de gouvernance des agents de Microsoft, listez chaque limite, cartez à un cycle de détérioration, fuites lentes, problèmes de publication, augmentation de l'un de ses éléments.

4. Pour une tâche réelle, le coût de la mise en œuvre est estimé, par exemple, pour le classement et le traitement préliminaires de 50 questions dans un entrepôt.`max_budget_usd`设为点估计的2x,并解释为什么采用2x──

5. Claude Code `max_budget_usd`按会话累计成本触发──设计外部补充速率限制: qu'est ce qui provoque le coup, comment le redémarrer ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 钱包拒绝服务（Denial of Wallet） | “失控账单” | 智能体循环产生花费，没有上限阻止 |
| max_tokens | “每请求上限” | 单次补全大小上限 |
| max_turns | “迭代上限” | 会话内智能体循环迭代上限 |
| max_budget_usd | “美元紧急停止开关” | 会话成本上限，超限中止 |
| 速率限制（Velocity limit） | “速率上限” | 短窗口花费限制，例如 $50 / 10 分钟 |
| 分层路由（Tiered routing） | “小模型优先” | 默认廉价模型，仅分类器认为需要时升级 |
| 提示词缓存（Prompt caching） | “缓存系统提示词” | 服务商缓存使重发词元成本接近零 |
| HITL 检查点（HITL checkpoint） | “人工批准门禁” | 昂贵动作前需人类点击 |

## 延伸阅读(Profondir la lecture)

- [Anthropic Claude Code Agent SDK：智能体循环与预算](https://code.claude.com/docs/en/agent-sdk/agent-loop)- Le numéro de la liste:`max_turns`- Je suis là.`max_budget_usd`、 outils permettant la liste。
- [Microsoft Agent Framework：人在回路与治理](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop): coûts contrôleur de contrôle
- [Anthropic：Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview)Le service commercial est contrôlé par les coûts.
- [Anthropic：提示词缓存（Claude API 文档）](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)Le mécanisme de stockage
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Le coût de la vie est de plus en plus élevé.
