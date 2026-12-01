# 可扩展监督与弱到强泛化 (Supervisión escalable y generalización de débil a fuerte)

> Burns 等人(OpenAI Superalignment,弱到强泛化,Weak-to-Strong Generalization,2023) propone una configuración de estudio de agencia sobre el problema de superalignamiento: utilizar etiquetas de micro调强模型 generadas por modelos más débiles. Si el modelo fuerte puede generalizarse correctamente desde la supervisión débil imperfecta, el método de superalignamiento de la escala de la capacidad humana actual podría extenderse a un sistema superhumano.

**Type:** Learn
**Languages:** Python (stdlib, W2SG gap simulator), TypeScript
**Prerequisites:** 阶段 18 · 01（指令遵循（instruction-following））、阶段 18 · 10（AI 控制（AI Control））、阶段 09（强化学习基础（RL foundations））
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Definir la expansión de la supervisión y la debilidad a la fortalecimiento, y explicar cómo se complementan.
- 描述 Burns 等人 2023 años de experimentación, es decir, el uso de GPT-2 标签微调 GPT-4──
- 解释 rendimiento diferenza recuperación tasa de rendimiento Gap Recovered,PGR) indicador y su contenido de medición.
- Expresar tres mecanismos principales de supervisión ampliables, es decir, el debate, la recomposición de la recompensa y la descomposición de tareas, y en particular, el análisis de un punto positivo.

## 问题(El problema)

Hasta el momento, cada tipo de control de la fase 18 se supone que los supervisores pueden evaluar el comportamiento del modelo. Cuando el modelo supera las capacidades humanas, los supervisores se vuelven un componente débil.

Burns  et al. lo convertirán en un establecimiento práctico operable: con un modelo débil supervisar un modelo fuerte, un modelo fuerte de medición conserva muchas capacidades bajo la supervisión débil. Esto no es una solución super-ajustada, sino que nos permite medir el indicador de agencia del progreso.

## 概念(El concepto)

### W2SG:Purgas etc. configuración de los demás

- 弱模型:GPT-2 级别──
- 强模型:GPT-4 级别──
- 目標:强模型 GPT-4 在任务上的能力上限──

步骤:
1. 获取弱模型在任务上的零样本(Zero-shot)预测──
2. En los datos de los modelos débiles se etiqueta un modelo de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de modelaje de
3. 测微调后强模型的准确率──

基线包括 weak model's own accuracy rate, así como los modelos fuertes bajo la supervisión de los estándares de etiquetas de oro.

差距指标为性能差距恢复率 (PGR) = (finado - débil) / (céfalo - débil) ――PGR 为表示 1.0弱监督完全弥补了差距;PGR 为 0 表示弱监督没有帮助──

### Burns etc. de los resultados empíricos

En el tratamiento de lenguaje natural (NLP) ̳, el PGR 始终为正:强模型能泛化,超越弱监督者的错误── diferentes tareas de PGR de aproximadamente 20% a aproximadamente 80% 不等──强模型从不完美标中理解目标任务,再用预训先验补充──

Las quemaduras 等人指出的限制:
- La diferencia de fuerza débil es la diferencia de capacidad, no de la diferencia de la misma. El modelo débil ya está en la misma; el modelo superhumano real puede ser el de la misma, pero la diferencia de capacidad de ambos grupos es mucho mayor.
- La generalización del modelo fuerte puede ser más de la experiencia de la tarea, en lugar de la recuperación de la verdad.
- El potencial de conocimiento del modelo de inducción es un verdadero problema, la medición de la RPG es una práctica concreta realizada.

### • la supervisión escalable: tres mecanismos)

- **辩论（Debate，Irving 等，2018）。**两个 ejemplos de U                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
- **递归奖励建模（Recursive Reward Modeling，Leike 等，2018）。**U  ayudar a la formación humana U + 1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
- **任务分解（Task Decomposition，Christiano、Shlegeris、Amodei，2018）。**递归地将困难任务分解为可由人类检查的子任务―― 这假设任务可分解――

Cada mecanismo ha hecho suposiciones sobre la estructura de tareas o los componentes intermedios.

### ¿Por qué la supervisión escalable y la supervisión W2SG son complementarias)

可扩展监督提高监督者实际提供的信号质量──
El W2SG                                                                                                                                                                                                                                                             

El debate ayuda a la generalización de débil a fuerte,arXiv:2501.13124) se combinarán: el protocolo de debate proporciona mejores marcas débiles, reutiliza estos marcos para entrenar un modelo fuerte.

### 组织变动(El drama organizacional)

Jan Leike  dejó OpenAI  Join Anthropic 后,OpenAI's Super alignment 团队于 2024年 5月解散──可扩展监督、W2SG 和自动化对齐研究等方向, continuar en el laboratorio antropológico 及学术推进, incluyendo MATS(第28 课)、Redwood(第10 课)、Apollo(第8 课) y METR(第28 课) ─ la estructura de la organización ha cambiado, los problemas de investigación no han cambiado──

### En la fase 18 de la fase 18 de la posición de la fase 18

Sección 610 课在 U不可信的假设下描述威胁与防御范式. Sección 11 课是主动改进范式:让监督者足够强,能够验证 U 的对齐. Sección 12 课后转向对抗评估的实用工具. Sección 11 课后, se trata de una evaluación de la amenaza y la defensa.

```figure
scalable-oversight
```

## 实际应用(Use It)

`code/main.py`En tareas de composición simula W2SG 微调── la tasa de precisión de marcadores débiles es del 70%, con errores estructurales; el modelo fuerte está limitado al 95% en la capacidad bajo la etiqueta estándar oro── comparar modelos de pgr, y supervisión de modelos de pgr y modelos de pgr en la etiqueta baja.

## 交付成果(Envío)

本课生成                       `outputs/skill-w2sg-pgr.md` En el caso de la supervisión, se puede identificar a los supervisores débiles, los modelos y la calidad de supervisión, calcular o exigir un PGR.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Report debilidad = PGR de 0,60、0,70、0,80 时, explica la forma de la curva de PGR ⋅

2. Modificar el marcador débil, lo que lo hace con errores estructurales, por ejemplo, en una categoría de entrada específica, siempre se ha producido un error.

3. 阅读Burns 等人 2023 论文 第 4.3 节的 NLP 任务──复现置信度辅助损失的直觉: Cuando el modelo fuerte es más claro que el debilitado, ¿quién ocupa el viento?

4. Para el diseño de tareas de ingeniería de software, se combina el debate y el protocolo de supervisión de descomposición de tareas. Se señala un modelo de falla de cada componente, y se explica cómo el conjunto resuelve o no puede resolver estos problemas.

5. Explicar qué evidencia es la falsa  debilidad a la generalización fuerte es la idea de un camino a la perfección de la superposición .

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 可扩展监督（Scalable oversight） | “让监督者更强” | 提高监督者评估更强模型能力的机制 |
| 弱到强泛化（W2SG） | “弱者监督强者” | 在弱标签上微调强模型，并测量恢复的能力 |
| 性能差距恢复率（PGR） | “恢复的性能差距” | (fine-tuned - weak) / (ceiling - weak)；1.0 表示完全弥补，0 表示无帮助 |
| 辩论（Debate） | “两个 U 实例争辩” | 弱评判者在两个 U 辩护者之间作出选择的可扩展监督机制 |
| 递归奖励建模（RRM） | “递归奖励建模” | U 帮助训练 U+1 的奖励模型，监督者能力跟随 U |
| 任务分解（Task decomposition） | “由人类检查的子任务” | 递归地将困难任务拆成可由人类验证的子任务 |
| 超级对齐（Superalignment） | “对齐超人 AI” | 研究如何对齐人类无法直接评估的模型 |

## 延伸阅读(Lea más)

- [Burns 等：弱到强泛化（Weak-to-Strong Generalization，OpenAI 2023）](https://openai.com/index/weak-to-strong-generalization/)El proyecto de ley de la Unión Europea (UE) se ha desarrollado en el marco de la política de la Unión Europea.
- [Irving、Christiano、Amodei：通过辩论实现 AI 安全（AI safety via debate，arXiv:1805.00899）](https://arxiv.org/abs/1805.00899)El mecanismo de debate
- [Leike 等：通过奖励建模实现可扩展智能体对齐（Scalable agent alignment via reward modeling，arXiv:1811.07871）](https://arxiv.org/abs/1811.07871)El premio de regreso
- [Khan 等：与更有说服力的大语言模型辩论会带来更真实的答案（Debating with More Persuasive LLMs Leads to More Truthful Answers，arXiv:2402.06782）](https://arxiv.org/abs/2402.06782):2024 sobre el debate más fuerte
- [Lang 等：辩论有助于弱到强泛化（Debate Helps Weak-to-Strong Generalization，arXiv:2501.13124）](https://arxiv.org/abs/2501.13124):2025 将辩论与W2SG 结合的研究──
