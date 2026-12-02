# 多智能体原语模型 (Çoşlu Ajan İlkeler Modülü)

> 只有四种原语(Primitive):智能体(Agent) 交接(Handoff) 共有状态(shared state) 和编排者(Orchestrator)  bunlar 张成四维设计空间,2026 yılında başlatılan ana多智能体框架(AutoGen、LangGraph、CrewAI、OpenAI Agents SDK、Microsoft Agent Framework) bunlardan bir kısmıdır.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 14 智能体工程（Agent Engineering）, Phase 16 · 01 为什么使用多智能体（Why Multi-Agent）
**Time:** ~60 分钟

## 问题(Sorun)

Her altı ayda yeni bir çok akıllı beden çerçevesinin yayınlanması: 2023 yılının AutoGen, 2024 yılının CrewAI, 2024 yılının LangGraph ve OpenAI Swarm, 2025 yılının Nisan ayında Google ADK, 2026 yılının Şubat ayında Microsoft Ajan Çerçeve RC. Her basınbı kendisini doğru bir soyut olarak ilan ediyor.

个个学习会让你疲于奔命――API görünüşü farklıdır, 文档对智能体的定义不一致――一个框架把共享内存叫作黑板 (黑板) ,另一个叫作消息池 (信息池) ,第三个叫作州图──你开始怀疑这个领域只是在反复折──

Hayır, hayır. Satış açısından, dört farklı dil sabit.

## 概念(Könce)

### 四种原语 (Dört ilkel)

1. **智能体（Agent）**Sistem提示词加工具列表──无状态; 每次运行从系统提示词和当前消息历史开始──
2. **交接（Handoff）**Kontrol bir akıllı bedenin yapısal olarak diğerine geçiştirmekle, yeni akıllı bedenin araç kullanımı veya koşullara göre atlama şekliyle geri döner.
3. **共享状态（Shared state）**:: doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz doz
4. **编排者（Orchestrator）**Bu nedenle, bu konuyu ele almak için, bir konuşmacıyı seçmek için bir düzenleme yapın.

Bu, tüm tasarım alanıdır. Her çerçeve, her bir konumu için bir belirlenmiş değer seçer.

### 2026 yıl çerçeve nasıl映射到原语(Her 2026 çerçeve nasıl haritası)

| 框架 | 智能体 | 交接 | 共享状态 | 编排者 |
|-----------|-------|---------|--------------|--------------|
| OpenAI Swarm / Agents SDK | `Agent(instructions, tools)` | 工具返回 Agent | 调用者负责 | LLM 的下一次交接调用 |
| AutoGen v0.4 / AG2 | `ConversableAgent` | GroupChat 中的发言者选择器 | 消息池 | 选择函数（LLM 或轮询） |
| CrewAI | `Agent(role, goal, backstory)` | `Process.Sequential / Hierarchical` | 串联 Task 输出 | 管理者 LLM 或静态顺序 |
| LangGraph | 节点函数 | 图边 + 条件 | `StateGraph` 归约器（Reducer） | 图本身，确定性 |
| Microsoft Agent Framework | 智能体 + 编排模式 | 依模式而定 | 线程 / 上下文 | 依模式而定 |
| Google ADK | 智能体 + A2A 卡片 | A2A 任务 | A2A 交付物 | 宿主决定 |

Yüzey farkı büyük görünüyor, ama alt kat aynı dört düzenleme boyutları vardır.

### Neden önemli?

Çekilmez bir ifade, çerçeve karşılaştırma basit bir ifade haline geldi:

- 编排者信任 LLM 路由(Swarm), ayrıca kod içinde sabit 路由(LangGraph)?
- 共享状态包含完整历史(GroupChat),还是投影视图(StateGraph 归约器)?
- 智能体能修改彼此提示词(CrewAI 管理者),还是只能交接(Swarm)?

Bu üç sorunun çözümü belirlenmiş bir sorun seçimi çerçevesinde %80'lik bir yargıda bulunur.

### 无状态的洞见 (Devletsiz bir anlayış)

Paylaşılan durum dışında, her tür orijinal dil hiçbir durumdadır.**系统中唯一有状态的事物就是共享状态。**Tüm dikkat edilmesi gereken eksiklikler burada: hatırla ilaçlar, 15. ders) 、 mesaj düzenlemesi, versiyon yönetimi, yazışmalar 、

藏共享状态的框架(Swarm) sorunu konuşmacıya gönderir.

### 单个原语的剖析 (Bire bir ilkbilimciye ait bir anatomi)

#### 智能体(Agent)

```
Agent = (system_prompt, tools, model, optional_name)
```

没有记忆,没有状态――系统提示词和工具相同的两个智能体可以互换――似乎属于每个智能体的状态,实际上都在共享状态或交互协议中――

#### 交接(Elde)

```
Handoff = (from_agent, to_agent, reason, payload)
```

Üç çeşit gerçekleşme:

- **函数返回（Function return）**Bu OpenAI Swarm 模式, akıllı vücutların araç modusunda taşıdığı yollardır.
- **图边（Graph edge）**:LangGraph──边是声明式的,LLM 产出一个值,条件根据此选择下一节点──
- **发言者选择（Speaker selection）**:AutoGen GroupChat。选择函数(有时本身就是LLM 调用)读取消息池,选择下一位发言者。

#### 共享状态(Bağlanan devlet)

```
SharedState = { messages: [], artifacts: {}, context: {} }
```

En azından mesaj listesi içerir, genellikle yapılandırılmış teslimat eşyalarını da içerir.

İki çeşit var:**完整消息池（Full pool）**, her akıllı kişi tüm haberleri görür;**投影（Projected）**Bilge bir insan, sınırlı rol alanını görmektedir.

#### 编排者(Orkestrasyoncu)

```
Orchestrator = ({state, last_speaker}) -> next_agent
```

Dört şekil:

- **静态（Static）**:图在构建时固定(LangGraph 确定性模式、CrewAI Sequential)
- **LLM 选择（LLM-selected）**:LLM 读取消息池并选择下一位发言人(AutoGen、CrewAI Hierarchical)
- **交接驱动（Handoff-driven）**Şimdiki akıllı vücut, iletişim araçlarını kullanmak için karar vermeye başladı.
- **队列驱动（Queue-driven）**: 工作者从共享队列拉取任务,没有显然的下一位发言人: 工作者从共享队列拉取任务,没有显然的下一位发言人: 工作者从共享队列拉取任务,没有显然的下一位发言人: 工作者从共享队列拉取任务,没有显然的下一位发言人: 工作者从共享队列拉取任务,没有显然的下一位发言人: 工作者从共享队列拉取任务,没有显然的下一位发言人: 工作者从共享队列拉取任务,没有显然的下一位发言人: 工作者从群组架构, 群组结构, 矩阵, 群组架构, 群组架构, 群组架构, 群组架构, 群组架构, 群组组架构, 群组组架构, 群组组组架构, 群组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组组

### 框架间的变化 (cadeler arasında neler değişir)

İlk dil belirlenince, kalan tasarım kararları şunlardır:

- **记忆策略（Memory strategy）**: geçici durum hala sürekli kontrol noktası(LangGraph  kontrol noktası kaydeticisi)
- **安全边界（Safety boundary）**Kim onaylayabilir?
- **成本核算（Cost accounting）**: Her akıllı vücut'un sözcük bütçesi¬
- **可观测性（Observability）**: takip et, yeniden göndermek için devamlı hale getir.

Bunlar her zaman orijinal dilde gerçekleşir, yeni orijinal dil yoktur.

```figure
a5-primitive-radar
```

## 动手实现(Build It)

`code/main.py`Python'un yaklaşık 150 standart kutubu, dört orijinal dil gerçekleştirmek için kullanılmıştır. Gerçek bir LLM yoktur. Her akıllı vücut bir yazma stratejisi, odaklanmayı koordinasyon yapısında tutmak için kullanılır.

文件导出:

- `Agent`:包含名称、系统提示词、工具、策略函数的数据类──
- `Handoff`: Return to functions of the new intelligent body (Yeni Zeki Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktirilen Biriktir.
- `SharedState`- Evet.
- `Orchestrator`: 三种变体,即 `StaticOrchestrator`- Evet.`HandoffOrchestrator`- Evet.`LLMSelectorOrchestrator`- Evet.

演示用三种编排者运行同一条三智能体流水线(研究 → 写作 → 评审),最后印打消息池──可以看,输出差异只在*谁选择下一位*;

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出: Üç kez düzenleyici çalışması, her türlü bir kez, her birinin son mesajı bir kez basması, bir kez daha daha daha az akıllı vücutla temas etmesi, araştırmacıların kararını önceden bitirmesi, LLM'nin 路由权衡ı kısaltmasıdır.

## 实际应用(Use It)

`outputs/skill-primitive-mapper.md`Yeni çerçeve yayınlandığında çalıştırmak, önce bir bölüm kullanarak anlayış oluşturmak, yeniden derinlemesine okumayı sürdürmek,

## 交付成果(Gemiş Yap)

Yeni çerçeveyi kullanmadan önce, orijinal dilini yazın. Eğer yazılmamışsa, ya da dosya tamamlanmamışsa, ya da çerçeve ilk olarak ilk olarak, ilk olarak, sadece görülmemiş ortaklık durum değişimleri olup olmadığını kontrol edin.

Yapımcılık Yapımcılığı Yapımcılık Yapımcılığı Yapımcılık Yapımcılığı Yapımcılık Yapımcılığı Yapımcılık Yapımcılığı Yapımcılık Yapımcılığı Yapımcılık Yapımcılığı Yapımcılık Yapımcılığı Yapımcılık Yapımcılığı Yapımcılık Yapımcılığı Yapımcılık Yapımcılık Yapımcılığı Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılığı Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yapımcılık Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap

## 练习(Eğitimler)

1. Yeni bir teknoloji geliştirme sistemi kullanın `code/main.py`Üç kere, düzenleyicilerin nasıl bir akıllı kuruluş çalışmasını değiştirmeyi seçtiğini gözlemleyin.
2. 实现第四种编排者:智能体轮询共享状态领取工作的队列驱动模式──可能发生什么死锁,如何检测?
3. 快速入门将 LangGraph 快速入门将 LangGraph 快速入门https://docs.langchain.com/oss/python/langgraph/workflows-agents）重写为四原语形式。哪些LangGraph 抽象一一对应, hangi paketleri kolay bir şekilde paketlemek gerekir?
4. 阅读 OpenAI Swarm gösterge gösterge göstergehttps://developers.openai.com/cookbook/examples/orchestrating_agents）。指出Swarm 让哪种原语最易用,哪种又推给调用者──
5. Şekilde tamamen gizlenmiş bir ortaklık durumu çerçevesini bulmak için bir tablo bulunmaktadır. Akıllı bedenlerin birbirleriyle bağlantılı koordinasyonlara ihtiyaç duyduğunu gösterir.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “带工具的 LLM” | `(system_prompt, tools, model)` 三元组，无状态。 |
| 交接（Handoff） | “控制权转移” | 指明下一智能体和可选有效载荷的结构化调用。三种实现：函数返回、图边、发言者选择。 |
| 共享状态（Shared state） | “记忆”/“上下文” | 多智能体系统唯一有状态的部分，即消息池或黑板。 |
| 编排者（Orchestrator） | “协调者” | 决定谁接着运行的一方：静态图、LLM 选择器、交接驱动或队列驱动。 |
| 原语（Primitive） | “抽象” | 每个框架参数化的四个维度之一，不是框架特性。 |
| 消息池（Message pool） | “共享聊天历史” | 保存完整历史的共享状态，易理解但扩展性差。 |
| 投影状态（Projected state） | “限定范围的视图” | 共享状态中面向特定角色的视图。可扩展，需要模式设计。 |
| 发言者选择（Speaker selection） | “谁接着说” | 由函数（通常为 LLM）从群组中选出下一智能体的编排模式。 |

## 延伸阅读(Daha Fazla Okumak)

- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents — Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents)Bu konuda en net açıklama:
- [AutoGen 稳定版文档（AutoGen stable docs）](https://microsoft.github.io/autogen/stable/):GroupChat + 发言人选择是 LLM 选择式编排的参考
- [LangGraph 工作流与智能体（LangGraph workflows and agents）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): Çizgi düzenleme ve düzenleme tabanlı paylaşım durumu
- [CrewAI 简介（CrewAI introduction）](https://docs.crewai.com/en/introduction): rol、 hedef、背景故事智能体,Sequential / Hierarchical 流程
- [AG2，社区延续的 AutoGen（community AutoGen continuation）](https://github.com/ag2ai/ag2)Microsoft, sürüm sürümünü sürümle tutmaya devam edecek .
