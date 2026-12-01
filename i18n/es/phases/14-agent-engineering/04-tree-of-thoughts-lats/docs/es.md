# 思维树与 LATS:审慎搜索(El árbol de los pensamientos y LATS: Buscar deliberadamente)

> 单条思维链(Chain-of-thought,CoT)轨迹没有回溯空间──思维树(Tree of Thoughts,ToT,Yao 等人,2023) convertir la idea en un árbol, y realizar una autoevaluación de cada uno de los puntos.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 03（Reflexion）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Se puede encontrar un punto de referencia en el que se puede encontrar un punto de referencia en el punto de referencia.
- Usándarcueblo realizar con autoevaluación evaluación de ToT 式广度优先搜索(BFS) árbol搜索──
- 扩展为玩具 LATS MCTS 循环, contenida la selección, la expansión, la simulación y la transmisión en sentido contrario.
- 判断何时值得承受搜索带来的词元倍增,如24点游戏、代码生成;何时单条轨迹就够用,如简单问答──

## 问题(El problema)

Si el primer paso se equivoca, cada paso posterior se basará en un supuesto erróneo. En un juego de 24 puntos, con cuatro números y + − × ÷ calculado 24, el índice de precisión de GPT-4 CoT es de sólo 4%.

La idea es presentar varios candidatos, evaluar candidatos, elegir candidatos con esperanza y tener la capacidad de regresar a la muerte.

## 概念(El concepto)

### 思维树(El árbol de los pensamientos, Yao 等人, NeurIPS 2023)

Cada punto es un paso intermedio de una serie de pasos, es decir, un período de reflexión. Cada punto puede extenderse a K 个子思考.

```
                     (根节点（root）: "find 24 from 4 6 4 1")
                    /               |            \
           ("6 - 4 = 2")    ("4 + 1 = 5")    ("4 * 6 = 24")  <- 评分（Score）: HIGH
              /   \              |                  |
          ...    ...          ...                finish
```

La autoevaluación es un elemento clave.`sure / likely / impossible`¿Qué clase?`1..10`En los 24 puntos de la partida, los tres fueron significativamente mejores que el índice de precisión de CoT, GPT-4 del 4% hasta el 74%.

### LATS(Zhou 等人, ICML 2024)

LATS en el marco de MCTS 统一 ToT、ReAct 和 Reflexion──LLM 扮演三个角色:

- **策略（Policy）**• proponer el siguiente paso de la acción de selección, adoptar ReAct 风格──
- **价值函数（Value function）**Para la evaluación de la propia trayectoria, se utiliza el método de autoevaluación.
- **自我反思器（Self-reflector）**Cuando fracaso, escribe bajo el lenguaje natural de reflexión, adopta el estilo de reflexión y lo utiliza para re-proporcionar el modelo de trayectoria del futuro.

环境反, es decir, los resultados observados, se mezclarán en la función de valor, haciendo que la búsqueda se base en resultados de herramientas reales, no sólo en modelos de opiniones.

### MCTS 最简说明(MCTS, mínimo)

Cada vez hay cuatro etapas:

1. **选择（Select）**La confianza superior limitada a los árboles, UCT), desde el punto de raíz hasta el punto de la hoja.
2. **扩展（Expand）**: a través de estrategias generar K 个子节点。
3. **模拟（Simulate）**Desde el punto de partida, utilizar estrategias para desarrollar trayectorias simuladas, en función de valor o de la recompensa ambiental para el punto de partida.
4. **反向传播（Backpropagate）**En el camino hacia arriba, actualizar el número de visitas y la estimación del valor.

UCT 公式:`Q(s, a) + c * sqrt(ln N(s) / N(s, a))` Primero es la utilización, segundo es la exploración, segundo es la exploración, segundo es la tarea de la exploración.`c`¿Qué es eso?

### 成本现实(La realidad del coste)

搜索使词元使用量激增──24点游戏上 ToT 使用 CoT 的 1001000 倍词元,LATS 也类似──

- 已证明单条轨迹不够的任务,如24点游戏、复杂代码──
- La exactitud es una tarea más importante que el tiempo de trabajo real.
-  tareas de funciones de valor baratas y fiables, como el código de pruebas de unidades  objetivos matemáticos definidos 

Si la tarea tiene una respuesta correcta y el ruido del evaluador es grande, la búsqueda siempre empeora la situación: encuentra una respuesta errónea con un índice de calificación muy alto.

