# 群聊与发言者选择(Grup sohbetleri ve konuşmacı seçimi)

> 共享对话编排把 N 个智能体放进一场对话,由选择函数 (LLM、轮询或自定义) 决定谁接发. Bu, çok sayıda akıllı vücut konuşmasının bir prototipi: Akıllı vücut kendini静态图中的角色中不知道,只对共享池作出反应. AutoGen GroupChat 和 AG2 GroupChat 参考实现:AG2 分支保留了 AutoGen v0.2 的 GroupChat 语义, AutoGen v0.4 则重写为事件驱动行为模型 (事件驱动行为模型) 饰演模型) ⋅ Microsoft 2026 2月 AutoGen 转换维护模式,并并与 Semantic Kernel 合并将 Microsoft 和 Microsoft 机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机关机

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(Sorun)

工作流已知时,静态图 (长图) 很适合――但真实对话不是静态的:编辑员有时问评审员,有时问研究员,有时问写作者――硬编码所有可能交往会导致边数爆炸――你需要*智能体对共享池作出反应*,由某函数决定谁接着说――

İşte bu, AutoGen GroupChat'ın etkisi.

## 概念(Könce)

### 结构(Şekil)

```
              ┌─── 共享消息池 ─────┐
              │   m1  m2  m3  ...  │
              └─────────┬──────────┘
                        │（所有人读取全部消息）
      ┌─────────┬───────┼─────────┬─────────┐
      ▼         ▼       ▼         ▼         ▼
   智能体 A  智能体 B 智能体 C  智能体 D  选择器
                                             │
                                             ▼
                                     “下一发言者 = C”
```

Her akıllı vücut tüm haberleri görür.

### 三种选择器 (Üç seçen tatlı)

**轮询（Round-robin）。**固定循环、确定性──随 N 线性扩展,但忽略上下文: Even discussing legal review, also will be rotated to the editor──

**LLM 选择（LLM-selected）。**调用 LLM 读取近期消息池,返回最适合的下一位发言人──感知上下文但慢,每轮多次LLM 调用──这是AutoGen'in默认方式──

**自定义（Custom）。**Python'da 函数──>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

### ConversableAgent API (ConversableAgent API)

```
agent = ConversableAgent(
    name="coder",
    system_message="You write Python.",
    llm_config={...},
)
chat = GroupChat(agents=[coder, reviewer, tester], messages=[])
manager = GroupChatManager(groupchat=chat, llm_config={...})
```

`GroupChatManager`持有选择器──智能体完成一轮后,管理器调用选择器返回下一个智能体,循环直至终止条件成立──

### Sonlama

Üç adet:

- **最大轮数。**总轮数硬上限──
- **“TERMINATE”词元。**Zeki bir asker gönderebilir, yöneticiler görsün, sonra durur.
- **目标达成检查。**Her seferinde, iş bitince konuşmayı bitirir.

### 谱系:分支与合并(Lineage: fork ve fuse)

2025 yılının başlarında, Microsoft, olayların yönlendirici davrananlar modeli etrafında büyük ölçüde yeniden yazmaya başladı AutoGen(v0.4)。社区将 AutoGen v0.2'in GroupChat 语义分支为 AG2,保留早期采用者已集成的API。

2026 yıl 2 月, Microsoft , AutoGen 转入维护模式,事件驱动行为者模型并入 **Microsoft Agent Framework**(RK,现与语义内核合并) ――GroupChat 概念在两条路线都保留,但实现细节不同──兼容 v0.2 的代码应优先选 AG2 为上游──

### Grup sohbet 何時适合(GroupChat uygun olduğunda)

- **涌现式对话。**Önceden tüm olası konuşmacıları bağlamak istemedim.
- **角色混合任务。**编码者问研究员,研究员问档案员,档案员再问编码者,流程不是有向无环图(DAG) 
- **探索式解题。**头脑风暴会议,而非装配线──

### 何時失败 (Başarısız olduğunda)

