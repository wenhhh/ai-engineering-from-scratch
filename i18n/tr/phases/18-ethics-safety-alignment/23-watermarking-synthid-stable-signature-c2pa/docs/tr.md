# 水印(Su işaretleme) SynthID、Stable Signature、C2PA

> Üç çeşit teknoloji 2026 yılında AI ürettiği içeriğin kaynağı takip sistemini oluşturur. SYNTID(Google DeepMind) Ağustos 2023'te görüntü su basımı başlattı, 2024 Mayıs'ta metin ve video basımına genişledi. Gemini + Veo), 2024 Ekim'de Responsible GenAI Toolkit'ten kaynaklı metin basımı açıldı ve 2025 Kasım'da Gemini 3 Pro'nun geniş çaplı bir çok medya denetleyicisi başlatıldı. Metin su basımı aynı zamanda basımsal olarak zorlaştırıldı. Metin ve video basımı, basımsal olarak bir sözcük imajı olasılığını ayarladı. Resim ve video basımsalı, basımsal kesim, kesim ve                                                                                                                                                                          

**Type:** Build
**Languages:** Python, TypeScript (stdlib, token-watermark embed + detect)
**Prerequisites:** 阶段 10 · 04（采样（sampling））、阶段 01 · 09（信息论（information theory））
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- Konu: Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sıcaklık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık, Sılık.
- Tahmin et ki, 2024 yılında da bu saldırıyı ortadan kaldıracak.
- C2PA'nın etkisini ve neden su temelli birleştirildiğini açıklayın.
- Konu: Sinyal Dependence Model, Değişiklik Zamanında Rusluk ve Sinyal Değişiklikler

## 问题(Problem)

20232024 yıl, derin sahtelik (deepfakes) ve AI ile üretilen içerik büyük çapta siyasete ve tüketim sahnesine girdi. Su baskı teknolojik kaynak sinyali olarak önerildi: üretimde işaretlenen içerik, sonra tekrar denetlenir. 2025 yılının kanıtı, su baskı koşulsuz bir özellikte olmadığını gösterir, ancak C2PA'nın eski verilerinin birleştirilmesi ile kullanılabilir kaynakların geriye doğru izlenme temelini sağlayabilir.

## 核心概念(Köncept)

### 文本水印(Message Watermarking,SynthID-text 风格)

Kirchenbauer ve diğerleri 2023 yılında Google tarafından üretilen bir mekanizma önerdi:

1. Her çözümü aşamada, önceki K 个词元 için harç yapılır, sözcük gösterisi sahte olarak 绿色和红色集合 olarak bölünür.
2. Ek olarak, örneği yeşil toplamlara doğru eğitiyor.
3. 生成文本中的绿色词元数量会随机情况下预期较高的.

检测时,重新对每前进行哈希,统计生成文本中的绿色词元,并计算 z 分数(Z-Score) ・・・有水印文本的 z 分数 >0,人类文本则 ~0。

Özellikleri şunları içerir:
- 读者难以察觉,因为 δ 足够小,质量损失很轻微──
- 掌握词表划分函数即可检测──
- 无法抵抗改写:重写文本会破坏信号──

SynthID-text 于 2024 年 10 月通过 Google'ın Responsible GenAI Toolkit 开源──

### Kalıcı İmza(图像)(Kalıcı İmza  Resim)

Fernandez ve diğerlerinin ICCV 2023 makalesi, potansiyel yayılma çözücüyi küçültmekle, her bir görüntü üretilen görüntüyi potansiyel görünümlerde sabit bir ikili sistemle yerleştirerek, kontrol sırasında, potansiyel görünümlerden sinir çözücü kullanarak çözücüyi kullanır.

2024 yılının Mayıs ayında yapılan Stable Signature 并不稳定(arXiv:2405.07145) açıklamasında, mikro düzenleme kodlayıcılarının görüntü kalitesini korumakla birlikte su izi taşıyabileceğini belirtti.

### SynthID 统一检测器(2025年 11 月)

Gemini 3 Pro'nun başlatıldığı bir çok medya denetleyicisiyle birlikte, bir API ile metin, resim, ses ve video içindeki SynthID sigralları okuyarak Google'ın kaynak takip aracılarını birleştirdi.

### C2PA

İçerik kaynağı ile gerçeklik birliği (Coalition for Content Provenance and Authenticity) tarafından kullanılan şifrelerden oluşan imzalar oluşturuldu.

Bu da bir su kaynağı.
- Bilgiyi çıkarmak kolay değildir.
- Bilgi içeriği zengin, tam kaynak zincirini içerebilir; su işlemi de özelliği taşır.
- C2PA platform kullanımı üzerine kuruluyor;

