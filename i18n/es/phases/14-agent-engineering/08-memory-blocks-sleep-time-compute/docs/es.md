# 记忆块与休眠时计算(Bloques de memoria y cálculo del tiempo de sueño)

> Los modelos de memoria pueden ser editados directamente por el modelo. Los bloques de memoria se dividen en diferentes formas de memoria.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Cuenta con tres niveles de memoria de Letta: núcleo (Core) ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇
- 解释记忆块模式: usuario块(bloqueo humano) 角色设定块(personal block) y usuario autodefinir bloque es igual de带类型对象──
- 描述什么是休眠时计算 (Huy sleep-time computing) 、为什么它位于关键路径之外,以及为什么它可以使用比主智能体更强的模型──
- 实现 scripting doble ciclo de cuerpos inteligentes, cuerpos inteligentes principales en la aplicación, cuerpos inteligentes durante el sueño integrados entre ramas de memoria.

## 问题(El problema)

MemGPT (第 07 课) resolvió el flujo de control de la memoria virtual, pero en la producción surgieron tres problemas:

1. **延迟（Latency）。**Cada operación de memoria está en un camino clave. Si el usuario espera, el cuerpo inteligente también debe cortar, juntar o coordinar conflictos, el tiempo de retraso de la cola aumentará.
2. **记忆腐化（Memory rot）。**写入不断积累, los hechos rechazados siguen siendo retenidos, los procesos han pasado y el contenido se ha inundado.
3. **结构丢失（Structure loss）。**Plateau de archivo archivo no puede expresar el bloque de usuario siempre en el mensaje de texto; papel de fijación de un bloque siempre en el mensaje de texto; tarea de un bloque de trabajo en el mensaje de texto.

Letta(letta.com) es el proyecto original MemGPT  proyecto de 2024                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

## 概念(El concepto)

### Tres niveles

| 层级 | 范围 | 存放位置 | 写入者 |
|------|-------|----------------|------------|
| 核心（Core） | 始终可见 | 主提示词内部 | 智能体工具调用 + 休眠时重写 |
| 回忆（Recall） | 对话历史 | 可检索 | 自动记录轮次 |
| 归档（Archival） | 任意事实 | 向量 + KV + 图 | 智能体工具调用 + 休眠时摄入 |

La división de la memoria central de MemGPT eliminó el problema de que el diseño de MemGPT de dos niveles asuma múltiples responsabilidades.

### 记忆块(bloques de memoria)

El bloque es un capítulo de tipo de la capa central, que puede ser editado.

- **用户块（Human block）**: sobre los hechos de usuario, como el nombre, el papel, las preferencias, los objetivos.
- **角色设定块（Persona block）**El concepto de sí mismo del cuerpo inteligente, como la identidad, el lenguaje, la naturaleza, la naturaleza, la naturaleza, la naturaleza y la naturaleza.

Letta se publicará para cualquier usuario de bloque de auto-definición: conservar`Task`块、保存代码库事实 `Project`块、保存硬约束的 `Safety`块── cada uno tiene `id`¿Qué es esto?`label`¿Qué es esto?`value`¿Qué es esto?`limit`(字符上限)`description`(让模型知道何时编辑它)

块可通过工具接口编辑:

- `block_append(label, text)`
- `block_replace(label, old, new)`
- `block_read(label)`
- `block_summarize(label)`: compresión cerca de la límite superior de bloques

### 休眠时计算 (computación del tiempo de sueño)

Letta aumentó esta capacidad en 2025: operar un segundo cuerpo inteligente fuera de la base de datos, en el futuro.`learned_context`写入共享块,并整合归档记录或使其失效──

La naturaleza que se deriva de ello incluye:

- **没有延迟代价（No latency cost）。**La respuesta es que no hay que esperar a que se recuerden las operaciones.
- **允许使用更强模型（Stronger model allowed）。**El cuerpo inteligente puede usar un modelo más caro y más lento en el sueño, ya que no está limitado por retraso.
- **自然的整合时机（Natural consolidation window）。**Cuando el usuario no espera, se realiza el re-evaluación, y el hecho de que se haya refutado no funciona.

Esta forma de trabajo es similar a la de la persona: primero hacer tareas, dormir, prolongar la memoria en la noche.

### Originario de la razón)

