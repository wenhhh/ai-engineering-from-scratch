# 基于角色的智能体团队:角色、任务、执行过程(Equipos de agentes basados en funciones  Roles, tareas, procesos)

> Cuatro elementos básicos: inteligencia (Agencia) ‧ tareas (Task) ‧ equipo (Equipos) ‧ proceso de ejecución (Proceso) ‧ dos tipos de formaciones: equipo (Equipos), autónomo (Equipos) ‧ basado en el papel (Roll) ‧ y proceso (Flows) ‧ Flow (Flows) ‧ Event (Event) ‧ Determinidad) ‧ CrewAI es una aplicación de referencia para 2026, su documento  cualquier aplicación que esté lista para entrar en producción, debe comenzar a fluir 

**Type:** Learn + Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 14 · 12（工作流模式，Workflow Patterns）、阶段 14 · 14（参与者模型，Actor Model）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Cuáles son los cuatro elementos básicos de la tripulación: Agente, tarea, equipo, proceso y su responsabilidad.
- 区分顺序式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式 (secuencia) 分层式) 分层式 (secuencia) 分层式) 分层式 (secuencia) 分层式) 分层式 (secuencia) 分层式) 分层式 (secuencia) 分层式) 分层式) 分级) 分级) 分级 (secuencia) 分级) 分级) 分级)
- 区分自主、基于角色的 Crew与事件驱动、确定性的流,解释文档中的生产建议──
-  Por el `@tool`装饰器和                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `BaseTool`                                                                                                                                                                                                                                                              
- Cuál es el tipo de memoria de CrewAI y cuándo vale la pena usarlas?
- Usando Python ordinario, se realiza un equipo de investigadores, escritores, editores, generadores de informes.
- 识别 CrewAI's cuatro errores:提示词膨胀、管理者 LLM 额外成本、脆弱交接、将 Crew 直接用于生产──

## 问题(El problema)

 La colaboración autónoma en la presentación parece irrógida, pero luego el informe del cliente está fallado, necesitas una respuesta de seguridad; preguntas financieras que el equipo de la LLM viaja a gastar en cada operación; el personal de trabajo necesita saber qué equipo inteligente se detuvo a las 3 de la mañana.

La forma libre, el equipo de los L.L.M. no puede responder claramente a estas preguntas.

La división de CrewAI refleja claramente este peso: el equipo se utiliza para la exploración de trabajo basado en la colaboración de roles; el flujo se utiliza para el proceso de producción impulsado por eventos, controlado y auditable por código. El mismo marco ofrece dos formas, que se pueden elegir según las necesidades de cada parte del trabajo.

## 概念(El concepto)

### Cuatro elementos básicos (cuatro primitivos)

El equipo de la tripulación no tiene grandes conexiones.

- **智能体（Agent）。** `role + goal + backstory + tools + (optional) llm`△背景故事 (Historia de fondo) ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒                                                                                                      
- **任务（Task）。** `description + expected_output + agent + (optional) context + (optional) output_pydantic`❖ Unidad de trabajo utilizable¬¬¬¬¬¬¬¬¬¬¬¬`expected_output`Es un acuerdo.`context`列出输出见见传入的上游任务──`output_pydantic`强制结构化形态──
- **团队（Crew）。**容器, responsable `agents`列表,`tasks`列表,`process`, y las opciones`memory`¿ Qué es eso ?`verbose`¿ Qué es eso ?`manager_llm`设置──
- **执行过程（Process）。**执行策略,包含 Sequenciales, Hiérarquicos, Consenso, planes, decisiones y formas de ejecución.

智能体不能直接看到彼此──任务引用智能体, Crew 为任务排序, Proceso decide por quién elige la siguiente misión──完整心智模型就是如此──

> **核验版本（Validated against）**:CrewAI 0.86(2026-05)。 nueva versión可能重命名或合并执行过程类型; depending on specific形态前, please check [CrewAI 执行过程文档（Processes docs）](https://docs.crewai.com/concepts/processes)¿Qué es eso?

### 顺序式、分层式与共识式(Secuenciales vs Jerárquicos vs Consenso)

- **顺序式（Sequential）。**任务按声明顺序运行──任务 N 的输出可作为 `context`供任务 N+1 使用──成本最低、最可预测, se aplica a las situaciones de orden fijo──
- **分层式（Hierarchical）。**管理者智能体通过额外 LLM 调用在专门智能体之间路由──CrewAI 根据你的 `manager_llm`Configuración o configuración por defecto Crear administrador. El administrador cada vez elige la siguiente tarea, y puede rechazarla o volver a guiarla. Aplicable a cuatro o más cuerpos inteligentes especiales.
- **共识式（Consensus）。**En el plano, la API pública  no se ha implementado                                                                                                                                                                                                                                                       

En el caso de los sistemas de gestión de la gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de los sistemas de gestión de gestión de los sistemas de gestión de gestión de los sistemas de gestión de gestión de los sistemas de gestión de gestión de los sistemas de gestión de gestión de los sistemas de gestión de gestión de los sistemas de gestión de gestión de gestión de los sistemas de gestión de gestión de gestión de los sistemas de gestión de gestión de gestión de los sistemas de gestión de gestión de gestión de los sistemas de gestión de gestión de gestión de los sistemas de gestión de gestión de gestión de gestión de los sistemas de gestión de gestión de los sistemas de gestión de gestión de gestión de los sistemas de gestión de gestión de gestión de gestión de los sistemas de gestión de gestión de los sistemas de gestión de gestión de los sistemas de gestión de gestión de gestión de gestión de gestión de los sistemas de gestión de gestión de gestión de gestión de los sistemas de gestión de gestión de gestión de los sistemas de gestión de gestión de los sistemas de gestión de gestión de gestión de gestión de gestión de los sistemas de gestión de gestión de gestión de los sistemas de gestión de gestión de los sistemas de gestión de gestión de los sistemas de gestión de gestión de gestión de gestión de gestión de los sistemas de gestión de gestión de gestión de gestión de gestión de gestión de gestión de gestión de los sistemas de gestión de gestión de los sistemas de gestión de gestión de gestión de gestión de gestión de gestión de los sistemas de gestión de gestión de gestión de gestión de gestión de gestión de los sistemas de gestión

### 团队与流程(Equipos vs flujos)

Este es el marco de presentación de documentos que se adoptarán en 2026 como prioridad.

- **团队（Crew）。**La autonomía del LLM, el marco de la selección de forma en su funcionamiento, la adaptación a la investigación, el proceso de aprendizaje, el proceso de aprendizaje, y el proceso en sí mismos son parte de la respuesta.
- **流程（Flow）。**El evento que tienes bajo control.`@start`标记入口──`@listen(topic)`标记另一步发发发这个主题时触发的步骤── cada paso es ordinario Python, interno puede ser ajustada Crew── adaptado a la producción, observable、可测试、确定性──

文档在 2026年的生产建议是: desde el flujo 开始――autonomía vale su costo, en el flujo 步骤内部`Crew.kickoff()`调用接入 Crew──Flow 提供审计轨迹,Crew 提供探索能力──应组合,而不是二选一──

### 工具集成(Integración de herramientas)

给代理 提供工具有三种方式――选择适用最简单的方式――

1. **`@tool` 装饰器。**La definición de la función de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de un sistema de cálculo de cálculo de un sistema de cálculo de cálculo de un sistema de cálculo de cálculo de un sistema de cálculo de cálculo de un sistema de cálculo de cálculo de un sistema de cálculo de cálculo de un sistema de cálculo de cálculo de un sistema de cálculo de cálculo de cálculo de un sistema de cálculo de cálculo de cálculo de cálculo de un sistema de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cálculo de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cu

   ```python
   from crewai.tools import tool

   @tool("Search the web")
   def search(query: str) -> str:
       """Return top results for the query."""
       return run_search(query)
   ```

2. **`BaseTool` 子类。**基于类型工具,具有显式参数结构定义 (Schema),并支持异步执行和重试――当工具需要保存客户端、缓存等状态,或需要结构化参数时使用──

   ```python
   from crewai.tools import BaseTool
   from pydantic import BaseModel

   class SearchArgs(BaseModel):
       query: str
       limit: int = 10

   class SearchTool(BaseTool):
       name = "web_search"
       description = "Search the web and return top results."
       args_schema = SearchArgs

       def _run(self, query: str, limit: int = 10) -> str:
           return self.client.search(query, limit=limit)
   ```

3. **内置工具包（Built-in toolkits）。**El equipo de tripulación proporciona el primer adaptador:`SerperDevTool`¿Qué es esto?`FileReadTool`¿Qué es esto?`DirectoryReadTool`¿Qué es esto?`CodeInterpreterTool`¿Qué es esto?`RagTool`¿Qué es esto?`WebsiteSearchTool`Una vez que se puede entrar.

 Struktur化输出使用 Pydantic──在 任务 上传入 `output_pydantic=MyModel` El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo de trabajo  El equipo  El equipo de trabajo                                                                                                                                                                             `expected_output`字符串使用──自由文本输出适合草稿, estructurada输出才能供下游 Flow 消费──

### 记忆子(ganchos de memoria)

La tripulación puede utilizar cuatro recuerdos de la misma manera.

> **核验版本（Validated against）**:CrewAI 0.86(2026-05)。 reciente versión `Memory`系统路由所有内容,该系统封装了四种存储.`Memory`Entrada; 当前 API [CrewAI 记忆文档（Memory docs）](https://docs.crewai.com/concepts/memory)¿Qué es eso?

- **短期记忆（Short-term）。**单次运行内对话缓冲区,结束时清除──
- **长期记忆（Long-term）。**跨运行持久化,存储量数据库,默认Chroma,可替换──按与当前任务的相似性检查──
- **实体记忆（Entity）。**Cada hecho físico, por ejemplo, 客户 X 使用企业套餐──按实体而非相似度索引,跨运行保留──
- **上下文记忆（Contextual）。**En el momento de la preparación, el agente necesita tiempo para extraer recuerdos, no para precargar.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `memory=True`O según el tipo de configuración habilitada. La base utiliza el proveedor de instalación que ha configurado, OpenAI por defecto, se puede sustituir por el local.

### 基于角色的团队何时适用 (cuando los equipos basados en el papel se ajustan)

- Tres a seis cuerpos inteligentes, con funciones y procesos de trabajo asociados, como el proyecto, la evaluación, la planificación, la creación de un cerebro.
- El LLM tiene en sí mismo un camino de valor para el siguiente paso de juicio, y es aplicable a la jerarquía.
- 团队更愿意阅读                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `role + goal + backstory`, y no un escenario definido.

### 何时不适用 (cuando no lo hacen)

- 严格排序的确定性 DAG──使用LangGraph(第 13 课)──图形态才是合适抽象,El papel de los equipos de trabajo en la representación aumentará la resistencia──
- 亚秒级延迟预算──hierárquico 增加往返, incluso secuencial también debe ser secuenciado con contenido de historia y anteriores output de sugerencias
- 单智能体循环──跳过框架,智能体循环(第 1 课)加工具注册表更短──

Se trata de un grupo de grupos de música de la que se trata el tema de la música de la banda.

### Dependiente de la forma de la dependencia)

 independiente de LangChain, soporte Python 3.10 hasta 3.13, uso `uv`△ Número de estrellas 参见 [crewAIInc/crewAI](https://github.com/crewAIInc/crewAI),快照截至2026-05──AWS Bedrock 集成有文档;厂商基准报告, en relación con LangGraph en la carga de trabajo de preguntas y respuestas, hay una aceleración evidente, pero el método, incluido el conjunto de datos, los hardware, los indicadores de evaluación, no está abierto, por lo que los números de los fabricantes del marco solo pueden servir como referencia de dirección──

### Este modelo va a salir de error (donde este patrón va mal)

- **背景故事导致提示词膨胀（Prompt-bloat from backstories）。**En el equipo de cinco cuerpos inteligentes, cada uno tiene 2000 palabras de contexto, se utilizará en la primera herramienta antes de consumir todo el presupuesto de la siguiente.
- **管理者 LLM 的词元额外成本（Manager-LLM token tax）。**En el caso de los equipos de cinco tareas, los directivos de la red de gestión también llevan una lista completa de tareas y un resultado anterior.
- **脆弱交接（Brittle handoffs）。** misión N  `expected_output`Es el primer proyecto de la Comisión Europea.`context`读取,尝试解析三个章节, pero LLM 生成四个,下游 Agent 只好即兴应对──为任务 N 添加 `output_pydantic`,使任务 N+1 读取带类型对象, y no libertad文本。
- **将 Crew 直接用于生产（Crew-as-prod）。**Libertad Forma Equipo  sin flujo  empaquetado en la entrega producción, producción, producción, cambios en el volumen, no puede ser regalado, el personal de trabajo no puede comparar el fracaso con el éxito de la operación.

```figure
ae-crew-vs-flow
```

## 动手实现(Construirlo)

`code/main.py` Realizar dos tipos de formaciones de Python, así como tres equipos inteligentes.

结构如下:

- En el caso de los equipos de la tripulación, el número de personas que participan en la operación es de aproximadamente un millón de personas.`Agent`¿Qué es esto?`Task`Los datos...
- `SequentialCrew.kickoff(inputs)`按声明顺序运行任务,将输出作为 `context`串联传递──
- `HierarchicalCrew.kickoff(topic)`Agente administrador, cada turno de selección siguiente un cuerpo inteligente, hasta que se detenga.
- `Flow`包含 `@start`¿Qué es esto?`@listen(topic)`装饰器、小型事件循环和轨迹──
- `tool(name)`装饰器对应 CrewAI de `@tool`形态──
- `Memory`包含 `short_term`¿Qué es esto?`long_term`¿Qué es esto?`entity`存储;模拟相似度使用 numpy。
- 模拟 LLM 响应是按角色和输入前索引的硬编码字符串──无网络,确定性运行──

具体演示:研究者、写作者、编辑组成团队,生成关于2026年智能体工程的简报──研究者拉取模拟来源,写作者起草,编辑精简──

运行:

```bash
python3 code/main.py
```

轨迹覆盖:顺序团队通过 `context`串联输出;分层团队由管理者选择研究员、写作者、编辑,最后done;流程以明显主题 `researched`¿Qué es esto?`drafted`¿Qué es esto?`edited`运行相同三步;工具调用通过 `@tool`路由;长期记忆跨两次启动保留──

El flujo de la trayectoria fija. Cómo elegir, es el punto de partida de la clase.

## 实际应用(Use It)

- **CrewAI Flow**Usado para producir... incluso el flujo sólo tiene un paso, ajuste.`Crew.kickoff()`, que todavía ofrece límites de auditoría.
- **CrewAI Crew（Sequential）**Se utiliza para el trabajo de colaboración en orden, especialmente en el ciclo de ensayo y evaluación.
- **CrewAI Crew（Hierarchical）**Se utiliza para la producción de rutas dependientes y hay cuatro o más casos de inteligencia especializada.
- **LangGraph**(第 13 课) para uso en el estado de la expresión, la recuperación permanente, la ordenamiento estricto.
- **AutoGen v0.4**(§ 14 课) para el modelo de participantes并发和故障隔离.
- **OpenAI Agents SDK**(Ley 16 ) para productos que necesitan interacción y mecanismos de protección en el ámbito de la OpenAI.
- **Claude Agent SDK**(§ 17 课) para utilizar en el almacenamiento de productos de Claude 需要子智能体和会话储存的产品.

## 交付成果(Envío)

`outputs/skill-crew-or-flow.md`Para la tarea de elegir Crew o Flow, y construir el mínimo de realización, se rechaza rigurosamente la existencia de un Crew, sin un tema evidente, así como de menos de tres cuerpos inteligentes especializados.

## 陷(Trampas)

- **将背景故事视为装饰（Backstory as flavor）。**El resultado de la prueba es que cada uno de los tres componentes de un sistema inteligente tiene tres variables, y la diferencia existe.
- **跳过 `expected_output`。**Si cada tarea no tiene un acuerdo claro, sólo puede recibir el contenido de LLM 随意生成──Crew puede funcionar, pero la auditoría fracasará──
- **记忆始终开启（Memory always-on）。**长期记忆每次运行都写入,向量数据库增长,检索噪声增大―― sólo en realidad tiene tareas de duración en la escritura―.
- **管理者提示词偏移（Manager prompt drift）。**El gerente de la jerarquía de la palabra de la instrucción es oculto de la manera de la manera de la manera de la instrucción.
- **Crew 中的工具副作用（Tool side effects in Crews）。**El número de empleados de la tripulación puede superar el esperado.

## 练习(Ejercicios)

1. La secuencia de  equipos se transforma en flujo.
2. Para el equipo añadir recuerdos reales, hacer que los clientes realicen cosas reales.
3. 实现 Hierarquica 执行过程:写作者输出至少三个段落前,管理者拒绝路由到编辑――追踪重试――
4. Para la búsqueda de páginas de la web`BaseTool`Los niños y niñas`@tool`装饰器版本比较轨迹形态──
5. Para la edición de tareas añadidas`output_pydantic=Brief`, entre ellos `Brief`包含 `title`¿Qué es esto?`summary`¿Qué es esto?`sections` Hacer que la tarea del autor de escribir produzca un formato erróneo de JSON, en el trayecto de prueba de la CrewAI.
6. 阅读 CrewAI 文档介绍,将玩具实现迁移到真实 `crewai`¿Qué garantías han sido omitidas?
7. ¿Qué trayectorias se han perdido en la versión de la biblioteca estándar?

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “角色设定” | 角色 + 目标 + 背景故事 + 工具 |
| 任务（Task） | “工作单元” | 描述 + 预期输出 + 执行者 + 可选结构化输出 |
| 团队（Crew） | “智能体团队” | Agent + Task + Process 的容器 |
| 执行过程（Process） | “执行策略” | Sequential / Hierarchical / Consensus（计划中） |
| 流程（Flow） | “确定性工作流” | 事件驱动、代码掌控、可测试 |
| 背景故事（Backstory） | “角色设定提示词” | 塑造 Agent 的语气和判断 |
| `@tool` | “函数工具” | 将函数变为 Agent 可调用工具的装饰器 |
| `BaseTool` | “类工具” | 基于类的工具，具有参数结构定义（Schema），支持重试和异步执行 |
| 实体记忆（Entity memory） | “每实体事实” | 限定于客户、账户或问题的记忆 |
| 长期记忆（Long-term memory） | “跨运行记忆” | 向量支持的记忆，跨启动保留 |
| 上下文记忆（Contextual memory） | “即时检索” | Agent 需要时才拉取的记忆 |
| 管理者 LLM（Manager LLM） | “路由智能体” | Hierarchical 中额外的 LLM，负责选择下一任务 |
| `expected_output` | “任务契约” | 告诉 Agent 和审计应返回何种结构的字符串 |

## 延伸阅读(Lea más)

- [CrewAI 文档介绍（Docs introduction）](https://docs.crewai.com/en/introduction)Conceptos y métodos de producción:
- [CrewAI 流程指南（Flows guide）](https://docs.crewai.com/en/concepts/flows)El caso de la empresa`@start`¿Qué es esto?`@listen`¿Qué es eso?
- [CrewAI 工具参考（Tools reference）](https://docs.crewai.com/en/concepts/tools)¿Qué es esto ?`@tool`¿Qué es esto?`BaseTool`、内置工具包──
- [CrewAI 记忆（Memory）](https://docs.crewai.com/en/concepts/memory)El tiempo de la vida es el tiempo de la vida.
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents):多智能体 ¿Cuándo hay ayuda, cuándo no?
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)El estado de la situación es el siguiente:
