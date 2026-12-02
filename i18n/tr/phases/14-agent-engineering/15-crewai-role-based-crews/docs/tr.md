# 角色に基づく智能体团队:角色、任务、执行过程(Roll Based Agent Teams  Roller, Görevler, İşlemler)

> Çekil temel elementler: Akıllı vücut (Agent) 、 görev (Task) 、 ekip (Crew) 、 yürütme süreci (Process) ∼ İki çeşit üst katlı biçim: ekip (Crew) ∼ Ekip (Crew), bağımsız ∼ Rol Üzerinde işbirliği) ∼ ve ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼

**Type:** Learn + Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 14 · 12（工作流模式，Workflow Patterns）、阶段 14 · 14（参与者模型，Actor Model）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- CrewAI'nin dört temel unsurunu açıklayın: Ajan, Görev, Ekip, İşlem ve kendi sorumlulukları.
- 区分顺序式 (sequential) 分层式 (sequential) 分层式 (sequential) 分层式 (sequential) 分层式 (sequential) 分层式) 階層式 (sequential) 階層式 (sequential) 分层式) 階層式 (sequential) 階層式 (sequential) 階層式 (sequential) 階層式 (sequential) 階層式 (sequential) 階層式 (sequential) 階層式 (sequential) 階層式 (sequential) 階層式) 階層式 (sequential) 階層式 (sequential) 階層式) 階層式 (sequential) 階層式 (sequential) 階層式) 階層式 (sequential) 階層式) 階層式 (sequential) 階層式) 階層式 (sequential) 階層式) 階層式 (sequential) 階層式) 階層式 (sequential) 階層式) 階層式 (sequential) 階層式) 階層式 (sequential) 階層) 階層式 (sequential) 階層式) 階層式 (sequential) 階層) 階層式 (sequential) 階層) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (sequential) (con) (con) (con) (con) (con) (con) (con) (con) (con) (con) (con) (con) (con) (
- 区分自主、角色基的 Crew与事件驱动、确定性的 Flow,解释文档中的生产建议──
- - Evet .`@tool`装饰器和 `BaseTool`Klassı giriş araçları, analiz yapılandırılmış çıkış ve serbest metin arasındaki farkı
- CrewAI'nin dört tür hafıza türünü ve kullanmaya değer olduklarını anlatın.
- Python'da çalıştırılan araştırmacılar, yazarlar, editörler, kısa raporlar oluştururlar.
- 识别 CrewAI's四种故障模式:提示词膨胀、管理者 LLM 额外成本、脆弱交接、将 Crew 直接用于生产──

## 问题(Problem)

Özel işbirliği  gösterimde yanlış gibi görünse de, sonrasında müşteri raporları eksik, kesinlik geri dönüşü gerekir; mali soruları LLM yolundaki takım tarafından her seferinde ne kadar para harcanan; çalışanlar sabah 3'te hangi akıllı vücut durduğunu bilmeleri gerekir。

Özgürlük biçimi LLM 路由的团队无法清楚地回答这些问题──纯 DAG可以回答,但失去了头脑风暴智能体所需的探索形式──

CrewAI'nin bölümü bu ağırlığı açıkça ortaya koyuyor:Krew, rol işbirliği üzerine çalışma çalışmalarını araştırmak için kullanılır;Flow, olay yönlendirmesi, kod tarafından kontrol edilebilir ve denetlenen üretim süreci için kullanılır. Aynı çerçeve, her bölümün ihtiyaçlarına göre seçilebilecek iki biçimi sunar.

## 概念(Konsep)

### 4 temel element (Dört ilk element)

CrewAI'nin bağlantısı büyük değil.

- **智能体（Agent）。** `role + goal + backstory + tools + (optional) llm`△背景故事 (History) ⇒至关重要, will affect语气、判断以及何时停止──工具是智能体调用的函数,下文详述──
- **任务（Task）。** `description + expected_output + agent + (optional) context + (optional) output_pydantic`❖ kullanılabilir çalışma birimi`expected_output`Evet, evet.`context`列出输出见见传入的上游任务──`output_pydantic`强制结构化形态──
- **团队（Crew）。**容器, sorumlu `agents`Liste,`tasks`Liste,`process`, ve seçilebilir`memory`+ `verbose`+ `manager_llm`设置──
- **执行过程（Process）。**执行策略,包含 Sequential、Hierarchical、Consensus(计划中),决定运行形态──

智能体不能直接见到彼此──任务引用智能体, Crew 为任务排序, 进程决定由谁选择下一个任务──完整心智模型就是如此──

> **核验版本（Validated against）**:CrewAI 0.86(2026-05)。新版本可能重命名或合并执行过程类型; 依赖特定形态前,请检查 [CrewAI 执行过程文档（Processes docs）](https://docs.crewai.com/concepts/processes)- Evet.

### 顺序式、分层式与共识式(Sequential vs Hierarchical vs Consensus)

- **顺序式（Sequential）。**任务按声明顺序运行──任务 N 的输出可作为 `context`供任务 N+1 使用──成本最低、最可预测, sırasıyla belirlenmiş durumlara uygundur。
- **分层式（Hierarchical）。**管理者智能体通过额外 LLM 调用在专门智能体之间路由──CrewAI 根据你的 `manager_llm`配置或默认设置创建管理者──管理者每轮选择下一个任务,并可拒绝或重新路由──适用四个或更多专门智能体──且顺序确实取决于前输的情况──
- **共识式（Consensus）。**Bu sürece, bu süreci gelecekte oy kullanımı için sürdürmek için henüz gerçekleştirilmemiş.

Yerarşik olarak, her seferinde özel akıllı bedenlerin kullanımı dışında, her seferinde bir kez daha fazla yönetici LLM kullanımı vardır.

### 团队与流程(Komisyonlar vs. Akışlar)

Bu dosya 2026 yılında öncelikli olarak kullanılacak bir ifade çerçevesidir.

- **团队（Crew）。**LLM'nin özerkliği, çalışma zamanında seçim biçimi, çalışmalara uygun, beyin fırtınası, ilk yazılar ve yolların kendisi de cevapların bir parçasıdır.
- **流程（Flow）。**Senin kontrolündeki olaylar tarafından yönlendirilir.`@start`标记入口──`@listen(topic)`标记另一步发发发这个主题时触发的步骤──每一步都是普通 Python,内部调用 Crew──适合生产,可观察、可测试、确定性──

文档在 2026年的生产建议是:从流 开始――自主性值其成本时,在流 步骤内部以`Crew.kickoff()`调用接入 机组合,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而不是二选一,而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而而

### 工具集成(Alatların entegrasyonu)

给代理 提供工具有三种方式――选择适用最简单的方式――

1. **`@tool` 装饰器。**Bu, bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir

   ```python
   from crewai.tools import tool

   @tool("Search the web")
   def search(query: str) -> str:
       """Return top results for the query."""
       return run_search(query)
   ```

2. **`BaseTool` 子类。**类型 araçlara, açık bir parametre yapı tanımına (Schema),并支持异步执行和重试――; bu araçlar, müşteri ortamını,缓存 ve diğer durumları korumak veya yapılandırılmış parametreleri kullanmak zorunda kalır.

   ```python
   from crewai.tools import BaseTool
   from pydantic import BaseModel

   class SearchArgs(BaseModel):
       query: str
       limit: int = 10

   class SearchTool(BaseTool):
       name = "web_search"
       description = "Search the web and return top results."
       args_schema = SearchArgs

       def _run(self, query: str, limit: int = 10) -> str:
           return self.client.search(query, limit=limit)
   ```

3. **内置工具包（Built-in toolkits）。**CrewAI 提供第一方适配器:`SerperDevTool`- Evet.`FileReadTool`- Evet.`DirectoryReadTool`- Evet.`CodeInterpreterTool`- Evet.`RagTool`- Evet.`WebsiteSearchTool`Bir kez aktarmak için.

结构化输出使用 Pydantic──在 任务上传入 `output_pydantic=MyModel`CrewAI  Model test  LLM  Response, re execution forced transformation or re-try──配合明确的 `expected_output`字符串使用──自由文本输出适合草稿,结构化输出才能供下游 消费──

### 记忆子(Hatırlık hakları)

CrewAI 开箱即用地提供四种记忆──它们可组合,一个 Crew可以同时启动所有四种──

> **核验版本（Validated against）**:CrewAI 0.86(2026-05)。近期版本通过统一的 `Memory`Sistem tüm içeriği, sistem bu dört depo kaplıyor. Aşağıdaki kavram modeli hala var, ancak yeni sürümün açık sınıfı arayüzleri tek bir olarak kabul edilebilir.`Memory`Giriş; 当前 API Lütfen okuyun[CrewAI 记忆文档（Memory docs）](https://docs.crewai.com/concepts/memory)- Evet.

- **短期记忆（Short-term）。**单次运行内对话缓冲区,结束时清除──
- **长期记忆（Long-term）。**跨运行持久化,存储向量数据库,默认 Chroma,可替换──按当前任务的相似性检查──
- **实体记忆（Entity）。**Her fiziksel faktör, örneğin 客户 X 使用企业套餐──按实体而非相似度索引,跨运行保留──
- **上下文记忆（Contextual）。**Bu nedenle, bu durumla ilgili bir kaydı daha önce kaydetmiş olmamız gerekmektedir.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `memory=True`Ya da yapılandırma türüne göre etkinleştirilmiştir. Alt seviyede, yapılandırılmış yerleşim sağlayıcısı kullanılır, öntanımlı OpenAI, yerleşim için değiştirilebilir.

### 基于角色的团队何时适用 (Role Based Teams Fit)

- Üç ila altı akıllı vücut, isimlendirilmiş roller ve işbirliği çalışma akımları, örneğin, tasarlama, inceleme, planlama, beyin tempolu.
- LLM, bir sonraki adımın yargısını değerli bir yolla yönlendirir.
- 团队更愿意阅读                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `role + goal + backstory`Bu, bir tablo değil.

### 何时不适用 (Böyle yapmadıkları zaman)

- 严格排序的确定性 DAG── LangGraph kullanmak (第 13 课)──图形态才是合适抽象,CrewAI'nin rolü ifade edilmesi, engellerin artmasını sağlar──
- 亚秒级延迟预算──hierarşik 增加往返, hatta sekwensiyel 也要序列化包含背景故事和先前输出的提示词──
- 单智能体循环──跳过框架,智能体循环(第 1 课)加工具注册表更短──

Bölüm 28 课 编排模式,Orkestralama Şablonları)并列比较这些拓──简言之,CrewAI 位于协作式、基于角色这个类──

### Dependence şekli

LangChain'den bağımsız olarak Python 3.10 ile 3.13, kullanımı desteklenir.`uv`△ 星标数参见 [crewAIInc/crewAI](https://github.com/crewAIInc/crewAI),快照截至2026-05──AWS Bedrock 集成有文档;厂商基准报告,问答工作负载上对LangGraph有明显加速,但方法,包括数据集、硬件、评估指标,未公开,因此框架厂商数字只能作为方向参考──

### Bu model nerede çıkabilir?

- **背景故事导致提示词膨胀（Prompt-bloat from backstories）。**5 Zekiyatlı Birim Ekipleri'nde, her zekiyatlı birim 2000 kelimesi vardır, ilk araçta bu konuyu kullanır.
- **管理者 LLM 的词元额外成本（Manager-LLM token tax）。**Yerarşik olarak, her özel akıllı vücut çağrısı için yöneticilerin sayısı arttırılır.
- **脆弱交接（Brittle handoffs）。**任务 N 的 `expected_output`Bu, N+1 görevinin bir parçasıdır.`context`读取,尝试解析三个章节,但LLM 生成四个,下游代理只好即兴应对――为任务 N 添加 `output_pydantic`,使任务 N+1 读取带类型对象,而不是自由文本──
- **将 Crew 直接用于生产（Crew-as-prod）。**Özgürlük Şekil  Flow  Paket  Paket  Çekim  Yapım, Çıkış  Değişiklik  Büyük  Geri dönüşülemez, Çalışan  Başarısızlık ile Başarılı İşler arasındaki farkı karşılayamaz.

```figure
ae-crew-vs-flow
```

## 动手实现(Build It)

`code/main.py`                                                                                                                                                                                                                                                              

结构如下:

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `Agent`- Evet.`Task`Veriler...
- `SequentialCrew.kickoff(inputs)`按声明顺序运行任务,将输出作为 `context`串联传递──
- `HierarchicalCrew.kickoff(topic)`添加管理者代理,每轮选择下一个专门智能体,到已完成时停止──
- `Flow`包含 `@start`- Evet.`@listen(topic)`装饰器、小型事件循环和轨迹──
- `tool(name)`装饰器对应 CrewAI's `@tool`形态──
- `Memory`包含 `short_term`- Evet.`long_term`- Evet.`entity`存储;模拟相似度使用 numpy。
- 模拟 LLM 响应是按角色和输入前索引的硬编码字符串──无网络,确定性运行──

具体演示:研究者、写作者、编辑组成团队,生成关于2026年智能体工程的简报──研究者拉取模拟来源,写作者起草,编辑精简──同一团队通过流 运行,展示确定性形态──

运行:

```bash
python3 code/main.py
```

轨迹覆盖:顺序团队通过 `context`串联输出;分层团队由管理者选择研究员、写作者、编辑,最后done;流程以明显主题 `researched`- Evet.`drafted`- Evet.`edited`运行相同三步;工具调用通过 `@tool`路由;长期记忆跨两次启动保留──

Ekip 轨迹可变,管理者原则上可重新排列;Flow 轨迹固定──如何选择,就是本课要点──

## 实际应用(Use It)

- **CrewAI Flow**Üretim için kullanılır. Flow bile sadece bir adım, düzenlenir.`Crew.kickoff()`Bu, hala denetim sınırlarını sağlıyor.
- **CrewAI Crew（Sequential）**Özellikle ilk başlık ve değerlendirme döngüsünde, belirgin bir işbirliği için kullanılır.
- **CrewAI Crew（Hierarchical）**Bu durum, yollara bağlı olarak çıkışlara ve dört veya daha fazla özel akıllı vücutlara bağlı olarak kullanılır.
- **LangGraph**(第 13 课) Açıklama durum makinesi için, kalıcı olarak geri kazanılmak için, sıkı bir düzenle­
- **AutoGen v0.4**(第14 课) Katılımcı modeller için并发和故障隔离──
- **OpenAI Agents SDK**(Bölüm 16) OpenAI'nin amacıyla kullanılmak için, iletişim ve koruma mekanizmalarına ihtiyaç duyulan ürünler
- **Claude Agent SDK**(第17 课) Claude için kullanılır, ihtiyaçları için akıllı vücut ve konuşma depolama ürünleri

## 交付成果(Gemiş Yap)

`outputs/skill-crew-or-flow.md`Görev seçmek için Crew veya Flow, ve en az gerçekleştirmek için oluşturmak.

## Tuzaklar

- **将背景故事视为装饰（Backstory as flavor）。**Bu, çıkışı etkiler. Her akıllı vücut test üç değişken, fark gerçek varlık.
- **跳过 `expected_output`。**Eğer her görev kesin bir anlaşma yoksa, aşağıda sadece LLM'nin kendi isteğiyle üretilen içeriğini alabilir.
- **记忆始终开启（Memory always-on）。**Uzun süreli hafıza her seferinde yazılır, volumetrik veritabanı büyür, arama gürültüsü büyür.
- **管理者提示词偏移（Manager prompt drift）。**Yerarşik yöneticisi tarafından belirtilmiş olan bir kelime vardır.
- **Crew 中的工具副作用（Tool side effects in Crews）。**Ekip 调用工具的次数可能超过预期──POST、DELETE、支付应放在Flow 步骤中,绝不能作为 Crew 工具──

## 练习(Eğitimler)

1. Bir ekip ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı
2. Takım gerçek anı eklemek için, müşteri faktörlerini devamlı korumak için.
3. 实现 Hierarchical 执行过程:写作者输出至少三个段落前,管理者拒绝路由到编辑――追踪重试――
4. Bu yüzden de bu sayfalar çok fazla.`BaseTool`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `@tool`装饰器版本比较轨迹形态──
5. Edit görev ekleme`output_pydantic=Brief`, içinden `Brief`包含 `title`- Evet.`summary`- Evet.`sections`❖ Yazıcı görevi, bir kez format hatası olan JSON'u çıkartmak için, yollarında CrewAI'nin yeniden deneme davranışını doğrulamak için.
6. 阅读 CrewAI 文档介绍,将玩具实现迁移到真实 `crewai`API: Standart Kütüphanesi'nin versiyonu hangi garantiyi kaçırdı?
7. "AgentOps" veya "Langfuse" için yapılan çalışmalarda hangi yollar kaybedildi?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “角色设定” | 角色 + 目标 + 背景故事 + 工具 |
| 任务（Task） | “工作单元” | 描述 + 预期输出 + 执行者 + 可选结构化输出 |
| 团队（Crew） | “智能体团队” | Agent + Task + Process 的容器 |
| 执行过程（Process） | “执行策略” | Sequential / Hierarchical / Consensus（计划中） |
| 流程（Flow） | “确定性工作流” | 事件驱动、代码掌控、可测试 |
| 背景故事（Backstory） | “角色设定提示词” | 塑造 Agent 的语气和判断 |
| `@tool` | “函数工具” | 将函数变为 Agent 可调用工具的装饰器 |
| `BaseTool` | “类工具” | 基于类的工具，具有参数结构定义（Schema），支持重试和异步执行 |
| 实体记忆（Entity memory） | “每实体事实” | 限定于客户、账户或问题的记忆 |
| 长期记忆（Long-term memory） | “跨运行记忆” | 向量支持的记忆，跨启动保留 |
| 上下文记忆（Contextual memory） | “即时检索” | Agent 需要时才拉取的记忆 |
| 管理者 LLM（Manager LLM） | “路由智能体” | Hierarchical 中额外的 LLM，负责选择下一任务 |
| `expected_output` | “任务契约” | 告诉 Agent 和审计应返回何种结构的字符串 |

## 延伸阅读(Daha Fazla Okumak)

- [CrewAI 文档介绍（Docs introduction）](https://docs.crewai.com/en/introduction): kavram ve önerilen üretim yolları
- [CrewAI 流程指南（Flows guide）](https://docs.crewai.com/en/concepts/flows)Evren: olay yönetiş biçimi`@start`- Evet.`@listen`- Evet.
- [CrewAI 工具参考（Tools reference）](https://docs.crewai.com/en/concepts/tools)- ...`@tool`- Evet.`BaseTool`、内置工具包──
- [CrewAI 记忆（Memory）](https://docs.crewai.com/en/concepts/memory)Kısa süreli, uzun süreli, fiziksel, üst-üstün, akılda kalmış bir anı.
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Çok akıllı vücut ne zaman yardımcı olur ne zaman olmaz.
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)Ştat机替代方案:
