# 监督者 / 编排者-工作者模式(Sövizör / Orkestör-İşçi Şablonu)

> Bir liderlik ekibi akıllı bedenin planlama ve vekillik sorumlu,专职工作者在并行上下文中执行并汇报──这是人类研究系统背后的模式(Claude Opus 4 任领队,Sonnet 4 任子智能体),内部研究评估中单智能体 Opus 4 提升 90.2%──Antropic 工程文章称,仅词量就能解释 BrowseComp 上80% 的方差:多智能体胜出,大大原因是每个子智能获得全新的上下文窗口──本课从原体语构建监督者模式,并介绍 2026年生产部署中的工程经验──

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(Sorun)

Araştırma, tek akıllı sistemin başarısız olmasının tipik bir görevi. Sizce 2023-2026 yılları arasında birçok akıllı sistemde ne değişiklikler oldu?

监督者模式解决这个点:领队智能体规划搜索,把每个子问题委派给工作者,最后综合结果――每个工作者获得自己的200k词元窗口为一个狭窄的问题――领队从未看原始论文,只看工作者摘要――

Antropik Üretim Sınıfı Araştırma  Sistem rapor, iç araştırma değerlendirmesinde tek bir Opus 4 ından %90.2 arttı. Aynı makale, * yalnızca kelimelerin kullanım miktarını* açıklayabilmesi için BrowseComp 方差in %80'ini açıklayabilmektedir.

## 概念(Könce)

### 模式(Şablon)

```
                 ┌──────────────┐
                 │   主智能体   │  规划、分解、
                 │  (Opus 4)    │  综合
                 └──┬────┬───┬──┘
                    │    │   │
            ┌───────┘    │   └───────┐
            ▼            ▼           ▼
      ┌─────────┐  ┌─────────┐  ┌─────────┐
      │ 工作者1 │  │ 工作者2 │  │ 工作者3 │
      │(Sonnet) │  │(Sonnet) │  │(Sonnet) │
      └─────────┘  └─────────┘  └─────────┘
         全新         全新         全新
         上下文       上下文       上下文
```

领队从不读原始材料──直到领队综合时,工作者也看不到彼此工作──每条箭头都是携带有限范围的交付物品的交接(Handoff)──

### Neden geçerli?

Üç mekanizma:

1. **每个子智能体拥有全新上下文（Fresh context）。**Araştırma FIPA-ACL 传承 工作者不携带领队规划时消耗的40k 词元,而为一个问题获得200k 窗口──
2. **通过提示词专门化。**领队提示词是分解与综合,不是研究──每个工作者提示词范围狭窄:找出X的变化──聚焦提示词产生聚焦输出──
3. **并行性（Parallelism）。**工作者并发运行──壁钟时间(Dök saat zamanı) 大致为 `max(worker_times) + plan + synthesis`- Hayır .`sum(worker_times)`- Evet.

### 工程经验(Mühendislik dersleri,Antropik 2025)

Anthropic 文章 listede 2026 yılına kadar hâlâ uygulanacak birkaç üretim deneyimi bulunmaktadır:

- **按查询复杂度调整投入（Scale effort）。**简单查询:一个智能体,3-10次工具调用──复杂查询:10 个以上智能体──必须由领队估计而不是调用者──
- **先广后窄。**Önce geniş çaplı sorunlara ayrılır, eğer cevap derin kazarak, tekrar her çocuk sorusu için daha fazla işçi yaratmak gerekir.
- **彩虹部署（Rainbow deployments）。**智能体长时间运行且有状态,传统蓝绿部署不适用──Anthropic 使用彩虹部署: eski sürümler aşamalı olarak stok çalışmalarını tamamlıyor, aynı zamanda aşamalı olarak yeni sürümler sunmaktadır──
- **词元使用量占主导。**Çok zeki bir vücut yaklaşık olarak tüketimi bir zeki bir vücut 15 倍 词元。 sadece görev değeri maliyetini desteklemek için yeterli olarak çalışır.

### 图原生的转向 (Grafik-devlik dönüş)

LangGraph ilk olarak sunuldu `langgraph-supervisor`库及高级 yardımcı fonksiyonlar `create_supervisor`◊2025 yıl, LangChain 改为推直接通过工具调用实现监督者模式,因为工具调用能更好地控制*监督者看什么*,即上下文工程(文本工程) ◊库仍然可用,但文档现在推工具调用形式──

### 故障模式 (Başlamadan oluştuğu modlar)

- **领队为计划产生幻觉。**Eğer liderlik takımının oluşturduğu çocuk sorunu gerçek sorunu çözmezse, işçi yanlış hedefe yönelik olarak kesin bir araştırma yapar.
- **工作者过度探索。**                                                                                                                                                                                                                                                              
- **综合冲突（Synthesis conflicts）。**İki işçi geri dönmek zorundalar. İki işçi geri dönmek zorundalar.

### 何時不适合监督者 (Neden?

- **串行任务。**Eğer ikinci adım gerçekten birinci adım çıkış gerektirirse, bu da fayda sağlamayacaktır.
- **简单查询。**单智能体处理更快、更便宜──创建工作者前,让领队先检查投入规模──
- **严格确定性。**监督者采用 LLM 选择式委派派──审计/重放比适应性更重要时,静态图更合适──

```figure
supervisor-hierarchy
```

## 动手实现(Build It)

`code/main.py`Kullanım`threading`实现管理三个并行工作者的监督者──领队把查询拆成子问题,工作者分别并发处理,再由领队综合──不使用真实LLM,工作者以脚本模拟获取资料并生成摘要──

关键结构:

- `Lead.plan(query)`Soruları üç bölümde bölmek istiyorum.
- `Worker.run(sub_q)`返回模拟摘要(生产中可替换为任意工具使用智能体) 』
- `Lead.run(query)`Yolda çalışmaya başlayan işçi, yolun sonunu bekle, yeniden genel sonuçlar getir.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出展示计划、含起止时间的并行工作者轨迹,以及最终综合结果──----------; 输出展示计划、含起止时间的并行工作者轨迹,以及最终综合结果──-------------------; 输出展示计划、含起止时间的并行工作者轨迹,以及最终综合结果──-------; 输出展示时间收益:三个时间耗时0.3秒工作者完成时间为0.35秒,而不是0.9秒.

## 实际应用(Use It)

`outputs/skill-supervisor-designer.md`接收用户查询,生成监督者模式设计:领队系统提示词、工作者角色、子问题分解规则、综合模板──构建新的研究型智能体系统前使用它──

## 交付成果(Gemiş Yap)

部署监督者模式前的检查清单:

- **模型搭配（Model pairing）。**领队使用推理级模型(Opus 级、`o3`级),工作者使用更快、更便宜的模型(Sonet、`o4-mini`)。
- **工作者超时。**İşçi sayısı 2 katı aşan çalışma süresi sonlandırıldı; liderlik grubu yeniden kurulmaya, ya da eksik olmaya devam etti.
- **每个工作者的词元上限。**硬限制 (örneğin, 10 katı)
- **可观测性（Observability）。**追踪队计划、每个员工的工具调调和综合过程,这是事后调试的基础──
- **彩虹发布（Rainbow rollout）。**长时间运行的有状态智能体需要逐步版本切换,而非热替换──

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, yeniden liderlik takımını 3 işçi yerine 5 işçi oluşturmak için değiştirmek, observe wall钟时间. Bu gösteride, işçi sayısı ne kadar zaman, oluşturma açık satışları, aynı zamanda tasarruftan daha fazla?
2. 实现工作者超时:终止超过0.5秒工作者,让领队综合剩余结果――一个工作者被终止的需要如何可观测性才能知道某个工作者被终止的需要?
3. Koordinasyonlar: İki işçi bir çatışma yanıtına geri dönerse, liderlik bir takım tarafından seçilmeden ayrılığa işaret edilir.
4. 阅读人类研究 系统工程文章,列出这个简化演示要投入生产需要采用的三项实践――
5. LangGraph'in eski sürümüne karşılaştır `create_supervisor`Yeni araçlar ile birlikte, hangi yönetici daha iyi kontrol edebilir? Neden Antropik 明确 sadece karmaşık adımların ötürü cevaplar verir, işçi orijinal olarak neden?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 监督者（Supervisor） | “领队智能体” | 负责规划、委派和综合的编排智能体，不亲自执行工作。 |
| 工作者（Worker） | “子智能体” | 由监督者调用、范围狭窄并拥有独立上下文窗口的聚焦智能体。 |
| 编排者-工作者（Orchestrator-worker） | “监督者模式” | 同一事物的不同名称，2026 年文献中两者都有使用。 |
| 全新上下文（Fresh context） | “干净窗口” | 工作者上下文从自身系统提示词和分配的问题开始，不含领队历史。 |
| 彩虹部署（Rainbow deployment） | “渐进发布” | 长时间运行的有状态智能体需要按版本排空存量再替换，而非蓝绿部署。 |
| 词元主导（Token dominance） | “上下文是变量” | 据 Anthropic，研究评估 80% 的方差来自总词元用量，而非模型选择。 |
| 调整投入（Scale effort） | “智能体数量匹配复杂度” | 领队估计查询难度，据此创建 1 个或 10 个以上工作者。 |
| 综合冲突（Synthesis conflict） | “工作者意见不一” | 两个工作者返回矛盾事实；领队必须呈现分歧，而非静默选一方。 |

## 延伸阅读(Daha Fazla Okumak)

- [Anthropic 工程：我们如何构建多智能体研究系统（How we built our multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system):监督者模式的生产参考: Kontrol eden modellerin üretim referansı
- [LangGraph 工作流与智能体（LangGraph workflows and agents）](https://docs.langchain.com/oss/python/langgraph/workflows-agents)Şimdiki öneriler:
- [LangGraph 监督者参考（LangGraph supervisor reference）](https://reference.langchain.com/python/langgraph-supervisor): Eski yardımcı kutu, 2026 yıl üretiminde hala kullanılıyor
- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents: Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents)Bağlantılara dayalı:
