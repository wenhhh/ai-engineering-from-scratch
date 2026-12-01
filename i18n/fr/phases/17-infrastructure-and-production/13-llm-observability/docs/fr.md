# LLM 可观测性技术选型(LLM Sélection de pile d'observabilité)

> L'observabilité du marché est divisée en deux catégories: LangSmith, Langfuse, Comet Opik, et les autres technologies de l'industrie du téléphérique. L'observabilité du marché est divisée en deux catégories: LangSmith, Langfuse, Comet Opik, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, LangSmith, L.

**Type:** Learn
**Languages:** Python (标准库，简化追踪采样模拟器)
**Prerequisites:** 阶段 17 · 08（推理指标，Inference Metrics）、阶段 14（智能体工程，Agent Engineering）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 区分捆绑评估、提示词、会话的开发平台, avec seulement des outils de suivi et de suivi des indicateurs.
- L'équipe de recherche de la société de l'information et de l'information a été créée pour la première fois en décembre 2009.
-  Explication de la façon dont l'OpenTelemetry  connexion net关工具与独立评估平台──
- 指出 2026 année coûts différence:Arize AX 零拷贝与一体化数据摄取, différence d'environ 100 倍──

## 问题背景 (le problème)

Vous avez livré des fonctionnalités de LLM en activité, mais vous ne voyez pas de suggestions, de défaillance, de cycle d'outils, de retard de décomposition, de coûts, de hausse ou de suggestions, de taux de survie.

它们解决并非相同问题──LangSmith 回答 This time LangGraph 运行为什么失败,Phoenix 回答RAG 流水线是否漂移,Helicone 回答哪个应用在大量消耗词元,Langfuse 回答否全部自托管──工具和受众各不相同──

