# 监督者 / 编排者-工作者模式(Supervisor / Orquesta-Trabajador Pattern)

> Un equipo líder de inteligencia responsable de planificar y comisar, especialistas en la ejecución de un trabajo en el que se ejecuta el informe. Este es el modelo detrás de la investigación antropológica. Este es el modelo de evaluación interna de un estudio interno que aumenta el 90,2% en comparación con el único equipo inteligente.

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(Problema)

El estudio es un típico objetivo del fracaso del sistema de un solo cuerpo inteligente. ¿Qué ha cambiado el sistema de un solo cuerpo inteligente de 2023 a 2026?

监督者模式解决这个点:领队智能体规划搜索,把每个子问题委派给工作者,最后综合结果―― cada trabajador obtiene su propia ventana de 200k 词元 para un problema estrecho――领队从未看原始论文,只看工作者摘要――

En el informe de investigación de la Clasificación de Productos Antropicos, el informe de los sistemas de investigación, en el estudio interno evaluado en comparación con el único Opus 4, aumentó un 90,2%.

## 概念(Concepto)

### 模式(El patrón)

```
                 ┌──────────────┐
                 │   主智能体   │  规划、分解、
                 │  (Opus 4)    │  综合
                 └──┬────┬───┬──┘
                    │    │   │
            ┌───────┘    │   └───────┐
            ▼            ▼           ▼
      ┌─────────┐  ┌─────────┐  ┌─────────┐
      │ 工作者1 │  │ 工作者2 │  │ 工作者3 │
      │(Sonnet) │  │(Sonnet) │  │(Sonnet) │
      └─────────┘  └─────────┘  └─────────┘
         全新         全新         全新
         上下文       上下文       上下文
```

领队从不读原材料――直到领队综合时,工作者也看不到彼此工作―― cada arrow头都是携带有限范围的交付物品的交交接(Handoff)――

### ¿Por qué funciona? ¿Por qué gana?

Tres mecanismos:

1. **每个子智能体拥有全新上下文（Fresh context）。**EstudiFIPA-ACL 传承工作者不携带领队规划时消耗的40k 词元, sino que para un problema obtuvo 200k 窗口──
2. **通过提示词专门化。**领队提示词是分解与综合,不是研究──每个工作者提示词范围狭窄:找出 X 的变化──聚焦提示词产生聚焦输出──
3. **并行性（Parallelism）。**工作者并发运行──墙钟时间(Muro de tiempo) 大致为`max(worker_times) + plan + synthesis`, y no `sum(worker_times)`¿Qué es eso?

### 工程经验(Lecciones de ingeniería,Antropic 2025)

Anthropic 文章 listó varias experiencias de producción todavía aplicables hasta 2026:

- **按查询复杂度调整投入（Scale effort）。**简单查询:一个智能体,3-10次工具调用──复杂查询:10 个以上智能体──必须由领队估计,而不是调用者──
- **先广后窄。**Antes de desglosarse en problemas generales, si la respuesta necesita profundidad, volver a crear más trabajadores para cada problema.
- **彩虹部署（Rainbow deployments）。**智能体长时间运行且有状态, tradicional蓝绿部署不适用──Antropic 使用彩虹部署: la vieja versión gradualmente completa el trabajo de almacenamiento, mientras que la nueva versión se introduce gradualmente──
- **词元使用量占主导。**El número de equipos inteligentes en un solo equipo inteligente es de 15 veces mayor que el número de equipos inteligentes en un solo equipo inteligente.

### 图原生的转向 (El giro gráfico-nativo)

LangGraph inicialmente proporcionado `langgraph-supervisor`库及 funciones auxiliares de alto nivel `create_supervisor`∼2025 años, LongChain 改为推直接通过工具调用实现监督者模式,因为工具调用能更好地控制*监督者看什么*,即上下文工程 (context engineering) ∼库仍然可用,但文档现在推工具调用形式──

### El fallo de los modos)

- **领队为计划产生幻觉。**Si los problemas generales no resuelven el problema real, los trabajadores hacen un estudio preciso en relación con los objetivos equivocados.
- **工作者过度探索。** no hay límites claros de alcance, los trabajadores se desvían de la distribución de los problemas, contaminación 
- **综合冲突（Synthesis conflicts）。**两个工作者回归矛盾事实──领队必须重新询问(增加一轮),或明确指出分歧──静默选择一方是最糟糕的失败:用户根本不知道曾有分歧──

### 何时不适合监督者 (cuando el supervisor está equivocado)

- **串行任务。**Si el segundo paso realmente necesita el primer paso de salida, no traerá beneficios.
- **简单查询。**单智能体处理更快、更便宜──创建工作者前,让领队先检查投入规模──
- **严格确定性。**监督者采用 LLM 选择式委派派──审计/重放比适应性更重要时,静态图更合适──

