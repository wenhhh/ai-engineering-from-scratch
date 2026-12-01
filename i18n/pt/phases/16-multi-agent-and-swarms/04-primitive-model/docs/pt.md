# 多智能体原语模型 (Multi-Agent Primitive Model)

> 只有四种原语(Primitivo):智能体(Agent) 交接(Handoff) 共有状态(Shared state) 和编排者(Orchestrator) ⋅它们张成四维设计空间,2026年推出主要多智能体框架(AutoGen、LangGraph、CrewAI、OpenAI Agents SDK、Microsoft Agent Framework) são um ponto.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 14 智能体工程（Agent Engineering）, Phase 16 · 01 为什么使用多智能体（Why Multi-Agent）
**Time:** ~60 分钟

## 问题(Problema)

Todos os seis meses há um novo framework multi-inteligente lançado: AutoGen de 2023; CrewAI de 2024. LangGraph de 2024; e OpenAI Swarm de 2025.

个个学习会让你疲于奔命――API看起来不同,文档对智能体的定义不一致――一框架把共享内存叫做黑板 (Blackboard),另一个叫做消息池 (Message Pool),第三个叫做 StateGraph──你开始怀疑这个领域只是在反复折──

Não é assim. Em termos de marketing, quatro idiomas originais são estabilizados.

## 概念(Concept)

### Os quatro primitivos)

1. **智能体（Agent）**Sistema de informação e informação: Sistema de informação e informação
2. **交接（Handoff）**O controle é transferido de um corpo inteligente para outro, em um mecanismo de transmissão estruturada, que é o regresso à utilização de ferramentas do novo corpo inteligente, ou ao desenho de um salto condicional.
3. **共享状态（Shared state）**A estrutura de dados de vários inteligentes disponíveis (como o bloco de mensagens, o painel negro, o armazenamento de valores-chave, a memória de volume) é:
4. **编排者（Orchestrator）**O que é um dos principais aspectos da sua vida é o seu papel na criação de um novo grupo de músicos.

É o espaço de design inteiro. Cada quadro tem um valor de seleção de um eixo de design.

### Como cada 2026 framework mapeia para ele)

| 框架 | 智能体 | 交接 | 共享状态 | 编排者 |
|-----------|-------|---------|--------------|--------------|
| OpenAI Swarm / Agents SDK | `Agent(instructions, tools)` | 工具返回 Agent | 调用者负责 | LLM 的下一次交接调用 |
| AutoGen v0.4 / AG2 | `ConversableAgent` | GroupChat 中的发言者选择器 | 消息池 | 选择函数（LLM 或轮询） |
| CrewAI | `Agent(role, goal, backstory)` | `Process.Sequential / Hierarchical` | 串联 Task 输出 | 管理者 LLM 或静态顺序 |
| LangGraph | 节点函数 | 图边 + 条件 | `StateGraph` 归约器（Reducer） | 图本身，确定性 |
| Microsoft Agent Framework | 智能体 + 编排模式 | 依模式而定 | 线程 / 上下文 | 依模式而定 |
| Google ADK | 智能体 + A2A 卡片 | A2A 任务 | A2A 交付物 | 宿主决定 |

A diferença de superfície parece grande, mas o nível inferior é igual a quatro dimensões.

### Por que é importante?

Olha, o quadro de comparação é simplesmente simples.

- 编排者信任 LLM 路由(Swarm), também está em代码中固定路由(LangGraph)?
- 共享状态包含完整历史(GroupChat), ou投影视图(StateGraph 归约器)?
- 智能体能修改彼此提示词(CrewAI 管理者), ou apenas pode se comunicar(Swarm)?

Estes três problemas podem ser resolvidos em uma determinada estrutura de seleção de problemas, 80% do julgamento.

### O insight sem estado)

Além do estado de partilha, cada tipo de idioma original é sem estado.**系统中唯一有状态的事物就是共享状态。**Todas as falhas que merecem atenção estão aqui: memorização de drogas, 15o curso) 、 notícias, gestão de edições, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever, escrever

藏共享状态的框架(Swarm) 把问题推向调调者──将其集中的框架(LangGraph 检查点、AutoGen 消息池) 隐藏共享状态的框架 (藏共享状态的框架) 隐藏共享状态的框架(Swarm) 把问题推向调调用者──将其集中的框架──LangGraph 检查点、AutoGen 消息池) 隐藏共享状态的框架 (隐藏共享状态的框架) 隐藏共享状态的框架 (隐藏共享状态的框架) 隐藏共享状态的框架 (隐藏共享状态的框架) 隐藏共享状态的框架 (隐藏共享状态的框架) 隐藏共享状态的框架 (隐藏共享状态的框架) 隐藏共享状态的框架,但把协调成本转移到调调用状态实现──

### 单个原语的剖析 (Anatomia de um único primitivo)

#### 智能体(Agente)

```
Agent = (system_prompt, tools, model, optional_name)
```

没有记忆,没有状态――系统提示词和工具相同的两个智能体可以互换――看似属于每个智能体的状态,实际上都在共享状态或交互协议中――

#### 交接(Mando)

```
Handoff = (from_agent, to_agent, reason, payload)
```

Três tipos de realização:

- **函数返回（Function return）**O sistema de controle de dados é um sistema de controle de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de
- **图边（Graph edge）**O resultado é um resultado de uma análise de dados.
- **发言者选择（Speaker selection）**AutoGen GroupChat──选择函数(有时本身就是LLM 调用)读取消息池,选择下一位发言人──

#### 共享状态(Estado compartilhado)

