# 将指示遵循作为对齐信号 (Según instrucciones como señal de alineación)

> 后续对基于人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的强化学习 (RHF) 后续对人类反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的反的

**Type:** Learn
**Languages:** Python (stdlib, toy three-stage pipeline), TypeScript
**Prerequisites:** 阶段 10 · 06（监督微调（SFT））、阶段 10 · 07（人类反馈强化学习（RLHF））、阶段 10 · 08（直接偏好优化（DPO））
**Time:** ~45 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar las tres fases de la línea de flujo de agua de la instrucción GPT, así como la función de pérdida de uso de cada etapa.
- Explicación de por qué el modelo 1.3B de instrucciones de micro-modularía superó el 175B GPT-3 en la evaluación de preferencias humanas.
- Explicar la tercera etapa de KL 惩罚在防范什么, así como por qué eliminarlo hará que el modelo se desvanezca en busca de comportamiento (Mode-seeking behavior) ⋅
- 描述对齐税 (imposto de alineación), así como el método PPO-ptx utilizado por Ouyang 等人 para aliviarlo.

## 问题(El problema)

预训语言模型补充全文,而不是回答问题──向GPT-3 提出编写一个反转列表的Python 函数,你常常会得到另一个提示词(Prompt), ya que la mayor parte del contenido de la distribución del entrenamiento es posterior a más páginas de texto── el modelo ha completado su propia tarea, pero esta tarea en sí misma no se opone──

Los experimentos de investigación de este problema han utilizado la preferencia humana como indicador de solución de un problema. El evaluador ha visto dos resultados completos y luego ha elegido uno mejor, el modelo de recompensa es el juicio del evaluador.

## 概念(El concepto)

### 阶段 1:监督微调 (Asignación de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad)

收集提示词与回答对, entre las cuales la respuesta debe ser el contenido escrito por alguien de buena intención.

El cambio que trae la SFT es que el modelo ahora responde a la pregunta, y no continúa escribiendo la pregunta. No ofrece que cuando muchas respuestas parecen razonables, el evaluador prefiera el mensaje de la respuesta.

### 阶段 2: modelo de recompensa (RM)

对于每一个提示词,从SFT 模型中采样 K 个补全结果,由标注员为它们排序──训练一个能够为任意提示词和回答对评分的奖励模型;对于 对于`y_w`Más que`y_l`Más bien, el mejor par de los resultados, es el siguiente:

```math
L_{\text{RM}} = -\log \sigma\big(r(x, y_w) - r(x, y_l)\big)
```

Éste es el caso de Bradley-Terry 成对偏好损失 (Perdida de preferencia pareja) ⋅ Premio modelo generalmente es iniciado por SFT 模型,并将语言模型头 (LM cabeza) sustituido por标量头 (标量头) ⋅ Scalar head (Scalar head) ⋅

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

### 阶段 3:带 KL 惩罚的 PPO(PPO con una multa KL)

定义以下目标函数:

```math
J(\pi) = \mathbb{E}_{x \sim D,\, y \sim \pi(\cdot \mid x)} \big[ r(x, y) \big] - \beta \, \mathrm{KL}\big(\pi(\cdot \mid x) \,\|\, \pi_{\text{SFT}}(\cdot \mid x)\big)
```

Utiliza PPO maximizar este objetivo.`pi`偏离SFT 策略过远──没有这个项,优化器就会找到对抗样本 (exemplos adversarios): Estas firmas tienen un puntaje muy alto en el modelo de recompensa, es porque el modelo de recompensa nunca las ha visto, y no porque los humanos realmente las prefieren──

El número de KL`beta`Es el superparámetro más importante de RLHF (Hyperparameter) ⋅ es demasiado bajo para que se produzca un aumento de la inversión, y es demasiado alto para que no se logre una mejoría de la SFT ⋅

### 对齐税 (la tasa de alineación)

Después de pasar por RLHF, el modelo fue más prefijado por los humanos, pero en el estándar de base de pruebas (BENCHMARK) SquAD、HellaSwag 和 DROP apareció una degradación de rendimiento.

```math
J_{\text{ptx}}(\pi) = J(\pi) + \gamma \, \mathbb{E}_{x \sim D_{\text{pretrain}}} \big[ \log \pi(x) \big]
```

PPO-ptx más tarde se convirtió en la práctica estándar.

### 结果(El resultado)

