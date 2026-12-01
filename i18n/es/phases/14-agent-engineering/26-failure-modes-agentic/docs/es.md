# 失效模式:智能体为什么出错(Modos de fracaso: por qué los agentes rompen)

> MASFT(Berkeley,2025) clasificará 14 tipos de modelos de fallas de múltiples inteligentes en 3 clases. Microsoft's categorizado sistema registra cómo la AI ha fracasado en el escenario de los inteligentes.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 05（自我改进（Self-Refine）与 CRITIC），第 14 阶段 · 24（可观测性）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 列出 MASFT's three fail categories, y en cada clase se enumeran al menos cuatro modelos específicos.
- Explicar por qué el fracaso del cuerpo inteligente aumentará los modelos de fallo de la IA existentes, como prejuicios y ilusiones.
- Describir los cinco modelos de reaparición del sector y sus medidas de alivio.
- Utiliza la base de datos para realizar un detector, para rastrear el cuerpo inteligente.

## 问题(El problema)

Desde el rastreo de la operación, los cuerpos inteligentes entregados por el equipo pueden tener un 90% de funcionamiento normal. El 10% restante de los fracasos no son ruidos al azar, sino que se encuentran en una pequeña cantidad de categorías que aparecen de nuevo.

## 概念(El concepto)

### El programa de trabajo de la Universidad de Berkeley, en el Reino Unido, fue el primero en ser un proyecto de investigación.

Más inteligentes sistemas fracaso分类体系 (Multi-Agent System Failure Taxonomy)  14 种失效模式聚聚为 3 类.

El fracaso se debe a la deficiencia de diseño fundamental de los sistemas multiinteligentes, y no a las limitaciones de un mejor modelo de base para resolver el LLM.

### Microsoft 智能体 AI 系统失效模式分类(Taxonomía de Microsoft del modo de falla en los sistemas de IA agenciales)

-  Los fracasos de la IA existentes, como la prejuicio, la ilusión y la fuga de datos, se amplifican en el escenario de los cuerpos inteligentes
- Autonomía trae nuevos fracasos: movimiento masivo no esperado, uso erróneo de herramientas, desplazamiento de tareas.
- El libro blanco es el registro de riesgos de productos inteligentes.

### 智能体 AI 故障特征(Carificando las fallas en la IA agencial,arXiv:2603.06847)

- 失败来自编排, evolución interna y interacción ambiental.
- No es sólo un mal código o un mal modelo de salida.

### LLM 智能体幻觉综述(LLM Encuesta de alucinaciones de agentes,arXiv:2509.18970)

两种主要表现:

1. **指令遵循偏离（Instruction-following Deviation）**El cuerpo inteligente no sigue el sistema de sugerencias.
2. **长距离上下文误用（Long-range Contextual Misuse）**El uso erróneo de los cuerpos inteligentes en el pasado

子意图错误(errores de subintención):遗漏(Omisión,漏掉步骤)、冗余(Redundancia,重复步骤)、乱序(Desorden,步骤顺序错误)。

### Industria de la repetición de los cinco modos de la industria

Arize, Galileo, NimbleBrain en el análisis real de 2024-2026 años, señaló conjuntamente:

1. **幻觉动作（Hallucinated actions）。**智能体调用不存在的工具或捏造参数──
2. **范围蔓延（Scope creep）。**智能体将任务扩展到用户要求之外,如创建额外PR、发送额外邮件──
3. **级联错误（Cascading errors）。**Una error de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de un sistema de configuración de configuración de un sistema de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de configuración de configuración de configuración de un sistema de configuración de un sistema de configuración de configuración de configuración de configuración de configuración de un sistema de configuración de configuración de configuración de un sistema de un sistema de configuración de un sistema de configuración de un sistema de configuración de configuración de un sistema de
4. **上下文丢失（Context loss）。**长周期任务忘记早期轮次的约束──
5. **工具误用（Tool misuse）。**Usar errores en la configuración de los instrumentos correctos, o usar errores en la configuración completa.

                                                                                                                                                                                                                                                              

### 缓解措施:每步设置门禁(Mitigación: puertas en cada paso)

En cada paso de la cadena de recomendaciones, establecer controles automáticos de control de estado ambiental en función de los hechos, incluye:

- 逐步步安全分类器 (sección 21)
- 工具调用参数校验 (sección 06 课)
- La investigación de los datos y los datos de los datos de la investigación se ha realizado en el marco de la investigación de la investigación de la información.
- 重新探测状态,检测成功幻觉, por ejemplo, ¿se ha creado realmente un archivo?

### 失败监控的错区 (en el que el monitoreo de fallas sale mal)

- **只标注崩溃（Tagging only crashes）。**La mayoría de los sistemas inteligentes que fracasan producen una salida que parece efectiva, requiere un control de nivel de contenido.
- **没有基线（No baseline）。**漂移检测 necesita una última versión normal conocida; de lo contrario no se puede juzgar  la situación está cambiando──
- **过度告警（Over-alerting）。**Cada vez que falla, llama a un empleado.

```figure
failure-cascade
```

## 动手实现(Construirlo)

`code/main.py`Utiliza el estándar de implementación de los marcadores de modo de fracaso:

- 覆盖五种模式的合成追踪数据集──
- Cada tipo de función de prueba, en el instrumento de la utilización, de la salida y de la repetición, se ajusta a las características de la función de prueba.
- Para cada artículo de seguimiento de los marcadores y de los informes de los marcadores de distribución de los modelos.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: 追踪标签与汇总分布,以低成本复现追踪聚类揭示的内容──

## 实际应用(Use It)

- **Phoenix**Para la producción de la información sobre la información y la información sobre la información.
- **Langfuse**: para la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de la reunión de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los dos de los
- **自定义实现（Custom）**: las características específicas de la plataforma de detección de la zona no reconocible.

## 交付成果(Envío)

`outputs/skill-failure-detector.md`Produjo un detector de patrones de fallas en su propio campo, y conectado a la memoria de seguimiento.

## 练习(Ejercicios)

1. 添加成功幻觉检测器: el cuerpo inteligente regresa al éxito, pero el estado objetivo no ha cambiado.
2. 标签自开发产品的100条真实追踪―― ¿Qué tipo de modelos dominan? ¿Cuál es el costo de reparación?
3.                                                                                                                                                                                                                                                               
4. 阅读 MASFT's 14 种失效模式, seleccionar tres modelos adecuados para su producto, redactar un examinador.
5. Conectar un detector a CI: si >=5% de seguimiento marca algún tipo de modelo, hace que la construcción fracase.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MASFT | “多智能体失败分类体系” | Berkeley 的 14 模式分类 |
| 级联错误（Cascading error） | “连锁失败” | 一个早期错误传播到 N 个步骤 |
| 上下文丢失（Context loss） | “忘了约束” | 长周期轮次丢失早期事实 |
| 工具误用（Tool misuse） | “工具错 / 参数错” | 调用形式有效，实际使用错误 |
| 成功幻觉（Success hallucination） | “伪造完成” | 收到 400 时声称成功，但状态未变 |
| 范围蔓延（Scope creep） | “越界” | 智能体做得比要求更多 |
| 指令遵循偏离（Instruction-following deviation） | “不服从” | 忽略系统提示词或用户约束 |
| 子意图错误（Sub-intention errors） | “计划缺陷” | 执行计划时遗漏、冗余或乱序 |

## 延伸阅读(Lea más)

- [Cemri 等，MASFT（arXiv:2503.13657）](https://arxiv.org/abs/2503.13657)14 种模式, 3 个类别
- [Microsoft《智能体 AI 系统失效模式分类》（Taxonomy of Failure Mode in Agentic AI Systems）](https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/final/en-us/microsoft-brand/documents/Taxonomy-of-Failure-Mode-in-Agentic-AI-Systems-Whitepaper.pdf)El número de personas que se encuentran en el país
- [Arize Phoenix](https://docs.arize.com/phoenix): Drifting聚类实践
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)¿Cuándo se puede utilizar un modelo más simple para evitar el desfecho del modelo?
