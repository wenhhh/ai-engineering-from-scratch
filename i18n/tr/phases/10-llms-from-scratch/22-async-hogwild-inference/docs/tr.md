# Async ve Hogwild!

> 推测解码,阶段 10 · 15) 在单序列内并行生成词元──多智能体框架(Multi-Agent Framework) 跨完整序列并行,但强制要求显式协调,例如投票和子任务拆分──Hogwild! 推测! 推测(Rodionov 等人,arXiv:2504.06261) farklı bir uygulama kullanıyor:让同一个大语言模型:让同一个语言模型: N个例模型:让同一个大语言模型:

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 · 12（推理优化）、阶段 10 · 15（推测解码）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- 描述三种常见并行 LLM 拓(Topoloji):投票、子任务、Hogwild!, kendi hedeflerine göre sorunları belirtiyor.
- 陈述 Hogwild! 核心配置:多个工作进程、一个共享 KV 缓存,以及通过自提示(Self-Prompting)涌现的协调──
- 根据工作进程数 `N`Görev seviyesinin ve yürüyüş oranının`p`Ve koordinasyon açık satış`c`Hogwild'in gerçek zaman harcama hızlandırmasını hesaplayın.
- Oyuncak sorunu üzerinde iki iş süreci simülasyonu gerçekleştirmek, ortaya çıkan görevleri gözlemlemek

## 问题(Problem)

现代 LLM 通过长推理链解决难题──5000 词元的逐步逻辑很常见,深度数学问题可能需要数万词元──70B 模型以每秒35 词元解码时,50k 词元需要24分,谈不上交互体验──

推测解码(阶段 10 · 15) single sequence内并行带来35倍加速──之后,自归解码的顺序依赖成为硬上限:每个新词元都依赖所有前词元──

Doğal soru şu: Bir diziyi geçmek mümkün mü? Aynı modelin birden fazla kopyasını aynı sorunu çözmek, birbirine işbirliği yapmak ve iş paylaşmak?

Önceki yöntemler oylama entegrasyonu (Voting Ensemble, running N 个模型并选多数答案) 、思维树 (Tree of Thought,分支探索再合并推理路径) 、多智能体框架 (Her bir akıllı vücut dağıtım görevi, koordinatör tarafından düzenlenir) ⋅ bunlar belirli görev alanlarında geçerlidir, ancak ayrıca açık bir koordinasyon mekanizması da giriyor: oylama kuralları、分支剪枝逻辑、智能体间消息协议。

Hogwild! İferense  farklı yöntemler kullanmak:N 个工作进程共享一个 KV 缓存。 her süreç hemen diğer süreçlerin oluşturduğu kelimeleri görür,就像自己的上下文。无需训练或微调,它们就能自主决定分工。现代推理模型(QwQ、DeepSeek-R1、Claude 家族推理模式) 可读取共享缓存并表达:

2026 yılına kadar, hızlandırma etkisi hala çalışma yüküne bağlıdır ve deneysel aşamada bulunmaktadır. Ancak bu fikir, yeni bir düşünce ve bir boyut açtığı için bilinmeye değer.

## 概念(Konsep)

### 配置(Settle)

İlk olarak, tüm çalışma süreci aynı süreci sürdürür.`i`生成词元 `t_j`时,将其写入共享缓存的下一个位置──工作进程 `k`执行下一步时,读取当前缓存,其中包含所有 N 个进程截至此时生成的内容──

Her adım, çalışma süreci yarışması yazılı kelimeler için. Her sürecin bağımsız konum indeksleri yoktur. Kaşşka, sürekli büyüyen bir dizi, yazılı olarak zaman kararına kadar sıralanır.

### koordinasyon neden ortaya çıkıyor)

工作进程共享提示词(Prompt), genellikle benzer:你是共同解决这个问题的 N 个实例之一──每个实例都读取共享内存,能看到其他实例写下的内容──避免重复工作──提示词加共享缓存就已足够──推理模型读取缓存,注意哪些部分已尝试,并经常转向未探索的部分,但并非总能如此──

