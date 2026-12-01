# 智能体工作台工程:有能力的模型为什么仍然失败(Agencia de trabajo de la mesa de trabajo Ingeniería: por qué los modelos capaces todavía fracasan)

>  Sólo hay un modelo de capacidad fuerte no es suficiente.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 26（失效模式）
**Time:** 约 45 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分模型能力与执行可靠性.
- 列出决定智能体能否交付的七项工作台支能力 (Pareces de escritorio)
- En las tareas de almacenamiento pequeño, la comparación entre sólo la palabra de la muestra y la de la obra es la dirección de la obra.
-  Informe de modelo de producción de la falta de capacidad de apoyo, que se refleja en los síntomas que la causan.

## 问题(El problema)

Usted pondrá un modelo de vanguardia en un almacén real, que requiere aumentar la entrada de pruebas. Abre cuatro archivos, escribe código que parece razonable, declara su éxito y se detiene.

El modelo no no no entiende Python, sino que no entiende este trabajo. No sabe lo que se debe completar. Permite escribir en qué, qué pruebas tienen autoridad, y cómo seguir.

Esto no es una falta de modelo, sino una falta de trabajo. La falta de entorno que rodea a un cuerpo inteligente se convertirá en una parte de un trabajo de ingeniería fiable y recuperable.

## 概念(El concepto)

工作台是模型执行任务时处的操作环境,具有七支能力:

| 支撑能力 | 承载内容 | 缺失时的失败 |
|---------|-----------------|----------------------|
| 指令（Instructions） | 启动规则、禁止动作、完成定义 | 智能体猜测交付意味着什么 |
| 状态（State） | 当前任务、改动文件、阻塞、下一步动作 | 每个会话从零开始 |
| 范围（Scope） | 允许文件、禁止文件、验收标准 | 修改蔓延到无关代码 |
| 反馈（Feedback） | 将真实命令输出送回循环 | 智能体收到 400 仍宣告成功 |
| 验证（Verification） | 测试、代码检查、冒烟运行、范围检查 | “看起来不错”就进入 main |
| 审查（Review） | 不同角色的第二轮检查 | 构建者自己评判工作是否合格 |
| 交接（Handoff） | 改了什么、为什么、还剩什么 | 下个会话重新发现一切 |

工作台独立于模型── puedes cambiar el modelo y conservar estas capacidades, pero no puedes cambiar las capacidades de tu propio modo y mantener la fiabilidad──

```mermaid
flowchart LR
  Task[任务] --> Scope[范围契约]
  Scope --> State[仓库记忆]
  State --> Agent[智能体循环]
  Agent --> Feedback[运行时反馈]
  Feedback --> Verify[验证关卡]
  Verify --> Review[审查者]
  Review --> Handoff[交接]
  Handoff --> State
```

Todo el ciclo a través del estado de archivos, sin depender del historial, puede perderse, el almacén es el sistema de registro.

### 工作台与提示词工程(Banco de trabajo frente a ingeniería rápida)

提示词告诉模型本轮要什么,工作台告诉模型如何跨轮次、跨会话做工作──la mayoría de los problemas de la propuesta se denominan como errores de trabajo.

### 工作台与框架 (cámara de trabajo frente a un marco)

框架提供运行时,如LangGraph、AutoGen、Agents SDK──工作台在运行时给智能体提供工作场所──两者都需要──本小专题讨论后者──

### Desde la base de componentes, y no de los fabricantes.

Cuando se trata de la aplicación de un marco de trabajo (Arnese Engineering)  muchos artículos. Addy Osmani, OpenAI, Anthropic, LangChain, Martin Fowler, MongoDB, HumanLayer, Augment Code, Thoughtworks, Walkinglabs, Select List, y los Medios y Hacker News 文章, todos están discutiendo sobre ello.

暂时取消智能体标签──智能体运行是跨时间、进程和机器的计算── para que sea fiable, se requieren componentes básicos que cualquier sistema de producción requiere──

