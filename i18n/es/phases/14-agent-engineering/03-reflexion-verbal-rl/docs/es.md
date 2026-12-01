# Reflexión: lenguaje强化学习 (aprendizaje de refuerzo verbal)

> 基于梯度强化学习 (RL) necesita miles de veces de pruebas y GPU 集群 para corregir un modelo de fallo. Reflexión (Shinn et al., NeurIPS 2023) con el lenguaje natural para completar este hecho: después de cada intento fallido, el cuerpo inteligente escribe reflexión, almacena recuerdos de escenario (Episódico memoria), y toma esa memoria como condición para el siguiente intento.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 02（ReWOO）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Cuentan los tres componentes de la reflexión: actor (actor) ≈ evaluador (evaluador) ≈ reflector (auto), ≈ acción de la memoria (emoción).
- Utiliza la base de normas para lograr con un evaluador de dos valores, un reflejo de la reflexión y un mecanismo de reutilización.
- Para determinar la tarea seleccionar la escala, la iniciación, la evaluación heurística o la autoevaluación, la autoevaluación, la evaluación de la fuente.
- Explica por qué el lenguaje de fortalecimiento puede detectar errores basados en la RL de la escala que requieren miles de pruebas para corregir.

## 问题(El problema)

智能体执行任务失败了―― de acuerdo con el método estándar RL, volverás a ejecutar miles de pruebas―calculación de gradientes―actualizar el peso―, que es tanto costoso como lento, mientras que la mayoría de los cuerpos inteligentes producidos no tienen un presupuesto para realizar entrenamientos para cada fracaso―.

Reflexión: Shinn et al., arXiv:2303.11366) Cambió una pregunta: si el cuerpo inteligente sólo piensa en sí mismo por qué fracasó, volver a poner este pensamiento en el consejo de palabras, volver a intentar, ¿cómo?

El resultado es: en ALFWorld, superó ReAct y otras líneas de base de no cambios; en HotpotQA, fue superior a ReAct; en la generación de código HumanEval/MBPP, alcanzó el mejor nivel de su tiempo.

## 概念(El concepto)

### Tres componentes

```
行动者（Actor）：生成轨迹（ReAct 风格循环）
评估者（Evaluator）：为轨迹评分，可采用二元判定、启发式或自我评估
自我反思者（Self-Reflector）：用自然语言撰写针对失败的反思
```

Reaparecer una estructura de datos:

```
情景记忆（Episodic Memory）：此前反思的列表，放在下一次试验的提示词开头
```

Una vez el experimento se ejecuta en el operador, por el evaluador. Si el porcentaje es bajo, el reflector se genera, por ejemplo:

### 三类评估器 (tres tipos de evaluadores)

1. **标量（Scalar）**El mundo ALFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF
2. **启发式（Heuristic）**Por ejemplo, el cuerpo inteligente continuará produciendo dos veces la misma acción, si se marca que el trayecto es superior a 50 pasos, si se marca que es de bajo efecto.
3. **自我评估（Self-evaluated）**La verdad fundamental es que no hay ninguna verdadera referencia a la verdad.

El método de 2026 es el uso mixto: con un indicador de señal en el indicador, sin autoevaluación, reiniciando el código como una línea de seguridad.

### ¿Por qué podemos promover esto?

En cambio, la reflexión es un nuevo algoritmo, no es como decir que es un modelo de nombre.

- Letta 的休眠时计算 (第08 课): cuerpo inteligente independiente reflexionado en el pasado, y escribió en el bloque de memoria (memory block)
- El código de Claude `CLAUDE.md`/ 保存记忆模式:将反思记录为经验,前置到未来会话──
- Pro-flujo de trabajo `/learn-rule`命令:将纠正意见记录为显式规则──
- Los puntos de reflexión de LangGraph:

Todos ellos provienen del mismo conocimiento: la capacidad de expresión del lenguaje natural es suficiente para soportar lo que aprendí de haber perdido, y transmitir estas experiencias a las siguientes corrientes.

### 何时有效,何时无效 (cuando funciona y cuando no)

La reflexión será válida en las siguientes condiciones:

- Hay señales de fracaso claras, como el test falla, el error de herramienta o el error de respuesta.
- 任务类可复现, es decir, se puede plantear nuevamente el mismo tipo de problemas.
- El presupuesto de acción es suficiente.

La reflexión en las siguientes situaciones no ayudó:

- 智能体第一次就成功──
- 失败来自外部,如网络中断、工具损坏;反思网络断对未来运行没有帮助
- El reflejo se convierte en la superstición, es decir, para una vez ocasionalmente, la inestabilidad de la operación de la elaboración de la narrativa y la conservación.

La trampa del año 2026 es la corrupción de la memoria: el reflejo continuo acumulado, algunos de ellos excesivos o errores; con el aumento de la situación de la caufraganía, el re-trajecto también aumenta lentamente.

```figure
react-trace
```

## 动手实现(Construirlo)

`code/main.py`En el juego  en el tema de la Reflexión: generar una lista con 3 elementos ∞ y igual al valor objetivo ∞.

组件如下:

- `Actor`: ver reflexión posterior mejorará la estrategia de escritura.
- `Evaluator.binary()`El objetivo es alcanzar el objetivo total, regresar a través o fracasar.
- `SelfReflector`Se trata de un diagnóstico de fracaso.
- `EpisodicMemory`:带 TTL 语义的有界列表──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示三次试点――试点1 失败并保存反思;试点2 看到反思后有所改进,但仍失败;试点3 成功──与不使用反思的基线运行比较,后者始终停留在试点1的答案──

## 实际应用(Use It)

LangGraph se reflejará como un modelo de punto de suministro.`/memory`命令和 pro-workflow de `/learn-rule`Cuando se hace un tiempo de descanso en el tiempo libre, el cuerpo inteligente principal puede satisfacer la retraso de la reflexión.`Session`Construirlo.

## 交付成果(Envío)

`outputs/skill-reflexion-buffer.md`创建并维护情景缓冲区,支持反思记录、TTL 和去重 (Deduplication) ⋅ En una situación de fracaso y de clasificación de tareas, se producirá un verdadero reflejo que ayudará a la próxima prueba, en lugar de un punto de menor importancia en la práctica.

## 练习(Ejercicios)

1. ¿Es más rápido medir la distancia de la meta? ¿Es más rápido?
2. El TTL del reflejo se ha establecido para 10 pruebas. ¿Después de eso, el viejo reflejo traerá ayuda o daño?
3. 实现启发式评估器: Si la misma acción se repite, se marca el experimento como un auto-reflexión.
4. ¿Cómo se puede hacer que los agentes no se den cuenta de los reflejos?
5. 阅读反思论文 第4节关于AlfWorld的内容──从概念上复现成功率提高了130%的结果: Comparado con ReAct ordinario, ¿cuál es la diferencia clave?

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Reflexion | “自我纠错” | Shinn 等人于 2023 年提出，包含行动者、评估器、自我反思器与情景记忆 |
| 语言强化（Verbal reinforcement） | “无梯度学习” | 将自然语言反思前置到下一次试验的提示词 |
| 情景记忆（Episodic memory） | “按任务保存的反思” | 针对某一任务类别，保存先前反思的有界缓冲区 |
| 标量评估器（Scalar evaluator） | “二元成功信号” | 来自真实参照的通过、失败信号或数值分数 |
| 启发式评估器（Heuristic evaluator） | “基于模式的检测器” | 预定义故障特征，如循环卡住、步数过多 |
| 自我评估器（Self-evaluator） | “LLM 为自己的轨迹当裁判” | 没有真实参照时的弱信号后备方案，应结合以工具为依据的验证 |
| 记忆腐化（Memory rot） | “过时反思” | 情景缓冲区被过时条目填满，通过压缩或 TTL 修复 |
| 休眠时反思（Sleep-time reflection） | “异步自我反思” | 在关键执行路径之外运行自我反思器，使主智能体保持快速响应 |

## 延伸阅读(Lea más)

- [Shinn 等人，Reflexion：采用语言强化学习的语言智能体（Language Agents with Verbal Reinforcement Learning，arXiv:2303.11366）](https://arxiv.org/abs/2303.11366)El libro de la historia de la historia.
- [Letta，休眠时计算（Sleep-time Compute）](https://www.letta.com/blog/sleep-time-compute)El desarrollo de la economía en el medio ambiente
- [Anthropic，面向 AI 智能体的有效上下文工程（Effective context engineering for AI agents）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents):将情景缓冲区作为上下文的一部分管理──
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview): Reflexión sobre el tema
