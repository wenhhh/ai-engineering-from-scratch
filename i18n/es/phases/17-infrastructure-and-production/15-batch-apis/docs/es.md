# 批处理 API(batch API): 5折已成为行业标准

> Cada uno de los principales proveedores de servicios ofrece API de procesamiento de lote diferente, descuento del 50%, alrededor de 24 horas. OpenAI, Google y la mayoría de las plataformas de análisis, incluidos los fuegos artificiales, procesamiento de lote, juntos, utilizan el mismo modelo. Después de la superposición de la palabra缓存, el costo de la línea de flujo nocturno se reduce al 10% de la cantidad de tiempo sin缓存. La regla es directa: siempre que pueda tolerar un pequeño retraso, debe adoptarse el procesamiento de lote.

**Type:** Learn
**Languages:** Python (标准库，简化批处理与同步成本模拟器)
**Prerequisites:** 阶段 17 · 14（提示词与语义缓存，Prompt & Semantic Caching）
**Time:** ~45 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicó que OpenAI, Anthropic, Google tiene tres API de procesamiento en serie, así como un descuento de 50% y una garantía de 24 horas.
- 计算夜间分类负载叠加批处理与缓存输入的成本,与同步无缓存基线相比较──
- La carga se clasificará en forma de intercambio, media intercambio, lote de procesamiento y explicación de la razón.
-  señalar dos trampas: el usuario espera que la interactividad de las partes de 24 horas, así como las diferencias en el modo de salida de los diferentes formatos de los archivos de los servidores.

## 问题背景 (El problema)

团队交付夜间报告生成流水线:50,000 文档,逐一总结、聚类摘要、起草管理层简报──同步运行耗时4小时,每晚2000美元──你听说批处理API──

批处理提供五折,再为全部50k 调用共享的系统提示词启用缓存,账单降至每晚180$,约为基线9%──同流水线,只改三处配置──

El tratamiento en lote es el método más barato de LLM, pero no es de uso humano, por lo que hay muchas razones a nivel de organización: el equipo piensa en el tiempo real, pero el SLA es el día de mañana.

## 核心概念 (El concepto)

### 三种批处理 API (las tres partidas de las API)

**OpenAI Batch API**En la práctica, normalmente entre 2 y 8 horas, los términos de entrada y salida se suman a 5 veces, por lo que el punto de partida es:`/v1/batches`◊ satisfacer las condiciones de almacenamiento de datos también puede superarse los precios de almacenamiento de datos.

**Anthropic Message Batches**: 上传 JSONL,24 小时周转,五折──支持 `cache_control`, expresamente escrito, en su totalidad

**Google Vertex AI Batch Prediction**En el caso de los equipos de la industria de la información, el sistema de datos de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información.

### 语义是异步,而非慢(Semantic: sincrono, no lento)

批处理 significa 保证 24小时内回归, no 一定花 24小时──典型 P50 为 2-6小时,服务商在 GPU 库存利用率不足的低峰窗口调度批次──

### 叠加缓存(Pacada con almacenamiento en caché)

50k 文档摘要使用相同的4k 词元系统提示词:

- Sin reservas:$input × 4000 + $Producción × 200), según el precio completo.
- Como el sistema de almacenamiento de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos
- 批处理有缓存: sobre la base de lo anterior, read取和写入再打五折──

批处理 + 缓存约占同步无缓存账单的10%──夜间运行和共享系统提示词的负载都应采用──

### 工作负载分流(triaje de la carga de trabajo)

**交互式（Interactive）**: usuario espera respuesta, TTTFT importante, uso de la palabra "caso", no puede ser procesado

**半交互式（Semi-interactive）**El usuario puede enviar tareas, algunos minutos después volver a ver.

**批处理（Batch）**El usuario espera obtener resultados antes de que termine el día, incluyendo contenido fluido de agua, análisis de gran escala, análisis de descarga, y almacenamiento de datos.

 errores comunes es porque el flujo de agua se utiliza para la producción, y se debe a que todas las tareas se transforman en forma de intercambio.

### 部分交互性陷(La trampa de la interactividad parcial)

