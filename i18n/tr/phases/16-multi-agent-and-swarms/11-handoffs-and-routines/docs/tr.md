# 交接与例程:无状态编排(Handoffs and Routines  İletiksiz Orkestra)

> OpenAI Swarm(2024 年 10 月)将多智能体编排提炼为两种原语:**例程（Routine）**, yani sistem gösteri sözcüğünün talimatı + 工具 olarak;**交接（Handoff）**, yani başka bir Ajan'ın aracıdır. 没有状态机或分支领域特定语言(DSL),LLM 调用正确交接工具来路由.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(Sorun)

Her çok zeki bir çerçeve kendi DSL'sini öğrenmek ister:LangGraph 节点和边、CrewAI 团队和任务、AutoGen GroupChat 和管理者──DSL gerçek bir soyuttur ama gerçek ihtiyaçlardan daha ağır görünsün──

Swarm aksine, modelin mevcut araç kullanma yeteneğini kullanmaktadır.

## 概念(Könce)

### 两种原语(İki ilkel)

**例程（Routine）。** define smart body role and system tip word of available tools,可视为一组有限范围的指令:你是分流智能体; Eğer kullanıcı para iadesi sorarsa, para iadesi için geri gönderilmiş olan akıllı vücutlara iletişime geçsin.

**交接（Handoff）。**智能体可调用、返回新代理对象的工具──Swarm 运行时检测 检测 代理 返回值,将下一轮活动智能体切换为它──

Bu tüm çöplemedir.

```
def transfer_to_refunds():
    return refund_agent  # Swarm sees Agent return → switch active agent

triage_agent = Agent(
    name="triage",
    instructions="Route the user to the right specialist.",
    functions=[transfer_to_refunds, transfer_to_sales, transfer_to_support],
)
```

Çekilen akıllı sistem ipucu kelimesi kullanıcının mesajına göre doğru iletişim oluşturmak için kullanılır.

### Neden viral oldu ?

- **小型 API。**Sadece iki kavramı öğrenmek zorundayım.
- **复用模型已有能力。**Çeşitli servisçilerin araçları üretim seviyesine ulaştı.
- **没有状态机负担。**Bilgisayarı tanımlamak için kullanılır.

### 无状态权衡 (Devletsiz ticaret)

Swarm 明确在运行之间无状态──框架运行中保存消息历史,但不持久化任何内容──记忆、连续性、长任务都由调用者负责──

生产继任者 OpenAI Agents SDK (OpenAI Agents SDK) [1]2025年 3月) ana değişikliklerden biri şu noktadır: iletişimini korumak, aynı zamanda içe oturma yönetimi, koruma mekanizması ve takip etmeyi artırmak.

### Swarm/交接何时适合 (Swarm/handffs uygun olduğunda)

- **分流模式（Triage patterns）。**Birliğindeki akıllı vücut kullanıcıya özel akıllı vücut yollarını açar.
- **基于技能的交接。** görev kod kullanmak için kodlayıcıyı, araştırma yapmak için araştırmacıyı kullanmak için kod kullanmak için görev.
- **短而有界的对话。**客服、常见问题到工单、简单工作流──

### Swarm'ın sıkıntıları (Swarm'ın mücadele ettiği zaman)

- **有共享记忆的长会话。**交接将对话状态重设为新智能体提示词加历史──调用者管理的记忆没有,就没有跨智能体持久状态──
- **并行执行。**交接每次只换一个活动智能体――并行需要调用者编排多次 Swarm 运行――
- **审计与重放。**无状态运行难以精确重放;LLM'nin bağlantı seçimi belirsizliği

### OpenAI Ajanları SDK(2025 年 3 月 / Mart 2025)

生产继任者增加:

- **会话状态（Session state）。**跨运行持久对话线程──
- **防护机制（Guardrails）。**输入输出验证子。
- **追踪（Tracing）。**记录每次工具调用和交接──
- **交接过滤器（Handoff filters）。**Kontrol et, kontrol et.

交接原语保存, çevresinde üretim kolaylığı işlevlerini arttırdı.

