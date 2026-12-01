# 智能体框架权衡:图、角色与参与者编排(Agente Framework Tradeoffs  Gráfico, papel e orquestração de atores)

> Cada quadro apresenta a mesma demonstração: estudo de geradores de inteligência, também oculta a mesma questão: estado de modo e estruturas de organização em conflito entre si.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 16（LangGraph）
**Time:** 约 45 分钟

## 问题(O problema)

Você tem uma tarefa que precisa de várias vezes para o LLM. Pode ser um assistente de trabalho de estudo: planejamento, pesquisa, resumo, citação; também pode ser um assistente de trabalho de código: análise de diferenças, avaliações, correções, verificação; também pode ser um assistente de várias rotas para planejar o voo, escrever e enviar as mensagens.

Três dias depois, você descobre que o abstrato do framework existe uma fuga de informações. A equipe fornece um papel, mas os pesquisadores precisam de um plano estruturado para o autor. Quando o conjunto de abstrações for obstruído, você não terá um estado de comparação, então seu ponto de verificação é apenas um diagrama de diálogo em sequência. A LangGraph fornece um estado de imagem, exigindo que você saiba o que o corpo inteligente faz antes de nomear cada transferência. Não é possível fornecer um único abstração de corpo inteligente, mas quando você tenta fazer isso, é difícil adaptá-lo.

 a solução não é escolher o melhor quadro, mas sim fazer o quadro central se adequar a abstração e a estrutura do problema.

## 概念(O conceito)

![智能体框架矩阵：核心抽象与问题结构](../assets/framework-matrix.svg)

Quatro quadros dominam a edição de 2026, sendo que os seus principais aspectos não são os mesmos.

| 框架 | 核心抽象 | 最适合 | 最不适合 |
|-----------|------------------|----------|-----------|
| **LangGraph** | `StateGraph`：类型化状态、节点、条件边、检查点保存器（Checkpointer）。 | 具有显式状态和人类在环（Human-in-the-loop）中断的工作流；需要时间旅行（Time-travel）调试的生产智能体。 | 拓扑未知、松散且由角色驱动的头脑风暴。 |
| **CrewAI** | `Crew`：角色（目标、背景故事）、任务、流程（顺序或层级）。 | 具有简短线性或层级计划的角色扮演、人格驱动工作流。 | 超出团队轮次历史的状态需求；复杂分支。 |
| **AutoGen** | 成对的 `ConversableAgent`：两个或更多智能体轮流发言，直到满足退出条件。 | 思考从聊天中涌现的多智能体*对话*，例如教师与学生、提案者与批评者、执行者与审查者。 | 已知有向无环图（DAG）的确定性工作流；任何需要跨重启持久状态的场景。 |
| **Agno** | `Agent`：单个 LLM + 工具 + 记忆，可组合成团队。 | 快速构建单智能体和轻量团队；多模态能力强，且内置存储驱动。 | 具有自定义归约器（Reducer）、深层显式分支的图。 |

### 抽象的实际含义(O que "abstração" realmente significa)

O abstracto central do framework é o que você descreve na tela branca.

- **LangGraph**→ Você pinta um quadro. O ponto é um passo, o lado é um movimento.
- **CrewAI**→ Você desenha a estrutura da organização. Cada papel tem um post, sendo atribuído por um gerente.
- **AutoGen**→ Você pinta um episódio Slack 私信── dois inteligentes enviam mensagens um ao outro, precisam de um apresentador quando reúne um terceiro── seu modelo mental é o chat──
- **Agno**→ Você desenha um quadrado de ferramentas pendurado. Você coloca vários quadrados em seu grupo.

### 状态问题 (A questão do Estado)

A maioria dos modelos de estruturação não funciona no ambiente de produção, tudo ocorre no estado de gestão.

- **LangGraph。**类型化状态 (conhecimento)`TypedDict`Ou modelo pydantic) 、逐字段归约器, bem como um primeiro checkpoint conservador (SQLite、Postgres、Redis) 、 recuperação、中断和时间旅行能力自然具备──*
- **CrewAI。** estado através `context`字段以字符串形式 entre missões, ou através `output_pydantic`结构化传递──没有开箱即便使用的团队持久存储; se a equipe tiver de se recuperar após a reinicialização, você terá que auto-acumular──
- **AutoGen。**status é chat histórico e usuário definido `context`                                                                                                                                                                                                                                                              
- **Agno。** através `storage=`将内置存储驱动(SQLite、Postgres、Mongo、Redis、DynamoDB)`Agent`, conversa conversa e memória do usuário serão automaticamente prolongadas.

