# 面向 LLM 的群体优化(Optimización de la multitud para LLM, PSO、ACO)

> 仿生优化 está regresando al campo de la LLM.**LMPSO**(arXiv:2504.09247) utiliza PSO, para indicar la velocidad de cada partícula, por LLM 生成下一个候选; se aplica a la producción de secuencias estructuradas ([[expresión matemática]], [[proceso]]) ]]**Model Swarms**(arXiv:2410.11163) obtendrá cada LLM 专家视为模型权重流形上的 PSO 粒子, utilizando sólo 200 ejemplos, en 9 conjuntos de datos en relación con 12 bases de datos**平均 13.3% 的提升**¿Qué es eso?**SwarmPrompt**(ICAART 2025) PSO mezclado con el algoritmo de Grey Wolf**AMRO-S**(arXiv:2603.12933) Aprender el mecanismo de información de ACO, para utilizar en el proceso de LLM multi-inteligente, obtener **4.7 倍加速**、 explicable de la ruta de pruebas, así como la evaluación y la solución de aprendizaje de la calidad de control de los diferentes pasos de actualización.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 09 并行群体网络（Parallel Swarm Networks）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）
**Time:** ~75 分钟

## 问题(Problema)

Su sugerencia en la evaluación de tareas obtiene un puntaje del 62%, usted desea mejorarla. La práctica más simple es la de la manipulación de la línea de cuerdas sin escalas, pero su expansión es muy baja.

La optimización clásica de la vida, incluyendo la PSO de la búsqueda continua y la ACO de la selección de los caminos, está diseñada para este tipo de situaciones: sin gradiente, basado en grupos, bajo costo de evaluación por evaluación.

El mismo modelo también se aplica a los sistemas de múltiples cuerpos inteligentes.

## 概念(Concepto)

### La Comisión Europea ha aprobado el proyecto de ley de la Unión Europea (UE) de 1995 para la aplicación de la legislación comunitaria sobre la protección de los animales y de las especies de animales.

粒子群优化(Particle Swarm Optimization): continuous search espacio en el que cada una de las partículas tiene una posición`x_i`Y velocidad `v_i`❖ Por cada generación:

```
v_i <- w * v_i + c1 * r1 * (p_best_i - x_i) + c2 * r2 * (g_best - x_i)
x_i <- x_i + v_i
评估 fitness(x_i)
若有改善，更新 p_best_i
若为全局最优，更新 g_best
```

Entre ellos,`p_best`Es la historia de las partículas,`g_best`Es el mejor grupo,`w, c1, c2`Se trata de la normalidad, la cognición y el peso social.`r1, r2`Es un factor.

### P.S.O. en el LLM 输出上

ArXiv:2504.09247 将 PSO 适应到LLM 生成的结构化输出(expresión matemática、程序) ・・・ cada partícula es una salida candidata。 velocidad es una*提示(prompto)*, describe cómo hacia el individuo o la totalidad mejor dirección de modificación actual de la salida。LLM 根据速度提示生成新输出──速度的惯性可表现为进行小幅增量修的提示──

Las siguientes condiciones son buenas:
- 输出具有结构(可解析、可评估)
- 适应度 (Fitness) 可自动计算 (Fitness) 运行测试,算术求值) 
- 群体较小 (~10 30 个粒子), por lo que LLM 调用总数可控──

Cuando la adaptación requiere una revisión artificial, el efecto es malo, ya que los costos de cada generación son difíciles de soportar.

### Un grupo de ejemplos

ArXiv:2410.11163 Se moverá el PSO de la salida a la salida a la producción de los modelos. Cada particle es un experto en el campo de la información.

关键洞见是:LLM 专家模型在共享参数流形 (POSO) 中本就近彼此.

### ACO recuerde: "Acorrecer el ACO, Dorigo, 1992)

群优化(Ant Colony Optimization): 遍历图, cada ruta tiene un trayecto de información.

