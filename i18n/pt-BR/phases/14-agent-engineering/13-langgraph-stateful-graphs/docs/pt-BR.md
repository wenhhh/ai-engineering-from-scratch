# Há um estado de execução e pontos de verificação.

> 智能体是状态机(State machine),节点是函数,边是转移, cada node depois de todos guarda estado checkpoint── Qualquer fracasso é de recente sucesso checkpoint recuperação──LangGraph é uma referência a 2026 este tipo de nível de nível de estado de arranjo modelo realização──

**Type:** Learn + Build
**Languages:** Python (stdlib)
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 12（工作流模式，Workflow Patterns）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Descrição de LangGraph Modelo central:带类型状态、函数节点、条件边和节点后检查点的状态机――
- Há quatro capacidades: execução durável (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出) 流式输出 (durable memory) 流式输出) 流程 (comprehensive memory) 程内存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存
- 解释 LangGraph 支持的三种编排拓:监督者 (监督者) 点对点群体 (Peer-to-peer / Swarm) 分层 (分层) 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 () 层 ( 层)                                                                                                                                         
- Utilize o padrão de implementação com o tipo de estado, condições e ponto de verificação de conservação, recuperação do ciclo de estado.

## 问题(O problema)

智能体和工作流 tem um problema comum: 40 步运行38 步失败时,你希望从38 步恢复,而不是重头开始―― não colocar o estado no modelo de posição central, obrigando os operários a cercar a hipótese de que cada vez são todas as novas operações,拼重试逻辑――

A resposta do LangGraph é: o estado é igual a um tipo de objeto, a mudança ocorre de forma evidente, cada ponto é controlado por um tempo.`load_state(session_id)`- Não.

## 概念(O conceito)

### 图(O gráfico)

图由以下内容定义:

- **状态类型（State type）。**带类型字典或 Pydantic 模型, cada ponto é lido e modificado.
- **节点（Nodes）。**纯函数 `(state) -> state_update`                                                                                                                                                                                                                                                              
- **边（Edges）。**                                                                                                                                                                                                                                                              
- **入口与出口（Entry and exit）。** `START`和 `END`O posto de comando é o ponto de referência.

Por exemplo, um corpo inteligente contém`classify`- Não.`refund`- Não.`bug`- Não.`sales`- Não.`done`节点,即以图表示的路由工作流──

### 持久执行(Execução duradoura)

Cada ponto retorna depois, o estado de execução, e escreve no checkpoint storage (checkpointer), disponível para SQLite, Postgres, Redis ou auto-definição de implementação.`resume(session_id)`, em estado preciso a partir de n° 1 步继续──

O documento LangGraph destaca especialmente a importância desta capacidade para os usuários de produção Klarna, Uber, JP Morgan, etc. A proposta não se baseia na forma do gráfico em si, mas no ponto de exame adicional, o que reduz os custos de recuperação.

### 流式输出(Streaming)

Cada ponto pode ser produzido em parte de saída. O plano irá transmitir o fluxo de eventos de aumento de cada ponto ao usuário, tornando a interface atualizada e executada.

### O Homem no Circuito

O modo de implementação é: parar, mostrar, aceitar, reiniciar, reiniciar, etc.

### 记忆(Memória)

 memória de curto prazo está localizada em uma única operação, ou seja, em um estado de conversação;  memória de longo prazo transcorre, através de um ponto de controle de armazenamento e de armazenamento de longo prazo independente, perpetuado  LongGraph  através de ferramentas integradas em sistemas de memória externos, como Mem0 ou sistema autodefinido

### 三种拓(Três topologias)

1. **监督者（Supervisor）。**Centro de viagens de LLM`langgraph-supervisor`de `create_supervisor()`, ao passo que a LangChain                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
2. **群体 / 点对点（Swarm / peer-to-peer）。**智能体 通过共享工具接口直接接口,没有中央路由器──
3. **分层（Hierarchical）。**监督者管理子监督者, através de um conjunto de desenhos realizados.

### Este modelo vai estar errado (onde este padrão vai mal)

- **检查点太小（Checkpoints too small）。**Só preservar as rotas de conversação, tornará o estado de ferramenta e a memória inscritas irrecuperaveis.
- **非确定性节点（Non-deterministic nodes）。**恢复假设节点输入产生相同状态更新──随机种子、墙上时钟和外部 API 必须记录──
- **过度使用条件边（Over-use of conditional edges）。**Cada linha é um quadro de circunstâncias, é difícil de deduzir.

```figure
langgraph-state
```

## 动手实现(Construir)

`code/main.py`实现标准库有状态图:

- `State`:带类型字典,包含 `messages`- Não.`step`- Não.`route`- Não.`output`- Não.`human_approval`- Não.
- `Node`O que é que é o "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar" do "realizar"
- `StateGraph`:节点 + 边 + 条件边 + 运行 + 恢复。
- `SQLiteCheckpointer`(内存模拟实现): estado de sequenciação de cada ponto,`load(session_id)`Para a recuperação.
- 演示图:分类 -> 分支(退款 / 缺陷 / 销售) -> 人工门禁 -> 发送──

运行:

```
python3 code/main.py
```

轨迹展示首次运行在人工门禁处失败、持久化,然后恢复并生成最终输出──

## 实际应用(Use It)

- **LangGraph**: pode ser utilizada para produção de referência`create_react_agent`- Não.`create_supervisor`Ou construir o seu próprio quadro.
- **AutoGen v0.4**(第 14 课): face向高并发场景的参与者模型 (Modelo de ator) alternativa proposta
- **Claude Agent SDK**(第 17 课):带内置会话存储的托管执行框架 (Regularidade de execução)
- **自定义（Custom）**O sistema de controle de estado é necessário para a estrutura ou o ponto de inspecção.

## 交付成果(Enviá-lo)

`outputs/skill-state-graph.md`Para qualquer objetivo de execução, gerar um gráfico de estado de LangGraph, recebe o checkpoint de conservação e recuperação.

## 练习(Exercícios)

1. 添加从 `classify`Até`end`A condição é que, em classificação de confiança inferior ao valor, você escolha a configuração manual.`route`后恢复运行──
2. A partir de agora, o sistema de dados SQLite pode ser usado para fazer a análise de dados.
3. 实现并行边: dois nodos并发运行, por auto-definição                                                                                                                                                                                                                                                      
4. 阅读 `langgraph-supervisor`参考文档──将玩具实现迁移到 `create_supervisor`, comparado com o trajeto
5. 添加流式输出: cada ponto de execução quando produzir parte do estado, em aumento até o momento de impressão.

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 状态图（State graph） | “智能体即状态机” | 带类型状态 + 节点 + 边 + 归约器 |
| 检查点存储器（Checkpointer） | “持久化后端” | 每个节点后序列化状态，支持恢复 |
| 归约器（Reducer） | “状态合并器” | 将当前状态与节点更新组合起来的函数 |
| 条件边（Conditional edge） | “分支” | 由状态函数选择的边 |
| 子图（Subgraph） | “嵌套图” | 在另一个图中充当节点的图 |
| 持久执行（Durable execution） | “从失败中恢复” | 以精确状态从最近成功节点重新开始 |
| 监督者（Supervisor） | “路由 LLM” | 专门子智能体的中央分派器 |
| 群体（Swarm） | “点对点智能体” | 通过共享工具交接，没有中央路由器 |

## 延伸阅读(Ler mais)

- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)Referências:
- [langgraph-supervisor 参考文档（Reference）](https://reference.langchain.com/python/langgraph/supervisor/)A supervisão é um processo de gestão de dados.
- [AutoGen v0.4，Microsoft Research](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/): participante modelo alternativa
- [Claude Agent SDK 概览（Overview）](https://platform.claude.com/docs/en/agent-sdk/overview)O que é o "Smartphone" ?
