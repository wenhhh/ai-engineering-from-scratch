# 层级架构及其故障模式 (Arquitectura jerárquica y su modo de fracaso)

> 层级结构 (hierárquico) 就是嵌套的监督者:管理智能体下设子管理者,再下设工作者──crewAI `Process.hierarchical`Es una versión de la Biblia.`manager_llm`动态委派任务并验证输出──Langgraph 对应形式为 `create_supervisor(create_supervisor(...))`Cuando las tareas realmente presentan la estructura de la organización, este modelo es natural. Pero también es más fácil caer en el ciclo de gestión: administrar errores de distribución de los cuerpos inteligentes, errores de producción o no alcanzar un consenso.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 05 监督者模式（Supervisor Pattern）
**Time:** ~60 分钟

## 问题(Problema)

Comprender el patrón de supervisor, la naturaleza se pregunta: ¿Si el trabajador en sí mismo es también supervisor?

El problema es que el administrador de LLM no es igual al administrador humano. El humano sabe lo que hay en su subyacente.

## 概念(Concepto)

### 结构(La forma)

```
                 管理者
                 ┌─────┐
                 └──┬──┘
           ┌────────┴────────┐
           ▼                 ▼
       子管理者 A        子管理者 B
       ┌─────┐           ┌─────┐
       └──┬──┘           └──┬──┘
         ┌┴──┬──┐          ┌┴──┐
         ▼   ▼  ▼          ▼   ▼
       W1  W2  W3         W4  W5
```

Cada uno de los nodos internos es responsable de la planificación, la comisión y la integración, sólo los nodos internos son responsables de la ejecución de la tarea.

### 适用优势(Donde brilla)

- **明确的组织映射。**Si las tareas reales se dividen por departamento, los documentos de evaluación de la ley, los documentos de evaluación de la ley, los documentos de evaluación de la ley, los documentos de evaluación de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, los informes de la ley, etc., los niveles de relaciones son evidentes.
- **局部汇总（Local summarization）。**Cada hijo administrador primero integra el equipo de producción, luego entrega a los administradores de primer nivel.

### 失效之处 (donde se rompe)

2026 年复盘反复发现三种故障模式:

1. **任务分配错误（Task assignment error）。**管理者读目标时臆造分解方案,把任务交给错误子管理者──子管理者忠实执行收到的任务,错误直到顶层综合才显现,已经离人类原本可发现错误的位置远一层──
2. **输出误解（Output misinterpretation）。**子管理者返回无法验证断言 X,顶层概括为断言 X未获确认──含义在每层漂移──
3. **共识循环（Consensus loops）。**两个子管理员意见不一;顶层要求协调;它们重新向下委派;工作者重跑;子管理员回归有稍有不同的答案;如此循环──CrewAI的 `Process.hierarchical`Usando el número de pasos para limitar la protección, pero el límite en sí mismo se convirtió en un superparámetro.

### La cuestión decisiva)

¿Es el nivel de tarea realmente tiene un equipo independiente, también un proceso de línea en el árbol? Si es el último, con la línea; si es el primero, con el nivel, pero debe tener un reglamento de coordinación claro para el presupuesto pre-reserva.

### 角色框架实现 (implementación del marco de trabajo)

El equipo de la tripulación`Process.hierarchical`En especial, el equipo de directivos de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de las organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones de organizaciones

- 接收顶层任务,
- Dando las tareas al equipo,
- 评估团队输出,
- Decidir aceptar o reincorporar.

文档:https://docs.crewai.com/en/introduction（在核心概念Conceptos básicos 下查找 层级流程 Hierarquical Process)

### 图框架实现 (implementación del marco gráfico)

LangGraph utiliza un conjunto de`create_supervisor`调用──内层监督人拥有自己的图,外层把内层图视为不透明节点──调试时比CrewAI更清晰,因为可以分别单步检查每张图;但更难表达树结构的动态重塑──

 referencia:https://reference.langchain.com/python/langgraph-supervisor。