### AMRO-S: se utiliza para el ACO de la ruta del cuerpo inteligente (ACO)

ArXiv:2603.12933 ACO se utilizará para múltiples rutas de cuerpos inteligentes. Cada tipo de tarea es un destino, cada cuerpo inteligente es una ruta elegible.

- **可解释的路由证据（Interpretable routing evidence）。**La intensidad de la información es un signo que el hombre puede leer.
- **质量门控异步更新（Quality-gated asynchronous update）。** sólo después de que el control de calidad haya aprobado la actualización de la información, se pondrá en práctica la evaluación y la evaluación de la información.
- En el camino de la inteligencia múltiple**4.7 倍加速**¿Qué es eso?

El control de calidad es importante: sin él, la velocidad rápida pero la respuesta errónea del cuerpo inteligente también acumula información, haciendo que el sistema se bloquee en un mal camino.

### 何时将 PSO / ACO 用于 LLM (Cuándo utilizar PSO / ACO para LLM)

**以下情况使用 PSO：**
- 搜索空间连续,或能映射为连续参数(提示嵌入、LoRA 权重、数值生成参数) ⋅
- 适应度计算成本低且可自动完成──
- 群体可以比较小 ((1030) ⋅

**以下情况使用 ACO：**
- 问题涉及路由或路径选择──
- 决策随时间强化 (¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿
- 需要可解释的路由决策证据──

**以下情况两者都不要使用：**
- 适应度需要人工审查 (la revisión es demasiado costosa)
- 搜索空间 en PSO 无法覆盖的方式呈现离散组合结构 (en inglés)
- 实时决策有严格延迟要求 (en comparación con el método de inicio único, la OPS/ACO 收较慢)

### 仿生方法为何仍有优势 ((¿Por qué todavía gana la bio-inspirada))

 El método basado en la escala requiere de señales y de trayectorias (LLM)  El método de salida y de trayectoria no es natural  El método de la falsa escala es eficaz, pero requiere un entrenamiento caro 

PSO y ACO sólo necesitan una función de evaluador. Si pueden evaluar a los candidatos, pueden optimizar en este espacio.

### 实际限制 (Limites prácticos)

- **群体预算（Population budget）。**N 个粒子 × T 次代 × 单次评估成本――若 LLM 评估为每次调用 $0.02，20 个粒子的 PSO 运行 50 次迭代约花费 $20― debe ser de acuerdo con este plan
- **探索与利用（Exploration vs exploitation）。**La tasa de desaceleración de la información y la costumbre de la OPS se refiere a la ponderación; la desaceleración de la información se olvida, la desaceleración se encuentra en el mejor de los primeros lugares.
- **灾难性漂移（Catastrophic drift）。**Si se adapta a la variación de la situación de los datos, dos tipos de algoritmos pueden ser utilizados para controlar la estabilidad de la mejor adaptación.

```figure
swarm-stigmergy
```

## 动手构建(Construirlo)

`code/main.py`实现:

- `LMPSO`En el caso de las partículas, el tamaño de la superficie de la superficie de la Tierra es de aproximadamente un 0,6 m.
- `AMRO_S`:ACO 风格路由──3 个智能体、4 种任务类型、信息素矩阵、100 个路由任务──印印随时间变化的(task_type → 智能体选择) distribución, demostración de la formación de la trayectoria──
- Comparación: en el mismo flujo de tareas en comparación con las rutas de paso y rutas de ACO, calidad de medida y retraso.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- LMPSO: mejor 适应度在30次代中从随机水平升至接近最佳
- AMRO-S: la información de la calidad está estable a cada clase de tareas; la calidad de los trayectos de ACO es de aproximadamente 30~40%, la retraso también es menor (reprobar menos).

## 实际使用(Use It)

`outputs/skill-swarm-optimizer.md` ayudar para LLM / 智能体优化问题选择PSO、ACO、遗传算法或基于梯度的优化器──

## 交付上线(Envío)

- **从小规模开始（Start small）。**10 20 粒子,20 50 次代── sólo la curva de recepción muestra un claro beneficio y se expande en gran escala──
- **逐次迭代记录信息素或 g_best（Log pheromones or g_best per iteration）。**没有轨迹记录,调试群体优化器会很困难──
- **对更新施加质量门控（Quality-gate updates）。** especialmente ACO 路由: velocidad rápida pero respuesta errónea de los cuerpos inteligentes no tiene que acumula información
- **分布变化时重设衰减（Reset decay on distribution shift）。** evaluación de la distribución después de cambiar, los datos antiguos se quedan obsoletos; se replantean, o temporalmente se duplicará la tasa de descenso.
- **限制单次迭代成本（Cap the per-iteration cost）。**输出每次代成本指标──每次代花费$500──仅提升0.5% de PSO 无法交付──

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, observar LMPSO 收🏼将群体大小设为5、10、20、50── alcanzar una mayor escala, ¿tendrán los beneficios del tiempo de recepción a la vez?
2. 实现灾难性漂移实验:在第30 次代后改变适应度函数──PSO 适应有多多快?重置 `p_best`¿Ha ayudado?
3. Por AMRO-S  aumentar el control de calidad: ¿Cómo cambia el control de recepción en comparación con la versión sin control de la base de datos en la evaluación de puntos > 0,7 ?
4. 阅读 LMPSO(arXiv:2504.09247)。将论文的速度即提示映射回你的数值速度──模拟丢失了什么,又保留了什么?
5. 阅读 AMRO-S(arXiv:2603.12933)。实现解的推理快速路径,异步更新信息素─¿Cómo puede esto cambiar el retraso del sistema bajo carga continua?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 粒子群优化（PSO） | “Particle Swarm Optimization” | Kennedy 与 Eberhart，1995。基于群体的无梯度优化器。 |
| 蚁群优化（ACO） | “Ant Colony Optimization” | Dorigo，1992。通过信息素轨迹优化路径或路由。 |
| LMPSO | “结合 LLM 生成的 PSO” | arXiv:2504.09247。速度是提示；LLM 产生候选。 |
| Model Swarms | “专家权重上的 PSO” | arXiv:2410.11163。在模型参数子空间执行无梯度更新。 |
| AMRO-S | “用于智能体路由的 ACO” | arXiv:2603.12933。任务类型 × 智能体上的信息素矩阵。 |
| p_best / g_best | “个体 / 全局最优” | 每个粒子及整个群体截至当前发现的最优解。 |
| 信息素（Pheromone） | “路由记忆” | 边上的强度，随时间衰减，依据质量沉积。 |
| 质量门控更新（Quality-gated update） | “只从良好运行中学习” | 以质量检查作为信息素沉积的条件。 |
| 灾难性漂移（Catastrophic drift） | “分布变化” | 适应度景观改变；旧 p_best 和信息素过时。 |

## 延伸阅读(Lea más)

- [Kennedy 与 Eberhart：粒子群优化（Particle Swarm Optimization）](https://ieeexplore.ieee.org/document/488968):1995 años PSO 论文。
- [Dorigo：蚁群优化（Ant Colony Optimization）](https://www.aco-metaheuristic.org/about.html):1992 años ACO 基础。
- [LMPSO：语言模型粒子群优化（Language Model Particle Swarm Optimization）](https://arxiv.org/abs/2504.09247)La formación profesional de la empresa en el sector de la gestión de la empresa
- [Model Swarms：无梯度 LLM 专家优化（gradient-free LLM expert optimization）](https://arxiv.org/abs/2410.11163)El modelo de la empresa de la industria de la industria de la energía.
- [AMRO-S：蚁群多智能体路由（ant-colony multi-agent routing）](https://arxiv.org/abs/2603.12933)El proceso de gestión de la información se ha desarrollado en el marco de la investigación de la información.
