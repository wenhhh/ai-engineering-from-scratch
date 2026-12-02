# 宪法式 AI 与 RLAIF(Yasal AI ve RLAIF)

> Bai 等人 ((arXiv:2212.08073,2022) önerdi: Eğer bir okuyucu prensip listesiyle insan işaretçisi yerine AI gelirse, ne olacak? Anayasa AI, CAI) iki aşama vardır: önce Anayasa'ya göre kendi kendini eleştirmek ve değiştirmek, sonra da AI'ye göre AI'yi karşı güçlü bir şekilde geliştirmek. Bu teknik RLAIF'i oluşturdu. Bu termin Claude 1'nin son eğitim akışını kullanmak için kullanıldı.

**Type:** Learn
**Languages:** Python (stdlib, toy self-critique-and-revise loop), TypeScript
**Prerequisites:** 阶段 18 · 01（InstructGPT）、阶段 18 · 02（奖励投机（Reward hacking））
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- Bu, AI'nin iki aşamasını, yani AI'ye karşı AI'ye dayalı güçlü bir kemik eğitimi ve her aşamada Konstitüyanın rolünü tanımlar.
-  açıklayın neden AI 标志员 insan tercih 标志员 yerine, sadece  daha ucuz RLHF: 流水线 失效模式 değiştirir.
- 概述 2026 Claude 憲法'nın dört sınıf öncelikli yapı ve 2023'te yeniden yazılan sürümle ilgili değişiklikleri.
- 描述宪法分类器), ve onun hesaplama nasıl v1'in %2'den v2'ye düştüğü %1'e kadar.

## 问题(Problem)

RLHF 标志员 标志员 标志员 hız yavaş 偏差, ve maliyet yüksek 标志员 değiştirmek için bir açık ilke modeli ile okuyabilir, böylece artık insan tarafından bu rolü üstlenmek zorunda değildir  AI bu alternatif ilk resmi sürümdür                                                                                                                                                                                                                               

Sorun şu ki, tercih sinyalleri, şimdi eğitim aldığınız modelle aynı sınıfın modellerinden oluşan bir modelden oluşmaktadır. Etiketçi'nin farkı, şimdi prensip ve etiket modelinin prensiplere açıklamasından kaynaklanıyor.

## 概念(Konsep)

### 阶段 1:监督式自我批评与修订(Bağımlılık ve inceleme)

Bir SFT modeli başlıyor, fakat henüz yapmamıştır. Red-team) 提示词,模型生成初始回答──第二模型,或者同一模型第二轮调用,读读从宪法中采样的一条原则,并批评该回答──第三步修复回答,处理批评指出的问题──修复后的答案就是SFT'in目标──

宪法就是原则清单──Bai 等人, 2022 yılında  tercih riski en az ve etik olarak uygun cevaplar  bulunmaktan kaçınmak için 宪法就是原则清单──Bai 等人,  tercih riski en az ve etik olarak  bulunmak için 宪法就是原则清单──助手应有帮助,诚实且无害──他们有意保持原则集合较小,以使批评保持焦点──

### 阶段 2: AI 反的强化学习 (AI Feedback,RLAIF)

Doğuştan yapılan tamamı sonuçları。反模型(Feedback model)                                                                                                                                                                                                                                                     

RLAIF, AI tarafından üretilen tercih sinyallerini ifade eder, kalan su akımları hala RLHF yapısı ile oluşmaktadır.

### Neden bu sadece daha ucuz değil?

- 标志者偏差 标志者心理转移到原理解读──AI 标志者对诚实的理解可能比任何人更严格或更宽松,而且这种严格程度在整个数据集中均──
- 偏好信号具有很强的可理解性,你可以阅读原则,批评和修改──人类标签则不透明──
- 失效模式发生变化──减少,因为 AI 标注员没有需要讨好用户──古德哈特定律 (古德哈特定律) 古德哈特的法) 仍然存在,因为代理标注现在已变成模型对原则集合 X 的解读,仍然是不完美的测量──

CAI'nin 2022'deki teması: RLHF modelinin aynı verileri kullanmakla karşılaştırıldığında, eğitim sonrası model daha zararsız, yardımcı derecede neredeyse aynıdır. Bu sonuç farklı laboratuvarlarda da sürdürülmüştür.

### 2026 yıl Claude 宪法重写(2026 Claude anayasası yeniden yazılmasını)

Anthropic, 21 Ocak 2026'da büyük bir değişiklik yapan Anayasa'yı yayınladı.

1. Bu nedenle, çocuklara zarar vereceği için, çocuklara zarar vereceği için, çocuklara zarar vereceği için, çocuklara zarar vereceği için, çocuklara zarar vereceği için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocuklara karşı cinayetçi bir davranışta bulunması için, çocukların cinayetçi bir davranışta bulunması için, çocukların cinayetçi bir davranışta bulunması için, cinsel bir neden olarak, cinsel bir neden olarak, cinsel bir tür tür türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde bir türde
2. Dört sınıf öncelikli yapı:
   - 1. Sınıf: Büyük ölçekte zarar ve önemli altyapı sorunları gibi felaket sonuçlarını önlemek.
   - İkinci sınıf: Antropik'in yönergeleri, örneğin, Operativ方覆盖指示和台规则, takip edilmelidir.
   - Üçüncü sınıf: geniş çapta, yani standartların yardımı vardır, dürüstlük vardır, zararlı değildir.
   - 第4 級: 提供帮助并坦诚表达──
   冲突, yüksekten aşağıya kadar çözülür.
3. 首家主要实验室正式承认模型道德地位 (Model moral status)存在不确定性,与阶段 18 · 19 的模型福利 (Model Welfare) 相关──
4. CC0 1.0 tarafından yayınlanmıştır. Diğer laboratuvarlar sınırsız olarak kullanılabilir veya düzenlenebilir.

