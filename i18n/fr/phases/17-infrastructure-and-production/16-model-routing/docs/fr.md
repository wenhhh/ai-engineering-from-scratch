# 将模型路由用作降本基础能力 (Routeage du modèle comme un primitif de réduction des coûts)

> 动态代理会评估 chaque requête de type de tâche, de longueur de parole, de similarité et de confiance, enverra des requêtes simples à des modèles à faible coût, enverra des requêtes complexes à des modèles avant-coureurs. Ceci est également appelé modèle classé (model cascading)  Les cas de la production de la production des États-Unis, du Royaume-Uni et de l'UE montrent qu'il est possible de réduire les coûts de 2060% dans la même situation; pour les SaaS à fort flux, une amélioration de l'efficacité routière de 30% entraînera des économies de six chiffres par an.$20/M 降至约 $0,40/M (environ 1/50) ⋅ la baisse provient principalement de services plus performants ⋅ la phase 17 ⋅ 04 ⋅ 09), et non de matériel ⋅ la baisse des prix peut être transférée en taux de rentabilité élevé, tout en évitant le retour des produits ⋅ le modèle typique de défaillance est le modèle à bas coût ⋅ dérive du modèle bon marché ⋅ la baisse des demandes de 40% du réseau vers des modèles plus faibles, la qualité des tâches est en baisse de 3 ⋅ 5%, mais toute une période sans perception ⋅ la consommation en ligne de l'indicateur de qualité ⋅ la baisse des prix, ne peut être reliée qu'à l'offre de commentaires ⋅

**Type:** Learn
**Languages:** Python（标准库，简化的级联路由模拟器）
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台），阶段 17 · 19（AI 网关）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Expliquer le modèle de niveau: d'abord utiliser un modèle à faible coût et vérifier la confiance, en particulier en cas de mise à niveau.
- 列出四种路由信号: tâche分类、提示词长度、与已知高难度集合的嵌入式相似性、首次生成的自信度──
- En fonction du ratio de l'objectif et de la perte de qualité tolérable, calculer l'expectation de mélange de composition.
- Il est possible de trouver un indicateur de surveillance des déménagements qui peut augmenter la portée de l'utilisation de modèles à faible coût, c'est-à-dire la passerelle de qualité en ligne.

## 问题(Le problème)

Les résultats de l'analyse montrent que 70% des demandes sont simples, par exemple, à quelques heures de Paris. Le modèle Haiku ne nécessite que 3% du coût pour pouvoir traiter ces demandes.

Si on réduit les coûts de production de 70% à des modèles à faible coût, 30% à des modèles coûteux, on peut maintenir la qualité des produits et réduire le prix de vente d'environ 65%.

## 概念(Le concept)

### Quatre signaux de routage)

1. **任务分类（task classification）**Il peut être utilisé en fonction de règles de classe, de petits LLM (environ 0,25 $/M) ou avec des modèles de classe déjà marqués.

2. **提示词长度（prompt length）**Les propositions de plus de 4K 词元 往往需要前沿模型来保持连贯性──500 词元 提示词通常不需要──

3. **与已知高难度集合的嵌入相似度（embedding similarity to known-hard set）**Si la requête approche de la classe de haute difficulté déjà connue, il faut directement passer à la première ligne du modèle.

4. **首次生成的自置信度（self-confidence from first-pass）**Si le modèle est de faible probabilité de débit (log-probs) indiquent une faible confiance, ou le modèle refuse de répondre, ou une formule de réserve, utilisez le modèle de première ligne pour réessayer. Cela augmentera le P95 retard de 10% du flux, mais permettra d'économiser 50% de coûts pour les 90% restants.

### 3 modèles

**预路由（pre-route）**: Précédent: 510ms 延迟; intégralité:

**级联（cascade）**: d'abord utiliser un modèle à faible coût, en utilisant un modèle à faible coût, en utilisant un modèle à faible coût; en utilisant un modèle à faible coût, en utilisant un modèle à faible coût; en utilisant un modèle à faible coût, en utilisant un modèle à faible coût; en utilisant un modèle à faible coût, en utilisant un modèle à faible coût, en utilisant un modèle à faible coût; en utilisant un modèle à faible coût, en utilisant un modèle à faible coût, en utilisant un modèle à faible coût; en utilisant un modèle à faible coût, en utilisant un modèle à faible coût; en utilisant un modèle à faible coût, en utilisant un modèle à faible coût; en utilisant un modèle à faible coût, en utilisant un modèle à faible coût; en utilisant un modèle à faible coût, en utilisant un modèle à faible coût; en utilisant un autre, en utilisant le niveau de qualité, en utilisant le meilleur.

**集成路由（ensemble route）**Pour les demandes de sample, le modèle de première ligne est utilisé pour les tests A/B clés.

### 实现(Implémentation)

L'AI 网关(阶段 17 · 19) fournit des services de communication.`router`配置支持回退和成本路由──Portkey 支持防护与路由──Kong AI Gateway 支持插件-based路由──OpenRouter's model market provide 推 API──

开源选择包括 RouteLLM(LMSYS)、Prompt Mule; produits commerciaux incluent Pas de diamant。

### La courbe des prix de 2026)

| 模型级别 | 2022 年末 | 2026 年 | 变化 |
|-------------|-----------|------|--------|
| GPT-4 级别质量 | ~$20/M | ~$0.40/M | 成本降至 1/50 |
| 前沿模型（GPT-5、Claude 4） | — | ~$3-10/M | 新增档位 |

La majorité des améliorations proviennent de l'efficacité des services: étape 17 · 0409 Le contenu central de la plateforme est transformé en un coût de réduction du côté du fournisseur.

### La dérive est le risque réel)

Le routeur ne réalise pas, car son classifiateur a utilisé les données de la première période de formation. La qualité diminue, aucun utilisateur ne se plaint fortement. Jusqu'à ce que vous ne réussissiez pas à tester les critères de base de vos concurrents, vous ne trouvez que des problèmes.

Utilisation en ligne de l'indicateur de qualité

- Chaque page est utilisée par les utilisateurs.
- Réservation de la demande de sample sur chaque ligne de recherche
- Rate d'amélioration: si plus de 30% des demandes de niveau internes nécessitent une amélioration, indique que le modèle à faible coût a accepté trop de demandes.
- Résultat de refus de chaque route.

### 应记住的数字(Les nombres que vous devriez vous souvenir)

- En 2026, les études de cas sont de 20 à 60%:
- Le prix de l'LLM est en baisse: environ 1/10 de l'année précédente; de 2022 à 2026, le GPT-4 est en baisse de 50% de l'année précédente.
- Prix de la GPT-4 级别, en comparaison avec les années 2022 et 2026:~$20/M → ~$0,40/M:
- L'effet de la mise en place de la formation est de 1,2% sur la formation des stages et de 10% sur la formation des stages.

```figure
model-cascade-router
```

## 动手使用(Utilisez-le)

`code/main.py`En charge de travail mixte, il s'agit de modéliser les pré-route­ges, les niveaux de connexion et les niveaux d'intégration, et de rapporter les niveaux de mélange­ment, de perte de qualité et de mise à niveau.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-router-plan.md` Il est basé sur la charge de travail et le budget de qualité, choisir le mode et le signal du chemin.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`Dans quel niveau de précision le niveau de qualité est-il supérieur à celui de la route ?
2. 30% de vos utilisateurs sont des utilisateurs d'entreprise, 70% sont des utilisateurs gratuits, et 70% des utilisateurs sont des utilisateurs de sites Web.
3. La réponse dépend du produit, s'il vous plaît, partagez les raisons de l'appui et de l'opposition.
4. Utiliser les tests de logement de l'API OpenAI / Anthropic 实现信任检查──你会从什么值开始?
5. En six mois, le taux de rééducation est passé de 8% à 22%.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 模型路由（Model routing） | “成本代理” | 为每个请求动态选择模型 |
| 模型级联（Model cascade） | “先用便宜的，再升级” | 先运行低成本模型，置信度低时转交前沿模型 |
| 预路由（Pre-route） | “先分类” | 先运行分类器，不重复执行请求 |
| 集成路由（Ensemble route） | “并行择优” | 运行多个模型，由奖励模型选出最佳结果 |
| 升级率（Escalation rate） | “向上路由的百分比” | 级联请求中发生升级的比例 |
| RouteLLM | “LMSYS 路由器” | 开源路由库 |
| Not Diamond | “商业路由器” | SaaS 模型路由产品 |
| 漂移（Drift） | “低成本模型使用范围悄然扩大” | 分布发生变化，路由器却没有察觉 |
| 在线质量门禁（Online quality gate） | “实时检查” | 使用自动 LLM 评判抽查线上流量 |

## 延伸阅读(Profondir la lecture)

- [AbhyashSuchi：2026 年 LLM 模型路由最佳实践](https://web.archive.org/web/20260413143335/https://abhyashsuchi.in/model-routing-llm-2026-best-practices/)
- [Lukas Brunner：2026 年推理优化的兴起](https://dev.to/lukas_brunner/the-rise-of-inference-optimization-the-real-llm-infra-trend-shaping-2026-4e4o)
- [RouteLLM 论文与代码](https://github.com/lm-sys/RouteLLM)
- [Not Diamond：模型路由](https://www.notdiamond.ai/)
- [OpenRouter](https://openrouter.ai/)Les différents types de réseaux sont disponibles.