| 基本构件 | 它是什么 | 为智能体承载什么 |
|-----------|------------|------------------------------|
| 函数（Function） | 带类型的处理程序，尽可能保持纯函数，拥有自身输入与输出 | 工具调用、规则检查、验证步骤、模型调用 |
| 工作者（Worker） | 拥有一个或多个函数及生命周期的长期进程 | 构建者、审查者、验证者、MCP 服务器 |
| 触发器（Trigger） | 调用函数的事件源 | 智能体循环节拍、HTTP 请求、队列消息、定时任务、文件变化、钩子 |
| 运行时（Runtime） | 决定什么在哪里运行，以及超时和资源限制的边界 | Claude Code 进程、LangGraph 运行时、工作者容器 |
| HTTP / RPC | 调用方与工作者之间的通信线路 | 工具调用协议、MCP 请求、模型 API |
| 队列（Queue） | 触发器与工作者之间的持久缓冲，提供背压、重试、幂等性 | 任务板、反馈日志、审查收件箱 |
| 会话持久化（Session persistence） | 在崩溃、重启、模型切换后保留的状态 | `agent_state.json`、检查点、键值存储、仓库本身 |
| 授权策略（Authorization policy） | 谁能在何种范围内调用什么函数 | 允许/禁止文件、审批边界、MCP 能力列表 |

Ahora se proyectan siete componentes básicos:

- **指令**: estrategia y función: datos.`AGENTS.md`) se adjunta a la estrategia de inicio de la operación.
- **状态**Se puede utilizar en el archivo de datos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos
- **范围**Cada tarea tiene un objetivo: crear un sistema de control de acceso (CCL), así como una red de permisos (LTC).
- **反馈**Cada vez que se hace una llamada en la caja de seguridad, se puede volver a publicar.
- **验证**Una función tiene una determinación respecto a la entrada.
- **审查**: trabajadores independientes, sólo tienen derecho a leer y a escribir los productos de los constructores, sólo tienen derecho a escribir los informes de revisión.
- **交接**: reunión terminar el catapultador emitir un registro permanente, siguiente reunión iniciar el catapultador leerlo.

El ciclo de inteligencia en sí mismo es el trabajador: consumo de usuarios noticias, resultados de herramientas, tiempo de juego, eventos, funciones de la manipulación de modelos y herramientas seleccionadas en el modelo, estado de escritura y registro de contraste, emisión de verificación, revisión, contacto y transmisión de señales. Su estructura es la misma que la del procesador de tareas ordinario.

### 将流行模式译回基本构件(Patrones en circulación, traducidos a primitivos)

Cada tipo de modelo de ejecución se puede resumir en estos ocho componentes básicos:

| 厂商或社区模式 | 实际是什么 |
|------------------------------|--------------------|
| Ralph Loop（Claude Code、Codex、agentic_harness 书籍）：智能体尝试提前停止时，将原始意图重新注入新上下文窗口 | 将任务以干净上下文重新入队的触发器；会话持久化将目标向前传递 |
| 计划 / 执行 / 验证（PEV） | 三个工作者各担任一个角色，通过状态与阶段间队列通信 |
| 执行框架与计算分离（OpenAI Agents SDK，2026 年 4 月）：分离控制平面与执行平面 | 重述控制平面 / 数据平面；该概念比智能体标签早几十年 |
| Open Agent Passport（OAP，2026 年 3 月）：执行前按声明式策略签名并审计每次工具调用 | 动作前工作者执行授权策略，并附带签名审计队列 |
| 指引与传感器（Guides and Sensors，Birgitta Böckeler / Thoughtworks）：前馈规则与反馈可观测性 | 授权策略、验证函数、可观测性追踪 |
| 五阶段渐进压缩（Claude Code 逆向工程，2026 年 4 月） | 像定时任务一样作用于会话持久化的状态管理工作者，使其保持在预算内 |
| 钩子 / 中间件（LangChain、Claude Code）：拦截模型和工具调用 | 包裹运行时调用路径的触发器与函数 |
| 渐进披露的 Markdown 技能（Anthropic、Flue） | 函数注册表，函数元数据按需及时加载到上下文 |
| 沙箱智能体（Codex、Sandcastle、Vercel Sandbox） | 计算平面：文件系统、网络、生命周期隔离的运行时 |
| MCP 服务器 | 通过稳定 RPC 暴露函数的工作者，以能力列表作为授权 |