```
SharedState = { messages: [], artifacts: {}, context: {} }
```

Pelo menos contém lista de mensagens, geralmente também incluem entregas estruturadas de objetos (CrewAI Task 输出) 类型化上下文 (Langgraph 归约器) 及外部记忆 (MCP 向量数据库) ⋅

Há duas espécies:**完整消息池（Full pool）**, cada inteligente vê todas as notícias;**投影（Projected）**O sistema de projeção pode ser ampliado, mas requer um modelo de projeto prévio.

#### 编排者(Orquestra)

```
Orchestrator = ({state, last_speaker}) -> next_agent
```

Quatro formas:

- **静态（Static）**O quadro está em construção e está em constante constante.
- **LLM 选择（LLM-selected）**O que é que você está fazendo?
- **交接驱动（Handoff-driven）**O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- **队列驱动（Queue-driven）**O trabalho é uma tarefa de trabalho, não há nenhum outro.

### 框架间的变化(Que mudanças entre os quadros)

Após a determinação do idioma original, o restante da decisão de design é:

- **记忆策略（Memory strategy）**O que é um sistema de controle de dados?
- **安全边界（Safety boundary）**Quem pode dar a volta?
- **成本核算（Cost accounting）**O orçamento de cada organismo inteligente.
- **可观测性（Observability）**O que é o "período de permanência" para o "re-apertura"?

Tudo isso pode ser realizado em linguagem original, não há nenhuma que seja nova.

```figure
a5-primitive-radar
```

## 动手实现(Construir)

`code/main.py`Usando cerca de 150 páginas de Python  implementar quatro idiomas originais  Não há LLM real; cada corpo inteligente é estratégia de scripting, deixe o foco manter na estrutura coordinada 

文件导出:

- `Agent`: contém nomes, sistemas, palavras, ferramentas, estratégias e tipos de dados.
- `Handoff`: retornar a função do novo intelectual.
- `SharedState`- Não, não.
- `Orchestrator`: 三种变体,即 `StaticOrchestrator`- Não.`HandoffOrchestrator`- Não.`LLMSelectorOrchestrator`Não, não.

演示用三种编排者运行同一条三智能体流水线(研究 → 写作 → 评审),最后印发消息池──可以看,输出差异只在*谁选择下一位*; os diferentes tipos de inteligência são completamente iguais ao estado de partilha──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出: três vezes editores executam, cada um de seus modelos uma vez, cada um imprimindo um pacote de notícias finais.

## 实际应用(Use It)

`outputs/skill-primitive-mapper.md`É ler qualquer código de código multi-inteligente ou documento de framework e retornar às habilidades de mapeamento em quatro idiomas.

## 交付成果(Enviá-lo)

采用新框架之前,写出它的原语映射──若写不出来,要么文档不完整,要么框架正在发明第五种原语(很少见,先检查是否只是未见的共享状态变体)──

Colocar o mapa fixado em arquitetura.

## 练习(Exercícios)

1. Usar diferentes estratégias inteligentes `code/main.py`Três vezes, observe como os editores escolhem mudar o que os sistemas inteligentes funcionam.
2. 实现第四种编排者:智能体轮询共享状态领取工作的队列驱动模式――
3. 将 LangGraph 快速入门(https://docs.langchain.com/oss/python/langgraph/workflows-agents）重写为四原语形式。哪些LangGraph 抽象一一对应, quais são os embalagens fáceis?
4. 阅读 OpenAI Swarm示例指南(https://developers.openai.com/cookbook/examples/orchestrating_agents）。指出Swarm 让哪种原语最易用,哪种又推给调用者──
5. No quadro, encontrar um quadro de estado de partilha totalmente oculto.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “带工具的 LLM” | `(system_prompt, tools, model)` 三元组，无状态。 |
| 交接（Handoff） | “控制权转移” | 指明下一智能体和可选有效载荷的结构化调用。三种实现：函数返回、图边、发言者选择。 |
| 共享状态（Shared state） | “记忆”/“上下文” | 多智能体系统唯一有状态的部分，即消息池或黑板。 |
| 编排者（Orchestrator） | “协调者” | 决定谁接着运行的一方：静态图、LLM 选择器、交接驱动或队列驱动。 |
| 原语（Primitive） | “抽象” | 每个框架参数化的四个维度之一，不是框架特性。 |
| 消息池（Message pool） | “共享聊天历史” | 保存完整历史的共享状态，易理解但扩展性差。 |
| 投影状态（Projected state） | “限定范围的视图” | 共享状态中面向特定角色的视图。可扩展，需要模式设计。 |
| 发言者选择（Speaker selection） | “谁接着说” | 由函数（通常为 LLM）从群组中选出下一智能体的编排模式。 |

## 延伸阅读(Ler mais)

- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents — Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents)A definição mais clara do que se pode ver é:
- [AutoGen 稳定版文档（AutoGen stable docs）](https://microsoft.github.io/autogen/stable/):GroupChat + 发言人选择是 LLM 选择式编排的参考
- [LangGraph 工作流与智能体（LangGraph workflows and agents）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): gráfico de edição com condição de partilha baseada em redator
- [CrewAI 简介（CrewAI introduction）](https://docs.crewai.com/en/introduction)O processo de desenvolvimento de um sistema de gestão de dados é um processo de desenvolvimento de dados.
- [AG2，社区延续的 AutoGen（community AutoGen continuation）](https://github.com/ag2ai/ag2)A Microsoft vai transferir o v0.4 para o sistema de manutenção do AutoGen v0.2
