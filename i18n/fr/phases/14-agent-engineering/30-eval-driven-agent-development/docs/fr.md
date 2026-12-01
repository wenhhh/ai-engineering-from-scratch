# 评估驱动的智能体开发 (développement par un agent égal)

>                                                                                                                                                                                                                                                               

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段全部内容。
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- 列出三个评估层:静态基准、自定义离线、在线生产,以及各自的用途──
- 解释评估器优化器的紧密循环──
- 描述 2026 best practice: évaluer et mettre ensemble le code, fonctionner au sein de l'IC, pour les relations publiques
- La phase 14 est liée à l'évaluation des cas de chaque cours.

## 问题(Le problème)

智能体能通过演示,但会以演示无法预测的方式在生产中失败──基准回答是模型总体有能力吗,而不是智能体是否为我的产品交付正确补丁──答案是三个层次持续评估,并将每个护和学到的规则映射到评估用例──

## 概念(Le concept)

### 三个评估层 (trois niveaux d'évaluation)

1. **静态基准（Static benchmarks）**: code utilisant le SWE-bench Verified(第 19 课), webpage/桌面 utilisant le WebArena/OSWorld(第 20 课),通用能力使用 GAIA(第 19 课), tool usage adoption BFCL V4(第 06 课) ⋅用于跨模型比较和回归门禁──污染确存在:SWE-bench+ 发现 32.67% 解答泄漏──始终报告SWE-bench Verified 或经泄漏审计的数据(集如SWE-bench+) 分数

2. **自定义离线评估（Custom offline evals）**: pour les produits:
   - Le programme de formation en droit est une formation de formation professionnelle.
   - 基于执行:运行补丁,检查测试──
   - 基于轨迹:将动作序列与黄金轨迹比较;OSWorld-Human 显示顶尖智能体步骤数为黄金轨迹的1.42.7倍

3. **在线评估（Online evals）**: face à la production:
   - Je suis en train de vous dire que vous êtes un homme.
   - 护触发告警 (第 16、21 课) ⋅
   - 逐步成本与延迟跟踪 (à la suite de la rédaction de la section 23 du projet)

### 评估器优化器(Évaluateur-optimisateur,Anthropique)

 cycle étroit:

1. Les propositions sont soumises à la Commission.
2. 评估器判断── voir aussi
3. 改进, jusqu'à ce que l'évaluateur détermine le passage.

Il s'agit de la promotion de l'auto-amélioration (Self-Refine, 5e cours). Pour tout processus intelligent qui a besoin d'être assuré de fiabilité, il peut être intégré à l'extérieur dans le cycle des évaluateurs et des optimisateurs.

### 2026 年最佳实践(2026 meilleures pratiques)

- 评估与代码 sont mis ensemble.
- Chaque relation publique est en CI.
-  selon l'évaluation, le nombre de couplings, par exemple, ne peut être reversé à > 5%──
- Chaque traitement est présenté dans un cas d'évaluation.
- Chaque règle apprise, comme la règle de réflexion, est une erreur.

### 串联第 14 阶段(Trouver la phase 14 ensemble)

La plupart des cours de la 14e phase génèrent des exemples d'évaluation, dont le contenu le plus typique est le suivant:

| 课程 | 生成的评估用例 |
|--------|------------------------|
| 01 智能体循环（Agent Loop） | 预算耗尽、无限循环守卫 |
| 02 ReWOO | 工具失败时规划器正确重规划 |
| 03 Reflexion | 重试时应用学到的反思 |
| 05 Self-Refine/CRITIC | 裁判判定改进后的输出通过 |
| 06 工具使用（Tool Use） | 参数强制转换有效，未知工具被拒绝 |
| 07-10 记忆（Memory） | 检索引用匹配来源，过期事实失效 |
| 12 工作流模式（Workflow Patterns） | 每种模式产生正确输出 |
| 13 LangGraph | 恢复准确重现状态 |
| 14 AutoGen 参与者（Actors） | 死信队列捕获崩溃处理器 |
| 16 OpenAI Agents SDK | 护栏针对正确输入触发拦截 |
| 17 Claude Agent SDK | 子智能体结果返回编排器 |
| 19-20 基准（Benchmarks） | SWE-bench Verified 分数、WebArena 成功率、OSWorld 效率 |
| 21 计算机使用（Computer Use） | 逐步骤安全捕获注入 DOM |
| 23 OTel | 跨度发出必需属性 |
| 26 失效模式（Failure Modes） | 检测器标注已知失败 |
| 27 提示词注入（Prompt Injection） | PVE 拒绝被投毒的检索内容 |
| 28 编排（Orchestration） | 监督者路由到正确专家 |
| 29 运行时形态（Runtime Shapes） | 死信队列处理 N% 的失败 |

