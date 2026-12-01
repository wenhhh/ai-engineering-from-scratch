# 仓库记忆与持久状态 (Repo Memoria y estado duradero)

> 聊天历史易失,仓库持久──工作台将智能体状态存入版本化文件,使下次会话、下次智能体和下位审查员都从同一事实来源读取──

**Type:** Build
**Languages:** Python（标准库，可选 `jsonschema`）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 定义什么属于仓库记忆,什么属于聊天历史──
- Por lo tanto ,`agent_state.json`Y `task_board.json`编写 JSON 结构定义(JSON Schema)。
- Construir el estado de gestión, atómico carga, experimentación, modificación y perpetuado estado.
- Utilize structure definition (Schema) rechazar errores de escritura, evitar daños en el trabajo.

## 问题(El problema)

智能体结束会话,聊天关闭――下个会话开启,询问从哪里开始――模型说让我检查文件,读取过时笔记,重复已完成工作――更糟糕的时候,它重写已完成文件,因为没有人告诉它文件已完成――

工作台的解决方案是仓库记忆: estado en el almacenamiento JSON 文件, según la estructura definida (Schema) de la escritura, el átomo perpetuation, en el código de revisión es fácil comparar diferencias.

## 概念(El concepto)

```mermaid
flowchart LR
  Agent[智能体循环] --> Manager[StateManager]
  Manager --> Schema[agent_state.schema.json]
  Schema --> Validate{有效?}
  Validate -- 是 --> Write[agent_state.json]
  Validate -- 否 --> Reject[拒绝并抛出异常]
  Write --> Manager
```

### 什么属于仓库记忆 (qué pertenece a la memoria de repos)

| 应包含 | 不应包含 |
|---------|-----------------|
| 活跃任务 ID | 原始聊天记录 |
| 本会话改动文件 | 词元级推理追踪 |
| 智能体所作假设 | “用户似乎不耐烦” |
| 未解决阻塞 | 采样生成内容 |
| 下一步动作 | 厂商特定模型 ID |

判据是持久价值: tres meses después CI 重跑时是否仍有用?

### 结构定义优先的状态(Esquema-primero estado)

JSON 结构定义(JSON Schema)就是契约──没有它, cada cuerpo inteligente se añade por sí mismo un nuevo字段, el revisor cada vez se reinterpreta la estructura de datos, el guión también debe ser redactado para la versión anterior con una lógica de procesamiento especial── tiene, la erroreescribida es rechazada──

结构定义涵盖:

- ¡Es necesario!
- 允许的 `status`≈ Valor
- 禁止值, por ejemplo,数组 cannot为 `null`¿Qué es eso?
- 模式约束, por ejemplo, tarea ID 匹配 `T-\d{3,}`¿Qué es eso?
- Usado en la versión de migrar.

### 原子写入(Atomic escribe)

status-writing must be able to bear part failure: pre-written temporary files, fsync, renamed coverage objectives. status-file is fact-sourced, half-written files than no files are worse.

### 迁移(Migraciones)

结构定义变更时,应在升级版本的同时交交交迁脚本――状态文件携带 `schema_version`字段;管理器拒绝加载无法迁移的版本──

```figure
wb-state-persist
```

## 动手实现(Construirlo)

`code/main.py` realización:

- `agent_state.schema.json`Y `task_board.schema.json`¿Qué es eso?
- 纯标准库验证器,支持 JSON 结构定义(JSON Schema) 的子集:required、type、enum、pattern、items。
- `StateManager.load`¿Qué es esto?`StateManager.update`¿Qué es esto?`StateManager.commit`, utilizando documentos temporales加重命名实现原子写入──
- 修改、持久化、重载状态并证明往返一致性演示──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本写入   escribiendo en inglés`workdir/agent_state.json`Y `workdir/task_board.json`, en dos rondas de modificación, cada paso impreso a través del estado de la experiencia.

## 真实生产模式 (modelos de producción en la naturaleza)

Las siguientes cuatro prácticas permiten que el programa mínimo de este curso pueda ser utilizado en un almacén único de colaboración de múltiples cuerpos inteligentes.

**临时文件加重命名的原子写入不是可选项。**2026  3 月 Hive  proyecto deficiente informe claro registro de este fallo`write_text()`写入 `state.json`, de forma inusual fue capturado y silenciosamente se desvaneció. Parte de la escritura llevó a la reunión a recuperarse de su estado de deterioro, pero no hubo señal.`tempfile.mkstemp`, escribe,`fsync`¿ Qué ?`os.replace`, último en POSIX y Windows 上原子重命名──本课 `atomic_write`Es lo que hace.

**每次非幂等工具调用都要有幂等键。**智能体在调用工具后、为结果建立检查点前崩,恢复就会重试调用──读取安全,邮件、数据库插入、文件上传危险──模式是: ejecutar前把每个工具调用 ID 记录到`pending_calls.jsonl` Reprobar el ID de control, existen existen saltos de la utilización y el uso de los resultados de almacenamiento.

