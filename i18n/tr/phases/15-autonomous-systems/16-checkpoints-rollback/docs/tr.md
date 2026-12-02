# 检查点与回滚(Checkpoint ve Rollback)

> 工作流图的每次状态转移都必须持久化――工作进程崩、租期过后,另一个进程接接从最新检查点. Cloudflare Durable Objects 云flare Durable Objects 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flare 云flow 云flow 云flow 云flow 云flow 云flow 云flow 云flow 云flow 云flow 云

**Type:** Learn
**Languages:** Python（标准库，检查点与回滚状态机）, TypeScript
**Prerequisites:** 阶段 15 · 12（持久执行，Durable execution），阶段 15 · 15（先提案后提交，Propose-then-commit）
**Time:** ~60 分钟

## 问题(Problem)

持久执行 (第 12 课) 让智能体能在崩后恢复;先提案后提交 (第 15 课) 让批准的操作有可查可见;; 本课将两者结合起来: eğer onaylanmış operasyon yarım çökünceye kadar yürütülürse,恢复后会发生什么?

Gerçek sistem bağlantısı farklı:

- **LangGraph**Bu, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir sonraki işlemi, bir diğer işlemi, bir diğer işlemi, bir diğer işlemi, bir diğer işlemi, bir diğer işlemi, bir diğer bir diğerinde, bir diğer işlemi, bir diğer bir diğerinde, bir diğer işlemi, bir diğer bir diğerinde, bir diğer bir diğer işlemi, bir diğer birinde, bir diğer bir de, bir de, bir diğer bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir`interrupt()`Durdur, durdur, durdur.
- **Cloudflare Durable Objects**按键保持状态数小时到数周,将已批准动作的计算与存储放在一起──
- **Microsoft Agent Framework**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `Checkpoint`基本機制,重放加等性覆盖重试──

Her durumda gerçek geçerli bir bileşim: 等键防重复执行 + 前置条件检查确认状态仍符合批准时依据 + 动作后验证确认副作用发生 + 验证失败时回滚──

## 概念(Konsep)

### Her geçiş devam eder)

图状态转移, iş akışı bir isimlendirilmiş durumdan diğerine geçiş aşamasıdır. 简单实现只在特定提交点持久化;生产实现则将持久化每状态转移. 图状态转移,简单实现只在特定提交点持久化;生产实现则将持久化每状态转移.

### 租约恢复 (Karacılık)

İş süreci çöktüğünden sonra, çalışma akışı kaybedilmez; bu sürecin sahip olduğu kiralar, yani bu görevi sınırlı bir süre içinde yerine getirmekle sorumlu olan bir kiralama, son bir süre sonunda biter, başka bir süreci daha en son kontrol noktasını okuyabilir ve gerçekleştirmeye devam edebilir. Bu kiralama mekanizması yoluyla, üretim sistemi, roll rolling deployment sırasında da devam eden görevleri saklayabilir.

### 等性加前置条件 (İçerlilik ve ön koşullar)

Sadece 等性不够──设工作流获准余额 > $1000 时从 A 向 B 转账 $100, gönderilen  middle way 、 restore¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

Her bir hareketi geride bir sonuç vardır.

- **幂等键（Idempotency key）**:防重复执行──
- **前置条件检查（Precondition check）**• onaylanmış konulara uygun olarak belirlenmiş durumlar

### 动作后验证 (Hekim sonrası doğrulama)

工具返回 200不是验证──真实验证重新读取目标状态,确认副作用发生──模式包括:

- Database Update:`UPDATE ... RETURNING *`, reaffirm retur行 uygun olarak öngörülmüş durumla birlikte
- 邮件发送: gönderilen sonrasında gönderilmiş dosyalarda
- 文件写入:回读文件并计算哈希──
- API 调用: 随后对目标资源发 `GET`- Evet.

Test başarısızlığı, bilinen bir durum anlamına gelir.

### 回滚计划(Rollback planları)

Önceden önerilen ve ardından gönderilen (§ 15 课) her bir işin içerikli sonuçları vardır.

- **带内回滚（In-band rollback）**: doğrudan ters yan etkileri`INSERT`后 `DELETE`, gönderilmesinden sonra `Send-correction-email`- Evet.
- **补偿事务（Compensating transaction）**Yeni hareketler karşı karşıya, standart SAGA 模式。
- **带外回滚（Out-of-band rollback）**:Bilgici insanlık 暂停工作流 保留异常状态调查──

