# 将智能体指令变成可执行约束(Instrucciones de los agentes como restricciones ejecutables)

> Sólo con la expresión escrita de la expectativa, la instrucción es sólo la voluntad; escrito en un conjunto de verificables, la instrucción para convertirse en prueba.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台）
**Time:** 约 50 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分路由文字与操作规则──
- Para que el sistema pueda ser controlado, se debe establecer un límite de control de la información y de la información.
- 实现规则检查器, según las normas集为运行评分──
- Para que el conjunto de reglas sea más fácil de comparar, permita que el examen pueda ver los cambios.

## 问题(El problema)

 típico `AGENTS.md`Como ingresar a un trabajo, requerir un trabajo inteligente 小心 充分测试 不确定就问──三天后, modificar el trabajo inteligente no hizo ningún examen, escribir en un registro prohibido, ni siquiera hizo preguntas, porque no sabía dónde estaba la frontera──

Las instrucciones concretas son operables, pero sólo deseadas y sin poder.

## 概念(El concepto)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `docs/agent-rules.md`, con el código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de de de de código de código de de de de código de código de de de de de código de de de de de de de de de de de código de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de.

```mermaid
flowchart LR
  Router[AGENTS.md] --> Rules[docs/agent-rules.md]
  Rules --> Checker[rule_checker.py]
  Checker --> Report[rule_report.json]
  Report --> Reviewer[审查者]
```

### 覆盖多数规则的五类 (cinco categorías que cubren la mayoría de las reglas)

| 类别 | 规则回答的问题 | 示例 |
|----------|---------------------------|---------|
| 启动（Startup） | 工作开始前必须满足什么？ | “状态文件存在且未过期” |
| 禁止（Forbidden） | 什么绝不能发生？ | “不要修改 `scripts/release.sh`” |
| 完成定义（Definition of done） | 什么证明任务完成？ | “pytest 以 0 退出且验收项通过” |
| 不确定性（Uncertainty） | 智能体不确定时怎么办？ | “创建问题笔记，而非猜测” |
| 审批（Approval） | 什么需要人工批准？ | “任何新依赖、任何生产写入” |

∞ no puede ser incluido en una de estas cinco clases de reglas, normalmente debe ser dividido en dos artículos.

### 规则机器可读(Las reglas son legibles por máquina)

Cada regla tiene un pequeño signo.`check`字段,后者指向 `rule_checker.py`La función media. La regla de aumento significa aumentar la inspección, el inspector con el trabajo.

### 规则便于差异比较(Las reglas son diferentes)

规则存储在单个标记文件中,每条一个标题――重命名在差异中可见,新规则放在所属类别顶部――过时规则应删除,而不是注释掉,因为工作台是事实来源,不是记录团队上季度想法的聊天日志――

### 规则与框架护(Reglas frente a barandillas marco)

框架护, como OpenAI Agents SDK 护、LangGraph 中断, en funcionamiento en el nivel de las reglas de ejecución.

### 渐进披露:地图,不是百科全书(Divulgación progresiva: un mapa, no una enciclopedia)

`AGENTS.md`No se ha crecido, ya que cada accidente aumenta las reglas, pero no hay reglas de eliminación accidental. Un año después, el archivo alcanza dos mil líneas, el cuerpo inteligente termina de leer la primera pantalla, se consume todo el presupuesto, sólo se realiza una pequeña parte de la operación.

 solucion no es sólo una reducción de los documentos, sino un proceso de lectura de cada sesión, sólo contiene un punto de referencia.

```
AGENTS.md                  # 路由入口，少于 50 行：仓库是什么、去哪里看、五条硬规则
docs/
  agent-rules.md           # 完整规则集（本课）
  architecture.md          # 任务涉及模块边界时加载
  testing.md               # 任务编写或运行测试时加载
  deploy.md                # 仅发布工作加载，受审批规则限制
feature_list.json          # 待办清单（阶段 14 · 36）
```

| 层级 | 所在位置 | 何时读取 | 大小预算 |
|------|----------|-----------|-------------|
| 路由器（Router） | `AGENTS.md` | 每个会话，始终 | 约 50 行以内 |
| 规则（Rules） | `docs/agent-rules.md` | 每个会话启动时 | 每类一屏 |
| 主题文档（Topic docs） | `docs/<topic>.md` | 仅任务涉及该主题时 | 按需深入 |

两种测试确保分层名副其实――可达性测试: el cuerpo inteligente debe saltar al máximo dos veces desde el router hasta alcanzar cualquier regla, por lo que el router debe vincularse por ruta a cada documento de tema, y no con una descripción en letra――novelty test: el router debe ser lo suficientemente corto, para que el revisor revise cada PR; es la única manera de evitar que se quede en silencio.

```figure
wb-rule-checkoff
```

## 动手实现(Construirlo)

`code/main.py`提供:

- La norma se carga para la clase de datos.`agent-rules.md`解析器。
- `rule_checker.py`式检查函数, cada uno `check`引用对应一个.
- Por consiguiente, violar las dos reglas de la demostración de la operación, así como una ronda de inspección para capturarlas.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:解析后的规则集、运行追踪、逐规则通过或失败,以及保存在脚本旁的 `rule_report.json`¿Qué es eso?

