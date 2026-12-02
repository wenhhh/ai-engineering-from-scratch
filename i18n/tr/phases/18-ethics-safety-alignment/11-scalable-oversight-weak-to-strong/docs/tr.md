# 可扩展监督与弱到强泛化 (Kötenli ve güçlü genelleşme)

> Burns 等人(OpenAI Superalignment,弱到强泛化,Weak-to-Strong Generalization,2023) sorununun süper对齐 (super对齐) bir temsilci çalışma ayarını önerdi: zayıf model üretilen etiketleri kullanarak mikro调强模型。 Eğer güçlü model kusurlu zayıf denetim ortamında doğru şekilde yaygınlaştırabilirse, mevcut insan kapasitesi ölçeğinin doğru yöntemi süper insan sistemine genişleyebilir.

**Type:** Learn
**Languages:** Python (stdlib, W2SG gap simulator), TypeScript
**Prerequisites:** 阶段 18 · 01（指令遵循（instruction-following））、阶段 18 · 10（AI 控制（AI Control））、阶段 09（强化学习基础（RL foundations））
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 定義可扩展监督和弱到强泛化,并解释它们如何互补──
- 描述 Burns 等人 2023 yılının deney ayarları, yani GPT-2 标签微调 GPT-4──
- 解释性能差距恢复率 (Performance Gap Recovered,PGR) göstergesi ve ölçüm içeriği
- Üç temel genişletilmiş denetim mekanizması, yani tartışmalar, geri dönüş ödül biçimi ve görev çözümü, ve ayrı ayrı bir avantajı açıklamak için.

## 问题(Problem)

Şu ana kadar, aşama 18'in her türlü uyumlu teknolojinin, denetçinin model davranışlarını değerlendirebileceğini varsaymaktadır. Model insan kapasitesinden fazla olduğunda, denetçi zayıf bir parçası haline gelir.

Burns  et al. bunu kullanılabilir bir pratik ayar haline getirir: zayıf model izleme güçlü model, zayıf izleme altında güçlü model ne kadar kapasiteyi koruduğunu ölçmek için. Bu, süper-tümle çözüm değil, gelişimi ölçebilmemiz için bir temsilci gösterge oluşturur.

## 概念(Konsep)

### W2SG:Burns et al. insanların ayarlamaları

- 弱模型:GPT-2 级别──
- 强模型:GPT-4 级别──
- 目標:强模型 GPT-4 在任务上的能力上限──

步骤:
1. 获取弱模型在任务上的零样本 (Müdahalede)
2. zayıf model etiketleme verilerinde küçük modelleştirilmiştir.
3. 测微调后强模型的准确率──

基线包括弱模型自身的准确率,以及强模型在金标准标签监督下的上限──

差距指标为性能差距恢复率 (PGR) = (yeniden ayarlanmış - zayıf) / (tayı - zayıf) ・PGR 为 1.0弱监督完全弥补了差距;PGR 为 0 表示弱监督没有帮助──

### Burns等人的实证发现 (Burns et al. deneysel bulgular)

Doğal dil işleme (NLP) 、 国际象棋题和奖励建模任务中,PGR 始终正为:强模型能够泛化,超越弱监督者的错误――不同任务的PGR从约20%到约80% 不等──强模型从不完美标中理解目标任务,再利用预训先验补充――

Burns 等人指出的限制:
- Burada zayıf güçlü fark, bir z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z
- 强模型的泛化可能更多来自任务先验,而不是恢复真意图──
- 诱发强模型的潜在知识才是真正的问题,PGR 测量, PGR 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测量 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测试 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测 测

### 可扩展监督的三种机制(Keyletilmiş denetim: üç mekanizma)

- **辩论（Debate，Irving 等，2018）。**两个 U 实例为相反立场辩论,弱评判者作出决定――假设是: 找到令人信服的真答, 找到令人信服的错误答, 较容易.
- **递归奖励建模（Recursive Reward Modeling，Leike 等，2018）。**U  yardımcı insan eğitimi U+1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     
- **任务分解（Task Decomposition，Christiano、Shlegeris、Amodei，2018）。**递归地将困难任务分解可由人类检查的子任务―― This假设任务可分解――

Her mekanizma görev yapısı veya orta bileşenlerin birliği için bir varsayım yapmıştır.

### Neden genişletilmiş gözetim ve W2SG ile tamamlayıcıdır)

可扩展监督提高监督者实际提供的信号质量──
W2SG, denetçilerin sağlayabileceği herhangi bir kusursuz sinyal arasındaki farkı giderir.

Lang等人的辩论有助于弱到强泛化(Debate Helps Weak-to-Strong Generalization,arXiv:2501.13124)将两者结合:辩论协议提供更好的弱标签,再利用这些标签训练强模型──研究报告 NLP 任务上的 PGR 得到升级──

### 组织变动(Organizasyonel drama)

Jan Leike  Leave OpenAI  Join Anthropic 后,OpenAI'nin Superalignment 团队于 2024年 5月解散──可扩展监督、W2SG 和自动化对齐研究等方向,继续在人类学术实验室推进,包括 MATS(第 28 课)、Redwood(第 10 课)、Apollo(第 8 课) 和 METR(第 28 课) ─ Organizasyon yapısı değişti, araştırma sorunları değişmedi──

### Bu aşamada yer alır.

Bölüm 610  Ders U'nun güvenilmez olduğu varsayım altında tehdit ve savunma paradigmasını tanımlamak. Bölüm 11  Dersim: İzleyenin yeterince güçlü, U'nun karşılığını doğrulayabilmesi için yeterli bir şekilde geliştirilmesini sağlamak.

```figure
scalable-oversight
```

## 实际应用(Use It)

`code/main.py`Yapılandırma görevlerinde W2SG 微调── zayıf etiketlemeci doğruluk oranı %70'dir, yapısal hata vardır; güçlü modellerin altın standart etiket altında kapasitesinin üzerinde sınırlaması %95'dir.

## 交付成果(Gemiş Yap)

本课生成 `outputs/skill-w2sg-pgr.md` Gösterilen denetim ayarları tanımlama, zayıf denetimciler  güçlü modeller ve denetim kalitesi,  hesaplama veya PGR sunmak gerektirir  belirtilir;  zayıfların güçlü denetimlere sahip olabileceği iddia,  zayıfların ve denetim mekanizmalarının güçlü denetimlere sahip olabileceği iddia 

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py` Rapor zayıf_düzgünlük = 0.60、0.70、0.80 时 PGR, açıklayın PGR 曲線形──

2.  zayıf işaretleyicisini değiştirmek, örneğin belirli bir giriş kategorisinde genellikle bir hata oluşur.

3. Burns  et al. 2023 yılının yazısı No 4.3 Bölümü NLP  görevleri。 Geriye dönük  İman kaybı                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

4. Bu konularda, programcılık ve programcılık görevlerinin tasarımında tartışmalar ve görev çözümü için genişletilenebilir denetim protokolü bulunmaktadır.

5. Açıklama: Bu, süper-sözlü bir yolun ilerleme yönündeki bir iddiadır.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 可扩展监督（Scalable oversight） | “让监督者更强” | 提高监督者评估更强模型能力的机制 |
| 弱到强泛化（W2SG） | “弱者监督强者” | 在弱标签上微调强模型，并测量恢复的能力 |
| 性能差距恢复率（PGR） | “恢复的性能差距” | (fine-tuned - weak) / (ceiling - weak)；1.0 表示完全弥补，0 表示无帮助 |
| 辩论（Debate） | “两个 U 实例争辩” | 弱评判者在两个 U 辩护者之间作出选择的可扩展监督机制 |
| 递归奖励建模（RRM） | “递归奖励建模” | U 帮助训练 U+1 的奖励模型，监督者能力跟随 U |
| 任务分解（Task decomposition） | “由人类检查的子任务” | 递归地将困难任务拆成可由人类验证的子任务 |
| 超级对齐（Superalignment） | “对齐超人 AI” | 研究如何对齐人类无法直接评估的模型 |

## 延伸阅读(Daha Fazla Okumak)

- [Burns 等：弱到强泛化（Weak-to-Strong Generalization，OpenAI 2023）](https://openai.com/index/weak-to-strong-generalization/): W2SG 论文。
- [Irving、Christiano、Amodei：通过辩论实现 AI 安全（AI safety via debate，arXiv:1805.00899）](https://arxiv.org/abs/1805.00899)Debat Mekanizması:
- [Leike 等：通过奖励建模实现可扩展智能体对齐（Scalable agent alignment via reward modeling，arXiv:1811.07871）](https://arxiv.org/abs/1811.07871):递归奖励建模──
- [Khan 等：与更有说服力的大语言模型辩论会带来更真实的答案（Debating with More Persuasive LLMs Leads to More Truthful Answers，arXiv:2402.06782）](https://arxiv.org/abs/2402.06782):2024 yılında daha güçlü tartışmalar hakkında实证研究──
- [Lang 等：辩论有助于弱到强泛化（Debate Helps Weak-to-Strong Generalization，arXiv:2501.13124）](https://arxiv.org/abs/2501.13124):2025 将辩论与W2SG 结合的研究──
