# Produção expandida: linha de produção, ponto de inspecção e durabilidade

> Para expandir o sistema multi-inteligente para milhares de operações, é necessário**持久化执行（durable execution）**O longgraph                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `thread_id`写入检查点(默认使用 Postgres); processo de trabalho 崩会释租约,由另一个工作进程恢复──智能体可以无限期休眠,等待人工输入──**MegaAgent**(arXiv:2408.09955) para cada grupo de operadores de inteligência, com três estados:**纤程 / 异步（Fiber/async）**优于每任务一线程:线程 99% 的时间空等待代币,纤程在I/O 时协作式让出执行权──相反观点:Ashpreet Bedi'sScaling Agentic Software主张,在载证明需要更多组件前,只用**FastAPI + Postgres，不加其他东西**A estrutura simples pode ir mais longe do que o previsto. Esta aula construiu um diário de verificação permanente, com um status de transformação de cada linha de trabalho de um corpo inteligente, em comparação com a apresentação, e implementou o princípio prático da simples iniciação.

**Type:** Learn + Build
**Languages:** Python (stdlib, `asyncio`, `sqlite3`), TypeScript
**Prerequisites:** Phase 16 · 09 并行群体网络（Parallel Swarm Networks）, Phase 16 · 13 共享记忆（Shared Memory）
**Time:** ~75 分钟

## 问题(Problema)

O modelo original do multi-inteligente funciona num bloco de notas, três ciclos de eventos de memória comum do multi-inteligente.

- O corpo inteligente tem tempo de funcionamento.
- 工作 process会崩, reiniciar o estado perdido.
- O valor máximo da carga é 10 vezes o valor médio, necessitando de uma expansão do nível.
- O usuário paga por operação inteligente, o custo precisa de ser preciso uma vez.

O ciclo de eventos de memória não pode lidar com qualquer problema.

1. 带检查点工作流引擎(Temporal、LangGraph 运行时)
2. 带状态存储的消息队列(Postgres + SQS/RabbitMQ)
3. 行动者模型框架(MegaAgent para cada sistema inteligente que estabelece produtores e consumidores)
4. Autogênese: R$ 5 milhões

Esta aula é uma pequena versão de cada programa.

## 概念(Concept)

### 持久化执行模式(Execução durável, padrão)

持久化执行引擎在每步(LangGraph 称为超步) 后持久化完整程序状态──崩时:

```
工作进程在步骤中途崩溃
  -> 租约超时
  -> 另一个工作进程接手 thread_id
  -> 从最后的检查点恢复
  -> 不产生重复副作用
```

成立条件:

- **可序列化状态（Serializable state）。**Todos os estados de inteligência devem ser perpetuados.
- **确定性恢复（Deterministic resume）。**                                                                                                                                                                                                                                                              
- **幂等副作用（Idempotent side effects）。**O Ministério da Saúde (México) deve utilizar o instrumento de ajuda para a saúde.

LangGraph 在每个超步后写检查点;Temporal 在每个活动后写入;Restate 使用事件追溯源日志──三者实现相同模式──

### Cada passo de verificação de pontos de execução

Em LingGraph 运行时为例: cada corpo inteligente tem um`thread_id`; estado é tipo de dicionário; cada superpasso para o ponto de verificação escrever uma linha;. quando se recupera, o ponto de verificação final é re-posição, e não o início.`interrupt()`Esperar entrada artificial; executar o processo de manutenção e liberação de trabalho.

É um projecto de produção de referência para abril de 2026.

### MegaAgent's per-agent queue)

arXiv:2408.09955  descreve uma experiência de grande escala:

```
智能体 i：
  state ∈ {Idle, Processing, Response}
  in_queue   <- 发给智能体 i 的消息
  out_queue  -> 回复 + 副作用

协调者：
  组内聊天（同组智能体）
  组间管理员聊天（高层路由）
```

 dois níveis de coordenação fazem o diálogo dentro do grupo manter-se intenso, o diálogo entre os grupos manter-se raro, este é o modelo de manutenção do custo linear sob a escala de milhares de inteligentes.

### 异步与每任务一线程(Async vs thread-per-job)

LLM 调用受 I/O 限制──等下一个代币线程 99% do tempo está em vão── cada linha ocupa cerca de 1MB de armazenamento interno; 10.000 发发调用, apenas 需要 10GB──

