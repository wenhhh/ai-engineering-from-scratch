# Auto-refinado y crítico: 代改进输出

> Auto-refinado (Madaan 等人, 2023) para que un LLM desempeñe tres papeles en el ciclo: generación, refrustración, mejora, y en 7 tareas, el promedio absoluto se eleva a 20 puntos de porcentaje.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 03（Reflexion）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar el historial de la historia de la gente en el mundo de la ciencia y la ciencia.
- 解释Critic的关键认识:没有外部依据时,LLM的自我验证不可靠──
- Utiliza la base de normas para lograr el ciclo de auto-refinado con registros históricos y verificadores externos seleccionables.
- El modelo se refleja en el mecanismo de evaluación y protección de salida de los agentes de OpenAI SDK.

## 问题(El problema)

智能体 generó una respuesta cercana a la verdad. 可能某行代码存在语法错误,可能摘要太长,也可能计划错过边界情况.

Auto-refinado  indica que un modelo individual no necesita entrenamiento de datos o RL, es capaz de hacerlo. Pero hay un problema: LLM no es bueno para realizar auto-verificación de hechos reales  CRITIC  da un conocimiento de cómo: hacer que los pasos de verificación a través de herramientas externas, como búsqueda ∞

Estos dos artículos definen conjuntamente la práctica de modificación de la generación 2026: generar, probar, utilizar en la medida de lo posible la verificación externa, mejorar, parar en el tiempo de la verificación.

## 概念(El concepto)

### Auto-refinado (Madaan 等人, NeurIPS 2023)

Un LLM, tres papeles:

```
generate(task)            -> output_0
feedback(task, output_0)  -> critique_0
refine(task, output_0, critique_0, history) -> output_1
feedback(task, output_1)  -> critique_1
refine(task, output_1, critique_1, history) -> output_2
...
反馈为 "no issues"（没有问题）或预算耗尽时停止。
```

¿Qué es eso?`refine`能看到全部历史,即所有前前输出和批评意见,因此不会重复错误;;论文做消融实验;;Ablación: después de eliminar los registros históricos, la calidad se redujo de forma evidente;;

Resultado principal: en matemáticas, código, primeras letras en 7 tareas, promedio absoluto de aumento de 20 puntos porcentuales, el modelo de prueba incluye GPT-4;.

### CRITA: (Gou 等人,arXiv:2305.11738,v4,2024 年 2 月)

El punto débil de la auto-refinación es el contrario de los pasos de la LLM en su autoevaluación.`feedback(task, output)`替换为 `verify(task, output, tools)`, entre ellos `tools`Incluye:

- Usado en el motor de búsqueda de la ley de hecho.
- Usando el código correcto para el código explicador.
- Utilizando el calculador de cálculo.
-  en el campo de los verificadores especializados, como los unidades de pruebas, los tipos de verificadores y los controles de código  Linter) 

La evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de

Conclusión principal:Crítico en tareas de hecho es superior a Auto-refinado, ya que la crítica tiene bases externas.

### 停止条件(La condición de parada)

两种常见形式:

1. **验证器通过（Verifier passes）。**Exterior Testing Returns Success. tiene condiciones en la adopción prioritaria, como un solo test. Tipo de inspector.
2. **没有反馈（No feedback issued）。**模型说输出没问题──成本较低,但不可靠;应搭配最大代次上限──

El método de la simulación de la prueba de la prueba de la prueba de la prueba de la prueba de la prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba de prueba

### 评估器-优化器(Evaluator-Optimizer,Antropic,2024)

Anthropic en el artículo de diciembre de 2024, lo clasificará como uno de los cinco modos de trabajo.

- 评估器(Evaluator):为输出评分并生成批评意见──
- 优化器(Optimizer): según la crítica opinión

循环直到评估器判定通过──这就是人类表述下自精/CRITIC──人类补充的关键工程细节是: evaluación器和优化器的提示词应明显不同,避免模型只是不加审查地认可自己──

### OpenAI Agents SDK 输出防护机制(garrails de salida)

OpenAI Agents SDK 以输出防护机制提供这一模式. El mecanismo de protección es un verificador que funciona en el último output de un cuerpo inteligente.`OutputGuardrailTripwireTriggered`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , y , , , , , y , , , , , , , , , , , , , , , , y , , , , y , , , , , , , , y , , , , y , , , y , , y , , , , y , , , , , y , y , y , y , y , , , , , y , y , y , , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y ,

