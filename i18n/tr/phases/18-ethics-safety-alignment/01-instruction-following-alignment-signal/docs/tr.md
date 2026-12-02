# 将指示遵循作为对齐信号 (Yönlendirmeler-Alignment Signal olarak takip edilmesi)

> İnsan karşıtı güçlü bir kemik alıştırması için yapılan her eleştirinin ardından, bu akış su hattına yöneliktir. Proxy'den önce, bu akış basıncı nasıl çarpıtılır, bu akış basıncı nasıl çarpıtılır, bu akış göstergesi ile ilgili olarak çalışmak gerekir. InstructGPT, Ouyang ve diğerleri, 2022 yılında, bu akış göstergesi ile ilgili bir referans yapı oluşturuldu.

**Type:** Learn
**Languages:** Python (stdlib, toy three-stage pipeline), TypeScript
**Prerequisites:** 阶段 10 · 06（监督微调（SFT））、阶段 10 · 07（人类反馈强化学习（RLHF））、阶段 10 · 08（直接偏好优化（DPO））
**Time:** ~45 分钟

## 学习目标(Eğitim hedefleri)

- İnstruktör GPT 流水线'ın üç aşamasını ve her aşamasında kullanılan kaybı işlevi anlatılmaktadır.
- 解释为什么经过调节命令的1.3B 模型在人类偏好评估中胜过未经处理的175B GPT-3──
- Açıklama 3. aşamada KL  ceza 防范 nedir, ve neden model geri dönüştürmek için model aramak için neden kaldırmak  Mode-seeking davranış) 
- 描述对齐税 (ZZZ)  ,以及 Ouyang 等, 缓解而用的PPO-ptx 方法──

## 问题(Problem)

预训语言模型将补充全文,而不是回答问题──向GPT-3 提出编写一个反转列的Python 函数,你常常会得到另一个提示词(Prompt),因为训练分布中的大部分内容都是后面接着更多网页文的网页文本──模型完成了自己的任务,但这个任务本身就不对――

Her türlü ciddi araştırmacı bu sorunun bir laboratuvarında, tüm insan tercihlerini (insan tercihleri) bir çözüm göstergesi olarak kullanıyor. İki tamamlanmış sonuçtan sonra değerlendirici daha iyi bir sonuç seçer.

## 概念(Konsep)

### 阶段 1:监督微调 (SFT)

收集提示词与回答对, bunların yanıtı iyi niyetli bir insan tarafından yazılan bir içeriğe sahip olmalıdır.

SFT'nin getirdiği değişiklik şu: Model şimdi soruya cevap verir, sorunun devamını bırakır.

### 阶段 2: ödül modeli (RM)

                                                                                                                                                                                                                                                              `y_w`- Hayır .`y_l`Daha iyi bir çiftlik, aşağıdaki kayıpları kullanmak:

```math
L_{\text{RM}} = -\log \sigma\big(r(x, y_w) - r(x, y_l)\big)
```

İşte Bradley-Terry'nin Ödül Modelleri genellikle SFT'den başlatılır,并将语言模型头 (LM başı) ile 标量头 (标量头)  Skalar başı) olarak değiştirilmiştir.

Ödül modelinin büyüklüğü çok küçük: 175B'nin Ödül GPT,6B için yeterince yeterlidir.

### 阶段 3:带 KL 惩罚的 PPO(PPO KL cezası ile)

定义以下目标函数:

```math
J(\pi) = \mathbb{E}_{x \sim D,\, y \sim \pi(\cdot \mid x)} \big[ r(x, y) \big] - \beta \, \mathrm{KL}\big(\pi(\cdot \mid x) \,\|\, \pi_{\text{SFT}}(\cdot \mid x)\big)
```

PPO'yu en fazla kullanmak için hedef alın.`pi`偏离SFT 策略过远──没有这个项,优化器就会找到对抗样本 (对抗样本)                                                                                                                                                                                                                                                

KL'de bir sayı var .`beta`RLHF'de en önemli süper parametre ise, SFT'nin geliştirilmesini aşamaz.

### 对齐税 (Aynama vergisi)

 RLHF  sonra, model daha insan tercihine sahip, ancak standart基准测试 (Benchmark) SquAD、HellaSwag 和 DROP'da performans çöküşü ortaya çıktı.

```math
J_{\text{ptx}}(\pi) = J(\pi) + \gamma \, \mathbb{E}_{x \sim D_{\text{pretrain}}} \big[ \log \pi(x) \big]
```

PPO-ptx, daha sonra standart bir uygulama haline geldi.

### 结果(Netice)

Yaklaşık %70'de, işaretçi, 175B'nin temel GPT-3 yerine 1.3B'nin InstructGPT ((SFT + RM + PPO-ptx) tercih eder.

1. Düzleşme) ve yetenek (ücret) farklı boyutlarda. 175B modelinin yetenekleri daha güçlü, 1.3B modelinin yetenekleri daha yüksek, etiketteci tercihleri ise daha yüksek.
2. 能力下限由基础模型决定──你不能通过RLHF 让基础模型知道它从未见过的事实──

### Neden bu aşama 18'in referans noktasıdır?

Sonraki derslerdeki her eleştirin, bu akış su hattının bir kısmına yöneliktir, buna ödül投机 (dünyada ödül投机) (II. ders)  doğrudan tercih optimize edilmesi (Direct Preference Optimization,DPO,III. ders) (Sykophancy,IV. ders) 宪法式 AI (Divansional AI,CAI,V. ders) 潜伏智能体 (潜伏智能体)  Uykucu ajanlar,V. ders)  ve hazırlıklı taklitli Alignment faking,V. ders)  ödül投机 (dünyada ödül投机)  İkinci aşama;DPO,II. bölüm  Üçüncü aşama;CAI  insan işaretleyicisi yerine; açıklama  İşçi tarafından önyargılı sinyaller sağlanmaktadır;  Yapay  Yapay  Bu aşamaları tamamen çevirebilmeniz mümkün değildir.

```figure
al-instruct-pipeline
```

## 实际应用(Use It)

`code/main.py`Oyuncak tercihleri verileri kullanarak bu üç aşamaları simgelemiştir. Basis strateji bir hareketle {A, B, C} üzerinde bir değişiklik göstermiş bir para ile eşittir. 1. aşama SFT'nin 200 个提示词 üzerinde simgeleyen bir işaretçi hareketine benzer. 2. aşama 500'den oluşan bir sıralama uyarı Bradley-Terry  ödül modeli üzerine dayanmaktadır. 3. aşama basitleştirilmiş PPO 更新ı uygulayarak, KLFT stratejisinin  cezalarına katılır.

需要观察的内容:

- Benzetmek`beta = 0.1`ile`beta = 0.0`Ödül yolları:
- 观察 $\mathrm{KL}(\pi \Vert \pi_{\text{SFT}})$                                                                                                                                                                                                                                                              
- Son hareket dağılımıyla işaretçi tercihinden daha iyi.

## 交付成果(Gemiş Yap)

本课生成 `outputs/skill-instructgpt-explainer.md` RLHF 流水线描述或论文摘要, üç aşamada hangi aşamada değişiklik yapıldığını belirler, her aşamada hangi kaybı işlevi kullanılır ve KL 惩罚或等效的正则化项 (KLHF 流水线描述或论文摘要)                                                                                                                                                                                                                             

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ Yapılandırma`beta = 0.0`, Rapor yürütmek 200 kez PPO 更新后的动作分布──用一段话解释寻模行为──

2. 修改奖励模型,使它对动作B 存在 +0.5 的偏置,以模拟奖励缺陷──使用 `beta = 0.1`运行 PPO──KL 惩罚能否阻止策略利用这个偏置? 当 `beta`Bu kullanım ne zaman ortaya çıkmaya başladı?

3. 阅读 Ouyang等人的论文(arXiv:2203.02155)图 1──分别运行 1、5、20、100次 PPO 更新,并对 SFT 模型测量偏好,复现标注员偏好曲线──

4. 论文第 4.3 节报告,1.3B'nin InstructGPT'nin yaklaşık %70'inde 175B'nin GPT-3'den üstün olması neden gizli üretim önerisi kelimelerindeki kazanç oranının, etiketçi tarafından kendi yazılan önerilere göre daha yüksek olması gerekir?

5. Aynı tercih verilerinde, PPO 損失ı DPO olarak değiştirilmiştir.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 监督微调（SFT） | “指令微调” | 第 1 阶段：在提示词与回答对上使用交叉熵进行微调 |
| 奖励模型（Reward model） | “RM” | 以（提示词，回答）为输入的标量回归器，在成对标签上使用 Bradley-Terry 损失训练 |
| Bradley-Terry | “成对偏好损失” | $-\log \sigma(r_w - r_l)$；将成对排序转化为二分类 |
| KL 惩罚（KL penalty） | “正则化项” | `beta * KL(pi \|\| pi_SFT)`，使强化学习策略保持在 SFT 锚点附近 |
| PPO-ptx | “混入预训练的 PPO” | 将一部分预训练对数似然加入 PPO 目标，以抵消对齐税 |
| 对齐税（Alignment tax） | “RLHF 性能退化” | RLHF 之后，在非 RLHF 目标的标准基准测试上出现的性能下降 |
| 标注员偏好（Labeler preference） | “真实值” | 人类排序的样本；奖励模型是它的统计代理，而不是“人类价值观”的统计代理 |

## 延伸阅读(Daha Fazla Okumak)

- [Ouyang 等：通过人类反馈训练语言模型遵循指令（Training language models to follow instructions with human feedback，arXiv:2203.02155）](https://arxiv.org/abs/2203.02155):InstructGPT 论文, is后续所有RLHF 流水线的基础──
- [Stiennon 等：从人类反馈中学习摘要生成（Learning to summarize from human feedback，arXiv:2009.01325）](https://arxiv.org/abs/2009.01325)RLHF'yi öne süren araştırmaların öne sürülmesi için kullanılır.
- [Christiano 等：从人类偏好中进行深度强化学习（Deep reinforcement learning from human preferences，arXiv:1706.03741）](https://arxiv.org/abs/1706.03741)İlk olarak, iyi bir öne çıkmış güçlü bir kimyasal eğitim biçimlendirilmiş bir açıklama.
- [Bai 等：使用 RLHF 训练有帮助且无害的助手（Training a Helpful and Harmless Assistant with RLHF，arXiv:2204.05862）](https://arxiv.org/abs/2204.05862):Antropik 流水线基础上提出的有助无害,有助无害,HH) 扩展
