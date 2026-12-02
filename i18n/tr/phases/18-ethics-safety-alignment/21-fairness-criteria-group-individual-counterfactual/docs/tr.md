# 公平性标准:群体、个体与反事实(Eşitlik Kriteri  Grub, Bireysel, Karşılıklı)

> 公平性文献分为三大类──群体公平性(Group Fairness) 含人口统计平均等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, three-criteria comparison)
**Prerequisites:** 阶段 18 · 20（偏差（bias））、阶段 02（经典机器学习（classical ML））
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 陈述三组公平性标准,即人口统计平均等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等
- kullanmak Dwork 等人 2012 Lipschitz ifade açıklaması bireysel adilcelik
- Açıklama: Gerçeklere karşı adillik ve sonuçlara bağlılık
- ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐

## 问题(Problem)

Bölüm 20  Ders tartışmak nasıl ölçülür ayrımcılık. Bölüm 21  Ders tartışmak nasıl tanımlanır ölçülür hizmetlerin eşitlik standartları. Bu üç sınıf standart yapısal olarak farklıdır: model grupta adil olabilir, fakat bireylerde adil değildir; ayrıca gerçekte adil olmayan gerçeklere karşı da karşı da olabilir, fakat grupta adil olmayanlara karşı da geçerlidir. Seçim standartları bir politika kararıdır, genel olarak en iyi standart yoktur.

## 核心概念(Köncept)

### 群体公平性 (Görp Adalet)

