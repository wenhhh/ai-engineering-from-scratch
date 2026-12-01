# DualPipe并行(DualPipe Paralelo)

> DeepSeek-V3 en 2,048 bloques H800  gráfico procesador (GPU) entrenamiento, especialidad mixta, mezcla de expertos, MOE) distribuido en diferentes puntos.

**Type:** Learn
**Languages:** Python (stdlib, schedule simulator), Rust
**Prerequisites:** 阶段 10 · 05（分布式训练、FSDP、DeepSpeed）、阶段 10 · 14（开放模型架构与 MoE）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Cuatro componentes de DualPipe (PROV/REUTER) y por qué se organizan las ventanas sobrepuestas
- 解释大规模流水线气泡问题,区分实际工程与宣传语中的无气泡──
- 手工追踪 8 个流水线并行(Pipeline Parallelism,PP) proceso、16 个微批次(Micro-Batch) de DualPipe 调度, confirman la correcta reversa de la corriente llenar los espacios de tiempo de cada uno.
- 陈述 DualPipeV(Sea AI Lab,2025): elimina duplicado de parámetros, en el tiempo de la operación de expertos no habilitados a un precio de una burbuja más grande.

## 问题(El problema)

En aproximadamente 2k bloques H800 GPUs en el entrenamiento 671B MOE 模型, encontrará tres botellas superpuestas entre sí:

1. **内存压力（Memory Pressure）。**Cada bloque de GPU 保存模型的一部分──在 8k 序列、61 层、128 个头下,激活内存(Activación de memoria) Muy grande──
2. **流水线气泡（Pipeline Bubbles）。**传统流水线并行(GPipe、1F1B) Que la GPU espere en esta etapa de entrada o escala tiempo 空── en 8 个阶段, incluso usando 1F1B 调度, también puede haber alrededor del 12% de la GPU 时间消耗在气泡──
3. **跨节点全互连（Cross-Node All-to-All）。**带专家并行的MOE将专家分散在各节点中.  Cada vez que se inicia una conexión completa, se inicia una palabra en el que se envía al experto, se inicia una comunicación y se produce un resultado.

Cada problema tiene un único esquema: gradiente de control (Gradient Checkpointing) resolver la memoria, burbuja cero (Zero Bubble) (Sea AI Lab, 2023) resolver la burbuja de agua, especialista en la comunicación y el núcleo (Kernel) resolver la interconnección. DualPipe los coordinará: en un solo bloque de trabajo hacia adelante / hacia atrás, sobrepone el cálculo y la comunicación, al mismo tiempo que se infunde en los pequeños grupos desde los dos extremos de la línea de agua, utilizando la modulación que se forma para ocultar toda la interconnección en la ventana de cálculo.

报告结果:流水线气泡几乎消除,DeepSeek-V3 de 14.8T 词元训练中 GPU利用率超过95%──

## 概念(El concepto)

### 流水线并行回顾(Refrescar el paralelismo de la tubería)

Se distribuirá el modelo de N 层 a P 个设备――设备 `i`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `i * N/P .. (i+1) * N/P - 1` Micro-grados de equipos 0 hacia delante fluyen hacia P-1, y de P-1 hacia delante fluyen hacia 0― cada equipo sólo recibe la salida del equipo anterior para comenzar hacia delante, sólo los equipos de abajo fluyen hacia arriba y luego fluyen hacia el lado contrario―

GPipe(Huang 等人,2019) una vez se ha modificado una pequeña cantidad de tiempo, se ha perdido la mayor parte del tiempo de la GPU ⋅1F1B ⋅Narayanan 等人,2021) se ha ejecutado varias pequeñas cantidades de hacia delante y hacia el contrario.

DualPipe más adelante, en esta base añadir dos ideas:

### 思路 1:工作块分解(Idea 1: descomposición de piezas)

Cada uno de los bloques de trabajo se divide en cuatro partes:

- **注意力（Attention）。**P/K/V  proyección、 atención y salida de proyección¬
- **全互连分发（All-to-All Dispatch）。**跨节点通信,将词元送往对应专家──
- **多层感知机（Multilayer Perceptron，MLP）。**El Ministerio de Educación 专家计算。
- **全互连合并（All-to-All Combine）。**跨节点通信,将专家输出送回──

Reverso de los bloques de trabajo aumentan estas operaciones de cada una de sus versiones de gradiente. DualPipe se conectará totalmente con el siguiente bloque de trabajo, se conectará totalmente con el siguiente MLP de trabajo.

### 思路 2: doble dirección调度 (idea 2: programación bidireccional)

La mayoría de los flujos fluviales se encuentran en la fase de la transición de la corriente de agua a la corriente de agua, en la fase de la transición de la corriente de agua a la corriente de agua, en la fase de la transición de la corriente de agua a la corriente de agua, en la fase de la transición de la corriente de agua a la corriente de agua, en la fase de la transición de la corriente de agua a la corriente de agua, en la fase de la transición de la corriente de agua, en la fase de la transición de la corriente de agua, en la fase de la transición de la corriente de agua, en la fase de la transición de la corriente de agua, en la fase de la transición de la corriente de agua, en la fase de la transición de la corriente de agua, en la fase de la transición de la corriente de agua, en la fase de la transición de la corriente de agua, en la fase de la transición de la corriente de agua, en la transición de la corriente de agua, en la transición de la corriente de la corriente de agua, en la corriente de la corriente de agua, en la corriente de la corriente de agua, en la cual se encuentra en la corriente de la corriente de agua.

