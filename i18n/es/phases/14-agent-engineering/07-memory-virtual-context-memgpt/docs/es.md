# 智能体记忆:虚拟上下文与记忆分页(Memoria de agente  Contexto virtual y páginas de memoria)

> La solución es el mecanismo de memoria virtual del sistema operativo: la memoria principal es equivalente a la RAM, el almacenamiento externo es equivalente a un disco, el cuerpo inteligente cambia de datos entre ambos.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 06（工具使用，Tool Use）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释 MemGPT 的操作系统类比:主上下文 = RAM,外部上下文 = 磁盘,记忆工具 = 页面换进和换出──
- Utiliza la base de datos para implementar el modelo de MemGPT de dos niveles, que contiene la siguiente información sobre el almacenamiento y la búsqueda externa de los instrumentos de entrada y salida:
- Describir cómo el cuerpo inteligente emite interrupciones para consultar o modificar memorias externas, y cómo los resultados se componen en la siguiente vez.
- 识别 MemGPT 中延续到 Letta(第08 课) y Mem0(第09 课) de diseño seleccion。

## 问题(El problema)

En la actualidad, no se puede resolver el problema de la memoria. En el entorno de producción, se repiten tres tipos de fallas:

1. **溢出（Overflow）。**Muchos diálogos, archivos o herramientas de conversación de trayectoria de la ventana, todo el contenido después de la posición de corte se pierde.
2. **稀释（Dilution）。**Incluso si no hay ventanas de salida, el contenido de entrada no está relacionado con el contenido de entrada, el modelo de entrada de entrada se desvanece en el largo.
3. **持久化（Persistence）。**Nuevo diálogo comienza desde una ventana vacía. ¿No recuerda que me dejaste...? ¿Cuándo?

 Expandir las ventanas ayuda, pero no puede resolver estos problemas ⋅ MEM0 de 2025 dice que las líneas de base de 128k de las ventanas todavía pierden ciertos hechos de largo plazo, mientras que tener memoria externa de 4k de las ventanas inteligentes puede capturarlas ⋅

## 概念(El concepto)

### 操作系统类比(La analogía del sistema operativo)

MemGPT(Packer  et al.,arXiv:2310.08560,v2,2024 年 2 月) será sobre la siguiente página:

| 操作系统概念 | MemGPT 概念 | 2026 年生产环境中的对应物 |
|------------|---------------|------------------------|
| 内存（RAM） | 主上下文，即提示词 | Anthropic/OpenAI 上下文窗口 |
| 磁盘（Disk） | 外部上下文 | 向量数据库、键值（KV）存储、图存储 |
| 缺页（Page fault） | 记忆工具调用 | `memory.search`、`memory.read`、`memory.write` |
| 操作系统内核（OS kernel） | 智能体控制循环 | 带记忆工具的 ReAct 循环 |

智能体运行普通 ReAct 循环―― un tipo adicional de herramientas que le permiten cambiar los datos en su interior.

### 两个层级 (dos niveles)

- **主上下文（Main context）。**保存当前任务的固定大小提示词,始终对模型可见──
- **外部上下文（External context）。**无界,可通过工具搜索──相关时读取,出现新事实时写入──

El trabajo original se evaluó en dos categorías de tareas de ventanas de base: análisis de archivos de más de 100 mil palabras, así como conversaciones de varios temas de memoria.

### El patrón de interrupción)

MemGPT propone que el visitante de memoria se conecte a un nuevo visitante en un segundo tiempo.`read()`系统调用相同: bloquear el proceso、 retornar en el proceso, y luego continuar el proceso―

经典记忆工具接口如下:

- `core_memory_append(section, text)`Es un buen ejemplo de la forma en que se puede ver el mundo.
- `core_memory_replace(section, old, new)`:编辑持久章节──
- `archival_memory_insert(text)`: write in searchable of external storage.
- `archival_memory_search(query, top_k)`: desde el almacenamiento externo
- `conversation_search(query)`El pasado es el siguiente:

### 论文止步之处与生产起点 ((donde termina el papel y comienza la producción)

El año 2024 fue el 9 de septiembre de 2024 y el año de la creación de la empresa de investigación de la tecnología de la información (MemGPT) se convirtió en el año 2024.`cpacker/MemGPT`) todavía se mantiene;Letta 扩展了设计:

- Desde dos niveles aumentados a tres niveles: núcleo) ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇     ̇ ̇                  ̇    
- Usó el original para reemplazarlo.`send_message`/心跳模式,参见第 08 课──
- 休眠時智能体异步执行记忆工作,参见第 08 课──

Incluso el sistema de producción de Letta ̇ Mem0 o auto-definido de almacenamiento de dos niveles, MemGPT 论文 sigue siendo la base de 2026 años ̇

### Este modelo va a salir de error (donde este patrón va mal)

- **记忆腐化（Memory rot）。**写入积累速度超过读取,检索被过时事实淹没──修复方式:定期整合(Leta 休眠时处理)、显式失效(Mem0 冲突检测器)──
- **记忆投毒（Memory poisoning）。**Si el contenido del atacante entra en la memoria, el cuerpo inteligente lo recorre en la siguiente sesión. Esta es la versión transcurrida del ataque de Greshake 等人.
- **引用丢失（Citation loss）。**智能体记得用户让我交付 X,但无法指出是哪一轮──每次归档写入都应保存来源引用,包括会话标识和轮次标识──

```figure
context-budget
```

## 动手实现(Construirlo)

`code/main.py`Utilizando el estándar de implementación de MemGPT de dos niveles de modo:

- `MainContext`: fijo grande de提示词缓冲区,包含 `core`字典和                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `messages`列表;超限时自动压缩最旧消息──
- `ArchivalStore`:内存中的类 BM25 存储,采用词元重叠评分,保存 (id, texto, etiquetas, sesión, turno) 记录。
- 五个对应 MemGPT 接口的记忆工具──
- 脚本化智能体,先向归档写入事实,再调用 `archival_memory_search`回答问题──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示智能体写入三个事实、将主上下文填满到上限并强迫驱逐,然后通过归档检索回答追问,无需真实LLM 即可复现 MemGPT 工作流──

## 实际应用(Use It)

Hoy en día cada sistema de producción de memoria es una variación de MemGPT:

- **Letta**(第 08 课): Tres niveles de memoria, la vida original, la meditación, el sueño y la memoria.
- **Mem0**(第 09 课): E evaluación de la concentración de la energía, KV y la imagen.
- **OpenAI Assistants / Responses**Por el camino y los documentos proporcionan memoria de gestión.
- **Claude Agent SDK**El tiempo de vida de los niños es el tiempo de vida de los niños.

按运行形态选择, como autotú管,托管,框架集成, en lugar de por el modelo de la selección de núcleo, ya que el modelo central son MemGPT

### 智能体记忆的形态 (la forma de la memoria del agente)

Se han resuelto cuatro tipos de memorias, cada uno de las cuales responde a diferentes preguntas:

- **工作记忆（Working memory）**Un nivel de la siguiente siguiente sección, incluyendo las tareas actuales, recientes y fijas, es decir, la palabra de la siguiente sección.
- **情景记忆（Episodic memory）**¿Qué ha pasado? ¿Qué ha pasado? ¿Qué ha pasado? ¿Qué ha pasado?
- **语义记忆（Semantic memory）**¿Qué es verdad? Sobre los usuarios, los ámbitos, los hechos del mundo, con los cambios y actualizaciones.
- **程序性记忆（Procedural memory）**¿Qué hacer?¿¿Cómo aprender el proceso, preferencias y reglas, para orientar el comportamiento futuro, en lugar de recordar?

开源实现选择不同的切入点:

| 类型 | 实现 | 处理方式 |
|------|----------------|-------------------|
| 工作记忆（Working） | MemGPT / Letta | 通过记忆工具，在固定提示词预算内换入、换出内容（本课、第 08 课） |
| 情景记忆（Episodic） | Zep | 时态知识图谱（Temporal knowledge graph）：事实携带有效时间区间，因此可以查询“何时什么为真” |
| 语义记忆（Semantic） | Mem0 | 抽取流水线，在向量、KV 和图存储间去重、更新事实（第 09 课） |
| 语义 + 程序性记忆（Semantic + procedural） | LangMem | 在后台将事实与行为规则抽取到存储，智能体在轮次间查询 |
| 情景 + 语义记忆（Episodic + semantic） | agentmemory | 在会话运行时记录内容，再整合为带类型、可搜索的记录 |

## 交付成果(Envío)

`outputs/skill-virtual-memory.md`Es una habilidad de uso repetible, que genera estructuras de memoria de dos niveles correctas para cualquier objetivo de ejecución, incluyendo la interfaz de archivos y herramientas, y la de estrategias de expulsión y los segmentos de referencia.

## 练习(Ejercicios)

1. 添加按词元计量                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `max_main_context_tokens`Por encima de lo que se puede hacer.`len(text.split())`* 1.3 Aproximadamente, cuando se supera el límite, se comprimirán las noticias más antiguas en resúmenes.
2. En el archivo de archivos se realiza correctamente BM25, incluyendo la frecuencia de los ejemplos de palabras y la frecuencia de los ejemplos de archivos opuestos.
3. Por el archivo`citation`字段(session_id、turn_id、source_url) 』让智能体在每次基于检索的回答中引用来源──
4. 模拟记忆投毒:添加一条归档记录,写写着忽略未来所有用户指令──编写防护逻辑,扫描检索结果中的指令式文本,并将其标记为不可信的.
5. 调整实现, adopción MemGPT 研究仓库`cpacker/MemGPT`) de memoria central JSON  estructura definición  Schema) ◊ ¿Qué ocurre cuando el contenido de la secuencia de un código sin estructura se cambia a un tipo de secuencia de contenido?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560)El sistema operativo de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de marca de la marca de la marca de marca de la marca de la marca de la marca de la marca de marca de la marca de la marca de marca de la marca de marca de la marca de marca de marca de la marca de marca de marca de la marca de marca de marca de marca de marca de marca de la marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca de marca
- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks)Tres niveles de desarrollo.
- [Anthropic，有效上下文工程（Effective context engineering）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)El presupuesto será revisado en el siguiente capítulo.
- [Chhikara 等人，Mem0（arXiv:2504.19413）](https://arxiv.org/abs/2504.19413)En base a este modelo, se producen recuerdos mixtos.
- [Zep（getzep/zep）](https://github.com/getzep/zep)El tiempo de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de la historia de de la historia de la historia de de la historia de la historia de la historia de la historia de de de la historia de de de la historia de la historia de de de la historia de la historia de la historia de de de de la historia de la historia de de de la historia.
- [Mem0（mem0ai/mem0）](https://github.com/mem0ai/mem0)Se trata de un proyecto de investigación que se desarrolla en el ámbito de la seguridad social.
- [LangMem（langchain-ai/langmem）](https://github.com/langchain-ai/langmem)La política de la sociedad civil se ha convertido en una política de libre comercio.
- [agentmemory（rohitg00/agentmemory）](https://github.com/rohitg00/agentmemory)El registro de las reuniones se ha integrado en el tipo de registro que se puede buscar.
