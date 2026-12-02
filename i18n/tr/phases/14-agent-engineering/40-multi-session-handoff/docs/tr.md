# Çoklu Sessiyon Elverişli

> Konuşmanın sonu yaklaştı, iş bitmeyecek. Bir saatlik akıllı çalışmanın bir sonraki toplantının ilk dakikasında ortaya çıkacak.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 34（仓库记忆），阶段 14 · 38（验证），阶段 14 · 39（审查者）
**Time:** 约 50 分钟

## 学习目标(Eğitim hedefleri)

- 识别每份交接包必需的七段――
- İşlevsel ürünler üretilen, ele alınmayan malzemeler.
- Büyük bir 日志 kesip, bir bağlantıya uygun bir özet oluşturmak.
- Bir sonraki toplantının ilk hareketi kesin olsun.

## 问题(Problem)

Konuşmanın sonu. Akıllı beden diyor ki:  İyi, ilerleme kaydettik.  Gelecek toplantı açıldı, gelecek akıllı beden soru sorusu  Sonrakı nerede? Öncekinin cevabı kayboldu. Sonra akıllı beden yeniden keşfetti, aynı emri tekrar çalıştı, yapay tekrar soru sorusu sordu, 30 dakika geçti, son 30 saniye boyunca geçen toplantıdaki bilgileri yeniden kazanmak için.

糟糕的交互成本,任务持续期间每次会议中重复支付. 解决办法是会议结束时自动生成交互包:改变了什么;为什么;尝试了什么;失败了什么;剩了什么;下次做什么;

## 概念(Konsep)

```mermaid
flowchart LR
  State[agent_state.json] --> Generator[generate_handoff.py]
  Verdict[verification_report.json] --> Generator
  Review[review_report.json] --> Generator
  Feedback[feedback_record.jsonl] --> Generator
  Generator --> Handoff[handoff.md + handoff.json]
  Handoff --> Next[下一次会话]
```

### Her bir iletişime yedi bölüm yer alır.

| 字段 | 回答的问题 |
|-------|---------------------|
| `summary` | 用一段话说明完成了什么 |
| `changed_files` | 一眼看清差异 |
| `commands_run` | 实际执行了什么 |
| `failed_attempts` | 尝试过什么，为什么没成功 |
| `open_risks` | 下次会话可能遇到什么问题，严重度如何 |
| `next_action` | 下一次会话的第一个具体步骤 |
| `verdict_pointer` | 验证与审查报告的路径 |

`next_action`Sadece önemli bir bölüm. Diğer tüm içeriği eksik.`next_action`Bu, bir rapor değil, bir rapor.

### 交接通过生成,而非手写(Elde edilenler yazılı değil, oluşturulur)

Handwriting 交接在忙乱时容易跳转――生成器读取工作台产品并输出交接包――智能体的职责是把工作台留在生成器能够概括的状态中,而不是编写摘要――

### 两种形式:人类可读与机器可读 (İki biçim: insan okuyabilir ve makine okuyabilir)

 人工读取 `handoff.md`, bir sonraki akıllı `handoff.json`◊ ikisi de aynı kaynaklı ürünlerden ◊ if disagree, in JSON 为准──

### 反日志裁剪(Feedback log trimming)

Tamamen.`feedback_record.jsonl`Belki yüzlerce kayıt vardır. Bağlantı sadece son K 条 ve tüm geri dönüş olmayan yazılar için geçerlidir.

### 留下干净状态 (Temiz bir durum bırakın)

交接描述工作,干净状态使工作恢复,两者不相同―― eğer bir sonraki toplantı karşısında sadece yarısını uyguladıysa farkı、智能体忘记清理的临时文件、多余分支,以及未运行就报错的测试,再完美`handoff.md`Ayrıca değer yok. Bir sonraki akıllı vücudun ilk on dakikası, inşaat yerine bir sonraki toplama devresine kullanılacak. Bu maliyet görev süresi boyunca her toplantıda birikmiş olacaktır.

Bu nedenle, toplantı, işlev kullanılabilir olduğunda değil, üreticinin genel olarak ifade edebildiği bir işlevde biter.

