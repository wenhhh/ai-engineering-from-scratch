# 模型卡、系统卡与数据集卡(Modelo, Sistema y Dataset Cards)

> Tres tipos de formato de archivo constituyen un sistema de transparencia de IA. Mudeles de tarjetas, Mitchell, etc., 2019) equivalentes a etiquetas nutricionales del modelo, que contienen datos de entrenamiento, análisis cuantitativo, análisis ético y atención;Hugging Face  modelos de tarjetas sólo registra el 0,3% de la consideración ética, es decir, el valor medio y el microconsejo, como un elemento de lectura de los datos, febrero, febrero, febrero, febrero, 2018, CAACM) de préstamo de los elementos electrónicos, que contienen movimientos, componentes, procesos de recopilación, marcas, distribución y mantenimiento de información.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, model-card + datasheet + system-card generator)
**Prerequisites:** 阶段 18 · 18（安全框架（safety frameworks））、阶段 18 · 24（监管（regulatory））
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar Mitchell 等人 2019 original modelo card, así como Gebru 等人 2018 datos conjunto de información.
- Explicar la dimensión de los datos y la dimensión de los datos.
- Explicar el alcance del sistema y su alcance de cobertura de la terminal.
- 陈述三项 20242025年发展: producción automática, prueba de validación y informe de sostenibilidad

## 问题(El problema)

监管框架 (§ 24 课) y la política de seguridad de laboratorio (§ 18 课) requieren la presentación de documentos. El formato de los documentos va desde la presentación de modelos orientados al modelo, el desarrollo a los conjuntos de datos orientados a los modelos, el desarrollo a los sistemas orientados al sistema.

## 核心概念 (El concepto)

### 模型卡(Model Cards,Mitchell etc., 2019)

Incluye las siguientes partes:
- 模型详情──
- 预期用途。
- Factor, es decir, la evaluación de las características de la población o factores ambientales relacionados.
- Indicación:
-  evaluación de datos 
-                                                                                                                                                                                                                                                               
- 定量分析, según los factores relacionados
- 伦理考量.
- Atención y recomendaciones.

采用问题:Oreamuno 等人 2023 模型卡对 Hugging Face 模型卡的审计发现, sólo el 0,3% 记录了伦理考量──

### Número de datos de los conjuntos de datos, febrero etc., 2018)

Se utiliza el formulario de componentes electrónicos, incluyendo las siguientes secciones:
- 动机,即为什么创建这个数据集──
- 组成, es decir, que contiene lo que.
- 收集流程, es decir, cómo reunir datos.
- 标注,如适用──
- Uso, incluido uso previsto, uso prohibido y riesgo.
- ¿Qué pasa?
- ¿Qué es eso?

论文于2021发表于CACM──数据集说明书是上游文档;模型卡依赖说明书的准确性──

### Número de datos de las tarjetas de datos, Pushkarna etc, Google, 2022)

Adopta detalles de la división de la estructura modular, y tiene tres niveles de observación:
- **远观层（Telescopic）。**面向非专家的高层概述──
- **中观层（Periscopic）。**面向机器学习实践者中层总览──
- **微观层（Microscopic）。**面向审计员详细特征级档档――

Su marco de objetos de frontera significa: diferentes lectores extraen diferentes información del mismo archivo.

### 系统卡(Cartas del sistema)

范围是端到端 AI 系统, incluyendo modelos, herramientas de seguridad y implementación en la siguiente página.
- Capacidad de seguridad.
- 提示词注入防护──
- Datos de la investigación
- Conforme a las declaraciones de valores humanos.
- 事件响应.

相关工作包括 Sidhpurwala 2024 年及 Meta 的系统级透明度研究──信任蓝图(arXiv:2509.20394) 将系统卡形式化,作为模型卡在部署层的补充──

### 20242025 años de desarrollo (de 2024 a 2025)

- **CardGen（Liu 等，2024）。** A través de la LLM Automatic Generating Model Card; en el estándar de Mitchell 2019, el informe tiene una objetividad superior a muchas cartas escritas por la gente.
- **下载量相关性（Download Correlation，Liang 等，2024）。**详尽模型卡与HF下载率最高提高29% 相关,说明采用压力如今也来自市场,而不是仅来自合规――
- **Laminator（Duddu 等，2024）。**通过硬件可信执行环境 (TEE) o firma clave proporciona una prueba de validación, para que el modelo pueda llevar pruebas de declaraciones, no sólo declaraciones en sí misma.
- **可持续性（Sustainability，Jouneaux 等，2025 年 7 月）。** aumentar el consumo de carbono, agua y energía en el cálculo, y surgiron los estándares ISO relacionados.
- **监管卡片（Regulatory Cards）。**La Comisión Europea ha aprobado el proyecto de ley de inteligencia artificial (AIEA) (n.o 24).

### En la fase 18 se encuentra donde se encuentra en la fase 18

Se trata de un proyecto de investigación y desarrollo de datos que se desarrolla en el ámbito de la gestión de datos y de la gestión de datos.

```figure
an-card-scopes
```

## 动手使用(Use It)

`code/main.py`Para la implementación de los juegos se genera el modelo mínimo de tarjetas, los datos y los sistemas de tarjetas. Cada archivo sigue la estructura de los capítulos clásicos.

## 交付成果(Envío)

本课产 出  `outputs/skill-card-audit.md` una determinada tarjeta de modelo, un manual de conjunto de datos o una tarjeta de sistema, que cubra la situación de la sección de auditoría, si el valor es un grupo, y si existe una prueba verificable.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Revisar las tarjetas generadas, señalar el contenido débil, sólo ocupar parte del contenido, y explicar qué evidencia puede llenarlas.

2. Para aumentar la cobertura de dos grupos demográficos de análisis de la cantidad de grupos de población (§ 20 课)

3. 阅读Oreamuno 等人. El estudio del año 2023 sobre el 0.3% 采用率── propone una modificación estructural a las normas del modelo de la carta, para mejorar la adopción de la parte de la evaluación ética──

4. Laminator(Duddu等,2024) utiliza TEE 提供可验证证明──设计一个携带评估结果密码学证明的模型卡字段,并说明验证者的角色──

5. Para un proyecto o una hipótesis de implementación de un sistema de escritura, tenga en cuenta que el sistema es un sistema y no un modelo.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 模型卡（Model Card） | “Mitchell 卡片” | Mitchell 等人 2019 年提出的机器学习模型标准文档 |
| 数据集说明书（Datasheet） | “Gebru 说明书” | Gebru 等人 2018 年提出的数据集标准文档 |
| 数据卡（Data Card） | “Pushkarna 卡片” | Google 2022 年提出的模块化分层数据文档 |
| 系统卡（System Card） | “部署卡片” | 包含安全工具栈的端到端 AI 系统文档 |
| 边界对象（Boundary Object） | “不同读者，同一文档” | 数据卡的框架：同一文档服务多种受众 |
| 可验证证明（Verifiable Attestation） | “Laminator 证明” | 附在文档声明上的密码学或 TEE 证明 |
| 可持续性字段（Sustainability Field） | “碳／水足迹” | 2025 年开始出现的环境核算字段 |

## 延伸阅读(Lea más)

- [Mitchell 等 —《用于模型报告的模型卡》（arXiv:1810.03993，FAT* 2019）](https://arxiv.org/abs/1810.03993) 经典模型卡
- [Gebru 等 —《数据集说明书》（CACM 2021，arXiv:1803.09010）](https://arxiv.org/abs/1803.09010) Datos y documentos
- [Pushkarna 等 — 数据卡（Google，2022）](https://arxiv.org/abs/2204.01075) Categorías de datos
- [Sidhpurwala 等 —《信任蓝图》（arXiv:2509.20394）](https://arxiv.org/abs/2509.20394)Formalización de la carta