## 真实生产模式 (modelos de producción en la naturaleza)

Tres modos de decidir las reglas de la colectividad pueden mantener una temporada, también una semana de corrupción.

**编写时标注严重性。**Cada regla lleva`severity`¿Qué es esto ?`block`¿Qué es esto?`warn`O `info` Inspector report3者,运行时仅在 `block`时拒绝──多数团队早期夸大严重性,截止日期压力下又静默削弱;编写时标注迫使事先校准──配合验证门禁(第14 阶段 · 38),对任何 `block`规则的覆盖都签名写入 `overrides.jsonl`审计日志。

**以规则过期强制审查。**Cada regla lleva`expires_at`日期,默认编写后 90 天──未过期规则连续 60 天零违规时,检查器发出警告; 下季度审查要说明保留理由,要降为`info`, o eliminar;;Data de revisión del código de IA de Cloudflare Productos de la nube (en inglés) DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA 

**Markdown 为源，JSON 为缓存。** `agent-rules.md`es la redacción de documentos;`agent-rules.lock.json`Es un sistema de control de datos que se utiliza para realizar un proceso de control de datos.`package.json`- ¿ Qué ?`package-lock.json`¿Qué es esto?`Cargo.toml`- ¿ Qué ?`Cargo.lock`Lo mismo.

## 实际应用(Use It)

Productos:

- Claude Code、Codex、Cursor en el inicio de una conversación, lectura de la regla, rechazo de la acción en el citado de la regla, reutilización del inspector en el CI, para capturar la silenciosa desplazamiento,
- OpenAI Agents SDK 护将相同检查注册为输入和输出护──Markdown 提供文档层的支能力,SDK 提供运行时层的支能力(Parefaces de escritorio)。
- LangGraph 中断在执行中的节点违反规则时触发──中断处理器读取规则、询问人类,再恢复──

规则集可移植在三者之间, porque es sólo un marcado加函数名──

## 交付成果(Envío)

`outputs/skill-rule-set-builder.md`Entrevista a los responsables del proyecto, clasificará las instrucciones existentes en el manual de publicación en cinco categorías.`agent-rules.md`Y el inspector

## 练习(Ejercicios)

1. 产品确实需要增加第六类,论证为什么不能归纳五类之一──
2. 扩展检查器, hacer que las reglas puedan llevarse gravedad`block`¿Qué es esto?`warn`¿Qué es esto?`info`), informe de acuerdo con el informe general.
3. Cuando el inspector se conecta a CI: el último sistema inteligente funciona en violación de las reglas de gravedad de bloqueo, hace que la construcción fracase.
4. Cada regla aumenta 过期 字段──90 天没有检查失败后, las reglas entran en revisión──
5. 找一份真实   encontrar una verdadera`AGENTS.md`¿Cuánto se puede manejar, cuánto sólo se puede desear?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 操作规则（Operational rule） | “真实指令” | 工作台运行时可检查的规则 |
| 愿望规则（Aspirational rule） | “小心” | 没有检查的规则，应删除或升级 |
| 完成定义（Definition of done） | “验收” | 有文件依据、客观的任务完成证明 |
| 阻断级别（Block severity） | “硬规则” | 违规时停止运行，只有运维人员才能批准例外放行 |
| 规则过期（Rule expiry） | “清扫过时规则” | N 天无失败的规则进入退役评审 |

## 延伸阅读(Lea más)

- [OpenAI Agents SDK 护栏（Guardrails）](https://openai.github.io/openai-agents-python/guardrails/)
- [LangGraph 中断（Interrupts）](https://langchain-ai.github.io/langgraph/how-tos/human_in_the_loop/breakpoints/)
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)
- [Rick Hightower，Agent RuleZ：确定性策略引擎（A Deterministic Policy Engine）](https://medium.com/@richardhightower/agent-rulez-a-deterministic-policy-engine-for-ai-coding-agents-9489e0561edf): producción en bloque/alerta/información  gravedad
- [Cloudflare《大规模编排 AI 代码审查》（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/)- 133.000 revisiones, reglas y prácticas
- [microservices.io《GenAI 开发平台，第 1 部分：护栏》（GenAI development platform — part 1: guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html)• las normas y la defensa de la CI
- [类型检查的合规：确定性护栏（Type-Checked Compliance: Deterministic Guardrails，arXiv 2604.01483）](https://arxiv.org/pdf/2604.01483)El punto 4 es el límite superior del examen.
- [logi-cmd/agent-guardrails](https://github.com/logi-cmd/agent-guardrails)• Conclusión: Implementar, incluido el alcance, los cambios de pruebas, la incumplimiento del presupuesto.
- Sección 14 阶段 · 32: 本规则集嵌入的最小工作台
- Sección 14 · 38: Reglas de consumo
- Sección 14 阶段 · 39: Por las reglas seguidas de la evaluación de la revisión inteligentes
