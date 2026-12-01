# 基于角色的智能体团队:角色、任务、执行过程(Role-Based Agent Teams  Roles, Tasks, Processes)

> O grupo de trabalho é uma das principais atividades da indústria de tecnologia da informação. O grupo de trabalho é uma das principais atividades da indústria de tecnologia da informação.

**Type:** Learn + Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 14 · 12（工作流模式，Workflow Patterns）、阶段 14 · 14（参与者模型，Actor Model）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Descobre os quatro elementos básicos da tripulação: Agente, tarefa, tripulação, processo, e respectivas responsabilidades.
- 区分顺序式 (sequenciais) 分层式 (hierárquico) 和计划中的共识式 (consenso) Execução processo, para cada tipo de trabalho
- 区分自主、基于角色的 Crew与事件驱动、确定性的流程,解释文档中的生产建议──
-  através `@tool`装饰器和 `BaseTool`O que é o "conjunto de texto"
- Explique os quatro tipos de memória da CrewAI, e quando eles valem a pena ser usados.
- Usando o Python normal, o pesquisador, o escritor, o editor e o seu grupo de pesquisadores, geram um briefing.
- Identificar os quatro tipos de falhas da CrewAI: 提示词膨胀、管理者 LLM 额外成本、脆弱交接、将 Crew 直接用于生产──

## 问题(O problema)

 A colaboração autónoma parece ser uma boa ideia, mas depois o relatório do cliente é falho, você precisa de uma resposta de certeza; perguntas financeiras sobre o quanto a equipe do LLM gasta por via de operação; funcionários precisam saber que o corpo inteligente está parado às 3 da manhã;;

A equipa do LLM não consegue responder claramente a estas perguntas.

A divisão da CrewAI expressou claramente esse peso: a equipe usa-se para a exploração de trabalho baseado em colaboração de papéis; fluxo usa-se para o processo de produção impulsionado por eventos, controlado e auditável por código.

## 概念(O conceito)

### Quatro elementos básicos (quatro primitivos)

A interface da tripulação não é grande.

- **智能体（Agent）。** `role + goal + backstory + tools + (optional) llm`◊ Backstory) ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒ ⇒ ⇒ ⇒ ⇒    ⇒ ⇒        ⇒      ⇒                                                                                                                                                                                                                  
- **任务（Task）。** `description + expected_output + agent + (optional) context + (optional) output_pydantic`❖ Unidades de trabalho utilizáveis`expected_output`É um acordo.`context`列出输出见见传入的上游任务──`output_pydantic`Forma estruturada obrigatória:
- **团队（Crew）。**容器, responsável `agents`Lista de`tasks`Lista de`process`, e opções`memory`+ `verbose`+ `manager_llm`- A configuração.
- **执行过程（Process）。**执行策略,包含 Sequenciais, Hiérarquicos, Consenso, planeamento, decision运行形态,

O corpo intelectual não pode ver diretamente o outro. O processo é decidido por quem escolhe a próxima tarefa.

