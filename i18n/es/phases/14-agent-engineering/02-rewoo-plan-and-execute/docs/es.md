# ReWOO 与先规划后执行:解规划(ReWOO y Plan-y-Ejecutar: Planificación Desacoplada)

> ReAct en el mismo flujo de intercambios para pensar y actuar. ReWOO va a dividir dos: primero elaborar un plan completo, reejecutar. El uso de palabras disminuye a la 1/5, HotpotQA 准确率提高 4 个百分点, también puede hacer que el planificador se disipe a 7B 模型中.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释为什么 ReWOO 的规划器(Planner) / 执行器(Worker) / 求解器(Solver)划分比 ReAct 的交替循环更省词元、更稳健──
-  sólo utilizar el estándar de ejecución del plan tiene un modelo de desarrollo de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la ley.
- 借助 2026 年的五种工作流模式(Antropic) marco, la tarea de juicio debe adoptarse pre-planar después ejecutarse, o se sustituye de forma ReAct¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
- Identificación de las tareas de desarrollo y desarrollo de proyectos de desarrollo y desarrollo de proyectos de desarrollo y desarrollo de proyectos de desarrollo y desarrollo de proyectos de desarrollo y desarrollo de proyectos de desarrollo y desarrollo de proyectos de desarrollo y desarrollo de proyectos de desarrollo y desarrollo de proyectos de desarrollo y desarrollo de proyectos de desarrollo y desarrollo de proyectos de desarrollo y desarrollo de proyectos de desarrollo y desarrollo de proyectos de desarrollo y desarrollo de proyectos de desarrollo y desarrollo de proyectos de desarrollo y desarrollo de proyectos de desarrollo.

## 问题(El problema)

ReAct 交换进行思考、行动、观察的循环简单而灵活, pero cada una de las herramientas que se usan tiene que llevar un precedente completo, incluyendo cada uno de los anteriores pensamientos.

ReWOO(Xu 等人,arXiv:2305.18323,2023 年 5 月) notó este punto, y intentó otro modo: primero empezar a planificar todo el trabajo,并行获取证据,最后组合答案──调用一次LLM 进行规划,调用 N 次工具获取证据(可并行),再调用一次LLM 求解──代价是灵活性降低,因为计划是静态的;收益则更高的词效率和更清的故障模式──

## 概念(El concepto)

### 三个角色(Los tres papeles)

```
规划者（Planner）：user_question -> [plan_dag]
工作者（Workers）：[plan_dag] -> [evidence]（工具调用，可并行）
求解者（Solver）：user_question, plan_dag, evidence -> final_answer
```

规划器 generar DAG── cada punto especifica el nombre de herramienta, los parámetros, así como los puntos más tempranos en los que depende, el uso `#E1`¿Qué es esto?`#E2`之类的引用──执行器按拓顺序(Topological order) ejecutar节点,求解器将所有结果拼合起来──

### ¿Por qué el uso de tokens disminuye a 1/5?

ReAct de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra

ReWOO sólo necesita un mayor planificador de palabras, N 个较小的执行器提示词, N 个较小的执行器提示词, N 个只有工具调用,没有完整链条), así como un solventamiento de palabras, y en HotpotQA, la cantidad de palabras utilizadas se ha incrementado en aproximadamente 1/5, mientras que la precisión ha aumentado en un 4 个百分点.

### ¿Por qué es más robusto?

En ReAct, si el ejecutor 3  fracasa, el ciclo debe pensar en el camino para salir del error. En ReWOO, el ejecutor 3  devuelve un error en el programa original.

### 规划器蒸(Destilación de planificadores)

El segundo resultado del trabajo es: ya que el planificador no ve a los resultados observados, puedes usar el planificador del modelo 175B para emitir una pequeña modificación de un modelo 7B.

### Previo plan y ejecución (2023)

LangChain 团队 en un artículo de agosto de 2023, publicará ReWOO 推广为名的计划执行模式:前置规划器输出步骤列表,执行器执行各步骤,可选的重规划器 (重规划器) 重规划器) 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划器 重规划 重规划 重规划 计划 重规划 计划 重规划 计划 重规划 规划 规划 规划 规划 规划 规划 规划 规划 规划 规划 规划 规划 规划 规划 规划 规划 规划 规划 规划 规划 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规 规

### Antes de la reunión, el Consejo de Ministros de la Unión Europea (CMI) ha aprobado el proyecto de ley de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la 15 de junio de 2015).

Plan-and-Act ampliará este modelo a páginas web y dispositivos móviles inteligentes de larga duración. Su contribución clave es el dato de plan sintético: el trazado de los generadores de etiquetas con resultados de forma evidente contiene el plan de entrenamiento. Estos datos se utilizan para el modelo de micro-regulador, por lo que puede continuar trabajando después de más de 30 50 pasos en tareas similares a WebArena, mientras que el trazado de ReAct en este tipo de tareas perderá su coherencia.

