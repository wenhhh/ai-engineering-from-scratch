# 特征存储与训练-服务偏差(Máscaras de características y esquemas de servicio de capacitación)

> Una característica debe ser definida por un solo conjunto, pero hay dos formas de leer: el entrenamiento lo lee en el valor histórico de cada etiqueta, el servicio lo lee en su valor más reciente. Cuando los dos métodos de lectura no coinciden, lo que el modelo ve en línea es una entrada que nunca ha sido entrenada.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 08 课（特征工程）、第 13 课（机器学习流水线）、第 15 课（时间序列）与第 19 课（机器学习系统设计）
**Time:** ~100 分钟

## 学习目标 (Objetivos de aprendizaje)

- 说明离线存储(Tienda fuera de línea) 、在线存储(Tienda en línea) 、实体(Entidad) 、事件时间(Event Timestamp) y el tiempo de existencia(TTL)
- 实现时间点正确连接(Punto en tiempo Correcido Junte),并展示朴素连接如何把未来数值复制进训练数据
- 列举造成训练-服务偏差的四类原因:双套代码路径、过期特征、默认值不符合时间穿越
- 构建特征注册表(Feature Registry), que la misma característica se defina al mismo tiempo que se ofrece el entrenamiento y el servicio
- En no leer futuros datos de fecha, en función de fecha histórica de nuevo relleno (re) una nueva característica
-                                                                                                                                                                                                                                                               

## 问题(El problema)

Un equipo desarrolla un modelo de pronóstico de pérdida de datos.`user_id`Colocar la etiqueta y la característica de usuario en contacto, no utilizar `days_since_last_purchase`訓練出一条規則,离线准确率高达0.948──

Pero en el flujo real de entrada en línea, su rendimiento no es como una versión anterior más antigua, más simple. Originalmente, el registro de características de usuario conserva el valor de la actualización de cada usuario, desde el día de etiquetado, unas semanas después de que un usuario que hizo la última orden en el 115o día, en el 175o día, mostró que ya había 60 días inactivos, por lo que el registro de características le dio a conocer directamente a la respuesta al modelo.

Estas dos deficiencias provienen de la misma fuente: entrenamiento y servicio utilizan dos conjuntos diferentes de métodos para calcular la misma característica. Este curso se basará en los componentes centrales del almacenamiento de características: redacción de registro de características, historial, tiempo de conexión, almacenamiento en línea de TTL y detector de diferencias, y se utilizará el código de demostración para recoger los dos defectos descritos anteriormente.

## 概念(El concepto)

### Dos lecturas de la misma característica

La forma de formación y el servicio en línea se diferencian considerablemente en relación con las características de la solicitud de datos:

| 特性 | 训练（离线） | 服务（在线） |
|---|---|---|
| 核心问题 | “这 1000 万个 (entity, time) 对在各自时刻的特征值分别是什么？” | “这一个实体此刻的特征值是什么？” |
| 时间维度 | 过去大量的历史时间点 | 当前时刻 |
| 数据规模 | 每次作业数百万行 | 每次请求一行 |
| 延迟要求 | 几分钟内完成即可 | 几毫秒内返回 |
| 存储介质 | 离线存储：带时间戳的完整历史，存放于列式文件或数据仓库 | 在线存储：每个实体的最新值，存放于键值数据库 |

La función de almacenamiento de datos se basa en el mismo conjunto de características definidas y se mantiene en el mismo tiempo.

```mermaid
flowchart LR
    R[原始事件] --> D[注册表中的<br/>特征定义]
    D --> O[离线存储<br/>带时间戳的历史数据]
    O --> J[与标签做<br/>时间点连接]
    J --> T[训练集]
    O --> M[物化同步]
    M --> N[在线存储<br/>每个实体的最新值]
    N --> S[线上服务请求]
    S --> L[记录的服务特征日志]
    L --> K[偏差检测]
    J --> K
```

### 实体、时间  y TTL

Cada línea de registro de características puede ser dibujada con cuatro conceptos:

- **实体（Entity）。**Características descritas en el tema clave, por ejemplo `user_id`O `card_id`¿Qué es eso?
- **事件时间戳（Event timestamp）。**El valor de la característica en el tiempo de creación en el negocio. Por ejemplo, hasta el 14 de día, el tiempo de su evento es el 14 de día.
- **创建时间戳（Created timestamp）。**系统把这个行写入存储的时间点――今天运行的回填任务将写出事件时间很早――但创建时间是今天的新行――
- **生存时间（TTL）。**El valor de las características más válido de edad.

Compartir el mismo cuerpo, fuente de datos y un conjunto de características de TTL se denominan típicamente características.

### 时间点正确连接 ((punto en tiempo Correctos articulaciones)

Una muestra de entrenamiento necesita emparejar la etiqueta con el valor de las características que ya existían en el momento de la etiqueta.

1. 找到同一实体的所有特征行──
2.                                                                                                                                                                                                                                                               
3. Desde el centro hasta el final.
4. Si el tiempo de etiqueta se reduce al tiempo del evento que excede el TTL, se lo abandona.

A continuación, en el caso de un usuario, el etiquetado ocurre en el día 16, el rasgo aparece por semana:

| 特征行日期 | `purchases_30d` | 时间点连接 | 仅按 `user_id` 的朴素连接 |
|---|---|---|---|
| 7 | 4 | | |
| 14 | 3 | 选中 | |
| 21 | 1 | 未来数据 | |
| 28 | 0 | 未来数据 | 选中 |

El examen de etiquetas es si el usuario no ha consumido entre el 17 de enero y el 46 de enero. La línea de características del 28 de enero ya se ha registrado en el período de silencio posterior al día de etiquetas.

También en la primera clase de la serie de tiempo tenemos la misma razón por la que el tiempo se divide en datos.

### 訓練-服務偏差的因因因

Google Reglas de aprendizaje automático将训练服务偏差 (Próferencia de servicio-entrenamiento-servicio) se define como la diferencia entre el rendimiento de la formación y el rendimiento de la formación en línea, y enumera tres tipos de raíces generales: dos tipos de tratamiento de datos en línea diferentes, la distribución de datos entre el entrenamiento y el servicio y la variación de la distribución de datos en línea cerrada.

| 成因 | 实际发生的事情 | 演示程序中的例子 |
|---|---|---|
| 双套代码路径 | 训练与服务用两套不同代码计算特征 | 服务窗口多算了 `now - 30` 那一天，而训练窗口没有 |
| 过期特征 | 服务读到的特征与训练所用特征的时效年龄不同 | 训练读取按周快照，而新服务现算实时值 |
| 默认值不一致 | 两条路径用不同的数值填补缺失值 | 训练对“尚无购买”填 365，服务却填 -1 |
| 时间穿越 | 训练读到了标签时刻之后的未来特征值 | 朴素连接对每条标签都取最新快照 |

El artículo 32 del mismo manual requiere que se utilice el mismo código entre la línea de entrenamiento y la línea de servicio de servicio en la medida de lo posible.

### Títulos de registro

Registro) es un registro de características definidas. Cada registro contiene nombre, objeto, fuente de datos, cambio de lógica, ventana de tiempo, valor de usuario, TTL, responsable, número de versión y documentación de información.

两条规则保证 no sale desordenado:

-                                                                                                                                                                                                                                                               
- modificar la definición debe ser una nueva versión, la versión antigua continúa conservándose, para que el modelo viejo que todavía está en funcionamiento pueda continuar utilizando las mismas características de calificación que cuando se practica.

### 历史回填(Backfills)

La nueva característica de la línea de inicio no tiene registro histórico, pero el entrenamiento de modelo requiere que se define el valor de cada momento de cada etiqueta histórica.

El costo de cálculo de la recopilación aumenta con el número de entidades multiplicadas por el número de días, y también contiene una fuga oculta: el recopilado de hoy en día escribe el tiempo del evento anterior, pero el dato de origen que se lee puede contener tardíos hasta que se complemente o se modifique el registro posterior.

### 检测偏差