En aproximadamente el 70% de los casos, los marcadores prefieren 1.3B de InstructGPT ((SFT + RM + PPO-ptx), en lugar de 175B de base GPT-3── para el flujo de producción de la información oculta, esta diferencia también se ampliará── este número se manifiesta en dos puntos:

1. La capacidad de un modelo es de diferente dimensión. La capacidad de un modelo es más fuerte, la de un modelo de 1.3B es más alta, mientras que la preferencia de un marcador es más alta.
2. 能力下限由基础模型决定──你不能通过RLHF 让基础模型知道它从未见过的事实──

### ¿Por qué es este el punto de referencia para la Fase 18)

 Cada crítica en el curso posterior, está dirigida a una parte de esta línea de flujo de agua, incluyendo el premio投机(2o curso)  la optimización directa de preferencias                                                                                                                                                                                                                                          

```figure
al-instruct-pipeline
```

## 实际应用(Use It)

`code/main.py`Utiliza datos de preferencias de juguete para simular estas tres fases. La base de la estrategia es equivalente a una moneda en movimiento {A, B, C} con una posición de parcialidad. La primera fase de la SFT es de 200 palabras de sugerencia. La segunda fase se basa en 500 componentes para la clasificación de los modelos de premios Bradley-Terry. La tercera fase se ejecuta una simplificación de la PPO, y se suma a la actualización de la estrategia de la SFT.

需要观察的内容:

- Comparación`beta = 0.1`Con`beta = 0.0`时的奖励轨迹──
-  observar $\mathrm{KL}(\pi \Vert \pi_{\text{SFT}})$随着训练步数的变化──
- Comparado con la distribución final de movimientos y la preferencia de los marcadores.

## 交付成果(Envío)

本课生成                       `outputs/skill-instructgpt-explainer.md` Dado RLHF 流水线描述或论文摘要, se identificará qué fases de las tres fases se modificaron  cada etapa utiliza qué función de pérdida, así como si existe un programa de regulación de KL 惩罚或等效 (Regularizador) 

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`◊ configuración `beta = 0.0`, informe ejecutar 200 veces PPO 更新后的动作分布──用一段话解释寻模行为──

2. Modificar el modelo de recompensa, para que exista una desviación de +0,5 en la acción B, para simulación de la falta de recompensa.`beta = 0.1`¿Se puede evitar que la política de seguridad social se imponga en el futuro?`beta`¿Cuánto tiempo, este uso comenzó a manifestarse?

3. 阅读 Ouyang 等人的论文(arXiv:2203.02155)图 1──分别运行 1、5、20、100次 PPO 更新,并相对 SFT 模型测量偏好,复现标注员偏好曲线──

4. 论文第 4.3 节报告,1.3B de instrucciónGPT en aproximadamente 70% de casos gana sobre 175B de GPT-3──¿Por qué la proporción de victoria en palabras de producción ocultas, será mayor que las palabras de instrucción que el marcador mismo ha escrito?

5. En los mismos datos de preferencias, se sustituirá la pérdida de PPO por DPO (fase 10 · 08)  Comparar la pérdida de estrategia final con la pérdida de KL de SFT) y la pérdida final de la recompensa.

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 监督微调（SFT） | “指令微调” | 第 1 阶段：在提示词与回答对上使用交叉熵进行微调 |
| 奖励模型（Reward model） | “RM” | 以（提示词，回答）为输入的标量回归器，在成对标签上使用 Bradley-Terry 损失训练 |
| Bradley-Terry | “成对偏好损失” | $-\log \sigma(r_w - r_l)$；将成对排序转化为二分类 |
| KL 惩罚（KL penalty） | “正则化项” | `beta * KL(pi \|\| pi_SFT)`，使强化学习策略保持在 SFT 锚点附近 |
| PPO-ptx | “混入预训练的 PPO” | 将一部分预训练对数似然加入 PPO 目标，以抵消对齐税 |
| 对齐税（Alignment tax） | “RLHF 性能退化” | RLHF 之后，在非 RLHF 目标的标准基准测试上出现的性能下降 |
| 标注员偏好（Labeler preference） | “真实值” | 人类排序的样本；奖励模型是它的统计代理，而不是“人类价值观”的统计代理 |

## 延伸阅读(Lea más)

- [Ouyang 等：通过人类反馈训练语言模型遵循指令（Training language models to follow instructions with human feedback，arXiv:2203.02155）](https://arxiv.org/abs/2203.02155)En el caso de la RLHF, el proyecto de la RLHF es un proyecto de la RLHF.
- [Stiennon 等：从人类反馈中学习摘要生成（Learning to summarize from human feedback，arXiv:2009.01325）](https://arxiv.org/abs/2009.01325): utilizará el RLHF para la investigación pionera de resúmenes generados.
- [Christiano 等：从人类偏好中进行深度强化学习（Deep reinforcement learning from human preferences，arXiv:1706.03741）](https://arxiv.org/abs/1706.03741)Descripción formal de la formación inicial basada en la preferencia.
- [Bai 等：使用 RLHF 训练有帮助且无害的助手（Training a Helpful and Harmless Assistant with RLHF，arXiv:2204.05862）](https://arxiv.org/abs/2204.05862)La investigación de la investigación sobre la salud y la salud de los niños y niñas en el mundo de la salud y la salud de los niños y niñas en el mundo de la salud y la salud de los niños y niñas en el mundo de la salud y la salud de los niños y niñas en el mundo de la salud y la salud de los niños y niñas en el mundo de la salud y la salud de los niños y niñas en el mundo de la salud y la salud de los niños y niñas en el mundo de la salud y la salud de los niños y niñas en el mundo de la salud y la salud de los niños y niñas en la salud de los niños y las niñas en la salud de los niños y las niñas en la salud de los niños y las niñas en la salud de los niños y las niñas en la salud de los niños y las niñas en la salud de los niños y las niñas en la salud de los niños y las niñas en la salud de los niños en la infancia
