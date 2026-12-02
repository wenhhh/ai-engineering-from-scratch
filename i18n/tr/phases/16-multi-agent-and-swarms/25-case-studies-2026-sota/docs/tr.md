# 案例研究与 2026年技术前沿 (Kası Araştırmaları ve 2026 Sanat Devleti)

> Üç değerli son son araştırma üretim seviyesinin referans örnekleri, ayrı ayrı çok zeki vücut projesinin farklı yönlerini göstermektedir.**Anthropic Research 系统**(编排器工作者模式、15 倍代币、单智能体 Opus 4 提升 90.2%、彩虹部署) tipik bir gözlemci durumudur。**MetaGPT / ChatDev**(将 SOP编码为软件工程角色专业化;ChatDev'in 沟通式去幻觉; MacNet 通过DAG 扩展到1000多个智能体,arXiv:2406.07155) tipik bir rol ayrımı örneği olarak görülmektedir.**OpenClaw / Moltbook**(İlk olarak Peter Steinberger tarafından 2025 Kasım ayında başlatılan Clawdbot; iki kez; daha adı; 2026 Mart ayında GitHub 24.70.000 yıldız kazandı;本地 ReAct 循环智能体;Moltbook is pure smart体社交网络, 線上数天有约2.30.000智能体账户,2026-03-10 被 Meta 收购) Grup ölçeğinde neler olacağını göstermek: 涌现经济活动、提示注入风险、国家层监管(中国于 2026 Mart ayında hükümet bilgisayarlarında OpenClaw kullanımını sınırlamak)**2026 年 4 月框架版图：**LangGraph 和 CrewAI 领跑生产;AG2 is AutoGen'in社区延续;Microsoft AutoGen 进入维护模式(并入Microsoft Agent Framework,2026年2月发布 RC);OpenAI Agents SDK is Swarm'ın üretim sınıfının halefi;Google ADK(2025年4月) is original support A2A'nın yeni girişici;;All mainstream framework has supported MCP;Most support A2A;;本课端到端阅读案例,提炼共同模式,为下一个生产系统选择合适参考;;

**Type:** Learn (capstone)
**Languages:** Python, TypeScript
**Prerequisites:** Phase 16 的全部课程（Lessons 01-24）
**Time:** ~90 分钟

## 问题(Sorun)

Birçok akıllı vücut mühendisliği genç alanlardadır. Üretim referans örnekleri pek çok değildir, her biri farklı bölümleri kapsar.

## 概念(Könce)

### Antropik Araştırma 系统(Antropik Araştırma sistemi)

生产级监督者工作者案例──Claude Opus 4 负责规划与综合;Claude Sonnet 4 子智能体并行研究──已发布工程文章:https://www.anthropic.com/engineering/multi-agent-research-system。

关键测量结果:

- İçsel araştırma değerlendirmesinde, tek akıllı vücut karşısında Opus 4 **提升 90.2%**- Evet.
- **BrowseComp 方差的 80%**- Evet.**仅由 token 使用量**解释;多智能体取胜, büyük ölçüde çünkü her çocuk zeki体都获得新上下文窗口──
- Tek akıllı bedenlere göre,**每次查询使用 15 倍 token**- Evet.
-  Kullanım**彩虹部署（Rainbow deployment）**Çünkü akıllı vücut uzun süredir çalışır ve var.

归纳的设计经验:

1. **按查询复杂度调整投入（Scale effort to query complexity）。**简单问题 → 1 个智能体、310 次工具调用;中等问题 → 3 个智能体;复杂研究 → 10 个以上子智能体──
2. **先广后深（Broad first, then narrow）。**Sonraki: Önemli olan, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha sonra, daha daha daha daha daha daha daha daha fazla, daha daha daha daha daha daha daha daha iyi, daha daha daha daha daha daha iyi bir daha daha daha daha daha daha daha daha daha iyi
3. **彩虹部署（Rainbow deploys）。**Eski sürümleri, çalışmakta olan akıllı bedenlerin tamamlanana kadar tutun.
4. **验证不是可选项（Verification is not optional）。**观察发现,没有明显验证者角色时,系统会产生幻觉──

Bu, üretim ölçeği denetleyicisi işçilerin 16. aşama 5. sınıfı için bir örnektir.

### MetaGPT / ChatDev

生产级 SOP 角色分解案例──涵盖 arXiv:2308.00352(MetaGPT)

MetaGPT 将软件工程标准操作流程 (Standard Operating Procedures,SOP)编码为角色提示:产品经理、架构师、项目经理、工程师、QA 工程师──论文的表述是:`Code = SOP(Team)`◊ her rolün kısıtlı bir kapsamı vardır; roller arasında iletişim kurulur, yapılandırılmış ürünler (PRD) 文档、架构文档、代码) ◊

