# Utiliza HTN y evolucionar búsqueda para planificar (planificación con HTN y búsqueda evolutiva)

> 符号规划(Planificación simbólica)处理需要证明计划正确的场景──进化代码搜索(Búsqueda de código evolutivo)处理适应度函数可由机器检查的场景──ChatHTN(2025) y AlphaEvolve(2025) mostraron que ambos se unen a LLM 后各自能实现什么──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 02（ReWOO 与先规划后执行，ReWOO and Plan-and-Execute）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释分层任务网络(Hierárquicas redes de tareas,HTN): tareas、 métodos、算子、前置条件、效果。
- 描述 ChatHTN 的混合循环:符号搜索结合 LLM 后备分解──
- Explicar el ciclo de evolución de AlphaEvolve, y por qué debe haber un evaluador procedimental para trabajar.
- Usar la base de datos para implementar el juego HTN  planificador y juego evolucionar búsqueda.

## 问题(El problema)

ReWOO (第 02 课) 、先规划后执行 (Plan-and-Execute) y ReAct 覆盖了大多数智能体规划──它们 no son buenos en tratar dos situaciones:

1. **可证明正确的计划（Plans with provable correctness）。**调度、飞行路径规划、合规工作流等等要求计划在构建时就保证可靠性──LLM 计划即使表现流,只要偶尔虚构一个步骤就不可接受──
2. **具有机器可检查适应度函数的优化（Optimizations with a machine-checkable fitness function）。**矩阵乘法、调度启发式、编译器优化阶段等, el objetivo no es 正确计划, sino 最佳计划──

HTN 规划和 AlphaEvolve 分别解决了这两种不同的问题──都把LLM当作增强手段,而不是替代品──

## 概念(El concepto)

### 分层任务网络(Redes jerárquicas de tareas)

HTN incluye:

- **任务（Tasks）**: complejo tareas están por desglosarse, tareas originales pueden ejecutarse directamente.
- **方法（Methods）**:将复合任务分解为子任务的方式,带前置条件──
- **算子（Operators）**La acción original de las condiciones y efectos de la situación preexistente.
- **状态（State）**Un grupo de hechos.

规划就是: darse un objetivo objetivo y un estado inicial, encontrar la descomposición de los elementos compuestos por los elementos primitivos, para que se cumplan las condiciones de su prepuestación en orden.

El método de referencia del programa de formación en el campo de la educación superior es todavía probable.

### ChatHTN(Gopalakrishnan 等人,2025)

ChatHTN(arXiv:2505.11814)交替使用符号 HTN 与 LLM 查询:

1. 尝试用已有方法分解当前复合任务──
2. Si no hay métodos adecuados, consulte el LLM:`s`¿Cómo se deshacerá?`task`¿Qué es eso ?
3. La MLL se transformará en una tarea de candidato.
4. Se ha realizado una evaluación de la estructura del cálculo, rechazando la descomposición.
5. 递归处理──

El argumento central del trabajo es que cada plan generado es fiable, ya que los consejos del LLM sólo se desglosan en el sistema como candidatos, y no son directamente editados.

En línea método de aprendizaje,OpenReview `gwYEDY9j2x`,2025 años posteriores) aumentar el aprendizaje, a través de la regeneración de la LLM en la descomposición de la producción, haciendo que la frecuencia de consulta de LLM se reduzca al máximo en un 75%.

### AlphaEvolve (Novikov) y otros (2025)

AlphaEvolve(arXiv:2506.13131,DeepMind,2025 年 6 月) adopta diferentes métodos: por Gemini 2.0 Flash/Pro 集成模型编排进化代码搜索──

循环如下:

1. Desde el programa de semillas y el evaluador de la proporción de adaptación de regreso.
2. LLM 集成 planteó cambios en la forma de la formación.
3. 通过评估器运行变异版本──
4. De nuevo cambió.

resultados publicados incluyen:

- En 56 años, la primera vez que se ha mejorado la 4x4 de Strassen, se necesita 48 veces la escala de la escala.
- 通过 Borg 调度启发式回收 Google 0.7% de los recursos de cálculo.
- En una carga de trabajo de vanguardia, FlashAttention aumentará el 32%

硬约束是: la función de la adaptación debe ser verificada por un ordenador.

### 何时使用哪一种 (cuándo usar cuál)

