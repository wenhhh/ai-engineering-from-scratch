# 智能体框架权衡:图、角色与参与者编排(Agent Framework Tradeoffs  Grafi, Rol ve Aktör Orkestrasyonu)

> Her çerçeve aynı bir gösterim gösterir: Araştırma Akıllı Cisimler Yaratma Raporu, aynı bir sorunu da gizler: Durum modeli ve düzenlemesi katmanları birbirleriyle çatışmaktadır.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 16（LangGraph）
**Time:** 约 45 分钟

## 问题(Problem)

Bir çok kez LLM'yi kullanma göreviniz vardır. Bu çalışma çalışma akımı olabilir: planlama, arama, özet, alıntı; ayrıca bir kod inceleme akımı olabilir: ayrıntıları çözme, değerlendirme, düzeltme, doğrulama; ayrıca bir uçuş öncesi hazırlama, posta yazma ve rapor gönderme biriminin bir çok tur asistanı olabilir.

Üç gün sonra, çerçevenin soyutlarının sızması olduğunu fark edersiniz. Çıkışlı soyutlama. CrewAI  rol sunar, ancak  araştırmacılar  yapılandırma planını  yazarına teslim etmelidir. Bu soyut size engel olur.  AutoGen  智能体间聊天提供,却没有等级状态,因此您的检查点只是通过酸序列化对话日志. 长图提供状态图,要求你在知道智能体会做什么之前就给每次转移命名.  没有提供单智能体抽象,但你试图出发出)  Fanout) 三发发工作者时,这个抽象很难适应.

Çözüm en iyi çerçeveyi seçmek değil, çerçevenin çekirdek ifadelerini sorun yapısına uyumlu hale getirmek.

## 概念(Konsep)

![智能体框架矩阵：核心抽象与问题结构](../assets/framework-matrix.svg)

4 çerçeve 2026'da yayımlanan bir tabloyu yönlendirir.

| 框架 | 核心抽象 | 最适合 | 最不适合 |
|-----------|------------------|----------|-----------|
| **LangGraph** | `StateGraph`：类型化状态、节点、条件边、检查点保存器（Checkpointer）。 | 具有显式状态和人类在环（Human-in-the-loop）中断的工作流；需要时间旅行（Time-travel）调试的生产智能体。 | 拓扑未知、松散且由角色驱动的头脑风暴。 |
| **CrewAI** | `Crew`：角色（目标、背景故事）、任务、流程（顺序或层级）。 | 具有简短线性或层级计划的角色扮演、人格驱动工作流。 | 超出团队轮次历史的状态需求；复杂分支。 |
| **AutoGen** | 成对的 `ConversableAgent`：两个或更多智能体轮流发言，直到满足退出条件。 | 思考从聊天中涌现的多智能体*对话*，例如教师与学生、提案者与批评者、执行者与审查者。 | 已知有向无环图（DAG）的确定性工作流；任何需要跨重启持久状态的场景。 |
| **Agno** | `Agent`：单个 LLM + 工具 + 记忆，可组合成团队。 | 快速构建单智能体和轻量团队；多模态能力强，且内置存储驱动。 | 具有自定义归约器（Reducer）、深层显式分支的图。 |

### 抽象的实际含义("Abstraksiyon"un aslında ne anlama geldiği)

Çerçeve'nin çekirdeği, bir yapı anlatırken beyaz tahtadaki bir şeyi çizmektir.

- **LangGraph**→ 你画一张图──节点是步骤,边是转移,每个位置的状态对象有类型──其心智模型是状态机 (State Machine)──
- **CrewAI**→ 你画组织架构――每个角色都有位说明,由经理分派任务――其心智模型由专家组成的小团队――
- **AutoGen**→ 你画一段 Slack 私信──两个智能体互相发送消息,需要主持人时再加入第三个──其心智模型是聊天──
- **Agno**→ Siz bir takım oluşturmak için bir takım çizersiniz.

### 状态问题 (Devlet sorusu)

Çoğu çerçeve seçeneği üretim ortamında başarısız olur, hepsi devlet yönetimiyle gerçekleşir.

- **LangGraph。**类型化状态`TypedDict`Ya da Pydantic 模型) 、逐字段归约器,以及一等检查点保存器(SQLite、Postgres、Redis) 、恢复、中断和时间旅行能力自然具备──*参见阶段 11 · 16──*
- **CrewAI。**Durum geçiyor .`context`字段以字符串形式在任务之间流动,或通过 `output_pydantic`结构化传递──没有开箱即便使用的团队持久存储; eğer bir ekip yeniden başlatıldıktan sonra yeniden başlamalı ise, kendi kendini yüklenmelisin──
- **AutoGen。**status is chat  tarihi ve kullanıcı tanımlı `context`                                                                                                                                                                                                                                                              
- **Agno。**- Evet .`storage=`Bu yüzden, bu da bir diğer şey.`Agent`, sohbet sohbet ve kullanıcı hafızası otomatik olarak kalıcılaştırılır. Bu sohbet depolama makinesi değil, tam bir resim kontrol noktası depolama makinesi.

### 分支问题 (Branching sorusu)

Her zekice bir bedenin biraz karmaşıklığı vardır.

- **LangGraph**::You pass conditions边决定──路由是具有命名分支的 Python 函数──分支是编译后图的等级结构,检查点保存器会记录实际走过哪个分支──
- **CrewAI**Bu nedenle, bu düzenli düzenli düzenleyici bir düzen oluşturmak için, bir düzenleyici bir düzen oluşturmak için, bir düzenleyici bir düzen oluşturmak için, bir düzenleyici bir düzen oluşturmak için, bir düzenleyici bir düzen oluşturmak için, bir düzenleyici bir düzen oluşturmak için, bir düzenleyici bir düzen oluşturmak için, bir düzenleyici bir düzen oluşturmak için, bir düzenleyici bir düzenleyici bir düzen oluşturmak için, bir düzenleyici bir düzenleyici bir düzen oluşturmak için, bir düzenleyici bir düzenleyici bir düzenleyici bir düzen oluşturmak için, bir düzenleyici bir düzenleyici bir düzen oluşturmak için, bir düzenleyici bir düzenleyici bir düzen oluşturmak için, bir düzenle düzenleyici bir düzenleyici bir düzenleyici bir düzenleyici bir düzen oluşturmak için, bir düzenleyici bir düzenleyici bir düzenleyici bir düzenleyici bir düzenleyici bir düzenleyici bir düzenleyici bir düzenleyici bir düzenleyici bir düzenleyici bir düzenle bir düzenleyici olarak düzenlenme yapımı yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma yapma
- **AutoGen**Bilgelik: Çatın kararıyla.`GroupChatManager`选择下一位发言人; sen el yazarsın `speaker_selection_method`Ama bu, LLM tarafından yönlendirilir.
- **Agno**Bilge bir vücut, kullanılacak araçları seçerek belirler.

### 可观测性问题 (Körünebilirlik sorusu)

- **LangGraph**LangSmith veya herhangi bir OTel 导出器使用OpenTelemetry──每次节点转移都是一个追踪跨度(Trace Span),检查点也兼作可重放追踪──LangSmith is官方选项,Langfuse 和 Phoenix也提供适配器──
- **CrewAI**2025 yılı sonundan itibaren OpenTelemetry ilk sınıf yetenek olarak Langfuse, Phoenix, Opik ve AgentOps ile bir araya gelmiştir.
- **AutoGen**:  `autogen-core`集成 OpenTelemetry;AgentOps 和 Opik 提供连接器──追踪粒度是每条智能体消息,而不是每节点──
- **Agno**:内置 `monitoring=True`标记和 OpenTelemetry 导出器; Langfuse ile 紧密集成提供会话追踪──

### 成本与延迟(Çaşı ve gecikme)

Çerçe çerçeve, çerçeve mantığı, sınav ve sıralamaları dahil olmak üzere tek seferlik olarak yapılan satışları artıracak.`GroupChatManager`Aynı şey. Sadece sen yaz.`llm.invoke`Agno'nun tek akıllı vücut yolları

Tek seferlik çalışma maliyeti önemli olduğunda, açık yoluyla açık yönlendirmeyi öncelikli kullanın, örneğin LangGraph'in kenarları ve AutoGen'in `speaker_selection_method`Bu, LLM'den seçilen yollardan değil.

### 互操作性(İttifaklılık)

- **LangGraph** **LangChain**MCP  Adaptör olarak kullanılan araçlar, MCP  Servisör olarak kullanılır.
- **CrewAI** 工具继承 `BaseTool`LangChain、LlamaIndex 和 MCP 工具都可以适配接入──通过 `allow_delegation=True`实现团队间委派 (Delegasyon)
- **AutoGen**→ `FunctionTool`包装任意 Python 可调用对象;有 MCP 适配器──其智能体间交互模式与AG2 生态紧密合──
- **Agno**→ `@tool`装饰器或BaseTool 子类;MCP 适配器; araçlar akıllı vücut ve takım arasında paylaşılabilir。

## 技能(İlmi)

> Bir cümleyle, neden bir çerçeve bir zeki beden sorunu için uygun olduğunu açıklayabilirsin.

构建前检查清单:

1. **画出结构。**Bu bir çizgi, bir çeşitlilik durumu, bir isim değiştirme, bir rol oynamak, bir uzmanlık kurmak, bir konuşma, bir akıllılık kurmak, bir de bir araçla bir akıllılık kurmak.
2. **决定谁选择分支。**开发者决定 → LangGraph;经理智能体决定 → CrewAI 层级模式;聊天中涌现 → AutoGen;工具调用决定 → Agno。
3. **检查状态需求。**Çekşek noktasından geri dönmek, zaman yolculuk, çalışma sırasında yapay kesinti yapılması gerekiyor mu?
4. **检查成本预算。**LLM 选择路由会在每轮消耗额外词元──如果智能体每天运行数千次,优先使用显式路由──
5. **计入框架开销。**Her çerçeve bir ek bağımlılıktir. Eğer görev sadece iki LLM 调用和一个工具, yaz 30 行纯Python 就行;没有框架比不使用框架更便宜──

Çizim yapabilmeden önce, çerçeveyi kullanmaya acele etmeyin. Gerçek ihtiyaçları gerçekleştirmek için, sizi durum modeline karşı zorlayacak bir çerçeve seçmeyin.

## 决策矩阵 (Karar Matrisi)

| 问题结构 | 首选框架 | 原因 |
|---------------|---------------------|-----|
| 具有类型化状态、人工审批且长时间运行的工作流 DAG | LangGraph | 一等状态、检查点保存器、中断和时间旅行。 |
| 角色分工明确的研究或写作流水线 | CrewAI 顺序模式，或 LangGraph 子图 | CrewAI 中按任务分配角色很容易表达；分支复杂后用 LangGraph 扩展。 |
| 提案者与批评者，或教师与学生对话 | AutoGen | 双智能体聊天是其原生结构。 |
| 具有工具、会话和记忆的单智能体 | Agno | 配置最精简，内置存储和记忆。 |
| 带归约器的数千路并行扇出 | LangGraph + `Send` | 四者中唯一提供一等并行分派 API 的框架。 |
| 快速原型，不想绑定框架 | 纯 Python + 供应商 SDK | 不使用框架就是最快的框架。 |

```figure
l5-framework-fit
```

## 练习(Eğitimler)

