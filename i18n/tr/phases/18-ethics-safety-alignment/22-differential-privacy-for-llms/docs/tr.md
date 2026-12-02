# Büyük dil modeli of差分隐私 (LLM için Farklı Gizlilik)

> DP-SGD ⇒ standart yöntem: ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒      ⇒                                                                                                                                                             

**Type:** Build
**Languages:** Python, TypeScript (stdlib, DP-SGD noise-injection and ε-δ accountant demonstration)
**Prerequisites:** 阶段 01 · 09（信息论（information theory））、阶段 10 · 01（大模型训练（large-model training））
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 定义 (epsilon, delta) -差分隐私,并陈述 DP-SGD 的操作步骤──
- Açıklama 20242025 yılının kanıt çelişkileri: KIN丝雀 MIA ve eğitim verileri farklı görünümlerden elde edilmektedir.
- PMixED'in neden DP'yi değiştirdiği ve neden bu şekilde yapıldığını açıklayın.
- LLM ile ilgili açıklama:

## 问题(Problem)

LLM 会記憶データ。Carlini 等人 2021 yıl gösterir ki, üretim dil modeli isteklere göre bir sözcük bir tekrar gerçekleştirilir eğitim makalesi。差分隐私(DP) formelleştirilmiş bir savunma yöntemi: eğitim yoluyla, herhangi bir tek eğitim örneğine karşı hassas olmamasını kanıtlamak için yapılır。20242025 yılının kanıtları DP-SGD'nin gerekli olduğunu gösterir, ancak dağıtımdaki ε  değerleri tehdit modeline uygun olmayabilir。

## 核心概念(Köncept)

### (ε, δ) -差分隐私 (Özellik)

Eğer herhangi bir olay için sadece bir örnekten farklı iki veri kümesi ve herhangi bir olay için$S$, 随机化算法 $M$均满足下式,则称其为 $(\varepsilon, \delta)$-DP:

```math
P(M(D) \in S) \le e^{\varepsilon} \cdot P(M(D') \in S) + \delta.
```

Onun anlamı: çıkış dağılımı yeterince yakın, ε 参数izasyon tarafından yakınlık derecesi, bu nedenle olasılıkları δ'nin istisna olarak çıkarmak, herhangi bir bireyin katkılarını güvenilir bir şekilde tahmin etmek mümkün değildir.

### DP-SGD

Abadi  et al. 2016 yılında standart adımlar önerdi:
1. 采样一个小批次 (Böyük bir mini-batch)
2. 計算逐样本梯度 (Örneğin başına)
3. Her numunenin derecesini C değerine kadar kesmek.
4. Kesim sonrası dereceli talep ve                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      $\sigma \cdot C$Yüksek sesli bir ses.
5. Use带噪音的和更新参数──

Gizlilik maliyeti gizlilik hesapcısının ({{comments}}) takip edilmesi, örneğin,矩记记账器{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}}}{{comments}}{{comments}}{{comments}}{{comments}}}}{{comments}}{{comments}}{{comments}}{{comments}}{{comments}}}}{{comments}}{{comments}}{{comments}}}}{{comments}}{{comments}}{{comments}}}}{{comments}}{{comments}}{{comments}}}}{{comments}}{{comments}}{{comments}}}}{{comments}}{{comments}}{{comments}}}}{{comments}}{{comments}}{{comments}}}}{{comments}}}}{{comments}}{{comments}}{{comments}}}}{{comments}}{{comments}}}}{{comments}}{{comments}}}}{{comments}}{{comments}}{{comments}}}}{{comments}}}}{{comments}}}}{{comments}}}}{{comments}}}}{{comments}}{{comments}}{{comments}}}}}}{{comments}}}}{{comments}}{{comments}}}}{{comments}}}}{{comments}}}}{{comments}}{{comments}}}}{{comments}}}}}}{{comment}}{{comment}}{{comment}}{{comment}}}}{{comment}}}}{{comment}}{{comment}}{{comment}}{{comment}}{{comment}}}}}}}}{{comment}}{{comment}}}}}}{{comment}}{{comment}}}}{{comment}}}}}}{{comment}}{{comment}}{{comment}}}}}}{{comment}}}}}}}}{{comment}}}}}}{{comment}}{{comment}}{{comment}}}}}}}}{{comment}}}}}}{{comment}}}}}}}}}}}}{{comment}}{{comment}}}}

### LoRA + DP-SGD

Önceki modelin tam olarak yerine getirilmesi için DP-SGD maliyetinin kabul edilebilmesi zor. LoRA, küçük adaptörlerde yenileme derecesini sınırlayacak ve böylece örnek derecesinde depolama ihtiyacını azaltacaktır. LoRA + DP-SGD, 2025 yılının yaygın bir düzenlemesi.

### 20242025 yılın kanıtları çatışmazlık

两条证据路线:

- **金丝雀 MIA（Canary MIA，Duan 等，2024）。**Eğitim verilerine benzersiz bir örneğe yerleştirmek, ölçüm üyeleri saldırganın onları tanımayacağını tahmin ediyor.
- **训练数据提取（Training-Data Extraction，Carlini，2021；Nasr 等，2025）。**Önceki öneriler ile ölçülmüştür.

2025 yıl 3 月 解釋(arXiv:2503.06808) belirtti, iki ölçüm farklı şeylerdir. MIA                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