### Las trampas del año 2026

- **盲目认可循环（Rubber-stamp loop）。**El mismo modelo con el mismo estilo de sugerencias se produce y critica, se recibe hasta que se siente que no está mal.
- **过度改进（Over-refinement）。**Cada mejoría aumenta el tiempo de retraso y el uso de la palabra.
- **在简单任务上使用 CRITIC。** Cuando no hay un verificador externo, CRITIC se deshacerá de Auto-Refine; no se pagará el coste de retraso por ocupar un verificador.

```figure
self-refine
```

## 动手实现(Construirlo)

`code/main.py`En tareas de juguete, realizar Auto-Refinación y CRÍTICA: según el tema generar una lista de símbolos de proyectos breve.

组件如下:

- `generate`: guiñón de generación de libros
- `feedback`:LLM 式自我批评──
- `verify_external`El método de evaluación de la calidad de los productos de la industria de la energía
- `refine`Según el historial, el texto es traducido a la traducción.
- 停止条件: el verificador aprueba, o alcanza un máximo de 4 veces 代。

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

Comparar Auto-Refinación y CRITA de la operación.

## 实际应用(Use It)

El sistema de evaluación de la tecnología de inteligencia artificial (OpenAI Agents SDK) tiene un formato crítico, ya que el mecanismo de protección puede utilizarse como un instrumento. El LangGraph proporciona un reflejo similar a Self-Refine. El uso de la computadora Gemini 2.5 de Google ha aumentado el sistema de evaluación de seguridad gradual, que es una variación de CRITIC: cada acción debe ser verificada antes de ser enviada y ejecutada.

## 交付成果(Envío)

`outputs/skill-refine-loop.md`De acuerdo con la forma de tarea, la disponibilidad del verificador y el ciclo de asignación de presupuesto del evaluador-optimizador, los datos de los resultados del evaluador o verificador, así como las estrategias de detención.

## 练习(Ejercicios)

1. Es más, ¿hay alguna ayuda?
2. ¿Cómo funcionará el ciclo? Esta es la realidad de la mayoría de las técnicas de protección de 2026.
3. 实现生成器和批评器使用不同模型的变体:大模型生成,小模型批评──¿Es mejor que usar el mismo modelo?
4. 阅读Critic 第 3 节(arXiv:2305.11738 v4) ❖说出三类验证工具,并分别举例──
5. Para OpenAI Agents SDK`output_guardrails`¿Qué lugares han hecho errores, qué lugares han hecho errores?

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Self-Refine | “会修正自己的 LLM” | 单模型中的生成 -> 反馈 -> 改进循环，带历史记录 |
| CRITIC | “以工具为依据的验证” | 用外部验证器替代反馈，如搜索、代码、计算器、测试 |
| 评估器-优化器（Evaluator-Optimizer） | “Anthropic 工作流模式” | 两个角色：评估器评分、优化器修改，循环到收敛 |
| 输出防护机制（Output guardrail） | “事后检查” | 智能体产生输出后运行的 OpenAI Agents SDK 验证器 |
| 验证步骤（Verify step） | “批评阶段” | 关键决策在于使用外部依据还是自我评分 |
| 改进历史（Refine history） | “模型已经尝试过什么” | 将先前输出和批评意见前置到改进提示词；去掉后质量会崩塌 |
| 盲目认可循环（Rubber-stamp loop） | “自我赞同故障” | 同提示词批评只返回“看起来不错”，用结构不同的提示词修复 |
| 停止条件（Stop condition） | “收敛测试” | 验证器通过 OR 没有反馈 AND 迭代上限，绝不只用单一条件 |

## 延伸阅读(Lea más)

- [Madaan 等人，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651)El libro de la historia de la historia.
- [Gou 等人，CRITIC（arXiv:2305.11738）](https://arxiv.org/abs/2305.11738)En el caso de las empresas, el valor de la inversión en el mercado de la información es el valor de la inversión en el mercado de la información.
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)El método de evaluación de los resultados de la investigación
- [OpenAI Agents SDK 文档（Docs）](https://openai.github.io/openai-agents-python/):将输出防护机制用作 CRITIC 式验证器── también se puede utilizar el método de prueba de seguridad de los animales.
