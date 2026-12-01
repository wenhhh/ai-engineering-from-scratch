# 提示词缓存与上下文缓存(即时缓存和文本缓存)

> 你的系统提示词有4000个词元(Token),检索增强生成(RAG) 上下文有20000个词元──每次请求都发送这两个部分,也每次都为它们付费──提示词缓存让供应商在其服务端保持该前的缓存,重复时按正常费率10%的计费──正确使用可以降低推理成本5090%,将首个词元延迟降低4085%──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 01（提示词工程，Prompt Engineering）、阶段 11 · 05（上下文工程，Context Engineering）、阶段 11 · 11（缓存与成本，Caching and Cost）
**Time:** 约 60 分钟

## 问题问题问题

一个编程智能体(编码代理) 在每轮对话中向克劳德发送15000字的系统提示词.

缩短提示词会损害质量;不发送也不行,因为模型每轮都需要它.

这种方法就是提示词缓存 (即时缓存) ∙人类于2024年8月推出该功能,并于2025年推出生存时间 (TTL) 延长到1小时的变化;OpenAI在2024年稍后将自动化;谷歌随着Gemini 1.5推出了显然下文缓存――如今三家都将其作为前沿模型的原生功能――

## 概念:概念

![提示词缓存：写入一次，低成本读取](../assets/prompt-caching.svg)

**工作机制。**当请求前与近期某项请求前匹配时,供应商复制上次运行的关键值缓存 (KV-cache),而不是重新编码词元――第一次写入支付少量溢价,之后每次读取都享受了大幅折扣――

**2026 年三家供应商的方案。**

| 供应商 | API 形式 | 命中折扣 | 写入溢价 | 默认 TTL | 最小可缓存量 |
|---------|-----------|--------------|---------------|-------------|---------------|
| Anthropic | 在内容块上显式添加 `cache_control` 标记 | 输入费用减免 90% | 加收 25% | 5 分钟，可延长至 1 小时 | Sonnet/Opus 为 1,024 词元，Haiku 为 2,048 词元 |
| OpenAI | 自动检测前缀 | 输入费用减免 50% | 无 | 最长 1 小时，尽力保留 | 1,024 词元 |
| Google（Gemini） | 显式 `CachedContent` API | 存储计费；读取约为正常费用的 25% | 按词元·小时收取存储费 | 用户设置，默认 1 小时 | Flash 为 4,096 词元，Pro 为 32,768 词元 |

**不变规则。**三者都只缓存前──如果请求之间有任一词元不同,从第一个不同词元开始,后面的内容就全部未定.

### 适合缓存的布局 (缓存友好的布局)

```
[系统提示词]             <-- 缓存这部分
[工具定义]               <-- 缓存这部分
[少样本示例（Few-shot）]  <-- 缓存这部分
[检索得到的文档]         <-- 会复用就缓存，否则不缓存
[对话历史]               <-- 缓存到上一轮
[当前用户消息]           <-- 从不缓存，每次都不同
```

如果违反这个顺序,例如将用户消息放到系统提示词之前,或在少数样本中插入动态检查内容,缓存就永远不会被命中.

### 亏平衡计算 (亏平衡计算)

亚洲人文版的25%的写入溢价(5分钟TL) 在第一次读时即可回本,因为缓存读取只需要0.1倍的费用──1次写入+1次读取,平均单次请求成本为0.675倍(节省32%);1次写入+10次读取,平均为0.205倍节省80%)──1小时的TTL的写入费用是2倍,因此该缓存块需要两次阅读才能净省节省费用──经验法:凡是预计在TTL内复复至少3次的内容,都可以缓存;无论使用哪种TTL都能跨越亏平衡点────

```figure
prompt-cache-hit
```

## 动手构建(建造它)

### 第1步:使用显式标记实现 人类提示词缓存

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

`cache_control`标记告诉人类将该块保存5分钟. 在此窗户内复用会命中.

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

在持续集成中查看这两个字段.`cache_read_input_tokens`始终为零,说明缓存键正在漂移.

### 第2步:延长至一小时的TTL(一个小时的延长TTL)

对于长时间运行的批量处理作业,默认5分钟的缓存会在作业间隔期间过期.`ttl`其他:

```python
{"type": "text", "text": RUBRIC, "cache_control": {"type": "ephemeral", "ttl": "1h"}}
```

报价为原始的两倍,即比基准高50%而不是25%;但对于复用前超过5次批量,很快就能回本.

### 第3步:OpenAI自动缓存(OpenAI自动缓存)

任何超过1024个词元的前和近期请求相匹配的前,都会自动享受50%折扣.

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

类似于上述适应缓存的布局规则. 有两件事会破坏OpenAI的缓存,但不会破坏人类的缓存:更改`user`字段(它是缓存键的一部分),以及调整工具顺序.

### 第4步:双子 显式上下文缓存

双子座将存储作为可以创建和命名的等级对象:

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

在缓存存续期间,双子女按词元·小时收取存储费,按正常输入费率收取约25%的计费.

### 第5步:测量生产环境命中率 (测量生产中打击率)

参见`code/main.py`中模拟三家供应商的计费器,它追踪写入,读取和未预期次数,并计算每1K请求的混合成本.

## 2026年仍将被带入生产问题 (在2026年仍将出现的陷)

- **顶部出现动态时间戳。**将`"Current time: 2026-04-22 15:30:02"`置于系统提示词顶部,将导致每个请求都未定中.
- **工具重排。**按稳定序列序列化工具;两次部署之间字典序列的变化,会破坏所有命运.
- **自由文本近似重复。**你乐于助人. 与你是一个乐于助人的助手. 只要一个字节不同,就会完全未定命.
- **块太小。**人类 要求至少 1,024 词元,海库为 2,048 个小块不会缓存,也不会明确报错.
- **成本仪表盘缺少区分。**将输入词元分为已存储和未存储的两类,否则流量下降将被误认为缓存带来的收益.

## 使用方法 (使用它)

预测:

| 场景 | 选择 |
|-----------|------|
| 智能体有稳定的 10k+ 词元系统提示词，且对话轮次多 | Anthropic `cache_control`，使用 5 分钟 TTL |
| 批处理作业复用同一前缀超过 30 分钟 | Anthropic，设置 `ttl: "1h"` |
| 基于 GPT-5 的无服务器（Serverless）端点，没有定制基础设施 | OpenAI 自动缓存，只需使前缀稳定且足够长 |
| 多天复用巨大的代码或文档语料库 | Gemini 显式 `CachedContent` |
| 跨供应商回退（Fallback） | 各供应商保持相同的可缓存前缀布局，使任意命中都能生效 |

在用户消息层配合语义缓存(语义缓存,阶段 11 · 11):提示词缓存处理*词元完全相同*的复用,语义缓存处理*含义相同*的复用──

## 交付成果(发送它)

保存为`outputs/skill-prompt-caching-planner.md`其他:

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

## 练习(练习)

1. **简单。**使用 5,000 词元系统提示词与克劳德进行 10 轮对话.`cache_control`运行,再启动它运行.
2. **中等。**编写测试工具(测试使用):给定提示词模板和请求日志,计算每种供应商方案的预期命运率和美元节省额,包括人类 5 分钟、人类 1 小时、OpenAI自动和双胞胎 显式缓存――
3. **困难。**构建布局优化器:给定提示词和标记为`stable=True/False`字段列表,在不丢失信息的前提下重写提示词,将单个缓存断点放到可最大化缓存前的位置.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Anthropic：提示词缓存（Prompt caching）](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)其他:`cache_control`、1 小时 TTL 和 亏损平衡表
- [OpenAI：提示词缓存（Prompt caching）](https://platform.openai.com/docs/guides/prompt-caching)                                                                                                                                                                                                                                                
- [Google：上下文缓存（Context caching）](https://ai.google.dev/gemini-api/docs/caching)其他:`CachedContent`储备定价
- [Anthropic 工程：面向长上下文工作负载的提示词缓存（Prompt caching for long-context workloads）](https://www.anthropic.com/news/prompt-caching)包含延迟数据的最初发布文章.
- 阶段 11 · 05(上下文工程,文本工程):在哪里切分提示词,才能让缓存生效.
- 阶段 11 · 11(缓存与成本,缓存和成本):将提示词缓存与用户消息层的语义缓存搭配使用――
- [Pope 等，《高效扩展 Transformer 推理》（Efficiently Scaling Transformer Inference，2022）](https://arxiv.org/abs/2211.05102)提示词缓存向用户暴露的KV缓存内存模型;解释为什么重新读取缓存前比重新计算便宜约10倍.
- [Agrawal 等，《SARATHI：通过分块预填充搭载解码实现高效 LLM 推理》（SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills，2023）](https://arxiv.org/abs/2308.16369)预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填充:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预填:预
- [Leviathan 等，《通过推测解码加速 Transformer 推理》（Fast Inference from Transformers via Speculative Decoding，2023）](https://arxiv.org/abs/2211.17192)提示词缓存与推测解码 (Speculative Decoding) 、闪光注意力、MQA/GQA 都是降低推理成本的手段;阅读本文了解其他三者──
