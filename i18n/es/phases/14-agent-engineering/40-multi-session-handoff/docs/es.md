# Más de una sesión de entrega

> La conversación se acaba, el trabajo no se acaba. La conversación se termina en el primer minuto.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 34（仓库记忆），阶段 14 · 38（验证），阶段 14 · 39（审查者）
**Time:** 约 50 分钟

## 学习目标 (Objetivos de aprendizaje)

- Identificar los 7 segmentos necesarios para cada enlace.
- Desde el trabajo de los productos se genera el material de contacto, no se escribe en la mano.
- Se cortará un gran refrán en el diario para adaptarse al resumen de la comunicación.
- 让下一次会话的第一动作具有确定性──

## 问题(El problema)

La conversación terminó. El inteligente dijo: "Bueno, hemos progresado". La próxima reunión se abrió, la próxima pregunta del inteligente: "¿Dónde lo has hecho?" La respuesta del inteligente desapareció.

 pésimo costo de la comunicación, se volverá a pagar en cada sesión durante la duración de la tarea. La solución es generar automáticamente la comunicación al final de la reunión: cambiar lo que, por qué cambiar, intentar lo que, lo que falló, lo que queda, lo que hace primero la próxima vez.

## 概念(El concepto)

```mermaid
flowchart LR
  State[agent_state.json] --> Generator[generate_handoff.py]
  Verdict[verification_report.json] --> Generator
  Review[review_report.json] --> Generator
  Feedback[feedback_record.jsonl] --> Generator
  Generator --> Handoff[handoff.md + handoff.json]
  Handoff --> Next[下一次会话]
```

### Cada paso contiene siete pasos.

| 字段 | 回答的问题 |
|-------|---------------------|
| `summary` | 用一段话说明完成了什么 |
| `changed_files` | 一眼看清差异 |
| `commands_run` | 实际执行了什么 |
| `failed_attempts` | 尝试过什么，为什么没成功 |
| `open_risks` | 下次会话可能遇到什么问题，严重度如何 |
| `next_action` | 下一次会话的第一个具体步骤 |
| `verdict_pointer` | 验证与审查报告的路径 |

`next_action`Sólo hay un elemento clave.`next_action`El archivo, es el informe de estado, no es el de comunicación.

### 交接通过生成,而非手写(Las entregas se generan, no se escriben)

Manual de escritura en el trabajo. Cuando se está ocupado, se puede saltar fácilmente.

### 两种形式:人类可读与机器可读 (dos formas: leíble por el hombre y leíble por la máquina)

 人工读取  Trabajo`handoff.md`, siguiente inteligente carga `handoff.json`◊ ambos provienen de la misma fuente de productos ◊ si no coinciden, en JSON 为准

### 反日志裁剪(Triming de registro de retroalimentación)

完整的 `feedback_record.jsonl`Puede haber cientos de artículos de registro. Sólo se guardan las últimas letras, así como todas las no-zero de salida.

### 留下干净 estado (dejar un estado limpio)

交接描述工作,干净状态使工作恢复, los dos no son iguales. Si la próxima reunión se enfrenta a sólo la mitad de las diferencias aplicadas, los documentos temporales olvidados del cuerpo inteligente, los dos rasgos, así como los test que no se han realizado, serán vuelto a ser perfectos.`handoff.md`También no tiene valor. Los primeros diez minutos del siguiente cuerpo inteligente se emplean en reemplazo de los últimos para recoger los restos, en lugar de construirlos.

Por lo tanto, la reunión no termina en el momento de la función disponible, sino en el momento en que el generador pueda generalizar la siguiente reunión puede confiar en el estado.

| 检查 | 干净意味着 | 不干净会阻止交接的原因 |
|-------|-------------|----------------------|
| 工作树 | 每项变更都已提交，或明确储藏并附备注 | 半应用的差异在下一个智能体看来像有意保留的工作 |
| 临时产物 | 没有遗留 `*.tmp`、草稿目录、调试打印或注释掉的代码块 | 多余文件污染差异和下一个智能体的理解 |
| 测试 | 全绿，或已在 `open_risks` 中点明失败的红色测试 | 未说明的失败会成为下一次会话踩中的陷阱 |
| 功能看板 | `feature_list.json` 状态反映现实（阶段 14 · 36） | 过时看板会引导下一次会话去做已完成工作 |
| 分支 | 位于预期分支，没有分离 HEAD，没有孤立分支 | 错误分支会让下一次会话的首个提交落错位置 |

 Limpieza de las fases de salida `clean_state.json`La lista de trabajo es una lista de trabajo que se realiza en el proceso de trabajo. La lista de trabajo es una lista de trabajo que se realiza en el proceso de trabajo.

```figure
wb-handoff-packet
```

## 动手实现(Construirlo)

`code/main.py` realización:

- Cargador, estar estado, determinar, revisar y refrenar en un`WorkbenchSnapshot`¿Qué es eso?
- `generate_handoff(snapshot) -> (markdown, payload)`函数──
- 选器,选取最后 K 条反以及所有非零退出条目──
- 演示运行, 在脚本旁写入 `handoff.md`Y `handoff.json`¿Qué es eso?

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: 打印的交接正文, así como los dos documentos en el disco.

## 实际生产中的模式 (modelos de producción en el medio ambiente)

El código CLI, código Claude y código abierto adoptan diferentes métodos de compresión; el paquete estructurado se basa en tres partes.

**压缩策略各异，交接包的结构定义（Schema）不变。**El código CLI de POST /v1/respuestas/compact 返回服务端不透明 AES 数据块(OpenAI 模型的快速路径); el programa de regreso es el que se va a realizar en el mismo lugar 交接摘要作为`_summary`Useruserrole消息追加──Claude Code en la siguiente versión alcanza el 95% 时执行五阶段渐进压缩──OpenCode 根据时间隐藏消息,并生成包含五个标题的LLM摘要──三种机制有相同需求:将压缩后应保留的内容序列化为可移植产品──交接包就是该产品──

**新会话交接不是压缩（Compaction）。**压缩延长会话;交接妥善关闭当前会话并开启下一个──Hermes Issue #20372(2026 年 4 月) la expresión es correcta: cuando la compresión original comienza a disminuir la calidad, el cuerpo inteligente debe escribir un proceso de comunicación精简、 terminar la conversación, volver a empezar en el siguiente texto.

**每个分支和主题只保留一份当前交接。**El sistema de coordinación multi-inteligente se desploma en el transcurso del tiempo, y el modelo de producción es más malo.`branch`¿Qué es esto?`last_known_good_commit`Y obtener el valor`active | superseded | archived`de la `status`过时交接归档; sólo el actual交接驱动下一次会话.

**在上下文预算达到 50–75% 前收尾，而非耗尽时。**El informe, en el presupuesto de la serie de estudios de la serie de estudios de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la Universidad de Chicago, de la cual se encuentra en una escuela de la cual se ha iniciado en una investigación en una investigación en una investigación en una investigación en el estudio de la investigación y se ha comenzado en el estudio de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los resultados de los que se encontrados.

## 实际应用(Use It)

Modelo de producción:

- **会话结束钩子（Session-end Hook）。**Usuario cierra el chat, el funcionamiento ocurre en el dispositivo.`outputs/handoff/<session_id>/`¿Qué es eso?
- **PR 模板。**El revisor no necesita volver a abrir cinco documentos.
- **跨智能体交接（Cross-agent Handoff）。**Con un producto (Claude Code) Construir, volver a usar otro (Codex) Continuar.

交接包体积小、结构规整、生产成本低──节省成本随每次会议积累──

## 交付成果(Envío)

`outputs/skill-handoff-generator.md`产出适应项目产品路径的生成器、运行它的会议结束子,以及下一个智能体在启动时读取的 `handoff.json`结构定义 (Schema)

## 练习(Ejercicios)

1. 添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `assumptions_to_validate`字段,列出构建者记录过但审查者评分不高于1的每项假设──
2. Para el fracaso y el funcionamiento aprobado se adoptan diferentes métodos de corte de resumen.
3. ¿Qué es la puerta de entrada de mensajes de chat y no de mensajes de contacto?
4. 让生成器等:运行两次生成相同交接包── ¿Qué contenido debe estabilizarse para que se establezca?
5. 添加 下一次会话前置条件部分, por una lista de acciones antes de tener que cargar los productos

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 交接包（Handoff Packet） | “会话摘要” | 包含七个字段、同时具备 Markdown 与 JSON 形式的生成产物 |
| 下一步动作（Next Action） | “先做什么” | 启动下一次会话的一个具体步骤 |
| 反馈裁剪（Feedback Trim） | “日志摘要” | 最后 K 条记录，以及所有非零退出记录 |
| 状态报告（Status Report） | “我们做了什么” | 缺少 `next_action` 的文档；有用，但不是交接 |
| 判定指针（Verdict Pointer） | “凭据” | 指向验证与审查报告的路径，用于追溯 |

## 延伸阅读(Lea más)

- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [OpenAI Agents SDK 交接（Handoffs）](https://openai.github.io/openai-agents-python/handoffs/)
- [Codex Blog：Codex CLI 上下文压缩：架构、配置与长会话管理（Codex CLI Context Compaction: Architecture, Configuration, Managing Long Sessions）](https://codex.danielvaughan.com/2026/03/31/codex-cli-context-compaction-architecture/) POST /v1/respuestas/compact
- [Justin3go：卸下沉重记忆，Codex、Claude Code、OpenCode 中的上下文压缩（Shedding Heavy Memories: Context Compaction in Codex, Claude Code, OpenCode）](https://justin3go.com/en/posts/2026/04/09-context-compaction-in-codex-claude-code-and-opencode) 三家产品压缩方式
- [JD Hodges：Claude 交接提示词，如何跨会话保留上下文（Claude Handoff Prompt: How to Keep Context Across Sessions，2026）](https://www.jdhodges.com/blog/ai-session-handoffs-keep-context-across-conversations/) CLAUDE.md + HANDOVER.md,5075% 上下文预算
- [Mervin Praison：管理多智能体编程会话交接，在新上下文中保持连续性（Managing Handoffs in Multi-Agent Coding Sessions: Fresh Context Without Losing Continuity）](https://mer.vin/2026/04/managing-handoffs-in-multi-agent-coding-sessions-fresh-context-without-losing-continuity/) Vista de sistema distribuido
- [Hermes Issue #20372：压缩变得危险时自动交接到新会话（Automatic Fresh-session Handoff）](https://github.com/NousResearch/hermes-agent/issues/20372)
- [Hermes Issue #499：上下文压缩质量改进（Context Compaction Quality Overhaul）](https://github.com/NousResearch/hermes-agent/issues/499) CLI CLI 中面向交接的提示词
- [Microsoft Agent Framework：压缩（Compaction）](https://learn.microsoft.com/en-us/agent-framework/agents/conversations/compaction)
- [OpenCode：上下文管理与压缩（Context Management and Compaction）](https://deepwiki.com/sst/opencode/2.4-context-management-and-compaction)
- [LangChain：智能体上下文工程（Context Engineering for Agents）](https://www.langchain.com/blog/context-engineering-for-agents)
- 阶段 14 · 34  生成器读取的状态文件
- 阶段 14 · 38  交接包指向的验证判定
- 阶段 14 · 39  纳入交接包的审查报告