1. **简单。** Antropik Araştırma Başkanı, LangGraph'la ayrı ayrı bir 200 词简报并引用来源,  编写一个200 词简报并引用来源,分别使用LangGraph (planlama, arama, yazma, dört noktayı belirtmek) 和CrewAI (CrewAI) 研究员,作者,编辑三个角色) 实现――报告每次运行词元成本和代码行数――
2. **中等。**AutoGen'in araştırmacıları ve yazarları tarafından düzenlenmiş.`GroupChat`加入) 和 Agno(具有 `search_tools`- Evet.`write_tools`Ünlü bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların birçoğu, bir çalışma için yapılan çalışmaların bir araya getirilmesi için yapılan çalışmaların bir dizi çalışmaların bir parçası olarak kullanılır.
3. **困难。**构建决策树脚本 `pick_framework.py`,接收简短问题描述, JSON 为 `{has_typed_state, has_roles, has_dialogue, has_parallel_fanout, needs_resume}`, Return to Suggestion and a sentence Reason;; Kendi tasarımınızdaki altı olayın üzerinde test edilmiştir.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编排（Orchestration） | “智能体如何协调” | 决定下一个运行哪个节点、角色或智能体的层。 |
| 持久状态（Durable state） | “重启后恢复” | 在进程终止后仍保留的状态，附着于检查点或会话存储。 |
| LLM 选择路由（LLM-selected routing） | “让模型决定” | 规划器 LLM 每轮选择下一步；灵活，但每次决策都消耗词元。 |
| 显式路由（Explicit routing） | “开发者决定” | Python 函数或静态边选择下一步；成本低且可审计。 |
| 团队（Crew） | “CrewAI 团队” | 将角色、任务和流程（顺序或层级）绑定成单个可运行对象。 |
| 群聊（GroupChat） | “AutoGen 的多智能体聊天” | 具有发言者选择器、由 N 个智能体参与的受管理对话。 |
| 团队（Team，Agno） | “多智能体 Agno” | 在一组智能体上采用路由、协调或协作模式。 |
| 状态图（StateGraph） | “LangGraph 的图” | 类型化状态、节点、条件边和检查点保存器的抽象。 |

## 延伸阅读(Daha Fazla Okumak)

- [LangGraph 文档（documentation）](https://langchain-ai.github.io/langgraph/)StateGraph, Checkpoint Saver, Kesin ve Zaman Seyahatı
- [CrewAI 文档（documentation）](https://docs.crewai.com/): 团队(Ekipler) 流(Ağışlar) 智能体 (Akıllı) 代理lar) 任务 (Taşlar) 流程 (Sözler) 
- [AutoGen 文档（documentation）](https://microsoft.github.io/autogen/)Konuşabilme Ajan, Grup Çat, Ekip ve araçlar.
- [Agno 文档（documentation）](https://docs.agno.com/):Agent, Ekip, İş akışı, depolama ve hafızası.
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents):Kaderlere bağlı olmayan model kitlesine, örneğin, öykü sözcük zinciri, yollar, paralelleştirmeler, düzenleyiciler ve çalışanlar, değerlendirmeci ve optimizerler dahil olmak üzere
- [Yao 等，《ReAct：协同推理与行动》（ReAct: Synergizing Reasoning and Acting，ICLR 2023）](https://arxiv.org/abs/2210.03629): Her çerçeve paketleme döngüsü
- [Wu 等，《AutoGen：通过多智能体对话实现下一代 LLM 应用》（AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation，2023）](https://arxiv.org/abs/2308.08155)AutoGen'in tasarım makalesi:
- [Park 等，《生成式智能体：人类行为的交互式模拟》（Generative Agents: Interactive Simulacra of Human Behavior，UIST 2023）](https://arxiv.org/abs/2304.03442): CrewAI 风格人格技术所依赖的角色扮演基础──
- 阶段 11 · 16(LangGraph): 本课用于比较的基准框架──
- 阶段 11 · 19(Reflexion): Can naturally映射到 LangGraph、但较难映射到 CrewAI'nın modüsü。
- 阶段 11 · 22(生产可观测性,Production observability): hangi çerçeveyi seçse seçsin, nasıl ona ekleyeceğini gözlemleme noktası