Yeni bir Kinsar雀 tasarımı, ışığa ihtiyaç duyulmayan gölge modellerini de kaybı temelinde MIA'ya yöneltebilmesini sağladı ve gerçek verileri kullanmak için ilk kez ışığa sahip DP güvenceye sahip LLM  olağanüstü DP denetimi tamamladı.

### DP 訓練的替代方案 (DP eğitimi alternatifleri)

- **PMixED（arXiv:2403.15638）。**Bu nedenle, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup uzmanın, bir grup grup grup grup uzmanın, bir grup grup grup grup uzmanın, bir grup grup grup grup tarafından, bir grup grup grup grup tarafından, bir grup grup grup tarafından, bir grup grup grup grup tarafından, grup grup grup grup tarafından, grup grup grup grup tarafından, gruplara, gruplara, gruplara, grup grup gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplar tarafından, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplara, gruplar tarafından, gruplara, gruplara, gruplara, gruplara, grup, grup, grup, grup, grup, grup, grup, grup, grup, grup, grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, bir grup, übin, übin, übin, übin, übin, übin,
- **DP 合成数据生成（DP Synthetic Data Generation，Google Research，2024）。**Önce DP-SGD ile LoRA'yı düzenlemek, yeniden toplama verisini almak, son olarak toplama verisini eğitmek için aşağıdaki sınıflandırma makinelerini kullanmak.

Her ikisi de tam DP eğitimi kullanım fiyatını kaçırdı, ancak aynı zamanda farklı tehdit modelleri kullandı.

### 通过 LLM 反逆转差分隐私(LLM Feedback üzerinden Farklı Gizlilik Değişimi)

Bu 2025'te ortaya çıkan yeni bir saldırı: sorgu arayüzü olarak DP'nin eğitimli modelinin güven oranı, bireyleri yeniden tanımlamak için kullanılacak.

防法是:不露信度,或在露前进行截断或量化──这是除 (ε, δ) -DP 训练之外的额外要求──

### 第18 阶段中的位置 (((Bu Fase 18) ' de Uygun Durum

Bölüm 2021  Ders tartışmalar Önemli ve Adaletli, Bölüm 22  Ders tartışmalar Gizlilik, Bölüm 23  Ders tartışmalar Suyla Kaynakların Geri Alınmasını Sağlama, Bölüm 27  Ders tartışmalar İzleme seviyesi verilerin Kaynakları Yönetimi

```figure
an-dp-clip-noise
```

## 动手使用(Yap)

`code/main.py`Oyuncaklar II sınıfı verilerinde DP-SGD'yi simgeleyen, ses çarpma sayısını σ ve kesim biçiminin C'si, takip (ε, δ)  bütçe ve doğruluk oranı fiyatını tarayabilirsiniz.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-dp-audit.md` Söz konusu dil modelinin deploymasının DP açıklaması, bu değerleri (ε, δ) denetleme, kullanılmış hesap makinesi, MIA  değerlendirme süreci ve açıklık güvenliği saldırı yollarını değerlendirmeyi içerir.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ Çanak$\sigma \in \lbrace 0.5, 1.0, 2.0 \rbrace$, rapor (ε, δ) ile doğruluk oranının alındığı, hangi noktada çöktüğünü belirtti

2. 实现金丝雀样本插入和对数损失测试――测量 $\sigma = 1.0$时,DP-SGD 前后的检出率──

3. Nasr  et al. 2025 yılında eğitim verileri alımla ilgili araştırmalar. Neden ortalama seviyede ve aşağıda, alım başarısı oranı bir adım daha düşmedi?

4. PMixED kullanın (arXiv:2403.15638) tamamen düşünce zamanında yürütülen bir deployment tasarlayın.

5. Özetle LLM'den DP'nin saldırılarını karşılamak için bir yöntem tasarlamak ve bunun dağıtım maliyetini tahmin etmek için bir yöntem tasarlamak.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| DP | “(ε, δ)-差分隐私” | 形式化隐私：相邻数据集发生变化时，输出分布仍接近 |
| DP-SGD | “注入噪声的 SGD” | 梯度裁剪加高斯噪声，是标准 DP 训练方法 |
| LoRA + DP-SGD | “高效隐私微调” | 对低秩适配器执行 DP-SGD，是 2025 年的标准配置 |
| 成员推断攻击（MIA） | “成员推断” | 判断某个样本是否出现在训练数据中的攻击 |
| 金丝雀样本（Canary） | “插入的水印样本” | 用于测量 DP 泄露的独特训练样本 |
| PMixED | “隐私推理混合方案” | 通过下一词元分布上的混合专家实现推理时 DP |
| DP 逆转（DP Reversal） | “置信度泄露攻击” | 将模型置信度作为查询接口进行重新识别的攻击 |

## 延伸阅读(Daha Fazla Okumak)

- [Abadi 等 — DP-SGD（arXiv:1607.00133）](https://arxiv.org/abs/1607.00133) 标准 DP 训练算法
- [Carlini 等 —《提取训练数据》（arXiv:2012.07805）](https://arxiv.org/abs/2012.07805) 经典提取论文
- [Duan 等 — LLM 上的金丝雀 MIA（arXiv:2402.07841，2024）](https://arxiv.org/abs/2402.07841) Başarılı sınırlı MIA
- [Kowalczyk 等 — 审计 LLM 的 DP（arXiv:2503.06808，2025 年 3 月）](https://arxiv.org/abs/2503.06808) 解释证据矛盾
- [PMixED（arXiv:2403.15638）](https://arxiv.org/abs/2403.15638) 推理时隐私预测