Letta V1`letta_v1_agent`,2026) Abandonado `send_message`/ corazón saltar y dentro `Thought:`词元,转向原生推理――Responses API(OpenAI) y带扩展思考的 Messages API(Antropic) en el proceso de producción y producción,并跨轮次经传; en el contexto de producción, en el transcurso de los proveedores, la adopción de la información.

### Este modelo va a salir de error (donde este patrón va mal)

- **块膨胀（Block bloat）。**无限调用 `block_append` Pronto alcanzaremos el límite superior                                                                                                                                                                                                                                                          
- **静默偏移（Silent drift）。**休眠時智能体重写块,主智能体却从未注意到──为块添加版本,并在轨迹中呈现差异──
- **整合投毒（Poisoned consolidation）。**休眠時智能体将攻击者可触及的内容处理后写入核心层――第 27 课也适用于休眠时处理范围――

```figure
memory-blocks
```

## 动手实现(Construirlo)

`code/main.py` realización:

- `Block`:id、etiqueta、valor、limitad、descripción。
- `BlockStore`:增删改查(CRUD) con `near_limit(label)`辅助方法── también
-  Dos escritos inteligentes:`PrimaryAgent`处理轮次,`SleepTimeAgent`En la ronda de entre los integrados.
- 轨迹展示三轮对话及块写入,再展示一次休眠时处理,对块进行总结并使一个过时事实失效──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

记录 muestra la división de las responsabilidades: la primera ronda de respuesta rápida y la producción de la escritura original, el tratamiento durante el descanso responsable de compresión y limpieza.

## 实际应用(Use It)

- **Letta**(letta.com) proporcionar referencias para la realización, puede ser administrado o utilizado.
- **Claude Agent SDK 技能（Skills）**Conocimiento: habilidades es nombre, tiene versión, bloque de instrucciones, inteligentes en carga por necesidad.
- **自定义构建（Custom builds）**适合希望掌控后端存储的团队――采用Letta API 契约,方便后迁――

## 交付成果(Envío)

`outputs/skill-memory-blocks.md`Para la operación arbitraria de los sistemas de bloqueo Letta de la generación de la interrupción de la generación de los sistemas de bloqueo, incluyendo las reglas de seguridad y la conexión de referencia.

## 练习(Ejercicios)

1. 添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `block_summarize`工具, en `near_limit` Cuando vuelva true , sustituye el resumen generado por el modelo por el valor de bloques
2. Para el archivo de la realización del sueño, se debe recargar:
3. Por bloques añadidos. Cada vez que escribe un registro de valores y diferencias.`block_history(label)`, Que el personal pueda probar el cuerpo inteligente por qué olvidar X──
4. Cuando se encuentran en el sueño, los cuerpos inteligentes son considerados como escritores incrédulos.
5. 将 ejemplos de migración para usar Letta API(`letta_v1_agent`¿Qué cambios han ocurrido? ¿Cómo se ha modificado la estructura de la trayectoria?

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 记忆块（Memory block） | “可编辑提示词章节” | 核心记忆中带类型、持久、可由 LLM 编辑的片段 |
| 用户块（Human block） | “用户记忆” | 关于用户的事实，固定在核心层 |
| 角色设定块（Persona block） | “智能体身份” | 自我概念、语气、约束，固定在核心层 |
| 休眠时计算（Sleep-time compute） | “异步记忆工作” | 第二个智能体在关键路径之外进行整合 |
| 核心 / 回忆 / 归档（Core / Recall / Archival） | “层级” | 三层记忆划分：始终可见 / 对话 / 外部 |
| 块上限（Block limit） | “容量上限” | 每块的字符限制，会强制触发总结 |
| 原生推理（Native reasoning） | “思考通道” | 提供商级推理输出，不是提示词级 `Thought:` |
| 已学习上下文（Learned context） | “休眠输出” | 休眠时智能体写入共享块的事实 |

## 延伸阅读(Lea más)

- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks)El bloque de moda.
- [Letta，休眠时计算博客（Sleep-time Compute）](https://www.letta.com/blog/sleep-time-compute)Se trata de un proyecto de investigación.
- [Letta，重新设计智能体循环（Rearchitecting the Agent Loop）](https://www.letta.com/blog/letta-v1-agent):原生推理重写──: fue una buena noticia.
- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560)¿Qué es esto?
