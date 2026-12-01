# 机器学习系统设计: desde el problema definido hasta la línea de trabajo (ML System Design  Del problema al modelo implementado)

> El diseño del sistema determina qué predicir el modelo, quién lo llevará a cabo, cuánto costará la operación y qué ocurrirá cuando se equivoque.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 09 课（模型评估）与第 13 课（机器学习流水线）
**Time:** ~110 分钟

## 学习目标 (Objetivos de aprendizaje)

- Definir los problemas de negocio como tareas de aprendizaje automático, determinar los objetivos de pronóstico, utilizar las decisiones de pronóstico y por qué no basta con las reglas
- 区分离线标标"",线标标"",业务标标与护标标(Guardrail Metric), y comparará cada modelo con la línea de base ordinaria y la línea de base de inicio
- 根据流量数据估计批量推理 (en base a datos de circulación) Batch Inference (en base a la información de los datos de la información de la información de la información de la información) Batch Inference (en base a datos de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información) Batch Inference (en base a datos de datos de datos de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información) 
- Para cada tipo de modelo de fracaso seleccionar estrategia de publicación adecuada (con seguridad)
- 识别反闭环(Feedback Loop) 即模型的决策反过来改变下一版模型训练数据的情形
- 编写机器学习设计文档,并使用固定检查清单为其评分

## 问题(El problema)

Una empresa de suscripción propuso la necesidad de un modelo de predicción de pérdida. Un científico de datos entrenó un módulo de clasificación de grado superior, el AUC de la tasa de cambio de datos alcanzó 0.91 años.

La causa no tiene relación con el algoritmo en sí mismo: nadie decide qué movimiento se debe iniciar después de obtener el número de puntos de pronóstico; el número de puntos de pronóstico se produce una vez por semana, pero el equipo de mantenimiento está en contacto con el cliente todos los días; el etiquetado se toma de una tabla de devolución de los motivos de devolución de pedido al mismo tiempo que se guarda, lo que lleva a que una de las características contiene directamente la respuesta; y nunca nadie ha hecho el modelo en comparación con las reglas que el equipo de clientes ya ha utilizado para que los clientes que no están activos durante dos semanas continuas vuelvan a visitar.

Cada uno de los errores mencionados se produce antes de comenzar el entrenamiento. Son errores de diseño del sistema, y el documento de diseño del sistema de un papel es para hacerlos cada uno de los problemas antes de moverse. Este curso te enseña las decisiones que necesitas tomar en este documento: construirás un conjunto de herramientas para calcular el volumen y el costo del servicio en línea, comparar el modelo con la línea base, y basarte en la evaluación de los documentos de diseño.

## 概念(El concepto)

### Desde objetivos de negocio a tareas de aprendizaje de máquina

 Objetivos de negocio no son iguales a tareas de aprendizaje automático                                                                                                                                                                                                                                                     

1. ¿Qué tipo de entidades se encuentran en el mercado?
2. ¿Qué decisiones se utilizarán para este resultado de pronóstico, por quién o por qué sistema ejecutar esta decisión?
3. ¿Cuándo se necesita obtener resultados de pronóstico, y qué datos ya están disponibles en ese momento?
4. ¿Cómo comprobaste que esta decisión realmente cambió?

| 业务目标 | 预测内容 | 使用预测的决策 | 机器学习任务 |
|---|---|---|---|
| 降低用户流失 | 用户在未来 30 天内取消订阅的概率 | 每晚向风险最高的前 5% 用户发送挽留优惠 | 二分类（Binary classification） |
| 减少欺诈损失 | 一笔支付属于欺诈交易的概率 | 在 100 ms 内决定放行、人工审核或拦截 | 二分类（Binary classification） |
| 保持货架有货 | 未来一周每家门店每天的销量 | 确定每家门店的补货数量 | 预测（Forecasting） |
| 展示相关商品 | 一对 (user, item) 的相关性分数 | 信息流中商品的排列顺序 | 排序（Ranking） |

La segunda es la que más necesita ser detallada. Se ha dejado un número desconocido de eventos y sucesos; se ha previsto que el usuario regrese a sus reservas en los próximos 30 días para que la tarea de esta noche pueda ser seleccionada y emitida.

### ¿qué tiempo no debería usar máquina de aprender

La primera sección de Google                                                                                                                                                                                                                                                            

- Una regla breve sobre la consecución de los objetivos y la vigencia a largo plazo.
- Ni tienes etiquetas ni hay un camino de recogida de etiquetas que pueda hacerse.
-  Nadie según las previsiones ha tomado medidas, por lo que una mejor previsión no traerá ningún cambio―
- Los datos disponibles en el momento de la predicción no contienen señales válidas.
-  El precio de un solo error es inaceptable y no se puede organizar una producción artificial de replicaciones
- El coste de la construcción y mantenimiento de un sistema es superior a los beneficios que pueden aportar las mejores decisiones.

Cuando las reglas se vuelven extensas y frágiles, la introducción de ML sólo comienza a planificar. La tercera sección de la misma guía sugiere que la ML sustituya las reglas iniciales complejas, ya que los modelos aprendidos son más fáciles de actualizar y mantener.

### Sistema de indicadores de tres niveles

Necesitas un conjunto de límites de tres niveles para medir un sistema de aprendizaje automático:

| 层次 | 何时可以测量 | 流失预测示例 |
|---|---|---|
| 离线指标（Offline metric） | 上线前，在留出的历史数据上 | 优惠触发阈值处的 F1、排名前 5% 的精确率 |
| 在线指标（Online metric） | 上线期间，在真实流量上 | 优惠接受率、获得评分的用户占比、分数分布 |
| 业务指标（Business metric） | 上线数周后，通过对照实验 | 实验组与对照组各自的 30 天流失率 |
| 护栏指标（Guardrail metric） | 全程持续监控 | 每挽留一名用户的优惠成本、退订通知率、p99 延迟 |

```mermaid
flowchart LR
    A[离线指标<br/>留出历史数据] --> B[在线指标<br/>线上实时流量]
    B --> C[业务指标<br/>对照实验结果]
    G[护栏指标<br/>绝不能变差] -.-> B
    G -.-> C
```

Estos indicadores se contradicen a menudo: los indicadores de línea son datos históricos, mientras que los datos pasados no tienen un nuevo modelo en marcha; los indicadores de línea dependen de la reacción real de los usuarios a las decisiones del sistema; los indicadores de negocios cambian lentamente, también se mezclan con el ruido de otras acciones de la empresa.

Para seleccionar un indicador de línea que se ajuste a la decisión real. Si las tareas sólo se relacionan con un porcentaje máximo del 5% de usuarios, se debe medir la precisión del 5% anterior; AUC para todos los valores de media, incluye los valores que no se utilizarán en absoluto.

### 基线(líneas básicas)

Un indicador de aislamiento es inútil. Si el mejor alternativo es sólo 0.30, F1 alcanza 0.56 es muy bueno; pero si una regla simple es capaz de alcanzar 0.60, entonces 0.56 es demasiado diferente.

- **平凡基线（Trivial baseline）。**永遠预测多数类, 或永遠预测训练集平均值── hemos hecho esta revisión en una clase de evaluación del modelo──
- **启发式基线（Heuristic baseline）。**Las normas de negocios de la experiencia en el ámbito o las características únicas que se han adaptado a los ensayos de formación.
- **现行系统（Current system）。**Cualquier proceso que esté tomando esta decisión, incluso si es sólo un formulario electrónico en manos del operador.

提升量 (升) se define como el modelo de puntaje menos los puntajes de la línea de base más fuerte. Por favor, consulte los resultados del experimento y preestablezca el nivel de elevación mínimo, y el nivel de elevación debe cubrir el costo adicional de introducción de este sistema.

### Requisitos de datos y etiquetas

开始训练前先回答下面这些问题:

- **标签来源。**¿Qué tabla de datos o qué evento define la etiqueta, por quien es responsable de la manutención?
- **标签延迟。**El resultado real no llegará hasta mucho tiempo después de la emisión de la previsión.
- **标签质量。**¿Quién lo marca? ¿Tiene una tasa de error muy alta?
- **预测时刻的可用性。**¿Todos los rasgos ya existían en el momento en que se hace la predicción? Si un rasgo es posterior al sistema de escritura, se va a filtrar la etiqueta en el entrenamiento concentrado.
- **各类别样本量。**¿Cuántas líneas hay en el modelo? Si solo hay 200 líneas correctas, sólo puedes usar un modelo simple.
- **按时间划分。**Por lo tanto, el tiempo que nos ocupa en la serie de ensayos es el mismo por el mismo motivo.

### 延迟、 volumen de producción y presupuesto de costes

Hay tres números que definen la arquitectura de todos los servicios en línea:

- **延迟预算（Latency budget）。**P99 延迟 es decir, 99 veces de las 100 solicitudes pueden ser completadas en este tiempo.
- **峰值吞吐量（Peak throughput）。** Estimar la capacidad del sistema según el tráfico más ocupado de esa una por minuto, en lugar de según el promedio del día entero
- **成本预算（Cost budget）。**Usar USD/TAN o USD/MILES de pronóstico para expresar, así que para poder transitar hacia el diseño diferente.

La ley de Little) reúne los dos indicadores anteriores: el número de solicitudes en el proceso de ejecución es igual a la cantidad de desglose multiplicada por retraso.

###  Convocatoria por lotes y en línea

En el caso de las predicciones externas, existen dos modelos básicos:

- **批量推理（Batch inference）。**定時任務對所有实體统一评分,并把結果寫入資料表或關鍵值存儲; aplicaciones en la solicitud llegada directamente leer el precalculado porcentaje bueno en la aplicación.
- **在线推理（Online inference）。** aplicativo en el momento de la solicitud de enviar el rasgo al modelo de servicio, y esperar a su actual retorno en el campo de la información.

| 特性 | 批量推理 | 在线推理 |
|---|---|---|
| 数据新鲜度 | 取决于上次运行时间加上任务耗时 | 直接使用当前请求时的最新数据 |
| 请求延迟 | 一次键值查询，仅几毫秒 | 读取特征耗时加上模型计算耗时 |
| 成本驱动因素 | 实体总数乘以每日运行次数 | 按峰值 QPS 预留的服务副本数 |
| 新实体 | 直到下次任务运行前都没有分数 | 第一次请求就能现场评分 |
| 发生故障时 | 旧分数依然可读 | 请求直接失败或超时 |

El costo de la cantidad de datos aumentará con la cantidad de objetos y la cantidad de operaciones diarias, lo que permite el tiempo de caducidad de datos (constantidad) más corto, cada día se ejecutará más veces; el costo en línea aumentará con el flujo de valor máximo, ya que también se debe pagar por copias en vacío en el período de la Bolga. Si una tarea de lote solo requiere una hora de ejecución, entonces no importa cuánto gaste, no puede satisfacer el tiempo de caducidad de no más de una hora.

 En la práctica se adopta habitualmente un esquema mixto: tareas de la cantidad nocturna para el número de usuarios conocidos, los nuevos usuarios y las necesidades de características reales.

### 部署与发布模式 部署与发布模式

Nuevo modelo se encuentra en el siguiente segmento:

1. **影子发布（Shadow）。**El nuevo modelo recibe una imagen de flujo en tiempo real en línea, el sistema sólo registra los resultados de su predicción sin adoptarlos en la práctica.
2. **金丝雀发布（Canary）。**El nuevo modelo comienza a tomar decisiones reales sobre una pequeña parte del flujo, normalmente del 1% al 5%, y luego aumenta la proporción gradualmente, una vez que el indicador se vuelve a rodar.
3. **A/B 测试（A/B test）。**Para dividir a los usuarios en dos grupos de manera individual utilizando diferentes modelos, se necesita un tráfico suficiente y un período de observación suficiente para ver la diferencia.

Cada etapa debe tener la capacidad de completar el rodaje en unos minutos: mantener la versión antigua del modelo en estado de implementación, mediante la configuración de la circulación de cambios.[影子与金丝雀发布课](../../../17-infrastructure-and-production/20-shadow-canary-progressive/docs/en.md)Y [LLM 功能 A/B 测试课](../../../17-infrastructure-and-production/21-ab-testing-llm-features/docs/en.md)También explicó estos tres modos.

### Contrario de la información (en inglés)

Cuando la decisión del modelo cambia los datos de entrenamiento utilizados en la siguiente versión del modelo, se forman los antítulos de los círculos cerrados.

- **干预动作掩盖了真实标签。**流失模型发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发发
- **被拦截的动作没有后续结果。**Modelo de fraude interceptó un pago, por lo que este pago nunca generará una etiqueta de rechazo; el modelo de reentrenamiento en la zona de interceptación se verá cada vez menos en muestras de fraude.
- **曝光限制了反馈来源。**El modelo de clasificación sólo muestra los productos que están en la primera línea, por lo que sólo estos productos pueden ser recogidos hasta el punto de clicar en el mismo.

Las soluciones de la respuesta se centran en el mismo pensamiento central: conservar una parte de los datos no afectados por el modelo. Por ejemplo, dejar una pequeña parte de un grupo de control aleatorio no aceptado por el modelo, o tomar una decisión aleatoria sobre una pequeña parte del flujo, y registrar el número de modelos y la decisión real en cada muestra, para que la formación posterior pueda distinguir entre los datos intervenidos y los datos netos.

### 失败模式与安全底 失败模式与安全底

 Cada componente del sistema se fallará tarde o temprano.  Por favor, en la fase de diseño, fije el movimiento de procesamiento predeterminado de cada fallo, en lugar de que ocurra un accidente en línea, una decisión provisional:

| 故障情形 | 缺乏预案的后果 | 安全兜底（Safe default） |
|---|---|---|
| 模型服务超时 | 请求直接失败 | 降级使用启发式基线 |
| 夜间批量任务失败 | 分数缺失或严重过期 | 在规定时间窗内继续沿用上一次有效分数，超时后切回规则 |
| 特征缺失或超出范围 | 模型对错误输入打出异常分数 | 填充文档规定的默认值并记录日志 |
| 没有任何历史的新实体 | 找不到对应分数 | 使用业务规则或总体均值 |
| 预测分数分布突然漂移 | 大规模做出错误决策 | 暂停自动执行并向人工告警 |

El indicador de una sección de la línea de base de inicio, es también el programa de seguridad de la mayoría de los fallos, por lo que por favor, primero construya-lo.

### 系统设计文档

系统设计文件在训练开始前把上述所有决策汇总到同一处. 系统设计文件在训练开始前把上述所有决策汇总到同一处. 系统设计文件在训练开始前将所有决策汇总到同一处. 系统设计文件在训练开始前将上述所有决策汇总到同一处. 系统设计文件在训练开始前将上述所有决策汇总到同一处. 系统设计文件在训练开始前将上述所有决策汇总到同一处. 系统设计文件在训练开始前将上述所有决策汇总到同一处. 本课的检查器将针对该文件的 JSON版本打分.

| 章节 | 要回答的问题 | 是否为阻断项 |
|---|---|---|
| 问题定义（Problem） | 预测什么、哪项决策使用它、为什么仅靠规则不够？ | 使用预测的决策 |
| 指标（Metrics） | 适用哪些离线、在线、业务与护栏指标？ | 业务指标 |
| 基线（Baselines） | 对比哪些平凡基线、启发式基线和现行系统？ | 启发式或现行系统基线 |
| 数据（Data） | 标签来自哪里、延迟多久、每个特征在预测时是否都已存在？ | 确认无数据泄露 |
| 预算与服务模式（Budgets and serving） | 延迟、峰值 QPS、成本和过期限制分别是多少，哪种服务模式匹配？ | 否 |
| 发布策略（Rollout） | 采用哪些影子、金丝雀和 A/B 阶段，如何回滚？ | 影子或金丝雀阶段，外加回滚方案 |
| 反馈闭环（Feedback loops） | 模型会如何改变自己的未来数据，靠什么保留干净数据？ | 否 |
| 失败模式（Failure modes） | 每种故障的默认兜底动作是什么？ | 为每项故障指定兜底动作 |
| 监控（Monitoring） | 上线之后要持续盯住哪些指标？ | 否 |

```figure
mlprod-serving-cost
```

## 动手实现(Construirlo)

`code/main.py`El código medio sólo utiliza Python 标准库, que contiene tres herramientas: servicio costo modelo 基线对比器, así como diseño de archivos inspector 

### Paso 1: Descripción de la carga de trabajo y el modelo de precios

工作负载保存流量规模和各类预算,成本模型保存单价参数── aquí el precio único es fácil de adoptar para practicar el cálculo de la cantidad total, no es un precio real de los fabricantes.

```python
@dataclass(frozen=True)
class Workload:
    name: str
    entities: int
    requests_per_day: int
    peak_qps: float
    max_staleness_hours: float
    latency_budget_ms: float


@dataclass(frozen=True)
class CostModel:
    batch_dollars_per_million: float = 0.40
    batch_job_hours: float = 1.0
    lookup_dollars_per_million: float = 0.25
    lookup_latency_ms: float = 4.0
    replica_dollars_per_hour: float = 0.50
    replica_qps: float = 200.0
    min_replicas: int = 2
    online_latency_ms: float = 35.0
```

### Paso 2: volumen de la liquidación y coste del servicio en línea

La cantidad de tareas debe ejecutarse dentro del tiempo máximo permitido, el intervalo entre las dos operaciones es el tiempo de efecto y se reduce el tiempo de la tarea en sí misma.

```python
def batch_plan(workload: Workload, costs: CostModel) -> ServingPlan:
    refresh_hours = workload.max_staleness_hours - costs.batch_job_hours
    if refresh_hours <= 0:
        return ServingPlan(
            "batch", False, math.inf, costs.lookup_latency_ms, math.inf, 0.0,
            "staleness limit is shorter than one batch job",
        )
    runs_per_day = 24.0 / refresh_hours
    predictions = workload.entities * runs_per_day
    dollars = (
        predictions / 1e6 * costs.batch_dollars_per_million
        + workload.requests_per_day / 1e6 * costs.lookup_dollars_per_million
    )
    ...
```

En línea servicios de acuerdo con el valor máximo QPS  prepárate un número suficiente de copias, al mismo tiempo que mantenga al menos dos copias para garantizar la alta disponibilidad:

```python
def online_plan(workload: Workload, costs: CostModel) -> ServingPlan:
    replicas = max(costs.min_replicas, math.ceil(workload.peak_qps / costs.replica_qps))
    dollars = replicas * costs.replica_dollars_per_hour * 24.0
    feasible = costs.online_latency_ms <= workload.latency_budget_ms
    ...
```

`choose_serving`Se conservará el plan de retraso y tiempo de efecto de datos, y se devolverá el de menor coste; cuando no haya ningún plan disponible, se devolverá.`None`, te recuerda que necesitas ajustar el presupuesto.

### Paso 3: En comparación con el modelo y la línea de base

En comparación con los instrumentos de la misma indicadora de evaluación del modelo y de todas las líneas base, se dirige a las líneas base más fuertes y no a las más débiles para calcular la cantidad de aumento.

```python
def compare_to_baselines(
    y_true: list,
    model_pred: list,
    baselines: dict[str, list],
    metric,
    metric_name: str,
    higher_is_better: bool = True,
    min_lift: float = 0.02,
) -> BaselineReport:
    if not baselines:
        raise ValueError("a model needs at least one baseline")
    scores = {name: metric(y_true, pred) for name, pred in baselines.items()}
    pick = max if higher_is_better else min
    best_name = pick(scores, key=scores.get)
    model_score = metric(y_true, model_pred)
    lift = model_score - scores[best_name] if higher_is_better else scores[best_name] - model_score
    return BaselineReport(metric_name, {"model": model_score, **scores}, best_name, lift, min_lift)
```

La línea de inicio es una regla de características únicas.`fit_rule`En el entrenamiento de datos, tratar de tomar cada valor de esta característica como valor, mantener el F1 más alto. El programa de demostración entrenó un pequeño modelo de regreso lógico en datos de flujo de datos de síntesis, y lo tomó en comparación con tres líneas de base.

### Paso 4: Por el diseño de archivos

Cada una de las secciones de la lista de control contiene un nombre clave, un peso, un signo de bloqueo o no, información de sugerencia y una función de control.

