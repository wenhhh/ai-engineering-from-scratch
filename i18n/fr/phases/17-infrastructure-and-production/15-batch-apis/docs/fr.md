# 批处理 API(batch API): 5折已成为行业标准

> Chaque service principal propose une API de traitement par lots à des échelons différents, une réduction de 50%, une tranche d'environ 24 heures. OpenAI, Google et la plupart des plateformes de traitement, y compris les feux d'artifice, utilisent le même modèle. Après le caching, le coût de la ligne de production nocturne est réduit à environ 10% du caching simultané. La règle est très directe: si vous pouvez tolérer quelques heures de retard, vous devez adopter le traitement par lots.

**Type:** Learn
**Languages:** Python (标准库，简化批处理与同步成本模拟器)
**Prerequisites:** 阶段 17 · 14（提示词与语义缓存，Prompt & Semantic Caching）
**Time:** ~45 分钟

## Objectifs d'apprentissage)

- Il a également fourni trois API de traitement en série OpenAI, Anthropic, Google, ainsi que 50% de réduction et garantie de transfert de 24h.
- 计算夜间分类负载叠加批处理与缓存输入的成本,与同步无缓存基线相比较──
- La charge sera attribuée à la méthode de traitement, à la méthode de traitement et à la méthode de traitement.
- Il a été souligné que les utilisateurs attendent des interfaces de 24h et que les différents formats de fichiers de chaque serveur entraînent des différences de mode de sortie.

## 问题背景 (le problème)

团队交付夜间报告生成流水线:50,000 文档,逐一总结、聚类摘要、起草管理层简报──同步运行耗时4小时,每晚2000美元──你听说批处理API──

批处理提供五折,再为全部50k 调用共享的系统提示词启用缓存,账单降至每晚180$,约为基线9%──同流水线,只改三处配置──

Le traitement en série est le moyen le plus abordable de LLM, mais il n'y a pas d'intermédiaire, car il y a beaucoup de raisons à l'échelle de l'organisation: les équipes pensent à la réalité, mais le SLA est en réalité à l'avance.

## 核心概念 (Le concept)

### 三种批处理 API (Les trois API de lot)

**OpenAI Batch API**Le nombre de requêtes de l'équipe de commande est de 24 heures.`/v1/batches`◊ satisfaire les conditions de stockage des données et les conditions de stockage des données.

**Anthropic Message Batches**JSONL, 24 heures sur 24, 5 fois`cache_control`, écrit explicitement, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en série, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, en partie, dans une partie, dans une partie, dans une partie, dans une partie, dans une partie, dans une autre, dans une autre, dans une autre, dans une autre, dans une autre, dans une autre, dans une autre, dans une autre, dans une autre, dans une autre, dans une autre, dans une autre, dans une autre, dans une autre, dans une autre, dans une autre, dans une autre, dans une autre, dans un autre, dans un autre, dans un autre, dans un autre, dans un autre, dans un autre, dans un autre, dans un autre, dans un autre, dans un autre, dans un autre, dans un autre

**Google Vertex AI Batch Prediction**:输入为 BigQuery ou GCS,Gemini 同样约五折,与Vertex 流水线集成──

### 语义是异步,而非慢(Sémantique: asynchrone, pas lent)

Le traitement en série signifie que le retour en série est garanti en 24 heures, pas nécessairement en 24 heures.

### 叠加缓存(Stack avec le caching)

50k 文档摘要使用相同的4k 词元系统提示词:

- Avec le stockage:$input × 4000 + $Les résultats obtenus sont:
- Avec le temps de réception: première fois écrit après réception
- 批处理有缓存: sur la base des éléments ci-dessus,

批处理 + 缓存约占同步无缓存账单的10%──夜间运行和共享系统提示词的负载都应采用──

### 工作负载分流(tritionnement de la charge de travail)

**交互式（Interactive）**: utilisateur attendant réponse, TTTFT important, utilisez le même mode de traitement

**半交互式（Semi-interactive）**: utilisateur soumettre des tâches, quelques minutes après revenir voir.