Cada uno de los elementos de la muestra es el componente básico del sistema distribuido de la comunidad inteligente que ya ha sido conocido, re-ganado un nuevo nombre.

### 证据究竟说明什么(Lo que dicen los recibos en realidad)

 El marco de ejecución está en torno al modelo La tendencia de hoy en día tiene un apoyo digital.

- Terminal Bench 2.0:同一个模型,仅改变执行框架,就使编码智能体从前30名之外升至第5名(LangChain,智能体执行框架剖析,Anatomía de un agente de arnés)
- Vercel: eliminación de 80% de herramientas inteligentes, tasa de éxito del 80% aquece al 100% 
- Harvey: Sólo optimiza el marco de ejecución, ley inteligente cuerpo准确率就翻倍以上
- El 88% de las empresas de AI 智能体项目未能进入生产──失败集中运行时,而非推理(preprints.org,语言智能体执行框架工程,Harness Engineering for Language Agents,2026 年 3 月) ⋅
- El informe de investigación de base de tres marcos de código abierto de calentamiento en 2025 tiene un porcentaje de finalización de tareas de aproximadamente 50%; en las condiciones siguientes, WebAgent se desplomará de 4050% a 10% abajo, principalmente debido a los ciclos ilimitados y la pérdida de objetivos (en los primeros meses del 2026):

结论不是执行框架永远胜出──模型确实随时吸收执行框架技巧──结论是, hoy en día asumir un papel clave de la ingeniería en torno al modelo, y no dentro del modelo; asumir estos papeles componentes básicos, es todo el sistema de producción siempre necesita aquellos──

### 厂商文章止步于何处(Donde las escrituras de los vendedores se detienen)

Esta parte no tiene necesidad de clientela.

- LangChain Inteligente cuerpo ejecutivo marco anatomía de un agente de uso) Relaciona los componentes del marco ejecutivo central:提示词、工具、子、沙箱、编排、记忆、技能、子智能体, así como el ciclo 运行时
- Addy Osmani智能体执行框架工程(Agent Harness Engineering)给出 `Agent = Model + Harness`Y el modelo de rotas, no explica el marco de ejecución de lo que se compone.
- La Antropic 和 OpenAI analizaron más profundamente la capacidad de estos sistemas, pero se quedaron en su propio funcionamiento. El marco ejecutivo y el cálculo de la división de los agentes del SDK de abril de 2026 fue el primer anuncio de un fabricante de sistemas de control de datos.
- Agentic_harness  书籍将执行框架视为配置对象(Jaymin West智能体工程,Agentic Engineering,第 6 章), una de las frases más poderosas es que el marco de ejecución es la principal frontera de seguridad del sistema de cuerpos inteligentes── esto es sólo una nueva manera de decir que es el resumen de la estrategia de otorgamiento──
- Hacker News 討論不断回到同一点──2026年4月智能体执行框架应该在沙箱外(El arnés del agente pertenece fuera de la caja de arena)

无需反对任何文章,也能看到缺口: ellos escriben una descripción de la experiencia del usuario de un sistema ya existente, nosotros estamos construyendo un sistema. Cuando el sistema se construye correctamente, siete capacidades se forman naturalmente de los componentes básicos; cuando se construye errores, re-精美.`AGENTS.md`También no hay una lista de falta de equipo.

Por lo tanto, en otros lugares se escucha que el proyecto de marco de ejecución es un proyecto de trabajo, que debe traducirse a componentes básicos. Proponencias y reglas son estrategias y funciones, guion de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto no funciona, el proyecto no funciona, el proyecto no funciona, el proyecto no funciona, el proyecto de trabajo es un proyecto de trabajo que se dirige a la experiencia de usuario de un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, el proyecto de trabajo es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de trabajo, es un proyecto de

```figure
wb-seven-surfaces
```

## 动手实现(Construirlo)

`code/main.py`Para la misma tarea de almacén de microtipo se ejecuta dos veces: primero sólo con la palabra de sugerencia, reincorporado a siete capacidades de apoyo.

仓库任务刻意保持小规模:为单文件快API 式处理器添加输入试,并写一个通过测试──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: 两次运行的并排日志、汇总仅提示词运行的 `failure_modes.json`, así como los resultados de la ejecución del trabajo en una línea de texto.

智能体是微型规则, el foco está en la capacidad de pago y no en el modelo. En el resto del curso de este tema, reconstruirás cada capacidad de pago en un producto real y recíproco.

## 实际应用(Use It)

现实中已经有工作台支能力的三个地方, incluso si nadie lo llama así:

- **Claude Code、Codex、Cursor。** `AGENTS.md`Y `CLAUDE.md`Es decir, el orden es un alcance, el hijo es un testimonio.
- **LangGraph、OpenAI Agents SDK。**检查点和会话存储是状态支能力,交接就是交接支能力──
- **真实仓库的 CI。**测试、代码检查和类检查是验证;PR 模板是交接;CODEOWNERS是审查──

工作台工程 es la determinación de estas capacidades, y hacer que puedan ser utilizadas de nuevo, y no permitir que cada equipo las redescubra.

## 交付成果(Envío)

`outputs/skill-workbench-audit.md`Es capaz de transferir habilidades, auditar las 7 actividades de los almacenes existentes, reportar la falta de recursos, la parte de los recursos o la salud.

## 练习(Ejercicios)

1. 选择已运行智能体的仓库,为七支能力从0(缺失) 到2(健康)评分──¿Cuál es la capacidad de支能力 más débil?
2. 扩展 `main.py`, hacer sólo sugerir que el funcionamiento también produzca falsos  éxito  afirmación  验证门禁应能抓获它
3. Para aumentar la capacidad de sus propios productos, explica por qué no puede ser incluido en los siete existentes.
4. ¿Qué capacidad de ayuda tiene para capturarlo primero?
5. ¿Qué tipo de patrones se diseñan para solucionar cada uno de los cinco tipos de capacidad de pago?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作台（Workbench） | “配置环境” | 模型周围经过工程设计、使工作可靠的支撑能力 |
| 支撑能力（Surface） | “文档”或“脚本” | 智能体每轮读写的、具名且机器可读的输入 |
| 权威记录系统（System of record） | “笔记” | 聊天历史消失后，智能体视为事实来源的文件 |
| 完成定义（Definition of done） | “验收” | 有文件依据、客观且智能体无法伪造的清单 |
| 工作台审计（Workbench audit） | “仓库就绪检查” | 工作开始前检查七项支撑能力，标记缺失部分 |

## 延伸阅读(Lea más)

Para que el siguiente contenido sea considerado como un punto de datos, no como una autoridad, cada uno de ellos es un sistema de categorías. Antes de su adopción, cada concepto se traducía en componentes básicos: función, trabajador, catapultador, tiempo de ejecución, HTTP/RPC, línea de trabajo, perpetuidad, estrategia.

厂商视角:

- [Addy Osmani《智能体执行框架工程》（Agent Harness Engineering）](https://addyosmani.com/blog/agent-harness-engineering/)¿Qué es esto ?`Agent = Model + Harness`Con el tiempo, el desarrollo de la infraestructura
- [LangChain《智能体执行框架剖析》（The Anatomy of an Agent Harness）](https://blog.langchain.com/the-anatomy-of-an-agent-harness/)El sistema de gestión de la información y la información de los usuarios es el sistema de gestión de datos y de información de los usuarios.
- [OpenAI《执行框架工程：在智能体优先世界中利用 Codex》（Harness engineering: leveraging Codex in an agent-first world）](https://openai.com/index/harness-engineering/)Código  Grupo de la visión de la capacidad de la operación en torno a la
- [OpenAI《展开 Codex 智能体循环》（Unrolling the Codex agent loop）](https://openai.com/index/unrolling-the-codex-agent-loop/):将智能体循环归结为围绕函数调用 `while`
- [Anthropic《长时间运行智能体的有效执行框架》（Effective harnesses for long-running agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents): capacidad de tiempo de duración en un determinado período de tiempo
- [Anthropic《长时间应用开发的执行框架设计》（Harness design for long-running application development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)Aplicación:
- [LangChain Deep Agents 执行框架能力](https://docs.langchain.com/oss/python/deepagents/harness):运行时配置接口

含可用细节的实践文章:

- [Martin Fowler / Birgitta Böckeler《编码智能体用户的执行框架工程》（Harness engineering for coding agent users）](https://martinfowler.com/articles/harness-engineering.html): orientación (前)与传感器 (反), más claro control论表述
- [HumanLayer《技能问题：编码智能体执行框架工程》（Skill Issue: Harness Engineering for Coding Agents）](https://www.humanlayer.dev/blog/skill-issue-harness-engineering-for-coding-agents)No es un problema de modelo, sino de configuración.
- [MongoDB《智能体执行框架：为什么 LLM 是智能体系统中最小的部分》（The Agent Harness: Why the LLM Is the Smallest Part of Your Agent System）](https://www.mongodb.com/company/blog/technical/agent-harness-why-llm-is-smallest-part-of-your-agent-system): Evidencia incluye Vercel del 80% al 100% Harvey  Precisión de la tasa duplicada Terminal Bench del 30 al 5
- [Augment Code《AI 编码智能体的执行框架工程》（Harness Engineering for AI Coding Agents）](https://www.augmentcode.com/guides/harness-engineering-ai-coding-agents)La respuesta es:
- [Sequoia 播客，Harrison Chase 谈长周期智能体上下文工程（Context Engineering Long-Horizon Agents）](https://sequoiacap.com/podcast/context-engineering-our-way-to-long-horizon-agents-langchains-harrison-chase/):运行时问题重重于模型问题

书籍、论文和参考实现:

- [Jaymin West《智能体工程》第 6 章：执行框架（Agentic Engineering — Chapter 6: Harnesses）](https://www.jayminwest.com/agentic-engineering-book/6-harnesses)El marco de ejecución se verá como la principal frontera de seguridad
- [preprints.org《语言智能体执行框架工程》（Harness Engineering for Language Agents，2026 年 3 月）](https://www.preprints.org/manuscript/202603.1756)Control, autonomía, funcionamiento y desarrollo de la tecnología
- [walkinglabs/awesome-harness-engineering](https://github.com/walkinglabs/awesome-harness-engineering): abarcan la siguiente, evaluación, observación, clasificación de la lista de elecciones
- [ai-boost/awesome-harness-engineering](https://github.com/ai-boost/awesome-harness-engineering)Otra lista de selección, que incluye herramientas, evaluación, memoria, MCP, derechos
- [HKUDS/OpenHarness](https://github.com/HKUDS/OpenHarness): interno personal inteligentes cuerpo de marco de ejecución abierto

值得阅读分歧而非共识的 Hacker News 讨论:

- [HN：长时间运行智能体的有效执行框架（Effective harnesses for long-running agents）](https://news.ycombinator.com/item?id=46081704)
- [HN：一下午改善 15 个 LLM 的编码表现，只改变执行框架（Improving 15 LLMs at Coding in One Afternoon. Only the Harness Changed）](https://news.ycombinator.com/item?id=46988596)
- [HN：智能体执行框架应在沙箱之外（The agent harness belongs outside the sandbox）](https://news.ycombinator.com/item?id=47990675):主张将授权作为独立平面 (Planes independiente)

Este curso se desarrolla en el ámbito de la educación.

- Sección 14 阶段 · 23:OpenTelemetry GenAI 约定,传感器文献指向的可观测性层
- Sección 14: 7 capacidades de diseño para la resolución de los errores de diseño
- Sección 14: Inserción de la defensa en el componente básico de la estrategia de otorgamiento
- Sección 14 阶段 · 29: producción, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución, ejecución y ejecución de las tareas y ejecución de las tareas de ejecución.