> **核验版本（Validated against）**:CrewAI 0.86(2026-05)。 nova versão可能重命名或合并执行过程类型; depende de um determinado formato, por favor, verifique [CrewAI 执行过程文档（Processes docs）](https://docs.crewai.com/concepts/processes)- Não.

### 顺序式、分层式与共识式(Sequencial vs Hierárquico vs Consenso)

- **顺序式（Sequential）。**任务按声明顺序运行──任务 N 的输出可作为 `context`供任务 N+1 使用── custo mínimo、mais previsível, aplicável às situações de ordem fixa──
- **分层式（Hierarchical）。**管理者智能体通过额外 LLM 调用在专门智能体之间路由──CrewAI 根据你的 `manager_llm`Configuração ou configuração por defeito: criar gerente. Gerente: cada turno escolhe a próxima tarefa, e pode ser rejeitada ou re-routeada. Aplica-se a quatro ou mais inteligentes especiais.
- **共识式（Consensus）。** Está em planejamento, a API pública  ainda não foi implementada  Documentation for future voting based execution process retain this name, no momento não depender de ela

Em geral, o custo de um termo em cinco etapas pode aumentar até três vezes, mas só é necessário o tempo para pagar.

### 团队与流程(Equipes vs Fluxos)

Este é o quadro de expressão de prioridade em 2026:

- **团队（Crew）。**A autonomia do Mestrado em Direito e Direito, o quadro de seleção de forma em execução, a adaptação ao estudo, ao desenvolvimento do processo e ao desenvolvimento do processo, bem como o próprio processo, são também parte da resposta.
- **流程（Flow）。**Ação impulsionada por eventos controlados por ti.`@start`- Não, não.`@listen(topic)`标记另一步发发出这个主题时触发的步骤── cada passo é comum Python, interno pode ser ajustada Crew── adaptado à produção, observação, teste, determinação──

O documento de produção em 2026 é: desde o fluxo  começar ⋅ autonomia vale a pena quando, em fluxo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   `Crew.kickoff()`调用接入 Crew──Flow 提供审计轨迹,Crew 提供探索能力──应组合,而不是二选一──

### 工具集成(Integração de ferramentas)

给代理 提供工具有三种方式―― escolher a maneira mais simples de ser utilizada―

1. **`@tool` 装饰器。**A definição de um sistema de funções é a seguinte:

   ```python
   from crewai.tools import tool

   @tool("Search the web")
   def search(query: str) -> str:
       """Return top results for the query."""
       return run_search(query)
   ```

2. **`BaseTool` 子类。**Baseado em tipos de ferramentas, com definição de estrutura de parâmetros explicitamente definidos (Schema), e apoiando execução e reexame de diferentes etapas.

   ```python
   from crewai.tools import BaseTool
   from pydantic import BaseModel

   class SearchArgs(BaseModel):
       query: str
       limit: int = 10

   class SearchTool(BaseTool):
       name = "web_search"
       description = "Search the web and return top results."
       args_schema = SearchArgs

       def _run(self, query: str, limit: int = 10) -> str:
           return self.client.search(query, limit=limit)
   ```

3. **内置工具包（Built-in toolkits）。**A tripulação fornece o primeiro adaptador:`SerperDevTool`- Não.`FileReadTool`- Não.`DirectoryReadTool`- Não.`CodeInterpreterTool`- Não.`RagTool`- Não.`WebsiteSearchTool`                                                                                                                                                                                                                                                              

 Struktur化输出使用 Pydantic──在 任务 上传入 `output_pydantic=MyModel` O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento de trabalho  O equipamento  O equipamento  O equipamento de trabalho  O equipamento  O equipamento  O equipamento  O equipamento                                                                                                                                             `expected_output`字符串使用──自由文本输出适合草稿,结构化输出才能供下游 Flow 消费──

### 记忆子(Animais de memória)

A tripulação pode ser usada para fornecer quatro memórias.

> **核验版本（Validated against）**:CrewAI 0.86(2026-05)。 Recent期版本通过统一的 `Memory`系统路由所有内容,该系统封装了四种储存.`Memory`Entrada; 当前 API[CrewAI 记忆文档（Memory docs）](https://docs.crewai.com/concepts/memory)- Não.

- **短期记忆（Short-term）。**单次运行内对话缓冲区,结束时清除──
- **长期记忆（Long-term）。**跨运行持久化,存储量数据库,默认Chroma,可替换──按与当前任务的相似性检查──
- **实体记忆（Entity）。**Cada fato físico, por exemplo, utiliza o conjunto de empresas, em vez de indice de similaridade, através de operações,
- **上下文记忆（Contextual）。**Em seu trabalho, o agente precisa de memórias, não de pré-carga.

 através da tripulação `memory=True`O nível de base usa o seu fornecedor de configuração embutida, OpenAI, pode ser substituído por local.

### 基于角色的团队何时适用 (quando equipes baseadas em papéis se encaixam)

- Três a seis inteligentes, com funções e processos de trabalho associados, como a elaboração, avaliação, planejamento, criação e criação de projetos.
- O LLM tem por si só um caminho de valor para o próximo passo de julgamento, que é aplicado em termos hierárquicos.
- 团队更愿意阅读 `role + goal + backstory`Não é um cenário definido.

### 何时不适用 (quando não fazem)

- 严格排序的确定性 DAG──使用LangGraph(第 13 课)──图形态才是合适抽象,A expressão do papel do CROAI aumentará a resistência──
- 亚秒级延迟预算──hierárquico 增加往返, mesmo sequencial também deve ser sequenciado incluindo história de fundo e anteriores output de sugestões
- 单智能体循环──跳过框架,智能体循环(第 1 课)加工具注册表更短──

第 28 课(编排模式,Orchestration Patterns)并列比较这些拓──简言之,CrewAI 位于协作式、基于角色这个类──

### Dependência de forma)

 independente de LangChain, suportar Python 3.10 até 3.13, usar `uv`△ número de estrelas 参见 [crewAIInc/crewAI](https://github.com/crewAIInc/crewAI), , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

### Este modelo vai estar errado (onde este padrão vai mal)

- **背景故事导致提示词膨胀（Prompt-bloat from backstories）。**Entre os cinco grupos de inteligência, cada um tem 2000 palavras de contexto, será usado na primeira ferramenta antes de consumir o orçamento seguinte.
- **管理者 LLM 的词元额外成本（Manager-LLM token tax）。**Em cada fase de desenvolvimento de um sistema de gestão, o gerente deve ser responsável por uma lista de tarefas completas e de resultados anteriores.
- **脆弱交接（Brittle handoffs）。**任务 N 的 `expected_output`É um programa de trabalho de grande porte, que é um dos principais objetivos da tarefa N+1.`context`读取,尝试解析三个章节,但LLM 生成四个,下游代理只好即兴应对――为任务 N 添加 `output_pydantic`, make task N+1 读取带类型对象, em vez de liber文本──
- **将 Crew 直接用于生产（Crew-as-prod）。**Libertad Forma Crew  não Flow  Packaging on delivery production, output 变动大、无法回放,值班人员无法对抗失败与成功运行的差异──应使用Flow 包装──

```figure
ae-crew-vs-flow
```

## 动手实现(Construir)

`code/main.py` Realizar duas formas de Python  versão comum, bem como três inteligentes corpo grupo  A única dependência fora do padrão é para a utilização de simulação de similaridade numpy 

结构如下:

- Com o equipamento de bordo`Agent`- Não.`Task`Dados.
- `SequentialCrew.kickoff(inputs)`按声明顺序运行任务,将输出作为 `context`串联传递──
- `HierarchicalCrew.kickoff(topic)`Agente administrador, cada turno escolhe um corpo inteligente especial, até que o trabalho seja feito.
- `Flow`包含 `@start`- Não.`@listen(topic)`装饰器、小型事件循环和轨迹──
- `tool(name)`装饰器对应 CrewAI 的 `@tool`- Formação
- `Memory`包含 `short_term`- Não.`long_term`- Não.`entity`存储;模拟相似度使用 numpy。
- 模拟 LLM 响应是按角色和输入前索引的硬编码字符串──无网络,确定性运行──

具体演示:研究者、写作者、编辑组成团队,生成关于2026年智能体工程的简报──研究者拉取模拟来源,写作者起草,编辑精简──同一团队通过流动 运行,展示确定性形态──

运行:

```bash
python3 code/main.py
```

轨迹覆盖:顺序团队通过 `context`串联输出;分层团队由管理者选择研究员、写作者、编辑,最后完成;流程以明显主题 `researched`- Não.`drafted`- Não.`edited`运行相同三步;工具调用通过 `@tool`路由;长期记忆跨两次启动保留──

A tripulação 轨迹可变, em princípio, o gerente pode reorganizar; Flow 轨迹固定──如何选择,就是本课要点──

## 实际应用(Use It)

- **CrewAI Flow**Mesmo que o fluxo seja apenas um passo, é preciso o uso.`Crew.kickoff()`, ainda fornece fronteiras de auditoria.
- **CrewAI Crew（Sequential）**Utilizadas para o trabalho de cooperação em ordem, especialmente no ciclo de preliminares e de avaliação.
- **CrewAI Crew（Hierarchical）**Utilizadas em vias dependentes de saída e existem quatro ou mais instâncias de inteligência especializada.
- **LangGraph**(第 13 课) para uso em estado de manifestação 持久恢复 严格排序──
- **AutoGen v0.4**(§ 14 课) para o modelo de participantes e para a sua separação de deficiências.
- **OpenAI Agents SDK**(§ 16 课) Usados em produtos de OpenAI que necessitam de comunicação e mecanismos de protecção.
- **Claude Agent SDK**(§ 17 课) Usado para armazenar produtos de Claude 需要子智能体和会话存储的产品.

## 交付成果(Enviá-lo)

`outputs/skill-crew-or-flow.md`Para a tarefa de escolher Crew ou Flow, e construir a menor realização, rigorosamente rejeito sem contexto de história, Crew não tem um Flow evidente, bem como menos de três especificamente inteligentes hierárquicos.

## - Não.

- **将背景故事视为装饰（Backstory as flavor）。**Ela afeta o produto. Cada teste inteligente tem três variações, diferença real existe.
- **跳过 `expected_output`。**Se cada tarefa não tiver um acordo claro, o programa só poderá receber o conteúdo gerado de forma arbitrária.
- **记忆始终开启（Memory always-on）。**长期记忆每次运行都写入,向量数据库增长,检查噪声增长――只在事实上具有持久性的任务中写入――
- **管理者提示词偏移（Manager prompt drift）。**O gerente de um sistema hierárquico é um gerente de um sistema hierárquico.
- **Crew 中的工具副作用（Tool side effects in Crews）。**O número de equipes que utilizam ferramentas pode exceder o esperado.

## 练习(Exercícios)

1. A partir de agora, o sistema de registo de dados é mais fácil de prever e a leitura de cada um dos componentes é reduzida.
2. Para a equipe adicionar memórias físicas, fazer com que os clientes façam o que quiserem.
3. 实现 Hierarquial 执行过程:写作者输出至少三个段落前,管理者拒绝路由到编辑――追踪重试――
4. Para fazer uma página de busca`BaseTool`- Classe, com`@tool`装饰器版本比较轨迹形态──
5. Para editoriais tarefas adicionadas`output_pydantic=Brief`, entre os `Brief`包含 `title`- Não.`summary`- Não.`sections` Deixar a missão do autor de escrever emitir um JSON de formato errado, verificando o comportamento de teste de CrewAI em seu trajeto.
6. 阅读 CrewAI 文档介绍,将玩具实现迁移到真实 `crewai`Qual é a garantia que a API?
7. Por que é que a versão do Standard Library perdeu algum trajeto?

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “角色设定” | 角色 + 目标 + 背景故事 + 工具 |
| 任务（Task） | “工作单元” | 描述 + 预期输出 + 执行者 + 可选结构化输出 |
| 团队（Crew） | “智能体团队” | Agent + Task + Process 的容器 |
| 执行过程（Process） | “执行策略” | Sequential / Hierarchical / Consensus（计划中） |
| 流程（Flow） | “确定性工作流” | 事件驱动、代码掌控、可测试 |
| 背景故事（Backstory） | “角色设定提示词” | 塑造 Agent 的语气和判断 |
| `@tool` | “函数工具” | 将函数变为 Agent 可调用工具的装饰器 |
| `BaseTool` | “类工具” | 基于类的工具，具有参数结构定义（Schema），支持重试和异步执行 |
| 实体记忆（Entity memory） | “每实体事实” | 限定于客户、账户或问题的记忆 |
| 长期记忆（Long-term memory） | “跨运行记忆” | 向量支持的记忆，跨启动保留 |
| 上下文记忆（Contextual memory） | “即时检索” | Agent 需要时才拉取的记忆 |
| 管理者 LLM（Manager LLM） | “路由智能体” | Hierarchical 中额外的 LLM，负责选择下一任务 |
| `expected_output` | “任务契约” | 告诉 Agent 和审计应返回何种结构的字符串 |

## 延伸阅读(Ler mais)

- [CrewAI 文档介绍（Docs introduction）](https://docs.crewai.com/en/introduction): conceito e métodos de produção
- [CrewAI 流程指南（Flows guide）](https://docs.crewai.com/en/concepts/flows)O processo de desenvolvimento`@start`- Não.`@listen`- Não.
- [CrewAI 工具参考（Tools reference）](https://docs.crewai.com/en/concepts/tools)- Não .`@tool`- Não.`BaseTool`、内置工具包──
- [CrewAI 记忆（Memory）](https://docs.crewai.com/en/concepts/memory)O que é que é o "conjunto de um novo mundo"?
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)O que é que é que é que é que é que é que é que é que é que é que é?
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)O estado está em substituição ao sistema.