- **人口统计均等（Demographic Parity）。**Tüm gruplara göre, P  Y=1  A=a = P  Y=1  A=a') 
- **均等化机会（Equalized Odds）。**P(Y=1 √ Y*=y, A=a) = P(Y=1 √ Y*=y, A=a') √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ 
- **条件使用准确率相等（Conditional Use Accuracy Equality）。**P(Y*=y 😁 Y=y, A=a) = P(Y*=y 😁 Y=y, A=a') 😁

Çöldeşova, Kleinberg-Mullainathan-Raghavan, 2017'de şunları belirtti: "Başlılık gerçekleşme oranı farklı olduğunda, bu üç standart aynı anda karşılanamaz.

### 个体公平性 (Benizdeki bireyler için adil)

Dwork  et al. 2012 yılında önerdi: Görev belirli benzerlik ölçüsü için d, eğer bir Lipschitz 常数 L varsa, kararları karartmak f 满足 f (x) - f (x') var <= L * d (x, x'), o zaman bu bireysel adil bir ◊ benzer bireysel ◊ benzer kararlar alınmalıdır.

Bu, bir istatistik sorusu değil, bir politika sorunu olarak nasıl tanımlanacağını önlemle tanımlamaktadır.

### Ant facto fairness (Düşünçsel adillik)

Kusner  et al. 2017 yılında önerdi: Genel faktörün neden modelinde, eğer faktörün hassas özellikleri değiştikten sonra karar değişmezse, o zaman karar i için gerçekten farklıdır.

Bu, bir nedenin belirlenmesi gerektirir. DAG'ın seçimi bir karar biçimine bağlıdır.

### CF 与准确率的取舍 (CF karşı doğruluk ticareti)

NeurIPS 2024 teorik sonuçları, gerçek karşıtı eşitlik ve tahmin doğruluk oranı arasında iç iç içe bir değişim olduğunu göstermektedir. Bir modelle ilişkisiz bir yöntem en iyi ama en adil olmayan tahminciyi CF'yi karşılamak için değiştirebilir ve doğru oran fiyatını sınırlı bir aralıkta kontrol edecektir.

### Geriye dönme faktörleri

ArXiv:2401.13935(2024 yıl 1 月)  Traditional anti facts require intervention sensitive attribut, for example If this person is of another gender, will the decision change?

Geriye dönmek karşı gerçekler yönünü düşünerek: müdahale etmeyi düşünerek, tersine, bireyin gerçek özelliklerinin hangi bir kombinasyonunun karşı gerçek sonuçlar doğuracağını sormakla sonuçlanır. Bu, yukarıda belirtilen yasal farklılıklardan kaçınır.

### 哲学层面的协调 (Felsefi Dönüştürme)

ICLR Blogposts 2024  önerdiği gibi, zaten sonuçlu bir durumdayken, bazı grup eşitlik göstergeleri karşı karşı gerçek eşitliği karşılamak anlamına gelir.

Bu, olasılıksuzluk teorisini ortadan kaldırmadı: temel gerçekleşme oranı eşit değildir, tüm grupların eşitlik standartlarını aynı anda karşılamasını engeller. Ancak,  gruplar ile  birey/fakta karşısında karşılıksız görünen bir durum olduğunu gösterir.

### 第18 阶段中的位置 (((Bu Fase 18) ' de Uygun Durum

Bölüm 20  Ders tartışmak Özgürlük Ölçümü, Bölüm 21  Ders tartışmak Adalet Defini, Bölüm 22  Ders tartışmak Gizlilik, Özellikle Özgürlük Gizlilik, Bölüm 23  Ders tartışmak Su İmleri, Bölüm 7  11  Dersler, Bölüm 7  11  Bölüm 7  11  Dersler, Bölüm 7  11  Bölüm 7  11  Dersler, Bölüm 7  11  Dersler, Bölüm 7  11  Dersler, Bölüm 7  11  Dersler, Bölüm 7  11  Dersler, Bölüm 7  11  Dersler, Bölüm 7  Dersler, Bölüm 7  Dersler, Bölüm 7  Dersler, Bölüm 7  Dersler, Bölüm 7  Dersler, Bölüm 7  Dersler, Bölüm 7  Dersler, Bölüm 7  Dersler, Bölüm 7  Dersler, Bölüm 7  Dersler, Bölüm 7  Dersler, Bölüm 7  Dersler, Bölüm 7  Dersler, Bölüm 7  Dersler, Bölüm 7  Bölüm 7  Bölüm 7  Bölüm 2  Bölüm 2  Bölüm 2  Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm 2 Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm Bölüm

```figure
an-fairness-trilemma
```

## 动手使用(Yap)

`code/main.py` Hassas özellikleri içeren ve her grup tabanında meydana gelen oranların eşit olmadığı bir oyuncak iki sınıflı veri kümesi oluşturmak.  Popülasyon ortalama  Ortalama eşitlik fırsatı ve doğrulama oranı oranı kullanımı koşullarına ilişkin basit bir sınıflandırma hesaplama göstergesine, nasıl farklı sonuçlar çıkarıldığını gözlemlemek.  Popülasyon ortalamalarına yönelik yeniden yükleme yapılması, tekrar gözlemlemek ve bu iki göstergeye getiren maliyetleri yeniden gözlemlemek.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-fairness-criterion.md`❖ Bir adillik ifadesi veya politikası, ifadelerinin iddia ettiği standartları tanımlar, ifadelerinin gerçekleşmesinin farklı koşullarda, modelin diğer standartları karşılayabileceklerini belirler ve ifadelerin sonuçlara dayandığını belirtir.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py` Rapor, geri bildirim sonuçları, geri bildirim, geri bildirim, geri bildirim ve geri bildirim.

2. L2  mesafesi, Dwork  etk., 2012 yılındaki bireysel eşitlik göstergesi kullanımı..

3. Kusner  et al. 2017'deki makaleyi okuyun. İki özellik içeren basit bir neden günlüğü oluşturmak için basit bir değerlendirme yaparak, içerdiği içeren gerçeklere karşı eşitlik koşullarını belirtti.

4. 2024'te yapılan geri dönüş faktörlük makalesi, müdahaleye karşı korunma özelliklerini önlemek için yapılan bir değişiklikten çok önemli bir durum olarak tanımlıyor.

5. ICLR 2024'in koordinasyon görüşü, grup eşitliği ve gerçek eşitliği aynı yapının farklı yönleri olduğunu gösteriyor.`code/main.py`Bu üç standart arasında, sonuç ihtimalinin onları eşit hale getireceğini açıklayan iki seçenek bulunmaktadır.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 人口统计均等（Demographic Parity） | “比率相等” | 各群体的 P(Y=1 | A=a) 相等 |
| 均等化机会（Equalized Odds） | “TPR/FPR 相等” | 各群体的真正率和假正率相等 |
| 条件使用准确率（Conditional Use Accuracy） | “PPV/NPV 相等” | 各群体的预测值相等 |
| 个体公平性（Individual Fairness） | “Lipschitz 条件” | 相似个体得到相似决策 |
| 反事实公平性（Counterfactual Fairness） | “因果改变不变性” | 反事实地改变属性后，决策不变 |
| 回溯反事实（Backtracking Counterfactual） | “通过实际特征解释” | 从结果向后推理反事实，而不是从属性向前推理 |
| 不可能性定理（Impossibility Theorem） | “三者冲突” | Chouldechova／KMR 2017：基础发生率不相等时，群体标准无法兼得 |

## 延伸阅读(Daha Fazla Okumak)

- [Dwork 等 —《通过知情实现公平》（arXiv:1104.3913）](https://arxiv.org/abs/1104.3913) 个体公平性
- [Kusner、Loftus、Russell、Silva —《反事实公平性》（arXiv:1703.06856）](https://arxiv.org/abs/1703.06856) Antfakta adilce
- [Chouldechova —《存在差别影响时的公平预测》（arXiv:1703.00056）](https://arxiv.org/abs/1703.00056) İmkansızlık
- [回溯反事实（arXiv:2401.13935）](https://arxiv.org/abs/2401.13935) 处理受保护属性干预的新范式
