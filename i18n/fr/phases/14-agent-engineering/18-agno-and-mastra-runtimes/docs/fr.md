# 生产智能体运行时:快速实例化与类型化工作流(Times d'exécution de l'agent de production  Installation rapide et flux de travail de type)

> Le problème de l'optimisation du cadre de type initial lors de la mise en œuvre de l'équipement intelligent est ignoré: coûts de l'exemple, flux de travail de classement et interfaces de service à fournir directement. Les deux options de l'année 2026: Agno(Python) poursuite de l'exemple de l'équipement intelligent de micro-seconde et de l'équipement sans état FastAPI 后端;Mastra 基于 Vercel AI SDK 提供智能体、工具、工作流、统一模型路由和组合存储──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 13（LangGraph）
**Time:** 约 45 分钟

## Objectifs d'apprentissage)

- Identifier les objectifs de performance d'Agno et ses scénarios d'utilisation.
- 列出 Mastra's三种基本构件:智能体 (agents) 工具 (tools) 工作流 (workflows) 工作流 (workflows) 工作流 (worksflows) 工作流 (tools) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流 (workflows) 工作流) 工作流 (workflows) 工作流 (workflows) 工作流) 工作流 (workflows) 工作流 (workflows) 工作流) 工作流 (workflows) 工作流)
- Expliquer pourquoi Agno  Recommandation dans la production d'adoption selon les réunions organisées sans état FastAPI 后端。
- Selon la technique, Agno ou Mastra est choisi: en Python ou en TypeScript.

## 问题(Le problème)

LangGraph、AutoGen、CrewAI dépend d'un cadre plus lourd, et dans le cadre de sa propre fonctionnement, l'équipe de l'équipe de cycle intelligent rapide choisira Agno (Python) ou Mastra (TypeScript) ⋅ les deux seront abandonnées pour remplacer la mise en œuvre de la structure par des pièces de construction, en échange de la vitesse d'exécution et de l'adaptation plus étroite avec la technologie de l'environnement.

## 概念(Le concept)

### Agno

- Python 运行时,前身为 Phi-data
- Il n'y a pas de diagramme, de chaîne ou de modèle complexe, seulement Python pur.
-  Objectif de performance donné par le document: Intelligent body instancelization environ 2 microsecondes, chaque intelligent body occupant environ 3,75 KiB de stockage, supportant environ 23 fournisseurs de modèles.
- Résultats: selon l'organisation de la session sans état FastAPI 后端── chaque requête démarre un nouveau intelligent; l'état de la session est stocké dans la base de données──
- Les résultats de la recherche ont été obtenus en 1er janvier 2015 et ont été obtenus en 1er janvier 2015.

Lorsque des milliers de corps intelligents de courte durée de vie sont présents par seconde, ces objectifs de vitesse sont importants, par exemple, une demande de discussion ou une ligne d'évaluation de flux de courant.

### Le plus grand

- TypeScript, basé sur le SDK Vercel AI
- Trois éléments de base:**智能体（Agents）**- Je suis là.**工具（Tools）**(par Zod définit le type)**工作流（Workflows）**Il y a une autre.
- 统一模型路由器(Unified Model Router): couvre 94 家提供商的 3,300 多个模型(2026 年 3 月) 👇
- 组合存储(Compose storage): mémories、工作流和可观测性可用不同后端; large scale可观测性场景推 ClickHouse。
- Utilisez Apache 2.0 licence, mais `ee/`Actuellement, l'adoption de permis d'entreprise source code visible
- 提供 Express、Hono、Fastify、Koa 服务器适配器; pour Next.js 和 Astro 提供一等集成支持──
- 提供用于调试的Mastra Studio (en anglais)
- 1.0 版本发布时(2026年1月),GitHub 星标超过22,000,npm 每周下载量超过300,000──

### 定位(Position de la position)

Les deux ne sont pas destinés à devenir LangGraph.

- **语言适配（Language fit）。**Agno est dirigé vers une équipe de Python; Master est dirigé vers une équipe de TypeScript.
- **运行时易用性（Runtime ergonomics）。**Agno  poursuite de la quasi-zero; Maastra 融入 Vercel 生态。
- **可观测性（Observability）。**两者都集成 Langfuse/Phoenix/Opik (第24 课), mais le studio Mastra est officiellement un outil de production.