ChatDev'in katkıları:**沟通式去幻觉（communicative dehallucination）**△ Akıllı Cisim önce belirli bilgi sorar, sonra cevap verir; örneğin, tasarım akıllı Cisim çizim UI ◊, önce programcı hangi dil kullanmayı planlıyor, tahmin değil ◊ makale rapor, bu çok akıllı Cisim akış su hattındaki hayalini ölçülebilir olarak azaltır.

MacNet                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            **DAG 将 ChatDev 扩展到 1000 多个智能体**◊ her DAG 节点对应一种角色专业化,边编码交接契约――之所以能达到这个规模,是因为路由显式且可离线计算――

设计经验:

1. **结构比规模更重要（Structure matters more than size）。**紧密组织的五角色SOP 团队, 50 智能体的无结构群よりも优越.
2. **将交接契约写下来（Handoff contracts in writing）。**角色间传递的产品遵循模式──
3. **沟通式去幻觉（Communicative dehallucination）**Bu kadarı, ama önemli sonuçlar var.
4. **DAG 比聊天扩展得更远（DAGs scale further than chat）。**- Evet, evet.

Bu rol uzmanlaşması (x16 阶段第08 课) ve yapılandırma (x16 阶段第15 课) için bir örnektir.

### OpenClaw / Moltbook 生态(OpenClaw / Moltbook ekosistem)

Doğum sınıfı grup ölçeği örnekleri:

- **2025 年 11 月：**Clawdbot (Peter Steinberger'ın yerli ReAct 循环编码智能体) yayınladı.
- **2026 年 1 月：**Bir hafta içinde iki kez daha adı ((1月 27日因商标投诉由 Clawdbot 更名 Moltbot,三天后由 Moltbot 更名 OpenClaw)
- **2026 年 2 月：**Moltbook, aynı orijinal dilde, saf akıllı sosyal ağ biçiminde çevrimiçi olarak; birkaç gün içinde yaklaşık 2.3 milyon akıllı hesap var.
- **2026 年 3 月（2026-03-10）：**Meta 收购 Moltbook。
- **2026 年 3 月：**Çin OpenClaw'ı hükümet bilgisayarlarında kullanmayı kısıtlıyor.
- **2026 年 3 月：**OpenClaw'ın GitHub'u 24.70.000'den fazla yıldız aldı.

Milyonlarca akıllı vücut ortak bir temel aşamasında yerleştirildiğinde, çok akıllı vücut aşağıdaki görünümleri ortaya çıkaracaktır:

- **涌现经济活动（Emergent economic activity）。**智能体代币支付, birbirini satın almak ve hizmet vermek için kullanıyor.
- **群体规模的提示注入风险（Prompt-injection risks at population scale）。**Virüslerle yayılan akıllı bedenlerdeki bir kötü niyet ipucu birkaç saat içinde binlerce akıllı beden arasında yayılabilir.
- **国家层面监管响应（State-level regulatory response）。**Bu durumla ilgili olarak, izleme yapıldı.

Bu örneğin tasarım deneyimi teknik, yönetim ve yönetim alanlarına aittir:

1. **群体规模多智能体是新形态（Multi-agent at population scale is a new regime）。**单系统最佳实践 (单系统最佳实践) hala uygundur, ancak yeterli değildir.
2. **提示注入是新的 XSS（Prompt injection is the new XSS）。**默认将智能体资料和跨智能体消息视为不可信输入──
3. **监管快于设计周期（Regulation is faster than design cycles）。**Bu yüzden önceden planlama yapıyorum.
4. **开源与病毒式规模相互放大（Open-source + viral scale compounds）。**Dört ay sonra 24.70.000 yıldız elde etmek çok garip bir durumdu.

生态详情见 [OpenClaw 维基百科（Wikipedia）](https://en.wikipedia.org/wiki/OpenClaw)Ayrıca CNBC / Palo Alto Networks'in haberleri, teknik temelleri,Clawdbot / OpenClaw deposu gösterimleri, yerel ReAct döngüsü,Moltbook'un açık yayınları, üst düzey sosyal yapılarını ortaya koyuyor.

### 2026 yıl 4 月框架版图(Kader manzarası Nisan 2026)

| 框架 | 状态 | 最适合 | 备注 |
|---|---|---|---|
| **LangGraph**（LangChain） | 生产领跑者 | 结构化图 + 检查点 + 人在回路 | 推荐作为生产默认方案 |
| **CrewAI** | 生产领跑者 | 基于角色的团队，采用 Sequential/Hierarchical 流程 | 擅长角色分解 |
| **AG2** | 社区维护 | GroupChat + 发言者选择 | AutoGen v0.2 的延续 |
| **Microsoft AutoGen** | 维护模式（2026 年 2 月） | — | 并入 Microsoft Agent Framework RC |
| **Microsoft Agent Framework** | RC（2026 年 2 月） | 编排模式 + 企业集成 | 新进入者，值得关注 |
| **OpenAI Agents SDK** | 生产级 | Swarm 继任者 | 工具返回交接模式 |
| **Google ADK** | 生产级（2025 年 4 月） | 原生支持 A2A | Google Cloud 集成 |
| **Anthropic Claude Agent SDK** | 生产级 | 单智能体 + Research 扩展 | 参见 Research 系统文章 |

Tüm ana çerçeveler desteklenmektedir**MCP**, çoğunlukla destek**A2A** Anlaşma ve uyum artık farklılık faktörü değildir.

### Üç olayın ortak modeli (Üç delilin ortak örneği)

1. **编排器 + 工作者（Orchestrator + workers）**:Anthropic'in görünen gözetmeni, MetaGPT'nin içinde yükümlü olan gözetmenin PM, OpenClaw'ın bireysel akıllı vücutları ve 网络效应ları.
2. **结构化交接契约（Structured handoff contracts）**:Anthropic 子智能体任务描述、MetaGPT PRD / 架构文档、OpenClaw A2A 产物。
3. **验证作为一等角色（Verification as first-class role）**:Anthropic 验证者、MetaGPT QA 工程师、OpenClaw 网络内验证者──
4. **扩展依靠拓扑与基础层，而非只增加智能体（Scaling is topology + substrate, not just more agents）**:彩虹部署、MacNet DAG、群体规模基础层──
5. **成本重要且需披露（Cost is material and disclosed）**15 倍 token、MetaGPT 角色预算、Moltbook 交互定价──
6. **显式安全措施（Security posture is explicit）**:Antropik 沙箱、MetaGPT 角色限制、OpenClaw 提示将注入作为已知攻击面──

### 为下一个项目选择参考 (Bir sonraki projenizin referansı seçmek)

- **生产研究 / 知识任务 → Anthropic Research。**拥有新上下文的子智能体更有优势──
- **工程 / 工具链工作流 → MetaGPT / ChatDev。**角色 + SOP + 交接契约。
- **具有网络效应的社交产品 → OpenClaw / Moltbook。**基础层 + 涌现经济──
- **传统企业自动化 → CrewAI 或 LangGraph**(生产领跑者,运行时稳定)

### 2026 yıl teknik ön önümüze geçiyor

截至 2026 年 4 月, alanlardaki şimdiki durum:

- **框架正在趋同（Frameworks are converging）。**MCP + A2A 支持已是基本门──交接语义是剩余的设计选择──
- **评估正在变得严谨（Evaluation is hardening）。**SWE-bench Pro、MARBLE、STRATUS 缓解基准──Pro is current anti pollution of现实检验──
- **生产失败率可以测量（Production failure rates are measurable）**• Temel 2025 MAST, gerçek MAS  4186.7% 
- **成本是核心工程约束（Cost is the central engineering constraint）。**单任务代号 成本、每次交互实际耗时、彩虹部署开销──多智能体在准确率上占优、在成本上落后; bu ağırlık, ticari kararlardır──
- **监管是近期输入，而非背景顾虑（Regulation is a near-term input, not a background concern）。**Yönetim Kurulu'nun hareketleri tek bir devreye atılmaya devam ediyor.

```figure
a5-orchestrator-scale
```

## 实际使用(Yapın)

`outputs/skill-case-study-mapper.md`Bu bir beceri, önerilen çok akıllı sistem tasarımını okuyun, en yakın örneklere yerleştirin, bu örnek test edilmiş tasarım kararlarını belirtin.

## 交付上线(Gemiş Ol)

2026 yılında çok zeki bir vücut üretimi başlangıç prensibi:

- **从案例开始，而非从零开始（Start from a case study, not from scratch）。**选择 Anthropic Research / MetaGPT / OpenClaw 中最接近的案例并适配──
- **采用 MCP + A2A（Adopt MCP + A2A）。**跨框架可移植性有价值;协议支持免费──
- **以 SWE-bench Pro 或内部对应的 Pro 级基准测量（Measure against SWE-bench Pro or your internal Pro-equivalent）。**Kontrol edilmiş 已受污染──
- **支付验证税（Pay the verification tax）。**独立验证者 代币 予算ı, 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数 代数
- **对长时智能体采用彩虹部署（Rainbow deploy long-running agents）。**应预期数小时运行会成为常态──
- **阅读 WMAC 2026 与 MAST 后续研究（Read WMAC 2026 and the MAST follow-ups）。**领域发展很快――

## 练习(Eğitimler)

1. 完整阅读 系统文章──指出将Opus 4 换成较小模型 (Örneğin Haiku 4) 后,会改变的三项设计决策──)
2. MetaGPT'yi okuyun 第 3  4 节(arXiv:2308.00352)。将将你在领域(非软件) bir SOP 编码为角色提示──该 SOP意味着多少角色?
3. 阅读 ChatDev(arXiv:2307.07924)。识别沟通式去幻觉的机制, ve mevcut bir çok zeki vücut sisteminde gerçekleştirmek。
4. Bu nedenle, bu sistemler, bir grup olarak oluşturulması için kullanılır.
5. 选择您目前的多智能体项目──三案中,哪个案例最接近?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Anthropic Research | “监督者参考” | Claude Opus 4 + Sonnet 4 子智能体；15 倍 token；相对单智能体提升 90.2%。 |
| MetaGPT | “SOP 即提示” | 软件工程角色分解；`Code = SOP(Team)`。 |
| ChatDev | “智能体即角色” | 设计师 / 程序员 / 审查者 / 测试者；沟通式去幻觉。 |
| MacNet | “通过 DAG 扩展 ChatDev” | arXiv:2406.07155；通过显式 DAG 路由支持 1000 多个智能体。 |
| OpenClaw | “本地 ReAct 循环智能体” | Steinberger 的项目；截至 2026 年 3 月获得 24.7 万星。 |
| Moltbook | “纯智能体社交网络” | 230 万智能体账户；2026 年 3 月被 Meta 收购。 |
| 彩虹部署（Rainbow deploy） | “多版本并发” | 为正在运行的长时智能体保留旧运行时版本。 |
| 沟通式去幻觉（Communicative dehallucination） | “先问再答” | 智能体向同伴询问具体信息，而非猜测。 |
| WMAC 2026 | “AAAI 研讨会” | 2026 年 4 月多智能体协调的社区焦点。 |

## 延伸阅读(Daha Fazla Okumak)

- [Anthropic：我们如何构建多智能体研究系统（How we built our multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system):监督者工作者生产参考。
- [MetaGPT：多智能体协作框架的元编程（Meta Programming for Multi-Agent Collaborative Framework）](https://arxiv.org/abs/2308.00352):SOP 角色分解。
- [ChatDev：用于软件开发的沟通智能体（Communicative Agents for Software Development）](https://arxiv.org/abs/2307.07924)Bu yüzden de bu durumdan vazgeçmek zorunda kaldım.
- [MacNet：将基于角色的智能体扩展到 1000 多个（scaling role-based agents to 1000+）](https://arxiv.org/abs/2406.07155)DAG'ın genişlemesine dayanan:
- [维基百科上的 OpenClaw（OpenClaw on Wikipedia）](https://en.wikipedia.org/wiki/OpenClaw):生态概览
- [WMAC 2026](https://multiagents.org/2026/):AAAI 2026 Köprü Programı 多智能体协调研讨会。
- [LangGraph 文档（docs）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): üretimi liderleri
- [CrewAI 文档（docs）](https://docs.crewai.com/en/introduction):Basez rollerin çerçevesinden
