# 提示词缓存与语义缓存经济性(Sıcak Kaşlama ve Semantik Kaşlama Ekonomisi)

> **定价快照日期：2026-04。**Aşağıdaki değerler, bu ders yayınlandığında toplanan hizmetçi ücret oranı şemasından alınmıştır; dıştan alıntı yapmadan önce, bağlantı dosya doğruluğuna göre yapılmalıdır.

> 缓存有两层──L2 是服务商级提示词/前缓存,复用重复前的注意力 KV──Antropic 文档宣称长提示词成本最多降低90%、延迟降低85%;Claude 3.5 Sonnet 缓存读取$0.30/M，新输入 $3.00/M,TTL 5 dakika,1 saat TTL seçeneği yazma ödemesi temel fiyatın 2 katıdır.docs.anthropic.com,2026-04)。OpenAI için ≥1024 词元提示词自动缓存,缓存输入与新输入折扣约90%(platform.openai.com,2026-04), her model için gerçek zamanlı ücret oranı olarak belirlenmiş 费率 L1 uygulamalı sınıfı kelime缓存(Semantik önbelleği), gömülü kısıtlamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalamalama

**Type:** Learn
**Languages:** Python (标准库，简化双层缓存模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 17 · 06（SGLang RadixAttention）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 区分 L2 提示词/前缓存,即服务商 KV 复用,与 L1 语义缓存,即相似提示词绕过 LLM。
- Antropik                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `cache_control`显式标记,以及 5 分钟、1 小时两种 TTL 和价倍数──
- 根据命中率、提示词/响应比例和词元价,计算预期月度节省──
- ⇒ Hesapların büyümesi, 5-10 kat daha fazla bir modelle karşı bir paralellik göstermesi ve misyon ortalama çöküş oranının modelle karşı bir dinamik içeriği gösterilmesini belirtmek.

## 问题背景 (Problem)

RAG 服务加了提示词缓存,账单不变――测得命中率只有7%――提示词看似静态,实际系统提示词含精确到分钟的日期、请求 ID,以及为了多样性随机重排的例子──每请求都写新条目,读取为零──

Diğer bir durum ise, akıllı bedenin her kullanıcı sorusu için 10 kez araç kullanması, 10 kez ilk depo yazması tamamlanmadan önce servisçiye ulaşmasıdır.

缓存 bir protokolün bir parçasıdır, bir açıdan değil; iki katlı iki türlü sorun modüsüne karşı karşıdır.

## 核心概念(Köncept)

### L2: servis商提示词/前缓存(L2  sağlayıcı prompt/prefix önbelleği)

服务商保存可缓存前的注意 KV,下个匹配请求复用──你支付一次写入费,后续读取接近免费──

**Anthropic（Claude 3.5 / 3.7 / 4 系列）**: request中显式設定 `cache_control`, 标记可缓存块──TTL 为 5 分钟时写入费 1.25 倍,1 小时时 2 倍──Claude 3.5 Sonet 缓存读取 $0.30/M，对比新输入 $3.00/M,便宜 10倍(docs.anthropic.com,截至2026-04)。Opus/Haiku 等模型费率单独发布,必須核对实时定价页。

**OpenAI**: %1024 词元提示词自动缓存(platform.openai.com,2026-04),无需显式开关──当前 gpt-4o/gpt-5 费率表中,缓存输入约便宜 10倍──文档和发行说明均无官方命中率基线,认真设计提示词的社区报告多为 3060%──监控`usage.cached_tokens`Kendi sonuçlarını ölçmek.

**Google（Gemini）**: Açık API  üzerinden aşağıdaki kayda yapılır,1M 词元上下文让缓存更划算──

**自托管（vLLM、SGLang）**Radiks Dikkat aynı moddur, sadece kendi hesap gücünü kullanmakla.

### L1:应用级语义缓存(L1  uygulama düzeyinde semantik önbelleğe)

调用 LLM 前,先对提示词计算哈希和嵌入,查找相似缓存请求,余弦相似度通常要求 0.95 以上──命中就返回缓存响应,未命中才调用 LLM 并缓存结果──

Open Source programı Redis vektör benzerliği GPTCache Qdrant, işçi programı Portkey Cache Helicone Cache 

服务商准确率 (servisörlerin doğrulaması) % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % %

- - Açık konuşma:
- 结构化 FAQ / 客服: 40-70%
- Kodu sorusu: 20-30% küçük değişiklikler hayatı da bozacaktır.
- 语音智能体重复提示词:50-80%,语音归一化为固定集合──

### 并行化反模式 (parallelization anti-pattern)

智能体并行发发 10 次工具调用,均未命中,支付 10 次写入溢价,没有读取折扣──

修复采用先串行一个,再并行展开:单独发请求 1,等等它填好缓存,再发 2-10──首个工具调用增加300 ms,但避免了账单膨胀 5-10 倍──

### 动态内容反模式(Dinamik içeriğin anti-önemesi)

系统提示词如下:

```
你是一个乐于助人的助手。当前时间为 14:32:17。
用户 ID：abc123。今天是星期二……
```

Her dileğin kendine özgü, her dileğin yazılı,

修复 is going to real static content transfer into customizable cache before, customizable cache frontier after additional dynamic content:

```
[cacheable]
你是一个乐于助人的助手。[规则、示例、指令]
[/cacheable]
[dynamic, not cached]
当前时间：14:32:17。用户：abc123。
```

ProjectDiscovery, bu şekilde, yaşam oranını %7'ten %74'e yükseltecek ve süreç analizini yayınlayacak.

### Gece yükleme yükleme toplama işlem ve缓存(Duruşlu seri + gecelik iş yükleri için önbelleği)

Satış işlemleri için %50 indirim, depo giriş ve giriş yaklaşık 10 kat daha fazla kazanç sağlar.

### 应记住的数值 (Hatırlamalısın)

定价于 2026-04                                                                                                                                                                                                                                                           

- Antropik Claude 3.5 Sonnet 缓存读取 $0.30/M,约比新输入便宜 10倍(docs.anthropic.com) 』
- Antropik 写入溢价:5 分钟 TTL为 1.25 倍,1 小时 TTL为 2 倍──
- OpenAI otomatik depolama, %10'a göre yeni giriş fiyatının %10'u için geçerlidir.
- 社区报告语义缓存命中中率:开放聊天约10%,结构化 FAQ最高约70%,固定提示词集合上的语音智能体为50-80,不是服务商文档基线――
- ProjeDiscovery:移出动态前后,命中率 7% → 74%
- İşlemler: İlk kez kayda yazılmasını istemek, tipik rapor hesaplama büyümesi 510 倍──

```figure
semantic-cache-hit
```

## 实际应用(Use It)

`code/main.py`Karşılıklı yük üzerinde L1 + L2 缓存, rapor yaşam oranı, hesap,并显示并行化代价──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-cache-auditor.md`❖ Öneriler ve akışlar, auditı depolama ve yeniden oluşturma önerileri

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, değişim ve işlem açılması, hesap değişimi ne kadar?
2. 系统提示词含日期,将其移出,展示修改前后的命中率计算──
3. 根据自己的请求到达率,计算 1 小时 TTL(写入 2倍) 亏平点的相对 5 分钟 TTL(1.25 倍) 的
4. 语义缓存值 0.95 时命中 20%, 0.85 时命中 50%'e düştü, ancak yanlış缓存响应──选择正确值并论证──
5. Her kullanıcı sorunu 10 günlük sorguyu işliyor, kassa dostu programı olarak yeniden yazılıyor, aynı zamanda sonuna kadar gecikmeyi de artırmıyor.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Anthropic 提示词缓存](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching):官方 `cache_control`语义与 TTL。
- [OpenAI 提示词缓存](https://platform.openai.com/docs/guides/prompt-caching): Otomatik depolama davranışları ve uygulanabilir koşulları
- [TianPan：生产 LLM 语义缓存](https://tianpan.co/blog/2026-04-10-semantic-caching-llm-production)
- [ProjectDiscovery：通过提示词缓存降低 59% LLM 成本](https://projectdiscovery.io/blog/how-we-cut-llm-cost-with-prompt-caching)
- [DigitalOcean / Anthropic：提示词缓存](https://www.digitalocean.com/blog/prompt-caching-with-digital-ocean)
