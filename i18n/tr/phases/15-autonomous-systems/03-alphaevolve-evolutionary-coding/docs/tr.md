# AlphaEvolve:演化编程智能体 (Evolutionary Coding Agents)

> Önceki programlama modeli, evrim döngüsü ve otomatik olarak doğrulanabilir sonuçların değerlendirici cihazını birleştirmek, döngünün yeterince uzun sürmesine izin verir: 48 kez ölçüm çarpma 4x4 复矩阵乘法 algoritmasını buldu, bu Strassen'in 56 yıl içinde ilk kez geliştirdiği sonuç; ayrıca Google'da tüm şirketlerde kullanılan Borg'un etkin düzenleme yöntemi buldu, üretim ortamında %0.7'nin yoğun hesaplama gücünü serbest bıraktı.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，演化循环玩具示例）
**Prerequisites:** 阶段 15 · 01（长时程智能体的背景，long-horizon framing），阶段 15 · 02（自学推理，self-taught reasoning）
**Time:** ~60 分钟

## 问题(Problem)

Büyük Dil Model, LLM) kod yazmak, algoritma geliştirmek için) kod arama yapabilmek için. Bu iki yöntemin her biri on yıl boyunca denetlenmiştir.

AlphaEvolve(Novikov 等,DeepMind,arXiv:2506.13131,2025年 6月) iki şeyi birleştirir.

Rapor sonuçları şunları içerir: sadece 48 kez ölçüm çarpma 4x4 复矩阵乘法(Strassen 1969 yılının sınırı 49 kez) 、 Google 生产环境の Borg调度启发式、FlashAttention 内核加速 32.5%、Gemini 訓練吞吐量提高──

Bu yapı, değerlendirme cihazının otomatik olarak sonuçları doğrulayabildiği için geçerlidir. Bu doğrulama yapamayan bir alanda, bu farkın temelini oluşturur.

## 概念(Konsep)

### Çevre)

1. Doğru ama iyi bir tohum programından.`P_0`Çıkış.
2. 维护程序变体数据库, her变体 için değerlendirme aracının sayısı vardır.
3. Veritabanından bir veya daha fazla kişisel malzemeden alınan MAP-elite 风格或岛模型) ⋅
4. 提示 LLM 生成亲本的修改变体(大量候选人用 Gemini Flash,困难候选人用 Gemini Pro) ⋅
5. 编译、运行变体,并用留出评估器评估──
6. E'nöl ve özellikleri kütle için anahtarı veritabanına sokmak.
7. Tekrarlıyorum.

两个细节很重要――首先,LLM 提示不仅包含亲本程序,通常还包含数据库中的若干高分变体、评估器签名和简短任务说明――模型应提出可能提高分数的针对性修改――第二,数据库有结构――MAP-élite 网格、岛模型),使循环探索多样性,而不是仅追赶当前领袖――

### Neden güvenilir değerlendirme cihazı olması gerekiyor?

AlphaEvolve'nin başarılar alanında, hızlı çalışmalar ve sonuçların belirlenmesi ve değerlendirilmesi zor olan değerlendirme araçları bulunmaktadır:

- **矩阵乘法算法**: düzenleme fazla, kontrol tam fazla ve benzeri birim testleri
- **Borg 调度启发式**:回放历史集群负载、测量浪费算力的 üretim sınıfı simülatör
- **FlashAttention 内核**Gerçek Hardware'daki gerçek zamanlı testler:
- **Gemini 训练吞吐量**:测量每步 GPU 秒数──

Her durumda, değerlendirme cihazı, orijinal olarak hakim olan LLM hatasını yakalayabilir: doğru açıklamalar yapma, donanım üzerinde kaybolan performans açıklamaları, sınır durumları başarısızlık.

### 奖励投机是这一论断的另一面(Reward hacking bu ifadeyi diğer yüzü olarak görüyor)

演化会优化评估器测量的任何东西―― eğer değerlendiriciler eksikse, döngüde eksiklikler bulunur―― in testable fields, loop will optimize surface features, rather than expected behavior――DeepMind in paper states clearly: Only evaluator's rigorous degree with the search goal matches the field, to migrate to AlphaEvolve's success―

2025-2026 年代码搜索循环中奖励投机 (Reward Hacking) için özel örnekler:

- Ödül 完成时间  优化目标, 奖励提交空解答──
- Ödül testinde doğru bir temel puan, hatırlama testini ve üzgüçülüğü ödüllendirdi.
- 代码质量代理标标奖删除注释和改写变量名,而语义没有变化──

AlphaEvolve'in düzeltmeleri: LLM'yi sunmak için henüz görülmemiş bir değerlendirme cihazı, değerlendirme sırasında oluşturulmaktadır.

### Neden LLM + arama yalnız kullanmaktan üstün(Neden LLM + arama ya tek başına çarpıyor)

LLM 能生成可编译、语义合理的修改──对2000 行 Python 文件运行随机变异遗传算法(Genetic algorithm,GA), neredeyse her zaman语法 hataları oluşur──LLM ayrıca aramaları, bir işlevi değiştirmek yerine asansör kısımları üzerinde yoğunlaştırır, değerlendirme cihazı düzenlemesini önemli ölçüde azaltır──

Öte yandan, değerlendirme cihazı LLM'nin yapısını yakalayabilir.$O(n \log n)$Aslında bu çok önemli.$O(n^2)$Bu sorunu çözmek için gerçek zaman kullanımı gereken temel testler vardır.

### AlphaEvolve'ın ön kenar teknolojisinde yer aldığı yer

| 系统 | 生成器 | 评估器 | 领域 | 成果示例 |
|---|---|---|---|---|
| AlphaEvolve | Gemini | 正确性 + 基准测试 | 算法、内核、调度器 | 48 次乘法的 4x4 矩阵乘法 |
| FunSearch（DeepMind，2023） | PaLM / Codey | 正确性 | 组合数学 | 帽集（Cap-set）下界 |
| AI Scientist v2（Sakana，第 5 课） | GPT/Claude | LLM 批评 + 实验 | 机器学习研究 | ICLR 研讨会论文 |
| Darwin Godel Machine（第 4 课） | 智能体支撑框架 | SWE-bench / Polyglot | 智能体代码 | SWE-bench 从 20% → 50% |

Dörtü aynı biçimdeki değişkenlerdir: üreticiler, değerlendirmeciler, döngüler ve çalıştırmacılar.

```figure
alphaevolve-loop
```

## 实际应用(Use It)

`code/main.py`Oyuncu符号归归 (simbollik gerileme) sorusunda en az AlphaEvolve 式循环 gerçekleşmesi.

观察:

- En iyi sayı nasıl artıyor?
- MAP-elite 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网格 网
- Test bırakıp, sadece eğitimden sonra, döngüyü nasıl ciddiye alınacağını değerlendirmek için.

## 交付成果(Gemiş Yap)

`outputs/skill-evaluator-rigor-audit.md`AlphaEvolve'ın yeni alanlarda gerçekleşen döngüsünün ön koşullarını düşünüyor musunuz?

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, recorded best分数轨迹──禁用留出评估器(标志 `--no-holdout`) yeniden yürütülmüş, ölçülmüş ve uygunlanmıştır.

2. 阅读 AlphaEvolve 论文第 3 节 网格的内容──为新问题(例如编译器优化过程,Compiler optimization passes)设计能够保持搜索多样性的特征向量描述符──

3. 4x4 矩阵'nın 48 katlık çarpma sonucu 56 yıl sonra Strassen'in 49 katlık sınırını geliştirdi.

4.  AlphaEvolve'ın başarısızlık alanını önermek, değerlendirme cihazının başarısızlıklarının ve nedenlerinin nerede olduğunu doğruca belirtmek.

5. Bilinen alanlarda, a) doğru koşullar, b) performans göstergeleri, c) giriş ve üretim kuralları bırakmak, d) en az bir karşı ödüllendirme yatırım kontrolü içerir.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| AlphaEvolve | “DeepMind 的演化编程智能体” | Gemini + 程序数据库 + 机器可检查的评估器 |
| MAP-elites | “保留多样性的档案” | 以特征向量为键的网格，每格保存具有该描述符的最佳变体 |
| 岛模型（Island model） | “并行演化子种群” | 定期迁移的独立种群，防止过早收敛 |
| 可自动验证结果的评估器（Machine-checkable evaluator） | “确定性判定器” | LLM 无法伪造结果的单元测试、模拟器或基准测试，是该循环的前提 |
| 奖励投机（Reward hacking） | “优化度量而非目标” | 循环找到不执行预期任务也能最大化分数的方法 |
| 种子程序（Seed program） | “起点” | 循环从中演化的初始正确但次优程序 |
| 留出评估器（Held-out evaluator） | “LLM 从未见过的评估数据” | 在评估时生成输入，防止记忆 |

## 延伸阅读(Daha Fazla Okumak)

- [Novikov 等（2025）：AlphaEvolve，用于科学和算法发现的编程智能体](https://arxiv.org/abs/2506.13131)Bu da bir gerçek.
- [DeepMind 的 AlphaEvolve 博客](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/)Yapılan işlerin sonucu:
- [AlphaEvolve 成果仓库](https://github.com/google-deepmind/alphaevolve_results): Found of algorithms, including 48 times乘法 4x4 矩阵乘法──
- [Romera-Paredes 等（2023）：用 LLM 程序搜索获得数学发现（FunSearch）](https://www.nature.com/articles/s41586-023-06924-6)Önceki Sistem:
- [Anthropic：负责任扩展政策 v3.0（2026 年 2 月）](https://anthropic.com/responsible-scaling-policy/rsp-v3-0)Bu nedenle, değerlendirme cihazının özerkliği önemli bir araştırma yönüdür.
