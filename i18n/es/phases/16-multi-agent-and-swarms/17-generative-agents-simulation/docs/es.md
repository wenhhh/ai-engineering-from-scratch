# 生成式智能体与涌现模拟 (Agentes generativos y simulación emergente)

> Parque 等 2023 años (UIST '23, arXiv:2304.03442) con tres partes de arquitectura construirse 25 智能体沙箱 **Smallville**¿Qué es esto ?**记忆流（Memory stream）**Es el lenguaje natural.**反思（Reflection）**Es un cuerpo inteligente que se compone de alto nivel en el flujo de memoria.**计划（Plan）**Antes de organizar el día de la fiesta, el comportamiento se vuelve a desglosar. El resultado es que la fiesta de los enamorados se ha producido: sólo un cuerpo inteligente que quiere organizar la fiesta de los enamorados tiene el objetivo inicial de dejar de organizar un guión, invitar a la promoción, coordinar la fecha, y la reunión se lleva a cabo. El resto de 24 cuerpos inteligentes no tienen conocimiento de ello. El resultado es que los comportamientos de los enamorados requieren de tres personas.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 13 共享记忆（Shared Memory）
**Time:** ~75 分钟

## 问题(Problema)

La mayoría de los sistemas inteligentes son equipos de escritura estricta: planificadores, codificadores, revisores, revisores, revisores. Se adapta a tareas específicas, pero no puede capturar los sistemas inteligentes con memoria, prioridad, comportamiento no escriturista que surge en el mundo abierto.

Smallville 架构是这一方向的基准. Hasta el año 2023, el mejor modelo también era el seguidor de un guión de nivel bajo; después, se convirtió en un modelo de modelo de construcción de un sistema inteligente generado por el mundo abierto.

## 概念(Concepto)

### Tres componentes

**记忆流（Memory stream）。**观察、行动、反思、计划的仅仅额外日志──每条含时间、类型、自然语言描述及派生元数据:**近因性（Recency）**¿Qué es esto?**重要性（Importance）**(智能体自评 1-10)**相关性（Relevance）**(con la similaridad de los últimos interrogantes)

```
[2026-02-14 09:12:03] observation: Isabella Rodriguez 问我是否喜欢爵士乐
[2026-02-14 09:14:22] reflection:   我喜欢长时间谈论音乐
[2026-02-14 10:05:00] plan:         今晚参加 Isabella 的情人节派对
```

检索结合三项分数:`score = w_recency * e^(-decay * age) + w_importance * importance + w_relevance * cos_sim`◊  条进入当前提示词──

**反思（Reflection）。**定期(每 N 条记忆或重要事件时) de la memoria de la fecha reciente genera un complejo de alto nivel.

**计划（Plan）。**Previo trabajo, con Klaus 吃晚饭), re-小时计划, re-行动计划──计划可修改: observar con el plan contradicción, sólo re-规划受影响片段──

### 三者为何都重要:消融(Por qué las tres cosas importan, ablación)

Parque等分别 mover observación、反思、 planear realizar desmoldamiento, cada vez todos disminuyen la credibilidad del comportamiento:

- No hay**观察**, error sobre error, basado en la fe de la acción del pasado.
- No hay**反思**, no pueden formar creencias de alto nivel,
- No hay**计划**, el comportamiento se convierte en un ruido reactivo, objetivo desvanecido.

Cuando los evaluadores humanos dan la mayor credibilidad, cualquier ciudad que se elimine se produce una degradación.

### 情人节涌现 (La aparición del día de San Valentín)

给伊莎贝拉罗德里格斯初始目标:2月14日下午5点在霍布斯咖啡馆 举办情人节聚会──剩余24 个没有这个目标──在模拟几天内:

1. Isabella  plan incluye invitar a otras personas.
2. Cada invitado entra en el proceso de observación de los recuerdos de los vecinos.
3. La creencia de Isabel está organizando una reunión.
4. 邻居计划加入 2月14日 participar en la reunión ──
5. Los vecinos dicen a los demás vecinos, invitan sin necesidad de un centro de coordinación y difusión.
6. 2 月 14 日下午 5 点, varios cuerpos inteligentes se reunieron en el Hobbs Cafe.

Es la emergencia de la significación técnica: el comportamiento de las reuniones de nivel sistémico proviene de la interacción bilateral entre la invitación y la planificación local de los individuos, sin un organizador central.

### 已记录故障(Los modos de falla documentados)

Parque y otros detalles:

- **空间规范错误（Spatial norm errors）。** entrar en una tienda cerrada  al mismo tiempo utilizar una sola persona  en una habitación de comida  el modelo no puede basarse únicamente en el medio ambiente 
- **记忆溢出。**Profundidad de la investigación: la reducción de la importancia de la información y la reducción de la información.
- **反思幻觉。**Reflexión sobre la existencia de un estado de memoria.

Estos problemas relacionados con la producción, cualquier modelo de 2026 se heredará de estos modelos fallidos.

### 三组件实现规则 (Reglas de ejecución de tres componentes)

