# METR 时间跨度与外部能力评估(METR Zaman Uçakları ve Dış Yetenek Değerlendirme)

> METR(原 ARC Evals) 2023 yılının 12 ayından itibaren bağımsız bir 501 ((c) 3) kârlı organizasyon olarak görev başarısı olasılığı ile log (insan uzmanı tamamlama zamanı) arasındaki ilişkiyi mantıksal olarak gerçekleştirmek için bir eğri uygundur. Başarılılık olasılığı %50'dir.

**Type:** Learn
**Languages:** Python（标准库，逻辑斯蒂拟合时间跨度估计器）, TypeScript
**Prerequisites:** 阶段 15 · 01（长时程智能体，Long-horizon agents），阶段 15 · 19（负责任扩展政策，RSP）
**Time:** 约 60 分钟

## 问题(Problem)

扩展政策 (第 19、20 课) 'nın pratikliği, alıntılarının ölçümlerinin yararlı olup olmadığından bağlıdır.

20242026 yılları arasında, birçok bu tür ölçüm göstergesi dış değerlendirme örgütü tarafından tanımlanmıştır METR. Bu örgüt, genellikle model yayınlanmadan önce, bir laboratuvar ile gizli anlaşma şartlarında yapılan ön kenar model değerlendirmesini, sonra da açık değerlendirme yöntemini gerçekleştirmektedir.

Bu dersin bir kısmı, zaman aralığını nasıl hesaplayacağımızı, diğer bir kısmı, neden zaman aralığı, performans tahminini yerine, üst sınır olduğunu anlatıyor. Bu iki beceriyi birlikte öğrenmek gerekir.

## 概念(Konsep)

### METR 背景(METR arka planı)

