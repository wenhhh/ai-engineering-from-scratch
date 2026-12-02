# LLM'nin shadow flow、金丝雀发布与渐进式部署 (Şapkak Trafik, Kanarya Çeviri ve LLM için Gelişmiş Taşınma)

> LLM yayınlamaları, yazılım dağıtımında en zorlu bölümleri topladı: birim test edilmemesi, başarısızlık biçimi dağıtılmamış, sinyal geride kaldı. Bu süreç: 1) gölge biçimi, üretim isteklerini aday modeline kopyalamak, kayıt ve karşılaştırma sonuçlarını kullanıcıyı etkilememek; belirgin dağılım sorunlarını tespit edebilmesi, ancak kaliteyi garanti etmez. 2) Kanar yayımı, 10% → 25% → 50% → 75% → 100% aşamalı değişim akışını, her adımın kısıtlı, takip edilmesi gecikme biçiminin kısıtlılığını, her talep maliyeti, hata ve reddetme oranını, çıkış uzunluğu dağılımını ve kullanıcı oranını oluşturmak. 3) belirgin bir rezervi değer testi yapılması gerekir. A/B değer test edilmesi için belirsizliksizlik tamamen ortadan kaldırılamaz: GPU 浮法 birleşimi, eski bir paket, bir paket, bir paket, bir paket veya bir diğer modelin değişimleri, hatta belirli bir değişim oranı, yüzde 20'in üzerinde bile gerçekleşebilir; ayrıca, belirli bir değişim oranı, belirli bir değişim oranı, belirli bir değişim veya değişim oranı belirlemek gerekir.

