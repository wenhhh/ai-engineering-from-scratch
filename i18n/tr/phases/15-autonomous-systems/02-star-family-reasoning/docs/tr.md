# STAR、V-STAR、Sit-STAR:自学推理(Öz-Öz öğretilen mantık)

> En küçük kendi kendini geliştirme döngüsü, mantık üzerine kuruluyor: model oluşturur düşünce zinciri, doğru cevapların zincirini korur, bu zincirlerde yeniden düzenlenir. İşte STaR──V-STaR                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

**Type:** Learn
**Languages:** Python, TypeScript（标准库，自举循环模拟器）
**Prerequisites:** 阶段 13 · 01-03（推理与思维链，Reasoning and CoT），阶段 15 · 01（长时程智能体的背景，long-horizon framing）
**Time:** ~60 分钟

## 问题(Problem)

Model düşüncesinin doğrudan yolu, insan yazılı düşünce yollarını toplamaktır. Bu hem pahalı hem de yavaş, aynı zamanda insanların ne kadar yüksek kaliteli düşünce zinciri yazmak istediklerine sınırlıdır.

STaR(Özbilimci Tüketici,Özbilimci Dönüştürücü,Zelikman vb.,2022) bir soru ortaya koydu: modelin kendiliğinden düşünceye dayanarak üretilmesini, yeniden bilinen cevapların değerlendirilmesini mümkün mü?

1. 采样一条推理轨迹及答案──
2. Son cevap doğru, yolumu koru.
3. Bu, bir süreliğine değişen bir durumdur.
4. Tekrarlıyorum.

Bu gerçekte geçerlidir: yeni yapay işaretlenme gerekmez, GSM8K ve CommonsenseQA'nın performansı da artmıştır. Ancak, iç bir çevre vardır: doğru cevaplar alınırsa, düşünceye göre düşünceye göre düşünceye göre düşünceyi korumak gerekmez.

## 概念(Konsep)

### STaR: From有效结果自举(bootstrap on what worked)

Daha zayıf bir düşünce yeteneği olan temel modelden, her bir eğitim sorusuna düşünce ve cevaplar örneklenir. Eğer cevap etiketle uyumludursa, soruları koru, düşünce ve düşünce temellerini koru.

Bir değişim önemlidir: Eğer model bir soruya asla cevap vermezse, döngü ondan öğrenemez.**事后合理化（Rationalization）**Başarısızlık sorusuna, doğru cevapları ipucu olarak enjekte etmek, yeniden model oluşturmak için gerekli olan cevapların düşüncesine dayanmak,

原论文(Zelikman 等,2022) 的结果:通过多轮带合理化 STaR,GPT-J 基础模型在 GSM8K 上 5.8% 提高到 10.7%,绝对提高约 5个百分点──在 CommonsenseQA 上,STaR 训练的 GPT-J 6B 达到 72.5%,接近过微调的 GPT-3 175B 约 73%;后者大约30x,并使用人工标签的推理依据训练──

### V-STaR: DPO 訓練验证器 (DPO ile bir doğrulayıcıyı eğit)

STaR 丢弃错误的推理依据──Hosseini 等(2024) Not, bunlar da veri:

Rapor'un artışı: öncekilerle karşılaştırıldığında, GSM8K 和 MATH  +4 ile +17% oranında yükseldi; büyük çoğunlukla kazançlar, daha fazla inceleme üreticisi değil, test cihazı ile yapılan düşünce seçiminden elde edilir.

### Sessio-STaR:逐词元内部推理依据(per-token internal rationales)

Zelikman 等(2024) soru: Eğer model sadece soru ve cevap arasında değil, her kelime konumunda öğrenmek için kısa iç düşünce temelinde üretilirse, nasıl olacak?Sit-STaR  eğitim modeli her kelime önceden ortaya gizli fikirler , sonra öğrenme yoluyla elde edilen güç, düşünce tahminleri ile temel tahminler karışımı dikkate alınır.

Sonuç: Özel görevleri hedeflemenin gerekliliği yok,Mistral 7B'nin零样本(Zero-shot) GSM8K'de 5.9%'den 10.9%'a yükseldi, CommonsenseQA'da 36.3%'den 47.2%'e yükseldi. Bunlar mutlak sayısal artışlardır.

### Üç kişi neden ortak güvenlik tehlikeleri var?

Üç yöntem son cevabı bir dereceli sinyal olarak görür. Yanlış düşünerek doğru cevabın temelinde, örneğin bir yolculuk, tahmin veya genelleşmeyen bir modü kullanmak, doğru yönde güçlendirilir.

V-STaR'in testörü, sıralama tabanlı düşünceyi öğrenerek problemleri çözüyor, ancak aynı etiket eğitimi kullanıyor, belki de doğru olmayan belirsizlik yerine doğru olmayan yanlış düşünceyi tercih ediyor. Daha güvenli bir tasarım olarak STaR türü verileri aşağıdaki iki ile birleştirir: a) süreç gözetimi ödül modeli, ödüller arasındaki adımlar ve sadece ödüller yerine ödüller; b) basit yolların dağıtım dışındaki dağıtım dışındaki dağıtım dışındaki dağıtım dışındaki dağıtım dışındaki dağıtım dışındaki (OOD) değerlendirmeyi kırabilmektedir.