**批处理（Batch）**Les utilisateurs souhaitent obtenir des résultats, y compris des flux de contenu, des analyses de grande taille, des analyses de démarrage, des analyses de stockage et des analyses de stockage.

L'erreur commune est que les lignes de production sont utilisées pour la production, et que toutes les tâches sont reliées à la production.

### 部分交互性陷(Le piège de l'interactivité partielle)

Certaines fonctionnalités semblent être en interaction, mais peuvent attendre 5 à 10 minutes. Par exemple, avec le rapport de santé du client de nuit, le message de client de presse, le message de client après le clic, etc.

应问:24小时对这个用户意味着什么?如果答案是不会注意到,就批处理

### 输出模式陷(Le piège du schéma de sortie)

服务商批文件格式不同:

- JSONL, chaque fois que je fais une demande.
- Je suis en train de faire une petite histoire.
- Vertex:BigQuery 表, ou contenant GCS de TFRecord

跨服务商编写一个批处理客户端,需要各服务商适应代码;;宣传多服务商批处理的网关,如Portkey、LiteLLM 某些档位,也只是对原始格式做薄封装;;

### 应记住的数值 (Les nombres que vous devez vous rappeler)

- 服务商批处理折扣:输入、输出统一五折。
- 周转 SLA:保证 24 小时, typique P50 为 2-6 小时──
- √ En gros, le traitement et la mise en cache: environ 10% du coût de mise en cache.
- Règlement de distribution: acceptable 24h 延迟时,始终批处理──

```figure
batch-lane-triage
```

## 实际应用(Utilisez-le)

`code/main.py`计算 50k 文件载荷同步、同步加缓存、批处理、批处理加缓存成本,报告美元和百分比节省──

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-batch-triager.md` En fonction des caractéristiques de charge, la distribution entre les modes de transport, les modes de transport et les modes de transport, les opérations de traitement et les estimations des coûts.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`∼100k 文档流水线、3K 词元系统提示词、500 词元输出, calcul de la charge de traitement et de la mise en cache par rapport à la même base de données ∼
2. À partir de produits réels familiers, choisir trois fonctions, séparément effectuer trois catégories de séries.
3. Le rapport de plainte utilisateur a passé 3 heures, c'est un traitement de la part du client, ou est-ce vraiment nécessaire ?
4. Batt processing return SLA pour 24h, P99 pour 20h, comment à l'utilisateur de l'explication?
5. 计算共享前多长时,批处理加缓存比夜间运行自备预留GPU更便宜──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 批处理 API（Batch API） | “异步折扣” | 五折，24h 周转 |
| JSONL | “批处理格式” | 每行一个 JSON 请求，OpenAI/Anthropic 标准 |
| Message Batches | “Anthropic 批处理” | Anthropic 批处理 API 产品名 |
| Batch prediction | “Vertex 批处理” | Vertex AI 批处理 API 产品 |
| 周转 SLA（Turnaround SLA） | “24h 承诺” | 是保证而非典型值，典型为 2-6h |
| 工作负载分流（Workload triage） | “交互性决策” | 交互式、半交互式、批处理路由决策 |
| 输出模式（Output schema） | “响应格式” | 各服务商 JSONL 布局不同，不可直接移植 |
| 叠加折扣（Stacked discount） | “批处理加缓存” | 两者同时适用时，约为无缓存同步账单 10% |

## 延伸阅读(Profondir la lecture)

- [OpenAI Batch API 文档](https://platform.openai.com/docs/guides/batch):JSONL 格式与 `/v1/batches`Je suis un homme.
- [Anthropic Message Batches 文档](https://docs.anthropic.com/en/docs/build-with-claude/batch-processing): la catégorie`cache_control`Je suis en train de me faire une idée.
- [Vertex AI Batch Prediction 文档](https://cloud.google.com/vertex-ai/generative-ai/docs/multimodal/batch-prediction-gemini):Gemini 批处理语义。
- [Finout：2026 年 OpenAI 与 Anthropic API 定价对比](https://www.finout.io/blog/openai-vs-anthropic-api-pricing-comparison)
- [Zen Van Riel：2026 年 LLM API 成本比较](https://zenvanriel.com/ai-engineer-blog/llm-api-cost-comparison-2026/)
