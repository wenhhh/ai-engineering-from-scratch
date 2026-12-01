# 构建有责任归属与退役机制的反棘轮 (Construir un Ratchet de Feedback con la Propiedad y la Jubilación)

> 交付关闭一次构建循环,也开启学习循环――la evidencia debe cambiar el sistema, de lo contrario se convertirá en un proceso de remoción sin responsabilidad humana―

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 46、53 课
**Time:** 约 75 分钟

## 学习目标 (Objetivos de aprendizaje)

- La evaluación de los accidentes y la corrección de los usuarios se convertirán en acciones de responsabilidad de los usuarios.
- Para que cada señal sea redirigida a la siguiente página, evaluar, aplicar políticas, ejecutar o hacer una lista.
-  La prioridad de los problemas de reincidencia se determina en función de la gravedad y la frecuencia.
- 给每项控制设定退役条件──
- 结结证、权衡与责任归属主体清晰传达一个交付决策──

## 反就是基础设施 (la retroalimentación es infraestructura)

 El equipo incluso recopila registros de seguimiento, resultados de evaluación, apoyo a la obra y el diario de accidentes, también puede no tomar ninguna experiencia de ello.

循环如下:

1.  observar señales concretas;
2. La aplicación de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de los Estados miembros de la ley de la ley de la ley de los Estados miembros de la ley de la ley de la ley de la ley de la ley de los Estados de la ley de los Estados miembros de la ley de la ley de la ley de la ley de la ley de la ley de los Estados de los Estados de los Estados de los Estados miembros de la ley de la ley de los Estados de los Estados miembros de los Estados miembros de la ley de los Estados de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados de los Estados de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados de los Estados miembros de los Estados miembros de los Estados miembros de los Estados de los Estados miembros de los Estados de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados miembros de los Estados de los Estados miembros de los Estados de los Estados de los Estados de los Estados miembros de los Estados miembros de los Estados de
3.  encontrar la capa de sistema capaz de tratar el origen de la causa;
4. crear cambios en las fronteras;
5. 验证复发可能性降低;
6. 复查该控制是否应保留──

## 路由到责任层 (Ruta a la capa de propiedad)

| 信号 | 归宿 |
|---|---|
| 假阳性、回归、错误结果 | 评估或测试 |
| 缺少上下文、重复工作、过时事实 | 上下文来源或检索路由 |
| 不安全动作或权限缺口 | 政策或权限边界 |
| 超时、重试风暴、依赖不可用 | 运行时控制 |
| 新产品需求或未解权衡 | 已界定的待办项 |

En el primer nivel efectivo de la prueba, no hay más sugerencias.

```mermaid
flowchart LR
  S[信号] --> O[成效或约束]
  O --> R[根因]
  R --> D[责任层]
  D --> C[持久控制]
  C --> V[验证]
  V --> N[下一次运行]
  N --> S
```

## 责任归属是控制的一部分 (la propiedad es parte del control)

Cada una de las acciones de la rotora requiere:

- Un responsable;
-  las prioridades en función de las consecuencias y de la situación de reaparición;
- Para cambiar el producto;
- 证明变更的验证;
- 复查或到期窗口;
- 退役条件。

Si no hay nadie responsable, sigue siendo sólo un registro de observación organizado.

## 退役过时控制(Retiro de los controles permanentes)

Contrario a la política de acumulación, la política puede volverse contradictoria y costosa.

- 架构或工作流变化;
- Más bajo nivel de constante sustituir más alto orden;
- El defecto de la protección no se ha producido en la ventana de selección;
- Control de la cantidad de veces que se impide un trabajo legal es mayor que la cantidad de veces que se impide un daño.

退役也需要证据── no sólo por controlarse, pero también por eliminarlo──

## 连接构建与编程智能体反(Conect Construct y Coding-Agent Feedback)

Como una trampa de servicio.

- Product evidence transformed into an efficient framework 假设 切片 or measurement plan
- 编程智能体纠正改变测试、上下文、范围、自动化或交接──
- 事故可以同时改变产品边界与智能体工作台──

Por lo tanto, la definición de la dirección de construcción no es la fase de codificación pre-concluida, sino que continúa a través de cada uno de los cambios aceptados.

## 动手实现(Construirlo)

 experimentación en las categorías de señales, crea alguien responsable de las acciones de trenzas, clasificación de prioridades,并写入 `outputs/feedback-backlog.json`¿Qué es eso?

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Añadir una señal de tiempo de operación, confirmar que se encuentra en el camino de la operación, y no en el proceso de espera general.