La sección 29 de la misma guía sugiere: registrar el valor de las características utilizadas en el servicio y repetirlas o analizarlas durante el entrenamiento. Incluso si se solicita un pequeño porcentaje de registro de muestras, también es suficiente para verificar la conformidad.

Para determinar los factores concretos, sólo se necesita comparar los tres componentes:

1. En el caso ideal, la diferencia debe ser de 0.
2. 实时现算与训练连接──这把时效差异 (estimanía) 单独隔离出来──
3. Se trata de un sistema de código que se encuentra separado de un sistema de código que se encuentra separado de un sistema de código que se encuentra separado de un sistema de código que se encuentra separado de un sistema de código que se encuentra separado de un sistema de código que se encuentra separado de un sistema de código que se encuentra separado de un sistema de código que se encuentra separado de un sistema de código que se encuentra separado de un sistema de código que se encuentra separado de otro sistema de código.

```figure
mlprod-pit-join
```

## 动手实现(Construirlo)

`code/main.py`El código medio sólo utiliza Python 标准库. El tiempo se utiliza para indicar el número de días completos, el volumen de trabajo de una vez por semana se realiza en el 7/14... hasta el 175...

### Paso 1: Características definidas y registro

`FeatureDefinition`Cambiar la lógica a datos estructurados: modo de agrupación, ventana de tiempo y valor predeterminado.`compute`方法绝不会读取晚于   Cómo es esto?`as_of`De hecho.

```python
@dataclass(frozen=True)
class FeatureDefinition:
    name: str
    entity: str
    aggregate: str
    window_days: int | None
    default: float
    version: int = 1
    owner: str = "growth-team"
    description: str = ""

    def compute(self, events: list[Event], as_of: int) -> float:
        visible = [e for e in events if e.day <= as_of]
        if self.window_days is not None:
            visible = [e for e in visible if e.day > as_of - self.window_days]
        if self.aggregate == "count":
            return float(len(visible))
        if self.aggregate == "sum":
            return round(sum(e.amount for e in visible), 2)
        if self.aggregate == "days_since_last":
            return float(as_of - max(e.day for e in visible)) if visible else self.default
        raise ValueError(f"unknown aggregate {self.aggregate!r}")
```

`FeatureRegistry.register`允许重复注册完全相同的定义, pero si el mismo nombre y la versión define diferente, se rechazará el informe directo.`fill_defaults` asegurar que los dos caminos utilicen el mismo valor predeterminado en caso de falta de características

模型通过类似 `spend_30d@1`La versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión.`compute`Y `fill_defaults`¿Cómo se puede hacer esto?`@`Su nombre está en la versión más reciente.`@`                                                                                                                                                                                                                                                              `ValueError`, evitar拼写失误静默读成最新版本── esta citación al mismo tiempo como nombre clave en la línea de almacenamiento, hace que vuelva a llenar、 en línea almacenamiento y servicio lectura todo el proceso de bloqueo de la misma versión definición──

### Paso 2: Reempleno de almacenamiento en línea

```python
def backfill(registry: FeatureRegistry, names: list[str], events: list[Event], days: list[int]) -> list[FeatureRow]:
    rows = []
    for entity, entity_events in sorted(group_events(events).items()):
        for day in days:
            rows.append(FeatureRow(entity, day, registry.compute(names, entity_events, day)))
    return rows
```

El programa de demostración fue desarrollado por 299 usuarios en 25 个快照日回填 3 个特征,共生成 7475 行特征记录──

### Paso 3: tiempo punto de conexión

Primero, las características de cada objeto se ordenan según el día; luego, para cada etiqueta, se utiliza`bisect_right`找到不晚于标签日的最晚一行;最后再通过 TTL 检查丢弃过陈旧的行──

```python
def point_in_time_join(labels: list[LabelRow], rows: list[FeatureRow], ttl_days: int | None = None) -> list[JoinedRow]:
    by_entity: dict[str, list[FeatureRow]] = defaultdict(list)
    for row in rows:
        by_entity[row.entity].append(row)
    days_index = {}
    for entity, entity_rows in by_entity.items():
        entity_rows.sort(key=lambda r: r.day)
        days_index[entity] = [r.day for r in entity_rows]
    joined = []
    for label in labels:
        days = days_index.get(label.entity, [])
        pos = bisect.bisect_right(days, label.day) - 1
        match = by_entity[label.entity][pos] if pos >= 0 else None
        if match is not None and ttl_days is not None and label.day - match.day > ttl_days:
            match = None
        joined.append(JoinedRow(
            label.entity, label.day, label.label,
            match.day if match else None, match.values if match else None,
        ))
    return joined
```