**Type:** Learn
**Languages:** Python（标准库，简化的金丝雀推进模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 21（A/B 测试）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 区分影子模式 (User's comparison)                                                                                                                                                                                                                                                        
- 列出五项 LLM Özel 丝雀 标标:延迟、每请求成本、错误与拒答、输出长度分布、用户反──
- LLM'nin belirsizliği neden %15'e kadar değişmiş?
- Birkaç saniye içinde tamamlanmış bir dönüş yolunun tasarlanması, yani değişim stratejisi, birkaç saat süren yeniden dağıtım değil.

## 问题(Problem)

Yeni bir model yayınladınız. Oturumdan çıkan değerlendirmeler doğruluk oranının %3 oranında artış gösterdi. 24 saat içinde doğrudan üretim başlatıldı.

Bu durumlar önlenebilir. Şekle modülü, yeni modelleri görmeden önce herhangi bir kullanıcı tarafından %40'lık bir maliyet artışını fark edebilir.

## 概念(Konsep)

### 影子模式(Gölge modusu)

候选模型, üretim modeli ile aynı talep alıyor; output only record, does not return user, therefore does not affect user。 record:

- 输出内容, üretim ile üretim ile karşılaştırma farkı
- 词元数, hesaplama maliyet farkı için kullanılır.
- 延迟──
- 拒答与错误──

Kastı şıklığı, uzunluk azalması, açıkça reddedilen değişiklikler ve açık bir çalışma hatası tespit edilebilir, ancak kullanıcıların algılayabileceği kalite farkını tespit edemez.

### Kimse Nereş Canary yayını

Öte yandan, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçten sonra, bu süreçte,

1. **延迟分位数（latency percentiles）**Şartları ihlal: KIN丝雀 P99 >基准的1.5倍──
2. **每请求成本（cost per request）**Karşılıklı maliyet: %20'den fazla.
3. **错误与拒答率（error / refusal rate）**5xx 加显式拒答──违规条件:基准'nın 2 倍'ine ulaşmak
4. **输出长度分布（output length distribution）**: ortalama değer ile P99;; bozuk koşullar: dağılım gerçekleşir
5. **用户反馈率（user-feedback rate）**Yapılan işlerin bir parçası olarak, kuralların ihlal edilmesi şartları:

### Devamlı bir değişim.

Aynı giriş farklı çıkışlar meydana gelir.

- GPU 浮点运算不满足结合律, farklı grupların浮点归约顺序不同.
- 批大小变,同一提示词可能位于 128 请求中或16 请求的批次中.
- 采样,温度 >0:

测量结果显示, aynı değerlendirme kitlesinde, farklı operasyonlar arasında doğruluk oranının değişimi %15'e kadar yükseldi.  稳定 发布中意味着指标处于预期波动范围,而不是基准完全相同──应被禁值设置在噪音下限之上──

### 成本是变量 (Kost değişken)

Model %20'lik bir etki yaratabilir, ancak her bir uygulama 3 kat pahalı olabilir.

### Çıkış önemli bir araç.

- 策略开关(功能开关系统): Yapılandırma değişikliklerinin yüzde yüzdesi, birkaç saniye sonra tamamlanabilir.
- 模型固定(注册表摘要): sabit model otomatik olarak yükseltilmez.
- 回滚 = 恢复开关 + 将固定摘要设回上一版本──应花几秒,而不是几小时──

Eğer hizmetiniz yeniden dağıtılmak zorunda ise, önce bunu düzeltmeli ve yeniden yayınlamaya başlamalısınız.

### 工具(Yöntem)

**Argo Rollouts**- Ne ?**Flagger**Kubernetes 渐进式交付控制器, Istio/Linkerd'in güçlendirilmesi yoluyla集成 edilmektedir.

**Istio 加权路由（Istio weighted routing）**: 在服务网格层分流量──

**KServe / Seldon Core**:内置金丝雀能力的模型服务──

**功能开关（feature flags）**Çıkarma: Darkly、Flagsmith、Unleash──切换策略,无需重新部署──

### Göreçleme frekansı

                                                                                                                                                                                                                                                              

### A/B 步骤可选(A/B adım seçeneğidir)

Eğer yeni model belirgin bir şekilde farklı ise, örneğin davranış, maliyet eğilimi veya ses değişikliği, A/B testini %50 akımla yapmalıdır. Eğer sadece aynı davranışın geliştirilmiş sürümü ise, bu yeni modelin başarısı doğrudan %100'e kadar ilerleyebilir.

### 应记住的数字(Hatırlamalısın numaralar)

- 金丝雀推进: %1 → %10 → %25 → %50 → %75 → %100
- Kesin olmayan üst sınır: Aynı giriş farklı çalışmalarda en fazla %15 değişim gösterir.
- 五项金丝雀指标:延迟、成本、错误与拒答、输出长度、用户反──
- 成本门禁:比基准高20%以上即违规──
- Bir kaç saniye değil.

```figure
i4-canary-ramp
```

## 动手使用(Yap)

`code/main.py`Bu, bir süre sonra bir ülkeye giriş yapmayı durdurmak için yapılan bir girişimdir.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-rollout-runbook.md`❖ Bu, seçim modeline göre, ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`Bu da bir artış.
2. Yeni model çevrimiçi otasyon doğruluğunda %3 artış gösterir, ancak talep maliyetleri %18 artış gösterir.
3. Design end to end 60 saniyelik bir dönüş, gerekli altyapıyı listede bulunmaktadır.
4. Sizin değerlendirmelerin belirsizlik gösterdiği %7.
5. 影子模式在金丝雀前发现40% 成本激增──编写影子阶段触发的告警规则──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 影子模式（Shadow mode） | “复制给新版本” | 将请求发给候选版本用于记录，不影响用户 |
| 金丝雀（Canary） | “渐进流量” | 在门禁约束下逐步向用户发布 |
| 门禁（Gates） | “发布检查” | 阻止继续推进的指标阈值 |
| 非确定性（Non-determinism） | “LLM 波动” | 无法彻底消除的跨运行差异 |
| 策略开关（Policy flag） | “切开关回滚” | 配置层回滚，耗时几秒而非几小时 |
| 模型固定（Model pin） | “注册表摘要” | 对模型版本的不可变引用 |
| Argo Rollouts | “K8s 渐进发布” | Kubernetes 原生金丝雀与回滚控制器 |
| KServe | “推理 K8s” | 提供金丝雀基础能力的模型服务 |
| Istio 加权路由（Istio weighted） | “网格分流” | 服务网格流量拆分器 |

## 延伸阅读(Daha Fazla Okumak)

- [TianPan：在不破坏生产环境的前提下发布 AI 功能](https://tianpan.co/blog/2026-04-09-llm-gradual-rollout-shadow-canary-ab-testing)
- [MarkTechPost：安全部署机器学习模型](https://www.marktechpost.com/2026/03/21/safely-deploying-ml-models-to-production-four-controlled-strategies-a-b-canary-interleaved-shadow-testing/)
- [APXML：高级 LLM 部署模式](https://apxml.com/courses/mlops-for-large-models-llmops/chapter-4-llm-deployment-serving-optimization/advanced-llm-deployment-patterns)
- [Argo Rollouts 文档](https://argo-rollouts.readthedocs.io/)
- [Flagger 文档](https://docs.flagger.app/)
