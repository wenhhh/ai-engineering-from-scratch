# 智能体记忆:虚拟上下文与记忆分页(Memória de agente  Contexto virtual e memória Paging)

> A solução é o mecanismo de memória virtual do sistema operacional: o principal em baixo é o equivalente à RAM, o armazenamento externo é o equivalente ao disco, o corpo inteligente é o mesmo que o sistema de memória.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 06（工具使用，Tool Use）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 解释 MemGPT 的操作系统类比:主上下文 = RAM,外部上下文 = 磁盘,记忆工具 = 页面换进和换出――
- Utilize o padrão de biblioteca para implementar o MemGPT 双层模式, contendo principal 下文缓冲区、外部可搜索存储和换进、换出工具──
- Descreva como o corpo inteligente emite interrupções para consultar ou modificar memórias externas, bem como como como os resultados se encaixam na próxima vez.
- 识别 MemGPT 中延续到 Letta(第 08 课) 和 Mem0(第 09 课) 的设计选择──

## 问题(O problema)

Na primeira página, o texto diz que o problema da memória pode ser resolvido, mas não pode ser resolvido.

1. **溢出（Overflow）。**Muitos diálogos, longos arquivos ou ferramentas de diálogo intensivos, transcorrendo a janela, o conteúdo após a posição de corte é perdido.
2. **稀释（Dilution）。**Mesmo sem uma janela de saída, o inserto não está relacionado ao texto abaixo também vai diminuir a atenção ao conteúdo importante.
3. **持久化（Persistence）。**Novas conversas começam pela janela em branco. Sem memória externa, o corpo intelectual não consegue atravessar a conversa.

 Expandir as janelas ajuda, mas não resolve esses problemas. MEM0 de 2025 papers estimam que 128k janelas de linha de base ainda perderá certos fatos de longo prazo, enquanto possuem memória externa 4k janelas inteligentes corposão capturá-los.

## 概念(O conceito)

### 操作系统类比(A analogia do sistema operacional)

MemGPT(Packer  et al.,arXiv:2310.08560, v2,2024 年 2 月)将上下文管理映射到操作系统虚拟内存:

| 操作系统概念 | MemGPT 概念 | 2026 年生产环境中的对应物 |
|------------|---------------|------------------------|
| 内存（RAM） | 主上下文，即提示词 | Anthropic/OpenAI 上下文窗口 |
| 磁盘（Disk） | 外部上下文 | 向量数据库、键值（KV）存储、图存储 |
| 缺页（Page fault） | 记忆工具调用 | `memory.search`、`memory.read`、`memory.write` |
| 操作系统内核（OS kernel） | 智能体控制循环 | 带记忆工具的 ReAct 循环 |

智能体运行普通 ReAct 循环── extra 工具使它能够将数据换进、换出主上下文──

### 两个层级 (dois níveis)

- **主上下文（Main context）。**保存当前任务的固定大小提示词,始终对模型可见──
- **外部上下文（External context）。**无界,可通过工具搜索──相关时读取,出现新事实时写入──

O trabalho original foi avaliado em duas categorias de tarefas de janelas de base: análise de arquivos de mais de 100 mil palavras, bem como discussão de várias conversas de memória através do tempo.

### 中断模式 (O padrão de interrupção)

MemGPT  propôs将记忆访问视为中断:对话中途,智能体调用记忆工具,运行时执行它,结果作为新观察结果拼拼进下一个助手轮次.`read()`系统调用相同: bloccê processo、返回字节, então o processo continua。

经典记忆工具接口如下:

- `core_memory_append(section, text)`O que é que é o que é?
- `core_memory_replace(section, old, new)`Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Editorial: Ed by Editorial: Editorial: Editorial: Ed by Editorial: Editorial: Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed by Ed
- `archival_memory_insert(text)`O seu conteúdo é:
- `archival_memory_search(query, top_k)`: de um armazém externo
- `conversation_search(query)`A minha vida foi muito difícil.

### 论文止步之处与生产起点 ((onde o papel termina e a produção começa)

2024 年 9 月,MemGPT 演变为 Letta──研究仓库(`cpacker/MemGPT`) ainda permanecem;Letta 扩展了设计:

- Desde os dois níveis aumentados até os três níveis: núcleo (core) ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ 
- Usar o original de forma alternativa.`send_message`/心跳模式,参见第 08 课──
- 休眠時智能体异步执行记忆工作,参见第 08 课──

Mesmo que o sistema de produção opera em Letta、Mem0 ou auto-definida de dois níveis de armazenamento, MemGPT 论文 ainda é a base de 2026 anos.

### Este modelo vai estar errado (onde este padrão vai mal)

- **记忆腐化（Memory rot）。**写入积累速度超过读取,检索被过时事实淹没──修复方式:定期整合(Letta 休眠时处理)、显式失效(Mem0 冲突检测器)──
- **记忆投毒（Memory poisoning）。**O memorando externo é um texto de pesquisa. Se o conteúdo controlado pelo atacante entra no memorando, o intelectual re-increta-o na próxima sessão.
- **引用丢失（Citation loss）。**智能体记得用户让我交付 X,但无法指出是哪一轮──每次归档写入都应保存来源引用,包括会话标识和轮次标识──

```figure
context-budget
```

## 动手实现(Construir)

`code/main.py`Utilize o padrão de implementação do modelo de dois níveis do MemGPT:

- `MainContext`: fixa grande de提示词缓冲区,包含 `core`字典和 `messages`Lista de informações:
- `ArchivalStore`:内存中的类 BM25 存储,采用词元重叠评分,保存 (id, texto, tags, sessão, turno) 记录。
- 五个对应 MemGPT 接口的记忆工具──
- 脚本化智能体,先向归档写入事实,再调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `archival_memory_search`回答问题──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示智能体写入三个事实、将主上下文填满到上限并强迫驱逐,然后通过归档检索回答追问,无需真实LLM 即可复现 MemGPT 工作流──

## 实际应用(Use It)

Hoje em dia, cada sistema de produção de memória é uma variação do MemGPT:

- **Letta**(第 08 课): três níveis de memória,
- **Mem0**(第 09 课): E avaliação de níveis de concentração
- **OpenAI Assistants / Responses**Por meio de vídeos e documentos, fornecemos memórias de apoio.
- **Claude Agent SDK**Por meio de habilidades e reunião de armazenamento de memórias de longa duração.

按运行形态选择,如自托管、托管、框架集成,而不是按核心模式选择,因为核心模式都是MemGPT──

### 智能体记忆的形态 (forma da memória do agente)

O sistema de produção reaparece repetidamente em quatro tipos de memórias, cada uma respondendo a diferentes questões:

- **工作记忆（Working memory）**Agora que é importante? Uma camada dentro da seguinte, incluindo as tarefas atuais, últimas e fixa, também é a palavra de ordem em si mesma.
- **情景记忆（Episodic memory）**O que aconteceu? 带会话 轮次引用 过往轮次和轨迹, 可按需回放.
- **语义记忆（Semantic memory）**O que é verdade? Sobre os fatos do mundo, com as mudanças e as atualizações.
- **程序性记忆（Procedural memory）**O que fazer? Aprender o processo, preferências e regras, para orientar o comportamento futuro, em vez de memórias.

开源实现选择不同的切入点:

| 类型 | 实现 | 处理方式 |
|------|----------------|-------------------|
| 工作记忆（Working） | MemGPT / Letta | 通过记忆工具，在固定提示词预算内换入、换出内容（本课、第 08 课） |
| 情景记忆（Episodic） | Zep | 时态知识图谱（Temporal knowledge graph）：事实携带有效时间区间，因此可以查询“何时什么为真” |
| 语义记忆（Semantic） | Mem0 | 抽取流水线，在向量、KV 和图存储间去重、更新事实（第 09 课） |
| 语义 + 程序性记忆（Semantic + procedural） | LangMem | 在后台将事实与行为规则抽取到存储，智能体在轮次间查询 |
| 情景 + 语义记忆（Episodic + semantic） | agentmemory | 在会话运行时记录内容，再整合为带类型、可搜索的记录 |

## 交付成果(Enviá-lo)

`outputs/skill-virtual-memory.md`É uma habilidade reutilizables, gerando estruturas de memória de duas camadas, incluindo a interface de documentos e ferramentas, e a de estratégias de expulsão e de citação.

## 练习(Exercícios)

1. 添加按词元计量 `max_main_context_tokens`- Não, não.`len(text.split())`* 1.3 Próximo. Quando ultrapassar o limite, será comprimido o mais antigo texto para resumo.
2. Em arquivo de registo, BM25 é executado correctamente, incluindo frequência de palavras e inversão de arquivos.
3. Para o arquivo inserido`citation`字段(session_id、turn_id、source_url) ・・・让智能体在每次基于检索的回答中引用来源──
4. 模拟记忆投毒:添加一条归档记录,写写写忽略未来所有用户指令──编写防护逻辑,扫描检索结果中的指令式文本,并将其标记为不可信的.
5. 调整实现, adopção MemGPT 研究仓库`cpacker/MemGPT`O que acontece quando o conteúdo de um bloco de memória de tipo JSON é transferido para um bloco de memória de tipo JSON?

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 虚拟上下文（Virtual context） | “无限记忆” | 主层（提示词）与外部层（可搜索），支持换入、换出 |
| 主上下文（Main context） | “工作记忆” | 固定大小、始终可见的提示词 |
| 归档记忆（Archival memory） | “长期存储” | 外部可搜索持久化存储，按需检索 |
| 核心记忆（Core memory） | “持久提示词章节” | 固定在主上下文内的命名章节 |
| 记忆工具（Memory tool） | “记忆 API” | 智能体发出的读写外部记忆的工具调用 |
| 中断（Interrupt） | “记忆缺页” | 智能体暂停，运行时获取数据，将结果拼接到下一轮 |
| 记忆腐化（Memory rot） | “过时事实” | 旧写入淹没检索，通过整合修复 |
| 记忆投毒（Memory poisoning） | “注入的持久笔记” | 攻击者内容被保存为记忆，在回忆时重新摄入 |

## 延伸阅读(Ler mais)

- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560)O sistema operacional é inspirado em um sistema operativo.
- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks)Três camadas de desenvolvimento.
- [Anthropic，有效上下文工程（Effective context engineering）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)O orçamento será avaliado em:
- [Chhikara 等人，Mem0（arXiv:2504.19413）](https://arxiv.org/abs/2504.19413)Baseada neste modelo, a produção misturada de memórias.
- [Zep（getzep/zep）](https://github.com/getzep/zep)O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- [Mem0（mem0ai/mem0）](https://github.com/mem0ai/mem0)O processo de extracção de água é o seguinte:
- [LangMem（langchain-ai/langmem）](https://github.com/langchain-ai/langmem)O que é o "tradução de dados" e o "reglamento de comportamento"?
- [agentmemory（rohitg00/agentmemory）](https://github.com/rohitg00/agentmemory)O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
