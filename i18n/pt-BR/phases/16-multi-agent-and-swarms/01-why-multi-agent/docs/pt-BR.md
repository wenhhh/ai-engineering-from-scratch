# Por que usar multi-inteligência?

> Quando um corpo inteligente (Agente) atinge a fronteira de capacidade, a prática do inteligência não é mudar para um corpo inteligente maior, mas usar mais inteligência.

**Type:** Learn
**Languages:** TypeScript
**Prerequisites:** Phase 14 智能体工程（Agent Engineering）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Identificar o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente, incluindo o limite máximo de capacidade de um único agente.
- Comparar padrão de arranjo: fluid line,并行扇出,监督者,层级结构,并为给定任务结构选择合适模式
- 设计具有明确角色边界、共享状态 (sistema de comunicação)
- Análise da complexidade de vários inteligentes ([[tardão]], custo]], dificuldade de teste) e da simplicidade de um único inteligente

## 问题(O problema)

Você na fase 14 construiu um único corpo inteligente. Ele pode trabalhar: ler documentos, executar ordens, convocar API, e fazer inferências sobre os resultados.

智能体应付不来了── isto não é por causa do grande modelo de linguagem, mas sim por causa da tarefa que vai além do processo de um único ciclo de inteligência.

É o limite máximo da capacidade de um único corpo inteligente. Se a missão tiver as seguintes exigências, você vai encontrá-la:

- **上下文超出单个窗口的容量**:读取 50 个文件会突破 200k 词元(Token)
- **不同阶段需要不同专业能力**: Instituto requer de palavras de sugestão e código gerar diferente
- **工作可以并行执行**Por que mais é que eu tenho que ler três documentos ao mesmo tempo?

## 概念(O conceito)

### 单智能体能力上限 (O teto de um agente único)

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

Três aspectos:

1. **上下文饱和（Context saturation）**Até a 30a rodada, o conteúdo dos documentos, as ordens de saída e as conclusões anteriores já ocupavam 150 mil palavras.

2. **角色混淆（Role confusion）**O sistema de instruções diz que você é um pesquisador, um programador, um revisor e um testador, e o resultado é que o estudo do sistema inteligente faz metade, escreve metade, o teste é sempre impossível.

3. **串行瓶颈（Sequential bottleneck）**O que é um sistema de gestão de dados?

### 多智能体解决方案 (A Solução Multi-Agenta)

拆分工作── distribuir um trabalho para cada organismo inteligente, uma janela de texto acima e abaixo, bem como um sistema de instruções para esse trabalho:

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

Cada corpo inteligente tem:
- 聚焦的系统提示词(你是代码评审员──你的唯一工作是找出缺陷──)
-  própria  上下文窗口( não contaminado pelo conteúdo do trabalho de outros inteligentes)
- 明确的输入输出契约(接收研究笔记,输出代码)

### 采用这种方式的真实系统(Real Sistemas Que Fazem Isto)

**Claude Code 子智能体（Subagent）**:Claude Código `Task`创建子智能体时,会为其有限任务范围──父智能体保持自己下文整洁,子智能体专注完成工作并回归摘要──

**Devin**O programa de desenvolvimento de um sistema de gestão de dados e de dados é um dos principais projetos de desenvolvimento de um sistema de gestão de dados e de dados.

**多智能体编码团队（SWE-bench）**O estudo foi realizado em um estudo de dados sobre o uso de sistemas de desempenho de pontuação em sistemas de desempenho de pontuação de pesquisadores.

**ChatGPT Deep Research**E assim, a criação de vários search inteligentes, cada um explorando diferentes ângulos, e então combinando os resultados.

### O Espectro

O multi-inteligente não é a escolha dele, mas uma sequência de linhas:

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

**单智能体（Single agent）**: um ciclo ∙ um suporte, adaptado a simples tarefas ∙

**子智能体（Subagents）**O código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código

**流水线（Pipeline）**O resultado da pesquisa foi o resultado de um estudo realizado em uma área de pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesquisa em pesada em pesada em pesada em pesada em pesada em pesada em pesada em pesada em pesada em pesada em pesada em pesada em pesada.

**团队（Team）**O que é que é o "conjunto de um grupo de músicos" (como o "Consultado de músicos")?

**群体（Swarm）**Muitos organismos inteligentes compartilham o mesmo estado, sem organizadores fixos.

### 四种多智能体模式 (Os quatro padrões multi-agentes)

#### 模式 1: fluid line (pipelina)

```
输入 ──▶ 智能体 A ──▶ 智能体 B ──▶ 智能体 C ──▶ 输出
          （研究）     （编码）     （审查）
```

Cada corpo inteligente transforma dados e transmite para o seguinte ciclo. Este modelo é fácil de entender; uma fase de fracasso impede a outra fase.

#### 模式 2:扇出 / 扇入(Fan-out / Fan-in)

```
                ┌──▶ 智能体 A ──┐
                │                │
输入 ──▶ 拆分 ──┼──▶ 智能体 B ──┼──▶ 合并 ──▶ 输出
                │                │
                └──▶ 智能体 C ──┘
```

Colocar o trabalho em função do corpo inteligente, reajustar o resultado.

#### 模式 3:编排者与工作者 (Orquestra-Trabalhador)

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

O organizador, com capacidade de julgamento, decide o que fazer, vai enviar o trabalho ao trabalhador, e o resultado é completo.

#### Modelo 4:对等群体 (Peer Swarm)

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

Não há um centro de coordenação.

### 何时不应使用多智能体 ((quando não usar Multi-Agent)

O multi-inteligente corporal aumenta a complexidade. Cada mensagem entre os cinco inteligentes pode tornar-se um ponto de falha.

**以下情况应继续使用单智能体：**
- 任务能放进一个上下文窗口 (jobs) 工作数据少于约100k 词元)
- Não é necessário para diferentes fases usar diferentes sistemas de palavras
- 串行执行已经足够快
- 任务足够简单, separação de custos

**复杂性的代价：**
- Cada limite do corpo inteligente é uma compressão com perda: A completa sobre a seguinte é gerada como uma mensagem enviada para B.
- 协调逻辑(谁做什么、何时做、按什么顺序) em si mesma é a fonte de deficiência
- 延迟增加:N 个智能体 significa pelo menos N 次串行 LLM 调用; necessidade de voltar a conversar
- 成本成倍增加: cada corpo inteligente independente consumo

經驗法则: Se uma tarefa requer menos de 20 vezes de ferramenta, e pode colocar em 100k 词元, continua a usar um único corpo inteligente.

```figure
swarm-messages
```

## 动手实现(Construir)

### 第 1 步:过载的单智能体 (O Agente Único sobrecarregado)

O seguinte sistema inteligente tenta organizar tudo. Ele possui uma grande estrutura de dados, bem como uma janela de código e avaliação que também abrange:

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

Esta é a questão da prática:
- O conteúdo da janela de cima e baixo cresce e cresce com o progresso da fase.
- 系统提示词过于通用, não pode ser dirigido a cada fase de formação.
- Não há nenhuma execução.

### 第 2 步:专职智能体(Agentes Especialistas)

Agora, vai haver trabalho, cada corpo inteligente só tem uma tarefa:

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

Cada corpo inteligente especializado tem um ponto de referência focado, e obtém apenas o que é necessário para entrar em sua caixa de dados.

### 第 3 步: através de mensalidades coordenações

通過显式消息传递(Message passing) 连接各个专职智能体:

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

Cada organismo inteligente recebe apenas mensagens enviadas para si mesmo, não contaminará a seguinte.

### 第 4 步:比较(Compare)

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

A versão do multi-inteligente consome mais palavras-chave (três vezes em um processo de aprendizagem independente), mas cada um dos seus componentes é perfeitamente perfeito.

## 实际应用(Use It)

Este curso fornece um dicionário de sugestões para determinar quando utilizar o multi-inteligente.`outputs/prompt-multi-agent-decision.md`- Não.

## 练习(Exercícios)

1. Adicionar o quarto especial:  testeiro recebe o código do editor e o feedback do revisor, e depois escreve o teste
2. 修改流水线, permitir que o revisor possa reproduzir o código, formar um ciclo de modificação (maximum 2 rounds)
3. O que é o problema é que o sistema de gestão de dados é um sistema de gestão de dados que permite a gestão de dados e de dados.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 群体（Swarm） | “AI 智能体的集体意识” | 一组共享状态、没有固定领导者的对等智能体。行为由局部交互涌现。 |
| 编排者（Orchestrator） | “老板智能体” | 工具包括创建和管理其他智能体的智能体。它负责规划与委派，但未必亲自执行工作。 |
| 协调器（Coordinator） | “交通警察” | 按规则在智能体之间路由消息的非智能体组件（通常只是代码，而非 LLM）。 |
| 共识（Consensus） | “智能体达成一致” | 要求多个智能体先达成一致才能继续的协议，用于解决输出冲突。 |
| 涌现行为（Emergent behavior） | “智能体自己想明白了” | 由智能体交互产生、未经显式编程的系统级模式，可能有益，也可能有害。 |
| 扇出 / 扇入（Fan-out / fan-in） | “智能体的映射归约” | 把任务拆给并行智能体（扇出），再合并它们的结果（扇入）。 |
| 消息传递（Message passing） | “智能体相互交流” | 智能体间的通信机制：从一个智能体向另一个发送结构化数据，取代共享上下文窗口。 |

## 延伸阅读(Ler mais)

- [新兴 AI 智能体架构全景（The Landscape of Emerging AI Agent Architectures）](https://arxiv.org/abs/2409.02977):多智能体模式综述
- [AutoGen：赋能下一代 LLM 应用（AutoGen: Enabling Next-Gen LLM Applications）](https://arxiv.org/abs/2308.08155)O quadro de diálogo multi-inteligente da Microsoft
- [Claude Code 子智能体文档（Claude Code subagents documentation）](https://docs.anthropic.com/en/docs/claude-code)O código de claude  como passar a tarefa 委派工作
- [CrewAI 文档（CrewAI documentation）](https://docs.crewai.com/): Framework de múltiplos inteligentes baseados em papéis
