# Modelo de trabajo de la Antropía:简单优于复杂(Métodos de flujo de trabajo de la Antropía: Simple Over Complex)

> Schluntz y Zhang (Antropic,2024 12 月) distinguen el flujo de trabajo (Workflow, predefined pathway) con el cuerpo inteligente (Agent,动态工具使用) 五种工作流模式覆盖大多数情况──Desde la API 调用直接开始,只有无法预测的步骤时才添加智能体──

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicado en el libro de Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de la revista Antropic de las noticias.
- Explicar la diferencia entre el cuerpo inteligente y el flujo de trabajo, así como sus costes de construcción.
- Identificación de los procesos de trabajo y de la contraste.
- Utiliza el LLM scripted, en el estándar de la realización de todos los cinco modos.

## 问题(El problema)

Algunos problemas sólo requieren una sola función de modificación, el equipo elige un marco multi-inteligente. El precio existe: el marco aumenta la escala, oscurece la sugerencia, oculta el flujo de control, y introduce una complejidad prematura.

## 概念(El concepto)

### 工作流与智能体(flujos de trabajo contra agentes)

- **工作流（Workflow）。**通过预定义代码路径编排 LLM与工具──工程师掌握图──
- **智能体（Agent）。**LLM 动态指挥自己的工具,自自决定步骤――模型掌握图――

 Cada uno tiene un escenario adecuado                                                                                                                                                                                                                                                         

### 增强型 LLM (la LLM aumentada)

La base de los cinco modos es: una LLM 接入三项能力,搜索(检索)、工具(行动)、记忆(持久化)。 cualquier API 调用都可以使用它们──

### 五种模式 (Los cinco patrones)

1. **提示词链（Prompt chaining）。**调用 1 的输出是调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入. 调用 2 的输入.

2. **路由（Routing）。**选择调调用哪个下游 LLM或工具── se aplica a diferentes categorías de entradas y necesidades de tratamiento, como una línea de apoyo, reembolso, carencia, venta─

3. **并行化（Parallelization）。**Y发运行 N 次 LLM 调用,再聚合结果──两种形态:分块,不同片段) 和投票(Voting,同一提示词运行 N 次,再按多数或综合结果汇总)

4. **编排器-执行器（Orchestrator-workers）。**编排器 LLM 动态决定运行哪些执行器,执行器也是 LLM,再综合其输出―― similar a un ciclo de cuerpos inteligentes, pero el编排器 no será un ciclo ilimitado―

5. **评估器-优化器（Evaluator-optimizer）。**Una LLM  propone una respuesta, otra LLM  evalúa la misma.

### 工作流何时优于智能体(Donde los flujos de trabajo vencen a los agentes)

- **可预测任务（Predictable tasks）。**Si puede listar pasos, debería listarse.
- **成本受限任务（Cost-bound tasks）。**工作流的步数有界, el cuerpo inteligente puede perder control del crecimiento.
- **合规受限任务（Compliance-bound tasks）。**El auditor quiere leer directamente el cuadro, en lugar de deducirlo por su trayectoria.

### 智能体何时优于工作流(Donde los agentes superan los flujos de trabajo)

- **开放式研究（Open-ended research）。**El siguiente paso depende del contenido del siguiente paso.
- **长度可变任务（Variable-length tasks）。**工作可能持续几分钟到几小时,步数未知──
- **新领域（Novel domains）。**Aún no está claro si es cierto que el trabajo se desarrolla, primero explora, después se consolida.

### 配套的上下文工程(El compañero de ingeniería de contexto)

Faciente a la IA 智能体的有效上下文工程(Ingeniería de contexto eficaz para los agentes de IA,Antropic,2025) se va a formar en el ámbito de la formalización de las disciplinas vecinas:200k 窗口是预算,不是容器──需要决定放入什么、何时压缩、何时允许上下文增长──阶段 14 的上下文压缩课详细讨论此事,即本课程重新编号前阶段 14 的第 06 课程──

```figure
workflow-chain
```

## 动手实现(Construirlo)

`code/main.py`Uso `ScriptedLLM`实现全部五种工作流模式:

- `prompt_chain(input, steps)`Por lo tanto, no hay nada que hacer.
- `route(input, classifier, handlers)`:分类 + 分派。
- `parallel_vote(prompt, n, aggregator)`:运行 N 次并聚聚¬¬¬¬¬¬¬¬¬¬¬
- `orchestrator_workers(task, workers)`:编排器选择执行器。
- `evaluator_optimizer(task, proposer, evaluator, max_iter)`El ciclo hasta el paso.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

Cada modelo imprime su propio trayectorio. Cada modelo tiene unos 10 a 15 líneas de código, mientras que el coste del marco es de miles de líneas.

## 实际应用(Use It)

- La mayoría de las tareas utilizan directamente la API 调用.
- 只有模式确实需要持久状态(LangGraph) 、参与者模型并发(AutoGen v0.4) o角色模板(CrewAI) 时,才使用框架──
- Espero volver a usar el marco ejecutivo de Claude Code (Arness) sin volver a construir por sí mismo, elige Claude Agent SDK。

## 交付成果(Envío)

`outputs/skill-workflow-picker.md`Según la descripción de tareas, seleccionar el modelo adecuado, incluir la base de la decisión, así como el camino para la reconstrucción de un cuerpo inteligente en el tiempo de insuficiencia de flujo de trabajo.

## 练习(Ejercicios)

1. ¿Dónde debe establecerse el valor en el escenario de apoyo?
2. Por lo tanto ,`parallel_vote`¿Cómo se agrupa la falta de parte de voto?
3. ¿ Qué ?`evaluator_optimizer`改为多臂老虎机: 跨代保留前 2 输出, evitar que los buenos resultados de la última temporada sean cubiertos por los malos resultados de la última temporada.
4. 组合提示词链与路由:路由器从三条链中选择一条──与单个大提示词方案比较词元成本──
5.  Seleccionar una de tus funciones de producción, dibujar un trabajo fluido y hacer un cálculo. ¿Es realmente mejor usar un cuerpo inteligente?

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作流（Workflow） | “预定义流程” | 工程师掌控的 LLM 与工具调用图 |
| 智能体（Agent） | “自主 AI” | 模型掌控图，动态指挥工具 |
| 增强型 LLM（Augmented LLM） | “带工具的 LLM” | LLM + 搜索 + 工具 + 记忆，是基本单元 |
| 提示词链（Prompt chaining） | “顺序调用” | 调用 N 的输出是调用 N+1 的输入 |
| 路由（Routing） | “分类器分派” | 选择由哪条链或哪个模型处理输入 |
| 并行化（Parallelization） | “扇出” | N 次并发调用，通过分块或投票聚合 |
| 编排器-执行器（Orchestrator-workers） | “分派智能体” | 编排器 LLM 动态选择专门 LLM |
| 评估器-优化器（Evaluator-optimizer） | “提议者 + 裁判” | 迭代直到评估器通过，是 Self-Refine 的推广 |

## 延伸阅读(Lea más)

- [Anthropic，构建有效智能体（Building Effective Agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents): 5 tipos de trabajo
- [Anthropic，面向 AI 智能体的有效上下文工程（Effective context engineering for AI agents）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)El curso de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de los estudiantes.
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)El costo de la ayuda es de aproximadamente un millón de euros.
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/)El modelo de producción de productos
