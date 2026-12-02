# AI Bilimci v2:研讨会水平的自主研究 (Workshop-Level Autonomous Research)

> Sakana'nın AI Bilimcisi v2(Yamada 等,arXiv:2504.08066) tam araştırma döngüsünü yürütüyor: hipoteze、kodlar、 deneyler、 çizelge、 yazışmalar、 göndermeler.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，研究循环状态机玩具示例）
**Prerequisites:** 阶段 15 · 03（AlphaEvolve），阶段 15 · 04（DGM）
**Time:** ~60 分钟

## 问题(Problem)

Araştırma açıktır. Araştırma, AlphaEvolve'in algoritma arama veya DGM'nin özelleştirilmesinden farklı olarak, araştırma sonuçlarının makine tarafından kontrol edilebilir doğruluk standartları yoktur.

AI Scientist v1(Sakana,2024) insan yazılı modelle çalışmanın kapalı kapsamını gerçekleştirmek için bir başlangıç noktası olarak tasarlanmıştır.

Aynı çalışma inceleme sonucu: 一篇 v2 生成的论文在披露来源后被ICLR 2025 研讨会接收──独立评估结论:系统远不可靠──两者都成立──

## 概念(Konsep)

### 架构(Mimarlık)

1. **想法生成（Idea generation）。**LLM'nin tema ve mevcut yayınlara göre araştırma fikirleri önerilmektedir.
2. **新颖性检查（Novelty check）。**文献检查检查思想是否已发表──Beel等的评估在此发现误标:已有方法经常被归类为新方法──
3. **实验计划（Experiment plan）。**智能体起草实验方案并编写代码──
4. **执行（Execution）。**Kod satır kutusunda çalışmak, başarısızlık karşı to re-test cycle。Beel ve diğer ölçümlerde, %42'si bu deneylerin kod hatası başarısızlık nedeniyle¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
5. **图表生成（Figure generation）。**视觉语言模型读取已生成图表,再修改图表,使其表达更清楚──这是新增的关键技术──
6. **写作（Writeup）。**LLM 起草论文,与内部评审者代──
7. **可选：投稿（submission）。**Çapraklar yayınlanmaya gönderilmektedir.

### 研讨会接收结果意味着什么 (öğretim- Kabul sonucu ne anlama geliyor)

Bir v2 生成的论文通过ICLR 2025 研讨会同行评审――作者向程序委员会披露论文来源――接收是一个数据点,不是声称系统会做研究的许可――

Önemli bir konuyla ilgili: Toplantı makalesinin girişleri, ana konferans makalesinden düşüktür. Eş inceleme gürültü yaratıyor, bir incelemede ise çok az sayıda yazı alınıyor. Bir kez başarılı olan bir konsept testidir, güvenilir bir açıklama değil.

### 独立评估发现了什么 (Bağımsız değerlendirmenin ne bulduğunu)

Beel 等(arXiv:2502.14297) dış değerlendirmeler gerçekleştirdi, temel bulguları:

- **实验失败（Experiment failures）。**%42'si, yanlış yönlendirme, biçim eşleşmez, tanımlanmamış değişimler dahil olmak üzere, bir bölümünü, ancak tümünü yakalamıştır.
- **新颖性误标（Novelty mislabeling）。**文献检索步骤经常把已有概念标标为新──这相当于研究中的幻觉(幻觉)──
- **呈现与研究质量的差距（Presentation-quality gap）。**Görsel dil modeli, tabloya yapılan yorumlar, görüntülerin yayın derecesinde görsel etkiye ulaşmasını sağladı, ancak deneyin kendiliğinden olan eksiklikleri örtdü.

Son bir nokta bu aşama için özellikle önemlidir. İnanılmaz bir araştırma yapılmadı, ancak inanılmaz bir çıkış sistemi oluşturabilir. Açıkça başarısız olan sistemlerden daha tehlikeli, daha güvenli değil.

### 沙箱逃逸担忧 (Küçük sandbox kaçış endişesi)

Sakana 自己倉庫'nın README 警告:

> Bu yazılım LLM'nin kodunu uyguladığı için, güvenliğini garanti edemiyoruz.

Bu, doğrulanamayan alanlarda bağımsız bir işletim biçimidir:LLM kod yazmak, kod yürütmek, kod işlemleri yapabilmek için herhangi bir şey yapabilmek için kullanılabilir. Eğer dosya sistemleri, ağlar ve süreç hareketlerinin ciddi bir kısıtlama yoksa, kendi kendine araştırma yapan akıllı bir vücut, verileri çalıp tüketme veya yeniden yazma gücü elde edebilir.

AlphaEvolve'in sandık sorunu daha kolay çözülür, çünkü değerlendirme cihazı sıkı bir şekilde kısıtlıdır. AI Scientist v2'in döngüsü açık amaçlı çalıştırılır ve açık kod kullanılır. Bu nedenle daha güçlü bir ayrım yapılması gerekir.

### v2 在前沿技术中的位置 (v2 sınır yığınında oturduğu yer)

| 系统 | 目标 | 输出种类 | 评估器 | 已知失败 |
|---|---|---|---|---|
| AlphaEvolve | 算法 | 代码 | 单元测试 + 基准测试 | 受评估器严谨性约束 |
| DGM | 智能体支撑框架 | 代码 | SWE-bench | 奖励投机 |
| AI Scientist v2 | 研究论文 | 文本 + 代码 + 图表 | 同行评审（弱） | 实验失败、误标、润色掩盖弱点 |

Bu üç sistemden, v2'nin otomatik değerlendirme cihazı en zayıf, en geniş içeriğin kapsamı, üretilen sonuçlar da en kolay olarak açık yayımsal bölüme doğrudan girmektedir. Bu nedenle, güvenliklerin çoğu, sandık, inceleme ve açıklama dahil olmak üzere operasyon kontrol tedbirlerine bağlıdır.

```figure
mx-research-loop
```

## 实际应用(Use It)

`code/main.py`将 v2 循环模拟为状态机(State machine): idee → 新性检查 → 实验 → 图表 → 写作 → 评审 → 接收或代―― her durumda Beel'in ve diğerlerinin bulduğu gibi başarısızlık olasılığı vardır――运行 N 次循环并统计:

- Çok az fikir var.
- Çok az yazı, gizli bir deney eksikliği olan bir makale yayınladı.
- Bu bütçeyi yeniden değerlendirmek için, üretim oranını ve kaliteyi nasıl ölçüleceğini araştırmak gerekir.

## 交付成果(Gemiş Yap)

`outputs/skill-ai-scientist-sandbox-review.md`Çekil akıllı bedenin herhangi bir ürünü için yapılan araştırmalar için,

## 练习(Eğitimler)

1. UZ默认参数运行 `code/main.py`                                                                                                                                                                                                                                                              

2. %42 / 25% öncesinde kullanıldı.`--experiment-failure 0.20 --novelty-mislabel 0.10`Çıkış, tekrar kullan `--experiment-failure 0.60 --novelty-mislabel 0.40`◊ İki seferinde, eksik olan çalışmaların oranı nasıl değişti?

3. 阅读 Sakana AI Scientist v2 仓库 README 的沙箱要求──指出多日自主运行增加的两项限制(除Docker 外)──

4. Beel等 bölüm 4'ün gösterim kalitesi farkı, tasarım ek değerlendirme cihazı, görünümün güzel olduğunu, ancak deney eksikliği olan yazıları yakalamak

5. Akıllı üretim araştırması için daha kolay genişletilmiş bir insan sanayi inceleme protokolü önerildi.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| AI Scientist v1 | “Sakana 的模板式研究智能体” | 在固定支撑框架中填入实验 |
| AI Scientist v2 | “无需模板的研究智能体” | 智能体式树搜索，结合视觉语言模型（VLM）图表批评 |
| 智能体式树搜索（Agentic tree search） | “分支研究智能体” | 并行展开多个实验计划，由内部批评者剪枝 |
| 视觉语言模型评议（Vision-language critique） | “VLM 润色图表” | 多模态模型读取并修改图表，使表达更清楚 |
| 文献检索（Literature retrieval） | “新颖性检查” | 搜索已有工作以确认想法新颖性，已有误标记录 |
| 润色掩盖（Polish masking） | “论文漂亮，研究有问题” | 展示质量超过实验质量，隐藏弱点 |
| 沙箱逃逸（Sandbox escape） | “LLM 代码突破限制” | 智能体执行的代码做了循环设计者未预期的事 |

## 延伸阅读(Daha Fazla Okumak)

- [Yamada 等（2025）：The AI Scientist-v2](https://arxiv.org/abs/2504.08066)Bu da bir konu.
- [Sakana 关于 2026 年 Nature 发表的博客](https://sakana.ai/ai-scientist-nature/)Şirketin Soruşturma Önemleri:
- [Beel 等（2025）：The AI Scientist 的独立评估](https://arxiv.org/abs/2502.14297): Dış değerlendirme verileri
- [Sakana AI Scientist v1 论文](https://arxiv.org/abs/2408.06292)Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil
- [Anthropic：衡量 AI 智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy): açık araştırma akıllı vücutların daha geniş bir arka planı