### karşılaştırma

| 方法 | 训练信号 | 推理成本 | 数据浪费 | 已知失效模式 |
|---|---|---|---|---|
| STaR | 正确则保留（推理依据、答案） | 1x | 丢弃所有错误推理依据 | 捷径推理依据 |
| STaR + 合理化 | 上述机制 + 提示正确答案后重试 | 1x | 较少 | 合理化依据可能不可信 |
| V-STaR | STaR + 用两类数据训练的 DPO 验证器 | Nx（best-of-N） | 很少 | 验证器可能强化自信的错误 |
| Quiet-STaR | 逐词元推理依据 + 混合权重 | 1.5-3x | 很少 | 仍是以答案为条件的梯度 |

### 2026 yılında teknoloji  içinde konum ((2026 yığınında nerede oturur)

STaR  yeni değil, ancak modelinde 2025-2026 yıllarında tekrar ortaya çıkmıştır. RL, DeepSeek-R1  Kimi-k1.5 ̊o1), yani genişletilmiş STaR 答案梯度信号――プロセス奖励模型 (Lightman 等,2023; OpenAI'ın 让我们逐步验证) süreç kontrolü alternatifleri (STAR) olarak algılanır. AlphaEvolve (III) 课) olarak kodlara yönelik STaR, program değerlendiricilerinin yerine etiketleri (Darwin Godel Makine) olarak algılanır.

STAR'ı anlamak, bu yöntemlerin üzerinde çalışmak mümkün.

```figure
reflection-loop
```

## 实际应用(Use It)

`code/main.py`Oyuncu hesaplama görevinde çalışmak simülasyonu STaR döngüsü.

- 准确率 nasıl giderek artıyor
- 捷径如何混入:模拟器包含偷推理依据类,40%'nın zamanında cevap verebilir, ancak genelleşme çok farklıdır.
- 验证器 (V-STaR 风格) nasıl bir şekilde eğitim sırasında yardım sağlayabilirsiniz, ancak eğitim içinde kurulan yolları tamamen ortadan kaldıramazsınız.

## 交付成果(Gemiş Yap)

`outputs/skill-star-loop-reviewer.md`İşleme eğitimi başlatmadan önce kendi kendini eğitmek için önerilen bir denetim yapmanıza yardımcı olacaktır.

## 练习(Eğitimler)

1. 运行模拟器,将捷径频率先设为零,再设为0.4── 2 kez yapılan eğitim dağılımında doğruluk oranı %90'a ulaştı, sonuç doğruluk oranı ise ne kadar farklıydı?

2. 模拟器增加留下的OOD 测试── 分布内和OOD 集合上自举后的模型的评估,量化差距── 模拟器增加留出的OOD 测试── 测试.

3. 阅读 Quiet-STaR 论文(arXiv:2403.09629) 第 3 节──分别用三句话解释思考结束词元与混合权重头──

4. STAR'in yanıtlarına göre, filtreleri korumak ve bağımsız ödüller için her bir önerme aşamasında süreç izleme programı, etiketleme maliyetleri farkını ve olası kalite farkını belirtmektedir.

5. Bu, STAR'ın en basit yoluyla güçlendirilmesini sağlamak için mükemmel değil, ancak en basit yoluyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla başarıyla.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| STaR | “自学推理器（Self-Taught Reasoner）” | 在模型生成且得到正确答案的推理依据上微调，反复进行 |
| 事后合理化（Rationalization） | “提示后重试” | 对基础模型失败的问题注入正确答案，重新提示生成推理依据 |
| V-STaR | “验证器 STaR” | 在正确和错误推理依据上用 DPO 训练验证器，用于推理时选择 |
| Quiet-STaR | “逐词元推理依据” | 在每个词元位置生成隐藏想法，与基线预测混合 |
| 答案条件梯度（Answer-conditioned gradient） | “基于结果的信号” | 训练循环奖励最终答案，而非推理步骤 |
| 过程奖励模型（Process reward model） | “步骤级验证器” | 按每步正确性而非最终结果训练的奖励模型，与 STaR 相对 |
| 捷径推理依据（Shortcut rationale） | “答案对，推理错” | 通过不可泛化的模式得到标签的推理依据；STaR 会保留它们 |

## 延伸阅读(Daha Fazla Okumak)

- [Zelikman 等（2022）：STaR，用推理自举推理](https://arxiv.org/abs/2203.14465):原始论文。
- [Hosseini 等（2024）：V-STaR，为自学推理器训练验证器](https://arxiv.org/abs/2402.06457): DPO 验证器 artırmak için
- [Zelikman 等（2024）：Quiet-STaR，语言模型能教自己先想后说](https://arxiv.org/abs/2403.09629):逐词元内部推理依据──
- [Lightman 等（2023）：让我们逐步验证](https://arxiv.org/abs/2305.20050): süreç ödül modeli, başka bir derecede sinyal
- [DeepSeek-R1 论文（arXiv:2501.12948）](https://arxiv.org/abs/2501.12948)STAR'i ön kenar model eğitimi olarak genişletmek için:
