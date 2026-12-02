# 智能体的参与者模型:异步消息与带类型运行时(O Modelo de Ator para Agentes  Mensagens de sincronia e tempos de execução tipografados)

> A partir de janeiro de 2025, a Microsoft Research (WEB desenvolveu um novo modelo de organização de sistemas inteligentes, que agora está em desenvolvimento.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 12（工作流模式，Workflow Patterns）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 描述参与者模型(Actor model):智能体即参与者,消息是唯一进程间通信(IPC)方式, cada participante单独隔离故障──
- Explicar três camadas de API do AutoGen v0.4: Core, AgentChat, Extensões e seus respectivos usos.
- Explicar por que a mensagem será transmitida e compreendida, pode fornecer falhas de isolamento e de desenvolvimento natural.
- Usando Python standards library para implementar o funcionamento do participante, ele vai transferir o processo de avaliação de código de dois inteligentes para cima dele.

## 问题(O problema)

A maioria dos frameworks de inteligência é simultânea: um sistema inteligente produz, outro consome, está em desenvolvimento.

A resposta de AutoGen v0.4 é o modelo de participante. Cada corpo inteligente é um participante de uma caixa de recepção privada. A mensagem é o único modo de comunicação, quando executado será entregue e compreendido.

## 概念(O conceito)

### 参与者(Actores)

参与者拥有:

- Estado privado, não pode ser visitado directamente por fora.
- 收件箱(Inbox), é a linha de notícias.
-  Processador:`receive(message) -> effects`, efeito pode ser enviado para outros participantes, criar novos participantes, atualizar o estado, parar-se.

Os participantes não podem partilhar a memória, só poderão enviar mensagens.

### 三个 API 层(Três camadas de API)

AutoGen v0.4 vai dividir a interface em três camadas:

1. **Core。**底层参与者框架,包含 `AgentRuntime`- Não.`Agent`- Não.`Message`- Não.`Topic`异步消息交换,事件驱动──
2. **AgentChat。**任务驱动的高层 API, substituir v0.2 的 ConversableAgent──包含 `AssistantAgent`- Não.`UserProxyAgent`- Não.`RoundRobinGroupChat`- Não.`SelectorGroupChat`- Não.
3. **Extensions。**集成层, incluindo OpenAI、Anthropic、Azure、工具和记忆──

### Por que é importante?

Em v0.2 模型中,调用 `agent_a.chat(agent_b)`Será que o agente vai parar até o agente voltar?`send(agent_b, msg)`O resultado é de três resultados:

- **故障隔离（Fault isolation）。**智能体 B 崩 不会使智能体 A 崩;运行时捕获B 处理器的失败,再决定如何处理,如记录、重试、送进死信队列──
- **自然并发（Natural concurrency）。**Ao mesmo tempo, há muitas notícias no caminho, diferentes participantes e processar suas próprias caixas de correio.
- **适合分布式（Distribution-ready）。**Se o participante estiver no mesmo processo ou em outra máquina, a caixa de recepção + transmissão são todas as mesmas abstrações.

### 拓(Topologias)

- **RoundRobinGroupChat。**智能体按固定顺序轮流执行──
- **SelectorGroupChat。**选择器智能体根据对话上下文决定下一位执行者──
- **Magentic-One。**面向网页浏览、代码执行、文件处理的参考多智能体团队, fundada em AgentChat 之之上──

### 可观测性 (Observabilidade)

Introdução OpenTelemetry 支持──每条消息输出一个跨度(Spanish),工具调用按照2026年 OTel GenAI 语义约定(第 23 课)携带 `gen_ai.*`- Atividade.

### 状态:维护模式(Estado: modo de manutenção)

No início de 2026, AutoGen v0.7.x  está estável, disponível para pesquisa e modelo original. Microsoft  já vai desenvolver um foco na direção da produção de produtos posteriores. Microsoft Agent Framework                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

```figure
actor-mailbox
```

## 动手实现(Construir)

`code/main.py`实现标准库参与者运行时:

- `Message`:带类型载荷,包含 `sender`- Não.`recipient`- Não.`topic`- Não.`body`- Não.
- `Actor`:带 `receive(message, runtime)`O que é que é isso?
- `Runtime`O processo de separação de problemas de saúde e de saúde
- 双参与者演示:`ReviewerAgent`评审代码,`ChecklistAgent`运行检查清单;两者交换消息直到达成共识──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示消息投递、 um participante ocorre um falha-multa e outro não se desmorona, bem como as partes recebem conclusões comuns¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

## 实际应用(Use It)

- **AutoGen v0.4/v0.7**(维护中): estabilmente apoiando a investigação, o tipo original e o modo de multi-inteligência.
- **Microsoft Agent Framework**: produção reencarnador,2025 年 10 月公开预览; em actualizada API usar o mesmo modelo de participantes ideias。
- **LangGraph 群体拓扑（Swarm topology）**(第 13 课): através de ferramentas de partilha de informações para realizar um modelo similar.
- **自定义参与者运行时（Custom actor runtime）**O que é necessário para o transporte de dados?

## 交付成果(Enviá-lo)

`outputs/skill-actor-runtime.md`Para determinar a tarefa de vários organismos inteligentes gerar o mínimo de participantes, o módulo de execução e o módulo de equipe, pode ser escolhido RoundRobin ou Selector.

## 练习(Exercícios)

1. 添加死信队列(Dead-letter queue,DLQ): processador lançar fora anormal, vai fracassar notícias provisório, para inspeção artificial.
2.  realização `SelectorGroupChat`Selector participador: Based on dialog status selection who处理下一条消息。
3. 添加分布式传输: Usar JSON-over-HTTP  servidor substituir o processo dentro de uma fileira, para que o participante possa executar em diferentes processos.
4. Para cada mensagem de entrada em linha, transmissão, ou não operação substituta de realização.`gen_ai.agent.name`- Não.`gen_ai.operation.name`- Não.
5. 阅读 AutoGen v0.4 架构文章──将玩具实现迁移到真实 `autogen_core`API... O que é que você esqueceu de importante para a produção?

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 参与者（Actor） | “智能体” | 私有状态 + 收件箱 + 处理器，没有共享内存 |
| 消息（Message） | “事件” | 带类型载荷，是参与者唯一交互方式 |
| 收件箱（Inbox） | “邮箱” | 每参与者的待处理消息队列 |
| 运行时（Runtime） | “智能体宿主” | 路由消息并隔离故障的事件循环 |
| 主题（Topic） | “通道” | 参与者间命名的发布订阅路由 |
| 故障隔离（Fault isolation） | “让它崩溃” | 单个参与者失败不会使其他参与者崩溃 |
| RoundRobinGroupChat | “固定轮转团队” | 智能体按顺序轮流执行 |
| SelectorGroupChat | “上下文路由团队” | 选择器决定下一位执行者 |
| Magentic-One | “参考团队” | 面向网页、代码、文件的多智能体团队 |

## 延伸阅读(Ler mais)

- [AutoGen v0.4，Microsoft Research](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/): Re-designado文章。
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)O programa de formação de um grupo de estudantes
- [OpenTelemetry GenAI 语义约定（Semantic conventions）](https://opentelemetry.io/docs/specs/semconv/gen-ai/)AutoGen 默认输出跨度──
