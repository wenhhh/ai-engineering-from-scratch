# 范围契约与任务边界(Contractos de alcance y límites de tareas)

> El modelo no sabe dónde termina el trabajo. El alcance de la pauta es el documento de cada tarea que se debe realizar, que explica de dónde comienza, dónde termina y cómo se vuelve a la rotación en el transcurso del tiempo.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32（最小工作台），阶段 14 · 33（规则即约束）
**Time:** 约 50 分钟

## 学习目标 (Objetivos de aprendizaje)

- 编写为智能体在任务开始时读取、供证器在任务结束时读取的范围契约──
- 指定允许文件、禁止文件、验收标准、回滚计划与审批边界──
- 实现范围检查器,将差异与契约比较并标记违规──
- 让范围扩散可见,可自动检查,可供审查, y también puede ser revisado.

## 问题(El problema)

智能体的工作范围会蔓延──任务是修复登录错误, las diferencias se refieren a los procesos de registro, los programas de correo auxiliar, los datos de base de datos, las bases de datos, las instrucciones y la publicación de guiones── cada cambio en ese momento parecía tener razones razonables, pero en conjunto, ya no fue el cambio que se revisó inicialmente──

范围蔓延 es el modelo de fracaso más insuficiente en la vigilancia del trabajo de los inteligentes, ya que los inteligentes bien intentan explicar cada paso.

## 概念(El concepto)

```mermaid
flowchart LR
  Task[任务] --> Contract[scope_contract.json]
  Contract --> Agent[智能体循环]
  Agent --> Diff[最终差异]
  Diff --> Checker[scope_checker.py]
  Contract --> Checker
  Checker --> Verdict{范围内?}
  Verdict -- 是 --> Verify[验证关卡]
  Verdict -- 否 --> Block[阻止并提出待解问题]
```

### 范围契约包含什么(Qué va en un contrato de alcance)

| 字段 | 用途 |
|-------|---------|
| `task_id` | 关联看板上的任务 |
| `goal` | 审查者能够验证的一句话目标 |
| `allowed_files` | 智能体可以写入的通配模式（Globs） |
| `forbidden_files` | 智能体即使无意也不得触碰的通配模式 |
| `acceptance_criteria` | 证明完成的测试命令或断言 |
| `rollback_plan` | 需要中止时，操作者能够执行的一段回滚说明 |
| `approvals_required` | 范围外且需要人工明确批准的操作 |

缺少 `forbidden_files`El pacto es incompleto.

### Uso de la vía de transmisión, en lugar de los trayectos originales (globos, no trayectos en bruto)

实际仓库会移动文件──让契约绑定通配模式(`app/**/*.py`¿Qué es esto?`tests/test_signup*.py`), así la reestructuración entre conversaciones no hará que el acuerdo falle.

### 回滚也是范围的一部分(Rollback es parte del alcance)

 Escribir cómo volver a rodar, obligará al autor del contrato a pensar en qué problemas podría surgir.  No se puede volver a rodar un contrato que no debe ser aprobado.

### 范围检查就是差异检查(La verificación del alcance es una verificación de diferencias)

智能体产出差异──检查器读取差异、允许通配模式、禁止通配模式,以及已运行的验收命令列表── cada infracción es una detección con etiqueta, la tarjeta de verificación puede rechazar la emisión, según lo cual se puede rechazar la emisión──

### 范围的两个层级:功能清单与任务契约(Dos altitudes de alcance: la lista de características y el contrato de tareas)

范围契约约束一个任务,不约束整个项目――智能体可以完全遵守登录修复契约, pero en la siguiente ronda de decisión del proyecto también se necesita establecer págs、深色模式开关和路由器重写――契约 nunca se le pidió responder a qué trabajos pertenecen al ámbito del proyecto, sólo responder a qué documentos pertenecen al ámbito de la tarea――

El segundo nivel necesita su propio idioma original: inteligencia en el comienzo de la conversación`feature_list.json`◊ Es un proyecto que se puede leer en máquina, con un archivo en orden, que se puede hacer en un listado.`status`Por lo tanto ,`todo`de funciones, en general`id` Escribir un contrato de alcance actual, y debe comenzar una segunda función en la misma sesión. Una vez sólo hacer una función no es más un consejo que el cuerpo inteligente puede encontrar por el lado, sino un control de valor de lectura y de conexión de un disco.

