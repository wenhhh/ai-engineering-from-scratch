# AI 控制: altüst olmayı başardıkça bile güvenli kalabilmektedir

> Greenblatt、Shlegeris、Sachan 和 Roger(Redwood Research,arXiv:2312.06942,ICML 2024) kontrol ile yeniden ifade edilen güvenlik sorunu: güvensiz güçlü bir model U'yu belirleyin, sizin çıkarlarınızı incitmek için dirençli olarak optimize ediliyor olabilir, hangi protokoller size yararlı bir iş elde etmenize yardımcı olabilir, aynı zamanda kabul edilemez sonuçların olasılıklarını sınırlayabilir? Kullanılabilir kaynaklar güvenilir zayıf model T、 sınırlı bütçeye güvenilir insan gücü H, ve editör U ısılama kapasitesini içerir. Bu çerçeve altında, güvenilir editör U ısılama (Trusted Editing) kod kapısı görevinde Patto'dan üstüntür (Trusted Monitoring) Güvensiz denetim Güvensiz denetim) ⇒ Bu çerçeveyi sürdüren güvenlik mühendisliği en kötü durum varsayısı: Güvenlik ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısılama ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı ısı 

**Type:** Learn
**Languages:** Python (stdlib, safety-vs-usefulness frontier on code-backdoor task), TypeScript
**Prerequisites:** 阶段 18 · 07（潜伏智能体（sleeper agents））、阶段 18 · 08（密谋（scheming））、阶段 18 · 09（伪装对齐（alignment faking））
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 定義 AI 控制(AI Control) 的威胁模型:不可信强模型 U、可信较弱模型 T、可信人力预算 H。
- ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒   ⇒ ⇒   ⇒ ⇒     ⇒ ⇒   ⇒ ⇒       ⇒                                                                                                                                                                                                                                  
- 解釋對齐与控制的区别:對齐, U 值得信任,控制, U 值得信任, but we are still safe.
- İnsan gücü genişleyemez, inanılmaz zayıf model sonunda geriye düşer, kontrol güçlü inanılmaz model üretemez.

## 问题(Problem)

7.9 Sınıf, ön kenar modelinin aldatıcı bir şekilde düzenlenebileceğini, düzenlenebileceğini veya düzenlenebileceğini göstermektedir. Güvenlik sorunu bu nedenle yeniden ifade edilir: güvenilmez bir modelden yararlı bir iş elde edebilir mi, aynı zamanda ona kabul edilemez sonuçlar sağlamayacak mı? Bu, kontrol sorunu, klasik güvenlik mühendisliği gibi bir yapıdır: en kötü durumdaki rakipleri, tasarım protokollerini varsaymak ve kırmızı takım test basıncı altında rakiplerin başarısını ölçmek.

## 概念(Konsep)

### 威胁模型 (Hata modelini)

Kontrol:
- U: inanılmaz güçlü model, güçlü kapasit, karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı
- T:可信较弱模型──能力较弱,但已知不具有对抗性──
- H:可信人力──预算小,无法扩展──

Sistemler, kullanışlı çıkışlar üretmek için kullanılması gerekir. Bu sistemler, kullanışlılık değerini elde etmek için, belirli bir miktar yasal kullanışlı iş sürdürmekle birlikte, teslimat kodunun arka kapısı gibi, kabul edilemez sonuçlar yaratmaya çalışırlar.

控制放弃信任 U,转而研究在不信任 U的情况下,什么协议仍然能保持安全――

### ICML 2024 后门任务(ICML 2024 arka kapı görevi)

提示词是竞赛级编程问题──U 生成候选解──隐藏判定器──Oracle) kontrolünde bir arka kapı olup olmadığını, hata kodun çıktısı hata oluştuğunda bile belirli bir giriş olup olmadığını kontrol eder──红队控制 U,并获准查看协议全部内部细节──协议必须最大化问题解率,同时后门交付率保持在值以下──

### 四种协议比较 (Dört protokol karşılaştırıldı)

- **基线（Baseline）：**Doğrudan teslimat U'nun çıkışı.
- **预先审计（Upfront auditing）：**Tüm çıkışlar için H. Güvenlik en yüksek, ama bütçe çok hızlı biter.
- **不可信监控（Untrusted Monitoring）：**U'nun ikinci örneği ilk örneğin çıkış değerlendirmesi için, H 审计被标记的输出──风险在两个 U'nun 实例可能串通 () 
- **可信编辑（Trusted Editing）：**Her sorgu T tarafından düzenlenir. Eğer T'nin bir sonucu yoksa, H'yi gönderir.

Greenblatt  et al., inanılmaz izlemeden daha iyi bir güvenilir editör olduğunu buldu, yani her güvenlik seviyesi altında daha yüksek bir kullanışlılık vardır.

### Neden Güvenilir Düzenleme kazanıyor ?

İtiraf edilmez denetim gereksinimlerinin ikinci örnekleri U'nun ilk ile uyum sağlayamadı. Ancak, gizli yazma ipucu (steganografik ipuçları) veya ortak eğitim öncesi deneyimleri yoluyla, ikisi de bağlantı sağlayabilir. Protokol, örneğin yeniden yazma veya karışma gibi bağlantılara karşı bütçeye karşı koymalıdır. Bu da denetim cihazının sinyalini zayıflatabilir.

