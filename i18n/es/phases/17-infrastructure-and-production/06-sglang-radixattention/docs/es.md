# Prefijo-Cache Servio:RadixAttention y KV 复用

> Para utilizar el KV como un almacenaje en el árbol de base de datos, el modo de ajuste también cambió: el ajuste de memoria no utiliza el servicio de vLLM, pero el proceso de procesamiento de las solicitudes de distribución de datos es más largo, en realidad equivalente a la profundidad de la prioridad de la base de datos, lo que hace que la división de la base de datos de HBM haya permanecido en HBM.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化基数树缓存与缓存感知调度器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 14（智能体式 RAG，Agentic RAG）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 绘制 RadixAttention:前如何存入基数树,同一分支下序列如何共享 KV块──
- 解释缓存感知调度(cache-consciente de la programación), así como por qué FCFS no se adapta a la anterior 密集流量──
- 根据前缓存命中率和提示词长度分布, calcular la tasa de aceleración prevista de la carga de trabajo.
- Por ejemplo, el número de personas que han recibido una ayuda de la empresa es de 6,4 veces el de los trabajadores.

## 问题背景 (El problema)

经典服务将每个请求的提示词当作不透明内容──即使5000 RAG 请求都以同样2000 词元系统提示词和检查前导内容开头,vLLM 仍将这2,000 词元前预填充5000次──GPU 反复做同样工作──

关键观察是: 智能体和RAG 工作负载的提示词几乎总是有长共享前──系统提示词、工具模式、少样本示例、检索头、对话历史都会跨请求重复──若将该前的 KV 缓存存存一次后复用,就无需再预填──

RadixAttention es así. Cada nodo tiene un bloque KV de la secuencia de palabras desde la raíz hasta el punto de referencia.

难点在调调度── Si dos solicitudes comparten 2.000 词元前, el tercero sólo comparte 200 词元, tú quieres tratar con los dos anteriores, hacer que el largo anterior permanezca en HBM──FCFS 只是看谁先来,可能在下一个长前请求到来前就淘汰热门分支──

## 核心概念 (El concepto)

### 基数树作为 KV 索引(El árbol radix como índice de KV)

基数树也称压缩字典树(Compact trie), almacenamiento de palabras en un conjunto de palabras.

```
根节点
 |- "你是一位乐于助人的助手……"      （2,000 词元，124 个 KV 块）
      |- "上下文：<doc A>……"        （500 词元，31 块）
           |- "问题：Alice……"       （80 词元，5 块）
           |- "问题：Bob……"         （95 词元，6 块）
      |- "上下文：<doc B>……"        （520 词元，33 块）
```

Nueva solicitud incluye sistemas de sugerencias de palabras 上下文:<doc A>和问题:Carol──调度器遍历树:系统前匹配,复用124块;doc-A 分支匹配,复用31块; sólo为问题:Carol新分配4块──预填充只需处理4块新词元,而没有树时需要160块,预填充开销约节省40倍──

### 缓存感知调度(programas de caché)

Si el caché se vuelve a utilizar de nuevo, no tiene sentido.

1. **深度优先派发（Depth-first dispatch）**Cuando se selecciona una solicitud de la fila, la selección de prioridad se realiza en la misma parte de la solicitud que la colección de operaciones actuales, para que la sección de calor permanezca en la misma parte.
2. **分支级 LRU，而非块级 LRU（LRU at branch level, not block level）**: elimina toda la rama, desde la hoja más corta de uso, en lugar de un solo bloque, para que la forma de caché se ajuste al árbol base.

FCFS 违反两者──共享2000 词元的请求排在仅共享50 词元的请求后,为接纳后者,2,000 词元分支被淘汰──

### 应记住的基准数值(Números de referencia que debe memorizar)

- Llama 3.1 8B、H100、ShareGPT 1K 提示词:SGLang 约 16,200 tok/s,vLLM 约 12,500,领先约 29%──
- Antes de la publicación de la revista RAG, el número de preguntas y preguntas de los usuarios se ha reducido a 6,4 veces.
- 语音克隆工作负载: 前缓存命中中率 86.4%──
- El porcentaje de producción de clientes es de 50-99%, depende de la definición de la situación.
- En 2026 se desplegará en más de 400.000 bloques de GPU.

### 顺序陷(La orden tiene usted)

6.4 倍依依一致的提示词模板顺序――如果客户端部分请求使用 `[system, tools, context, history, question]`, otras solicitudes de uso `[system, context, tools, history, question]`, el árbol no encuentra el uso compartido, pero el árbol de base tiene dos diferentes secuencias.

工程师能控制的是:提示词模板就是缓存键──固定顺序,把系统提示词、工具、模式等不变内容放最前,然后放检索上下文,用户问题最后──不要把动态内容穿插到前中──

En el caso real de los estudios, una vez que el contenido en movimiento se mueva de un cambio de la capacidad de almacenamiento, la tasa de almacenamiento de un determinado despliegue se eleva del 7% al 74%.

###                                                                                                                                                                                                                                                               

Hay un escenario favorable:
- RAG: el mismo examen previo contenido, diferentes problemas.
- 智能体: el mismo modo de herramienta, diferentes preguntas.
- 带长系统提示词的聊天──
- Previo contenido de la serie de programas de televisión

无优势、吞吐量 Volver a la escena de la agua:
- 提示词的独特单次生成,如代码补全、无系统提示词的开放聊天──
- Cada petición está en el anterior en un contenido único.

### ¿Por qué es un problema de módulo, no sólo un problema de núcleo?

El KV 复用可实现为内核技巧──SGLang's洞见是: solo el ajustador mantiene la temperatura de la división de la residencia, el repetidor tiene beneficios──Primera                                                                                                                                                                                                                                        

### Las relaciones con vLLM

两者并非严格对立──2026年,vLLM 增加前缓存(`--enable-prefix-caching`) y el cajero de percepción de caché, es decir, el router de VLLM Rust 实现的. La diferencia se reduce pero no desaparece completamente: en el caso de la tecnología completa, el VLLM es posterior. En la carga de trabajo de la redirección de la redirección de la redirección anterior, el VLLang sigue siendo una opción predeterminada; en el caso de los servicios generales de la redirección anterior, el VLLM sigue siendo equivalente o mejor.

```figure
roofline
```

## 实际应用(Use It)

`code/main.py`实现 simplificación de la base de datos KV 缓存与两种调度策略:FCFS 和缓存感知──它使用相同的工作负载运行两者,报告前缓存命中率及吞吐量差异,再运行顺序打乱的负载,展示6.4倍优势如何崩──

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?workload=shared&shared=4096)交互示例展示真实L4 运行中的基数缓存──四分组各自拥有4,096 词的系统提示词──每组的第一请求会计算其提示词;当该提示词仍然留在缓存中,同组后续请求只需计算128 词的问题──关闭基数缓存后,中位首词的延迟会从479 ms 跃升至 14,706 ms──

## 交付成果(Envío)

本课产 出  `outputs/skill-radix-scheduler-advisor.md` Basarse en la descripción de la carga de trabajo, incluyendo la forma de la palabra, el modelo de la búsqueda, el número de los arrendatarios, la clasificación de la palabra y la adopción de la SGLang.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`◊ En comparación con el FCFS y el caché de la percepción en la misma carga, ¿la diferencia proviene del preempleo de la carga y el desembolso de la carga o del retraso de la línea?
2. 修改负载,随机打乱提示词中                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 `[system, tools, context]`¿Cómo cambia la tasa de destino, por qué?
3. 计算 Llama 3.1 8B 将2000 词元系统提示词作为基数树一个分支持持续存在的HBM 成本,与不复用前的16 序列批次比较──
4. 阅读 SGLang RadixAttention 论文,用三句话解释前密集负载下,树状 LRU 淘汰为何优于块状 LRU。
5.  El informe de los clientes sobre la tasa de vida de los pacientes es de sólo 8%;

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| RadixAttention | “SGLang 那个机制” | 用基数树索引 KV 缓存，共享前缀复用块 |
| 基数树（Radix tree） | “压缩字典树” | 每节点拥有词元范围及其 KV 块的树 |
| 缓存感知调度器（Cache-aware scheduler） | “热门分支优先” | 优先处理共享驻留分支的请求 |
| 前缀缓存命中率（Prefix-cache hit rate） | “提示词有多少免费” | 由复用 KV 块提供的提示词词元比例 |
| 先来先服务（FCFS） | “先到先服务” | 会破坏前缀局部性的默认调度 |
| 分支级 LRU（Branch-level LRU） | “淘汰叶子” | 与基数树形状匹配的淘汰策略 |
| 提示词模板顺序（Prompt template ordering） | “缓存键” | 提示词组成部分的顺序决定树能共享什么 |
| 系统提示词固定驻留（System prompt pinning） | “驻留前缀” | 固定不变系统部分，避免反复淘汰抖动 |

## 延伸阅读(Lea más)

- [SGLang GitHub 仓库](https://github.com/sgl-project/sglang): fuente y archivo
- [SGLang 文档](https://sgl-project.github.io/)RadíxAttención y regulación
- [SGLang 论文：高效编程大语言模型（arXiv:2312.07104）](https://arxiv.org/abs/2312.07104): diseño de referencia
- [LMSYS 博客：带 RadixAttention 的 SGLang](https://www.lmsys.org/blog/2024-01-17-sglang/)El valor de base de la base de datos y la base de la base de datos
- [vLLM：前缀缓存](https://docs.vllm.ai/en/latest/features/automatic_prefix_caching/)La realidad de la base de los árboles es similar a la de los árboles.
