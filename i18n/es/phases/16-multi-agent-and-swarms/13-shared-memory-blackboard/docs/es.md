# 共享记忆与黑板模式(Memoria compartida y patrones de tablero negro)

> 2026 años de sistema multi-inteligente de cuerpo sobrevivir dos formas:**消息池（Message pool）**, como AutoGen GroupChat, MetaGPT, los propietarios ven las noticias de los propietarios;**带订阅的黑板（Blackboard with subscription）**, como Context-Aware MCP、Matrix, Inteligente Otros eventos relacionados.**记忆投毒（Memory poisoning）**Un cuerpo inteligente se imagina que ha hecho realidad, otros cuerpos inteligentes como contenido verificado, la tasa de precisión disminuye gradualmente, es más difícil de controlar que el colapso inmediato.

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~75 分钟

## 问题(Problema)

El uso total de mensajes es un programa directo, pero con una copia extra reinventado el estado de compartir; el crecimiento ilimitado y la facilidad de inyección de drogas para todos los propietarios; el diseño de modelos es un peso pesado para cada proyecto de mensajes.

Un cuerpo inteligente escribe su fantasía en un estado compartido, todos sus lectores lo hacen en realidad. Cuando el hombre descubre, la cadena de teorías ya se ha profundizado en cinco pasos, ya que es el tercer mensaje más temprano escrito.

Esto es el recuerdo de la droga. Es un método de memoria compartida de los autores de la investigación.

## 概念(Concepto)

### 两种主要拓(Las dos principales topologías)

**完整消息池（Full message pool）。**Cada uno de los dispositivos inteligentes lee todas las noticias, AutoGen GroupChat y MetaGPT utiliza este método.

```
agent-A ──写入──▶ ┌────────────────┐ ◀──读取── agent-D
                  │ 消息池         │
agent-B ──写入──▶ │                │ ◀──读取── agent-E
                  │（全局日志）    │
agent-C ──写入──▶ └────────────────┘ ◀──读取── agent-F
```

**带订阅的黑板（Blackboard with subscription）。**智能体声明感兴趣主题,底层只路由相关消息──CA-MCP(arXiv:2601.11595) y Matrix 去中心化框架(arXiv:2511.21686) Adopta la misma── expand más lejos, pero necesita un modelo de diseño previo, asegurarse de que suscripciones tengan sentido──

```
                  ┌─ 主题: prices ───┐
agent-A ──发布──▶ │                  │ ──▶ agent-D（已订阅）
                  ├─ 主题: orders ───┤
agent-B ──发布──▶ │                  │ ──▶ agent-E（已订阅）
                  ├─ 主题: alerts ───┤
agent-C ──发布──▶ │                  │ ──▶ agent-F（已订阅）
                  └──────────────────┘
```

### Cada uno gana .

