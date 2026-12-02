# 共享记忆与黑板模式(Memória compartilhada e padrões de quadro negro)

> 2026 Ano Multi Inteligente Sistema de vida de duas formas:**消息池（Message pool）**, como AutoGen GroupChat, MetaGPT, quem tem acesso à informação de quem tem acesso;**带订阅的黑板（Blackboard with subscription）**, como Context-Aware MCP、Matrix, Inteligência e Inteligência.**记忆投毒（Memory poisoning）**O que é um sistema de controle de dados que pode ser usado para controlar a situação de um organismo inteligente?

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~75 分钟

## 问题(Problema)

O multi-inteligente precisa de partilha de fatos. O transmissão de mensagens é um programa direto, mas com uma duplicação extra reinventa o estado de partilha. O desenvolvimento e a facilidade de injeção de drogas para todos os proprietários.

Um corpo inteligente coloca o seu fantasma em um estado compartilhado, todos os leitores dele descendo o seu corpo inteligente coloca o seu fantasma em um estado compartilhado. Quando o ser humano descobriu, a cadeia de raciocínio já entrou em cinco etapas, pois é a terceira mensagem mais antiga da escrita.

É o segundo maior número de falhas registradas em uma família de doenças, mas também é estrutural: falta de fontes de rastreamento e qualquer design de memória compartilhada de um comprovador inscrito, eventualmente surge.

## 概念(Concept)

### 两种主要拓(As duas principais topologias)

**完整消息池（Full message pool）。**Cada dispositivo inteligente lida todas as notícias, AutoGen GroupChat e MetaGPT utiliza este método.

```
agent-A ──写入──▶ ┌────────────────┐ ◀──读取── agent-D
                  │ 消息池         │
agent-B ──写入──▶ │                │ ◀──读取── agent-E
                  │（全局日志）    │
agent-C ──写入──▶ └────────────────┘ ◀──读取── agent-F
```

**带订阅的黑板（Blackboard with subscription）。**智能体声明感兴趣主题,底层只路由相关消息──CA-MCP(arXiv:2601.11595) 和Matrix 去中心化框架(arXiv:2511.21686) adoção ∼ expand ainda mais, mas precisa pré-design modelo, garantir que a assinatura tenha significado──

```
                  ┌─ 主题: prices ───┐
agent-A ──发布──▶ │                  │ ──▶ agent-D（已订阅）
                  ├─ 主题: orders ───┤
agent-B ──发布──▶ │                  │ ──▶ agent-E（已订阅）
                  ├─ 主题: alerts ───┤
agent-C ──发布──▶ │                  │ ──▶ agent-F（已订阅）
                  └──────────────────┘
```

### Cada vez que cada um ganha

- 智能体少 ((< 10) 、异构、对话时域短时,**完整消息池**O que todos veem é muito simples.
- O que é um problema de saúde?**黑板**占优──路由节省词元成本、 reduzir a contaminação do ambiente.

Sistema de produção comum: nível superior de planejamento com pequena piscina completa, nível inferior de trabalhadores com quadro negro.

### Uma memória em um cenário)

Três tarefas de estudo de inteligência: A é pesquisador, B é resgatador, C é analista.

1. A página de obtenção, escrever condição:  estudo relatório 准确率提升 42%──
2. ページ实际说提升 4.2%──A 幻觉出小数点错误──
3. B 读取共享状态后写:报告准确率大幅提升 42%
4. C 读取共享状态后写:建议采用,42% 提升具有变性──
5. O último relatório cita 42% de números que nunca existiam.

Não há queda de inteligência, não há falhas de teste, o sistema trabalhou.

### Porquê é um problema estrutural?

没有共享状态,A 的幻觉留在A 上下文中,下游重新获取或推导,可能发现错误――朴素共享状态让A 的上下文成为所有者的上下文,把幻觉洗成事实――

O problema não é o estado de partilha em si, mas sim**没有来源追踪、没有独立验证者的共享状态** Três medidas:

1. **每次写入记录来源（Provenance）。**Cada artigo registra quem escreveu, quando escreveu, quando escreveu, quando escreveu e quando citou.
2. **写入版本化并仅追加。**A correcção é substituir as novas disposições do antigo registo, e não a actualização original, o trânsito de auditoria pode ser mantido.
3. **至少保留一个不能写共享状态的智能体。**Apenas leitor verificador extracar, recuperar, marcar incongruentes. Ainda vai ler o bloco de notícias, por isso pode ser enganado, mas vai contratar o registro original de cada verificação, por isso não pode ser escrito, por isso, ele determinou que nunca será colocado no estado de reescritura de fatos de drogas.

### 黑板先例(precedente de quadro negro, Hayes-Roth 1985)

黑板模式比 LLM 智能体早四十年──Hayes-Roth(1985,控制的黑板架构) descrição专职知识源) conhecimento fonte) observar toda a área黑板、贡献局部解并触发其他知识源,2026年黑板(CA-MCP、Matrix) assim, apenas LLM 智能体成为知识源,JSON 块成为局部解──旧文献、已有争用机会式控制、一致性方案,现代系统正在重新发现──

### 投影与完整视图(Projeção vs visão completa)

O quadro negro de cada subscriber dá-lhe um projeto de um mesmo tópico.**逐智能体投影（Per-agent projection）**Para o papel, a função de papel será repleta em um pedaço de papel.

逐智能体投影扩展更远, mas precisa de um modelo, caso contrário cada um dos seus elementos está em uma nova construção de projetos provisórios.

### 写争用模式(patrões de conteúdo de escrita)

Muitos intelectuais simultaneamente escrever são problemas de desenvolvimento, não apenas LLM  problemas.

- **串行写入者（Sequential writer，单生产者）。**Todos os escritos passaram por um harmonizado, simples mas com botelhas.
- **带版本的乐观并发（Optimistic concurrency）。**Cada registro tem uma versão, versão não está escrito e não está sendo repetido, é uma técnica clássica de base de dados.
- **主题分区（Topic partitioning）。**Diferentes grupos inteligentes possuem diferentes temas, não há disputas entre temas, mas precisam de designar áreas de fronteira.

O número de candidatos a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato a candidato-prespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespresprespres

### Não escrever verificador

O último passo importante é o de um só leitor.

- 验证人与团队共享状态,读取黑板或消息池──
- O verificador não tem condição de escrever um texto, só pode escrever um documento de verificação independente.
- 验证者独立获取写入引用的来源,标记分歧──
- O verificador é um organismo inteligente que toma decisões independentes e que não se opõe ao seu comportamento.

没有隔离,验证输遇成为池中新条目, 受到污染的池污染验证人,验证人再污染验证结果──

```figure
swarm-blackboard
```

## 动手实现(Construir)

`code/main.py`Usar Python  implementar duas formas de expansão  simplificar ataques de drogas  e três medidas de alívio 

- `MessagePool`:可完整读取的线程安全仅添日志──
- `Blackboard`O que é o "Supporting"
- `ProvenanceEntry`Cada vez que o seu nome é um "História"
- `PoisoningScenario`O estudo foi realizado em um laboratório de ciências da informação.
- `Verifier`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- 运行 1(无验证者): 42% do seu estudo 传播到最终报告──
- 运行 2(有验证人): 验证人标记不一致,池标为旗,最终报告包含撤回声明──

## 实际应用(Use It)

`outputs/skill-memory-auditor.md`审计多智能体共享记忆设计的来源追踪、版本管理、验证者隔离──新架构投产前运行──

## 交付成果(Enviá-lo)

任何共享记忆设计都应:

- Cada vez que escrevo o seu registro`(writer, timestamp, prompt_hash, tool_calls_cited, source_uri)`- Não.
- 日志只有追加──纠正是引用被取代记录的新条目──
- Pelo menos, a implantação de um corpo inteligente de fonte independente com capacidade de acesso apenas para leitura.
- 验证输出走独立通道, não voltar a compartilhar.
- 记录替代性写入占比,上升是幻觉模式的早期证据──

## 练习(Exercícios)

1. 运行 `code/main.py`, confirmar o funcionamento 1 传播幻觉,运行 2 发现它──
2. 增加第二幻觉:B 编编数据集大小──验证者应发现两者,无需专门为任何一个调校──
3. Vai mudar o conjunto de água`prices`- Não.`summaries`- Não.`analyses`Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject: Subject:
4. 阅读 Hayes-Roth(1985,控制的黑板架构), encontrar duas espécies de cursos não discutidos 、2026年系统可以受益的控制模式──
5. 阅读 CA-MCP(arXiv:2601.11595),把共享上下文存储映射到 `code/main.py`Em: MessagePool ou Blackboard 类──CA-MCP 额外增加哪些原语?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 消息池（Message pool） | “共享聊天历史” | 所有智能体读取的仅追加日志，完全透明，扩展差。 |
| 黑板（Blackboard） | “共享工作区” | 主题键控发布/订阅，订阅相关主题，扩展更远。 |
| 来源追踪（Provenance） | “谁写了什么” | 每次写入的元数据：写者、时间戳、提示词、来源。 |
| 记忆投毒（Memory poisoning） | “幻觉传播” | 一个错误进入共享状态，下游当成事实。 |
| 仅追加（Append-only） | “不原地更新” | 纠正用新条目取代旧条目，保留审计轨迹。 |
| 不可写验证者（Unwritable verifier） | “独立审计员” | 重新获取来源并标记不一致的只读智能体。 |
| 投影（Projection） | “限域视图” | 从全局状态计算的逐智能体视图，LangGraph 归约器是典型。 |
| 知识源（Knowledge Source） | “专职智能体” | Hayes-Roth 1985 年对黑板参与者的称呼。 |

## 延伸阅读(Ler mais)

- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)MAST, classes, memorização, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, drogas, etc.
- [CA-MCP：上下文感知多服务器 MCP（Context-Aware Multi-Server MCP）](https://arxiv.org/abs/2601.11595): coordinar MCP  servidor                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
- [Matrix：去中心化多智能体框架（decentralized multi-agent framework）](https://arxiv.org/abs/2511.21686): não centro de redação
- [LangGraph 状态与归约器（state and reducers）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): produção de projetos de cada um
- [Anthropic：如何构建多智能体研究系统（How we built our multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system): origem e certificação do departamento de produção