### Paso 4: Cuantificar las filtraciones de datos causadas por las conexiones simples

`naive_latest_join`El programa de demostración se basa en las reglas de etiquetas de construcción de las secciones 100、120 y 140 y se adapta a las reglas de las secciones de entrenamiento de los dos conjuntos, y luego se utilizan las reglas de tiempo para probar las nuevas reglas de las secciones 145:

```console
  naive join used a snapshot from after the label day for 100% of rows
  offline accuracy, naive join: 0.948 (rule: idle > 53 days)
  offline accuracy, PIT join:   0.893 (rule: idle > 19 days)
  accuracy on day 145, trained with naive join: 0.763
  accuracy on day 145, trained with PIT join:   0.876
```

朴连接在离线评估时显得更强(0.948对0.893), llegó a los nuevos datos pero es más evidente inferior(0.763对0.876);;

### Paso 5: Desarrollo de la información en línea y la materialización

El almacenamiento en línea para cada entidad sólo conserva una línea de registro más reciente, y rechaza regresar más allá de la fecha de TTL.`materialize`Sólo escribir en el día no tarde que el tiempo de funcionamiento de la actividad.

```python
class OnlineStore:
    def __init__(self, ttl_days: int):
        self.ttl_days = ttl_days
        self._latest: dict[str, FeatureRow] = {}

    def write(self, row: FeatureRow) -> None:
        current = self._latest.get(row.entity)
        if current is None or row.day >= current.day:
            self._latest[row.entity] = row

    def read(self, entity: str, now: int) -> dict[str, float] | None:
        row = self._latest.get(entity)
        if row is None or row.day > now or now - row.day > self.ttl_days:
            return None
        return dict(row.values)
```

Cuando el TTL es 10 天时, en el 145 天读取会返回第140 天的特征行; si no ha habido un nuevo materialismo, llegar a la 160 天再读就会改变默认值, ya que el 140 天的行已经过期20 天了。

### Seis pasos:

`detect_skew`En comparación con las dos partes`(entity, day)`Cuando el conjunto de elementos clave de las dos imágenes es diferente o está en el espacio, se lanza directamente.`ValueError`Porque la falta de solicitud oculta la diferencia, y sin la necesidad de la solicitud de examen nada se prueba.

```python
def detect_skew(
    training: dict[tuple[str, int], dict[str, float]],
    serving: dict[tuple[str, int], dict[str, float]],
    features: list[str],
    tolerance: float = 1e-6,
    max_mismatch_rate: float = 0.01,
) -> list[SkewReport]:
    if set(training) != set(serving):
        raise ValueError(f"{len(set(training) ^ set(serving))} keys are in only one view: log and compare the same requests")
    if not training:
        raise ValueError("no requests to compare")
    keys = sorted(training)
    reports = []
    for feature in features:
        diffs = [abs(training[k][feature] - serving[k][feature]) for k in keys]
        mismatches = sum(1 for d in diffs if d > tolerance)
        rate = mismatches / len(keys)
        mean_diff = sum(diffs) / len(keys)
        reports.append(SkewReport(feature, len(keys), rate, mean_diff, rate > max_mismatch_rate))
    return reports
```

 El programa de demostración registra las solicitudes realizadas entre los días 141 y 150 de la serie de aplicaciones (incluyendo 20 nuevos usuarios sin ningún registro histórico), y el concepto de ejecución se menciona en el capítulo 1:

```bash
python3 code/main.py
npx tsx code/main.ts
```

