# 将模型路由用作降本基础能力 (Kost-Reduction Primitive olarak Model Routing)

> 动态代理会评估每个请求任务类型、词元长度、嵌入式度和信任度,将简单查询发送给低成本模型,将复杂查询升级到前沿模型――也称为模型级联 (模型级联) 模型级联 (model cascading)  ABD, İngiltere ve AB'deki üretim şöyelerine göre, aynı kaliteli durumlarda 2060% maliyetin düşebileceğini gösterir; yüksek akımlı SaaS için, yön yön yönü verimliliği 30% artarak her yıl altı sayısal tasarruf getirebilir.$20/M 降至约 $0.40/M (yaklaşık 1/50) ‒ düşüş, ağırlıklı olarak, daha verimli hizmetlerden kaynaklanıyor. ‒ 17 · 04 ‒09), değil, ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ 

**Type:** Learn
**Languages:** Python（标准库，简化的级联路由模拟器）
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台），阶段 17 · 19（AI 网关）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 解释模型级联:先使用低成本模型并检查置信度,在置信度低时升级──
- 列出四种路由信号:任务分类、提示词长度、已知高难度集合的嵌入式相似性、首次生成的自信度──
- △ hedef yol oranı ve kabul edilebilir kalite kaybına göre, hesaplama beklenen karışıklık
- 指出能够发现低成本模型使用范围然扩大的漂移监控指标,即在线质量门禁 (online quality gate) ︎

## 问题(Problem)

Sizin hizmetiniz GPT-5'de ayda 80 bin dolar harcar. Analiz sonuçları, sorunun %70'inin basit olduğunu gösterir. Örneğin, Paris'de şu anda birkaç saat var.Yüzünü değiştirmek için bu cümleyi yazmak.🏼 Haiku sınıfı modeli, bu istekleri iyi işleyebilmesi için sadece %3'lik maliyet gerektirir.

Eğer %70'i düşük maliyetli modelden %30'u pahalı modelden alırsak, ürün kalitesini korumakla birlikte, fiyatlar %65'e düşer.

## 概念(Konsep)

### 四种路由信号 (Dört yönlendirme sinyali)

1. **任务分类（task classification）**: simple、复杂、代码生成、数学、聊天── kurallara dayalı 分类器、小型 LLM($0.25/M'de Haiku 级别模型), veya işaretli sınıfların yerleştirme benzerliği──output for route = cheap / balanced / frontier, ie low cost、 equilibrium or front-end model──

2. **提示词长度（prompt length）**4K 词元以上的提示词往往需要前沿模型保持连贯性──500 词元以下的提示词通常不需要──

3. **与已知高难度集合的嵌入相似度（embedding similarity to known-hard set）**Eğer sorgu bilinen yüksek zorluk sınıfına yakın ise, doğrudan ön kenar modeline yükseltilmelidir.

4. **首次生成的自置信度（self-confidence from first-pass）**Eğer modelin sayısal olasılıkları düşükse, ya da model cevap vermeyi reddederse veya bir kelime çıkarsa, ön kenar modelini tekrar deneyin. Bu da akımın %10'u artırabilir, ancak kalan %90'ın için %50'den fazla maliyet tasarruf edecektir.

### Üç tane model

**预路由（pre-route）**İlk sefer: 510ms 延迟;整体速度最快──

**级联（cascade）**İlk olarak düşük maliyetli model kullanın, önce düşük zamanlı bir yükseltme; ortalama geçicilik yaklaşık 1.2 倍dir, yüksek maliyetli model çalışmaları artırılır, yükseltme talebi yaklaşık 2 倍dir.

**集成路由（ensemble route）**Ödül model seçimi: sample request ve low cost model ve ön taraf model için, yeniden ödül model seçimi tarafından; kalitesi en yüksek, maliyeti de en yüksek; sadece önemli A/B testleri için kullanılır.

### 实现(İşlenme)

AI 网关(阶段 17 · 19)提供路由功能──LiteLLM 的 `router`配置支持回退和成本路由──Portkey 支持防护与路由──Kong AI Gateway 支持插件ベースの路由──OpenRouter'ın model pazarı 推 API──

开源选择包括 RouteLLM(LMSYS)、Prompt Mule;商业产品包括 Not Diamond。

### 2026 yılın fiyatı 曲线 (2026 fiyat eğri)

| 模型级别 | 2022 年末 | 2026 年 | 变化 |
|-------------|-----------|------|--------|
| GPT-4 级别质量 | ~$20/M | ~$0.40/M | 成本降至 1/50 |
| 前沿模型（GPT-5、Claude 4） | — | ~$3-10/M | 新增档位 |

Hizmet verimliliğinin büyük bir kısmı hizmet verimliliğinin iyileştirilmesinden kaynaklanıyor: 17 . aşama · 04 ?? 09'un temel içeriği, sağlayıcı tarafındaki maliyetlerin düşmesine dönüştürülüyor.

### 漂移才是真正的风险 (Açıklık gerçek riskdir)

路由将40%'lık istek düşük maliyetli modellere gönderilmektedir. 6 ay sonra görev dağılımında değişiklikler yaşanmaktadır: kullanıcılar daha derin bir şekilde kullanır, sorular da daha uzun sürer. 路由器 fark etmiyor, çünkü sınıflandırma makinesi ilk çeyreklik veri eğitimiyle çalışmaktadır.

Üz online kalite göstergesi

- Her yolcu kullanıcıları onay ve destek
- %5'lik otomatik LLM 评判 (LLM-juj)
- 升级率(eskalation rate): Eğer sınıf biriminde %30'dan fazla talep yükseltme gerektirirse, düşük maliyetli model çok fazla talep aldığını gösterir.
- Her yolun reddedilmesi oranı

### 应记住的数字(Hatırlamalısın numaralar)

- 2026 yılın aynı kalitede: 20 60% 
- Aynı yetkinlik seviyesi altında LLM  fiyatı düştü: yıllık yaklaşık olarak orijinalinin 1/10'una düştü; 2022 yılından 2026 yılına kadar, GPT-4 档位总计约为原始的1/50。
- GPT-4 级别的价格,2022年与2026年相比:~$20/M → ~$0.40/M:
- 级联对延迟的影响:中位数约1.2倍,升级请求约2倍 (流量的10%'ı oluşturur)

```figure
model-cascade-router
```

## 动手使用(Yap)

`code/main.py`Karışık çalışma yükü üzerinde, karışık çalışma yolları, sınıflar ve entegrasyon yolları, ve karışık çalışma yolları, kalite kaybı ve yükseltme oranları rapor edilmektedir.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-router-plan.md`❖ İş yükü ve kalite bütçesine göre, seçilen yol model ve sinyalleri ❖

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ Hangi doğruluk oranı, önceden yapılanlardan daha iyi?
2. Kullanıcıların %30'u işletme kullanıcılarıdır, %70'ü ücretsiz kullanıcılardır.
3. 某条路由让质量下降2%,但节省40% 成本──应上线?
4. OpenAI / Anthropic API'nin logproblarını kullanın  实现置信度检查──你会从什么值开始?
5. 6 ay içinde, yükseltme oranı %8'den %22'e yükseldi.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 模型路由（Model routing） | “成本代理” | 为每个请求动态选择模型 |
| 模型级联（Model cascade） | “先用便宜的，再升级” | 先运行低成本模型，置信度低时转交前沿模型 |
| 预路由（Pre-route） | “先分类” | 先运行分类器，不重复执行请求 |
| 集成路由（Ensemble route） | “并行择优” | 运行多个模型，由奖励模型选出最佳结果 |
| 升级率（Escalation rate） | “向上路由的百分比” | 级联请求中发生升级的比例 |
| RouteLLM | “LMSYS 路由器” | 开源路由库 |
| Not Diamond | “商业路由器” | SaaS 模型路由产品 |
| 漂移（Drift） | “低成本模型使用范围悄然扩大” | 分布发生变化，路由器却没有察觉 |
| 在线质量门禁（Online quality gate） | “实时检查” | 使用自动 LLM 评判抽查线上流量 |

## 延伸阅读(Daha Fazla Okumak)

- [AbhyashSuchi：2026 年 LLM 模型路由最佳实践](https://web.archive.org/web/20260413143335/https://abhyashsuchi.in/model-routing-llm-2026-best-practices/)
- [Lukas Brunner：2026 年推理优化的兴起](https://dev.to/lukas_brunner/the-rise-of-inference-optimization-the-real-llm-infra-trend-shaping-2026-4e4o)
- [RouteLLM 论文与代码](https://github.com/lm-sys/RouteLLM)
- [Not Diamond：模型路由](https://www.notdiamond.ai/)
- [OpenRouter](https://openrouter.ai/): Route de base kapasites de çok model net关──