```figure
swarm-hierarchy-token
```

## 动手实现(Construirlo)

`code/main.py`运行一个3层结构:

- 顶层管理员:把任务拆为工程和法务分支,
- 工程子管理者: separar para 前端和后端工作者,
- El gobierno de la República de China

演示对比正常路径 (conformidad entre las partes)**扰动路径（Perturbed path）**La situación de la empresa se ha vuelto más difícil en el momento de la creación de un nuevo sistema de gestión de la empresa.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出并排展示 两条路中提出什么要求与交付什么──

## 实际应用(Use It)

`outputs/skill-hierarchy-fitness.md` evaluación de las tareas determinadas debe utilizarse a nivel de nivel 串行还是平监督者──输入: descripción de tareas、 organización estructura、 coordinación presupuesto──输出:模式建议及需要防范的具体故障模式──输入:

## 交付成果(Envío)

交付层级模式时:

- **树深度上限设为 2。**Tres niveles permiten que la mayoría de los errores se separan del alcance de observación.
- **明确协调预算。**El administrador de la configuración de nivel superior debe tomar una decisión final antes del número máximo de rotas, normalmente de 2 ⋅
- **每次综合保留来源（Provenance）。**El resumen de cada nodo debe citarse para generar su salida de punto de salida.
- **分解漂移告警。**Cada paso de registro administrador descompone resultados, comparar con la consulta de usuario.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`¿Por qué no se ha hecho un esfuerzo para que los usuarios puedan acceder a la red de datos de los administradores de varias campañas de comunicación, en comparación con los caminos normales y perturbadores?
2. 增加第三层(顶层 → 子层 → 子子层 → 工作者) ―― medida de profundidad aumenta, perturbación de los caminos de autocorrección con la frecuencia de ocurrencia de la total desviación。
3. En cada hijo administrador se realiza un problema de usuario original. ¿Cómo debe reaccionar el administrador cuando el problema de usuario es diferente al problema de un administrador?
4. 阅读 de la tripulación `Process.hierarchical`文档, pointing a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a
5. Comparar los modelos de nivel de LangGraph  supervisor y CrewAI  ¿Qué tipo de ciclo de coordinación de inspección puede ser más bajo en costo?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 层级结构（Hierarchical） | “组织结构图模式” | 监督者之上还有监督者，只有叶节点执行工作。 |
| 管理者 LLM（Manager LLM） | “老板” | 在内部节点负责分解、分配和验证的 LLM。 |
| 分解漂移（Decomposition drift） | “老板偏离了主题” | 顶层管理者的拆分不再覆盖原始问题。 |
| 协调循环（Reconciliation loop） | “无休止开会” | 子管理者有分歧，顶层重新委派，工作者重跑，循环到预算耗尽。 |
| 深度 2 上限（Depth-2 ceiling） | “别超过 2 层” | 经验防护机制：3 层及以上会摧毁可观测性。 |
| 金丝雀问题（Canary question） | “每层都有真实基准” | 始终原样接收原始查询、用于检测漂移的工作者。 |
| 来源链（Provenance chain） | “谁说了什么” | 从每次综合追溯到生成它的叶节点输出。 |

## 延伸阅读(Lea más)

- [CrewAI 简介：Process.hierarchical（CrewAI introduction）](https://docs.crewai.com/en/introduction)El modelo de nivel de enseñanza del M.L.M.
- [LangGraph 监督者参考（LangGraph supervisor reference）](https://reference.langchain.com/python/langgraph-supervisor)Por el camino .`create_supervisor`嵌套监督者
- [Anthropic 工程：Research 系统（Research system）](https://www.anthropic.com/engineering/multi-agent-research-system)Modelo antropico por qué tiene intención de elegir 平监督者而非层级模式
- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)MAST 分类法; coord故障章节记录了分解漂移
