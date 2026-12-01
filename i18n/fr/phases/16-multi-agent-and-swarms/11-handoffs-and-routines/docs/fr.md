# 交接与例程:无状态编排  Rendez-vous et routines  Orchestration sans État)

> OpenAI Swarm (en anglais: OpenAI Swarm) est une société de communication qui a créé un réseau de réseaux sociaux.**例程（Routine）**, qui est l'instruction + 工具 du système de prédication;**交接（Handoff）**, est le référencement le plus clair, tout le code source est seulement quelques centaines de pages. Le mode est très répandu, car le référencement est généralement  智能体 = 提示词 + 工具; 交接 = 返回智能体的函数── donc la limite est l'état, la mémoire est responsable du référencement.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(Problem)

Chaque cadre multi-intelligents exige d'apprendre son DSL: Longgraph 节点和边、CrewAI 团队和任务、AutoGen GroupChat 和管理者──DSL est un véritable abstrait, mais il faut que les choses apparaissent plus lourdes que les besoins réels──

Swarm contraste avec son mode de vie, utilise le modèle déjà existant pour la capacité de manipulation de l'outil.

## 概念(Concept)

### 两种原语(Deux primitifs)

**例程（Routine）。**定义智能体角色和可用工具的系统提示词,可视为一组有限范围的指令:你是分流智能体;若用户询问退款,交接给退款智能体──

**交接（Handoff）。**智能体可调调、返回新代理对象的工具──Swarm 运行时检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测

C'est tout le résumé.

```
def transfer_to_refunds():
    return refund_agent  # Swarm sees Agent return → switch active agent

triage_agent = Agent(
    name="triage",
    instructions="Route the user to the right specialist.",
    functions=[transfer_to_refunds, transfer_to_sales, transfer_to_support],
)
```

Répartition de l'outil de communication en ligne

### Pourquoi est-ce que c'est viral ?

- **小型 API。**Il faut apprendre deux concepts.
- **复用模型已有能力。**Les outils de chaque service a atteint le niveau de production.
- **没有状态机负担。**Il n'y a pas besoin de décrire le tableau;

### 无状态权衡 (Le commerce des apatrides)

Swarm 明确在运行之间无状态――框架运行中保存消息历史,但不持久化任何内容――记忆、连续性、长任务都由调用者负责──

L'un des principaux changements du KSD (OpenAI Agents SDK) de 2025 est celui-ci: maintenir le lien avec le langage original, tout en augmentant le management, le mécanisme de protection et le suivi de l'information.

### Swarm/交接何时适合 (Quand le Swarm/hands fit)

- **分流模式（Triage patterns）。**Un réseau intelligent donne un routeur à un réseau intelligent spécialisé.
- **基于技能的交接。** tâches nécessitent un code pour employer des éditeurs, nécessitent une recherche pour employer des chercheurs.
- **短而有界的对话。**客服、常见问题到工单、简单工作流──

### Les difficultés de l'escargot

- **有共享记忆的长会话。**交接将对话状态重设为新智能体提示词加历史──没有调用者管理的记忆,就没有跨智能体持久状态──
- **并行执行。**交接每次只换一个活动智能体――并行需要调用者编排多次 Swarm 运行――
- **审计与重放。**无状态运行难以精确重放;LLM 交接选择不确定性──

### OpenAI Agents SDK(2025 年 3 月 / mars 2025)

Produit et production

- **会话状态（Session state）。**跨运行持久对话线程──
- **防护机制（Guardrails）。**输入输出验证子──
- **追踪（Tracing）。**记录 chaque fois que les outils sont utilisés et communiqués.
- **交接过滤器（Handoff filters）。**- Je suis en train de faire une petite histoire.

Le lien original est conservé, ce qui augmente la fonction de production facile à utiliser.

### Swarm et groupeChat(Swarm vs groupeChat)

Ils utilisent tous les deux le programme de la loi.**谁选下一位**Il n' y a pas de différence:

- Groupe Chat: externes sélectionneurs (FUNCTION ou LLM)
- Swarm: 当前智能体通过交接工具选择继任者──

Le groupe est le responsable de la décision de l'activité. Le groupe est le responsable de la décision de l'activité.`GroupChatManager`Il y a une autre.

```figure
sw-handoff-routing
```

## 动手实现(Cachez-le)

`code/main.py`De la réalisation de Zéro:agent, données, mécanisme de communication, outils de retour, agent, etc.

演示:分流智能体路由给退款、销售或支持专职智能体── chacun possède des outils, fonctionne en cycle d'impression chaque fois qu'il est connecté──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Utilisez-le)

`outputs/skill-handoff-designer.md`Pour déterminer les tâches de conception des liens: quels sont les liens intelligents que chacun peut utiliser, quels sont les liens de transfert, quels sont les liens ci-dessous.

## 交付成果(Envoyez-le)

检查清单:

- **交接日志。**Chaque contact écrit contient des sources intelligentes, des objectifs intelligents, des événements de suivi.
- **上下文转移规则。**Je décide de transférer l'histoire complète.
- **交接防护机制。**Les connexions à des outils différents doivent être certifiées, sinon les connexions à des outils différents doivent être certifiées.
- **循环检测。**∆ Les deux corps intelligents se sont réunis en raison d'une faille commune; avec un simple test de contrôle de la dernière phase K.
- **兜底智能体。**目標不存在時, retourner à un corps intelligent.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, pour le deuxième cycle de l'activité, le retour de l'intelligence est confirmé.
2. 增加循环检测规则: avec les deux intelligents corps continuellement connectés 3 fois on forcément retrait, conception 底行为──
3. 阅读 OpenAI Agents SDK 交接过器文档──实现交接时摘要:移交方先把上下文压缩为要点摘要,再让接收方接管──
4. Comparer Swarm 交接与 GroupChatManager 选择器──哪种模式使提示词注入更严重,为什么?
5. 阅读 Swarm示例指南(https://developers.openai.com/cookbook/examples/orchestrating_agents），指出OpenAI Agents SDK  changer ou conserver un seul ou plusieurs choix de conception  Swarm

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 例程（Routine） | “智能体提示词” | 系统提示词 + 工具列表，定义角色和可用交接。 |
| 交接（Handoff） | “转给另一个智能体” | 活动智能体可调用、返回新 Agent 的工具，运行时切换活动智能体。 |
| 无状态（Stateless） | “运行间没有记忆” | Swarm 不持久化任何内容，记忆由调用者负责。 |
| 活动智能体（Active agent） | “现在谁在说” | 当前持有对话的智能体，交接改变它。 |
| 上下文转移（Context transfer） | “交接带走什么” | 接收智能体可见历史的策略：完整、最近 N 条或摘要。 |
| 交接循环（Handoff loop） | “智能体来回推” | 两个智能体不断交回彼此的故障模式。 |
| OpenAI Agents SDK | “生产级 Swarm” | 2025 年 3 月继任者，在交接原语之上增加会话、防护、追踪。 |
| 交接过滤器（Handoff filter） | “转移关卡” | SDK 在交接边界检查和修改上下文的功能。 |

## 延伸阅读(Profondir la lecture)

- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents: Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents): référence à l'explication
- [OpenAI Swarm 仓库（repo）](https://github.com/openai/swarm): conservation de concept référence de réalisation initiale
- [OpenAI Agents SDK 文档（docs）](https://openai.github.io/openai-agents-python/): fournir des entretiens et des suivis
- [Anthropic Claude 交接说明（handoff-in-Claude notes）](https://docs.anthropic.com/en/docs/claude-code)Claude Code 子 intelligent corps comment passer `Task`Utiliser un modèle similaire
