# 提示词缓存与上下文缓存(Sadece Kaşlama ve Konteks Kaşlaması)

> Sistem önerisi kelimesinin 4.000 个词元(Token),检索增强生成(RAG) 上下文有 20.000 个词元──每次请求都发送这两部分,也每次都为它们付费──提示词缓存让供应商在其服务端保持该前的缓存,复用时按正常费率10% 计费──正确使用可降低推理成本5090%,首发词元延迟降低4085%──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 01（提示词工程，Prompt Engineering）、阶段 11 · 05（上下文工程，Context Engineering）、阶段 11 · 11（缓存与成本，Caching and Cost）
**Time:** 约 60 分钟

## 问题(Problem)

Bir programlama akıllı vücut(kodlama ajanı) sohbetin her turunda Claude'a aynı 15.000 kelimelik sistem ipucu gönderir. Giriş başına 3 dolarlık ücret. 20 sefer sadece girişi için 0.90 dolarlık ücret ödenir.

缩短提示词会损害质量;不发送也不行,因为模型每轮都需要它―― tek yol, satıcıların zaten gördüğü ön ödemeyi bırakmaktır.

Bu yöntem, önerilen bir kelime缓存 (Prompt Caching) ◊Anthropic tarafından 2024'ün Ağustos ayında başlatıldı, ve 2025'te yaşam süresi (TTL) 1 saatlik bir değişime kadar uzattı. OpenAI tarafından 2024'te daha sonra otomatikleştirildi. Google Gemini 1.5 ile birlikte açıkça aşağıdaki kaydetmeyi başlattı.

## 概念(Konsep)

![提示词缓存：写入一次，低成本读取](../assets/prompt-caching.svg)

**工作机制。**Başvuru öncesi bir istekle yakın dönem öncesi bir istekle uyumlu olduğunda, tedarikçi, ilk yazılı ödeme için küçük bir ödemek yerine, önceki işlemin anahtar değerini yeniden kullanır ve büyük indirimlerden yararlanır.

**2026 年三家供应商的方案。**

| 供应商 | API 形式 | 命中折扣 | 写入溢价 | 默认 TTL | 最小可缓存量 |
|---------|-----------|--------------|---------------|-------------|---------------|
| Anthropic | 在内容块上显式添加 `cache_control` 标记 | 输入费用减免 90% | 加收 25% | 5 分钟，可延长至 1 小时 | Sonnet/Opus 为 1,024 词元，Haiku 为 2,048 词元 |
| OpenAI | 自动检测前缀 | 输入费用减免 50% | 无 | 最长 1 小时，尽力保留 | 1,024 词元 |
| Google（Gemini） | 显式 `CachedContent` API | 存储计费；读取约为正常费用的 25% | 按词元·小时收取存储费 | 用户设置，默认 1 小时 | Flash 为 4,096 词元，Pro 为 32,768 词元 |

**不变规则。**Üçcüdu sadece缓存前──如果请求之间有任一词元不同,从第一不同词元开始,后面的内容就全部未定──将*稳定*部分放在顶部,将*可变*部分放在底部──

### 适合缓存的布局(Cache dostu düzen)

```
[系统提示词]             <-- 缓存这部分
[工具定义]               <-- 缓存这部分
[少样本示例（Few-shot）]  <-- 缓存这部分
[检索得到的文档]         <-- 会复用就缓存，否则不缓存
[对话历史]               <-- 缓存到上一轮
[当前用户消息]           <-- 从不缓存，每次都不同
```

Eğer bu sırayı çiğnediysek, örneğin kullanıcı mesajını sistem uyarısı kelimesine bırakmak veya az örnek örnek arasında hareketli arama içeriğini geçmek,缓存 zaten asla kalmaz.

### 亏平衡计算 (Break-even hesaplama)

Antropik'in %25'i yazma ödemesi (((5 dakika TTL) ilk kez okuduğunda geri dönüştürülebilir, çünkü depolama okuma sadece 0.1'i maliyetini gerektirir.

```figure
prompt-cache-hit
```

## 动手构建(Build It)

### 第 1 步:使用显式标记实现 Antropic 提示词缓存(Antropic prompt caching with explicit markers)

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

`cache_control`标记告诉 Antropic 将该块保存 5 分钟──在此窗内复用会命中;窗后复用时,缓存已过期,需要再次写入──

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

Bu iki bölümde sürekli bir araya gelerek kontrol et.`cache_read_input_tokens`始终为零,说明缓存键正在漂移──

### 第2 步:延长至一小时的 TTL(bir saat uzatılmış TTL)

Uzun süreli işlem sırasında 5 dakika boyunca işlem süresince kaydedilen işlemler için,`ttl`- ...

```python
{"type": "text", "text": RUBRIC, "cache_control": {"type": "ephemeral", "ttl": "1h"}}
```

1 小时 TTL'nin yazma ödemesi %25 yerine %50 oranında orijinalin iki katı, yani orijinalin ilk iki katı; ancak tekrar kullanımı öncesinde 5 katılık bir miktarın üzerinde ise, kısa sürede geri dönüşebilir.

### 第 3 步:OpenAI 自动缓存(OpenAI otomatik önbelleği)

OpenAI  无需配置── 1.024 词元以上且与近期请求匹配的前,都都自动享受50%折扣──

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

Aynı şekilde, yukarıdaki gibi, kaydın yapısal kurallarına uygun olarak uygulanır.`user`字段((bu缓存键 parçası), yanı sıra调整工具顺序。

### 第 4 步:Gemini 显式上下文缓存(Gemini açık bağlamı önbelleği)

Gemini, oluşturulabilir ve adlandırılabilecek bir eşsiz nesne olarak kaydedilecek:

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

Kayıt süresi boyunca Gemini'nin %25'i normal giriş ücretinden %25'i olarak kaydetme ücretini alır.

### 第 5 步:测量生产环境命中率 (prodüksiyonda isabet oranını ölçmek)

参见 `code/main.py`Ortalama bir şekilde üç tedarikçinin hesaplama makinesi, yazılı, okuyucu ve beklenmedik olayları takip eder ve her 1K istek karışıklığı için hesaplar.

## 2026 yılında hala üretime sorunlar doğuracak.

- **顶部出现动态时间戳。**- Ben de .`"Current time: 2026-04-22 15:30:02"`系统提示词顶部,导致每个请求都未命中.
- **工具重排。**按稳定顺序序列化工具; 两次部署之间字典顺序的变化,将破坏所有命中──
- **自由文本近似重复。**你乐于助人──与你是一个乐于助人的助手──只要一个字节不同,就会完全未命中──
- **块太小。**Antropik  要求至少 1,024 词元,海库为 2,048──更小的块不会缓存,也不会明确报错──
- **成本仪表盘缺少区分。**Bu nedenle, bu değerlerin bir kısmı, bir diğerinin diğerine göre, bir diğerinin diğerine göre, bir diğerinin diğerinin diğerine göre, bir diğerinin diğerinin diğerinin de diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir diğerinin ötesinde bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine bir ötesine ötesine ötesine ötesine ötesine ötesine ötesine ötesine ötesine öte öte ötesine ötesine öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte öte ö

## 使用方法(Yap)

2026 yılının depolama teknolojisi:

| 场景 | 选择 |
|-----------|------|
| 智能体有稳定的 10k+ 词元系统提示词，且对话轮次多 | Anthropic `cache_control`，使用 5 分钟 TTL |
| 批处理作业复用同一前缀超过 30 分钟 | Anthropic，设置 `ttl: "1h"` |
| 基于 GPT-5 的无服务器（Serverless）端点，没有定制基础设施 | OpenAI 自动缓存，只需使前缀稳定且足够长 |
| 多天复用巨大的代码或文档语料库 | Gemini 显式 `CachedContent` |
| 跨供应商回退（Fallback） | 各供应商保持相同的可缓存前缀布局，使任意命中都能生效 |

Bu nedenle, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, "bir olarak, "bir olarak, "bir konuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyuyu

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-prompt-caching-planner.md`- ...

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

## 练习(Eğitimler)

1. **简单。**Kullanın 5.000 词元系统提示词与Claude 进行10轮对话──先不使用 `cache_control`运行,再启动它运行──分别报告输入词元账单──
2. **中等。**编写测试工具(Test Harness): given determination提示词模板和请求日志, hesap her türlü tedarikçi programının öngörülen şans oranı ve USD tasarruf oranı, Anthropic 5 分钟、Anthropic 1 小时、OpenAI Otomatik ve Gemini 显式缓存──
3. **困难。**构建布局优化器:给定提示词和标记为 `stable=True/False`Bu, bir kez daha kaydedilen bir bilgiyi yeniden yazmak için, bir kez daha kaydedilebilir bir yerleştirme noktasını, gerçek bir antropik noktada kaydedilebilir bir yerleştirme noktasına yerleştirir.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Anthropic：提示词缓存（Prompt caching）](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)- ...`cache_control`、1 小时 TTL 和 亏平衡表──
- [OpenAI：提示词缓存（Prompt caching）](https://platform.openai.com/docs/guides/prompt-caching):自动前匹配──
- [Google：上下文缓存（Context caching）](https://ai.google.dev/gemini-api/docs/caching)- ...`CachedContent`API ve depolama fiyatı:
- [Anthropic 工程：面向长上下文工作负载的提示词缓存（Prompt caching for long-context workloads）](https://www.anthropic.com/news/prompt-caching):包含延迟数据的最初发布文章──
- 阶段 11 · 05(上下文工程,Kontext Engineering):
- 阶段 11 · 11(缓存与成本,Caching and Cost):将提示词缓存与用户消息层的语义缓存搭配使用──
- [Pope 等，《高效扩展 Transformer 推理》（Efficiently Scaling Transformer Inference，2022）](https://arxiv.org/abs/2211.05102)KV-cache 内存模型; neden yeniden okuyun缓存前比重新计算便宜约10倍的解释
- [Agrawal 等，《SARATHI：通过分块预填充搭载解码实现高效 LLM 推理》（SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills，2023）](https://arxiv.org/abs/2308.16369)Önbölüm: Prefill (Önbölüm) is提示词缓存跳过的阶段;本文解释为什么缓存命中会大幅降低首词元时间 (TTFT) 的;却不会影响每输出词元时间 (TTFT) 的.
- [Leviathan 等，《通过推测解码加速 Transformer 推理》（Fast Inference from Transformers via Speculative Decoding，2023）](https://arxiv.org/abs/2211.17192)Bu nedenle, bu konuyla ilgili bir diğer açıklama yapılması için, bu konuyla ilgili bir diğer açıklama yapılması gerekir.
