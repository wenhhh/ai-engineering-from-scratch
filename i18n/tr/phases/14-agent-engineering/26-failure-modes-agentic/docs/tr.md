# 失效模式:智能体为什么出错(Başarısız Modes: Neden Ajanlar Bozulur)

> MASFT(Berkeley,2025) 14 çeşit çok zeki vücut başarısızlığı modelini 3 sınıflara ayırır. Microsoft'un sınıflandırma sistemi mevcut AI'nin başarısızlığını nasıl akıllı vücut sahnesinde büyütdüğünü kaydeder.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 05（自我改进（Self-Refine）与 CRITIC），第 14 阶段 · 24（可观测性）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- MASFT'in üç başarısız sınıfını listede bulunur ve her sınıfın en az dört özel modelini listede bulunur.
- 解释智能体失败为什么会放大现有AI失效模式,如偏见和幻觉──
-                                                                                                                                                                                                                                                               
- Standards library implement tester, for smart body tracking mark fail mode.

## 问题(Problem)

Çalışma izleme bakımından, ekip teslimatında olan akıllı bedenlerin %90'ının normal çalışması olabilir. Geri kalan %10'unun başarısızlığı rastgele gürültü değil, birkaç tekrar ortaya çıkan kategoride yer alır. Bu kategorileri tanımlayabilerek, hedeflenmiş olarak izleme ve onarım yapabilir.

## 概念(Konsep)

### - Evet. - Evet.

Çoğu akıllı vücut sistemi başarısız 分类体系 (多智能体系统失败分类体系)  14 种失效模式聚聚为 3 类.

Kütleci konu: Başarısızlık, çok zeki vücut sisteminin temel tasarım kusurlarından kaynaklanıyor, daha iyi bir temel modelle çözülebilir olan LLM sınırları değil.

### Microsoft 智能体 AI 系统失效模式分类(Microsoft Taksonomi of Fail Mode in Agentic AI Systems)

- 现有AI 失败,如偏见、幻觉和数据泄漏,智能体场景中被扩大──
- Özgürlük yeni başarısızlıklar getirir: büyük çapta beklenmedik hareketler, araç yanlış kullanımı, görev sürülmesi.
- Bu kitap akıllı ürünlerin risk kayıt defteridir.

### 智能体 AI 故障特征(Agentik AI'deki Hataları Karakterizasyon,arXiv:2603.06847)

- 失败来自编排,内部状态演化和环境交互――
- Sadece kötü kodlar çıkmıyor.

### LLM 智能体幻觉综述(LLM Ajan Halüsinasyonları Araştırması,arXiv:2509.18970)

两种主要表现:

1. **指令遵循偏离（Instruction-following Deviation）**Akıllı beden sistemli bir tavsiyede bulunmuyor.
2. **长距离上下文误用（Long-range Contextual Misuse）**: Zekicilik unutma veya yanlış kullanma erken sıraların üst aşağısı

Sonraki yazı: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Sevgi: "Ssensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensensen

### Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yapım: Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap Yap

Arize, Galileo, NimbleBrain, 2024-2026 yıllarındaki gerçeklik analizinde birlikte şunları belirtti:

1. **幻觉动作（Hallucinated actions）。**智能体调用不存在的工具或捏造参数──
2. **范围蔓延（Scope creep）。**智能体 görevleri kullanıcıların isteklerinin ötesine yayılacak, örneğin ekstra PR oluşturmak, ekstra posta göndermek,
3. **级联错误（Cascading errors）。**Bir yanlış düzenleme nedense aşağıya doğru etkilemek.
4. **上下文丢失（Context loss）。**长周期任务忘记早期轮次的约束──
5. **工具误用（Tool misuse）。**Yanlış parametre ile doğru araç kullanmak veya tamamen yanlış araç kullanmak.

                                                                                                                                                                                                                                                              

### 缓解措施:每步设置门禁(Mitilasyon: her adımda kapılar)

Bu nedenle, bu süreçte, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir sürececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece

- 逐步步安全分类器 (BİZİNİZ)
- 工具调用参数校验 (第 06 课)
- Bu, bir diğer önemli konu olarak görülüyor.
- 重新探测状态,检测成功幻觉, örneğin dosya gerçekten oluşturuldu mu?

### 失败监控的误区 (çalışmayanların denetlenmesi yanlış gittiği yer)

- **只标注崩溃（Tagging only crashes）。**Çoğu akıllı vücut başarısız olur ve etkin bir şekilde üretilir.
- **没有基线（No baseline）。**漂移检测 için son bilinen normal sürüm gerekmektedir; yoksa durumun değişip gitmesi konusunda karar veremezsiniz.
- **过度告警（Over-alerting）。**Her başarısızlıktan sonra da işçi çağırılır.

```figure
failure-cascade
```

## 动手实现(Build It)

`code/main.py`Standard库实现失效模式标注器 kullanın:

- 覆盖五种模式的合成追踪数据集──
- Her modelin test fonksiyonu, araç kullanımı, çıkışı ve tekrarlama işlemlerinde uyumlu özellikler vardır.
- Bu, her bir takip işaretleme ve raporlama biçiminin dağıtımını belirleyici olarak gösterir.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: 追踪标签与汇总分布,以低成本复现追踪聚类揭示的内容──

## 实际应用(Use It)

- **Phoenix**: için kullanılır:
- **Langfuse**: için kullanılır
- **自定义实现（Custom）**:检测可观测性平台无法识别的领域特定特征──

## 交付成果(Gemiş Yap)

`outputs/skill-failure-detector.md`Kendi alanına yönelik başarısızlık model denetleyicisi, ve takip depoya bağlanmak

## 练习(Eğitimler)

1. 添加成功幻觉检测器:智能体成功返回,但目标状态没有变化──
2. 标签自开发产品的100条真实追踪―― hangi model yönetiyor?
3.                                                                                                                                                                                                                                                               
4. MASFT'in 14 farklı başarısızlık modeli, ürününüzün modellerini seçin, test cihazını yazın.
5. Bir denetçiyi bir CI ile bağlamak: Eğer >=5% takip bir model işaretlerse, yapı başarısız olur.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MASFT | “多智能体失败分类体系” | Berkeley 的 14 模式分类 |
| 级联错误（Cascading error） | “连锁失败” | 一个早期错误传播到 N 个步骤 |
| 上下文丢失（Context loss） | “忘了约束” | 长周期轮次丢失早期事实 |
| 工具误用（Tool misuse） | “工具错 / 参数错” | 调用形式有效，实际使用错误 |
| 成功幻觉（Success hallucination） | “伪造完成” | 收到 400 时声称成功，但状态未变 |
| 范围蔓延（Scope creep） | “越界” | 智能体做得比要求更多 |
| 指令遵循偏离（Instruction-following deviation） | “不服从” | 忽略系统提示词或用户约束 |
| 子意图错误（Sub-intention errors） | “计划缺陷” | 执行计划时遗漏、冗余或乱序 |

## 延伸阅读(Daha Fazla Okumak)

- [Cemri 等，MASFT（arXiv:2503.13657）](https://arxiv.org/abs/2503.13657)14 种模式,3 个类别
- [Microsoft《智能体 AI 系统失效模式分类》（Taxonomy of Failure Mode in Agentic AI Systems）](https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/final/en-us/microsoft-brand/documents/Taxonomy-of-Failure-Mode-in-Agentic-AI-Systems-Whitepaper.pdf)Şirketin başkanı:
- [Arize Phoenix](https://docs.arize.com/phoenix):漂移聚类实践
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Nasıl kullanılabilir daha basit bir modoldur tamamen başarısız bir modden kaçınmak
