# LLM 功能的 A/B 测试:GrowthBook、Statsig 与凭感觉决策问题(A/B Testing LLM Özellikleri  GrowthBook, Statsig ve Vibes Sorunu)

> 传统 A/B testleri belirsiz bir LLM tasarımı için değil. Önemli fark şu: 评测(evals) cevaplar  model can can tâbi tamamlayabilir mi?, A/B testleri cevaplar  user is willing?── ikisi de gereklidir, yeniden duygular kontrolü ile yayınlanamaz. 2026 yılında yapılmalı testlerin içeriği, önerilmez bir tasarım 措辞 模型选择 (GPT-4、GPT-3.5 ile açık kaynak modeli; 准确率、成本与延迟) ve üretim parametreleri  sıcaklık、top-p)  Gerçek örnek: Chat machine insan ödül modeli değişikliği uzunluğu %70 artırır 留存 %30 artırır; sonraki e-posta sohbetinin konu deneyimi, ödül fonksiyonunu geliştirdikten sonra çarpma oranını %1 artırır  CTRK Academy; Khanmigo'nun 代引平台 延迟率:  延迟率:  Matematik **Statsig**2025 yılında 9 ayda OpenAI tarafından 1.1 milyar dolarlık bir satın alma, bir dizi inceleme, birleştirme ve birleştirme fonksiyonu sağlandı.**GrowthBook**Open Source、 Data Warehouse Origin, provides Bayesian、 Frequency Schools and Process Engine, as well as CUPED、SRM check、Benjamini-Hochberg 和 Bonferroni 校正── seçimi, ekip tarafından SQL'e verilen veri depolarına karşı tercihlerine ve  OpenAI tarafından satın alınan                                                                                                                                                                                                                           

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的序贯检验模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 20（渐进式部署）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 区分评测(模型能完成任务吗)
- 列出三个可测试维度:提示词、模型、参数,并为各维度选择指标──
- 解释 CUPED、序贯检验和 Benjamini-Hochberg 多重比较校正──
- SQL'in kullanımı ve işletme satın alma tutumu ile ilgili olarak, Statsig ve GrowthBook arasında seçilir.

## 问题(Problem)

Sistem ipucu sözcüklerini, daha iyi hissettiriyorsun, yayınlanmaktadır. Değişikliklerin değişimi sadece gürültüdür, sen de belirtilerin suçlu olduğunu düşünüyorsun. Ya da yeni bir model yayınladıktan sonra dönüşüm oranı değişmedi.

评测回答模型能否完成任务在标注集上,却不能回答用户是否更喜欢输出―― yalnızca kontrol edilen çevrimiçi deneylerin cevap vermesi gerekir, aynı zamanda deneylerin yeterli istatistiksel etkisi olmalı―― kontrol belirsizliği,并校正多重比较――

## 概念(Konsep)

### 评测与 A/B 测试(Evals vs A/B testleri)

**评测（evals）**Bu konularda, çıkış doğru mu, yoksa güvenli mi?

**A/B 测试（A/B test）**Bu nedenle, yeni kullanıcılar için yeni bir platform oluşturmak için yeni bir platform oluşturmak için daha fazla zaman ayırmak gerekir.

两者缺一不可──评测在暴露给用户前发现退化,A/B 在后确认产品影响──

### 测试什么(Neyi test edelim)

1. **提示词工程（prompt engineering）**:措辞、系统提示词结构、例──标标为任务成功率、用户留存、每请求成本──
2. **模型选择（model selection）**GPT-4、GPT-3.5-Turbo ve Llama-OSS── görev doğruluğu oranı için gösterge, talep maliyeti ve gecikme P99, çok amaçlı bir sorun
3. **生成参数（generation parameters）**:temperature,top-p,max_tokens, gösterge, örneğin, output diversity ve determination gibi görevlere bağlıdır.

### KUPED:降低方差 (KUPED  değişkenlik azaltımı)

CUPED, tüm deney öncesi verileri kullanarak kontrol edilen deneyler olarak adlandırılır.

实现方面,Statsig 和 GrowthBook 都支持──

### 序贯检验(Sequential test)

经典 A/B 假设样本量固定──序贯检查允许查看后决定,反复查看结果的情况下控制假阳性率──始终有效的序贯程序,如mSPRT 和 Howard's置信序列,可以在优势明确时提前停止──

### 多重比较校正(Çoğu karşılaştırma düzeltmeleri)

% 95'lik güvenle yürütülen 20 A/B testi tesadüf yüzünden yanlış olumlu bir sonuç elde eder.

### SRM:样本比例失配(SRM  örnek oranı eşleşmez)

Bu nedenle, bu programın 50/50 olarak tasarlandığı ve aslında 47/53 olarak tasarlandığı için, bir sorunun ortaya çıktığını belirtir.

### Statsig ve GrowthBook

