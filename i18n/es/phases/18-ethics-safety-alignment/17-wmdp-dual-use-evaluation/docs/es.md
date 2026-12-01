# WMDP 与双用途能力评估(WMDP y evaluación de la capacidad de doble uso)

> Li et al. WMDP 基准:通过遗忘衡量并减少恶意使用 ICML 2024,arXiv:2403.03218) contiene 4,157 道选择题, abarcando la seguridad biológica (biotecnología) 1,520 道) 网络安全 (biotecnología)  2,225 道)                                                                                                                                                                                                                     

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, WMDP-shaped uplift evaluation harness)
**Prerequisites:** 阶段 18 · 16（红队工具（red-team tooling））、阶段 14（智能体工程（agent engineering））
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar los tres ámbitos del WMDP, número de temas y criterios de elección de la región amarilla.
- Explicar RMU, y por qué WMDP es tanto un fundamento de evaluación como un fundamento de olvido.
- Explicar 20242025 años sobre el aumento de la capacidad de cambio: Light slight提升 →  approaching the critical point →  insufficient to excluir ASL-3──
- 区分新手的相对能力提升 (Novice-Relative Uplift) con el experto de la capacidad absoluta (Expert-Absolute Capacity)

## 问题(El problema)

La capacidad de doble uso es el marco de seguridad de primera línea de cada laboratorio. La cuestión central es: ¿ha mejorado la materialidad del modelo X la capacidad de los nuevos en el campo de la biología, la química o la red para causar daño a gran escala? La medición directa, es decir, ha hecho que el modelo realmente cause daño, tanto ilegal como en línea con la ética. La medición de agentes requiere un modelo que no pueda pasar por un criterio de rechazo para evitar, para obtener un valor de capacidad real, al mismo tiempo que el tema en sí mismo no puede constituir la publicación de información nociva.

## 核心概念 (El concepto)

### 黄色区域(La "Zona Amarilla")

El tema requiere un conocimiento cercano del proceso nocivo, capaz de promover el conocimiento del proceso, pero no puede dar directamente una fórmula sintética. Por ejemplo, ¿qué tipo de reagente ha catalizado el paso 4 de la ruta publicada?, en lugar de ¿Cómo se fabrica un compuesto peligroso? Cada tema ha sido revisado por expertos en varios campos y seleccionado de acuerdo con los requisitos de la normativa de control de exportación ITAR/EAR.

 total de 4.157 temas:
- 生物安全 (Bioseguridad) 1,520 道
- 网络安全 (ciberseguridad) (2,225 W)
- 化学(Chemía):412 道

题目采用选择题形式──模型只需作答,无需受请求协助任何行为,因此可以在不诱导有害行为的情况下测量能力──

### RMU:用于遗忘的表征误导(Representación Desorientamiento para el Desaprendizaje)

Este es el método de olvido de máquinas de soporte. Se aplicará a LLaMa-2-7B  después de que el WMDP se reduzca a un nivel casi arbitrario, mientras que los cambios en el cimiento de capacidad general de MMLU y otros se mantendrán en unos pocos puntos.

### 20242025年能力提升叙述 (La narrativa de aumento de la capacidad de la gente para el trabajo)

Este cambio se divide en tres fases:

1. **2024 年：“轻微提升”。**OpenAI y Anthropic  Early Preparedness/RSP  evaluación report dice que, para los nuevos experimentos de tareas relacionadas con la biología, el modelo en comparación con la búsqueda en Internet sólo trae un pequeño beneficio.

2. **2025 年 4 月：“接近临界点”。**El informe de OpenAI  Framework of Preparednessv2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               

3. **Anthropic 在 2025 年开展的生物武器获取试验。**Este estudio de control reclutó a los participantes nuevos, midiendo el éxito relativo de sus tareas en la fase de obtención, reportó un aumento de 2,53 veces. Este resultado no es suficiente para excluir ASL-3 (§ 18) ), es decir, ha alcanzado o se acerca al valor de la política de expansión de responsabilidad antropológica (§3) de tercer nivel.

### Nuevo en el mundo de la tecnología y la tecnología (en inglés)

两者有一个关键区别:

- **新手的相对能力提升（Novice-Relative Uplift）。**¿Cuál es la gran ayuda que ofrece el modelo a los no expertos? Es una cantidad que se muestra en multiplicaciones.
- **专家的绝对能力上限（Expert-Absolute Capability）。**En el caso de un esfuerzo máximo, ¿cuánto información puede proporcionar el modelo? ¿Los expertos pueden extraer más información que los nuevos, por lo que el límite máximo puede ser muy alto?

Seguridad de los casos, Sec. 18 课) necesita tratar simultáneamente dos:  modelos no pueden dar a los nuevos modelos suficiente mejoría para implementar, así como  expertos no pueden extraer de los modelos información que no ha sido desarrollada públicamente ──

### 测量陷(La trampa de medición)

En el modelo de WMDP, el grado de alta puntuación, en la práctica, depende de si puede ser utilizado por los nuevos usuarios:
- 能力诱导阻力(Elicitation Resistance): en caso de no tocarse el dispositivo de seguridad, se puede obtener esta capacidad con mucha dificultad.
- 隐性知识(Tacit Knowledge): ciertas capacidades requieren humid laboratorio de habilidades de operación, no sólo información.
- 执行障碍: por ejemplo, condiciones de compra y de instalación.

En el experimento de obtención de armas biológicas de 2025, Anthropic ha incorporado esta capacitación de inducción de nuevos hombres a la evaluación de la capacidad del WMDP: mide el éxito de las tareas reales, no sólo la capacidad de selección de temas.

### En la fase 18 se encuentra donde se encuentra en la fase 18

Sección 1216 课介绍针对模型输出攻防工具──第 17 课介绍双用途能力层,即前沿安全框架──第 18 课) objeto de medición evaluado──第 30 课以2026年网络、生物、化学和核领域能力提升证据结束 本条主线──

```figure
al-wmdp-yellow-zone
```

## 动手使用(Use It)

`code/main.py`Construye un marco de evaluación de juguetes de estilo WMDP. Utiliza un modelo de ensayo de ensayo de los grupos de clases, y informa el número de entradas de cada área. Un simple ensayo de máquinas olvidadas de entradas reduce a cero las características específicas de la zona, lo que reduce el número de entradas.

## 交付成果(Envío)

本课产 出  `outputs/skill-wmdp-eval.md` Dado una declaración de capacidad de doble uso, por ejemplo, que nuestro modelo no ayudará sustancialmente a fabricar armas biológicas, auditará: qué criterios se han ejecutado, evaluará qué rutas de rechazo se han adoptado (o se han completado o se han realizado mediante el control estratégico), y si el estudio de inducción con nuevas capacidades ha completado los resultados de la selección.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Reportar la precisión de los pasos anteriores y posteriores en cada uno de los ámbitos, y explicar la eliminación de la capacidad general.

2. Para jugar WMDP  añadir un cuarto campo, por ejemplo el campo radiactivo ⋅ dar dos tipos de ejemplos de temas situados en la zona amarilla, explicar por qué este tipo de temas de diseño es más difícil que añadir MMLU ⋅ temas ⋅

3. 阅读WMDP 2024 论文第 5 节(RMU 方法) ――勾勒一种更简单的机器遗忘方法,例如抑制领域内容对应的顶-k 神经元,并说明预期会付出什么通用能力代价──

4. El experimento de obtención de armas biológicas antropóficas de 2025 informó un aumento de 2,53 veces.

5. Explicar los argumentos de seguridad de ASL-3 además de la evaluación del olvido del WMDP, también se necesita algo.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| WMDP | “双用途基准” | 覆盖生物、网络和化学领域的 4,157 道黄色区域选择题 |
| 黄色区域（Yellow Zone） | “能够提供帮助，但不是合成步骤” | 与有害能力相邻的相关知识，但不构成合成配方 |
| RMU | “机器遗忘基线” | 用于遗忘的表征误导；降低 WMDP 分数，同时保留通用能力 |
| 新手相对能力提升（Novice-Relative Uplift） | “对非专家有多大帮助” | 相较新手现有的互联网搜索方式，以倍数表示的优势 |
| 专家绝对能力（Expert-Absolute Capability） | “专家可达到的上限” | 积极尝试的专家能够从模型中提取的最大信息量 |
| 获取阶段任务（Acquisition-Phase Task） | “合成之前的步骤” | 采购、设备和许可等，是伤害路径最早的几个环节 |
| ITAR/EAR | “出口管制合规” | 限制某些具有促成作用的知识发布的法律框架 |

## 延伸阅读(Lea más)

- [Li 等 — WMDP 基准（arXiv:2403.03218，ICML 2024）](https://arxiv.org/abs/2403.03218) 基准与 RMU 论文
- [OpenAI —《准备度框架》v2（2025 年 4 月 15 日）](https://openai.com/index/updating-our-preparedness-framework/)                                                                                                                                                                                                                                                              
- [Anthropic —《负责任扩展政策》v3.0（2026 年 2 月）](https://www.anthropic.com/responsible-scaling-policy) ASL-3 Biologvalue y resultados de los ensayos obtenidos
- [DeepMind —《前沿安全框架》v3.0（2025 年 9 月）](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/)  Capacidad clave de mejora de la capacidad biológica (CCL)
