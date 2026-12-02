# Kendini Temsil Etmek ve TANK:代改进输出(Iteratif Üretim İyileştirmesi)

> Kendini Düzeltmek, Madaan 等人,2023) bir LLM'nin döngü içinde üç rol oynamasına izin vermek: üretmek, karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 03（Reflexion）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- Söylemek için, Self-Refine'ın üç ipucu sözcüğü:生成(Generation)、反(Feedback)、改进(Refine),并解释历史记录为什么对改进提示词重要──
- 解释 CRITIC 的关键认识:没有外部依据时,LLM 的自我验证不可靠──
- Standartlar Kütüphanesi ile Tarih Kayıtları ve Seçilebilir Dış Kanıtlayıcıların Kendini Temizleme Çemberini gerçekleştirmek için kullanılır.
- Bu modelin Antropic'in  değerlendirme cihazları- optimize cihazları  çalışma akımı ve OpenAI Ajanları SDK'nın çıkış koruma mekanizması olarak yerleştirilmesi.

## 问题(Problem)

智能体生成一个接近正确的答案――可能某行代码存在语法错误,可能摘要太长,也可能计划错过边界情况――你希望智能体批评自己的输出,然后修改它――

Kendini Temizlemek, tek bir modelin bunu yapabilmesi için eğitim verisi veya RL gerektirmediğini gösterir. Ancak bir sorun vardır: LLM gerçekleri kendi kendini denetleme konusunda iyi değildir.

Bu iki makale birlikte 2026'da gelişme için kullanılan standart uygulamayı tanımlıyor: üretim, test, dış test kullanmak mümkün olduğunca, geliştirmek, test cihazının geçmesi sırasında durdurmak.

## 概念(Konsep)

### Kendini Temizle ((Madaan 等人,NeurIPS 2023)

Bir LLM, üç rol:

```
generate(task)            -> output_0
feedback(task, output_0)  -> critique_0
refine(task, output_0, critique_0, history) -> output_1
feedback(task, output_1)  -> critique_1
refine(task, output_1, critique_1, history) -> output_2
...
反馈为 "no issues"（没有问题）或预算耗尽时停止。
```

关键细节:`refine`能看到全部历史,即所有前前输出和评论意见,因此不会重复错误;;论文做消融实验;;Ablation:

Ana Sonuç: Matematik ̊kod ̊首字母缩略词 ̊对话 vb. 7 ̊ görevlerde, ortalama mutlak yükselme 20 ̊ yüzde puan, test modeli GPT-4 ̊ içerir.

### KRITİK(Gou 等人,arXiv:2305.11738,v4,2024 年 2 月)

Kendini Temizlemenin zayıf noktası LLM'nin kendi değerlendirmesi tarafından yapılan bir adımdır. Gerçeklik teorisine karşı, bu güvenilir değildir, çünkü hayal onun üretmekte olan modelini görüyor ve genellikle çok ikna edici bir güçte olacaktır.`feedback(task, output)`替换为 `verify(task, output, tools)`, içinden `tools`İçeriyor:

- Gerçekte bir arama motoru kullanıyor.
- Doğru kod açıklayıcı kullanıyor.
- - Bilgisayarı kullanıyor.
- 领域专用验证器,如单元测试、类检查器和代码检查器(Linter)。

Testörler, araçların sonuçlarına dayanarak yapısal eleştirilere, geliştiricilere ve bu görüşlere dayanarak yeniden yazılmaya yönelik bir testör oluşturur.

Önemli sonuç:Critic, gerçeklik görevlerinde Self-Refine'den üstündür, çünkü eleştirilerin dış bir temeli vardır.

### 停止条件 (Stop koşulı)

两种常见形式:

1. **验证器通过（Verifier passes）。**Dış Test Returns Success. ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️   ️ ️ ️ ️  ️ 
2. **没有反馈（No feedback issued）。**模型说输出没问题──成本较低,但不可靠;应搭配最大代次上限──

2026 yılının belirlenmiş uygulaması ise iki 验证器通过 OR 模型认为没问题 AND iterations >= 2 OR iterations >= max_iterations 时停止──

### 评估器-优化器(Evaluator-Optimizer,Anthropic,2024)

Anthropic, 2024 yılının 12 ayında bir makalede, beş çalışma akım modüsünden biri olarak sınıflandırılacak.

- 评估器(Evaluator):为输出评分并生成批评意见。
- 优化器(Optimizer):

循环直到评估器判定通过──这就是人类表述下自精/CRITIC──人类补充的关键工程细节是:评估器与优化器的提示词应明显不同,避免模型只是不加审查地认可自己──