| 问题类别 | 使用方案 | 原因 |
|---------------|-----|-----|
| 带硬约束的调度 | HTN + ChatHTN | 可证明可靠性（Provable soundness） |
| 编译器优化 | AlphaEvolve | 机器可检查的适应度 |
| 多步任务执行 | ReAct / ReWOO | LLM 在循环中，没有形式化保证 |
| 带测试的代码改进 | AlphaEvolve | 测试就是评估器 |
| 受策略约束的自动化 | HTN | 前置条件编码策略 |

### Este modelo va a salir de error (donde este patrón va mal)

- **没有算子的 HTN（HTN without operators）。**无前置条件和效果的结构定义 (Schema), la fiabilidad de la propuesta no existe.
- **没有真实评估器的 AlphaEvolve（AlphaEvolve without a real evaluator）。**问 LLM 代码是否更好不是适应度函数──评估器必须确定且快速──
- **过度工程（Over-engineering）。**La mayoría de las tareas inteligentes no necesitan dos.

```figure
htn-tree-expand
```

## 动手实现(Construirlo)

`code/main.py`实现 dos ejemplos de juguetes:

- 标准库 HTN 规划器, contenidos en los cálculos, métodos, condiciones de prepuesta, efectos, así como en los intervenciones en tareas complejas sin métodos`LLMFallback`LLM es un descomposición de escritura, por lo que el planificador puede operar fuera de línea
- Para el proceso de cálculo realizar búsquedas de la base de datos: generar expresivos, hacer que los ensayos de pruebas`|f(x) - target|`La última evaluación es la determinación.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示 HTN 规划器分解复合任务,中途使用 LLM 后备方案,以及进化循环收到目标表达式的过程──

## 实际应用(Use It)

- **HTN 规划器（HTN planners）**¿Qué es esto ?`pyhop`¿Qué es esto?`SHOP3`, o para ejecutar estrategias especiales en el ámbito de la construcción propia.
- **ChatHTN**El modelo de estudio de la LLM puede ser transferido directamente a cualquier programación de HTN.
- **AlphaEvolve**El desarrollo de la tecnología de la información en el mundo de la información es un proceso de desarrollo de la información en el mundo de la información.
- **智能体框架（Agent frameworks）**En la actualidad, no hay un marco para proporcionar un primer HTN o AlphaEvolve 支持──可将其构建为子智能体或后台工作单元──

## 交付成果(Envío)

`outputs/skill-hybrid-planner.md`El desarrollo de la formación en el campo de la educación superior puede ser HTN o evolucionada, y claramente limita el alcance de los roles de LLM.

## 练习(Ejercicios)

1. Por HTN 规划器扩展回溯: Cuando las condiciones de retraso del cálculo no funcionan, vuelva a intentar el siguiente método:
2. Por ChatHTN 添加 LLM 方法缓存:LLM 在状态模式 `P`¿ Qué es eso ?`T`时保存结果──下次调用先重新检查方法库──
3. Se desarrollará un sistema de evaluación de búsqueda cambiado a un conjunto de pruebas reales.
4. 阅读AlphaEvolve's Evaluable Design Description――Evaluable diseño de los campos de interés para usted, como SQL 查询优化、测试套件最小化、部署 YAML――
5. 组合两者: utilizar HTN para desglosar tareas complejas en subtareas, volver a utilizar el cálculo original de cada subtareas para buscar en evolución.

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 分层任务网络（HTN） | “分层规划器” | 带算子、前置条件、效果的任务分解 |
| 方法（Method） | “分解规则” | 将复合任务拆为子任务的方式 |
| 算子（Operator） | “原始行动” | 带前置条件和效果的具体步骤 |
| ChatHTN | “LLM + HTN” | 没有匹配方法时，符号规划器询问 LLM |
| AlphaEvolve | “进化代码搜索” | LLM 集成对代码进行变异，确定性评估器进行选择 |
| 适应度函数（Fitness function） | “评估器” | 对输出进行确定、机器可检查的评分 |
| 在线方法学习（Online method learning） | “缓存 LLM 分解” | 保存并泛化 LLM 计划，以减少查询成本 |

## 延伸阅读(Lea más)

- [Gopalakrishnan 等人，ChatHTN（arXiv:2505.11814）](https://arxiv.org/abs/2505.11814)El programa de trabajo de la Universidad de Madrid es un programa de formación profesional.
- [Novikov 等人，AlphaEvolve（arXiv:2506.13131）](https://arxiv.org/abs/2506.13131): utilizar LLM 变异的进化代码搜索──
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)¿Cuándo elegir un programa, ¿Cuándo usar un simple ciclo?