### 2026 años de posicionamiento

La mayoría de la producción de inteligentes no se ejecuta en LATS, sino que se ejecuta en un conjunto de herramientas según el ReAct, es decir, CRITIC (第 05 课) ⋅

- Los testes se pueden utilizar como un código inteligente de una función de valor, similar a HumanEval.
- 探索多条查询路径的深度研究智能体──
- LangGraph 子图中高度依赖规划工作流──

AlphaEvolve (第 11 课) es un ejemplo de desarrollo de código en el año 2025, en el que se logra un avance avanzado, incluyendo la primera mejora en el 4x4 en 56 años.

```figure
tree-of-thoughts
```

## 动手实现(Construirlo)

`code/main.py` realización:

- En simplificación, el método de selección de cálculo se ejecuta en una pequeña tarea de BFS.
- En la misma tarea se ejecuta un ciclo de juegos LATS MCTS, que contiene seleccionar, ampliar, modelar, reverse propagarse y utilizar UCT  seleccionar.
- La función de valor que se genera por la combinación de la calificación de símbolos y la calificación de sí mismo.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示 ToT 如何使用BFS为每节扩展三个候选人,并与LATS 通过MCTS 收到最佳模拟轨迹的过程对比──两者都会印字元数──

## 实际应用(Use It)

LangGraph 以子图模式提供 ToT 式探索;LangChain 团队 2024 年 5 月关于LATS 的博客是参考教程──LlamaIndex 提供 `TreeOfThoughts`智能体── para la mayoría de 2026 años de producción de smart body, este modelo se encuentra en `if task_complexity > threshold: use_search()`门禁后;参见第 05 课的评估器-优化器 (en inglés) Evaluator-optimizer (en inglés) 模式──

## 交付成果(Envío)

`outputs/skill-search-policy.md`En función de la forma de tarea, presupuesto y seguridad de los evaluadores, se debe elegir entre ReAct, ToT, LATS y búsqueda de desarrollo en línea única.

## 练习(Ejercicios)

1. ¿Qué cambios han ocurrido en el trayecto de la LATS?
2. ¿Puede el MCTS encontrar el mejor punto de referencia? ¿Cuál es el nivel mínimo de ruido que puede tolerar?
3. 实现束搜索 ToT, per layer reserved前 k 个节点,并与BFS比较──词元预算紧张时哪一种更好?
4. 阅读 LATS 第 5.1 节──复现 HumanEval's轨迹数:达到论文报告的 pass@1 需要多少次模拟?
5. 阅读LATS 论文关于LATS 何时帮助较小的讨论──写一段决策规则,将任务形态映射到搜索策略──

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 思维树（Tree of Thoughts） | “分支式 CoT” | Yao 等人提出，由带自我评估的思考节点构成的树 |
| LATS | “面向 LLM 的 MCTS” | Zhou 等人提出，在 MCTS 下统一 ToT + ReAct + Reflexion |
| 树置信上界（UCT） | “置信上界” | 平衡利用（Q）与探索（ln N / n）的选择公式 |
| 价值函数（Value function） | “这个状态有多好” | 提示词诱导的 LLM 评分或环境奖励，用于反向传播 |
| 策略（Policy） | “行动提议器” | ReAct 式生成器，输出下一步候选思考或行动 |
| 模拟轨迹（Rollout） | “模拟的轨迹” | 使用策略从节点走到叶节点，再用价值函数评分 |
| 反向传播（Backpropagate） | “更新祖先节点” | 将叶节点奖励沿路径向上传递，更新访问次数与 Q |
| 搜索成本（Search cost） | “词元激增” | 24 点游戏中为 CoT 的 100-1000 倍，采用之前先做预算 |

## 延伸阅读(Lea más)

- [Yao 等人，思维树（Tree of Thoughts，arXiv:2305.10601）](https://arxiv.org/abs/2305.10601)El libro de la historia de la historia.
- [Zhou 等人，LATS（arXiv:2310.04406）](https://arxiv.org/abs/2310.04406)En el caso de los Estados Unidos, el número de personas que se encuentran en el mercado de trabajo es de aproximadamente un millón.
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview): para la búsqueda de la imagen de modo
- [AlphaEvolve（arXiv:2506.13131）](https://arxiv.org/abs/2506.13131): uso de evaluadores de procedimientos de búsqueda de evolución
