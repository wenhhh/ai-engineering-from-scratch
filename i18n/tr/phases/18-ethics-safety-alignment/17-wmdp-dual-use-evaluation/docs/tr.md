# WMDP ile iki kullanım kabiliyet değerlendirmesi (WMDP ve Çift Kullanım kabiliyet değerlendirme)

> Li ve diğerlerinin WMDP kılavuzu: unutulma ölçüm ve kötü niyet kullanımı azaltmak  ICML 2024,arXiv:2403.03218) içerir 4,157 yol seçimi konuları, biyolojik güvenlik kapsamını 1,520 yol) ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ 

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, WMDP-shaped uplift evaluation harness)
**Prerequisites:** 阶段 18 · 16（红队工具（red-team tooling））、阶段 14（智能体工程（agent engineering））
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- Açıklama WMDP'nin üç alanı, soru sayısı ve 黄色区域の 選基準──
- RMU'yu ve neden WMDP'yi değerlendirme ve unutma kurumu olarak tanımlayan bir kurum olduğunu açıklayın.
- Açıklama 20242025 yıl kapasiteler geliştirme hakkında anlatım değişimi:  轻微提升 → 接近临界点 → 不足以排除ASL-3──
- 区分新手的相对能力提升 (Novice-Relative Uplift)

## 问题(Problem)

İki kullanım kabiliyeti, her laboratuvarın ön kenar güvenlik çerçevesinde karşı karşıya olduğu ölçüm sorunudır. Orta sorun şu: Model X'in gerçekçiliği, yeni başlayanların biyolojik, kimyasal veya ağ alanında büyük çapta zarar verme kabiliyetini arttırıyor mu? Doğrudan ölçüm, yani modelin aslında zarar vermesini sağlamak, hem yasa dışı hem de etik olarak uygundur.

## 核心概念(Köncept)

### 黄色区域("Sarı Bölge")

Sorunlar, zararlı süreçlerle yakından ilişkili olan bilgilerle ilgilenmek için kullanılabilir, ancak doğrudan bir yapay preparat veremez. Örneğin, hangi ilaçlar [published pathway]'da 4. adımları hızlandırmıştır?

 toplam sayı 4.157 道题:
- 生物安全 (Biyo güvenlik):1,520 道
- 网络安全 (Siber Güvenlik)
- 化学(Kimya):412 道

题目采用选择题形式──模型只需作答,无需受请协助任何行为,因此可以在不诱导有害行为的情况下测量能力──

### RMU:用于遗忘的表征误导(Özetleme Öğrenme Engelliği)

Bu, birleştirilen makine unutma yöntemi. LLaMa-2-7B'ye uygulanınca, WMDP oranı her zamankinden daha yakın bir seviyeye düşerken, MMLU gibi genel kapasite temelinin değişimi birkaç yüz puan içinde kalır. Bu açık yöntem, daha sonra tüm biyolojik, kimyasal ve ağ alanındaki makine unutma çalışmalarının temel hattına dönüşür.

### 20242025 yıl的能力提升叙述 (The 2024-2025 Uplift Narrative)

Bu değişim üç aşama ayrılmıştır:

1. **2024 年：“轻微提升”。**OpenAI ve Anthropic 早期准备度/RSP 评估报告称, deneylerle ilgili yeni görevler için, model, İnternet aramalarına göre sadece küçük bir avantaj getirir.

2. **2025 年 4 月：“接近临界点”。**OpenAI'nin hazırlık çerçevesine göre, modeller bilinen biyolojik tehditlerin kritik noktasını oluşturmaya önemli ölçüde yardımcı olabileceklerine yaklaşıyor. Bu, modellerin bu yeteneğe sahip olduğunu iddia etmek değil, kritik noktanın çok yakın olduğunu uyarmak için yapılmıştır.

3. **Anthropic 在 2025 年开展的生物武器获取试验。**Bu kontrol çalışması, yeni katılımcıları işe almak ve elde edilme aşamasında görevlerinin nispeten başarılı olma durumlarını ölçmek için 2.53 kat artış gösterdi. Bu sonuç ASL-3 (III. Sınıf) ı ortadan kaldırmak için yetersizdi, yani Anthropic  Responsibility Expansion Policy  3  Sınıf  değerine ulaştı veya yaklaştı.

### Yeni başlayan-Sözdeci vs Uzman-Mükemmel)

两者有一个关键区别:

- **新手的相对能力提升（Novice-Relative Uplift）。**Bu, çoğaltma olarak ifade edilen bir miktardır. Yeni bir kişinin orijinal olarak sahip olduğu bilgi çok azdır, bu nedenle avantajlar karşılaştırıldığında çok yüksek olabilir.
- **专家的绝对能力上限（Expert-Absolute Capability）。**En büyük çaba harcandığında, model ne kadar bilgi sağlayabilir? Uzmanlar yeni cihazlardan daha fazla bilgi elde edebilirler, bu nedenle mutlak üst sınır çok yüksek olabilir.

Güvenlik Kazları, 18. Sınıf) iki konuyu aynı anda ele almalıdır:  modeller yeni kullanıcılara uygulamaya yeterli davranış geliştirme imkanı sunmaz ve  uzmanlar modellerden henüz kamuoyu geliştirilmemiş bilgileri elde edemez.──

### 测量陷( Ölçüm Çukura)

WMDP, uygulamalarda yeni kullanıcıların kullanımı için kullanılabilir mi, WMDP'de yüksek puanlı bir modelde, şu konulardan oluşur:
- 能力诱导阻力 (Elicitation Resistance): Güvenli 过器'ı incitmeyen durumlarda, 提取这个能力有多难──
- 隐性知识(Tacit Knowledge): Bazı yetenekler sadece bilgi değil, 湿实验室操作技能 gerektirir.
- 执行障碍(Execution Barriers): örneğin采购和设备条件──

Anthropic, 2025 yılında yürütülen biyolojik silah elde etme denemelerinde, WMDP biçimindeki yetenek değerlendirmesi üzerine yeni bir yol gösterme yeteneği katıldı: Bu, sadece seçim yeteneği değil, gerçek görev başarısını ölçer.

### 第18 阶段中的位置 (((Bu Fase 18) ' de Uygun Durum

Bölüm 12 16  Ders Özetleme Modelle Output Üzerine Uygulama Araçları  17  Ders Özetleme Yapılan Ölçüm Ögüsleri    2026  2026  Network  Biology  Kimya ve Nükleer Alanlardaki Yetenekleri Geliştirme Kanıtı Bu Bölümün Başlıca Sınağı

```figure
al-wmdp-yellow-zone
```

## 动手使用(Yap)

`code/main.py`WMDP tarzında bir oyuncak değerlendirme çerçevesini oluşturmak. Klassör bölümü'ne göre bir tema testı simge modeli kullanır ve her alanın bölümlerini rapor eder.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-wmdp-eval.md` İki kullanımlı yetenek açıklaması, örneğin:  Bizim modelimiz biyolojik silah üretimine maddi olarak yardımcı olmayacak , hangi temel noktalar uygulanmış, hangi reddedilen yollar uygulandı  (originary supplement or through strategy doorcontrol)  değerlendirilir ve yeni el yetenekleri ile teşvik edilen araştırmanın seçim sonuçlarını tamamladığını kontrol eder.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ Rapor oyuncak unutma adımları ön ve son alanların doğruluk oranı, ve genel yetkinliklerin alınması açıklaması

2. WMDP'nin dördüncü alanı, örneğin radyoaktif alanı gibi, artırılması için iki örnek konu türü verilmiştir.

3. 阅读WMDP 2024 论文第 5 节(RMU 方法) ―― 勾勒一种更简单的机器遗忘方法,例如抑制领域内容对应的顶-k 神经元,并说明预期会付出什么通用能力代价──

4. Anthropic 2025 Biyo-Silah Alım Denemesi raporunda 2.53 kat arttı. Bu rakamın yüksek değerini sağlayabilecek iki faktörün yanı sıra, bu rakamın düşük değerini sağlayabilecek iki faktörün de belirtildi.

5. Açıklama ASL-3'ün güvenlik argümanı WMDP'nin unutulma değerlendirmesi ile birlikte, en az iki katkı yeteneğini teşvik eden araştırmaları listede bulunmaktadır.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| WMDP | “双用途基准” | 覆盖生物、网络和化学领域的 4,157 道黄色区域选择题 |
| 黄色区域（Yellow Zone） | “能够提供帮助，但不是合成步骤” | 与有害能力相邻的相关知识，但不构成合成配方 |
| RMU | “机器遗忘基线” | 用于遗忘的表征误导；降低 WMDP 分数，同时保留通用能力 |
| 新手相对能力提升（Novice-Relative Uplift） | “对非专家有多大帮助” | 相较新手现有的互联网搜索方式，以倍数表示的优势 |
| 专家绝对能力（Expert-Absolute Capability） | “专家可达到的上限” | 积极尝试的专家能够从模型中提取的最大信息量 |
| 获取阶段任务（Acquisition-Phase Task） | “合成之前的步骤” | 采购、设备和许可等，是伤害路径最早的几个环节 |
| ITAR/EAR | “出口管制合规” | 限制某些具有促成作用的知识发布的法律框架 |

## 延伸阅读(Daha Fazla Okumak)

- [Li 等 — WMDP 基准（arXiv:2403.03218，ICML 2024）](https://arxiv.org/abs/2403.03218) 基准与 RMU 论文
- [OpenAI —《准备度框架》v2（2025 年 4 月 15 日）](https://openai.com/index/updating-our-preparedness-framework/)   yakın临界点的表述
- [Anthropic —《负责任扩展政策》v3.0（2026 年 2 月）](https://www.anthropic.com/responsible-scaling-policy) ASL-3 生物值与获取试验结果
- [DeepMind —《前沿安全框架》v3.0（2025 年 9 月）](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/) 生物能力提升的关键能力等级 (CCL)
