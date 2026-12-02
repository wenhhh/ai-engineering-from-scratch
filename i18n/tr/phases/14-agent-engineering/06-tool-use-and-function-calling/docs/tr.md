# 工具使用与函数调用(Yöntem Kullanımı ve Fonksiyon Çağrıları)

> Toolformer(Schick 等人,2023) açıldı自监督工具标注(Özünlü denetim araç notasyonu)。Berkeley Fonksiyon Çağrı Liderboard V4(Patil 等人,2025) 2026 yılının standartlarını belirledi:40% 智能体式(Agentic)、30% 多轮(Multi-turn)、10% 真实请求(Live)、10% 合成请求(Non-live)、10% 幻觉(Hallucination)。单轮调用已解决,但记忆、动决策和长程工具尚未链链解决──

**Type:** Build
**Languages:** Python (stdlib)
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 13 · 01（深入函数调用，Function Calling Deep Dive）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 解释 Toolformer's self-supervision training signal: Sadece uygulama aracı sonrası aşağıdaki kelimenin değer kaybını azaltır, sadece araç etiketlerini saklar.
- BFCL V4'in beş değerlendirme sınıfını ve kendi ölçümlerini açıklayın.
- Standards library implement tool register, support structure definition, Schema) verification, parametre zorunlu dönüşüm ve yapılandırma
- 诊断 2026年三个未解决问题:长时程工具链、动态决策和记忆──

## 问题(Problem)

早期工具使用问题是:模型能预测正确函数调用吗?Modern工具使用问题是:模型能否在40步中串联工具、运用记忆、应对部分可观测环境、从工具故障中恢复,并且不虚构不存在的工具?

Toolformer 基线:模型可以通过自监督学习何时调用工具──BFCL V4 2026 yılının değerlendirme hedefini tanımladı── ikisi arasındaki fark, akıllı vücut üretimi alanında yer alan alanın aynısıdır──

## 概念(Konsep)

### Toolformer(Schick 等人,NeurIPS 2023)

Düşünce: modelin kendi ön eğitim dilinin üzerinde etiketleme seçeneği API 调用──执行每个候选调用, ancak araç sonuçlarına katıldıktan sonra aşağıdaki kelime kaybı azalır, 才保留该标签──随后在选后的语料上微调──

覆盖的工具包括计算器、问答系统、搜索引擎、翻译器和日历──自监督信号只关注工具是否有助预测文本,不需要人工标签──

Ölçek açısından sonuçlar şunlardır: araç kullanımı ölçek arttıkça yayılıyor. Daha küçük modeller araç etiketlerinin olumsuz etkisine uğrayacak, daha büyük modeller ise fayda görecek. Bu, 2026 yılının ön kenarında bulunan modellerin güçlü araç kullanma yeteneğini neden içereceğini açıklıyor.

### Berkeley Fonksiyon Çağrı Liderboard V4 ((Patil 等人, ICML 2025)

BFCL, 2026 yılının gerçek değerlendirme standartlarıdır.

- **智能体式（Agentic，40%）**: tam akıllı vücut tarzı, anı içerir, çok döngülik iletişim ve hareketli kararlar alınmaktadır.
- **多轮（Multi-Turn，30%）**:包含工具链的交互式对话──
- **真实请求（Live，10%）**: user submits ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ 
- **合成请求（Non-Live，10%）**: sintet test usage例。
- **幻觉（Hallucination，10%）**:检测何时不应调用工具──

V3 durum tabanlı değerlendirmeyi başlatmıştır: Bir dizi araç kullanıldıktan sonra, API'nin gerçek durumunu kontrol etmek, örneğin  dosya oluşturulmuş mu?, uyumlu araç kullanılmış olan soyutlama语法树 (AST) 。V4    web sayfa aramalarını 、 anıları ve biçim hassaslığı sınıflarını arttırdı.

2026 yılının anahtar bulguları: tek sıra işlevi调用已接近解决──失败集中在记忆(跨轮次携带上下文)、动态决策(根据先前结果选择工具)、长时程链条(20+ 步骤后发生偏移) 和幻觉检测(没有适用工具时拒绝调用)──

### 工具结构定义(Yöntemli yapı)

Her tedarikçinin kendi yapı tanımı vardır.

```
name: string
description: string（它做什么，何时使用）
input_schema: JSON Schema (properties, required, types, enums)
```

Antropik 直接使用 `input_schema`,OpenAI kullan `function.parameters`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △

### 参数验证(Arşiv doğrulama)

Bu yüzden, bu konuda bir şey yapmamalıyız.

1. **类型强制转换（Type coercion）。**结构定义要求整数时,模型可能返回字符串5──无歧义时转换,有歧义时拒绝──
2. **枚举验证（Enum validation）。**Eğer yapı tanımlama gereksinimleri `status in {"open", "closed"}`, ve model çıkış`"in_progress"`, nedenini açıklamak için yanlışını göstermek için geri dönmeli.
3. **必填字段（Required fields）。**缺少必填字段 -> 立即向模型反错误观察结果,而不是崩──
4. **格式验证（Format validation）。**Gün期、e-mail、URL ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒   ⇒  ⇒    ⇒      ⇒      ⇒                                                                                                                                                                                                                                                                                       

