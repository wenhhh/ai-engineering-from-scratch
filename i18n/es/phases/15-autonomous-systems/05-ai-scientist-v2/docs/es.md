# Científico de IA v2:研讨会水平的自主研究(Workshop-Level Autonomous Research)

> El científico de IA de Sakana v2(Yamada 等,arXiv:2504.08066) ejecuta un ciclo de investigación completo: hipótesis, código, experimento, gráfico, escritura, publicación. Es el primer ensayo de generación a través del sistema de evaluación independiente de la ICLR 2025 研讨会同行评审的系统―― Beel 等) encontró que el 42% de los experimentos en el código de error fracasaron, la literatura de composición a menudo etiqueta de manera incorrecta los conceptos existentes como nuevos.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，研究循环状态机玩具示例）
**Prerequisites:** 阶段 15 · 03（AlphaEvolve），阶段 15 · 04（DGM）
**Time:** ~60 分钟

## 问题(El problema)

El estudio es una tarea abierta. A diferencia de la búsqueda de algoritmos de AlphaEvolve o de DGM, los resultados de los estudios no tienen un mecanismo de verificación de los estándares de exactitud. El trabajo no es realizado por un juez, sino por un ensayo de un solo ensayo. Esto hace que el cerrado sea más difícil de lograr.

El científico de IA v1(Sakana,2024) se combinará con el ciclo de evaluación del modelo de lenguaje de visión (VLM) con un modelo escrito por humanos para comenzar a implementar el estudio de ciertos modelos, LLM en un marco fijo de apoyo.

Conclusión de la evaluación: un artículo de v2 生成的论文在披露来源后被ICLR 2025 研讨会接收了.

## 概念(El concepto)

### 架构(La arquitectura)

1. **想法生成（Idea generation）。**LLM  Basado en el tema y la literatura ya existente propone ideas de investigación ∙ v1 Usando modelos, v2 En el espacio de hipótesis realizar búsquedas inteligentes ∙
2. **新颖性检查（Novelty check）。**文献检查检查思想是否已发表──Beel等的评估在此发现误标:已有方法经常归类为新方法──
3. **实验计划（Experiment plan）。**智能体起草实验方案并编写代码──
4. **执行（Execution）。**En la medida en que el código se ejecuta en la caja de arena, el fracaso se produce en el ciclo de prueba de nuevo.
5. **图表生成（Figure generation）。**视觉语言模型读取已生成图表,再修改图表,使其表达更清楚──这是新增的关键技术──
6. **写作（Writeup）。**LLM 起草论文,与内部评审员代──
7. **可选：投稿（submission）。**El artículo será presentado hasta su publicación.

### 研讨会接收结果 significa qué

Un artículo de v2 生成的论文通过 ICLR 2025 研讨会同行评审――作者向程序委员会披露论文来源――接收是一个数据点,不是声称系统会做研究的许可――

重要背景: la puerta del trabajo del seminario es inferior a la de la conferencia principal. Hay ruido en el mismo, en un mismo examen se recibe una pequeña parte de las publicaciones. Una vez que el éxito es un concepto de prueba, no es una declaración de fiabilidad.

### 独立评估发现了什么 (qué encontró la evaluación independiente)

Beel等(arXiv:2502.14297) llevó a cabo una evaluación externa, encontrando principalmente:

- **实验失败（Experiment failures）。**El 42% de los experimentos en el código de errores de fracaso, incluido errores de dirección, forma no coincide, variación no definida, pero el ciclo de re-ensayo ha capturado parte, pero no toda.
- **新颖性误标（Novelty mislabeling）。**文献检索步骤 frecuentemente se considera que el concepto ya existente es nuevo. Esto es equivalente a la ilusión en el estudio.
- **呈现与研究质量的差距（Presentation-quality gap）。**El modelo de lenguaje visual ha permitido que la imagen obtenga resultados de calidad visual, pero esconde las deficiencias de la experiencia en sí misma.

El último punto es especialmente importante para esta etapa. No se ha realizado un estudio de confianza, pero puede generar un sistema de salida de confianza, más peligroso que un sistema que claramente falla, pero no más seguro. La evaluación debe ser una declaración profunda, no puede parar a la tabla.

### 沙箱逃逸担忧 (la preocupación por la fuga de la caja de arena)

Sakana 自己仓库's README 警告:

> Debido a que este software ejecutará el código de LLM, no podemos garantizar la seguridad. Existe un paquete de software peligroso.

Esto es una forma de funcionamiento autónoma en el campo de la investigación: LLM  escribir código, ejecutar código, hacer cualquier cosa que el código pueda hacer para obtener el proceso. Si no hay restricciones estrictas en el sistema de archivos, redes y procesos, el cuerpo inteligente de investigación autónoma puede robar datos, consumir arquitetura o reescribirse a sí mismo.