- **严格确定性。**LLM 选择器可能不一致,相同提示词在不同运行中选出不同发言人──
- **迎合级联（Sycophancy cascade）。**智能体顺从最自信的发言人,需要提示词明确对抗──
- **上下文膨胀（Context bloat）。**Her akıllı vücut tüm haberleri okuyor, 10 轮后上下文庞大──用投影(Projection,第15 课)限制视图──
- **热点发言者（Hot speakers）。**Seçim makinesi bir akıllı vücut uzmanlığına tercih ederek, konuşmayı yönlendirir.

### 群聊与监督者(Grup sohbetleri ve yöneticisi)

Aynı orijinal, farklı bir belirleme ayarları:

- 监督者:一个智能体规划,其他执行――选择器就是问规划者该做什么──
- 群聊: tüm akıllı bedenler için, seçme cihazı ortaklık kümesinin işlevi üzerinde çalışır.

两者都使用第04 课的四原语──群聊默认 LLM 选择式编排和完整消息池共享状态──

```figure
swarm-speaker
```

## 动手实现(Build It)

`code/main.py`Standart Kütüphanesi'nden sıfırdan gerçekleştirilen Grup Çatı.`TERMINATE`词元终止──

演示印两种变体的对话记录和选择器决策轨迹──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Use It)

`outputs/skill-groupchat-selector.md`Görev belirleme için Grup Çat  Seçer: sorgu LLM  seçmek veya kendini tanımlamak, ayrıca hangi girişleri kullanmak

## 交付成果(Gemiş Yap)

检查清单:

- **最大轮数上限。**始终设置, tipik görev 10-20 轮.
- **发言均衡指标。**                                                                                                                                                                                                                                                              
- **终止词元。** `TERMINATE`Ya da özel bir test.
- **投影或限域记忆。**10 条消息后, sadece her akıllı vücut için sınırlı bir görünüm verin, yukarı aşağı büyümeyi önleyin.
- **选择器日志。**LLM 選択式变体同时记录输入与选择,否则无法调试──

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`,Görüntü sorusunu LLM  Seçim sohbetleriyle karşılaştırın.
2. Seçim makinesi içinde her akıllı vücudun en fazla konuşma sayısı kurallarını ekle, sohbet kayıtlarının etkisini gözlemle.
3. 实现目标达成终止:评审员返回批准时停止──它多常在轮数上限前触发?
4. 阅读 AutoGen 稳定版 Grup Çat 文档(https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/group-chat.html），指出 `GroupChatManager`默认选择器──
5. 阅读 AG2 仓库(https://github.com/ag2ai/ag2），比较V0.2 GroupChat 和 v0.4 事件驱动版──v0.4  hangi spesifik özelliklere 吞吐量、容错、可组合性  katkıda bulundu?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 群聊（GroupChat） | “智能体同处聊天室” | 共享消息池 + 选择函数，AutoGen / AG2 原语。 |
| 发言者选择（Speaker selection） | “谁接着说” | 选择下个智能体的函数，轮询、LLM 选择或自定义。 |
| GroupChatManager | “会议主持人” | 持有选择器并循环轮次的 AutoGen 组件。 |
| ConversableAgent | “基础智能体” | AutoGen 基类，可发送和接收消息的智能体。 |
| 终止词元（Termination token） | “‘停止’词” | 结束聊天的哨兵字符串，通常为 `TERMINATE`。 |
| 热点发言者（Hot speaker） | “一个智能体主导” | 选择器反复选择同一智能体的故障模式。 |
| 上下文膨胀（Context bloat） | “池无限增长” | 每个智能体读取所有历史消息，上下文随轮次增长。 |
| 投影（Projection） | “限域视图” | 共享池面向特定角色的视图，防止上下文膨胀。 |

## 延伸阅读(Daha Fazla Okumak)

- [AutoGen 群聊文档（group chat docs）](https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/group-chat.html): referans gerçekleştirmek
- [AG2 仓库（AG2 repo）](https://github.com/ag2ai/ag2):社区延续的AutoGen v0.2
- [Microsoft Agent Framework 文档（docs）](https://learn.microsoft.com/en-us/agent-framework/):合并后的继任者,2026 年 2 月 RC
- [AutoGen v0.4 发布说明（release notes）](https://microsoft.github.io/autogen/stable/)Evlilik Değiştiriciler Model yeniden yazma ayrıntıları
