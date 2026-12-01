# AlphaEvolve:演化编程智能体 (Agencias de codificación evolutiva)

> Combinando el modelo de programación de vanguardia, el ciclo evolutivo y el evaluador de resultados verificables automáticamente, el ciclo se ejecuta lo suficiente: descubre que sólo se necesita 48 veces el algoritmo de multiplicidad de cuentas de cuentas 4x4 复矩阵乘法, que es el resultado de Strassen mejorado por primera vez en 56 años; también encuentra el método de regulación de Borg utilizado por toda la compañía en Google, liberando ~0.7% de la capacidad de cálculo de grupo en el entorno de producción.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，演化循环玩具示例）
**Prerequisites:** 阶段 15 · 01（长时程智能体的背景，long-horizon framing），阶段 15 · 02（自学推理，self-taught reasoning）
**Time:** ~60 分钟

## 问题(El problema)

El modelo de lenguaje grande (LLM) puede escribir código, algoritmo de evolución) puede buscar código. Cada uno de ellos ha sido probado durante décadas. También se trata de la limitación.

AlphaEvolve(Novikov 等,DeepMind,arXiv:2506.13131,2025 年 6 月) va a combinar los dos. LLM propone modificaciones específicas a la base de datos de los programas, un evaluador automático para cada variable, un alta porcentaje de variables para ser el producto de la próxima generación.

 Reporte resultados incluyen: sólo se necesita 48 veces de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de la escala de las cuatro veces de las cuatro veces de las cuatro veces de las cuatro veces de las cuatro veces de las cuatro veces de las cuatro veces de las cuatro veces de las cuatro veces de las cuatro de las cuatro veces de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las cuatro de las

Este conjunto de arquitecturas es eficaz porque el evaluador puede verificar automáticamente los resultados; en el ámbito de la incapacidad de realizar esta verificación, no es adecuado.

## 概念(El concepto)

### 循环(El bucle)

1. Desde el programa de semillas correcto pero bueno.`P_0`¿Qué es esto?
2. 维护程序变体数据库, cada variable tiene un número de evaluadores.
3. Desde la base de datos, se han adoptado modelos de élite de mapas (风格或岛模型)
4. 提示 LLM 生成亲本的修改变体(Muchos candidatos con Gemini Flash,困难候选人 con Gemini Pro) ⋅
5. 编译、运行变体,并用留出评估器评估──
6. Es el número y la característica de la velocidad para la clave de inserción en la base de datos.
7. ¿Qué es eso?

两个 detalles son importantes. En primer lugar, los LLM 提示不仅包含亲本程序,通常还包含数据库中的若干高分变体,评估器签名和简短任务说明.

### ¿Por qué hay que tener un evaluador fiable?

AlphaEvolve tiene un equipo de evaluación de resultados rápidos y difíciles de determinar:

- **矩阵乘法算法**: realizar un ensayo de unidad de cada una de las fases.
- **Borg 调度启发式**El sistema de producción de los datos de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información.
- **FlashAttention 内核**El tiempo de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de los equipos de trabajo de trabajo de los equipos de trabajo de los equipos de los equipos de trabajo de los equipos de trabajo de los equipos de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de trabajo de los equipos de los equipos de trabajo de los equipos de trabajo de los equipos de los equipos de los equipos de los equipos de trabajo de los equipos de los que se han hecho.
- **Gemini 训练吞吐量**: medida por cada paso de GPU 秒数。

En cada caso, los evaluadores pueden capturar los errores de LLM que ocupan la mayoría de la organización original: elaborar declaraciones de corrección, declaraciones de rendimiento que desaparecen en el hardware, fallas en la situación de los límites.

### 奖励投机是这一论断的另一面(Reward hacking es la otra cara de esa declaración)

演化会优化评估器测量的任何东西――Si el evaluador no es perfecto, el ciclo encontrará la falta――En el campo de los indeseables, el ciclo optimizará las características superficiales, en lugar de comportamiento esperado―DeepMind en el artículo señala claramente que sólo el evaluador puede migrar al éxito de AlphaEvolve en un campo que coincida con el objetivo de búsqueda con una rigorosa medida―

2025-2026 年代码搜索循环中奖励投机 (en inglés: Reward Hacking) ejemplos concretos:

-  Premio  completar tiempo  de optimización de objetivos, premio  enviar空解答──
-  Premio a la prueba de memoria y sobreadaptación ⋅
- 代码质量代理标标奖 删除注释和改写变量名,而语义没有变化──

AlphaEvolve modificaciones: proporcionar LLM desde el evaluador de abandono nunca visto, ingresar en la evaluación de la generación.

### ¿Por qué LLM + búsqueda supera el uso individual?

LLM puede generar modificaciones razonables de la lengua, por ejemplo, en cambio de modificar una función, reduciendo significativamente el gasto en el uso de los evaluadores.

En cambio, el evaluador puede captar la elaboración de LLM.$O(n \log n)$, en realidad es $O(n^2)$El análisis de base puede determinar este problema.

### AlphaEvolve está en la primera línea de tecnología (en el que AlphaEvolve encaja en la pila de fronteras)

| 系统 | 生成器 | 评估器 | 领域 | 成果示例 |
|---|---|---|---|---|
| AlphaEvolve | Gemini | 正确性 + 基准测试 | 算法、内核、调度器 | 48 次乘法的 4x4 矩阵乘法 |
| FunSearch（DeepMind，2023） | PaLM / Codey | 正确性 | 组合数学 | 帽集（Cap-set）下界 |
| AI Scientist v2（Sakana，第 5 课） | GPT/Claude | LLM 批评 + 实验 | 机器学习研究 | ICLR 研讨会论文 |
| Darwin Godel Machine（第 4 课） | 智能体支撑框架 | SWE-bench / Polyglot | 智能体代码 | SWE-bench 从 20% → 50% |

Las cuatro son variaciones de la misma configuración: generador + evaluador, ciclo de ejecución.

```figure
alphaevolve-loop
```

## 实际应用(Use It)

`code/main.py`En el problema de la regresión simbólica de los símbolos, se realiza el ciclo de la norma de la base de datos.

 observar:

- Lo mejor es cómo mejorar cada vez más.
- MAP-elite 网格 如何保留多样解, evitar el ciclo de recepción 到局部极小值──
- No hay que dejar de hacer pruebas, sólo en el ensayo de evaluación, cómo hacer que el ciclo sea demasiado adecuado.

## 交付成果(Envío)

`outputs/skill-evaluator-rigor-audit.md`¿Es en un nuevo ámbito considerar las condiciones previas del ciclo de AlphaEvolve: ¿El evaluador realmente puede capturar el fracaso que te preocupa?

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, recordó el mejor porcentaje de trayectorias,`--no-holdout`) re-transcursión, cuantificación y adaptación.

2. 阅读AlphaEvolve 论文第 3 节关于MAP-elite 网格的内容──为新问题(例如编译器优化过程,Compiler optimization passes) diseño capaz de mantener la búsqueda de características de la variedad 量描述符──

3. El resultado de la 48 veces multiplicada de la 4x4 矩阵 fue mejorado 56 años después en el 49 veces límite de Strassen.

4.  proponer un ámbito en el que AlphaEvolve se ha fracasado, identificando exactamente dónde ha fracasado el evaluador y sus causas

5. Para el campo familiar, escriba un instrumento de evaluación, que incluya a) condiciones de correcta ejecución, b) indicadores de rendimiento, c) deja reglas de producción de datos, d) al menos un control de la máquina de evaluación.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| AlphaEvolve | “DeepMind 的演化编程智能体” | Gemini + 程序数据库 + 机器可检查的评估器 |
| MAP-elites | “保留多样性的档案” | 以特征向量为键的网格，每格保存具有该描述符的最佳变体 |
| 岛模型（Island model） | “并行演化子种群” | 定期迁移的独立种群，防止过早收敛 |
| 可自动验证结果的评估器（Machine-checkable evaluator） | “确定性判定器” | LLM 无法伪造结果的单元测试、模拟器或基准测试，是该循环的前提 |
| 奖励投机（Reward hacking） | “优化度量而非目标” | 循环找到不执行预期任务也能最大化分数的方法 |
| 种子程序（Seed program） | “起点” | 循环从中演化的初始正确但次优程序 |
| 留出评估器（Held-out evaluator） | “LLM 从未见过的评估数据” | 在评估时生成输入，防止记忆 |

## 延伸阅读(Lea más)

- [Novikov 等（2025）：AlphaEvolve，用于科学和算法发现的编程智能体](https://arxiv.org/abs/2506.13131)El artículo completo:
- [DeepMind 的 AlphaEvolve 博客](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/):厂商文章,含成果──
- [AlphaEvolve 成果仓库](https://github.com/google-deepmind/alphaevolve_results): descubierto de algoritmos, incluyendo 48 veces multiplicada de 4x4 矩阵乘法。
- [Romera-Paredes 等（2023）：用 LLM 程序搜索获得数学发现（FunSearch）](https://www.nature.com/articles/s41586-023-06924-6)El sistema de trabajo.
- [Anthropic：负责任扩展政策 v3.0（2026 年 2 月）](https://anthropic.com/responsible-scaling-policy/rsp-v3-0)La autonomía de los evaluadores se encuentra en el marco de una investigación clave.
