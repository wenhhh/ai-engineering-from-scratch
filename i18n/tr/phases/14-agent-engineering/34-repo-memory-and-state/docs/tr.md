# 仓库记忆与持久状态 (Hazırlama hafızası ve Kalıcı Durum)

> 聊天历史易失,仓库持久──工作台将智能体状态存入版本化文件,使下次会话、下次智能体和下位审查者都从同一事实来源读取──

**Type:** Build
**Languages:** Python（标准库，可选 `jsonschema`）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- 定義什么属于仓库记忆,什么属于聊天历史──
- Çı`agent_state.json`和 `task_board.json`编写 JSON 结构定义(JSON Schema)。
- 构建状态管理器,原子地加载、校验、修改和持久化状态──
- Yapı tanımını kullanmak (Schema) ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒     ⇒ ⇒ ⇒    ⇒       ⇒     ⇒                                                                                                                                                                                                                                           

## 问题(Problem)

智能体结束会话,聊天关闭――下个会话开启,询问从哪里开始――模型说让我检查文件,读取过时笔记,重复已完成工作――更糟的时候,它重写已完成文件,因为没有人告诉它文件已完成――

工作台的解决办法是仓库记忆:状态放在仓库 JSON 文件中, according to structure defined (Schema) write in, atom persisting, in code review is easy to compare differences;;聊天是临时信息流,仓库才是权威记录系统;;

## 概念(Konsep)

```mermaid
flowchart LR
  Agent[智能体循环] --> Manager[StateManager]
  Manager --> Schema[agent_state.schema.json]
  Schema --> Validate{有效?}
  Validate -- 是 --> Write[agent_state.json]
  Validate -- 否 --> Reject[拒绝并抛出异常]
  Write --> Manager
```

### 什么属于仓库记忆 (Hazırlama hafızasında ne var)

| 应包含 | 不应包含 |
|---------|-----------------|
| 活跃任务 ID | 原始聊天记录 |
| 本会话改动文件 | 词元级推理追踪 |
| 智能体所作假设 | “用户似乎不耐烦” |
| 未解决阻塞 | 采样生成内容 |
| 下一步动作 | 厂商特定模型 ID |

判据是持久价值: 3 ay sonra CI 重跑时是否仍有用?

### 结构定义优先的状态(Skemada ilk durum)

JSON  yapı tanımı (JSON Schema) = anlaşma. Yoksa, her akıllı vücut kendiliğinden yeni bir bölüm ekleyecek, inceleyiciler her zaman veri yapısını yeniden anlayacaklar.

结构定义涵盖:

- - Evet.
- 允许的  izin`status`Değer
- 禁止值, örneğin数组 cannot为 `null`- Evet.
- 模式约束, örneğin görev kimliği 匹配 `T-\d{3,}`- Evet.
- Uzo için göç versiyonu

### Atomik yazıyor)

状态写入必须能承受部分失败:先写临时文件,fsync,再命名覆盖目标――状态文件是事实来源,半写文件比没有文件更糟――

### 迁移(Migralar)

结构定义变更时,应在升级版的同时交交付迁移脚本──状态文件携带 `schema_version`字段;管理器拒绝加载无法迁移的版本──

```figure
wb-state-persist
```

## 动手实现(Build It)

`code/main.py`实现:

- `agent_state.schema.json`和 `task_board.schema.json`- Evet.
- 纯标准库验证器,支持 JSON 结构定义(JSON Schema) 的子集:required、type、enum、pattern、items。
- `StateManager.load`- Evet.`StateManager.update`- Evet.`StateManager.commit`Atom yazısı için geçici dosya kullanmak.
- 修改、持久化、重载状态并证明往返一致性演示──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本写入 `workdir/agent_state.json`和 `workdir/task_board.json`, iki döngü içinde değiştirmek, her adım sınavın durumu ile basılmak.

## Gerçek üretim modeli (Yabancı üretim biçimleri)

Aşağıdaki dört pratik, bu dersin en az bir programını çok zeki bir ortaklığın tek bir depoya kullanmak için kullanır.

**临时文件加重命名的原子写入不是可选项。**2026 yıl 3 月 Hive  proje eksiklik rapor açık kayıt bu başarısızlık modeli: geçişi`write_text()`写入 `state.json`, sıradan olarak yakalanmış ve sessizce yutulmuş. Yazılmanın bir kısmı, konuşmanın bozulmuş durumdan kurtulmasına neden oluyor.`tempfile.mkstemp`, yazın,`fsync`- Evet .`os.replace`, sonuncusu POSIX ve Windows'da üst atom yeniden adlandırılmaktadır.`atomic_write`İşte böyle yapılıyor.

**每次非幂等工具调用都要有幂等键。**智能体在调用工具后、为结果建立检查点前崩,恢复就会重试调用──读取安全,邮件、数据库插入、文件上传危险──模式是:执行前把每个工具调用 ID 记录到`pending_calls.jsonl` Tekrar deneme sırasında kontrol ID, varlıklarda                                                                                                                                                                                                                                                         

