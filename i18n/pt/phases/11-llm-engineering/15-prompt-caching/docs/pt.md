# 提示词缓存与上下文缓存(Prompt Caching e Caching de contexto)

> Seu sistema de palavras de pontuação tem 4.000 个词元(Token),检索增强生成(RAG) sobre o abaixo tem 20.000 个词元── para cada pedido são enviados estes dois componentes, também para cada pagamento── para que o fornecedor mantenha o seu serviço em seu terminal de reserva, 10% da taxa normal de reposição.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 01（提示词工程，Prompt Engineering）、阶段 11 · 05（上下文工程，Context Engineering）、阶段 11 · 11（缓存与成本，Caching and Cost）
**Time:** 约 60 分钟

## 问题(O problema)

Um programador inteligente (Coding Agent) enviou a Claude a mesma parte de 15 mil palavras de texto em cada rodada de diálogo.

缩短提示词会损害质量;不发送也不行,因为 cada rodada do modelo precisa dele. A única maneira é não pagar o preço total do fornecedor.

Essa maneira é de sugerir que o armazenamento de dados ([[Prompt Caching]]) ￼Antropic lançou este recurso em agosto de 2024, e lançou o seu tempo de vida em 2025.

## 概念(O conceito)

![提示词缓存：写入一次，低成本读取](../assets/prompt-caching.svg)

**工作机制。**Quando o pedido é combinado com o pedido de uma data recente, o fornecedor utiliza o cache de valores-chave do pedido anterior, em vez de recodificar o seu código de código.

**2026 年三家供应商的方案。**

| 供应商 | API 形式 | 命中折扣 | 写入溢价 | 默认 TTL | 最小可缓存量 |
|---------|-----------|--------------|---------------|-------------|---------------|
| Anthropic | 在内容块上显式添加 `cache_control` 标记 | 输入费用减免 90% | 加收 25% | 5 分钟，可延长至 1 小时 | Sonnet/Opus 为 1,024 词元，Haiku 为 2,048 词元 |
| OpenAI | 自动检测前缀 | 输入费用减免 50% | 无 | 最长 1 小时，尽力保留 | 1,024 词元 |
| Google（Gemini） | 显式 `CachedContent` API | 存储计费；读取约为正常费用的 25% | 按词元·小时收取存储费 | 用户设置，默认 1 小时 | Flash 为 4,096 词元，Pro 为 32,768 词元 |

**不变规则。**Se houver uma diferença entre os diferentes termos, a partir do primeiro, o conteúdo posterior está totalmente impossível.

### 适合缓存的布局 (A configuração amigável com o cache)

```
[系统提示词]             <-- 缓存这部分
[工具定义]               <-- 缓存这部分
[少样本示例（Few-shot）]  <-- 缓存这部分
[检索得到的文档]         <-- 会复用就缓存，否则不缓存
[对话历史]               <-- 缓存到上一轮
[当前用户消息]           <-- 从不缓存，每次都不同
```

Se violar esta ordem, por exemplo, colocar as mensagens do usuário no sistema antes de um sinal, ou entre alguns exemplos de interação de conteúdo de pesquisa, o cache não será para sempre executado.

### 亏平衡计算 (o cálculo do equilíbrio)

Antropic 25%  write-in溢价(5 minutos TTL) é recarga-se ao primeiro tempo, pois o cache-in apenas precisa de 0,1 倍費用──1 倍費用──1 倍費用──1 倍費用──0.675 倍──32% 平均単願費用──1 倍費用──10 倍費用──0.205 倍──80% 平均費──1 小時 TTL 書き込み費用──1 小時 TTL 書き込み費用──1 小時 TTL 書き込み費用──1 小時 TTL 書き込み費用──1 小時 TTL 書き込み費用──1 小時 TTL 書き込み費用──1 小時 TTL 書き込み費用──1 小時 TTL 書き込み費用──1 小時 TTL 書き込み費用──1 小時 TTL 書き込み費用──1 小時 TTL 書き込み費用──1 小時 TTL 書き込み費用──1 小時 TTL 読み込み費用──1 小時 TTL 読み込み費用──1 小時 TTL 読み込み費──1 小時 TTL 読み込み費──1 小時 TTL 読み込み費──1 小時 TTL 読み込み費──1 小時 TTL 読み込み費──1 小時 TTL 読み込み費──1 小時 TTL 読み込み費──1 小時 TTL 読み込み費──1 小時 TTL 読み込み費──1 小時 TTL 読み込み 読み込み 読み込み 費用──1 小時 TTL 読み 読み 費用──1 小時 TTL 費用──1 小時 TTL 費用── 1 小時 TTL 読み 費用── 1 小時 TTL 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用── 1 費用

```figure
prompt-cache-hit
```

## 动手构建(Construir)

### 第 1 步: usar显式标记实现 Antropic 提示词缓存(Antropic prompt caching com marcadores explícitos)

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

`cache_control`标记告诉人类将该块保存 5 分钟──在此窗内复用会命中;在窗后复用时,缓存已过期,需要再次写入──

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

Emcontro de análise de dados e de dados.`cache_read_input_tokens`始终为零,说明缓存键正在漂移──

### 第 2 步:延长至一小时的TTL(uma hora de TTL prolongada)

 Para o longo tempo de operações de processamento em lote, 5 min de caixas de tempo em intervalos de operações `ttl`- Não .

```python
{"type": "text", "text": RUBRIC, "cache_control": {"type": "ephemeral", "ttl": "1h"}}
```

O prejuízo de entrada de 1 小时 TTL é 2 vezes o original, ou seja, 50% do nível de base, em vez de 25%; mas para a reutilização anterior de mais de 5 vezes, o prejuízo é rápido.

### 第 3 步:OpenAI 自动缓存(OpenAI caching automático)

O OpenAI                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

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

Da mesma forma, aplica-se ao arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arquivo de arqui`user`字段(它是缓存键的一部分), bem como调整工具顺序──

### 第 4 步:Gemini 显式上下文缓存(Gemini cache de contexto explícito)

Gémeos vai guardar como um objeto de primeira classe que pode ser criado e nomeado:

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

Durante a existência do cache, Gemini recebe cerca de 25% do custo de entrada normal, quando você usa o mesmo enorme suporte durante vários dias.

### 第 5 步:测量生产环境命中率 (medir a taxa de impacto na produção)

参见 `code/main.py`O sistema analogia o número de horas de escrita, leitura e não-realização de dados, e calcula a taxa de leitura de dados para a maioria dos fornecedores.

## 2026 anos ainda serão trazidos em produção problemas (trampas que ainda enviam em 2026)

- **顶部出现动态时间戳。**- Não .`"Current time: 2026-04-22 15:30:02"`Colocar o sistema de informação no topo, levará a cada pedido a ser feito.
- **工具重排。**按稳定顺序序列化工具; 两次部署之间字典顺序的变化,将破坏所有命中──
- **自由文本近似重复。**Você é um ajudante de alguém que gosta de ajudar. Se um dia for diferente, será completamente impossível.
- **块太小。**Antropic  requer pelo menos 1.024 词元, haiku 为 2,048──小块不会缓存,也不会明确报错──
- **成本仪表盘缺少区分。**O fluxo de entrada será dividido em duas categorias: já caiu e não caiu, caso contrário, a queda de fluxo será erroneamente considerada como o benefício da caiu.

## Use It)

Tecnologia de armazenamento de dados em 2026:

| 场景 | 选择 |
|-----------|------|
| 智能体有稳定的 10k+ 词元系统提示词，且对话轮次多 | Anthropic `cache_control`，使用 5 分钟 TTL |
| 批处理作业复用同一前缀超过 30 分钟 | Anthropic，设置 `ttl: "1h"` |
| 基于 GPT-5 的无服务器（Serverless）端点，没有定制基础设施 | OpenAI 自动缓存，只需使前缀稳定且足够长 |
| 多天复用巨大的代码或文档语料库 | Gemini 显式 `CachedContent` |
| 跨供应商回退（Fallback） | 各供应商保持相同的可缓存前缀布局，使任意命中都能生效 |

Em seu primeiro post, ele escreveu: "O que é o "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico", que significa "Cachado semântico semântico".

## 交付成果(Enviá-lo)

保存为 `outputs/skill-prompt-caching-planner.md`- Não .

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

## 练习(Exercícios)

1. **简单。**Use 5,000 词元系统提示词与Claude  conduzir 10 轮对话──先不使用 `cache_control`运行, re-activar 运行――分别报告输入词元账单――
2. **中等。**编写测试工具(Test Harness): given determination提示词模板和请求日志, calcular a taxa de espera de sucesso e a quantidade de poupança em dólares de cada programa de fornecedores, incluindo Antropic 5 分钟、Antropic 1 小时、OpenAI Automatic e Gemini 显式缓存──
3. **困难。**构建布局优化器: given determination词和标记为 `stable=True/False`O mapa de dados, em um contexto de informação in-loss, será colocado em um único ponto de cache para maximizar a posição do cache anterior.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Anthropic：提示词缓存（Prompt caching）](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)- Não .`cache_control`、1 小时 TTL 和 亏平衡表──
- [OpenAI：提示词缓存（Prompt caching）](https://platform.openai.com/docs/guides/prompt-caching):自动前匹配──
- [Google：上下文缓存（Context caching）](https://ai.google.dev/gemini-api/docs/caching)- Não .`CachedContent`API e preço de armazenamento:
- [Anthropic 工程：面向长上下文工作负载的提示词缓存（Prompt caching for long-context workloads）](https://www.anthropic.com/news/prompt-caching)O artigo inicial foi publicado em 17 de janeiro de 2012.
- 阶段 11 · 05(上下文工程,Context Engineering): em que parte da palavra, para fazer o processo de conservação funcionar.
- 阶段 11 · 11(缓存与成本,Caching and Cost):将提示词缓存与用户消息层的语义缓存搭配使用──
- [Pope 等，《高效扩展 Transformer 推理》（Efficiently Scaling Transformer Inference，2022）](https://arxiv.org/abs/2211.05102)O modelo de cache KV-cache é um modelo de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de 10 de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de 10 de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache de cache
- [Agrawal 等，《SARATHI：通过分块预填充搭载解码实现高效 LLM 推理》（SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills，2023）](https://arxiv.org/abs/2308.16369)Preenchimento (preenchimento) é a fase de transição da fase de transição; este texto explica por que a fase de transição (preenchimento) é muito menor.
- [Leviathan 等，《通过推测解码加速 Transformer 推理》（Fast Inference from Transformers via Speculative Decoding，2023）](https://arxiv.org/abs/2211.17192)O método de descodificação especulativa é o método de redução dos custos de cálculo.