Hogwild! 论文(Rodionov 等人,2025) aşağıdaki gözlemleri rapor etti:

- 工作进程制定计划,缓存 yoluyla diğer süreçlere aktarılmak
- 工作进程发现并指出其他进程推理中的错误――
- Plan başarısız olduğunda, çalışma süreci düzenlenir ve alternatif bir program önerir.
- 提示其检查冗余时,工作进程能识别重复并转转到其他工作──

Bunlar, küçük bir düzen gerektirmez, ortaya çıkan davranışlar, modelin mevcut düşünme yeteneğinden kaynaklanır.

### 命名来源(İsimlendirme)

论文名称借用了Hogwild! 随机梯度下降(Stochastic Gradient Descent,SGD)(Recht 等人,2011),一种异步更新优化器──类比在于:SGD'nin异步工作进程写入共享参数量,Hogwild!

### RoPE 让方案可行(RoPE bunu ele geçirebilir yapar)

旋转位置嵌入(Rotary Position Embedding,RoPE,Su 等,2021) rotasyon yoluyla Q、K 向量编码位置──由于旋转后查询(Query) ve旋转后键(Key) arasındaki dikkat oranı sadece iki arasındaki göreceli mesafeye bağlıdır, tüm blok缓存条目 yeni bir yansıtma konumuna taşınabilir ve yeniden hesaplanmak zorunda kalmaz: sadece rotasyon sorusu, her bir缓存 anahtarını yeniden döndürmek zorunda kalmaz.`i_q`Soru sormak ve`i_k`开始的块,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `i_q - i_k` rotasyon. Her çalışma süreci, kendi sırasıyla paylaşımlı depolama bloklarını okuyarak bu şekilde gerçekleştirilir. Bu teknikler, sürekli blokların tümüyle düzleştirilmesine uygundur.

Öğrenilme pozisyonunda veya mutlak konum modelde, Hogwild! Her seferinde yazmak için kaydı başarısızlığa uğratmak gerekir.

### Gerçekte kalktı.

设 `T_serial`Tek bir iş sürecinin bağımsız çözümü için,`p`Görev seviyesinin uygulanabilir oranı,`c`Bu, her adım için birleştirilmiştir.