### OpenAI Ajanlar SDK 输出防护机制(çıkış koruyucu perdeler)

OpenAI Ajanlar SDK'nin  çıkış koruma mekanizması bu modelini sunması.`OutputGuardrailTripwireTriggered`, output is rejected,智能体可以重试;;防护机制可以调用工具,采用Critic风格;也可以是纯函数,采用自精风格;;

### 2026 yılının tuzakları

- **盲目认可循环（Rubber-stamp loop）。**Aynı modelle aynı tip kelimesi biçiminde üretilme ve eleştirilme, 我觉得不错── 使用不同的结构的提示词,或使用更小的模型负责评论──
- **过度改进（Over-refinement）。**Her gelişme için geç ve sözcük kullanımı arttırılır.
- **在简单任务上使用 CRITIC。**⇒ Dış test cihazı yokken, CRITIC 会退化为自精;

```figure
self-refine
```

## 动手实现(Build It)

`code/main.py`Oyuncak görevinde kendini temizleme ve eleştirel: Temel üzerine kısa bir proje simgesi listesi oluşturmak.

组件如下:

- `generate`:脚本化生成器。
- `feedback`:LLM 式自我批评──
- `verify_external`:Critic 式有依据的验证器──
- `refine`Tarih kayıtlarına göre yeniden yazıldı:
- 停止条件: testörden geçmek veya en fazla 4 kez 代に ulaşmak

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

ÖZÜ-TÜZELEME ve TÜZELEME ile karşılaştırın. ÖZÜ-TÜZELEME ve TÜZELEME için yapılan çalışmaları.

## 实际应用(Use It)

Antropic'in değerlendirme makinesi-optimizeci, Claude'un dil açıklamasına uygun olan bu modelle kullanılmıştır. OpenAI Ajanları SDK'nin çıkış koruma mekanizması CRITIC biçimindedir, çünkü koruma mekanizması araçları kullanabilir.

## 交付成果(Gemiş Yap)

`outputs/skill-refine-loop.md`Görev biçimlerine göre, test cihazının kullanılabilirliği ve bütçe konutlandırma değerlendirme cihazı-optimizeci döngüsü, doğum yapım cihazı, değerlendirme cihazı veya test cihazı  optimizer önerileri ve durdurma stratejisi

## 练习(Eğitimler)

1. Estimasyonlar = 1 运行玩具示例──CRITIC Daha yardımcı oldu mu?
2. Dış tescilciyi gürültüye bürüklü bir versiyona dönüştürmek, %30'luk sahte pozitiflik üretir.
3. 实现生成器和批评器使用不同模型的变体:大模型生成,小模型批评── aynı modeli kullanmaktan daha iyi midir?
4. 阅读Critic 第 3 节(arXiv:2305.11738 v4) ❖说出三类验证工具,并分别举例──
5. OpenAI Ajanları SDK'sını`output_guardrails`映射到Critic's verifier role──SDK 哪些地方做错了,哪些地方做对了?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Self-Refine | “会修正自己的 LLM” | 单模型中的生成 -> 反馈 -> 改进循环，带历史记录 |
| CRITIC | “以工具为依据的验证” | 用外部验证器替代反馈，如搜索、代码、计算器、测试 |
| 评估器-优化器（Evaluator-Optimizer） | “Anthropic 工作流模式” | 两个角色：评估器评分、优化器修改，循环到收敛 |
| 输出防护机制（Output guardrail） | “事后检查” | 智能体产生输出后运行的 OpenAI Agents SDK 验证器 |
| 验证步骤（Verify step） | “批评阶段” | 关键决策在于使用外部依据还是自我评分 |
| 改进历史（Refine history） | “模型已经尝试过什么” | 将先前输出和批评意见前置到改进提示词；去掉后质量会崩塌 |
| 盲目认可循环（Rubber-stamp loop） | “自我赞同故障” | 同提示词批评只返回“看起来不错”，用结构不同的提示词修复 |
| 停止条件（Stop condition） | “收敛测试” | 验证器通过 OR 没有反馈 AND 迭代上限，绝不只用单一条件 |

## 延伸阅读(Daha Fazla Okumak)

- [Madaan 等人，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651)Klasik makale:
- [Gou 等人，CRITIC（arXiv:2305.11738）](https://arxiv.org/abs/2305.11738): ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Bu nedenle, bu işlerin bir parçası olarak,
- [OpenAI Agents SDK 文档（Docs）](https://openai.github.io/openai-agents-python/):将输出防护机制用作 CRITIC 式验证器──
