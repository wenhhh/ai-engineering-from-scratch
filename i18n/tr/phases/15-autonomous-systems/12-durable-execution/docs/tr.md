# 长时间后台智能体:持久执行(Uzun Süren Arkaplan Ajanları: Sürekli İcra)

> Bir tek kişiye değil, bir tek kişiye.`while True`循环持续运行──每次 LLM 调用都被封装为支持检查点、重试和重放活动(Activity)──Temporal of OpenAI Agents SDK 集成于 2026 年 3 月正式全面可用(General availability,GA)──Claude Code Routines(Anthropic)`thread_id`Bu daha kolay kullanılabilir arayüzlerin arkasında, iş akışı düzenleme (Workflow Orchestration) bu olgun bir modudur; yeni gelişen sadece LLM bu belirsizlik etkinliğini kullanır, sonuçları geri kazanma sırasında belirlenmiş bir şekilde yeniden düzenlenmelidir.

**Type:** Learn
**Languages:** Python（标准库，最小持久执行状态机）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~60 分钟

## 问题(Problem)

设想智能体运行四小时,调用三个工具、两次询问用户、发出四十次 LLM 调用──运行到一半,主播重启,会怎么样?

- 朴素 `while True`Dönem: tüm kayıp, baştan başlamaya.
- 持久执行(Durable execution): 持久日志重放结果──, 持久日志重放结果──, 持久日志重放结果──, 持久日志重放结果──, 持久日志重放结果──, 持久日志重放结果──, 持久日志重复批准, 持久日志重复批准, 持久日志重复审, 持久日志重复审, 持久日志重复审, 持久日志重复审, 持久日志重复审, 持久日志重审, 持久日志重审, 持久日志重审, 持久日志重审, 持久日志重审, 持久日志重审, 持久日志重审, 持久日志重审, 持久日志重审, 持久日志重审, 持久日志重审, 持久日志重审, 持久日志, 持久日志, 持久日志, 持久久久久日志, 持久久久久久久久久久久久久久, 持久久久久久久久久久久久久久, 持久久久久久久久久久久久久久久久久久久, 持久久久久久久久久久久久久久久久久久久久久久, 久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久久

Bu, çalışma akım motorunun on yıldır teslim ettiği bir modeldir.

Bu ders her zaman bir sorunun etrafında duruyor: görev uzun sürer, güvenilirliği daha düşüktür. METR  gözlemlenmiş 35 dakika çöküş                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

## 概念(Konsep)

### 活动、工作流与重放 (Hızlar, iş akışları ve tekrarlamalar)

- **工作流（Workflow）**Bu, bir olayın gerçekleşmesi için bir süreliğine kadar gerçekleşen bir olayın gerçekleşmesi için bir süreliğine kadar gerçekleşen bir süreliğine kadar gerçekleşecek.
- **活动（Activity）**Bu nedenle, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanması için, bu işlemin tamamlanmak için,
- **事件日志（Event log）**• uzun süreli depolama, her etkinliğin başlangıcı, tamamlanması, başarısızlığı, yeniden deneme ve her çalışma akışının kararını kaydetmek
- **重放（Replay）**: restore time工作流代码 from头重跑; tamamlanmış etkinlik doğrudan geri dön日志 sonuçları,重执行; sadece gerçek operasyon henüz tamamlanmamış etkinlik。

Bu, React ile Virtual DOM yeniden oluşturma yönünde veya Git ile gönderilen yeniden oluşturma çalışma ağacı biçiminin aynı olması için düzenleyici'nin kesinliği, kalıcılık maliyetinin düşük olması için kullanılır.

### LLM 调用为何适配(LLM çağrılarının neden örneğe uygun olduğu)

LLM 调用 aşağıdaki özelliklere sahiptir:
- 结果不确定(温度 > 0; temperatur bile 0, farklı modellerin versiyonunun sonuçları da değişebilir)。
- 成本高(既有费用,也有延迟) 』
- Belki başarısız olurum.
- Yanlışılar olabilir.

Bu etkinliğin bir özelliği. Her LLM'de etkinlik için paketleme düzenlenir, yeniden başlatılabilir kontrol noktaları ve yeniden başlatılabilir denetim rotalarını elde eder.

### E`thread_id`Çıkkı Çekşek Noktası

LangGraph、Microsoft Agent Framework、Cloudflare Dururlu Nesneler、Claude Code Routines aynı API biçimine benzer:`thread_id`Ya da aynı fiyatı belirlemek için, her durum geçiş için devamlı olarak kullanılır.

后端选择 çok önemli:

- **PostgreSQL**: destekleyip devam etmesi ve sorgulama, yeniden dağıtım sonrası veriler hala kalır; LangGraph'in öntanımlı seçimi ise ise
- **SQLite**: Sadece yerel olarak geliştirilmek için, diğer ev sahiplerine taşınmak için orijinal ev sahiplerinin verilerini kaybeder.
- **Redis**:快速,但未配置 AOF/快照时是临时的──
- **Cloudflare Durable Objects**: açık dağılımı, tek anahtar sınırlı aralığında, varoluş sayısı saatler sayısı haftalar