单工作进程时间:`T_serial`- Evet.
Eğer koordinasyon gratis,N  süreç Hogwild!  时间为 `T_serial * ((1 - p) + p / N)`,即经典阿姆达尔定律 (Amdahl'ın Yasası)
计入协调开销:`T_serial * ((1 - p) + p / N) + c * steps_per_worker`- Evet.

工作进程 to be effective,`c`必須相比每步解码时间较小──对生成5k以上词元的推理模型,即使付出数百个词元协调开销,仍可获益──短聊天任务则由协调开销主导,Hogwild!比串行更差──

### 具体示例(Bit örnek)

推理问题需要10k 词元思维链(Chain of Thought,CoT)`p = 0.7`Örneğin, farklı kanıt stratejileri ve sınıflar, her süreç koordinasyon ve satış için.`c = 200`词元──采用 `N = 4`个进程时:

- Zaman: 10000 个解码步.
- Hogwild! 时间:10000 * (0.3 + 0.7 / 4) + 200 * 4 = 10000 * 0.475 + 800 = 5550 个解码步。
-  加速比:10000 / 5550 = 1.8x

Bu kazanç büyük değildir. Ancak daha uzun 50 bin kelime düşünce sorunu üzerinde, koordinasyon maliyeti azaltılır, hızlandırılabilir 2.5 3 倍. Hogwild!                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

### 何時选择 Hogwild!

- Özgür hedefler ve hedefler etrafında yapılabilir.
-  adım adım düşünmeye eğitilmiş olan düşünce modeli, düşünce olmayan model kendi kendini koordine etmeyi beceremez.
- 单节点部署,显存(Video RAM,VRAM) 足以容纳共享缓存和 N 个工作进程──缓存共享,但每个进程有独立激活内存(Activation Memory)──

### 何时不使用(Ne zaman kullanmamak)

- 短交互聊天,协调开销主导──
- Yapılması gerekmeyen görevler, örneğin tek bir çizgi veya tek bir düzenleme, en fazla sadece N = 1 olarak başarılır.
- Bu, bir çözüm değil.
- Çok noktaların dağıtımı, paylaşımlı depolama çok hızlı bir şekilde geçiş süreci ile aynı zamanda, çok noktaların dağıtımında geçiş, çok yüksek bir gecikme gerektirir.

### 实验状态 (deney durumu)

截至2026年4月,Hogwild!  is with open source PyTorch 实现的研究方法, henüz üretim ve uygulama girişiminde bulunmamıştır.

1. 并发进程间管理共享 KV 缓存需要复杂工程──
2. 涌现协调依赖任务,基准仍在建设――
3. Tasarım çözümleri ile karşılaştırıldığında, hızlandırılması sınırlıdır; ikisi de bir araya gelebilir, ancak bir araya gelme projesi karmaşıklığın bir katını daha artırmaktadır.

Bilmeye değer, deneylemeye değer, ama ürünlerin buna bağımlı olması için uygun değil.

```figure
continuous-batching
```

## 动手实现(Build It)

`code/main.py`实现玩具 Hogwild! 模拟器:

- 两个工作进程,各为确定性的LLM,已知概率生成几类词元:工作词元(Work-Token)、观察词元(Observe-Token)、协调词元(Koordinate-Token)。
- 共享缓存就是词元列表, iki süreç de okunabilir.
- 简单协调逻辑: Eğer bir süreç başka bir süreç görse, bir sınıfta yeterince çalışma sözcüğü üretir, farklı sınıfları seçiyor.

模拟器在固定步数预算下运行, rapor:

- 生成的工作词元总数──
- 总实际耗时,即工作进程步数──
- Tek sürecin etkili hızlandırılması oranı
- 哪个进程写入哪个词元的轨迹(Trace)

### 步骤 1:共享缓存(Adım 1: paylaşılan önbelleği)

两个工作进程向同一列额外内容──真实实现使用简单锁,例如Python `threading.Lock`Burada bir hesap makinesi var.

### 步骤 2:工作进程循环(Adım 2: işçi döngüsü)

Her iş süreci her adım:

- 读取当前共享缓存──
- İçeriği belirleyenler, yazılı olan kelimelerin içinden ne yazılacağını belirler.
- 写入一个词元──

### 步骤 3: koordinasyon启发式(Adım 3: koordinasyon heuristikası)

Eğer kayda sınıf X 已有 K 个词元,而进程原本计划写 X,就切换到 Y──这是推理模型发现已覆盖,改做其他事情行为的简化替代──

### 步骤 4:实测加速(Adım 4: ölçülen hızlanma)

Aynı bütçe altında, N=1 ve N=2 运行模拟器,统计工作词元――由于协调驱动的任务分工, N=2 应产生约1.51.8 倍工作词元――

### 步骤 5:检验协调极限(Adım 5: koordinasyonu vurgulamak)

降低协调启动式的敏感度,再运行──观察缺少良好协调时,N=2 重复生成相同词元,加速比降至1 以下──

## 使用方法(Yap)

截至 2026年 4 月, Hogwild!'in üretim birleştirilmesi araştırma seviyesinde hala var.

务实的采用路径:

1. 分析推理任务负载,测量探索性词元(多策略、分类讨论、搜索) 线性词元与比例──
2. Eğer araştırma yaparsanız, iki iş süreci yürütün Hogwild!
3. 1.3 kat daha düşük bir gelişme olursa, koordinasyon, geri dönüş, tek bir süreç gösterir.
4. Eğer iyileşme 1,5 katın üzerinde ise, N=4 yeniden ölçümlere kadar artır. Genellikle N=48'in üzerinde gelir düşüşü görülür.

İki hızlandırma yaklaşımlı bir çarpma, üç kat daha fazla, Hogwild'in 1.8 katı, basit bir süreçten daha hızlı bir şekilde 5.4 kat daha fazla hızlandırılabilir.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-parallel-inference-router.md`◊ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △  △ △                

## 练习(Eğitimler)

1. usage默认配置运行 `code/main.py`, aynı gerçekte kullanılmış zaman içinde, N=2 Hogwild! N=1 基线 よりより多くの労働词元を発生します。

2. 降低协调启发式强度, ayar `coordination_weight=0.1`, yeniden çalıştırmak, hızlandırma göstermek, çöküş etkisi göstermek,

3. 50 bin kelimeyle görev yaptırmak için,`p=0.8, c=500`、N=4, hesaplama beklentisi hızlanma比──再对 1k 词元聊天任务,`p=0.3, c=200`N=4, aynı şeyi yap. Neden bir kazanç, bir kayıp?

4. 阅读Hogwild! 论文第4节初步评估,找出作者报告的两种失败模式――说明如何使用更好的协调提示词缓解各模式――

5. Oyuncak sürümleri arasında birleştirilmiş Hogwild! ve tahmin çözümü, her süreç içinde 2 kelimeden tahmin çözümü kullanılır. Rapor aşamasının ardından hızlanma oranı.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Hogwild! | “并行进程，共享缓存” | 同一 LLM 的 N 个实例并发使用一个共享 KV 缓存，通过自提示涌现协调 |
| 共享 KV 缓存（Shared KV Cache） | “协调媒介” | 所有进程读写的单个增长型 KV 缓冲区，使词元立即跨进程可见 |
| 涌现协调（Emergent Coordination） | “无需训练” | 具备推理能力的 LLM 无需微调或显式协议，就能读共享缓存并分工 |
| 协调开销 c（Coordination Overhead） | “用于了解情况的词元” | 每进程读取扩展缓存并决定行动的成本，必须远小于总解码时间 |
| 可并行比例 p（Parallelizable Fraction） | “哪些可并行” | 任务级并行性，即总工作中并非天然顺序执行的比例 |
| RoPE 支持 Hogwild!（RoPE Enables Hogwild!） | “旋转位置具平移不变性” | 位置通过旋转表示，写共享缓存无需重新计算先前词元 |
| 投票集成（Voting Ensemble） | “运行 N 个，选多数” | 最简单的并行推理拓扑，适合分类，较不适合长篇推理 |
| 思维树（Tree of Thought） | “分支与剪枝” | 探索多个分支并剪枝的推理策略，需要显式协调逻辑 |
| 多智能体框架（Multi-Agent Framework） | “分配子任务” | 每个智能体承担角色，由协调者编排，协议开销较大 |

## 延伸阅读(Daha Fazla Okumak)

- [Rodionov 等人：Hogwild! 推理，通过并发注意力并行生成 LLM 输出（arXiv:2504.06261）](https://arxiv.org/abs/2504.06261)Bu nedenle, bu konuda bir daha fazla bilgi almak için lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen
- [Recht、Re、Wright、Niu：Hogwild!，并行随机梯度下降的无锁方法（arXiv:1106.5730，NeurIPS 2011）](https://arxiv.org/abs/1106.5730)Çeviri: 原始 Hogwild !
- [Su 等人：RoFormer，通过旋转位置嵌入增强 Transformer（arXiv:2104.09864）](https://arxiv.org/abs/2104.09864)RoPE 及使共享缓存推理可行的性
- [Yao 等人：思维树，用大语言模型审慎解决问题（arXiv:2305.10601）](https://arxiv.org/abs/2305.10601)Hogwild ile!
- [Leviathan 等人：通过推测解码实现 Transformer 快速推理（arXiv:2211.17192）](https://arxiv.org/abs/2211.17192)Birlikte yürüyebilirsiniz.
- [Hogwild! 的 PyTorch 参考实现](https://github.com/eqimp/hogwild_llm)Bu deneylerin tek gerçekleştirilecek gücü ise
