# Model卡、系统卡与数据集卡(Model, Sistem ve Veri Satısı Kartları)

> Üç çeşit dosya biçimi oluşturur AI 透明性体系. Model Kartlar, Mitchell vb. (2019) modelin besin etiketlerine eşittir, eğitim verileri, bölük ölçümsel analizleri, etik değerleri ve dikkatleri içerir;Hugging Face Model Kartları'nın sadece %0,3'ü etik değerleri kaydeder. Oreouno vb.,2023) DATA BOKU KARTAŞI, Şubat vb.,2018, CACM) ödünç elektronik bileşen kuralları, içerir akım, yapılandırma, toplama, işareti, işaretleme, dağıtım ve bakım bilgileri.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, model-card + datasheet + system-card generator)
**Prerequisites:** 阶段 18 · 18（安全框架（safety frameworks））、阶段 18 · 24（监管（regulatory））
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- Açıklama Mitchell 等人 2019 yılının orijinal model kartı, ve Gebru 等人 2018 yılının veri kümesi açıklaması.
- Açıklama: Verim kartı'nın uzak görüşleri, orta görüşleri ve küçük görüşleri
- Açıklama Sistem Karası ve Sonundan Sonuna Kadar Kapsamlılık
- 陈述三项 20242025 yılın gelişimi: Otomatik üretim, doğrulanma kanıtları ve sürdürülebilirlik raporu

## 问题(Problem)

监管框架 (Negv.24) ve laboratuvar güvenlik politikası (Negv.18) her iki dosya formülünü de içerir. Dosya biçimi, model model kartından, gelişme ile veri kümesi dosyalarına, yeniden gelişme ile sistem sistemlerinin kartlarına kadar değişir.

## 核心概念(Köncept)

### Model Kartlar, Mitchell 等,2019)

Aşağıdaki bölümler dahil:
- Model detayı:
- 预期用途。
- 因素, yani değerlendirme ile ilgili insan özellikleri veya çevresel faktörler
- İndek:
- 评估数据――
- 訓練資料──
- 定量分析, ilgili faktörler için ayrımcılık
- 伦理考量。
- Dikkatler ve öneriler:

采用问题:Oreamuno 等人, 2023 yılında Hugging Face 模型卡'nın denetim bulguları, sadece %0,3'ü etik değerleri kaydetti.

### 数据集说明书(Data Bellekleri için Verita Bellekleri,Gebru etc,2018)

Aşağıdaki bölümleri içeren elektronik öğeler düzenleme çizelgesini kullanıyor:
- Bu bilgi toplanmasının nedeni nedir?
- 组成,即其中包含什么──
- 收集流程,即如何汇集数据──
- 标注,如适用──
- Kullanım, önlenmiş kullanım, yasak kullanım ve riskler dahil olmak üzere.
- - Evet.
- - Evet.

Rapor 2021 yılında CACM'de yayınlandı.

### 数据卡(Data Card,Pushkarna vb,Google,2022)

Modülerleştirilmiş ayrıntılı katmanları kullanıyor ve üç gözlem katmanına sahiptir:
- **远观层（Telescopic）。**面向非专家的高层概述──
- **中观层（Periscopic）。**面向机器学习实践者中层总览──
- **微观层（Microscopic）。**面向审计员详细特征级文档──

Onun sınırları nesne çerçevesinin anlamı: farklı okuyucular aynı dosyadan farklı bilgiler elde etmektedir.

### Sistem Kartları

范围是端到端 AI 系统,包括模型、安全工具和部署上下文──通常包含:
- Güvenlik kapasitesi.
- 提示词注入防护──
- Görevi dışı tarla kontrolü
- İnsan değerleri ile ilgili açıklamalar.
- 事件响应──

相关工作包括 Sidhpurwala 2024 年及 Meta 的系统级透明度研究──信任蓝图(arXiv:2509.20394) 将系统卡形式化,作为模型卡在部署层的补充──

### 20242025 yılın gelişimi(2024-2025 Gelişmeler)

- **CardGen（Liu 等，2024）。**LLM otomatik üretim modeli kartı ile; Mitchell 2019'un standartlaşım bölümünde, raporların objektifliği birçok yapay yazılı karttan daha yüksektir.
- **下载量相关性（Download Correlation，Liang 等，2024）。**详尽模型卡与HF下载率最高提高29% 相关,说明采用压力如今也来自市场,不仅来自合规――
- **Laminator（Duddu 等，2024）。**通过硬件可信执行环境 (TEE) veya密码学签名提供可验证证,模型卡的声明的证据,而不仅仅是声明本身的证据,使模型卡能够携带声明的证据而不是声明本身的证据,使模型卡能够携带声明的证据而不是声明本身的证据而使.
- **可持续性（Sustainability，Jouneaux 等，2025 年 7 月）。**碳、水和计算能量耗足迹字段, ve ilgili ISO 標準ler ortaya çıktı.
- **监管卡片（Regulatory Cards）。**欧盟人工智能法案(第 24 课) GPAI 实践守则的透明度章节要求将模型卡作为合规交付物物──

### 第18 阶段中的位置 (((Bu Fase 18) ' de Uygun Durum

Bölüm 2425  Ders tartışması gözetim ve CVE 层, 26 课讨论文档层. 第27 课讨论训练数据管理,这是数据集说明书的上游. 第28 课讨论研究生态,卡片所引用的评估由此生态产出.

```figure
an-card-scopes
```

## 动手使用(Yap)

`code/main.py`Oyuncuların dağıtımında en az model kartı oluşturmak için, veri kümesi açıklamaları ve sistem kartları oluşturmak için, her dosya klasik bölüm yapısını takip eder.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-card-audit.md` Verilmiş model kartı, veri kümesi açıklaması veya sistem kartı, bu bölümlerin kapsamını kontrol eder, sayı değerinin grup olup olmadığını ve doğrulanabilir kanıtların olup olmadığını gösterir.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ Yapılan kartları kontrol ederek, içeriği zayıf olduğunu belirtir, sadece içeriğin bir kısmını yerleştirebilir ve bunları nasıl doldurabileceğimizi açıklar.

2. Modelle: İki nüfus grubunun kapsamını artırmak için

3. 阅读Oreamuno 等人, 2023 yılındaki 0.3% 采用率 araştırması için, etik değerlendirme bölümünün 采用率ını artırmak için model kartı kurallarına yapısal bir değişiklik önerdi.

4. Laminator(Duddu等,2024) TEE kullanılarak 可验证证明提供──设计一个携带评估结果密码学证明的模型卡字段,并说明验证者的角色──

5. Geçmişte bir proje veya hipoteş deploymesi için sistem kartı yazın, sistem kartı olarak dikkat edin, model kartı değil.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 模型卡（Model Card） | “Mitchell 卡片” | Mitchell 等人 2019 年提出的机器学习模型标准文档 |
| 数据集说明书（Datasheet） | “Gebru 说明书” | Gebru 等人 2018 年提出的数据集标准文档 |
| 数据卡（Data Card） | “Pushkarna 卡片” | Google 2022 年提出的模块化分层数据文档 |
| 系统卡（System Card） | “部署卡片” | 包含安全工具栈的端到端 AI 系统文档 |
| 边界对象（Boundary Object） | “不同读者，同一文档” | 数据卡的框架：同一文档服务多种受众 |
| 可验证证明（Verifiable Attestation） | “Laminator 证明” | 附在文档声明上的密码学或 TEE 证明 |
| 可持续性字段（Sustainability Field） | “碳／水足迹” | 2025 年开始出现的环境核算字段 |

## 延伸阅读(Daha Fazla Okumak)

- [Mitchell 等 —《用于模型报告的模型卡》（arXiv:1810.03993，FAT* 2019）](https://arxiv.org/abs/1810.03993) 经典模型卡
- [Gebru 等 —《数据集说明书》（CACM 2021，arXiv:1803.09010）](https://arxiv.org/abs/1803.09010)  數據集说明文
- [Pushkarna 等 — 数据卡（Google，2022）](https://arxiv.org/abs/2204.01075) 分层数据文档
- [Sidhpurwala 等 —《信任蓝图》（arXiv:2509.20394）](https://arxiv.org/abs/2509.20394) 系统卡的形式化
