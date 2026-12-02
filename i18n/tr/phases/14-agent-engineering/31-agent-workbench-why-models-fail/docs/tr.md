# 智能体工作台工程:有能力的模型为什么仍然失败(Agent Workbench Engineering: Why Capable Models Still Fail)

> Sadece güçlü bir yetenekli model var bile yeterli değil. Güvenilir akıllı bedenler iş istemez.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 26（失效模式）
**Time:** 约 45 分钟

## 学习目标(Eğitim hedefleri)

- 区分模型能力与执行可靠性──
- 列出决定智能体能否交付的七项工作台支能力 (Bölümler)
- Küçük depo görevlerinde, sadece gösteriş kelime ile çalışma tabanı yönlendirmek için çalışmak gerekir.
- 产出失效模式报告, her eksik ödemenin özelliğini ortaya koyan belirtilere göre harcama yapar.

## 问题(Problem)

Önceki model gerçek depoya yerleştirilir, giriş testi artırılması gerekmektedir. Bu dört dosya açar, mantıklı görünen kod yazır, başarılı olduğunu ilan eder ve durdurur.

模型 is not unintelligent Python, but does not understand this work― it does not know what to complete― allow in which to write― hangi testlerin otoriterliğine sahip olduğunu ve nasıl devam edeceğini bilmiyor.

Bu model eksikliği değil, işlev yapısı eksikliği. Akıllı vücutların çevresindeki çevre eksikliği, tek bir kez üretilen güvenilir, geri dönüşübilir bir inşaat çalışmalarının bir parçası haline gelecektir.

## 概念(Konsep)

工作台是模型执行任务时处的操作环境,具有七支能力:

| 支撑能力 | 承载内容 | 缺失时的失败 |
|---------|-----------------|----------------------|
| 指令（Instructions） | 启动规则、禁止动作、完成定义 | 智能体猜测交付意味着什么 |
| 状态（State） | 当前任务、改动文件、阻塞、下一步动作 | 每个会话从零开始 |
| 范围（Scope） | 允许文件、禁止文件、验收标准 | 修改蔓延到无关代码 |
| 反馈（Feedback） | 将真实命令输出送回循环 | 智能体收到 400 仍宣告成功 |
| 验证（Verification） | 测试、代码检查、冒烟运行、范围检查 | “看起来不错”就进入 main |
| 审查（Review） | 不同角色的第二轮检查 | 构建者自己评判工作是否合格 |
| 交接（Handoff） | 改了什么、为什么、还剩什么 | 下个会话重新发现一切 |

工作台独立于模型──你可以改变模型并保留这些支能力,但不能随意改变支能力也保持可靠性──

```mermaid
flowchart LR
  Task[任务] --> Scope[范围契约]
  Scope --> State[仓库记忆]
  State --> Agent[智能体循环]
  Agent --> Feedback[运行时反馈]
  Feedback --> Verify[验证关卡]
  Verify --> Review[审查者]
  Review --> Handoff[交接]
  Handoff --> State
```

Bu süreç, tarihten bağımsız olarak geçerlidir.

### 工作台与提示词工程(İş stolu vs. hızlı mühendislik)

提示词告诉模型本轮要什么,工作台告诉模型如何跨轮次、跨会话做工作── çoğu olarak提示词工程 sorunlarının akıllı bedenleri başarısız, aslında ise工作台失败──

### 工作台与框架(İş stolunun çerçeve karşılığı)

框架提供运行时,如 LangGraph、AutoGen、Agents SDK──工作台在运行时给智能体提供工作场所──两者都需要──本小专题讨论后者──

### Asıl yapıtan düşünce, fabrikacılardan değil.

当前关于执行框架工程 (Harmage engineering) 的文章很多──Addy Osmani、OpenAI、Anthropic、LangChain、MongoDB、HumanLayer、Augment Code、Thoughtworks、walkinglabs 精选列表,以及持续出现的Medium 和 Hacker News 文章,都在讨论它──它们对执行框架的边界、范围和词汇的各有看法──我们不必选择边──七支能力是用户体验层;每个工作台底下,都是支可靠后端的同一组分布式系统的基本构构────