**大型产物与状态分离。**No hay que guardar CSV, registros de conversación o archivos de generación.`agent_state.json` conservar el producto en forma individual en un archivo, o en un archivo de objetos, el estado sólo conserva el camino.

**事件溯源用于审计，快照用于恢复。**Cada modificación adicional`state.events.jsonl`), periodicamente rápido hasta `state.json` Recuperar el tiempo de lectura, volver a volver a hacer el tiempo de control  sucesos posteriores  El costo del disco es más alto, pero se puede volver a hacer una decisión inteligente, es indispensable para el ciclo de ejecución de la revisión  Los postgrés en la capa de almacenamiento utilizan el mismo  punto de control, aunque en comparación con los eventos de la aplicación están en un nivel más bajo 

**迁移结构定义（Schema），否则拒绝加载。**整数 `schema_version`Es un proceso de transferencia de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos`tools/migrate_state.py`Cada vez que se inicia, se ejecuta.

## 实际应用(Use It)

Productos:

- **LangGraph 检查点存储器（Checkpointers）。**Del mismo modo, diferentes almacenes. El estado del gráfico se perdurará hasta SQLite. Postgres o postgres.
- **Letta 记忆块（Memory blocks）。**遵循结构定义 (??  schema) 的持久记忆块 (?? 第14 阶段 · 08) 』.
- **OpenAI Agents SDK 会话存储（Session store）。**Puede ser seleccionado y apoyado en la estructura de la definición de esquema.

## 交付成果(Envío)

`outputs/skill-state-schema.md`Proyecto para generar una estructura JSON definida, separadamente para el estado y la tabla de tareas, al mismo tiempo que genera un enlace de escritura de átomos en Python.`StateManager`Y migrar scriptural, evitar la infraestructura definida por el trabajo de degradación.

## 练习(Ejercicios)

1. 添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `last_human_touch`时间──人工编辑后五秒内拒绝智能体写入──
2. 扩展验证器支持 `oneOf`, para que las tareas puedan ser tareas de construcción o de revisión de diferentes segmentos necesarios.
3. 添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `schema_version`,编写 v1到 v2 迁移,将 `blockers`重命名为 `risks`¿Qué es eso?
4. Mover el archivo de archivo local a SQLite, mantener`StateManager`La API no cambia.
5. ¿Qué problema surgirá, Atom Rename Cómo te protegerá?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 仓库记忆（Repo memory） | “笔记文件” | 按结构定义（Schema）存储在仓库跟踪文件中的状态 |
| 结构定义优先（Schema-first） | “校验输入” | 先定义契约，再写入，拒绝漂移 |
| 原子写入（Atomic write） | “重命名就行” | 写临时文件、fsync、重命名，防止部分失败造成损坏 |
| 迁移（Migration） | “结构定义升级” | 将 vN 状态转换为 v(N+1) 状态的脚本 |
| 权威记录系统（System of record） | “事实来源” | 工作台视为权威的产物 |

## 延伸阅读(Lea más)

- [JSON 结构定义（JSON Schema）规范](https://json-schema.org/specification.html)
- [LangGraph 检查点存储器（Checkpointers）](https://langchain-ai.github.io/langgraph/concepts/persistence/)
- [Letta 记忆块（Memory blocks）](https://docs.letta.com/v1-sdk/memory/memory-blocks)
- [Fast.io《AI 智能体状态检查点实践指南》（AI Agent State Checkpointing: A Practical Guide）](https://fast.io/resources/ai-agent-state-checkpointing/): prioridad definir la estructura 具備等等性检查点
- [Fast.io《AI 智能体工作流状态持久化：2026 最佳实践》（AI Agent Workflow State Persistence: Best Practices 2026）](https://fast.io/resources/ai-agent-workflow-state-persistence/):并发控制、TTL、事件追溯源
- [Hive 问题 #6263：非原子 state.json 写入被静默忽略](https://github.com/aden-hive/hive/issues/6263): verdadero proyecto
- [eunomia《检查点/恢复系统：演进、技术、应用》（Checkpoint/Restore Systems: Evolution, Techniques, Applications）](https://eunomia.dev/blog/2025/05/11/checkpointrestore-systems-evolution-techniques-and-applications-in-ai-agents/): los puntos de control/restauración de los componentes básicos del sistema operativo para el sistema inteligente
- [Indium《2026 年长时间运行 AI 智能体的七种状态持久化策略》（7 State Persistence Strategies for Long-Running AI Agents in 2026）](https://www.indium.tech/blog/7-state-persistence-strategies-ai-agents-2026/)
- [Microsoft Agent Framework，压缩（Compaction）](https://learn.microsoft.com/en-us/agent-framework/agents/conversations/compaction): fabricante de controles
- 第 14 阶段 · 08: memoriablokk与休眠计算
- Sección 14 阶段 · 32: Este curso se desarrolla para la redacción de tres documentos mínimos de estructura definida
- Sección 14 阶段 · 40: De acuerdo a la misma estructura definida
