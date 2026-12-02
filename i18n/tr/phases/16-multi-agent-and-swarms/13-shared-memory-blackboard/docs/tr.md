# 共享记忆与黑板模式(Paylaşılan Hatıra ve Karakter Tablosu)

> 2026 yılında çok sayıda akıllı vücut sistemi iki şekilde varlığını sürdürdü:**消息池（Message pool）**,AutoGen GroupChat、MetaGPT gibi, sahiplerinin haberlerini gören,**带订阅的黑板（Blackboard with subscription）**, Context-Aware MCP、Matrix,智能体订阅相关事件── bunlar da çok akıllı vücut sisteminin tek durumlu parçasıdır, bu nedenle de önemli eksiklikler meydana gelir.**记忆投毒（Memory poisoning）**Bir akıllı vücut, gerçeklere ulaşırken, diğer akıllı vücutlar olarak kanıtlanmış içeriğe sahip olarak, doğruluk oranı yavaş yavaş düşer, hemen çöküşten daha zor bir şekilde çalıştırılır.

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~75 分钟

## 问题(Sorun)

Çok sayıda akıllı kişi paylaşım gerektirir. Bu, doğrudan bir programdır, ancak ekstra kopyalarla yeniden üretilmiş ortaklık durumudur. Tüm dünya çapında bir ortaklık oluşturmak için sınırsız büyüme ve kolaylık vardır.

Bir akıllı beden, hayalini paylaşım haline yerleştirir, tüm okuyucuları onun alt tarafını görür. İnsanın keşfi sırasında, düşünce zinciri beş adım içine girmiştir, çünkü en erken yazılan üçüncü haberdir.

Bu, bir hastalıkla ilgili bir kaydı oluşturan bir kaydı oluşturur. Bu, bir hastalıkla ilgili bir kaydı oluşturur.

## 概念(Könce)

### 两种主要拓(İki ana topolojisi)

**完整消息池（Full message pool）。**Her akıllı vücut tüm mesajları okuyor,AutoGen GroupChat 和 MetaGPT kullanımı bu şekilde── basit、ışın、 kontrol edilebilir, ancak diğer akıllı vücutların çalışmaları dolduğu için yaklaşık 10'a kadar genişletilmesi zordur.

```
agent-A ──写入──▶ ┌────────────────┐ ◀──读取── agent-D
                  │ 消息池         │
agent-B ──写入──▶ │                │ ◀──读取── agent-E
                  │（全局日志）    │
agent-C ──写入──▶ └────────────────┘ ◀──读取── agent-F
```

**带订阅的黑板（Blackboard with subscription）。**智能体声明感兴趣 主题,底层只路由相关消息──CA-MCP(arXiv:2601.11595) 和Matrix 去中心化框架(arXiv:2511.21686)

```
                  ┌─ 主题: prices ───┐
agent-A ──发布──▶ │                  │ ──▶ agent-D（已订阅）
                  ├─ 主题: orders ───┤
agent-B ──发布──▶ │                  │ ──▶ agent-E（已订阅）
                  ├─ 主题: alerts ───┤
agent-C ──发布──▶ │                  │ ──▶ agent-F（已订阅）
                  └──────────────────┘
```

### Her biri kazandığında)