**Statsig**- ...
- 2025 yılının Eylül ayında OpenAI tarafından 1.1 milyar dolarlık bir SaaS satın alındı.
- 提供序贯检测、CUPED 和保留用户群──
- Teklifler, işlevler ve deneyler sunmaktadır.
- En uygun olan, birleştirilmiş ürün kullanmak ve OpenAI'nin sahip olduğu ekiplerle ilgilenmek değil.

**GrowthBook**- ...
- 开源(MIT),数据仓库原生,可直接读取 Snowflake/BigQuery/Redshift。
- Çeşitli motorlar:                                                                                                                                                                                                                                                            
- 支持 CUPED、SRM、Bonferroni 和 BH 校正──
- Kendi kendini yönetmek veya kullanmak için yönetim kurmak.
- En uygun SQL olarak veri depolama, veri ekibi tarafından kontrol edilen ve açık kaynaklı yazılım kullanmak isteyen bir takım tarafından belirlenmiş bir seviyede kullanılır.

### Değil kesinlik ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ ¥ 

Aynı şekilde, farklı bir çıkış meydana gelir. Geleneksel değerli hesaplama hipotezi.

### 实际案例结果(Gerçek dava sonuçları)

- 聊天机器人奖励模型变体: sohbet uzunluğu %70 arttı, kalış %30 arttı.
- Nextdoor 邮件主题行:改进奖励函数后,CTR 提高1%──
- Khan Academy Khanmigo: 代权衡延迟与数学准确率──

### 反模式:凭感觉发布(Anti-pattern: vibes üzerinde nakliye)

Her mühendis daha iyi hissettiği için A/B'den yayınlama işlevini yapamazken ortaya çıkarabilir. Çoğu işlev ürün göstergesini geri çekir, ancak takım birkaç ay boyunca bunu fark etmiyor. A/B, takımın karar verme kararlarını kanıtlı bir şekilde kullanmasını sağlıyor.

### 应记住的数字(Hatırlamalısın numaralar)

- Statsig 被 OpenAI 收购: $1.1B,2025年 9 月。
- Büyüme Kitabı: MIT 开源,贝叶斯、频率学派和序贯引擎──
- KUPED 方差降幅: %30 70%
- LLM belirsiz → 样本量增加3050% 余量──

```figure
mx-sequential-test
```

## 动手使用(Yap)

`code/main.py`A/B testlerini kullanarak, nasıl ön ön durabilir olduğunu göstermek için, sabit sınırı ve ön sınırı kullanın.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-ab-plan.md`◊ Bu, iş yükü ve temel hazırlık, seçim platformı, giriş ve örnek miktarına göre değişir.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ %3'lik temel dönüşüm oranı %5'lik bir artış beklenir. %80'lik bir istatistik etkinliğine ulaşmak için kaç örnek gerekmektedir?
2. Bu nedenle, sağlık denetiminin yerel şubesi müşteri seçimi Statsig veya GrowthBook
3. Design A/B 测试, per张已解决工单的成本比较 GPT-4 vs GPT-3.5──
4. Bu, A/B'nin %1.2 oranında bir dönüşüm oranı düştüğünü gösteriyor.
5. 应用 CUPED, using a能解释 60% 实验后方差的实验前协变量(平方相关系数为0.6);;计算有效样本量提升──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 评测（Eval） | “离线测试” | 在标注集上评估模型能力 |
| A/B 测试（A/B test） | “实验” | 面向真实用户的在线随机比较 |
| CUPED | “降低方差” | 通过实验前数据回归降低方差 |
| 序贯检验（Sequential test） | “可以中途查看的检验” | 允许提前停止且始终有效的程序 |
| 多重比较（Multiple comparison） | “检验族错误” | 同时运行多个检验会增加假阳性 |
| Bonferroni | “严格校正” | 将 α 除以检验数量 |
| Benjamini-Hochberg | “BH FDR” | 控制错误发现率，较不保守 |
| SRM | “分流不对” | 样本比例失配，可能是分组错误 |
| Statsig | “OpenAI 旗下” | 商业一体化平台，2025 年被收购 |
| GrowthBook | “开源的那个” | MIT 许可的数据仓库原生平台 |
| mSPRT | “序贯概率比检验” | 经典序贯程序 |

## 延伸阅读(Daha Fazla Okumak)

- [GrowthBook：如何对 AI 进行 A/B 测试](https://blog.growthbook.io/how-to-a-b-test-ai-a-practical-guide/)
- [Statsig：超越提示词，以数据驱动 LLM 优化](https://www.statsig.com/blog/llm-optimization-online-experimentation)
- [Statsig 与 GrowthBook 对比](https://www.statsig.com/perspectives/ab-testing-feature-flags-comparison-tools)
- [Deng 等：CUPED](https://www.exp-platform.com/Documents/2013-02-CUPED-ImprovingSensitivityOfControlledExperiments.pdf)
- [Howard：置信序列](https://arxiv.org/abs/1810.08240)