### 分支问题 (A questão da ramificação)

Cada corpo inteligente com um pouco de complexidade é dividido por quem decide o que é importante.

- **LangGraph**Você pode decidir através das condições. O caminho é um Python função.
- **CrewAI**Modelo de nível é decidido pelo gerente, modelo de ordem é decidido pelo gerente quando você está construindo.
- **AutoGen**O que é o que acontece quando o seu discurso é um discurso de "conversão"?`GroupChatManager`选择下一位发言人; você pode escrever`speaker_selection_method`Mas, de acordo com o Mestrado em Direito Jurídico,
- **Agno**O grupo tem um coordenador, routers, co-autores, além de estes modelos, são responsáveis pelo desenvolvedor.

### 可观测性问题 (A questão da observabilidade)

- **LangGraph**Por meio de LangSmith ou qualquer OTel 导出器使用OpenTelemetry──每次节点转移都是一个追踪跨度(Trace Span),检查点也兼作可重放追踪──LangSmith 是官方选项,Langfuse 和 Phoenix 也提供适配器──
- **CrewAI**A partir de 2025, o OpenTelemetry será desenvolvido como uma primeira capacidade, e integrado com Langfuse, Phoenix, Opik, AgentOps.
- **AutoGen**Por aqui .`autogen-core`集成 OpenTelemetry;AgentOps 和 Opik 提供连接器──追踪粒度是每条智能体消息,而不是每节点──
- **Agno**:内置 `monitoring=True`标记和 OpenTelemetry 导出器;与Langfuse 密集成提供会话追踪──

### 成本与延迟(Costo e latência)

Os quatro quadros aumentam a utilização de um único sistema de gestão, incluindo a lógica, a experiência e a sequenciação do quadro.`GroupChatManager`Também é assim. LangGraph só é o que escreves.`llm.invoke`O consumo local de energia em Agno é de aproximadamente R$ 5 milhões.

Quando o custo de operação é importante, priorizar o uso de rotas explicitas, como o LangGraph e o AutoGen.`speaker_selection_method`, em vez de por LLM 选择路由──

### 互操作性(Interoperabilidade)

- **LangGraph**- Não .**LangChain**O MCP  Adaptador, será utilizado como um MCP  Servidor de instrução.
- **CrewAI** 工具继承 `BaseTool`• Lâmina de Chain, Índice de Lama e MCP`allow_delegation=True`实现团队间委派 (Delegação)
- **AutoGen**→ `FunctionTool`Package qualquer Python pode ser utilizado em objetos; há MCP 适配器──其智能体间交互模式与AG2 生态紧密合──
- **Agno**→ `@tool`装饰器或BaseTool 子类;MCP 适配器; ferramentas compartilhadas entre os seres inteligentes e os grupos.

## 技能(A Habilidade)

> Você pode explicar por que um quadro se adapta a um problema de um corpo inteligente.

构建前检查清单:

1. **画出结构。**É um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho que é um tipo de trabalho.
2. **决定谁选择分支。**开发者决定 → LangGraph;经理智能体决定 → CrewAI 层级模式;聊天中涌现 → AutoGen;工具调用决定 → Agno。
3. **检查状态需求。**Se necessário, escolher em modo em comum LangGraph;Agno 会话覆盖对话范围的状态――
4. **检查成本预算。**LLM 选择路由会在每轮消耗额外词元──如果智能体每天运行数千次,优先使用显式路由──
5. **计入框架开销。**Cada framework é uma dependência extra. Se a tarefa for apenas duas vezes LLM 调用和一个工具, escrever 30 行纯Python 就行;没有框架比不使用框架更便宜──

Antes de poder desenhar um quadro, uma estrutura organizacional, um chat ou um quadrado de corpo inteligente, não se apresse a usar um quadro. Não escolha um que te force a optar ao seu modelo de estado, para conseguir alcançar as necessidades reais.

## 决策矩阵 (A Matriz de Decisão)

| 问题结构 | 首选框架 | 原因 |
|---------------|---------------------|-----|
| 具有类型化状态、人工审批且长时间运行的工作流 DAG | LangGraph | 一等状态、检查点保存器、中断和时间旅行。 |
| 角色分工明确的研究或写作流水线 | CrewAI 顺序模式，或 LangGraph 子图 | CrewAI 中按任务分配角色很容易表达；分支复杂后用 LangGraph 扩展。 |
| 提案者与批评者，或教师与学生对话 | AutoGen | 双智能体聊天是其原生结构。 |
| 具有工具、会话和记忆的单智能体 | Agno | 配置最精简，内置存储和记忆。 |
| 带归约器的数千路并行扇出 | LangGraph + `Send` | 四者中唯一提供一等并行分派 API 的框架。 |
| 快速原型，不想绑定框架 | 纯 Python + 供应商 SDK | 不使用框架就是最快的框架。 |

```figure
l5-framework-fit
```

## 练习(Exercícios)

1. **简单。**针对同一任务研究人类学总部,撰写一个200 词简报并引用来源,分别使用LangGraph (规划,搜索,写作,引用四节点) 和CrewAI (研究员,作者,编辑三个角色) 实现.
2. **中等。**Utilize AutoGen(Researchers e autores, editores através `GroupChat`加入) 和 Agno(具有 `search_tools`- Não.`write_tools`O sistema de gestão de dados é um sistema de gestão de dados que permite a criação de um sistema de gestão de dados.
3. **困难。**构建决策树脚本 `pick_framework.py`,接收简短问题描述, JSON 为 `{has_typed_state, has_roles, has_dialogue, has_parallel_fanout, needs_resume}`, retornar a recomendação e um argumento.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编排（Orchestration） | “智能体如何协调” | 决定下一个运行哪个节点、角色或智能体的层。 |
| 持久状态（Durable state） | “重启后恢复” | 在进程终止后仍保留的状态，附着于检查点或会话存储。 |
| LLM 选择路由（LLM-selected routing） | “让模型决定” | 规划器 LLM 每轮选择下一步；灵活，但每次决策都消耗词元。 |
| 显式路由（Explicit routing） | “开发者决定” | Python 函数或静态边选择下一步；成本低且可审计。 |
| 团队（Crew） | “CrewAI 团队” | 将角色、任务和流程（顺序或层级）绑定成单个可运行对象。 |
| 群聊（GroupChat） | “AutoGen 的多智能体聊天” | 具有发言者选择器、由 N 个智能体参与的受管理对话。 |
| 团队（Team，Agno） | “多智能体 Agno” | 在一组智能体上采用路由、协调或协作模式。 |
| 状态图（StateGraph） | “LangGraph 的图” | 类型化状态、节点、条件边和检查点保存器的抽象。 |

## 延伸阅读(Ler mais)

- [LangGraph 文档（documentation）](https://langchain-ai.github.io/langgraph/)O estado gráfico, o controle de pontos de conservação, o intervalo e o tempo de viagem.
- [CrewAI 文档（documentation）](https://docs.crewai.com/)O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- [AutoGen 文档（documentation）](https://microsoft.github.io/autogen/):ConversableAgent,GroupChat, equipa e ferramentas
- [Agno 文档（documentation）](https://docs.agno.com/)Agente, equipa, fluxo de trabalho, armazenamento e memória.
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents)Não depende de uma estrutura de modelos, incluindo o formulário de "chains", "routes", "modules", "organizadores e trabalhadores", "assessores e optimizadores".
- [Yao 等，《ReAct：协同推理与行动》（ReAct: Synergizing Reasoning and Acting，ICLR 2023）](https://arxiv.org/abs/2210.03629)Cada quadro envolve um ciclo.
- [Wu 等，《AutoGen：通过多智能体对话实现下一代 LLM 应用》（AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation，2023）](https://arxiv.org/abs/2308.08155): AutoGen's design essay
- [Park 等，《生成式智能体：人类行为的交互式模拟》（Generative Agents: Interactive Simulacra of Human Behavior，UIST 2023）](https://arxiv.org/abs/2304.03442)A equipe de personagens da série é uma das principais figuras do personagem.
- 阶段 11 · 16 ((LangGraph): Este curso é utilizado para comparar os
- 阶段 11 · 19(Reflexão):能自然映射到 LangGraph、但较难映射到 CrewAI 的模式──
- 阶段 11 · 22(生产可观测性,Production observability): seja qual for o quadro escolhido, como adicionar o ponto de observação