- 智能体少 ((< 10) 、异构、对话时域短时,**完整消息池**占优―― Herkes her şeyi görürken, analiz kim söylediğini çok basit―
- 智能体很多、角色同质但实例众多(群体) 对话长时间运行时,**黑板**占优──路由节省词元成本、减少上下文污染──

生产系统常混用: üst kattaki düzenleme kattaki küçük tam bir havuz, alt kattaki işçi kattaki siyah tablo.

### Bir senaryoda hafıza zehirlenmesi)

Üç tane akıllı vücut araştırma görevi: A bir araştırmacı, B bir özetleyici, C bir analizci.

1. Bir 获取页面,写入共享状态:研究报告准确率提升 42%──
2. ページ实际说提升4.2%──A 幻觉出了小数点错误──
3. B 读取共享状态后写:报告准确率大幅提升 42%
4. C 读取共享状态后写:建议采用,42% 提升具有变性──
5. Son raporda hiç olmadığı %42'lik bir sayı alıntılandı.

没有智能体崩,没有测试失败,系统工作了──幻觉通过共享状态从一个上下文进入所有下游推理──

### Neden yapısal bir sorun?

没有共享状态,A 的幻觉留在A 上下文中,下游重新获取或推导,可能发现错误――朴素共享状态让A 的上下文成为所有者的上下文,把幻觉洗成事实――

 problem ortaklık durumu değil,**没有来源追踪、没有独立验证者的共享状态**❖ Üç önlem:

1. **每次写入记录来源（Provenance）。**Her kayıt kim yazdı, ne zaman yazdı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne zaman yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı, ne yazıldı
2. **写入版本化并仅追加。**Düzeltme, eski kayıtların yeni kısımlarını değiştirmek, orijinal olarak yenilenmek değil, denetim yollarını korumakla birlikte.
3. **至少保留一个不能写共享状态的智能体。**Sadece okuyucu çekim, yeniden elde et, işaretleme. Bu yüzden yanlış bir şekilde yanlış yönlendirilmiş olabilir.

### 黑板先例(Blackboard precedent,Hayes-Roth 1985)

黑板模式比 LLM 智能体早四十年──Hayes-Roth(1985,控制的黑板架构)描述专职知识源(Knowledge Source) observar全局黑板、贡献局部解并触发其他知识源──2026年黑板(CA-MCP、Matrix) Benzer şekilde, sadece LLM 智能体成为知识源,JSON 块成为局部解──旧文献、已有争议的机会式控制、一致性方案,现代系统正在重新发现──

### 投影与完整视图(Projeksiyon vs. Tam Görüntü)

純黑板, her aboneye aynı konuyu özetlemeyi sağlar.**逐智能体投影（Per-agent projection）**:为角色定制视图──LangGraph 状态归约器是 2026年典型实现,归约函数将全局状态折叠成角色切片──

逐智能体投影扩展更远,但需要模式,否则每个智能体提示词都在重新拼临时投影──

### 写争用模式(Yazma içerik biçimleri)

Birçok akıllı kişi aynı anda yazıyor ve yazıyor.

- **串行写入者（Sequential writer，单生产者）。**Tüm yazılar bir koordinasyonla uyumlu, basit ama şişelik bir şekilde yazılmıştır.
- **带版本的乐观并发（Optimistic concurrency）。**Her kayıtda bir versiyon var, versiyon başarısız ve tekrar deneme, klasik veri tabanı teknikleri vardır.
- **主题分区（Topic partitioning）。**Farklı bir akıllı vücut farklı temalara sahiptir, farklı temalar kullanılmaz, ancak farklı alanlar için sınırları tasarlanmalıdır.

Çoğu 2026 yıl çerçevesinde, LLM 调用足够慢,争用罕见,瓶 no明显影响

### Yazılmaz doğrulayıcı)

En önemli hafifleme önlemleri sadece okuyucularındır.

- 验证人与团队共享状态,读取黑板或消息池──
- 验证者没有共享状态写句柄,只能写独立验证通道──
- 验证者独立获取写入引用的来源,标记分歧──
- 验证者输出路由给人类或独立决策智能体,绝不反回池──

没有隔离,验证输遇成为池中新条目,受污染的池污染验证人,验证人再污染验证结果──

```figure
swarm-blackboard
```

## 动手实现(Build It)

`code/main.py`Python standart kütüphanesi ile iki tür geliştirme, ilaç saldırılarını basitleştirme ve üç tür yumuşak başlılık önlemleri gerçekleştirmek için kullanılır.

- `MessagePool`:可完整读取的线程安全仅添加日志──
- `Blackboard`Konu: Önemli bir konu:
- `ProvenanceEntry`:每次写入记录 (yazar, zaman damgası, prompt_hash, source_uri)
- `PoisoningScenario`: 三智能体研究任务,A 幻觉出小数点错误,印最终报告──
- `Verifier`Bu nedenle, bu durumun bir sonraki aşaması olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer aşama olarak, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir diğer bir şekilde, bir şekilde, bir diğer bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde,

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- 运行 1(无验证者):幻觉的42% 传播到最终报告──
- 运行 2(有验证人):验证者标记不一致,池标为旗,最终报告包含撤回声明──

## 实际应用(Use It)

`outputs/skill-memory-auditor.md`审计多智能体共享记忆设计的来源追踪、版本管理、验证者隔离──新架构投产前运行──

## 交付成果(Gemiş Yap)

任何共享记忆设计都应:

- Her gün kayıtlı kaynak:`(writer, timestamp, prompt_hash, tool_calls_cited, source_uri)`- Evet.
- Günlük sadece eklenir. Düzeltme, yeni bir tarihe atfeder.
- En azından bağımsız kaynaklı bir erişim yeteneği olan bir akıllı kuruluş oluşturmak.
- 验证输出走独立通道,不回共享池──
- 记录替代性写入占比,上升是幻觉模式的早期证据──

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, xác nhận运行 1 传播幻觉,运行 2 发现它──
2. 增加第二幻觉:B 编编数据集大小──验证者应发现两者,无需专门为任何一个调校──
3. Tamamını değiştirir.`prices`- Evet.`summaries`- Evet.`analyses`Tema: Bölümlerin siyah tahtası.
4. Hayes-Roth, 1985), iki çeşit bulma çalışmaları üzerinde konuşulmamıştı.
5. CA-MCP(arXiv:2601.11595),                                                                                                                                                                                                                                                        `code/main.py`İç İç mesaj havuzu veya kara tahtası 类──CA-MCP 额外增加哪些原语?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 消息池（Message pool） | “共享聊天历史” | 所有智能体读取的仅追加日志，完全透明，扩展差。 |
| 黑板（Blackboard） | “共享工作区” | 主题键控发布/订阅，订阅相关主题，扩展更远。 |
| 来源追踪（Provenance） | “谁写了什么” | 每次写入的元数据：写者、时间戳、提示词、来源。 |
| 记忆投毒（Memory poisoning） | “幻觉传播” | 一个错误进入共享状态，下游当成事实。 |
| 仅追加（Append-only） | “不原地更新” | 纠正用新条目取代旧条目，保留审计轨迹。 |
| 不可写验证者（Unwritable verifier） | “独立审计员” | 重新获取来源并标记不一致的只读智能体。 |
| 投影（Projection） | “限域视图” | 从全局状态计算的逐智能体视图，LangGraph 归约器是典型。 |
| 知识源（Knowledge Source） | “专职智能体” | Hayes-Roth 1985 年对黑板参与者的称呼。 |

## 延伸阅读(Daha Fazla Okumak)

- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)MAST sınıfı, hatırlamalar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar, hastalıklar,
- [CA-MCP：上下文感知多服务器 MCP（Context-Aware Multi-Server MCP）](https://arxiv.org/abs/2601.11595): koordin MCP  server s ortaklık üzerine aşağıdaki depolama
- [Matrix：去中心化多智能体框架（decentralized multi-agent framework）](https://arxiv.org/abs/2511.21686): Centered düzenleyiciler haber sırası siyah tablo
- [LangGraph 状态与归约器（state and reducers）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): üretimdeki her akıllı vücut projesi
- [Anthropic：如何构建多智能体研究系统（How we built our multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system): Production Deployment'in kaynakları ve onay açıklaması
