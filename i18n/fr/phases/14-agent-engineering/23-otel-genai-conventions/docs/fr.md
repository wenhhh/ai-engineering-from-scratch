# OpenTelemetry GenAI 语义约定(OpenTelemetry GenAI Conventions sémantiques)

> Le génie de l'OpenTelemetry 特别兴趣小组 (SIG, fondée en 2024 4 月) élabore des normes de données pour les systèmes intelligents afin de définir les normes de données.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 24（可观测性平台）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- 列出 GenAI 跨度类别: modèle/客户端、智能体、工具──
- - Je suis là .`invoke_agent`Les clients et les internes sont en mesure de s'adapter à leurs besoins.
- 列出顶层 GenAI 属性: fournisseur 名称请求模型 数据源 ID。
- 解释内容采集契约: manifestement activé`OTEL_SEMCONV_STABILITY_OPT_IN`, ainsi que des recommandations de référence extérieure.

## 问题(Le problème)

Chaque fabricant a développé son propre nom de domaine, le groupe de travail a finalement dû construire des instruments de communication séparément pour chaque cadre.

## 概念(Le concept)

### 跨度类别(Categories de l'espèce)

1. **模型 / 客户端跨度（Model / client spans）。**覆盖原始 LLM 调用,由提供商 SDK(Anthropic、OpenAI、Bedrock) et cadre模型适配器发发发出──
2. **智能体跨度（Agent spans）。** `create_agent`Dans la construction de l'intelligence,`invoke_agent`Dans le temps de la mise en service.
3. **工具跨度（Tool spans）。**Chaque fois que l'outil utilise un, il est connecté à travers le parent.

### 智能体跨度命名(nommage de l'agent de la durée)

- 跨度名称: 如果智能体名称,使用 `invoke_agent {gen_ai.agent.name}`, sinon retour à`invoke_agent`Il y a une autre.
- 跨度类型:
  - **CLIENT**: pour des services à distance, tels que OpenAI Assistants API、Bedrock Agents。
  - **INTERNAL**: pour être utilisé dans le processus de cadre intelligent, comme LangChain、CrewAI、本地 ReAct。

### 关键属性(attributs clés)

- `gen_ai.provider.name`- Le numéro de la liste:`anthropic`- Je suis là.`openai`- Je suis là.`aws.bedrock`- Je suis là.`google.vertex`Il y a une autre.
- `gen_ai.request.model`: Modèle ID:
- `gen_ai.response.model`Le modèle final résolu peut être différent du modèle demandé en raison du cheminement.
- `gen_ai.agent.name`: le signe de l'intelligence
- `gen_ai.operation.name`- Le numéro de la liste:`chat`- Je suis là.`completion`- Je suis là.`invoke_agent`- Je suis là.`tool_call`Il y a une autre.
- `gen_ai.data_source.id`: pour les RAG, identifier les archives de matériel ou de stockage.

Les techniques de l'AI sont différentes.

### 内容采集(Capture de contenu)

默认规则:插默认不应(SHOULD NOT) saisir input et output──通过以下属性显式启用采集:

- `gen_ai.system_instructions`
- `gen_ai.input.messages`
- `gen_ai.output.messages`

                                                                                                                                                                                                                                                              

### 稳定性 (stabilité)

截至 2026 年 3 月, la plupart des accords sont encore en phase d'expérimentation.

```
OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental
```

Le datadog v1.37+ va générer l'attribut original de l'AI.

### 模式的失效点(Là où ce modèle va mal)

- **在跨度中采集完整提示词（Capturing full prompts in spans）。**Les données des clients et des PII doivent être stockées à l'extérieur.
- **缺少 `gen_ai.provider.name`（No provider name）。**缺少归属信息会破坏多供应商仪表盘──
- **跨度没有父链接（Spans without parent links）。**工具跨度成为孤立记录──始终传播上下文──
- **未设置稳定性显式启用项（Not setting stability opt-in）。**La dernière mise à niveau pourrait renommer votre attribut.

```figure
ae-genai-span-tree
```

## 动手实现(Cachez-le)

`code/main.py`Utilisation de la norme de réalisation conforme à GenAI 约定的跨度发射器:

-  Suivre la définition de la structure de la génération                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 `Span`Il y a une autre.
- 带 `start_span`Et les mots qui suivent`Tracer`Il y a une autre.
- 脚本化智能体运行, édition `create_agent`- Je suis là.`invoke_agent`(INTERNAL) 、 par instrument, ainsi que par LLM 调用 `chat`- Je suis en train de le faire.
- Le mode d'accumulation de contenu prendra en compte le stockage de mots à l'extérieur et enregistrera l'ID à travers le processus.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: contient tout le nécessaire génAI 属性跨度树, ainsi que la démonstration de l'activation explicite du contenu citation 外部存储──

## 实际应用(Utilisez-le)

- **Datadog LLM Observability**(v1.37+): attribut de la projection de l'origine
- **Langfuse / Phoenix / Opik**(第 24 课): à l'intérieur de la région
- **Jaeger / Honeycomb / Grafana Tempo**: original OTel  suivi; selon GenAI  attributs de construction
- **自托管（Self-hosted）**Le collecteur OTel du GNAI

## 交付成果(Envoyez-le)

`outputs/skill-otel-genai.md`L'OTel GenAI est connecté à travers les systèmes intelligents existants, la configuration du contenu, la collecte de valeur par défaut et le stockage de référence externe.

## 练习(Les exercices)

1. Pour la première classe ReAct 循环加入 `invoke_agent`(INTERNAL) et par outil à travers, le faire envoyer à Jaeger 实例──
2. 添加仅引用模式的内容采集:提示词存到SQLite,跨度属性只携带行 ID──
3. 阅读 `gen_ai.data_source.id`La loi, la connexion au Mem0 de la classe 09 搜索.
4.  mise en place `OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental`, le collectionneur de certificats ne renommera pas les propriétés.
5.  Selon le tableau de bord des instruments de construction de GenAI, réponds à quels outils sont mal conçus et quels modèles sont liés──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| GenAI SIG | “OpenTelemetry GenAI 小组” | 制定数据模式（Schema）的 OTel 工作组 |
| invoke_agent | “智能体跨度” | 表示智能体运行的跨度名称 |
| CLIENT 跨度 | “远程调用” | 调用远程智能体服务的跨度 |
| INTERNAL 跨度 | “进程内” | 进程内智能体运行的跨度 |
| gen_ai.provider.name | “提供商” | anthropic / openai / aws.bedrock / google.vertex |
| gen_ai.data_source.id | “RAG 来源” | 检索命中了哪个语料库或存储 |
| 内容采集（Content capture） | “提示词日志” | 显式启用消息采集；生产环境存到外部 |
| 稳定性显式启用（Stability opt-in） | “预览模式” | 用于固定实验约定的环境变量 |

## 延伸阅读(Profondir la lecture)

- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)Règlement
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/):默认提供 GenAI 跨度
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/):内置 OTel 跨度
- [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview):W3C  追踪上下文传播