Google'da arama yaparak, reklamlar ve görüntüler hakkında 中同时集成两者──

### 局限(Sınırlamalar)

- **依赖特定模型（Model-Specific）。**SynthID'in oluşturduğu içerik bu şekilde izlenmeyecek, bu nedenle    sinyal  içerik gerçekliğinin kanıtı değildir.
- **改写（Paraphrase）。**文本水印 cannot be in giữ语义的改写后保留──
- **变换攻击（Transformation Attacks）。**ArXiv:2508.20228(2025) dil anlamını korumak için saldırı gösterdi, metni ve birçok görüntüyi bozabilmektedir.
- **微调移除（Fine-Tune Removal）。**Stable Signature'a göre, oluşturulan küçük modular, Stable Signature'e göre sabit değil.

### 欧盟人工智能法案第 50 条(EU AI Yasası Madde 50)

AI 生成内容标记的透明度守则(Transparency Code) 12 Temmuz 2025'te yayımlanan ilk raporu, 2026 Mart ayında yayımlanan ikinci raporu;[欧盟委员会状态页面](https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content)2026 yılı Haziran ayının kararlılığı için hazırlanmıştır. 2026 yılı Haziran ayına kadar, bu kural hâlâ bir taslak olarak kalıyor. Zamanlama değişebilir.

### 第18 阶段中的位置 (((Bu Fase 18) ' de Uygun Durum

Bölüm 22 23  Ders tartışması model, özel veriler ve kaynak sinyalleri dahil olmak üzere ne çıkarır.

```figure
an-watermark-greenlist
```

## 动手使用(Yap)

`code/main.py`构建一个玩具文本水印──词元是整数 0.N-1;带水印的采样偏向哈希定义的绿色集合──检测器计算绿色词元的 z 分数── 1000 词元生成文本上的检查情况,查看改写如何破坏信号,并测量人类文本上的误报率──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-provenance-audit.md` Dedikleri geriye dönülebilir kaynaklı içerik dağıtımına göre, bu sistem, su imzasını denetleme mekanizmasını ve her iki türün de karşıtı özelliklerini ve kapsamını kontrol eder.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊ rapor 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带水印 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带 带       带            带

2. 实现一个改写攻击,将30%的词元替换为同义词,然后重新测量 z 分数──

3. 阅读 Kirchenbauer 等人 2023 yılının dergisinin 6. bölümünde "Rub棒性内容" hakkında.

4. 设计一个采用SynthID-text + C2PA 元数据的部署――描述消费者看到的来源链,并分别指出每个组件的失效模式――

5. 2024 Stable Signature'nin sonuçları belirtiyor ki, mikro düzenleme, görüntülerin silinmesini ve saldırıyı sınırlayan bir kontrol önleminin tasarlanmasını sağlıyor. Örneğin, mikro düzenleme kontrol noktasının imzalanmasını talep ediyor.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| SynthID | “Google 的水印” | 跨模态来源信号，覆盖文本、图像、音频和视频 |
| 词元水印（Token Watermark） | “Kirchenbauer 式” | 通过有偏采样嵌入的文本水印，可用绿色词元 z 分数检测 |
| Stable Signature | “图像水印” | 通过微调解码器嵌入的水印，发表于 ICCV 2023 |
| C2PA | “元数据标准” | 采用密码学签名、能够显露篡改的来源元数据 |
| 改写鲁棒性（Paraphrase Robustness） | “换种说法会不会破坏它” | 文本水印的一项性质，目前仍有限 |
| 微调移除（Fine-Tune Removal） | “对抗性去水印” | 通过微调解码器移除图像水印的攻击 |
| 跨模态检测器（Cross-Modal Detector） | “统一 SynthID” | 2025 年 11 月推出的跨模态统一 API |

## 延伸阅读(Daha Fazla Okumak)

- [Kirchenbauer 等 —《大语言模型的水印》（ICML 2023，arXiv:2301.10226）](https://arxiv.org/abs/2301.10226) 词元水印机
- [Fernandez 等 — Stable Signature（ICCV 2023，arXiv:2303.15435）](https://arxiv.org/abs/2303.15435) 图像水印论文
- [《Stable Signature 并不稳定》（arXiv:2405.07145）](https://arxiv.org/abs/2405.07145) 移除攻击
- [Google DeepMind — SynthID](https://deepmind.google/models/synthid/) 跨模态水印
- [C2PA 2.2 说明文档（2025）](https://c2pa.org/specifications/specifications/2.2/explainer/Explainer.html) 元数据标准
