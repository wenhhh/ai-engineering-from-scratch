# 并行 / 群体 / 网络化架构(Parallel / Swarm / Arquiteturas em Rede)

> Comparativamente com os observadores, aqui não há nenhum decisor central. O sistema inteligente lida com eventos comuns. O sistema de controle e dados são representados como mensagens de sequenciação de linhas distribuídas, eliminando os blocos de redação. O peso é claro: com determinação e traçabilidade, o sistema de expanção é adequado para uma grande quantidade de problemas independentes, não para uma única e constante planejamento.

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`, `queue`), TypeScript
**Prerequisites:** Phase 16 · 05 监督者模式（Supervisor Pattern）, Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(Problema)

O supervisor pode se expandir para vários trabalhadores, que são centenas? O supervisor se tornará um botelho: quem faz cada decisão passa por um corpo inteligente.

群体架构反转设计── não é mais um trabalho enviado pelo planejador central, mas sim por um trabalhador que assume tarefas de uma linha de trabalho comum── coordenação 内置于事件总线语义──

## 概念(Concept)

### 结构(A forma)

```
                ┌──── 共享队列 ───────┐
                │                      │
       ┌────────┼────────┐  ◄──────┬───┘
       ▼        ▼        ▼         │
     工作者   工作者   工作者   工作者
      A        B        C        D
       │        │        │         │
       └────────┴────────┴─────────┘
                 │
                 ▼
               结果池
```

没有编排者──每个工作者重复:拉取任务、处理、写结果,并可将后续任务进入队──

### 群体何时适合 (quando o enxame se encaixa)

- **大量独立任务。**抓取、转换、分类, tarefas interdependentes.
- **耗时不同的工作。**Se algumas tarefas demoram 100ms, outras 10s, o grupo automaticamente equilibra carga, o rápido trabalhador tira a próxima tarefa; o supervisor deve prever o tempo de utilização.
- **吞吐量优先于确定性。**关注总完成时间,而非严格顺序──

### 群体何时失败 (quando o enxame falha)

- **有序工作流。**O terceiro passo requer o segundo passo de saída, o grupo pode estar no segundo passo antes de iniciar o terceiro passo.
- **需要全局计划的任务。**Problemas de estudo complexos beneficiam os organizadores                                                                                                                                                                                                                                                       
- **调试。**没有中心日志,又是异步工作,复现缺陷成本高──

### Matrix ((arXiv:2511.21686)

Matrix é um artigo sobre o ano 2025 que levará a idéia do grupo ao fim natural: o fluxo de controle e o fluxo de dados são uma série de informações distribuídas em uma linha de ordem. Não há um coordenador central, a persistência de informações traz um erro.

贡献是一种编程模型:多智能体协调变成这个智能体订阅什么消息主题?,而不是监督者接着选哪个智能体?──系统因此像发布/订阅(Pub/sub)事件网格──

### 图框架中的群体(Camada em quadros gráficos)

LangGraph 2025 文档明确将群体架构列为多智能体模式之一:智能体是节点,边构构有环有图,任何节点都可从池中激活──工作者根据条件选择可用工作,而不是由监督者分配──

### 故障模式: Hung Hung Hungry与热点集中 (fome e pontos quentes)

Se todos os trabalhadores tiverem as tarefas mais rápidas, as tarefas maiores continuarão sendo realizadas até que apenas elas sejam restadas.

缓解措施:
- 带显式老化 ()                                                                                                                                                                                                                                                           
- 工作者专门化: certos trabalhadores apenas recebem tarefas longas.
- 背压(Back-pressure): limitação do número de tarefas curtas na linha de trabalho.

### Com base no conteúdo (ou em links de roteamento baseados em conteúdo)

群体天然适合基于内容的路由 (→ Routing baseado em conteúdo, § 22 课) ⋅ não apenas com a linha de linha geral, mas para cada tipo de linha de linha de construção de mensagens, os especialistas só subscrevem seu próprio tipo.

```figure
sw-work-stealing
```

## 动手实现(Construir)

`code/main.py`实现从共享 `queue.Queue`拉取任务的4 工作者线程群群── tarefa de cada vez mais rápido, rápido ou lento── apresentação:

- **串行基线：**Um trabalhador faz a tarefa toda.
- **固定分配：**Cada tarefa é previamente atribuída a um trabalhador específico, similar ao modelo de supervisor.
- **群体：**工作者 from shared squares 拉取任务──

O grupo auto-equilibra a carga; distribuição fixa em tarefas de distribuição mais lenta, fazendo com que os trabalhadores rápidos sejam colocados.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出显示各工作者任务数 (output) 输出显示各工作者任务数 (output) 输出显示各工作者任务数 (output) 输出显示各工作者任务数 (output) 输出显示各工作者任务数 (output) 输出显示各工作者任务数 (output) 输出显示各工作者任务数 (output) 输出显示各工作者任务数 (output) 输出显示各工作者任务数) 输出显示各工作者任务数 (output) 输出显示各工作者任务数 (output) 输出时间时间) 输出时间时间时间

## 实际应用(Use It)

`outputs/skill-swarm-fit.md`评估任务应使用群体还是监督者──输入为任务独立性、耗时差、排序要求、可调试性需要──

## 交付成果(Enviá-lo)

检查清单:

- **带老化的优先队列。**防止长任务饥饿── Não é preciso.
- **工作者幂等性（Idempotency）。**工作者中途崩时, tarefas podem ser arrastadas várias vezes.
- **持久队列（Durable queue）。**Produção em uso Kafka、Redis Streams 或数据库队列──`queue.Queue`                                                                                                                                                                                                                                                              
- **按任务观测。**Cada tarefa tem um ID de rastreamento, cada trabalhador usa-o para registrar.
- **背压。**O número de trabalhadores em que a linha de trabalho aumenta rapidamente, diminui a produção.

## 练习(Exercícios)

1. 运行 `code/main.py`◊ Em termos de tempo de variação de carga de trabalho, o grupo é mais rápido do que o grupo de distribuição fixa?
2. 增加优先队列变体(用 `queue.PriorityQueue`)── por missão  importância 字段 repartição de prioridades, observar se as missões de baixa prioridade estão a sofrer fome
3. 实现热点检测器:任一工作者处理任务超过最慢工作者 3 times时记录日志―― que características tem essa distribuição de tempo?
4. 阅读Matrix 论文(arXiv:2511.21686) Resumo e § 3 节, apontando um beneficio específico ((expansão) e um sacrifício ((traçabilidade、 determinação) 
5. 把演示改为包含 (task_type, payload) 元组的 `queue.Queue`, trabalhadores só subscrevem a um tipo específico de tarefas.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 群体架构（Swarm architecture） | “去中心化智能体” | 工作者从共享队列拉取任务，无中心编排者。 |
| 事件总线（Event bus） | “智能体订阅主题” | 按类型或内容向工作者路由任务的消息代理。 |
| 饥饿（Starvation） | “任务从不运行” | 高优先级工作持续到达，使低优先级任务一直无人领取。 |
| 热点集中（Hot-spotting） | “一个工作者被淹没” | 大部分任务落到一个工作者的负载不均。 |
| 背压（Back-pressure） | “减慢生产者” | 队列满时通知上游停止生产的机制。 |
| 幂等工作者（Idempotent worker） | “可安全重跑” | 同一任务处理两次产生相同结果；工作者可能中途崩溃，因此必须如此。 |
| 持久队列（Durable queue） | “崩溃后仍存活” | 磁盘或复制存储支持的队列，工作者崩溃不会丢任务。 |
| Matrix 框架（Matrix framework） | “完全消息传递的群体” | 数据流和控制流都是分布式队列上的序列化消息。 |

## 延伸阅读(Ler mais)

- [LangGraph 工作流与智能体：群体架构（Swarm Architecture）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): evidência
- [Matrix：多智能体系统去中心化框架（A Decentralized Framework for Multi-Agent Systems）](https://arxiv.org/abs/2511.21686): completa消息传递群体
- [Anthropic 工程：Research 为何选监督者而非群体（why supervisor not swarm in Research）](https://www.anthropic.com/engineering/multi-agent-research-system)O sistema de produção específico: por que é que esta escolha foi feita?
- [AutoGen v0.4 行为者模型文档（actor-model docs）](https://microsoft.github.io/autogen/stable/)Event Driving Actors rewrite, porém, GroupChat mais perto do grupo