```figure
supervisor-hierarchy
```

## 动手实现(Construirlo)

`code/main.py`Uso `threading`实现管理三个并行工作者的监督者──领队把查询拆成子问题,工作者分别并发处理,再由领队综合──不使用真实LLM,工作者以脚本模拟获取资料并生成摘要──

关键结构:

- `Lead.plan(query)`Se dividirá la consulta en tres preguntas.
- `Worker.run(sub_q)`返回模拟摘要(生产中可替换为任意工具使用智能体) ⋅
- `Lead.run(query)`En línea en el proceso de arranque de trabajadores, espera el final del proceso, reintegrar los resultados.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出展示计划、含起止时间的并行工作者轨迹,以及最终综合结果── puedes ver el resultado del tiempo de trabajo: tres horas de trabajo de 0.3 segundos de duración.

## 实际应用(Use It)

`outputs/skill-supervisor-designer.md`接收用户查询,生成监督者模式设计:领队系统提示词、工作者角色、子问题分解规则、综合模板──构建新的研究型智能体系统前使用它──

## 交付成果(Envío)

部署监督者模式前的检查清单:

- **模型搭配（Model pairing）。**领队使用推理级模型(Opus 级,,,`o3`级), trabajadores utilizan más rápido, más barato modelo`o4-mini`)。
- **工作者超时。**超过 el tiempo de funcionamiento el número de trabajadores 2 veces mayor se termina; el rango de trabajo se reduce, o se continúa.
- **每个工作者的词元上限。**硬限制 (por ejemplo, 10 veces de la previsión de ingresos generales) puede evitar que los trabajadores pierdan el presupuesto.
- **可观测性（Observability）。** tracking team plan 、 cada trabajador de herramientas de la consulta y proceso integral, que es la base de la consulta posterior ⋅
- **彩虹发布（Rainbow rollout）。**长时间运行的有状态智能体需要逐步版本切换,而不是热替换──

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, reorganizar el equipo de liderazgo para crear 5 trabajadores en lugar de 3 trabajadores, observar el tiempo de la hora.
2. 实现工作者超时:终止超过0.5秒工作者,让领队综合剩余结果――需要如何可观测性才能知道某工作者被终止? ¿Cómo puede un trabajador ser terminado en un momento dado?
3. Para aumentar el conflicto en la formación de la formación: si dos trabajadores regresan a la respuesta contradictoria, la formación de la formación señala la diferencia en lugar de elegir a una parte.
4. 阅读人类研究 系统工程文章,列出这个简化演示要投入生产需要采用的三项实践──
5. Comparación con la versión anterior de LangGraph `create_supervisor`¿Qué es lo que ve el supervisor? ¿Por qué el Antropic 明确 sólo se dirige a un paso integral transmisión de la respuesta, y no a un trabajador original?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 监督者（Supervisor） | “领队智能体” | 负责规划、委派和综合的编排智能体，不亲自执行工作。 |
| 工作者（Worker） | “子智能体” | 由监督者调用、范围狭窄并拥有独立上下文窗口的聚焦智能体。 |
| 编排者-工作者（Orchestrator-worker） | “监督者模式” | 同一事物的不同名称，2026 年文献中两者都有使用。 |
| 全新上下文（Fresh context） | “干净窗口” | 工作者上下文从自身系统提示词和分配的问题开始，不含领队历史。 |
| 彩虹部署（Rainbow deployment） | “渐进发布” | 长时间运行的有状态智能体需要按版本排空存量再替换，而非蓝绿部署。 |
| 词元主导（Token dominance） | “上下文是变量” | 据 Anthropic，研究评估 80% 的方差来自总词元用量，而非模型选择。 |
| 调整投入（Scale effort） | “智能体数量匹配复杂度” | 领队估计查询难度，据此创建 1 个或 10 个以上工作者。 |
| 综合冲突（Synthesis conflict） | “工作者意见不一” | 两个工作者返回矛盾事实；领队必须呈现分歧，而非静默选一方。 |

## 延伸阅读(Lea más)

- [Anthropic 工程：我们如何构建多智能体研究系统（How we built our multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system): supervisor模式的生产参考
- [LangGraph 工作流与智能体（LangGraph workflows and agents）](https://docs.langchain.com/oss/python/langgraph/workflows-agents):现推工具调用式监督者: ahora se está haciendo un trabajo
- [LangGraph 监督者参考（LangGraph supervisor reference）](https://reference.langchain.com/python/langgraph-supervisor): Vieja biblioteca de ayuda, todavía en uso en producción en 2026
- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents: Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents): basado en el contacto de supervisor