Si chaque ligne de l'évaluation comporte un cas, vous avez couvert la partie centrale de la phase 14.

### 评估驱动开发的失效点(Lorsque le développement axé sur l'évaluation échoue)

- **没有基线（No baseline）。** sans évaluation du dernier état normal connu difficile à comprendre, 
- **LLM 裁判缺乏事实依据（LLM-judge without grounding）。**裁判也会幻觉──采用CRITIC 模式 (第 05 课), utiliser des outils externes pour rendre des jugements en fonction de la base.
- **对评估过拟合（Over-fitting to evals）。**), les besoins en matière d'utilisation de la production en rotation, en vue d'évaluer l'optimisation des déviations de la production en usage.
- **不稳定评估（Flaky evals）。**Les cas d'utilisation non déterminés produisant des erreurs doivent être fixés avec les graines, le stockage et le stockage.

```figure
ae-eval-three-layers
```

## 动手实现(Cachez-le)

`code/main.py`Il est utilisé le cadre d'évaluation de l'exécution de la norme:

- 带类别(marque de référence、custom、online) de l'utilisation
- Je suis un homme intelligent.
- 评估器优化器循环: proposition, jugement, amélioration jusqu'à ce que le nombre maximal de tours soit atteint.
- CI 门禁: taux de passage total, ainsi que le retour par rapport à la ligne de base

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: cas par cas de passage ou de défaite, signe de retour, décision de mise en œuvre de la loi.

## 实际应用(Utilisez-le)

- L'évaluation des exemples utilisés dans le même entrepôt de code intelligent.
- Chaque relation est passée par CI.
- Retour à la construction.
- ∞ Continuous suivi de la part des autorités
- Chaque échec de production sera associé à un nouveau cas d'utilisation.

## 交付成果(Envoyez-le)

`outputs/skill-eval-suite.md`Pour la construction de produits intelligents, trois niveaux d'évaluation sont prévus, comprenant l'interdiction et le suivi de retour des données.

## 练习(Les exercices)

1. 選一次生产失败,编寫可复现的评估用例──智能体现在能通过吗?
2. Pour son domaine de construction, il comprend des faits, des phénomènes, des domaines de trois dimensions, des normes de la LLM, des juges, des juges et des juristes.
3. Pour évaluer le matériel de construction, le retour >=5%  lorsque la construction échoue.
4. Indicateur d'efficacité du chemin: Combien de pas ont été nécessaires pour le corps intelligent par rapport au chemin de l'or ?
5. Le programme de formation est basé sur la formation professionnelle et la formation professionnelle.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 静态基准（Static benchmark） | “现成评估” | SWE-bench、GAIA、AgentBench、WebArena、OSWorld |
| 自定义离线评估（Custom offline eval） | “领域评估” | 针对产品形态使用 LLM 裁判、执行或轨迹评估 |
| 在线评估（Online eval） | “生产评估” | 会话回放、护栏告警、成本和延迟跟踪 |
| 评估器优化器（Evaluator-optimizer） | “提议—判断—改进” | 迭代直到裁判判定通过 |
| CI 门禁（CI gate） | “合并阻断器” | 评估回归时使构建失败 |
| 基线（Baseline） | “最后已知正常状态” | 用于检测回归的参考分数 |
| 轨迹效率（Trajectory efficiency） | “相对黄金轨迹的步骤数” | 智能体步骤数除以人类专家最少步骤数 |

## 延伸阅读(Profondir la lecture)

- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents):D'un simple début, avec évaluation de l'optimisation
- [OpenAI，SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): base de données
- [Berkeley 函数调用排行榜（Function Calling Leaderboard）](https://gorilla.cs.berkeley.edu/leaderboard.html): tool utiliz基准
- [Langfuse 文档](https://langfuse.com/): évaluer et mettre en œuvre