### 人工输入作为一等状态 (Birinci sınıf bir devlet olarak insan giriş)

Önceden önerilen ve gönderilen önerilerde bulunur. Bu önerilerde, iş akışı durdurulur, dış sıralar işleme isteklerini korur, onaydan sonra bu noktada yeniden başlatılır.

### 35 dakika geri dönüşü.

METR'de gözlemlendiği gibi, her sınıf akıllı bedenin sürekli çalışmasında kabul edilen ölçümlerin ~35 dakika aşması, güvenilirliği düşeceği görülüyor. Görev süresi iki katına çıkar, başarısızlık oranı yaklaşık dört katına çıkar. Dayanıklı çalışmalar çözülemez. Bu sorunu, sadece akıllı bedenin güvenilirliğine ulaşamadığı süreye kadar çalışmasına izin vermek için uygulanmaktadır. Daha güvenli bir uygulama ise: Dayanıklı çalışmalar temelinde kontrol noktası ayarlamak, çalışmanın yeniden başlatılmasını talep etmek ve yeniden yapay olarak onaylanmakdır.

### 何時持久执行不是正确答案 (Durable execution yanlış cevap olduğunda)

- Sadece birkaç dakika içinde ve yapay bir giriş olmadan,
- 严格只读的信息检索──
- Doğruluk gereksinimleri, belirli bir düşünce görevi  bir kez üretmek gibi, tek bir pencerede tamamlanmış görevlerin sonuna kadar gerçekleşmektedir.

```figure
memory-consolidation
```

## 实际应用(Use It)

`code/main.py`Python 標準库实现最小持久执行引擎,支持:

- `@activity`装饰器,将输入输出记录到 JSON 事件日志──
- 串联活动的工作流函数──
- `run_or_replay(workflow, event_log)`函数,重放已完成活动而不重执行──

驱动程序模拟三活动工作流,中途崩,展示(a) basitçe yeniden çalışarak tüm faaliyetleri yeniden gerçekleştirmek,

## 交付成果(Gemiş Yap)

`outputs/skill-durable-execution-review.md`审查拟议长时间智能体部署ın doğru olarak devamlı bir şekilde yürütülmüş olup olmadığını incelemek: faaliyet, kesinlik, kontrol noktaları, yapay giriş durumu, kurtarma zaman HITL stratejisi¬¬

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊ gözlemlemek basit ağırlıklı deneme ve ağırlıklı deneme etkinliklerinin gerçekleştirilmesi sırasında değişiklikler, değişiklikler, ağırlıklı deneme ve ağırlıklı deneme etkinliklerinin gerçekleşmesi sırasında değişiklikler,

2. Oyuncak motorunu kullanmak için değiştir`thread_id`❖ 模拟共享引擎的两个发发会话,确认事件日志不冲突──

3. 选引擎中的一个活动,引入不确定性,例如在工作流决策中读取实际时钟时间──展示重放分歧,解释真实引擎如何处理(副作用注册、`Workflow.now()`API) 

4. LangChain'in                                                                                                                                                                                                                                                             

5. 6 saat kendiliğinden programlama görev tasarım kontrol noktası stratejisi: nerede kontrol noktası 崩 nasıl devam eder  neler yeni HITL gerektirir?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 工作流（Workflow） | “智能体脚本” | 确定性编排代码，可从事件日志重放 |
| 活动（Activity） | “一个步骤” | 非确定单元（LLM/工具调用），前后记录日志 |
| 事件日志（Event log） | “后端存储” | 每次状态转移的持久记录 |
| 重放（Replay） | “恢复” | 重跑工作流，已完成活动返回日志结果而不重执行 |
| 检查点（Checkpoint） | “存档点” | 以 thread_id 为键的持久状态，恢复取最新 |
| thread_id | “会话键” | 界定持久状态范围的标识符 |
| 35 分钟退化（35-minute degradation） | “可靠性衰减” | METR：成功率随时程近似二次下降 |
| 非确定性（Non-determinism） | “重放漂移” | 实际时钟、随机数、LLM 输出，必须注册为副作用 |

## 延伸阅读(Daha Fazla Okumak)

- [Anthropic：Claude Code Agent SDK 智能体循环](https://code.claude.com/docs/en/agent-sdk/agent-loop)Bu, bir başarıdır.
- [Microsoft：Agent Framework 人在回路与检查点](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop):RequestInfoEvent 形态。
- [LangChain：生产深度智能体背后的运行时](https://www.langchain.com/conceptual-guides/runtime-behind-production-deep-agents)Özellikle de:
- [OpenAI Agents SDK + Temporal 集成（Trigger.dev 公告）](https://trigger.dev):LLM 调用活动形态──
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)35 dakika geri dönüşü.