**大型产物与状态分离。**CSV'yi, uzun sohbet kayıtlarını veya oluşturma dosyalarını kaydetmeyin.`agent_state.json`❖ ürünleri tek başına dosya olarak saklamak, veya üstü ögeye taşımak, durum sadece yolları korumak.

**事件溯源用于审计，快照用于恢复。**Her seferinde değişiklikler yapıyorum.`state.events.jsonl`),定期快照到 `state.json` Restore Time Reading Fast Photos, Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re-Re

**迁移结构定义（Schema），否则拒绝加载。**整数 `schema_version`Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan değişiklikler: Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapılan Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yapış Yap Yap Yapış Yapış Yapış Yapış Yap Yap Yapış Yapış Yap Yap Yap Yap Yap Yapış Yapış Yap Yap Yap Yap Yap Yapış Yapış Yapış Yap Yap Yapış Yap`tools/migrate_state.py`Her seferinde çalışmaya başlayın.

## 实际应用(Use It)

Ürün:

- **LangGraph 检查点存储器（Checkpointers）。**Aynı fikir, farklı depolama. Bu grafik durumu SQLite'ye kadar devam edecek. Postgres veya kendi kendini tanımlayan son.
- **Letta 记忆块（Memory blocks）。**遵循结构定义 (Schema) 的持久记忆块 (第 14 阶段 · 08) ⋅
- **OpenAI Agents SDK 会话存储（Session store）。**Bu ders durum dosyası, yerel dosyaların sonucudur.

## 交付成果(Gemiş Yap)

`outputs/skill-state-schema.md`JSON Schema, durum ve görev panosunda kullanılırken, aynı zamanda Python'da atom yazısı oluşturulur.`StateManager`Yapıların aşamasını ve aşamasını değiştirmek için,

## 练习(Eğitimler)

1. 添加 `last_human_touch`Zamanı ──人工編輯后五秒内拒绝智能体写入──
2. 扩展验证器支持 `oneOf`, görevlerin farklı gerekli bölümlere sahip yapılandırma görevleri veya inceleme görevleri olabilir.
3. 添加 `schema_version`,编写 v1 到 v2 迁移,将 `blockers`重命名为 `risks`- Evet.
4. Depolama sonucunda yerel dosyaları SQLite'ye taşıyacak, tutmak.`StateManager`API değişmiyor.
5. İki akıllı vücut aynı durum dosyasına 50 saniye yazsın.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 仓库记忆（Repo memory） | “笔记文件” | 按结构定义（Schema）存储在仓库跟踪文件中的状态 |
| 结构定义优先（Schema-first） | “校验输入” | 先定义契约，再写入，拒绝漂移 |
| 原子写入（Atomic write） | “重命名就行” | 写临时文件、fsync、重命名，防止部分失败造成损坏 |
| 迁移（Migration） | “结构定义升级” | 将 vN 状态转换为 v(N+1) 状态的脚本 |
| 权威记录系统（System of record） | “事实来源” | 工作台视为权威的产物 |

## 延伸阅读(Daha Fazla Okumak)

- [JSON 结构定义（JSON Schema）规范](https://json-schema.org/specification.html)
- [LangGraph 检查点存储器（Checkpointers）](https://langchain-ai.github.io/langgraph/concepts/persistence/)
- [Letta 记忆块（Memory blocks）](https://docs.letta.com/v1-sdk/memory/memory-blocks)
- [Fast.io《AI 智能体状态检查点实践指南》（AI Agent State Checkpointing: A Practical Guide）](https://fast.io/resources/ai-agent-state-checkpointing/): öncelikli yapı tanımlamak,                                                                                                                                                                                                                                                            
- [Fast.io《AI 智能体工作流状态持久化：2026 最佳实践》（AI Agent Workflow State Persistence: Best Practices 2026）](https://fast.io/resources/ai-agent-workflow-state-persistence/)Şimdiki olaylar:并发控制、TTL、事件追溯源
- [Hive 问题 #6263：非原子 state.json 写入被静默忽略](https://github.com/aden-hive/hive/issues/6263):真实项目中的失效模式
- [eunomia《检查点/恢复系统：演进、技术、应用》（Checkpoint/Restore Systems: Evolution, Techniques, Applications）](https://eunomia.dev/blog/2025/05/11/checkpointrestore-systems-evolution-techniques-and-applications-in-ai-agents/):将操作系统历史中的检查点/恢复智能体 için temel bileşenler
- [Indium《2026 年长时间运行 AI 智能体的七种状态持久化策略》（7 State Persistence Strategies for Long-Running AI Agents in 2026）](https://www.indium.tech/blog/7-state-persistence-strategies-ai-agents-2026/)
- [Microsoft Agent Framework，压缩（Compaction）](https://learn.microsoft.com/en-us/agent-framework/agents/conversations/compaction):厂商检查点管理器
- 第14 阶段 · 08: anı blokları ve uyku hesaplama
- 第14 阶段 · 32: 本课为编写结构定义的三文件最小方案
- Bölüm 14 · 40: Aynı yapı tanımına göre