```json
{
  "project": "knowledge-base",
  "active": "import-pdf",
  "features": [
    { "id": "import-pdf",   "status": "in_progress", "goal": "import a PDF into the library",        "done_when": "pytest tests/test_import.py && a sample PDF appears in the library view" },
    { "id": "full-text-search", "status": "todo",     "goal": "search document text and rank hits",   "done_when": "query returns ranked results with snippets" },
    { "id": "cite-answers", "status": "todo",         "goal": "answers carry source citations",        "done_when": "every answer renders at least one clickable citation" }
  ]
}
```

| 字段 | 用途 |
|-------|---------|
| `active` | 当前会话唯一可以处理的功能；为空时需选一个并设置 |
| `features[].id` | 范围契约的 `task_id` 指向的稳定短标识 |
| `features[].status` | `todo`、`in_progress`、`done`、`blocked`；同一时间只能有一个 `in_progress` |
| `features[].goal` | 审查者能够验证的一句话目标 |
| `features[].done_when` | 将 `in_progress` 转为 `done` 的验收条件 |

两条规则使清单承担实际约束,而非装饰―― primero,最多一个 `in_progress` Esta no variabilidad en sí misma es el inicio de la revisión  Etapa 14 · 33): Si uno de los dos, la conversación se niega a iniciar hasta que se resuelva artificialmente.`done`, dejen que la próxima reunión abra la tabla de la verdad, sin tener que reanudar lo que queda.

契约与清单按最小权限原则组合, con el siguiente en el mismo modo:`allowed_files`∞ debe estar en el ámbito de las funciones actuales, no puede excederlas.

```figure
wb-scope-bounce
```

## 动手实现(Construirlo)

`code/main.py` realización:

- `scope_contract.json`La estructura se define con un esquema de JSON.
- 差异解析器,将变更文件列表和已运行命令列表转换为 `RunSummary`¿Qué es eso?
- `scope_check`, según el acuerdo de regreso`(violations, in_scope, off_scope)`¿Qué es eso?
- 两次演示运行: una vez guardó el alcance, una vez se propagó.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:契约、两次运行、 cada una de las operaciones se determina, así como se conserva `scope_report.json`¿Qué es eso?

## 实际生产中的模式 (modelos de producción en el medio ambiente)

Un experto en la adopción de 规格强化(specsmaxxing) , en la adopción de 规格强化 (规格强化) 规范实践者, en la adopción de 规范实践者, en el estudio de 规范实践者, en el estudio de 规范实践者, en el estudio de 规范实践者, en el estudio de 规范实践者, en el estudio de 规范实践者, en el estudio de 规范实践者, en el estudio de 规范实践者, en el estudio de 规范实践者, en el estudio de 规范实践者, en el estudio de 规范实践者, en el estudio de 规范实践者, en el estudio de 规范实践者, en el estudio de 规范实践者, en el estudio de 规范实践者, en el informe de 规范实践者, en el informe de  规范 规范                                                                                                                               

**违规预算（Violation Budgets），而非非黑即白的失败。** `agent-guardrails`Es el código Claude, el cursor, el windsurf, el código, el código de acceso a través de MCP, para cada tarea.`violationBudget`El presupuesto de la Unión Europea es un ejemplo de la situación actual en el país.`violationSeverity: "error" | "warning"`El uso de un presupuesto razonable determina si el equipo puede continuar utilizando el cambio de entrega de la tarjeta o finalmente la deshabilitar por su insoportabilidad.

**按路径类别设置不对称严重度（Severity Asymmetry）。**¿ Qué ?`docs/**`de la gama de escritos normalmente se`warn`• para`scripts/**`¿Qué es esto?`migrations/**`¿Qué es esto?`config/prod/**`De la extensión de la escritura siempre para`block`◊ Este no se debe escribir en el contrato, no en el tiempo de ejecución, ya que cambia según el proyecto, también con la tarea.

**文件预算之外，还要有时间与网络预算。** `time_budget_minutes`字段约束实际经过时间;超时后,运行时未经重新批准就拒绝继续── en contra del nombre del propietario `network_egress`允许 listas, evitar que los inteligentes utilicen API externas fuera del alcance de las tareas.

**多契约合并语义（Multi-contract Merge Semantics）：最小权限。**两份范围契约同时适用时 (por ejemplo, contrato de nivel de proyecto y contrato de tarea),合并规则是:对 `allowed_files`取**交集**(dos contratos deben permitir este camino),`forbidden_files`取**并集**(qualquier一份都可禁止),`time_budget_minutes`取最严格值(mínimo valor),`approvals_required`累积── es una gran cantidad de dinero.`network_egress`Por lo tanto ,`None`Se trata de un sistema de control de las actividades.`[]`Quiero decir, todo lo rechazado.`[...]`Indicar la lista de permisos;`None`采用另一方的约束,两列表取交交交,全部拒绝仍保持全部拒绝──将这些语义写入契约的结构定义(Schema),让合并能够按照固定规则执行并接受审查──