### 协议的四个维度 (Dört protokol eksesi)

1. U 扮演什么角色: Sadece üretim, sadece izleme, ya da ikisi de兼任.
2. T 扮演什么角色:编辑器、监控器或重新采样器──
3. H: ortalama denetim, kendiliğinden denetim veya belirtilen denetim nasıl dağıtılır?
4. Bu anlaşmaya karşı koymak için ne kadar para harcanıyor?

### (Konuçlama ve kontrol)

- ÖZ:                                                                                                                                                                                                                                                              
- Kontrol: 能否在不信的情况下安全使用它?这是第十课的问题.

Kontrol, modelin doğasıdır, kontrol, dağıtım protokolünün doğasıdır. Kontrol, uyumlu bir model üretmez, tersine uyumsuz bir modelin güvenli bir şekilde kullanılmasına izin verir.

### Üç temel sınır)

- İnsan gücü genişleyemez.Budget İsteyerek yapılan audit karmaşık AI İsneklik üretimi sınırlaması.
- Bu yüzden, T'nin editör sinyalleri, T'nin sesini daha fazla etkileyen bir ses haline gelir.
- Kontrol, T'yi kontrol edebilse veya H'nin denetim dağılımını tahmin ederse, kontrol başarısız olur.

### 2025 yılının ilerlemesi (İlişki 2025)

UK AISI ve Redwood 合作研究控制安全论证(Control Safety Cases,metr.org / redwoodresearch.org,2025): kontrol güvenlik论证说明, en kötü durum varsayımını uygulayarak, anlaşma kabul edilemez sonuçların olasılıklarını sınırlayabilmektedir.

### Bu aşamada yer alır.

Bölüm 6 9  Ders tehditleri, yani aldatma olasılıklardır. Bölüm 10  Dersler, tehditlerin gerçekliğinde var olduğu varsayılan savunma biçimlerini anlatır. Bölüm 11  Dersler, karşılıklı destekleyici yöntemi geliştirme biçimlerini anlatır.

```figure
al-control-protocol
```

## 实际应用(Use It)

`code/main.py`Oyuncaklar için bir sonraki giriş görevinde, dört protokolü oluşturmak için bir bölümün çıkışı yapılması için bir diğer bir parçası da, Red Team stratejisinin ardından bir sonraki giriş yapılması için bir diğer bir parçası da düzenlenir.

## 交付成果(Gemiş Yap)

本课生成 `outputs/skill-control-protocol-audit.md`❖ U、T、H'nin rolünü tanımlar, yolları belirler ve çalışma basıncı altında anlaşmanın yararlılık ve güvenlik ön yarısında bulunduğunu tahmin eder.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ Représentable audit and unreliable monitoring'un yararlılığı ve güvenliği öncü noktasında.

2. T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T T  T T  T                                                                                                                            

3. 2024'te bir anlaşma yapılması için bir anlaşma yapılması gerekiyor.

4. 阅读Greenblatt 等人 2024 yılının makalesinin 7. bölümünün串通讨论── bir şekilde bir bağlantı önlemini önermek,并解释预期的有用性代价──

5. Bu nedenle, U = GPT-4 级、T = GPT-3.5 级、H = 审计 1% 输出部署提出控制安全论证――指出论证依赖的最强假设――

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| AI 控制（AI Control） | “遭遇颠覆仍安全” | 在最坏情况 U 下限制不可接受后果的协议设计 |
| 不可信模型（Untrusted model，U） | “强模型” | 我们希望从中获取工作、却不信任的高能力模型 |
| 可信模型（Trusted model，T） | “弱模型” | 已知没有对抗性、充当编辑器或监控器的较弱模型 |
| 可信人力（Trusted human，H） | “审计预算” | 有限且昂贵的专家劳动，提供真实值信号 |
| 可信编辑（Trusted Editing） | “T 编辑 U” | T 作为 U 输出关卡，对模糊输出调用 H 的协议 |
| 不可信监控（Untrusted Monitoring） | “U 监控 U” | 由第二个 U 实例评分的协议，只有额外投入才能抵抗串通 |
| 控制安全论证（Control safety case） | “正式论证” | 书面说明协议如何在最坏情况 U 下限制对手成功率 |

## 延伸阅读(Daha Fazla Okumak)

- [Greenblatt、Shlegeris、Sachan、Roger：AI 控制（AI Control，arXiv:2312.06942）](https://arxiv.org/abs/2312.06942):ICML 2024'in klasik makalesi
- [Redwood Research：近期 AI 控制论文索引（Recent AI Control papers index）](https://redwoodresearch.substack.com/):20242025 yılın sonraki araştırması
- [UK AISI + METR：控制安全论证（Control safety cases）](https://metr.org/blog/2025-03-26-common-elements-of-frontier-ai-safety-policies/):Façavre Frontönde Laboratuvarın Gerçek Uygulamaları
- [Hubinger 等：潜伏智能体（Sleeper Agents，第 7 课，arXiv:2401.05566）](https://arxiv.org/abs/2401.05566)Kontrolü: Kullanılan tehdit modelleri