暂时删除智能体标签──智能体运行是跨时间、进程和机器的计算──可靠化,任何生产系统都需要基本构件──

| 基本构件 | 它是什么 | 为智能体承载什么 |
|-----------|------------|------------------------------|
| 函数（Function） | 带类型的处理程序，尽可能保持纯函数，拥有自身输入与输出 | 工具调用、规则检查、验证步骤、模型调用 |
| 工作者（Worker） | 拥有一个或多个函数及生命周期的长期进程 | 构建者、审查者、验证者、MCP 服务器 |
| 触发器（Trigger） | 调用函数的事件源 | 智能体循环节拍、HTTP 请求、队列消息、定时任务、文件变化、钩子 |
| 运行时（Runtime） | 决定什么在哪里运行，以及超时和资源限制的边界 | Claude Code 进程、LangGraph 运行时、工作者容器 |
| HTTP / RPC | 调用方与工作者之间的通信线路 | 工具调用协议、MCP 请求、模型 API |
| 队列（Queue） | 触发器与工作者之间的持久缓冲，提供背压、重试、幂等性 | 任务板、反馈日志、审查收件箱 |
| 会话持久化（Session persistence） | 在崩溃、重启、模型切换后保留的状态 | `agent_state.json`、检查点、键值存储、仓库本身 |
| 授权策略（Authorization policy） | 谁能在何种范围内调用什么函数 | 允许/禁止文件、审批边界、MCP 能力列表 |

Şimdi, bu temel yapılara yerleştirilmiştir.

- **指令**:策略与函数元数据──规则是检查函数──路由器(`AGENTS.md`) çalıştırma sırasında başlatılan strateji ile bağlıdır.
- **状态**Bu nedenle, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir sürececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece
- **范围**:每任务授权策略──允许/禁止的通配模式是访问控制列表(ACL), gerekli onay oluşturma权限格(Permission lattice)
- **反馈**Şel 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调用 调
- **验证**Bir işlevi vardır. Giriş karşısında kesinlik vardır.
- **审查**Bu nedenle, bu çalışmaların bir parçası olarak, bir çalışma yapılması için gerekli olan bir düzenleme yapılması için gerekli düzenlemeler yapılması gerekmektedir.
- **交接**Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konuşmanın sonu: Konu

智能体循环本身就是工作者:消费用户消息、工具结果、计时器节拍等事件,调用模型及模型中选中的工具等函数,写入状态和反记录,发出验证、审查、交接触发信号──它的结构与普通作业处理器相同──

### 将流行模式译回基本构件 (Dörüşümdeki desenler, ilkelere çevrilmiştir)

Her türlü yaygın uygulama çerçevesini, tüm bu sekiz temel bileşenle sonuçlandırabilir.

| 厂商或社区模式 | 实际是什么 |
|------------------------------|--------------------|
| Ralph Loop（Claude Code、Codex、agentic_harness 书籍）：智能体尝试提前停止时，将原始意图重新注入新上下文窗口 | 将任务以干净上下文重新入队的触发器；会话持久化将目标向前传递 |
| 计划 / 执行 / 验证（PEV） | 三个工作者各担任一个角色，通过状态与阶段间队列通信 |
| 执行框架与计算分离（OpenAI Agents SDK，2026 年 4 月）：分离控制平面与执行平面 | 重述控制平面 / 数据平面；该概念比智能体标签早几十年 |
| Open Agent Passport（OAP，2026 年 3 月）：执行前按声明式策略签名并审计每次工具调用 | 动作前工作者执行授权策略，并附带签名审计队列 |
| 指引与传感器（Guides and Sensors，Birgitta Böckeler / Thoughtworks）：前馈规则与反馈可观测性 | 授权策略、验证函数、可观测性追踪 |
| 五阶段渐进压缩（Claude Code 逆向工程，2026 年 4 月） | 像定时任务一样作用于会话持久化的状态管理工作者，使其保持在预算内 |
| 钩子 / 中间件（LangChain、Claude Code）：拦截模型和工具调用 | 包裹运行时调用路径的触发器与函数 |
| 渐进披露的 Markdown 技能（Anthropic、Flue） | 函数注册表，函数元数据按需及时加载到上下文 |
| 沙箱智能体（Codex、Sandcastle、Vercel Sandbox） | 计算平面：文件系统、网络、生命周期隔离的运行时 |
| MCP 服务器 | 通过稳定 RPC 暴露函数的工作者，以能力列表作为授权 |