### C'est un peu comme ça.

- **Agno**:Python 后端、大量短生命周期智能体、严格性能要求、采用FastAPI's team。
- **Mastra**:TypeScript 后端、Next.js / Vercel 部署、统一的多供应商模型路由、Zod 类型化工具──
- **LangGraph**(III.13): Le statut et la définition des images sont plus importants que la simple vitesse.
- **OpenAI / Claude Agent SDK**Le programme de formation est un outil de formation technique.

### 模式的失效点(Là où ce modèle va mal)

- **为性能而性能（Perf-for-perf's-sake）。**Chaque requête ne fait qu'une seule fois un appel lent, mais parce que 2 微秒  semble pas mal et choisit Agno.
- **生态锁定（Ecosystem lock-in）。**L'intégration de Mastra orientée vers Vercel dans le Vercel est avantageuse, dans d'autres environnements elle est défaillante.
- **企业许可证混淆（Enterprise license confusion）。**Le maître de la maison`ee/`Le texte est simplement source code visible, pas Apache 2.0...

```figure
wb-runtime-spawn
```

## 动手实现(Cachez-le)

Cette classe est basée sur la comparaison, un seul produit de code ne peut pas pleinement se dérouler dans deux cadres.`code/main.py`Le même ensemble de processus minimaux: la même série de processus intelligents, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de processus de production, la même série de production, la même série de processus de production, la même série de production, la même série de produits, la même série de production et la même série de produits, la même série de produits, la même série de produits, la même série de produits, la même série de produits, la même série de produits, la même série de produits, la même série de produits, la même série de produits, la même série de produits, la même série de produits, la même série de produits, et la même des produits, sont utilisés.

运行:

```
python3 code/main.py
```

 obtenir des traces de deux structures différentes mais fonctionnelles égales

## 实际应用(Utilisez-le)

- **Agno**: besoin de vitesse et de FastAPI structure de Python 后端──
- **Mastra**: nécessite plusieurs fournisseurs et un flux de travail de base de typeScript.
- Les deux sont également regroupés dans Langfuse.

## 交付成果(Envoyez-le)

`outputs/skill-runtime-picker.md` Selon la technique 、延迟预算和运维形态, un choix peut être fait entre Agno、Mastra、LangGraph ou les SDK fournisseurs.

## 练习(Les exercices)

1. 阅读 Agno 文档――将标准库 ReAct 循环(第01 课) Transférée à Agno―― Quelles parties ont disparues? Quelles sont conservées?
2. 阅读Mastra 文档――将同一个循环移植到Mastra――: Quelle est la différence entre l'utilisation de Zod et la définition du type sans ?
3. 基准测试: Dans votre technique中测量智能体实例化延迟── Agno's 2 microseconds est-il important pour votre charge de travail ?
4. 设计迁移: si CrewAI fonctionne déjà dans Python, migrer à Agno va détruire quoi ?
5. 阅读 Mastra de `ee/`Quelles restrictions affecteront la version ouverte de la licence ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Agno | “快速 Python 智能体” | 按会话组织的无状态智能体运行时 |
| Mastra | “Vercel AI SDK 上的 TypeScript 智能体” | 智能体 + 工具 + 工作流 + 模型路由器 |
| 统一模型路由器（Unified Model Router） | “多提供商访问” | 通过单个客户端访问 94 家提供商的 3,300 多个模型 |
| 组合存储（Composite storage） | “多个后端” | 记忆、工作流、可观测性分别写入不同存储 |
| Mastra Studio | “本地调试器” | 在 localhost:4111 提供用于检查智能体内部状态的界面 |
| 源码可见（Source-available） | “不是开源软件” | 许可证允许阅读源码，但限制商业使用 |

## 延伸阅读(Profondir la lecture)

- [Agno Agent Framework 文档](https://www.agno.com/agent-framework): performance objectif  FastAPI 集成
- [Mastra 文档](https://mastra.ai/docs)Les éléments de base: serveur adaptateur, modèle routeur
- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview): un programme de remplacement
- [Comet Opik](https://www.comet.com/site/products/opik/)Les résultats de la recherche sur le sujet
