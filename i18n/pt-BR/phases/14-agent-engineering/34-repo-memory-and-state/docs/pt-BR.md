# 仓库记忆与持久状态 (Repo Memória e estado duradouro)

> 聊天历史易失,仓库持久──工作台将智能体状态存入版本化文件,使下次会话、下次智能体和下位审查员都从同一事实来源读取──

**Type:** Build
**Languages:** Python（标准库，可选 `jsonschema`）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- Definir o que pertence ao armazém de memórias, o que pertence ao chatter histórico.
- Por`agent_state.json`和 `task_board.json`编写 JSON 结构定义(JSON Schema)。
- Construir um gerenciador de estado, atômico, carregamento, experimentação, modificação e perpetuamento de estado.
- Utilize structure definition (Schema) rejeitar erros de escrita, evitar perder o trabalho.

## 问题(O problema)

智能体结束会话,聊天关闭――下个会话开启,询问从哪里开始――模型说让我检查文件,读取过时笔记,重复已完成工作――更糟的时候,它重写已完成文件,因为没有人告诉它文件已完成――

工作台的解决办法是仓库记忆: estado colocado em仓库 JSON 文件, de acordo com a estrutura definida (Schema) escrita, átomo perpetuado, fácil de comparar diferença em código de revisão.

## 概念(O conceito)

```mermaid
flowchart LR
  Agent[智能体循环] --> Manager[StateManager]
  Manager --> Schema[agent_state.schema.json]
  Schema --> Validate{有效?}
  Validate -- 是 --> Write[agent_state.json]
  Validate -- 否 --> Reject[拒绝并抛出异常]
  Write --> Manager
```

### 什么属于仓库记忆 (o que pertence à memória repo)

| 应包含 | 不应包含 |
|---------|-----------------|
| 活跃任务 ID | 原始聊天记录 |
| 本会话改动文件 | 词元级推理追踪 |
| 智能体所作假设 | “用户似乎不耐烦” |
| 未解决阻塞 | 采样生成内容 |
| 下一步动作 | 厂商特定模型 ID |

判据是持久价值: 3 meses depois CI 重跑时是否仍有用?

### 结构定义优先的状态 (estado de schema-primeiro)

JSON  estrutura definição  JSON Schema) é um acordo. Sem ele, cada sistema inteligente vai adicionar por si mesmo novos segmentos, o revisor deve cada vez entender novamente a estrutura de dados, o código também deve ser escrito para a versão anterior.

结构定义涵盖:

- É necessário.
- 允许的  permitem`status`Valores
- 禁止值,例如数组不能为 `null`- Não.
- 模式约束, por exemplo, tarefa ID 匹配 `T-\d{3,}`- Não.
- Usado em em mudança de versão.

### 原子写入(Atomic escreve)

status-writing must be able to bear part failure: primeiro escrever temporário, fsync, re-denominar cobrir objetivo.

### 迁移(Migrações)

结构定义变更时,应在升级版本的同时交交交迁脚本――状态文件携带 `schema_version`字段;管理器拒绝加载无法迁移的版本──

```figure
wb-state-persist
```

## 动手实现(Construir)

`code/main.py`实现:

- `agent_state.schema.json`和 `task_board.schema.json`- Não.
- 纯标准库验证器,支持 JSON 结构定义(JSON Schema) 的子集:required、type、enum、pattern、items。
- `StateManager.load`- Não.`StateManager.update`- Não.`StateManager.commit`, usando documentos provisórios加重命名实现原子写入.
- Modificação, perpetuidade, recargação e demonstração de consonância.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本写入 `workdir/agent_state.json`和 `workdir/task_board.json`, em duas rodadas, modificá-las, cada passo imprimido através do estado da experiência.

## Modelo de produção em silêncio)

Os seguintes quatro práticas permitem que o mínimo de soluções deste curso seja utilizado para um único armazém de cooperação de vários organismos inteligentes:

**临时文件加重命名的原子写入不是可选项。**2026 ano 3 meses Hive  relatório de deficiência do projeto claramente registado este modelo de insuficiência: através `write_text()`写入 `state.json`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`tempfile.mkstemp`, escrever,`fsync`- Não .`os.replace`, último em POSIX e Windows 上原子重命名──本课 `atomic_write`É o que faço.

**每次非幂等工具调用都要有幂等键。**O sistema de informação é um sistema de informação que permite a informação sobre o sistema de informação e de informação.`pending_calls.jsonl` Reprovação de ID de verificação, existência de dados sobre o uso e uso de cache resultados。 Antropic 和 LangChain em 2026                                                                                                                                                                                                                                              

**大型产物与状态分离。**Não coloque CSV, long dialog record ou gerar arquivo em arquivo.`agent_state.json` conservar o produto em formato de ficheiro, ou em modo de armazenamento de objetos, o estado apenas retém o caminho.

**事件溯源用于审计，快照用于恢复。**Cada vez mais mudanças`state.events.jsonl`), periodicamente 快照到`state.json` recuperação de tempo, re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re

**迁移结构定义（Schema），否则拒绝加载。**整数 `schema_version`É um problema. O administrador encontra uma versão desconhecida do documento.`tools/migrate_state.py`Cada vez que se inicia, se realiza.

## 实际应用(Use It)

Produção:

- **LangGraph 检查点存储器（Checkpointers）。**Assim como o pensamento, diferentes armazenamentos. O estado do gráfico se perdurará até SQLite. Postgres ou auto-definido. Quando o ponto de verificação de armazenamento falha.
- **Letta 记忆块（Memory blocks）。**遵循结构定义 (Schema) 的持久记忆块 (第 14 阶段 · 08) 』
- **OpenAI Agents SDK 会话存储（Session store）。**Pode ser inserido e apoiado na estrutura definida.

## 交付成果(Enviá-lo)

`outputs/skill-state-schema.md`Projeto gerar uma estrutura JSON definida (JSON Schema), separadamente para estado e taskboard, ao mesmo tempo gerando o envio de átomos para Python.`StateManager`和迁移脚本骨架, evitar infraestrutura definição de elevação de nível de destruição de trabalho.

## 练习(Exercícios)

1. 添加 `last_human_touch`时间──人工编辑后五秒内拒绝智能体写入──
2. 扩展验证器支持 `oneOf`, para que as tarefas possam ser tarefas de construção ou de revisão de diferentes elementos necessários.
3. 添加 `schema_version`,编写 v1到 v2 迁移,将 `blockers`重命名为 `risks`- Não.
4. Mover os arquivos locais para SQLite, manter`StateManager`A API não muda.
5. Deixe dois seres inteligentes produzir 50 milissegundos de texto para o mesmo estado.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 仓库记忆（Repo memory） | “笔记文件” | 按结构定义（Schema）存储在仓库跟踪文件中的状态 |
| 结构定义优先（Schema-first） | “校验输入” | 先定义契约，再写入，拒绝漂移 |
| 原子写入（Atomic write） | “重命名就行” | 写临时文件、fsync、重命名，防止部分失败造成损坏 |
| 迁移（Migration） | “结构定义升级” | 将 vN 状态转换为 v(N+1) 状态的脚本 |
| 权威记录系统（System of record） | “事实来源” | 工作台视为权威的产物 |

## 延伸阅读(Ler mais)

- [JSON 结构定义（JSON Schema）规范](https://json-schema.org/specification.html)
- [LangGraph 检查点存储器（Checkpointers）](https://langchain-ai.github.io/langgraph/concepts/persistence/)
- [Letta 记忆块（Memory blocks）](https://docs.letta.com/v1-sdk/memory/memory-blocks)
- [Fast.io《AI 智能体状态检查点实践指南》（AI Agent State Checkpointing: A Practical Guide）](https://fast.io/resources/ai-agent-state-checkpointing/): prioritário definir estrutura ▌ disponível  etc.
- [Fast.io《AI 智能体工作流状态持久化：2026 最佳实践》（AI Agent Workflow State Persistence: Best Practices 2026）](https://fast.io/resources/ai-agent-workflow-state-persistence/)O que é que é o problema?
- [Hive 问题 #6263：非原子 state.json 写入被静默忽略](https://github.com/aden-hive/hive/issues/6263): real projetos
- [eunomia《检查点/恢复系统：演进、技术、应用》（Checkpoint/Restore Systems: Evolution, Techniques, Applications）](https://eunomia.dev/blog/2025/05/11/checkpointrestore-systems-evolution-techniques-and-applications-in-ai-agents/):将操作系统历史中的检查点/恢复 智能体的基本构件
- [Indium《2026 年长时间运行 AI 智能体的七种状态持久化策略》（7 State Persistence Strategies for Long-Running AI Agents in 2026）](https://www.indium.tech/blog/7-state-persistence-strategies-ai-agents-2026/)
- [Microsoft Agent Framework，压缩（Compaction）](https://learn.microsoft.com/en-us/agent-framework/agents/conversations/compaction):厂商检查点管理器
- 第 14 阶段 · 08: memória blocos com descanso
- 第 14 阶段 · 32: 本课为编写结构定义的三文件最小方案
- 第 14 阶段 · 40: De acordo com a mesma estrutura definida