Algunas funciones parecen interactuar, pero pueden esperar 5-10 minutos. Por ejemplo, con un informe de salud de los clientes nocturnos, después de que el usuario haga clic, etc.

应问: 24小时对这个用户意味着什么? 如果答案是 不会注意到,就批处理

### 输出模式陷(La trampa del esquema de salida)

服务商批文件格式不同:

- ¿Qué pasa?
- Antropic: JSONL, cada línea de una noticia,
- Vertex:BigQuery 表, o incluso GCS de TFRecord

跨服务商编写一个批处理客户端,需要各服务商适应代码;;宣传多服务商批处理的网关,如Portkey、LiteLLM 某些档位,也只是对原始形式做薄封装;;

### 应记住的数值 (Números que debes recordar)

- 服务商批处理折扣:输入、输出统一五折。
- 周转 SLA:保证 24 小时, típico P50 为 2-6 小时──
- 批处理加缓存输入:同步无缓存成本约10%──
- Reglas de distribución: aceptable 24 horas tarde, siempre y cuando se trate.

```figure
batch-lane-triage
```

## 实际应用(Use It)

`code/main.py`计算 50k 文件载荷同步、同步加缓存、批处理、批处理加缓存成本,报告美元和百分比节省──

## 交付成果(Envío)

本课产 出  `outputs/skill-batch-triager.md` De acuerdo con las características de carga, la distribución de la carga en forma de intercambio, la distribución de la carga en forma de intercambio y la distribución de la carga en forma de intercambio, la distribución de la carga en forma de intercambio y la distribución de la carga en forma de intercambio y la distribución de la carga en forma de intercambio y la distribución de la carga en forma de intercambio y la distribución de la carga en forma de intercambio y la distribución de la carga en forma de intercambio y la estimación de los ahorros.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`∼100k 文档流水线、3K 词元系统提示词、500 词元输出,计算批处理加缓存相对同步基线的节省──
2. Se seleccionan tres funciones de los productos reales conocidos, realizándose tres clases de procesos.
3. ¿Es verdad que el usuario se queja de la información que se ha llevado 3 horas, es un proceso de entrega de paquetes, o es realmente de intercambio de necesidades?
4. Lot de procesamiento de devolución SLA es de 24h, P99 es de 20 horas, ¿cómo se le indica al usuario?
5. 计算共享前多长时,批处理加缓存比夜间运行自留GPU更便宜──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 批处理 API（Batch API） | “异步折扣” | 五折，24h 周转 |
| JSONL | “批处理格式” | 每行一个 JSON 请求，OpenAI/Anthropic 标准 |
| Message Batches | “Anthropic 批处理” | Anthropic 批处理 API 产品名 |
| Batch prediction | “Vertex 批处理” | Vertex AI 批处理 API 产品 |
| 周转 SLA（Turnaround SLA） | “24h 承诺” | 是保证而非典型值，典型为 2-6h |
| 工作负载分流（Workload triage） | “交互性决策” | 交互式、半交互式、批处理路由决策 |
| 输出模式（Output schema） | “响应格式” | 各服务商 JSONL 布局不同，不可直接移植 |
| 叠加折扣（Stacked discount） | “批处理加缓存” | 两者同时适用时，约为无缓存同步账单 10% |

## 延伸阅读(Lea más)

- [OpenAI Batch API 文档](https://platform.openai.com/docs/guides/batch):JSONL 格式与 `/v1/batches`语义── en el que se habla
- [Anthropic Message Batches 文档](https://docs.anthropic.com/en/docs/build-with-claude/batch-processing):批格式与 `cache_control`交互── y luego
- [Vertex AI Batch Prediction 文档](https://cloud.google.com/vertex-ai/generative-ai/docs/multimodal/batch-prediction-gemini):Gemini 批处理语义。
- [Finout：2026 年 OpenAI 与 Anthropic API 定价对比](https://www.finout.io/blog/openai-vs-anthropic-api-pricing-comparison)
- [Zen Van Riel：2026 年 LLM API 成本比较](https://zenvanriel.com/ai-engineer-blog/llm-api-cost-comparison-2026/)
