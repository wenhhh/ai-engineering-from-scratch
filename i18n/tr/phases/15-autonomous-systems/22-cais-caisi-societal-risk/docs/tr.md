# CAIS、CAISI 与社会规模风险(CAIS, CAISI ve Toplum Ölçüsündeki Risk)

> AI Güvenlik Merkezi, CAIS; San Francisco'da, 2022 yılında Hendrycks ve Zhang tarafından kurulmuştur) dört tür risk çerçevesini yayınladı: kötü niyet kullanımı, AI ırkınlık, organizasyon riskleri, AI kontrolsüzlüğü; ayrıca 2023 Mayıs ayında yok olma riskine dair bir açıklama yayınladı, yüzlerce profesör ve işletme lideri tarafından imzalanmıştır. CAIS 2026 yılındaki ürünler arasında: Önceden model değerlendirilen AI Dashboard, Uzaktan Çalışma Endeksi, Skala AI ile işbirliği için kullanılmıştır.  Süper Akıllı Strateji Kağıdı  Süper zeka Strateji Kağıdı)  AI Sınırları 通讯.

**Type:** Learn
**Languages:** Python（标准库，四类风险清单与缓解措施匹配器）, TypeScript
**Prerequisites:** 阶段 15 · 19（负责任扩展政策，RSP），阶段 15 · 20（准备度框架与前沿安全框架，PF + FSF）
**Time:** 约 45 分钟

## 问题(Problem)

Bölüm 19/20'de laboratuvar içindeki genişleme politikası, Bölüm 21'de bağımsız kapasite değerlendirmesi tartışılmıştır. Bu ders üçüncü bakış açısına yöneltilmiştir: Vatandaşlık Toplumu ve hükümet kurumları, felaketli AI riskleri ile ilgili halka açık tartışmaların nasıl etkilendiğini ve denetleme temel gerekliliklerini oluşturmaktadır.

İki farklı kurum var. CAIS, AI risk for think framework,并协调 public declaration. CAISI, NIST'in içindeki ABD hükümet merkezi, laboratuvarla gönüllü anlaşmalar imzalamak ve gizli olmayan yetenek değerlendirmeleri yapmakla sorumludur.

 Pratik içeriği: CAIS'in dört sınıf risk çerçevesinde, en geniş toplumsal ölçek risk sınıfı kuralları vardır. Güvenlik kültürü ve örgüt riskleri, bu sınıflardan biridir ve uygulayıcıların en doğrudan kontrol edebileceği bir sınıftır. SB-53 ((Kaliforniya Eyaleti) Eğer yasa imzalandısa, ABD'nin ilk eyalet derecesindeki felaket risk hukuku olacaktır. Bu yasanın çerçevesinin dikkat çekilmesi gerekir, çünkü ABD'nin teknoloji politikası tarihinde, eyalet derecesindeki denetmenler genellikle federal eylemlerden önce gelirler.

## 概念(Konsep)

### CAIS:AI 安全中心 (İAI Güvenliği Merkezi)

- 成立时间:2022年, Dan Hendrycks 和 Oliver Zhang tarafından旧金山'da kuruldu.
- 法律地位:501(c) 3) 非营利组织──
- 2023 yılının başlaması: Yok olma riskine ilişkin açıklama, yüzlerce araştırmacı ve CEO 联署。 açıklama: AI'nin yok olma riskini azaltmak, büyük salgın hastalıklar, nükleer savaşlar ve diğer toplumsal riskler gibi küresel bir öncelik haline gelmelidir.
- 2026 yılının sonucunda: AI Dashboard'ı önde gelen model değerlendirmesi için kullanılır DATAREMOT LABOR INDEX (İL) 合作) 超级智能战略论文(Superintelligence Strategy Paper) 、AI Frontiers 通讯。

### Dört risk çerçevesini)

CAIS  framework将灾难性 AI 风险 dört üst katmanlı kategoriye ayrılmıştır:

1. **恶意使用（Malicious use）**Kötü niyetli kişiler, AI'yi kullanarak zararlar getirirler.
2. **AI 竞赛（AI races）**Laboratuvarlar, işletmeler veya ülkeler arasındaki rekabet basıncı, güvenlik sınırlarını aşan bir dağıtım teşvik etmektedir.
3. **组织风险（Organizational risks）**Laboratuvar içindeki operasyon sorunları (security culture failure, audit insufficiency, security resources inject insufficient) güvenli olmayan bir yerleşimlere yol açmaktadır.
4. **失控 AI（Rogue AIs）**: Yeterince yetkin bir AI  İnsan refahı ile çatışma amaçlarını takip etmek.

Bu tek sınıflandırma yasası değil, ama en çok sınıflandırma yasasından bahseder. Bu sınıflar birbirini etkilemez: Bir yarışta hız uğruna denetim kuruluşunun, kontrolsüz bir AI geliştirmesinin, tüm dört riskin içine girmesi.

### 组织风险体现在哪些方面(Organizational risk nerede yaşar)

Dört sınıf riskten, örgüt riskleri, uygulayıcıların harekete geçmesi en kolayıdır. Laboratuvarın güvenlik kültürü, denetimlerin ciddiyet derecesi, savunma seviyeleri ve bilgi güvenliği, modellerin çevrimiçi hale gelmesiyle ilgili olarak, 10.18 sınıfındaki kontrol önlemleri gerçekten gerçekleşti mi, yoksa sadece kimsenin onaylamadığı bir liste projesi mi haline geldi mi?

组织风险的具体干预手段:

- **安全文化（Safety culture）**CAIS'in araştırması, diğer risk müdahale önlemlerinin uygulanmasını etkili bir şekilde tahmin edebilecek bir gösterge buldu.
- **严格审计（Rigorous audits）**Bu nedenle, bu süreçte, sadece bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir sürece, bir sürececececece, bir sürecececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece
- **多层防御（Multi-layered defenses）**Bu aşamada 15'ün geçişiyle ilgili bir konu var.
- **信息安全（Information security）**Model:Devayın Kaynağı, Veri Kaynağı, Teknoloji Kaynağı Kontrolü.

### CAISI:AI 标准与创新中心 (İAI Standartları ve Yenilikler Merkezi)

- NIST'e aittir.
- Önceki laboratuvarla gönüllü anlaşma projesi yürütmek için.
- Gizli olmayan yetenek değerlendirmeleri yayınlamak, ağ güvenliği, biyolojik ve kimyasal silah riskleri üzerinde odaklanmak.
- CAIS farklı kurumdur; kısaltması kolay karışık; kontrol edebilirsiniz.

METR ile laboratuvarın özel olarak yürütülen işbirliği değerlendirmesine göre, CAISI'nin rolü, açık ve hükümetle ilgili bir etkiyi oynamakta.

### Kaliforniya SB-53

Bu California Eyalet Senatosu Yasası (Yönüm 2025) ön kenar modelinde felaket riskleri için tasarlanmıştır.

- 触发州级义务的具体能力值──
- AI laboratuvarı çalışanlarının habercileri koruma­
- 灾难性失败的事件报告要求──

Eğer imza bir yasa olursa, bu ABD'nin ilk eyalet düzeyde felaket risk yasası olacaktır. İmza edilmesinden bağımsız olarak, yasa çerçevesinin diğer eyalet mevzuat kurumları tarafından bu sorunu ele alma şeklini etkileyecektir.

### Sosyal ölçek risk tek katlı bir sorun değil)

阶段 15 的贯穿主题,即纵深防御,也适用于社会层面――; hiçbir tek organizasyon、法规或框架不能消除灾难性风险――;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;

- 实验室发布扩展政策 (Büyük bilimsel araştırma ve araştırma)
- Dışişleri Bakanlığı tarafından değerlendirilmiş ve değerlendirilmiş ürünler
- 公民社会跟踪并公开信息(CAIS)。
- Hükümet gönüllü projeler gerçekleştirmek ve bir temel kurulma yönetimi oluşturmak için (CAISI、SB-53)
- Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler: Ürünler:::: Ürünler:::::::::

Bu aşamada son olarak bu konular bir araya getirilir: Önceki her ders, bir savunma sisteminin bir katmanına, sistemin tamamlı olup olmadığı, herhangi bir katmanın daha güçlü olup olmadığını daha önemlidir.

```figure
a5-four-risks
```

## 动手使用(Yap)

`code/main.py` Küçük bir riskli listeleme aracı gerçekleştirmek.  Önemli bir projeyi başlatmak için, dört tip riskli listelemeye göre işaretlenir ve hafifleme önlemleri başlatır.  İnsanların yargılarını değiştirmeyen bir anlayış çerçevesinin yardımcı aracıdır.

## 交付成果(Gemiş Yap)

`outputs/skill-societal-risk-review.md`审查部署'ın sosyal ölçek riskleri ele alma durumu: dört risk sınıfından hangileri içerir, hangi hafifleme önlemleri mevcuttur ve örgüt risk açığa çıkma durumu;

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ Üç farklı büyüklükteki bir yapım devreyi girmek; dört tip risk etiketi beklenmiş durumlara uygun olduğunu belirlemek; bir araç daha az veya daha fazla risk örneği bulunmak.

2. CAIS'in dört sınıf risk makalesini okuyun.

3. California eyaletinin SB-53'nin mevcut tasarıma göre, felaket riskine karşı mücadeleyi güçlendiren bir kararnı ve bir kararnı da zayıflatmış bir kararnı bulup, bunun nedenlerini açıklayın.

4. 选择一个你了解的生产 AI 部署 (自产或已公开的)  Organizations风险的各种干预手段评分:安全文化;审计严格程度;多层防防信息安全;  Hangi yönü en zayıf?

5. 2028 yılı 4 sınıf risk çerçevesini, bir yılın kapasitesinin gelişmesini ve bir yılın devreye girme deneyimini ortaya çıkarmak.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| CAIS | “AI 安全中心（Center for AI Safety）” | 非营利组织；四类风险框架；2023 年灭绝风险声明 |
| CAISI | “美国政府 AI 安全” | NIST 中心；自愿协议；非涉密评估 |
| 四类风险框架（Four-risk framework） | “CAIS 的分类法” | 恶意使用、AI 竞赛、组织风险、失控 AI |
| 恶意使用（Malicious use） | “恶意行为者使用 AI” | 生物武器、虚假信息、网络攻击 |
| AI 竞赛（AI races） | “竞争压力” | 实验室、企业或国家推动部署越过安全界限 |
| 组织风险（Organizational risk） | “实验室内部失灵” | 安全文化、审计、防御、信息安全 |
| 失控 AI（Rogue AI） | “失准智能体” | 有能力的 AI 追求与人类福祉冲突的目标 |
| 加利福尼亚州 SB-53（California SB-53） | “州级监管” | 2025–2026 年法案；如果签署，将成为美国首部州级灾难性风险法规 |

## 延伸阅读(Daha Fazla Okumak)

- [AI 安全中心（Center for AI Safety）](https://safe.ai/) 四类风险框架的发布机构──
- [CAIS — 可能导致灾难的 AI 风险（AI Risks that Could Lead to Catastrophe）](https://safe.ai/ai-risk) 四类风险论文──
- [CAIS — 2023 年 5 月灭绝风险声明（statement on extinction risk）](https://safe.ai/statement-on-ai-risk) 简短的联合声明──
- [NIST CAISI](https://www.nist.gov/caisi)                                                                                                                                                                                                                                                              
- [Anthropic — 测量实际中的智能体自主性（Measuring agent autonomy in practice）](https://www.anthropic.com/research/measuring-agent-autonomy) Laboratuvar seviyesindeki taahhütleri sosyal ölçek risk çerçevesine bağlamak.