### Swarm vs GroupChat(Swarm vs GroupChat)

İkisi de LLM ile birlikte,**谁选下一位**Farklı:

- Grup Çat: dışı seçme cihazı (Fonktu veya LLM)
- Swarm: 当前智能体通过交接工具选择继任者──

Swarm 智能体决定下一步,GroupChat 管理者决定下一步──Swarm 决策位于活动智能体的工具调用,GroupChat 决策位于 `GroupChatManager`- Evet.

```figure
sw-handoff-routing
```

## 动手实现(Build It)

`code/main.py`Swarm:Agent 数据类、交接机️工具返回 Agent) 检测智能体切换的运行循环──

演示:分流智能体路由给退款、销售或支持专职智能体──各自拥有工具,运行循环印每次交交交──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Use It)

`outputs/skill-handoff-designer.md`Görev tasarımında bağlantılamalar: hangi akıllı organlar var, hangi bağlantıları kullanabilir, hangi bağlantıları aşağıda aktarılabilir.

## 交付成果(Gemiş Yap)

检查清单:

- **交接日志。**Her iletişim yazısı kaynaklı akıllı vücut, hedef akıllı vücut, aşağıdaki hızlı fotoğrafın takip olayları içerir.
- **上下文转移规则。**Bu yüzden, bu konuda bir karar vermemek için,
- **交接防护机制。**Farklı araç yetkileri olan özel akıllı vücut bağlantısı onaylanmalıdır, yoksa de zorla yapılabilir zorla yapılır.
- **循环检测。** iki akıllı vücut tekrar bir araya gelmek için sık sık görülen bir hata; basit son K ikinci döngü kontrol kontrol kontrolü ile 
- **兜底智能体。**目標不存在時,返回安全默认智能体──

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, geri dönüş akıllı vücut, ikinci tur etkinlik akıllı vücut geri dönüş akıllı vücut olduğunu onaylamak.
2. 增加循环检测规则:同两智能体连续交接 3次就强制退出,设计底行为──
3. 阅读 OpenAI Agents SDK 交接过器文档──实现交接时摘要:移交方先把上下文压缩为要点摘要,再让接收方接管──
4. Swarm ile karşılaştırın Grup Çat Yöneticisi ile karşılaştırın Seçim Aracı.
5. 阅读 Swarm gösterge gösterge göstergehttps://developers.openai.com/cookbook/examples/orchestrating_agents），指出OpenAI Ajanlar SDK  değiştirmek veya korumak için bir belirgin Swarm  tasarım kararları。

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 例程（Routine） | “智能体提示词” | 系统提示词 + 工具列表，定义角色和可用交接。 |
| 交接（Handoff） | “转给另一个智能体” | 活动智能体可调用、返回新 Agent 的工具，运行时切换活动智能体。 |
| 无状态（Stateless） | “运行间没有记忆” | Swarm 不持久化任何内容，记忆由调用者负责。 |
| 活动智能体（Active agent） | “现在谁在说” | 当前持有对话的智能体，交接改变它。 |
| 上下文转移（Context transfer） | “交接带走什么” | 接收智能体可见历史的策略：完整、最近 N 条或摘要。 |
| 交接循环（Handoff loop） | “智能体来回推” | 两个智能体不断交回彼此的故障模式。 |
| OpenAI Agents SDK | “生产级 Swarm” | 2025 年 3 月继任者，在交接原语之上增加会话、防护、追踪。 |
| 交接过滤器（Handoff filter） | “转移关卡” | SDK 在交接边界检查和修改上下文的功能。 |

## 延伸阅读(Daha Fazla Okumak)

- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents: Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents)Açıklama:
- [OpenAI Swarm 仓库（repo）](https://github.com/openai/swarm):保留作概念参考的原始实现
- [OpenAI Agents SDK 文档（docs）](https://openai.github.io/openai-agents-python/): toplantı ve takip yapımcıları
- [Anthropic Claude 交接说明（handoff-in-Claude notes）](https://docs.anthropic.com/en/docs/claude-code)Claude Code 子智能体 nasıl geçiyor`Task`Kullanımlı iletişim modeli