纤程(Python `asyncio`、Vai para as rotinas 、Rust `tokio`O processo de desenvolvimento de um sistema de gestão de recursos humanos é um processo de desenvolvimento de recursos humanos.

Exemplo: recebeu CPU limitado de posterior processamento (嵌入、分词器技巧) ainda precisa de linha ou processo.

### Bedi's相反观点(O contraponto de Bedi)

Scaling Agentic Software(Ashpreet Bedi,2026) considera que a maioria dos equipes está em carga de quantidade

- FastAPI + Postgres.
- Cada vez que um corpo inteligente opera em uma linha, o seu estado é atualizado.
-  através `pg_notify`Ou simplesmente, Celery 工作进程 executação de tarefas posteriores.
- Em aplicação código implementar estratégias de re-teste.

Quando o funcionamento do corpo inteligente é menor que cerca de 100 , a escala da missão é controlada, isso geralmente é tudo o que é necessário.

Princípio: Quando se encontram problemas específicos que uma estrutura simples não pode resolver, apenas se adota um quadro de execução de perpétuação.

### 恰好一次语义(Exatamente-uma vez semântica)

Para pagar o funcionamento do sistema inteligente, é necessário que o sistema seja efetivamente executado uma vez, pelo menos uma vez, para o consumidor.

- **每次运行一个去重键（Dedup key per run）。**Em cada uso secundário, leva-o consigo.
- **发件箱模式（Outbox pattern）。**Os efeitos secundários são apresentados em primeiro lugar, depois executados por um processo independente.
- **补偿事务（Compensating transactions）。**Se o resultado é positivo, mas o registro de rastreamento não é válido, arranja uma compensação.

Estes são os modelos de engenharia de base de dados, não são LLM especiais.

### 彩虹部署 (Disposição do Arco-Íris)

Antropic's Multi-Smart Body Research System utilizando 彩虹部署: Multi-Smart Body Operations 时版本并发运行, evitar que cada código depósito termine de longo prazo Smart Body.

Esta é a prática padrão de um sistema de estado de longo prazo; o ponto de adaptação para o ano 2026 é que o corpo inteligente é sustentável por isso o ciclo de implantação deve ser compatível com este ponto.

### 典型生产检查清单(A lista de verificação da produção canônica)

- 持久化状态 (checkpoint,快照,或发件箱)
- Equipamentos e efeitos secundários
- Para o LLM 调用提供异步 I/O 层──
- Pelo menos uma vez, a entrega e a repetição.
- Para um trabalho de carga em estado de aplicação da Rainbow / 金丝雀部署.
- 可观测性:逐智能体轨迹、超步审计、重试计计器──

```figure
sw-checkpoint-replay
```

## 动手构建(Construir)

`code/main.py`实现:

- `CheckpointStore`O que é o que você quer fazer?
- `run_with_checkpoint(agent, thread_id)`O processo de trabalho do último ponto de inspecção foi recuperado.
- `AgentQueue`:逐智能体的无力 / Processing / Response 状态机,带小型工作队列──
- `demo_async_vs_threads()`A partir de hoje, o sistema de gestão de dados é mais complexo e mais eficaz.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:模拟崩后检查点恢复成功;异步版本在 < 1 秒内处理 500 并发调用;线程版本需要几秒,且每个并发单元使用内存高出若干数级;;

## 实际使用(Use It)

`outputs/skill-scaling-advisor.md`Para a perpétuação do programa de execução, fornecer recomendações:FastAPI + Postgres、LangGraph 运行时、Temporal或自定义──dependendo do carregamento、 estado de retenção de demanda e da frequência de implantação校准──

## 交付上线(Navio Ele)

典型生产加固:

- **从简单开始（Start simple，Bedi 原则）。**Use FastAPI + Postgres, até que a medida prove que falhou.
- **优化前先全面埋点（Instrument everything before optimizing）。**逐次运行延迟直方图、每步耗时、重试次数、失败分类──
- **副作用采用发件箱模式（Outbox pattern for side effects）。** especialmente pagamentos e API externa 调用
- **彩虹部署（Rainbow deploys）。**Durante a implantação, o funcionamento do sistema inteligente está em curso.
- **遇到以下具体问题时，采用持久化执行引擎（Adopt durable-execution engines，Temporal / LangGraph / Restate）：**长达一小时的人在回路等待、跨区域协调、复杂重试 / 补偿策略──
- **I/O 层采用异步（Async for the I/O layer）。**线程 仅用于受 CPU 限制后处理的.

## 练习(Exercícios)

1. 运行 `code/main.py` Confirmar que o ponto de controlo é válido; medir as diferenças de desenvolvimento dos passos e dos tramos.
2.  realização**发件箱（outbox）**O resultado é o resultado da análise de dados e de dados.
3. 模拟**彩虹部署（rainbow deploy）**Duas versões estão sendo executadas; cada uma das rotas tem metade de um novo thread_ids; confirma que o thread em andamento na versão anterior não está sendo interrompido.
4. 阅读下列链接中的 LangGraph 运行时文档―― Em versões auto-construídas FastAPI + Postgres, quais funcionalidades de execução são mais consumidas?
5. 阅读 MegaAgent(arXiv:2408.09955) 节三──其两层协调(组内 + 组间管理员聊天) é evidente── desenhar como se irá mapear para duas categorias de filas de filas de filas de filas de dados──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 持久化执行（Durable execution） | “持久化程序状态” | 引擎在每个超步后写入状态；崩溃恢复具有确定性。 |
| 超步（Super-step） | “事务边界” | 检查点之间的工作单元。LangGraph 术语。 |
| thread_id | “智能体运行标识符” | 绑定检查点与恢复逻辑的键。 |
| 幂等性（Idempotency） | “可安全重试” | 重复副作用产生的结果与执行一次相同。 |
| 发件箱模式（Outbox pattern） | “解耦副作用” | 将意图写入表；由独立执行器执行并标记完成。 |
| 至少一次投递（At-least-once delivery） | “可能重复” | 消息队列语义；去重键使消费者实现有效一次。 |
| 彩虹部署（Rainbow deploy） | “版本重叠” | 长时工作负载期间，多个运行时版本并发存在。 |
| 异步纤程（Async fiber） | “协作式让出” | 用户态并发；对于受 I/O 限制的负载，比线程便宜。 |
| 检查点（Checkpoint） | “状态快照” | 超步边界处的序列化状态，是恢复的关键。 |

## 延伸阅读(Ler mais)

- [LangChain：生产级深度智能体背后的运行时（The runtime behind production deep agents）](https://www.langchain.com/conceptual-guides/runtime-behind-production-deep-agents):LangGraph 运行时设计。
- [MegaAgent](https://arxiv.org/abs/2408.09955)A linha de produção de produtos de consumo de cada um dos países:
- [Matrix](https://arxiv.org/abs/2511.21686)A rede de informação serve como uma base de coordenação de um quadro de descentralização.
- [Temporal 文档（docs）](https://docs.temporal.io/)O processo de execução é de um tipo de processo de execução.
- [Anthropic：多智能体研究系统（Multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system)O programa de investigação e desenvolvimento da tecnologia da informação (RED) foi desenvolvido em 1996.