| 检查 | 干净意味着 | 不干净会阻止交接的原因 |
|-------|-------------|----------------------|
| 工作树 | 每项变更都已提交，或明确储藏并附备注 | 半应用的差异在下一个智能体看来像有意保留的工作 |
| 临时产物 | 没有遗留 `*.tmp`、草稿目录、调试打印或注释掉的代码块 | 多余文件污染差异和下一个智能体的理解 |
| 测试 | 全绿，或已在 `open_risks` 中点明失败的红色测试 | 未说明的失败会成为下一次会话踩中的陷阱 |
| 功能看板 | `feature_list.json` 状态反映现实（阶段 14 · 36） | 过时看板会引导下一次会话去做已完成工作 |
| 分支 | 位于预期分支，没有分离 HEAD，没有孤立分支 | 错误分支会让下一次会话的首个提交落错位置 |

Çözüm aşaması, çıkışın engellenmiş bir kısmı`clean_state.json`Bu nedenle, bir işçi, bir işçi veya bir işçi olarak, bir işçi veya bir işçi olarak, bir işçi veya bir işçi olarak, bir işçi veya bir işçi olarak, bir işçi veya bir işçi olarak veya bir işçi olarak, bir işçi veya bir işçi olarak, bir işçi veya bir işçi olarak veya bir işçi olarak, bir işçi veya bir işçi olarak, bir işçi olarak veya bir işçi olarak, bir işçi olarak veya bir işçi olarak, bir işçi olarak veya bir işçi olarak, bir işçi olarak veya bir işçi olarak, bir işçi olarak veya bir işçi olarak, bir işçi olarak veya bir işçi olarak, bir işçi olarak veya bir işçi olarak veya bir işçi olarak, bir işçi olarak veya bir işçi olarak veya bir işçi olarak, bir işçi olarak veya bir işçi olarak veya bir işçi olarak, bir işçi olarak veya bir işçi olarak veya bir işçi olarak, bir işçi olarak veya bir işçi olarak veya bir işçi olarak, bir işçi olarak veya bir işçi olarak, bir işçi olarak veya bir işçi olarak, bir işçi olarak, bir işçi olarak veya bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, bir işçi olarak, olarak, bir işçi olarak, bir işçiçiçiçiçiçiçi

```figure
wb-handoff-packet
```

## 动手实现(Build It)

`code/main.py`实现:

- Üreticiler, durum, karar, inceleme ve karşı karşı karşıya bir toplam`WorkbenchSnapshot`- Evet.
- `generate_handoff(snapshot) -> (markdown, payload)`函数。
- 选器,选取最后 K 条反以及所有非零退出条目──
- 演示运行,在脚本旁写入 `handoff.md`和 `handoff.json`- Evet.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

Çıkış: Çaplama, disk üzerindeki iki belge.

## 实际生产中的模式 (Bölümdeki üretim biçimleri)

Codex CLI、Claude Code 和 OpenCode farklı sıkıştırma yöntemlerini kullanır; yapılandırılmış bağlama paketleri üç kişinin üzerinde kurulur.

**压缩策略各异，交接包的结构定义（Schema）不变。**Codex CLI'nin POST /v1/response/compact 返回服务端不透明 AES 数据块(OpenAI 模型的快速路径); geri dönüş programı 将本地交接摘要作为`_summary`Kullanıcı rolü: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: Kodu: K: Kodu: K: Kodu: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K: K:

**新会话交接不是压缩（Compaction）。**压缩延长会话;交接妥善关闭当前会话并开下一个──Hermes Issue #20372(2026年4月) 的表述是正确的:原地压缩开始降低质量时,智能体应写精简交接、结束会话,再在全新上下文中恢复──交接包让转换成本降低──错误做法是持续压缩到质量崩塌;解决办法是预留预算,尽早妥善交接──

**每个分支和主题只保留一份当前交接。**Çok akıllı bir koordinasyon, kötü bir modelden daha fazla üretmek için zamanla bağlantı kurmak ve çökmek durumundan dolayı daha fazla içerir.`branch`- Evet.`last_known_good_commit`Hedefleri`active | superseded | archived``status`过时交接归档; sadece şimdiki交接驱动下一次会话──

**在上下文预算达到 50–75% 前收尾，而非耗尽时。**CLAUDE.md + HANDOVER.md) raporunda, aşamada yapılan bütçeye göre %50~75%'nin sonucunda konuşma sonuçları %95'den daha iyi olmuştur.

## 实际应用(Use It)

生产模式:

- **会话结束钩子（Session-end Hook）。**Kullanıcı kapatır, sohbet eder, çalışır.`outputs/handoff/<session_id>/`- Evet.
- **PR 模板。**Ürünlerin işareti de PR olarak kullanılabilir.
- **跨智能体交接（Cross-agent Handoff）。**Bir ürün kullanmak, bir başka kullanmak, bir başka kullanmak.

交接包体积小、结构规整、生成成本低──省的成本随每次会议累积──

## 交付成果(Gemiş Yap)

`outputs/skill-handoff-generator.md`产出适应项目产品路径的生成器、运行它的会话结束子,以及下一个智能体在启动时读取的 `handoff.json`结构 defini (Şema)

## 练习(Eğitimler)

1. 添加 `assumptions_to_validate`字段,列出构建者记录过但审查者评分未高于1的每项假设──
2. Başarısızlık ve geçiş için farklı biçimlerde kesim yapılıyor.
3. 加入给人工问题列表问题进入交接包而不是聊天消息的门是什么?
4. 让生成器等:运行两次生成相同交接包── Hangi içerikler oluşabilmek için sabitlenmelidir?
5. 添加 下一次会话前置条件部分,逐一列出行动前必加载的产品──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 交接包（Handoff Packet） | “会话摘要” | 包含七个字段、同时具备 Markdown 与 JSON 形式的生成产物 |
| 下一步动作（Next Action） | “先做什么” | 启动下一次会话的一个具体步骤 |
| 反馈裁剪（Feedback Trim） | “日志摘要” | 最后 K 条记录，以及所有非零退出记录 |
| 状态报告（Status Report） | “我们做了什么” | 缺少 `next_action` 的文档；有用，但不是交接 |
| 判定指针（Verdict Pointer） | “凭据” | 指向验证与审查报告的路径，用于追溯 |

## 延伸阅读(Daha Fazla Okumak)

- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [OpenAI Agents SDK 交接（Handoffs）](https://openai.github.io/openai-agents-python/handoffs/)
- [Codex Blog：Codex CLI 上下文压缩：架构、配置与长会话管理（Codex CLI Context Compaction: Architecture, Configuration, Managing Long Sessions）](https://codex.danielvaughan.com/2026/03/31/codex-cli-context-compaction-architecture/) POST /v1/response/compact 与本地回退
- [Justin3go：卸下沉重记忆，Codex、Claude Code、OpenCode 中的上下文压缩（Shedding Heavy Memories: Context Compaction in Codex, Claude Code, OpenCode）](https://justin3go.com/en/posts/2026/04/09-context-compaction-in-codex-claude-code-and-opencode) 三家产品压缩方式
- [JD Hodges：Claude 交接提示词，如何跨会话保留上下文（Claude Handoff Prompt: How to Keep Context Across Sessions，2026）](https://www.jdhodges.com/blog/ai-session-handoffs-keep-context-across-conversations/) CLAUDE.md + HANDOVER.md,5075% 上下文预算
- [Mervin Praison：管理多智能体编程会话交接，在新上下文中保持连续性（Managing Handoffs in Multi-Agent Coding Sessions: Fresh Context Without Losing Continuity）](https://mer.vin/2026/04/managing-handoffs-in-multi-agent-coding-sessions-fresh-context-without-losing-continuity/) 分布式系统视角
- [Hermes Issue #20372：压缩变得危险时自动交接到新会话（Automatic Fresh-session Handoff）](https://github.com/NousResearch/hermes-agent/issues/20372)
- [Hermes Issue #499：上下文压缩质量改进（Context Compaction Quality Overhaul）](https://github.com/NousResearch/hermes-agent/issues/499) Codex CLI 中面向交接的提示词
- [Microsoft Agent Framework：压缩（Compaction）](https://learn.microsoft.com/en-us/agent-framework/agents/conversations/compaction)
- [OpenCode：上下文管理与压缩（Context Management and Compaction）](https://deepwiki.com/sst/opencode/2.4-context-management-and-compaction)
- [LangChain：智能体上下文工程（Context Engineering for Agents）](https://www.langchain.com/blog/context-engineering-for-agents)
- 阶段 14 · 34  生成器读取的状态文件
- 阶段 14 · 38  交接包指向的验证判定
- 阶段 14 · 39  纳入交接包的审查报告
