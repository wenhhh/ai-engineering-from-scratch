# 库形式的执行框架:子智能体与会话存储  El arnés como biblioteca  Subbagents y tienda de sesiones)

> Puede utilizarse como un marco de ejecución de código de Claude, que proporciona herramientas integradas, utilizadas en el proceso de separación de los hijos inteligentes, hijos, hijos, etc.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 10（技能库）
**Time:** 约 75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释 Antropic Client SDK (API original) y Claude Agent SDK (en inglés)
- 描述子智能体 (subágento) 的并行化与上下文隔离作用,以及何时使用它们──
- 列出 Python SDK 的会话存储接口(`append`¿Qué es esto?`load`¿Qué es esto?`list_sessions`¿Qué es esto?`delete`¿Qué es esto?`list_subkeys`), explicación `--session-mirror`El efecto de la acción.
- Utiliza la biblioteca para implementar un marco de ejecución, que incluye herramientas integradas, con la creación de suitos inteligentes, ciclo de vida y almacenamiento de conversaciones.

## 问题(El problema)

El primer programa de Mestrado en Ciencias de la Humanidad (MEM) de la Universidad de California en California, en el año 2000 fue el primero en crear una aplicación de software de software de gestión de datos de la Universidad de California, en el que se utilizó un sistema de gestión de datos de datos de datos de la Universidad de California, en el que se utilizó un sistema de gestión de datos de datos de datos de la Universidad de California, en el que se utilizó un sistema de gestión de datos de datos de datos de la Universidad de California, en el que se utilizó un sistema de gestión de datos de datos de datos de datos de datos de datos de la Universidad de California, en el que se utilizó un sistema de gestión de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de

## 概念(El concepto)

### 客户端 SDK con el SDK inteligente(SDK cliente vs SDK agente)

- **客户端 SDK（Client SDK，`anthropic`）。**El proceso de creación de un sistema de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de cuyoffff.
- **智能体 SDK（Agent SDK，`claude-agent-sdk`）。**Introducción a la aplicación de MCP  Conexión 子 子智能体 creación y almacenamiento de conversaciones.

### Ingreso de herramientas

SDK 开箱即用地 ofrece 10 diferentes herramientas, incluyendo documentos, leer, escribir, shell, grep, global, webpage etc.

### 子智能体(Subagents)

Antropic 文档说明了两种用途:

1. **并行化（Parallelization）。**Y发行运行独立工作── para estos 20 módulos cada uno encuentra un archivo de prueba que se puede desglosar en 20 tareas de cuerpos inteligentes paralelos──
2. **上下文隔离（Context isolation）。**Los cuerpos inteligentes utilizan sus propias ventanas de texto superior, sólo los resultados regresan al editor, conservando el presupuesto de texto inferior del editor.

Python SDK recientemente aumentó `list_subagents()`¿Qué es esto?`get_subagent_messages()`, para leer el registro de conversaciones de los niños inteligentes.

### 会话存储 (en inglés)

协议 con TypeScript para la siguiente:

- `append(session_id, message)`: Añadir una ronda de noticias:.
- `load(session_id)`: restablecer el diálogo
- `list_sessions()`¿Qué es esto?
- `delete(session_id)`: eliminar el discurso,并级联 eliminar子智能体会话。
- `list_subkeys(session_id)`:列出子智能体键──

`--session-mirror`(CLI 标志) en el proceso de registro de conversación se produce cuando se extraen sus imágenes a documentos externos, para que se puedan modificar.

### 子(Carrillos)

Registro de ciclo de vida:

- `PreToolUse`¿Qué es esto?`PostToolUse`: 关或审计工具调用──
- `SessionStart`¿Qué es esto?`SessionEnd`El desarrollo de la tecnología de la información
- `UserPromptSubmit`: en el modelo ver usuario entrada antes de procesar la entrada.
- `PreCompact`: 在上下文缩前运行──
- `Stop`El cuerpo inteligente regresa a la luz.
- `Notification`Por el camino de la ciudad.

Pro-flujo de trabajo (en el programa de cursos de la fase 14) y similar sistema de acción

### W3C 追踪上下文(W3C contexto de rastreo)

调用方当前活跃的 OTel 跨度通过W3C 追踪上下文头传播到CLI 子进程── todo el proceso de ejecución de varios procesos se presenta en el posterior extremo como el mismo track──

### Claude administró agentes

托管替代方案 测试版请求头 `managed-agents-2026-04-01`•■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■

### 模式的失效点 ((donde este patrón va mal)

- **子智能体过量创建（Subagent over-spawn）。**Para 100 pequeñas tareas crear 100 cuerpos inteligentes, ejecutar el volumen de ventas, y transformarlos en el volumen de ventas.
- **钩子膨胀（Hook creep）。**Cada equipo aumenta su tiempo de trabajo, el tiempo de inicio aumenta con él.
- **会话膨胀（Session bloat）。**El volumen se acumula, el volumen aumenta.`list_sessions`Con el pasado estrategia.

```figure
ae-subagent-isolation
```

## 动手实现(Construirlo)

`code/main.py`Utilizando el estándar de la biblioteca ha realizado la forma básica de SDK:

- `Tool`¿Qué es esto?`ToolRegistry`, interior `read_file`¿Qué es esto?`write_file`¿Qué es esto?`list_dir`¿Qué es eso?
- `Subagent`El resultado de la investigación fue el resultado de la investigación.
- `SessionStore`: adicional, carga, lista, eliminación, lista de los niños y niñas
- `Hooks`¿Qué es esto ?`pre_tool_use`¿Qué es esto?`post_tool_use`¿Qué es esto?`session_start`¿Qué es esto?`session_end`¿Qué es eso?
- 演示: el principal cuerpo inteligente并行创建 3 个分离的子智能体,汇总结果并持久化会话──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

追踪展示子智能体的上下文隔离(编排器上下文大小保持有界) 子执行和会话持久化──

## 实际应用(Use It)

- **Claude Agent SDK**El código de Claude 执行框架 (en inglés) es un código de código de Claude.
- **Claude Managed Agents**El trabajo de la empresa se ha convertido en un trabajo de la empresa.
- **OpenAI Agents SDK**(§ 16 课): Enfrente a productos de este tipo como el principal de OpenAI.
- **LangGraph + 自定义工具**En el caso de las máquinas de dibujo, la situación de la máquina de dibujo es más adecuada.

## 交付成果(Envío)

`outputs/skill-claude-agent-scaffold.md`Para Claude Agent SDK  aplicación de construcción de esquemas, incluye su cuerpo inteligente 子、会话存储、MCP 服务器挂载和W3C 追踪传播──

## 练习(Ejercicios)

1. 添加子智能体创建器,将 20 tareas分批处理,每批并行运行 5 子智能体── comparado con cada tarea crear un solo hijo智能体, en el ordenador de medición 下文大小──
2.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `PreToolUse`子,对 `write_file`调用限速: cada sesión por minuto 5 veces.
3. 接入 `list_subkeys`¿Qué es un cuadro profundo?
4. La práctica de la práctica se transformará en realidad.`claude-agent-sdk`¿Qué cambios hay en Python 包──工具注册?
5. ¿En qué caso pasará de ser administrador a administrador?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体 SDK（Agent SDK） | “库形式的 Claude Code” | 执行框架（Harness）的组成：工具、MCP、钩子、子智能体和会话存储 |
| 子智能体（Subagent） | “子代理” | 独立上下文、独立预算；结果逐层返回 |
| 会话存储（Session store） | “对话数据库” | 持久化、加载、列出、删除对话轮次，并级联处理子智能体 |
| 钩子（Hook） | “生命周期回调” | 覆盖工具前后、会话、提示词提交、压缩及停止 |
| W3C 追踪上下文（W3C trace context） | “跨进程追踪” | 父跨度传播到 CLI 子进程 |
| Managed Agents | “托管执行框架（Harness）” | 由 Anthropic 托管的长时间异步工作 |
| `--session-mirror` | “对话记录镜像” | 将流式产生的会话轮次写入外部文件 |
| MCP 服务器（MCP server） | “工具接口” | 挂载到智能体的外部工具或资源来源 |

## 延伸阅读(Lea más)

- [Claude Agent SDK 概览](https://platform.claude.com/docs/en/agent-sdk/overview)El código de Claude
- [Anthropic《使用 Claude Agent SDK 构建智能体》（Building agents with the Claude Agent SDK）](https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk)Producción de productos
- [Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview)El programa de gestión de la población
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/)El programa de trabajo
