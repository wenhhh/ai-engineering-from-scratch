#  Durable Execution and Checkpoints)

> 智能体是状态机 (智能体是状态机) ),节点是函数,边是转移,每个节点之后都保存状态检查点──任何失败都从最近成功的检查点恢复──长图是2026 yılındaki bu alt katlı durum düzenleme modeli için bir referans gerçekleştirmesi──

**Type:** Learn + Build
**Languages:** Python (stdlib)
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 12（工作流模式，Workflow Patterns）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- LangGraph'in çekirdek modeli:带类型状态、函数节点、条件边和节点后检查点的状态机──
- Konu: "İşlemenin en iyi yolu" (Human-in-the-loop)
- 解释 LangGraph 支持的三种编排拓:监督者 (Sövizör) 点对点群体 (Peace to Peer / Swarm) 分层 (Hirarkik,嵌套子图) ⋅
- Standart Kütüpçüsü ile Tip Durumu, Şartlar ve Kontrol Noktası Kaydetme, Dönüşüm Değişimi Durumu Şekilleri

## 问题(Problem)

智能体和工作流'un ortak bir sorunu var: 40 步运行38 步失败时,你希望从38 步恢复,而不是重头开始──不把状态放在核心位置的模型,迫使运维人员围绕假设每次都是全新运行库,拼重试逻辑──

LangGraph'in tasarım cevabı: Durum eşit bir tip nesne, değişim açıkça gerçekleşir, her noktadan sonra devamlı bir kontrol noktasıdır.`load_state(session_id)`- Evet.

## 概念(Konsep)

### 图(Grafiği)

图由以下内容定义:

- **状态类型（State type）。**带类型字典或Pydantic 模型,每个节点都读取并修改它──
- **节点（Nodes）。**纯函数 `(state) -> state_update`                                                                                                                                                                                                                                                              
- **边（Edges）。**节点之间的条件转移或直接转移──
- **入口与出口（Entry and exit）。** `START`和 `END`Sence, bu bir savaş.

Örneğin, bir akıllı vücut içerir.`classify`- Evet.`refund`- Evet.`bug`- Evet.`sales`- Evet.`done`节点,即以图表示的路由工作流──

### 持久执行(Gemgin bir şekilde yürütülür)

Her düğüm geri döndükten sonra, runtime 序列化状态,并写入检查点储存器(Checkpointer), kullanılabilir SQLite、Postgres、Redis veya kendi kendini tanımlamak için gerçekleştirmek.`resume(session_id)`, n + 1 步den itibaren kesin olarak devam eder.

LangGraph'in belgesi, bu yetkinliğin Klarna, Uber, JP Morgan ve diğer üreticiler için önemli olduğunu belirtmektedir.

### 流式输出(Ağlama)

Her bir düğüm, bir bölümün çıkışını elde edebilir.

### İnsanın döngüsünde)

Yapılan yöntem: Yapılan değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış değişiklikleri yaparak, yapılmış olan değişiklikleri yaparak, yapılmış olan değişiklikleri yaparak, yapılmış olan değişiklikleri yaparak, yapılmış olan durumları yaparak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak, yapılmış olarak,

### 记忆(hüye)

Kısa süreli hatıra, bir süreli olarak, yani bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreli olarak, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliğine, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreli, bir süreli, bir süreliçe, bir süreliçe, bir süreliçe, bir süreliçe, bir süreli, bir süreli, bir sürece, bir sürece, bir süreliçeçe, bir sürece, bir sürece, bir sürece, bir sürece, bir sürece, bir sürececececece, bir sürececececececececececececececececececececececececececececececececececececece

### 三种拓(Üç topoloji)

1. **监督者（Supervisor）。**Orta yoluyla LLM Bölümleri özel çocuk akıllı vücutlara gönderilmektedir.`langgraph-supervisor``create_supervisor()`LangChain'in 2026 yılında, aşağıdaki yazıyı daha iyi kontrol etmek için, doğrudan araçlar aracılığıyla gerçekleştirme çağrısı yapmasını önerdi.
2. **群体 / 点对点（Swarm / peer-to-peer）。**智能体 共有工具接口直交,中央路由器 yok。
3. **分层（Hierarchical）。**监督者管理子监督者, 通过嵌套子图实现──

### Bu model nerede çıkabilir?

- **检查点太小（Checkpoints too small）。**Sadece konuşma döngüsünü korumak, araç durumunu ve hatıra yazısını geri kazanamayacak şekilde yeniden düzenlemesini gerektirir.
- **非确定性节点（Non-deterministic nodes）。**恢复假设节点输入产生相同状态更新──随机种种、壁上时钟和外部 API 必须记录──
- **过度使用条件边（Over-use of conditional edges）。**Her bir çizgi koşulsuz bir çizgi, tahmin edilemez bir durum.

```figure
langgraph-state
```

## 动手实现(Build It)

`code/main.py`实现标准库有状态图:

- `State`:带类型字典,包含 `messages`- Evet.`step`- Evet.`route`- Evet.`output`- Evet.`human_approval`- Evet.
- `Node`: accept status、返回更新字典の可调用对象──
- `StateGraph`:节点 + 边 + 条件边 + 运行 + 恢复。
- `SQLiteCheckpointer`(内存模拟实现): her noktayı sıralanma durumu,`load(session_id)`Geri kazanmak için kullanılıyor.
- 演示图:分类 -> 分支(退款 / 缺陷 / 销售) -> 人工门禁 -> 发送──

运行:

```
python3 code/main.py
```

轨迹展示首次运行在人工门禁处失败、持久化,然后恢复并生成最终输出──

## 实际应用(Use It)

- **LangGraph**: kullanılabilir üretim için kullanılabilir`create_react_agent`- Evet.`create_supervisor`Ya da kendi resimlerini inşa et.
- **AutoGen v0.4**(第 14 课): Face towards高并发场景的参与者模型 (Hazretçi modeli)
- **Claude Agent SDK**(第 17 课):带内置会话存储的托管执行框架 (Bunlar)
- **自定义（Custom）**: needs to precise control state structure or checkpoint after end time.

## 交付成果(Gemiş Yap)

`outputs/skill-state-graph.md`Bu amaç için LangGraph'ı oluşturmak için kullanılır.

## 练习(Eğitimler)

1. 添加从 `classify`- Ne ?`end`Bu nedenle, bu seçenekler, bir diğer seçenek olarak kullanılır.`route`后恢复运行──
2. SQLite sınıfı gerçek SQLite'e dönüştürülmüştür.
3. 实现并行边: 两个节点并发运行,由自定义归约器(Reducer) 合并──在这里,不可变状态有什么价值?
4. Okuyucu`langgraph-supervisor`参考文档──将玩具实现迁移到 `create_supervisor`,Railway Formation ile karşılaştırılsın
5. 添加流式输出: her noktayı çalıştırıldığında, bölümünün çıkış durumunda, artırılana kadar basın.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 状态图（State graph） | “智能体即状态机” | 带类型状态 + 节点 + 边 + 归约器 |
| 检查点存储器（Checkpointer） | “持久化后端” | 每个节点后序列化状态，支持恢复 |
| 归约器（Reducer） | “状态合并器” | 将当前状态与节点更新组合起来的函数 |
| 条件边（Conditional edge） | “分支” | 由状态函数选择的边 |
| 子图（Subgraph） | “嵌套图” | 在另一个图中充当节点的图 |
| 持久执行（Durable execution） | “从失败中恢复” | 以精确状态从最近成功节点重新开始 |
| 监督者（Supervisor） | “路由 LLM” | 专门子智能体的中央分派器 |
| 群体（Swarm） | “点对点智能体” | 通过共享工具交接，没有中央路由器 |

## 延伸阅读(Daha Fazla Okumak)

- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview): referandum arşivleri
- [langgraph-supervisor 参考文档（Reference）](https://reference.langchain.com/python/langgraph/supervisor/):监督者模式 API。
- [AutoGen v0.4，Microsoft Research](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/): participiye modele alternatif方案。
- [Claude Agent SDK 概览（Overview）](https://platform.claude.com/docs/en/agent-sdk/overview): 会话存储与子智能体──
