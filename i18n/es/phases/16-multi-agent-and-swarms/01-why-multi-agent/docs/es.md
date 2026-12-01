# ¿Por qué usar multi-inteligente?

> Cuando un agente se encuentra en la frontera de capacidad, la práctica de inteligencia no es cambiar a un cuerpo inteligente más grande, sino usar más cuerpos inteligentes.

**Type:** Learn
**Languages:** TypeScript
**Prerequisites:** Phase 14 智能体工程（Agent Engineering）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 识别单智能体能力上限 ()                                                                                                                                                                                                                                                         
- Comparación de los patrones de orquestación: flujo de agua, movimiento de la estructura y la estructura de nivel, y la estructura de tareas determinada.
- 设计具有明确角色边界、共享状态 (estado compartido) y通信契约 (contrato de comunicación) de un sistema multi-inteligente
- Análisis de la complejidad de múltiples cuerpos inteligentes (tardamiento, coste, dificultad de prueba) y la simplicidad de un solo cuerpo inteligente

## 问题(El problema)

En la etapa 14 se construye un único cuerpo inteligente. Puede trabajar: leer archivos, ejecutar órdenes, convocar API, y analizar los resultados. Luego, se permite que procesen una base de códigos real: 200 archivos, tres idiomas, pruebas de dependencia de la infraestructura, y antes de escribir código también se necesita estudiar API externa.

智能体应付不来了── esto no es debido al modelo de lenguaje grande, sino que la tarea va más allá de la capacidad de procesamiento de un solo ciclo de inteligencia, pero el resultado es que los tres elementos no funcionan bien.

Es el límite de la capacidad de un solo cuerpo inteligente. Siempre que la tarea tenga los siguientes requisitos, lo encontrarás:

- **上下文超出单个窗口的容量**:读取 50 个文件会突破 200k 词元(Token)
- **不同阶段需要不同专业能力**: Instituto necesita de sugerencias generar diferentes palabras y códigos
- **工作可以并行执行**¿Por qué más hacer esto?

## 概念(El concepto)

### 单智能体能力上限 (el techo de un solo agente)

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

Tres aspectos que surgen:

1. **上下文饱和（Context saturation）**Hasta la tercera ronda, el contenido del documento, la orden de salida y la previa hipótesis ya habían ocupado 150 mil palabras.

2. **角色混淆（Role confusion）**El sistema de instrucciones dice que usted es un investigador, un programador, un revisor y un examinador, y el resultado es que el estudio del sistema inteligente hace la mitad, el código escribe la mitad, el examen siempre no puede ser completado.

3. **串行瓶颈（Sequential bottleneck）**El proyecto de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de ley de la ley de ley de ley de la ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de

### 多智能体解决方案 (la solución multi-agente)

拆分工作── asignar a cada cuerpo inteligente un trabajo、 una ventana de arriba abajo, así como un sistema de sugerencias dirigido a ese trabajo:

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

Cada cuerpo inteligente tiene:
- 聚焦的系统提示词(你是代码评审员──你的唯一工作是找出缺陷──)
-  propia 上下文窗口( no contaminado contenido de trabajo de otros inteligentes)
- 明确的输入输出契约(接收研究笔记,输出代码)

### 采用这种方式的真实系统(Real Sistemas que hacen esto)

**Claude Code 子智能体（Subagent）**:Claude Código de uso `Task`创建子智能体时,将为其有限任务范围──父智能体保持自己下文整洁,子智能体专注完成工作并回归摘要──

**Devin**:运行规划智能体、编码智能体和浏览器智能体──规划者将工作拆分成步骤,编码者编写代码,浏览器智能体研究文档── cada uno tiene su propia

**多智能体编码团队（SWE-bench）**:SWE-bench 上表现领先系统使用研究员读取代码库、规划者设计修方案、编码者实现方案──单智能体系统的分数较低──

**ChatGPT Deep Research**:并行创建多搜索智能体, cada uno explorar diferentes ángulos, luego reunir resultados

### 复杂度谱系 (El espectro)

El multi-inteligente no es una elección de él, sino una secuencia de secuencias:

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

**单智能体（Single agent）**: un ciclo ∙ un consejo, adaptado a una simple tarea ∙

**子智能体（Subagents）**El programa de mantenimiento de los cuerpos inteligentes de los padres es el resultado de la adopción de este método.

**流水线（Pipeline）**El resultado de la investigación fue el resultado de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de los científicos de la investigación de la investigación de la investigación de los científicos de los científicos de la ciencia de los científicos de la ciencia de los científicos de los científicos de los científicos de los científicos de los científicos de los que se refiere a cuento.

**团队（Team）**El equipo de trabajo de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de las organizaciones de la organización de la organización de la organización de las organizaciones de las organizaciones de la organización de las organizaciones de las organizaciones de las organizaciones de la organización de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las

**群体（Swarm）**Muchos cuerpos inteligentes comparten el mismo estado o similares, sin organizadores fijos.

### El patrón de cuatro agentes múltiples)

#### 模式 1: flujo de agua

```
输入 ──▶ 智能体 A ──▶ 智能体 B ──▶ 智能体 C ──▶ 输出
          （研究）     （编码）     （审查）
```

Cada cuerpo inteligente transforma datos y los transmite hacia el siguiente ciclo. Este modelo es fácil de entender; una etapa de fracaso bloquea la otra etapa.

#### 模式 2:扇出 / 扇入(Fan-out / Fan-in)

```
                ┌──▶ 智能体 A ──┐
                │                │
输入 ──▶ 拆分 ──┼──▶ 智能体 B ──┼──▶ 合并 ──▶ 输出
                │                │
                └──▶ 智能体 C ──┘
```

Desmantelar el trabajo y hacer el trabajo inteligente, volver a combinar los resultados.

#### 模式 3:编排者与工作者 (Orquesta-trabajador)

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

 El organizador que tiene capacidad de juicio decide qué hacer, se encargará de trabajar a los trabajadores, y el resultado es integral.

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

没有中心编排者──智能体之间进行对等通信(Peer-to-peer), la decisión surge de la interacción── este modelo es más difícil de modificar, pero se puede extender a una gran cantidad de cuerpos inteligentes──

### 何时不应使用多智能体 (cuando no usar multi-agente)

Más inteligencia aumenta la complejidad. Cada mensaje entre los cuerpos inteligentes puede convertirse en un punto de fallo.

**以下情况应继续使用单智能体：**
- 任务能放进一个上下文窗口(工作数据少于约100k 词元)
- No necesita para diferentes etapas usar diferentes sistemas de palabras
- 串行执行已经足够快
- task is enough simple, descompartir los gastos que trae más que el valor

**复杂性的代价：**
- Cada límite del cuerpo inteligente es una compresión perdida: A de la completa sobre la siguiente se generaliza como el mensaje de B
- 协调逻辑(谁做什么、何时做、按什么顺序) en sí mismo es la fuente de la falta
- 延迟增加:N 个智能体 significa al menos N veces en la cadena LLM 调用; necesita volver a comunicarse cuando volver a conocer más
- 成本成倍增加: cada cuerpo inteligente independiente de consumo

經驗法则: Si la tarea requiere menos de 20 veces el uso de herramientas, y puede colocar en 100k 词元, sigue utilizando un solo cuerpo inteligente.

```figure
swarm-messages
```

## 动手实现(Construirlo)

### ¡El único agente sobrecargado !

El siguiente sistema inteligente intenta organizar todo. Tiene una gran ventana de información de sistema, así como una ventana de código y revisión simultáneamente:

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

Este tipo de problemas de práctica:
- El contenido de la ventana de arriba abajo crece con la progresión de la etapa.
- 系统提示词过于通用, no puede dirigirse a cada etapa de la escuela.
- No hay ninguna ejecución.

### 第 2 步:专职智能体(Agentes especializados)

Ahora se va a deshacer el trabajo, cada cuerpo inteligente sólo se encarga de un trabajo:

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

Cada cuerpo inteligente tiene un punto de referencia enfocado, y sólo contiene la entrada necesaria en la ventana siguiente.

### 第 3 步: 通过消息协调 (Coordinar a través de mensajes)

通过显式消息传递(Message passing) conectarse a cada uno de los profesionales inteligentes:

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

Cada cuerpo inteligente sólo recibe sus propios mensajes, no se contaminará con la siguiente.

### Se trata de un proyecto de investigación que se desarrolla en el sector de la energía.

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

La versión de muchos cuerpos inteligentes consume más palabras generales, pero cada uno de ellos se mantiene en su interior.

## 实际应用(Use It)

Este curso ofrece una recomendación repetible para determinar cuándo se debe utilizar el multi-inteligente.`outputs/prompt-multi-agent-decision.md`¿Qué es eso?

## 练习(Ejercicios)

1. Añadir cuarto especialidad inteligente:  testeador reciben el código del editor y el reflejo del revisor, y luego redactan el test
2. 修改流水线, permitir que el revisor pueda hacer un cambio en el código, formar un ciclo de modificación (maximum 2 rounds)
3. Se puede utilizar el método de análisis de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 群体（Swarm） | “AI 智能体的集体意识” | 一组共享状态、没有固定领导者的对等智能体。行为由局部交互涌现。 |
| 编排者（Orchestrator） | “老板智能体” | 工具包括创建和管理其他智能体的智能体。它负责规划与委派，但未必亲自执行工作。 |
| 协调器（Coordinator） | “交通警察” | 按规则在智能体之间路由消息的非智能体组件（通常只是代码，而非 LLM）。 |
| 共识（Consensus） | “智能体达成一致” | 要求多个智能体先达成一致才能继续的协议，用于解决输出冲突。 |
| 涌现行为（Emergent behavior） | “智能体自己想明白了” | 由智能体交互产生、未经显式编程的系统级模式，可能有益，也可能有害。 |
| 扇出 / 扇入（Fan-out / fan-in） | “智能体的映射归约” | 把任务拆给并行智能体（扇出），再合并它们的结果（扇入）。 |
| 消息传递（Message passing） | “智能体相互交流” | 智能体间的通信机制：从一个智能体向另一个发送结构化数据，取代共享上下文窗口。 |

## 延伸阅读(Lea más)

- [新兴 AI 智能体架构全景（The Landscape of Emerging AI Agent Architectures）](https://arxiv.org/abs/2409.02977):多智能体模式综述
- [AutoGen：赋能下一代 LLM 应用（AutoGen: Enabling Next-Gen LLM Applications）](https://arxiv.org/abs/2308.08155)El marco de diálogo de Microsoft para el multi-inteligente
- [Claude Code 子智能体文档（Claude Code subagents documentation）](https://docs.anthropic.com/en/docs/claude-code)Claude Código  Cómo pasar por la tarea 委派工作
- [CrewAI 文档（CrewAI documentation）](https://docs.crewai.com/): marco multiinteligente basado en el papel
