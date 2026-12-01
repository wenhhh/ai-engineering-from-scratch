# SDK OpenAI Agents:交接、护与追踪(Mantenages, garde-filles, suivi)

> Le SDK d'agents OpenAI est basé sur le framework de l'API de réponses à haute fréquence. Il contient cinq éléments de base: intelligent corps (Agent) 交接 (Handoff) 护 (Guardrail) 会话 (Session) 追踪 (Tracking) 交接 (Special) 交接) `transfer_to_<agent>`Les outils de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 06（工具使用）
**Time:** 约 75 分钟

## Objectifs d'apprentissage)

- 列出 OpenAI Agents SDK's 5 éléments de base:
- 解释交接:为何将它建模为工具、模型看的名称形式,以及上下文如何转移──
- 区分输入护、输出护和工具护; expliquer `run_in_parallel`Avec le mode de blocage.
- Utilisation des normes pour réaliser le contenu de la mise en relation, du suivi et de la traçabilité.

## 问题(Le problème)

Les systèmes intelligents qui ne peuvent pas être clairement délégués à un travail, finissent par mettre tout le contenu dans un seul mot. Les systèmes intelligents qui manquent de protection peuvent divulguer des informations d'identité personnelle.

## 概念(Le concept)

### 五种基本构件 (cinq primitives)