## 实践实验:在受挫后承担一项决策 (en el caso de las empresas que se encuentran en crisis, se toman decisiones después de un receso)

En el proyecto de trabajo, elegir un flujo de trabajo, impulsarlo a través de una decisión, una pequeña experiencia y una evaluación, y registrar los resultados.[职业交付证据模板](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/54-build-the-feedback-ratchet/outputs/career-delivery-evidence.md)En el medio.

Python  experimento sólo genera ejemplos de acciones, ya no observa el usuario real, ni mide los efectos de la intervención, ni puede demostrar el poder de la carrera.

### 1. También he pasado por esto.

记录用户、任务、当前工作流以及你原本希望改善的结果――链接一条经授权的观察记录、脱敏后的支持工作单记录,或可复制的任务轨迹――明确区分你亲眼观察的事实、别人转述的内容以及你的推论──

 Descubre una situación de fracaso: una hipótesis de fracaso  resultados inservibles  costos fuera de lo previsto, o retraso en la comunicación  explica qué pruebas han cambiado tu comprensión original  Enfrentar un fracaso requiere dar medidas y decisiones de respuesta, en lugar de ocultar el problema en una historia de éxito

Si no puede contactar al usuario real por un tiempo, puede realizar una tarea de simulación con sus compañeros o en un escenario establecido.

### 2. En el ámbito de la autoridad de la promoción (Prosegue dentro de su autoridad)

En el informe se incluyen los aspectos que aún no se conocen y se seleccionan las acciones más bajas y invertibles para eliminar el número desconocido que más afecta.

Por ejemplo, durante la espera de la autorización de uso de datos de los clientes, se puede preparar primero un test de descarga de datos de línea desacertado. Avanzar activamente significa avanzar en el trabajo dentro de los límites de los permisos, al tiempo que se perfeccionan claramente las decisiones de la resistencia, en lugar de ampliar automáticamente sus permisos de visita o aprobación.

### 3. Compare opciones y informe al titular de la decisión)

Para no tener que saber los detalles de la realización, el lector escribió un breve resumen de la decisión, que incluye:

- Los problemas de los usuarios y las pruebas de la promoción del plan de ajuste;
- Al menos dos alternativas, que en los casos razonables deben incluir un programa de mano de obra o una construcción de menor coste;
- En el balance entre la calidad, el diseño de la interacción, la cantidad de trabajo que se invierte, el coste de la operación y el riesgo;
- Su propuesta de acuerdo, la falta de incertidumbre y los asuntos que se necesitan para la presentación de propuestas;
-  responsables de la toma de decisiones  los interesados afectados y la fecha de decisión más tardía 

Por favor, solicite a un compañero de papel de interés afectado que plante sus dudas sobre una de las medidas. Registre esta oposición, así como cómo cambió o no cambió su propuesta.

### 4. 运行有边界的实验(4. ejecutar un experimento limitado)

Dependiendo de la pregunta que usted necesita responder, elegir el tipo de prueba original, el pequeño alcance de prueba o el trabajo de producción. Antes de que los resultados de la recopilación, primero definen el público, los datos, el límite de autorización, el tiempo de duración, el modo de rotación, así como la condición de determinación de continuar, ajustar o detener.

Desde el punto de inicio del usuario, el proceso de comunicación completo se completa hasta que se complete la tarea, y contiene un escenario de errores de salida o falta de datos. Observar si el usuario puede percibir su propio fracaso, corregirlo y completar la recuperación, sin necesidad de su ayuda oculta.

El tiempo de revisión y modificación artificial se incluye en todo el flujo de trabajo.

### 5. Confrontación de resultados con la economía (Comparar resultados con economía)

Utilice los mismos indicadores definidos, el conjunto de muestras de tareas, el modo de recopilación y la ventana de observación comparable, la línea de registro y el seguimiento posterior de los datos.

Incluir al menos un indicador de resultados de usuario, un indicador de calidad o seguridad, así como el tiempo total de revisión artificial. Si los resultados no alcanzan el objetivo, también debe ser registrado.

 Combinar el modelo de uso, el retraso, el servicio y la revisión artificial, estimar el costo unitario de cada tarea realizada con éxito.  Escribir la hipótesis de la tasa de trabajo, y distinguir el uso de la prueba real y el valor de la estimación. Comparar el costo con la hipótesis de valor detrás de un programa o proyecto de alternativa artificial.

借助 existentes [FinOps for LLMs 课程](https://aiengineeringfromscratch.com/lesson?path=phases/17-infrastructure-and-production/27-finops-llms)En profundizar en el entendimiento de los costos de la propiedad y los beneficios económicos de la unidad. El modelo de cambio es sólo uno de los muchos posibles problemas; el alcance del flujo de trabajo reducido o la retención de un determinado paso manual, es más fácil tomar mejores decisiones de producto.

### 6. 闭环收尾(6. Cierra el bucle)

Según los estándares previamente establecidos, se propone continuar, ajustar o detener las recomendaciones. Si la evidencia no es suficiente, se indica la falta de datos de observación y los siguientes ensayos de limitación.

 seleccionar una mejoría para el proceso de entrega en sí mismo: marco de tareas más claro, usuarios más tempranos, mejores controles, mejores controles, menor capacidad de comunicación entre los cuerpos inteligentes, o casos de evaluación más estrictos, y determinar el responsable y el día de la recaudación.

En el proceso de reapertura, la decisión de conservar la prueba, modificar o retirar la modificación del proyecto, y el registro de la base de la elección se realiza.

## 交付产物(Artefacto enviado)

¿ Qué ?[career-delivery-evidence.md](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/54-build-the-feedback-ratchet/outputs/career-delivery-evidence.md)Će kopie en su propio proyecto, y adjunta en el enlace de pruebas completará el mismo. Će mantenga en el almacén un modelo de inspección en la biblioteca. Će recopilará el informe de decisión, Će interactuará con el proyecto, Će medirá la comparación con los responsables y Će clasificará el proceso posterior en su conjunto de productos de trabajo profesional.

## 验证方式 (Verificarlo)

Utilice este cuadro de calificación de recepción artificial junto con sus compañeros para marcar cada línea.**已满足（met）**¿Qué es esto?**需改进（needs work）**O **未观察到（not observed）**, y enlace de pruebas o observaciones específicas de la falta. Sólo llenar el formulario no representa su juicio suficientemente sólido.

| 检查项 | 达到要求的证据 |
|---|---|
| 工作流依据充分 | 有可追溯的观察记录支撑问题陈述；转述主张、推断与模拟场景均已明确标注。 |
| 权限边界清晰 | 后续可逆工作明确清晰，任何受限行动均在等待真正的决策负责人批准。 |
| 权衡沟通充分 | 记录了可信的备选方案、利益相关方质疑、推荐方案以及明确的决策请求。 |
| 交互经过验证 | 走查覆盖成功路径、失败情况、恢复过程以及人工审查投入。 |
| 结果完成对比 | 基线与后续跟进的口径一致；样本量、护栏、成本与对比局限均清晰可见。 |
| 正视并承担受挫 | 证据切实推动了继续/调整/停止的决策与有责任人跟进的下一步行动。 |
| 流程持续改进 | 有一项工作流改进指定了负责人、复盘日期以及基于证据的保留/修订/退役结论。 |

Incluso si todos los pasos de simulación han sido aprobados, el comportamiento de los usuarios reales no observados sigue siendo una brecha.

## 练习(Ejercicios)

1. Una vez que un accidente con un usuario se queja se convierte en una operación de trenzas.
2. Indicando que puede prevenir el primer nivel de cada reaparición.
3. Para experimentar, extraer o observar.
4. Por lo tanto, el gobierno de la República Federal de China no puede aceptar el voto de los ciudadanos.
5. Una vez que haya sido aceptada la corrección se remonta a la siguiente misión marco.

## 延伸阅读(Lea más)

- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf), Discuta a través de objetivos orientados a la medición para lograr la organización de aprendizaje.
- [Fagerholm 等：持续实验的构建模块（Building Blocks for Continuous Experimentation）](https://doi.org/10.1145/2601248.2601276), se discutirá la conexión de los datos con el ciclo de desarrollo de productos y de la organización en curso.
- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), discutir las necesidades con el desarrollo del ciclo de vida del sistema.

## 保留产物 (Lo que guardas)

Mantener`outputs/feedback-backlog.json` Como ejemplo de ruta,并将你填写完成职业交付证据作为个人决策记录──两者共同为产品判断与交付──产品判断和交付) 路线结尾,并为下一个成效框架提供输入──