### 何時選擇哪一种 (cuándo elegir cuál)

| 模式（Pattern） | 适用情况 |
|---------|------|
| ReAct | 短任务、未知环境、需要即时响应的异常处理 |
| ReWOO | 工具已知的结构化任务、对词元用量敏感、证据获取可并行 |
| 先规划后执行（Plan-and-Execute） | 类似 ReWOO，但在部分执行后重新规划 |
| 先规划后行动（Plan-and-Act） | 长时程（>30 步）的网页、移动或计算机使用任务 |
| 思维树（Tree of Thoughts） | 值得为搜索付出成本时（第 04 课） |

En diciembre de 2024, Anthropic sugiere que: "comenzemos con el programa más simple". Si la tarea es sólo una herramienta para hacer un resumen, no construya ReWOO.

```figure
rewoo-plan
```

## 动手实现(Construirlo)

`code/main.py`实现 una juguete ReWOO:

- `Planner`El programa de trabajo de la empresa es el siguiente:
- `Worker`Por el registro de los diferentes puntos de la aplicación de la ley.
- `Solver`Por medio de la composición de escritos, se lee el testimonio y se genera la respuesta final.
- Dependencia resolución:将 `#E1`之类的引用替换为较早执行器的输出──

演示回答法国首都的人口是多少,按百万取整?这个问题,采用两步计划: 1) 查找首都, 2) 查找人口,然后求解──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹 primero mostrar el plan completo, volver a mostrar los resultados del ejecutor, finalmente mostrar el proceso de combinación del buscador.

## 实际应用(Use It)

LangGraph 提供 Plan y Ejecución 实现范例:ReAct 使用 `create_react_agent`, pre-programar después de ejecutar usando un proceso de auto-definición de la tripulación (CrewAI) Flows)  Direct coding this mode: pre-defined task, re-by Flow DAG 执行──Plan-and-Act Synthetic data method is still mainly in the research phase; its runtime mode, ie manifest plan DAG, has been passed LangGraph 和 CrewAI Flow is used for production──

## 交付成果(Envío)

`outputs/skill-rewoo-planner.md`根据给定工具目录和用户请求生成 ReWOO 计划 DAG──交给执行器之前, se verificará el programa de prueba 无环、每引用都可解析、每工具都存在──

## 练习(Ejercicios)

1. ¿Qué beneficios puede traer esto en un día con 6 puntos, 2 grupos paralelos?
2. Añadir un punto de planificación, siempre que cualquier ejecutor regrese a un error, entonces se puede iniciar. ¿Qué es lo que se debe hacer para que ReWOO se convierta en Plan y Ejecución?
3. Usó un pequeño modelo (B)`Planner`,并让 `Solver`continue usando modelo de vanguardia  Comparar de extremo a extremo 质量: este tipo de división en qué lugares fracasa?
4. 阅读 ReWOO 论文 第4节的规划器蒸内容──从概念上复现 175B -> 7B 结果: necesita qué datos de entrenamiento? ¿cómo dar un rating de calidad al plan?
5. ¿Cómo cambiará el plan y el acto?

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| ReWOO | “无观察推理（Reasoning without observations）” | 先规划、再并行获取证据、最后求解；规划提示词中没有观察结果 |
| 先规划后执行（Plan-and-Execute） | “LangChain 的规划执行模式” | 在执行后增加可选重规划器节点的 ReWOO |
| 先规划后行动（Plan-and-Act） | “扩展版规划执行” | 显式划分规划器与执行器，并用合成计划训练数据支持长时程任务 |
| 证据引用（Evidence reference） | “#E1、#E2、……” | 计划节点的占位符，分派时替换为先前执行器输出 |
| 规划器蒸馏（Planner distillation） | “小规划器、大执行器” | 用大型教师模型的规划轨迹微调小模型 |
| 词元效率（Token efficiency） | “更少往返” | 论文中，在 HotpotQA 上的词元用量为 ReAct 的 1/5 |
| DAG 执行器（DAG executor） | “拓扑分派器” | 按依赖顺序运行计划节点，每一层可并行执行 |

## 延伸阅读(Lea más)

- [Xu 等人，ReWOO：将推理与观察解耦（Decoupling Reasoning from Observations，arXiv:2305.18323）](https://arxiv.org/abs/2305.18323)El libro de la historia de la historia.
- [Erdogan 等人，先规划后行动（Plan-and-Act，arXiv:2503.09572）](https://arxiv.org/abs/2503.09572)• de la ayuda de los planificadores y ejecutores de proyectos de desarrollo.
- [LangGraph 先规划后执行教程（Plan-and-Execute tutorial）](https://docs.langchain.com/oss/python/langgraph/overview)En el marco de la aplicación de la ley, el
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents):select el modo más simple de la práctica.
