# 智能体可观测性: Langfuse、Phoenix、Opik(Agent Observabilité: Langfuse, Phoenix, Opik)

> L'équipe de recherche de l'APCHE a été créée en 2026 pour la mise en place de trois plateformes intelligentes à gérer par elle-même.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 23（OTel GenAI）
**Time:** 约 45 分钟

## Objectifs d'apprentissage)

- L'OIS a fourni une liste des trois principales plateformes intelligentes à utiliser et des licences et indique quelles licences ne relèvent pas de l'OSI.
- 区分各自最强的领域:Langfuse (Langfuse) 提示词管理与会话) Phoenix (RAG) RAG与自动插 (Opik) 优化与护 (Opik) 
- Expliquer pourquoi, d'ici 2026, 89% des rapports d'organisation ont déployé une capacité d'observation intelligente.
- Utilisation des normes de mise en œuvre de la trace à la mise en œuvre des flux de l'instrument, comprenant l'évaluation du juge LLM.

## 问题(Le problème)

OTel GenAI (n°23) fournir des données (n°3)  Schema (n°3)  Vous avez encore besoin d'une plateforme pour recevoir la transition  Appraisal des opérations  Stockage de données  Réalisation des données  Réalisation des données  Les trois candidats sont différents dans leur cycle de vie 

## 概念(Le concept)

### La première est la première.

- SDK: plus de 600 millions de téléchargements par mois, GitHub: plus de 19 000 téléchargements par mois.
- 功能: suivi 带版本控制与试验场 (en anglais seulement)                                                                                                                                                                                                                                                      
- L'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de formation de l'équipe de formation de formation de l'équipe de formation de l'équipe de formation de formation de l'équipe de formation de l'équipe de formation de formation de l'équipe de formation de formation de l'équipe de formation de formation de l'équipe de formation de formation de l'équipe de formation de l'équipe de formation de formation de l'équipe de formation de l'équipe de formation de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de formation de formation de l'équipe de l'équipe de formation de l'équipe de formation de l'équipe de formation de l'équipe de l'équipe de l'équipe de formation de l'équipe de l'équipe de formation de l'équipe de réception de l'équipe de réception de l'équipe de réception de l'équipe de l'équipe de réception de l'équipe de réception de l'équipe de la équipe de réception de réception de réception de la équipe de réception de réception de réception de réception de réception de réception de la équipe de réception de réception de réception de réception de réception de réception du projet de réception de réception de réception du projet de réception du projet de réception du projet de réception du projet
- Le meilleur scénario: avec le cycle de gestion des suggestions étroitement lié à la fin de la durée de l'observation.

### Il est aussi un peu plus tard que je l'ai vu.

- Les résultats de l'étude ont été analysés dans le cadre de la recherche sur les données de recherche.
- Orig生 OpenInference Autonomie
- Dans le cadre de la production et de la gestion, Arize AX
- Il s'agit d'un outil de contrôle de la dérive et du retour des comportements.
- Les résultats de la recherche ont été obtenus en raison de la réaction de la Commission.

### La comète Opik, Apache 2.0, Comète Opik.

- 通过 A/B 实验自动优化提示词──
- Il y a aussi des problèmes de santé.
- Le M.L.M. est un examen de la qualité de l'enseignement.
- Comète auto-évaluation: Opik 日志与评估耗时 23.44秒,Langfuse为 327.15秒,差距约14倍──厂商基准只能作为方向参考──
- Le meilleur scénario: cycle d'optimisation, expérience automatique, exécution.

###  行业数据(Données de l'industrie)

Selon l'analyse du secteur de la production de 2026 de Maxim, 89% des organisations ont déployé des appareils intelligents; le problème de la qualité est le premier obstacle à la production, 32% des répondants l'ont mentionné.

### 如何选择(Picking une)

| 需求 | 选择 |
|------|------|
| 包含提示词管理的一体化平台 | Langfuse |
| 深入 RAG 评估与漂移检测 | Phoenix |
| 自动优化与护栏 | Opik |
| 开放许可，不使用 ELv2 | Langfuse（MIT）或 Opik（Apache 2.0） |
| Datadog / New Relic 集成 | 任意一个，三者都导出 OTel |

### 模式的失效点(Là où ce modèle va mal)

- **没有评估策略（No eval strategy）。**Aucune évaluation n'est faite, mais un journal coûteux.
- **自制 LLM 裁判缺乏事实依据（Self-rolled LLM-judge without grounding）。**CRIQUE 模式 (第 05 课) également adapté: le juge a besoin d'un outil extérieur pour vérifier les faits.
- **提示词版本未关联追踪（Prompt versions not tied to traces）。**Lorsque la production se produit, il est impossible de se positionner à la seconde pour entraîner la reprise.

```figure
wb-trace-ingest
```

## 动手实现(Cachez-le)

`code/main.py`Utilisation de la bibliothèque de référence pour réaliser le suivi collecteur et évaluateur de la LLM:

- 接收 GenAI 形式的跨度──
- 按会话分组, les échecs de fonctionnement sont notés, par exemple, par le contrôle et par l'évaluation de la confiance.
- 脚本化 LLM 裁判, selon le critère de la norme
- 仪表盘式摘要: taux de défaillance  principales causes de défaillance  évaluation des répartitions de la population

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: pour chaque réunion évaluation分数和失败分类,对应 Langfuse/Phoenix/Opik 会展示的内容──

## 实际应用(Utilisez-le)

- **Langfuse**Le système de gestion de la décharge est un système de gestion de la décharge.
- **Arize Phoenix**:自托管, utiliser OpenInference
- **Comet Opik**: auto-administration ou cloud, fournir un cycle d'optimisation automatique
- **Datadog LLM Observability**: adaptation à la formation de données en cours de fonctionnement

## 交付成果(Envoyez-le)

`outputs/skill-obs-platform-wiring.md`选择平台,将追踪、评估和提示词版本

## 练习(Les exercices)

1. Je vais passer une semaine à Langfuse, où sont passées les réunions ?
2. Pour votre domaine de rédaction de la loi sur la justice, couvrant la réalité, la justesse, le langage, la portée, la durée, la durée et la durée de l'essai.
3. Comparé à Langfuse 提示词版本控制和尼克斯 追踪聚类...
4. 阅读 Opik 护文档。为一次智能体运行接入 PII 脱敏护。
5. Il est également possible de faire des tests de base sur trois plateformes sur son propre contenu.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 追踪（Tracing） | “跨度收集器” | 接收 OTel / SDK 跨度，按会话索引 |
| 提示词管理（Prompt management） | “提示词 CMS” | 与追踪关联的版本化提示词 |
| LLM 作为裁判（LLM-as-judge） | “自动评估” | 独立 LLM 按评分量规对智能体输出评分 |
| 会话回放（Session replay） | “追踪播放” | 逐步查看过去运行以调试 |
| RAG 相关性（RAG relevancy） | “检索质量” | 检索到的上下文是否匹配查询 |
| 追踪聚类（Trace clustering） | “行为分组” | 聚类相似运行，以检测漂移 |
| 护栏执行（Guardrail enforcement） | “记录日志时应用策略” | 对记录内容检查 PII、有害性和范围 |

## 延伸阅读(Profondir la lecture)

- [Langfuse 文档](https://langfuse.com/): suivi, évaluation, prévision et gestion
- [Arize Phoenix 文档](https://docs.arize.com/phoenix): Automatisez-vous
- [Comet Opik](https://www.comet.com/site/products/opik/): amélioration et protection
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/): 三者共同使用的数据模式(Schema)