1. **记忆仅追加。**Desde no modificado, rectificado para nuevo artículo.
2. **重要性评分便宜。**写入时调用 LLM 评 1-10 分,缓存结果──
3. **检索排序，不硬过滤。**综合分前 k 条, no hace falta que pierda el contenido de la siguiente.
4. **定期反思。**No se trata de memoria de importancia y excede de valor (por ejemplo, 150)
5. **计划可修改。**Nuevo observado y plan contradicción, sólo se vuelve a la parte afectada, no se vuelve a escribir todo el plan.

### Agentes generativos más allá de Smallville)

20242026 años después

- **政策/市场研究的多智能体社会模拟。**El grupo de Smallville 式模拟用户对功能的反应,比A/B 测试快,但准确性有争议──
- **游戏 NPC AI。**Utiliza Smallville 智能体  RPG 产生涌现剧情而不是脚本任务──
- **生成式智能体评估基准。**Indicador de la precisión de tareas para la credibilidad + 长时间行为连贯性.

La estructura es referencia. La estructura es un conjunto de componentes de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de memoria, de la memoria, de la memoria, de la memoria, de la memoria, de la cual se puede utilizar.

### Sobre el significado de la ingeniería multi-inteligente (por qué esto importa para la ingeniería multi-agente)

La estructura ya está en el modelo de código abierto, la credibilidad del pequeño LLM está lenta y no descendiendo de repente.**涌现社会行为**El sistema de producción adopta esta estructura,**严格任务执行**El sistema de adopción de este estágio anterior del supervisor/角色/原语模式──

```figure
a5-memory-reflection
```

## 动手实现(Construirlo)

`code/main.py`Usando la base de datos Python y el guión Inteligente Body estrategia de realización de tres componentes, sin verdad LLM, abreviado

- `MemoryStream`: sólo extra日志, según la proximidad/importancia/relacionalidad
- `reflect(stream)`El estudio de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria de la memoria.
- `plan(agent_state)`: basado en la creencia actual de los planes de día y hora.
- 场景:5 个智能体,智能体 1 初始目标下午5 点办聚会──模拟时间步进进,邀请传播、智能体聚集──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期逐时间步轨迹──最后至少5 个中3 个把聚会写入计划,并到聚会地点聚集──单个初始目标无需编排者即产生协调到达──

## 实际应用(Use It)

`outputs/skill-simulation-designer.md`设计生成式模拟: número de cuerpos inteligentes, memoria, reflexión, ritmo, planificación, evaluación de los indicadores.

## 交付成果(Envío)

Reglas de producción:

- **记忆就是数据库。**规模化用真实存储 (en inglés: real storage), 量数据库, 后gres,内存标准库, 内存标准库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 内存库, 库, 内存库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库, 库
- **记录检索轨迹。**Cada registro de acción impulsa su anterior memoria, es la capacidad de la prueba.
- **为各智能体设词元预算。**Cada paso de tiempo de la investigación + reflexión +  planificación para $O(k)$Siguiente LLM 调用──N 智能体 × T 时间步 × 每步调用数可远超预算──
- **定期压缩记忆。**Para los artículos de baja importancia resumen y corte.
- 显式**检测空间/社会规范违规**, la arquitectura no aprenderá estas reglas:.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, confirman al menos 3 reuniones... aumentan a 10 , ¿todavía surgen?
2. 移除反思步骤, comportamiento ¿cómo?对应 Park 2023 消融发现──
3. ¿Es que el sistema inteligente es el que dirige el objetivo? ¿Por qué se decide?
4. ¿Puede tratar bien a los superempleados o volver a tener una fallecimiento?
5. 阅读 Park等(arXiv:2304.03442) 第6节涌现实验,找一个缩小版无法复现的行为,需要增强哪组件? ¿Qué es lo que hace que el comportamiento sea un poco más difícil de hacer?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 记忆流（Memory stream） | “智能体日记” | 观察、行动、反思、计划的仅追加日志。 |
| 近因性（Recency） | “记忆多新” | 按时间指数衰减评分。 |
| 重要性（Importance） | “多在意” | 写入时自评 1-10 并缓存。 |
| 相关性（Relevance） | “与当前查询多相关” | 基于嵌入的余弦相似度。 |
| 反思（Reflection） | “高阶信念” | 近期记忆的综合，重新作为记忆摄入。 |
| 计划（Plan） | “日/小时/行动分解” | 自顶向下计划树，观察矛盾时可修订。 |
| Smallville | “Park 2023 沙箱” | 产生情人节涌现的 25 智能体模拟。 |
| 行为可信度（Believability） | “质量指标” | 人类评估行为是否像可信智能体的评分。 |

## 延伸阅读(Lea más)

- [Park 等：生成式智能体，人类行为交互模拟（Generative Agents: Interactive Simulacra of Human Behavior）](https://arxiv.org/abs/2304.03442): referencia arquitectura
- [UIST '23 论文页面（paper page）](https://dl.acm.org/doi/10.1145/3586183.3606763): publicar información
- [Smallville 代码发布（code release）](https://github.com/joonspk-research/generative_agents)Python 参考实现
- [Hayes-Roth 1985：控制的黑板架构（A Blackboard Architecture for Control）](https://www.sciencedirect.com/science/article/abs/pii/0004370285900639): Trabajo anterior del cuerpo intelectual