```console
=== Skew checks on 383 logged requests, days 141 to 150 ===
  online store read  vs  training join (one definition, same snapshots)
    ok   days_since_last_purchase   mismatch   0.0%  mean |diff|    0.00
    ok   purchases_30d              mismatch   0.0%  mean |diff|    0.00
    ok   spend_30d                  mismatch   0.0%  mean |diff|    0.00
  fresh compute      vs  training join (staleness only)
    SKEW days_since_last_purchase   mismatch  83.0%  mean |diff|    2.77
    SKEW purchases_30d              mismatch  30.5%  mean |diff|    0.38
    SKEW spend_30d                  mismatch  37.1%  mean |diff|   16.77
  second code path   vs  fresh compute (code differences only)
    SKEW days_since_last_purchase   mismatch   5.5%  mean |diff|   20.07
    SKEW purchases_30d              mismatch  12.5%  mean |diff|    0.13
    SKEW spend_30d                  mismatch  12.5%  mean |diff|    5.09
```

按顺序解读 这三组输出:

- **同一定义、同一快照。**En línea almacenamiento y entrenamiento de la conexión se llevan los mismos lotes de material, por lo que la diferencia es de cero.
- **数据时效差异。**El valor actual en tiempo real es diferente de la actualidad en la mayoría de las solicitudes; aquí los datos actualizados no son mejores, ya que el modelo que se aprende durante el entrenamiento es el valor de la actualidad más tardía de seis días.
- **代码实现差异。**El segundo conjunto de código de ruta tiene un 12,5% de desajuste, ya que se calcula más de un día; y`days_since_last_purchase`Aunque sólo se cometieron errores en los nuevos usuarios, el porcentaje de errores es del 5,5% pero el error es de -1, 365 y -1.

## 实际应用(Use It)

La fiesta es un almacén de características abiertas. Todos los componentes de la fiesta tienen un concepto de respuesta:

| 从零实现组件 | Feast 对应物 |
|---|---|
| `FeatureDefinition`, `FeatureRegistry` | 特征仓库中的 `Entity`、`FeatureView` 与 `Field`，通过 `feast apply` 注册 |
| `FeatureRow` 历史表 | 离线存储，例如基于 Parquet 文件或数仓表的 `FileSource` |
| 带 TTL 的 `point_in_time_join` | `store.get_historical_features(entity_df=..., features=[...])` |
| `materialize` | `feast materialize-incremental <end time>` |
| `OnlineStore.read` | `store.get_online_features(features=[...], entity_rows=[...])` |
| 创建时间戳校验 | 数据源上的 `created_timestamp_column` 与 `filter_by_created_timestamp=True` |

Feast 中的特征定义大致如下(代码 快速进门例,运行本课不需要安装它):

```python
from datetime import timedelta

from feast import Entity, FeatureView, Field, FileSource
from feast.types import Float32, Int64

user = Entity(name="user", join_keys=["user_id"])

user_activity_source = FileSource(
    name="user_activity_source",
    path="data/user_activity.parquet",
    timestamp_field="event_timestamp",
    created_timestamp_column="created",
)

user_activity = FeatureView(
    name="user_activity",
    entities=[user],
    ttl=timedelta(days=10),
    schema=[
        Field(name="purchases_30d", dtype=Int64),
        Field(name="spend_30d", dtype=Float32),
        Field(name="days_since_last_purchase", dtype=Int64),
    ],
    source=user_activity_source,
)
```

Luego, el entrenamiento y el servicio se desarrollaron en forma totalmente idéntica.

```python
from feast import FeatureStore

store = FeatureStore(repo_path=".")

training_df = store.get_historical_features(
    entity_df=labels_df,
    features=["user_activity:purchases_30d", "user_activity:days_since_last_purchase"],
    filter_by_created_timestamp=True,
).to_df()

online = store.get_online_features(
    features=["user_activity:purchases_30d", "user_activity:days_since_last_purchase"],
    entity_rows=[{"user_id": 42}],
).to_dict()
```

`labels_df`Cada uno guarda un rótulo y su`user_id`¿Qué es esto?`event_timestamp`Y el valor de etiqueta. Feast  Documentos señalan: el TTL aquí es calculado en relación con el tiempo de cada línea en el marco de datos físicos, y no en relación con el tiempo actual de la iniciación de la consulta.`point_in_time_join`El TTL de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela`filter_by_created_timestamp=True`Para evitar que la filtración de datos entre en el conjunto de entrenamiento; no todos los terminales de almacenamiento fuera de línea apoyan esta opción, no apoyan los terminales de información directa y no silenciosamente ignorado.