## 实际应用(Use It)

Modelo de producción:

- **Claude Code 斜杠命令（Slash Commands）。** `/scope`命令写入契约,并将其固定为会话上下文──子智能体行动前读取契约──
- **GitHub PR。**Se puede utilizar como un archivo JSON para introducir en el PR, o como un producto de introducción de control de versión.
- **LangGraph 中断（Interrupts）。**范围违规触发中断; procesador pregunta artificial, es ampliar el alcance del acuerdo, o hacer que el cuerpo inteligente regrese a la frontera.

契约跟随任务流转――任务关闭时,契约归档至 `outputs/scope/closed/`¿Qué es eso?

## 交付成果(Envío)

`outputs/skill-scope-contract.md`Según la descripción de tareas, se generan acuerdos de alcance, así como se puede identificar un modelo de distribución de cada inspector que opera en el CI para cada diferencia de cuerpo inteligente.

## 练习(Ejercicios)

1. 添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `network_egress`字段,列出允许访问的外部主机――拒绝访问其他主机的运行――
2. 扩展检查器:对 `docs/**`采用软失败, por `scripts/**`采用硬失败──解释这种不对称的依据──
3. 让契约通过静态规则集(no hace falta LLM) desde `goal`字段推导 `allowed_files`¿Qué problemas surgirán en la primera frontera?
4. 添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `time_budget_minutes`, en realidad pasó el tiempo más allá de la salida, rechazó continuar.
5. ¿Cuál es el verdadero significado de la combinación cuando ambas se aplican simultáneamente a la misma diferencia de funcionamiento?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 范围契约（Scope Contract） | “任务简报” | 每任务 JSON，列出允许／禁止文件、验收条件与回滚方案 |
| 范围蔓延（Scope Creep） | “它还动了……” | 同一任务修改了契约范围外的文件 |
| 回滚计划（Rollback Plan） | “可以撤销” | 操作者中止工作时使用的一段操作手册 |
| 审批边界（Approval Boundary） | “需要签字同意” | 契约中明确列为需要人工批准的操作 |
| 差异检查（Diff Check） | “路径审计” | 将变更文件与契约的通配模式比较 |

## 延伸阅读(Lea más)

- [LangGraph 人工介入中断（Human-in-the-loop Interrupts）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/)
- [OpenAI Agents SDK 工具审批策略（Tool Approval Policies）](https://platform.openai.com/docs/guides/agents-sdk)
- [logi-cmd/agent-guardrails：合并关卡与范围验证（Merge Gates and Scope Validation）](https://github.com/logi-cmd/agent-guardrails)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- [Dev|Journal：通过智能体契约测试防止配置漂移（Preventing AI Agent Configuration Drift with Agent Contract Testing）](https://earezki.com/ai-news/2026-05-05-i-built-a-tiny-ci-tool-to-keep-ai-agent-configs-from-drifting-in-my-repo/) 无外部依赖的 `--strict` mode
- [智能体编程不是陷阱：生产日志（Agentic Coding Is Not a Trap）](https://dev.to/jtorchia/agentic-coding-is-not-a-trap-i-answered-the-viral-hn-post-with-my-own-production-logs-33d9) 规格强化实证: el 52% → el 21%
- [OpenCode 权限通配模式（Permission Globs）](https://opencode.ai/docs/agents/) 按权限细分范围
- [Knostic：AI 编程智能体安全：威胁模型与保护策略（AI Coding Agent Security: Threat Models and Protection Strategies）](https://www.knostic.ai/blog/ai-coding-agent-security) Incluir el alcance en el principio de la limitación mínima de derechos
- [Augment Code：AI 规格模板（AI Spec Template）](https://www.augmentcode.com/guides/ai-spec-template) 三级边界系统: tiene que/ preguntar/ prohibir
- 阶段 14 · 27                                                                                                                                                                                                                                                            
- 阶段 14 · 33  本契约按任务具体化规则集
- 阶段 14 · 38  检查器上报结果的验证关卡 检查器上报结果的验证关卡 阶段 14 · 38  检查器上报结果的验证关卡
