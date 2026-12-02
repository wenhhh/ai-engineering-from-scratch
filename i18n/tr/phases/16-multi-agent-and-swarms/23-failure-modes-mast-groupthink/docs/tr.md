# 失败模式:MAST、群体思维、单一化与级联错误(Başarısız Modlar  MAST, Grup Düşüncesi, Monoculture, Cascading Hatalar)

> 2026 yılı için referans sınıfı sistemleri**MAST**(Cemri 等,NeurIPS 2025,arXiv:2503.13657) ◊ 7                                                                                                                                                                                                                                                   **41–86.7% 的失败率**❖ Üç temel sınıf:**规范问题（Specification Problems）**Karakter ayrımı ̋ görev tanımı ̋ ç ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆    ̆ ̆ ̆    ̆ ̆                                                                                                                                                                                                                                **协调失败（Coordination Failures）**(36.94%), iletişim bozukluğu, durum bozukluğu dahil olmak üzere;**验证缺口（Verification Gaps）**(21.30%), eksikliği içeren; eksikliği nitelik kontrolü**群体思维（Groupthink）**Family(arXiv:2508.05687) daha fazla kapsamaktadır:单一化塌(同基础模型 → 相关失败)                                                                                                                                                                                                                                               **STRATUS**(NeurIPS 2025) Raporu, özel denetim / teşhis / teşhis akıllı cihazları kullanarak, hafifleme başarısı oranını 1.5 katına çıkarmaktadır.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 13 共享记忆（Shared Memory）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）, Phase 16 · 15 投票与辩论拓扑（Voting and Debate Topology）
**Time:** ~75 分钟

## 问题(Sorun)

Çoğu akıllı sistem gerçek görevlerde başarısızlık oranı %41 86.7'dir. Cemri 等 2025 yılında 7 açık kaynaklı MAS 测得)  Bu, birkaç akıllı sistem 调试解决ı eklemeye dayanamaz. başarısızlığın yapısal nedenleri vardır. MAST 分类体系提供类──本课将各类映射到具体检查,诊断和缓解模式,让这些数字不再显现任意──

2026 yılında üretim uygulamaları, başarısızlık modelini tasarım giriş olarak kullanmakla birlikte, her MAST sınıfına yönelik olarak, yerleştirilmiş hafifleme önlemlerini belirtmekle birlikte, yapı da yeterli derecede iyi değildir.

## 概念(Könce)

### MAST 类别(MAST kategorileri)

**规范问题（Specification Problems，占失败的 41.77%）。**智能体任务定义不够严密――例如:

- 角色歧义: İki zeki insan kendisini bir incenör olarak görüyor.
- 任务规则不足: 总结这个,而用户想要特定角度──
- Başarılılık standartı: Zeki bir vücut kendini başarılı olup olmadığını yargılayamıyor.

缓解措施:
- 编写显式角色契约──每个智能体的提示说明它做什么,*以及不做什么*──
- Bu, bir dizi yenilikçi ve yenilikçi bir süreçtir.
- 执行前规范检查:调度前,由独立智能体审查任务定义──

**协调失败（Coordination Failures，36.94%）。**通信或状态故障──

Örneğin:
- İki akıllı vücut yeni paylaşım durumunu yenilemedi.
- 智能体之间消息丢失(队列失败、超时)
- 状态漂移:智能体 A 认为任务完成,智能体 B 仍在执行──

缓解措施:
- 具有乐观并发控制的版本化共享状态──
- 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键消息 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关键 关 关键 关 关 关键 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关 关
- 定期進行狀態同步检查点,提前检测漂移──

**验证缺口（Verification Gaps，21.30%）。**Dışarı çıkış için bağımsız bir kontrol yapılmadı.

Örneğin:
- Bir akıllı insan başarıyı iddia ediyor ama bunu hiç kimse kanıtlamıyor.
- 智能体链中的每环都信任前一环的输出──
- 涌现的组合行为缺少测试覆盖──

缓解措施:
- 独立验证智能体 (Bİ) 〜 独立访问来源〜
- 显式交接契约:B 开始前,A'nın çıkışı kontrol cihazı C。
- Kayıt sonucu, böylece olaylar son analiz edilsin.

### 群体思维家族(Groupthink aile,arXiv:2508.05687)

Zeki bedenler aynı derecede veya birbirlerini taklit ederken, beş tür ilişkili başarısızlık ortaya çıkar:

**单一化坍塌（Monoculture collapse）。**Aynı temel model veya eğitim verileri → 関連エラー。三智能体共享一个LLM,也共享其幻观。

**从众偏差（Conformity bias）。**智能体向声音最大或最自信的同伴靠,即使对方是错的──

**心智理论不足（Deficient ToM）。**智能体不能为彼此信仰建模,协调瓦解 (智能体不能为彼此信仰建模,协调瓦解)

**混合动机动态（Mixed-motive dynamics）。**                                                                                                                                                                                                                                                              

**级联可靠性失败（Cascading reliability failures）。**Bir bileşenin hata modeli, bileşenlere bağımlılık etmesini sağlar.

### 级联案例:重试风暴 (Kâşkaçlı örnek:  yeniden deneme fırtınası)

典型的2026年事故模式:

```
支付服务有 10% 的请求失败
   ↓
订单智能体重试支付（采用指数退避，但做法简单）
   ↓
每次重试都进行新的订单库存检查
   ↓
库存服务承受正常值 2 倍的负载
   ↓
库存服务开始超时
   ↓
每个订单都重试库存检查
   ↓
库存服务承受正常值 10 倍的负载
   ↓
集群宕机
```

修复方式很经典:**熔断器（circuit breakers）**❖ Aşağıdaki hata oranı  değerden fazla olduğunda, kaydetme veya kaydedilen sonuçlar kısa yolla geri dönmek için tekrar her talebe yeniden başvurma bütçesi sınırını ayarlamak için tekrar tekrar tekrar başvurmak için tekrar tekrar tekrar başvurmak için tekrar tekrar tekrar başvurmak için geri dönmek için geri dönmek için geri dönmek için tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar

断器, dağıtımlı sistemlerden doğrudan ödünç alabilen, değiştirilmemesi gereken çok zeki birer başarısızlık giderme tedbirlerinden biridir.

### Yine hatır hatırlatma, tekrar ziyaret)

13. Sınıfı hatırlayın: Bir akıllı bedenin hayali ortak hafızalardaki gerçeklere dönüşüyor, aşağı游 akıllı beden kirlenmiş gerçeklere dayanıyor.

Simptomlar, doğrulama oranının yavaş yavaş düşmesi, çökmemesi, tersine, yavaş hareketin köklerini belirlemenin zorluğu ortaya çıkmasıdır.

缓解措施: 仅添日志、来源追踪、不可被写的验证者──第 13 课已介绍──

### STRATUS:用于失败检测的专门智能体 (başarısızlık tespit için özel ajanlar)

STRATUS(NeurIPS 2025) Raporu, aşağıdaki rollerin aşınma başarısı oranını 1.5 katına çıkarmasını sağladı:

- **检测智能体（Detection agent）。**观察症状模式(高分歧、重试突增、准确率漂移)
- **诊断智能体（Diagnosis agent）。**⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒ ⇒    ⇒ ⇒   ⇒ ⇒     ⇒                ⇒                                                                                                                                                                                                                   
- **验证智能体（Validation agent）。** Kontrol belirtileri ortadan kaldırıldığını göstermek için hafifleme önlemleri uygulanmalıdır.

Bu, SRE biçimindeki olayların birbiriyle akıllı beden sistemine uygulanmasıdır.

### 失败模式审计 (Başarısızlık modunun denetimi)

2026 yılının en iyi uygulamalarından biri, her trimesterde ve her önemli sürümde başarısızlık modülü denetimi yürütmektir:

1. **轨迹样本（Trace sample）。**Toplamak yaklaşık 1000 条真实执行轨迹──
2. **分类（Categorize）。**Her bir yolun başarısızlığı MAST + 群体思维类别に映射される.
3. **计算分类失败率（Compute failure-by-category rate）。**Sistemini hangi sınıf yönetiyor?
4. **排序缓解措施（Rank mitigations）。**En çok başarısızlığı ortadan kaldıracak düzeltme hangisi?
5. **选择 2–3 项缓解措施（Pick 2-3 mitigations）。**实施,并下季度重新审计──

Bu kuralın devamlı uygulanması, belirli seçimlerden daha önemlidir.

### Sistemler sessizce başarısız olduğunda)

En tehlikeli başarısızlık sınıfı, sessiz doğru başarısızlıklardır. Görünen başarısızlık sistemleri izlenebilir.

应投入:
- √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √
- 黄金数据集回归测试──
- Önemli bir çıkış için akıllı bedenler arasında geçiş kontrolü yapılması.

### 失败与缓慢失败 (Başarısızlık vs yavaş başarısızlık)

Bazı başarısızlıklar hemen gerçekleşir, diğerleri yavaş gerçekleşir.

2026 yılındaki mühendislik uygulaması: yavaş başarısızlık için, hareket ederken görünür hatalar oluştuğundan önce onu yakalamak için; uyum oranı, yeniden deneme oranı, uzunluk dağılımının çıkışı, komşu akıllı bedenler arasındaki düzenleme mesafeleri, tüm yararlı temsilci göstergelerdir.

```figure
a5-retry-cascade
```

## 动手构建(Build It)

`code/main.py`实现了:

- `FailureTaxonomy`:将模拟事故归归 MAST + 群体思维类别──
- `CircuitBreaker`Klasik Mod: hata oranı  değerden fazla 
- `RetryStormSimulator`Gösterme: aşama aşama başarısız;
- `DetectionAgent`: 风格症状匹配器──: 风格症状匹配器──: 风格症状匹配器──: 风格症状匹配器──: 风格症状匹配器──: 风格症状匹配器──: 风格症状匹配器──: 风格症状匹配器──: 风格症状匹配器──: 风格症状匹配器──: 风格症状匹配器──: 风格症状匹配器──: 风格

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- 无断器的重试风暴:库存错误暴增(模拟)
- Bir çözücü: Önemli bir şekilde, aşağı derecede bir tepki biçimi sağlar.
- 检测智能体标记该模式,并指出 MAST 类别──

## 实际使用(Yapın)

`outputs/skill-mast-auditor.md`Çok akıllı vücut sistemleri için MAST 风格失败模式审计──轨迹 → 分类 → 缓解措施排序──

## 交付上线(Gemiş Ol)

生产环境的失败模式规范:

- **每季度进行 MAST 审计（MAST audit per quarter）。**Sadece yıllık denetim yapmayın. Sistem büyürken, sınıf dağılım değişir.
- **处处部署熔断器（Circuit breakers everywhere）。**Her bir bağımlılık servisi çıkış istasyonunun kullanımı gerekir.
- **黄金数据集（Golden datasets）。**Küçük tip, yüksek kaliteli, yapay denetim.
- **STRATUS 三角色（STRATUS trio）。**检测 + 诊断 + 验证智能体监控生产──检测智能体开始; 症状噪声多时增加诊断──
- **失败预算（Failure budget）。**SLO belirlenmiş olarak ayarlanmıştır.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖
2. 实现一个**缓慢失败代理指标（slow-failure proxy）**Üç paralel akıllı vücut birliği oranı, birleştirme oranı düşüşe uğradığında, akıllı vücut çıkış ilişkisini, birleştirme sürüşünü, yavaş yavaş yükseltmek için,
3. 阅读 Cemri 等(arXiv:2503.13657) ―― seçmek için 7 MAS 系统inden birini,映射前三大失败类别── bunlar MAST'in öngörülerine nasıl karşılık gelir?
4. 阅读群体思维论文(arXiv:2508.05687) 指出五种模式中,哪种最难在生产环境检测提出一个代理标标
5. STRATUS 风格检查,诊断,验证三角色――检查关注哪些症状?检查推缓解措施?验证它们如何有效?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MAST | “2026 年分类体系” | Cemri 2025；3 个根本类别 + 14 种失败子类型。 |
| 规范问题（Specification Problem） | “角色歧义” | 任务或角色定义不足，智能体不知道该做什么。 |
| 协调失败（Coordination Failure） | “状态漂移” | 智能体之间通信或同步故障。 |
| 验证缺口（Verification Gap） | “无人检查” | 未经独立验证就接受输出。 |
| 群体思维家族（Groupthink family） | “同质化失败” | 单一化、从众、ToM 不足、混合动机、级联。 |
| 单一化坍塌（Monoculture collapse） | “相同模型，相同幻觉” | 共享基础模型或训练数据导致的相关错误。 |
| 重试风暴（Retry storm） | “级联错误放大” | 一次失败触发重试，放大下游负载。 |
| 熔断器（Circuit breaker） | “按错误率快速失败” | 错误率超过阈值时断开，以默认结果短路返回。 |
| STRATUS | “事故响应三角色” | 检测 + 诊断 + 验证智能体。缓解成功率提高到 1.5 倍。 |
| 记忆投毒（Memory poisoning） | “幻觉传播” | 共享记忆事实被污染，下游智能体据此推理。 |

## 延伸阅读(Daha Fazla Okumak)

- [Cemri 等：多智能体 LLM 系统为何失败？（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657):MAST 分类体系,NeurIPS 2025
- [多智能体 LLM 中的群体思维失败（Groupthink failures in multi-agent LLMs）](https://arxiv.org/abs/2508.05687): tekleştirme, çoklu ve beş sınıflı sistemlerden oluşuyor.
- [STRATUS：用于 MAS 事故响应的专门智能体（specialized agents for MAS incident response）](https://neurips.cc/): NeurIPS 2025 论文集条目(检测 + 诊断 + 验证)
- [Release It!：稳定性模式（stability patterns，Nygard）](https://pragprog.com/titles/mnee2/release-it-second-edition/): klasik 断器参考资料。
- [Anthropic：多智能体研究系统（Multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system)Production failure mode笔记──
