# Data Source & Training Data Administration (Bilgi Kaynağı ve Eğitim-Bilgi Yönetimi)

> Avrupa Birliği'nin  Yapay Zekilik Yasası  GPAI'nin 2025 Ağustos'tan önce makine okuyabilirlikten çıkma standartlarını takip etmesini talep ediyor. Bu istek, Avrupa Birliği'nin  Telif Hakları Yönetmeliği'nin  Metin ve Verita Çöpleme  TMD) isteklerini gerçekleştirmek için uygulanmaktadır. AB California 2013'te 2024 yılında imzalanmış, üretilen AI geliştiricilerinin açık eğitim verileri 12 zorunlu bölümden oluşan bir veri kitlesine ilişkin bir özet.

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, 12-field California AB 2013 scaffolding generator)
**Prerequisites:** 阶段 18 · 24（监管（regulatory））、阶段 18 · 26（文档卡片（cards））
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- Açıklama Kaliforniya AB 2013 için üretilen AI  eğitimi veri şeffaflığı düzenlemesinin 12 个字段──
- DPA'nın, İrlanda DPC'yi, İngiltere ICO'sunu, Hamburg'u ve Köln'i de dahil olmak üzere yasal çıkarlara dayalı LLM eğitiminin yürütülmesi için 2025 yılındaki pozisyonunu açıklayın.
- Açıklama Geri Dönüştürülemez Sorun: Neden GDPR'yi kaldırma hakkı eğitimli sinir ağlarında pratik bir çözüm uygulaması yok.
- 陈述 DATA SOURCE Initiative 危机中同意 的发现──

## 问题(Problem)

訓練データ管理は各モデル卡 (第26 課) ve her bir denetim yükümlülüğünün (第24 課) üst üssü.2024 〜 2025 yılları, denetim çerçevesinin, üç ilke üzerinde bir anlaşma oluşturulması için, aşamalı olarak, altyapıdan çıkmak, her bir veri kümesi açıklaması ve açık kullanımlı verilere yasal çıkarlara dayalı uygun bir alan sunmak.

## 核心概念(Köncept)

### Kaliforniya AB 2013

Bu yasa 2024 yılında imzalanmıştır. 2022 yılının 1 Ocak günü ve sonrasında yayınlanan sistemler için, 2026 yılının 1 Ocak günü ve sonrasında yayınlanan sistemler için, 3111 maddesinde, geliştiricilerin açık eğitimlere ihtiyaç duyduğu veri kümesinin yüksek düzeyde özetleri bulunmaktadır.
1. Verilerin kaynağı veya sahibi:
2. Açıklama: Veritalet, AI'nin öngörülen amaçların gerçekleşmesini nasıl destekleyeceğini
3. Verilerdeki veri noktalarının sayısı, büyük bir aralığı, hareketli veri kümesi tahmin değerini kullanabilir.
4. Açıklama: Etiketlenmiş veri kümesi açıklaması Etiketlenmemiş veri kümesi açıklaması genel özellikler
5. Veriler kitlesinde telif hakkı, ticari marka veya patent koruması altında bulunan veriler olup olmadığını veya tamamen kamu alanına ait olup olmadığını
6. Veri toplama satın almak veya izin almak için mi?
7. Bu bilgi, California State Civil Code'nin 1798.140 (v) maddesine göre kişisel bilgiler içerir mi?
8. Bu bilgi toplam tüketicilerden bilgi içerir mi?
9.  geliştiricinin yaptığı temizleme, işleme veya diğer değişiklikler ve beklenen amaçlar
10. Verilerin toplanması için yapılan süre; eğer halen devam ediyorsa, belirtmek gerekir.
11. Data集 geliştirme sürecinde ilk kez kullanılan tarih:
12. 系统是否使用或持续使用合成数据生成──

Gebruary  et al. 2018 tarihli veri kümesi açıklaması, 12. 项 合成数据是新增内容. 7. 项 个人信息会触发加利福尼亚州隐私权法(CPRA) 义务──该法第 3111(b) 条免除用于安全与完整性,航空器运行,以及仅供联邦国家安全使用的系统──

### 欧盟人工智能法案(第 24 课) TDM ile 退出(TDM Opt-Out)

欧盟版权指令'un metin ve veri çıkarma istisnaları, hakların seçilmesi dışında açık kullanılabilir içerik eğitimi kullanmasına izin verir.

### 2025 DPA on legitimate interest issues on trend (Kanun çıkarlar konusundaki trendler)

İrlanda DPC, 21 Mayıs 2025 tarihinde, EDPB'nin görüşünden sonra, Meta'yı önleme önlemleri alınması durumunda, AB/AB Ekonomik Bölgesi yetişkin kullanıcılarının ilk tarafı açık içeriği eğitimi planını kullanmak üzere kabul etti. Kolon Yüksek Bölge Mahkemesi, 21 Mayıs 2025 tarihinde Meta'ya yönelik yasağı başvurusunu reddetti. Geri çekme mekanizmasının yeterli olduğunu kabul etti.