Bu nedenle, bu konuda bir daha fazla bilgi almak için, bu konuda bir öneride bulunmak gerekir.

### 欧盟 AI 法案第 14 条的运行解读(EU AI Yasası Madde 14 işletim okuma)

Bölüm 14 条 要求高风险系统有效人工监督──实施者在运行层解读为:

- 审计者可查询检查点──
- Tekrar çalıştırılmış, en az bir kez test sonu sonu sonu.
- Çekim noktasının sonuna kadar kalıcı depolama sağlanması gerekmektedir.
- 验证失败告警,而非静默写日志──

Eğer çalışma akışı, sonuçları, sonuçları ve sonuçları ile ilgili olarak bir rapor gönderirse, 14. madde kontrolü geçemez.

### 关键失效模式:重复执行(Kesin bir başarısızlık modusu: çift çalıştırma)

Bu alanda en sık görülmüş üretim kazaları:

1. 动作获批, 等键 k。
2. 提交开始,执行,返回 200。
3. Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: Durum: dur: dur: dur: dur: dur: dur: dur: dur: dur: dur: dur: dur: dur: dur::: dur:::: dur::::: dur:::::
4. 恢复后见批准但未提交,重新执行
5. Yan etkileri iki kez meydana gelir.

缓解: execution before persisting  carry out 意图,带等键 execution, merely in the movement after verification success only marks  has been submitted ── eğer hareket gerçekleşirse durum yazma başarısız olur,就知道应验证并必要时重试; eğer durum yazma başarısız olursa durum yazma başarısız olur, yol verification ve tekrar tekrar gerçekleştirilmesini sağlamak için bir kez daha gerçekleştirilmelidir──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

```figure
checkpoint-replay
```

## 实际应用(Use It)

`code/main.py`                                                                                                                                                                                                                                                              

## 交付成果(Gemiş Yap)

`outputs/skill-rollback-rehearsal.md`Önerilen çalışma akışı tasarımı, tekrar tekrar çalıştırma ve kontrol noktasının son taraftan yapılan denetimlerin devamlılığı.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`,验证四场景――提交中崩场景需要确认跨重试动作恰好执行一次――

2. 修改先标完成,再执行模式,让状态写入发生在动作后──重跑崩场景,测量重复动作数──

3. Slack'a yapılan özel üretim hareketleri için,  频道发帖设计回滚计划,分类为带内、补偿、带外并解释──

4. 选择熟悉工作流,找出全部状态转移,标注持久性要求(持久化 / 不持久化),统计当前未持久化的转移──

5. 设计端到端回滚演练测试,运行真实工作流、使其崩、确认回滚路触发──测试断言什么?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 检查点（Checkpoint） | “存档点” | 每次图状态转移都持久化 |
| 租约（Lease） | “工作进程声明” | 执行某次运行的短期声明，崩溃后过期 |
| 前置条件（Precondition） | “状态门禁” | 断言状态仍符合获准动作 |
| 动作后验证（Post-action verify） | “回读检查” | 确认副作用确实在目标系统发生 |
| 带内回滚（In-band rollback） | “直接撤销” | 用逆操作逆转副作用 |
| 补偿事务（Compensating transaction） | “SAGA 撤销” | 用新动作抵消原动作 |
| 先标记完成（Mark-as-done-first） | “状态写入顺序” | 从提交返回前持久化已提交状态 |
| 第 14 条（Article 14） | “欧盟 AI 法案人工监督” | 运行要求：可查询检查点、已演练回滚、可审计轨迹 |

## 延伸阅读(Daha Fazla Okumak)

- [Microsoft Agent Framework：检查点与 HITL](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop)Çekşek noktası mekanizması 租约恢复──
- [Cloudflare Agents：人在回路](https://developers.cloudflare.com/agents/concepts/human-in-the-loop/):Durable Objects 作为状态底座──
- [欧盟 AI 法案第 14 条：人工监督](https://artificialintelligenceact.eu/article/14/):监管基线。
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy): Longtime workflow güvenilirlik çerçevesidir.
- [Anthropic：Claude Code Agent SDK 智能体循环](https://code.claude.com/docs/en/agent-sdk/agent-loop):Claude Code Routines 工作流形态。