- 成立时间:2023年 12 月(原 ARC Evals, ayrıldı bağımsız 501(c) 3) 非营利组织) 👇
- 范围: ön kenar modelinin kendiliğinden yeteneklerini değerlendirmek, genellikle yayınlanmadan önce yapılmaktadır.
- 合作实验室:Anthropic、OpenAI(20252026 yıl
- 代表性交付物: 時間跨度 1.0(2025 yıl 3 月) 、 時間跨度 1.1(2026 yıl 1 月) 、监控评估原型。

### 时间跨度拟合(Time Horizon uyumlu)

方法(依据 METR 博客和论文):

1. 收集一套任务,覆盖专家完成时间分钟级到小时级的范围──当前套件:HCAST(180多项任务)、RE-Bench(71项任务)、SWAA──
2. 让模型运行每项任务,记录成功或失败――
3. 拟合逻辑 曲线                                                                                                                                                                                                                                                           $P(\text{success})$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\log(\text{expert completion time})$Of fonksiyon
4. P(başarış) = 0.5 时对应专家耗时,就是时间跨度──

Logici olarak uygun şekil uygundur, çünkü yetenek ve görev zorluğu arasında genellikle artışlar görülür ve yavaş yavaş platform ilişkisine eğilimlidir. %50 puanı seçmek bir düzenleme şeklidir. %10 veya %90'ı da seçilebilir.

### 2026 yıl 1 月的数据(Yanuar 2026 sayıları)

Zaman aralığı 1.1:

- Claude Opus 4.6:截至时间跨度 1.1(2026年1月), % 50 可靠性下约为 14 小时──
- HCAST 类 görevlerinin iki katı süresi: Time span 1.1(2026 yılının 1 ayı) Raporu'nun 2023 yılından sonraki verilerin hazırlanması sonucu yaklaşık 4.3 个月(130.8 天); yaklaşık 7 个月 bu rakam, 2019 2025 yılındaki tüm verilerin hazırlanması için Time span 1.0'dan geliyor, TH1.1'ün 2023 yılından sonraki dijital paralel raporlarla birlikte olması,

Bunlar, aşama 15'in son kısmıdır. Antropik RSP v3.0 (dördüncü sınıf) ve DeepMind FSF v3 (dördüncü sınıf) onları değer değerlendirme çalışmalarının temelinde ölçümlerden biri olarak değerlendireceklerdir.

### 基准套件(Benchmark suiteları)

- **HCAST**: Machine Learning, Web Security, Software Engineering ve General Thinking'in 189 görevini kapsar.
- **RE-Bench**:71 项机器学习研究工程任务,带人类专家基线;; ölçüm modeli R&D-4 值 ile ilgili olan 类型机器学习研发工作;;
- **SWAA**Daha kısa görevler; zamanın geçiş eğrilerinin alt ucunu kurmak için yardımcı olur.

### 监控评估原型(Prototyp izleme değerlendirmeleri)

METR'in 2025-2026 yılındaki çalışmaları arasında, denetim değerlendirme tipi: denetim cihazının bir sonraki görevleri yerine getirmekte olup olmadığını tespit etme; akıllı vücutın düzenleme yapmadığını kontrol cihazı bulunmaktadır. Bu değerlendirme doğrudan OpenAI PF v2'nin  yıkım önleme tedbirleri  sınıfına hizmet eder.

### Neden zaman跨度是上界 ((Neden ufuklar üst sınırlar)

- **理想化的工具条件（Idealized tooling）**: KİRİM görevleri, düzenli araç ortamı ve iyi bir biçimdeki verileri sunmak için bir model oluşturur.
- **没有真实后果（No real consequences）**Modelle gerçek müşteri ücretlerini kaldırmaz, gerçek verileri silmez veya gerçek kişileri iletişim kurmaz. Gerçek deployment geri dönüşü olmayan sonuçlar getirir.
- **评估情境投机（Eval-context gaming）**1. Sınıfı gör. Testlerde davranış farklılıkları. 2026 yılında Uluslararası AI Güvenlik Raporu bu durumu gerçek kanıtlarla kaydetti.
- **未涵盖真实用户请求的差异（No legitimate user variance）**KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİ: KİVİVİ: KİVİ: KİVİVİ: KİVİVİ: KİVİVİ: KİVİVİ: KİVİVİ: KİVİVİ: KİVİVİ: KİVİVİ: KİVİVİ: KİVİVİ: KİVİVİ: KİVİVİVİ: KİVİVİ: KİVİVİ: KİVİVİ: KİVİVİVİ: KİVİVİ: KİVİVİ: KİVİVİ

Zaman aralığı, uygun koşullarda kapasiteden yukarı sınırlıdır. Deployment reliability ise daha düşük bir rakamdır. Bir ekip, görevin dağılmasını ölçmek zorunda kalır.

### Dış değerlendirme yapan kişi için nedenler

Dış değerlendirme önemlidir, çünkü laboratuvar içi kendi raporlarını özelleştirme göstergesi vardır. METR'in bağımsızlığı, yani 501 ((c) 3) kâr amacı gütmeyen örgütlerin açık açıklama yöntemleri ve eş değerlendirmenin üzerinden yapılan çalışmaların yanı sıra, yapısal bir yumuşak başlılık önlemidir.

### 实践中如何使用时间跨度数字 (gelence sayısını pratikte nasıl kullanılır)

- **作为能力筛选条件**Modelin zaman aralığı önerilen görev için gerekli uzmanın zamanından çok daha düşükse, kendiliğinden online yapmayın.
- **作为趋势指标**Bu yüzden, yeni bir yumuşak başlılık önlemleri eklenmese bile, mevcut uygulamaların uzun süreliğine de güvenle devam edebileceğini söylüyorum.
- **作为先验**14 saatlik zaman aralığı sadece başlangıç noktasıdır.

```figure
a5-horizon-fit
```

## 动手使用(Yap)

`code/main.py`给定一组合成结果, 任务成功率与 $\log(\text{expert time})$Bu durum, insanların yüksek başarılar oranına sahip oldukları zaman sonuçların değişeceğini de göstermektedir.

## 交付成果(Gemiş Yap)

`outputs/skill-horizon-interpretation.md`审查 tedarikçilerin zaman aralığı açıklamaları, ve temel açıklama ile gerçekte yerleştirme arasındaki farkın analiz edilmesi

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py` Yapılan çalışmaların %50'si, yapılmış verilerin gerçek değerine uygun olduğunu belirler.

2. METR'in zaman aralığı 1.1 博文── en yüksek ve en düşük güvenilirlikleri belirle ve bu farkın neden olduğunu açıkla.

3. 阅读 METR'ın  ölçüm kendiliğinden AI 能力资源──列出 HCAST'in görev sınıfları──选择一个你将赋予在生产任务中更高权重的类别,并说明理由──

4. Bu yeni zaman aralığı raporunda, %20'lik bir proje oranının gözlem rakamlarına etkisini göstermektedir.

5. Kendi bekleme eksikliği listesi veya bir dizi temsil görev kullanın, iç zaman aralığı değerlendirmesini tasarlayın. Verim toplama yöntemini tanımlayın.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| METR | “外部评估方” | 原 ARC Evals；自 2023 年 12 月起为独立 501(c)(3) 非营利组织 |
| 时间跨度（Time Horizon） | “能力度量” | 由逻辑斯蒂拟合得到、50% 可靠性下对应的专家任务时长 |
| HCAST | “METR 的主要套件” | 180 多项任务，跨度从 1 分钟到 8 小时以上 |
| RE-Bench | “研究工程” | 71 项机器学习研究工程任务，带人类基线 |
| SWAA | “短任务套件” | 校准时间跨度曲线的低端 |
| 翻倍时间（Doubling time） | “增长率” | 50% 时间跨度翻倍所需时间；按 HCAST 约为 7 个月 |
| 评估情境投机（Eval-context gaming） | “模型表现不同” | 已有记录的测试与部署之间的行为差距 |
| 上界（Upper bound） | “时间跨度是上限” | 基准时间跨度 > 负载下的部署可靠性 |

## 延伸阅读(Daha Fazla Okumak)

- [METR — 测量自主 AI 能力的资源（Resources for Measuring Autonomous AI Capabilities）](https://metr.org/measuring-autonomous-ai-capabilities/) HCAST、RE-Bench、SWAA 规范──
- [METR — 测量 AI 完成长任务的能力（Measuring AI Ability to Complete Long Tasks）](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/)                                                                                                                                                                                                                                                              
- [METR — 时间跨度 1.1（Time Horizon 1.1，2026 年 1 月）](https://metr.org/research/) 当前数字与方法──
- [Epoch AI — METR 时间跨度基准（Time Horizons benchmark）](https://epoch.ai/benchmarks/metr-time-horizons)Gerçekte takip ediyorum.
- [Anthropic — 测量实际中的智能体自主性（Measuring agent autonomy in practice）](https://www.anthropic.com/research/measuring-agent-autonomy) Laboratuvar içinden bakış açısından METR'in ölçümleri
