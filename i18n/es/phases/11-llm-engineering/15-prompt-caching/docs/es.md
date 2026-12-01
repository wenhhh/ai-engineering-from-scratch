# 提示词缓存与上下文缓存(Prompt Caching y Caching de contexto)

> Su sistema de palabras de la provisión tiene 4.000 个词元(Token),检索增强生成(RAG) en la siguiente página tiene 20.000 个词元── cada solicitud envía estas dos partes, también cada vez todos los pagos.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 01（提示词工程，Prompt Engineering）、阶段 11 · 05（上下文工程，Context Engineering）、阶段 11 · 11（缓存与成本，Caching and Cost）
**Time:** 约 60 分钟

## 问题(El problema)

Un programa inteligente (Codeador) en cada ronda de conversación en Claude  Envía la misma parte de 15 000 palabras  Sistema de sugerencias                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               

缩短提示词会损害质量; no envíe ni se ejecuta, porque el modelo cada vez lo necesita.

Este método es el caché de palabras sugeridas ([[Cashing Prompto]]). Antropic lanzó esta función en agosto de 2024, y lanzó su tiempo de existencia en 2025. OpenAI se amplió a 1 hora de variación en 2024; Google lanzó el caché de palabras en Gemini 1.5 en forma clara. Hoy en día, tres empresas lo implementan como función original del modelo de vanguardia.

## 概念(El concepto)

![提示词缓存：写入一次，低成本读取](../assets/prompt-caching.svg)

**工作机制。**Cuando la solicitud se ajusta a la solicitud de un plazo reciente, el proveedor utiliza el caché de valores clave de la operación anterior (KV-cache), en lugar de volver a codificar la palabra.

**2026 年三家供应商的方案。**

| 供应商 | API 形式 | 命中折扣 | 写入溢价 | 默认 TTL | 最小可缓存量 |
|---------|-----------|--------------|---------------|-------------|---------------|
| Anthropic | 在内容块上显式添加 `cache_control` 标记 | 输入费用减免 90% | 加收 25% | 5 分钟，可延长至 1 小时 | Sonnet/Opus 为 1,024 词元，Haiku 为 2,048 词元 |
| OpenAI | 自动检测前缀 | 输入费用减免 50% | 无 | 最长 1 小时，尽力保留 | 1,024 词元 |
| Google（Gemini） | 显式 `CachedContent` API | 存储计费；读取约为正常费用的 25% | 按词元·小时收取存储费 | 用户设置，默认 1 小时 | Flash 为 4,096 词元，Pro 为 32,768 词元 |

**不变规则。**Si entre las peticiones hay un nombre diferente, desde el primer nombre diferente, el contenido posterior está totalmente imputado.

### 适合缓存的布局(El diseño amigable con el caché)

```
[系统提示词]             <-- 缓存这部分
[工具定义]               <-- 缓存这部分
[少样本示例（Few-shot）]  <-- 缓存这部分
[检索得到的文档]         <-- 会复用就缓存，否则不缓存
[对话历史]               <-- 缓存到上一轮
[当前用户消息]           <-- 从不缓存，每次都不同
```

Si se infringe este orden, por ejemplo, poner la información del usuario en el sistema antes de que se haga la pregunta, o entre ejemplos de ejemplos pequeños, el archivo no se eliminará nunca.

### 亏平衡计算 (el cálculo del equilibrio)

El 25% de la Antropic 写入溢价 (Antropic 写入溢价) (también conocido como 写入溢价) es el 25% de la Antropic 写入溢价 (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入溢价) (también conocido como 写入入溢价) 写入溢价 (télévalue) (télévalue) (también conocido como 写入) 存储 (télévalue) 存储 (télé) 存储 (télé) 存储 (télé) 存储 (télé) 存储 (télé) 存储) 存储 (télé) 存储 (télé) 存储 (télé) 存储 (télé) 存储) 存储 (télé) 存储 (télé) 存储) 存) 存储 (télé) 存储 (télé) 存储 (télé) 存储 (télé

```figure
prompt-cache-hit
```

## 动手构建(Construirlo)

### 第 1 步: usar显式标记实现 Antropic 提示词缓存(Antropic prompt caching con marcadores explícitos)

```python
import anthropic

client = anthropic.Anthropic()

SYSTEM = [
    {
        "type": "text",
        "text": "You are a senior Python reviewer. Follow the rubric exactly.\n\n" + RUBRIC_15K_TOKENS,
        "cache_control": {"type": "ephemeral"},
    }
]

def review(code: str):
    return client.messages.create(
        model="claude-opus-4-7",
        max_tokens=1024,
        system=SYSTEM,
        messages=[{"role": "user", "content": code}],
    )
```

`cache_control`标记告诉人类将该块保存 5 分钟──在此窗内复用会命中; en el caso de la ventana después de la reposición, el缓存 ya ha expirado, necesita volver a escribir──

**响应中的用量字段：**

```python
response = review(code_a)
response.usage
# InputTokensUsage(
#     input_tokens=120,
#     cache_creation_input_tokens=15023,   # paid at 1.25x
#     cache_read_input_tokens=0,
#     output_tokens=340,
# )

response_b = review(code_b)
response_b.usage
# cache_creation_input_tokens=0
# cache_read_input_tokens=15023           # paid at 0.1x
```

En la continua integración de los datos, se revisan estos dos segmentos.`cache_read_input_tokens`始终为零,说明缓存键正在漂移──

### 第 2 步:延长至一小时的 TTL(una hora de TTL extendido)

对于长时间运行的批处理作业,默认 5 分钟的缓存会在作业间隔期间过期──设置 `ttl`¿Qué es esto ?

```python
{"type": "text", "text": RUBRIC, "cache_control": {"type": "ephemeral", "ttl": "1h"}}
```

El precio de entrada de 1 小时 TTL es el doble del original, es decir, el 50% de la base de referencia, en lugar del 25%; pero para los lotes de reutilización anteriores que superan las 5 veces, pronto se puede volver a la misma.

### Sección 3 步:OpenAI auto缓存(OpenAI caché automático)

OpenAI  no necesita de configuración. Cualquier persona que supere los 1.024 términos y que se ajuste a los requisitos de la actualidad, disfrutará automáticamente de un 50% de descuento.

```python
from openai import OpenAI
client = OpenAI()

resp = client.chat.completions.create(
    model="gpt-5",
    messages=[
        {"role": "system", "content": SYSTEM_PROMPT},   # long and stable
        {"role": "user", "content": user_msg},
    ],
)
resp.usage.prompt_tokens_details.cached_tokens  # the discounted portion
```

También se aplican las reglas de la estructura de la caché de la aplicación anterior. Hay dos cosas que pueden destruir la caché de OpenAI, pero no destruir la caché de la Antropic:`user`字段(((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((

### 第 4 步: Gemini 显式上下文缓存(Gemini cache de contexto explícito)

Gemini se almacenará como objeto de primera clase que se puede crear y nombrar:

```python
from google import genai
from google.genai import types

client = genai.Client()

cache = client.caches.create(
    model="gemini-3.8-flash",
    config=types.CreateCachedContentConfig(
        display_name="rubric-v3",
        system_instruction=RUBRIC,
        contents=[FEW_SHOT_EXAMPLES],
        ttl="3600s",
    ),
)

resp = client.models.generate_content(
    model="gemini-3.8-flash",
    contents=["Review this code:\n" + code],
    config=types.GenerateContentConfig(cached_content=cache.name),
)
```

Durante la duración del caché, Gemini 按元·小时收取存储费,读取按正常输入费率约25% 计费. Cuando usted utiliza el mismo enorme提示词在多天内跨多会话重复时, esta forma es adecuada.

### 第 5 步:测量生产环境命中率 (medir la tasa de impacto en la producción)

参见 `code/main.py`En el caso de los tres proveedores, el sistema de contabilidad rastrea las entradas, las entradas y las entradas, y calcula cada 1K de entradas y entradas.

## 2026 años todavía se llevarán a la producción problemas (trampas que todavía envían en 2026)

- **顶部出现动态时间戳。**¿ Qué ?`"Current time: 2026-04-22 15:30:02"`放在系统提示词顶部, entraña cada solicitud todo está destinado.
- **工具重排。**按稳定顺序序列化工具; entre dos veces la implementación de cambios en el orden de los libros, destruirá todas las vidas.
- **自由文本近似重复。**你乐于助人──与你是一个乐于助人的助手──只要一个字节不同,就会完全未命中──
- **块太小。**Antropic  requerir al menos 1.024 词元, Haiku 为 2,048──更小的块不会缓存,也不会明确报错──
- **成本仪表盘缺少区分。**Se dividirá en dos clases: caché y caché, o se considerará erróneamente que la caché traerá beneficios.

## Usar el método

Tecnología de almacenamiento de datos de 2026:

| 场景 | 选择 |
|-----------|------|
| 智能体有稳定的 10k+ 词元系统提示词，且对话轮次多 | Anthropic `cache_control`，使用 5 分钟 TTL |
| 批处理作业复用同一前缀超过 30 分钟 | Anthropic，设置 `ttl: "1h"` |
| 基于 GPT-5 的无服务器（Serverless）端点，没有定制基础设施 | OpenAI 自动缓存，只需使前缀稳定且足够长 |
| 多天复用巨大的代码或文档语料库 | Gemini 显式 `CachedContent` |
| 跨供应商回退（Fallback） | 各供应商保持相同的可缓存前缀布局，使任意命中都能生效 |

En el nivel de usuario, el proceso de almacenamiento de datos se realiza en el mismo contexto.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-prompt-caching-planner.md`¿Qué es esto ?

```markdown
---
name: prompt-caching-planner
description: 设计适合缓存的提示词布局，并选择合适的供应商缓存模式。
version: 1.0.0
phase: 11
lesson: 15
tags: [llm-engineering, caching, cost]
---

给定提示词（系统 + 工具 + 少样本示例 + 检索 + 历史 + 用户）和使用特征（每小时请求数、所需 TTL、供应商），输出：

1. 布局（Layout）。重新排序各部分，并标出单一缓存断点；说明哪些部分稳定，哪些容易变化。
2. 供应商模式（Provider mode）。选择 Anthropic cache_control、OpenAI 自动缓存或 Gemini CachedContent。根据 TTL 和复用模式说明理由。
3. 盈亏平衡（Break-even）。计算 TTL 内每次写入预期对应的读取次数，以及相较于无缓存的净成本。
4. 验证方案（Verification plan）。在 CI 中断言第二个相同请求的 cache_read_input_tokens > 0；仪表盘区分已缓存与未缓存词元。
5. 故障模式（Failure modes）。列出此配置下最可能导致未命中的三个原因：动态时间戳、工具重排、近似重复文本，并说明如何逐一预防。

拒绝交付将动态字段放在断点上方的缓存方案。如果复用次数不足以抵消 2 倍写入溢价，就拒绝启用 1 小时 TTL。
```

## 练习(Ejercicios)

1. **简单。**Utiliza 5,000 词元系统提示词与Claude  llevar a cabo 10 轮对话──先不使用 `cache_control`运行, reiniciar su operación.
2. **中等。**编写测试工具(Test Harness): given determination提示词模板和请求日志, calcular la tasa de espera de éxito y el monto de ahorro de dólares de cada programa de proveedores, incluyendo Anthropic 5 分钟、Anthropic 1 小时、OpenAI Automatic y Gemini 显式缓存──
3. **困难。**构建布局优化器:给定提示词和标记为 `stable=True/False`La lista de los caracteres, en el supuesto de no perder información, volver a escribir las palabras, pondrá un solo punto de caché hasta el máximo de la posición del caché.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 提示词缓存（Prompt caching） | “让长提示词变便宜” | 对匹配前缀复用供应商侧的 KV-cache；重复输入词元享受 50–90% 费用减免。 |
| `cache_control` | “Anthropic 的标记” | 声明“到这里为止都可缓存”的内容块属性；`{"type": "ephemeral"}`。 |
| 缓存写入（Cache write） | “支付溢价” | 首次填充缓存的请求；Anthropic 按约 1.25 倍输入费率计费，OpenAI 不收额外费用。 |
| 缓存读取（Cache read） | “折扣” | 后续匹配前缀的请求；Anthropic 按 10%、OpenAI 按 50%、Gemini 按约 25% 计费。 |
| 生存时间（TTL） | “能保留多久” | 缓存保持可用的秒数；Anthropic 默认 5 分钟，可延长至 1 小时；OpenAI 尽力保留最多 1 小时；Gemini 由用户设置。 |
| 延长 TTL（Extended TTL） | “Anthropic 的 1 小时缓存” | `{"type": "ephemeral", "ttl": "1h"}`；写入溢价翻倍，但批量复用时值得。 |
| 前缀匹配（Prefix match） | “缓存为什么没命中” | 只有从开头到断点的每个词元在字节层面完全相同，才会命中。 |
| 上下文缓存（Context caching，Gemini） | “显式的那个” | Google 的命名缓存对象，按存储计费；最适合多天复用大型语料库。 |

## 延伸阅读(Lea más)

- [Anthropic：提示词缓存（Prompt caching）](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)¿Qué es esto ?`cache_control`、1 小时 TTL y 亏平衡表──
- [OpenAI：提示词缓存（Prompt caching）](https://platform.openai.com/docs/guides/prompt-caching):自动前匹配──
- [Google：上下文缓存（Context caching）](https://ai.google.dev/gemini-api/docs/caching)¿Qué es esto ?`CachedContent`API y precio de almacenamiento
- [Anthropic 工程：面向长上下文工作负载的提示词缓存（Prompt caching for long-context workloads）](https://www.anthropic.com/news/prompt-caching):incluye la publicación inicial de datos.
- 阶段 11 · 05(上下文工程,Context Engineering): en donde hay que hacer que el proceso de mantenimiento sea efectivo.
- 阶段 11 · 11(缓存与成本,Caching and Cost):将提示词缓存与用户消息层的语义缓存搭配使用──
- [Pope 等，《高效扩展 Transformer 推理》（Efficiently Scaling Transformer Inference，2022）](https://arxiv.org/abs/2211.05102)Por ejemplo, el modelo de caché KV de la exposición del usuario; explica por qué volver a leer el caché pre比 volver a calcular es tan barato como 10 veces.
- [Agrawal 等，《SARATHI：通过分块预填充搭载解码实现高效 LLM 推理》（SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills，2023）](https://arxiv.org/abs/2308.16369):预填充(Prefill) es la etapa de transición de la palabra缓存;本文解释为什么缓存命中会大幅降低首词元时间(TTFT), pero no afecta al tiempo de cada producción de palabras(TPOT)。
- [Leviathan 等，《通过推测解码加速 Transformer 推理》（Fast Inference from Transformers via Speculative Decoding，2023）](https://arxiv.org/abs/2211.17192)La información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información.
