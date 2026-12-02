# 并行 / 群体 / 网络化架构(Parallel / Swarm / Networked Architectures)

> Kontrolcülerin aksine, burada merkez karar vericileri yoktur. Akıllı bedenler, farklı çalışma ve yazma sonuçları elde eder. LongGraph 明确支持向去中心化动态环境的群体架构 (Swarm Architecture) .Matrix (arXiv:2511.21686) kontrol akımını ve veri akımını dağıtılmış sıralar ile aktarılan sıralı mesajlar olarak gösterir.

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`, `queue`), TypeScript
**Prerequisites:** Phase 16 · 05 监督者模式（Supervisor Pattern）, Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(Sorun)

监督者, birkaç işçiye kadar genişleyebilir, bu birkaç yüz kişiye kadar?

群体架构反转设计── artık merkez planlayıcıları tarafından gönderilmez, fakat işçi ortak bir takımdan görev alır──协调内置于事件总线语义────编辑者无,系统可以持续扩展,直到队列达到极限──

## 概念(Könce)

### 结构(Şekil)

```
                ┌──── 共享队列 ───────┐
                │                      │
       ┌────────┼────────┐  ◄──────┬───┘
       ▼        ▼        ▼         │
     工作者   工作者   工作者   工作者
      A        B        C        D
       │        │        │         │
       └────────┴────────┴─────────┘
                 │
                 ▼
               结果池
