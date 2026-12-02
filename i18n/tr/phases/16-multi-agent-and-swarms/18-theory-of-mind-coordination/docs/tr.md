# 心智理論与涌现协调 (Akıl ve Çıkış Koordinasyonu Teorisi)

> Li 等人(arXiv:2310.10701) gösterdi,协作式文字ゲーム中的 LLM 智能体会表现出**涌现的高阶心智理论（Theory of Mind，ToM）**, yani diğer akıllı bedenin üçüncü akıllı bedenin inancı görüşünü düşünerek, ancak yukarıdaki yazılı yönetim ve hayal sorunları nedeniyle, uzun süre planlamalarda başarısız oldu.**只有**ToM 提示 koşulları, kişilik ile ilişkili ayrım ve hedef yönlendirme ile tamamlanır; düşük kapasiteli LLM sadece sahte bir ortaya çıkış ortaya çıkar. Yani, koordinasyonların ortaya çıkışı, teklif koşullarına ve modellerine bağlıdır, ücretsiz değildir. Bu ders, bir en azlaştırılmış ToM 感知智能体, 提示 koşullarında, Riedl 2025 协议 ölçüm koordinasyon farkına göre yürütülen işbirliği görevlerini gerçekleştirir.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 07 心智社会与辩论（Society of Mind and Debate）, Phase 16 · 17 生成式智能体（Generative Agents）
**Time:** ~75 分钟

## 问题(Sorun)

Çoğu akıllı vücut koordinasyonu genellikle çok garip görünebilir: akıllı vücut分工、预判彼此行为、避免重复工作──通常, bu 涌现只是提示工程的产品:有人告诉智能体要协调──移除提示,协调也随之消失──

Riedl'in 2025 yılındaki bulguları daha sert: kontrol altında, sadece akıllı düşünceler**其他智能体的心智**(ToM), koordinasyon sadece ortaya çıkacaktır.                                                                                                                                                                                                                                                          

Bu ders, inanç hakkında düşünme, bir akıl akıllı vücut oluşturma ve gerçek koordinasyon ile önerilerin paketlenmesinin farkını ölçme gibi belirli bir yetenek olarak görülecek.

## 概念(Könce)

### ToM 的含义(ToM ne anlama geliyor)

发展心理学:3 岁儿童认为任何人的内心世界都与自己一样――5 岁儿童理解别人有不同的信仰――7 岁儿童会推论关于信仰的信念――她认为我觉得球在杯下面)──这些分别是零阶段,一阶段和二阶段 ToM──

LLM 智能体 için,TM'nin aşama sayısı aşağıdaki yeteneklere karşı:

- **零阶（Zeroth-order）：**没有别人模型――智能体只根据自己的观察行动――
- **一阶（First-order）：**Zeki bedenler diğer zeki bedenlerin inançlarını oluşturur.
- **二阶（Second-order）：**智能体对递归信念建模──Alice 认为 Bob 相信 X──

Li  et al. 2023 yılında bulmuştur, işbirliği oyunlarında LLM 智能体会涌现一阶和二阶ToM, ancak performansının görev aralığı büyüme ve iletişim güvenilmez ve düşüşle birlikte.

### Sally-Anne 测试简介(Sally-Anne testi, kısaca)

1985 yılında ortaya çıkan yanlış inanç test: Sally Bir taş taş taşır bir kutu A 后离开。Anne bir taş taş taşır bir kutu B。 Sally tekrar gelir sonra nerede bulur?

GPT-4 时代'deki LLM 能通过直白表述的萨利-安妮类测试──当叙事长时间,场景多次变化或问题间接表达时,它们会失败──这是2026年生产级 LLM 中 ToM 的实际状况──

### Riedl'ın koordinasyon ölçümü)

Riedl(arXiv:2510.05174) grup boyutlu test:N 个智能体、一个协作目标、多种提示条件──测量内容包括:

1. **身份关联分化（Identity-linked differentiation）。**智能体 zamanla sabit bir rol farkı oluşturuyor mu?
2. **目标导向互补（Goal-directed complementarity）。**智能体的行动是否互补 (BİRİ) 智能体的行动是否互补 (BİRİ) 智能体的行动是否互补 (BİRİ) 智能体的行动是否互补 (BİRİ) 智能体的行动是否互补 (BİRİ) 智能体的行动是否互补 (BİRİ) 智能体的行动是否互补 (BİRİ) 智能体的行动是否互补 (BİRİ) 智能体的行动是否互补 (BİRİ) 智能体的行动是否互补 (BİRİ) 智能体的行动是否互补 (BİRİ) 智能体的行动是否互补 (BİRİ) 智能体的行动是否互补 (BİRİ) 智能体的行动是否互补 (BİRİ) 智能体的行动是否互补) 智能体的行动是否互补 (BİRİ) 智能体的行动是否互补 (BİRİ) 智能體的行动是否
3. **高阶协同效应（Higher-order synergy）。**统计测量群体, herhangi bir altıncı elde edemeyeceği sonuçları gerçekleştirmiş mi?

Sonuç: Sadece TOM 提示 koşullarında, bu üç gösterge sadece tümüyle temel çizgiden yüksek sinyal üretir. ToM 提示 olmadan, orta yetenek modelinin göstergesi 随机水平 yakınında bulunur.

### koordinasyon假象 (Koordinasyon yanılsısı)

Eğer istatistik kontrolü yoksa, gösterilerdeki 涌现协调 genellikle şunları yansıtır:

- Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öneriler: Öner: Öner: Öneriler: Öner: Öner: Öner: Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Öner Ö
- 观察者偏差 (observer's bias)
- Başarılı bir seçim yapma kaydı.

Üretim sistemi, ölçülebilir sinyal olmadığı durumlarda surge coordinated, review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review review re

### En ufak bir ToM 感知智能体 (A minimal ToM-aware agent)

结构:

```
智能体状态：
  own_beliefs:    {智能体相信的事实}
  other_models:   {other_agent_id -> {beliefs_the_agent_attributes_to_them}}
  actions_last_N: [其他智能体的行动历史]

观察更新：
  - 根据直接观察更新 own_beliefs
  - 根据对方的行动与先前信念更新 other_models[agent_id]

行动选择：
  - 枚举候选行动
  - 对每个候选，根据所建模的信念，预测其他各智能体下一步会做什么
  - 在这些预测下，选择使联合结果最大化的行动
```

`other_models`属性就是 ToM 状态──一阶 ToM 只有保留一层──二阶增加 `other_models[i][other_models_of_j]`, yani akıllı bedenin akıllı bedenin nasıl görüleceğine inanıyorum.

### 长程任务为何造成损害 (Uzun ufuk neden ağrıyor)

Li 等人 şunları kaydetti: Ünlü kısıtlamalar akıllı bedenin hangi inancı kime ait olduğunu unutmasına neden olur.

论文及 20242026 yıl sonrası araştırma kayıtlarının çözümü yöntemleri şunları içerir:

- **在提示中显式呈现 ToM 状态（Explicit ToM state in the prompt）。**Kullanım biçimi:`{agent_id: belief_list}`❖ Zorla soruşturma süreci, kimlik ve inançların bağlanmasını korumak.
- **缩短推理链（Shorter reasoning chains）。**減量 更新次数,以降低幻觉累积──
- **外部 ToM 存储（External ToM store）。**LLM'de, her turda sadece ilgili bölümler yer alır.

### ToM içinde üretim ortamında başarısızlık olayı (ToM üretiminde başarısız olduğu yer)

- **对抗环境（Adversarial settings）。**Daha iyi bir akıllı vücut daha kolay kullanılabilir.
- **异构团队（Heterogeneous teams）。**Model farklı olduğunda, bir karşıya uygulanabilir ToM model genişletilmez.
- **依赖真实事实的任务（Ground-truth-dependent tasks）。**İnançlara dikkat et; eğer doğruluk gerçeklere bağlıysa, dikkat dağıtılabilir.

### 能够实际测量的协调 (Gerçekte ölçebileceğiniz koordinasyon)

判断团队协调 gerçek varlık değil de gösteri paketlemenin üç pratik sinyalini:

1. **随时间保持互补（Complementarity over time）。**Çok döngülü görevler içinde, akıllı bedenin hareketleri birbirinden üstesinden gelmeyen alt görevleri kapsar mı?
2. **预判（Anticipation）。**智能体 A T+1 döngüsünün hareketine bağlı mıdır, B'nin T+2 döngüsünün hareketine dair doğru bir öngörüme bağlı mıdır?
3. **纠正（Correction）。**Bir T'de yanlış okurken B'nin inancı, A'nın T+2'de yanlış düzeltilmesi mi gerekir?

Bu sinyaller, tarih kayıtları olan çok akıllı sistemlerde ölçülebilir.

```figure
sw-theory-of-mind
```

## 动手构建(Build It)

`code/main.py`实现了:

- `ToMAgent`Bu nedenle, bu, kendi inançlarını takip etmek ve diğer akıllı bedenlerin inanç modellerini takip etmek için kullanılır.
- Bir işbirliği görevi: Üç akıllı vücut üç kutudan üç emir toplamalıdır; her kutu bir emir taşıyabilir. Akıllı vücut iletişim kuramaz, sadece birbirinin hareketlerinden karar verebilir.
- 两种配置:`zeroth_order`(Barsı)`first_order`(Tüm inanç modeline sahip)
- 200 kez yapılan testlerde ölçüm tamamlama oranı, tekrarlama oranı, iki akıllı vücut aynı kutuyu seçerek ortalama tamamlama sıra sayısı.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:零阶智能体的工作重复率约35%,试验的试验的重复率约60%10轮内完成──一阶 ToM 智能体的重复率约5%;完成率约95%──两者的差就是可测量的协调效应──

## 实际使用(Yapın)

`outputs/skill-tom-auditor.md`Bu, bir çok akıllı sistemin ortaya çıkış koordinasyonunun becerilerini kontrol eder.

## 交付上线(Gemiş Ol)

协调主张检查清单:

- **对照条件（Control condition）。**提供一个没有协调提示的系统版本,并测量两者──
- **统计检验（Statistical test）。**Seçilen gösterge üzerinde sistem ve kontrol grup arasındaki fark,`p < 0.05`- Görkemli mi?
- **互补性度量（Complementarity measure）。**Zamanla değişen hareketlerin ölçülmesi, sadece son başarıyı görmektir.
- **失败案例日志（Failure-case log）。**Zeki organ koordinasyon hata olduğunda, durumun nasıl?
- **模型能力披露（Model-capacity disclosure）。**Eğer daha küçük bir modelde sonuçlar kaybolursa, açıkça belirtilmelidir.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ Birinci aşamada tekrarlama oranının yaklaşık 7 kat azalmasını onaylamak. 5 akıllı beden ve 5 kutuya genişlemeden sonra fark hâlâ var mı?
2. 实现二阶 ToM(智能体 A 为 B 对 C 的看法建模) ――
3.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              **幻觉（hallucination）**Bu bir aşama performansını ne kadar düşürecek?
4. 阅读 Li 等人的论文(arXiv:2310.10701)。复现长程退化发现:当轮数从10 增至30 时,一阶 ToM'in göstergesi nasıl değişti?
5. 阅读 Riedl 2025(arXiv:2510.05174)──在模拟日志上实现高阶协同效应统计量──没有ToM 提示条件时,该效应是否存在?

## 关键术语(Key Terms)

| 术语 | 直观理解 | 定义 |
|------|----------------|------------------------|
| 心智理论（Theory of Mind） | “理解他人的心智” | 为另一智能体的信念建模的能力，按阶数（0、1、2+）分级。 |
| Sally-Anne 测试（Sally-Anne test） | “错误信念测试” | 源于 1985 年发展心理学；LLM 能通过简单版本，但在复杂版本中失败。 |
| 一阶 ToM（First-order ToM） | “A 相信 X” | 为另一个体关于事实的信念建模。 |
| 二阶 ToM（Second-order ToM） | “A 认为 B 相信 X” | 递归地加深一层建模。 |
| 身份关联分化（Identity-linked differentiation） | “随时间稳定的角色” | Riedl 的指标：角色持续存在，而非随机变化。 |
| 目标导向互补（Goal-directed complementarity） | “不重叠的行动” | 智能体瞄准不同子任务，而非同一个。 |
| 高阶协同效应（Higher-order synergy） | “群体超越任何子集” | Riedl 用来衡量真实协调的统计量。 |
| 协调假象（Coordination illusion） | “看起来协调” | 经提示包装形成的协调表象，没有可测量信号。 |

## 延伸阅读(Daha Fazla Okumak)

- [Li 等：通过大语言模型实现多智能体协作的心智理论（Theory of Mind for Multi-Agent Collaboration via Large Language Models）](https://arxiv.org/abs/2310.10701)Kooperatif oyunlarında ortaya çıkan ToM, ve uzun süreli görev başarısızlık modeli
- [Riedl：多智能体语言模型中的涌现协调（Emergent Coordination in Multi-Agent Language Models）](https://arxiv.org/abs/2510.05174)Toplum boyut ölçüsü; ToM 提示 is the key condition of支效果──
- [Premack 与 Woodruff：黑猩猩是否拥有心智理论？（Does the chimpanzee have a theory of mind?）](https://doi.org/10.1017/S0140525X00076512)"1978 yıl ToM 概念的起源──"
- [Baron-Cohen、Leslie、Frith：自闭症儿童是否拥有心智理论？（Does the autistic child have a theory of mind?）](https://doi.org/10.1016/0010-0277(85)90022-8):Sally-Anne 论文(1985)。
