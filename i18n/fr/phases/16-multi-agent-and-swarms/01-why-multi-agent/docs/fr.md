# Pourquoi utiliser du multi-intelligent ?

> Lorsqu'un agent rencontre la limite de capacité, la pratique du sage ne se transforme pas en un plus grand, mais en plus grand.

**Type:** Learn
**Languages:** TypeScript
**Prerequisites:** Phase 14 智能体工程（Agent Engineering）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Identifier la capacité de l'unité intelligente (en anglais seulement) et l'expérience de l'unité (en anglais seulement)
- Comparer le modèle de rédaction avec le modèle d'orchestration: flux de l'eau, l'équipement de l'équipement et le modèle de la structure de niveau, l'équipement et le modèle de la structure de tâche
- 设计具有明确角色边界、共享状态(partagé état) 和通信契约(Contract de communication) du système multi-intelligente
- Analyse de la complexité de plusieurs organes intelligents  (tard, coût, difficulté de réparation) et de la simplicité d'un seul organes intelligents

## 问题(Le problème)

Vous avez construit un seul corps intelligent à la phase 14. Il peut travailler: lire des fichiers, exécuter des commandes, utiliser une API, et faire des recherches sur les résultats.

Le système de gestion de l'intelligence n'est pas en train de se développer. Ce n'est pas parce que le modèle de langage est en train de se développer, mais parce que le système de gestion de l'intelligence est en train de se développer.

C'est la limite de la capacité du seul intelligent. Si une tâche a les exigences suivantes, vous y arriverez.

- **上下文超出单个窗口的容量**:读取 50 个文件会突破 200k 词元(Token)
- **不同阶段需要不同专业能力**: recherche nécessite des conseils différents de la génération de code
- **工作可以并行执行**Pour pouvoir lire trois documents en même temps, pourquoi faire encore une lecture ?

## 概念(Le concept)

### 单智能体能力上限 (Le plafond de l'agent unique)

单智能体只有一个循环、一个上下文窗口和一个系统提示词(System prompt) ――如下图所示:

```
┌─────────────────────────────────────────┐
│          单智能体（SINGLE AGENT）        │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │      上下文窗口（Context Window） │  │
│  │                                   │  │
│  │  研究笔记                         │  │
│  │  + 代码文件                       │  │
│  │  + 测试输出                       │  │
│  │  + 审查反馈                       │  │
│  │  + API 文档                       │  │
│  │  + ...                            │  │
│  │                                   │  │
│  │  ██████████████████████ 已满 ███   │  │
│  └───────────────────────────────────┘  │
│                                         │
│  一个系统提示试图覆盖                   │
│  研究 + 编码 + 审查 + 测试              │
│                                         │
│  结果：每个方面都表现平庸               │
└─────────────────────────────────────────┘
```

Trois aspects sont concernés:

1. **上下文饱和（Context saturation）**Les résultats de la première série ont été négligés.

2. **角色混淆（Role confusion）**Le système de référence est le système de référence de la recherche et de la rédaction de code.

3. **串行瓶颈（Sequential bottleneck）**Le programme de formation est un programme de formation de formation professionnelle.

### 多智能体解决方案 (la solution multi-agent)

拆分工作── pour chaque organe intelligent, une tâche, une fenêtre de texte ci-dessus, ainsi qu'un système de suggestions pour cette tâche:

```
┌──────────────────────────────────────────────────────────┐
│                  编排器（ORCHESTRATOR）                  │
│                                                          │
│  “构建用于用户管理的 REST API”                           │
│                                                          │
│         ┌──────────┬──────────┬──────────┐               │
│         │          │          │          │               │
│         ▼          ▼          ▼          ▼               │
│   ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│   │  研究者  │ │  编码者  │ │  审查者  │ │  测试者  │     │
│   │          │ │          │ │          │ │          │     │
│   │ 阅读     │ │ 根据     │ │ 检查     │ │ 运行     │     │
│   │ 文档，   │ │ 研究     │ │ 代码     │ │ 测试，   │     │
│   │ 寻找     │ │ 和规范   │ │ 质量，   │ │ 报告     │     │
│   │ 模式     │ │ 编写     │ │ 发现     │ │ 结果     │     │
│   │          │ │ 代码     │ │ 缺陷     │ │          │     │
│   └─────┬────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘     │
│         │           │            │            │          │
│         └───────────┴────────────┴────────────┘          │
│                          │                               │
│                       合并结果                           │
└──────────────────────────────────────────────────────────┘
```

Chaque corps intelligent a:
- 聚焦的系统提示词(你是代码评审员──你的唯一工作是找出缺陷──)
-  propre 上下文窗口( ne pas contaminé contenu du travail d'autres intelligents)
- 明确的输入输出契约(接收研究笔记,输出代码)

### 采用这种方式的真实系统(Real Systems qui font cela)

**Claude Code 子智能体（Subagent）**:Claude Code Utilisation `Task`创建子智能体时,会为其有限任务范围──父智能体保持自己下文整洁,子智能体专注完成工作并回归摘要──

**Devin**Les projets de programmation sont en cours de réalisation et seront réalisés en deux phases:

**多智能体编码团队（SWE-bench）**:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:SWE-bench:Swe-bench:Swe-bench:Swe-bench:Swe-bench:Swe-bench:Swe-bench:Swe-bench:Swe-bench

**ChatGPT Deep Research**:并行创建多搜智能体, chacun explorer différents angles, puis compléter les résultats

### Le spectre

Le multi-intelligent n'est pas le choix de celui-ci, mais un ensemble de lignées:

```
简单 ──────────────────────────────────────────────── 复杂

 单个         子智能体      流水线         团队         群体
 智能体

 ┌───┐       ┌───┐        ┌───┐───┐    ┌───┐───┐    ┌─┐┌─┐┌─┐
 │ A │       │ A │        │ A │ B │    │ A │ B │    │ ││ ││ │
 └───┘       └─┬─┘        └───┘─┬─┘    └─┬─┘─┬─┘    └┬┘└┬┘└┬┘
               │                │        │   │       ┌┴──┴──┴┐
             ┌─┴─┐          ┌───┘───┐    │   │       │ 共享  │
             │ a │          │ C │ D │  ┌─┴───┴─┐    │ 状态  │
             └───┘          └───┘───┘  │  消息  │    └───────┘
                                       │  总线  │
 1 个循环    父任务 +     逐阶段        │        │    N 个对等体，
 1 个上下文  子任务       执行          └────────┘    涌现行为
                                        显式角色
```

**单智能体（Single agent）**Un cycle, un conseil, adapté à une simple tâche.

**子智能体（Subagents）**Le code de Claude adopte cette méthode.

**流水线（Pipeline）**Le projet de recherche est en cours de réalisation.

**团队（Team）**Le groupe de travail est composé de deux groupes:

**群体（Swarm）**Les systèmes intelligents sont des systèmes de communication qui sont en phase avec les autres systèmes intelligents.

### Les quatre modèles multi-agents)

#### 模式 1: flux de l'eau

```
输入 ──▶ 智能体 A ──▶ 智能体 B ──▶ 智能体 C ──▶ 输出
          （研究）     （编码）     （审查）
```

Chaque transfert de données est transmis par un système intelligent. Ce modèle est facile à comprendre.

#### 模式 2: Fan-out / Fan-in)

```
                ┌──▶ 智能体 A ──┐
                │                │
输入 ──▶ 拆分 ──┼──▶ 智能体 B ──┼──▶ 合并 ──▶ 输出
                │                │
                └──▶ 智能体 C ──┘
```

Pour les tâches de décomposition, il est nécessaire de faire une réintégration.

#### 模式 3:编排者与工作者 (Orchestratrice-travailleur)

```
                    ┌──────────┐
                    │  编排器  │
                    └──┬───┬───┘
                  任务 │   │ 任务
                 ┌─────┘   └─────┐
                 ▼               ▼
           ┌──────────┐   ┌──────────┐
           │ 工作者 A │   │ 工作者 B │
           └──────────┘   └──────────┘
```

L'éditeur possédant la capacité de jugement décide de quoi faire, sera envoyé au travailleur (la travailleuse), et le résultat est global.

#### 模式 4:对等群体(Peer Swarm)

```
         ┌───┐ ◄──── 消息 ───▶ ┌───┐
         │ A │                  │ B │
         └─┬─┘                  └─┬─┘
           │                      │
      消息 │    ┌───────────┐     │ 消息
           └───▶│   共享    │◄────┘
                │   状态    │
           ┌───▶│  / 队列   │◄────┐
           │    └───────────┘     │
      消息 │                      │ 消息
         ┌─┴─┐                  ┌─┴─┐
         │ C │ ◄──── 消息 ───▶ │ D │
         └───┘                  └───┘
```

没有中心编排者──智能体之间进行对等通信(Peer-to-peer), la prise de décision émerge dans les interactions── ce modèle est plus difficile à modifier, mais peut être étendu à de nombreux intelligents──

### 何时不应使用多智能体 (Quand ne pas utiliser Multi-Agent)

Les messages sont devenus plus complexes. Les messages sont devenus plus complexes.

**以下情况应继续使用单智能体：**
- 任务能放进一个上下文窗口(工作数据少于约100k 词元)
- Il n'est pas nécessaire d'utiliser différents systèmes de mots
- 串行执行已经足够快
-  tasse assez simple, décomposer les dépenses dépassant la valeur

**复杂性的代价：**
- Chaque bordure du corps intelligent est une compression perdue: A est complètement sous-représenté par B.
- 协调逻辑(谁做什么、何时做、按什么顺序) elle-même est la source de la défaillance
- 延迟增加: N 个智能体 signifie au moins N fois en série LLM 调用; besoin de revenir en échange
- 成本成倍增加: chaque organe intelligent consomme indépendant

经验法则: Si une tâche nécessite moins de 20 fois de réparation, et peut contenir 100 000 mots, continuez à utiliser un seul corps intelligent.

```figure
swarm-messages
```

## 动手实现(Cachez-le)

### 第 1 步: le seul agent surchargé)

Les systèmes intelligents suivants tentent de tout organiser. Ils ont un large système de suggestions, ainsi qu'une fenêtre de recherche, de code et d'évaluation en même temps:

```typescript
type AgentResult = {
  content: string;
  tokensUsed: number;
  toolCalls: number;
};

async function singleAgentApproach(task: string): Promise<AgentResult> {
  const systemPrompt = `You are a full-stack developer. You must:
1. Research the requirements
2. Write the code
3. Review the code for bugs
4. Write tests
Do ALL of these in a single conversation.`;

  const contextWindow: string[] = [];
  let totalTokens = 0;
  let totalToolCalls = 0;

  const research = await fakeLLMCall(systemPrompt, `Research: ${task}`);
  contextWindow.push(research.output);
  totalTokens += research.tokens;
  totalToolCalls += research.calls;

  const code = await fakeLLMCall(
    systemPrompt,
    `Given this research:\n${contextWindow.join("\n")}\n\nNow write code for: ${task}`
  );
  contextWindow.push(code.output);
  totalTokens += code.tokens;
  totalToolCalls += code.calls;

  const review = await fakeLLMCall(
    systemPrompt,
    `Given all previous context:\n${contextWindow.join("\n")}\n\nReview the code.`
  );
  contextWindow.push(review.output);
  totalTokens += review.tokens;
  totalToolCalls += review.calls;

  return {
    content: contextWindow.join("\n---\n"),
    tokensUsed: totalTokens,
    toolCalls: totalToolCalls,
  };
}
```

Ce type de pratique:
- Le contenu de la fenêtre de l'article suivant a augmenté au fil des étapes de la mise en œuvre et de la mise en œuvre.
- Le système de prédication est trop général, il est impossible de s'attaquer à chaque étape de la formation.
- Il n'y a pas de suite.

### 第 2 步:专职智能体(Agent spécialiste)

Maintenant, le travail sera démantelé, chaque organe intelligent ne sera responsable qu'un seul travail:

```typescript
type SpecialistAgent = {
  name: string;
  systemPrompt: string;
  run: (input: string) => Promise<AgentResult>;
};

function createSpecialist(name: string, systemPrompt: string): SpecialistAgent {
  return {
    name,
    systemPrompt,
    run: async (input: string) => {
      const result = await fakeLLMCall(systemPrompt, input);
      return {
        content: result.output,
        tokensUsed: result.tokens,
        toolCalls: result.calls,
      };
    },
  };
}

const researcher = createSpecialist(
  "researcher",
  "You are a technical researcher. Read documentation, find patterns, and summarize findings. Output only the facts needed for implementation."
);

const coder = createSpecialist(
  "coder",
  "You are a senior TypeScript developer. Given requirements and research notes, write clean, tested code. Nothing else."
);

const reviewer = createSpecialist(
  "reviewer",
  "You are a code reviewer. Find bugs, security issues, and logic errors. Be specific. Cite line numbers."
);
```

Chaque corps intelligent spécialisé a un langage de pointe et ne contient que les éléments de référence nécessaires à l'entrée.

### 第 3 步: par le biais de messages coordonnés

通过显式消息传递(Message passing) 连接各个专职智能体:

```typescript
type AgentMessage = {
  from: string;
  to: string;
  content: string;
  timestamp: number;
};

async function multiAgentApproach(task: string): Promise<AgentResult> {
  const messages: AgentMessage[] = [];
  let totalTokens = 0;
  let totalToolCalls = 0;

  const researchResult = await researcher.run(task);
  messages.push({
    from: "researcher",
    to: "coder",
    content: researchResult.content,
    timestamp: Date.now(),
  });
  totalTokens += researchResult.tokensUsed;
  totalToolCalls += researchResult.toolCalls;

  const coderInput = messages
    .filter((m) => m.to === "coder")
    .map((m) => `[From ${m.from}]: ${m.content}`)
    .join("\n");

  const codeResult = await coder.run(coderInput);
  messages.push({
    from: "coder",
    to: "reviewer",
    content: codeResult.content,
    timestamp: Date.now(),
  });
  totalTokens += codeResult.tokensUsed;
  totalToolCalls += codeResult.toolCalls;

  const reviewerInput = messages
    .filter((m) => m.to === "reviewer")
    .map((m) => `[From ${m.from}]: ${m.content}`)
    .join("\n");

  const reviewResult = await reviewer.run(reviewerInput);
  messages.push({
    from: "reviewer",
    to: "orchestrator",
    content: reviewResult.content,
    timestamp: Date.now(),
  });
  totalTokens += reviewResult.tokensUsed;
  totalToolCalls += reviewResult.toolCalls;

  return {
    content: messages.map((m) => `[${m.from} -> ${m.to}]: ${m.content}`).join("\n\n"),
    tokensUsed: totalTokens,
    toolCalls: totalToolCalls,
  };
}
```

Chaque organe intelligent ne reçoit que ses propres messages, ne seront pas contaminés par les données ci-dessous.

### 第 4 步: Comparer

```typescript
async function compare() {
  const task = "Build a rate limiter middleware for an Express.js API";

  console.log("=== Single Agent ===");
  const single = await singleAgentApproach(task);
  console.log(`Tokens: ${single.tokensUsed}`);
  console.log(`Tool calls: ${single.toolCalls}`);

  console.log("\n=== Multi-Agent ===");
  const multi = await multiAgentApproach(task);
  console.log(`Tokens: ${multi.tokensUsed}`);
  console.log(`Tool calls: ${multi.toolCalls}`);
}
```

La version multi-intelligents consomme plus de mots-clés (en anglais: 多智能体版本 consomme plus de mots-clés) mais chaque élément de l'élément intelligent est plus propre.

## 实际应用(Utilisez-le)

Le cours de formation est un outil de formation qui permet de déterminer le moment où l'on utilise un corps multi-intelligent.`outputs/prompt-multi-agent-decision.md`Il y a une autre.

## 练习(Les exercices)

1. 添加第四专职智能体:测试员接收编辑者的代码和评审员的反, puis rédiger un test
2. 修改流水线, permettre à l'équipe d'évaluation de transférer le codeur, formant un cycle de modification (maximum 2 rounds)
3. Réglage des flux d'eau en émetteurs: Réglage des flux d'eau en émetteurs de données, Réglage des flux d'eau en émetteurs de données, Réglage des flux d'eau en émetteurs de données, Réglage des flux d'eau en émetteurs de données, Réglage des flux d'eau en émetteurs de données, Réglage des flux d'eau en émetteurs de données, Réglage des flux d'eau en émetteurs de données, Réglage des flux d'eau en émetteurs de données, Réglage des émetteurs de données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage des données, Réglage de référence.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 群体（Swarm） | “AI 智能体的集体意识” | 一组共享状态、没有固定领导者的对等智能体。行为由局部交互涌现。 |
| 编排者（Orchestrator） | “老板智能体” | 工具包括创建和管理其他智能体的智能体。它负责规划与委派，但未必亲自执行工作。 |
| 协调器（Coordinator） | “交通警察” | 按规则在智能体之间路由消息的非智能体组件（通常只是代码，而非 LLM）。 |
| 共识（Consensus） | “智能体达成一致” | 要求多个智能体先达成一致才能继续的协议，用于解决输出冲突。 |
| 涌现行为（Emergent behavior） | “智能体自己想明白了” | 由智能体交互产生、未经显式编程的系统级模式，可能有益，也可能有害。 |
| 扇出 / 扇入（Fan-out / fan-in） | “智能体的映射归约” | 把任务拆给并行智能体（扇出），再合并它们的结果（扇入）。 |
| 消息传递（Message passing） | “智能体相互交流” | 智能体间的通信机制：从一个智能体向另一个发送结构化数据，取代共享上下文窗口。 |

## 延伸阅读(Profondir la lecture)

- [新兴 AI 智能体架构全景（The Landscape of Emerging AI Agent Architectures）](https://arxiv.org/abs/2409.02977):多智能体模式综述
- [AutoGen：赋能下一代 LLM 应用（AutoGen: Enabling Next-Gen LLM Applications）](https://arxiv.org/abs/2308.08155)Le cadre de dialogue multi-intelligents de Microsoft
- [Claude Code 子智能体文档（Claude Code subagents documentation）](https://docs.anthropic.com/en/docs/claude-code)Claude Code 如何通过任务委派工作
- [CrewAI 文档（CrewAI documentation）](https://docs.crewai.com/): cadre multi-intelligente basé sur le rôle