```

没有编排者──每个工作者重复:拉取任务、处理、写结果,并可将后续任务进入队──

### 群体何时适合 (Sovya uyum sağladığında)

- **大量独立任务。**抓取、转换、分类, görevler birbirine bağlı değildir.
- **耗时不同的工作。**Bazı görevler 100 ms, diğerleri 10s sürerse, gruplar otomatik olarak yükü dengeleyebilir, hızlı işçiler bir sonraki görev alır; denetçi ise sürenin tahmin edilmesi gerekir.
- **吞吐量优先于确定性。**关注总完成时间,而非严格顺序──

### 群体何时失败 (Sovun başarısız olduğu zaman)

- **有序工作流。**3. adım 2. adım çıkış gerektirir.
- **需要全局计划的任务。**复杂研究问题受益于规划者──研究员群体产出独立事实,而非连贯报告──
- **调试。**没有中心日志,又是异步工作,复现缺陷成本高──

### Matrix ((arXiv:2511.21686)

Matrix, 2025 yılında grup düşüncelerinin doğal sonuna kadar götürülmesiyle ilgili bir makaledir: kontrol akımı ve veri akımı, dağılımı bir dizi dizi içinde sıralanmış bir haberdir.

贡献 (a) 贡献 (a) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b) 贡献 (b)  贡献 (b)                                                                                                                                                                                                                                                                                  

### 图框架中的群体(Grafik çerçevelerinde bir sürü)

LangGraph 2025 文档明确将群体架构列为多智能体模式之一:智能体是节点,边构成有环有图,任何节点都可从池中激活──工作者根据条件选择可用工作,而不是监督者分配──

### 故障模式: açlık ve sıcak nokta yoğunluğu

Eğer tüm işçiler en hızlı görevi alırsa, uzun görevler sadece kalanlara kadar devam eder.

缓解措施:
- 带显式老化(老龄化) 的优先队列:等越久,优先级越高──
- 工作者专门化: Bazı işçiler sadece uzun görevler alır.
- 背压(Back-pressure): sıra sıralarına giren kısa görevlerin sayısını sınırlamak

### Kontent tabanlı yönlendirme bağlantısı)

群体天然适合基于内容的路由 (Üzerinde Temel Routing, 第22 课)  Sadece genel sıralar kullanmak yerine, her haber türü için,专职工作者 yalnızca kendi türünü abone eder.

```figure
sw-work-stealing
```

## 动手实现(Build It)

`code/main.py`实现从共享 `queue.Queue`拉取任务的 4 工作者线程群群── görev süresi farklı, 快有慢──演示对比:

- **串行基线：**Bir işçi tüm görevleri halleder.
- **固定分配：**Her görev önceden belirli bir işçiye, bir denetçi modeline benzer şekilde dağıtılır.
- **群体：**工作者 from shared squire 拉取任务── İşçi ortak bir ekipten görev alıyor.

群体自动平衡负载; 固定分配在分配任务较慢时,使快工作者置──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出显示各工作者任务数 (r) 群体分配不均但优优) 和壁钟时间──

## 实际应用(Use It)

`outputs/skill-swarm-fit.md`评估任务应使用群体还是监督者──输入任务独立性、耗时差、排序要求、可调试性需要──

## 交付成果(Gemiş Yap)

检查清单:

- **带老化的优先队列。**防止长任务 açlık.
- **工作者幂等性（Idempotency）。**工作者中途崩时, görevler çok kez çekilebilir.
- **持久队列（Durable queue）。**生产中使用 Kafka、Redis Streams 或数据库队列──`queue.Queue`Sadece kayıtta.
- **按任务观测。**Her görevde bir izleme kimliği var, her çalışan kayıtlı olarak çalışmaktadır.
- **背压。**队列增长快于工作者消耗时,减慢生产者──

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊ Zamanı değişen iş yükü içinde, gruplar sabit dağılımdan ne kadar hızlı?
2. 增加优先队列变体(用 `queue.PriorityQueue`)。 görevin önemine göre 字段分配優先, observer susun loading下低優先任務が飢えているか.
3. 实现热点检测器:任一工作者处理任务超过最慢工作者 3倍时记录日志――Bu görevlerin zaman harcamasının dağılımı hakkında ne gösterir?
4. 阅读Matrix 论文(arXiv:2511.21686) özet ve 3. bölüm, bir spesifik kazançla bir kurbanla bir genişleme ile bir geri dönüşü ve kesinliği belirtir.
5. Onu oluşturmak için kullanın.`queue.Queue`, işçi sadece belirli tipleri abone eder.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 群体架构（Swarm architecture） | “去中心化智能体” | 工作者从共享队列拉取任务，无中心编排者。 |
| 事件总线（Event bus） | “智能体订阅主题” | 按类型或内容向工作者路由任务的消息代理。 |
| 饥饿（Starvation） | “任务从不运行” | 高优先级工作持续到达，使低优先级任务一直无人领取。 |
| 热点集中（Hot-spotting） | “一个工作者被淹没” | 大部分任务落到一个工作者的负载不均。 |
| 背压（Back-pressure） | “减慢生产者” | 队列满时通知上游停止生产的机制。 |
| 幂等工作者（Idempotent worker） | “可安全重跑” | 同一任务处理两次产生相同结果；工作者可能中途崩溃，因此必须如此。 |
| 持久队列（Durable queue） | “崩溃后仍存活” | 磁盘或复制存储支持的队列，工作者崩溃不会丢任务。 |
| Matrix 框架（Matrix framework） | “完全消息传递的群体” | 数据流和控制流都是分布式队列上的序列化消息。 |

## 延伸阅读(Daha Fazla Okumak)

- [LangGraph 工作流与智能体：群体架构（Swarm Architecture）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): açık grup destek
- [Matrix：多智能体系统去中心化框架（A Decentralized Framework for Multi-Agent Systems）](https://arxiv.org/abs/2511.21686):完全消息传递群体
- [Anthropic 工程：Research 为何选监督者而非群体（why supervisor not swarm in Research）](https://www.anthropic.com/engineering/multi-agent-research-system)Bu seçim neden yapıldı?
- [AutoGen v0.4 行为者模型文档（actor-model docs）](https://microsoft.github.io/autogen/stable/)Evren Sürükleyen Aktörler: GroupChat daha yakın gruplara