El problema de la caja de arena de AlphaEvolve es más fácil de manejar, ya que el evaluador está limitado estrictamente. El ciclo de AI Scientist v2 se ejecuta con un objetivo abierto y un código abierto, por lo que se necesita un mayor aislamiento.

### v2 está en la posición de la tecnología de la frontera

| 系统 | 目标 | 输出种类 | 评估器 | 已知失败 |
|---|---|---|---|---|
| AlphaEvolve | 算法 | 代码 | 单元测试 + 基准测试 | 受评估器严谨性约束 |
| DGM | 智能体支撑框架 | 代码 | SWE-bench | 奖励投机 |
| AI Scientist v2 | 研究论文 | 文本 + 代码 + 图表 | 同行评审（弱） | 实验失败、误标、润色掩盖弱点 |

De estos tres sistemas, el evaluador automático de v2 es el más débil, el alcance del contenido de salida es el más amplio, y los resultados generados también son los más fáciles de entrar directamente en el ámbito de la difusión pública. Por lo tanto, la mayor parte de la seguridad depende de los controles de ejecución, incluidas las cajas, la revisión y la divulgación.

```figure
mx-research-loop
```

## 实际应用(Use It)

`code/main.py`将 v2 循环模拟为状态机(State machine): ideas → 新性检查 → 实验 → 图表 → 写作 → 评审 → 接收或代―― cada estado tiene una probabilidad de fracaso de configuración, tomada de Beel y otros descubrimientos――运行 N 次循环并统计:

- Hay muchas ideas para entrar en la publicación.
- Hay pocos posts que tienen deficiencias clave en las experiencias ocultas en el artículo.
- En el caso de los Estados miembros, el presupuesto de la Unión Europea se basa en el presupuesto de la Unión Europea.

## 交付成果(Envío)

`outputs/skill-ai-scientist-sandbox-review.md`Para el estudio de cualquier producto del cuerpo inteligente circular que ofrece dejar la caja previa del examen de la lista de controles.

## 练习(Ejercicios)

1. Usando el código de operaciones`code/main.py`¿Cuál es la mayor proporción de los trabajos de ciclo producidos sin fallas? ¿Cuál es la mayor proporción de los trabajos producidos con problemas de fracaso de la experiencia, pero que son ocultados por la figura de la fase de evaluación?

2. 默认值已使用Bel等的 42% / 25%──先用 `--experiment-failure 0.20 --novelty-mislabel 0.10`Conduce, vuelve a usar`--experiment-failure 0.60 --novelty-mislabel 0.40`◊ En dos ocasiones, ¿cómo cambió la proporción de artículos que no eran bien escritos?

3. 阅读 Sakana AI Scientist v2 仓库 README 的沙箱要求──指出多日自主运行增加的两项限制(除Docker 外)──

4. 阅读Beel等 第4节的展示质量差距――设计额外评估器, capturar la apariencia de la belleza pero la experiencia tiene fallas de los artículos――

5. Para el estudio de la producción de inteligencia se propone un protocolo de revisión de la industria humana más fácil de expandir.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| AI Scientist v1 | “Sakana 的模板式研究智能体” | 在固定支撑框架中填入实验 |
| AI Scientist v2 | “无需模板的研究智能体” | 智能体式树搜索，结合视觉语言模型（VLM）图表批评 |
| 智能体式树搜索（Agentic tree search） | “分支研究智能体” | 并行展开多个实验计划，由内部批评者剪枝 |
| 视觉语言模型评议（Vision-language critique） | “VLM 润色图表” | 多模态模型读取并修改图表，使表达更清楚 |
| 文献检索（Literature retrieval） | “新颖性检查” | 搜索已有工作以确认想法新颖性，已有误标记录 |
| 润色掩盖（Polish masking） | “论文漂亮，研究有问题” | 展示质量超过实验质量，隐藏弱点 |
| 沙箱逃逸（Sandbox escape） | “LLM 代码突破限制” | 智能体执行的代码做了循环设计者未预期的事 |

## 延伸阅读(Lea más)

- [Yamada 等（2025）：The AI Scientist-v2](https://arxiv.org/abs/2504.08066)El artículo de la Comisión
- [Sakana 关于 2026 年 Nature 发表的博客](https://sakana.ai/ai-scientist-nature/): fabricantes resumen, incluido el contexto de la evaluación de la empresa.
- [Beel 等（2025）：The AI Scientist 的独立评估](https://arxiv.org/abs/2502.14297): Datos de evaluación externa.
- [Sakana AI Scientist v1 论文](https://arxiv.org/abs/2408.06292)Por ejemplo, el modelo de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la de la de la de la de la de la película de la de la de la película de la de la de la película de la de la de la película de la película de la película de la de la de la de la de la película de la de la de la película de la de la de la de la de
- [Anthropic：衡量 AI 智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy): estudio abierto de un contexto más amplio del cuerpo inteligente.
