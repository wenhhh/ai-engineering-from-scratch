# 生产扩展:队列、检查点与持久性(Production Scaling  Sırlar, Kontrol Noktalar, Durability)

> Çok akıllı sistemlerin binlerce işletim sistemine ulaşması gerekiyor.**持久化执行（durable execution）**Bu nedenle, uzun grafikler, her bir aşamada, basamaklar üzerinde çalışarak, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre, bir sürece, bir sürece, bir sürece, bir sürece, bir sürece, bir sürece, bir sürece, bir sürece, bir sürece, bir sürecececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece`thread_id`写入检查点(默认使用 Postgres);工作进程崩会释租约,由另一个工作进程恢复──智能体可以无限休眠,等待人工输入──**MegaAgent**(arXiv:2408.09955) için her akıllı vücut işletim üreticisi tüketicisi sıra, üç durumlu (Idle / Processing / Response)**纤程 / 异步（Fiber/async）**优于每任务一线程:线程 99% 的时间空 等待代币, 纤程在 I/O 时协作式让出执行权──相反观点:Ashpreet Bedi'nin Scaling Agent Software主张,在载荷证明需要更多组件前,只使用**FastAPI + Postgres，不加其他东西**Bu ders, basit bir yapı oluşturur, sürekli bir kontrol noktası günlüğü oluşturur, durum değişikliğine sahip, bire bire akıllı iş sırası, farklı adımlar ve çizgiler karşılaştırıldığında gösterim yaparak, basit bir başlangıçtan pratik ilkeleri uyguluyor.

**Type:** Learn + Build
**Languages:** Python (stdlib, `asyncio`, `sqlite3`), TypeScript
**Prerequisites:** Phase 16 · 09 并行群体网络（Parallel Swarm Networks）, Phase 16 · 13 共享记忆（Shared Memory）
**Time:** ~75 分钟

## 问题(Sorun)

Bir notda çalışmakta olan bir çok akıllı vücut orijinal biçimi, üç akıllı vücut ortak bir bellek olay döngüsünde oluşmaktadır.

- 智能体有时运行数小时(长期研究、回路中的人等) ⋅
- 工作进程会崩, yeniden başlatılır, kayboluyor.
- En yüksek yük ortalama değerin 10 katıdır, seviyelerin genişlemesi gerekir.
- Kullanıcılar akıllı işletme ücretleri, ücretleri bir kez için gereklidir.

İç kayda olay döngüsü üzerinde herhangi bir sorunu çözemez.

1. 带检查点工作流引擎(Temporal、LangGraph 运行时)
2. 带状态存储的消息队列(Postgres + SQS/RabbitMQ)
3. 行动者模型框架(MegaAgent için her akıllı vücut üreticileri tüketicileri ayarlamak)
4. Kendini geliştirmek için FastAPI + Postgres(Bedi 的主张)

Bu ders, her türlü programın küçük bir versiyonunu oluşturur.

## 概念(Könce)

### 持久化执行模式(Gönüllü yürütme, örneği)

持久化执行引擎在每步(LangGraph 超步称为) 后持久化完整程序状态──崩时:

```
工作进程在步骤中途崩溃
  -> 租约超时
  -> 另一个工作进程接手 thread_id
  -> 从最后的检查点恢复
  -> 不产生重复副作用
```

成立条件:

- **可序列化状态（Serializable state）。**Tüm akıllı bedenlerin durumu daimleşmelidir.
- **确定性恢复（Deterministic resume）。**                                                                                                                                                                                                                                                              
- **幂等副作用（Idempotent side effects）。**Dışişleri düzenlemesi (Yönetici)

LangGraph 在每个超步后写检查点;Temporal 在每个活动后写入;Restate 使用事件追溯源日志──三者实现相同模式──

### Her adım kontrol noktası için bir kontrol noktası)

LangGraph 运行时为例: her akıllı vücut bir `thread_id`; status is带类型字典; her aşama bir satır yazılmalıdır.`interrupt()`İnsani giriş bekleyin; çalışmada kalıcı durum ve iş süreci serbest bırakılsın.

Bu 2026 Nisan'ın bir referans üretim tasarımı.

### MegaAgent'in her akıllı kişi takımını oluşturmak için bir sıra)

arXiv:2408.09955  büyüklükteki bir deneyi tanımlar:

```
智能体 i：
  state ∈ {Idle, Processing, Response}
  in_queue   <- 发给智能体 i 的消息
  out_queue  -> 回复 + 副作用

协调者：
  组内聊天（同组智能体）
  组间管理员聊天（高层路由）
```

双层协调使组内对话保持密集,组间对话保持稀疏, bu binlerce akıllı kişinin ölçeğinde linear maliyetleri sürdürme biçimidir.

### 异步与每任务一线程 (Hızlılık vs. iş başına ip)

LLM 调用受 I/O 限制──等下一个代币的线程 99% 的时间处于空──每个线程约占 1MB内存;10,000 发调,只需要10GB──

纤程(Python `asyncio`、Goru rutinleri 、Rust `tokio`) I/O 时协作式中让执行权──同样,10,000调调可以轻松容纳在单个进程内──在 LLM 智能体规模下,异步不是优化,而是架构本身──

Örneği: CPU  limiti altındaki işlemler (İşlemeler, 分词器技巧) hala bir işlemi veya süreci gerektirir.

### Bedi'nin karşı görüşü

Scaling Agentic Software(Ashpreet Bedi,2026) inanıyor ki, çoğu ekip ölçüm yüklemeden önce aşırı tasarım yapıyor。 pratik olarak kullanılır:

- FastAPI + Postgres.
- Her zaman akıllı beden çalışması; 乐观并发原地更新状态的使用──
- - Evet .`pg_notify`Ya da basitçe Seleri 工作进程执行后台任务──
- Uygulama kodlarında yeniden deneme stratejisini gerçekleştirmek.

Bu, genellikle tüm ihtiyaçlarıdır. Ölçüler başarısız olduğunda yeniden yükseltmeyi doğruluyor.

Prinzip: basit yapıların çözülemeyen belirli sorunlarla karşılaştığında, sadece kalıcı bir uygulama çerçevesini benimsemek, erken bir şekilde benimsemek, zaman kaybını geri dönüşün üretilmemesi sürecinin yükü üzerinde giderir.

### 恰好一次语义(Düzenle bir kez semantik)

Üretimsel yöntemler:

- **每次运行一个去重键（Dedup key per run）。**Her yan etkisiyle birlikte kullanın.
- **发件箱模式（Outbox pattern）。**副作用 önce yazılmalı, sonra bağımsız süreç tarafından gerçekleştirilmelidir.
- **补偿事务（Compensating transactions）。**Yan Yan Yanıt Başarısı , Ama Takip Kayıtları Başarısız Olduğunda, Tamir Yapın 

Bunlar, veri tabanı mühendisliği modudur, LLM özel değildir.

### 彩虹部署 (Rainbow deployment)

Anthropic'in çok akıllı vücut araştırma sistemi kullanıyor 彩虹部署:多多智能体运行时版本并发运行,避免每次代码部署都终止长时智能体──让一部分流量金丝雀试用新版本;旧版本中的智能体完成后,再退役旧版本──

Bu, uzun süreli durumlu sistemlerin standart uygulamasıdır; 2026 yılına göre, akıllı vücutların sürdürülebilir saat sayısı vardır, bu nedenle dağıtım döngüsü uyumlu olmalıdır.

### 典型生产检查清单(Kanonik üretim kontrol listesini)

- 持久化状态(检查点、快照,或发件箱 + 可重放日志)
- İşte bazı yan etkileri
- LLM 调用提供异步 I/O 层──
- En azından bir kez teslim ve tekrar gönderilmek.
- Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Ç Ç Ç Çeviri: Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç
- 可观测性:逐智能体轨迹、超步审计、重试计计器──

```figure
sw-checkpoint-replay
```

## 动手构建(Build It)

`code/main.py`实现了:

- `CheckpointStore`SQLite için arka uç, İLİNİNİN KEY için kontrol noktaları için bir dizin.
- `run_with_checkpoint(agent, thread_id)`:模拟运行中崩, son kontrol noktasından ikinci çalışma süreci tarafından kurtarıldı
- `AgentQueue`:逐智能体的空腹 / İşleme / Cevap 状态机,带小型工作队列──
- `demo_async_vs_threads()`Bölüm: Asyncio ve İletişim yoluyla 500 个并发模拟LLM 调用, rapor gerçek zaman ve tahminlerin zirve değerleri内存

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:模拟崩后检查点恢复成功;异步版本在 < 1 秒内处理 500 发发调;线程版本需要数秒,且每个发发单元使用内存高出若干数级;;

## 实际使用(Yapın)

`outputs/skill-scaling-advisor.md`Sürdürülme için uygulama programı önerilmektedir:FastAPI + Postgres、LangGraph 运行时、Temporal 或自定义──Bazı yüklere, durum koruma ihtiyaçlarına ve konuşma frekansına göre校准──

## 交付上线(Gemiş Ol)

典型生产加固:

- **从简单开始（Start simple，Bedi 原则）。**FastAPI + Postgres kullan, ölçümler başarısız olduğunu kanıtlarken.
- **优化前先全面埋点（Instrument everything before optimizing）。**逐次运行延迟直方图、每步耗时、重试次数、失败分类──
- **副作用采用发件箱模式（Outbox pattern for side effects）。**Özellikle de ödemeler ve dış API'ler.
- **彩虹部署（Rainbow deploys）。**Çeviri sırasında sürekli olarak devam eden akıllı beden çalışmaları.
- **遇到以下具体问题时，采用持久化执行引擎（Adopt durable-execution engines，Temporal / LangGraph / Restate）：**长达一小时的人在回路等待、跨区域协调、复杂重试 / 补偿策略──
- **I/O 层采用异步（Async for the I/O layer）。**线程 sadece CPU 限制后处理 için kullanılır.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ Kontrol noktasının tekrar geçerli olduğunu doğrulayın; ölçüm farklılıkları ile yolların gelişimi arasındaki farkı doğrulayın.
2.  gerçekleştirmek**发件箱（outbox）**表: Her araç çağrısı önce yazılı olarak gönderilme kutusuna, sonra bağımsız bir rutin / görev yerine getirilmesi, iki kez kullanılacak, test edilmesi, diğerleri tarafından kullanılacak.
3. 模拟**彩虹部署（rainbow deploy）**İki sürüm sürümlü olarak yayımlanmıştır; her yolun yarısı yeni bir thread_ids; eski sürümde devam eden linklerin kesilmediğini doğrulayarak.
4. Aşağıdaki bağlantılarda LangGraph 运行时文档── kendiliğinden oluşturulan FastAPI + Postgres  versiyonunda, hangi işlevler en fazla zaman harcar? Bu, kullanımı için bir neden mi yoksa ertelenmek mi?
5. 阅读 MegaAgent(arXiv:2408.09955) 第 3 节──其两层协调(组内 + 组间管理员聊天) 是显式的──图出如何将其映射到具有两类队列的消息队列──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 持久化执行（Durable execution） | “持久化程序状态” | 引擎在每个超步后写入状态；崩溃恢复具有确定性。 |
| 超步（Super-step） | “事务边界” | 检查点之间的工作单元。LangGraph 术语。 |
| thread_id | “智能体运行标识符” | 绑定检查点与恢复逻辑的键。 |
| 幂等性（Idempotency） | “可安全重试” | 重复副作用产生的结果与执行一次相同。 |
| 发件箱模式（Outbox pattern） | “解耦副作用” | 将意图写入表；由独立执行器执行并标记完成。 |
| 至少一次投递（At-least-once delivery） | “可能重复” | 消息队列语义；去重键使消费者实现有效一次。 |
| 彩虹部署（Rainbow deploy） | “版本重叠” | 长时工作负载期间，多个运行时版本并发存在。 |
| 异步纤程（Async fiber） | “协作式让出” | 用户态并发；对于受 I/O 限制的负载，比线程便宜。 |
| 检查点（Checkpoint） | “状态快照” | 超步边界处的序列化状态，是恢复的关键。 |

## 延伸阅读(Daha Fazla Okumak)

- [LangChain：生产级深度智能体背后的运行时（The runtime behind production deep agents）](https://www.langchain.com/conceptual-guides/runtime-behind-production-deep-agents):LangGraph 运行时设计。
- [MegaAgent](https://arxiv.org/abs/2408.09955): her akıllı vücut üreticisi tüketicisi sıra; binlerce并发 akıllı vücut iki kat koordinasyonu。
- [Matrix](https://arxiv.org/abs/2511.21686)Bu, bir koordinasyon temelinde merkezileştirilmiş bir çerçeve olarak kullanılır.
- [Temporal 文档（docs）](https://docs.temporal.io/):: Sürekli çalışmalar için bir referans motoru
- [Anthropic：多智能体研究系统（Multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system): rainbow deployment içinde üretim deneyimi