1. **智能体（Agent）。**Le modèle de langue est le plus grand.
2. **交接（Handoff）。**Envoyer des tâches à un autre corps intelligent.`transfer_to_<agent_name>`De l'outil
3. **护栏（Guardrail）。**校验输入 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输入 (), 输入 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输入 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出 (), 输出) 输出 (), 输出 (), 输出) 输出 (), 输入) 输入 (), 输入) 输入 (), 输入) 输入 (), 输入) 输入 (), 输入) 输入 (), 输入) 输入 (), 输入) 输入) 输入 (), 输入) 输入) 输入 (), 输入) 输入 (), 输入) 输入) 输入 (), 输入) 输入) 输入 (), 输入) 输入) 输入 (), 输入) 输入) 输入 (
4. **会话（Session）。**Autonomie maintenance de l'histoire du dialogue
5. **追踪（Tracing）。**Pour le LLM, les outils sont utilisés, les contacts et les enregistrements de transition sont intégrés.

### 作为工具的交接 (en tant qu'outils)

模型会在工具列表中看到 `transfer_to_billing_agent`❖调用它会通知运行时执行以下操作:

1. 复制对话上下文                                                                                                                                                                                                                                                            `nest_handoff_history`Je vais le plier.
2. Utiliser l'instruction initiale de l'objectif de l'intelligence.
3. Le but de l'intelligence continue à fonctionner.

C'est la réalisation de la production du modèle de surveillant.

### Les gardiens

Trois types:

- **输入护栏（Input guardrails）。**作用 à la première entrée de l'intelligent.  Avant toute demande de MLL 调用, refuser l'insécurité ou dépasser la portée.
- **输出护栏（Output guardrails）。**作用 à la sortie finale de l'intelligent.  Capture de PII  divulgation  stratégie de violation et de format de réponse erronée.
- **工具护栏（Tool guardrails）。**Pour chaque outil de fonctionnement, le processus de vérification des paramètres de vérification et de vérification des autorisations de vérification est effectué.

运行模式:

- **并行（Parallel）**(默认) 护 LLM avec Master LLM 同时运行,尾延迟更低.
- **阻塞（Blocking）**(le secteur de l'énergie)`run_in_parallel=False`Il est également possible de faire une demande de permis de conduire.

触发拦截时会抛出 `InputGuardrailTripwireTriggered`- Je suis là .`OutputGuardrailTripwireTriggered`Il y a une autre.

### 追踪(Résultats)

默认开启──每次 LLM 生成、工具调用、交接和护执行都发发出一个跨度──设置`OPENAI_AGENTS_DISABLE_TRACING=1`- Je suis en train de vous suivre.`add_trace_processor(processor)`Il va passer à travers le même temps à partir de votre propre bout et de l'arrière de OpenAI.

### Les séances

`Session`Pour les données à caractère personnel, le dépôt de données est effectué à partir de la date de publication.`Runner.run(agent, input, session=session)`会自动加载历史并添加新内容──

### 模式的失效点(Là où ce modèle va mal)

- **交接漂移（Handoff drift）。**智能体 A 交给 B,B 又交回 A──应添加跳数计器──
- **护栏绕过（Guardrail bypass）。**工具护 工具触发 工具内置 工具 文件读取 网页获取) nécessite une stratégie unique.
- **过度追踪（Over-tracing）。**跨度可能包含敏感内容──应结合 OTel GenAI 内容采集规则 (第 23 课),将内容存存到外部,通过ID 引用──

```figure
ae-agent-handoff
```

## 动手实现(Cachez-le)

`code/main.py`Utilisation de la norme de mise en œuvre de la forme de base du SDK:

- `Agent`- Je suis là.`FunctionTool`- Je suis là.`Handoff`(具有转移语义的函数工具)
- incluant les entrées, les sorties et les outils de calcul des fractions et des sauts`Runner`Il y a une autre.
- Utilisé pour démontrer la structure de suivi d'un simple émetteur à travers la longueur de l'onde.
- Selon les requêtes des utilisateurs, le système de contrôle de l'information est soumis à un système de contrôle de l'information ou à un système de contrôle de l'information.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

## 实际应用(Utilisez-le)

- **OpenAI Agents SDK**: pour les produits principaux d'OpenAI
- **Claude Agent SDK**(第 17 课): utilisé pour les produits de Claude
- **LangGraph**(§ 13 课): pour les situations qui nécessitent une rétablissement de l'état manifest et durable.
- **自定义实现（Custom）**Les services de télécommunication sont utilisés dans les situations qui nécessitent un contrôle précis, comme le langage, le service de télécommunication et le service de télécommunication.

## 交付成果(Envoyez-le)

`outputs/skill-agents-sdk-scaffold.md`Pour les agents SDK  appliquer à construire un cadre, contenant des systèmes intelligents, des systèmes de communication, des outils de communication et de suivi.

## 练习(Les exercices)

1. 添加交接跳数计计器:转移 N 次后拒绝继续── suivre ce comportement──
2. Il va`nest_handoff_history`实现为可选配置, before transfer 之前把此前消息折叠为一条摘要──
3. 编写一个阻塞式输出护──比较触发拦截和通过检查的提示词各自的延迟──
4. Il va`add_trace_processor`接到 JSON 日志记录器── c'est à chaque tranche de sortie quelle structure ?
5. 阅读 SDK 文档──将标准库实验程序移植到 `openai-agents-python`Quelles sont les parties qui ont été créées ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “LLM + 指令” | SDK 中的智能体类型，拥有工具和交接 |
| 交接（Handoff） | “转移” | 模型调用的工具，用于委派给另一个智能体 |
| 护栏（Guardrail） | “策略检查” | 对输入、输出或工具调用进行校验 |
| 触发线（Tripwire） | “护栏触发拦截” | 护栏拒绝时抛出的异常 |
| 会话（Session） | “历史存储” | 在运行之间持久保存的对话记忆 |
| 追踪（Tracing） | “跨度” | 对 LLM、工具、交接和护栏提供内置可观测性 |
| 阻塞式护栏（Blocking guardrail） | “顺序检查” | 先运行护栏；拦截时不浪费词元 |
| 并行式护栏（Parallel guardrail） | “并发检查” | 护栏同时运行；延迟更低，但拦截时会浪费词元 |

## 延伸阅读(Profondir la lecture)

- [OpenAI Agents SDK 文档](https://openai.github.io/openai-agents-python/)Les éléments de base:
- [Claude Agent SDK 概览](https://platform.claude.com/docs/en/agent-sdk/overview)Le programme de réaction de Claude
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents): Où est la valeur de l'utilisation de l'interface ?
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/): Agents SDK 跨度所映射的标准
