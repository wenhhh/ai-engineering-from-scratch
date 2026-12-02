# 智能体的参与者模型:异步消息与带类型运行时(Agentler için Aktör Model  Async Mesajlar ve Tiplenmiş Çalışma Zamanları)

> Bu model üzerinde yeni bir şekilde tasarlanmış olan akıllı vücut düzenlemesi; bu çerçeve şu anda sürdürülmekte olan Microsoft Agent Framework tarafından üretilen ve ardından yapılan bir proje.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 12（工作流模式，Workflow Patterns）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 描述参与者模型(Actor model):智能体即参与者,消息是唯一进程间通信(IPC) modu, her katılımcı单独隔离故障──
- AutoGen v0.4'in üç API katmanı:Core,AgentChat,Ekstensiyonlar ve kendi kullanımları
- 解释为什么将消息传递与处理解,故障隔离和自然并发,故障隔离和自然并发,故障隔离和自然并发,故障隔离和自然并发,故障并发,故障并发,故障并发,故障并发,故障隔离和自然并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障并发,故障,故障并发,故障,故障并发,故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故故
- Python standards kitlesini kullanan katılımcıların çalışmasını gerçekleştirdiğinde, iki akıllı kod değerlendirme süreci üzerine taşınır.

## 问题(Problem)

Çoğu akıllı beden çerçevesinin aynıdır: bir akıllı beden üretir, diğerinin tüketimi, 调用中──失败会使调用崩,并发是后附的,分布式部署需要重写──

AutoGen v0.4'in cevabı katılımcı modelidir. Her akıllı vücut özel bir alıcı kutusuna sahip katılımcıdır. Bilgi, yalnızca bir iletişim biçimidir, çalıştırıldığında teslim edilecek ve anlaşılacak.

## 概念(Konsep)

### 参与者(Aktörler)

参与者拥有:

- Özel durum, dışı kesinlikle doğrudan ziyaret edilmez.
- Bu da bir haber.
- 处理器:`receive(message) -> effects`, etkisi diğer katılımcılara gönderilebilir yeni katılımcılar oluşturmak, kendiliğinden yenilemesini durdurmak.

İki katılımcı kaydı paylaşamaz, sadece mesaj gönderebilir.

### Üç API katmanı

AutoGen v0.4 bağlantıyı üç katı olarak bölüyor:

1. **Core。**Alt katılımcı çerçevesinde,`AgentRuntime`- Evet.`Agent`- Evet.`Message`- Evet.`Topic`异步消息交换,事件驱动──
2. **AgentChat。**任务驱动的高层 API,替代 v0.2 的 ConversableAgent──包含 `AssistantAgent`- Evet.`UserProxyAgent`- Evet.`RoundRobinGroupChat`- Evet.`SelectorGroupChat`- Evet.
3. **Extensions。**集成层, OpenAI, Antropic, Azure, Tool and Memory, dahil olmak üzere.

### Neden çözülmesi önemli?

V0.2 modelinde,调用`agent_a.chat(agent_b)`A.B.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.A.`send(agent_b, msg)`Bu, üç sonuç getirir:

- **故障隔离（Fault isolation）。**智能体 B 崩 崩 不会使智能体 A 崩;运行时捕获B 处理器的失败,再决定如何处理,如记录、重试、送入死信队列──
- **自然并发（Natural concurrency）。**Aynı zamanda birçok haber var, farklı katılımcılar kendi alıcı kutularını işlemeyi başlatıyorlar.
- **适合分布式（Distribution-ready）。**Katılımcı aynı süreçte ya da başka bir ev sahibi üzerinde olsun, alıcı kutusu +                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

### Topolojiler

- **RoundRobinGroupChat。**智能体按固定顺序轮流执行──
- **SelectorGroupChat。**选择器智能体根据对话上下文决定下一位执行者──
- **Magentic-One。**面向网页浏览、代码执行、文件处理的参考多智能体团队, AgentChat 之上建立的

### 可观测性 (Körülebilirlik)

内置 OpenTelemetry 支持──每条消息输出一个跨度(Spanish),工具调用按照 2026 年 OTel GenAI 语义约定(第 23 课)携带 `gen_ai.*`属性──

### 状态:维护模式(Status: bakım modusu)

2026 yılının başında, AutoGen v0.7.x  sabit, araştırma ve orijinal kullanılabilir. Microsoft, son ürünlerin üretime yönlendirildiği üzerinde yoğunlaşacak. Microsoft Agent Framework, 1.0 resmi olarak yayınlandı.

```figure
actor-mailbox
```

## 动手实现(Build It)

`code/main.py`实现标准库参与者运行时:

- `Message`:带类型载荷,包含 `sender`- Evet.`recipient`- Evet.`topic`- Evet.`body`- Evet.
- `Actor`:带 `receive(message, runtime)`Çıkarım sınıfı.
- `Runtime`Bu, bir grup kişilik bir ilişki içermektedir.
- 双参与者演示:`ReviewerAgent`评审代码,`ChecklistAgent`运行检查清单;两者交换消息直到达成共识──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示消息投递、 bir katılımcı simulye bir hata meydana geldi ve diğerinde çökmedi, ayrıca iki taraf da ortak bir sonuca vardılar.

## 实际应用(Use It)

- **AutoGen v0.4/v0.7**(维护中): araştırma, orijinal ve çok zeki vücut modelini destekleme.
- **Microsoft Agent Framework**:生产继任者,2025 年 10 月公开预览; yenilenmiş API'de aynı katılımcı model düşüncelerini kullanmak
- **LangGraph 群体拓扑（Swarm topology）**(第 13 课): ortak araçlar ile ortak bir şekilde benzer bir model gerçekleştirmek.
- **自定义参与者运行时（Custom actor runtime）**: belirli bir transmissi zaman, örneğin NATS、RabbitMQ、gRPC。

## 交付成果(Gemiş Yap)

`outputs/skill-actor-runtime.md`Çok sayıda akıllı vücut görevleri oluşturmak için en az katılımcı kullanılırken ve takım modülü, RoundRobin veya Selector seçilebilir.

## 练习(Eğitimler)

1. 添加死信队列(Dead-letter queue,DLQ): işlemci sıradan bir şekilde atılır, başarısız bir haber kalır, yapay bir kontrol için geçerlidir.
2.  gerçekleştirmek `SelectorGroupChat`Seçimci: Seçimci katılımcı: Dialog Status
3. 添加分布式传输: JSON-over-HTTP  sunucuları kullanarak süreç içi sıraları değiştirerek katılımcıların farklı süreçlerde çalışmasına olanak sağlar.
4. Bu, bir diğer gelişme ve gelişme yoluyla gerçekleşecek.`gen_ai.agent.name`- Evet.`gen_ai.operation.name`- Evet.
5. 阅读 AutoGen v0.4 架构文章──将玩具实现迁移到真实 `autogen_core`API... Üretim için önemli olan hangi konuları unuttuğunuzu?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 参与者（Actor） | “智能体” | 私有状态 + 收件箱 + 处理器，没有共享内存 |
| 消息（Message） | “事件” | 带类型载荷，是参与者唯一交互方式 |
| 收件箱（Inbox） | “邮箱” | 每参与者的待处理消息队列 |
| 运行时（Runtime） | “智能体宿主” | 路由消息并隔离故障的事件循环 |
| 主题（Topic） | “通道” | 参与者间命名的发布订阅路由 |
| 故障隔离（Fault isolation） | “让它崩溃” | 单个参与者失败不会使其他参与者崩溃 |
| RoundRobinGroupChat | “固定轮转团队” | 智能体按顺序轮流执行 |
| SelectorGroupChat | “上下文路由团队” | 选择器决定下一位执行者 |
| Magentic-One | “参考团队” | 面向网页、代码、文件的多智能体团队 |

## 延伸阅读(Daha Fazla Okumak)

- [AutoGen v0.4，Microsoft Research](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/): yeniden tasarlanmış yazı
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil: Şekil
- [OpenTelemetry GenAI 语义约定（Semantic conventions）](https://opentelemetry.io/docs/specs/semconv/gen-ai/):AutoGen 默认输出跨度──