Her deneme başarısızlığı, modelin doğru yapı ile yeniden denemesi için yapılandırılmış gözlem sonuçlarına geri dönmelidir.

### 并行工具调用(Parallel araç çağrıları)

Modern Provider Support in a Helper'in Gönüllü Kullanımları:

1. Model Output 3 个工具调用, her biri farklı `tool_use_id`- Evet.
2. 运行时执行它们,若相互独立则并行执行──
3. Her sonuç olarak .`tool_result`Bir de geri dönüp geçiyor.`tool_use_id`- Ne? - Hayır.

工程规则:关联标识 (Korelasyon ID) olarak görülmelidir.

### Sandboxing (Küçük Sandboxing)

工具执行就是沙箱边界──详见第13 阶段 · 26 课──简而言之,每个工具都应声明读写范围、网络访问、超时和内存上限──通用`run_shell(cmd)`- "Hazır" sinyalini;`git_status()`Daha güvenli.

```figure
tool-routing
```

## 动手实现(Build It)

`code/main.py` üretim sistemli araç kayıt defterini gerçekleştirmek:

- 仅使用标准库、支持 JSON 结构定义(JSON Schema) 子集的验证器──
- Registr tool when containing description 输入结构定义  Schema  超时和执行器 
- 参数强制转换与枚举验证──
- 带关联标识的并行工具分派──
- 将错误观察结果表示为结构化字符串──

运行:

```
python3 code/main.py
```

轨迹 gösterir ki küçük bir akıllı vücut aynı devreye üç alet kullanır, bunlardan biri kasıtlı olarak yanlış biçim kullanır, bu nedenle reddedilmektedir ve modelin bu hareketin tanımlayıcı hatası elde edilir.

## 实际应用(Use It)

Antropik、OpenAI、Gemini、Bedrock Her birinin kendi araç yapısı vardır. Şema)  ihtiyaç duyar.

## 交付成果(Gemiş Yap)

`outputs/skill-tool-registry.md`Verilen görev alanında oluşturulan araç defteri, yapı tanımı, şema ve kayıt defteri, içeren bir kalite kontrolü tanımını içerir: Her bir araçın tanımı, modelin ne zaman kullandığını söyler mi?

## 练习(Eğitimler)

1. 添加无操作(No-op) araç, make model able to manifestly refuse to use other tools── BFCL'ye benzer bir görüntü testinde ölçüm göstergesi
2. 字符串形式整数 ve浮点数 için parametrelerin zorla dönüştürülmesini gerçekleştirmek.
3. 添加每工具超时和断器(Circuit breaker):连续3次失败后,60秒内拒绝使用该工具──这将如何改变模型的恢复方式?
4. BFCL V4 açıklaması: 多轮 gibi bir sınıf seçin, 10 örnek örnek önerisi sözcük ver, rapor geçiş oranı:
5. Standart Library Testing Device'i Pydantic veya Zod'a taşıyacak olursak.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 函数调用（Function calling） | “工具使用” | 以结构化输出发起工具调用，并验证其是否符合结构定义（Schema） |
| Toolformer | “自监督工具标注” | Schick 于 2023 年提出，保留结果能够降低下一词元损失的工具调用 |
| BFCL | “Berkeley Function Calling Leaderboard” | 2026 年基准：40% 智能体式、30% 多轮、10% 真实请求、10% 合成请求、10% 幻觉 |
| 工具结构定义（Tool schema） | “面向模型的函数签名” | name、description 和参数的 JSON 结构定义（JSON Schema） |
| tool_use_id | “关联标识（Correlation ID）” | 将工具调用与其结果绑定，对并行分派必不可少 |
| 幻觉检测（Hallucination detection） | “知道何时不调用” | V4 类别：没有适用工具时拒绝调用 |
| 参数强制转换（Argument coercion） | “字符串转整数修复” | 针对可预见的不符合结构定义（Schema）的输入进行有限修复，有歧义则拒绝 |
| 沙箱隔离（Sandboxing） | “工具执行边界” | 每工具的读写范围、网络、超时和内存上限 |

## 延伸阅读(Daha Fazla Okumak)

- [Schick 等人，Toolformer（arXiv:2302.04761）](https://arxiv.org/abs/2302.04761):自监督工具标注。
- [Berkeley 函数调用排行榜（Berkeley Function Calling Leaderboard，V4）](https://gorilla.cs.berkeley.edu/leaderboard.html):2026 yıl evalüe 基准──
- [Anthropic，工具使用文档（Tool use documentation）](https://platform.claude.com/docs/en/agent-sdk/overview):Claude Agent SDK 生产环境中的工具结构定义(Schema)。
- [OpenAI Agents SDK 文档（Docs）](https://openai.github.io/openai-agents-python/): fonksiyon araç tipi ve koruma mekanizması (Gardrails)
