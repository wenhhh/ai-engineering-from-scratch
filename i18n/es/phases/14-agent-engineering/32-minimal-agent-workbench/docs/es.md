# 最小智能体工作台(El Minimal Agente de trabajo)

> La última plataforma útil está compuesta por tres documentos: routers de instrucciones, documentos de estado, tablero de tareas, todo lo demás está sobre ella. Si el almacén de estos tres no puede soportarlo, ningún modelo puede salvarlo.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 31（有能力的模型为什么仍然失败）
**Time:** 约 45 分钟

## 学习目标 (Objetivos de aprendizaje)

- 定义构成最小可行工作台的三个文件──
- Explicar por qué el router de raíz es mejor que el de raíz de raíz.`AGENTS.md`¿Qué es eso?
- Construir un sistema inteligente en cada ronda de lectura, finalización de escritura de documentos de estado.
- 构建不依赖聊天历史、可跨会话保留工作的任务板──

## 问题(El problema)

Mayor número de equipos con una de 3000 行 `AGENTS.md`搭建工作台,并宣告完成──模型加载后忽略无法概括的部分,过去缺失工作台支能力(Pareces de escritorio) todavía no están completas, fracaso también se produce igual que en el pasado──

Necesitas hacer el cambio. Los pequeños archivos raíces sólo se relacionan cuando el sistema inteligente se desplaza a un nivel profundo. Los sistemas inteligentes se inician en un estado permanente.

Tres documentos, cada uno de sus funciones. Cada uno de ellos es suficiente para que pueda leerse en el sistema real.

## 概念(El concepto)

```mermaid
flowchart LR
  Agent[智能体循环] --> Router[AGENTS.md]
  Router --> State[agent_state.json]
  Router --> Board[task_board.json]
  State --> Agent
  Board --> Agent
```

### Agentes.md es un router, no un manual)

Bien , bueno .`AGENTS.md`很短,将智能体指向:

- ¿Dónde estás?
- ¿Qué queda de esto?
- Reglas del nivel profundo:`docs/agent-rules.md`¿Qué es eso?
- 验证命令: Cómo saber que el trabajo es efectivo.

El contenido de los libros de texto se coloca en el archivo de nivel profundo, sólo en el momento de la necesidad de carga.

### agente_state.json es el sistema de registro)

status contains active task ID、 modification files、 what made assumptions、 blocking and next step motion── el cuerpo inteligente lo lee cada vez, la próxima sesión también lo lee, y no volver a dejar el chat―

El estado se coloca en un archivo, ya que el chat history no es fiable.

### task_board.json 是队列(task_board.json es la cola)

任务板承载所有任务, estado为 `todo | in_progress | done | blocked`◊ estado en el espacio, el cuerpo inteligente se retira de esta fila; si quieres saber si el cuerpo inteligente se desarrolla según el plan, también revisa esta fila.

任务板中的任务有ID、目标、负责人(`builder`¿Qué es esto?`reviewer`O `human`En el caso de las empresas de la industria de la información, el objetivo de la empresa es mantener la escala de la información en el mercado.

### Tres archivos son el piso, no el techo)

后续课程增加范围契约、反运行器、验证门禁、审查者清单和交接包──它们 se basan en los tres documentos de aquí―

```figure
wb-three-files
```

## 动手实现(Construirlo)

`code/main.py`Para escribir en un almacén, mostrar un solo ciclo de ejecución:

1. 读取 `agent_state.json`¿Qué es eso?
2.  estado para el tiempo, desde `task_board.json`¿Cómo es que no lo haces?
3. 修改范围内的一个文件──
4. Escribir el estado de actualización.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在自己旁边创建 `workdir/`, escribir en tres documentos, ejecutar una ronda y imprimir diferencias.

## 实际应用(Use It)

Entre los productos de producción inteligente, también aparecen tres documentos con diferentes nombres:

- **Claude Code：** `AGENTS.md`O `CLAUDE.md`Como un router,`.claude/state.json`式存储保存状态, 子承担任务板作用──
- **Codex / Cursor：**工作区规则作为路由器,会话记忆作为状态,聊天侧的排队任务作为任务板──
- **自定义 Python 智能体：**Es el documento que acabas de escribir.

名称会变, estructura不变──

## 真实生产模式 (modelos de producción en la naturaleza)

En el mínimo de trabajo, se superponen tres modelos, para adaptarse a la verdadera almacén de un solo cuerpo.

**嵌套 `AGENTS.md`，最近者优先。**OpenAI: las principales almacenes están distribuidas en 88`AGENTS.md`文件,每个子组件一个;;Codex、Cursor、Claude Code、Copilot todos de los documentos de trabajo a los archivos de almacén, en el que se encuentra cada pieza `AGENTS.md`△子目录文件扩展根文件──Codex 增加 `AGENTS.override.md`, para sustituir y no para ampliar; este mecanismo de cobertura se limita al Código, las medidas del Código de Aumento deben evitarse:`AGENTS.md`带来相当于从海库升级到Opus的质量升级; lo peor de los casos es que no hay ningún documento peor.

**看似覆盖全面也必须拒绝的反模式。** Konflikt instrucciones permitirá que el inteligente cuerpo tranquilamente transforme de modo interactivo en modo codicioso  ICLR 2026 AMBIG-SWE: la tasa de resolución de 48.8%  descendió a 28%); debe ser numerado definido prioridad, no planeado sobreposición.  No ejecutar instrucciones de estilo no verificable, como  seguir Google Python 风格指南, permitirá que el inteligente cuerpo elabore conclusiones de conformidad; cada条风格规则都应配准准的检查命令.

**跨工具符号链接。**单个根文件加符号链接(`ln -s AGENTS.md CLAUDE.md`¿Qué es esto?`ln -s AGENTS.md .github/copilot-instructions.md`¿Qué es esto?`ln -s AGENTS.md .cursorrules`), que cada código inteligente utilice la misma fuente de hechos.`nx ai-setup`Desde una configuración automática para Claude Code,Cursor,Copilot,Gemini,Codex,OpenCode, finaliza esta configuración.

## 交付成果(Envío)

`outputs/skill-minimal-workbench.md`Para cualquier nuevo almacén generar tres documentos`AGENTS.md`路由器 带正确键的 `agent_state.json`, así como la inicialización de los actuales proyectos de trabajo .`task_board.json`¿Qué es eso?

## 练习(Ejercicios)

1. Por lo tanto ,`agent_state.json`添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `last_run`时间──Si el archivo excede 24 horas, a menos que el transportista lo confirme, o rechace el funcionamiento──
2. Por el trabajo`priority`字段, modificación de los receptores, siempre seleccionar las más altas prioridades `todo`¿Qué es eso?
3. ¿ Qué ?`task_board.json`迁移到JSON Lines, cada tarea una línea, hacer que la versión controle diferencia clara―
4. 编写 `lint_workbench.py`, cuando`AGENTS.md`80 páginas o citaciones de documentos inexistentes en el caso de fallas.
5. 判断失失三文件中哪一个伤害最大,并论证──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 路由器（Router） | `AGENTS.md` | 将智能体指向深层文档和文件的简短根文件 |
| 状态文件（State file） | “笔记” | 机器可读的当前位置记录，每轮写入 |
| 任务板（Task board） | “待办清单” | 带状态、负责人、验收标准的 JSON 工作队列 |
| 权威记录系统（System of record） | “事实来源” | 聊天消失后，工作台视为权威的文件 |

## 延伸阅读(Lea más)

- [agents.md：开放规范（The open spec）](https://agents.md/): fue Cursor、Codex、Claude Code、Copilot、Gemini、OpenCode  Adopción
- [Augment Code《好的 AGENTS.md 相当于模型升级，坏的比没有文档还糟》（A good AGENTS.md is a model upgrade. A bad one is worse than no docs at all）](https://www.augmentcode.com/blog/how-to-write-good-agents-dot-md-files): la calidad de la calidad
- [Blake Crosley《AGENTS.md 模式：什么真正改变智能体行为》（AGENTS.md Patterns: What Actually Changes Agent Behavior）](https://blakecrosley.com/blog/agents-md-patterns):实证中什么有效什么无效
- [Datadog Frontend《用 AGENTS.md 引导单体仓库中的 AI 智能体》（Steering AI Agents in Monorepos with AGENTS.md）](https://dev.to/datadog-frontend-dev/steering-ai-agents-in-monorepos-with-agentsmd-13g0): 嵌套 prácticas de prioridad
- [Nx 博客《教 AI 智能体如何在单体仓库中工作》（Teach Your AI Agent How to Work in a Monorepo）](https://nx.dev/blog/nx-ai-agent-skills)Desde una sola fuente para seis herramientas de generación de configuración
- [The Prompt Shelf《AGENTS.md 最佳实践：结构、范围和真实示例》（AGENTS.md Best Practices: Structure, Scope, and Real Examples）](https://thepromptshelf.dev/blog/agents-md-best-practices/): pasa por el examen de los capítulos
- [Anthropic，Claude Code 子智能体（Subagents）](https://code.claude.com/docs/en/sub-agents)
- Sección 14: El mínimo esquema de desfecho
- 第 14 阶段 · 34: 本课预先介绍的持久状态结构定义(Schema) El programa de trabajo de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela
