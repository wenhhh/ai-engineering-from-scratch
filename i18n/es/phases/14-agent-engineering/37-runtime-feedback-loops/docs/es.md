# 运行时反循环(Runtime Feedback Loops)

> El operador de inteligencia sólo puede adivinar. El operador de inteligencia puede adivinar los resultados de los datos de la información y los datos de la información.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32（最小工作台），阶段 14 · 35（初始化脚本）
**Time:** 约 50 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分运行时反与可观测性遥测──
- 构建封装 shell 命令并持久化结构化记录的反运行器──
- 确定性地截断大型输出, para que el ciclo se mantenga en el presupuesto de la moneda.
- 缺少反时拒绝推进循环──

## 问题(El problema)

智能体说现在运行测试,下一条消息说全部测试通过──实际却没有运行任何测试──它可能想象出出,也可能运行命令却没有读取结果,或读取后截断失败行──

Contr运行器(Feedback Runner) eliminar esta carencia. Cada orden se pasa por el operador. Cada registro contiene órdenes, capturas, normas de salida y normas de error, retroceder en el código, tiempo de consumo real, así como una lista de notas de un inteligente.

## 概念(El concepto)

```mermaid
flowchart LR
  Agent[智能体循环] --> Runner[run_with_feedback.py]
  Runner --> Shell[subprocess]
  Shell --> Capture[stdout / stderr / exit / duration]
  Capture --> Record[feedback_record.jsonl]
  Record --> Agent
  Record --> Gate[验证关卡]
```

### 反记录包含什么(Lo que va en un registro de retroalimentación)

| 字段 | 重要性 |
|-------|----------------|
| `command` | 确切的参数数组，避免 shell 展开带来的意外 |
| `stdout_tail` | 最后 N 行，确定性截断 |
| `stderr_tail` | 最后 N 行，与标准输出分开 |
| `exit_code` | 明确的成功信号 |
| `duration_ms` | 暴露缓慢探测与失控进程 |
| `started_at` | 用于回放的时间戳 |
| `agent_note` | 智能体记录预期结果的一行备注 |

### 截断是确定性的 (la truncation es determinista)

50 MB de días de duración hacen que el ciclo no pueda funcionar normalmente.`...truncated N lines...`标记省略部分, asegurar que el mismo resultado siempre genere el mismo registro.

### 反与遥测(Feedback versus telemetría)

遥测(Telemetría,阶段 14 · 23,OTel GenAI 约定)面向跨时间审查运行情况的人工操作员──反面向本次运行下一轮──两者共享字段,但保存在不同文件中,采用不同保留策略──

### 缺少反时拒绝推进(Rechazar avanzar sin comentarios)

Si el operador está en estado de captura y regreso, lleva un registro.`exit_code: null`Y `error: <reason>` Retiro de estado`null`时, el ciclo de inteligencia debe rechazar la declaración de éxito.

```figure
wb-feedback-loop
```

## 动手实现(Construirlo)

`code/main.py` realización:

- `run_with_feedback(command, agent_note)`,封装 `subprocess.run`, capture standard output/standard error/return output/consumo de tiempo, determinación de interrupción, re-add to `feedback_record.jsonl`¿Qué es eso?
- Para cargar JSONL 流式为Python 列表的小型加载器.
- 运行三条命令(success、失败、缓慢) y imprimir las últimas órdenes de la presentación.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: hacia`feedback_record.jsonl`追加三条反记录,并直接打印各命令的最后条记录──多次重跑时查看文件尾部,可观察循环记录的累积──

## 实际生产中的模式 (modelos de producción en el medio ambiente)

Tres modos de poder reforzar el operador, para que alcance el grado de entregable.

**写入时脱敏（Redaction），而非读取时。** cualquier registro relacionado con la salida estándar o errores estándar pueden ser revelados  `^Bearer `¿Qué es esto?`password=`¿Qué es esto?`api[_-]?key=`¿Qué es esto?`AKIA[0-9A-Z]{16}`¿Qué es eso?`xox[baprs]-`(Slack) 行──读取时才脱敏易埋隐患; el atacante se dirige a los archivos de disco.

**使用轮转策略（Rotation Policy），不要只用单一文件。**¿ Qué ?`feedback_record.jsonl`limitado por archivo 1 MB;`.1`¿Qué es esto?`.2`, abandonado`.5` El ciclo de los cuerpos inteligentes sólo se utiliza en los documentos actuales, por lo que el costo de ejecución es limitado.

**用父命令 ID 连接重试链（Retry Chains）。**Cada uno de los registros obtenidos`command_id`Reintrocar el arco de una vez.`parent_command_id`                                                                                                                                                                                                                                                                              

## 实际应用(Use It)

Modelo de producción:

- **Claude Code Bash 工具。**El instrumento ha capturado los estándares de salida, errores, retiros y tiempo de consumo. Este operador es adecuado para cualquier producto inteligente, no depende de un marco para lograr los efectos equivalentes.
- **LangGraph 节点（Nodes）。**Con el operador envuelve cualquier conexión, deja que el registro permanezca en el estado de imagen.
- **CI 日志。**Para que el usuario pueda acceder a la información, el revisor no necesita volver a enviar una orden.

El operador es un simple envase, pero debido a que tiene un formato de registro, puede continuar usando después de la migración de cada marco.

## 交付成果(Envío)

`outputs/skill-feedback-runner.md`Productos de desarrollo`run_with_feedback.py`, la configuración adecuada de un presupuesto de corte, el JSONL de escritores de la base de trabajo conectada, así como el cargador de lectura por ronda del cuerpo inteligente.

## 练习(Ejercicios)

1. Para cada artículo de registro añadido`cwd`字段,区分在不同目录运行的同一命令──
2. 添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `redaction`步骤, mover el juego `^Bearer `O `password=`de la línea.
3.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `.1`¿Qué es esto?`.2`文件,将 `feedback_record.jsonl`总大小限制为1 MB.
4. 添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `parent_command_id`, hacer volver a probar cadena visible: ¿Cuál orden generó la siguiente orden consumir entrada ?
5. En el caso de los usuarios de terminales de JSONL, se han introducido en la interfaz de usuario de terminales de pequeño tamaño (TUI), destacando los resultados de retiro de datos de JSONL.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 反馈记录（Feedback Record） | “运行日志” | 包含命令、输出、退出码、耗时的结构化 JSONL 条目 |
| 尾部截断（Tail Truncation） | “裁剪日志” | 确定性地捕获头尾，让记录适配词元预算 |
| 空值即拒绝（Refuse-on-null） | “缺数据就阻止” | `exit_code` 为 null 时循环不得推进 |
| 智能体备注（Agent Note） | “预期标签” | 智能体读取结果前写下的一行预测 |
| 遥测分离（Telemetry Split） | “两个日志文件” | 反馈供下一轮使用，遥测供操作者使用 |

## 延伸阅读(Lea más)

- [OpenTelemetry GenAI 语义约定（Semantic Conventions）](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Guardrails AI x MLflow：确定性安全、个人身份信息与质量验证器（Deterministic Safety, PII, Quality Validators）](https://guardrailsai.com/blog/guardrails-mlflow) 将脱敏模式 como regreso test
- [Aport.io：2026 年最佳 AI 智能体护栏，行动前授权比较（Best AI Agent Guardrails 2026: Pre-Action Authorization Compared）](https://aport.io/blog/best-ai-agent-guardrails-2026-pre-action-authorization-compared/) 工具调用前后捕获
- [Andrii Furmanets：2026 年 AI 智能体，工具、记忆、评估与护栏的实用架构（AI Agents in 2026: Practical Architecture for Tools, Memory, Evals, Guardrails）](https://andriifurmanets.com/blogs/ai-agents-2026-practical-architecture-tools-memory-evals-guardrails) Capacidad de observación
- 阶段 14 · 23  遥测侧的 OTel GenAI 约定
- 阶段 14 · 24  智能体可观测性平台(Langfuse、Fénix、Opik)
- 阶段 14 · 33                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
- 阶段 14 · 38  读取 JSONL 的验证关卡
