# 审查智能体:分离构建者与评分者(Reviewer Agent: Separé constructeur de Marker)

> Le réviseur est un deuxième cycle, qui utilise différents systèmes, propositions et objectifs différents, et accède à tout le contenu produit par le constructeur de manière à lire. La plupart de la fiabilité provient de la séparation entre le constructeur et le réviseur.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 38（验证关卡）
**Time:** 约 55 分钟

## Objectifs d'apprentissage)

- Expliquer pourquoi un seul être intelligent ne peut pas examiner son travail de manière fiable.
- construire consommation constructeur produits et exporter le rapport de contrôle structurel de contrôle du cycle de contrôle intelligent.
- Œuvres de rédaction pour des dimensions spécifiques, et non pour des critères d'examen de la réputation.
- La révision des données est une technique de révision des données.

## 问题(Le problème)

Vous faites que le cerveau réponde à une défaillance. Il édite quatre documents, effectue un test, puis rapporte son travail.`passed: true`Deux jours plus tard, tu découvres qu'elle n'a corrigé qu'une partie de la faille, et que ce n'est pas vraiment la partie qui a besoin d'être corrigée.

L'acceptation est une condition nécessaire, mais insuffisante. L'examinateur pose la question: est-ce que la question est correcte?

## 概念(Le concept)

```mermaid
flowchart LR
  Builder[构建智能体] --> Artifacts[差异与状态与反馈与判定]
  Artifacts --> Reviewer[审查智能体]
  Reviewer --> Rubric[reviewer_checklist.md]
  Reviewer --> Report[review_report.json]
  Report --> Human[人工批准]
```

### 审查评分标准(Rubrique du réviseur)

5 dimensions, chaque dimension est de 0 à 2 minutes.

| 维度 | 问题 |
|-----------|----------|
| 问题匹配度（Problem Fit） | 变更是否解决了明确提出的任务，而非相近任务？ |
| 范围纪律（Scope Discipline） | 编辑是否限定在契约内，或者契约是否经过有意扩展？ |
| 假设（Assumptions） | 所有隐藏假设是否都记录在可审查的位置？ |
| 验证质量（Verification Quality） | 验收命令是否真的证明目标达成，还是只证明了较弱版本？ |
| 交接就绪度（Handoff Readiness） | 下一次会话能否从当前状态顺利接手？ |

总分 10 分──低于 7 分为软失败;低于 5 分,或任一维度为 0 分,均为硬失败──

### 审查者是独立角色,而非独立模型 (Le critique est un rôle distinct, pas un modèle distinct)

Le réviseur peut utiliser le même modèle que le constructeur.

### 审查者不能编辑差异 (le réviseur ne peut pas modifier le diff)

Les rédacteurs de l'étude ont été informés que les rédacteurs de l'étude ont été informés de la situation et de la situation de l'examen.

### 审查标准与验证关卡(Rubrique de l'examen contre porte de vérification)

关卡(阶段 14 · 38) Check determination Facts:验收是否运行、规则是否通过、范围是否守住──审查者作定性判断:工作是否正确、是否有文档、交接是否可用──两者都需要──

```figure
wb-builder-marker
```

## 动手实现(Cachez-le)

`code/main.py`实现:

- `ReviewerInputs`Les produits de l'industrie du transport sont classés en:
- Chaque dimension d'un évaluateur de fonctionnement.
- `review_report.json`写入器, contenant cinq éléments`pass`- Je suis là.`soft_fail`- Je suis là.`hard_fail`)。
- Deux exemples: changement de netteur, ainsi que changement de test correct, problème d'erreur.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: deux rapports d'examen de l'écriture sur le disque, ainsi que le tableau de bord de la taille du disque de contrôle.

## 实际生产中的模式(Prouches de production dans la nature)

实证:Cloudflare's 2026 Year April AI Code Review 系统, en 30 jours, a réalisé 131.246 fois de revues contre 5169 entrepôts de 48 095 requêtes de fusion.

Il existe quatre modes permettant de faire évoluer cette méthode.

**专业审查池（Specialist Pool），而非一个庞大审查者。**Une fois que la bibliothèque de code a une clé de sécurité, une clé de performance et une zone de archives, on se décompose en un rôle spécialisé plus petit. Le coordonnateur est responsable de la charge; le rôle spécialisé ne fonctionne pas pleinement.

**把偏差缓解（Bias Mitigation）作为设计要求，而非优化项。**Le juge de la LLM présente quatre types de préjugés stables: le juge de la GPT-4 à (A,B) et le juge de la séquence (B,A) à (B,A) à (GPT-4) à (A,B) à (B,A) à (GPT-4) à (B,B) à (B,B) à (B) à (B,B) à (B) à (B,B) à (B,B) à (B,B) à (B,B) à (B,B) à (B,B,B) à (B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,B,

**使用校准集（Calibration Set），而非凭感觉。** préparer 1020 已知正确判定历史任务──每次修改提示词都让审查员一遍遍──若与历史记录一致率低于80%,必须先修改标准,再交付审查员──每团队迟早都会重新发现这一点,不如从一开始就做──

**与关卡配合的混合规范（Hybrid Norm）。**验证关卡(阶段 14 · 38) 处理确定性检查(验收是否运行、测试是否通过、范围是否守住) 审查者处理语义检查(工作是否正确、假设是否记录、交接是否可用)  Anthropic's 2026 Year Guide 明确要求这种分工: don't let the reviewer do something关卡 has proven──

## 实际应用(Utilisez-le)

Mode de production:

- **Claude Code 子智能体（Subagents）。**Constructeur closes les tâches après la mise en œuvre du contrôle de l'organisme intelligent, et publiera le nombre de dimensions comme commentaires à la PR。
- **OpenAI Agents SDK 交接（Handoffs）。**Lorsque la tâche est terminée, le constructeur peut se rendre au réviseur.
- **双模型配对（Two-model Pairing）。**Les constructeurs utilisent des modèles plus rapides et plus petits, en mettant l'accent sur le jugement.

Lorsque l'homme ne peut pas examiner individuellement, le contrôleur est le deuxième œil de l'augmentation du travail.

## 交付成果(Envoyez-le)

`outputs/skill-reviewer-agent.md`Les projets de développement sont soumis à des critères d'examen spécialisés, de la révision des produits des constructeurs, ainsi que de l'intégration des cartes d'évaluation, permettant à l'examen de l'artisanat de commencer par des rapports écrits et non pas sur des pages vides.

## 练习(Les exercices)

1. Ajouter la sixième dimension liée à votre domaine de produits. Expliquez pourquoi les cinq dimensions existantes ne peuvent pas l'expliquer.
2. Utilisez deux types de références de références:
3. Pour chaque dimension ajoutée`confidence`字段── la confiance minimale en la qualité de la valeur inférieure à 0,6 时, refusé de livrer le rapport──
4. 构建校准集:10 个已知正确判定的历史任务尾记录――让审查员评估,找出与历史记录不一致的处处――
5. 添请求更多证据的交互: le réviseur peut, avant l'évaluation, exiger du constructeur qu'il effectue un test.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 审查评分标准（Reviewer Rubric） | “检查清单” | 五维 0–2 分评分，每个维度有书面问题 |
| 软失败（Soft Fail） | “需要修改” | 总分低于 7；构建者收到待处理发现 |
| 硬失败（Hard Fail） | “拒绝” | 总分低于 5 或任一维度为 0；中止并告知人工 |
| 角色分离（Role Separation） | “换提示词” | 同一模型可担任两个角色；关键在输入与立场 |
| 置信度下限（Confidence Floor） | “不交付低信号报告” | 标准判断不确定时拒绝输出判定 |

## 延伸阅读(Profondir la lecture)

- [OpenAI Agents SDK 交接（Handoffs）](https://openai.github.io/openai-agents-python/handoffs/)
- [Anthropic Claude Code 子智能体（Subagents）](https://code.claude.com/docs/en/sub-agents)
- [Cloudflare：规模化编排 AI 代码审查（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/) 七专业角色加协调员架构, 30 天运行 13.1万次
- [智能体作为裁判：用智能体评估智能体（Agent-as-a-Judge: Evaluating Agents with Agents，OpenReview / ICLR）](https://openreview.net/forum?id=DeVm3YUnpj) DevAI 基准,366 项分层解决方案要求
- [Adnan Masood：基于评分标准的评估与 LLM 裁判：方法、偏差与实证验证（Rubric-Based Evaluations and LLM-as-a-Judge: Methodologies, Biases, Empirical Validation）](https://medium.com/@adnanmasood/rubric-based-evals-llm-as-a-judge-methodologies-and-empirical-validation-in-domain-context-71936b989e80) Quatre méthodes de préférence et de réduction
- [MLflow：LLM 裁判评估（LLM-as-a-Judge Evaluation）](https://mlflow.org/llm-as-a-judge) Outils de production du constructeur/évaluateur
- [LangChain：用人工修正校准 LLM 裁判（How to Calibrate LLM-as-a-Judge with Human Corrections）](https://www.langchain.com/articles/llm-as-a-judge) 校准集工作流
- [Evidently AI：LLM 裁判完整指南（LLM-as-a-judge: A Complete Guide）](https://www.evidentlyai.com/llm-guide/llm-as-a-judge)
- [Arize：LLM 裁判入门与预置评估器（LLM as a Judge — Primer and Pre-Built Evaluators）](https://arize.com/llm-as-a-judge/)
- 阶段 14 · 05   自我改进(Self-Refine) avec CRITIC(单智能体自审基线)
- 阶段 14 · 30  评估驱动的智能体开发 (élaboration de l'équipe de formation)
- 阶段 14 · 38  审查者读取的验证关卡
- 阶段 14 · 40  审查报告进入的交接包
