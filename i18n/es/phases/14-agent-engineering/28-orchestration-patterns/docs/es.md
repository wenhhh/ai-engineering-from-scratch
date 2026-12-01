# 编排模式:监督者、群体与层级式(Patanos de orquestación: Supervisor, Swarm, Hierárquico)

> En el marco del año 2026 aparecen cuatro modelos de organización: supervisor y trabajador, grupo / punto a punto, nivel de trabajo y debate. La recomendación antropológica es:

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 12（工作流模式），第 14 阶段 · 25（多智能体辩论）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 列出四种反复出现的编排模式及其各自适用条件.
- 描述 2026年 LangChain 的建议:基于工具调用监督,与监督者库的比较──
- 解释Antropic's 构建合适系统原则, así como cómo se encuentra en el contexto de la selección
-  basado en el mismo manuscrito LLM, utilizando la biblioteca de estándares para lograr cuatro modelos.

## 问题(El problema)

Los equipos no tienen todavía una necesidad clara, primero se adoptan múltiples inteligentes.

## 概念(El concepto)

### 监督者与工作者 (supervisor-trabajero)

- La LLM Central Rouway va a asignar las tareas a los expertos inteligentes.
- Decidir volver a su propio ciclo, comunicarse con los expertos o terminar.
- 专家之间不直接交流,所有路由都经过监督者──

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `create_supervisor`、Antropic 编排器与工作者、CrewAI 层级流程 (proceso jerárquico) ‖

**2026 年 LangChain 建议：**通过直接工具调用实现监督, en lugar de usar `create_supervisor` Esto ofrece un control de ingeniería más preciso, por lo que cada experto decide qué ver.

### 群体 / 点对点(Cuna / de igual a igual)

- 智能体 通过共享工具 接口直交.
- No hay un central de transporte.
- Más tarde que el supervisor, porque el número de saltos es menor.
- Más difícil de analizar, porque no hay un solo punto de control.

Sobre el marco de trabajo:LangGraph 群体拓,OpenAI Agents SDK 交接(当所有智能体都可交给其他所有智能体时)

### 层级式 (hiérarquico)

- 监督者管理子监督者, hijo监督者管理工作者。
- En LangGraph se realiza para un conjunto de diagramas, en CrewAI se realiza para un conjunto de equipos.
- Se puede extender a un gran número de cuerpos inteligentes, el costo es la complejidad de la operación.

需要它的条件:单个监督者的上下文预算不能容纳所有专家的描述──

### 辩论 (debate)

- Y行提议者,加代交叉批评 (第 25 课)
- estrictamente dicho más cerca de la prueba que de la clasificación, pero el marco de la reunión se clasificará como una opción.

### Los equipos autónomos vs flujos deterministas)

La tripulación de la IAA se separará formalmente de dos tipos de desplegamiento:

- **Flow**El desarrollo de la actividad de la empresa en el sector de la producción
- **Crew**: Basado en el trabajo de los personajes.

Este se compara con los cuatro modelos anteriores, pero se puede mapear a la siguiente manera: Flujo normalmente adopta supervisor o nivel de escala; El equipo normalmente adopta supervisor con LLM 路由器.

### Antropic 的建议(Guía de la antropología)

 El éxito en el campo de la LLM no se basa en construir los sistemas más complejos, sino en construir sistemas adaptados a sus propias necesidades

决策顺序:

1. 单个智能体 + 工作流模式 (en inglés) (en inglés)
2. 监督者与工作者: hay 24 位专家时。
3. 群体: la claridad del proceso es más importante que la demora.
4. 层级式: sólo en el superintendente cuando el presupuesto es insuficiente.
5. 辩论: Precise rate is more important than cost.

### 模式的失效点 ((donde este patrón va mal)

- **拓扑优先思维（Topology-first thinking）。** no está claro qué problemas más inteligentes resolver, primero digamos que necesitamos más inteligentes──
- **群体中的往返交接（Bouncing handoffs in swarm）。**A -> B -> A -> B。应使用跳数计计器。
- **虚假层级（Fake hierarchy）。**Sólo hay dos equipos reales, pero por el nivel empresarial se establecen tres niveles.

```figure
orchestration-pattern
```

## 动手实现(Construirlo)

`code/main.py`Basado en el LLM scripted, utiliza la biblioteca estándar para lograr los cuatro modelos:

- `Supervisor`: Central路由器。
- `Swarm`Por medio de la comunicación directa, se realiza el punto a punto de la colaboración.
- `Hierarchical`El gobierno de la República de China
- `Debate`El Consejo de Ministros de la Unión Europea ha aprobado el proyecto de ley de la Unión Europea.

Cada tipo de trabajo se realiza en el mismo modo: reembolso, carencia, venta, etc.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: cada modo de seguimiento y operación.

## 实际应用(Use It)

- **LangGraph**Para el supervisor y la clase de la
- **OpenAI Agents SDK**: se comunicará como herramienta, adoptando la estructura de supervisores.
- **CrewAI Flow**: para el proceso de determinación en la producción:
- **自定义实现（Custom）**Para el debate o para el control preciso.

## 交付成果(Envío)

`outputs/skill-orchestration-picker.md`选择一种拓并实现它──

## 练习(Ejercicios)

1. 移除路由器,将监督者与工作者转换为群体──¿Qué ocurrirá? ¿Qué mejorará?
2. ¿Puede captar A->B->A 往返? ¿Puede captar A->B->A 往返?
3. ¿Por qué hay 12 expertos en el campo de la construcción de sistemas de dos niveles de nivel.
4. En la producción, se analizan cuatro modelos de carga de trabajo. ¿Cuál de los indicadores de retraso, coste, precisión y adaptabilidad se vencerá?
5. 阅读人类构建有效智能体(Construir agentes eficaces)  ¿Se proyectará cada proceso de producción en cuatro modelos?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 监督者与工作者（Supervisor-worker） | “路由器 + 专家” | 中央 LLM 分派给专家；专家互不交流 |
| 群体（Swarm） | “点对点” | 通过共享工具直接交接，没有中央路由器 |
| 层级式（Hierarchical） | “监督者的监督者” | 为大量智能体构建嵌套子图 |
| 辩论（Debate） | “提议者 + 批评” | 并行提议者、交叉批评（第 25 课） |
| 基于工具调用的监督（Tool-call-based supervision） | “不用库的监督者” | 通过直接工具调用实现监督者，控制上下文 |
| Crew | “自主团队” | CrewAI 基于角色的协作模式 |
| Flow | “确定性工作流” | CrewAI 事件驱动的生产模式 |

## 延伸阅读(Lea más)

- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)El trabajo y el desarrollo de la tecnología
- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview)El gobierno de la República de China ha adoptado una política de control de la población de la región.
- [CrewAI 文档](https://docs.crewai.com/en/introduction):Equipamiento y flujo
- [Du 等，心智社会（Society of Minds，arXiv:2305.14325）](https://arxiv.org/abs/2305.14325):辩论模式