Bu etiketlerin hepsi, bilge bir topluluk tarafından bilinen dağıtım sisteminin temel bileşenleri, yeniden yeni isim verilmiştir.

### - Evet . - Evet . - Evet .

 yürütme çerçevesinin model üzerinde ağırlığı var  Önemli olan bugün dijital destek vardır  Anlamak gerekir, çünkü bu da  ve daha akıllı modellerin üzerinde yürütülmesinin tek dürüst argümanı 

- Terminal Bench 2.0: 同一个模型,仅改变执行框架,就使编码智能体从前30名之外升至第5名(LangChain,智能体执行框架剖析,Agent Harness'in Anatomy)
- Vercel: kaldırmak akıllı vücut %80'i, başarının oranı %80'den %100'e yükseldi.
- Harvey: Sadece uygulama çerçevesini, qanun智能体准确率就翻倍以上 (MongoDB)
- İşletme alanlarının %88'i üretime giremedi.
- 2025 yılında üç sıcak kaynaklı çerçeveye yönelik temel araştırma raporu yaklaşık %50  görev tamamlanma oranı; uzun süre aşağıdaki koşullarda WebAgent, sınırsız döngü ve hedef kaybından kaynaklanan %10 ından aşağıya düştü.

Sonuçta, bugün, önemli rollerin bir parçası olan tasarımlar, modelin içinde değil, modelin etrafında gerçekleşir. Bu rollerin temel bileşenleri, tüm üretim sistemlerinin daima ihtiyaç duyduğu şeydir.

### 厂商文章止步于何处(Satıcı yazıları kısa durduğu yer)

Bu kısım da müşteriye gerek yok.

- LangChain Akıllı beden yürütme çerçevesinin anatomiyası (Agent Harness) temel yürütme çerçevesini oluşturur:提示词、工具、子、沙箱、编排、记忆、技能、子智能体,以及运行时循环── ancak sıra sıralarını belirtmez, görevlendirme biriminin çalışanları olarak、触发语义、 bağımsız odak noktası olarak toplantıların kalıcılaştırılması veya yetkili stratejisi olarak──
- Addy Osmani智能体执行框架工程(Agent Harness Engineering) 给出 `Agent = Model + Harness`Ve bu da bir düzen olarak yapılır.
- Antropic 和 OpenAI bu güçlere yönelik en derin tartışmalar, ancak kendi çalışma zamanında kalmıştır.
- agent_harness  书籍将执行框架视为配置对象(Jaymin West智能体工程,Agent Engineering,第 6 章), en güçlü cümlelerden biri ise 执行框架 is the main security border ──
- Hacker News 討論不断回到同一点──2026年4月智能体执行框架应在沙箱外(Agent harness 沙箱外(Agent harness 沙箱外) 主张,执行框架应更像置于一切之外、根据上下文和用户授权访问的虚拟机监控器──

无需反对任何文章,也能看到缺点:它们在写一个既有系统的用户体验描述中,我们则在构建系统――系统构建正确时,七项支能力自然而然从基本构件中形成;构建错误时,再精美时.`AGENTS.md`Ayrıca eksik takım da yok.

Bu nedenle, başka yerlerde duymuştur  yürütme çerçeve tasarım zaman, onu temel bileşenlere çevirmek gerekir.  Öneriler ve kurallar strateji ve fonksiyon,脚手架 is running,护 is authorized and validation,子 is trigger, 子 is meeting talk persistent, Ralph Loop is re-engaged,子智能体 is worker,沙箱 is computation plane,词汇会变,工程不会工作.

```figure
wb-seven-surfaces
```

## 动手实现(Build It)

`code/main.py`Aynı mikro depo görevinde iki kez çalıştırılır: önce sadece bir ipucu sözcüğü kullanır, tekrar yedi destek kapasitesini ekler. Aynı model, aynı görev.

倉庫 görevleri 刻意保持小規模:为单文件 快API 式处理器添加输入校验,并写一个通过测试──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:两次运行的并排日志、汇总仅提示词运行的 `failure_modes.json`, ve bir satır metin açıklaması ile çalışmaların çalışmalarının belirlenmesi sonucu.

智能体是微型规则,重点在支能力而不是模型中,你将每项支能力重建为真实可复用产品.

## 实际应用(Use It)

现实中已经有工作台支能力的三个地方,即使没有人这样称呼:

- **Claude Code、Codex、Cursor。** `AGENTS.md`和 `CLAUDE.md`子是验证; 命令是范围; 子是验证; 命令是范围; 子是验证; 命令是范围; 子是验证; 子是验证; 子是验证; 子是验证; 子是验证; 子是验证; 子是验证; 子是验证; 子是验证; 子是验证; 子是验证; 子是验证; 子是验证; 子是验证; 是能力是能力; 是能力; 是能力是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力; 是能力;
- **LangGraph、OpenAI Agents SDK。**Kontrol noktası ve toplantı depolama kapasitesi, iletişim kapasitesi, iletişim kapasitesi.
- **真实仓库的 CI。**Test, kod kontrol ve tip kontrol verifiyesidir; PR, modelleştirir; KODEYONER, incelemedir.

工作台工程, bu güçlerin yeniden keşfedilmesini sağlamak yerine, onları tekrar kullanılabilir hale getirmek için güçlendirilmiştir.

## 交付成果(Gemiş Yap)

`outputs/skill-workbench-audit.md`Bu, bir işleme alanının gelişimi ve gelişimi hakkında bilgi vermenin en iyi yolu.

## 练习(Eğitimler)

1. 选择已运行智能体的仓库,为七支能力从0(缺失) to 2(健康)评分──最弱的支能力是什么?
2. 扩展 `main.py`Sadece bir ipucu, bir de bir yanlış bir başarının ortaya çıkmasını sağlayın.
3. Kendi ürünlerinin sekizinci destek kapasitesini artırmak, neden mevcut yedi destek kapasitesine dahil olamadığını açıklamak.
4. Bir başka bir kitapta yazılmış bir kitapta, hangi kitapta ilk olarak ele geçirilebilir?
5. 14. aşama · 26'ın beş endüstri genel başarısızlık modeli yedi destek kapasitesi olarak harekete geçmektedir.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作台（Workbench） | “配置环境” | 模型周围经过工程设计、使工作可靠的支撑能力 |
| 支撑能力（Surface） | “文档”或“脚本” | 智能体每轮读写的、具名且机器可读的输入 |
| 权威记录系统（System of record） | “笔记” | 聊天历史消失后，智能体视为事实来源的文件 |
| 完成定义（Definition of done） | “验收” | 有文件依据、客观且智能体无法伪造的清单 |
| 工作台审计（Workbench audit） | “仓库就绪检查” | 工作开始前检查七项支撑能力，标记缺失部分 |

## 延伸阅读(Daha Fazla Okumak)

Aşağıdaki bilgileri, yetki değil, veri noktası olarak görüyoruz. Her bölüm bir bölümdür.

厂商视角:

- [Addy Osmani《智能体执行框架工程》（Agent Harness Engineering）](https://addyosmani.com/blog/agent-harness-engineering/)- ...`Agent = Model + Harness`Bu konuda daha fazla bilgi almak için,
- [LangChain《智能体执行框架剖析》（The Anatomy of an Agent Harness）](https://blog.langchain.com/the-anatomy-of-an-agent-harness/): core execution framework components提示词、工具、子、编排、沙箱、记忆、技能、子智能体、运行时;遗漏队列、部署和授权
- [OpenAI《执行框架工程：在智能体优先世界中利用 Codex》（Harness engineering: leveraging Codex in an agent-first world）](https://openai.com/index/harness-engineering/):Kodex  takımın çalışma zamanının çevresindeki güçlere bakış açısı
- [OpenAI《展开 Codex 智能体循环》（Unrolling the Codex agent loop）](https://openai.com/index/unrolling-the-codex-agent-loop/):将智能体循环归结为围绕函数调用 `while`
- [Anthropic《长时间运行智能体的有效执行框架》（Effective harnesses for long-running agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents): belirli bir süre içinde uzun süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli süreli.
- [Anthropic《长时间应用开发的执行框架设计》（Harness design for long-running application development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)uygulaması:
- [LangChain Deep Agents 执行框架能力](https://docs.langchain.com/oss/python/deepagents/harness):运行时配置接口

含可用细节的实践文章:

- [Martin Fowler / Birgitta Böckeler《编码智能体用户的执行框架工程》（Harness engineering for coding agent users）](https://martinfowler.com/articles/harness-engineering.html): 指示(前)与传感器(反),最清晰的控制论表述
- [HumanLayer《技能问题：编码智能体执行框架工程》（Skill Issue: Harness Engineering for Coding Agents）](https://www.humanlayer.dev/blog/skill-issue-harness-engineering-for-coding-agents)Model değil, yapılandırma sorunu.
- [MongoDB《智能体执行框架：为什么 LLM 是智能体系统中最小的部分》（The Agent Harness: Why the LLM Is the Smallest Part of Your Agent System）](https://www.mongodb.com/company/blog/technical/agent-harness-why-llm-is-smallest-part-of-your-agent-system)Vercel'in %80'den %100'e kadar olduğu kanıtlandı.
- [Augment Code《AI 编码智能体的执行框架工程》（Harness Engineering for AI Coding Agents）](https://www.augmentcode.com/guides/harness-engineering-ai-coding-agents)Önemli bir açıklama
- [Sequoia 播客，Harrison Chase 谈长周期智能体上下文工程（Context Engineering Long-Horizon Agents）](https://sequoiacap.com/podcast/context-engineering-our-way-to-long-horizon-agents-langchains-harrison-chase/)Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri

Kitaplar, makaleler ve referanslar:

- [Jaymin West《智能体工程》第 6 章：执行框架（Agentic Engineering — Chapter 6: Harnesses）](https://www.jayminwest.com/agentic-engineering-book/6-harnesses)Kitaplar: Kaderler: Çeviri: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kaderler: Kler: Klerler: Klerlerler: Klerler: Klerler: Klerler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler: Kler:
- [preprints.org《语言智能体执行框架工程》（Harness Engineering for Language Agents，2026 年 3 月）](https://www.preprints.org/manuscript/202603.1756)Kontrol, bağımsızlık, çalışma zamanının akademik ifadesi
- [walkinglabs/awesome-harness-engineering](https://github.com/walkinglabs/awesome-harness-engineering): kapsamlı aşağıdaki yazılar, değerlendirmeler, gözlemler, düzenleme seçkin okuma listesi
- [ai-boost/awesome-harness-engineering](https://github.com/ai-boost/awesome-harness-engineering)Diğer seçili listeler, araçları, değerlendirmeleri, anıları, MCP'leri, hakları kapsar.
- [HKUDS/OpenHarness](https://github.com/HKUDS/OpenHarness):内置个人智能体的开放执行框架

值得阅读分歧而非共识的 Hacker News 讨论:

- [HN：长时间运行智能体的有效执行框架（Effective harnesses for long-running agents）](https://news.ycombinator.com/item?id=46081704)
- [HN：一下午改善 15 个 LLM 的编码表现，只改变执行框架（Improving 15 LLMs at Coding in One Afternoon. Only the Harness Changed）](https://news.ycombinator.com/item?id=46988596)
- [HN：智能体执行框架应在沙箱之外（The agent harness belongs outside the sandbox）](https://news.ycombinator.com/item?id=47990675)Özgür bir düzlem olarak ödenir.

Bu ders içi 交叉引用:

- 第 14 阶段 · 23:OpenTelemetry GenAI 约定,传感器文献指向的可观测性层
- 第14 阶段 · 26: 7支能力 tasarım başarısızlık modelinin çözümü için
- 第14 阶段 · 27: otoritasyon stratejisi temel yapıdaki ipuçları
- Bölüm 14 · 29: üretim ve çalışmalar (→)
