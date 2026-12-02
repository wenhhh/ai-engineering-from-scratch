# Düşünce:语言强化学习(Sözlü güçlendirme öğrenimi)

> 梯度 bazlı güçlendirme alıştırması (RL) bir hata modeli düzeltmek için binlerce deney ve GPU 集群 gerekir. Refleksyon (Shinn et al., NeurIPS 2023) doğal dille bu işi tamamlamak için: her deney başarısız olduktan sonra, akıllı beden yazıp düşünceyi, olay anılarına yerleştirmek (Episodik hafıza), ve bu anı bir sonraki deney koşulları olarak kullanmak.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 02（ReWOO）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- Düşünce'nin üç bileşeni anlatın: Aktör) 、 değerlendirme cihazı (Evaluator) 、自我反思器 (Self-Reflector),以及情景记忆的作用──
- Sandair Kütüphanesi'ni gerçekleştirmek için ikili değerlendirme cihazı, düşünce arıtma bölgesi ve yeniden deneme mekanizması kullanın.
- Görev belirlenmesi için belirlenmiş bir görev seçmek.
- Language Enhancement'in neden bu seviyede kurulan RL'leri tespit edebilmesi için binlerce deney yapılması gerektiğini açıklayın.

## 问题(Problem)

智能体执行任务失败了―― standart RL yöntemine göre, binlerce deney yeniden çalıştırılır――计算梯度、更新权重―― bu hem pahalı hem de yavaş, çoğu üreten akıllı vücut her başarısızlık için eğitim bütçesi yok――

Düşünce ((Shinn 等人, arXiv:2303.11366) bir soru değiştirdi: Eğer akıllı beden sadece kendini neden başarısız olduğunu düşünürse, bu düşünceyi tekrar öneriler kelimesine yerleştirerek yeniden denemek, nasıl olur?

Sonuç şu: ALFWorld'da, ReAct'ten ve diğer daha az düzenlenmemiş temel çizgilerden üstün geldi; HotpotQA'da, ReAct'ten üstün geldi; kod üretimi HumanEval/MBPP'de, o zamanki en iyi seviyeye ulaştı.

## 概念(Konsep)

### Üç parça

```
行动者（Actor）：生成轨迹（ReAct 风格循环）
评估者（Evaluator）：为轨迹评分，可采用二元判定、启发式或自我评估
自我反思者（Self-Reflector）：用自然语言撰写针对失败的反思
```

Bir veri yapısı yeniden ekle:

```
情景记忆（Episodic Memory）：此前反思的列表，放在下一次试验的提示词开头
```

Bir deney çalıştırır ve eylemci tarafından değerlendirilir. Eğer oran düşükse, kendi düşünceci bir düşünce üretiyor. Örneğin:

### 三类评估器(Üç değerlendirmeci türü)

1. **标量（Scalar）**ALFDünya Başarılı veya Başarısız,İnsan Eval 测试通过或失败──最简单,信号也最明确──
2. **启发式（Heuristic）**Örneğin, 智能体连续两次产生相同行动,则标记为卡住;轨迹超过50步,则标记为低效──
3. **自我评估（Self-evaluated）**Bu yöntemle ilgili olarak, bu yöntemin gerekli olduğu belirtilmiştir.

2026'da kullanılan standart uygulama, karıştırılmış kullanımdır: sinyallerin bir miktarı bir miktarda, kendiliğinden değerlendirilmekle kalmaz, yeniden bir güvenlik koruma hattı olarak bir başlangıç kuralları kullanılır.

### Neden bunu genel hale getiren?

Düşünce yeni bir algoritmadır, bir isimli modeldir. Neredeyse her üretim kendi kendine iyileşir.

- Letta'nın休眠时计算 (Huyumlama) (第08 课): bağımsız akıllı beden, geçmişi düşünen bir sohbet,并写入记忆块 (Hotup blokları) (Hotup blokları) (Hotup blokları) (Hotup blokları) (Hotup blokları) (Hotup blokları) (Hotup blokları) (Hotup blokları) (Hotup blokları) (Hotup blokları) (Hotup blokları) (Hotup blokları) (Hotup blokları) (Hotup blokları) (Hotup blokları) (Hotup blokları) (Hotup) (Hotup) (Hotup) (Hotup) (Hotup) (Hotup) (Hotup) (Hotup) (Hotup) (Hotup) (Hotup) (Hotup) (Hotup) (Hotup) (Hot) (Hot) (Hot) (Hot) (Hot) (Hot) (Hot) (Hot) (Hot) (Hot) (Hot) (Hot) (Hot)) (Hot) (Hot)) (Hot)) (Hot))
- Claude Code'ın `CLAUDE.md`/ 保存记忆模式:将反思记录为经验,前置到未来会话。
- pro-workflow `/learn-rule`命令:将纠正意见记录为显式规则──
- LangGraph'ın düşünce noktası:

Hepsi aynı bir anlayıştan geliyor: Doğal dillerin ifade yeteneği başarısızlıktan öğrendiklerimi taşıyacak kadar güçlüdür ve bu deneyimleri sonraki süreçlere aktarır.

### 何时有效,何时无效 (Ne zaman ve ne zaman çalışmıyor)

Bu görüş aşağıdaki koşullarda geçerlidir:

- Test başarısızlığı, araç hata veya cevap hata gibi belirgin bir başarısızlık belirtisi vardır.
- 任务类可复现, yani aynı sınıf sorularını tekrar ortaya koyabilir.
- Bir de, bu yolları geliştirme fırsatı var, yani operasyon bütçesi yeterli.

Düşünün aşağıdaki durumlarda hiç yardımcı olmadı:

- 智能体第一次就成功──
- 失败来自外部,如网络中断、工具损坏;反思网络断对未来运行没有帮助
- Bir anlık bir kararsızlık için bir hikayeyi oluşturmak ve saklamak.

2026 yılının tuzağı  is memory corruption (Hatır çürümesi):反思不断积累,其中一些过时或错误; durum缓冲区 büyüdükçe, yeniden çalışmak da越来越慢──缓解方式包括定期压缩 (Compaction,第 06 课) 、为反思设置生存期 (TTL),或使用独立的休眠时清理智能体 (Letta)──

```figure
react-trace
```

## 动手实现(Build It)

`code/main.py`Oyuncaklar  Konu üzerinde gerçekleştirme Düşünce: 3 element içeren bir liste oluşturmak  toplamı hedef değeriyle eşittir  listesi üretmek  aktörler  listesi çıkarmak  aday liste, değerlendirme cihazı kontrol toplamı, kendi kendine  düşünce cihazı  sorunun çıktığı bir satır açıklama yazmak   düşünce, durum hatıralarına girmek, bir sonraki deney kullanımı için 

组件如下:

- `Actor`Bu nedenle, bu konuda daha fazla bilgi almak için,
- `Evaluator.binary()`: hedeflerin başarısızlığa uğradığını, geri dönüşü veya başarısızlığını belirlemek
- `SelfReflector`Bu yüzden bir kez daha başaramadım.
- `EpisodicMemory`:带 TTL 语义的有界列表──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示三次试点──试点1 失败并保存反思;试点2 见反思后有所改进,但仍失败;试点3 成功──与不使用反思的基线运行比较,后者始终停留在试点1 的答案──

## 实际应用(Use It)

LangGraph, bir nokta modeli olarak düşünülür.`/memory`命令和 pro-workflow `/learn-rule`Bu nedenle, bu durumun bir sonraki döneminde de, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bu süreçte, bir süre içinde, bir süre içinde, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, bir süreye, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, gerçekleşen, bir süre, gerçekleşen, gerçekleşen, ancak, gerçekleşen, ancak, gerçekleşen, ancak, gerçekleşen, ancak, gerçekleşen, ancak, gerçekleşen, gerçekleşen, ancak, ancak, ancak, gerçekleşen, ancak, ancak, gerçekleşen, ancak, gerçekleşen, ancak, ancak, gerçekleşen, ancak, ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak ancak`Session`Yapın.

## 交付成果(Gemiş Yap)

`outputs/skill-reflexion-buffer.md`创建并维护情景缓冲区,支持反思记录、TTL 和去重 (Deduplication) ⋅ verilen görev sınıfı ve başarısızlık durumunda, genel olarak 更小心一点︎ yerine, bir sonraki deneyin geri dönüşüne gerçekten yardımcı olacak bir düşünce üretir.

## 练习(Eğitimler)

1. 2. değerlendirme cihazını, hedef mesafesi ölçmek için bir mesafe değerlendirme cihazı olarak değiştirmek daha hızlı mı?
2. Bu yüzden, eski düşünceler bize zarar mı verecek?
3. 实现启发式评估器: Eğer aynı eylem tekrar tekrar ortaya çıkarsa, deneyi kalmak için işaretleyelim.
4. Bu yüzden, bir hareketçiyi bir düşünceye zorlamak için en az nasıl bir düşünceyi kullanmak gerekir?
5. 阅读反思论文 第4节关于AlfWorld的内容── Concept React'ten alınan sonuçlar: React'a kıyasla, önemli fark nedir?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Reflexion | “自我纠错” | Shinn 等人于 2023 年提出，包含行动者、评估器、自我反思器与情景记忆 |
| 语言强化（Verbal reinforcement） | “无梯度学习” | 将自然语言反思前置到下一次试验的提示词 |
| 情景记忆（Episodic memory） | “按任务保存的反思” | 针对某一任务类别，保存先前反思的有界缓冲区 |
| 标量评估器（Scalar evaluator） | “二元成功信号” | 来自真实参照的通过、失败信号或数值分数 |
| 启发式评估器（Heuristic evaluator） | “基于模式的检测器” | 预定义故障特征，如循环卡住、步数过多 |
| 自我评估器（Self-evaluator） | “LLM 为自己的轨迹当裁判” | 没有真实参照时的弱信号后备方案，应结合以工具为依据的验证 |
| 记忆腐化（Memory rot） | “过时反思” | 情景缓冲区被过时条目填满，通过压缩或 TTL 修复 |
| 休眠时反思（Sleep-time reflection） | “异步自我反思” | 在关键执行路径之外运行自我反思器，使主智能体保持快速响应 |

## 延伸阅读(Daha Fazla Okumak)

- [Shinn 等人，Reflexion：采用语言强化学习的语言智能体（Language Agents with Verbal Reinforcement Learning，arXiv:2303.11366）](https://arxiv.org/abs/2303.11366)Klasik makale:
- [Letta，休眠时计算（Sleep-time Compute）](https://www.letta.com/blog/sleep-time-compute): üretim ortamındaki değişiklik
- [Anthropic，面向 AI 智能体的有效上下文工程（Effective context engineering for AI agents）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)Bu nedenle, bu durumun bir parçası olarak yönetim olarak görülmesi gerekir.
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)Bu da bir şey.
