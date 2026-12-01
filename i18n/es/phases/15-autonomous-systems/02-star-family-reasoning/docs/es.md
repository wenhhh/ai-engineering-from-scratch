# STAR、V-STAR、Quiet-STAR:自学推理(Rasonamiento autodidacta)

> El último ciclo de auto-reforma se encuentra en base a la racionalidad (Rationale) interna: el modelo genera una cadena de ideas, se mantiene en la cadena de respuestas correctas, se vuelve a modificar en estas cadenas.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，自举循环模拟器）
**Prerequisites:** 阶段 13 · 01-03（推理与思维链，Reasoning and CoT），阶段 15 · 01（长时程智能体的背景，long-horizon framing）
**Time:** ~60 分钟

## 问题(El problema)

El método directo de la teoría del modelo es recoger el trayecto de la teoría escrita por el hombre. Esto es costoso y lento, y también está limitado a la voluntad de la gente de escribir cuánto pensamiento de alta calidad.

STaR(Self-School Suggestion, Self-Teached Reasoner, Zelikman etc., 2022) planteó un problema: ¿podría hacer que el modelo genere sugestiones de forma automática, y volver a evaluar las respuestas conocidas?

1. 采样一条推理轨迹及答案──
2. La respuesta final es correcta, pero no se deja.
3. En el trayecto de conservación
4. ¿Qué es eso?

Es realmente efectivo: no se necesita un nuevo marcado artificial, la GSM8K y el rendimiento de CommonsenseQA se han mejorado. Pero existe un ciclo de desviación interna: siempre que se obtenga la respuesta correcta, la hipótesis se mantiene, independientemente de si la hipótesis en sí misma es razonable.

## 概念(El concepto)

### STaR: de efectivo resultados de auto-举(bootstrap en lo que funcionó)

Desde un modelo básico con una capacidad de raciocinio más débil, para cada entrenamiento se toma la base y la respuesta de la base de raciocinio. Si la respuesta coincide con la etiqueta, se conserva la base de raciocinio.

Un cambio es importante: si el modelo siempre no responde a un problema, el ciclo no puede aprender de él.**事后合理化（Rationalization）**Para el problema del fracaso, se inyectará la respuesta correcta como sugerencia, se requiere que el modelo genere la base de la racionalización de la respuesta.

El resultado de este estudio fue que el modelo de base de GPT-J en GSM8K aumentó de 5.8% a 10.7%, absolutamente aumentó de aproximadamente 5 个百分点. En CommonsenseQA, el GPT-J 6B de la formación de STaR alcanzó el 72.5%, cerca del GPT-3 175B de la formación de GPT-175B, aproximadamente 73%; el último fue de aproximadamente 30x, y utilizó el método de cálculo de la formación de marcas artificiales.

### V-STaR: us DPO 训练验证器 (entrenar a un verificador con DPO)

STaR 丢弃错误的推理依据──Hosseini 等(2024) note, estas también son datos: cada contraparte 推理依据、是否正确)都能训练验证器──他们对正确和错误解答同时使用直接偏好优化(Direct Preference Optimization,DPO),构建排序器──推理时采样 N 条推理依据,选验证器排名最高的一条──

报告的增益:相比较前自我改进基线,GSM8K 和 MATH 提高 +4至 +17个百分点; la mayor parte de los beneficios provienen de la evaluación y selección de los probadores, en lugar de los generadores de micro-modificación posteriores.

### Quiet-STaR:逐词元内部推理依据 (por símbolo de racionalidades internas)

Zelikman 等(2024) pregunta: Si el modelo no se encuentra solo entre el problema y la respuesta, sino en cada palabra de posición de aprendizaje generando una pequeña base de raciocinio interno, ¿cómo? Quiet-STaR  entrenamiento modelo en cada predicción palabra de aprendizaje antes de emitir ideas ocultas, luego a través del aprendizaje de la carga obtenida, se considerará la predicción de ideas y la combinación de predicción de base.

Resultado: No se necesita una pequeña modificación de tareas específicas, el rendimiento en GSM8K aumentó del 5.9% al 10.9%, en CommonsenseQA aumentó del 36.3% al 47.2% [...]. Estos son todos un aumento absoluto en el valor numérico.

### Tres personas por qué tienen un problema común de seguridad

Tres métodos utilizan la respuesta final como señal de gradiente. Se consigue una respuesta correcta mediante la hipótesis errónea, por ejemplo, mediante el uso de un método de agilidad, conjetura o un modelo de generalización imprevista.

El verificador de V-STaR utiliza el mismo conjunto de entrenamientos de etiquetas, pero puede utilizar el mismo conjunto de etiquetas, preferir el formato bonito de la errores de la hipótesis, y no la incertidumbre sincero.

### Por comparación