Por eso, el equipo.`i`必须同时保存流水线前部的层 `i`Y la parte posterior de la capa`P - 1 - i` Éste es el significado de DualPipe: cada dispositivo conserva dos copias de las capas de modelo necesarias, en cada dirección una. En la escala de DeepSeek-V3, el costo de copia de parámetros es dos veces mayor. Porque los expertos han distribuido el MoE, los expertos están muy distribuidos, y el costo adicional de las dos capas de copia de los no expertos es muy pequeño, por lo que se puede soportar

El punto clave es que, en una dirección, el flujo de la dirección anterior y el de la dirección opuesta se superponen en la posición de la burbuja original en la regla de un solo sentido, eliminando así la burbuja.

### 手工追踪调度 (un calendario rastreado a mano)

考虑 P = 4 个进程(Rank) 、8 个微批次,分为 4 个正向和 4 个逆向──时间从左向右推进,各行为设备进程──

```
           时间（Time）→
进程 0:  F1 F2 F3 F4  F5R F6R F7R F8R  B1 B2 B3 B4  ...
进程 1:     F1 F2 F3  F4/F5R F6R F7R   B1 B2 ...
进程 2:        F1 F2  F3/F5R F4/F6R    B1 ...
进程 3:           F1  F2/F5R F3/F6R    ...
```

F4/F5R significa: proceso 1 en el mismo tiempo, al mismo tiempo que ejecuta los pequeños grupos de 4 de la línea de agua de izquierda a derecha) y los pequeños grupos de 5 de la línea de agua de izquierda a izquierda) This is the specific operation meaning of 双向

交叉流在进程 2 较早重叠,在进程 0 和 P-1 最晚重叠──调度中稳定的阶段, cada proceso se superponerá hacia adelante en X 方向 y hacia atrás en Y 方向──计算持续忙碌,前向所需的全部互连分发藏在反向计算内,全互连合并藏在前向计算内,气泡被挤出──

### 气泡核算 (cuentación de burbujas)

标准 1F1B 流水线气泡, es decir, el tiempo de cada proceso perdido:

```
bubble_1F1B = (P - 1) * forward_chunk_time
```

La mejora de la burbuja cero redujo las burbujas, pero no se redujo a zero. En la fase de estabilidad, cuando el número de pequeñas cantidades de agua se puede reducir dos veces más que la profundidad de la línea de flujo, la burbuja se redujo a cero.

 La propaganda es  sin burbujas; el significado técnico es 气泡不随微批次数增长;; análisis posterior de Sea AI Lab DualPipeV / Cut-in-half) señala que sólo los expertos y las empresas no son botellas 时才完全无气泡; existe EP 驱动的全互联通信时,总会有调度折中;;

### DualPipeV 改进(DualPipeV  el refinamiento)

Sea AI Lab(2025) encontró que, no se trata de una duplicación de datos para el propósito de comunicación de EP, duplicar los parámetros es una forma de gasto. DualPipeV se inyectará en doble dirección en el doble de la duplicación para la configuración de V, sólo necesita un parámetros de la duplicación.

权衡如下:

| 特性 | DualPipe | DualPipeV | 1F1B | Zero Bubble |
|---------|---------|-----------|------|------------|
| 每设备参数副本数 | 2 | 1 | 1 | 1 |
| 气泡随微批次数的变化 | 恒定 | 小幅增长 | 增长 | 增长 |
| 计算与通信重叠 | 完全 | 部分 | 极少 | 部分 |
| 适用情形 | EP 密集的 MoE | 稠密模型或轻量 EP | 基线 | 任意流水线 |

### Sobre 14.8T 词元训练的意义 (qué significa para una carrera de 14.8T-token)

DeepSeek-V3 en 2,048 bloques H800 GPU 上预训练 14.8T 词元, consume aproximadamente 2.8M GPU 小时──使用简单 1F1B 时,1215% 会损失于流水线气泡,即 340420K GPU 小时,足够训练一个完整的70B 模型──DualPipe 收回其中大部分──没有日志内部很难直接量化贡献,但论文声称整个训练的平均 GPU利用率超过95%──

Para el entrenamiento de menor escala ((( menos de 1k bloques de GPU), DualPipe  es demasiado complejo: la burbuja en relación con el costo total es menor, 密模型训练也很少遇到全互连瓶── para el entrenamiento de MoE de la vanguardia de los miles de bloques de GPU, es prácticamente indispensable──

### En la tecnología está en la posición donde se encuentra en la pila)

- con**完全分片数据并行（Fully Sharded Data Parallel，FSDP）**互补(阶段 10 · 05) ・・・FSDP 将模型参数分片到各进程,DualPipe 调度跨进程计算,两者可以组合──
- 兼容 **ZeRO-3**梯度分片──双副本复制的状态记录必须与 ZeRO的分片梯度协同──
- 需要针对集群拓调优的**自定义全互连内核（Custom All-to-All Kernels）**◦ Profundidad de búsqueda de la fuente de la base de datos es una referencia para la realización.

```figure
expert-capacity
```

## Usar el método

`code/main.py`Es un flujo de agua.`(P, n_micro_batches, schedule)`, imprimir 1F1B、Zero Bubble、DualPipe 和 DualPipeV de cada uno de los estándares estables de la fase de utilización.

El valor de la simuladora consiste en: cambiar el número de unidades, observar cómo crece la proporción de burbujas de 1F1B, mientras que DualPipe no se hará.

Los siguientes son los siguientes aspectos de la formación:

- 选择能整除微批次的流水线并行深度──
- 确保专家并行网格(Mesh) apoyo doble hacia todo el interconexión。DeepSeek 内核可作为参考。
- 首次使用预计要花一周调试调调本身, estado de registro detalles繁──
-  Por el proceso de monitoreo de la GPU utilization rate, no sólo para ver el total.

## 交付成果(Envío)

本课产 出  `outputs/skill-dualpipe-planner.md` Proporcionará estrategias de flujo de agua, algoritmos de regulación y proporción de burbujas anticipadas bajo la escala de objetivo.

## 练习(Ejercicios)

1. Uso `(P=8, micro_batches=16, schedule=dualpipe)`Y `(P=8, micro_batches=16, schedule=1f1b)`运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` calcular la diferencia de la tasa de utilización de la GPU, expresada en el número de horas de GPU recibidas por cada entrenamiento

2. Manual de dibujo`(P=4, micro_batches=8, schedule=dualpipe)`La tabla de regulación. En cada espacio de tiempo, marque las pequeñas cantidades de ID y dirección, para encontrar la primera vez que no hay espacio de burbujas.

3. 阅读DeepSeek-V3 技术报告(arXiv:2412.19437) 的图 5──找出DualPipe 前向工作块内全互连分发的重叠窗口,解释计算调度如何隐藏它──

4. Se calcula en dos fases el número de componentes de DualPipe en 70B 密模型、P=8 流水线阶段, así como en 671B MoE 模型、P=16 阶段.

5. La segunda es la de la segunda, que se utiliza en el mercado de la tecnología de la información.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 流水线气泡（Pipeline Bubble） | “各进程空闲时间” | 流水线阶段等待输入或梯度而浪费的 GPU 周期 |
| 一前向一反向（One Forward One Backward，1F1B） | “默认流水线调度” | 交错执行一次前向和一次反向，是 DualPipe 对比的基线 |
| Zero Bubble | “Sea AI Lab 2023” | 将反向拆为 B（输入梯度）和 W（权重梯度），几乎填满流水线 |
| DualPipe | “DeepSeek-V3 调度” | 双向流水线加计算通信重叠，气泡不随微批次数增长 |
| DualPipeV | “减半” | V 形改进，去掉两倍参数复制，代价是气泡稍大 |
| 工作块（Chunk） | “流水线工作单元” | 一个微批次经过一个流水线阶段的一次前向或反向 |
| 全互连分发（All-to-All Dispatch） | “把词元送给专家” | 将词元路由到指定 MoE 专家的跨节点通信 |
| 全互连合并（All-to-All Combine） | “取回专家输出” | MLP 后收集专家输出的跨节点通信 |
| 专家并行（Expert Parallelism，EP） | “专家分布在各 GPU” | 将 MoE 专家分片到各进程，让不同 GPU 保存不同专家 |
| 流水线并行（Pipeline Parallelism，PP） | “层分布在各 GPU” | 将模型层分片到各进程，是 DualPipe 调度的维度 |
| 气泡比例（Bubble Fraction） | “浪费的 GPU 时间” | (bubble_time / total_time)，DualPipe 将其推向零 |

## 延伸阅读(Lea más)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437），第 3.3.2 节和图 5](https://arxiv.org/abs/2412.19437):DualPipe  principal referente
- [DeepSeek：DualPipe GitHub 仓库](https://github.com/deepseek-ai/DualPipe): Open Source Reference Implementation, contend DualPipeV (Corte en la mitad) Modelo
- [Qi 等人：零气泡流水线并行（arXiv:2401.10241，Sea AI Lab 2023）](https://arxiv.org/abs/2401.10241):前身 Cero burbuja。
- [Sea AI Lab：去掉 Dual 后，DualPipe 可以更好](https://sail.sea.com/blog/articles/63)El proyecto de investigación de la empresa de investigación de la industria de la información (DepSeek) se ha desarrollado en el marco de la investigación de la investigación de la investigación de la información de la industria de la información.
- [Narayanan 等人：PipeDream / 1F1B（arXiv:1806.03377，2018–2021）](https://arxiv.org/abs/1806.03377): DualPipe a la comparación de 1F1B 调度
- [Huang 等人：GPipe（arXiv:1811.06965，2018）](https://arxiv.org/abs/1811.06965)El problema de la contaminación de la tierra y la contaminación de la tierra
