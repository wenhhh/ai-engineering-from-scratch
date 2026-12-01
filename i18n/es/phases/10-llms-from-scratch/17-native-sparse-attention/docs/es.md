# Originally rare疏注意力 ((Native Sparse Attention, Profundo Buscar NSA)

> En el 64k 词元, la atención ocupa el 70-80% de la demora en el desciframiento del código. Cada laboratorio de modelos abiertos tiene una solución. En el NSA de DeepSeek (ACL 2025) se pueden conservar tres ramificaciones de atención simultáneas, separadamente el procesamiento de palabras de grueso granulento comprimido  palabras de granulento selectivo retenido, así como la distribución de ventanas de deslizamiento en el contexto local, a través de un nuevo conjunto de control de puertas de aprendizaje.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 12 课（键值缓存、FlashAttention）、阶段 7 第 15 课（注意力变体）、阶段 10 第 16 课（差分注意力）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar las tres ramas de atención de la NSA, así como lo que cada uno captura información.
- Explicar a la NSA por qué se puede practicar la formación de la vida, mientras que el método de atención rara se utiliza sólo para la investigación.
- Con el bloque de compresión de tamaño y la opción de top-k como variable, calcula la cantidad de cálculo de la NSA en 64k en la siguiente relación con el total de ahorro de atención.
- Utiliza Python 标准库 en secuencias de sintetizado cortas para realizar tres componentes, verificando el control de peso de los datos.

## 问题(El problema)

序列长度为N 时, plena atención cada nivel necesita `O(N^2)`时间与 `O(N)`键值缓存──64k 词元时,计算和内存带宽需求极大──NSA 论文给出的实测理论估计是:64k 时,注意力占据总解码延迟的 70-80%──下游的首词元时间(TTFT)、每秒词元数和每百万词元成本,都由注意力成本主导──

稀疏注意力(Sparse Attention) es una respuesta evidente. En anteriores intentos se dividió en dos clases.

El modelo se desarrolla en el período de preparación para el aprendizaje del modelo de poca velocidad, y se vuelve a implementar en el algoritmo de la base, en el momento de la investigación.

## 概念(El concepto)

### 三个并行分支 (Tres ramas paralelas)

Para cada consulta, la NSA tiene tres visitas de la caché de valores clave:

1. **压缩分支（Compressed Branch）。**词元按大小 `l`Los bloques, generalmente de 32 o 64 unidades, se comprimen en un resumen de palabras, obteniendo una visión de la gran cantidad de la serie.

2. **选择分支（Selected Branch）。**Utilizando la cantidad de atención de la rama de compresión, se puede identificar los bloques de la parte superior de la sección de compresión más relacionados con la consulta actual.

3. **滑动窗口分支（Sliding-window Branch）。**查询关注 recientemente `W`个词元, normalmente para 512, obtener localmente 上下文──该分支捕获其他 dos posibles omisiones de los modelos de corto tiempo estructural, por ejemplo,语法和局部共指──

Tres brancas de salida a través de la combinación de las puertas de control de cada posición:

```math
\text{out} = g_{\text{cmp}} \cdot \text{out}_{\text{cmp}} + g_{\text{sel}} \cdot \text{out}_{\text{sel}} + g_{\text{win}} \cdot \text{out}_{\text{win}}
```

`g_cmp, g_sel, g_win`Es el peso de control de entrada de las pequeñas PMPs para la entrada y salida.

### ¿Por qué esto es "naturalmente entrenable")

选择顶-k块是离散步骤,离散操作会中断梯度流 (gradiente flujo) ⋅往往稀疏注意力研究 ⋅往往稀疏注意力研究 ⋅往往往稀疏注意力研究 ⋅往往往稀疏注意力研究 ⋅往往往往往的选择操作的反向传播,从而限制训练; 或是使用连续松,但无法在推理时得到真正稀疏性──

NSA se borra de este problema: la división de compresión en sí misma se dirige hacia la secuencia completa, la atención de granos gruesos y pequeños. En la parte superior de la división de compresión se utiliza sólo la mayor cantidad de atención, la elección de los pequeños bloques de compresión. La escala de la producción de la misma se transmite a la sección de compresión a través de la compresión, en lugar de pasar a través de la selección de los bloques. En el interior del bloque seleccionado, la atención a la clave y el valor de la selección es la atención común, por lo que pueden contribuir de manera similar a la salida final.`top_k`La selección de índices no tiene ninguna escala: sólo controla los bloques que se encuentran en el archivo.

Esta es la razón por la cual la NSA puede utilizarse para el entrenamiento preliminar de extremo a extremo.

### 硬件适配内核 (núcleo alineado con el hardware)

NSA internaclaire en dirección a GPU moderno. En el ciclo exterior se realiza una consulta de GQA, en el ciclo interno se realiza una consulta de KV en forma de memoria de acceso aleatorio (SRAM).

论文报告 Triton 内核在 64k 解码时比 FlashAttention 快9倍,并加速随序列长度增长──前向和反向内核均已提供──

### 计算预算 (el presupuesto de cálculo)

¿ Qué ?`N`Por la longitud del proceso,`l`Para comprimir el bloque de tamaño,`k`Por la cantidad de selección,`w`Por la ventana de la navegación,`b`Por el tamaño de los bloques elegidos, normalmente es igual a `l`¿Qué es eso?

- 压缩分支: cada consulta `O(N/l)`个键,总计 `O(N * N / l)`¿Qué es eso?
- 选择分支: cada consulta `O(k * b)`个键,总计 `O(N * k * b)`¿Qué es eso?
- 滑动分支: cada consulta `O(w)`个键,总计 `O(N * w)`¿Qué es eso?

总计:`O(N * (N/l + k*b + w))`¿Qué es eso?

Cuando`N = 64k, l = 64, k = 16, b = 64, w = 512`, por costo de consulta`1000 + 1024 + 512 = 2536 keys`, completa atención para`64000 keys`, calcular la cantidad se reduce 25 veces.

Cuando`N = 128k, l = 64, k = 16, b = 64, w = 512`, por costo de consulta`2000 + 1024 + 512 = 3536 keys`, completa atención para`128000 keys`, reducción 36 veces, aumento de la longitud de la secuencia, este es el objetivo central.

### Comparación con otros métodos (¿Cómo se compara?)

| 方法 | 可微 | 真实推理加速 | 远距离召回 |
|--------|---------------|----------------------|-------------------|
| 仅滑动窗口 | 是 | 是 | 失败 |
| 跨步 / 块稀疏 | 是 | 是 | 部分 |
| KV 剪枝（H2O、StreamingLLM） | 不适用，推理时方法 | 是 | 部分 |
| MoBA（Moonshot） | 部分 | 是 | 良好 |
| NSA | 是，原生可微 | 是，64k 时 9 倍 | 与完整注意力相当 |

Con la misma publicación de MoBA ((Moonshot,arXiv:2502.13189) adopta una manera similar de pensar, y el principio de MoE se utiliza para el bloque de atención.

```figure
sliding-window-attention
```

## 动手实现(Construirlo)

`code/main.py`En la secuencia de sintetizado breve se realizan tres brancas, y se muestra:

- 压缩 MLP:为教学清晰,使用简单平均值池化(Mean Pooling)基线;真实 NSA 使用可学习 MLP。
- Por el compresión de los bloques de la parte superior de la selección.
- Recientemente`w`个词元上的滑窗注意力──
- 门控组合──
- Comparado con la cantidad de impresión calculada en la atención completa.

### 第 1 步:将词元压缩为块(Pase 1: comprimir los tokens en bloques)

```python
def compress(K, l):
    n = len(K)
    n_blocks = (n + l - 1) // l
    out = []
    for b in range(n_blocks):
        start, end = b * l, min((b + 1) * l, n)
        block = K[start:end]
        summary = [sum(row[d] for row in block) / len(block) for d in range(len(K[0]))]
        out.append(summary)
    return out
```

### Paso 2: Atención de ramas comprimidas)

Para la consulta y la compresión de teclas de operación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la ley.

### 第 3 步:top-k 块选择(Pase 3: selección de bloque de top-k)

选择分数最高的 `k`个压缩块的索引,载入其原始未压缩词元,再计算注意力──

### Paso 4: la atención de la ventana deslizante)

取最近 `w`个词元, a ellos se ejecuta el estándar de atención.

### Sección 5: Puerta + combinación)

En la consulta se produce un pequeño MLP para la entrada con tres puertas de control, y la salida final se divide en tres brancas de salida y de aumento.

### 第 6 步: calcular la cantidad de datos (Etapia 6: contar la cantidad de datos)

Imprimir los números clave y los números totales de cada cuadro de la consulta, con la atención completa.`N`Por ejemplo, el nombre de la persona que ha sido nombrada en el documento de la Comisión de Derechos Humanos (CEDEAO) es el nombre de la persona que ha sido nombrada en el documento de la Comisión.`l = 32, k = 4, w = 128`时,NSA Cada consulta`32 + 128 + 128 = 288`La atención total es de 1024 horas, reducida 3,5 veces.

## 实际应用(Use It)

NSA ha sido utilizado para DeepSeek 自身长上下文预训流水线──截至 2026 年 4 月,公开推理集成状态为:

- **DeepSeek 内部**El programa de investigación de la Agencia Nacional de Investigación (NSA) se ha desarrollado en el ámbito de la investigación de la investigación de la información y de la información.
- **vLLM**: está en desarrollo experimental para DeepSeek-V3.x NSA 支持──
- **SGLang**El proyecto de ley de la NSA se ha desarrollado en el marco de la investigación y de la investigación.
- **llama.cpp / CPU**: no apoya; en la capacidad de CPU, la separación de núcleo interno no vale la pena.

适合使用 NSA:

-  objetivos sobre el siguiente: más de 64 mil, y calcular el presupuesto de la formación previa o continua.
- 部署 DeepSeek 自身长上下文检查点,其权重原生支持 NSA──

Casiones inadecuadas:

- 部署 ya tiene un modelo de entrenamiento de atención, sin entrenamiento continuo no se puede modificar la NSA.
- Por debajo de 16k, las ventas superan las de la economía.
- Batch-1 交互聊天──延迟敏感解码会受益, pero sólo el tiempo de la duración de la siguiente se ha establecido──

## 交付成果(Envío)

本课产 出  `outputs/skill-nsa-integrator.md` Determinar el formato de la formación previa, generar un programa de integración de la NSA: compresión de bloques de tamaño, de arriba a abajo, ventanas de movimiento, control de la MLP de amplitud, selección de núcleos, así como la suficiente para demostrar que la estructura ha modificado razonablemente su estructura en concreto 

## 练习(Ejercicios)

1. En 1024 词元合成序列上运行 `code/main.py` Usar tres grupos de análisis`(l, k, w)`, imprimir la cantidad de cálculo. Encontrar el número mínimo de preguntas, mientras que mantener la atención relativa completa en el examen de gran mar en el 95% de la tasa de retorno.

2. Se sustituirá el compresor de acumulación de valores promedio por un pequeño MLP de aprendizaje, de dos niveles, dimensiones ocultas 32 ̊. En el entrenamiento en la tarea de síntesis de la señal para el valor promedio del bloque, se puede medir la diferencia de confusión de la base de datos en relación con la media de valores de acumulación ̊.

3. 实现门控 MLP,以查询为输入,输出三个标量――展示合理行为:随机查询时近似均加权,命中远远块时主要加权选择分支――

4. 计算支持 NSA's 70B 模型在 128k 上下文的键值缓存预算,8 KV 头、头维度 128、BF16──与完整注意力和MLA相比,第10阶段第14课已显示MLA 数值──找出 NSA 细粒度分支键值缓存等于完整注意力时序列长度──

5. 阅读 NSA 论文(arXiv:2502.11089) 第 4 节, us三句话解释为何复复用压缩分支注意力分数做顶-k 选择,而不是单独计算路由分数──答案必联系梯度流──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 压缩分支（Compressed Branch） | “粗粒度视图” | 对块平均键计算注意力，每查询 $O(N/l)$ 个键，提供全局上下文 |
| 选择分支（Selected Branch） | “Top-k 块” | 对压缩分支分数最高的 `k` 个块进行细粒度注意力 |
| 滑动窗口（Sliding Window） | “局部上下文” | 对最近 `W` 个词元计算注意力，捕获短程模式 |
| 原生可训练性（Native Trainability） | “开着稀疏做预训练” | 稀疏模式在预训练中学习，而非推理时外挂 |
| 压缩块大小 l（Compression Block Size l） | “粗粒度视图的组大小” | 合成一个摘要的词元数，通常 32-64 |
| Top-k | “保留哪些块” | 读取原始词元的压缩块数量，通常 16 |
| 滑动窗口 W（Sliding Window W） | “局部注意力半径” | 通常 512，更短损害局部连贯性，更长浪费计算 |
| 分支门控（Branch Gate） | “如何混合三路” | 逐位置 MLP 输出，为三个分支贡献加权 |
| 硬件适配（Hardware Alignment） | “内核友好的稀疏” | 选择使实际 GPU 内核能兑现理论加速的稀疏模式 |
| DeepSeek 稀疏注意力（DSA） | “NSA 后继” | Deepseek Sparse Attention，DeepSeek 技术谱系中 NSA 之后的架构 |

## 延伸阅读(Lea más)

- [Yuan 等：《原生稀疏注意力：适配硬件且可原生训练的稀疏注意力》（arXiv:2502.11089，ACL 2025 最佳论文）](https://arxiv.org/abs/2502.11089): original
- [《DeepSeek-V3 技术报告》（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437)La NSA se encuentra en la lista de los miembros de la familia.
- [Moonshot AI：《MoBA：面向长上下文大语言模型的混合块注意力》（arXiv:2502.13189）](https://arxiv.org/abs/2502.13189):同期研究, enfoque en la aplicación de los bloques de la UE
- [Beltagy 等：《Longformer：长文档 Transformer》（arXiv:2004.05150）](https://arxiv.org/abs/2004.05150):滑动窗口的起源
- [Xiao 等：《StreamingLLM：使用注意力汇聚点的高效流式语言模型》（arXiv:2309.17453）](https://arxiv.org/abs/2309.17453)NSA 改进的推理时稀疏基线: NSA 改进的推理时稀疏基线: NSA 改进的推理时稀疏基线: NSA 改进的推理时稀疏基线: NSA 改进的推理时稀疏基线: NSA 改进的推理时稀疏基线:
- [Dao 等：《FlashAttention-2》（arXiv:2307.08691）](https://arxiv.org/abs/2307.08691)La NSA dentro de la energía nuclear superó 64K