```python
CheckItem("decision", 2, True, "name the action that uses each prediction", lambda d: _text(d, "problem.decision")),
CheckItem("baselines", 2, True, "add a heuristic or current-system baseline", check_baselines),
CheckItem("no_leakage", 2, True, "confirm every feature exists at prediction time",
          lambda d: get_path(d, "data.features_available_at_prediction_time") is True),
CheckItem("serving_fit", 1, False, "pick a serving mode that meets the staleness, latency, and cost budgets",
          check_serving_fit),
```

`check_serving_fit`Reutiliza el modelo de costos anterior: se lee de los documentos los parámetros de carga de trabajo, y se evalúa el costo y la limitación del modelo de servicio elegido. Si el modelo elegido supera el tiempo de datos, la demora o el presupuesto de costos diarios, el chequeo fracasa.

`review_design_doc`Cuando el punto de aprobación se suma y se subtrae al total de puntos, sólo cuando el punto de aprobación alcanza el 0,85 y no hay ningún bloqueo, el resultado del examen se dará "listo para revisión".

### Sección 5: Procedimiento de ejecución

```bash
python3 code/main.py
npx tsx code/main.ts
```

```console
nightly churn scores
  ok batch        $0.91/day      4 ms  1.0 runs per day over 2,000,000 entities
  ok online      $24.00/day     35 ms  2 replicas sized for 40 peak QPS
  choose: batch

feed ranking, 2-hour freshness
  ok batch       $48.50/day      4 ms  24.0 runs per day over 5,000,000 entities
  ok online      $24.00/day     35 ms  2 replicas sized for 120 peak QPS
  choose: online

=== Model versus baselines (churn, metric F1) ===
  model                    0.564
  days_idle > 12.8688      0.500
  random at base rate      0.232
  majority class           0.000
  model beats the strongest baseline (days_idle > 12.8688) by +0.064
```

La mayoría de las líneas de base F1 se divide en 0, porque nunca se prevé; el oponente realmente competitivo es la regla de la adaptación. El modelo vence 0.064, lo que demuestra que vale la pena en línea. Si se cambian las características de señal más débil, la regla es completamente posible en contra de un modelo super, hasta entonces las reglas en línea directamente son más razonables para el diseño del sistema.

设计文档评审部分会分别打印一个包含六阻断项的薄弱文档,以及一个分分为1.00的完整文档――传入文件路径即可审查您自己的设计文档:

```bash
python3 code/main.py my_design_doc.json
npx tsx code/main.ts my_design_doc.json
```

## 实际应用(Use It)

Cada uno de los componentes de esta caja de herramientas se corresponde a la herramienta real que el equipo de ingeniería usa en la producción.

**基线（Baselines）。**La forma de scikit-learn en el estimador (estimador) proporciona una línea de base común, por lo que se puede integrar directamente en el modelo oficial de la misma línea de flujo:

```python
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.metrics import f1_score

majority = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
base_rate = DummyClassifier(strategy="stratified", random_state=0).fit(X_train, y_train)
mean_value = DummyRegressor(strategy="mean").fit(X_train, y_reg_train)

print(f1_score(y_test, majority.predict(X_test)))
```

`most_frequent`En el caso de la`majority_baseline`, y`stratified`En el caso de la`base_rate_baseline`◊ aprender poco no ofrece una base de datos, ya que las reglas de información provienen de tu área de negocio específica―

**批量服务（Batch serving）。**Por Apache Airflow o Dagster este tipo de trabajo flujo de regulador regularmente se lleva a cabo tareas de evaluación, poner el porcentaje en la lista de almacenamiento o Redis、DynamoDB etc.

**在线服务（Online serving）。**KServe、BentoML、NVIDIA Triton 和 TorchServe 等模型服务框架把模型封装成 HTTP 或 gRPC 接口;对于轻量模型,在普通Web 服务中载模型也能胜任。

**灰度发布（Rollouts）。**Las plataformas de experimentación de Kubernetes en el mundo de la distribución de A/B  pruebas y análisis estadísticos 

**设计评审（Design review）。**Breck  et al. propuso ML 测试评分(ML Test Score), un conjunto que contiene 28 requisitos de control y control de sistemas de producción.

## 交付物(Envío)

本课交付物为 `outputs/skill-ml-design-review.md` El curso de habilidades revisará un documento de diseño de máquinas, priorizando la observación de la falta de interrupción, y aprovechará el volumen y el coste de este curso en línea para la formulación de la selección de servicios.

## 练习(Ejercicios)

1. Por lo tanto ,`choose_serving`添加混合(Hybrid)方案: ya conocido usuario走批量计算, nuevo usuario走在线推理,并比较它的每日成本──
2. 调整流失数据的生成参数, hasta que el modelo deje de derrotar las reglas, el informe hace que el mínimo coeficiente de aumento desaparezca.
3. En el registro de la lista de nuevos`budgets.max_dollars_per_1k_predictions`检查项,并编写一个在缺失项目的时失败的测试──
4. Para pagar las escenas de fraude, redactar un documento de diseño JSON, ejecutar un inspector y corregir todos los obstáculos.
5. 模拟流失挽留中的反闭环: 移除收到挽留优惠用户标签 模拟流失挽留中的反闭环: 移除收到挽留优惠用户标签 模拟流失挽留中的反闭环: 移除收到挽留优惠用户标签 模拟流失挽留中的反闭环: 移除收到挽留优惠用户标签 移除收到挽留优惠用户标签 移除优惠用户标签 移除优惠用户标签 移除 移除 移除 移除 移除 移除 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移动 移 移动 移 移 移动 移 移 移动 移 移 移动 移 移动 移 移 移动 移 移 移动 移 移 移动 移 移 移动 移 移 移动 移 移 移动 移 移 移 移 移 移 移 移动 移 移 移 移 移 移 移 移 移 移 移 移 移 移 移 移 移 移 移 移 移 移 移 移 

## 核心术语(Términos clave)

| 术语 | 通俗说法 | 准确含义 |
|------|----------------|----------------------|
| 机器学习任务（ML task） | “做个流失模型” | 明确预测目标、实体、时间窗口以及消费该预测的业务决策 |
| 离线指标（Offline metric） | “模型跑分” | 上线前在留出的历史数据上计算得到的指标 |
| 在线指标（Online metric） | “线上实时数据” | 模型在真实流量上运行时实时观测到的指标 |
| 业务指标（Business metric） | “最终业务目标” | 决策真正要改善的公司级结果，通过对照实验测量 |
| 护栏指标（Guardrail metric） | “不能伤及无辜” | 新模型上线时绝不允许恶化的约束指标 |
| 基线（Baseline） | “傻瓜模型/对照模型” | 模型必须超越约定幅度的平凡预测器、启发式规则或现行系统 |
| 批量推理（Batch inference） | “离线提前算好” | 定时任务对所有实体评分并将结果存入存储供查询 |
| 在线推理（Online inference） | “实时模型” | 每次请求到达时由模型现场完成评分 |
| 影子部署（Shadow deployment） | “暗发布” | 新模型对实时流量打分，但系统并不采纳其输出 |
| 金丝雀发布（Canary release） | “小流量灰度” | 新模型接管一小部分且逐步扩大的流量决策，并随时准备回滚 |
| 反馈闭环（Feedback loop） | “模型自己训练自己” | 模型的历史决策改变了未来用于训练下一版模型的数据分布 |

## 延伸阅读(Lea más)

- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html): contraste de cerro cerrado, características de la estructura y el coste del sistema alrededor del modelo
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml)En el caso de los modelos, los indicadores de diseño y la formación-servicio son los mismos que los modelos de diseño y de servicio.
- [Breck 等，The ML Test Score (IEEE Big Data 2017)](https://research.google/pubs/the-ml-test-score-a-rubric-for-ml-production-readiness-and-technical-debt-reduction/): 28 normas nucleares de la producción de la medida de la máquina de aprender
- [Kohavi、Tang 与 Xu，Trustworthy Online Controlled Experiments (Cambridge University Press, 2020)](https://experimentguide.com/)Cómo diseñar y operar para obtener conclusiones de A/B
- [Sato、Wider 与 Windheuser，Continuous Delivery for Machine Learning (2019)](https://martinfowler.com/articles/cd4ml.html): Dat 、 modelos y implementación de la versión de la línea de suministro
- [Google Cloud，MLOps: Continuous delivery and automation pipelines in machine learning](https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning)Las tres fases de madurez de la formación y la automatización del servicio