Tecton、Hopsworks y las características de aprendizaje de máquina en las plataformas de nube de todo tipo han adoptado la misma separación de almacenamiento en línea/offline. En cuanto a la detección de parámetros, la validación de datos de flujo de tensores se puede comparar con datos de entrenamiento y datos de servicio para detectar parámetros de entrenamiento-servicio; Breck  et al.

## 交付物(Envío)

本课交付物为 `outputs/skill-feature-skew-audit.md` El curso de habilidades de auditoría de cada proyecto se centra en la existencia de diferencias en el tiempo de trayectoria y de formación, en el modo de conexión de la verificación de características definidas, valor predeterminado, novedad de los dos caminos y en el mecanismo de registro necesario para la verificación de diferencias.

## 练习(Ejercicios)

1. 将快照间隔将7天改为1天,重新运行数据时效对比并解释结果变化──
2. Para establecer el TTL en 3 días, estadística tiene un montón de entrenamiento para usar el valor predeterminado en función de la característica.
3. - ¿ Qué ?`FeatureRow`Añadir crear el día de la publicación, modificar la lógica de conexión para ignorar más tarde que el día de la publicación de las características.
4. ¿ Qué ?`spend_7d`Registrarse para`spend_30d`La versión 2 se ejecuta y se imprime simultáneamente en dos versiones de la matrícula.
5. 修复                                               `legacy_serving_features`En el medio de la pregunta hasta que el tercer grupo de la diferencia de inspección pase, la lista de cada modificación que se hace.

## 核心术语(Términos clave)

| 术语 | 通俗说法 | 准确含义 |
|------|----------------|----------------------|
| 特征存储（Feature store） | “特征数据库” | 基于同一套特征定义计算特征并同时服务于训练与线上推理的系统 |
| 离线存储（Offline store） | “训练数据仓库” | 保存带事件时间戳的完整特征历史，供训练作业与回填读取 |
| 在线存储（Online store） | “特征缓存” | 保存每个实体的最新特征值，供线上服务以毫秒级延迟读取 |
| 实体（Entity） | “主键 ID” | 特征所描述的对象键，例如用户或银行卡 |
| 事件时间戳（Event timestamp） | “事情什么时候发生” | 该特征值在真实业务中生效的时间点 |
| 时间点连接（Point-in-time join） | “截至时刻关联” | 为每条标签匹配事件时间戳不晚于标签时刻的最新特征行的连接操作 |
| TTL | “过期时间” | 特征值在被读取方视作缺失之前的最大允许有效年龄 |
| 物化（Materialization） | “同步到线上” | 把离线存储中的最新特征值复制到在线存储中的作业 |
| 回填（Backfill） | “补算历史特征” | 在历史日期上运行特征定义以补齐过往特征记录 |
| 训练-服务偏差（Training-serving skew） | “离线挺好、上线就崩” | 训练时与线上服务时的特征分布或计算行为不一致 |

## 延伸阅读(Lea más)

- [Feast：时间点连接](https://docs.feast.dev/getting-started/concepts/point-in-time-joins)TTL 语义与创建时间 过说明
- [Feast 官方文档](https://docs.feast.dev/): Características de la información, almacenamiento fuera de línea, almacenamiento en línea y la materialización
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml): entrenamiento-servicio diferencia relativa 条例 (§ 29 hasta § 37 条)
- [Breck 等，Data Validation for Machine Learning (SysML 2019)](https://research.google/pubs/data-validation-for-machine-learning/)Google: Sistema de verificación de datos y análisis de diferencias de servicios
- [TensorFlow Data Validation 指南](https://www.tensorflow.org/tfx/guide/tfdv)Modelo de evaluación, análisis de diferencias y análisis de desplazamiento
- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html): Dependencia de datos del modelo con la tecnología de la línea fluvial