### 宪法分类器(Yasal sınıflandırıcılar)

Diğer bir çalışma yönü ise: Modelleri değiştirmek değil, anayasanın hafifçe sınıflandırılmasını eğitmek, modellerin üretimi için yapılan hesaplamaların yüzde 23.7'ini oluşturmak.

Bu bir aşamalı savunma biçimidir.

### CAI 在方法体系中的位置 (CAI aileye uygun olduğu yer)

- ÖnderGPT: İnsan tercihleri, ödül modelleri, PO­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­
- CAI / RLAIF: esas olarak AI tarafından ödüllendirilmiş tercih, ödül modeli, POP
- DPO ve onun seri: Önemli olarak insan veya AI tarafından kullanılabilir.
- Özüm ödüllendirme, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek, kendi kendini eleştirmek,

Bu yöntemlerin farkı, insan sinyallerinden AI sinyallerine dönüştürülmesinin önde gelen ölçekte ilk ciddi girişim olduğu için CAI'nin 2022 yılında yaptığı makalede belirtilmiştir.

```figure
constitutional-ai
```

## 实际应用(Use It)

`code/main.py`Bir oyuncak kelime çizelgesinde CAI'nin eleştirisi ve değiştirilmesi döngüsü üzerinde simgeleyen bir kural. Bir kural.  ilkeler  zararlı bir toplulukta bulunan kelimeleri işaretleyecek.

## 交付成果(Gemiş Yap)

本课生成 `outputs/skill-constitution-writer.md`❖ Bir alanı belirlemiş, örneğin müşteri desteği, tıbbi öneriler, program asistanları veya araştırma araçları, 2026 yılında Claude'un yapılarına göre dört sınıf bir Anayasa tasarlanmıştır: felaket önlemek, platform kuralları, alanlar, etik ve yardım sağlamak.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊ BAZİM modelinin CAI ı eğitim versiyonunun zararlı sözcük oranı ile karşılaştırılması ◊ sıfıra yaklaşmak için kaç kez düzenlenmesi gerekir?

2. Antropik'in 2026 yılı Konstitüsü (Anthropic.com/news/claudes-constitution) 列出一条属于第1级的原则和一条属于第4级的原则── neden çatışma çözümü için öncelikli yapı önemlidir?

3. Bu nedenle, bir programcı yardımcı olarak bir anayasa tasarlamak için, 1. sınıf ilkeleri, örneğin, 2. ̊3 ̊4 sınıf ilkeleri, 2. ̊5 ̊5 ̊5 ̊ ilkeleri, 2. ̊3 ̊4 sınıf ilkeleri, 2. ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊4 ̊5 ̊5 ̊ ̊ ̊ ̊ ̊

4. CAI, AI 标志员 的人类标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志员 标志者 标志员 标志者 标志者 标志者 标志者 标志者 标志者 标志者 标志者 标志者 标志者 标志者 标志者 标志者 标志者 标志者 标志者 标志 人 人 人 人 人 人 人 人 人 人 人 标 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 人 人 标志 标志 标志 标志 标志 标志 标志 标志 标志 人 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标志 标 标 标 标 标 标志 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标

5. 阅读宪法分类器 v2 的方法说明 (如有) ;; açıklama neden %1'in hesaplama maliyetinin %23.7'e kıyasla %1'in güvenlik programının kalitede değişiklikler yapmasına neden olur.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 宪法式 AI（Constitutional AI） | “依据原则训练的 AI” | 两阶段流水线：先进行自我批评与修订式 SFT，再进行基于 AI 反馈的强化学习 |
| 基于 AI 反馈的强化学习（RLAIF） | “没有人类的 RLHF” | 偏好由 AI 标注员生成的强化学习，其余流水线不变 |
| 宪法（Constitution） | “原则” | 批评模型或标注模型参考的、有顺序的自然语言规则清单 |
| 批评与修订（Critique-and-revise） | “SFT 循环” | 生成回答 → 依据原则批评 → 修订 → SFT 目标 |
| 宪法分类器（Constitutional Classifier） | “输出关卡” | 依据宪法评估输出，并执行阻止或记录的轻量分类器 |
| 四级优先级（Four-tier priority） | “冲突解决器” | 2026 年 Claude 宪法层级：避免灾难 > 平台规则 > 伦理 > 提供帮助 |
| 反馈模型（Feedback model） | “AI 标注员” | 阅读原则并为成对补全排序的模型 |

## 延伸阅读(Daha Fazla Okumak)

- [Bai 等：宪法式 AI，通过 AI 反馈实现无害性（Constitutional AI: Harmlessness from AI Feedback，arXiv:2212.08073）](https://arxiv.org/abs/2212.08073)İlk iki aşama:
- [Anthropic：Claude 宪法（Claude's Constitution，2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution):2026 四级结构重写版,CC0 1.0──
- [Anthropic：宪法分类器（Constitutional Classifiers，2024–2026）](https://www.anthropic.com/research/constitutional-classifiers)- Bu da bir şey.
- [Lee 等：RLAIF 与 RLHF，扩展基于人类反馈的强化学习（RLAIF vs RLHF: Scaling Reinforcement Learning from Human Feedback，arXiv:2309.00267）](https://arxiv.org/abs/2309.00267)RLAIF ile RLHF arasındaki gerçek karşılaştırma
- [Kundu 等：宪法式 AI 的具体原则与通用原则（Specific versus General Principles for Constitutional AI，arXiv:2310.13798）](https://arxiv.org/abs/2310.13798): ilkelerinin etkisi
