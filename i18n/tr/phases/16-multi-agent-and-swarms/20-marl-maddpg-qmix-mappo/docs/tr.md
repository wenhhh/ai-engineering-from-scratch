# Çok akıllı bir vücut güçlü bir kemik öğrenim:)

> Çok akıllı vücut koordinasyonunun güçlü bir öğretim geleneği, 2026 yılındaki LLM  akıllı vücut sistemini hâlâ etkiliyor.**MADDPG**(Lowe 等,NeurIPS 2017,arXiv:1706.02275) merkezi eğitim, merkezi yürütme,CTDE) önerdi: eğitim sırasında, her eleştirmen tüm akıllı bedenlerin durumunu ve hareketlerini görür; test zaman sadece yerel operatörler tarafından yürütülür.**QMIX**(Rashid 等, ICML 2018,arXiv:1803.11485) Ünlü bir karma ağ yoluyla değer ayrımı;`argmax`能直接分解到各智能体,StarCraft Multi-Agent Challenge (SMAC) içinde baskın konumdadır.**MAPPO**(Yu 等,NeurIPS 2022,arXiv:2103.01955) yoğun bir değer fonksiyonunun kullanılmasıdır; sadece küçük miktarda ayarlama gerektirir, parçacık dünyasında, SMAC, Google Araştırma Futbol ve Hanabi'de  şaşırtıcı etkinlik elde etmek ── bu yöntemler, dağılmalı hareketli akıllı vücut takımlarının strateji eğitimi ──MAPPO **2026 年合作式 MARL 的默认基线**◊ Bu ders küçük bir ağ dünyası oyuncak örnekleri oluşturmak için, LLM 智能体訓練接触前, bu üç düşünceyi 肌肉記憶へと練習します。

**Type:** Learn
**Languages:** Python (stdlib, small NumPy-free implementations), TypeScript
**Prerequisites:** Phase 09 强化学习（Reinforcement Learning）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~90 分钟

## 问题(Sorun)

LLM 智能体系统越来越多地为智能体间协调训练策略:何时让渡、何时行动、调用哪个同伴──导航 Bu tür strateji eğitiminin literatür alanı çok zeki bir vücut güçlendirme öğrenmesidir, çok ajanlı güçlendirme öğrenmesidir, MARL), LLM 浪潮'dan önceydi ve birkaç ana algoritma tarafından yönlendirilir.

缺少模式术语,阅读 MARL 论文会很困难――集中训练、分散执行(CTDE) 价值分解和集中式评论家流行词,而是针对具体问题的具体答案:

- 独立强化学习(每个智能体单独学习): her bir akıllı vücudun bakış açısından, ortam düz değildir.
- 集中式强化学习 (集中式强化学习) ⇒ 集中式强化学习 (集中式强化学习) ⇒ 集中式强化学习 (集中式强化学习) ⇒ 集中式强化学习 (集中式强化学习) ⇒ 集中式强化学习 (集中式强化学习) ⇒ 集中式强化学习 (集中式强化学习) ⇒ 集中式强化学习 (集中式强化学习) ⇒ 集中式强化学习 (集中式强化学习) ⇒ 集中式强化学习 (集中式强化学习) ⇒ 集中式强化学习 (集中式强化学习) ⇒ 集中式强化学习 (集中式强化学习) ⇒ 集中式强化学习 (集中式) ⇒ 集中式 ⇒ 集中式 ⇒ 集中式 ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒
- CTDE'nin iki avantajı vardır: Toplam bilgi eğitimi kullanmak, yerel strateji dağıtımları için.

## 概念(Könce)

### 论文使用的三类环境 (Kağıtlardaki üç ortam)

- **Particle World（多智能体粒子环境）。**包含合作 / 竞争任务的简单二维物理环境――MADDPG İlk deneme platformu――
- **StarCraft Multi-Agent Challenge（SMAC）。**合作式微操,部分可观测──QMIX'ın denetim platformu──动作离散、状态连续──
- **Google Research Football、Hanabi、MPE。**MAPPO'nun temel çevre hattı:

Çeşitli ortamlarda farklı hareket / gözlem türleri vardır, bu seçim algoritması göre yapılmalıdır.

### MADDPG(2017):CTDE 模式(CTDE örneği)

Her akıllı insan .`i`拥有行动者(aktör)`mu_i(o_i)`,将自观察映射为动作──每个智能体还拥有评论家(批评)`Q_i(x, a_1, ..., a_n)`, eğitim sırasında tüm gözlem ve hareketleri görebilirsiniz.

```
行动者更新：    grad_theta_i J = E[grad_theta mu_i(o_i) * grad_a_i Q_i(x, a_1..n) at a_i=mu_i(o_i)]
评论家更新：    给定下一状态联合估计，对 Q_i(x, a_1..n) 执行时序差分（TD）更新
```

Neden CTDE kullanıyoruz? Eğitim sırasında, tüm akıllı bedenlerin hareketlerini biliyoruz, bunu kullanarak her eleştirmenin farkını azaltıyoruz.`o_i`Düzenleyici`mu_i(o_i)`- Evet.

失败模式:评论家规模随着N 个智能体的增长 (输入包含所有动作) ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                                                                                                                                                             

### QMIX(2018):价值分解(değer parçalanması)

 Sadece işbirliği için kullanılır `Q_tot`Bu, her akıllı bedenin tek düzenli karışım fonksiyonu:

```math
Q_{\text{tot}}(\tau, a) = f\big(Q_1(\tau_1, a_1), \ldots, Q_n(\tau_n, a_n)\big), \quad \frac{\partial f}{\partial Q_i} \ge 0
```

单调性保证: her zekiye bağımsız seçim`argmax_{a_i} Q_i`- Evet , öyle .`argmax_a Q_tot`Bu.**恰好就是所需的分散执行性质**❖ Eğitim sırasında, her akıllı bedenin Q'sına göre karışık ağlar`Q_tot`- Evet.

SMAC'da neden %2'ye oranlı bir çalışma yapılıyor?

失败模式:单调性束较强; bazı görevlerin ödüllü yapıları tek düzenle çözülemez.

### MAPPO(2022):被忽视的默认方案 (gözden kaçırılan default)

多智能体 PPO(Multi-Agent PPO): yoğun bir değer fonksiyonu olan PPO。 her bir akıllı vücut kendi stratejisine sahiptir; tüm akıllı vücutlar paylaşıyor( veya kendi sahip oldukları) tam bir durum değer fonksiyonunu görebilir。 Yu 等 2022 yılının beş temel noktasında, MAPPO、 MADDPG、 QMIX  ve genişlemesine karşı karşı karşılaştırıldığında, şunları buldu:

- MAPPO in particulate-world、SMAC、Google Research Football、Hanabi、MPE                                                                                                                                                                                                                                                     
- Sadece az miktarda fazla parameter ayarlaması gerekiyor.
- 訓練稳定,可跨随机种子复现──

Bu makale öncesi, topluluk MARL stratejisini küçümsüyordu. 2026 yılında, MAPPO, MARL'in ortak kuruluşunun standart temellisiydi; herhangi bir yeni yöntem onu aşmalıdır.

### LLM 智能体工程师为何应关注(LLM-agent mühendislerinin neden ilgilenmesi gerekir)

Üç doğrudan kullanım:

1. **路由器训练（Router training）。**元智能体选择由哪个子智能体处理任务──N 个分散的智能体和集中路由器的 MARL 问题──MAPPO 适用──
2. **角色涌现（Role emergence）。**Geliştirilmiş akıllı bedenlerin simülasyonlarında, eğitimli akıllı bedenler zamanla birbirini tamamlayan rolü üstlenir, aslında MARL sorusu¬dur.
3. **多智能体工具使用（Multi-agent tool use）。**Akıllı vücut paylaşım araçları ve bütçeler rekabet edildiklerinde, CTDE eğitimi ile, kaynakların sınırlı ve dağıtılabilir yerel stratejileri takip etmek elde edilebilir.

实际注意点:2026 yıl, çoğu üretim seviyesinde LLM 智能体系统通过提示设定策略,而非训练―― yalnızca a) çok sayıda iletişim verisi

### 超越强化学习的 CTDE 设计模式(CTDE RL'den öte bir tasarım örneği olarak)

Hatta eğitimsiz, CTDE de yararlı bir yapı modudur:

- Bu süreçte, bir takım görünüşü varmış gibi görünebilir.
- * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *`o_i`- Evet.

Bu model, akıllı bedenlerin durumunu açıkça korumanızı ve görülebilirliğin bir kısmını önlemenizi zorlar. Birçok üreticinin çok akıllı beden sistemi ortak bir durum halinde olduğu varsayımları içerir.

### (Problem)

Birçok akıllı vücut aynı anda öğrenirken, her akıllı vücutın ortamı (âya akıllı vücutların stratejileri vardır) sabit değildir.

- MADDPG: Tüm Bölge Eleştirmenleri tüm hareketleri gördü, bu nedenle değer tahminleri sabit.
- QMIX: değer parçalanması öğrenerek en iyi tanımlanmış birleşik Q 空间 〜
- MAPPO: yoğun değer fonksiyonu diğer akıllı kurallardaki değişimlerin neden olduğu farklılıkları engeller.

LLM  akıllı beden sisteminde, anormal bir durum ortaya çıkıyor:  Benim akıllı bedenim normalleşmiş, şimdi bir başka akıllı beden değişti, benim davranışlarım anormal olmuştur.

### 本课不涵盖的内容(Bu ders neyi kapsamıyor)

实际网络训练属于第09 阶段――本课构建脚本化策略版本,不进行梯度更新,演示CTDE、价值分解和集中式价值模式――目的是使用完整的MARL库 (PyMARL、MARLlib、RLlib多代理) 之前,先内化这些模式――

```figure
sw-ctde
```

## 动手构建(Build It)

`code/main.py`Mikrotipli iki akıllı vücut işbirliği ağında dünyada üç model gösterisi gerçekleştirildi:

- 环境:4×4 网格 üzerinde 2 智能体、1 ödül noktası。任一智能体到达奖励点,则奖励 = 1,任务结束──
- `IndependentAgents`: Her akıllı vücut diğer akıllı vücutları çevre olarak görecektir.
- `MADDPGStyle`Bu gün yapılan bir inceleme sırasında, bir grup yorumcu, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup değerli, bir grup, bir grup değerli, bir grup, bir grup değerli, bir grup, bir grup, bir grup, bir grup tarafından geliştirildi.
- `QMIXStyle`: değer ayrımı için tek调混合器 kullanmak
- `MAPPOStyle`:集中式价值函数;策略相对共享基线更新。

Dört farklı yöntem aynı döngü ile çalışarak hedeflerine ulaşmanın ortalama adım sayısını rapor eder.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:独立智能体平均需要约6步;CTDE 变体趋向约3.5步(4×4 网格的最佳值为3);;

## 实际使用(Yapın)

`outputs/skill-marl-picker.md`MARL algoritması becerilerini, işbirliği veya rekabeti düşünmeyi, yapılandırmayı veya farklı yapılandırmayı, hareket alanını, boyut ve ödül sinyallerini seçmeyi belirleyen bir çok zeki organizma görevi için kullanılır.

## 交付上线(Gemiş Ol)

Üretim ortamında MARL ∆ÿÿo­vı­se­n¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

- **从 MAPPO 开始（Start with MAPPO）。**2022 yılında çalışma temel konumunu belirledi; önce tekrarlanmak, kaç hafta boyunca geri dönüş yöntemini kovalama zamanı.
- **记录每个智能体的观察与动作流（Log every agent's observation and action stream）。**没有逐智能体轨迹,调试 MARL 几乎无望──
- **分离训练代码与执行代码（Separate training code from execution code）。**CTDE bir kural; gerçekleştirme yollarını gerçekten görebilmesi için.`o_i`- Evet.
- **奖励塑形警告（Reward shaping warning）。**MARL, ödül tasarımına karşı çok hassas bir koordinasyon hatası olarak kullanılır.
- **对于 LLM 智能体（For LLM agents）**Öncelikle, bir dizi stratejiyi düşünün. Sadece iletişim verileri, ödül sinyalleri, tüm altyapılar hazır olduğunda, MARL eğitimi için kullanın.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊ Ölçüm bağımsız akıllı bedenler ile MAPPO 风格 akıllı bedenler hedeflerine ulaşmak için adım sayısı farkı ◊ 6×6 网格 üzerinde farklar büyüyor mu yoksa azalıyor mu?
2. 实现竞争变体:两个智能体、一个奖励点,只有先达人获得奖励──历史上 MADDPG olarak hangi biçim doğal olarak rekabet ile ilgilenir?
3. 阅读 MADDPG(arXiv:1706.02275) 第 3 节──用你的表述,在伪代码中以符号形式实现精确的评论家更新规则──
4. 阅读MAPPO(arXiv:2103.01955)──作者为何认为,集中式价值 + PPO 能在其基准上击败离策略 MARL?列出三项最有力的主张──
5. CTDE'yi tasarım modeli olarak kullanmak, yanlış düşünülen LLM 智能体系统 (örneğin, araştırma akıllı vücut + özetleme + kodlama) için uygulanır.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 多智能体强化学习（MARL） | “Multi-Agent RL” | 用于多智能体系统的强化学习。 |
| 集中训练、分散执行（CTDE） | “Centralized Training, Decentralized Execution” | 利用全局信息训练；以局部策略部署。 |
| MADDPG | “多智能体 DDPG（Multi-Agent DDPG）” | 使用逐智能体评论家的 CTDE；评论家看到所有观察与动作。 |
| QMIX | “价值分解” | 对逐智能体 Q 做单调混合。用于合作环境。 |
| MAPPO | “多智能体 PPO（Multi-Agent PPO）” | 具有集中式价值函数的 PPO。2026 年默认基线。 |
| 价值分解（Value decomposition） | “各个 Q 之和” | 将联合 Q 表示为逐智能体 Q 的单调函数。 |
| 非平稳性（Non-stationarity） | “移动目标” | 其他智能体学习时，每个智能体的环境随之变化。MARL 的核心问题。 |
| 同策略 / 离策略（On-policy / off-policy） | “从当前策略 / 回放中学习” | PPO 是同策略（MAPPO）；DDPG 和 Q-learning 是离策略。 |
| SMAC | “StarCraft Multi-Agent Challenge” | 合作式微操基准，QMIX 最初成长的试验场。 |

## 延伸阅读(Daha Fazla Okumak)

- [Lowe 等：用于混合合作竞争环境的多智能体行动者评论家（Multi-Agent Actor-Critic for Mixed Cooperative-Competitive Environments）](https://arxiv.org/abs/1706.02275):MADDPG;NeurIPS 2017。
- [Rashid 等：QMIX：深度多智能体强化学习的单调价值函数分解（Monotonic Value Function Factorisation for Deep Multi-Agent Reinforcement Learning）](https://arxiv.org/abs/1803.11485):QMIX;ICML 2018。
- [Yu 等：PPO 在合作多智能体游戏中的意外有效性（The Surprising Effectiveness of PPO in Cooperative Multi-Agent Games）](https://arxiv.org/abs/2103.01955):MAPPO;NeurIPS 2022
- [BAIR 关于 MAPPO 的博客文章（BAIR blog post on MAPPO）](https://bair.berkeley.edu/blog/2021/07/14/mappo/)MAPPO sonuçlarını kolayca anlatabilirsiniz.
- [SMAC 仓库（SMAC repository）](https://github.com/oxwhirl/smac)StarCraft Çoklu Ajan Çabası.