| 方法 | 训练信号 | 推理成本 | 数据浪费 | 已知失效模式 |
|---|---|---|---|---|
| STaR | 正确则保留（推理依据、答案） | 1x | 丢弃所有错误推理依据 | 捷径推理依据 |
| STaR + 合理化 | 上述机制 + 提示正确答案后重试 | 1x | 较少 | 合理化依据可能不可信 |
| V-STaR | STaR + 用两类数据训练的 DPO 验证器 | Nx（best-of-N） | 很少 | 验证器可能强化自信的错误 |
| Quiet-STaR | 逐词元推理依据 + 混合权重 | 1.5-3x | 很少 | 仍是以答案为条件的梯度 |

### En 2026 años de tecnología中的位置 (donde se encuentra en la pila 2026)

STaR  no es nuevo, pero su modelo aparece de nuevo en 2025-2026 años.  En el campo de la matemática, RL, como DeepSeek-R1  Kimi-k1.5 ), es el modelo de recompensas de proceso  Lightman ,2023; OpenAI 让我们逐步验证) es el proceso de supervisión de un reemplazo.

Comprender el STaR, estos métodos se pueden implementar. Es el ciclo de auto-reforma más pequeño posible.

```figure
reflection-loop
```

## 实际应用(Use It)

`code/main.py`En el juego de cálculo en el trabajo de la operación de la simulación de la STAR ciclo.

- 准确率 cómo se incrementa la tasa de cambio
- 捷径如何混入:模拟器包含偷推理依类,40% de las veces puede responder a, pero la generalización es muy diferente.
- 验证器 (V-STaR 风格) ¿Cómo ayudar en el proceso de formación, pero no puede eliminar completamente los métodos introducidos en el entrenamiento?

## 交付成果(Envío)

`outputs/skill-star-loop-reviewer.md` ayudarle a revisar el plan de autoaprendizaje antes de entrenar 

## 练习(Ejercicios)

1. 运行模拟器,将捷径频率先设为零,再设为0.4――¿Cuánta diferencia hay entre las dos operaciones en la distribución de entrenamiento, en la cual la precisión alcanza > 90%, y la precisión final?

2. 给模拟器增加留下的OOD 测试―― de diferentes distribuciones extracción de problemas, evaluar el modelo posterior en la distribución y en el conjunto de OOD 集合, cuantificar la diferencia―

3. 阅读 Quiet-STaR 论文(arXiv:2403.09629) 第 3 节──分别用三句话解释思考结束词元与混合权重头──

4. En la actualidad, el sistema de control de procesos de la retención de filtros y de recompensas independientes en cada paso de la evaluación, señala la diferencia de costos de marca y la posible diferencia de calidad.

5.  diseñar un modelo capaz de captar la implementación de la metodología de evaluación  no necesariamente perfecto, pero debe ser capaz de romper la metodología más simple de fortalecer el ciclo de STaR

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| STaR | “自学推理器（Self-Taught Reasoner）” | 在模型生成且得到正确答案的推理依据上微调，反复进行 |
| 事后合理化（Rationalization） | “提示后重试” | 对基础模型失败的问题注入正确答案，重新提示生成推理依据 |
| V-STaR | “验证器 STaR” | 在正确和错误推理依据上用 DPO 训练验证器，用于推理时选择 |
| Quiet-STaR | “逐词元推理依据” | 在每个词元位置生成隐藏想法，与基线预测混合 |
| 答案条件梯度（Answer-conditioned gradient） | “基于结果的信号” | 训练循环奖励最终答案，而非推理步骤 |
| 过程奖励模型（Process reward model） | “步骤级验证器” | 按每步正确性而非最终结果训练的奖励模型，与 STaR 相对 |
| 捷径推理依据（Shortcut rationale） | “答案对，推理错” | 通过不可泛化的模式得到标签的推理依据；STaR 会保留它们 |

## 延伸阅读(Lea más)

- [Zelikman 等（2022）：STaR，用推理自举推理](https://arxiv.org/abs/2203.14465):原始论文──
- [Hosseini 等（2024）：V-STaR，为自学推理器训练验证器](https://arxiv.org/abs/2402.06457)El número de personas que han recibido la información se ha incrementado en un número de personas que han recibido la información.
- [Zelikman 等（2024）：Quiet-STaR，语言模型能教自己先想后说](https://arxiv.org/abs/2403.09629):逐词元内部推理依据──
- [Lightman 等（2023）：让我们逐步验证](https://arxiv.org/abs/2305.20050)El proceso de recompensa es un modelo de cambio.
- [DeepSeek-R1 论文（arXiv:2501.12948）](https://arxiv.org/abs/2501.12948)En el trabajo de prueba, hacer una formación de fuerza, extender el STaR a un modelo de formación de vanguardia.
