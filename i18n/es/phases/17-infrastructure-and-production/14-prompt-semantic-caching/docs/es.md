# 提示词缓存与语义缓存经济性(Caching rápido y economía de la caché semántica)

> **定价快照日期：2026-04。**El siguiente valor proviene de la tabla de tarifas de los servidores que se han recogido en la publicación de esta clase; antes de hacer referencia a la página, debe basarse en el archivo de verificación de la enlace.

> 缓存有两层──L2 是服务商级提示词/前缓存,复用重复前的注意力 KV──Antropic 文档宣称长提示词成本最多降低90%、延迟降低85%;Claude 3.5 Sonnet 缓存读取$0.30/M，新输入 $3.00/M,TTL para 5 minutos, 1 hora TTL  opción de escribir prefijo basado en el precio 2 veces más que en el precio de base de doc.anthropic.com,2026-04)。OpenAI para ≥1024 词元提示词自动缓存,缓存输入比新输入折扣约90%(platform.openai.com,2026-04), cada modelo precio preciso precio precio real de la tasa de presentación de datos en tiempo real─L1 es la aplicación de la clase de lenguaje缓存(Caching semántico), embebedida en la fase de entrega completa superó LLM─servicios 95% 准确率配送正确率, no tasa de entrega  Producción de contenido de los informes de entrega de los datos de chat hasta la estructuración                                                                                                                                                                   

**Type:** Learn
**Languages:** Python (标准库，简化双层缓存模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 17 · 06（SGLang RadixAttention）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分 L2 提示词/前缓存,即服务商 KV 复用,与 L1 语义缓存,即相似提示词绕过 LLM。
- 解释 Antropic 的 `cache_control`显式标记, así como 5 分钟、1 小时两种 TTL 和价格倍数──
- 根据命中率、提示词/响应比例和词元价,计算预期月度节省──
-  señalar que la inflación de la cuenta se ha multiplicado de 5 a 10 veces por la convergencia de los modelos, así como la tendencia a la desintegración de los índices de la misión en los modelos de la inversión

## 问题背景 (El problema)

RAG 服务加提示词缓存,账单没有变化──测得命中率只有7%──提示词看似静态,实际系统提示词含精确到分钟的日期、请求 ID,以及为了多样性随机重排的例子──每请求都写新条目,读取为零──

Otra situación es que el sistema inteligente para cada usuario tiene que ejecutar diez veces la consulta de herramientas, diez veces en la primera copia de caché antes de llegar al servidor.

缓存 es un conjunto de protocolos, no un open; dos niveles de los cuales se pueden adaptar a dos tipos de fallos.

## 核心概念 (El concepto)

### L2: servicio商提示词/前缓存(L2  proveedor de caché de pronóstico/prefijo)

服务商保存可缓存前的注意 KV,下个匹配请求复用──你支付一次写入费,后续读取接近免费──

**Anthropic（Claude 3.5 / 3.7 / 4 系列）**: request中显式设置 `cache_control`, marcadores de bloque de almacenamiento;. TTL 为 5 分钟时写入费 1.25 倍,1 小时时 2 倍──Claude 3.5 Soneto 缓存读取 $0.30/M，对比新输入 $3.00/M,便宜 10倍(docs.anthropic.com,截至2026-04)。Opus/Haiku 等模型费率单独发布,必须核对实时定价页──

**OpenAI**Por ejemplo, en el caso de los proyectos de desarrollo de la plataforma, el proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de proyecto de`usage.cached_tokens`∆ Measure sus propios resultados

**Google（Gemini）**Por medio de una API abierta, se realiza un proceso de almacenamiento de datos.

**自托管（vLLM、SGLang）**La atención radica es el mismo modo, sólo usando su propio poder de cálculo.

### L1: aplicación级语义缓存(L1  almacenamiento en caché semántico a nivel de aplicación)

调用 LLM 前,先对提示词计算哈希和嵌入,查找相似缓存请求,余弦相似度通常要求0.95以上──命中就返回缓存响应,未命中才调用 LLM 并缓存结果──

Open Source scheme tiene Redis Vector Similarity GPTCache Qdrant, comercial scheme tiene Portkey Cache Helicone Cache 

服务商准确率指返回缓存响应在语义上是否合适,而非命中频率── producción命中率:

- ¿Qué es esto?
- 结构化 FAQ / 客服: 40-70%
- 代码问题:20-30%,小变化也会破坏命中──
- 语音智能重复提示词:50-80%,语音归一化为固定集合──

### 并行化反模式 (El patrón antiparallelización)

智能体并行发发 10 veces调用工具, tienen la misma 4K 词元系统提示词――Antropic 缓存按请求写入,服务商看到提示词约300 ms 后第一次写入完成――请求 2-10 在同一毫秒窗口到达,均未命中,付出10次写入溢价,没有读取折扣――

修复采用先串行一个,再并行展开:单独发请求 1,等它填好缓存,再发 2-10──首个工具调用增加300 ms,但避免账单膨胀 5-10 倍──

### 动态内容反模式(El contenido dinámico anti-patrón)

系统提示词如下:

```
你是一个乐于助人的助手。当前时间为 14:32:17。
用户 ID：abc123。今天是星期二……
```

Cada petición es única, cada petición es escrita,

修复是将真正静态的内容转移到可缓存前, después de la frontera de缓存, añadir contenido动态:

```
[cacheable]
你是一个乐于助人的助手。[规则、示例、指令]
[/cacheable]
[dynamic, not cached]
当前时间：14:32:17。用户：abc123。
```

ProyectoDiscovery  a través de este método aumentará la tasa de éxito del 7%  a 74%, y publicó un análisis del proceso

### Nighttime load superposición de carga y almacenamiento de carga

批处理 API(阶段 17 · 15) con 24 horas de la semana ofrece un 50% de descuento, la entrada de caché reporta aproximadamente 10 veces el beneficio.

### 应记住的数值 (Números que debes recordar)

定价于 2026-04 从链接服务商文档采集,每隔几个月可能变化,使用前重新核对──

- Antropico Claude 3.5 Sonnet 缓存读取 $0.30/M,约比新输入便宜 10倍(docs.anthropic.com)
- Antropic 写入溢价:5 分钟 TTL 为 1.25 倍,1 小时 TTL 为 2 倍──
- El caché automático de OpenAI se aplica a ≥ 1024 词元, el índice de tarifas actuales de caché de entrada es de aproximadamente el 10% del precio de entrada de la nueva plataforma.openai.com) ⋅
- 社区报告语义缓存命中率: abierto charla alrededor del 10%, estructurado FAQ máximo alrededor del 70%, fijo提示词集合上的语音智能体为50-80%,不是服务商文档基线──
- ProyectoDescubrimiento:移出动态前后, tasa de éxito 7% → 74%
- Y 个并行请求错过首次缓存写入, típico informe de la cuenta de inflación 510 倍──

```figure
semantic-cache-hit
```

## 实际应用(Use It)

`code/main.py`En carga mixta simulada L1 + L2 缓存, informe la tasa de vida 账单,并展示并行化代价──

## 交付成果(Envío)

本课产 出  `outputs/skill-cache-auditor.md` Según la recomendación de la Comisión, el control de la información y la gestión de los datos se puede realizar en el marco de la evaluación de la información y de la información.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`¿Cuánto cambió la factura?
2. 系统提示词含日期,将其移出,展示修改前后的命中率计算──
3. Según su propia solicitud, calcular 1 小时 TTL(写入 2倍) en relación con 5 分钟 TTL(1.25 倍) de 亏平点──
4. 语义缓存值 0.95 时命中 20%,降至 0.85 时命中 50%, pero se produce un error de缓存响应──选择正确值并论证──
5. Cada problema de usuario se ejecuta para procesar 10 preguntas, reescribir para el caché de la solución amigable, al mismo tiempo que no aumenta de un extremo a otro retraso.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| L2 提示词缓存（L2 prompt cache） | “前缀缓存” | 服务商为重复前缀保存 KV |
| `cache_control` | “Anthropic 缓存标记” | 显式标记可缓存块的属性 |
| 缓存写入溢价（Cache write premium） | “写入税” | 首次未命中写缓存的额外费用，1.25 倍或 2 倍 |
| L1 语义缓存（L1 semantic cache） | “嵌入缓存” | 调用 LLM 前在应用层计算哈希与嵌入 |
| GPTCache | “LLM 缓存库” | 常用开源 L1 缓存库 |
| 缓存命中率（Cache hit rate） | “命中/总数” | 从缓存提供服务的请求比例 |
| 并行化反模式（Parallelization anti-pattern） | “N 次写入陷阱” | N 个并行请求发生 N 次未命中 |
| 动态内容陷阱（Dynamic content trap） | “提示词内时间陷阱” | 前缀中的动态字节破坏命中率 |
| RadixAttention | “副本内缓存” | SGLang 前缀缓存实现 |

## 延伸阅读(Lea más)

- [Anthropic 提示词缓存](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching): oficial `cache_control`语义与 TTL──
- [OpenAI 提示词缓存](https://platform.openai.com/docs/guides/prompt-caching)El comportamiento y condiciones de uso automático:
- [TianPan：生产 LLM 语义缓存](https://tianpan.co/blog/2026-04-10-semantic-caching-llm-production)
- [ProjectDiscovery：通过提示词缓存降低 59% LLM 成本](https://projectdiscovery.io/blog/how-we-cut-llm-cost-with-prompt-caching)
- [DigitalOcean / Anthropic：提示词缓存](https://www.digitalocean.com/blog/prompt-caching-with-digital-ocean)
