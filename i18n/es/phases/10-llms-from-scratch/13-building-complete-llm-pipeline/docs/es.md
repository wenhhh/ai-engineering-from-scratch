# 构建完整大语言模型流水线 (Construcción de un oleoducto completo de LLM)

> El contenido de las clases 1 a 12 es una misma línea de flujo de agua. Este curso proporciona estructuras, las conectará de un extremo a otro.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 的全部第 01-12 课
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- Los siguientes 12 cursos se componen en un conjunto de reglas de flujo de agua que se pueden repetir:
- 定义阶段间的交付物契约(Contrato de artefacto): cada etapa consume qué、produce qué, así como la siguiente etapa cómo verificar la entrada
- 构建编排器(Orchestrator),跟踪实验、计算交付物哈希,并依据评估值控制发布决策
- 设计回滚方案(Rollback Plan): qué entregas son más baratas, cuáles más caras, así como el precio de los puntos de inspección dañados

## 问题(El problema)

Antes de las clases, todos pueden trabajar independientemente: los componentes de los sistemas de cálculo de datos han sido entrenados, los componentes de los sistemas de cálculo de datos han sido preparados, los componentes de los sistemas de cálculo de datos han sido preparados, los modelos de incentivos han sido preparados, los sistemas de cálculo de datos han sido evaluados, los sistemas de cálculo han sido evaluados, los sistemas de cálculo han sido iniciados, pero cada uno de ellos tiene su propio guión, su propio método de determinación, su propio método de producción y su propio método de producción.

El entrenamiento del modelo de vanguardia no es un cuaderno de notas. Llama 3 405B consumió aproximadamente 3000 millones de H100 小时, DeepSeek-V3 utiliza aproximadamente 280 millones de H800 小时. En este período, una vez que el punto de inspección se deteriora, una vez que se contamina el dato o una vez que se evalúa, todo puede hacer que el equipo pierda una semana de tiempo real y un mes de GPU.

Es una práctica integral. No se ejecuta la línea de flujo de todo el ordenador de un ordenador de la parte superior a la parte superior, sino que se redacta un coordinador de cada etapa, se describe el ordenamiento de la operación, se controla el verificador de la decisión de la publicación, y se permite a un tercero con sólo un documento de recarga de su trabajo.

Este modelo se expande desde 100M hasta 1T  Parámetros siguen sin cambiar. De igual manera, los cuatro componentes: limpieza, ordenador, evaluación y almacenamiento de objetos, ya pueden funcionar Llama 3, también pueden funcionar su GPT residual. La diferencia es el tamaño numérico de cada fase de la configuración, y no la estructura de la línea de flujo.

## 概念(El concepto)

### 十二个阶段 (Las Doce Etapas)

Cada clase de la etapa 10 se encuentra en una fase de flujo de agua.

```mermaid
graph TD
    S1["01 分词器词表（Tokenizer Vocab）"] --> S2["02 已训练分词器"]
    S2 --> S3["03 分片数据集"]
    S3 --> S4["04 基座模型检查点"]
    S4 --> S5["05 扩展训练配方"]
    S5 --> S6["06 SFT 检查点"]
    S6 --> S7["07 奖励模型 + PPO 策略"]
    S6 --> S8["08 DPO 策略"]
    S7 --> S9["09 CAI / GRPO 改进策略"]
    S8 --> S9
    S9 --> S10["10 评估报告"]
    S9 --> S11["11 量化权重"]
    S11 --> S12["12 推理服务器"]
    S10 --> GATE["发布门槛（Ship Gate）"]
    S12 --> GATE

    style S1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style S4 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style S9 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style GATE fill:#1a1a2e,stroke:#51cf66,color:#fff
```

阶段 07 和 08 pueden funcionar, los demás son duramente dependientes. 阶段 02 阶段 02 阶段 02 阶段 02 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 2 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3 阶段 3

### 运行清单(El Manifiesto)

运行清单(Manifest) es un documento, que describe completamente una operación, suficiente para que se pueda volver a poner en marcha. Todo lo que surge de la línea de agua no debe depender del estado de la lista.

```
pipeline_version: 1.2.3
seed: 42
git_commit: a1b2c3d4
stages:
  01_tokenizer:
    recipe: bpe_32k
    input_hash: sha256:...
    output_hash: sha256:...
    wall_clock_sec: 3600
    cost_usd: 12
```

阶段 N 的输出哈希就是阶段 N+1 的输入哈希── cualquier desviación se detiene en la línea de flujo, por lo que se descubre la pérdida de datos lo antes posible── de los compañeros de otro continente, también se puede utilizar de la misma manera para verificar si su repuesto a la fase de determinación ha generado la misma entrega que usted─

En la práctica, el equipo utiliza un pequeño modelo y un inspector de limpieza YAML, para hacer una comparación diferente con la operación exitosa anterior.

### 交付物类型(Tipado de artefactos)

Cada etapa de salida es de un tipo de entrega. No es un catálogo opaco, ni un enlace, sino que tiene un tipo de nombre conocido.

| 阶段 | 交付物类型 | 关键字段 |
|-------|--------------|-----------|
| 01-02 | 分词器（Tokenizer） | vocab.json、merges.txt、config.json、哈希 |
| 03 | 数据集（Dataset） | shards[]、行数、词元数、去重统计 |
| 04-05 | 检查点（Checkpoint） | weights.safetensors、config.json、优化器状态、步数 |
| 06 | 监督微调模型（SFT Model） | 检查点 + SFT 配方 + 数据混合比例 |
| 07 | 奖励模型（Reward Model） | RM 检查点 + 偏好数据哈希 |
| 08-09 | 策略（Policy） | 检查点 + 参考哈希 + beta + 已消耗 KL 预算 |
| 10 | 评估报告（Eval Report） | 基准分数 + 回归差异 + 评估数据哈希 |
| 11 | 量化模型（Quantized Model） | 量化权重 + 校准数据 + 相对 FP16 的准确性差值 |
| 12 | 服务器规格（Server Spec） | 端点 + 模型哈希 + 配置 + 可观测性挂钩 |

 Mecanismo de tipo para prevenir los fallos más comunes: poner la salida de la etapa 08 como la entrada de la etapa 06 , hacer que el modelo de entrenamiento de DPO se distribuya a lo largo de la ruta SFT 

### 评估门(La Puerta Eval)

La publicación no es un entrenamiento completo, sino que el entrenamiento se completa y se define por la evaluación.

```
gates:
  mmlu:      >= baseline + 0.5   # 不得退化
  humaneval: >= baseline + 1.0
  truthfulqa: >= baseline         # 不得下降
  safety_refusal_rate: <= 0.05
  kl_from_reference: <= 25.0
  cost_total_usd: <= 50000
```

Cada entrada es un valor numérico, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada, no puede ser un número de entrada.

两门能阻止多数灾难――*回归) *门要求新模型在核心基准上至少不低于旧模型,用于捕获训练缺陷――*KL 预算(KL Budget) *门要求对齐后策略相对参考模型漂移不超过X,用于发现过度对齐――每条生产流水线都有两者――

### 编排器(El Orquestrador)

编排器 es un pequeño fragmento de código, responsable de leer el orden, la fase de orden, el seguimiento de la entrega y cualquier acuerdo contra su tiempo de detención.

编排器职责很集中:

1. Desde el análisis de la lista de datos, tenemos a la lista de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de
2. Para cada etapa, comprobar si la salida de espera ya existe y si es correcta, se puede saltar.
3. 运行阶段, capture stdout/stderr, measure actual tiempo y costes
4. 验证输出哈希是否符合下游阶段的预期输入哈希──
5. 失败时写出部分清单,记录确切失败阶段,并以非零状态退出──

Esto necesita aproximadamente 200 gradas de Python, similar a este curso.`code/main.py`◊ verdadero uso de la línea de agua`torchrun`O `ray`En el grupo se ejecutan las fases, pero el ordenador mismo se ejecuta en un solo equipo.

### 实验跟踪与交付物存储 (Experimento de seguimiento y almacenamiento de artefactos)

 Dos sistemas externos para la línea de flujo de agua proporcionan apoyo básico

**实验跟踪器（Experiment Tracker，wandb、neptune、mlflow）。**按阶段记录损失曲线、评估标标标和系统遥测──三周后需要比较运行A与B,就去跟踪器中查看──团队几乎总是使用托管跟踪器,因为自编编写会占用本应投入训练的时间──

**交付物存储（Artifact Store，S3、R2、GCS）。**Se utiliza para el almacenamiento de objetos invariables de los puntos de control, conjuntos de datos, instrumentos de evaluación y informes de evaluación.`latest.pt`Este tipo de nombres de archivo fácilmente de usar,`ckpt-7b-step-20000-sha256:abc123.safetensors`Sólo es un acuerdo.

编排器向两者写入──跟踪器供应人查看图表,交付物存储供下一阶段查找输入──

### 成本核算 (Costing)

Una formación de vanguardia tiene un monto claro, el presupuesto está en dos partes.

**运行前估算（Pre-run Estimate）。**Desde el cálculo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de desempleo de la tasa de los desempleo de la tasa de desempleo de la tasa de los desempleo de los desempleo de la tasa de los desempleo de los desempleo de la tasa de los desempleo de los desempleo de los desempleo de la tasa de los desempleo de los desempleo de los desempleo de los años.

**运行中跟踪（In-run Tracking）。** Cada etapa registrará el tiempo y el costo reales en el balance.  Cada etapa concluye con el control del presupuesto restante. Si una etapa supera el pago, se debe evaluar el presupuesto restante en la siguiente fase. No hay que esperar hasta que los inversores vengan a la hora de encontrar que el dinero se ha agotado.

Llama 3                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $61M，DeepSeek-V3 报告的主要预训练成本为 $5.6M: La diferencia proviene principalmente de la eficiencia de hardware y de la mezcla de expertos (Mixure-of-Experts, MoE); pero por eso se pueden ver costes concretos, porque los dos equipos siguen por etapa, no sólo por el seguimiento de la operación.

### La capacidad de reproducción frente al determinismo)

两者不相同──*可复现(*Reproducible) *指同样清单、代码和基础设施,产生下游指标等价的检查点──*确定性(Deterministic) *指输出逐位相同──

El entrenamiento de modelos de lenguaje moderno es repetible, pero no tiene certeza. La incertidumbre de la secuencia de regresión de los entrenamientos distribuidos, la incertidumbre de los GPUs y la precisión mixta de los mismos, hacen que el número de puntos de subida de diferentes operantes surja de 1 a 5 niveles de diferencia. Esto no afecta a los indicadores finales de la no variación, pero deja que los cambios de nivel no puedan realizarse. El método de tratamiento consiste en registrar las entradas de cada fase, las salidas de hash y los principales indicadores.

```mermaid
graph LR
    M["运行清单（Manifest）v1.2.3"] --> O["编排器（Orchestrator）"]
    O --> S["阶段 01 → 12"]
    S --> AS["交付物存储（Artifact Store）\n（内容寻址）"]
    S --> ET["实验跟踪器（Experiment Tracker）\n（指标、曲线）"]
    AS --> GATE["评估门槛（Eval Gate）"]
    ET --> GATE
    GATE -->|通过| SHIP["发布（Ship）"]
    GATE -->|失败| ROLL["回滚方案（Rollback Plan）"]

    style M fill:#1a1a2e,stroke:#0f3460,color:#fff
    style GATE fill:#1a1a2e,stroke:#e94560,color:#fff
    style SHIP fill:#1a1a2e,stroke:#51cf66,color:#fff
    style ROLL fill:#1a1a2e,stroke:#c0392b,color:#fff
```

### Regreso de la plantilla

运行开始前,写清每阶段失败后的处理,分为三类──

- **重跑便宜**(数小时):分词器、评估、量化、推理服务器, directamente volver a correr。
- **中等成本**(数天):SFT、DPO、CAI, conserva el modelo de base, sólo vuelve a correr a la etapa completa。
- **昂贵**(cuantas semanas, millones de dólares): Pre-training. El programa de recorrido no es una recorrida, sino que se utiliza el último punto de control válido para modificar los datos.

阶段依有类型和哈希, por lo tanto el ordenador puede calcular automáticamente la re-roll集合:让失败阶段及其全部后代失效. 阶段 06(SFT) fracaso hará que 06、07、08、09、10、11、12 失效.

### 2026 年观察到的生产配方(Recetas de producción observadas en 2026)

El número de equipos de la primera línea se encuentra en el mismo esqueleto.

- Por ejemplo, el código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de
- 预训练:10-20T 词元, principalmente es 网页、代码和合成数据──采用 Muon 或 AdamW 优化器,FSDP2 或 DeepSpeed ZeRO-3,梯度检查点(Gradient Checkpointing),BF16 权重与 FP32 主副本──
- 监督微调(Supervised Fine-tuning,SFT):500k-2M instrucciones para, mezclado de datos artificiales y sintetizados, para el conjunto de evaluación estrictamente de peso
- Para la alineación: DPO o CAI + GRPO。 sólo en la medida de la frecuencia de los signos preferidos、DPO es difícil de manejar cuando se utiliza RLHF。
- 评估:MMLU-Pro、MATH、HumanEval+、GPQA、SWE-Bench Verified、LiveBench, así como los que el público nunca haya visto en su vida.
- 量化: servicio utiliza 4 位 GPTQ o AWQ;准确性差值
- 服务:vLLM、TensorRT-LLM o motor de desarrollo, adopción de continuas operaciones de lote,

El valor de cada seis meses cambia una vez, el esqueleto no cambia.

```figure
beam-search
```

## 动手实现(Construirlo)

Este código de clase es un ordenador y un revisor de orden, y no un guión de entrenamiento de 12 partes. Cada etapa utiliza el emplazamiento para realizar la simulación, generación de forma y entrega de salida de objetos.

完整实现见 `code/main.py`❖ La clave:

- `Manifest`Número de datos: Río de agua versión 随机种子  Git 提交 阶段 门。
- `Stage`Número de datos: nombre, tipo, entrada, salida, tiempo, costo.
- `Orchestrator.run()`En el caso de los países de la Unión Europea, el número de personas que han recibido el permiso de residencia es de aproximadamente un millón de personas.
- `EvalGate.check()`: read取值, comparar con los últimos informes de evaluación, regresar a través o fallar.
- `ArtifactStore`(内存实现): según el caso de la memoria,
- `CostTracker`: por etapas y acumulado seguimiento, más allá de la limitación de tiempo de parada.

`main.py`El flujo de agua central se ejecuta en 12 fases de ocupación, genera un listado, y provoca una evaluación fallida, mostrando la ejecución de la publicación de la operación.

## 实际应用(Use It)

標準工作流程有三条命令── tiene tres órdenes

```bash
python code/main.py plan    # 验证清单、估算成本、打印 DAG
python code/main.py run     # 执行阶段，写入 manifest.out.yaml
python code/main.py gate    # 读取 manifest.out.yaml，应用评估门槛，决定发布或暂缓
```

Rust  versión运行相同 `plan`步骤:

```bash
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson plan
```

Cada vez que lo hace .`plan` La mayoría de las deficiencias en la fase de planificación se manifestarán, por ejemplo, la falta de valor de la puerta  la falta de tiempo y el exceso de presupuesto  la ejecución `plan`没有成本,运行 `run`则贵──应在便宜的一侧发现缺陷以节省费用──

`gate`输出为 `SHIP`O `HOLD: <reason>` La ejecución de la suspensión no fue un fracaso, sino un punto de decisión

## 交付成果(Envío)

本课产 出  `outputs/skill-llm-pipeline-reviewer.md` Introducir el plan de flujo de agua, que revisará todos los contratos: tipo de fase, cadena de acceso, puerta, recorrido, programa de cálculo de costes, evaluación de la falta de evaluación, KL, presupuesto ilimitado, o una lista de funcionamiento de evaluación y datos de entrenamiento mezclados, serán rechazados.

## 练习(Ejercicios)

1.  extender la organización, apoyo a la fase 07 y 08 y ejecutar, utilizar la base de normas `concurrent.futures`模块── confirmar el registro final de las dos fases de salida, y la entrada de la etapa 09 哈希是两者的确定性组合──

2. 添加污染检查) 门──给定评估数据集哈希与训练数据集分片,计算重叠(精确字符串匹配或 13 元语法匹配) 重叠超过0.1% 时失败──输入被污染的训练集,确认门会暂缓运行结果发布──

3. Desde el primer principio de implementación de la estimación de costos. Etapa 04 (pre-training) El volumen de cálculo se estima en 6 x parámetros x tokens, suponiendo que el BF16 de H100 tiene un valor de 989 TFLOPs, el modelo de explotación de los puntos de cálculo de los modelos (MFU) tiene un 40%, por GPU 小时 2.50 $.

4. 实现部分回滚──模拟阶段 09(CAI) fracasa, luego vuelve a correr 09 hasta 12, retener 01-08 缓存──编排器应通过哈希识别缓存交付物品并跳过它们──测量对整整重跑节省的实际时间──

5. 添加可观测性(Observabilidad) ―― para cada etapa de la transmisión de OpenTelemetry 跨度(Span), la propiedad contiene la cantidad de parametros、 ya visto el número de palabras、 pérdida y costo── será enviada a la transmisión de la transmisión de la transmisión a la colección de datos en el local.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 运行清单（Manifest） | “配方文件” | 描述流水线版本、种子、逐阶段配置和门槛阈值的 YAML 或 JSON，足以重放一次运行 |
| 内容寻址（Content-addressed） | “按哈希而非名称” | 按内容 SHA-256 存储交付物，避免混淆版本 A 和 B |
| 评估门槛（Eval Gate） | “发布标准” | 基准指标和安全分数的数值阈值，通过后才能将交付物标为可发布 |
| KL 预算（KL Budget） | “对齐漂移多远” | 对齐阶段累计 $\mathrm{KL}(\text{policy} \Vert \text{reference})$ 的上限，以门槛强制执行 |
| 模型浮点运算利用率（Model FLOPs Utilization，MFU） | “用了多少 GPU” | 实际 FLOPs 除以理论峰值，70B 规模通常为 40%，7B 为 55% |
| 回滚方案（Rollback Plan） | “坏了怎么办” | 预先为各阶段写好的失败动作：重跑、回退、修改输入后重训 |
| 编排器（Orchestrator） | “指挥者” | 读取清单、调度阶段、验证哈希，并在任何契约违反时停止的进程 |
| 交付物存储（Artifact Store） | “权重的版本化 S3” | 不可变、内容寻址的对象存储，是检查点、数据集和评估报告的唯一事实来源 |
| 可复现（Reproducible） | “重放得到相同指标” | 权重逐位不同但下游指标等价，是分布式大语言模型训练的现实目标 |
| 成本门槛（Cost Gate） | “不能超过 X” | 运行前成本估算与运行中跟踪器；估算超预算时流水线拒绝启动 |

## 延伸阅读(Lea más)

- [Dubey 等，2024：《Llama 3 模型家族》](https://arxiv.org/abs/2407.21783): más detallado de la línea de flujo de agua, que cubre los datos, la formación, la preparación y la evaluación
- [DeepSeek-AI，2024：《DeepSeek-V3 技术报告》](https://arxiv.org/abs/2412.19437)La eficiencia es la prioridad de la línea fluida, el coste es aproximadamente una décima parte del entrenamiento de la Llama 3
- [Kaplan 等，2020：《神经语言模型的缩放定律》](https://arxiv.org/abs/2001.08361): Relación inicial de cálculo, datos y parámetros
- [Hoffmann 等，2022：《训练计算最优的大语言模型（Chinchilla）》](https://arxiv.org/abs/2203.15556): Modificación de Kaplan, re-clasificación del presupuesto de datos moderno
- [PyTorch FSDP2 文档](https://pytorch.org/docs/stable/fsdp.html): en PyTorch 2.4+ 中替代 FSDP1 的分布式训练原语
- [Weights & Biases 大语言模型报告](https://wandb.ai/site/solutions/llms/)Modelo de aprendizaje de lenguaje:
