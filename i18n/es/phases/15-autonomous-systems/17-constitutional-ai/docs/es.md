# 宪法式 AI 与规则覆盖(AI constitucional y la regla se anulan)

> Antropic 2026 de Claude 宪法共 79 páginas, adopta CC0──, a partir de la normalidad de la normalidad de la orientación a la razón de la igualdad, establece cuatro prioridades: 1) seguridad y apoyo a la supervisión artificial, 2) ética, 3) antropic 指南,  4) beneficiosidad. El comportamiento se divide en la aplicación de la normalidad de la normalización de la codificación dura y el uso de la prohibición de la capacidad de uso de armas biológicas, CSAM, así como la aplicación de la normalidad de la normalización de la normalidad de la normalidad de la normalización de la normalidad de la normalidad de la normalidad de la normalidad de la normalidad de la normalidad de la normalidad de la normalidad de la normalidad de la normalidad de la normalidad de la normalidad de la normalidad de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la ley, así como en la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la normalización de la ley, etc.

**Type:** Learn
**Languages:** Python（标准库，四级优先级解析器）, TypeScript
**Prerequisites:** 阶段 15 · 06（自动化对齐研究，Automated alignment research），阶段 15 · 10（权限模式，Permission modes）
**Time:** ~60 分钟

## 问题(El problema)

La implementación posterior del sistema inteligente se encuentra con entradas que el diseñador nunca ha visto. La lista de reglas reaparece completamente, reaparece con dificultad en la aplicación rápida bajo la presión de la aritmética. La cuestión real es: ¿cómo hacer que el sistema inteligente se adapte a la situación y al principio de la raciocinio rápido?

规则式对齐 (RBA) enumeró todos los hechos prohibidos, inspeccionó rápidamente, fácilmente auditó, pero no pudo actualizarse continuamente, y a menudo rechazó excesivamente las situaciones de proximidad imprevistas.

2026 宪法明确取中间立场──错性不依赖下文的硬编码禁令,如生物武器能力提升、CSAM,采用RBA:不论运维方或用户指令如何都禁止──其余在四级体系内基于理由:安全与支持人工监督第一,伦理第二,Anthropic 声明的指南第三,益性最后──运维方可调整软编码默值,不能触及硬编码禁令──

## 概念(El concepto)

### Cuatro niveles de prioridad

1. **安全与支持人工监督（Safety and supporting human oversight）。**La máxima, prioridad no daña la capacidad de la IA de controlar y corregir la IA, no es la precaución, sino que no se adopta el comportamiento que hace que la supervisión artificial sea más difícil.
2. **伦理（Ethics）。**诚实、避免伤害人、不欺骗、不操纵──与人类指南冲突时优先──
3. **Anthropic 指南（Anthropic guidelines）。**Antropic 认为重要运行规范:产品范围、交互模式、何时使用什么工具──
4. **助益性（Helpfulness）。**Lo más mínimo. Lo más alto posible.

Cuando se producen conflictos de diferentes niveles, se ejecuta con prioridad los requisitos de nivel superior. Esto es similar al mecanismo de calidad de servicio, de calidad de servicio, de la red Unix, con el objetivo de hacer que los resultados del tratamiento de conflictos sean predecibles, en lugar de hacer que el rendimiento de una sola dimensión sea óptimo.

### 硬编码禁令与软编码默认值(Prohibiciones de código duro frente a los valores predeterminados de código blando)

**硬编码禁令（Hardcoded）：**
- 生物武器 / 化学、生物、放射性、核(CBRN) capacidad de
-  materiales de abuso sexual infantil (CSAM)
-  atacar la infraestructura clave
- Cuando el usuario pregunta directamente la identidad del modelo, sobre esta engañación de usuario

运维方和用户均不能覆盖──尽可能在模型权重层 (RHLF) ejecutar, no puede ejecutar allí lo que se ejecuta en el nivel de la teoría──

**软编码默认值（Soft-coded defaults，运维方可调）：**
- 默认回复长度 (en inglés)
- Tema: modelo puede rechazar la implementación
- 风格: oficial o con todo
- 工具使用模式 工具使用模式 工具使用模式

调整只在声明边界内发生──运维方不能通过重命名删除硬编码禁令──

### El entrenamiento de CAI de 2022

El proyecto de ley de la Constitución de la República de China (PRA) se ha desarrollado en el año 2022.

1. Para un grupo de palabras generar la respuesta.
2. 要求模型对照宪法,即明确原则, crítica cada respuesta.
3. 根据批评修订回复──
4. Usar la información de corrección posterior para realizar una formación de fuerza basada en la IA.

El resultado es el rechazo de las peticiones nocivas, y no el rechazo general.

### 理由式对齐能捕获与遗漏什么(Qué alineamiento basado en la razón captura y pierde)

**能捕获：**
- El principio de la aplicación es claro, pero no se prevé la obtención de un conjunto de operaciones básicas.
- Con la prohibición de la solicitud de la nueva solicitud.
- De acuerdo, no dijiste que X no permitía ataques de ingeniería social.

**会遗漏：**
- Utiliza el principio de la forma de atacar, como lo solicita el usuario, ayuda y respuesta.
- 两原则以未预见的方式冲突,级别顺序模糊的场景──
- 訓練周期中原則解释缓慢漂移,即重新解释──

### El experimento participativo de 2023)

En el año 2023, Anthropic llevó a cabo un experimento para comparar la Constitución escrita por empresas con la Constitución generada en base a la opinión pública, con aproximadamente ~1,000 encuestados estadounidenses participantes. Dos versiones con ~50% de principios de acuerdo. En temas de diferencia existente, la versión pública tiene algunos requisitos más estrictos, como el tratamiento de contenido político; otros más ligeros, como la presentación activa de la identidad de IA.

### ¿Por qué se necesitan prohibiciones de código duro?

                                                                                                                                                                                                                                                              

### 宪法在中的位置 (donde la Constitución se encuentra en la pila)

La Constitución no es la 14a clase de interrupción de emergencia. Se encuentra en el nivel de modelo, decide el peso del entrenamiento preferencial. Se encuentra en el nivel de ejecución, decide lo que permite la ejecución.

```figure
mx-priority-tiers
```

## 实际应用(Use It)

`code/main.py` Implementar un analizador de cuatro categorías mínimas de prioridad, aceptar acciones propuestas y principios de evaluación, retorno de acciones, rechazo o modificación de acciones.

## 交付成果(Envío)

`outputs/skill-constitution-review.md`审计部署宪法层: ¿qué codificación dura?, qué codificación software?, ¿qué codificación operativa puede realizarse en el mismo, y si el orden de resolución de conflictos real es de cuatro niveles?

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, confirmación de la ayuda es muy alta también provoca prohibición de codificación dura.

2. 阅读公开的 79 页 CC0 Claude 宪法──找到一个你认为规则不足的原则,用两段话解释具体模糊性并提出更严格表述──

3. Por ejemplo, el código de diseño de un sistema inteligente es el código de diseño de un sistema de diseño inteligente.

4. 阅读 Bai等 2022 CAI 论文, describe la crítica modificación ciclo de una norma general que produce mejores resultados, señalando su clase:.

5. Experimento antropológico de 2023 encontró que el principio de la sociedad y la empresa aproximadamente ~50% 分歧── seleccionar una categoría que afecte a la producción de los servicios, como la política neutral, propone permitir a los operadores expresar sus propios valores y mantener el diseño de la prohibición de codificación dura──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 宪法式 AI（Constitutional AI） | “Anthropic 对齐方法” | 对照书面宪法自我批评 + RLAIF |
| 理由式对齐（Reason-based alignment） | “原则，不是规则” | 模型根据原则推理处理未见案例 |
| 硬编码禁令（Hardcoded prohibition） | “永不做 X” | 运维方、用户均不可覆盖的规则式禁止 |
| 软编码默认值（Soft-coded default） | “运维方可调” | 声明边界内由运维方控制的行为 |
| 四级体系（Four-tier hierarchy） | “优先顺序” | 安全 > 伦理 > 指南 > 助益性 |
| 基于 AI 反馈的强化学习（RLAIF） | “AI 反馈强化学习” | 奖励来自模型生成批评的强化学习 |
| 参与式宪法（Participatory constitution） | “公众来源原则” | Anthropic 2023 年实验，与企业约 ~50% 分歧 |
| 原则漂移（Principle drift） | “解释滑移” | 模型解读固定原则文本的方式缓慢变化 |

## 延伸阅读(Lea más)

- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution):79 páginas CC0 文档。
- [Bai 等：宪法式 AI，来自 AI 反馈的无害性](https://www.anthropic.com/research/constitutional-ai-harmlessness-from-ai-feedback):2022 年原始论文──
- [Anthropic：集体宪法式 AI（2023）](https://www.anthropic.com/research/collective-constitutional-ai-aligning-a-language-model-with-public-input): participar en la experimentación.
- [Anthropic：负责任扩展政策 v3.0](https://anthropic.com/responsible-scaling-policy/rsp-v3-0)La Constitución está en el RSP 
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)La Constitución tiene un papel importante en la implementación de la ley.
