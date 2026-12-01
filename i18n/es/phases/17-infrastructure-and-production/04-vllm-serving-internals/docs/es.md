# 服务引擎内部机制(Serving Engine Internals):PageAttention、连续批处理与分块预填充

> La capacidad de desglose de los motores de servicio modernos depende de tres mecanismos predeterminados que se refuerzan entre sí, no de una sola técnica. La atención pagada siempre se inicia. El batch continuo de los nuevos requerimientos se acumula en los últimos tiempos.`code/main.py`En la actualidad, el proceso de procesamiento de la carga continua se ha simplificado, con el método de la VLLM, la modificación de preempleo y el código.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化连续批处理调度器)
**Prerequisites:** 阶段 17 · 01（模型服务，Model Serving）、阶段 11（LLM 工程，LLM Engineering）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 将 PagedAttention  Explicar cómo KV 缓存分配器, explicar los bloques, las tablas de bloques y por qué la tasa de fragmentos bajo carga de producción es inferior al 4%―
- 按代绘连续批处理过程: cómo se deja la secuencia completa, cómo se incorpora la nueva secuencia, y no se necesita un lote completo.
- Usando una frase describir el bloque de preempleo, y señalando que el ITL tiene un índice de retraso de tiempo de protección.
- En el mismo tiempo de activar todas las optimizaciones, se puede utilizar la combinación de funciones de la versión de compatibilidad de la matriz de verificación vLLM.

## 问题背景 (El problema)

朴素 PyTorch 服务循环每次运行一个请求:分词、预填充、解码直到EOS,然后返回──一个用户时可行,一百用户时就变成了耐心等待的队列──直观修复是静态批处理 (static batching),但它将每次请求填充到窗口内最长提示词,将每次解码填充到最长期期输出,整个批发被最慢序列拖住──你为永远用不到的填充费,快请求等待缓慢请求──

vLLM 同时解决三个问题──经典连续内存分配会让KV 缓存碎片占据60-80% GPU 显存,PagedAttention 避免这种浪费──连续批处理让请求在每次解码代之间加入和离开批次,使批次始终承担实际工作──分块预填将32k 词元提示词切成约512 词元的片段,与解码交错执行,避免长提示词结 GPU 上所有解码词元──

La práctica de producción estándar de 2026 es totalmente abierta. Necesitas entender su papel, porque los fallos de los modelos están en el regulador, no en el modelo.

## 核心概念 (El concepto)

### 将 PagedAttention comprensión por un sistema de memoria virtual

Cada secuencia de KV 缓存大小为 `num_layers × 2 × num_heads × head_dim × seq_len × bytes_per_element` Para 8192 词元的Llama 3.3 70B,BF16 下每序列约为1.25 GB. Si cada solicitud reserva 8192 位置, pero utiliza en promedio sólo 1500 词元,就浪费了约82% de预留高带宽显存(HBM) ;; el clásico lote de procesamiento asume este gasto.

PagedAttention 借借鉴操作系统虚拟内存: KV de cada secuencia 缓存不必连续,而是按固定大小的块分配,默认每块16 词元──每个序列有块表(Block table),将逻辑词元位置映射到物理块 ID──序列超过已分配块时再加一块,完成时将块归归池中──

碎片率 de 60-80% de los clásicos programas 降低到 PagedAttention 的 4% 以下──无需通过开关启动 PagedAttention,它是vLLM 唯一提供的分配器──可调参数是`--gpu-memory-utilization`, por defecto 0.9, dígale a VLLM en carga y después de activar, para KV 块 pre-reservar cuánto HBM.

### 代级连续批处理(Lotamiento continuo a nivel de iteración)

旧式动态批处理 esperar una ventana (por ejemplo, 10 ms) 齐批次, luego ejecutar prefill y多轮解码, hasta que todos los procesos se completen。快序列提前完成后, su posición置, esperar a que la GPU 处理完慢序列。

连续批处理在每个解码步骤之间运行―― se llamará conjunto de secuencias en el proceso `RUNNING`列表── por ciclo:

1. Desde`RUNNING`移除刚达到 EOS o max_tokens de la secuencia
2. 调度器检查等队列; si hay bloques de KV en el espacio, se acepta la nueva secuencia, incluida la secuencia de preempleo o recuperación de ejecución.
3. Para el presente`RUNNING`En el proceso de ejecución de la secuencia central, cada secuencia de datos produce un nuevo valor.

批次大小从不填充到固定数量――输出进度 序列共享一次融合前向计算――2026年 vLLM se llamará `V1 scheduler`◊ Key unchanged condition is:调度器每次解码代运行一次, y no por cada solicitud de ejecución una vez

### 分块预填充保护 ITL 尾延迟(El precarga en trozos protege la cola de ITL)

预填充受计算限制──一块 H100 上,Llama 3.3 70B 处理 32k 词元提示词,仅预填充就耗时约800 ms──预填运行时,预填充时,批次中其他序列的解码词元都在等待──在服务循环中,一个长提示词的首词元延迟(TTFT),将变成其他数十位用户的词元间延迟(Inter-token latency,ITL) 尖峰──

El bloque de preenrollo se preenrolla en un bloque de tamaño fijo, por defecto 512 palabras, por bloque de ajuste. El bloque de ajuste permite que el bloque de desarrollo del código se inicie en un solo idioma. El precio de preenrollo es un aumento absoluto de la retraso en el número de bloques, los beneficios son de desarrollo de la movilidad se reducen considerablemente.

### 三种默认机制的交互(Las tres configuraciones interactúan)

Tres funciones interdependientes. Atención pagada para que el regulador proporcione una pequeña cantidad de KV  recursos, para medir la distribución de peso.`RUNNING`La decisión tomada por la lista es otra estrategia de regulación, y no un sistema independiente.

Usted no necesita recordar cada parámetro, pero necesita entender el objetivo de la optimización del módulo: dentro del presupuesto de bloques KV, y recibir bloques preempleados, optimiza la efectividad de la potencia.

### 核查兼容性矩阵 (en inglés)

Antes de activar varias funciones, cada uno se enfrenta a un conjunto de complejidad de matriz de verificación de versiones específicas de vLLM, ya que las combinaciones de diferentes versiones soportadas cambian. La matriz de funciones de v0.18.0 propondrá un código de descomposición con un bloque de preenrollo previo. La página de descomposición de código de descomposición también incluye dos situaciones de incompatibilidad conocidas: hasta v0.15.0 de la línea de flujo, y hasta v0.10.0 de la versión de la versión de la versión de la versión de la versión de los modelos de proyecto.`"method": "eagle3"`),详见阶段 17 · 05。

### 应记住的数值 (Números que debes recordar)

- Llama 3.3 70B FP8、H100 SXM5、128 并发, 三项全开:2,200-2,400 tok/s。
- Como modelo,默认 vLLM(无分块预填充): alrededor de 1.800 tok/s。
- Como modelo, simple PyTorch 前向循环: alrededor de 600 tok/s
- Productos y servicios de transporte de vehículos de alta velocidad
- 混合负载 P99 ITL: activado por bloque preempleo de aproximadamente 15 ms, no activado de aproximadamente 50 ms.

### 调度器的样子(Cómo se ve el programador)

```
while True:
    finished = [s for s in RUNNING if s.is_done()]
    for s in finished: release_blocks(s); RUNNING.remove(s)

    while WAITING and have_free_blocks_for(WAITING[0]):
        s = WAITING.pop(0)
        allocate_initial_blocks(s)
        RUNNING.append(s)

    # schedule prefill chunks + decode in one batch
    batch = []
    for s in RUNNING:
        if s.in_prefill:
            batch.append(next_prefill_chunk(s))   # e.g. 512 tokens
        else:
            batch.append(decode_one_token(s))     # 1 token

    run_forward(batch)                            # one fused GPU call
```

`code/main.py`Es el ciclo que se realiza con Python standards library, usando palabras emuladas como número de valores y retraso de cálculo hacia adelante. Después de la ejecución se puede ver cómo el preempleo de bloques permite que el proceso de descomposición continúe durante el preempleo largo.

```figure
tensor-parallel
```

## 实际应用(Use It)

`code/main.py`模拟支持功能开关的 vLLM 式调度器──运行它, observar:

- `NAIVE`模式: una vez una solicitud, sin lote de tratamiento.
- `STATIC`模式: llenar y esperar, es decir, el tratamiento de la serie clásica.
- `CONTINUOUS`模式: cada vez se ejecuta el recepto y la liberación.
- `CONTINUOUS + CHUNKED`模式: prefillload片段与解码交错执行──

输出展示总吞吐量(每虚拟秒词元数) 、平均 TTFT 和 P99 ITL──混合流量下,`CONTINUOUS + CHUNKED`Esta línea debe ser la mejor.

## 交付成果(Envío)

本课产 出  `outputs/skill-vllm-scheduler-reader.md` Configuración de servicios de entrada, incluida la utilización de los lotes de tamaño, KV, y el tamaño de los bloques, así como la configuración de los módulos, así como la obtención de un diagnóstico de los módulos, la identificación de los tres mecanismos de configuración y la regulación de los módulos.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`◊ en el largo plazo de la solicitud de trabajo mixto`STATIC`Con`CONTINUOUS`¿La diferencia de volumen de desgaste proviene de la eficiencia de precarga, la eficiencia de descomposición o la tardía?
2. 修改 simplification调度器, aumentar `--max-num-batched-tokens` H100 上运行 Llama 3.3 70B FP8 时,正确值是多少?提示: dependerá de KV 块大小和空块数, y no de la capacidad HBM 原始.
3. Se trata de un proyecto de ley que se desarrolla en el ámbito de la seguridad social.
4. Para 1.000 个请求的轨迹计算 KV 缓存碎片浪费:平均输出 1,500 词元,标准差 600 词元――比较(a) por petición según el máximo 8192 连续分配,(b) PagedAttention Per block 16 词元――
5. Usage of the P99 ITL, pero el uso individual no mejora la capacidad de producción. ¿De dónde proviene la capacidad de producción real?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| PagedAttention | “KV 技巧” | KV 缓存固定大小块分配器，碎片率 <4% |
| 块表（Block table） | “页表” | 每序列从逻辑词元位置到物理 KV 块的映射 |
| 连续批处理（Continuous batching） | “正确的动态批处理” | 每次解码迭代都做出接纳与释放决策 |
| 分块预填充（Chunked prefill） | “拆分预填充” | 将长预填充分成 512 词元片段，与解码交错执行 |
| 首词元延迟（TTFT） | “首个词元时间” | 预填充、排队与网络耗时之和，长提示词下由预填充主导 |
| 词元间延迟（ITL） | “词元之间的延迟” | 相邻解码词元的时间间隔，主要受批次大小影响 |
| 有效吞吐量（Goodput） | “满足 SLO 的吞吐量” | 仍能达到 TTFT 和 ITL 目标的请求/秒（阶段 17 · 08 将其报告为满足要求的请求占比） |
| V1 调度器 | “新调度器” | vLLM 在 2026 年使用的调度器；通过分块预填充执行连续批处理 |
| `--gpu-memory-utilization` | “显存旋钮” | 加载权重和激活后，为 KV 块预留的 HBM 比例 |

## 延伸阅读(Lea más)

- [vLLM 文档：推测解码](https://docs.vllm.ai/en/latest/features/spec_decode/):分块预填充与推测解码兼容性的资料──
- [vLLM 发行说明（NVIDIA）](https://docs.nvidia.com/deeplearning/frameworks/vllm-release-notes/index.html):2026 Anterior Edición y edición de un acto específico.
- [vLLM 博客：PagedAttention](https://blog.vllm.ai/2023/06/20/vllm.html)La primera introducción de la publicación es la siguiente:
- [PagedAttention 论文（arXiv:2309.06180）](https://arxiv.org/abs/2309.06180): fragmentos de análisis y diseño de la reguladora.
- [Aleksa Gordic：深入 vLLM](https://www.aleksagordic.com/blog/vllm):Punto de fuego de V1 调度器详解──