趋同原则是: Geri çekme mekanizması sağlanarak yasal çıkarlar (Legitimate Interest) ilk tarafın açık kullanılabilir içerik eğitimi için bir temel haline gelebilir, onay alınmadan.

### Barsı ANPD(2024 yıl 7 月)

Bu kurum, bilgi şeffaflığı eksikliği nedeniyle Meta'nın AB eğitimi için kullanılan kullanıcı verilerini işlemeyi durdurdu. Sonuç olarak AB DPA'yla farklıdır: ANPD şeffaflığı yasal çıkarlara dayandıracak.

### İnevincilik problemi)

Cookie ile birlikte, gerçek zamanlı 可逆的跟踪而设计的机械――训练数据不同: bir kez model ağırlığına girdiğinde, kesin olarak silinemez――从头重新训练是唯一完整补救方式,但成本难承受――

部分补救方式包括:
- **机器遗忘（Unlearning）。**Yakınlaştırma, MIA 测量 (MIA) ⇒
- **基于影响函数的定位（Influence Function-Based Localization）。**找出受影响最大权重的数据,再选择性更新──
- **微调抑制（Fine-Tune-Suppression）。**訓練模型, bu verilerin çıkışından kaynaklanmayı reddediyor.

⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒ ⇒ ⇒ ⇒ ⇒    ⇒ ⇒  ⇒ ⇒ ⇒   ⇒ ⇒ ⇒        ⇒    ⇒ ⇒      ⇒            ⇒                                                                                                                                                                                             

### 数据来源倡议 (Bilgi Kaynağı Girişimi)

Dataprovenance.org──Longpre、Mahari、Lee vb. 危机中同意((2024 yılının 7 月) AI 訓練データ公地 için büyük çaplı bir denetim yapıldı. Araştırma, yayıncıların robotların hızla artışını buldu.

### 第18 阶段中的位置 (((Bu Fase 18) ' de Uygun Durum

Bölüm 26  Ders tartışmak Modell Sınıfı Dokümanları, Bölüm 27  Ders tartışmak Data Cluster Sınıfı Yönetimi, ikisi de ortak olarak açıklık seviyesini tanımladı.

```figure
an-provenance-oneway
```

## 动手使用(Yap)

`code/main.py`Oyuncaklar için bir veri kümesi oluşturmak için, California AB 2013'in 12 bölüm özetli çerçevesine uygun olarak.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-provenance-check.md` Görevli eğitimler için kullanılan veri kümesi AB 2013'in 12 bölüm kapsamını kontrol eder, altyapı uyumluluğunu, DPA'nın durumunu ve geri dönüşü olmayan risk değerlendirmesini kontrol eder.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊ Oyuncaklar için bir veri kümesi oluşturmak 12 字段摘要,并指出哪些字段说明不足──

2. Avrupa Birliği'nin 版权指令 退出信号是机器可读的── bir standart biçim önerdi ve robot.txt 和 C2PANo AI Training 比較──

3. 阅读数据来源倡议的危机中同意(2024年7月) 描述限制增加最快的三个内容类别,并论证一种经济后果

4. 2025 yılında DPA  trend ile birlikte, yasal faydaların açık içerik eğitimi için kullanılacağını kabul eder.

5. 勾勒一个训练数据来源清单,使它与AB 2013 字段及各数据集经 C2PA 签名的来源链组合――指出一项技术障碍和一项法律障碍――

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| AB 2013 | “加利福尼亚州法律” | 生成式 AI 训练数据透明度要求，含 12 个强制字段 |
| TDM 例外（TDM Exception） | “文本与数据挖掘” | 欧盟《版权指令》中带退出机制的训练数据例外 |
| 合法利益（Legitimate Interest） | “欧盟法律依据” | GDPR 第 6 条规定的依据，可能支持公开内容训练 |
| 退出信号（Opt-Out Signal） | “机器可读的禁止训练” | robots.txt、C2PA“No AI Training”、TDM.Reservation |
| 不可逆性（Irreversibility） | “无法撤销训练” | 模型权重中的数据无法被精确移除 |
| 机器遗忘（Unlearning） | “近似移除” | 训练后的干预，减少模型对特定数据的依赖 |
| 《危机中的同意》（Consent in Crisis） | “DPI 审计” | 2024 年 7 月发现 robots.txt 限制正加速增加的研究 |

## 延伸阅读(Daha Fazla Okumak)

- [加利福尼亚州 AB 2013](https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202320240AB2013) 生成式 AI 訓練数据透明度法律
- [欧盟《人工智能法案》与《GPAI 实践守则》（第 24 课）](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai) 版权章节
- [Longpre、Mahari、Lee 等 —《危机中的同意》（dataprovenance.org，2024 年 7 月）](https://www.dataprovenance.org/consent-in-crisis-paper) DPI 审计
- [IAPP — 欧盟《数字综合方案》的 GDPR 修订（2025）](https://iapp.org/news/a/eu-digital-omnibus-amendments-to-gdpr-to-facilitate-ai-training-miss-the-mark) 监管背景