- 智能体少 ((< 10) 、异构、对话时域短时,**完整消息池**占优―― Todos lo ven todo cuando, análisis quién dice lo que es muy simple――
- 智能体很多、角色同质但实例众多(群体) 对话长时间运行时,**黑板**占优──路由节省词元成本、 reducir la contaminación de la tierra.

Sistema de producción comúnmente utilizado: nivel superior con un pequeño conjunto de estanques, nivel inferior con un panel negro.

### Una memoria envenenada en un escenario)

Tres tareas de investigación de inteligencia: A es un examinador, B es un resumen, C es un analista.

1. Un informe de investigación sobre la tasa de accesibilidad aumentó en un 42%
2. ページ实际说提升 4.2%──A 幻觉出小数点错误──
3. B 读取共享状态后写:报告准确率大幅提升 42%
4. C 读取共享状态后写:建议采用,42% 提升具有变革性──
5. El último informe cita un 42% de números que nunca existieron.

没有智能体崩,没有测试失败,系统工作了──幻觉通过共享状态从一个上下文进入所有下游推理──

### ¿Por qué es estructural?

没有共享状态,A 的幻觉留在A 上下文中,下游重新获取或推导,可能发现错误――朴素共享状态让A 的上下文成为所有人的上下文,把幻觉洗成事事实――

 problema no es el estado de la compartición en sí, sino**没有来源追踪、没有独立验证者的共享状态** Tres medidas que pueden ser reducidas:

1. **每次写入记录来源（Provenance）。**Cada artículo registra quién escribió, cuándo escribió, en qué tipo de sugerencias se escribe, así como el tiempo de uso para citar qué fuente.
2. **写入版本化并仅追加。**La rectificación es sustituir las nuevas disposiciones del registro antiguo, y no actualizarlo originalmente, la trayectoria de auditoría puede ser conservada.
3. **至少保留一个不能写共享状态的智能体。**Sólo lector de pruebas extrachear, recolectar, marcar incongruentes. Aún lee la cuenca de noticias, por lo que puede ser errónea, pero se enfrenta a los registros de la fuente original de pruebas y no puede escribir, por lo que se determina que nunca se volverá a poner en el estado compartido de los hechos de la droga.

### 黑板先例 (precedente de tablero negro, Hayes-Roth 1985)

黑板模式比 LLM 智能体早四十年──Hayes-Roth(1985,控制的黑板架构) describe专职知识源(Knowledge Source) observar la totalidad de la黑板、贡献局部解并触发其他知识源──2026年黑板(CA-MCP、Matrix) Así mismo, simplemente LLM 智能体成为知识源, JSON 块成为局部解──旧文献、已有争用机会式控制、一致性方案,现代系统正在重新发现──

### 投影与完整视图(Proyección vs vista completa)

La carta negra de cada suscriptor ofrece un panorama de la misma temática.**逐智能体投影（Per-agent projection）**Para el año 2026, la función de regeneración se doblará en un pedazo de papel.

逐智能体投影扩展更远, pero necesita un modelo, de lo contrario cada inteligente提示词都在重新拼临时投影──

### 写争用模式(Patanos de contenido de escritura)

Muchos cuerpos inteligentes escriben simultáneamente como problemas de desarrollo, no sólo como problemas de LLM.

- **串行写入者（Sequential writer，单生产者）。**Todo escrito a través de un coordinado cuerpo inteligente en línea, simple pero con botellas.
- **带版本的乐观并发（Optimistic concurrency）。**Cada artículo tiene una versión, la versión no está escrita y se vuelve a probar, es una clásica base de datos técnica.
- **主题分区（Topic partitioning）。**No hay temas diferentes, no hay disputas entre los mismos, pero se necesita diseño de límites de las áreas.

El número de estudiantes en el marco de 2026 años está en constante aumento, ya que el LLM 调用足够慢,争用罕见,瓶没有明显影响.

### ¡El verificador no escriturable!

La última medida clave de alivio es sólo para los lectores.

- 验证人与团队共享状态,读取黑板或消息池──
- El verificador no tiene un estado compartido de escritura, sólo puede escribir un proceso de prueba independiente.
- 验证者独立获取写入引用的来源,标记分歧──
- El verificador de resultados de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de los resultados de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de los resultados de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de los científicos de los científicos de la ciencia de los científicos de la ciencia de los científicos de la ciencia de los científicos de los científicos de la ciencia de los científicos de la ciencia de la ciencia de los que se han han desarrollóticos sobre sobre sobre sobre sobre sobre sobre sobre sobre sobre sobre sobre sobre sobre sobre sobre sobre sobre sobre sobre sobre la cuentan.

没有隔离,验证输遇成为池中新条目, contaminados en el agua contaminados, verificadores de contaminación de nuevo

```figure
swarm-blackboard
```

## 动手实现(Construirlo)

`code/main.py`Usar la base de Python para implementar dos tipos de ataques de drogas y tres medidas de alivio.

- `MessagePool`:可完整读取的线程安全仅添日志──
- `Blackboard`El tema es:
- `ProvenanceEntry`Cada uno de ellos tiene un registro de tiempo.
- `PoisoningScenario`: Three intelligent body research tasks, Un pequeño error de percepción, imprimir el informe final.
- `Verifier`El resultado de la prueba fue el mismo escenario.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- 运行 1(无验证者): el 42% de los hallazgos se propagaron hasta el informe final。
- 运行 2(有验证人): el certificado de la autoridad de certificación se encuentra en el marco de una declaración de retirada.

## 实际应用(Use It)

`outputs/skill-memory-auditor.md`审计多智能体共享记忆设计的来源追踪、版本管理、验证者隔离──新架构投产前运行──

## 交付成果(Envío)

任何共享记忆设计都应:

- Cada uno escribe en el registro de la fuente:`(writer, timestamp, prompt_hash, tool_calls_cited, source_uri)`¿Qué es eso?
- 日志仅追加──纠正是引用被取代记录的新条目──
- Al menos desplegar un cuerpo inteligente con capacidad de acceso de fuente independiente.
- 验证输出走独立通道, no volver a compartir la misma.
- 记录替代性写入占比,上升是幻觉模式的早期证据──

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, confirmación de la operación 1  传播幻觉,运行 2 发现它──
2. 增加第二幻觉:B 编编数据集大小──验证者应发现两者,无需专门为任何一个调校──
3. Se va a cambiar el conjunto`prices`¿Qué es esto?`summaries`¿Qué es esto?`analyses`¿Qué es lo que hace más difícil, qué no ayuda?
4. Hayes-Roth (Hays-Roth, 1985, Control of Blackboard Architecture), encontró dos tipos de sistemas de control que podrían beneficiarse en 2026.
5. 阅读 CA-MCP(arXiv:2601.11595),把共享上下文存储映射到 `code/main.py`Enlace de mensajes o tablero negro 类──CA-MCP 额外增加哪些原语?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)MAST, la memoria se ha vuelto un problema de salud.
- [CA-MCP：上下文感知多服务器 MCP（Context-Aware Multi-Server MCP）](https://arxiv.org/abs/2601.11595): coord MCP 服务器的共享上下文存储
- [Matrix：去中心化多智能体框架（decentralized multi-agent framework）](https://arxiv.org/abs/2511.21686): No centro de redactores
- [LangGraph 状态与归约器（state and reducers）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): proyección de cada uno de los cuerpos inteligentes en producción
- [Anthropic：如何构建多智能体研究系统（How we built our multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system): origen y certificación de la producción