选型看四个维度:技术(LongChain、原始 SDK、多服务商) 许可接受范围($100/月、$Les besoins en matière de gestion des ressources humaines sont également les suivants:

## 核心概念 (Le concept)

### 两类工具(Deux catégories)

**开发平台（Development platforms）**Vous pouvez faire des expériences, voir quelles sont les données utilisées pour comparer les nouvelles données avec les résultats des gagnants précédents, y compris LangSmith, Langfuse, Comet Opik.

**网关/遥测工具（Gateway/telemetry tools）**Pour le calcul des coûts, il est possible de simplifier les fonctions de l'hélicone, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon, de l'hélicon.

### Langfuse: open source balance (la balance des fonctions de l'équipement de stockage)

- 核心 adoption Apache / MIT 许可, peut être utilisé par Docker 自托管──
- 云端免费档每月50K 事件,团队付费档 29 $/月。
- 提供评估、提示词管理、追踪、数据集, pour couvrir rationnellement les capacités de développement de quatre plateformes.
- 优势场景: nécessite des fonctionnalités de LangSmith, mais doit être auto-administré ou maintenir une licence open source.

### Phoenix (Arize):遥测优先、OpenTelemetry 原生(Phoenix (Arize)  télémétrie-première, OpenTelemetry-native)

- La licence élastique 2.0, autotoufflement simple.
- 擅长 RAG 和漂移可视化,嵌入空间散点图 est une fonction égale.
- Il n'est pas conçu pour une production post-production durable, principalement pour le développement de la durée de vie.
- 优势场景:RAG 流水线开发、漂移调试,生产时搭配独立网关──

### Arize AX: la mise à l'échelle de la série

- 商业产品, via Iceberg/Parquet 零拷贝集成数据湖──
- 声称大规模下比 Datadog 级一体化可观测性便宜约100倍──原理是追踪存入自己S3 上的Parquet,Arize 直接读取──
- 优势场景: par jour > 10M 追踪, déjà des données, besoin de LLM 专用仪表盘但不想支付 Datadog 价格──

### LangSmith: LangChain/LangGraph  priorité(LangSmith  LangChain/LangGraph en premier)

- 商业产品, $39/用户/月, seulement l'entreprise 能自托管──
- Dans LangChain et LangGraph  entre les catégories les plus belles; pas besoin de deux, moins attirante.
- 优势场景: le groupe a décidé d'utiliser LangChain, et est prêt à payer.

### Helicone: basé sur le minimum viable de l'agent

- Il va`OPENAI_API_BASE`改为 Helicone 代理, 15-30 minutes pour effectuer la mise en service.
- MIT 许可, 100K gratuits par mois
- 包含故障转移、缓存、速率限制,也充当网关──
- 智能体和多步骤 suivi de la profondeur est plus faible.
- 优势场景: rapide démarrage 单一技术应用, nécessité de connexion avec une intégration observable

### Opik(Comet): open source développer la plateforme

- Apache 2.0, entièrement ouvert.
- Fonction similaire à Langfuse,延续 Comet 体系。
- 优势场景: déjà utilisé ML team de Comet, souhaitant obtenir LLM 可观测性在同一界面中──

### SigNoz:OpenTelemetry 优先的完整 APM(SigNoz  OpenTelemetry-first full APM)

- Apache 2.0, par le biais d'OpenTelemetry, est également utilisé pour traiter les performances de l'application.
- 优势场景:统一服务与 LLM 调用可观测性──

### 连接层:OpenTelemetry 与 GenAI 语义约定(La colle:OpenTelemetry + GenAI conventions sémantiques)

OpenTelemetry est publié fin 2025 par GenAI 语义约定, comprenant `gen_ai.system`- Je suis là.`gen_ai.request.model`- Je suis là.`gen_ai.usage.input_tokens`Les outils de consommation OTel peuvent être utilisés entre eux, le mode de production en cours de formation est:

1. Chaque LLM est émis conformément aux exigences de l'AIG.
2. 路由到 Helicone / Portkey 网关,支持日常工作。
3. Dans le même temps, nous avons envoyé à Phoenix / Langfuse.
4. 归档到冰山 数据湖, avec Arize AX ou DuckDB 长期分析。

### 陷: dans une mauvaise couche de la tombe

Dans le cadre du système intelligent, les lieux de sépulture internes, par exemple, l'ajout de LangSmith  tracking, seront associés à ce cadre.

### 采样: ne peut pas conserver tout le contenu

Chaque jour > 1M de demandes, le total du suivi de la conservation des coûts dépasse le coût de la LLM 调用本身── selon les règles de la procédure: error 100%、高成本 100%、成功 5%──始终保留聚合值,为长尾问题保留原始数据──

### 应记住的数值 (Les nombres que vous devez vous rappeler)

- Langfuse 免费云档:50K 事件/月。
- LangSmith: 39 $ / utilisateur / mois
- Helicone 免费档: 100K 请求/月。
- Arize AX 宣称: la taille du programme est moins élevée que celle de l'intégration.
- OpenTelemetry GenAI est prévu pour la publication en 2025, la large adoption en 2026.

```figure
i4-otel-glue
```

## 实际应用(Utilisez-le)

`code/main.py`模拟每日 1M 追踪 dans la totalité de la quantité de capture, de prélèvement, de prélèvement et d'erreur de conservation des stratégies, rapport du coût de stockage et de leurs pertes de données;;

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-observability-stack.md` Le choix des outils en fonction de la technique 、 la taille 、 le budget et la stratégie de licence ⋅

## 练习(Les exercices)

1. Les équipes utilisant LangChain doivent être ouvertes à la gestion de la surveillance, en fonction des données de Langfuse et Opik.
2. 5 millions de dollars par jour, le prix de la datadog est de 150 000 $ par mois, calculé par Arize AX.
3. 设计组织规范中每次 LLM 调用必须包含的OpenTelemetry GenAI 属性集──
4. 论证 Phoenix 单独用于生产是否足够,何时不足?
5. Helicone en vente libre 20 ms, P99 TTFT 300 ms est acceptable ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| OpenLLMetry | “LLM 的 OTel” | LLM 的开源 OpenTelemetry 埋点 |
| GenAI 语义约定（GenAI conventions） | “OTel 属性” | LLM 调用的标准 OTel 属性名 |
| LangSmith | “LangChain 可观测性” | 与 LangChain 生态整合的商业平台 |
| Langfuse | “开源 LangSmith” | MIT 开源，功能相似 |
| Phoenix | “Arize 开发工具” | OpenTelemetry 原生开发/评估平台 |
| Arize AX | “规模化可观测性” | 商业零拷贝 Iceberg/Parquet 可观测性 |
| Helicone | “代理可观测性” | 收集 LLM 遥测的 HTTP 代理，附带网关能力 |
| Opik | “Comet 的 LLM 工具” | Comet 的 Apache 2.0 开源开发平台 |
| 会话回放（Session replay） | “重新运行追踪” | 回放包含工具调用的完整智能体会话 |
| 评估（Eval） | “离线测试” | 在标注数据集运行候选模型或提示词 |

## 延伸阅读(Profondir la lecture)

- [SigNoz：2026 年主要 LLM 可观测性工具](https://signoz.io/comparisons/llm-observability-tools/)
- [Langfuse：Arize AX 替代方案分析](https://langfuse.com/faq/all/best-phoenix-arize-alternatives)
- [PremAI：配置 Langfuse、LangSmith、Helicone、Phoenix](https://blog.premai.io/llm-observability-setting-up-langfuse-langsmith-helicone-phoenix/)
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- [Arize Phoenix 文档](https://docs.arize.com/phoenix)
- [Helicone 文档](https://docs.helicone.ai/)
